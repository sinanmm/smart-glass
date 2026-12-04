import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ShieldCheck, SunDim, Flame, Sparkles } from "lucide-react";

export function ProductFeatures() {
  const features = [
    {
      icon: ShieldCheck,
      claim: "Up to 5-Year Warranty",
      qualifier: "3-Year Replacement + Extended Options",
      description:
        "Comprehensive 3-year replacement warranty backing custom film preparation, adhesion, and optical durability, with extended coverage up to 5 years.",
      highlightColor: "text-[#14533E]",
      bgColor: "bg-[#CFEADF] border border-[#59AA85]/45",
      badge: "Warranty Backed",
    },
    {
      icon: SunDim,
      claim: "99% UV Protection",
      qualifier: "Broad-Spectrum Solar UV Filtration",
      description:
        "Blocks up to 99% of harmful ultraviolet radiation in both transparent and private states, safeguarding interior furnishings, luxury veneers, and artwork from fading.",
      highlightColor: "text-[#286497]",
      bgColor: "bg-[#D3E7EE] border border-[#59AA85]/40",
      badge: "Solar Defense",
    },
    {
      icon: Flame,
      claim: "20% Heat Reduction",
      qualifier: "Solar Thermal Energy Mitigation",
      description:
        "Helps moderate interior solar gain by up to 20%, contributing to a more comfortable, energy-efficient interior environment and lower cooling loads.",
      highlightColor: "text-[#14533E]",
      bgColor: "bg-[#CFEADF] border border-[#59AA85]/45",
      badge: "Thermal Control",
    },
    {
      icon: Sparkles,
      claim: "Curated Clarity Variants",
      qualifier: "95%, 91%, 89% & Black Tint",
      description:
        "Formulated across 95% ultra-transparency, 91% architectural grade, 89% privacy clear view tiers, alongside Black Tinted options for bespoke interior aesthetics.",
      highlightColor: "text-[#286497]",
      bgColor: "bg-[#D3E7EE] border border-[#59AA85]/40",
      badge: "Precision Optics",
    },
  ];

  return (
    <section className="py-12 sm:py-18 lg:py-26 crystal-section-white border-b border-[#59AA85]/25">
      <Container>
        <SectionHeading
          badge="Engineered Performance"
          badgeVariant="blue"
          title="Designed for Modern Architecture"
          description="Every SG Smart Glass installation combines architectural aesthetics with proven technical qualities designed for residential and commercial longevity."
          align="left"
          className="mb-8 sm:mb-14"
        />

        <div data-reveal-group data-reveal-stagger="45" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.claim}
                data-reveal="card"
                className="group p-6 sm:p-8 rounded-3xl text-card-elevated flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div
                      className={`w-14 h-14 rounded-2xl ${item.bgColor} flex items-center justify-center ${item.highlightColor} transition-all duration-300 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-[#3C9A73] group-hover:to-[#286497] group-hover:text-white group-hover:border-transparent shadow-2xs`}
                    >
                      <Icon className="w-7 h-7" />
                    </div>

                    <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-[#D8EFE5] text-[#14533E] border border-[#59AA85]/40 group-hover:border-[#59AA85] group-hover:bg-white/75 transition-colors">
                      {item.badge}
                    </span>
                  </div>

                  <span className="text-[11px] font-bold text-[#1B6B4F] uppercase tracking-wider block mb-1">
                    {item.qualifier}
                  </span>

                  <h3 className="text-xl font-bold text-[#0D3328] group-hover:text-[#14533E] transition-colors">
                    {item.claim}
                  </h3>

                  <p className="mt-3 text-xs sm:text-sm text-[#244F42] leading-relaxed font-normal">
                    {item.description}
                  </p>
                </div>

                <div className="mt-7 pt-4 border-t border-[#59AA85]/25 flex items-center justify-between text-xs font-semibold text-[#14533E]">
                  <span>Approved Specification</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#59AA85] group-hover:scale-125 group-hover:bg-[#286497] transition-all duration-300" />
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
