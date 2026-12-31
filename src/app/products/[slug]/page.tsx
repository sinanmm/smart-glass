import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/content/siteConfig";
import { ProductDetail } from "@/features/products/ProductDetail";
import { pageMetadata } from "@/lib/seo";
import { requirePublicProducts } from "@/server/products";

// Unknown slugs wait for the full render, so they return a real 404 instead of a streamed 200.
export const ensureStatic = "navigation";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { products } = await requirePublicProducts();
  // Next.js requires at least one entry, even if every product is unpublished.
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { products } = await requirePublicProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) return { title: "Product Not Found", robots: { index: false } };

  return pageMetadata({
    title: product.seoTitle || `${product.name} | Smart Glass Solutions`,
    description: product.seoDescription || product.description,
    path: `/products/${slug}`,
    image: product.image,
  });
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const { products, redirects } = await requirePublicProducts();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    if (Object.hasOwn(redirects, slug)) permanentRedirect(`/products/${redirects[slug]}`);
    notFound();
  }

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: `${siteConfig.url}${product.image}`,
    brand: {
      "@type": "Brand",
      name: siteConfig.brandName,
    },
    provider: {
      "@type": "Organization",
      name: siteConfig.legalCompanyName,
    },
  };

  return (
    <>
      <JsonLd data={productSchema} />
      <ProductDetail product={product} related={products.filter((p) => p.id !== product.id).slice(0, 3)} />
    </>
  );
}
