"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { projectCategories } from "@/content/projects";
import { audit, changePassword, login, logout, requireAdmin } from "./auth";
import { create, isDuplicate, isId, listAll, logError, quote, remove, update } from "./pb";
import { ORDER, PROJECTS_TAG, type MediaRow, type ProjectRow } from "./projects";

export interface FormState {
  error?: string;
  saved?: boolean;
}

const id = z.string().refine(isId);
const text = (max: number) => z.string().trim().max(max).default("");

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const parsed = z
    .object({ login: z.string().trim().min(1).max(190), password: z.string().min(1).max(200) })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Enter your login and password." };
  let result;
  try {
    result = await login(parsed.data.login, parsed.data.password);
  } catch (e) {
    logError("login", e);
    return { error: "Login is temporarily unavailable. Please try again later." };
  }
  if (result === "limited") return { error: "Too many attempts. Please wait 15 minutes and try again." };
  if (result === "invalid") return { error: "Incorrect login or password." };
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

export async function changePasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const parsed = z
    .object({
      current: z.string().min(1).max(200),
      next: z
        .string()
        .min(12, "Use at least 12 characters.")
        .refine((v) => Buffer.byteLength(v) <= 71, "Use a shorter password (71 characters at most)."), // PocketBase's limit
      confirm: z.string(),
    })
    .refine((v) => v.next === v.confirm, "The new passwords do not match.")
    .refine((v) => v.next !== v.current, "Choose a password you have not used before.")
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  let result;
  try {
    result = await changePassword(admin, parsed.data.current, parsed.data.next);
  } catch (e) {
    logError("password", e);
    return { error: "The password could not be changed. Please try again." };
  }
  if (result === "limited") return { error: "Too many attempts. Please wait 15 minutes and try again." };
  if (result === "invalid") return { error: "The current password is incorrect." };
  redirect("/admin");
}

const projectSchema = z.object({
  title: z.string().trim().min(3, "Title is required.").max(200),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(120)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "The URL name may only contain letters, numbers and single hyphens."),
  category: z.enum(projectCategories.filter((c) => c !== "All")),
  clientName: text(200),
  location: text(200),
  summary: text(3000),
  clientRequirement: text(3000),
  sgSolution: text(3000),
  result: text(3000),
  highlights: text(2000),
  quote: text(1000),
  quoteAuthor: text(120),
  quoteRole: text(160),
  seoTitle: text(200),
  seoDescription: text(320),
  note: text(500),
  featured: z.literal("on").optional(),
});

const slugify = (s: string) =>
  s.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120).replace(/-+$/, "");

export async function saveProjectAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const raw = Object.fromEntries(form);
  const parsed = projectSchema.safeParse({ ...raw, slug: raw.slug || slugify(String(raw.title ?? "")) });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const v = parsed.data;
  const { token } = admin;
  const projectId = raw.id ? id.parse(raw.id) : "";
  const [current] = projectId ? await listAll<ProjectRow>("sg_projects", { filter: `id = '${projectId}'` }, { token }) : [];
  if (projectId && !current) return { error: "This project no longer exists." };

  const values = {
    slug: v.slug,
    title: v.title,
    client_name: v.clientName,
    category: v.category,
    location: v.location,
    summary: v.summary,
    client_requirement: v.clientRequirement,
    sg_solution: v.sgSolution,
    result: v.result,
    highlights: v.highlights.split("\n").map((h) => h.trim()).filter(Boolean).slice(0, 12),
    // Keep fields the form does not show, such as an existing testimonial photo.
    testimonial: v.quote ? { company: "", ...current?.testimonial, quote: v.quote, author: v.quoteAuthor, role: v.quoteRole } : null,
    seo_title: v.seoTitle,
    seo_description: v.seoDescription,
    is_featured: v.featured === "on",
    updated_at: new Date().toISOString(),
  };
  let savedId = projectId;
  try {
    const [redirected] = await listAll<{ id: string; project: string }>("sg_slug_redirects", { filter: `old_slug = ${quote(v.slug)}` }, { token });
    if (redirected && redirected.project !== projectId) return { error: "That URL name was used by another project and still redirects to it." };
    if (current) {
      await update("sg_projects", current.id, token, values);
      if (current.slug !== v.slug) {
        // Old links keep working through a permanent redirect.
        if (redirected) await remove("sg_slug_redirects", redirected.id, { token });
        await create("sg_slug_redirects", token, { old_slug: current.slug, project: current.id });
      }
    } else {
      const [last] = await listAll<ProjectRow>("sg_projects", { sort: "-sort_order", fields: "id,sort_order" }, { token });
      const created = await create<ProjectRow>("sg_projects", token, { ...values, status: "draft", sort_order: (last?.sort_order ?? 0) + 10 });
      savedId = created.id;
    }
    // Kept apart from the project because project records are publicly readable.
    const [note] = await listAll<{ id: string; note: string }>("sg_project_notes", { filter: `project = '${savedId}'` }, { token });
    if (note) await update("sg_project_notes", note.id, token, { note: v.note });
    else if (v.note) await create("sg_project_notes", token, { project: savedId, note: v.note });
  } catch (e) {
    if (isDuplicate(e)) return { error: "Another project already uses this URL name." };
    logError("project.save", e);
    return { error: "The project could not be saved. Please try again." };
  }
  await audit(admin, current ? "project.updated" : "project.created", v.slug);
  updateTag(PROJECTS_TAG);
  if (!current) redirect(`/admin/projects/edit?id=${savedId}`);
  return { saved: true };
}

