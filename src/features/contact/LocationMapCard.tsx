"use client";

import { useState } from "react";
import {
  MapPin,
  Navigation,
  ArrowUpRight,
  Phone,
  Plane,
  Layers,
  Globe2,
  Copy,
  Check,
  Map as MapIcon,
  Satellite,
} from "lucide-react";
import { siteConfig } from "@/content/siteConfig";

export function LocationMapCard() {
  const [mapMode, setMapMode] = useState<"m" | "k">("m");
  const [copied, setCopied] = useState(false);

  const embedUrl = `https://maps.google.com/maps?q=${siteConfig.contact.address.embedQuery}&t=${mapMode}&z=16&ie=UTF8&iwloc=B&output=embed`;

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.contact.address.full);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored if clipboard permissions blocked
    }
  };

  return (
    <div className="rounded-3xl overflow-hidden border border-[#59AA85]/60 shadow-[0_24px_60px_-14px_rgba(13,51,40,0.42)] bg-gradient-to-br from-[#0A2B22] via-[#103D31] to-[#174859] text-white">
      {/* Designed Architectural Console Top Bar */}
      <div className="px-5 py-4 sm:px-7 border-b border-[#59AA85]/35 bg-[#07211A]/80 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#59AA85]/20 border border-[#59AA85]/50 flex items-center justify-center text-[#8BE3BC] shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#4ADE80] animate-pulse" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8BE3BC]">
                Pinned Business Location · SG Smart Glass
              </span>
            </div>
            <p className="text-xs sm:text-sm font-bold text-white leading-tight mt-0.5">
              {siteConfig.legalCompanyName}
            </p>
          </div>
        </div>

        {/* Interactive Map Mode Switcher */}
        <div className="inline-flex items-center p-1 rounded-xl bg-[#0D3328] border border-[#59AA85]/45 shadow-inner">
          <button
            type="button"
            onClick={() => setMapMode("m")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mapMode === "m"
                ? "bg-[#59AA85] text-white shadow-sm"
                : "text-[#A7D6C1] hover:text-white"
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>Map View</span>
          </button>
          <button
            type="button"
            onClick={() => setMapMode("k")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              mapMode === "k"
                ? "bg-[#286497] text-white shadow-sm"
                : "text-[#A7D6C1] hover:text-white"
            }`}
          >
            <Satellite className="w-3.5 h-3.5" />
            <span>Satellite</span>
          </button>
        </div>
      </div>

      {/* Split Architectural Console Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Dark Crystal Facility Brief & Navigation Controls */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 bg-gradient-to-b from-[#0E372C]/90 to-[#0B2B22]/95 border-b lg:border-b-0 lg:border-r border-[#59AA85]/35">
          <div className="space-y-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8BE3BC] block mb-1.5">
                Headquarters & Processing Facility
              </span>
              <h3 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                {siteConfig.legalCompanyName}
              </h3>
              <p className="text-xs sm:text-sm text-[#CDEADF] leading-relaxed mt-2">
                {siteConfig.contact.address.full}
              </p>
            </div>

            {/* Facility Highlights */}
            <div className="space-y-3 pt-4 border-t border-[#59AA85]/25">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-[#59AA85]/25">
                <Plane className="w-4 h-4 text-[#8BE3BC] shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold text-white block">
                    Airport Corridor Access
                  </span>
                  <span className="text-[11px] text-[#BCE3D2]">
                    Conveniently positioned near Cochin International Airport (COK), Nedumbassery
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-[#59AA85]/25">
                <Layers className="w-4 h-4 text-[#8BE3BC] shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold text-white block">
                    In-House Clean-Room Preparation
                  </span>
                  <span className="text-[11px] text-[#BCE3D2]">
                    Precision PDLC smart film cutting, busbar fitting & optical switching QC
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-[#59AA85]/25">
                <Globe2 className="w-4 h-4 text-[#8BE3BC] shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold text-white block">
                    All-India Installation Dispatch
                  </span>
                  <span className="text-[11px] text-[#BCE3D2]">
                    Site coordination & installation teams across India and the UAE
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* High-Contrast Working Navigation & Contact Actions */}
          <div className="space-y-3 pt-4 border-t border-[#59AA85]/30 relative z-10">
            <a
              href={siteConfig.contact.address.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-[#59AA85] to-[#2F7FA1] hover:from-[#479973] hover:to-[#246684] text-white text-xs sm:text-sm font-bold tracking-wide shadow-lg hover:shadow-xl transition-all active:scale-[0.98] group"
            >
              <Navigation className="w-4 h-4 text-white" />
              <span>Get Directions on Google Maps</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={siteConfig.contact.address.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-[#59AA85]/45 text-xs font-semibold text-white transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#8BE3BC]" />
                <span>Open Maps Pin</span>
              </a>

              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-[#59AA85]/45 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#4ADE80]" />
                    <span className="text-[#8BE3BC]">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#8BE3BC]" />
                    <span>Copy Address</span>
                  </>
                )}
              </button>
            </div>

            <a
              href={`tel:${siteConfig.contact.indiaPrimary.tel}`}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#07211A] hover:bg-[#0C3328] border border-[#59AA85]/40 text-xs font-semibold text-[#D6F2E4] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#8BE3BC]" />
              <span>Call Support Desk: {siteConfig.contact.indiaPrimary.display}</span>
            </a>
          </div>
        </div>

        {/* Right: Crystal-Bezel Framed Google Maps Viewport */}
        <div className="lg:col-span-7 p-3 sm:p-5 bg-[#08221A]/80 flex flex-col">
          <div className="relative w-full h-[360px] sm:h-[430px] lg:h-full min-h-[380px] rounded-2xl overflow-hidden border border-[#59AA85]/55 shadow-inner bg-[#CBE6DB]">
            <iframe
              key={mapMode}
              title="Technical Glass and Glazing India Private Limited — Google Maps Location"
              src={embedUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full"
            />
          </div>

          <div className="mt-3 px-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9EDBC0]">
            <span>
              Pinned Entity: <strong className="text-white">Technical Glass &amp; Glazing India Pvt. Ltd.</strong>
            </span>
            <span>Chengamanad · Nedumbassery · Kochi 683578</span>
          </div>
        </div>
      </div>
    </div>
  );
}
