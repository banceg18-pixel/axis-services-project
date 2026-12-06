import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteUrl";
import { getAllProductSlugs } from "@/data/products";
import { legalDocs } from "@/data/legal";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly",
  ) => ({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency, priority });

  return [
    page("", 1, "weekly"),
    page("/product", 0.9, "weekly"),
    page("/contact", 0.6),
    ...getAllProductSlugs().map((slug) => page(`/product/${slug}`, 0.8)),
    ...legalDocs.map((d) => page(`/legal/${d.slug}`, 0.2, "yearly")),
  ];
}
