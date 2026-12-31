import mysql from "mysql2/promise";
import os from "node:os";
import path from "node:path";

/** DTABASE_URL is spelled exactly as in Hostinger hPanel; src/server/db.ts reads the same name. */
export async function connect() {
  const url = process.env.DTABASE_URL;
  if (!url) throw new Error("DTABASE_URL is not set.");
  if (!/^(mysql|mariadb):\/\//.test(url)) {
    throw new Error("DTABASE_URL must be a mysql:// URL (Hostinger MySQL/MariaDB).");
  }
  return mysql.createConnection({
    uri: url.replace(/^mariadb:/, "mysql:"),
    timezone: "Z",
    charset: "utf8mb4",
    connectTimeout: 10_000,
  });
}

export const mediaDir = () =>
  path.resolve(process.env.MEDIA_DIR || path.join(os.homedir(), "sg-smart-glass-media"));

export const apply = process.argv.includes("--apply");
export const arg = (name) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : undefined;
};

export async function setSetting(db, k, v) {
  await db.execute(
    "INSERT INTO sg_settings (k, v, updated_at) VALUES (?, ?, UTC_TIMESTAMP()) ON DUPLICATE KEY UPDATE v = VALUES(v), updated_at = VALUES(updated_at)",
    [k, v]
  );
}

export async function getSetting(db, k) {
  const [rows] = await db.execute("SELECT v FROM sg_settings WHERE k = ?", [k]);
  return rows[0]?.v;
}

/** Runs main and prints only the error message/code, never connection details. */
export function run(main) {
  main().then(
    () => process.exit(process.exitCode ?? 0),
    (e) => {
      console.error(`FAILED: ${e.code ? `${e.code} ` : ""}${e.sqlMessage || e.message}`);
      process.exit(1);
    }
  );
}
