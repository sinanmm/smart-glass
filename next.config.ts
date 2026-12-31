import type { NextConfig } from "next";
import { legacyRedirects } from "./src/content/legacyRedirects";

const dev = process.env.NODE_ENV === "development";

// Pages are prerendered, so per-request nonces are not possible: inline scripts from Next.js need 'unsafe-inline'.
// Everything else is limited to this origin, apart from the Google Maps embed.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "frame-src https://www.google.com https://maps.google.com",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const WWW = "https://www.sgsmartglass.com";
const onApex = [{ type: "host" as const, value: "sgsmartglass.com" }];

const nextConfig: NextConfig = {
  // The slash rule is the last one in redirects() instead, so that an old address with a slash moves in one step.
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  experimental: {
    // Keeps the CSRF origin check correct if the hosting proxy rewrites the Host header.
    serverActions: { allowedOrigins: ["www.sgsmartglass.com", "sgsmartglass.com"] },
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/webp"],
    minimumCacheTTL: 31536000,
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [64, 128, 180, 256, 384],
    qualities: [75, 85],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    const legacy = Object.entries(legacyRedirects);
    return [
      ...legacy.map(([source, to]) => ({ source, has: onApex, destination: WWW + to, permanent: true })),
      ...legacy.map(([source, destination]) => ({ source, destination, permanent: true })),
      // Set FORCE_WWW=true only when the proxy is known to pass the original Host on; otherwise www would loop.
      // /api and /_ on the bare domain are PocketBase and must never be redirected.
      ...(process.env.FORCE_WWW === "true"
        ? [
            { source: "/:path((?!api/|_/|_next/).+)/", has: onApex, destination: `${WWW}/:path`, permanent: true },
            { source: "/:path((?!api/|_/|_next/).*)", has: onApex, destination: `${WWW}/:path`, permanent: true },
          ]
        : []),
      { source: "/:path((?!api/|_/|_next/).+)/", destination: "/:path", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        // Kept crawlable in robots.txt on purpose: a crawler must be able to fetch the page to see noindex.
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: ".*\\.vercel\\.app",
          },
        ],
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
