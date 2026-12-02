import type { Metadata } from "next";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  ShieldCheck,
  Building2,
  Globe,
  ArrowUpRight,
  Navigation,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { QuoteForm } from "@/features/contact/QuoteForm";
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

              {/* Head Office Address */}
              <div
                data-reveal="card"
                data-reveal-delay="50"
                className="p-6 rounded-2xl flex items-start gap-4 text-card-elevated light-card-highlight"
              >
                <div className="w-10 h-10 rounded-xl bg-[#CFEADF] border border-[#59AA85]/45 flex items-center justify-center text-[#14533E] shrink-0 mt-0.5">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#1B6B4F] uppercase tracking-wider mb-1">
                    Head Office & Facility Address
                  </h4>
                  <p className="text-sm text-[#224A3E] leading-relaxed">
                    {siteConfig.contact.address.complex},
                    <br />
                    {siteConfig.contact.address.area},
                    <br />
                    {siteConfig.contact.address.city}, {siteConfig.contact.address.state} —{" "}
                    {siteConfig.contact.address.pincode}
                  </p>

                  <div className="mt-3.5">
                    <a
                      href={siteConfig.contact.address.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#CFEADF] hover:bg-gradient-to-r hover:from-[#3C9A73] hover:to-[#286497] text-[#14533E] hover:text-white border border-[#59AA85]/45 text-xs font-bold shadow-2xs transition-all active:scale-[0.98] group"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Open in Google Maps</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Telephones */}
              <div
                data-reveal="card"
                data-reveal-delay="90"
                className="p-6 rounded-2xl space-y-4 text-card-elevated light-card-highlight"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#CFEADF] border border-[#59AA85]/45 flex items-center justify-center text-[#14533E] shrink-0 mt-0.5">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1B6B4F] uppercase tracking-wider mb-1">
                      Direct Telephone Lines
                    </h4>

                    {/* Primary Support */}
                    <div className="mt-2">
                      <span className="text-xs text-[#2B594B] block">
                        Primary Support Desk:
                      </span>
                      <a
                        href={`tel:${siteConfig.contact.indiaPrimary.tel}`}
                        className="text-base font-bold text-[#0D3328] hover:text-[#286497] hover:underline"
                      >
                        {siteConfig.contact.indiaPrimary.display}
                      </a>
                    </div>

                    {/* Additional Contacts */}
                    <div className="mt-3 pt-3 border-t border-[#59AA85]/25 space-y-1.5 text-xs text-[#244F42]">
                      <span className="text-[#2B594B] block font-medium">
                        Additional Technical Contacts:
                      </span>
                      {siteConfig.contact.additionalIndia.map((item, idx) => (
                        <div key={idx}>
                          <a
                            href={`tel:${item.tel}`}
                            className="hover:text-[#286497] font-semibold text-[#0D3328]"
                          >
                            {item.display}
                          </a>
                        </div>
                      ))}
                    </div>

                    {/* UAE */}
                    <div className="mt-3 pt-3 border-t border-[#59AA85]/25 text-xs">
                      <span className="text-[#2B594B] block font-medium">
                        UAE Office:
                      </span>
                      <a
                        href={`tel:${siteConfig.contact.uae.tel}`}
                        className="text-sm font-bold text-[#0D3328] hover:text-[#286497]"
                      >
                        {siteConfig.contact.uae.display}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Email & WhatsApp Quick Row */}
              <div data-reveal="fade-up" data-reveal-delay="120" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="p-5 rounded-2xl light-card-highlight flex items-center gap-3.5"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#CFEADF] border border-[#59AA85]/45 flex items-center justify-center text-[#14533E] shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <span className="text-[11px] font-bold text-[#1B6B4F] uppercase tracking-wider block">
                      Email Inbox
                    </span>
                    <span className="text-xs font-semibold text-[#0D3328] truncate block">
                      {siteConfig.contact.email}
                    </span>
                  </div>
                </a>

                <a
                  href={siteConfig.contact.whatsapp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-5 rounded-2xl bg-[#CBE8DC]/85 border border-[#59AA85]/55 hover:border-[#59AA85] transition-colors flex items-center gap-3.5 shadow-2xs"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-[#14533E] uppercase tracking-wider block">
                      Instant WhatsApp
                    </span>
                    <span className="text-xs font-semibold text-[#0D3328] block">
                      Chat with Engineer
                    </span>
                  </div>
                </a>
              </div>

              {/* Operational Notice */}
              <div data-reveal="fade-up" data-reveal-delay="150" className="p-5 rounded-2xl bg-[#D3EAE0]/80 border border-[#59AA85]/40 text-xs text-[#224A3E] space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#0D3328]">
                  <ShieldCheck className="w-4 h-4 text-[#1B6B4F]" />
                  Service & Site Coordination Scope
                </div>
                <p className="leading-relaxed text-[#244F42]">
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

          <div
            data-reveal="card"
            className="relative rounded-3xl overflow-hidden shadow-xl glass-panel"
          >
            {/* Google Map Embed */}
            <div className="relative w-full h-[380px] sm:h-[440px] bg-[#C6E3D7]">
              <iframe
                title="Technical Glass and Glazing India Private Limited Location"
                src="https://maps.google.com/maps?q=Palaprassery+Juma+Masjid+Complex,+Chengamanad,+Nedumbassery,+Kochi,+Kerala+683578&t=&z=15&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full contrast-[102%]"
              />
            </div>

            {/* Bottom floating details strip */}
            <div className="p-6 sm:p-8 bg-[#E2F3EC]/90 border-t border-[#59AA85]/35 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#25D366] animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[#1B6B4F]">
                    Official Headquarters & Facility
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#0D3328]">
                  {siteConfig.legalCompanyName}
                </h3>
                <p className="text-xs text-[#244F42]">
                  {siteConfig.contact.address.full}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                <a
                  href={siteConfig.contact.address.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#3C9A73] to-[#286497] hover:from-[#2E8260] hover:to-[#1D4D75] text-white text-xs sm:text-sm font-bold tracking-wide shadow-md hover:shadow-lg transition-all active:scale-[0.98] group"
                >
                  <MapPin className="w-4 h-4 text-white" />
                  <span>Get Directions on Google Maps</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                <a
                  href={`tel:${siteConfig.contact.indiaPrimary.tel}`}
                  className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#CFEADF] hover:bg-[#CBE6DB] border border-[#59AA85]/45 text-xs sm:text-sm font-semibold text-[#14533E] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#14533E]" />
                  <span>Call Desk</span>
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
