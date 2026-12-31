"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Info,
  MessageSquare,
  Sparkles,
  Sliders,
  Layers,
  Shield,
  Zap,
  Eye,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { Product } from "@/content/products";

type ProductCard = Pick<Product, "id" | "slug" | "name" | "category" | "categoryLabel" | "tagline" | "description" | "image" | "badge" | "features">;

export function ProductCatalog({ products }: { products: ProductCard[] }) {
  const smartFilmVariants = products.filter((p) => p.category === "smart-film");
  const glassProfiles = products.filter((p) => p.category === "glass-profiles");
  const [activeTab, setActiveTab] = useState<"all" | "smart-film" | "glass-profiles">("all");

  const displayedVariants =
    activeTab === "all" || activeTab === "smart-film" ? smartFilmVariants : [];
  const displayedProfiles =
    activeTab === "all" || activeTab === "glass-profiles" ? glassProfiles : [];

  return (
    <div>
      {/* Category Filter Tabs */}
      <div data-reveal="fade-up" data-reveal-delay="0" className="flex flex-wrap items-center justify-center gap-3 mb-14">
        <button
          type="button"
          onClick={() => setActiveTab("all")}
          className={`px-6 py-2.5 rounded-full text-xs font-bold tracking-wider transition-all cursor-pointer ${
            activeTab === "all"
              ? "bg-gradient-to-r from-[#3C9A73] to-[#286497] text-white shadow-sm"
              : "bg-[#E6F5EE]/85 text-[#1B4F40] hover:text-[#0D3328] hover:bg-[#D5ECE2] border border-[#59AA85]/35"
          }`}
        >
          All Solutions ({smartFilmVariants.length + glassProfiles.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("smart-film")}
          className={`px-6 py-2.5 rounded-full text-xs font-bold tracking-wider transition-all cursor-pointer ${
            activeTab === "smart-film"
              ? "bg-gradient-to-r from-[#3C9A73] to-[#286497] text-white shadow-sm"
              : "bg-[#E6F5EE]/85 text-[#1B4F40] hover:text-[#0D3328] hover:bg-[#D5ECE2] border border-[#59AA85]/35"
          }`}
        >
          PDLC Smart Films ({smartFilmVariants.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("glass-profiles")}
          className={`px-6 py-2.5 rounded-full text-xs font-bold tracking-wider transition-all cursor-pointer ${
            activeTab === "glass-profiles"
              ? "bg-gradient-to-r from-[#3C9A73] to-[#286497] text-white shadow-sm"
              : "bg-[#E6F5EE]/85 text-[#1B4F40] hover:text-[#0D3328] hover:bg-[#D5ECE2] border border-[#59AA85]/35"
          }`}
        >
          Architectural Glass Profiles ({glassProfiles.length})
        </button>
      </div>

      {/* Smart Film Variants Section */}
      {displayedVariants.length > 0 && (
        <div className="mb-20">
          <div data-reveal="fade-up" className="flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#59AA85]" />
            <h2 className="text-xs font-bold text-[#1B6B4F] uppercase tracking-widest">
              Category 01 — Switchable Privacy Films
            </h2>
          </div>
          <h3 data-reveal="fade-up" data-reveal-delay="50" className="text-2xl sm:text-3xl font-extrabold text-[#0D3328] mb-8">
            PDLC Smart Film Variants
          </h3>

          <div data-reveal-group data-reveal-stagger="50" className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {displayedVariants.map((product) => (
              <div
                key={product.id}
                data-reveal="card"
                className="group flex flex-col rounded-3xl overflow-hidden light-card-highlight hover:shadow-2xl transition-luxury"
              >
                {/* Product Image Frame */}
                <div className="relative aspect-[16/10] w-full bg-[#16382E] overflow-hidden">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 94vw, 560px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D3328]/60 via-transparent to-transparent" />

                  {/* Badge */}
                  {product.badge && (
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 rounded-md text-xs font-bold tracking-wider uppercase bg-[#59AA85] text-white shadow-md">
                        {product.badge}
                      </span>
                    </div>
                  )}

                  <div className="absolute bottom-3 right-3 bg-[#E5F5EE]/90 backdrop-blur-md text-[11px] font-bold text-[#14533E] border border-[#59AA85]/40 px-3 py-1 rounded-md shadow-sm">
                    Switchable PDLC
                  </div>
                </div>

                {/* Content */}
                <div className="p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#1B6B4F] uppercase tracking-wider block mb-1">
                      {product.tagline}
                    </span>
                    <h4 className="text-2xl font-bold text-[#0D3328] group-hover:text-[#286497] transition-colors">
                      {product.name}
                    </h4>
                    <p className="mt-2.5 text-sm text-[#244F42] leading-relaxed">
                      {product.description}
                    </p>

                    {/* Features list */}
                    <ul className="mt-5 space-y-2 text-xs text-[#224A3E] border-t border-[#59AA85]/25 pt-4">
                      {product.features.slice(0, 3).map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#1B6B4F] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Actions */}
                  <div className="mt-8 pt-5 border-t border-[#59AA85]/25 flex flex-col sm:flex-row items-center gap-3">
                    <Button
                      href={`/products/${product.slug}`}
                      variant="primary"
                      size="md"
                      className="w-full sm:w-auto flex-1 justify-center"
                      icon={<ArrowRight className="w-4 h-4" />}
                    >
                      Explore Details
                    </Button>
                    <Button
                      href={`/contact?product=${encodeURIComponent(product.name)}`}
                      variant="secondary"
                      size="md"
                      className="w-full sm:w-auto flex-1 justify-center"
                      icon={<MessageSquare className="w-4 h-4" />}
                    >
                      Enquire Now
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Qualified Claim Disclaimer */}
          <div className="mt-8 p-4 rounded-2xl bg-[#CFEADF]/85 border border-[#59AA85]/40 text-xs text-[#1B493B] flex items-start gap-3 shadow-2xs">
            <Info className="w-4 h-4 text-[#14533E] shrink-0 mt-0.5" />
            <p>
              Product designations (SG 95%, SG 91%, SG 89%) designate optical clarity tiers.
              All smart film is precision pre-cut, busbar-fitted, and tested to confirmed millimeter dimensions at our specialized preparation and testing facility.
            </p>
          </div>
        </div>
      )}

      {/* Glass Profiles Section */}
      {displayedProfiles.length > 0 && (
        <div>
          <div data-reveal="fade-up" className="flex items-center gap-2 mb-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#286497]" />
            <h2 className="text-xs font-bold text-[#1B6B4F] uppercase tracking-widest">
              Category 02 — Engineered Mounting Profiles
            </h2>
          </div>
          <h3 data-reveal="fade-up" data-reveal-delay="50" className="text-2xl sm:text-3xl font-extrabold text-[#0D3328] mb-8">
            Architectural Glass Profile Framing Systems
          </h3>

          <div data-reveal-group data-reveal-stagger="50" className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {displayedProfiles.map((profile) => (
              <div
                key={profile.id}
                data-reveal="card"
                className="group flex flex-col rounded-3xl overflow-hidden light-card-highlight hover:shadow-2xl transition-luxury"
              >
                {/* Image Frame */}
                <div className="relative aspect-[16/10] w-full bg-[#16382E] overflow-hidden">
                  <Image
                    src={profile.image}
                    alt={profile.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 94vw, 560px"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 rounded-md text-xs font-bold tracking-wider uppercase bg-[#E5F5EE]/90 backdrop-blur-md text-[#14533E] border border-[#59AA85]/40 shadow-md">
                      {profile.badge || profile.categoryLabel}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-[#1B6B4F] uppercase tracking-wider block mb-1">
                      {profile.tagline}
                    </span>
                    <h4 className="text-2xl font-bold text-[#0D3328] group-hover:text-[#286497] transition-colors">
                      {profile.name}
                    </h4>
                    <p className="mt-2.5 text-sm text-[#244F42] leading-relaxed">
                      {profile.description}
                    </p>

                    {/* Features */}
                    <ul className="mt-5 space-y-2 text-xs text-[#224A3E] border-t border-[#59AA85]/25 pt-4">
                      {profile.features.slice(0, 3).map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#1B6B4F] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Actions */}
                  <div className="mt-8 pt-5 border-t border-[#59AA85]/25 flex flex-col sm:flex-row items-center gap-3">
                    <Button
                      href={`/products/${profile.slug}`}
                      variant="primary"
                      size="md"
                      className="w-full sm:w-auto flex-1 justify-center"
                      icon={<ArrowRight className="w-4 h-4" />}
                    >
                      Explore Profile Specs
                    </Button>
                    <Button
                      href={`/contact?product=${encodeURIComponent(profile.name)}`}
                      variant="secondary"
                      size="md"
                      className="w-full sm:w-auto flex-1 justify-center"
                      icon={<MessageSquare className="w-4 h-4" />}
                    >
                      Enquire Now
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
