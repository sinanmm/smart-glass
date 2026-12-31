// Usage: node scripts/backup.mjs --out=/private/folder
// Makes PocketBase's own full backup (all records, users, settings and stored files) and downloads a copy.
// The zip contains account data and password hashes: keep it private and never commit it.
// Restore: PocketBase dashboard > Settings > Backups > upload the zip > Restore.
import { createWriteStream } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { api, arg, connect, run } from "./pb.mjs";

run(async () => {
  const out = arg("out");
  if (!out) throw new Error("Pass --out=<private folder outside the repository>.");
  if (!path.relative(path.resolve(import.meta.dirname, ".."), path.resolve(out)).startsWith(".."))
    throw new Error("Choose a folder outside the repository.");
  await connect();
  const name = `sg_${new Date().toISOString().replace(/\D/g, "").slice(0, 14)}.zip`;
  await api("backups", { method: "POST", body: { name }, timeout: 600_000 });
  const size = (await api("backups")).find((b) => b.key === name)?.size;
  const { token } = await api("files/token", { method: "POST" });
  const res = await api(`backups/${name}?token=${encodeURIComponent(token)}`, { raw: true, timeout: 600_000 });
  await fs.mkdir(out, { recursive: true, mode: 0o700 });
  const file = path.resolve(out, name);
  await pipeline(Readable.fromWeb(res.body), createWriteStream(file, { flags: "wx", mode: 0o600 }));
  const saved = (await fs.stat(file)).size;
  if (saved !== size) throw new Error(`The download is incomplete (${saved} of ${size} bytes). A full copy is still in PocketBase.`);
  console.log(`Backup ${name} (${(saved / 1e6).toFixed(1)} MB) is in PocketBase and at ${file}`);
});
