import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { smallButton, StatusPill } from "@/features/admin/form";
import { ProjectDetail } from "@/features/projects/ProjectDetail";
import { getAdminProject } from "@/server/admin-projects";

export const metadata: Metadata = { title: "Preview" };

export default async function PreviewPage({ searchParams }: PageProps<"/admin/projects/preview">) {
  const { row, project } = await getAdminProject((await searchParams).id);
  return (
    <>
      <Container>
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <span className="text-sm font-bold text-[#0D3328]">Preview</span>
          <StatusPill status={row.status} />
          <Link href={`/admin/projects/edit?id=${row.id}`} className={smallButton}>Back to editing</Link>
        </div>
      </Container>
      <ProjectDetail project={project} related={[]} />
    </>
  );
}
