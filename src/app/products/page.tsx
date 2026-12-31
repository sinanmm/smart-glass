import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Download } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/content/siteConfig";
import { requirePublicProducts, toProductCards } from "@/server/products";
import { ProductCatalog } from "@/features/products/ProductCatalog";
import { ProductBenefits } from "@/features/products/ProductBenefits";
import { PDLCExplanation } from "@/features/products/PDLCExplanation";
import { FinalCTA } from "@/features/home/FinalCTA";

export const metadata: Metadata = pageMetadata({
  title: "Smart Glass Products & PDLC Smart Film Variants",
  description:
    "Explore 95%, 91% and 89% Clear View smart film variants, Black Tinted Smart Film, and engineered Twin-pro & U-pro dry-glazing and Slim Pro glass profiles from SG Smart Glass.",
  path: "/products",
});

export default async function ProductsPage() {
  const { products } = await requirePublicProducts();

  return (
    <>
      {/* Products Hero Banner */}
      <section className="crystal-hero-light py-14 lg:py-20 border-b border-[#59AA85]/30">
        <Container>
          <div className="max-w-3xl">
            <div data-reveal="fade-up" data-reveal-delay="0" className="mb-4 inline-block">
              <Badge variant="blue" size="md">
                Catalogue & Engineered Solutions
              </Badge>
            </div>
            <h1
              data-reveal="fade-up"
              data-reveal-delay="50"
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0D3328] tracking-tight"
            >
              Smart Glass & Profile Systems
            </h1>
            <p
              data-reveal="fade-up"
              data-reveal-delay="100"
              className="mt-4 text-base sm:text-lg text-[#244F42] leading-relaxed"
            >
              Explore switchable smart film variants across distinct optical clarity tiers alongside
              precision-engineered architectural aluminum profile systems for all glass installations.
            </p>
            <div
              data-reveal="fade-up"
              data-reveal-delay="140"
              className="mt-6 flex flex-wrap items-center gap-3.5"
            >
              <Button
                href={siteConfig.brochure.url}
                download={siteConfig.brochure.filename}
                variant="primary"
                size="md"
                icon={<Download className="w-4 h-4" />}
                className="shadow-sm font-bold"
              >
                Download Technical Brochure (PDF)
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {/* Dynamic Products Catalog */}
      <section className="py-16 lg:py-24 crystal-section-white">
        <Container>
          <ProductCatalog products={toProductCards(products)} />
        </Container>
      </section>

      {/* Benefits Section */}
      <ProductBenefits />

      {/* How PDLC Works Interactive Diagram */}
      <PDLCExplanation />

      {/* Final Call to Action */}
      <FinalCTA />
    </>
  );
}
