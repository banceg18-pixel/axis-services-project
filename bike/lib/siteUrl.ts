/**
 * Public site URL (canonical, Open Graph, sitemap, robots).
 * Priority: NEXT_PUBLIC_SITE_URL (final domain) → Vercel production domain →
 * demo address.
 */
const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : undefined;

export const SITE_URL = (fromEnv || fromVercel || "https://foxbike.vercel.app").replace(/\/+$/, "");
