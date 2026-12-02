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
    blue: "bg-[#D2EAE0]/90 text-[#14533E] border border-[#59AA85]/45 backdrop-blur-xs shadow-2xs",
    teal: "bg-[#C7E6DA]/95 text-[#104A38] border border-[#59AA85]/55 backdrop-blur-xs shadow-2xs",
    neutral: "bg-[#E2F2EB]/85 text-[#1D4B3D] border border-[#59AA85]/35",
    outline: "bg-[#E2F2EB]/60 text-[#14533E] border border-[#59AA85]/45",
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
