// Usage: node scripts/verify-import.mjs               compare PocketBase records and files with the source manifest
//        node scripts/verify-import.mjs --activate    ...and, only if everything matches, switch the website to them
//        node scripts/verify-import.mjs --deactivate  instant rollback to the built-in gallery
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { api, connect, flag, list, run, setSetting } from "./pb.mjs";

run(async () => {
  await connect();
  if (flag("deactivate")) {
    await setSetting("gallery_source", "static");
    return console.log("Website switched back to the built-in gallery (takes effect within a few minutes).");
  }
  const read = async (f) => JSON.parse(await fs.readFile(path.join(import.meta.dirname, f), "utf8"));
  const [seed, manifest, projects, media] = await Promise.all([read("projects-seed.json"), read("drive-manifest.json"), list("sg_projects"), list("sg_media")]);
  const problems = [];
  const project = new Map(projects.map((p) => [p.id, p]));
  const keys = new Map(media.filter((m) => m.import_key).map((m) => [m.import_key, m]));
  let expected = manifest.length;
  for (const p of seed) {
    if (!projects.some((r) => r.import_key === p.key)) problems.push(`missing project ${p.key}`);
    for (const role of p.siteImages ? ["cover", "clear", "private"] : []) {
      expected++;
      if (!keys.has(`site:${p.key}:${role}`)) problems.push(`missing site image ${p.key}/${role}`);
    }
  }
  for (const m of manifest) {
    const row = keys.get(`drive:${m.driveId}`);
    if (!row || project.get(row.project)?.import_key !== m.project || row.content_sha256 !== m.sha256) problems.push(`missing Drive file ${m.driveId}`);
  }
  let bytes = 0;
  const queue = [...media];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let m; (m = queue.pop()); ) {
      const name = m.path || `${m.id}/${m.file}`;
      try {
        // Read back what a visitor would receive, not just what the record says.
        const buf = m.path
          ? await fs.readFile(path.join(import.meta.dirname, "../public", m.path))
          : Buffer.from(await (await api(`files/sg_media/${m.id}/${m.file}`, { raw: true })).arrayBuffer());
        bytes += buf.length;
        if (buf.length !== m.bytes) problems.push(`size mismatch ${name}`);
        if (m.kind === "image") {
          const meta = await sharp(buf).metadata();
          if (meta.width !== m.width || meta.height !== m.height) problems.push(`dimension mismatch ${name}`);
        }
      } catch {
        problems.push(`unreadable file ${name}`);
      }
    }
  }));
  const count = (status) => projects.filter((p) => p.status === status).length;
  const drive = [...keys.keys()].filter((k) => k.startsWith("drive:")).length;
  console.log(`Projects: ${projects.length} of ${seed.length} expected (${count("published")} published, ${count("draft")} draft)`);
  console.log(`Media: ${media.length} of ${expected} expected (${drive}/${manifest.length} from Drive), ${(bytes / 1e6).toFixed(1)} MB. Problems: ${problems.length}`);
  problems.forEach((p) => console.error("  ", p));
  if (problems.length) throw new Error("Verification failed. The website keeps its current gallery.");
  if (flag("activate")) {
    await setSetting("gallery_source", "database");
    console.log("Verified and activated: the website now uses the PocketBase gallery (takes effect within a few minutes).");
  }
});
