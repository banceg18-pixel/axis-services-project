import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteUrl";
import { PRETS } from "@/data/prets";
import { BLOG } from "@/data/blog";
import { LEGAL } from "@/data/legal";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly",
  ) => ({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency, priority });

  return [
    page("", 1, "weekly"),
    page("/simulation", 0.9),
    page("/demande", 0.9),
    page("/prets", 0.9),
    page("/comment-ca-marche", 0.7),
    page("/faq", 0.6),
    page("/a-propos", 0.6),
    page("/blog", 0.7, "weekly"),
    page("/contact", 0.7),
    ...PRETS.map((p) => page(`/prets/${p.slug}`, 0.8)),
    ...BLOG.map((b) => page(`/blog/${b.slug}`, 0.5)),
    ...LEGAL.map((l) => page(`/legal/${l.slug}`, 0.2, "yearly")),
  ];
}
