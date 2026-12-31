"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { projectCategories } from "@/content/projects";
import { audit, changePassword, login, logout, requireAdmin } from "./auth";
import { exec, logError, query, transaction } from "./db";
import { removeUnused } from "./media";
import { PROJECTS_TAG, type MediaRow, type ProjectRow } from "./projects";

export interface FormState {
  error?: string;
  saved?: boolean;
}

const id = z.coerce.number().int().positive();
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
  const admin = await requireAdmin({ allowPendingPassword: true });
  const parsed = z
    .object({
      current: z.string().min(1).max(200),
      next: z.string().min(12, "Use at least 12 characters.").max(200),
      confirm: z.string(),
    })
    .refine((v) => v.next === v.confirm, "The new passwords do not match.")
    .refine((v) => v.next !== v.current, "Choose a password you have not used before.")
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const result = await changePassword(admin, parsed.data.current, parsed.data.next);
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
  const projectId = raw.id ? id.parse(raw.id) : null;
  const [current] = projectId ? await query<ProjectRow>("SELECT * FROM sg_projects WHERE id = ?", [projectId]) : [];
  if (projectId && !current) return { error: "This project no longer exists." };

  // Keep fields the form does not show, such as an existing testimonial photo.
  const previous = current?.testimonial ? JSON.parse(current.testimonial) : {};
  const testimonial = v.quote
    ? JSON.stringify({ company: "", ...previous, quote: v.quote, author: v.quoteAuthor, role: v.quoteRole })
    : null;
  const highlights = JSON.stringify(v.highlights.split("\n").map((h) => h.trim()).filter(Boolean).slice(0, 12));
  const values = [
    v.slug, v.title, v.clientName, v.category, v.location, v.summary, v.clientRequirement, v.sgSolution, v.result,
    highlights, testimonial, v.seoTitle, v.seoDescription, v.note, v.featured ? 1 : 0,
  ];
  let savedId = projectId;
  try {
    const [taken] = await query("SELECT old_slug FROM sg_slug_redirects WHERE old_slug = ? AND project_id <> ?", [v.slug, projectId ?? 0]);
    if (taken) return { error: "That URL name was used by another project and still redirects to it." };
    savedId = await transaction(async (run) => {
      if (!current) {
        const res = await run(
          `INSERT INTO sg_projects (slug, title, client_name, category, location, summary, client_requirement, sg_solution, result,
             highlights, testimonial, seo_title, seo_description, internal_note, is_featured, sort_order, created_at, updated_at)
           SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, COALESCE(MAX(sort_order), 0) + 10, UTC_TIMESTAMP(), UTC_TIMESTAMP() FROM sg_projects`,
          values
        );
        return res.insertId;
      }
      await run(
        `UPDATE sg_projects SET slug=?, title=?, client_name=?, category=?, location=?, summary=?, client_requirement=?, sg_solution=?,
           result=?, highlights=?, testimonial=?, seo_title=?, seo_description=?, internal_note=?, is_featured=?, updated_at=UTC_TIMESTAMP()
         WHERE id = ?`,
        [...values, current.id]
      );
      if (current.slug !== v.slug) {
        // Old links keep working through a permanent redirect.
        await run("DELETE FROM sg_slug_redirects WHERE old_slug = ?", [v.slug]);
        await run("INSERT INTO sg_slug_redirects (old_slug, project_id, created_at) VALUES (?, ?, UTC_TIMESTAMP())", [current.slug, current.id]);
      }
      return current.id;
    });
  } catch (e) {
    if ((e as { code?: string }).code === "ER_DUP_ENTRY") return { error: "Another project already uses this URL name." };
    logError("project.save", e);
    return { error: "The project could not be saved. Please try again." };
  }
  await audit(admin.id, current ? "project.updated" : "project.created", v.slug);
  updateTag(PROJECTS_TAG);
  if (!current) redirect(`/admin/projects/edit?id=${savedId}`);
  return { saved: true };
}

