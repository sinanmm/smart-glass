// Usage: node scripts/pb-migrate.mjs [--admin=<email>] [--apply]   create the sg_* collections, link the admin, close registration
//        node scripts/pb-migrate.mjs --down [--apply]              delete the sg_* collections and restore the registration rule
// Without --apply it only reports. Safe to run again. Existing collections and records are never overwritten;
// the only change to `users` is its create rule, and passwords are never read or written.
import { api, apply, arg, connect, create, flag, getSetting, list, run, setSetting } from "./pb.mjs";

const ADMIN = '(@request.auth.collectionName = "users" && @collection.sg_admins.user ?= @request.auth.id)';
const OWN = '(@request.auth.collectionName = "users" && user = @request.auth.id)';
const BY_KEY = '(@request.headers.x_sg_session != "" && token_hash = @request.headers.x_sg_session && expires_at > @now)';
const unchanged = (...fields) => fields.map((f) => `@request.body.${f}:isset = false`).join(" && ");

const text = (name, max, o = {}) => ({ name, type: "text", max, ...o });
const number = (name) => ({ name, type: "number", onlyInt: true });
const date = (name, required = true) => ({ name, type: "date", required });
const created = { name: "created", type: "autodate", onCreate: true, onUpdate: false };
const select = (name, ...values) => ({ name, type: "select", required: true, maxSelect: 1, values });
const relation = (name, collectionId) => ({ name, type: "relation", required: true, maxSelect: 1, cascadeDelete: true, collectionId });
const unique = (table, cols, where = "") => `CREATE UNIQUE INDEX \`uq_${table}_${cols.join("_")}\` ON \`${table}\` (${cols.map((c) => `\`${c}\``).join(", ")})${where && ` WHERE ${where}`}`;
const index = (table, cols) => `CREATE INDEX \`ix_${table}_${cols.join("_")}\` ON \`${table}\` (${cols.map((c) => `\`${c}\``).join(", ")})`;
const SLUG = "^[a-z0-9]+(-[a-z0-9]+)*$";

/** In creation order: rules and relations may only name collections that already exist. A null rule means superusers only. */
const COLLECTIONS = [
  {
    name: "sg_settings", // only the gallery switch is public
    fields: () => [text("key", 64, { required: true }), text("value", 5000), created],
    indexes: [unique("sg_settings", ["key"])],
    rules: { listRule: 'key = "gallery_source"', viewRule: 'key = "gallery_source"' },
  },
  {
    name: "sg_admins", // no write rule, so nobody can promote themselves
    fields: (id) => [relation("user", id.users), created],
    indexes: [unique("sg_admins", ["user"])],
    rules: { listRule: OWN, viewRule: OWN },
  },
  {
    name: "sg_projects",
    fields: () => [
      text("slug", 120, { required: true, pattern: SLUG }), text("title", 200, { required: true, min: 3 }), text("client_name", 200),
      select("category", "Commercial", "Residential", "Healthcare", "Special Projects"), text("location", 200),
      text("summary", 3000), text("client_requirement", 3000), text("sg_solution", 3000), text("result", 3000),
      { name: "highlights", type: "json", maxSize: 20000 }, { name: "testimonial", type: "json", maxSize: 20000 },
      text("seo_title", 200), text("seo_description", 320), select("status", "draft", "published"),
      { name: "is_featured", type: "bool" }, number("sort_order"), text("import_key", 160, { hidden: true }), date("updated_at"), created,
    ],
    indexes: [unique("sg_projects", ["slug"]), unique("sg_projects", ["import_key"], "`import_key` != ''"), index("sg_projects", ["status", "sort_order"])],
    rules: { listRule: `status = "published" || ${ADMIN}`, viewRule: `status = "published" || ${ADMIN}`, createRule: ADMIN, updateRule: ADMIN, deleteRule: ADMIN },
  },
  {
    name: "sg_media",
    fields: (id) => [
      relation("project", id.sg_projects), select("kind", "image", "video"), select("role", "gallery", "cover", "clear", "private"),
      text("path", 255, { pattern: "^/images/[A-Za-z0-9/._-]+$" }),
      { name: "file", type: "file", maxSelect: 1, maxSize: 100 * 1024 * 1024, mimeTypes: ["image/webp", "video/mp4", "video/webm"] },
      text("alt", 255), number("width"), number("height"), number("bytes"), text("content_sha256", 64, { required: true, pattern: "^[a-f0-9]{64}$" }),
      text("import_key", 160, { hidden: true }), number("sort_order"), created,
    ],
    indexes: [unique("sg_media", ["project", "content_sha256", "role"]), unique("sg_media", ["import_key"], "`import_key` != ''"), index("sg_media", ["project", "sort_order"])],
    rules: { listRule: `project.status = "published" || ${ADMIN}`, viewRule: `project.status = "published" || ${ADMIN}`, createRule: ADMIN, updateRule: ADMIN, deleteRule: ADMIN },
  },
  {
    name: "sg_project_notes", // internal notes: separate because published projects are publicly readable
    fields: (id) => [relation("project", id.sg_projects), text("note", 500), created],
    indexes: [unique("sg_project_notes", ["project"])],
    rules: { listRule: ADMIN, viewRule: ADMIN, createRule: ADMIN, updateRule: ADMIN, deleteRule: ADMIN },
  },
  {
    name: "sg_slug_redirects",
    fields: (id) => [text("old_slug", 120, { required: true, pattern: SLUG }), relation("project", id.sg_projects), created],
    indexes: [unique("sg_slug_redirects", ["old_slug"]), index("sg_slug_redirects", ["project"])],
    rules: { listRule: `project.status = "published" || ${ADMIN}`, viewRule: `project.status = "published" || ${ADMIN}`, createRule: ADMIN, deleteRule: ADMIN },
  },
  {
    name: "sg_sessions", // a row is readable only with the hashed session key or by its own user
    fields: (id) => [text("token_hash", 64, { required: true, pattern: "^[a-f0-9]{64}$" }), relation("user", id.users), text("secret", 5000, { required: true }), date("expires_at"), date("last_seen"), created],
    indexes: [unique("sg_sessions", ["token_hash"]), index("sg_sessions", ["user"])],
    rules: {
      listRule: `${BY_KEY} || ${OWN}`, viewRule: `${BY_KEY} || ${OWN}`, createRule: `${OWN} && ${ADMIN}`,
      updateRule: `${BY_KEY} && ${unchanged("token_hash", "user", "secret", "expires_at")}`, deleteRule: `${BY_KEY} || ${OWN}`,
    },
  },
  {
    name: "sg_audit", // append-only
    fields: () => [text("user_id", 15, { required: true }), text("action", 64, { required: true }), text("target", 160), created],
    indexes: [index("sg_audit", ["created"])],
    rules: { listRule: ADMIN, viewRule: ADMIN, createRule: `${ADMIN} && user_id = @request.auth.id` },
  },
];

const NO_RULES = { listRule: null, viewRule: null, createRule: null, updateRule: null, deleteRule: null };
const mask = (email) => email.replace(/^(.).*(@.*)$/, "$1***$2");
const describe = (rule) => (rule === null ? "superusers only" : rule === "" ? "ANYONE" : rule);

async function down(existing) {
  const found = COLLECTIONS.map((c) => c.name).filter((n) => existing.has(n)).reverse();
  const saved = existing.has("sg_settings") ? await getSetting("users_create_rule") : undefined;
  console.log(`Would delete with all their records and files: ${found.join(", ") || "nothing"}`);
  if (saved !== undefined) console.log(`Would restore the users create rule to: ${describe(JSON.parse(saved))}`);
  if (!apply) return console.log("Nothing changed. Make a backup, then add --apply.");
  if (saved !== undefined) await api("collections/users", { method: "PATCH", body: { createRule: JSON.parse(saved) } });
  for (const name of found) await api(`collections/${name}`, { method: "DELETE" });
  console.log("Done. Users and their passwords were not touched.");
}

run(async () => {
  await connect();
  const existing = new Map((await api("collections?perPage=500")).items.map((c) => [c.name, c]));
  if (flag("down")) return down(existing);

  const users = existing.get("users");
  if (users?.type !== "auth") throw new Error("There is no `users` auth collection. Nothing was changed.");
  const accounts = await list("users", { fields: "id,email" });
  const wanted = arg("admin")?.toLowerCase();
  const matches = wanted ? accounts.filter((u) => u.email.toLowerCase() === wanted) : accounts;
  if (matches.length !== 1)
    throw new Error(wanted ? "No single user has that email. Nothing was changed." : `Found ${accounts.length} users. Choose the admin with --admin=<email>. Nothing was changed.`);
  const [admin] = matches;
  const linked = existing.has("sg_admins") ? await list("sg_admins") : [];
  const missing = COLLECTIONS.filter((c) => !existing.has(c.name));
  const settings = await api("settings");

  console.log(`Collections to create: ${missing.map((c) => c.name).join(", ") || "none"}`);
  console.log(`Admin: ${mask(admin.email)}${linked.some((l) => l.user === admin.id) ? " (already linked)" : ""}. ${accounts.length} user(s) in total; no account is created.`);
  console.log(`Who can register: ${describe(users.createRule)}${users.createRule === null ? "" : " -> superusers only"}`);
  console.log(`Users may edit: ${describe(users.updateRule)}`);
  if (users.updateRule === null) console.warn("WARNING: with this rule the admin cannot change the password from the website.");
  if (users.oauth2?.enabled) console.warn("NOTE: OAuth2 login is enabled for users.");
  if (!settings.rateLimits?.enabled) console.warn("NOTE: PocketBase rate limits are off. See README, Security.");
  if (!apply) return console.log("Nothing changed. Add --apply to continue.");

  const ids = Object.fromEntries([...existing].map(([name, c]) => [name, c.id]));
  for (const { name, fields, indexes, rules } of missing) {
    const made = await api("collections", { method: "POST", body: { name, type: "base", fields: fields(ids), indexes, ...NO_RULES, ...rules } });
    ids[name] = made.id;
    console.log("Created", name);
  }
  if (users.createRule !== null) {
    await setSetting("users_create_rule", JSON.stringify(users.createRule)); // for --down
    await api("collections/users", { method: "PATCH", body: { createRule: null } });
    console.log("Public registration closed.");
  }
  if (!linked.some((l) => l.user === admin.id)) {
    await create("sg_admins", { user: admin.id });
    console.log("Admin linked.");
  }
  console.log("Done. The website keeps its current gallery until the import is activated.");
});
