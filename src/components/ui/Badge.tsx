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
    blue: "bg-white/15 text-white border border-white/30 backdrop-blur-xs",
    teal: "bg-[#66BEAE]/20 text-[#66BEAE] border border-[#66BEAE]/40 backdrop-blur-xs",
    neutral: "bg-white/10 text-slate-200 border border-white/20",
    outline: "bg-transparent text-white border border-white/35",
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
