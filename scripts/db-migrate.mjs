// Usage: node scripts/db-migrate.mjs [--apply]        create sg_* tables (dry run by default)
//        node scripts/db-migrate.mjs --down --apply   drop sg_* tables (take a backup first)
import fs from "node:fs";
import path from "node:path";
import { apply, connect, run } from "./lib.mjs";

const dir = path.join(import.meta.dirname, "../db/migrations");
const down = process.argv.includes("--down");

run(async () => {
  const db = await connect();
  const [tables] = await db.query(
    "SELECT table_name AS t FROM information_schema.tables WHERE table_schema = DATABASE() ORDER BY table_name"
  );
  console.log("Existing tables:", tables.map((r) => r.t).join(", ") || "(none)");

  const hasLedger = tables.some((r) => r.t === "sg_migrations");
  const done = hasLedger
    ? (await db.query("SELECT name FROM sg_migrations"))[0].map((r) => r.name)
    : [];
  const names = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".up.sql"))
    .map((f) => f.replace(".up.sql", ""))
    .sort();
  const todo = down ? names.filter((n) => done.includes(n)).reverse() : names.filter((n) => !done.includes(n));
  console.log(down ? "To roll back:" : "To apply:", todo.join(", ") || "(nothing)");
  if (!apply) return console.log("Dry run. Re-run with --apply to write.");

  await db.query(
    "CREATE TABLE IF NOT EXISTS sg_migrations (name VARCHAR(120) NOT NULL PRIMARY KEY, applied_at DATETIME NOT NULL) ENGINE=InnoDB"
  );
  for (const name of todo) {
    const sql = fs.readFileSync(path.join(dir, `${name}.${down ? "down" : "up"}.sql`), "utf8");
    // Statements are idempotent, so a partially applied file can simply be re-run.
    for (const stmt of sql.replace(/^--.*$/gm, "").split(";")) if (stmt.trim()) await db.query(stmt);
    if (down) await db.execute("DELETE FROM sg_migrations WHERE name = ?", [name]);
    else await db.execute("INSERT INTO sg_migrations (name, applied_at) VALUES (?, UTC_TIMESTAMP())", [name]);
    console.log(down ? "Rolled back" : "Applied", name);
  }
});
