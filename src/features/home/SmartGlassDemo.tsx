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
    <section className="py-20 lg:py-28 bg-[#286497] border-b border-white/15">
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
        <div data-reveal-group data-reveal-stagger="120" className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-10">
          {/* CLEAR State Card */}
          <div
            data-reveal="card"
            onClick={() => setPreset("clear")}
            className={`p-7 rounded-2xl cursor-pointer transition-all ${sliderPos > 70
              ? "bg-[#1d4d75] border-2 border-white shadow-lg ring-4 ring-white/15 translate-y-[-2px]"
              : "bg-[#1d4d75]/80 border border-white/15 hover:border-white/40"
              }`}
          >
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white shadow-xs">
                  <Sun className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-xl font-bold text-[#66BEAE]">CLEAR</h3>
                  <span className="text-[11px] font-semibold text-blue-200 uppercase tracking-wider">
                    Full Transparency
                  </span>
                </div>
              </div>
              <Badge variant="blue" size="sm" className="font-bold">
                Power ON
              </Badge>
            </div>
            <p className="text-sm text-blue-100/90 leading-relaxed">
              The smart glass partition appears completely transparent, maintaining an open
              visual connection, natural daylight transmission, and spacious panoramic sightlines.
            </p>
            <div className="mt-4 pt-3 border-t border-white/15 flex items-center gap-1.5 text-xs font-semibold text-white">
              <Sparkles className="w-3.5 h-3.5 text-[#66BEAE]" />
              <span>Tap to switch glass to CLEAR</span>
            </div>
          </div>

          {/* PRIVATE State Card */}
          <div
            data-reveal="card"
            onClick={() => setPreset("private")}
            className={`p-7 rounded-2xl cursor-pointer transition-all ${sliderPos < 30
              ? "bg-[#1d4d75] border-2 border-[#66BEAE] shadow-lg ring-4 ring-[#66BEAE]/20 translate-y-[-2px]"
              : "bg-[#1d4d75]/80 border border-white/15 hover:border-[#66BEAE]/50"
              }`}
          >
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#66BEAE]/20 flex items-center justify-center text-[#66BEAE] shadow-xs">
                  <Shield className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-xl font-bold text-[#66BEAE]">PRIVATE</h3>
                  <span className="text-[11px] font-semibold text-blue-200 uppercase tracking-wider">
                    Instant Frosting
                  </span>
                </div>
              </div>
              <Badge variant="teal" size="sm" className="font-bold">
                Power OFF
              </Badge>
            </div>
            <p className="text-sm text-blue-100/90 leading-relaxed">
              All glass surfaces—including the partition walls and exterior windows—instantly switch to silky frosted glass,
              providing total visual confidentiality while diffusing ambient light evenly throughout the room.
            </p>
            <div className="mt-4 pt-3 border-t border-white/15 flex items-center gap-1.5 text-xs font-semibold text-[#66BEAE]">
              <Shield className="w-3.5 h-3.5" />
              <span>Tap to switch glass to PRIVATE</span>
            </div>
          </div>
        </div>

        {/* Large Interactive Comparison Stage */}
        <div data-reveal="card" data-reveal-delay="150" className="max-w-5xl mx-auto rounded-3xl overflow-hidden bg-[#1d4d75] p-3 sm:p-5 shadow-2xl border border-white/20">
          {/* Controller Bar with CLEAR / PRIVATE Toggle Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-2 py-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#66BEAE] animate-pulse" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Live State Simulator (Clear vs Private)
              </span>
            </div>

            {/* State Mode Switcher */}
            <div className="inline-flex rounded-xl bg-[#173e5f] p-1 border border-white/15 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPreset("clear")}
                className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${sliderPos > 70
                  ? "bg-white text-[#286497] shadow-xs font-bold"
                  : "text-white/80 hover:text-white"
                  }`}
              >
                SWITCH TO CLEAR (ON)
              </button>
              <button
                type="button"
                onClick={() => setPreset("private")}
                className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${sliderPos < 30
                  ? "bg-[#66BEAE] text-slate-900 shadow-xs font-bold"
                  : "text-white/80 hover:text-white"
                  }`}
              >
                SWITCH TO PRIVATE (OFF)
              </button>
            </div>
          </div>

          <div
            className="relative aspect-[16/9] w-full max-w-full [container-type:inline-size] rounded-2xl overflow-hidden select-none cursor-ew-resize bg-slate-900 group shadow-inner"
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
              <div className="absolute bottom-6 right-6 bg-slate-950/85 backdrop-blur-md text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wider uppercase shadow-md flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-slate-300" />
                Private Mode (Power OFF)
              </div>
            </div>

            {/* Clipped Image: CLEAR (Transparent glass partition) */}
            <div
              className="absolute inset-0 h-full overflow-hidden"
              style={{ width: `${sliderPos}%` }}
            >
              <div className="relative h-full w-[100cqw] max-w-none">
                <Image
                  src="/images/hero/hero-smart-glass-clear.jpg"
                  alt="SG Smart Glass - Transparent Clear State"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1280px) 100vw, 1100px"
                />
                <div className="absolute bottom-6 left-6 bg-[#1d4d75]/95 backdrop-blur-md text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wider uppercase shadow-md flex items-center gap-2 border border-white/20">
                  <span className="w-2 h-2 rounded-full bg-[#66BEAE]" />
                  Clear View (Power ON)
                </div>
              </div>
            </div>

            {/* Central Slider Bar */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_15px_rgba(0,0,0,0.6)] pointer-events-none"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white shadow-xl border-2 border-[#286497] flex items-center justify-center text-[#286497] pointer-events-auto">
                <SlidersHorizontal className="w-5 h-5 rotate-90" />
              </div>
            </div>
          </div>

          {/* Footnote instruction */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 px-2 text-xs text-blue-200/80">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#66BEAE]" />
              <span className="font-semibold text-white">Simultaneous transition in under 1/10th of a second</span>
            </div>
            <div className="text-blue-200/70">
              Drag horizontally across the space or tap buttons above to switch glass states
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
