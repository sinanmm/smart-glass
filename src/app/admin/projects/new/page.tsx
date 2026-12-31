import type { Metadata } from "next";
import { AdminShell } from "@/features/admin/AdminShell";
import { ProjectForm } from "@/features/admin/ProjectForm";
import { requireAdmin } from "@/server/auth";

export const metadata: Metadata = { title: "Add project" };

export default async function NewProjectPage() {
  await requireAdmin();
  return (
    <AdminShell title="Add project">
      <ProjectForm />
    </AdminShell>
  );
}
