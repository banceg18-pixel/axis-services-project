// Downloads the 1000 px product masters the page crawl did not capture.
//
// A PrestaShop product page embeds every photo twice: a 125 px thumbnail for
// the strip and, for the cover only, the 1000 px master. Secondary photos were
// therefore only available as thumbnails, and the gallery blew them up ×4 —
// the "images de mauvaise qualité" on the shop pages.
//
// The masters are read from `remoteMaster` in data/products.json and written
// next to the crawled assets in public/images, then recorded in
// data/shop-image-masters.json, which scripts/build-shop-data.mjs merges back
// into the catalogue. Re-runnable: already-downloaded ids are skipped.
//
//   node scripts/fetch-shop-images.mjs             download what is missing
//   node scripts/fetch-shop-images.mjs --limit=50  cap the batch
//   node scripts/fetch-shop-images.mjs --covers    covers only (fastest win)
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

const ROOT = process.cwd();
const IMAGES_DIR = path.join(ROOT, "public", "images");
const PRODUCTS = path.join(ROOT, "data", "products.json");
const OUT = path.join(ROOT, "data", "shop-image-masters.json");

const LIMIT = Number((process.argv.find((a) => a.startsWith("--limit=")) ?? "").split("=")[1] || 0);
const COVERS_ONLY = process.argv.includes("--covers");
const CONCURRENCY = Number(process.env.CONCURRENCY ?? 6);

const UA = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  accept: "image/avif,image/webp,image/jpeg,image/png,*/*;q=0.8",
};

function slugOf(url) {
  const base = decodeURIComponent(url.split("?")[0].split("/").pop() ?? "image");
  return base.replace(/\.[a-z0-9]+$/i, "").replace(/[^\w-]+/g, "-").slice(-60) || "image";
}

async function download(url) {
  const response = await fetch(url, {
    headers: UA,
    redirect: "follow",
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length < 1024) throw new Error("réponse trop courte");
  return buffer;
}

function save(buffer, url, extension) {
  const hash = createHash("sha256").update(buffer).digest("hex").slice(0, 10);
  const file = `${slugOf(url)}-${hash}.${extension}`;
  const dest = path.join(IMAGES_DIR, file);
  if (!existsSync(dest)) writeFileSync(dest, buffer);
  return `/images/${file}`;
}

async function main() {
  if (!existsSync(PRODUCTS)) throw new Error("data/products.json absent — lancez `npm run data:shop`");
  mkdirSync(IMAGES_DIR, { recursive: true });

  const products = JSON.parse(readFileSync(PRODUCTS, "utf-8")).items;
  const known = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf-8")) : { items: {} };
  const masters = known.items ?? {};

  // One entry per PrestaShop image id: the same photo is reused across the
  // French and Dutch URLs of a product.
  const wanted = new Map();
  for (const product of products) {
    product.images?.forEach((image, index) => {
      if (image.hasMaster || !image.remoteMaster) return;
      if (COVERS_ONLY && index !== 0) return;
      if (masters[image.id]) return;
      if (!wanted.has(image.id)) wanted.set(image.id, image.remoteMaster);
    });
  }

  const ids = [...wanted.keys()].slice(0, LIMIT > 0 ? LIMIT : undefined);
  console.log(
    `${ids.length} master(s) à télécharger (${Object.keys(masters).length} déjà en cache)`
  );
  if (ids.length === 0) return;

  let done = 0;
  let failed = 0;
  let cursor = 0;

  const worker = async () => {
    while (cursor < ids.length) {
      const id = ids[cursor++];
      const url = wanted.get(id);
      const entry = {};
      try {
        entry.src = save(await download(url), url, "jpg");
      } catch {
        failed++;
        continue;
      }
      // PrestaShop publishes a WebP sibling of every master.
      const webpUrl = url.replace(/\.jpe?g($|\?)/i, ".webp$1");
      if (webpUrl !== url) {
        try {
          entry.webp = save(await download(webpUrl), webpUrl, "webp");
        } catch {
          /* the JPEG alone is enough */
        }
      }
      masters[id] = entry;
      done++;
      if (done % 50 === 0) console.log(`  … ${done}/${ids.length}`);
    }
  };

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  writeFileSync(
    OUT,
    JSON.stringify(
      { generatedAt: new Date().toISOString(), count: Object.keys(masters).length, items: masters },
      null,
      2
    ),
    "utf-8"
  );

  console.log(
    `${done} master(s) téléchargé(s), ${failed} échec(s) -> ${path.relative(ROOT, OUT)}`
  );
  console.log("Relancez `npm run data:shop` pour les injecter dans le catalogue.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
