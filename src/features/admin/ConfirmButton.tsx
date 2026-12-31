"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** Submit button that locks while saving and can ask before destructive actions. */
export function ConfirmButton({ children, className, confirm, label, disabled }: {
  children: ReactNode;
  className: string;
  confirm?: string;
  label?: string;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      aria-label={label}
      disabled={pending || disabled}
      className={className}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
