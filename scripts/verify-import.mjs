// Usage: node scripts/verify-import.mjs               compare database + files with the source manifest
//        node scripts/verify-import.mjs --activate    ...and, only if everything matches, switch the website to the database
//        node scripts/verify-import.mjs --deactivate  instant rollback to the built-in gallery
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { connect, mediaDir, run, setSetting } from "./lib.mjs";

run(async () => {
  const db = await connect();
  if (process.argv.includes("--deactivate")) {
    await setSetting(db, "gallery_source", "static");
    return console.log("Website switched back to the built-in gallery (takes effect within a few minutes).");
  }
  const read = async (f) => JSON.parse(await fs.readFile(path.join(import.meta.dirname, f), "utf8"));
  const [seed, manifest] = await Promise.all([read("projects-seed.json"), read("drive-manifest.json")]);
  const [projects] = await db.query("SELECT import_key, status FROM sg_projects");
  const [media] = await db.query(
    "SELECT m.import_key, m.url, m.width, m.height, m.content_sha256, p.import_key AS project FROM sg_project_media m JOIN sg_projects p ON p.id = m.project_id"
  );
  const problems = [];
  const keys = new Map(media.map((m) => [m.import_key, m]));
  for (const p of seed) {
    if (!projects.some((r) => r.import_key === p.key)) problems.push(`missing project ${p.key}`);
    for (const role of p.siteImages ? ["cover", "clear", "private"] : [])
      if (!keys.has(`site:${p.key}:${role}`)) problems.push(`missing site image ${p.key}/${role}`);
  }
  for (const m of manifest) {
    const row = keys.get(`drive:${m.driveId}`);
    if (!row || row.project !== m.project || row.content_sha256 !== m.sha256) problems.push(`missing Drive file ${m.driveId}`);
  }
  let bytes = 0;
  for (const m of media) {
    const file = m.url.startsWith("/media/")
      ? path.join(mediaDir(), path.basename(m.url))
      : path.join(import.meta.dirname, "../public", m.url);
    try {
      bytes += (await fs.stat(file)).size;
      if (/\.(webp|jpe?g|png)$/.test(file)) {
        const meta = await sharp(file).metadata();
        if (meta.width !== m.width || meta.height !== m.height) problems.push(`dimension mismatch ${m.url}`);
      }
    } catch {
      problems.push(`unreadable file ${m.url}`);
    }
  }
  const drive = media.filter((m) => m.import_key?.startsWith("drive:")).length;
  console.log(`Projects: ${projects.length} (${projects.filter((p) => p.status === "published").length} published, ${projects.filter((p) => p.status === "draft").length} draft)`);
  console.log(`Media: ${media.length} (${drive}/${manifest.length} from Drive), ${(bytes / 1e6).toFixed(1)} MB. Problems: ${problems.length}`);
  problems.forEach((p) => console.error("  ", p));
  if (problems.length) throw new Error("Verification failed. The website keeps its current gallery.");
  if (process.argv.includes("--activate")) {
    await setSetting(db, "gallery_source", "database");
    console.log("Verified and activated: the website now uses the database gallery (takes effect within a few minutes).");
  }
});
