/**
 * URL publique du site (canonical, Open Graph, sitemap, robots).
 * NEXT_PUBLIC_SITE_URL prime ; à défaut le domaine de production.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://simontransit.store").replace(
  /\/+$/,
  "",
);
