// Usage: node scripts/import-projects.mjs [--apply] [--source-dir=<folder of <driveId>.png>]
// Idempotent and resumable: rows are keyed by import_key, and PocketBase refuses a second copy. Existing rows are
// never overwritten, so edits made in the dashboard survive a re-run.
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { apply, arg, connect, create, flag, getSetting, list, run } from "./pb.mjs";

const here = import.meta.dirname;
const json = async (f) => JSON.parse(await fs.readFile(path.join(here, f), "utf8"));
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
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
  await connect();
  if ((await getSetting("gallery_source")) === "database" && !flag("force"))
    throw new Error("The PocketBase gallery is already live. Use --force to import again (deleted items would return).");

  const byKey = (rows) => new Map(rows.filter((r) => r.import_key).map((r) => [r.import_key, r.id]));
  const ids = byKey(await list("sg_projects", { fields: "id,import_key" }));
  const media = byKey(await list("sg_media", { fields: "id,import_key" }));
  const noted = new Set((await list("sg_project_notes", { fields: "project" })).map((n) => n.project));
  console.log(`Seed: ${seed.length} projects, ${manifest.length} Drive files. Already in PocketBase: ${ids.size} projects, ${media.size} media.`);
  if (!apply) return console.log("Nothing changed. Re-run with --apply to write.");

  for (const [i, p] of seed.entries()) {
    if (!ids.has(p.key)) {
      const made = await create("sg_projects", {
        slug: p.slug, title: p.title, client_name: p.clientName, category: p.category, location: p.location, summary: p.summary,
        client_requirement: p.clientRequirement, sg_solution: p.sgSolution, result: p.result, highlights: p.highlights,
        testimonial: p.testimonial || null, status: p.status, is_featured: Boolean(p.featured), sort_order: (i + 1) * 10,
        import_key: p.key, updated_at: new Date().toISOString(),
      });
      ids.set(p.key, made.id);
    }
    if (p.note && !noted.has(ids.get(p.key))) await create("sg_project_notes", { project: ids.get(p.key), note: p.note });
  }

  let added = 0;
  const insert = async (values, file) => {
    const form = new FormData();
    for (const [k, v] of Object.entries({ kind: "image", ...values })) form.set(k, String(v));
    if (file) form.set("file", file);
    await create("sg_media", form);
    added++;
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
      await insert({ project: pid, role, path: url, alt: p.title + label, width, height, bytes: buf.length, content_sha256: sha(buf), import_key: key, sort_order: n });
    }
    manifest.filter((m) => m.project === p.key).forEach((m, n) =>
      jobs.push(async () => {
        const key = `drive:${m.driveId}`;
        if (media.has(key)) return;
        try {
          const { data, info } = await sharp(await source(m)).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
          const role = p.driveRoles[n] ?? "gallery";
          const state = role === "gallery" ? `, installation photo ${n + 1}` : role === "clear" ? " - Clear State" : " - Private State";
          await insert(
            { project: pid, role, alt: p.title + state, width: info.width, height: info.height, bytes: info.size, content_sha256: m.sha256, import_key: key, sort_order: 10 + n },
            new File([data], `${m.sha256.slice(0, 16)}.webp`, { type: "image/webp" })
          );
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
