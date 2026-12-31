import type { Metadata } from "next";
import { AdminShell } from "@/features/admin/AdminShell";
import { PasswordForm } from "@/features/admin/AuthForms";
import { panel } from "@/features/admin/form";
import { requireAdmin } from "@/server/auth";

export const metadata: Metadata = { title: "Change password" };

export default async function PasswordPage() {
  const admin = await requireAdmin({ allowPendingPassword: true });
  return (
    <AdminShell title="Change password">
      <div className={`${panel} max-w-md p-6`}>
        {admin.mustChangePassword && (
          <p className="mb-5 text-sm font-semibold text-[#6B4E00] bg-[#F3E8C8] rounded-lg p-3">
            Your old password was stored without protection. Choose a new one to open the dashboard.
          </p>
        )}
        <PasswordForm />
      </div>
    </AdminShell>
  );
}
