"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "./actions";
import { id, reorder, slugify, text } from "./admin-utils";
import { audit, requireAdmin } from "./auth";
import { create, isDuplicate, listAll, logError, quote, remove, update } from "./pb";
import { MEDIA_USES, PRODUCTS_TAG, type MediaUse, type ProductRow } from "./products";

/** One entry per line. */
const lines = (max: number) =>
  text(max * 300).transform((v) => v.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, max));

/** Rows from PairsField, sent as JSON. Completely empty rows are dropped. */
const pairs = <A extends string, B extends string>(a: A, b: B) =>
  z.string().max(40_000).default("[]").transform((v, ctx) => {
    const cell = z.string().trim().max(1000);
    let raw: unknown;
    try {
      raw = JSON.parse(v);
    } catch {
      raw = null;
    }
    const rows = z.array(z.tuple([cell, cell])).max(40).safeParse(raw);
    if (!rows.success) {
      ctx.addIssue({ code: "custom", message: "Check the table rows: up to 40 rows and 1,000 characters per field." });
      return z.NEVER;
    }
    return rows.data.filter((r) => r[0] || r[1]).map((r) => ({ [a]: r[0], [b]: r[1] }) as Record<A | B, string>);
  });

const productSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(200),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(120)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "The URL name may only contain letters, numbers and single hyphens."),
  category: z.enum(["smart-film", "glass-profiles"]),
  categoryLabel: text(100),
  tagline: text(200),
  description: z.string().trim().min(1, "A short description is required.").max(1000),
  fullDescription: text(5000),
  badge: text(60),
  clearViewNote: text(500),
  features: lines(30),
  applications: lines(30),
  specs: pairs("label", "value"),
  advantages: pairs("feature", "advantage"),
  seoTitle: text(200),
  seoDescription: text(320),
});

export async function saveProductAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const raw = Object.fromEntries(form);
  const parsed = productSchema.safeParse({ ...raw, slug: raw.slug || slugify(String(raw.name ?? "")) });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const v = parsed.data;
  const { token } = admin;
  const productId = raw.id ? id.parse(raw.id) : "";
  const [current] = productId ? await listAll<ProductRow>("sg_products", { filter: `id = '${productId}'` }, admin) : [];
  if (productId && !current) return { error: "This product no longer exists." };

  const values = {
    name: v.name,
    slug: v.slug,
    category: v.category,
    category_label: v.categoryLabel,
    tagline: v.tagline,
    description: v.description,
    full_description: v.fullDescription,
    badge: v.badge,
    clear_view_note: v.clearViewNote,
    features: v.features,
    applications: v.applications,
    specs: v.specs,
    advantages: v.advantages,
    seo_title: v.seoTitle,
    seo_description: v.seoDescription,
    updated_at: new Date().toISOString(),
  };
  let savedId = productId;
  try {
    const [redirected] = await listAll<{ id: string; product: string }>("sg_product_redirects", { filter: `old_slug = ${quote(v.slug)}` }, admin);
    if (redirected && redirected.product !== productId) return { error: "That URL name was used by another product and still redirects to it." };
    if (current) {
      await update("sg_products", current.id, token, values);
      if (current.slug !== v.slug) {
        // Old links keep working through a permanent redirect.
        if (redirected) await remove("sg_product_redirects", redirected.id, admin);
        await create("sg_product_redirects", token, { old_slug: current.slug, product: current.id });
      }
    } else {
      const [last] = await listAll<ProductRow>("sg_products", { sort: "-sort_order", fields: "id,sort_order" }, admin);
      savedId = (await create<ProductRow>("sg_products", token, { ...values, status: "draft", sort_order: (last?.sort_order ?? 0) + 10 })).id;
    }
  } catch (e) {
    if (isDuplicate(e)) return { error: "Another product already uses this URL name." };
    logError("product.save", e);
    return { error: "The product could not be saved. Please try again." };
  }
  await audit(admin, current ? "product.updated" : "product.created", v.slug);
  updateTag(PRODUCTS_TAG);
  if (!current) redirect(`/admin/products/edit?id=${savedId}`);
  return { saved: true };
}

