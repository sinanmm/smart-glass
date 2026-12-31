import "server-only";
import { notFound } from "next/navigation";
import { requireAdmin } from "./auth";
import { query } from "./db";
import { toProject, type MediaRow, type ProjectRow } from "./projects";

/** Loads any project, published or not, for a signed-in admin. */
export async function getAdminProject(rawId: string | string[] | undefined) {
  await requireAdmin();
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const [[row], media] = await Promise.all([
    query<ProjectRow>("SELECT * FROM sg_projects WHERE id = ?", [id]),
    query<MediaRow>("SELECT * FROM sg_project_media WHERE project_id = ? ORDER BY sort_order, id", [id]),
  ]);
  if (!row) notFound();
  return { row, media, project: toProject(row, media) };
}
