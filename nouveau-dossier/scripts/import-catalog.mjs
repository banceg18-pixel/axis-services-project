// Imports the standalone crawler catalogue
// (scrapper/output/comptoirdelor: products.json + products/<slug>/image-NN.*)
// into the local site: normalised records in data/catalog.json and every image
// copied to public/catalog/<slug>/.
//
// Re-runnable: skips images already copied with the same size.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CATALOG_DIR =
  process.env.CATALOG_DIR ?? path.join(ROOT, "scrapper", "output", "comptoirdelor");
const OUT_JSON = path.join(ROOT, "data", "catalog.json");
const PUBLIC_DIR = path.join(ROOT, "public", "catalog");

const SOURCE_ORIGINS = [
  "https://www.comptoirdelor.be",
  "http://www.comptoirdelor.be",
  "https://comptoirdelor.be",
];

/** Turns a source URL into the local site route (always trailing-slashed). */
function toLocalPath(url) {
  let rest = url;
  for (const origin of SOURCE_ORIGINS) {
    if (rest.startsWith(origin)) {
      rest = rest.slice(origin.length);
      break;
    }
  }
  const qIndex = rest.search(/[?#]/);
  const query = qIndex === -1 ? "" : rest.slice(qIndex);
  let pathname = qIndex === -1 ? rest : rest.slice(0, qIndex);
  if (!pathname.startsWith("/")) pathname = `/${pathname}`;
  if (!pathname.endsWith("/")) pathname += "/";
  return { pathname, query };
}

/** products/<slug> -> <slug> */
function folderSlug(folder) {
  return String(folder ?? "").split("/").filter(Boolean).pop() ?? "";
}

function cleanText(value) {
  if (typeof value !== "string") return value ?? null;
  const trimmed = value.replace(/\u00a0/g, " ").trim();
  return trimmed.length ? trimmed : null;
}

function parsePrice(value) {
  if (value == null) return null;
  const n = Number(String(value).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function main() {
  const productsPath = path.join(CATALOG_DIR, "products.json");
  if (!existsSync(productsPath)) {
    throw new Error(`Catalogue introuvable : ${productsPath}`);
  }
  const raw = JSON.parse(readFileSync(productsPath, "utf-8"));
  mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  mkdirSync(PUBLIC_DIR, { recursive: true });

  const records = [];
  let copied = 0;
  let reused = 0;
  let missing = 0;

  for (const item of raw) {
    const slug = folderSlug(item.folder) || String(item.id);
    const { pathname, query } = toLocalPath(item.url ?? item.source_url ?? "/");
    const detailsByFile = new Map(
      (item.image_details ?? []).map((d) => [d.file, d])
    );

    const destDir = path.join(PUBLIC_DIR, slug);
    let dirReady = false;
    const images = [];

    for (const rel of item.images ?? []) {
      const src = path.join(CATALOG_DIR, rel);
      if (!existsSync(src)) {
        missing++;
        continue;
      }
      if (!dirReady) {
        mkdirSync(destDir, { recursive: true });
        dirReady = true;
      }
      const base = path.basename(rel);
      const dest = path.join(destDir, base);
      const srcStat = statSync(src);
      if (existsSync(dest) && statSync(dest).size === srcStat.size) {
        reused++;
      } else {
        copyFileSync(src, dest);
        copied++;
      }
      const details = detailsByFile.get(rel) ?? {};
      images.push({
        src: `/catalog/${slug}/${base}`,
        width: details.width ?? null,
        height: details.height ?? null,
        sourceUrl: details.url ?? null,
        sha256: details.sha256 ?? null,
        alt: cleanText(item.name) ?? slug,
      });
    }

    records.push({
      id: item.id,
      slug,
      name: cleanText(item.name) ?? slug,
      title: cleanText(item.title),
      path: pathname,
      query: query || null,
      sourceUrl: item.url ?? item.source_url ?? null,
      description: cleanText(item.description),
      shortDescription: cleanText(item.short_description),
      price: parsePrice(item.price),
      oldPrice: parsePrice(item.old_price),
      currency: item.currency ?? null,
      sku: cleanText(item.sku),
      brand: cleanText(item.brand),
      category: cleanText(item.category),
      subcategory: cleanText(item.subcategory),
      breadcrumbs: (item.breadcrumbs ?? []).map((b) => cleanText(b)).filter(Boolean),
      availability: cleanText(item.availability),
      features: item.features ?? {},
      specs: item.specs ?? {},
      variants: item.variants ?? [],
      pageType: item.metadata?.page_type ?? null,
      language: item.metadata?.language ?? "fr-BE",
      platform: item.platform ?? null,
      confidence: item.confidence ?? 0,
      images,
      coverImage: images[0]?.src ?? null,
    });
  }

  records.sort((a, b) => a.path.localeCompare(b.path));
  writeFileSync(
    OUT_JSON,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        source: CATALOG_DIR,
        count: records.length,
        items: records,
      },
      null,
      2
    ),
    "utf-8"
  );

  const totalImages = records.reduce((n, r) => n + r.images.length, 0);
  console.log(
    `Catalogue importé : ${records.length} fiches, ${totalImages} images ` +
      `(${copied} copiées, ${reused} déjà à jour, ${missing} introuvables) -> data/catalog.json`
  );
}

main();
