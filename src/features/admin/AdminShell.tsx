import type { ReactNode } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { logoutAction } from "@/server/actions";
import { smallButton } from "./form";

export function AdminShell({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <Container>
      <nav aria-label="Dashboard" className="flex flex-wrap items-center gap-2 mb-6">
        <Link href="/admin" className={smallButton}>Projects</Link>
        <Link href="/admin/products" className={smallButton}>Products</Link>
        <Link href="/admin/password" className={smallButton}>Change password</Link>
        <form action={logoutAction} className="ml-auto">
          <button className={smallButton}>Log out</button>
        </form>
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D3328] tracking-tight">{title}</h1>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
    </Container>
  );
}
