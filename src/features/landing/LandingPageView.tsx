import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { landingPages, type LandingPage } from "@/content/landingPages";
import { siteConfig } from "@/content/siteConfig";
import { FinalCTA } from "@/features/home/FinalCTA";
import { pageMetadata } from "@/lib/seo";
import { getPublicProjects } from "@/server/projects";

export function getLandingPage(slug: string): LandingPage {
  const page = landingPages.find((p) => p.slug === slug);
  if (!page) throw new Error(`Unknown landing page: ${slug}`);
  return page;
}

export const landingMetadata = (slug: string) => {
  const { title, description, image, imageAlt } = getLandingPage(slug);
  return pageMetadata({ title, absoluteTitle: true, description, path: `/${slug}`, image, imageAlt });
};

export async function LandingPageView({ slug }: { slug: string }) {
  const page = getLandingPage(slug);
  const { projects } = await getPublicProjects();
  const isApplication = slug.startsWith("applications/");
  const related = projects.filter((p) => (isApplication || /kerala/i.test(p.location)) && page.projectCategories.includes(p.category)).slice(0, 3);
  const others = landingPages.filter((p) => p.slug !== slug && p.slug.startsWith("applications/") === isApplication);
  const url = `${siteConfig.url}/${slug}`;
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${siteConfig.url}/` },
        ...(isApplication ? [{ "@type": "ListItem", position: 2, name: "Applications", item: `${siteConfig.url}/applications` }] : []),
        { "@type": "ListItem", position: isApplication ? 3 : 2, name: page.h1, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: page.h1,
      serviceType: page.serviceType,
      description: page.description,
      url,
      image: [page.image, ...(page.photo ? [page.photo.src] : [])].map((src) => `${siteConfig.url}${src}`),
      areaServed: { "@type": "State", name: "Kerala" },
      provider: { "@type": "Organization", name: siteConfig.brandName, legalName: siteConfig.legalCompanyName, url: siteConfig.url },
    },
  ];

  return (
    <>
      <JsonLd data={schema} />
      <section className="crystal-hero-light py-14 lg:py-20 border-b border-[#59AA85]/30">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <Badge variant="teal" size="md" className="mb-4">
                {page.badge}
              </Badge>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0D3328] tracking-tight">{page.h1}</h1>
              <p className="mt-4 text-base sm:text-lg text-[#244F42] leading-relaxed">{page.intro}</p>
              <div className="mt-7 flex flex-wrap gap-3.5">
                <Button href="/contact" icon={<ArrowRight className="w-4 h-4" />}>
                  Get a Quote
                </Button>
                <Button href="/products" variant="secondary">
                  Compare Products
                </Button>
              </div>
            </div>
            <div className="lg:col-span-6 relative aspect-[16/10] rounded-3xl overflow-hidden bg-[#16382E] border border-[#59AA85]/35 shadow-xl">
              <Image src={page.image} alt={page.imageAlt} fill priority className="object-cover" sizes="(max-width: 1024px) 100vw, 600px" />
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16 lg:py-24 crystal-section-white">
        <Container>
          {page.overview && (
            <div className="max-w-3xl mx-auto mb-12 space-y-4 text-base text-[#244F42] leading-relaxed">
              {page.overview.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          )}
          {page.photo && (
            <figure className="max-w-xl mx-auto mb-12">
              <Image
                src={page.photo.src}
                alt={page.photo.alt}
                width={page.photo.width}
                height={page.photo.height}
                sizes="(max-width: 640px) 100vw, 576px"
                className="w-full h-auto rounded-3xl border border-[#59AA85]/35 shadow-xl"
              />
              <figcaption className="mt-3 text-sm text-center text-[#2B594B]">The same glass, clear on the left and frosted on the right.</figcaption>
            </figure>
          )}
          <div className={`grid grid-cols-1 gap-6 ${page.sections.length === 4 ? "md:grid-cols-2" : "lg:grid-cols-3"}`}>
            {page.sections.map((s) => (
              <div key={s.heading} className="p-8 rounded-3xl text-card-elevated">
                <h2 className="text-xl font-bold text-[#0D3328]">{s.heading}</h2>
                <p className="mt-3 text-sm text-[#244F42] leading-relaxed">{s.body}</p>
                <ul className="mt-5 space-y-2.5 text-sm text-[#224A3E]">
                  {s.points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#1B6B4F] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                {s.href && (
                  <Link href={s.href} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#14533E] hover:text-[#286497]">
                    {s.heading} details <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            ))}
          </div>
          {page.benefits && (
            <>
              <SectionHeading title="Key Benefits" align="center" className="mt-16 lg:mt-24 mb-10" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {page.benefits.map((b) => (
                  <div key={b.title} className="p-6 rounded-2xl text-card-elevated">
                    <h3 className="text-base font-bold text-[#0D3328]">{b.title}</h3>
                    <p className="mt-2 text-sm text-[#244F42] leading-relaxed">{b.body}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </Container>
      </section>

      {related.length > 0 && (
        <section className="py-16 lg:py-24 crystal-section-ice border-y border-[#59AA85]/30">
          <Container>
            <SectionHeading badge="Our Work" title={isApplication ? "Related Projects" : "Projects in Kerala"} align="center" className="mb-12" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p) => (
                <Link key={p.id} href={`/projects/${p.slug}`} className="group rounded-3xl overflow-hidden text-card-elevated">
                  <div className="relative aspect-[16/10] bg-[#16382E]">
                    <Image src={p.image} alt={`${p.title}, ${p.location}`} fill className="object-cover" sizes="(max-width: 768px) 100vw, 400px" />
                  </div>
                  <div className="p-6">
                    <p className="text-xs font-bold text-[#1B6B4F]">{p.location}</p>
                    <h3 className="mt-1 text-base font-bold text-[#0D3328] group-hover:text-[#286497]">{p.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      <section className="py-16 lg:py-24 crystal-section-white">
        <Container size="narrow">
          <SectionHeading title="Common Questions" align="center" className="mb-10" />
          <div className="space-y-4">
            {page.faqs.map((f) => (
              <div key={f.q} className="p-6 rounded-2xl text-card-elevated">
                <h3 className="text-base font-bold text-[#0D3328]">{f.q}</h3>
                <p className="mt-2 text-sm text-[#244F42] leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
          {page.video && (
            <p className="mt-10 text-sm text-center text-[#244F42]">
              Watch on YouTube:{" "}
              <a
                href={`https://www.youtube.com/watch?v=${page.video.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#14533E] underline hover:text-[#286497]"
              >
                {page.video.title}
              </a>
            </p>
          )}
          <p className="mt-10 text-sm text-center text-[#244F42]">
            See also:{" "}
            {others.map((o) => (
              <span key={o.slug}>
                <Link href={`/${o.slug}`} className="font-semibold text-[#14533E] underline hover:text-[#286497]">
                  {o.linkLabel}
                </Link>
                {", "}
              </span>
            ))}
            <Link href="/applications" className="font-semibold text-[#14533E] underline hover:text-[#286497]">
              all applications
            </Link>
          </p>
        </Container>
      </section>

      <FinalCTA />
    </>
  );
}
