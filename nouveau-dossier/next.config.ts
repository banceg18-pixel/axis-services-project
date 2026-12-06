import type { NextConfig } from "next";
import { readFileSync } from "node:fs";
import path from "node:path";

// Source-site sell URLs that live at another address here (the vendre page
// also rewrites its own links to them): permanent redirects, never a 404.
const movedPages: { source: string; destination: string }[] = JSON.parse(
  readFileSync(path.join(process.cwd(), "content", "manifest.json"), "utf8")
).redirects;

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: {
    // Every asset is already downloaded into public/ at its final size; the
    // optimizer would only add a build-time cost.
    unoptimized: true,
  },
  eslint: {
    // Lint is run explicitly (`npm run lint`) rather than inside `next build`,
    // so a style warning can never block a production build.
    ignoreDuringBuilds: true,
  },
  // pdfkit reads its font-metric (.afm) files from node_modules at runtime, and
  // nodemailer/bwip-js are plain Node modules — keep them out of the bundle.
  serverExternalPackages: ["pdfkit", "bwip-js", "nodemailer"],
  // Several server routes read data/*.json, crawl-data/blocks/** and files
  // under public/ (logo, inlined SVGs) via fs.readFileSync at request time,
  // using paths built with path.join() rather than a literal string. Next's
  // build tracer can't always follow that back to a file, and on Vercel each
  // serverless function only ships what tracing found — so without this,
  // those reads 404/ENOENT in production even though they work locally.
  outputFileTracingIncludes: {
    // pdfkit resolves its standard-font files (used on every invoice PDF and
    // therefore every order-confirmation e-mail) with a runtime-built path
    // (fontName + ".cjs"), which tracing can't follow either — same problem
    // as the fs.readFileSync calls above, different package.
    "*": ["data/**", "crawl-data/blocks/**", "public/**", "node_modules/pdfkit/js/**"],
  },
  experimental: {
    // A page seen in the last 30 s (back/forward, back to the category after a
    // product) is shown again from the browser's memory instead of being
    // rendered anew. The cart and the header counter always fetch live data.
    staleTimes: { dynamic: 30 },
  },
  compress: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:all*(svg|jpg|png|webp|avif|woff2|woff)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  async redirects() {
    const wpBase = (process.env.WORDPRESS_URL || "https://admin.maisonjoubert.shop").replace(/\/+$/, "");
    return [
      // Footer links ("Acheter de l'or / des pièces / de l'argent") to pages
      // that never had content: the matching shop departments.
      { source: "/acheter/or", destination: "/boutique/achat-or/", permanent: false },
      { source: "/acheter/pieces", destination: "/boutique/achat-or/pieces/", permanent: false },
      { source: "/acheter/argent", destination: "/boutique/achat-argent/", permanent: false },
      // The source shop's cart/checkout URLs, kept working locally.
      { source: "/boutique/panier", destination: "/panier/", permanent: true },
      { source: "/boutique/commande", destination: "/commande/", permanent: true },
      ...movedPages.map(({ source, destination }) => ({ source, destination, permanent: true })),
      // Headless WordPress administration panel redirects
      { source: "/admin", destination: `${wpBase}/wp-admin/`, permanent: false },
      { source: "/admin/:path*", destination: `${wpBase}/wp-admin/:path*`, permanent: false },
      { source: "/wp-admin", destination: `${wpBase}/wp-admin/`, permanent: false },
      { source: "/wp-admin/:path*", destination: `${wpBase}/wp-admin/:path*`, permanent: false },
      { source: "/wp-login.php", destination: `${wpBase}/wp-login.php`, permanent: false },
    ];
  },
};

export default nextConfig;
