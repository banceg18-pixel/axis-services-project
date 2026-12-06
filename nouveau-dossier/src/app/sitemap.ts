import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";
import { getCategories, getJobOffers, getNewsPosts, getProducts } from "@/server/data";
import { getLocations } from "@/server/locations";

const STATIC_ROUTES = [
  { path: "/", priority: 1, changeFrequency: "weekly" as const },
  { path: "/boutique/", priority: 0.9, changeFrequency: "daily" as const },
  { path: "/faq/", priority: 0.5, changeFrequency: "monthly" as const },
  { path: "/actualites/", priority: 0.6, changeFrequency: "weekly" as const },
  { path: "/offres-d-emploi/", priority: 0.4, changeFrequency: "weekly" as const },
  { path: "/bureaux/", priority: 0.5, changeFrequency: "monthly" as const },
  { path: "/contact/", priority: 0.5, changeFrequency: "yearly" as const },
  { path: "/estimation-gratuite/", priority: 0.6, changeFrequency: "yearly" as const },
  { path: "/planifiez-votre-rendez-vous/", priority: 0.6, changeFrequency: "yearly" as const },
  { path: "/mentions-legales/", priority: 0.1, changeFrequency: "yearly" as const },
  { path: "/politique-de-confidentialite/", priority: 0.1, changeFrequency: "yearly" as const },
  { path: "/conditions-de-vente/", priority: 0.1, changeFrequency: "yearly" as const },
];

/**
 * Every page worth indexing: the hand-written routes above, plus every
 * product, category, branch, news post, job offer and FAQ answer. Cart,
 * checkout and account-style pages are deliberately left out (see robots.ts).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = getProducts();
  const categories = getCategories();
  const [news, jobs] = await Promise.all([getNewsPosts(), getJobOffers()]);
  const locations = getLocations().filter((location) => !location.disabled);

  const url = (path: string) => `${SITE_URL}${path}`;
  const now = new Date();

  return [
    ...STATIC_ROUTES.map((route) => ({
      url: url(route.path),
      lastModified: now,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...categories.map((c) => ({ url: url(c.path), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...products
      .filter((p) => p.active)
      .map((p) => ({ url: url(p.path), changeFrequency: "weekly" as const, priority: 0.6 })),
    ...locations.map((l) => ({
      url: url(`/${l.slug.replace(/^\/+/, "")}/`),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...news.map((n) => ({
      url: url(`/actualites/${n.slug}/`),
      lastModified: new Date(n.date),
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
    ...jobs.map((j) => ({
      url: url(`/offres-d-emploi/${j.slug}/`),
      lastModified: new Date(j.date),
      changeFrequency: "weekly" as const,
      priority: 0.4,
    })),
  ];
}
