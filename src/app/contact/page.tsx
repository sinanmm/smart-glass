import type { Metadata } from "next";
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
  ArrowUpRight,
  Navigation,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { QuoteForm } from "@/features/contact/QuoteForm";
import { LocationMapCard } from "@/features/contact/LocationMapCard";
import { siteConfig } from "@/content/siteConfig";

export const metadata: Metadata = {
  title: "Contact SG Smart Glass | Smart Glass Consultation & Quote",
  description:
    "Contact Technical Glass and Glazing India Private Limited for smart glass, switchable privacy glass and PDLC smart film enquiries across the region and the UAE.",
};

interface ContactPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const resolvedParams = await searchParams;
  const initialProduct =
    typeof resolvedParams.product === "string" ? resolvedParams.product : undefined;
  const initialApplication =
    typeof resolvedParams.application === "string"
      ? resolvedParams.application
      : undefined;

  return (
    <>
      {/* Contact Hero Banner */}
      <section className="crystal-hero-light py-14 lg:py-20 border-b border-[#59AA85]/30">
        <Container>
          <div className="max-w-3xl">
            <div data-reveal="fade-up" data-reveal-delay="0" className="mb-4 inline-block">
              <Badge variant="blue" size="md">
                Enquiry & Support
              </Badge>
            </div>
            <h1
              data-reveal="fade-up"
              data-reveal-delay="50"
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0D3328] tracking-tight leading-tight"
            >
              Contact SG Smart Glass
            </h1>
            <p
              data-reveal="fade-up"
              data-reveal-delay="100"
              className="mt-4 text-base sm:text-lg text-[#244F42] leading-relaxed"
            >
              Connect directly with our smart glass specialists for project planning,
              PDLC film customisation, site coordination, and quotation estimates.
            </p>
          </div>
        </Container>
      </section>

      {/* Main Contact Section */}
      <section className="py-16 lg:py-24 crystal-section-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left: Official Company Contact Cards */}
            <div className="lg:col-span-5 space-y-6">
              <div data-reveal="fade-up" data-reveal-delay="0">
                <span className="text-xs font-bold text-[#1B6B4F] uppercase tracking-wider block mb-1">
                  Operating Entity
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-[#0D3328]">
                  {siteConfig.legalCompanyName}
                </h2>
                <p className="text-xs text-[#2B594B] mt-1">
                  Official Smart Glass Brand: {siteConfig.brandName}
                </p>
              </div>

              {/* Head Office Address (Dark Highlighted Crystal Card) */}
              <div
                className="p-6 rounded-2xl flex items-start gap-4 bg-gradient-to-br from-[#0B2E24] via-[#113F32] to-[#184859] border border-[#59AA85]/60 text-white shadow-[0_18px_40px_-10px_rgba(13,51,40,0.42)] hover:border-[#7CD4AC] hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-xl bg-[#59AA85]/20 border border-[#59AA85]/55 flex items-center justify-center text-[#8BE3BC] shrink-0 mt-0.5">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#8BE3BC] uppercase tracking-wider mb-1">
                    Head Office &amp; Facility Address
                  </h4>
                  <p className="text-sm text-[#EAF7F1] leading-relaxed">
                    {siteConfig.contact.address.complex},
                    <br />
                    {siteConfig.contact.address.area},
                    <br />
                    {siteConfig.contact.address.city}, {siteConfig.contact.address.state} —{" "}
                    {siteConfig.contact.address.pincode}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <a
                      href={siteConfig.contact.address.directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#59AA85] to-[#2F7FA1] hover:from-[#479973] hover:to-[#246684] text-white text-xs font-bold shadow-sm transition-all active:scale-[0.98] group"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Get Directions</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                    <a
                      href={siteConfig.contact.address.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-[#D6F2E4] hover:text-white border border-[#59AA85]/45 text-xs font-semibold transition-all"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#8BE3BC]" />
                      <span>Open Maps Pin</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Telephones (Dark Highlighted Crystal Card) */}
              <div
                className="p-6 rounded-2xl space-y-4 bg-gradient-to-br from-[#0B2E24] via-[#113F32] to-[#184859] border border-[#59AA85]/60 text-white shadow-[0_18px_40px_-10px_rgba(13,51,40,0.42)] hover:border-[#7CD4AC] hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#59AA85]/20 border border-[#59AA85]/55 flex items-center justify-center text-[#8BE3BC] shrink-0 mt-0.5">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="w-full">
                    <h4 className="text-xs font-bold text-[#8BE3BC] uppercase tracking-wider mb-1">
                      Direct Telephone Lines
                    </h4>

                    {/* Primary Support */}
                    <div className="mt-2">
                      <span className="text-xs text-[#BCE3D2] block">
                        Primary Support Desk:
                      </span>
                      <a
                        href={`tel:${siteConfig.contact.indiaPrimary.tel}`}
                        className="text-base font-bold text-white hover:text-[#8BE3BC] hover:underline"
                      >
                        {siteConfig.contact.indiaPrimary.display}
                      </a>
                    </div>

                    {/* Additional Contacts */}
                    <div className="mt-3 pt-3 border-t border-[#59AA85]/30 space-y-1.5 text-xs text-[#D8F2E6]">
                      <span className="text-[#BCE3D2] block font-medium">
                        Additional Technical Contacts:
                      </span>
                      {siteConfig.contact.additionalIndia.map((item, idx) => (
                        <div key={idx}>
                          <a
                            href={`tel:${item.tel}`}
                            className="hover:text-[#8BE3BC] font-semibold text-white"
                          >
                            {item.display}
                          </a>
                        </div>
                      ))}
                    </div>

                    {/* UAE */}
                    <div className="mt-3 pt-3 border-t border-[#59AA85]/30 text-xs">
                      <span className="text-[#BCE3D2] block font-medium">
                        UAE Office:
                      </span>
                      <a
                        href={`tel:${siteConfig.contact.uae.tel}`}
                        className="text-sm font-bold text-white hover:text-[#8BE3BC]"
                      >
                        {siteConfig.contact.uae.display}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Email & WhatsApp Quick Row (Dark Highlighted Crystal Cards) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0B2E24] via-[#113F32] to-[#184859] border border-[#59AA85]/60 text-white shadow-[0_14px_32px_-8px_rgba(13,51,40,0.40)] hover:border-[#7CD4AC] hover:-translate-y-0.5 transition-all duration-300 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-[#59AA85]/20 border border-[#59AA85]/55 flex items-center justify-center text-[#8BE3BC] shrink-0 mt-0.5">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-[#8BE3BC] uppercase tracking-wider block">
                      Email Inboxes
                    </span>
                    <a
                      href={`mailto:${siteConfig.contact.email}`}
                      className="text-xs font-semibold text-white hover:text-[#8BE3BC] truncate block mt-0.5"
                    >
                      {siteConfig.contact.email}
                    </a>
                    <a
                      href={`mailto:${siteConfig.contact.salesEmail}`}
                      className="text-xs font-semibold text-[#D6F2E4] hover:text-[#8BE3BC] truncate block mt-1"
                    >
                      {siteConfig.contact.salesEmail}
                    </a>
                  </div>
                </div>

                <a
                  href={siteConfig.contact.whatsapp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-5 rounded-2xl bg-gradient-to-br from-[#0B2E24] via-[#113F32] to-[#184859] border border-[#59AA85]/60 text-white shadow-[0_14px_32px_-8px_rgba(13,51,40,0.40)] hover:border-[#4ADE80] hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-3.5"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-[#8BE3BC] uppercase tracking-wider block">
                      Instant WhatsApp
                    </span>
                    <span className="text-xs font-semibold text-white block">
                      Chat with Engineer
                    </span>
                  </div>
                </a>
              </div>

              {/* Operational Notice (Dark Highlighted Crystal Card) */}
              <div className="p-5 rounded-2xl bg-[#0D352A] border border-[#59AA85]/55 text-xs text-[#D6F2E4] shadow-[0_12px_28px_-8px_rgba(13,51,40,0.35)] space-y-2">
                <div className="flex items-center gap-2 font-bold text-white">
                  <ShieldCheck className="w-4 h-4 text-[#8BE3BC]" />
                  Service &amp; Site Coordination Scope
                </div>
                <p className="leading-relaxed text-[#CDEADF]">
                  SG Smart Glass provides custom film preparation and installation coordination.
                  Base-glass selection is handled by the client or their appointed glass supplier.
                  Site visits for electrical planning are scheduled prior to smart glass installation.
                </p>
              </div>
            </div>

            {/* Right: Quotation Form */}
            <div data-reveal="card" data-reveal-delay="60" className="lg:col-span-7">
              <QuoteForm
                initialProduct={initialProduct}
                initialApplication={initialApplication}
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Interactive Google Maps Location Section */}
      <section className="py-16 lg:py-20 crystal-section-ice border-t border-[#59AA85]/30">
        <Container>
          <div className="max-w-3xl mx-auto text-center mb-10">
            <div data-reveal="fade-up" data-reveal-delay="0" className="mb-3 inline-block">
              <Badge variant="teal" size="sm">
                Facility & Experience Centre
              </Badge>
            </div>
            <h2
              data-reveal="fade-up"
              data-reveal-delay="50"
              className="text-2xl sm:text-3xl font-bold text-[#0D3328] tracking-tight"
            >
              Find Us on Google Maps
            </h2>
            <p
              data-reveal="fade-up"
              data-reveal-delay="100"
              className="mt-2 text-sm text-[#244F42] leading-relaxed max-w-xl mx-auto"
            >
              Located near Cochin International Airport in Nedumbassery, our facility houses our precision PDLC cutting, clean-room preparation, and architectural smart glass testing centre.
            </p>
          </div>

          <LocationMapCard />
        </Container>
      </section>
    </>
  );
}