async function productOf(form: FormData) {
  const admin = await requireAdmin();
  const [product] = await listAll<ProductRow>("sg_products", { filter: `id = '${id.parse(form.get("id"))}'` }, admin);
  if (!product) redirect("/admin/products");
  return { admin, product };
}

export async function setProductStatusAction(form: FormData) {
  const { admin, product } = await productOf(form);
  const status = z.enum(["draft", "published"]).parse(form.get("status"));
  await update("sg_products", product.id, admin.token, { status, updated_at: new Date().toISOString() });
  await audit(admin, status === "published" ? "product.published" : "product.unpublished", product.slug);
  updateTag(PRODUCTS_TAG);
}

export async function deleteProductAction(form: FormData) {
  const { admin, product } = await productOf(form);
  await remove("sg_products", product.id, admin); // media with its files and redirects cascade
  await audit(admin, "product.deleted", product.slug);
  updateTag(PRODUCTS_TAG);
  redirect("/admin/products");
}

export async function moveProductAction(form: FormData) {
  const { admin, product } = await productOf(form);
  await reorder("sg_products", "", product.id, String(form.get("dir")), admin.token);
  await audit(admin, "product.reordered", product.slug);
  updateTag(PRODUCTS_TAG);
}

async function mediaOf(form: FormData) {
  const admin = await requireAdmin();
  const [media] = await listAll<{ id: string; product: string; kind: string; uses: MediaUse[] }>(
    "sg_product_media", { filter: `id = '${id.parse(form.get("mediaId"))}'` }, admin
  );
  if (!media) redirect("/admin/products");
  return { admin, media };
}

export async function updateProductMediaAction(_: FormState, form: FormData): Promise<FormState> {
  const { admin, media } = await mediaOf(form);
  const parsed = z
    .object({ label: text(255), uses: z.array(z.enum(MEDIA_USES)) })
    .safeParse({ label: form.get("label") ?? "", uses: form.getAll("uses") });
  if (!parsed.success) return { error: "Check the label and use." };
  const { label } = parsed.data;
  const uses: MediaUse[] = media.kind === "video" || !parsed.data.uses.length ? ["gallery"] : parsed.data.uses;
  try {
    await update("sg_product_media", media.id, admin.token, { label, uses });
    // Apart from the gallery, each use belongs to one image: the previous image gives it up.
    const taken: MediaUse[] = uses.filter((u) => u !== "gallery");
    const others = taken.length
      ? await listAll<{ id: string; uses: MediaUse[] }>("sg_product_media", { filter: `product = '${media.product}' && id != '${media.id}'`, fields: "id,uses" }, admin)
      : [];
    for (const other of others) {
      const left = other.uses.filter((u) => !taken.includes(u));
      if (left.length < other.uses.length) await update("sg_product_media", other.id, admin.token, { uses: left.length ? left : ["gallery"] });
    }
  } catch (e) {
    logError("product.media", e);
    return { error: "Could not save. Please try again." };
  } finally {
    updateTag(PRODUCTS_TAG);
  }
  await audit(admin, "product.media.updated", `media:${media.id}`);
  return { saved: true };
}

export async function moveProductMediaAction(form: FormData) {
  const { admin, media } = await mediaOf(form);
  await reorder("sg_product_media", `product = '${media.product}'`, media.id, String(form.get("dir")), admin.token);
  updateTag(PRODUCTS_TAG);
}

export async function deleteProductMediaAction(form: FormData) {
  const { admin, media } = await mediaOf(form);
  await remove("sg_product_media", media.id, admin); // PocketBase deletes the stored file with it
  await audit(admin, "product.media.deleted", `product:${media.product}`);
  updateTag(PRODUCTS_TAG);
}
