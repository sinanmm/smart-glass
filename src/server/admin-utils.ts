import "server-only";
import { z } from "zod";
import { isId, listAll, update } from "./pb";
import { ORDER } from "./projects";

export const id = z.string().refine(isId);
export const text = (max: number) => z.string().trim().max(max).default("");

export const slugify = (s: string) =>
  s.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120).replace(/-+$/, "");

/** Rewrites an ordered list with one item moved a step, which also repairs duplicate positions. */
export async function reorder(
  collection: "sg_projects" | "sg_media" | "sg_products" | "sg_product_media",
  filter: string, moved: string, dir: string, token: string
) {
  const rows = await listAll<{ id: string; sort_order: number }>(collection, { filter, sort: ORDER, fields: "id,sort_order" }, { token });
  const from = rows.findIndex((r) => r.id === moved);
  const to = from + (dir === "up" ? -1 : 1);
  if (from < 0 || to < 0 || to >= rows.length) return;
  [rows[from], rows[to]] = [rows[to], rows[from]];
  for (const [i, row] of rows.entries()) {
    const sort_order = (i + 1) * 10;
    if (row.sort_order !== sort_order) await update(collection, row.id, token, { sort_order });
  }
}
