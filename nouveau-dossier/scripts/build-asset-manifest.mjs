// Scans public/{images,icons,fonts,videos} (populated by scripts/crawl.mjs, where each
// file is named "<original-basename>-<hash10>.<ext>") and builds a lookup manifest
// keyed by the original basename, so components can reference assets without knowing
// their content hash.
import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const CATEGORIES = ["images", "icons", "fonts", "videos"];
const OUT = path.join(ROOT, "src", "content", "assetManifest.json");

const manifest = {};

for (const cat of CATEGORIES) {
  const dir = path.join(ROOT, "public", cat);
  let files = [];
  try {
    files = await readdir(dir);
  } catch {
    continue;
  }
  for (const file of files) {
    const ext = path.extname(file);
    const withoutExt = file.slice(0, -ext.length);
    const baseName = withoutExt.replace(/-[a-f0-9]{10}$/i, "");
    manifest[baseName] = `/${cat}/${file}`;
    // also key by full filename minus ext, for disambiguation when needed
    manifest[withoutExt] = `/${cat}/${file}`;
  }
}

await writeFile(OUT, JSON.stringify(manifest, null, 2));
console.log(`Wrote ${Object.keys(manifest).length} asset entries to ${OUT}`);
