// Writes light WebP copies of every product photo, next to the original:
//
//   01-main.png  →  01-main.480.webp   (cards, gallery strip, cart lines)
//                   01-main.1000.webp  (the product page's main photo)
//
// The crawled photos are 1000 px PNGs of about 1 MB each, and every card used
// to download one: a category page weighed ~20 MB of images. The WebP copies
// are ~20–60 KB. The photos that have both copies are listed in
// data/product-image-variants.json, which src/server/data.ts reads (see
// `withImageVariants`); a photo missing from it keeps its original, so one
// added later only needs this script to be re-run.
//
//   node scripts/optimize-product-images.mjs          write what is missing
//   node scripts/optimize-product-images.mjs --force  rewrite everything
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, "public");
const FORCE = process.argv.includes("--force");

// The host has little memory: one image at a time, no decoded-image cache.
sharp.concurrency(1);
sharp.cache(false);

export const VARIANTS = [
  { suffix: ".480.webp", size: 480, quality: 80 },
  { suffix: ".1000.webp", size: 1000, quality: 82 },
];

const { items } = JSON.parse(readFileSync(path.join(ROOT, "data", "products.json"), "utf8"));
const sources = new Set();
for (const product of items) {
  for (const image of product.images ?? []) {
    for (const url of [image.src, image.thumb]) {
      if (url && url.startsWith("/") && /\.(png|jpe?g)$/i.test(url)) sources.add(url);
    }
  }
}

let written = 0;
let skipped = 0;
let failed = 0;
let before = 0;
let after = 0;

for (const url of sources) {
  const file = path.join(PUBLIC, decodeURI(url));
  if (!existsSync(file)) {
    failed++;
    console.warn(`missing: ${url}`);
    continue;
  }
  const sourceTime = statSync(file).mtimeMs;
  for (const variant of VARIANTS) {
    const out = file.replace(/\.(png|jpe?g)$/i, variant.suffix);
    if (!FORCE && existsSync(out) && statSync(out).mtimeMs >= sourceTime) {
      skipped++;
      continue;
    }
    try {
      await sharp(file)
        .resize(variant.size, variant.size, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: variant.quality, alphaQuality: 90, effort: 5 })
        .toFile(out);
      written++;
      if (variant.size === 480) {
        before += statSync(file).size;
        after += statSync(out).size;
      }
    } catch (error) {
      failed++;
      console.warn(`failed: ${url} (${error.message})`);
    }
  }
}

// The photos whose two copies are on disk (read at runtime, see data.ts).
const ready = [...sources]
  .filter((url) => {
    const file = path.join(PUBLIC, decodeURI(url));
    return VARIANTS.every((variant) => existsSync(file.replace(/\.(png|jpe?g)$/i, variant.suffix)));
  })
  .sort();
writeFileSync(
  path.join(ROOT, "data", "product-image-variants.json"),
  JSON.stringify({ suffixes: VARIANTS.map((variant) => variant.suffix), sources: ready }, null, 2) + "\n"
);

const mb = (bytes) => `${(bytes / 1048576).toFixed(1)} Mo`;
console.log(
  `${sources.size} photos · ${written} copies written · ${skipped} up to date · ${failed} failed` +
    (after ? ` · cards: ${mb(before)} → ${mb(after)}` : "")
);
if (failed) process.exitCode = 1;
