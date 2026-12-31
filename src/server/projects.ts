import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { projects as builtIn, type ProjectItem, type ProjectMedia } from "@/content/projects";
import { isDatabaseConfigured, logError, query } from "./db";

export const PROJECTS_TAG = "projects";

export interface ProjectRow {
  id: number;
  slug: string;
  title: string;
  client_name: string;
  category: ProjectItem["category"];
  location: string;
  summary: string;
  client_requirement: string;
  sg_solution: string;
  result: string;
  highlights: string;
  testimonial: string | null;
  seo_title: string;
  seo_description: string;
  internal_note: string;
  status: "draft" | "published";
  is_featured: number;
  sort_order: number;
  updated_at: Date;
}

export interface MediaRow {
  id: number;
  project_id: number;
  kind: "image" | "video";
  role: "gallery" | "cover" | "clear" | "private";
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
  content_sha256: string;
  sort_order: number;
}

const FALLBACK_IMAGE = "/images/hero/hero-smart-glass-clear.jpg";

function parseJson<T>(text: string | null, fallback: T): T {
  if (!text) return fallback;
  try {
    return JSON.parse(text) as T;
  } catch {
    return fallback;
  }
}

export function toProject(p: ProjectRow, media: MediaRow[]): ProjectItem {
  const byRole = (role: MediaRow["role"]) => media.find((m) => m.role === role && m.kind === "image")?.url;
  const clearImage = byRole("clear");
  const privateImage = byRole("private");
  const image =
    byRole("cover") ?? clearImage ?? privateImage ?? media.find((m) => m.kind === "image")?.url ?? FALLBACK_IMAGE;
  const paired = Boolean(clearImage && privateImage);
  const gallery: ProjectMedia[] = media
    .filter((m) => m.url !== image && !(paired && (m.url === clearImage || m.url === privateImage)))
    .map(({ id, kind, url, alt, width, height }) => ({ id, kind, url, alt: alt || p.title, width, height }));
  return {
    id: String(p.id),
    slug: p.slug,
    title: p.title,
    clientName: p.client_name,
    category: p.category,
    location: p.location,
    summary: p.summary,
    clientRequirement: p.client_requirement,
    sgSolution: p.sg_solution,
    result: p.result,
    image,
    clearImage,
    privateImage,
    isVerifiedSGInstallation: true,
    testimonial: parseJson<ProjectItem["testimonial"]>(p.testimonial, undefined),
    highlights: parseJson<string[]>(p.highlights, []),
    gallery,
    featured: p.is_featured === 1,
    seoTitle: p.seo_title,
    seoDescription: p.seo_description,
    updatedAt: new Date(p.updated_at).toISOString(),
  };
}

export interface PublicProjects {
  /** database: live. static: migration not activated yet. unavailable: database error, built-in content shown. */
  source: "database" | "static" | "unavailable";
  projects: ProjectItem[];
  redirects: Record<string, string>;
}

export async function getPublicProjects(): Promise<PublicProjects> {
  "use cache";
  cacheTag(PROJECTS_TAG);

  const fallback = (source: "static" | "unavailable"): PublicProjects => {
    // Re-check soon so activation or database recovery shows up without a redeploy.
    cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
    return { source, projects: builtIn.map((p) => ({ ...p, featured: true })), redirects: {} };
  };

  if (!isDatabaseConfigured()) return fallback("static");
  try {
    const [setting] = await query<{ v: string }>("SELECT v FROM sg_settings WHERE k = 'gallery_source'");
    if (setting?.v !== "database") return fallback("static");
    const [rows, media, redirects] = await Promise.all([
      query<ProjectRow>("SELECT * FROM sg_projects WHERE status = 'published' ORDER BY sort_order, id"),
      query<MediaRow>(
        "SELECT m.* FROM sg_project_media m JOIN sg_projects p ON p.id = m.project_id WHERE p.status = 'published' ORDER BY m.project_id, m.sort_order, m.id"
      ),
      query<{ old_slug: string; slug: string }>(
        "SELECT r.old_slug, p.slug FROM sg_slug_redirects r JOIN sg_projects p ON p.id = r.project_id WHERE p.status = 'published'"
      ),
    ]);
    const grouped = new Map<number, MediaRow[]>();
    for (const m of media) grouped.set(m.project_id, [...(grouped.get(m.project_id) ?? []), m]);
    cacheLife({ stale: 60, revalidate: 300, expire: 86400 });
    return {
      source: "database",
      projects: rows.map((p) => toProject(p, grouped.get(p.id) ?? [])),
      redirects: Object.fromEntries(redirects.map((r) => [r.old_slug, r.slug])),
    };
  } catch (e) {
    if ((e as { code?: string }).code === "ER_NO_SUCH_TABLE") return fallback("static");
    logError("projects", e);
    return fallback("unavailable");
  }
}

/** Drops detail-only fields before projects are serialised to client components. */
export const toCards = (projects: ProjectItem[]): ProjectItem[] =>
  projects.map((p) => ({ ...p, gallery: undefined, sgSolution: "", result: "" }));
