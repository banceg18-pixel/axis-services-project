import { readFileSync, existsSync, readdirSync } from "fs";
import { join, resolve } from "path";

const ROOT = resolve(".");
const publicDir = join(ROOT, "public");

// 1. Gather all image src references from crawl-data/blocks/*.json
const blocksDir = join(ROOT, "crawl-data", "blocks");
const blockFiles = readdirSync(blocksDir).filter(f => f.endsWith(".json"));

const allRefs = new Set();
const missingRefs = new Set();

for (const file of blockFiles) {
  const blocks = JSON.parse(readFileSync(join(blocksDir, file), "utf8"));
  for (const block of blocks) {
    // Match src="..." and srcset="..."
    const srcMatches = [...block.html.matchAll(/(?:src|srcset)=["']([^"']+)["']/g)];
    for (const m of srcMatches) {
      const path = m[1];
      if (path.startsWith("/") && !path.startsWith("//")) {
        allRefs.add(path);
        const fullPath = join(publicDir, path);
        if (!existsSync(fullPath)) {
          missingRefs.add(path);
        }
      }
    }
    // Match url('...') in background-image
    const bgMatches = [...block.html.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)];
    for (const m of bgMatches) {
      const path = m[1];
      if (path.startsWith("/") && !path.startsWith("//")) {
        allRefs.add(path);
        const fullPath = join(publicDir, path);
        if (!existsSync(fullPath)) {
          missingRefs.add(path);
        }
      }
    }
  }
}

// 2. Check component files for image references
const componentsDir = join(ROOT, "src", "components");
function scanDir(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      scanDir(join(dir, entry.name));
    } else if (entry.name.endsWith(".tsx") || entry.name.endsWith(".ts")) {
      const content = readFileSync(join(dir, entry.name), "utf8");
      const srcMatches = [...content.matchAll(/["'](\/(images|icons|logo|wp-content|cdn|fonts)\/[^"']+)["']/g)];
      for (const m of srcMatches) {
        const path = m[1];
        allRefs.add(path);
        const fullPath = join(publicDir, path);
        if (!existsSync(fullPath)) {
          missingRefs.add(path);
        }
      }
    }
  }
}
scanDir(componentsDir);

// Also check pages
const appDir = join(ROOT, "src", "app");
scanDir(appDir);

// 3. Check asset manifest for missing entries
const manifest = JSON.parse(readFileSync(join(ROOT, "src", "content", "assetManifest.json"), "utf8"));
let missingManifestCount = 0;
for (const [key, value] of Object.entries(manifest)) {
  const fullPath = join(publicDir, value);
  if (!existsSync(fullPath)) {
    missingManifestCount++;
    if (missingManifestCount <= 20) {
      console.log(`Missing manifest asset: ${key} -> ${value}`);
    }
  }
}
if (missingManifestCount > 20) {
  console.log(`... and ${missingManifestCount - 20} more missing manifest assets`);
}

console.log("\n=== Summary ===");
console.log(`Total image refs found: ${allRefs.size}`);
console.log(`Missing image files: ${missingRefs.size}`);
console.log(`Missing manifest assets: ${missingManifestCount}`);

if (missingRefs.size > 0) {
  console.log("\n=== Missing Image Paths ===");
  for (const p of [...missingRefs].sort()) {
    console.log(p);
  }
}
