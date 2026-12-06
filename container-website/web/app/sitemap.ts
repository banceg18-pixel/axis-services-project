import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteUrl";
import { CATALOG } from "@/lib/catalog";
import { CATEGORIES } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly",
  ) => ({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency, priority });

  return [
    page("", 1, "weekly"),
    page("/nos-conteneurs", 0.9, "weekly"),
    page("/nos-types-de-conteneurs", 0.8),
    page("/systeme-de-transport", 0.6),
    page("/traitement-anti-corrosion", 0.6),
    page("/paiement-securite", 0.5),
    page("/a-propos", 0.6),
    page("/faq", 0.6),
    page("/contact", 0.7),
    ...CATEGORIES.map((c) => page(`/nos-conteneurs/${c.slug}`, 0.8)),
    ...CATALOG.map((p) => page(`/nos-conteneurs/${p.slug}`, 0.7)),
    page("/mentions-legales", 0.2, "yearly"),
    page("/politique-de-confidentialite", 0.2, "yearly"),
    page("/politique-de-retours-et-remboursements", 0.2, "yearly"),
  ];
}
