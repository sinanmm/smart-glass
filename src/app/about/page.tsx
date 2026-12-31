import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  Building2,
  Clock,
  MapPin,
  CheckCircle2,
  ArrowRight,
  Layers,
  Wrench,
  HeadphonesIcon,
  Compass,
  Award,
  Globe2,
  Factory,
  Sparkles,
  PhoneCall,
  Check,
  Download,
  FileText,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { siteConfig } from "@/content/siteConfig";
import { FinalCTA } from "@/features/home/FinalCTA";

export const metadata: Metadata = pageMetadata({
  title: "About Us | Technical Glass and Glazing India Private Limited",
  description:
    "Learn about Technical Glass and Glazing India Private Limited, our Dubai parent company Century Toughened Glass & Broadway Group with 35+ years experience, and SG Smart Glass.",
  path: "/about",
});

export default function AboutPage() {
  const pillars = [
    {
      num: ".01",
      title: "Over 35 Years of Industry Experience",
      desc: "Deep-rooted heritage through our parent company, renowned for pioneering glass processing and architectural innovations.",
    },
    {
      num: ".02",
      title: "International Expertise & Global Standards",
      desc: 'Delivering world-class switchable privacy solutions globally since 2010 under the "HD" brand across Dubai, the UAE, and international luxury developments.',
    },
    {
      num: ".03",
      title: "Specialized Customization & Testing Facility",
      desc: "High-precision film preparation, custom cutting, and clean-room testing for flawless optical performance.",
    },
    {
      num: ".04",
      title: "Premium Smart Glass Technology",
      desc: "Ultra-clear PDLC formulations reaching up to 95% light transmission with instantaneous sub-100ms switching response.",
    },
    {
      num: ".05",
      title: "Fast Installation & Technical Support",
      desc: "Professional site coordination, wiring layouts, and quick turnaround execution across all regions.",
    },
    {
      num: ".06",
      title: "All-India Turnkey Installation",
      desc: "Dedicated in-house technicians executing smart glass projects seamlessly in corporate, residential, and commercial spaces across India.",
    },
    {
      num: ".07",
      title: "3 Years Replacement Warranty",
      desc: "Genuine replacement warranty covering smart glass optical film stability and switching reliability.",
    },
    {
      num: ".08",
      title: "Extended Warranty Available (Up to 5 Years)",
      desc: "Additional two-year extended warranty available for extended peace of mind and long-term investment protection.",
    },
    {
      num: ".09",
      title: "Customized Smart Glass Solutions",
      desc: "Tailored to exact architectural drawings, curved applications, custom dimensions, and automated building integrations.",
    },
    {
      num: ".10",
      title: "Dedicated Support & Technical Service",
      desc: "Responsive ongoing technical support, preventive checks, and reliable after-sales service throughout the project lifecycle.",
    },
  ];

  const milestones = [
    {
      year: "Over 35 Years",
      title: "Industry Heritage in Dubai",
      desc: "Our parent group established the renowned Century Toughened Glass Plant and Broadway Group for architectural glass and hardware engineering in Dubai.",
      tag: "Heritage",
    },
    {
      year: "2010",
      title: 'Global Smart Glass Under "HD" Brand',
      desc: 'Delivering advanced Smart Glass solutions across the globe since 2010 under the "HD" brand, setting engineering benchmarks across Dubai, the UAE, and international luxury projects.',
      tag: "Global Innovation",
    },
    {
      year: "2023",
      title: "SG Brand Introduced to India",
      desc: "Introduced Smart Glass to India under Technical Glass and Glazing India Private Limited through the premier SG brand (SG Smart Glass), with specialized in-house preparation, precision testing, and All-India turnkey installation facilities.",
      tag: "India Launch",
    },
  ];

  return (
    <>
      {/* About Hero Banner */}
      <section className="crystal-hero-light py-14 lg:py-20 border-b border-[#59AA85]/30">
        <Container>
          <div className="max-w-3xl">
            <div data-reveal="fade-up" data-reveal-delay="0" className="mb-4 inline-block">
              <Badge variant="blue" size="md">
                Company Background & Heritage
              </Badge>
            </div>
            <h1
              data-reveal="fade-up"
              data-reveal-delay="50"
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0D3328] tracking-tight leading-tight"
            >
              About Technical Glass and Glazing India Private Limited
            </h1>
            <p
              data-reveal="fade-up"
              data-reveal-delay="100"
              className="mt-5 text-base sm:text-lg text-[#244F42] leading-relaxed font-medium"
            >
              Technical Glass and Glazing India Private Limited is a trusted name in advanced architectural glazing and smart glass solutions.
              Our parent company is based in Dubai, where we successfully established the renowned{" "}
              <strong className="text-[#14533E] font-bold">Century Toughened Glass Plant</strong> and the{" "}
              <strong className="text-[#14533E] font-bold">Broadway Group</strong> for architectural glass and hardware
              engineering, with over 35 years of expertise and innovation in the glass industry.
            </p>

            {/* Quick Hero Actions */}
            <div
              data-reveal="fade-up"
              data-reveal-delay="140"
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Button
                href={siteConfig.brochure.url}
                download={siteConfig.brochure.filename}
                variant="primary"
                size="md"
                icon={<Download className="w-4 h-4" />}
                className="shadow-sm font-bold"
              >
                Download Company Brochure (PDF)
              </Button>
              <Button
                href="/contact"
                variant="secondary"
                size="md"
                icon={<ArrowRight className="w-4 h-4" />}
              >
                Contact Our Engineers
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {/* Official Company Story Section */}
      <section className="py-16 lg:py-24 crystal-section-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Visual Column */}
            <div className="lg:col-span-6 relative">
              <div
                data-reveal="card"
                className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-[#16382E] border border-[#59AA85]/40 shadow-xl"
              >
                <Image
                  src="/images/about/facility.jpg"
                  alt="SG Smart Glass precision customization and testing facility"
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 600px"
                />
              </div>

              {/* Stat Cards Row */}
              <div data-reveal-group data-reveal-stagger="45" className="grid grid-cols-2 gap-4 mt-6">
                <div
                  data-reveal="card"
                  className="p-5 rounded-2xl text-card-elevated"
                >
                  <div className="text-2xl lg:text-3xl font-extrabold text-[#286497]">35+</div>
                  <h4 className="text-xs font-bold text-[#0D3328] mt-1">
                    Years Industry Expertise
                  </h4>
                  <p className="text-[11px] text-[#244F42] mt-0.5">
                    Parent Century Toughened Glass & Broadway Group Dubai
                  </p>
                </div>

                <div
                  data-reveal="card"
                  className="p-5 rounded-2xl text-card-elevated"
                >
                  <div className="text-2xl lg:text-3xl font-extrabold text-[#1B6B4F]">Since 2010</div>
                  <h4 className="text-xs font-bold text-[#0D3328] mt-1">
                    Smart Glass Under &ldquo;HD&rdquo; Brand
                  </h4>
                  <p className="text-[11px] text-[#244F42] mt-0.5">
                    Delivered across UAE, Middle East & International markets
                  </p>
                </div>
              </div>
            </div>

            {/* Content Column */}
            <div className="lg:col-span-6 space-y-6">
              <div data-reveal="fade-up" data-reveal-delay="0">
                <Badge variant="teal" size="sm">
                  About Us
                </Badge>
              </div>

              <h2
                data-reveal="fade-up"
                data-reveal-delay="50"
                className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0D3328] tracking-tight leading-snug"
              >
                Pioneering Smart Glass Technology Across the Globe
              </h2>

              <div
                data-reveal="fade-up"
                data-reveal-delay="100"
                className="space-y-4 text-sm sm:text-base text-[#244F42] leading-relaxed font-normal"
              >
                <p>
                  Since 2010, we have been delivering advanced Smart Glass Solutions across the globe under the <strong className="text-[#14533E] font-bold">&ldquo;HD&rdquo; brand</strong>, combining cutting-edge PDLC technology, international engineering standards, and modern architectural design.
                </p>

                <p>
                  Building on this proven global legacy, we introduced Smart Glass to India under <strong className="text-[#14533E] font-bold">Technical Glass and Glazing India Private Limited</strong>. Today, we deliver these specialized switchable privacy solutions under the premier brand <strong className="text-[#0D3328] font-bold">SG Smart Glass</strong>, pairing world-class smart glass engineering with direct localized technical support.
                </p>

                <p>
                  We specialize in the customization, precision preparation, and installation of advanced smart glass solutions
                  with in-house testing and cutting facilities in Nedumbassery, Ernakulam, Kerala. Our
                  solutions are designed for luxury interiors, commercial spaces, corporate offices,
                  villas, jewellery showrooms, hospitals, hotels, and modern architectural landmarks.
                </p>
              </div>

              <div
                data-reveal="fade-up"
                data-reveal-delay="140"
                className="pt-4 border-t border-[#59AA85]/25 flex flex-wrap gap-4 text-xs font-semibold text-[#0D3328]"
              >
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1B6B4F]" />
                  In-House Customization Facility
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1B6B4F]" />
                  All-India Turnkey Installation
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1B6B4F]" />
                  Up to 5-Year Warranty
                </span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Timeline / Heritage Milestones */}
      <section className="py-16 lg:py-24 crystal-section-ice border-y border-[#59AA85]/30">
        <Container>
          <SectionHeading
            badge="Our Journey"
            badgeVariant="blue"
            title="A Proven Track Record of Excellence"
            description="From establishing foundational glass plants in the Middle East to delivering precision smart glass technology and turnkey architectural solutions."
            align="center"
            className="mb-14"
          />

          <div data-reveal-group data-reveal-stagger="50" className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {milestones.map((m, idx) => (
              <div
                key={idx}
                data-reveal="card"
                className="group p-8 rounded-3xl text-card-elevated flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xl font-extrabold text-[#14533E] tracking-tight">
                      {m.year}
                    </span>
                    <Badge variant="teal" size="sm">
                      {m.tag}
                    </Badge>
                  </div>
                  <h3 className="text-base font-bold text-[#0D3328] mb-2">
                    {m.title}
                  </h3>
                  <p className="text-xs text-[#244F42] leading-relaxed">
                    {m.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 10 Core Reasons to Choose SG Smart Glass (From Brochure) */}
      <section className="py-16 lg:py-24 crystal-section-white">
        <Container>
          <SectionHeading
            badge="Why Choose Us"
            badgeVariant="teal"
            title="Why Choose SG Smart Glass?"
            description="Direct from our official company credentials: 10 reasons leading architects and discerning clients trust our technology."
            align="center"
            className="mb-14"
          />

          <div data-reveal-group data-reveal-stagger="30" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {pillars.map((item) => (
              <div
                key={item.num}
                data-reveal="card"
                className="group p-6 rounded-2xl text-card-elevated flex flex-col"
              >
                <div className="w-10 h-10 rounded-xl bg-[#CFEADF] border border-[#59AA85]/45 text-[#14533E] flex items-center justify-center font-bold text-sm mb-4 shrink-0 shadow-2xs group-hover:bg-gradient-to-br group-hover:from-[#3C9A73] group-hover:to-[#286497] group-hover:text-white group-hover:border-transparent group-hover:scale-105 transition-all duration-300">
                  {item.num}
                </div>
                <h4 className="text-sm font-bold text-[#0D3328] mb-2 leading-snug">
                  {item.title}
                </h4>
                <p className="text-xs text-[#244F42] leading-relaxed mt-auto">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Official Brochure Download Section */}
      <section className="py-16 lg:py-24 crystal-hero-light text-[#0D3328] relative overflow-hidden border-t border-[#59AA85]/30">
        {/* Subtle crystal dot pattern */}
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(#59AA85 1px, transparent 1px), radial-gradient(#286497 0.75px, transparent 0.75px)",
            backgroundSize: "32px 32px",
            backgroundPosition: "0 0, 16px 16px",
          }}
        />

        <Container className="relative z-10">
          <div className="max-w-5xl mx-auto rounded-3xl glass-panel p-8 sm:p-12 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Document Visual Card */}
              <div className="lg:col-span-5 flex justify-center">
                <div
                  data-reveal="card"
                  className="w-full max-w-sm rounded-2xl bg-gradient-to-b from-[#E8F6F0] via-[#DCF0E7] to-[#CFEADF] p-6 sm:p-7 text-[#0D3328] border border-[#59AA85]/45 shadow-lg flex flex-col justify-between relative group"
                >
                  <div className="flex items-center justify-between border-b border-[#59AA85]/25 pb-4 mb-5">
                    <div className="flex items-center gap-2">
                      <FileText className="w-6 h-6 text-[#14533E]" />
                      <span className="text-xs font-bold uppercase tracking-wider text-[#14533E]">
                        Company Brochure
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#BBE0D1] text-[#0D3328]">
                      PDF • 28 MB
                    </span>
                  </div>

                  <div className="space-y-2 mb-6">
                    <h4 className="text-base sm:text-lg font-extrabold text-[#0D3328] leading-snug">
                      Technical Glass and Glazing India Private Limited
                    </h4>
                    <p className="text-xs text-[#244F42] leading-relaxed">
                      Official credentials, architectural PDLC smart glass specifications, global project case studies, and turnkey installation scope.
                    </p>
                  </div>

                  <div className="space-y-2 text-xs text-[#1B493B] border-t border-[#59AA85]/25 pt-4 mb-6">
                    <div className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#1B6B4F] shrink-0" />
                      <span>35+ Years Parent Heritage & Dubai Plants</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#1B6B4F] shrink-0" />
                      <span>PDLC Smart Film Technical Parameters</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#1B6B4F] shrink-0" />
                      <span>10 Reasons to Choose SG Smart Glass</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#1B6B4F] shrink-0" />
                      <span>Turnkey Installation & Warranty Terms</span>
                    </div>
                  </div>

                  <Button
                    href={siteConfig.brochure.url}
                    download={siteConfig.brochure.filename}
                    variant="primary"
                    size="md"
                    className="w-full justify-center shadow-md hover:shadow-lg"
                    icon={<Download className="w-4 h-4" />}
                  >
                    Download Brochure
                  </Button>
                </div>
              </div>

              {/* Explanatory Content & Actions */}
              <div className="lg:col-span-7 space-y-6">
                <div data-reveal="fade-up" data-reveal-delay="0">
                  <Badge variant="teal" size="sm">
                    <Sparkles className="w-3 h-3 text-[#14533E]" />
                    Official Documentation
                  </Badge>
                </div>

                <h2
                  data-reveal="fade-up"
                  data-reveal-delay="50"
                  className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-[#0D3328]"
                >
                  Download Our Official Company Brochure
                </h2>

                <p
                  data-reveal="fade-up"
                  data-reveal-delay="100"
                  className="text-sm sm:text-base text-[#244F42] leading-relaxed font-normal"
                >
                  Access comprehensive documentation of our company background, international Dubai heritage (Century Toughened Glass & Broadway Group), PDLC smart film technology specifications, and project portfolios in one complete guide.
                </p>

                <div
                  data-reveal="fade-up"
                  data-reveal-delay="140"
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2"
                >
                  <Button
                    href={siteConfig.brochure.url}
                    download={siteConfig.brochure.filename}
                    variant="teal"
                    size="lg"
                    icon={<Download className="w-4 h-4" />}
                    className="shadow-md"
                  >
                    Download Brochure (PDF)
                  </Button>

                  <a
                    href={siteConfig.brochure.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg text-sm font-semibold text-[#14533E] bg-[#E5F5EE]/90 hover:bg-[#D5ECE2] border border-[#59AA85]/45 shadow-xs transition-all active:scale-[0.98]"
                  >
                    <span>View in Browser</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>

                <p
                  data-reveal="fade-up"
                  data-reveal-delay="180"
                  className="text-xs text-[#2B594B] pt-1"
                >
                  Need customized architectural CAD drawings, wiring diagrams, or physical smart glass sample kits?{" "}
                  <Link href="/contact" className="underline text-[#14533E] font-semibold hover:text-[#286497]">
                    Contact our engineering team
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Official Headquarters Card */}
      <section className="py-16 crystal-section-white border-t border-[#59AA85]/30">
        <Container>
          <div data-reveal="card" className="max-w-4xl mx-auto rounded-3xl p-8 sm:p-10 text-card-elevated">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div>
                <Badge variant="blue" size="sm" className="mb-3">
                  Operations & Experience Centre
                </Badge>
                <h3 className="text-xl font-bold text-[#0D3328] mb-2">
                  Technical Glass and Glazing India Private Limited
                </h3>
                <p className="text-xs text-[#244F42] leading-relaxed">
                  Palaprassery Juma Masjid Complex, Chengamanad P.O, Nedumbassery,
                  Ernakulam District, Kerala — Pin: 683578
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  <a
                    href={siteConfig.contact.address.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14533E] hover:text-[#286497] hover:underline"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#1B6B4F]" />
                    <span>Get Directions on Google Maps</span>
                    <ArrowRight className="w-3 h-3" />
                  </a>
                  <a
                    href={siteConfig.contact.address.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#244F42] hover:text-[#286497] hover:underline"
                  >
                    <span>Open Maps Pin</span>
                    <ArrowRight className="w-3 h-3" />
                  </a>
                </div>
                <div className="mt-4 space-y-1.5 text-xs text-[#244F42]">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#0D3328]">Phone:</span>
                    <a href="tel:+918714933307" className="hover:text-[#286497] font-medium">+91 8714 933 307</a>,{" "}
                    <a href="tel:+918714744407" className="hover:text-[#286497] font-medium">+91 8714 744 407</a>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#0D3328]">Direct:</span>
                    <a href="tel:+918714799907" className="hover:text-[#286497] font-medium">+91 8714 799 907</a>,{" "}
                    <a href="tel:+918714922207" className="hover:text-[#286497] font-medium">+91 8714 922 207</a>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-semibold text-[#0D3328]">Email:</span>
                    <div className="flex flex-wrap gap-x-2 gap-y-0.5">
                      <a href={`mailto:${siteConfig.contact.email}`} className="hover:text-[#286497] font-medium">
                        {siteConfig.contact.email}
                      </a>
                      <span className="text-[#59AA85]">|</span>
                      <a href={`mailto:${siteConfig.contact.salesEmail}`} className="hover:text-[#286497] font-medium">
                        {siteConfig.contact.salesEmail}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row md:flex-col gap-3 justify-center">
                <Button
                  href="/contact"
                  variant="primary"
                  size="md"
                  icon={<ArrowRight className="w-4 h-4" />}
                >
                  Contact Our Engineers
                </Button>
                <Button
                  href={siteConfig.contact.whatsapp.url}
                  variant="teal"
                  size="md"
                  className="!bg-[#0F4D36] hover:!bg-[#0A3726] !text-white border border-[#59AA85]/50 shadow-sm"
                  icon={<PhoneCall className="w-4 h-4 text-[#4ADE80]" />}
                >
                  Instant WhatsApp Connect
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Final Call to Action */}
      <FinalCTA />
    </>
  );
}
