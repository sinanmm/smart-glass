// Usage: node scripts/verify-products.mjs               compare the PocketBase products with the website's own
//        node scripts/verify-products.mjs --activate    ...and, only if everything matches, switch the website to them
//        node scripts/verify-products.mjs --deactivate  instant rollback to the built-in products
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { connect, flag, getSetting, list, run, setSetting } from "./pb.mjs";

const FIELDS = {
  slug: "slug", name: "name", category: "category", category_label: "categoryLabel", tagline: "tagline", description: "description",
  full_description: "fullDescription", badge: "badge", clear_view_note: "clearViewNote", features: "features", specs: "specs",
  applications: "applications", advantages: "advantages", seo_title: "seoTitle", seo_description: "seoDescription",
};
// PocketBase may return object keys in another order.
const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
const sorted = (v) =>
  Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v;

run(async () => {
  await connect();
  if (flag("deactivate")) {
    await setSetting("products_source", "static");
    return console.log("Website switched back to the built-in products (takes effect within about two minutes).");
  }
  if ((await getSetting("products_source")) === "database") return console.log("Already active. Nothing to verify: products are now managed in the dashboard.");
  const seed = JSON.parse(await fs.readFile(path.join(import.meta.dirname, "products-seed.json"), "utf8"));
  const [products, media] = await Promise.all([list("sg_products", { sort: "sort_order" }), list("sg_product_media", { sort: "sort_order" })]);
  const problems = [];
  const order = products.filter((p) => p.import_key).map((p) => p.import_key);
  if (!same(order, seed.map((p) => p.key))) problems.push("products are missing or in another order");
  for (const p of seed) {
    const row = products.find((r) => r.import_key === p.key);
    if (!row) { problems.push(`missing product ${p.key}`); continue; }
    if (row.status !== "published") problems.push(`${p.key} is not published`);
    for (const [column, field] of Object.entries(FIELDS)) if (!same(row[column], p[field])) problems.push(`${p.key}: ${column} differs`);
    const rows = media.filter((m) => m.product === row.id);
    if (!same(rows.map((m) => [m.path, m.label, [...m.uses].sort()]), p.media.map((m) => [m.path, m.label, [...m.uses].sort()]))) problems.push(`${p.key}: media differ`);
    for (const m of rows) {
      const buf = await fs.readFile(path.join(import.meta.dirname, "../public", m.path)).catch(() => null);
      if (!buf || crypto.createHash("sha256").update(buf).digest("hex") !== m.content_sha256) problems.push(`${p.key}: file differs ${m.path}`);
    }
  }
  const total = seed.reduce((n, p) => n + p.media.length, 0);
  console.log(`Products: ${products.length} of ${seed.length} expected. Media: ${media.length} of ${total} expected. Problems: ${problems.length}`);
  problems.forEach((p) => console.error("  ", p));
  if (problems.length) throw new Error("Verification failed. The website keeps its current products.");
  if (flag("activate")) {
    await setSetting("products_source", "database");
    console.log("Verified and activated: the website now uses the PocketBase products (takes effect within about two minutes).");
  }
});
