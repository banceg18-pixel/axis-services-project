import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteUrl";
import { EXPERTISE } from "@/data/expertise";
import { NEWS } from "@/data/news";
import { TEAM } from "@/data/team";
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
    page("/solutions", 0.9),
    page("/a-propos", 0.6),
    page("/conseillers", 0.6),
    page("/actualites", 0.7, "weekly"),
    page("/contact", 0.7),
    ...EXPERTISE.map((e) => page(`/solutions/${e.slug}`, 0.8)),
    ...NEWS.map((n) => page(`/actualites/${n.slug}`, 0.5)),
    ...TEAM.map((m) => page(`/conseillers/${m.slug}`, 0.4)),
    ...LEGAL.map((l) => page(`/legal/${l.slug}`, 0.2, "yearly")),
  ];
}
