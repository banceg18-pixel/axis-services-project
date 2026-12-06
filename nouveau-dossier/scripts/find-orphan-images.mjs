// Lists files in public/images that no extracted block references.
//
// scripts/fetch-remote-block-images.mjs only rewrites the blocks once every
// download has finished, so a run stopped midway leaves the images it fetched
// on disk with nothing pointing at them. This reports them, and removes them
// with --delete.
//
//   node scripts/find-orphan-images.mjs            report
//   node scripts/find-orphan-images.mjs --delete   remove them
import { readdirSync, statSync, unlinkSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { scanBlocks } from "./lib/scan-blocks.mjs";

const ROOT = process.cwd();
const IMAGES_DIR = path.join(ROOT, "public", "images");
const DELETE = process.argv.includes("--delete");

/** Local references also live outside the blocks — keep those files too. */
const EXTRA_SOURCES = [
  "src/content/assetManifest.json",
  "data/products.json",
  "data/catalog.json",
  "data/shop-image-masters.json",
  "src/styles/theme.css",
];

async function main() {
  const referenced = new Set();

  const { urls, fileCount } = await scanBlocks({
    dir: path.join(ROOT, "crawl-data", "blocks"),
    needles: ["/images/"],
    wantHttp: false,
  });
  for (const url of urls.keys()) {
    if (url.startsWith("/images/")) referenced.add(decodeURIComponent(url.slice("/images/".length)));
  }

  for (const source of EXTRA_SOURCES) {
    const full = path.join(ROOT, source);
    if (!existsSync(full)) continue;
    const raw = readFileSync(full, "utf-8");
    for (const match of raw.matchAll(/\/images\/([^"'()\\\s,]+)/g)) {
      referenced.add(decodeURIComponent(match[1]));
    }
  }

  const files = readdirSync(IMAGES_DIR);
  const orphans = files.filter((file) => !referenced.has(file));
  let bytes = 0;
  for (const file of orphans) {
    try {
      bytes += statSync(path.join(IMAGES_DIR, file)).size;
    } catch {
      /* vanished under us */
    }
  }

  console.log(`Blocs analysés     : ${fileCount}`);
  console.log(`Images référencées : ${referenced.size}`);
  console.log(`Fichiers présents  : ${files.length}`);
  console.log(
    `Orphelins          : ${orphans.length} fichiers, ${(bytes / 1024 ** 3).toFixed(1)} Go`
  );

  if (!DELETE) {
    console.log("\n(--delete pour les supprimer)");
    return;
  }

  let removed = 0;
  for (const file of orphans) {
    try {
      unlinkSync(path.join(IMAGES_DIR, file));
      removed++;
    } catch {
      /* keep going */
    }
  }
  console.log(`${removed} fichier(s) supprimé(s), ${(bytes / 1024 ** 3).toFixed(1)} Go libérés.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
