"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { siteConfig } from "@/content/siteConfig";

const HERO_VIDEOS = [
  { id: 1, src: "/hero1.mp4", label: "Smart Glass Scene 01", tag: "Clip 01" },
  { id: 2, src: "/hero2.mp4", label: "Smart Glass Scene 02", tag: "Clip 02" },
  { id: 3, src: "/hero3.mp4", label: "Smart Glass Scene 03", tag: "Clip 03" },
];

export function Hero() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const switchVideo = useCallback((targetIdx: number) => {
    setCurrentIdx(targetIdx);
    const targetVideo = videoRefs.current[targetIdx];
    if (targetVideo) {
      targetVideo.defaultMuted = true;
      targetVideo.muted = true;
      targetVideo.currentTime = 0;
      targetVideo.play().catch(() => {});
    }
  }, []);

  const handleNext = useCallback(() => {
    switchVideo((currentIdx + 1) % HERO_VIDEOS.length);
  }, [currentIdx, switchVideo]);

  const handlePrev = useCallback(() => {
    switchVideo((currentIdx - 1 + HERO_VIDEOS.length) % HERO_VIDEOS.length);
  }, [currentIdx, switchVideo]);

  const handleVideoEnded = useCallback((idx: number) => {
    setCurrentIdx((prevIdx) => {
      const nextIdx = (prevIdx + 1) % HERO_VIDEOS.length;
      const nextVid = videoRefs.current[nextIdx];
      if (nextVid) {
        nextVid.defaultMuted = true;
        nextVid.muted = true;
        nextVid.currentTime = 0;
        nextVid.play().catch(() => {});
      }
      return nextIdx;
    });
  }, []);

  // Ensure initial play and muted state on mount
  useEffect(() => {
    videoRefs.current.forEach((vid, i) => {
      if (vid) {
        vid.defaultMuted = true;
        vid.muted = true;
        if (i === 0) {
          vid.play().catch(() => {});
        }
      }
    });
  }, []);

  // Fallback timer in case onEnded is delayed or throttled (clips are ~10s)
  useEffect(() => {
    const timer = setTimeout(() => {
      handleVideoEnded(currentIdx);
    }, 10500);

    return () => clearTimeout(timer);
  }, [currentIdx, handleVideoEnded]);

  return (
    <section className="relative overflow-hidden min-h-[560px] sm:min-h-[620px] lg:min-h-[660px] flex items-center bg-[#07131F] text-white">
      {/* Background Video Layer with Smooth Crossfade */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none">
        {HERO_VIDEOS.map((item, idx) => (
          <video
            key={item.id}
            ref={(el) => {
              videoRefs.current[idx] = el;
            }}
            muted
            playsInline
            preload="auto"
            onEnded={() => handleVideoEnded(idx)}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
              currentIdx === idx ? "opacity-100 z-1" : "opacity-0 z-0"
            }`}
          >
            <source src={item.src} type="video/mp4" />
          </video>
        ))}

        {/* Lighter, softer directional scrim so the video remains bright and clearly visible */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/30 to-transparent pointer-events-none z-2" />

        {/* Subtle vertical vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/40 pointer-events-none z-2" />
      </div>

      {/* Main Content Container - Compact & Tight Vertical Rhythm */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-16 lg:py-20 flex flex-col justify-between min-h-[560px] sm:min-h-[620px] lg:min-h-[660px]">
        <div className="max-w-2xl flex flex-col items-start text-left my-auto">
          {/* Badge */}
          <div
            data-reveal="fade-up"
            data-reveal-delay="50"
            className="mb-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-white/20 backdrop-blur-md text-[#66BEAE] text-[11px] font-bold tracking-wider uppercase shadow-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#66BEAE] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#66BEAE]"></span>
            </span>
            <span>PDLC Smart Film Technology</span>
          </div>

          {/* Heading - Refined Size & Crisp Visibility Font */}
          <h1
            data-reveal="fade-up"
            data-reveal-delay="120"
            className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.15] text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]"
          >
            SMART GLASS.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#66BEAE] via-[#86e2d3] to-white drop-shadow-[0_2px_10px_rgba(102,190,174,0.35)]">
              SMARTER PRIVACY.
            </span>
          </h1>

          {/* Supporting Copy - Compact Spacing & Clear Font */}
          <p
            data-reveal="fade-up"
            data-reveal-delay="190"
            className="mt-3.5 text-sm sm:text-base text-slate-100/95 leading-relaxed font-normal max-w-xl drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]"
          >
            Switch between crystal clarity and complete privacy at the touch of a button.{" "}
            <strong className="text-white font-semibold">SG Smart Glass</strong> integrates advanced
            switchable smart film into modern architectural spaces.
          </p>

          {/* Action CTA Buttons */}
          <div
            data-reveal="fade-up"
            data-reveal-delay="260"
            className="mt-5 sm:mt-6 flex flex-wrap items-center gap-3 w-full sm:w-auto"
          >
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 font-bold text-xs sm:text-sm tracking-wide px-6 py-3 rounded-xl bg-[#66BEAE] hover:bg-[#52ad9d] text-slate-950 shadow-lg shadow-teal-900/30 hover:shadow-teal-500/30 active:scale-[0.98] transition-all"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center font-bold text-xs sm:text-sm tracking-wide px-6 py-3 rounded-xl bg-white hover:bg-slate-100 text-[#286497] shadow-lg shadow-black/30 hover:shadow-xl active:scale-[0.98] transition-all"
            >
              Get a Quote
            </Link>
          </div>
        </div>

        {/* Clean Bottom Bar: Attribution + Video Clip Switcher Controls */}
        <div
          data-reveal="fade-up"
          data-reveal-delay="330"
          className="mt-8 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full"
        >
          {/* Attribution */}
          <div className="flex items-center gap-2.5">
            <span className="w-1.5 h-4 rounded-full bg-[#66BEAE]" />
            <p className="text-xs text-slate-200/90 drop-shadow-md">
              Powered by <span className="text-white font-semibold">{siteConfig.legalCompanyName}</span>
            </p>
          </div>

          {/* Video Scene Switcher Controls */}
          <div className="flex items-center gap-2 bg-black/45 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 shadow-lg">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/70 mr-1 hidden sm:inline">
              Scenes:
            </span>
            {HERO_VIDEOS.map((item, idx) => {
              const isActive = currentIdx === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchVideo(idx)}
                  aria-label={`Switch to ${item.label}`}
                  className={`relative px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#66BEAE] text-slate-950 shadow-md scale-105"
                      : "bg-white/10 hover:bg-white/20 text-white/80 hover:text-white"
                  }`}
                >
                  <span>{item.tag}</span>
                </button>
              );
            })}

            {/* Prev / Next buttons */}
            <div className="flex items-center gap-0.5 ml-1 border-l border-white/20 pl-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous video"
                className="p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next video"
                className="p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
