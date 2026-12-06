// The site's own public URL, used wherever an absolute link is required
// (sitemap.xml, robots.txt, canonical/Open Graph metadata). Set SHOP_WEBSITE
// in .env.local once a real domain is chosen; until then this falls back to
// a placeholder so the site still builds.
export const SITE_URL = (process.env.SHOP_WEBSITE || "https://example.com").replace(/\/+$/, "");
