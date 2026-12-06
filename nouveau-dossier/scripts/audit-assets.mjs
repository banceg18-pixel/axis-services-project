// Verifies that every local asset referenced by the replica actually exists in
// public/ — images, <source srcset> candidates, CSS url(), videos, documents,
// fonts and icons — and flags references that still point at the remote site.
//
//   node scripts/audit-assets.mjs                 summary
//   node scripts/audit-assets.mjs --list          every missing reference
//   node scripts/audit-assets.mjs --kind=shop     only /boutique/** pages
//
// It walks ~28 000 block files, so it keeps one example page per problem
// instead of the full reference list.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const BLOCKS_DIR = path.join(ROOT, "crawl-data", "blocks");
const LIST = process.argv.includes("--list");
const KIND = (process.argv.find((a) => a.startsWith("--kind=")) ?? "").split("=")[1] ?? null;

const LOCAL_PREFIXES = ["/images/", "/icons/", "/videos/", "/documents/", "/fonts/", "/catalog/"];
const REMOTE_HOSTS = /comptoirdelor\.be|goudwisselkantoor|goldwechselhaus|shop-comptoirdelor/i;

const KIND_PREFIX = {
  shop: "boutique",
  auction: "encheres",
  marketplace: "occasion",
  location: "bureaux",
};

/**
 * V8 returns regex captures as *sliced* strings that keep their whole parent
 * alive. Storing them as map keys pinned every block file in memory and blew
 * the heap; copying through a Buffer yields a standalone string.
 */
function flat(value) {
  return Buffer.from(value, "utf8").toString("utf8");
}

function isLocalAsset(url) {
  return LOCAL_PREFIXES.some((prefix) => url.startsWith(prefix));
}

function* assetUrls(html) {
  for (const match of html.matchAll(/\s(?:src|data-src|poster)\s*=\s*"([^"]*)"/gi)) {
    yield flat(match[1]);
  }
  for (const match of html.matchAll(/\ssrcset\s*=\s*"([^"]*)"/gi)) {
    for (const candidate of match[1].split(",")) {
      const url = candidate.trim().split(/\s+/)[0];
      if (url) yield flat(url);
    }
  }
  for (const match of html.matchAll(/url\((['"]?)([^'")]+)\1\)/gi)) {
    yield flat(match[2]);
  }
  for (const match of html.matchAll(/\shref\s*=\s*"(\/(?:documents|videos)\/[^"]*)"/gi)) {
    yield flat(match[1]);
  }
}

/** { count, example } tallies — bounded memory whatever the corpus size. */
function tally(map, key, example, cap = 5000) {
  const hit = map.get(key);
  if (hit) {
    hit.count++;
    return;
  }
  if (map.size >= cap) return;
  map.set(key, { count: 1, example });
}

function main() {
  const prefix = KIND ? KIND_PREFIX[KIND] : null;
  const files = readdirSync(BLOCKS_DIR).filter(
    (f) => f.endsWith(".json") && (!prefix || f === `${prefix}.json` || f.startsWith(`${prefix}__`))
  );

  const missing = new Map();
  const remote = new Map();
  const exists = new Map();
  let references = 0;
  let localChecked = 0;
  let pages = 0;

  const fileExists = (rel) => {
    const cached = exists.get(rel);
    if (cached !== undefined) return cached;
    const clean = rel.split("?")[0].split("#")[0].replace(/^\//, "");
    let ok = existsSync(path.join(PUBLIC_DIR, clean));
    if (!ok) {
      try {
        ok = existsSync(path.join(PUBLIC_DIR, decodeURIComponent(clean)));
      } catch {
        /* not valid percent-encoding — keep the miss */
      }
    }
    if (exists.size < 60_000) exists.set(rel, ok);
    return ok;
  };

  for (const file of files) {
    let blocks;
    try {
      blocks = JSON.parse(readFileSync(path.join(BLOCKS_DIR, file), "utf-8"));
    } catch {
      continue;
    }
    if (!Array.isArray(blocks) || blocks.length === 0) continue;
    pages++;
    const page = file.replace(/\.json$/, "");

    for (const block of blocks) {
      const html = block.html;
      for (const url of assetUrls(html)) {
        references++;
        if (!url || url.startsWith("data:") || url.startsWith("#")) continue;
        if (/^https?:\/\//i.test(url)) {
          if (REMOTE_HOSTS.test(url)) tally(remote, flat(url.split("?")[0]), page, 100000);
          continue;
        }
        if (!isLocalAsset(url)) continue;
        localChecked++;
        if (!fileExists(url)) tally(missing, url, page);
      }
    }
    blocks = null;
  }

  for (const sheet of ["src/styles/theme.css", "src/styles/fancybox.css"]) {
    const full = path.join(ROOT, sheet);
    if (!existsSync(full)) continue;
    const css = readFileSync(full, "utf-8");
    for (const match of css.matchAll(/url\((['"]?)([^'")]+)\1\)/gi)) {
      const url = match[2];
      if (!isLocalAsset(url)) continue;
      references++;
      localChecked++;
      if (!fileExists(url)) tally(missing, url, sheet);
    }
  }

  const missingRefs = [...missing.values()].reduce((n, v) => n + v.count, 0);
  console.log(`Pages analysées            : ${pages}`);
  console.log(`Références d'assets        : ${references} (dont ${localChecked} locales)`);
  console.log(`Assets locaux manquants    : ${missing.size} fichiers / ${missingRefs} références`);
  console.log(`URL distantes résiduelles  : ${remote.size}`);

  const show = (map, label, limit) => {
    const entries = [...map.entries()].sort((a, b) => b[1].count - a[1].count);
    for (const [url, info] of entries.slice(0, limit)) {
      console.log(`  ${label} ${url}  (${info.count}×, ex. ${info.example})`);
    }
    if (entries.length > limit) console.log(`  … et ${entries.length - limit} autres`);
  };

  if (missing.size > 0) {
    console.log("\nManquants :");
    show(missing, "✗", LIST ? 1000 : 20);
  }
  if (remote.size > 0) {
    console.log("\nRestés distants :");
    show(remote, "→", LIST ? 1000 : 20);
  }

  if (missing.size > 0) process.exitCode = 1;
}

main();
