"use client";

import { useState, useCallback, PointerEvent, TouchEvent } from "react";
import Image from "next/image";
import { Eye, Shield, SlidersHorizontal, Building2, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export interface GalleryItem {
  src: string;
  label: string;
}

interface ProductMediaShowcaseProps {
  productName: string;
  category: "smart-film" | "glass-profiles";
  badge?: string;
  primaryImage: string;
  clearImage?: string;
  privateImage?: string;
  siteImage?: string;
  galleryItems?: GalleryItem[];
}

export function ProductMediaShowcase({
  productName,
  category,
  badge,
  primaryImage,
  clearImage,
  privateImage,
  siteImage,
  galleryItems = [],
}: ProductMediaShowcaseProps) {
  const hasComparison = Boolean(clearImage && privateImage);
  const [sliderPos, setSliderPos] = useState<number>(52);
  const [isDragging, setIsDragging] = useState(false);

  // For profiles, lead with site installation photo on individual pages
  const defaultGallerySrc =
    category === "glass-profiles" && siteImage ? siteImage : primaryImage;
  const [activeSrc, setActiveSrc] = useState<string>(defaultGallerySrc);

  const activeItem =
    galleryItems.find((item) => item.src === activeSrc) ||
    ({ src: activeSrc, label: category === "glass-profiles" ? "Site Installation" : productName } satisfies GalleryItem);

  const updateSliderFromX = useCallback((clientX: number, target: HTMLElement) => {
    const rect = target.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = (x / rect.width) * 100;
    setSliderPos(percent);
  }, []);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateSliderFromX(e.clientX, e.currentTarget);
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length > 0) {
      updateSliderFromX(e.touches[0].clientX, e.currentTarget);
    }
  };

  if (hasComparison && clearImage && privateImage) {
    return (
      <div className="space-y-4">
        {/* Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#59AA85] animate-pulse" />
            <span className="text-xs font-bold text-[#0D3328] uppercase tracking-wider">
              Interactive Comparison (Clear vs Private)
            </span>
          </div>

          <div className="inline-flex rounded-xl bg-[#CBE6DB]/90 p-1 border border-[#59AA85]/45 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setSliderPos(98)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                sliderPos >= 75
                  ? "bg-gradient-to-r from-[#3C9A73] to-[#286497] text-white shadow-xs"
                  : "text-[#14533E] hover:text-[#0D3328]"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Clear (ON)
            </button>
            <button
              type="button"
              onClick={() => setSliderPos(50)}
              className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                sliderPos > 25 && sliderPos < 75
                  ? "bg-[#14533E] text-white shadow-xs"
                  : "text-[#14533E] hover:text-[#0D3328]"
              }`}
            >
              Split
            </button>
            <button
              type="button"
              onClick={() => setSliderPos(2)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                sliderPos <= 25
                  ? "bg-[#0F2C24] text-white shadow-xs"
                  : "text-[#14533E] hover:text-[#0D3328]"
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Private (OFF)
            </button>
          </div>
        </div>

        {/* Interactive Split Comparison Viewport */}
        <div
          className="relative aspect-[4/3] w-full [container-type:inline-size] rounded-3xl overflow-hidden select-none touch-none cursor-ew-resize bg-[#16382E] border border-[#59AA85]/40 shadow-xl"
          onPointerDown={(e) => {
            setIsDragging(true);
            updateSliderFromX(e.clientX, e.currentTarget);
          }}
          onPointerUp={() => setIsDragging(false)}
          onPointerLeave={() => setIsDragging(false)}
          onPointerMove={handlePointerMove}
          onTouchMove={handleTouchMove}
          role="slider"
          aria-label={`${productName} Clear versus Private comparison slider`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(sliderPos)}
        >
          {/* Base Image: PRIVATE (Power OFF) */}
          <div className="absolute inset-0 w-full h-full">
            <Image
              src={privateImage}
              alt={`${productName} — Private Frosted Mode (Power OFF)`}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 700px"
            />
            <div className="absolute bottom-2.5 right-2.5 sm:bottom-4 sm:right-4 bg-[#0F2C24]/88 backdrop-blur-md text-white px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold tracking-wider uppercase shadow-md flex items-center gap-1.5 border border-[#59AA85]/40">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#66BEAE]" />
              <span>Private (OFF)</span>
            </div>
          </div>

          {/* Clipped Image: CLEAR (Power ON) */}
          <div
            className="absolute inset-0 h-full overflow-hidden"
            style={{ width: `${sliderPos}%` }}
          >
            <div className="relative h-full w-[100cqw] max-w-none">
              <Image
                src={clearImage}
                alt={`${productName} — Transparent Clear Mode (Power ON)`}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 700px"
              />
              <div className="absolute bottom-2.5 left-2.5 sm:bottom-4 sm:left-4 bg-[#E5F5EE]/92 backdrop-blur-md text-[#0D3328] px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold tracking-wider uppercase shadow-md flex items-center gap-1.5 border border-[#59AA85]/45">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#286497]" />
                <span>Clear (ON)</span>
              </div>
            </div>
          </div>

          {/* Top Badge */}
          {badge && (
            <div className="absolute top-4 left-4 z-10 pointer-events-none">
              <Badge variant="teal" size="sm">
                {badge}
              </Badge>
            </div>
          )}

          {/* Vertical Divider Line + Handle */}
          <div
            className="absolute top-0 bottom-0 w-1 bg-[#DDF2E8] shadow-[0_0_15px_rgba(0,0,0,0.45)] pointer-events-none z-10"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#E5F5EE] shadow-xl border-2 border-[#59AA85] flex items-center justify-center text-[#14533E]">
              <SlidersHorizontal className="w-4 h-4 rotate-90" />
            </div>
          </div>
        </div>

        {/* Paired Side-by-Side Comparison Thumbnails */}
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setSliderPos(98)}
            className={`group text-left rounded-2xl overflow-hidden border transition-all cursor-pointer ${
              sliderPos >= 75
                ? "border-[#3C9A73] ring-2 ring-[#59AA85]/35 shadow-md"
                : "border-[#59AA85]/35 hover:border-[#59AA85]"
            }`}
          >
            <div className="relative aspect-[16/10] w-full bg-[#16382E]">
              <Image
                src={clearImage}
                alt={`${productName} Transparent Clear State`}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="350px"
              />
              <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-md bg-[#E5F5EE]/92 border border-[#59AA85]/45 text-[#14533E] text-[10px] font-bold uppercase">
                Transparent Mode (Power ON)
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSliderPos(2)}
            className={`group text-left rounded-2xl overflow-hidden border transition-all cursor-pointer ${
              sliderPos <= 25
                ? "border-[#3C9A73] ring-2 ring-[#59AA85]/35 shadow-md"
                : "border-[#59AA85]/35 hover:border-[#59AA85]"
            }`}
          >
            <div className="relative aspect-[16/10] w-full bg-[#16382E]">
              <Image
                src={privateImage}
                alt={`${productName} Private Frosted State`}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="350px"
              />
              <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-md bg-[#0F2C24]/90 border border-[#59AA85]/45 text-white text-[10px] font-bold uppercase">
                Private Mode (Power OFF)
              </div>
            </div>
          </button>
        </div>
      </div>
    );
  }

  // Architectural Profile Showcase (Site Installation + Hardware Gallery)
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          {activeItem.src === siteImage ? (
            <Building2 className="w-4 h-4 text-[#14533E]" />
          ) : (
            <Wrench className="w-4 h-4 text-[#14533E]" />
          )}
          <span className="text-xs font-bold text-[#0D3328] uppercase tracking-wider">
            {activeItem.label}
          </span>
        </div>
        <span className="text-[11px] font-semibold text-[#1B6B4F]">
          Select a view below to inspect site &amp; hardware details
        </span>
      </div>

      {/* Main Profile Viewer */}
      <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-[#16382E] border border-[#59AA85]/40 shadow-xl">
        <Image
          src={activeItem.src}
          alt={`${productName} — ${activeItem.label}`}
          fill
          priority
          className={activeItem.src.includes("diagram") ? "object-contain bg-white p-6" : "object-cover"}
          sizes="(max-width: 1024px) 100vw, 700px"
        />
        {badge && (
          <div className="absolute top-4 left-4">
            <Badge variant="teal" size="sm">
              {badge}
            </Badge>
          </div>
        )}
        <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-lg bg-[#0B2B22]/88 backdrop-blur-md border border-[#59AA85]/45 text-white text-[11px] font-bold uppercase tracking-wider shadow-md">
          {activeItem.label}
        </div>
      </div>

      {/* Site & Hardware Gallery Switcher Strip */}
      {galleryItems.length > 1 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {galleryItems.map((item) => {
            const isSelected = activeItem.src === item.src;
            return (
              <button
                key={item.src}
                type="button"
                onClick={() => setActiveSrc(item.src)}
                className={`group rounded-2xl overflow-hidden border text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#3C9A73] ring-2 ring-[#59AA85]/40 shadow-md"
                    : "border-[#59AA85]/35 hover:border-[#59AA85]"
                }`}
              >
                <div className="relative aspect-[16/10] w-full bg-[#16382E]">
                  <Image
                    src={item.src}
                    alt={`${productName} — ${item.label}`}
                    fill
                    className={
                      item.src.includes("diagram")
                        ? "object-contain bg-white p-1.5"
                        : "object-cover group-hover:scale-105 transition-transform duration-300"
                    }
                    sizes="200px"
                  />
                </div>
                <div
                  className={`px-2.5 py-1.5 text-[10px] font-bold truncate ${
                    isSelected
                      ? "bg-[#14533E] text-white"
                      : "bg-[#E5F5EE]/90 text-[#14533E]"
                  }`}
                >
                  {item.label}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