async function projectOf(form: FormData) {
  const admin = await requireAdmin();
  const [project] = await listAll<ProjectRow>("sg_projects", { filter: `id = '${id.parse(form.get("id"))}'` }, admin);
  if (!project) redirect("/admin");
  return { admin, project };
}

export async function setStatusAction(form: FormData) {
  const { admin, project } = await projectOf(form);
  const status = z.enum(["draft", "published"]).parse(form.get("status"));
  await update("sg_projects", project.id, admin.token, { status, updated_at: new Date().toISOString() });
  await audit(admin, status === "published" ? "project.published" : "project.unpublished", project.slug);
  updateTag(PROJECTS_TAG);
}

export async function deleteProjectAction(form: FormData) {
  const { admin, project } = await projectOf(form);
  await remove("sg_projects", project.id, admin); // media with its files, notes and redirects cascade
  await audit(admin, "project.deleted", project.slug);
  updateTag(PROJECTS_TAG);
  redirect("/admin");
}

/** Rewrites an ordered list with one item moved a step, which also repairs duplicate positions. */
async function reorder(collection: "sg_projects" | "sg_media", filter: string, moved: string, dir: string, token: string) {
  const rows = await listAll<{ id: string; sort_order: number }>(collection, { filter, sort: ORDER, fields: "id,sort_order" }, { token });
  const from = rows.findIndex((r) => r.id === moved);
  const to = from + (dir === "up" ? -1 : 1);
  if (from < 0 || to < 0 || to >= rows.length) return;
  [rows[from], rows[to]] = [rows[to], rows[from]];
  for (const [i, row] of rows.entries()) {
    const sort_order = (i + 1) * 10;
    if (row.sort_order !== sort_order) await update(collection, row.id, token, { sort_order });
  }
}

export async function moveProjectAction(form: FormData) {
  const { admin, project } = await projectOf(form);
  await reorder("sg_projects", "", project.id, String(form.get("dir")), admin.token);
  await audit(admin, "project.reordered", project.slug);
  updateTag(PROJECTS_TAG);
}

async function mediaOf(form: FormData) {
  const admin = await requireAdmin();
  const [media] = await listAll<Pick<MediaRow, "id" | "project" | "kind" | "role">>("sg_media", { filter: `id = '${id.parse(form.get("mediaId"))}'` }, admin);
  if (!media) redirect("/admin");
  return { admin, media };
}

export async function updateMediaAction(_: FormState, form: FormData): Promise<FormState> {
  const { admin, media } = await mediaOf(form);
  const parsed = z
    .object({ alt: text(255), role: z.enum(["gallery", "cover", "clear", "private"]) })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Check the description and use." };
  const { alt, role } = parsed.data;
  if (media.kind === "video" && role !== "gallery") return { error: "Videos can only be used in the gallery." };
  try {
    await update("sg_media", media.id, admin.token, { alt, role });
    if (role !== "gallery") {
      // Only one image per project has each special use; the previous one returns to the gallery.
      const others = await listAll<{ id: string }>("sg_media", { filter: `project = '${media.project}' && role = '${role}' && id != '${media.id}'`, fields: "id" }, admin);
      try {
        for (const other of others) await update("sg_media", other.id, admin.token, { role: "gallery" });
      } catch (e) {
        await update("sg_media", media.id, admin.token, { role: media.role });
        throw e;
      }
    }
  } catch (e) {
    if (isDuplicate(e)) return { error: "An identical image already has this use. Delete one copy first." };
    logError("media.update", e);
    return { error: "Could not save. Please try again." };
  }
  await audit(admin, "media.updated", `media:${media.id}`);
  updateTag(PROJECTS_TAG);
  return { saved: true };
}

export async function moveMediaAction(form: FormData) {
  const { admin, media } = await mediaOf(form);
  await reorder("sg_media", `project = '${media.project}'`, media.id, String(form.get("dir")), admin.token);
  updateTag(PROJECTS_TAG);
}

export async function deleteMediaAction(form: FormData) {
  const { admin, media } = await mediaOf(form);
  await remove("sg_media", media.id, admin); // PocketBase deletes the stored file with it
  await audit(admin, "media.deleted", `project:${media.project}`);
  updateTag(PROJECTS_TAG);
}
