import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Hero } from "@/features/home/Hero";
import { SmartGlassDemo } from "@/features/home/SmartGlassDemo";
import { ClientLogos } from "@/features/home/ClientLogos";
import { ProductFeatures } from "@/features/home/ProductFeatures";
import { WhyChooseUs } from "@/features/home/WhyChooseUs";
import { ApplicationPreview } from "@/features/home/ApplicationPreview";
import { FeaturedProjects } from "@/features/home/FeaturedProjects";
import { getPublicProjects, toCards } from "@/server/projects";
import { siteConfig } from "@/content/siteConfig";
import { FinalCTA } from "@/features/home/FinalCTA";

export const metadata: Metadata = pageMetadata({
  title: "Smart Glass in Kochi, Kerala | SG Smart Glass",
  absoluteTitle: true,
  description:
    "Switchable privacy smart glass and PDLC smart film in Kochi, Kerala, for homes, offices, hotels and hospitals. Custom preparation and installation across India.",
  path: "/",
});

export default async function HomePage() {
  const { projects } = await getPublicProjects();
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.brandName,
    url: `${siteConfig.url}/`,
  };

  return (
    <>
      <JsonLd data={websiteSchema} />
      <Hero />
      <SmartGlassDemo />
      <ClientLogos />
      <ProductFeatures />
      <WhyChooseUs />
      <ApplicationPreview />
      <FeaturedProjects projects={toCards(projects.filter((p) => p.featured))} />
      <FinalCTA />
    </>
  );
}
