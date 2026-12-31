import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { LoginForm } from "@/features/admin/AuthForms";
import { panel } from "@/features/admin/form";
import { getAdmin } from "@/server/auth";
import { isDatabaseConfigured, logError } from "@/server/db";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage() {
  await connection(); // stop prerendering here, so the catch below only ever sees real errors
  const admin = isDatabaseConfigured() ? await getAdmin().catch((e) => logError("session", e)) : null;
  if (admin) redirect("/admin");
  return (
    <div className={`${panel} max-w-md mx-4 sm:mx-auto p-6 sm:p-8`}>
      <h1 className="text-2xl font-extrabold text-[#0D3328] mb-6">Admin login</h1>
      <LoginForm />
    </div>
  );
}
