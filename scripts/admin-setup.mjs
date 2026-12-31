// Links the dashboard to the admin record that already exists and hashes a plaintext password.
// Usage: node scripts/admin-setup.mjs [--table=t --id=c --login=c --password=c] [--apply]
// Never prints logins, passwords or hashes, and never creates an account.
import { argon2id } from "hash-wasm";
import crypto from "node:crypto";
import { apply, arg, connect, run, setSetting } from "./lib.mjs";

const TABLES = ["admins", "admin", "admin_users", "adminusers", "administrators", "users", "user"];
const PASSWORDS = ["password_hash", "passwordhash", "hashed_password", "password", "passwd", "pass", "pwd"];
const LOGINS = ["email", "admin_email", "email_address", "username", "user_name", "login"];
const ROLES = ["role", "user_role", "is_admin", "isadmin"];
const ident = (s) => {
  if (!/^[A-Za-z0-9_]+$/.test(s)) throw new Error(`Unsupported identifier: ${s}`);
  return `\`${s}\``;
};
const pick = (cols, wanted) => wanted.map((w) => cols.find((c) => c.name.toLowerCase() === w)).find(Boolean);

run(async () => {
  const db = await connect();
  const [rows] = await db.query(
    "SELECT table_name AS t, column_name AS name, column_key AS k, data_type AS type, character_maximum_length AS len, is_nullable AS nullable FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name NOT LIKE 'sg\\_%'"
  );
  const byTable = new Map();
  for (const r of rows) byTable.set(r.t, [...(byTable.get(r.t) ?? []), r]);
  const wanted = arg("table") ? [arg("table")] : [...byTable.keys()].filter((t) => TABLES.includes(t.toLowerCase()));
  const found = [];
  for (const t of wanted) {
    const cols = byTable.get(t);
    if (!cols) throw new Error(`Table ${t} does not exist.`);
    const named = (flag) => arg(flag) && cols.find((c) => c.name === arg(flag));
    const id = named("id") || cols.find((c) => c.k === "PRI");
    const login = named("login") || pick(cols, LOGINS);
    const password = named("password") || pick(cols, PASSWORDS);
    if (id && login && password) found.push({ t, id, login, password, role: pick(cols, ROLES) });
  }
  if (found.length !== 1) {
    console.log("Candidate tables:", found.map((f) => f.t).join(", ") || "(none)");
    for (const [t, c] of byTable) console.log(`  ${t}: ${c.map((x) => x.name).join(", ")}`);
    throw new Error("Could not identify exactly one admin table. Pass --table, --id, --login, --password.");
  }
  const m = found[0];
  console.log(`Admin table: ${m.t} (id=${m.id.name}, login=${m.login.name}, password=${m.password.name}${m.role ? `, role=${m.role.name}` : ""})`);

  const [all] = await db.query(
    `SELECT ${ident(m.id.name)} AS id, ${ident(m.password.name)} AS pw${m.role ? `, ${ident(m.role.name)} AS role` : ""} FROM ${ident(m.t)}`
  );
  const isAdmin = (r) => !m.role || /^(1|true|admin|administrator|super_?admin|owner)$/i.test(String(r.role));
  const admins = all.filter(isAdmin);
  if (!admins.length) throw new Error("No admin record found. Nothing was changed.");

  const plain = [];
  for (const r of admins) {
    const pw = r.pw == null ? "" : String(r.pw);
    if (/^\$2[abxy]\$\d\d\$.{53}$/.test(pw) || /^\$argon2id?\$/.test(pw)) continue;
    // A bare digest or another scheme cannot be told apart from a password safely: stop, don't double-hash.
    if (!pw || /^[a-f0-9]{32,128}$/i.test(pw) || /^(\$|\{|pbkdf2|scrypt|sha\d|bcrypt|argon2)/i.test(pw)) {
      if (!process.argv.includes("--treat-as-plaintext") || !pw)
        throw new Error("An admin password is empty or in an unrecognised hash format. Nothing was changed.");
    }
    plain.push({ id: r.id, pw });
  }
  console.log(`Admin records: ${admins.length}; already hashed: ${admins.length - plain.length}; plaintext to hash: ${plain.length}`);
  const widen = plain.length > 0 && m.password.len !== null && Number(m.password.len) < 100;
  if (widen) console.log(`Column ${m.password.name} will be widened to VARCHAR(255) to hold the hash.`);
  if (!apply) return console.log("Dry run. Re-run with --apply to write.");

  if (widen) {
    await db.query(
      `ALTER TABLE ${ident(m.t)} MODIFY ${ident(m.password.name)} VARCHAR(255) ${m.password.nullable === "YES" ? "NULL" : "NOT NULL"}`
    );
  }
  for (const r of plain) {
    const hash = await argon2id({
      password: r.pw, salt: crypto.randomBytes(16), parallelism: 1, iterations: 2, memorySize: 19456, hashLength: 32, outputType: "encoded",
    });
    await db.beginTransaction();
    try {
      // The BINARY comparison makes a concurrent run or password change a no-op instead of a double hash.
      const [res] = await db.execute(
        `UPDATE ${ident(m.t)} SET ${ident(m.password.name)} = ? WHERE ${ident(m.id.name)} = ? AND BINARY ${ident(m.password.name)} = BINARY ?`,
        [hash, r.id, r.pw]
      );
      if (res.affectedRows !== 1) throw new Error("The admin record changed while migrating. Re-run the script.");
      await db.execute(
        "INSERT INTO sg_admin_state (admin_id, must_change_password) VALUES (?, 1) ON DUPLICATE KEY UPDATE must_change_password = 1",
        [String(r.id)]
      );
      await db.commit();
    } catch (e) {
      await db.rollback();
      throw e;
    }
  }
  await setSetting(db, "admin_source", JSON.stringify({
    table: m.t, id: m.id.name, login: m.login.name, password: m.password.name, role: m.role?.name ?? null,
  }));
  console.log(`Done. ${plain.length} password(s) hashed with Argon2id and flagged for rotation at next login.`);
});
