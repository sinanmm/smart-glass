import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { projects as builtIn, type ProjectItem, type ProjectMedia } from "@/content/projects";
import { isDatabaseConfigured, listAll, logError, PbError } from "./pb";

export const PROJECTS_TAG = "projects";

export interface ProjectRow {
  id: string;
  slug: string;
  title: string;
  client_name: string;
  category: ProjectItem["category"];
  location: string;
  summary: string;
  client_requirement: string;
  sg_solution: string;
  result: string;
  highlights: string[] | null;
  testimonial: NonNullable<ProjectItem["testimonial"]> | null;
  seo_title: string;
  seo_description: string;
  status: "draft" | "published";
  is_featured: boolean;
  sort_order: number;
  updated_at: string;
}

interface MediaRecord {
  id: string;
  project: string;
  kind: "image" | "video";
  role: "gallery" | "cover" | "clear" | "private";
  /** Set for images that ship with the website; uploaded media has `file` instead. */
  path: string;
  file: string;
  alt: string;
  width: number;
  height: number;
  sort_order: number;
}

export interface MediaRow extends ProjectMedia {
  project: string;
  role: MediaRecord["role"];
}

export const MEDIA_FIELDS = "id,project,kind,role,path,file,alt,width,height,sort_order";
export const ORDER = "sort_order,created,id";

export const toMedia = (m: MediaRecord): MediaRow => ({
  id: m.id,
  project: m.project,
  kind: m.kind,
  role: m.role,
  url: m.path || `/media/${m.id}/${m.file}`,
  alt: m.alt,
  width: m.width || null,
  height: m.height || null,
});

export const listMedia = async (filter: string, options?: { token: string }) =>
  (await listAll<MediaRecord>("sg_media", { filter, sort: ORDER, fields: MEDIA_FIELDS }, options)).map(toMedia);

const FALLBACK_IMAGE = "/images/hero/hero-smart-glass-clear.jpg";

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
    id: p.id,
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
    testimonial: p.testimonial ?? undefined,
    highlights: p.highlights ?? [],
    gallery,
    featured: p.is_featured,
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
    const [setting] = await listAll<{ value: string }>("sg_settings", { filter: "key = 'gallery_source'" });
    if (setting?.value !== "database") return fallback("static");
    const [rows, media, redirects] = await Promise.all([
      listAll<ProjectRow>("sg_projects", { filter: "status = 'published'", sort: ORDER }),
      listMedia("project.status = 'published'"),
      listAll<{ old_slug: string; project: string }>("sg_slug_redirects", { filter: "project.status = 'published'" }),
    ]);
    const grouped = new Map<string, MediaRow[]>();
    for (const m of media) grouped.set(m.project, [...(grouped.get(m.project) ?? []), m]);
    cacheLife({ stale: 60, revalidate: 60, expire: 86400 }); // short, so that deactivating is a quick rollback
    return {
      source: "database",
      projects: rows.map((p) => toProject(p, grouped.get(p.id) ?? [])),
      redirects: Object.fromEntries(redirects.flatMap((r) => rows.filter((p) => p.id === r.project).map((p) => [r.old_slug, p.slug]))),
    };
  } catch (e) {
    // The migration has not been run yet, so the collection does not exist.
    if (e instanceof PbError && e.status === 404 && /collection context/i.test(e.message)) return fallback("static");
    logError("projects", e);
    return fallback("unavailable");
  }
}

/** Drops detail-only fields before projects are serialised to client components. */
export const toCards = (projects: ProjectItem[]): ProjectItem[] =>
  projects.map((p) => ({ ...p, gallery: undefined, sgSolution: "", result: "" }));