async function projectOf(form: FormData) {
  const admin = await requireAdmin();
  const [project] = await query<ProjectRow>("SELECT * FROM sg_projects WHERE id = ?", [id.parse(form.get("id"))]);
  if (!project) redirect("/admin");
  return { admin, project };
}

export async function setStatusAction(form: FormData) {
  const { admin, project } = await projectOf(form);
  const status = z.enum(["draft", "published"]).parse(form.get("status"));
  await exec("UPDATE sg_projects SET status = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?", [status, project.id]);
  await audit(admin.id, status === "published" ? "project.published" : "project.unpublished", project.slug);
  updateTag(PROJECTS_TAG);
}

export async function deleteProjectAction(form: FormData) {
  const { admin, project } = await projectOf(form);
  const media = await query<{ url: string }>("SELECT url FROM sg_project_media WHERE project_id = ?", [project.id]);
  await exec("DELETE FROM sg_projects WHERE id = ?", [project.id]); // media rows and redirects cascade
  await removeUnused(media.map((m) => m.url));
  await audit(admin.id, "project.deleted", project.slug);
  updateTag(PROJECTS_TAG);
  redirect("/admin");
}

/** Rewrites an ordered list with one item moved a step, which also repairs duplicate positions. */
async function reorder(table: "sg_projects" | "sg_project_media", ids: number[], moved: number, dir: string) {
  const from = ids.indexOf(moved);
  const to = from + (dir === "up" ? -1 : 1);
  if (from < 0 || to < 0 || to >= ids.length) return;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  await transaction(async (run) => {
    for (const [i, rowId] of ids.entries()) await run(`UPDATE ${table} SET sort_order = ? WHERE id = ?`, [(i + 1) * 10, rowId]);
  });
}

export async function moveProjectAction(form: FormData) {
  const { admin, project } = await projectOf(form);
  const rows = await query<{ id: number }>("SELECT id FROM sg_projects ORDER BY sort_order, id");
  await reorder("sg_projects", rows.map((r) => r.id), project.id, String(form.get("dir")));
  await audit(admin.id, "project.reordered", project.slug);
  updateTag(PROJECTS_TAG);
}

async function mediaOf(form: FormData) {
  const admin = await requireAdmin();
  const [media] = await query<MediaRow>("SELECT * FROM sg_project_media WHERE id = ?", [id.parse(form.get("mediaId"))]);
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
    await transaction(async (run) => {
      if (role !== "gallery")
        await run("UPDATE sg_project_media SET role = 'gallery' WHERE project_id = ? AND role = ? AND id <> ?", [media.project_id, role, media.id]);
      await run("UPDATE sg_project_media SET alt = ?, role = ? WHERE id = ?", [alt, role, media.id]);
    });
  } catch (e) {
    if ((e as { code?: string }).code === "ER_DUP_ENTRY") return { error: "An identical image already has this use. Delete one copy first." };
    logError("media.update", e);
    return { error: "Could not save. Please try again." };
  }
  await audit(admin.id, "media.updated", `media:${media.id}`);
  updateTag(PROJECTS_TAG);
  return { saved: true };
}

export async function moveMediaAction(form: FormData) {
  const { media } = await mediaOf(form);
  const rows = await query<{ id: number }>("SELECT id FROM sg_project_media WHERE project_id = ? ORDER BY sort_order, id", [media.project_id]);
  await reorder("sg_project_media", rows.map((r) => r.id), media.id, String(form.get("dir")));
  updateTag(PROJECTS_TAG);
}

export async function deleteMediaAction(form: FormData) {
  const { admin, media } = await mediaOf(form);
  await exec("DELETE FROM sg_project_media WHERE id = ?", [media.id]);
  await removeUnused([media.url]);
  await audit(admin.id, "media.deleted", `project:${media.project_id}`);
  updateTag(PROJECTS_TAG);
}
