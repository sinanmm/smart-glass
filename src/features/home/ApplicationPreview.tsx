import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { applications } from "@/content/applications";

export function ApplicationPreview() {
  return (
    <section className="py-20 lg:py-28 bg-[#286497] border-b border-white/15">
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
          className="mb-14"
        />

        {/* 7 Application Cards Grid */}
        <div data-reveal-group data-reveal-stagger="90" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {applications.map((item, index) => {
            return (
              <Link
                key={item.id}
                href={`/applications#${item.slug}`}
                data-reveal="card"
                className="group flex flex-col rounded-2xl overflow-hidden bg-[#1d4d75] border border-white/20 shadow-sm hover:shadow-xl hover:border-white/40 transition-luxury md:last:col-span-2 md:last:max-w-md md:last:mx-auto md:last:w-full lg:last:max-w-none lg:last:col-span-1 lg:last:col-start-2"
              >
                {/* Image Container with Subtle Zoom */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                  {/* Corner tag */}
                  <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-xs text-white p-2 rounded-full shadow-xs group-hover:bg-white group-hover:text-[#286497] transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-[#66BEAE] group-hover:text-white transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-blue-100/90 leading-relaxed">
                      {item.shortDescription}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between text-xs font-semibold text-white">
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
