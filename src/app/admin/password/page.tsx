import type { Metadata } from "next";
import { AdminShell } from "@/features/admin/AdminShell";
import { PasswordForm } from "@/features/admin/AuthForms";
import { panel } from "@/features/admin/form";
import { requireAdmin } from "@/server/auth";

export const metadata: Metadata = { title: "Change password" };

export default async function PasswordPage() {
  await requireAdmin();
  return (
    <AdminShell title="Change password">
      <div className={`${panel} max-w-md p-6`}>
        <PasswordForm />
      </div>
    </AdminShell>
  );
}
