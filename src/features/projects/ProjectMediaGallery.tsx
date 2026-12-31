"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { ProjectMedia } from "@/content/projects";

interface ProjectMediaGalleryProps {
  media: ProjectMedia[];
  title: string;
  heading?: string;
}

export function ProjectMediaGallery({ media, title, heading = "Project Gallery" }: ProjectMediaGalleryProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const images = media.filter((m) => m.kind === "image");
  const videos = media.filter((m) => m.kind === "video");
  const active = images[index];
  const width = active?.width ?? 1200;
  const ratio = width / (active?.height ?? 900);
  const step = (by: number) => setIndex((i) => (i + by + images.length) % images.length);
  const control =
    "p-2.5 rounded-full bg-[#0F2C24]/90 border border-[#59AA85]/40 text-white hover:bg-[#286497] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#59AA85]";

  return (
    <div className="mb-16">
      <h2 className="text-xl sm:text-2xl font-bold text-[#0D3328] mb-6">{heading}</h2>

      {videos.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {videos.map((v) => (
            <video
              key={v.id}
              controls
              playsInline
              preload="metadata"
              aria-label={v.alt}
              className="w-full max-h-[70vh] rounded-2xl bg-[#16382E] border border-[#59AA85]/35 shadow-sm"
            >
              <source src={v.url} type={v.url.endsWith(".webm") ? "video/webm" : "video/mp4"} />
            </video>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((m, i) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              setIndex(i);
              dialogRef.current?.showModal();
            }}
            className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#16382E] border border-[#59AA85]/35 shadow-sm cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#59AA85]"
          >
            <Image
              src={m.url}
              alt={m.alt}
              fill
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 290px"
            />
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        aria-label={`${title} gallery`}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        className="m-auto max-w-[96vw] max-h-[94vh] p-0 bg-transparent backdrop:bg-[#0B2E24]/90"
      >
        {active && (
          // Sized from the stored dimensions, so the frame and its controls show before the image loads.
          <div
            className="relative rounded-2xl overflow-hidden bg-[#16382E]"
            style={{ aspectRatio: ratio, width: `min(96vw, calc(90vh * ${ratio}), ${width}px)` }}
          >
            <Image key={active.id} src={active.url} alt={active.alt} fill sizes={`(max-width: ${width}px) 96vw, ${width}px`} className="object-contain" />
            <button type="button" aria-label="Close" onClick={() => dialogRef.current?.close()} className={`absolute top-3 right-3 ${control}`}>
              <X className="w-5 h-5" />
            </button>
            {images.length > 1 && (
              <>
                <button type="button" aria-label="Previous image" onClick={() => step(-1)} className={`absolute left-3 top-1/2 -translate-y-1/2 ${control}`}>
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button type="button" aria-label="Next image" onClick={() => step(1)} className={`absolute right-3 top-1/2 -translate-y-1/2 ${control}`}>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
