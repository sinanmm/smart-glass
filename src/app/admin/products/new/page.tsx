import type { Metadata } from "next";
import { AdminShell } from "@/features/admin/AdminShell";
import { ProductForm } from "@/features/admin/ProductForm";
import { requireAdmin } from "@/server/auth";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  await requireAdmin();
  return (
    <AdminShell title="Add product">
      <ProductForm />
    </AdminShell>
  );
}
