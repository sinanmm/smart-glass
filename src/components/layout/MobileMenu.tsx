"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, ArrowRight, Phone, Mail, MapPin, Download, LogIn } from "lucide-react";
import { loginAction, navItems, primaryAction } from "@/content/navigation";
import { siteConfig } from "@/content/siteConfig";
import { Button } from "@/components/ui/Button";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  currentPath: string;
}

export function MobileMenu({ isOpen, onClose, currentPath }: MobileMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const firstFocusableRef = useRef<HTMLButtonElement>(null);

  // Trap focus and close on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    // Prevent background scrolling
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);
    firstFocusableRef.current?.focus();

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation Menu"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        ref={menuRef}
        className="fixed inset-y-0 right-0 w-full max-w-sm bg-gradient-to-b from-[#E5F5EE] via-[#D8EDE4] to-[#CBE5DA] border-l border-[#59AA85]/40 text-[#0D3328] shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#59AA85]/30 bg-[#DCF0E7]/85 backdrop-blur-md">
          <Link href="/" onClick={onClose} className="flex items-center gap-2.5">
            <div className="relative w-[48px] h-[40px]">
              <Image
                src={siteConfig.logo.primary}
                alt={siteConfig.brandName}
                fill
                className="object-contain object-left drop-shadow-[0_1px_2px_rgba(13,51,40,0.2)]"
                sizes="48px"
              />
            </div>
            <span className="text-base font-bold tracking-tight text-[#0D3328]">
              SG Smart Glass
            </span>
          </Link>

          <button
            ref={firstFocusableRef}
            onClick={onClose}
            className="p-2 rounded-lg text-[#1B4F40] hover:text-[#286497] hover:bg-[#CBE5DA] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#59AA85]"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Navigation Links */}
        <nav className="px-6 py-6 space-y-1">
          {navItems.map((item) => {
            const isActive =
              currentPath === item.href ||
              (item.href !== "/" && currentPath.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`group flex items-center justify-between px-3.5 py-3 rounded-xl text-base font-medium transition-all ${isActive
                  ? "bg-gradient-to-r from-[#3C9A73] to-[#286497] text-white font-semibold shadow-sm"
                  : "text-[#164236] hover:bg-[#E7F6EF]/75 hover:text-[#0D3328]"
                  }`}
              >
                <div>
                  <div>{item.label}</div>
                  {item.description && (
                    <span className={`text-xs block font-normal ${isActive ? "text-emerald-50/90" : "text-[#2E5D4F]"}`}>
                      {item.description}
                    </span>
                  )}
                </div>
                <ArrowRight
                  className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${isActive ? "text-white" : "text-[#3B7362] group-hover:text-[#0D3328]"
                    }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Action Button & Contact Info */}
        <div className="p-6 border-t border-[#59AA85]/30 bg-[#CBE5DA]/85 space-y-3">
          <Button
            href={primaryAction.href}
            variant="primary"
            size="lg"
            className="w-full justify-center shadow-md font-bold"
            onClick={onClose}
          >
            {primaryAction.label}
          </Button>

          <Button
            href={loginAction.href}
            variant="outline"
            size="md"
            className="w-full justify-center"
            onClick={onClose}
            rel="nofollow"
            icon={<LogIn className="w-4 h-4" />}
            iconPosition="left"
          >
            {loginAction.label}
          </Button>

          <a
            href={siteConfig.brochure.url}
            download={siteConfig.brochure.filename}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#E6F5EE]/85 border border-[#59AA85]/45 text-xs font-semibold text-[#14533E] hover:bg-[#E6F5EE] transition-colors shadow-xs"
          >
            <Download className="w-4 h-4 text-[#1B6B4F]" />
            <span>Download Company Brochure (PDF)</span>
          </a>

          <div className="pt-2 text-xs text-[#244F42] space-y-2">
            <a
              href={`tel:${siteConfig.contact.indiaPrimary.tel}`}
              className="flex items-center gap-2 hover:text-[#286497]"
            >
              <Phone className="w-3.5 h-3.5 text-[#1B6B4F]" />
              <span>{siteConfig.contact.indiaPrimary.display}</span>
            </a>
            <div className="flex items-start gap-2">
              <Mail className="w-3.5 h-3.5 text-[#1B6B4F] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="hover:text-[#286497] block"
                >
                  {siteConfig.contact.email}
                </a>
                <a
                  href={`mailto:${siteConfig.contact.salesEmail}`}
                  className="hover:text-[#286497] block"
                >
                  {siteConfig.contact.salesEmail}
                </a>
              </div>
            </div>
            <a
              href={siteConfig.contact.address.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2 pt-1 text-[11px] font-semibold text-[#14533E] hover:text-[#286497] transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#1B6B4F] shrink-0 mt-0.5" />
              <span>{siteConfig.contact.address.city}, {siteConfig.contact.address.state} (Get Directions)</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
