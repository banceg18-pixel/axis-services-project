/** En-têtes de sécurité envoyés sur toutes les réponses. */
const securityHeaders = [
  // Force le HTTPS pendant 2 ans, sous-domaines compris.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  images: {
    // On-demand optimisation (resize + WebP/AVIF) — keeps the large product
    // PNGs from being shipped full-size. Add the WordPress media host here when
    // wired in (e.g. { protocol: "https", hostname: "cms.simontransit.com" }).
    formats: ["image/avif", "image/webp"],
    remotePatterns: [],
  },
};

export default nextConfig;
