import type { Metadata } from "next";
import type { ProjectItem } from "@/content/projects";
import { siteConfig } from "@/content/siteConfig";

interface PageMeta {
  title: string;
  /** Use the title as is, without the " | SG Smart Glass" suffix. */
  absoluteTitle?: boolean;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
}

/** Canonical, Open Graph and Twitter tags that all describe the page itself, not the home page. */
export function pageMetadata({ title, absoluteTitle, description, path, image, imageAlt }: PageMeta): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${siteConfig.brandName}`;
  const images = image
    ? [{ url: image, alt: imageAlt ?? title }]
    : [{ url: "/images/hero/hero-smart-glass-clear.jpg", width: 1200, height: 675, alt: "SG Smart Glass Architectural Installation" }];
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "en_IN", siteName: siteConfig.brandName, title: fullTitle, description, url: path, images },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
  };
}

export function projectDescription(p: ProjectItem): string {
  const text = p.seoDescription || p.summary || p.clientRequirement || `${p.title} by ${siteConfig.brandName}.`;
  return text.length <= 160 ? text : `${text.slice(0, 157).replace(/\s+\S*$/, "")}...`;
}
