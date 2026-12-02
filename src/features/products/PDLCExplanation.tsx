"use client";

import { useState } from "react";
import { Zap, Eye, Shield, Check, ArrowRight, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/content/siteConfig";

export function PDLCExplanation() {
  const [isPowerOn, setIsPowerOn] = useState(true);

  return (
    <section className="py-20 lg:py-28 crystal-section-white border-y border-[#D6E6F2]">
      <Container>
        <SectionHeading
          badge="Underlying Technology"
          badgeVariant="teal"
          title="How PDLC Smart Film Works"
          description="Polymer Dispersed Liquid Crystal (PDLC) technology controls the alignment of microscopic liquid crystal droplets suspended inside a specialized polymer matrix."
          align="center"
          className="mb-14"
        />

        {/* Interactive Diagram Stage */}
        <div data-reveal="card" className="max-w-4xl mx-auto rounded-3xl glass-panel p-6 sm:p-10 border border-[#CFE2F0]">
          {/* Interactive State Switcher */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-8 border-b border-[#DCEBF5]">
            <div>
              <span className="text-xs font-bold text-[#286497] uppercase tracking-wider block mb-1">
                Live State Simulator
              </span>
              <h3 className="text-xl font-bold text-[#0F2740]">
                Current Status:{" "}
                <span className={isPowerOn ? "text-[#286497] font-extrabold" : "text-[#1A786B] font-extrabold"}>
                  {isPowerOn ? "Power ON — Transparent" : "Power OFF — Private / Frosted"}
                </span>
              </h3>
            </div>

            {/* Toggle Button */}
            <div className="flex items-center gap-2 p-1.5 rounded-xl bg-[#EDF5FA] border border-[#CFE2F0]">
              <button
                type="button"
                onClick={() => setIsPowerOn(true)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isPowerOn
                    ? "bg-[#286497] text-white shadow-sm font-bold"
                    : "text-slate-600 hover:text-[#286497]"
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                POWER ON
              </button>
              <button
                type="button"
                onClick={() => setIsPowerOn(false)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  !isPowerOn
                    ? "bg-[#66BEAE] text-slate-950 shadow-sm font-bold"
                    : "text-slate-600 hover:text-[#1A786B]"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                POWER OFF
              </button>
            </div>
          </div>

          {/* Liquid Crystal Particle Visualisation */}
          <div className="py-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Visual Glass Simulation */}
            <div
              className={`relative h-64 rounded-2xl border-2 transition-all duration-500 overflow-hidden flex flex-col items-center justify-center p-6 ${
                isPowerOn
                  ? "bg-gradient-to-br from-[#F4FAFF] via-[#E5F2FA] to-[#D9ECF8] border-[#8EC0E4] shadow-inner"
                  : "bg-gradient-to-br from-[#E2ECF3] via-[#CFDDE7] to-[#DCE8F0] backdrop-blur-md border-[#66BEAE] shadow-inner"
              }`}
            >
              {/* Animated Crystal Orientation Graphic */}
              <div className="grid grid-cols-6 gap-3 sm:gap-4 w-full max-w-xs transition-all duration-500">
                {Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-2.5 rounded-full transition-all duration-500 shadow-xs ${
                      isPowerOn
                        ? "bg-[#286497] rotate-0 scale-y-110"
                        : "bg-[#1E7E72] rotate-45 scale-x-75"
                    }`}
                    style={{
                      transform: isPowerOn
                        ? "rotate(0deg)"
                        : `rotate(${(i * 37) % 180}deg)`,
                    }}
                  />
                ))}
              </div>

              {/* Status Label on Glass */}
              <div className="mt-8 text-center">
                <span
                  className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-xs ${
                    isPowerOn
                      ? "bg-[#286497] text-white"
                      : "bg-[#66BEAE] text-slate-950"
                  }`}
                >
                  {isPowerOn ? "Parallel Alignment (Clear)" : "Random Scattering (Frosted)"}
                </span>
              </div>
            </div>

            {/* Scientific Explanation Box */}
            <div className="space-y-4">
              <div
                className={`p-4 rounded-xl border transition-all ${
                  isPowerOn
                    ? "bg-[#EAF3FA] border-[#286497]/40 text-[#0F2740]"
                    : "bg-white/60 border-[#DCEBF5] text-slate-500"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-[#286497] mb-1">
                  <span className="w-2 h-2 rounded-full bg-[#286497]" />
                  Power ON: Transparent State
                </div>
                <p className="text-xs leading-relaxed text-slate-600">
                  When an electrical voltage is applied, the microscopic liquid crystal
                  molecules align uniformly parallel to each other. Incident light passes directly
                  through the polymer matrix without scattering, rendering the glass optically clear.
                </p>
              </div>

              <div
                className={`p-4 rounded-xl border transition-all ${
                  !isPowerOn
                    ? "bg-[#E9F8F5] border-[#66BEAE] text-[#0F2740]"
                    : "bg-white/60 border-[#DCEBF5] text-slate-500"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-[#1A786B] mb-1">
                  <span className="w-2 h-2 rounded-full bg-[#66BEAE]" />
                  Power OFF: Private (Frosted) State
                </div>
                <p className="text-xs leading-relaxed text-slate-600">
                  When electrical current is switched off, liquid crystal molecules orient in random
                  directions. Light rays entering the glass are refracted and scattered in all
                  directions, creating a clean white frosted privacy partition while preserving ambient illumination.
                </p>
              </div>
            </div>
          </div>

          {/* Product Enquiry Prompt */}
          <div className="pt-8 border-t border-[#DCEBF5] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <h4 className="text-base font-bold text-[#0F2740]">
                Not sure which smart film option suits your project?
              </h4>
              <p className="text-xs text-slate-600 mt-0.5">
                Our smart glass specialists will guide you on clarity tiers, custom dimensions, and wiring routes.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Button
                href={siteConfig.contact.whatsapp.url}
                variant="secondary"
                size="md"
                icon={<MessageCircle className="w-4 h-4 text-[#25D366]" />}
              >
                Talk to SG
              </Button>
              <Button
                href="/contact"
                variant="primary"
                size="md"
                icon={<ArrowRight className="w-4 h-4" />}
              >
                Request a Quote
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
