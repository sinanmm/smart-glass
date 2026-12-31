import { revalidateTag } from "next/cache";
import { audit, getAdmin } from "@/server/auth";
import { isForeignUpload, UploadError, withUpload } from "@/server/media";
import { create, isDuplicate, isId, listAll, logError, update } from "@/server/pb";
import { PRODUCTS_TAG, type MediaUse } from "@/server/products";

const fail = (message: string, status: number) => Response.json({ message }, { status });
const DUPLICATE = "This file is already in the product.";

/** Raw-body upload: POST /admin/products/media?product=<id>[&replace=<media id>]. The body is streamed to disk, not buffered. */
export async function POST(req: Request) {
  if (isForeignUpload(req)) return fail("Request blocked.", 403);
  try {
    const admin = await getAdmin();
    if (!admin) return fail("Please log in again.", 401);
    const params = new URL(req.url).searchParams;
    const product = params.get("product");
    const replace = params.get("replace");
    if (!isId(product) || (replace !== null && !isId(replace)) || !req.body) return fail("Invalid request.", 400);
    const [found] = await listAll("sg_products", { filter: `id = '${product}'`, fields: "id" }, admin);
    if (!found) return fail("Product not found.", 404);
    const existing = await listAll<{ id: string; content_sha256: string; sort_order: number; uses: MediaUse[] }>(
      "sg_product_media", { filter: `product = '${product}'`, fields: "id,content_sha256,sort_order,uses" }, admin
    );
    const target = existing.find((m) => m.id === replace);
    if (replace && !target) return fail("The file to replace no longer exists.", 404);

    const saved = await withUpload(req.body, async (media) => {
      if (existing.some((m) => m.content_sha256 === media.sha256)) return false;
      const form = new FormData();
      const values = {
        kind: media.kind, path: "", bytes: media.bytes, content_sha256: media.sha256, width: media.width ?? 0, height: media.height ?? 0,
        ...(!target && { product, sort_order: Math.max(0, ...existing.map((m) => m.sort_order)) + 10 }),
      };
      for (const [k, v] of Object.entries(values)) form.set(k, String(v));
      // A replacement takes over the label, position and uses. The first image of a product becomes its cover.
      const uses = media.kind === "video" ? ["gallery"] : (target?.uses ?? (existing.length ? ["gallery"] : ["gallery", "cover"]));
      for (const use of uses) form.append("uses", use);
      form.set("file", media.file);
      if (target) await update("sg_product_media", target.id, admin.token, form, 300_000);
      else await create("sg_product_media", admin.token, form, 300_000);
      return true;
    });
    if (!saved) return fail(DUPLICATE, 409);
    await audit(admin, target ? "product.media.replaced" : "product.media.uploaded", `product:${product}`);
    revalidateTag(PRODUCTS_TAG, { expire: 0 });
    return Response.json({ ok: true });
  } catch (e) {
    if (e instanceof UploadError) return fail(e.message, 400);
    if (isDuplicate(e)) return fail(DUPLICATE, 409);
    logError("product.upload", e);
    return fail("Upload failed. Please try again.", 500);
  }
}
