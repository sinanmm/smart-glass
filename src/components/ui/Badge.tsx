import { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "blue" | "teal" | "neutral" | "outline";
  size?: "sm" | "md";
  className?: string;
}

export function Badge({
  children,
  variant = "blue",
  size = "md",
  className = "",
}: BadgeProps) {
  const variantStyles = {
    blue: "bg-[#E9F3FB] text-[#1D4D75] border border-[#C6DDF0] shadow-2xs",
    teal: "bg-[#E7F7F4] text-[#177064] border border-[#B2E3DA] shadow-2xs",
    neutral: "bg-white/85 text-slate-700 border border-[#D4E4F0]",
    outline: "bg-white/60 text-[#286497] border border-[#B8D2E6]",
  };

  const sizeStyles = {
    sm: "text-[11px] font-semibold px-2.5 py-0.5 tracking-wider uppercase",
    md: "text-xs font-semibold px-3 py-1 tracking-wider uppercase",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
