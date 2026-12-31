import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/content/siteConfig";
import { ProjectDetail } from "@/features/projects/ProjectDetail";
import { pageMetadata, projectDescription } from "@/lib/seo";
import { getPublicProjects } from "@/server/projects";

// Unknown slugs wait for the full render, so they return a real 404 instead of a streamed 200.
export const ensureStatic = "navigation";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { projects } = await getPublicProjects();
  // Next.js requires at least one entry, even if every project is unpublished.
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { projects } = await getPublicProjects();
  const project = projects.find((p) => p.slug === slug);
  if (!project) return { title: "Project Not Found", robots: { index: false } };

  return pageMetadata({
    title: project.seoTitle || project.title,
    description: projectDescription(project),
    path: `/projects/${slug}`,
    image: project.image,
    imageAlt: project.title,
  });
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const { projects, redirects, source } = await getPublicProjects();
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    if (Object.hasOwn(redirects, slug)) permanentRedirect(`/projects/${redirects[slug]}`);
    // During a database outage the page may well exist: a 5xx tells crawlers to retry, a 404 would drop it.
    if (source === "unavailable") throw new Error("Projects are temporarily unavailable");
    notFound();
  }

  const absolute = (path: string) => `${siteConfig.url}${path}`;
  const url = absolute(`/projects/${slug}`);
  const images = [project.image, ...(project.gallery ?? []).filter((m) => m.kind === "image").map((m) => m.url)];
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absolute("/") },
        { "@type": "ListItem", position: 2, name: "Projects", item: absolute("/projects") },
        { "@type": "ListItem", position: 3, name: project.title, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: project.title,
      description: projectDescription(project),
      url,
      image: images.map(absolute),
      ...(project.updatedAt && { dateModified: project.updatedAt }),
      ...(project.location && { contentLocation: { "@type": "Place", name: project.location } }),
      creator: { "@type": "Organization", name: siteConfig.brandName, url: siteConfig.url },
    },
  ];

  return (
    <>
      <JsonLd data={schema} />
      <ProjectDetail project={project} related={projects.filter((p) => p.id !== project.id).slice(0, 2)} />
    </>
  );
}
