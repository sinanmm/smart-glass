import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { getPublicProjects, toCards } from "@/server/projects";
import { pageMetadata } from "@/lib/seo";
import { ProjectGallery } from "@/features/projects/ProjectGallery";
import { ProjectDriveVault } from "@/features/projects/ProjectDriveVault";
import { FinalCTA } from "@/features/home/FinalCTA";

export const metadata: Metadata = pageMetadata({
  title: "Smart Glass Projects & Installations",
  description:
    "Explore SG Smart Glass projects featuring switchable privacy glass and PDLC smart film applications across commercial, residential, and healthcare sectors.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const { projects, source } = await getPublicProjects();

  return (
    <>
      {/* Projects Hero Banner */}
      <section className="crystal-hero-light py-14 lg:py-20 border-b border-[#59AA85]/30">
        <Container>
          <div className="max-w-3xl">
            <div data-reveal="fade-up" data-reveal-delay="0" className="mb-4 inline-block">
              <Badge variant="blue" size="md">
                Project Portfolio
              </Badge>
            </div>
            <h1
              data-reveal="fade-up"
              data-reveal-delay="50"
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0D3328] tracking-tight"
            >
              Real Spaces. Smarter Possibilities.
            </h1>
            <p
              data-reveal="fade-up"
              data-reveal-delay="100"
              className="mt-4 text-base sm:text-lg text-[#244F42] leading-relaxed"
            >
              Explore authentic SG Smart Glass architectural installations, showcasing
              engineered switchable privacy film across boardrooms, luxury villas, hospitality suites,
              and healthcare environments.
            </p>
          </div>
        </Container>
      </section>

      {/* Projects Gallery Section */}
      <section className="py-16 lg:py-24 crystal-section-white">
        <Container>
          <ProjectGallery initialProjects={toCards(projects)} />
          {source === "static" && <ProjectDriveVault defaultOpen={true} className="mt-16" />}
        </Container>
      </section>

      {/* Final Call to Action */}
      <FinalCTA />
    </>
  );
}
