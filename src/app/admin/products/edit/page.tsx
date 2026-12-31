import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell } from "@/features/admin/AdminShell";
import { ConfirmButton } from "@/features/admin/ConfirmButton";
import { smallButton, StatusPill } from "@/features/admin/form";
import { ProductForm } from "@/features/admin/ProductForm";
import { ProductMediaManager } from "@/features/admin/ProductMediaManager";
import { getAdminProduct } from "@/server/admin-products";
import { setProductStatusAction } from "@/server/product-actions";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ searchParams }: PageProps<"/admin/products/edit">) {
  const { row, media, product } = await getAdminProduct((await searchParams).id);
  const live = row.status === "published";
  return (
    <AdminShell
      title="Edit product"
      actions={
        <>
          <span className="self-center"><StatusPill status={row.status} /></span>
          <Link href={`/admin/products/preview?id=${row.id}`} className={smallButton}>Preview</Link>
          {live && <Link href={`/products/${row.slug}`} className={smallButton}>View on website</Link>}
          <form action={setProductStatusAction}>
            <input type="hidden" name="id" value={row.id} />
            <input type="hidden" name="status" value={live ? "draft" : "published"} />
            <ConfirmButton className={smallButton}>{live ? "Unpublish" : "Publish"}</ConfirmButton>
          </form>
        </>
      }
    >
      <ProductForm product={product} />
      <ProductMediaManager productId={row.id} media={media} />
    </AdminShell>
  );
}
