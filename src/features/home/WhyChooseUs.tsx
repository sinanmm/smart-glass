import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/content/siteConfig";
import {
  Award,
  Globe2,
  Layers,
  Sparkles,
  Zap,
  Users,
  ShieldCheck,
  Cpu,
  ArrowRight,
  Download,
} from "lucide-react";

export function WhyChooseUs() {
  const pillars = [
    {
      num: "01",
      icon: Award,
      title: "Over 35 Years of Industry Experience",
      description:
        "Rooted in decades of glass industry leadership originating from our Dubai parent company (Century Toughened Glass Plant & Broadway Group).",
    },
    {
      num: "02",
      icon: Globe2,
      title: "International Expertise & Global Standards",
      description:
        'Delivering advanced Smart Glass solutions across the globe since 2010 under the "HD" brand with international quality and engineering benchmarks.',
    },
    {
      num: "03",
      icon: Layers,
      title: "Specialized In-House Customization Facility",
      description:
        "State-of-the-art precision preparation, custom film cutting, and quality testing facility ensuring millimeter-accurate edge geometry.",
    },
    {
      num: "04",
      icon: Users,
      title: "Turnkey Installation & Dedicated Service",
      description:
        "Dedicated technical and service teams available for specialized smart glass installation, electrical coordination, and ongoing support.",
    },
    {
      num: "05",
      icon: ShieldCheck,
      title: "Up to 5 Years Warranty Coverage",
      description:
        "3 Years standard replacement warranty with extended warranty options up to 5 years, providing complete peace of mind.",
    },
    {
      num: "06",
      icon: Cpu,
      title: "Customized Smart Glass Engineering",
      description:
        "Every film panel is precision pre-cut, busbar-fitted, and tested to exact millimeter architectural tolerances.",
    },
  ];

  return (
    <section className="py-12 sm:py-18 lg:py-26 crystal-section-ice border-b border-[#59AA85]/25">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-center">
          {/* Left Column: Visual Asset and Experience Card */}
          <div data-reveal="card" data-reveal-delay="0" className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#59AA85]/40 aspect-[4/4.2] sm:aspect-[4/5] bg-[#C6E3D7]">
              <Image
                src="/images/about/facility.jpg"
                alt="SG Smart Glass precision film preparation and testing unit"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 550px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D3328]/70 via-transparent to-transparent" />

              {/* Floating Frosted Green Crystal Badge on Image */}
              <div className="absolute bottom-6 left-6 right-6 p-5 rounded-2xl bg-[#E3F4EC]/88 shadow-xl border border-[#59AA85]/50 backdrop-blur-md">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#3C9A73] to-[#286497] text-white flex items-center justify-center font-extrabold text-xl shrink-0 shadow-md">
                    35+
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1B6B4F] block">
                      Proven Industry Heritage
                    </span>
                    <p className="text-xs text-[#0D3328] font-semibold mt-0.5">
                      35+ Years in Glass & Architectural Engineering
                    </p>
                    <p className="text-[11px] text-[#244F42]">
                      Delivering Smart Glass Globally Under the &ldquo;HD&rdquo; Brand Since 2010
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Strengths and Positioning */}
          <div className="lg:col-span-7">
            <SectionHeading
              badge="Why Choose SG"
              badgeVariant="blue"
              title="Global Standards. Architectural Precision."
              description="Backed by over 35 years of industry excellence, SG Smart Glass combines world-class PDLC technology with All-India installation capability."
              align="left"
              className="mb-8"
            />

            {/* List of Pillars - Highlighted green crystal cards */}
            <div data-reveal-group data-reveal-stagger="40" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {pillars.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.num}
                    data-reveal="card"
                    className="group p-5 rounded-2xl text-card-elevated flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-lg font-mono font-extrabold text-[#1B6B4F] group-hover:text-[#286497] transition-colors">
                          {item.num}
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-[#CFEADF] border border-[#59AA85]/45 flex items-center justify-center text-[#14533E] group-hover:bg-gradient-to-br group-hover:from-[#3C9A73] group-hover:to-[#286497] group-hover:text-white group-hover:border-transparent group-hover:scale-105 transition-all duration-300">
                          <Icon className="w-4 h-4" />
                        </div>
                      </div>

                      <h3 className="text-sm font-bold text-[#0D3328] group-hover:text-[#14533E] transition-colors leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#244F42] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div data-reveal="fade-up" data-reveal-delay="120" className="mt-8 pt-4 flex flex-wrap items-center gap-4">
              <Button
                href="/about"
                variant="primary"
                size="md"
                icon={<ArrowRight className="w-4 h-4" />}
              >
                Learn About Our Heritage
              </Button>
              <Button
                href={siteConfig.brochure.url}
                download={siteConfig.brochure.filename}
                variant="secondary"
                size="md"
                icon={<Download className="w-4 h-4 text-[#14533E]" />}
              >
                Download Brochure (PDF)
              </Button>
              <span className="text-xs text-[#2B594B] font-medium hidden sm:inline-block">
                Powered by {siteConfig.legalCompanyName}
              </span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
