"use client";

import { useState } from "react";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { Sun, Shield, Zap, SlidersHorizontal, Sparkles } from "lucide-react";

export function SmartGlassDemo() {
  const [sliderPos, setSliderPos] = useState(50);
  const [activePreset, setActivePreset] = useState<"clear" | "private" | "custom">("custom");
  const [isDragging, setIsDragging] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging && e.buttons !== 1 && e.type !== "pointerdown") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percent);
    setActivePreset("custom");
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.touches[0].clientX - rect.left, rect.width));
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percent);
    setActivePreset("custom");
  };

  const setPreset = (mode: "clear" | "private") => {
    setActivePreset(mode);
    setSliderPos(mode === "clear" ? 100 : 0);
  };

  return (
    <section className="py-20 lg:py-28 crystal-section-white border-b border-[#59AA85]/25">
      <Container>
        <SectionHeading
          badge="Switchable Privacy Technology"
          badgeVariant="teal"
          title="One Glass. Two Possibilities."
          description="Instantly transforms architectural glass from optical clarity to frosted privacy at the touch of a switch."
          align="center"
          className="mb-12"
        />

        {/* State Explanation Cards */}
        <div data-reveal="fade-up" data-reveal-delay="30" className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-10">
          {/* CLEAR State Card */}
          <div
            onClick={() => setPreset("clear")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPreset("clear"); } }}
            className={`p-7 rounded-2xl cursor-pointer text-card-elevated transition-all ${sliderPos > 70
              ? "bg-[#E7F6EF]/95 border-2 border-[#286497] shadow-lg ring-4 ring-[#286497]/15 -translate-y-0.5"
              : "hover:border-[#286497]/65"
              }`}
          >
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#D3EAE0] border border-[#59AA85]/45 flex items-center justify-center text-[#286497] shadow-2xs">
                  <Sun className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-xl font-bold text-[#0D3328]">CLEAR</h3>
                  <span className="text-[11px] font-semibold text-[#286497] uppercase tracking-wider">
                    Full Transparency
                  </span>
                </div>
              </div>
              <Badge variant="blue" size="sm" className="font-bold">
                Power ON
              </Badge>
            </div>
            <p className="text-sm text-[#244F42] leading-relaxed">
              The smart glass partition appears completely transparent, maintaining an open
              visual connection, natural daylight transmission, and spacious panoramic sightlines.
            </p>
            <div className="mt-4 pt-3 border-t border-[#59AA85]/25 flex items-center gap-1.5 text-xs font-semibold text-[#286497]">
              <Sparkles className="w-3.5 h-3.5 text-[#1B6B4F]" />
              <span>Tap to switch glass to CLEAR</span>
            </div>
          </div>

          {/* PRIVATE State Card */}
          <div
            onClick={() => setPreset("private")}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPreset("private"); } }}
            className={`p-7 rounded-2xl cursor-pointer text-card-elevated transition-all ${sliderPos < 30
              ? "bg-[#D9EFE5]/95 border-2 border-[#59AA85] shadow-lg ring-4 ring-[#59AA85]/25 -translate-y-0.5"
              : "hover:border-[#59AA85]"
              }`}
          >
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#CBE8DC] border border-[#59AA85]/50 flex items-center justify-center text-[#14533E] shadow-2xs">
                  <Shield className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-xl font-bold text-[#0D3328]">PRIVATE</h3>
                  <span className="text-[11px] font-semibold text-[#1B6B4F] uppercase tracking-wider">
                    Instant Frosting
                  </span>
                </div>
              </div>
              <Badge variant="teal" size="sm" className="font-bold">
                Power OFF
              </Badge>
            </div>
            <p className="text-sm text-[#244F42] leading-relaxed">
              All glass surfaces—including the partition walls and exterior windows—instantly switch to silky frosted glass,
              providing total visual confidentiality while diffusing ambient light evenly throughout the room.
            </p>
            <div className="mt-4 pt-3 border-t border-[#59AA85]/25 flex items-center gap-1.5 text-xs font-semibold text-[#14533E]">
              <Shield className="w-3.5 h-3.5" />
              <span>Tap to switch glass to PRIVATE</span>
            </div>
          </div>
        </div>

        {/* Large Interactive Comparison Stage */}
        <div data-reveal="card" data-reveal-delay="80" className="max-w-5xl mx-auto rounded-3xl overflow-hidden glass-panel p-3 sm:p-5">
          {/* Controller Bar with CLEAR / PRIVATE Toggle Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-2 py-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#59AA85] animate-pulse" />
              <span className="text-xs font-bold text-[#0D3328] uppercase tracking-wider">
                Live State Simulator (Clear vs Private)
              </span>
            </div>

            {/* State Mode Switcher */}
            <div className="inline-flex rounded-xl bg-[#CBE6DB]/85 p-1 border border-[#59AA85]/40 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPreset("clear")}
                className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${sliderPos > 70
                  ? "bg-gradient-to-r from-[#3C9A73] to-[#286497] text-white shadow-xs font-bold"
                  : "text-[#174236] hover:text-[#0D3328]"
                  }`}
              >
                SWITCH TO CLEAR (ON)
              </button>
              <button
                type="button"
                onClick={() => setPreset("private")}
                className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${sliderPos < 30
                  ? "bg-[#59AA85] text-white shadow-xs font-bold"
                  : "text-[#174236] hover:text-[#14533E]"
                  }`}
              >
                SWITCH TO PRIVATE (OFF)
              </button>
            </div>
          </div>

          <div
            className="relative aspect-[16/9] w-full max-w-full rounded-2xl overflow-hidden select-none cursor-ew-resize bg-[#16382E] group shadow-inner border border-[#59AA85]/35 touch-none"
            onPointerDown={(e) => {
              setIsDragging(true);
              handlePointerMove(e);
            }}
            onPointerUp={() => setIsDragging(false)}
            onPointerLeave={() => setIsDragging(false)}
            onPointerMove={handlePointerMove}
            onTouchMove={handleTouchMove}
            role="slider"
            aria-label="Comparison slider demonstrating clear versus frosted smart glass states"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(sliderPos)}
          >
            {/* Base Image: PRIVATE (Frosted glass partition) */}
            <div className="absolute inset-0 w-full h-full">
              <Image
                src="/images/hero/hero-smart-glass-full-private.jpg"
                alt="SG Smart Glass - Frosted Privacy State"
                fill
                className="object-cover"
                sizes="(max-width: 1280px) 100vw, 1100px"
              />
            </div>

            {/* Clipped Image: CLEAR (Transparent glass partition) using GPU clipPath */}
            <div
              className={`absolute inset-0 w-full h-full pointer-events-none ${activePreset !== "custom" ? "transition-[clip-path] duration-300 ease-out" : ""}`}
              style={{ clipPath: `inset(0 ${Math.max(0, 100 - sliderPos)}% 0 0)` }}
            >
              <Image
                src="/images/hero/hero-smart-glass-clear.jpg"
                alt="SG Smart Glass - Transparent Clear State"
                fill
                className="object-cover"
                sizes="(max-width: 1280px) 100vw, 1100px"
              />
            </div>

            {/* Mode Indicators kept unobscured and outside clip layer */}
            <div
              className={`absolute bottom-4 sm:bottom-6 left-4 sm:left-6 bg-[#E5F5EE]/92 backdrop-blur-md text-[#0D3328] px-3 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold tracking-wider uppercase shadow-md flex items-center gap-2 border border-[#59AA85]/45 transition-opacity duration-200 pointer-events-none ${sliderPos < 18 ? "opacity-35" : "opacity-100"}`}
            >
              <span className="w-2 h-2 rounded-full bg-[#286497]" />
              Clear View (Power ON)
            </div>

            <div
              className={`absolute bottom-4 sm:bottom-6 right-4 sm:right-6 bg-[#0F2C24]/85 backdrop-blur-md text-white px-3 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold tracking-wider uppercase shadow-md flex items-center gap-2 border border-[#59AA85]/40 transition-opacity duration-200 pointer-events-none ${sliderPos > 82 ? "opacity-35" : "opacity-100"}`}
            >
              <span className="w-2 h-2 rounded-full bg-[#66BEAE]" />
              Private Mode (Power OFF)
            </div>

            {/* Central Slider Bar clamped visually so handle stays visible at 0% and 100% */}
            <div
              className={`absolute top-0 bottom-0 w-1 bg-[#DDF2E8] shadow-[0_0_15px_rgba(0,0,0,0.45)] pointer-events-none ${activePreset !== "custom" ? "transition-[left] duration-300 ease-out" : ""}`}
              style={{ left: `clamp(20px, ${sliderPos}%, calc(100% - 20px))` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#E5F5EE] shadow-xl border-2 border-[#59AA85] flex items-center justify-center text-[#14533E] pointer-events-auto">
                <SlidersHorizontal className="w-5 h-5 rotate-90" />
              </div>
            </div>
          </div>

          {/* Footnote instruction */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 px-2 text-xs text-[#244F42]">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#1B6B4F]" />
              <span className="font-semibold text-[#0D3328]">Simultaneous transition in under 1/10th of a second</span>
            </div>
            <div className="text-[#2E5D4F]">
              Drag horizontally across the space or tap buttons above to switch glass states
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
