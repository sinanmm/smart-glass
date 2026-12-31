import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { productCategories } from "@/content/products";
import { AdminShell } from "@/features/admin/AdminShell";
import { ConfirmButton } from "@/features/admin/ConfirmButton";
import { dangerButton, inputClass, panel, smallButton, StatusPill } from "@/features/admin/form";
import { requireAdmin } from "@/server/auth";
import { listAll, listPage, quote } from "@/server/pb";
import { deleteProductAction, moveProductAction, setProductStatusAction } from "@/server/product-actions";
import { coverOf, listProductMedia, type ProductRow } from "@/server/products";
import { ORDER } from "@/server/projects";

export const metadata: Metadata = { title: "Products" };

const PAGE_SIZE = 20;

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const { token } = await requireAdmin();
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const q = one("q").trim().slice(0, 100);
  const category = Object.hasOwn(productCategories, one("category")) ? one("category") : "";
  const status = ["draft", "published"].includes(one("status")) ? one("status") : "";
  const filtered = Boolean(q || category || status);

  const where: string[] = [];
  if (q && quote(q) === "''") where.push("id = ''"); // nothing searchable was typed
  else if (q) where.push(`(${["name", "tagline", "description", "slug"].map((f) => `${f} ~ ${quote(q)}`).join(" || ")})`);
  if (category) where.push(`category = ${quote(category)}`);
  if (status) where.push(`status = ${quote(status)}`);
  const list = (page: number) =>
    listPage<ProductRow>("sg_products", { filter: where.join(" && "), sort: ORDER, page, perPage: PAGE_SIZE }, { token });

  let page = Math.max(1, Number.parseInt(one("page"), 10) || 1);
  let result = await list(page);
  const total = result.totalItems;
  const pages = Math.max(1, result.totalPages);
  if (page > pages) result = await list((page = pages));
  const rows = result.items;
  const [media, [setting]] = await Promise.all([
    rows.length ? listProductMedia(rows.map((p) => `product = '${p.id}'`).join(" || "), { token }) : [],
    listAll<{ value: string }>("sg_settings", { filter: "key = 'products_source'" }),
  ]);
  const filesOf = (id: string) => {
    const files = media.filter((m) => m.product === id);
    return { count: files.length, cover: coverOf(files)?.url };
  };
  const pageHref = (p: number) => `/admin/products?${new URLSearchParams({ q, category, status, page: String(p) })}`;

  return (
    <AdminShell title="Products" actions={<Link href="/admin/products/new" className={`${smallButton} !bg-[#14533E] !text-white`}>Add product</Link>}>
      {setting?.value !== "database" && (
        <p className="mb-5 text-sm font-semibold text-[#6B4E00] bg-[#F3E8C8] rounded-lg p-3">
          The website still shows its built-in products. Changes here go live once the import has been verified and activated.
        </p>
      )}
      <form className={`${panel} p-4 mb-5 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]`}>
        <input type="search" name="q" defaultValue={q} placeholder="Search name or description" aria-label="Search products" className={inputClass} />
        <select name="category" defaultValue={category} aria-label="Category" className={inputClass}>
          <option value="">All categories</option>
          {Object.entries(productCategories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <select name="status" defaultValue={status} aria-label="Status" className={inputClass}>
          <option value="">Any status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <button className={smallButton}>Apply</button>
      </form>

      <p className="text-sm text-[#244F42] mb-3">
        {total} {total === 1 ? "product" : "products"}
        {filtered && <> found. <Link href="/admin/products" className="font-semibold underline">Clear filters</Link> to change the display order.</>}
      </p>

      <ul className="space-y-3">
        {rows.map((p, i) => {
          const position = (page - 1) * PAGE_SIZE + i;
          const { count, cover } = filesOf(p.id);
          return (
            <li key={p.id} className={`${panel} p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center gap-4`}>
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <div className="relative w-24 h-16 shrink-0 rounded-lg overflow-hidden bg-[#D4ECE2]">
                  {cover && <Image src={cover} alt="" fill sizes="96px" className="object-cover" />}
                </div>
                <div className="min-w-0">
                  <Link href={`/admin/products/edit?id=${p.id}`} className="block font-bold text-[#0D3328] hover:text-[#286497] break-words">{p.name}</Link>
                  <p className="mt-1 text-xs text-[#244F42] flex flex-wrap items-center gap-x-2 gap-y-1">
                    <StatusPill status={p.status} />
                    <span>{p.category_label || productCategories[p.category]}</span>
                    <span>{count} files</span>
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!filtered && (
                  <form action={moveProductAction} className="flex gap-1">
                    <input type="hidden" name="id" value={p.id} />
                    <button name="dir" value="up" aria-label={`Move ${p.name} up`} disabled={position === 0} className={smallButton}>↑</button>
                    <button name="dir" value="down" aria-label={`Move ${p.name} down`} disabled={position === total - 1} className={smallButton}>↓</button>
                  </form>
                )}
                <Link href={`/admin/products/edit?id=${p.id}`} className={smallButton}>Edit</Link>
                <Link href={`/admin/products/preview?id=${p.id}`} className={smallButton}>Preview</Link>
                <form action={setProductStatusAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="status" value={p.status === "published" ? "draft" : "published"} />
                  <ConfirmButton className={smallButton}>{p.status === "published" ? "Unpublish" : "Publish"}</ConfirmButton>
                </form>
                <form action={deleteProductAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <ConfirmButton className={dangerButton} confirm={`Delete "${p.name}" and its uploaded files? This cannot be undone.`}>Delete</ConfirmButton>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
      {total === 0 && <p className={`${panel} p-8 text-center text-sm text-[#244F42]`}>{filtered ? "No products match these filters." : "No products yet. Add the first one."}</p>}

      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-center gap-3 mt-6 text-sm text-[#244F42]">
          {page > 1 && <Link href={pageHref(page - 1)} className={smallButton}>Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={pageHref(page + 1)} className={smallButton}>Next</Link>}
        </nav>
      )}
    </AdminShell>
  );
}
