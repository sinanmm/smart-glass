import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { allProducts, productCategories, type Product } from "@/content/products";
import { isDatabaseConfigured, listAll, logError, PbError } from "./pb";
import { ORDER } from "./projects";

export const PRODUCTS_TAG = "products";

export const MEDIA_USES = ["cover", "clear", "private", "site", "diagram", "gallery"] as const;
export type MediaUse = (typeof MEDIA_USES)[number];

export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  category: Product["category"];
  category_label: string;
  tagline: string;
  description: string;
  full_description: string;
  badge: string;
  clear_view_note: string;
  features: string[] | null;
  specs: Product["approvedSpecs"] | null;
  applications: string[] | null;
  advantages: NonNullable<Product["featuresAndAdvantages"]> | null;
  seo_title: string;
  seo_description: string;
  status: "draft" | "published";
  sort_order: number;
  updated_at: string;
}

interface MediaRecord {
  id: string;
  product: string;
  kind: "image" | "video";
  uses: MediaUse[];
  /** Set for images that ship with the website; uploaded media has `file` instead. */
  path: string;
  file: string;
  label: string;
  width: number;
  height: number;
}

export interface ProductMediaRow {
  id: string;
  product: string;
  kind: "image" | "video";
  uses: MediaUse[];
  url: string;
  label: string;
  width: number | null;
  height: number | null;
}

export const listProductMedia = async (filter: string, options?: { token: string }): Promise<ProductMediaRow[]> =>
  (await listAll<MediaRecord>("sg_product_media", { filter, sort: ORDER, fields: "id,product,kind,uses,path,file,label,width,height" }, options)).map(
    ({ id, product, kind, uses, path, file, label, width, height }) => ({
      id, product, kind, uses, label, url: path || `/product-media/${id}/${file}`, width: width || null, height: height || null,
    })
  );

const FALLBACK_IMAGE = "/images/hero/hero-smart-glass-clear.jpg";

export const coverOf = (media: ProductMediaRow[]) => {
  const images = media.filter((m) => m.kind === "image");
  return (["cover", "clear", "private"] as const).map((u) => images.find((m) => m.uses.includes(u))).find(Boolean) ?? images[0];
};

export function toProduct(p: ProductRow, media: ProductMediaRow[]): Product {
  const images = media.filter((m) => m.kind === "image");
  const url = (use: MediaUse) => images.find((m) => m.uses.includes(use))?.url;
  const clearImage = url("clear");
  const privateImage = url("private");
  // The clear/private slider replaces the image viewer, so gallery images are listed separately for those products.
  const slider = Boolean(clearImage && privateImage);
  const more = media.filter((m) => m.kind === "video" || (slider && m.uses.includes("gallery")));
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    categoryLabel: p.category_label || productCategories[p.category],
    tagline: p.tagline,
    description: p.description,
    fullDescription: p.full_description,
    image: coverOf(media)?.url ?? FALLBACK_IMAGE,
    clearImage,
    privateImage,
    siteImage: url("site"),
    diagramImage: url("diagram"),
    galleryItems: slider ? undefined : images.map((m) => ({ src: m.url, label: m.label || p.name, contain: m.uses.includes("diagram") })),
    moreMedia: more.map(({ id, kind, url, label, width, height }) => ({ id, kind, url, alt: label || p.name, width, height })),
    features: p.features ?? [],
    approvedSpecs: p.specs ?? [],
    applications: p.applications ?? [],
    featuresAndAdvantages: p.advantages?.length ? p.advantages : undefined,
    clearViewNote: p.clear_view_note || undefined,
    badge: p.badge || undefined,
    seoTitle: p.seo_title,
    seoDescription: p.seo_description,
    updatedAt: new Date(p.updated_at).toISOString(),
  };
}

export interface PublicProducts {
  /** database: live. static: not activated yet. unavailable: PocketBase cannot be read and nothing is known. */
  source: "database" | "static" | "unavailable";
  products: Product[];
  redirects: Record<string, string>;
}

// The last good answer. An outage must never bring back built-in products that were deleted or unpublished.
const memory = globalThis as typeof globalThis & { __sgProducts?: PublicProducts };

export async function getPublicProducts(): Promise<PublicProducts> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife({ stale: 60, revalidate: 60, expire: 86400 });

  const builtIn: PublicProducts = { source: "static", products: allProducts, redirects: {} };
  if (!isDatabaseConfigured()) return builtIn;
  try {
    const [setting] = await listAll<{ value: string }>("sg_settings", { filter: "key = 'products_source'" });
    if (setting?.value !== "database") return (memory.__sgProducts = builtIn);
    const [rows, media, redirects] = await Promise.all([
      listAll<ProductRow>("sg_products", { filter: "status = 'published'", sort: ORDER }),
      listProductMedia("product.status = 'published'"),
      listAll<{ old_slug: string; product: string }>("sg_product_redirects", { filter: "product.status = 'published'" }),
    ]);
    const slugs = new Map(rows.map((p) => [p.id, p.slug]));
    return (memory.__sgProducts = {
      source: "database",
      products: rows.map((p) => toProduct(p, media.filter((m) => m.product === p.id))),
      redirects: Object.fromEntries(redirects.filter((r) => slugs.has(r.product)).map((r) => [r.old_slug, slugs.get(r.product)!])),
    });
  } catch (e) {
    // The migration has not been run yet, so the collection does not exist.
    if (e instanceof PbError && e.status === 404 && /collection context/i.test(e.message)) return builtIn;
    logError("products", e);
    cacheLife({ stale: 30, revalidate: 30, expire: 300 });
    return memory.__sgProducts ?? { source: "unavailable", products: [], redirects: {} };
  }
}

/** For product pages: failing keeps the last good page online (or stops a build) instead of publishing an empty one. */
export async function requirePublicProducts() {
  const result = await getPublicProducts();
  if (result.source === "unavailable") throw new Error("Products are temporarily unavailable");
  return result;
}

/** Only what the catalogue cards show. */
export const toProductCards = (products: Product[]) =>
  products.map(({ id, slug, name, category, categoryLabel, tagline, description, image, badge, features }) => ({
    id, slug, name, category, categoryLabel, tagline, description, image, badge, features: features.slice(0, 3),
  }));
