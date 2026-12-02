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
    <section className="py-20 lg:py-28 crystal-section-white border-y border-[#59AA85]/25">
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
        <div data-reveal="card" className="max-w-4xl mx-auto rounded-3xl glass-panel p-6 sm:p-10">
          {/* Interactive State Switcher */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-8 border-b border-[#59AA85]/25">
            <div>
              <span className="text-xs font-bold text-[#1B6B4F] uppercase tracking-wider block mb-1">
                Live State Simulator
              </span>
              <h3 className="text-xl font-bold text-[#0D3328]">
                Current Status:{" "}
                <span className={isPowerOn ? "text-[#286497] font-extrabold" : "text-[#14533E] font-extrabold"}>
                  {isPowerOn ? "Power ON — Transparent" : "Power OFF — Private / Frosted"}
                </span>
              </h3>
            </div>

            {/* Toggle Button */}
            <div className="flex items-center gap-2 p-1.5 rounded-xl bg-[#CBE6DB]/85 border border-[#59AA85]/40">
              <button
                type="button"
                onClick={() => setIsPowerOn(true)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isPowerOn
                    ? "bg-gradient-to-r from-[#3C9A73] to-[#286497] text-white shadow-sm font-bold"
                    : "text-[#174236] hover:text-[#0D3328]"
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
                    ? "bg-[#59AA85] text-white shadow-sm font-bold"
                    : "text-[#174236] hover:text-[#14533E]"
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
                  ? "bg-gradient-to-br from-[#E2F4EC] via-[#CDE8DC] to-[#C2E0E6] border-[#286497]/40 shadow-inner"
                  : "bg-gradient-to-br from-[#BFE0D2] via-[#AED6C6] to-[#B7DDD0] backdrop-blur-md border-[#59AA85] shadow-inner"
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
                        : "bg-[#14533E] rotate-45 scale-x-75"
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
                      : "bg-[#14533E] text-white"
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
                    ? "bg-[#D2EAE0]/90 border-[#286497]/45 text-[#0D3328]"
                    : "bg-[#E2F3EC]/60 border-[#59AA85]/25 text-[#2E5D4F]"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-[#286497] mb-1">
                  <span className="w-2 h-2 rounded-full bg-[#286497]" />
                  Power ON: Transparent State
                </div>
                <p className="text-xs leading-relaxed text-[#244F42]">
                  When an electrical voltage is applied, the microscopic liquid crystal
                  molecules align uniformly parallel to each other. Incident light passes directly
                  through the polymer matrix without scattering, rendering the glass optically clear.
                </p>
              </div>

              <div
                className={`p-4 rounded-xl border transition-all ${
                  !isPowerOn
                    ? "bg-[#C8E6DA]/95 border-[#59AA85] text-[#0D3328]"
                    : "bg-[#E2F3EC]/60 border-[#59AA85]/25 text-[#2E5D4F]"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-[#14533E] mb-1">
                  <span className="w-2 h-2 rounded-full bg-[#59AA85]" />
                  Power OFF: Private (Frosted) State
                </div>
                <p className="text-xs leading-relaxed text-[#244F42]">
                  When electrical current is switched off, liquid crystal molecules orient in random
                  directions. Light rays entering the glass are refracted and scattered in all
                  directions, creating a clean frosted privacy partition while preserving ambient illumination.
                </p>
              </div>
            </div>
          </div>

          {/* Product Enquiry Prompt */}
          <div className="pt-8 border-t border-[#59AA85]/25 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <h4 className="text-base font-bold text-[#0D3328]">
                Not sure which smart film option suits your project?
              </h4>
              <p className="text-xs text-[#244F42] mt-0.5">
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
