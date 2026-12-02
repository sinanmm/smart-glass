"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  CheckCircle2,
  Search,
  Quote,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ProjectItem, projectCategories, ProjectCategory } from "@/content/projects";

interface ProjectGalleryProps {
  initialProjects: ProjectItem[];
}

export function ProjectGallery({ initialProjects }: ProjectGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProjects = initialProjects.filter((p) => {
    const matchesCategory =
      selectedCategory === "All" || p.category === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === "" ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.clientRequirement.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const orderedSectors = projectCategories.filter((c) => c !== "All") as Exclude<ProjectCategory, "All">[];

  const renderProjectCard = (project: ProjectItem) => (
    <Link
      key={project.id}
      href={`/projects/${project.slug}`}
      data-reveal="card"
      className="group block rounded-3xl overflow-hidden light-card-highlight hover:shadow-2xl transition-luxury flex flex-col justify-between cursor-pointer"
    >
      <div>
        {/* Image Frame */}
        <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
          <Image
            src={project.image}
            alt={project.title}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-900/15 to-transparent" />

          {/* Top Category Badge */}
          <div className="absolute top-4 left-4">
            <span className="px-3 py-1 rounded-md text-xs font-bold tracking-wider uppercase bg-white/95 text-[#286497] shadow-sm">
              {project.category}
            </span>
          </div>

          {/* Verified Checkmark */}
          <div className="absolute top-4 right-4">
            <span className="w-8 h-8 rounded-full bg-[#66BEAE] text-white flex items-center justify-center shadow-md">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>

          {/* Location Overlay */}
          <div className="absolute bottom-3 left-4 right-4 flex items-center gap-1.5 text-white text-xs font-medium">
            <MapPin className="w-3.5 h-3.5 text-[#66BEAE] shrink-0" />
            <span className="truncate">{project.location}</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-7">
          <span className="text-xs font-bold text-[#286497] uppercase tracking-wider block mb-1">
            {project.clientName}
          </span>

          <h3 className="text-xl font-bold text-[#0F2740] group-hover:text-[#286497] transition-colors leading-snug">
            {project.title}
          </h3>

          <p className="mt-2.5 text-xs text-slate-600 line-clamp-3 leading-relaxed">
            {project.clientRequirement}
          </p>

          {/* Testimonial Quote if present */}
          {project.testimonial && (
            <div className="mt-4 pt-3.5 flex items-start gap-2 text-xs text-slate-700 italic bg-[#F2F8FC] p-3.5 rounded-xl border border-[#DCEAF4]">
              <Quote className="w-4 h-4 text-[#1E7E72] shrink-0 mt-0.5" />
              <span className="line-clamp-2 font-medium">
                &ldquo;{project.testimonial.quote}&rdquo;
              </span>
            </div>
          )}

          {/* Highlights tags */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.highlights.slice(0, 2).map((h, i) => (
              <span
                key={i}
                className="text-[10px] font-semibold text-[#1D4D75] bg-[#EAF3FA] px-2.5 py-0.5 rounded-md border border-[#CEE0EE]"
              >
                {h}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Card Strip */}
      <div className="px-7 py-4 bg-[#F3F8FC] border-t border-[#DFECF5] flex items-center justify-between text-xs font-bold text-[#286497] group-hover:bg-[#286497] group-hover:text-white transition-colors">
        <span>Explore Full Case Study</span>
        <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
      </div>
    </Link>
  );

  return (
    <div>
      {/* Dynamic Controls Bar: Search & Category Filter Pills */}
      <div data-reveal="fade-up" data-reveal-delay="0" className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10 pb-6 border-b border-[#D4E4F2]">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {projectCategories.map((category) => {
            const count =
              category === "All"
                ? initialProjects.length
                : initialProjects.filter((p) => p.category === category).length;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-xs font-bold tracking-wider transition-all cursor-pointer flex items-center gap-2 ${selectedCategory === category
                  ? "bg-[#286497] text-white shadow-sm font-bold"
                  : "bg-white text-slate-600 hover:text-[#286497] hover:bg-[#EFF6FB] border border-[#D4E4F2]"
                  }`}
              >
                <span>{category}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${selectedCategory === category
                    ? "bg-white/20 text-white"
                    : "bg-[#EFF6FB] text-[#286497]"
                    }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Search Box */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search projects, clients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-[#CEE0EE] text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#286497] focus:border-transparent transition-all shadow-2xs"
          />
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-16 glass-panel rounded-3xl border border-[#D4E4F2] p-8">
          <p className="text-base font-semibold text-[#0F2740]">
            No projects matched your search criteria.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
            }}
            className="mt-3 text-xs font-bold text-[#286497] hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : selectedCategory === "All" && searchQuery.trim() === "" ? (
        <div className="space-y-16">
          {orderedSectors.map((sector) => {
            const sectorProjects = filteredProjects.filter((p) => p.category === sector);
            if (sectorProjects.length === 0) return null;

            return (
              <div key={sector}>
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#DCEAF4]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#66BEAE]" />
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F2740] tracking-tight">
                      {sector} Installations
                    </h2>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#EAF3FA] text-[#286497] border border-[#CBE0F0]">
                    {sectorProjects.length} {sectorProjects.length === 1 ? "Project" : "Projects"}
                  </span>
                </div>

                <div data-reveal-group data-reveal-stagger="45" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {sectorProjects.map(renderProjectCard)}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div data-reveal-group data-reveal-stagger="45" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map(renderProjectCard)}
        </div>
      )}
    </div>
  );
}
