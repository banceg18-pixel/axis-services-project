import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteUrl";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly",
  ) => ({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency, priority });

  return [
    page("", 1, "weekly"),
    page("/devenir-nettoyeur", 0.8),
    page("/inscription", 0.6),
    page("/inscription-nettoyeur", 0.6),
    page("/connexion", 0.3),
    page("/legal", 0.2, "yearly"),
  ];
}
