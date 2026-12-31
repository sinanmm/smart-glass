import type { ReactNode } from "react";
import type { FormState } from "@/server/actions";

export const inputClass =
  "w-full px-3.5 py-2.5 rounded-lg bg-white/85 border border-[#59AA85]/50 text-sm text-[#0D3328] focus:outline-none focus:ring-2 focus:ring-[#59AA85]";
export const smallButton =
  "inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-[#59AA85]/50 bg-white/80 text-[#14533E] hover:bg-[#D4ECE2] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#59AA85]";
export const dangerButton = `${smallButton} !text-[#9B1C1C] !border-[#9B1C1C]/40 hover:!bg-[#FBE9E9]`;
export const panel = "rounded-2xl bg-white/80 border border-[#59AA85]/40 shadow-sm";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold text-[#14533E] mb-1.5">{label}</span>
      {children}
      {hint && <span className="block mt-1 text-xs text-[#2E5D4F]">{hint}</span>}
    </label>
  );
}

export function StatusPill({ status }: { status: "draft" | "published" }) {
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${status === "published" ? "bg-[#CBE6DB] text-[#14533E]" : "bg-[#F3E8C8] text-[#6B4E00]"}`}>
      {status === "published" ? "Published" : "Draft"}
    </span>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  return (
    <p role="status" className={`text-sm font-semibold ${state.error ? "text-[#9B1C1C]" : "text-[#14533E]"} empty:hidden`}>
      {state.error ?? (state.saved ? "Saved." : "")}
    </p>
  );
}
