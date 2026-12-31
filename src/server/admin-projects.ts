import "server-only";
import { notFound } from "next/navigation";
import { requireAdmin } from "./auth";
import { isId, listAll } from "./pb";
import { listMedia, toProject, type ProjectRow } from "./projects";

/** Loads any project, published or not, for a signed-in admin. */
export async function getAdminProject(id: string | string[] | undefined) {
  const { token } = await requireAdmin();
  if (!isId(id)) notFound();
  const [[row], media, [note]] = await Promise.all([
    listAll<ProjectRow>("sg_projects", { filter: `id = '${id}'` }, { token }),
    listMedia(`project = '${id}'`, { token }),
    listAll<{ note: string }>("sg_project_notes", { filter: `project = '${id}'` }, { token }),
  ]);
  if (!row) notFound();
  return { row, media, note: note?.note ?? "", project: toProject(row, media) };
}
