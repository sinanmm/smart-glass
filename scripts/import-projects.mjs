// Usage: node scripts/import-projects.mjs [--apply] [--source-dir=<folder of <driveId>.png>]
// Idempotent and resumable: rows are keyed by import_key, files by content hash. Existing rows are
// never overwritten, so edits made in the dashboard survive a re-run.
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { apply, arg, connect, getSetting, mediaDir, run } from "./lib.mjs";

const here = import.meta.dirname;
const json = async (f) => JSON.parse(await fs.readFile(path.join(here, f), "utf8"));
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const exists = (f) => fs.access(f).then(() => true, () => false);
const CONCURRENCY = 3;

async function source({ driveId, sha256 }) {
  const local = arg("source-dir");
  for (let attempt = 1; ; attempt++) {
    try {
      let buf;
      if (local) buf = await fs.readFile(path.join(local, `${driveId}.png`));
      else {
        const res = await fetch(
          `https://drive.usercontent.google.com/download?id=${driveId}&export=download&confirm=t`,
          { signal: AbortSignal.timeout(60_000) }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        buf = Buffer.from(await res.arrayBuffer());
      }
      if (sha(buf) !== sha256) throw new Error("checksum mismatch (file changed or access denied)");
      return buf;
    } catch (e) {
      if (local || attempt === 3) throw e;
      await new Promise((r) => setTimeout(r, attempt * 1500));
    }
  }
}

run(async () => {
  const [seed, manifest] = await Promise.all([json("projects-seed.json"), json("drive-manifest.json")]);
  const db = await connect();
  if ((await getSetting(db, "gallery_source")) === "database" && !process.argv.includes("--force"))
    throw new Error("The database gallery is already live. Use --force to import again (deleted items would return).");

  const [have] = await db.query("SELECT id, import_key FROM sg_projects WHERE import_key IS NOT NULL");
  const ids = new Map(have.map((r) => [r.import_key, r.id]));
  const [haveMedia] = await db.query("SELECT import_key, url FROM sg_project_media WHERE import_key IS NOT NULL");
  const media = new Map(haveMedia.map((r) => [r.import_key, r.url]));
  const dir = mediaDir();
  console.log(`Seed: ${seed.length} projects, ${manifest.length} Drive files. Already in DB: ${ids.size} projects, ${media.size} media.`);
  if (!apply) return console.log(`Media folder: ${dir}\nDry run. Re-run with --apply to write.`);
  await fs.mkdir(dir, { recursive: true });

  for (const [i, p] of seed.entries()) {
    if (ids.has(p.key)) continue;
    const [res] = await db.execute(
      `INSERT INTO sg_projects (slug, title, client_name, category, location, summary, client_requirement, sg_solution, result,
         highlights, testimonial, internal_note, status, is_featured, sort_order, import_key, created_at, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP(),UTC_TIMESTAMP())`,
      [p.slug, p.title, p.clientName, p.category, p.location, p.summary, p.clientRequirement, p.sgSolution, p.result,
        JSON.stringify(p.highlights), p.testimonial && JSON.stringify(p.testimonial), p.note, p.status, p.featured ? 1 : 0, (i + 1) * 10, p.key]
    );
    ids.set(p.key, res.insertId);
  }

  let added = 0;
  const insert = async (row) => {
    const [res] = await db.execute(
      `INSERT INTO sg_project_media (project_id, kind, role, url, alt, width, height, bytes, content_sha256, import_key, sort_order, created_at)
       VALUES (?,'image',?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP())
       ON DUPLICATE KEY UPDATE url = url`,
      row
    );
    if (res.affectedRows === 1) added++;
  };
  const jobs = [];
  const failures = [];
  for (const p of seed) {
    const pid = ids.get(p.key);
    // Images already on the website keep their public URL.
    for (const [n, role] of ["cover", "clear", "private"].entries()) {
      const url = p.siteImages?.[role];
      const key = `site:${p.key}:${role}`;
      if (!url || media.has(key)) continue;
      const buf = await fs.readFile(path.join(here, "../public", url));
      const { width, height } = await sharp(buf).metadata();
      const label = role === "cover" ? "" : role === "clear" ? " - Clear State" : " - Private State";
      await insert([pid, role, url, p.title + label, width, height, buf.length, sha(buf), key, n]);
    }
    manifest.filter((m) => m.project === p.key).forEach((m, n) =>
      jobs.push(async () => {
        const key = `drive:${m.driveId}`;
        const name = `${m.sha256.slice(0, 40)}.webp`;
        const file = path.join(dir, name);
        if (media.has(key) && (await exists(file))) return;
        try {
          if (!(await exists(file))) {
            const tmp = `${file}.${process.pid}.tmp`;
            await sharp(await source(m)).webp({ quality: 82 }).toFile(tmp);
            await fs.rename(tmp, file);
          }
          if (media.has(key)) return;
          const { width, height } = await sharp(file).metadata();
          const role = p.driveRoles[n] ?? "gallery";
          const state = role === "gallery" ? `, installation photo ${n + 1}` : role === "clear" ? " - Clear State" : " - Private State";
          await insert([pid, role, `/media/${name}`, p.title + state, width, height, (await fs.stat(file)).size, m.sha256, key, 10 + n]);
        } catch (e) {
          failures.push(`${p.key} ${m.driveId}: ${e.message}`);
        }
      })
    );
  }
  let next = 0;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => { while (next < jobs.length) await jobs[next++](); }));

  console.log(`Media rows added this run: ${added}. Failures: ${failures.length}`);
  failures.forEach((f) => console.error("  ", f));
  if (failures.length) { console.error("Re-run the same command to resume."); process.exitCode = 1; }
});
