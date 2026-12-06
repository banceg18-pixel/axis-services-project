// Shared "download + dedupe by content hash" asset downloader, used by both the
// recursive crawler and the on-demand block extractor when a page references an
// asset the crawler didn't already fetch (e.g. a <video poster>, which the crawler's
// img/source-only selector misses).
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const HASHES_PATH = path.join(ROOT, "crawl-data", "asset-hashes.json");
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 ComptoirReplicationBot/1.0";

let hashes = null;

async function loadHashes() {
  if (hashes) return hashes;
  if (existsSync(HASHES_PATH)) {
    hashes = new Map(Object.entries(JSON.parse(await readFile(HASHES_PATH, "utf-8"))));
  } else {
    hashes = new Map();
  }
  return hashes;
}

export async function saveHashes() {
  if (!hashes) return;
  await mkdir(path.dirname(HASHES_PATH), { recursive: true });
  await writeFile(HASHES_PATH, JSON.stringify(Object.fromEntries(hashes), null, 2));
}

function extFromContentTypeOrUrl(u, contentType) {
  const urlExt = path.extname(new URL(u).pathname).split("?")[0];
  if (urlExt && urlExt.length <= 6) return urlExt;
  if (contentType.includes("png")) return ".png";
  if (contentType.includes("jpeg")) return ".jpg";
  if (contentType.includes("gif")) return ".gif";
  if (contentType.includes("webp")) return ".webp";
  if (contentType.includes("svg")) return ".svg";
  if (contentType.includes("woff2")) return ".woff2";
  if (contentType.includes("woff")) return ".woff";
  if (contentType.includes("mp4")) return ".mp4";
  return "";
}

function categoryDir(u, contentType) {
  if (/\.(woff2?|ttf|eot|otf)(\?|#|$)/i.test(u) || contentType.includes("font")) return "fonts";
  if (/\.(mp4|webm)(\?|#|$)/i.test(u)) return "videos";
  if (/logo|icon|favicon/i.test(u)) return "icons";
  return "images";
}

export async function downloadAsset(assetUrl, pageUrl = "https://www.comptoirdelor.be/") {
  await loadHashes();
  let abs;
  try {
    abs = new URL(assetUrl, pageUrl).toString();
  } catch {
    return null;
  }
  if (abs.startsWith("data:")) return null;

  try {
    const res = await fetch(abs, { headers: { "User-Agent": USER_AGENT } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    const contentType = res.headers.get("content-type") || "";
    const hash = crypto.createHash("sha256").update(buf).digest("hex");
    if (hashes.has(hash)) return hashes.get(hash);

    const dir = categoryDir(abs, contentType);
    const ext = extFromContentTypeOrUrl(abs, contentType) || "";
    const baseName =
      path
        .basename(new URL(abs).pathname)
        .replace(/\.[a-z0-9]+$/i, "")
        .replace(/[^a-zA-Z0-9_-]/g, "-")
        .slice(0, 60) || "asset";
    const fileName = `${baseName}-${hash.slice(0, 10)}${ext}`;
    const localRel = `/${dir}/${fileName}`;
    const localAbs = path.join(PUBLIC_DIR, dir, fileName);
    await mkdir(path.dirname(localAbs), { recursive: true });
    if (!existsSync(localAbs)) await writeFile(localAbs, buf);
    hashes.set(hash, localRel);
    return localRel;
  } catch {
    return null;
  }
}
