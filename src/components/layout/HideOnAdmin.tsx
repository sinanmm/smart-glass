"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

export function HideOnAdmin({ children }: { children: ReactNode }) {
  return usePathname().startsWith("/admin") ? null : children;
}
