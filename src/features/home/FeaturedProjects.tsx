"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, CheckCircle2, Quote } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { ProjectItem, projectCategories, ProjectCategory } from "@/content/projects";
import { ProjectDriveVault } from "@/features/projects/ProjectDriveVault";

interface FeaturedProjectsProps {
  projects: ProjectItem[];
  /** Shown only until the database gallery has been verified and activated. */
  showDrive: boolean;
}

export function FeaturedProjects({ projects, showDrive }: FeaturedProjectsProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>("All");

  const filteredProjects =
    selectedCategory === "All"
      ? projects
      : projects.filter((project) => project.category === selectedCategory);

  return (
    <section className="py-12 sm:py-18 lg:py-26 crystal-section-ice border-b border-[#59AA85]/25">
      <Container>
        <SectionHeading
          badge="Featured Works"
          badgeVariant="teal"
          title="Original Installations. Proven Execution."
          description="Explore all verified SG Smart Glass installations across commercial corporate headquarters, bespoke architectural suites, luxury residences, and healthcare hubs."
          align="left"
          action={
            <Button
              href="/projects"
              variant="outline"
              size="md"
              icon={<ArrowRight className="w-4 h-4" />}
            >
              View Project Portfolio
            </Button>
          }
          className="mb-7 sm:mb-10"
        />

        {/* Sector Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-7 sm:mb-10 pb-4 sm:pb-5 border-b border-[#59AA85]/25">
          {projectCategories.map((category) => {
            const count =
              category === "All"
                ? projects.length
                : projects.filter((p) => p.category === category).length;
            const isActive = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold tracking-wider transition-all cursor-pointer flex items-center gap-1.5 sm:gap-2 ${isActive
                  ? "bg-gradient-to-r from-[#3C9A73] to-[#286497] text-white shadow-sm"
                  : "bg-[#E6F5EE]/85 text-[#1B4F40] hover:text-[#0D3328] hover:bg-[#D5ECE2] border border-[#59AA85]/35"
                  }`}
              >
                <span>{category}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${isActive
                    ? "bg-white/20 text-white"
                    : "bg-[#CBE6DB] text-[#14533E]"
                    }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Featured Project Cards in a Clean 4-Column Symmetrical Grid (ordered by category) */}
        <div
          data-reveal-group
          data-reveal-stagger="35"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {filteredProjects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.slug}`}
              data-reveal="card"
              className="group block rounded-3xl overflow-hidden light-card-highlight hover:shadow-2xl transition-luxury flex flex-col justify-between cursor-pointer"
            >
              <div>
                {/* Image Frame */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#16382E]">
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    sizes="(max-width: 640px) 94vw, (max-width: 1024px) 46vw, 290px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D3328]/70 via-[#0D3328]/15 to-transparent" />

                  {/* Top Category Badge */}
                  <div className="absolute top-3.5 left-3.5">
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wider uppercase bg-[#E5F5EE]/90 backdrop-blur-md text-[#14533E] border border-[#59AA85]/40 shadow-sm">
                      {project.category}
                    </span>
                  </div>

                  {/* Verified Indicator */}
                  <div className="absolute top-3.5 right-3.5">
                    <span className="w-7 h-7 rounded-full bg-[#59AA85] text-white flex items-center justify-center shadow-md">
                      <CheckCircle2 className="w-4 h-4" />
                    </span>
                  </div>

                  {/* Location Overlay */}
                  {project.location && (
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center gap-1.5 text-white text-xs font-medium">
                      <MapPin className="w-3.5 h-3.5 text-[#66BEAE] shrink-0" />
                      <span className="truncate">{project.location}</span>
                    </div>
                  )}
                </div>

                {/* Information */}
                <div className="p-6">
                  <span className="text-[11px] font-bold text-[#1B6B4F] uppercase tracking-wider block mb-1">
                    {project.clientName}
                  </span>

                  <h3 className="text-lg font-bold text-[#0D3328] group-hover:text-[#286497] transition-colors leading-snug">
                    {project.title}
                  </h3>

                  <p className="mt-2 text-xs text-[#244F42] line-clamp-2 leading-relaxed">
                    {project.clientRequirement || project.summary}
                  </p>

                  {/* Testimonial snippet if present */}
                  {project.testimonial && (
                    <div className="mt-3.5 pt-3 border-t border-[#59AA85]/25 flex items-start gap-2 text-[11px] text-[#2B594B] italic">
                      <Quote className="w-3.5 h-3.5 text-[#59AA85] shrink-0 mt-0.5" />
                      <span className="line-clamp-2">&ldquo;{project.testimonial.quote}&rdquo;</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Action Strip */}
              <div className="px-6 py-4 bg-[#CBE6DB]/75 border-t border-[#59AA85]/30 flex items-center justify-between text-xs font-bold text-[#14533E] group-hover:bg-gradient-to-r group-hover:from-[#3C9A73] group-hover:to-[#286497] group-hover:text-white transition-colors">
                <span>View Case Study</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>

        {/* Google Drive Full Project Repository Portal */}
        {showDrive && <ProjectDriveVault defaultOpen={false} className="mt-10 sm:mt-14" />}
      </Container>
    </section>
  );
}
