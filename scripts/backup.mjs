// Usage: node scripts/backup.mjs --out=/private/folder
// Dumps sg_* content tables as JSON and copies the media folder. The pre-existing admin table is
// deliberately NOT dumped (it may hold a plaintext password): use hPanel > Databases > Backups for it.
import fs from "node:fs/promises";
import path from "node:path";
import { arg, connect, mediaDir, run } from "./lib.mjs";

run(async () => {
  const base = arg("out");
  if (!base) throw new Error("Pass --out=<folder outside the web root>.");
  const out = path.resolve(base, `sg-backup-${new Date().toISOString().replace(/[:.]/g, "-")}`);
  await fs.mkdir(out, { recursive: true, mode: 0o700 });
  const db = await connect();
  for (const t of ["sg_settings", "sg_projects", "sg_project_media", "sg_slug_redirects", "sg_audit_log"]) {
    const [rows] = await db.query(`SELECT * FROM ${t}`);
    await fs.writeFile(path.join(out, `${t}.json`), JSON.stringify(rows), { mode: 0o600 });
    console.log(t, rows.length);
  }
  await fs.cp(mediaDir(), path.join(out, "media"), { recursive: true }).catch((e) => {
    if (e.code !== "ENOENT") throw e;
    console.log("media: folder does not exist yet");
  });
  console.log("Backup written to", out);
});
