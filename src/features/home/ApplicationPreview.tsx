import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { applications } from "@/content/applications";

export function ApplicationPreview() {
  return (
    <section className="py-12 sm:py-18 lg:py-26 crystal-section-white border-b border-[#59AA85]/25">
      <Container>
        <SectionHeading
          badge="Architectural Portfolio"
          badgeVariant="teal"
          title="Smart Glass for Every Modern Space"
          description="From corporate high-rises to luxury private residences, educational campuses, and sterile healthcare suites, explore how switchable smart glass redefines privacy across industries."
          align="left"
          action={
            <Button
              href="/applications"
              variant="outline"
              size="md"
              icon={<ArrowRight className="w-4 h-4" />}
            >
              All Applications
            </Button>
          }
          className="mb-8 sm:mb-14"
        />

        {/* 7 Application Cards Grid */}
        <div data-reveal-group data-reveal-stagger="40" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
          {applications.map((item) => {
            return (
              <Link
                key={item.id}
                href={`/applications#${item.slug}`}
                data-reveal="card"
                className="group flex flex-col rounded-2xl overflow-hidden light-card-highlight hover:shadow-xl transition-luxury md:last:col-span-2 md:last:max-w-md md:last:mx-auto md:last:w-full lg:last:max-w-none lg:last:col-span-1 lg:last:col-start-2"
              >
                {/* Image Container with Subtle Zoom */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#C6E3D7]">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D3328]/60 via-transparent to-transparent opacity-50 group-hover:opacity-30 transition-opacity" />

                  {/* Corner crystal tag */}
                  <div className="absolute top-3 right-3 bg-[#E4F4ED]/85 backdrop-blur-xs text-[#14533E] p-2 rounded-full shadow-xs border border-[#59AA85]/45 group-hover:bg-[#59AA85] group-hover:text-white transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-[#0D3328] group-hover:text-[#286497] transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#244F42] leading-relaxed">
                      {item.shortDescription}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#59AA85]/25 flex items-center justify-between text-xs font-semibold text-[#14533E] group-hover:text-[#286497]">
                    <span>Explore Use Cases</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
