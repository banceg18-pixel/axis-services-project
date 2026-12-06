/**
 * URL publique du site (canonical, Open Graph, sitemap, robots).
 * Ordre de priorité : NEXT_PUBLIC_SITE_URL (domaine définitif) → domaine de
 * production Vercel → adresse de démonstration.
 */
const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : undefined;

export const SITE_URL = (fromEnv || fromVercel || "https://sparkles-replica.vercel.app").replace(
  /\/+$/,
  "",
);
