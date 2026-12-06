// Responsive variants (AVIF + WebP) for every image the site displays, plus a
// typed manifest consumed by <Picture>.
// The client product photos are only 720–1280 px wide. Their sizes on the page
// are chosen to stay close to native resolution; product cut-outs also get a
// "retina" variant (×2, Lanczos + light sharpening) which is sharper on HiDPI
// screens than the browser's own upscaling. It is interpolation: no detail is
// invented. HD originals from the client remain the real fix.
//
// File names carry a hash of their source ("hero-night-1a2b3c4d-1920.avif"):
// a replaced photo gets new URLs, so browsers never keep showing the old one
// and /media can be cached as immutable (next.config.ts). `stable` keeps a
// fixed name for the few files referenced directly from code (crest).
//
// Usage: node scripts/build-images.mjs   (after python scripts/cutouts.py)

import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const PROVIDED = path.join(ROOT, "assets-src", "provided");
const GENERATED = path.join(ROOT, "assets-src", "generated");
const OUT = path.join(ROOT, "public", "media");
const MANIFEST = path.join(ROOT, "src", "content", "media.generated.ts");

/** name → source + target widths. `alpha` sources keep transparency. */
const SPECS = [
  // hero background: the client's photo (sachets on black satin), graded by scripts/grade-hero.py
  { name: "hero-night", src: [GENERATED, "hero-night.jpg"], widths: [960, 1440, 1920, 2560, 3200, 3840], quality: { avif: 62, webp: 84 } },
  { name: "box-wide", src: [PROVIDED, "box-sachet-wide-dark.jpg"], widths: [640, 1080] },
  { name: "box-closeup", src: [PROVIDED, "box-sachet-closeup-dark-bright.jpg"], widths: [640, 1080] },
  { name: "box-angle", src: [PROVIDED, "box-angle-satin.jpg"], widths: [640, 1080] },
  { name: "boxes-stack", src: [PROVIDED, "boxes-stack-white.jpg"], widths: [540, 1080] },
  // client's HD renders on white (1264 px): photo as is, and the single
  // sachet cut out by scripts/cutout-sachet-hd.py — native resolution, no upscaling
  { name: "sachets-white", src: [PROVIDED, "sachets-five-white-hd.jpg"], widths: [640, 1264] },
  { name: "sachet-hd", src: [GENERATED, "sachet-hd.png"], widths: [216, 432, 862], alpha: true },
  { name: "box-front", src: [GENERATED, "box-front.png"], widths: [212, 424], alpha: true, retina: true },
  // official logo, extracted without retouching by scripts/extract-logo.py
  // from assets-src/provided/logo-kingsman-officiel.jpg
  { name: "logo", src: [GENERATED, "logo-full.png"], widths: [137, 273, 420], alpha: true },
  { name: "crest", src: [GENERATED, "logo-mark.png"], widths: [57, 113, 226], alpha: true, stable: true },
];

// product photos are small JPEGs already: encode gently to avoid adding artefacts
const QUALITY = { avif: 72, webp: 88 };

async function dominantColor(file) {
  const { dominant } = await sharp(file).stats();
  return `#${[dominant.r, dominant.g, dominant.b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

async function build() {
  // every file in /media is generated here: start clean so no stale variant ships
  await fs.rm(OUT, { recursive: true, force: true });
  await fs.mkdir(OUT, { recursive: true });
  const manifest = {};
  let total = 0;
  for (const spec of SPECS) {
    const file = path.join(...spec.src);
    const meta = await sharp(file).metadata();
    const formats = spec.formats ?? ["avif", "webp"];
    // clamp to the native width and drop duplicates; `retina` adds a ×2 variant
    const widths = [...new Set(spec.widths.map((w) => Math.min(w, meta.width)))];
    if (spec.retina) widths.push(meta.width * 2);
    const q = spec.quality ?? QUALITY;
    const hash = crypto.createHash("sha1").update(await fs.readFile(file)).update(JSON.stringify([widths, q])).digest("hex").slice(0, 8);
    const base = spec.stable ? spec.name : `${spec.name}-${hash}`;
    const entry = { width: meta.width, height: meta.height, color: await dominantColor(file), srcset: {}, fallback: "" };
    for (const fmt of formats) {
      const parts = [];
      for (const w of widths) {
        const out = `${base}-${w}.${fmt}`;
        const up = w > meta.width;
        let pipe = sharp(file).resize({ width: w, kernel: "lanczos3", withoutEnlargement: !up });
        if (up) pipe = pipe.sharpen({ sigma: 0.8, m1: 0.6, m2: 1.4 });
        pipe = fmt === "avif" ? pipe.avif({ quality: q.avif, effort: 6 }) : pipe.webp({ quality: q.webp, alphaQuality: 92, effort: 6 });
        const info = await pipe.toFile(path.join(OUT, out));
        total += info.size;
        parts.push(`/media/${out} ${w}w`);
      }
      entry.srcset[fmt] = parts.join(", ");
    }
    const largest = Math.max(...widths);
    entry.fallback = `/media/${base}-${largest}.webp`;
    manifest[spec.name] = entry;
  }

  // Open Graph image: wide box shot cropped to 1.91:1 at native resolution.
  const og = await sharp(path.join(PROVIDED, "box-sachet-wide-dark.jpg"))
    .extract({ left: 0, top: 76, width: 1080, height: 566 })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(ROOT, "public", "og-kingsman.jpg"));
  total += og.size;

  // Icons: crest on night background, never upscaled.
  const crest = path.join(GENERATED, "logo-mark.png");
  for (const [size, name] of [[180, "apple-icon.png"], [64, "icon.png"]]) {
    const inner = Math.round(size * 0.74);
    const c = await sharp(crest).resize({ height: inner, width: inner, fit: "inside", withoutEnlargement: true }).toBuffer();
    await sharp({ create: { width: size, height: size, channels: 4, background: "#0B0A09" } })
      .composite([{ input: c, gravity: "center" }])
      .png()
      .toFile(path.join(ROOT, "src", "app", name));
  }

  const body =
    "// Generated by scripts/build-images.mjs — do not edit by hand.\n" +
    "export type MediaName = " + Object.keys(manifest).map((k) => JSON.stringify(k)).join(" | ") + ";\n\n" +
    "export type MediaEntry = { width: number; height: number; color: string; srcset: { avif?: string; webp?: string }; fallback: string };\n\n" +
    "export const media: Record<MediaName, MediaEntry> = " + JSON.stringify(manifest, null, 2) + ";\n";
  await fs.writeFile(MANIFEST, body);
  console.log(`images: ${Object.keys(manifest).length} sources, ${(total / 1024).toFixed(0)} KB written`);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
