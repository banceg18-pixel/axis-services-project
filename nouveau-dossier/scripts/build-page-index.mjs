// Builds data/pages.json: one entry per crawled page (crawl-data/blocks/*.json),
// mapping the local route to its block file, title and kind. This index is what
// the catch-all route and the /api/pages endpoints resolve against, replacing
// the ~27k generated page.tsx files that used to exhaust Windows' file handles
// (EMFILE) and its 260-char path limit at build time.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const BLOCKS_DIR = path.join(ROOT, "crawl-data", "blocks");
const DATA_DIR = path.join(ROOT, "data");
const SITEMAP_PATH = path.join(ROOT, "crawl-data", "sitemap.json");

// Routes with a hand-written React template; they must never be served by the
// generic catch-all.
const BESPOKE_ROUTES = new Set(["/", "/bureaux/"]);
const BESPOKE_PREFIXES = ["/bureaux/"];

const IMAGE_ROUTE_RE = /\.(jpe?g|png|webp|gif|svg)\/$/i;

function routeFromBlockName(name) {
  const slug = name.replace(/\.json$/, "");
  if (slug === "home") return "/";
  const segments = slug.split("__").filter(Boolean);
  return `/${segments.join("/")}/`;
}

function decodeRoute(route) {
  return route
    .split("/")
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    })
    .join("/");
}

function stripTags(html) {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function firstHeading(html) {
  const m = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  if (!m) return null;
  const t = stripTags(m[1]);
  return t.length ? t.slice(0, 300) : null;
}

function kindOf(route) {
  if (route.startsWith("/boutique/")) return "shop";
  if (route.startsWith("/encheres/")) return "auction";
  if (route.startsWith("/occasion/")) return "marketplace";
  if (route.startsWith("/bureaux/")) return "location";
  if (route.startsWith("/actualit")) return "news";
  if (route.startsWith("/un-bien-precieux/")) return "blog";
  if (route.startsWith("/faq")) return "faq";
  if (route.startsWith("/vendre/")) return "sell";
  if (route.startsWith("/acheter")) return "buy";
  return "page";
}

function main() {
  let sitemapTitles = {};
  if (existsSync(SITEMAP_PATH)) {
    const sitemap = JSON.parse(readFileSync(SITEMAP_PATH, "utf-8"));
    for (const info of Object.values(sitemap)) {
      if (info && info.slug) sitemapTitles[info.slug] = info.title ?? null;
    }
  }

  const files = readdirSync(BLOCKS_DIR).filter((f) => f.endsWith(".json"));
  const pages = [];
  let skippedImageRoutes = 0;
  let skippedEmpty = 0;
  let skippedBespoke = 0;

  for (const file of files) {
    const rawRoute = routeFromBlockName(file);
    const route = decodeRoute(rawRoute);

    if (IMAGE_ROUTE_RE.test(route)) {
      skippedImageRoutes++;
      continue;
    }
    if (BESPOKE_ROUTES.has(route) || BESPOKE_PREFIXES.some((p) => route.startsWith(p))) {
      skippedBespoke++;
      continue;
    }

    let blocks;
    try {
      blocks = JSON.parse(readFileSync(path.join(BLOCKS_DIR, file), "utf-8"));
    } catch {
      skippedEmpty++;
      continue;
    }
    if (!Array.isArray(blocks) || blocks.length === 0) {
      skippedEmpty++;
      continue;
    }

    const slug = file.replace(/\.json$/, "");
    const joined = blocks.map((b) => b.html).join("\n");
    const title = sitemapTitles[slug] ?? firstHeading(joined) ?? "Maison Joubert";

    pages.push({
      route,
      rawRoute,
      slug,
      title,
      kind: kindOf(route),
      blocks: blocks.length,
      bytes: joined.length,
    });
  }

  pages.sort((a, b) => a.route.localeCompare(b.route));

  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(
    path.join(DATA_DIR, "pages.json"),
    JSON.stringify(
      { generatedAt: new Date().toISOString(), count: pages.length, items: pages },
      null,
      2
    ),
    "utf-8"
  );

  const byKind = {};
  for (const p of pages) byKind[p.kind] = (byKind[p.kind] ?? 0) + 1;
  console.log(
    `Index de pages : ${pages.length} routes (${skippedImageRoutes} routes-image, ` +
      `${skippedBespoke} pages sur-mesure, ${skippedEmpty} vides ignorées)`
  );
  console.log(
    Object.entries(byKind)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `  ${String(v).padStart(6)}  ${k}`)
      .join("\n")
  );
}

main();
