import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Building,
  Wrench,
  Sparkles,
  MessageCircle,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { ProjectItem } from "@/content/projects";
import { siteConfig } from "@/content/siteConfig";
import { ProjectMediaGallery } from "./ProjectMediaGallery";

interface ProjectDetailProps {
  project: ProjectItem;
  related: ProjectItem[];
}

/** Case study body, shared by the public page and the dashboard preview. */
export function ProjectDetail({ project, related }: ProjectDetailProps) {
  return (
    <>
      {/* Breadcrumb Navigation */}
      <div className="crystal-section-ice border-b border-[#59AA85]/30 py-4">
        <Container>
          <div className="flex items-center gap-2 text-xs text-[#2B594B]">
            <Link href="/" className="hover:text-[#286497]">
              Home
            </Link>
            <span>/</span>
            <Link href="/projects" className="hover:text-[#286497]">
              Projects
            </Link>
            <span>/</span>
            <span className="text-[#0D3328] font-semibold">{project.title}</span>
          </div>
        </Container>
      </div>

      {/* Main Case Study */}
      <section className="py-12 lg:py-20 crystal-section-white">
        <Container>
          {/* Header */}
          <div data-reveal="fade-up" className="max-w-4xl mb-12">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <Badge variant="blue" size="sm">
                {project.category}
              </Badge>
              {project.location && (
                <span className="flex items-center gap-1.5 text-xs text-[#244F42] font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#1B6B4F]" />
                  {project.location}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0D3328] tracking-tight leading-tight">
              {project.title}
            </h1>
            {project.summary && (
              <p className="mt-4 text-base sm:text-lg text-[#244F42] leading-relaxed">{project.summary}</p>
            )}
          </div>

          {/* Primary Installation Media */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
            <div data-reveal="card" className="lg:col-span-8">
              <div className="relative aspect-[16/10] rounded-3xl overflow-hidden bg-[#16382E] border border-[#59AA85]/35 shadow-lg">
                <Image
                  src={project.image}
                  alt={project.title}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 800px"
                />
              </div>

              {/* Clear / Private Paired Showcase if available */}
              {project.clearImage && project.privateImage && (
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#59AA85]/35 shadow-sm">
                    <Image
                      src={project.clearImage}
                      alt={`${project.title} - Clear State`}
                      fill
                      className="object-cover"
                      sizes="400px"
                    />
                    <div className="absolute bottom-3 left-3 bg-[#E5F5EE]/90 backdrop-blur-md border border-[#59AA85]/45 text-[#14533E] text-[11px] font-bold px-2.5 py-1 rounded-md uppercase shadow-xs">
                      Clear (Power ON)
                    </div>
                  </div>

                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#59AA85]/35 shadow-sm">
                    <Image
                      src={project.privateImage}
                      alt={`${project.title} - Private State`}
                      fill
                      className="object-cover"
                      sizes="400px"
                    />
                    <div className="absolute bottom-3 right-3 bg-[#0F2C24]/90 border border-[#59AA85]/40 text-white text-[11px] font-semibold px-2.5 py-1 rounded-md uppercase shadow-xs">
                      Private (Power OFF)
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Project Quick Overview Card */}
            <div data-reveal="card" data-reveal-delay="80" className="lg:col-span-4 p-8 rounded-3xl glass-panel space-y-6">
              <h3 className="text-base font-bold text-[#0D3328] border-b border-[#59AA85]/30 pb-3">
                Project Information
              </h3>

              <div className="space-y-4 text-xs">
                {project.clientName && (
                  <div>
                    <span className="font-semibold text-[#1B6B4F] uppercase tracking-wider block mb-1">
                      Client / Partner
                    </span>
                    <span className="text-[#0D3328] font-bold text-sm">
                      {project.clientName}
                    </span>
                  </div>
                )}

                <div>
                  <span className="font-semibold text-[#1B6B4F] uppercase tracking-wider block mb-1">
                    Sector
                  </span>
                  <span className="text-[#244F42] font-medium text-sm">
                    {project.category}
                  </span>
                </div>

                <div>
                  <span className="font-semibold text-[#1B6B4F] uppercase tracking-wider block mb-1">
                    Location
                  </span>
                  <span className="text-[#244F42] font-medium text-sm">
                    {project.location || "Confidential Site"}
                  </span>
                </div>

                <div>
                  <span className="font-semibold text-[#1B6B4F] uppercase tracking-wider block mb-1">
                    Scope of Work
                  </span>
                  <span className="text-[#244F42] font-medium leading-relaxed block">
                    PDLC smart glass custom preparation, on-site electrical connection & handover.
                  </span>
                </div>
              </div>

              {/* Client Testimonial if present */}
              {project.testimonial && (
                <div className="p-4 rounded-2xl bg-[#D3EAE0]/75 border border-[#59AA85]/40 shadow-2xs">
                  <p className="text-xs text-[#174236] italic font-medium leading-relaxed">
                    &ldquo;{project.testimonial.quote}&rdquo;
                  </p>
                  <div className="mt-3 flex items-center gap-2.5">
                    {project.testimonial.avatar && (
                      <div className="relative w-8 h-8 rounded-full overflow-hidden shrink-0 border border-[#59AA85]">
                        <Image
                          src={project.testimonial.avatar}
                          alt={project.testimonial.author}
                          fill
                          className="object-cover"
                          sizes="32px"
                        />
                      </div>
                    )}
                    <div>
                      <h4 className="text-xs font-bold text-[#0D3328]">
                        {project.testimonial.author}
                      </h4>
                      <p className="text-[10px] text-[#2B594B]">
                        {project.testimonial.role}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#59AA85]/25 space-y-3">
                <Button
                  href={`/contact?project=${encodeURIComponent(project.title)}`}
                  variant="primary"
                  size="md"
                  className="w-full justify-center"
                  icon={<ArrowRight className="w-4 h-4" />}
                >
                  Request Similar Solution
                </Button>

                <Button
                  href={siteConfig.contact.whatsapp.url}
                  variant="teal"
                  size="md"
                  className="w-full justify-center !bg-[#0F4D36] hover:!bg-[#0A3726] !text-white border border-[#59AA85]/50 shadow-sm"
                  icon={<MessageCircle className="w-4 h-4 text-[#4ADE80]" />}
                >
                  Inquire on WhatsApp
                </Button>
              </div>
            </div>
          </div>

          {project.gallery && project.gallery.length > 0 && (
            <ProjectMediaGallery media={project.gallery} title={project.title} />
          )}

          {/* Deep Dive: Client Requirement, SG Solution & Results */}
          {(project.clientRequirement || project.sgSolution || project.result) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto py-12 border-t border-[#59AA85]/25">
              {project.clientRequirement && (
                <div className="group p-7 rounded-2xl text-card-elevated">
                  <div className="w-10 h-10 rounded-lg bg-[#CFEADF] border border-[#59AA85]/45 flex items-center justify-center text-[#14533E] group-hover:bg-gradient-to-br group-hover:from-[#3C9A73] group-hover:to-[#286497] group-hover:text-white group-hover:border-transparent transition-all duration-300 mb-4">
                    <Building className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#0D3328] mb-2">
                    1. Client Requirement
                  </h3>
                  <p className="text-xs text-[#244F42] leading-relaxed">
                    {project.clientRequirement}
                  </p>
                </div>
              )}

              {project.sgSolution && (
                <div className="group p-7 rounded-2xl text-card-elevated border-[#59AA85]">
                  <div className="w-10 h-10 rounded-lg bg-[#CBE8DC] border border-[#59AA85]/50 flex items-center justify-center text-[#1B6B4F] group-hover:bg-gradient-to-br group-hover:from-[#3C9A73] group-hover:to-[#286497] group-hover:text-white group-hover:border-transparent transition-all duration-300 mb-4 shadow-2xs">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#0D3328] mb-2">
                    2. SG Engineered Solution
                  </h3>
                  <p className="text-xs text-[#244F42] leading-relaxed">
                    {project.sgSolution}
                  </p>
                </div>
              )}

              {project.result && (
                <div className="group p-7 rounded-2xl text-card-elevated">
                  <div className="w-10 h-10 rounded-lg bg-[#CFEADF] border border-[#59AA85]/45 flex items-center justify-center text-[#14533E] group-hover:bg-gradient-to-br group-hover:from-[#3C9A73] group-hover:to-[#286497] group-hover:text-white group-hover:border-transparent transition-all duration-300 mb-4">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-[#0D3328] mb-2">
                    3. Final Architectural Result
                  </h3>
                  <p className="text-xs text-[#244F42] leading-relaxed">
                    {project.result}
                  </p>
                </div>
              )}
            </div>
          )}
        </Container>
      </section>

      {/* Related Projects */}
      {related.length > 0 && (
        <section className="py-16 crystal-section-ice border-t border-[#59AA85]/30">
          <Container>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0D3328]">
                Explore More Projects
              </h2>
              <Link
                href="/projects"
                className="text-xs font-semibold text-[#14533E] hover:text-[#286497] hover:underline flex items-center gap-1"
              >
                All Projects <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div data-reveal-group data-reveal-stagger="45" className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/projects/${rel.slug}`}
                  data-reveal="card"
                  className="group flex flex-col sm:flex-row gap-5 p-5 rounded-2xl light-card-highlight hover:border-[#59AA85] hover:shadow-xl transition-luxury"
                >
                  <div className="relative aspect-[16/10] sm:w-52 shrink-0 rounded-xl overflow-hidden bg-[#16382E] border border-[#59AA85]/35 shadow-sm">
                    <Image
                      src={rel.image}
                      alt={rel.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform"
                      sizes="(max-width: 640px) 100vw, 220px"
                    />
                  </div>
                  <div className="flex flex-col justify-between">
                    <div>
                      <Badge variant="blue" size="sm" className="mb-2">
                        {rel.category}
                      </Badge>
                      <h3 className="text-base font-bold text-[#0D3328] group-hover:text-[#286497] transition-colors">
                        {rel.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#244F42] line-clamp-2">
                        {rel.clientRequirement || rel.summary}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#14533E] group-hover:text-[#286497] flex items-center gap-1 mt-4">
                      View Case Study <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
