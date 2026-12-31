// Usage: node scripts/import-products.mjs [--apply]
// Copies the website's products to PocketBase. Images already on the website keep their public address, so nothing is uploaded.
// Safe to run again: rows are matched by import_key and never overwritten, so edits made in the dashboard survive.
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { apply, connect, create, flag, getSetting, list, run } from "./pb.mjs";

run(async () => {
  const seed = JSON.parse(await fs.readFile(path.join(import.meta.dirname, "products-seed.json"), "utf8"));
  await connect();
  if ((await getSetting("products_source")) === "database" && !flag("force"))
    throw new Error("The PocketBase products are already live. Use --force to import again (deleted products would return).");
  const byKey = async (name) => new Map((await list(name, { fields: "id,import_key" })).filter((r) => r.import_key).map((r) => [r.import_key, r.id]));
  const [products, media] = await Promise.all([byKey("sg_products"), byKey("sg_product_media")]);
  const total = seed.reduce((n, p) => n + p.media.length, 0);
  console.log(`Seed: ${seed.length} products, ${total} media. Already in PocketBase: ${products.size} products, ${media.size} media.`);
  if (!apply) return console.log("Nothing changed. Re-run with --apply to write.");

  const added = { products: 0, media: 0 };
  for (const [i, p] of seed.entries()) {
    if (!products.has(p.key)) {
      const made = await create("sg_products", {
        slug: p.slug, name: p.name, category: p.category, category_label: p.categoryLabel, tagline: p.tagline, description: p.description,
        full_description: p.fullDescription, badge: p.badge, clear_view_note: p.clearViewNote, features: p.features, specs: p.specs,
        applications: p.applications, advantages: p.advantages, seo_title: p.seoTitle, seo_description: p.seoDescription,
        status: "published", sort_order: (i + 1) * 10, import_key: p.key,
        updated_at: "2026-12-22T00:00:00.000Z", // the date the sitemap already gives for these pages
      });
      products.set(p.key, made.id);
      added.products++;
    }
    for (const [n, m] of p.media.entries()) {
      const key = `site:${p.key}:${m.path}`;
      if (media.has(key)) continue;
      const buf = await fs.readFile(path.join(import.meta.dirname, "../public", m.path));
      const { width, height } = await sharp(buf).metadata();
      await create("sg_product_media", {
        product: products.get(p.key), kind: "image", uses: m.uses, path: m.path, label: m.label, width, height, bytes: buf.length,
        content_sha256: crypto.createHash("sha256").update(buf).digest("hex"), import_key: key, sort_order: (n + 1) * 10,
      });
      added.media++;
    }
  }
  console.log(`Added this run: ${added.products} products, ${added.media} media.`);
});
