import Link from "next/link";
import { ArrowRight, MessageCircle, Phone, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { siteConfig } from "@/content/siteConfig";

export function FinalCTA() {
  return (
    <section className="py-20 lg:py-24 crystal-hero-light text-[#0F2740] relative overflow-hidden border-t border-[#D6E6F2]">
      {/* Subtle geometric crystal prism pattern */}
      <div
        className="absolute inset-0 opacity-35 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(#66BEAE 1px, transparent 1px), radial-gradient(#286497 0.75px, transparent 0.75px)",
          backgroundSize: "34px 34px",
          backgroundPosition: "0 0, 17px 17px",
        }}
      />

      <Container className="relative z-10">
        <div className="max-w-4xl mx-auto rounded-3xl glass-panel px-6 py-12 sm:px-12 sm:py-14 text-center flex flex-col items-center">
          <div data-reveal="fade-up" data-reveal-delay="0">
            <Badge
              variant="teal"
              size="md"
              className="mb-6"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#1A786B]" />
              Consult With Smart Glass Specialists
            </Badge>
          </div>

          <h2
            data-reveal="fade-up"
            data-reveal-delay="50"
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-[#0F2740]"
          >
            Make Your Glass Smarter.
          </h2>

          <p
            data-reveal="fade-up"
            data-reveal-delay="100"
            className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl"
          >
            Tell us about your project and our team will help you plan the right smart glass
            solution—from custom film preparation to All-India turnkey installation and final handover.
          </p>

          {/* Action CTAs */}
          <div
            data-reveal="fade-up"
            data-reveal-delay="140"
            className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 w-full sm:w-auto"
          >
            <Button
              href="/contact"
              variant="primary"
              size="lg"
              icon={<ArrowRight className="w-4 h-4" />}
            >
              Get a Quote
            </Button>

            <Button
              href={siteConfig.contact.whatsapp.url}
              variant="secondary"
              size="lg"
              className="font-semibold"
              icon={<MessageCircle className="w-4 h-4 text-[#25D366]" />}
            >
              Chat on WhatsApp
            </Button>
          </div>

          {/* Quick contact prompt */}
          <div
            data-reveal="fade-up"
            data-reveal-delay="180"
            className="mt-10 pt-8 border-t border-[#D8E7F3] flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600 font-medium w-full"
          >
            <a
              href={`tel:${siteConfig.contact.indiaPrimary.tel}`}
              className="flex items-center gap-2 hover:text-[#286497] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#1E7E72]" />
              <span>Direct: {siteConfig.contact.indiaPrimary.display}</span>
            </a>
            <span className="hidden sm:inline text-slate-300">•</span>
            <span>All-India Installation Available</span>
            <span className="hidden sm:inline text-slate-300">•</span>
            <span>Up to 5-Year Warranty</span>
          </div>
        </div>
      </Container>
    </section>
  );
}
