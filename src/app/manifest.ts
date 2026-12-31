import type { MetadataRoute } from "next";
import { siteConfig } from "@/content/siteConfig";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.brandName,
    short_name: siteConfig.brandName,
    description: siteConfig.description,
    start_url: "/",
    display: "browser",
    background_color: "#DDF0E8",
    theme_color: "#0D3328",
    icons: [
      { src: "/icon.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/sg-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
