import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import type { TreeNode } from "@/components/FramerTree";
import { siteConfig } from "@/data/site.config";

export type PageData = {
  route: string;
  meta: {
    title: string;
    metas: { key: string; attr: "name" | "property"; content: string }[];
    links: { rel: string; href: string; media?: string }[];
  };
  appear: Record<string, unknown>;
  breakpoints: { hash: string; mediaQuery: string }[];
  body: TreeNode[];
  svgTemplates: TreeNode | null;
};

const DIR = path.join(process.cwd(), "src/generated/pages");

/** slug = route without leading slash, "/" → "index", nested "/" → "_" (same as reference/html file names). */
export const slugFor = (route: string) => (route === "/" ? "index" : route.replace(/^\//, "").replace(/\//g, "_"));

export function loadPage(route: string): PageData {
  return JSON.parse(fs.readFileSync(path.join(DIR, slugFor(route) + ".json"), "utf8"));
}

/** Child slugs of a collection, e.g. listSlugs("blog") → ["how-to-close…", …]. */
export function listSlugs(prefix: string): string[] {
  return fs.readdirSync(DIR).filter((f) => f.startsWith(prefix + "_")).map((f) => f.slice(prefix.length + 1, -5));
}

export function pageMetadata(route: string): Metadata {
  const { meta } = loadPage(route);
  const get = (k: string) => meta.metas.find((m) => m.key === k)?.content;
  return {
    metadataBase: new URL(siteConfig.url),
    title: meta.title,
    description: get("description"),
    robots: get("robots"),
    alternates: { canonical: route },
    openGraph: { type: "website", title: get("og:title"), description: get("og:description"), images: get("og:image") },
    twitter: { card: "summary_large_image", title: get("twitter:title"), description: get("twitter:description"), images: get("twitter:image") },
    icons: {
      icon: meta.links.filter((l) => l.rel === "icon").map((l) => ({ url: l.href, media: l.media })),
      apple: meta.links.filter((l) => l.rel === "apple-touch-icon").map((l) => l.href),
    },
  };
}
