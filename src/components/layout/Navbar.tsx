"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, ArrowRight, LogIn } from "lucide-react";
import { loginAction, navItems, primaryAction } from "@/content/navigation";
import { siteConfig } from "@/content/siteConfig";
import { Button } from "@/components/ui/Button";
import { MobileMenu } from "./MobileMenu";

export function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? "py-1.5 sm:py-2 bg-[#DDF0E7]/92 backdrop-blur-xl border-b border-[#59AA85]/40 shadow-[0_8px_28px_-6px_rgba(20,83,62,0.16)]"
            : "py-2 sm:py-2.5 lg:py-3 bg-[#E3F4EC]/82 backdrop-blur-xl border-b border-[#59AA85]/30 shadow-[0_4px_20px_-4px_rgba(20,83,62,0.10)]"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between min-h-[48px] sm:min-h-[58px] lg:min-h-[64px]">
            {/* Logo: Brand emblem + typography crisp against luminous frosted green crystal */}
            <Link
              href="/"
              className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#59AA85] rounded-md shrink-0 min-w-0"
              aria-label="SG Smart Glass Home"
            >
              <div className="relative w-[34px] sm:w-[48px] lg:w-[58px] h-[28px] sm:h-[40px] lg:h-[48px] transition-transform duration-200 group-hover:scale-[1.03] shrink-0">
                <Image
                  src={siteConfig.logo.primary}
                  alt={siteConfig.logo.alt}
                  fill
                  priority
                  className="object-contain object-left drop-shadow-[0_1px_3px_rgba(13,51,40,0.22)]"
                  sizes="(max-width: 640px) 34px, (max-width: 1024px) 48px, 58px"
                />
              </div>
              <div className="flex flex-col justify-center min-w-0">
                <span className="text-[13px] sm:text-base lg:text-xl font-extrabold tracking-tight text-[#0D3328] group-hover:text-[#286497] transition-colors leading-none whitespace-nowrap">
                  SG Smart Glass
                </span>
                <span className="text-[10px] sm:text-[11px] font-semibold text-[#1B6B4F] tracking-wider uppercase mt-1 hidden sm:block">
                  Smart Privacy
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav
              className="hidden lg:flex items-center gap-1 xl:gap-1.5 px-2.5 py-1.5 rounded-full bg-[#CEE8DD]/80 backdrop-blur-md border border-[#59AA85]/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]"
              aria-label="Main Navigation"
            >
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative px-2 xl:px-3.5 whitespace-nowrap py-1.5 text-sm font-medium rounded-full transition-all duration-200 ${
                      isActive
                        ? "text-white font-semibold bg-gradient-to-r from-[#3C9A73] to-[#286497] shadow-sm"
                        : "text-[#174236] hover:text-[#0D3328] hover:bg-[#E7F6EF]/80"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action CTA & Mobile Trigger */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <Button
                href={loginAction.href}
                variant="outline"
                size="responsive"
                className="!hidden lg:!inline-flex !px-2.5 xl:!px-5"
                rel="nofollow"
                icon={<LogIn className="w-4 h-4" />}
                iconPosition="left"
              >
                <span className="sr-only xl:not-sr-only">{loginAction.label}</span>
              </Button>

              <Button
                href={primaryAction.href}
                variant="primary"
                size="responsive"
                className="shadow-sm hover:shadow-md"
                icon={<ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
              >
                {primaryAction.label}
              </Button>

              {/* Mobile menu hamburger button */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-1.5 sm:p-2 rounded-lg text-[#124B3B] hover:text-[#286497] hover:bg-[#CEE8DD]/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#59AA85] transition-colors shrink-0 flex items-center justify-center"
                aria-label="Open navigation menu"
                aria-expanded={isMobileMenuOpen}
              >
                <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        currentPath={pathname}
      />
    </>
  );
}
