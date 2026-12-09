"use client";

import { useState } from "react";
import {
  FolderOpen,
  ArrowUpRight,
  LayoutGrid,
  List,
  Eye,
  ChevronUp,
  HardDrive,
} from "lucide-react";
import { siteConfig } from "@/content/siteConfig";

interface ProjectDriveVaultProps {
  defaultOpen?: boolean;
  className?: string;
}

export function ProjectDriveVault({
  defaultOpen = false,
  className = "",
}: ProjectDriveVaultProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const embedSrc =
    viewMode === "grid"
      ? siteConfig.projectDrive.embedGridUrl
      : siteConfig.projectDrive.embedListUrl;

  return (
    <div
      id="project-drive"
      className={`rounded-3xl overflow-hidden border border-[#59AA85]/55 shadow-[0_20px_50px_-14px_rgba(13,51,40,0.36)] bg-gradient-to-br from-[#0B2E24] via-[#113F32] to-[#184859] text-white ${className}`}
    >
      {/* Header Bar */}
      <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="w-12 h-12 rounded-2xl bg-[#59AA85]/20 border border-[#59AA85]/55 flex items-center justify-center text-[#8BE3BC] shrink-0 mt-0.5 shadow-inner">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/10 border border-[#59AA85]/45 text-[10px] font-bold uppercase tracking-wider text-[#8BE3BC] mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse" />
              Project Media Repository · Google Drive
            </div>
            <h3 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight">
              Explore Complete Project Gallery in Google Drive
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-[#CDEADF] leading-relaxed">
              Enter our shared project Drive folder to browse site photographs, installation clips, and full visual documentation across client projects.
            </p>
          </div>
        </div>

        {/* Interactive Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 relative z-10">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/12 hover:bg-white/20 border border-[#59AA85]/50 text-xs sm:text-sm font-semibold text-white transition-all cursor-pointer"
          >
            {isOpen ? (
              <>
                <ChevronUp className="w-4 h-4 text-[#8BE3BC]" />
                <span>Hide Drive Preview</span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4 text-[#8BE3BC]" />
                <span>View Projects Here</span>
              </>
            )}
          </button>

          <a
            href={siteConfig.projectDrive.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#59AA85] to-[#2F7FA1] hover:from-[#479973] hover:to-[#246684] text-white text-xs sm:text-sm font-bold tracking-wide shadow-lg hover:shadow-xl transition-all active:scale-[0.98] group"
          >
            <FolderOpen className="w-4 h-4 text-white" />
            <span>Open in Google Drive</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>

      {/* Expandable Live Embedded Google Drive Folder Browser */}
      {isOpen && (
        <div className="border-t border-[#59AA85]/35 bg-[#08221A]/85 p-3 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <span className="text-[11px] sm:text-xs font-semibold text-[#A7D6C1]">
              Click any item below to preview directly, or use{" "}
              <a
                href={siteConfig.projectDrive.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline hover:text-[#8BE3BC]"
              >
                Open in Google Drive
              </a>{" "}
              for full-screen viewing &amp; downloads.
            </span>

            <div className="inline-flex items-center p-1 rounded-xl bg-[#0D3328] border border-[#59AA85]/40">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-[#59AA85] text-white shadow-xs"
                    : "text-[#A7D6C1] hover:text-white"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === "list"
                    ? "bg-[#286497] text-white shadow-xs"
                    : "text-[#A7D6C1] hover:text-white"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>List</span>
              </button>
            </div>
          </div>

          <div className="relative w-full h-[460px] sm:h-[540px] rounded-2xl overflow-hidden bg-white border border-[#59AA85]/50 shadow-inner">
            <iframe
              key={viewMode}
              title="SG Smart Glass Google Drive Project Folder"
              src={embedSrc}
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </div>
      )}
    </div>
  );
}
