import { MetadataRoute } from "next";
import { landingPages } from "@/content/landingPages";
import { siteConfig } from "@/content/siteConfig";
import { requirePublicProducts } from "@/server/products";
import { getPublicProjects } from "@/server/projects";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ projects }, { products }] = await Promise.all([getPublicProjects(), requirePublicProducts()]);
  const baseUrl = siteConfig.url;
  const lastModified = new Date("2026-12-22");

  // Primary static routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/products`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/applications`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  // Dynamic Product routes
  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${baseUrl}/products/${p.slug}`,
    lastModified: p.updatedAt ?? lastModified,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  // Dynamic Project routes
  const projectRoutes: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${baseUrl}/projects/${p.slug}`,
    lastModified: p.updatedAt ?? lastModified,
    images: [p.image, ...(p.gallery ?? []).filter((m) => m.kind === "image").map((m) => m.url)].map((src) => `${baseUrl}${src}`),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const landingRoutes: MetadataRoute.Sitemap = landingPages.map((p) => ({
    url: `${baseUrl}/${p.slug}`,
    lastModified: new Date("2026-12-31"),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...landingRoutes, ...productRoutes, ...projectRoutes];
}
