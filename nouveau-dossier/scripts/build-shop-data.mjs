// Extracts the shop database (products + categories) out of the crawled
// /boutique/** pages. Every PrestaShop product page embeds its full record in
// `#product-details[data-product]`, so the backend can be fed from that rather
// than re-scraping: data/products.json + data/categories.json.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

const ROOT = process.cwd();
const BLOCKS_DIR = path.join(ROOT, "crawl-data", "blocks");
const DATA_DIR = path.join(ROOT, "data");
const MASTERS_PATH = path.join(DATA_DIR, "shop-image-masters.json");

/**
 * 1000 px masters fetched afterwards by scripts/fetch-shop-images.mjs for the
 * photos the page crawl only captured as 125 px thumbnails.
 */
function loadMasters() {
  if (!existsSync(MASTERS_PATH)) return {};
  try {
    return JSON.parse(readFileSync(MASTERS_PATH, "utf-8")).items ?? {};
  } catch {
    return {};
  }
}

/** boutique__achat-or__lingots__x.json -> /boutique/achat-or/lingots/x/ */
function routeFromBlockName(name) {
  const segments = name.replace(/\.json$/, "").split("__").filter(Boolean);
  return `/${segments.join("/")}/`;
}

function decodeSegments(route) {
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

function readBlocks(file) {
  try {
    const blocks = JSON.parse(readFileSync(path.join(BLOCKS_DIR, file), "utf-8"));
    if (!Array.isArray(blocks)) return null;
    return blocks;
  } catch {
    return null;
  }
}

function text(el) {
  return el.text().replace(/\s+/g, " ").trim() || null;
}

function parseMoney(value) {
  if (value == null) return null;
  const cleaned = String(value)
    .replace(/[^\d,.-]/g, "")
    .replace(/\.(?=\d{3}\b)/g, "")
    .replace(/\s/g, "")
    .replace(",", ".");
  const n = Number(cleaned);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

/**
 * Gallery images, paired by PrestaShop image id.
 *
 * A product page carries each photo twice: a 125 px thumbnail in
 * `.gallery-thumbnails` and, for the cover only, the 1000 px master in
 * `.gallery-image`. Both `<a>` elements point at the same zoom URL
 * (`/boutique/<id>-large_default/<slug>.jpg/`), which is the join key.
 *
 * An earlier version simply concatenated both lists, so `images[0]` — used as
 * the grid thumbnail *and* as the product page's main photo — was the 125 px
 * file blown up to 250 px (grid) and 524 px (detail). Each slide now carries
 * its own `large` and `thumb`, plus the remote master URL so
 * scripts/fetch-shop-images.mjs can download the ones the crawl missed.
 */
// Matches both the rewritten local form (/boutique/112149-large_default/…) and
// the absolute one the crawler left untouched on slugs with accents
// (https://www.shop-comptoirdelor.be/114158-large_default/…).
const ZOOM_URL_RE = /\/(\d+)-[a-z_]+\//i;

function imageIdFrom(href) {
  const match = (href ?? "").match(ZOOM_URL_RE);
  return match ? match[1] : null;
}

function localPictureOf($el, $) {
  const $picture = $el.find("picture").first();
  const jpg = $picture.find("img").attr("src");
  const webp = $picture.find("source[type='image/webp']").attr("srcset");
  return {
    src: jpg && jpg.startsWith("/") ? jpg : null,
    webp: webp && webp.startsWith("/") ? webp : null,
    alt: $picture.find("img").attr("alt") ?? null,
  };
}

function galleryImages($, fallbackAlt, masters) {
  const thumbs = new Map();
  const larges = new Map();

  $(".images-container .gallery-thumbnails li > a").each((_, el) => {
    const $a = $(el);
    const id = imageIdFrom($a.attr("href"));
    if (!id || thumbs.has(id)) return;
    thumbs.set(id, {
      ...localPictureOf($a, $),
      remote: $a.attr("data-image") ?? null,
      selected: ($a.attr("class") ?? "").includes("mz-thumb-selected"),
    });
  });

  $(".images-container .gallery-image a").each((_, el) => {
    const $a = $(el);
    const id = imageIdFrom($a.attr("href"));
    if (!id || larges.has(id)) return;
    larges.set(id, localPictureOf($a, $));
  });

  // A single-photo product has no thumbnail strip at all — keep its master.
  for (const [id, large] of larges) {
    if (!thumbs.has(id)) thumbs.set(id, { ...large, remote: null, selected: true });
  }

  const ids = [...thumbs.keys()];
  // The selected thumbnail is the cover; PrestaShop lists it first anyway, but
  // be explicit so the grid never shows a secondary shot.
  ids.sort((a, b) => Number(thumbs.get(b).selected) - Number(thumbs.get(a).selected));

  return ids
    .map((id) => {
      const thumb = thumbs.get(id) ?? {};
      const large = larges.get(id) ?? {};
      const fetched = masters[id] ?? {};
      const alt = large.alt ?? thumb.alt ?? fallbackAlt ?? null;
      return {
        id,
        // `src` is what every consumer renders: the master when we have it.
        src: large.src ?? fetched.src ?? thumb.src ?? null,
        webp: large.webp ?? fetched.webp ?? thumb.webp ?? null,
        thumb: thumb.src ?? large.src ?? null,
        thumbWebp: thumb.webp ?? large.webp ?? null,
        hasMaster: Boolean(large.src ?? fetched.src),
        remoteMaster: thumb.remote ?? null,
        alt,
      };
    })
    .filter((image) => image.src);
}

function breadcrumbsOf($) {
  const crumbs = [];
  $(".breadcrumb-list li").each((_, el) => {
    const $li = $(el);
    const label = text($li);
    if (!label) return;
    const href = $li.find("a").attr("href") ?? null;
    crumbs.push({ label, href });
  });
  return crumbs;
}

function stars($) {
  const full = $(".product-reviews__top .star.full").length;
  const half = $(".product-reviews__top .star.half").length;
  const counter = text($(".product-reviews__top .counter"));
  const count = counter ? Number(counter.replace(/\D/g, "")) || null : null;
  const rating = full + half * 0.5;
  return rating > 0 ? { rating, count } : null;
}

function featureMap(features) {
  const out = {};
  for (const f of features ?? []) {
    if (f && f.name) out[f.name] = f.value ?? null;
  }
  return out;
}

function main() {
  const files = readdirSync(BLOCKS_DIR).filter(
    (f) => f === "boutique.json" || f.startsWith("boutique__")
  );

  const masters = loadMasters();
  const products = [];
  const categoryPages = [];
  const skippedImageRoutes = [];

  for (const file of files) {
    // /boutique/<id>-large_default/<name>.jpg/ — PrestaShop zoom URLs crawled
    // as pages; they carry no content and must not become routes.
    if (/\.(jpe?g|png|webp|gif)\.json$/i.test(file)) {
      skippedImageRoutes.push(decodeSegments(routeFromBlockName(file)));
      continue;
    }
    const blocks = readBlocks(file);
    if (!blocks || blocks.length === 0) continue;

    const route = decodeSegments(routeFromBlockName(file));
    const html = blocks.map((b) => b.html).join("\n");
    const $ = cheerio.load(html);

    const rawAttr = $("#product-details").attr("data-product");
    if (rawAttr) {
      let data;
      try {
        data = JSON.parse(rawAttr);
      } catch {
        data = null;
      }
      if (data) {
        const a = data.embedded_attributes ?? {};
        const name = a.name ?? text($(".page-title .section-heading"));
        const images = galleryImages($, a.meta_title ?? name, masters);
        const priceTaxIncl = parseMoney(a.price) ?? a.price_without_reduction ?? null;
        products.push({
          id: Number(data.id ?? a.id_product),
          slug: a.link_rewrite ?? route.split("/").filter(Boolean).pop(),
          path: route,
          name,
          reference: a.reference ?? null,
          manufacturer: a.manufacturer_name ?? null,
          categorySlug: a.category ?? null,
          categoryName: a.category_name ?? null,
          categoryPath: route.split("/").slice(0, -2).join("/") + "/",
          price: priceTaxIncl,
          priceTaxExcluded:
            typeof a.price_tax_exc === "number"
              ? Math.round(a.price_tax_exc * 100) / 100
              : null,
          priceWithoutReduction:
            typeof a.price_without_reduction === "number"
              ? Math.round(a.price_without_reduction * 100) / 100
              : null,
          reduction: a.reduction ?? 0,
          currency: "EUR",
          taxRate: a.rate ?? null,
          quantity: typeof a.quantity === "number" ? a.quantity : 0,
          minimalQuantity: a.minimal_quantity ?? 1,
          availableForOrder: String(a.available_for_order ?? "1") === "1",
          active: String(a.active ?? "1") === "1",
          condition: (data.condition && data.condition.label) ?? a.condition ?? null,
          deliveryInStock: a.delivery_in_stock ?? null,
          deliveryOutStock: a.delivery_out_stock ?? null,
          weightUnit: data.weight_unit ?? null,
          description: a.description ?? null,
          descriptionShort: a.description_short ?? null,
          metaTitle: a.meta_title ?? null,
          metaDescription: a.meta_description ?? null,
          features: featureMap(a.features),
          reviews: stars($),
          breadcrumbs: breadcrumbsOf($),
          images,
          coverImage: images[0] ? images[0].src : null,
          sourceUrl: data.canonical_url ?? data.url ?? null,
        });
        continue;
      }
    }

    // Category / listing page: keep its editorial chrome so the local category
    // template can reproduce it around the generated product grid.
    const heading =
      text($(".page-header h1")) ||
      text($(".page-title .section-heading")) ||
      text($("h1").first());
    const productIds = [];
    $("#js-product-list .product-card").each((_, el) => {
      const id = Number($(el).attr("data-product-id"));
      if (Number.isFinite(id)) productIds.push(id);
    });
    const pageMatch = route.match(/\/page-(\d+)\/$/);
    categoryPages.push({
      path: route,
      basePath: pageMatch ? route.replace(/page-\d+\/$/, "") : route,
      page: pageMatch ? Number(pageMatch[1]) : 1,
      title: heading,
      description: text($(".page-header .category-description")),
      breadcrumbs: breadcrumbsOf($),
      productIds,
    });
  }

  products.sort((a, b) => a.path.localeCompare(b.path));

  // Category tree, derived from the products themselves so listings can never
  // drift from the catalogue.
  const byPath = new Map();
  for (const page of categoryPages) {
    if (page.page !== 1) continue;
    byPath.set(page.basePath, {
      path: page.basePath,
      slug: page.basePath.split("/").filter(Boolean).pop() ?? "boutique",
      title: page.title,
      description: page.description,
      breadcrumbs: page.breadcrumbs,
      productCount: 0,
      childPaths: [],
    });
  }
  for (const p of products) {
    if (!byPath.has(p.categoryPath)) {
      byPath.set(p.categoryPath, {
        path: p.categoryPath,
        slug: p.categoryPath.split("/").filter(Boolean).pop() ?? "boutique",
        title: p.categoryName,
        description: null,
        breadcrumbs: [],
        productCount: 0,
        childPaths: [],
      });
    }
    byPath.get(p.categoryPath).productCount++;
  }
  for (const cat of byPath.values()) {
    const parentPath = cat.path.split("/").slice(0, -2).join("/") + "/";
    const parent = byPath.get(parentPath);
    if (parent && parent.path !== cat.path) parent.childPaths.push(cat.path);
  }
  const categories = [...byPath.values()].sort((a, b) => a.path.localeCompare(b.path));

  mkdirSync(DATA_DIR, { recursive: true });
  const stamp = new Date().toISOString();
  writeFileSync(
    path.join(DATA_DIR, "products.json"),
    JSON.stringify({ generatedAt: stamp, count: products.length, items: products }, null, 2),
    "utf-8"
  );
  writeFileSync(
    path.join(DATA_DIR, "categories.json"),
    JSON.stringify(
      {
        generatedAt: stamp,
        count: categories.length,
        items: categories,
        pages: categoryPages.sort((a, b) => a.path.localeCompare(b.path)),
      },
      null,
      2
    ),
    "utf-8"
  );
  writeFileSync(
    path.join(DATA_DIR, "shop-redirects.json"),
    JSON.stringify({ generatedAt: stamp, imageRoutes: skippedImageRoutes.sort() }, null, 2),
    "utf-8"
  );

  const withImages = products.filter((p) => p.images.length > 0).length;
  const inStock = products.filter((p) => p.quantity > 0).length;
  const slides = products.flatMap((p) => p.images);
  console.log(
    `  masters 1000px : ${slides.filter((s) => s.hasMaster).length}/${slides.length} ` +
      `(${Object.keys(masters).length} récupérés par fetch-shop-images)`
  );
  console.log(
    `Boutique : ${products.length} produits (${withImages} avec images, ${inStock} en stock), ` +
      `${categories.length} catégories, ${categoryPages.length} pages de listing, ` +
      `${skippedImageRoutes.length} routes-image ignorées.`
  );
}

main();
