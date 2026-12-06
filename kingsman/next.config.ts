import type { NextConfig } from "next";

// Server build (Hostinger Node.js or Vercel): the pages are pre-rendered as
// static HTML, but online card payment needs a server route
// (src/app/api/checkout). Hostinger adds `output: "standalone"` itself.
// Images are pre-optimised by scripts/build-images.mjs (AVIF/WebP variants).
const nextConfig: NextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  // one address for Google: www.<domain> → <domain> (permanent, in one hop:
  // pages keep their trailing slash)
  async redirects() {
    const www = [{ type: "host" as const, value: "www\\.(?<domain>.+)" }];
    return [
      { source: "/", has: www, destination: "https://:domain/", permanent: true },
      { source: "/:path+", has: www, destination: "https://:domain/:path+/", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/media/:path*",
        // names carry a content hash (scripts/build-images.mjs): safe to cache for good
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // the site is HTTPS-only: browsers must keep using HTTPS for 2 years
          // (sub-domains included), so a downgrade to http is never attempted
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;
