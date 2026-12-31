import "server-only";
import { notFound } from "next/navigation";
import { requireAdmin } from "./auth";
import { isId, listAll } from "./pb";
import { listProductMedia, toProduct, type ProductRow } from "./products";

/** Loads any product, published or not, for a signed-in admin. */
export async function getAdminProduct(id: string | string[] | undefined) {
  const { token } = await requireAdmin();
  if (!isId(id)) notFound();
  const [[row], media] = await Promise.all([
    listAll<ProductRow>("sg_products", { filter: `id = '${id}'` }, { token }),
    listProductMedia(`product = '${id}'`, { token }),
  ]);
  if (!row) notFound();
  return { row, media, product: toProduct(row, media) };
}
