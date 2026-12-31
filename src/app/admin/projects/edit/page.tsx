import type { Metadata } from "next";
import Link from "next/link";
import { AdminShell } from "@/features/admin/AdminShell";
import { ConfirmButton } from "@/features/admin/ConfirmButton";
import { smallButton, StatusPill } from "@/features/admin/form";
import { MediaManager } from "@/features/admin/MediaManager";
import { ProjectForm } from "@/features/admin/ProjectForm";
import { setStatusAction } from "@/server/actions";
import { getAdminProject } from "@/server/admin-projects";

export const metadata: Metadata = { title: "Edit project" };

export default async function EditProjectPage({ searchParams }: PageProps<"/admin/projects/edit">) {
  const { row, media, project } = await getAdminProject((await searchParams).id);
  const live = row.status === "published";
  return (
    <AdminShell
      title="Edit project"
      actions={
        <>
          <span className="self-center"><StatusPill status={row.status} /></span>
          <Link href={`/admin/projects/preview?id=${row.id}`} className={smallButton}>Preview</Link>
          {live && <Link href={`/projects/${row.slug}`} className={smallButton}>View on website</Link>}
          <form action={setStatusAction}>
            <input type="hidden" name="id" value={row.id} />
            <input type="hidden" name="status" value={live ? "draft" : "published"} />
            <ConfirmButton className={smallButton}>{live ? "Unpublish" : "Publish"}</ConfirmButton>
          </form>
        </>
      }
    >
      <ProjectForm project={project} note={row.internal_note} />
      <MediaManager projectId={row.id} media={media.map((m) => ({ ...m }))} />
    </AdminShell>
  );
}
