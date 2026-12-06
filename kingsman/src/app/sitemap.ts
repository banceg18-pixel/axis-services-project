import type { MetadataRoute } from "next";
import { site } from "@/content/kingsman";

export const dynamic = "force-static";

// build date: each deployment tells Google the pages may have changed
const lastModified = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.meta.siteUrl.replace(/\/$/, "");
  return ["/", "/mentions-legales/", "/confidentialite/", "/conditions-de-vente/"].map((path) => ({
    url: `${base}${path}`,
    lastModified,
    changeFrequency: path === "/" ? "weekly" : "yearly",
    priority: path === "/" ? 1 : 0.3,
  }));
}
