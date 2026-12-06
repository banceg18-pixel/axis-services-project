// Builds every favicon file from the master SVG (public/icons/app-icon.svg —
// the rounded navy tile with the gold "J").
//
//   node scripts/generate-favicon.mjs
//
// Next.js's App Router picks up special filenames under src/app/ automatically
// (no <link> tags to write by hand): favicon.ico, icon.png, apple-icon.png.
// To change the icon: replace public/icons/app-icon.svg, then run this again.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC_SVG = path.join(ROOT, "public/icons/app-icon.svg");

// The source canvas (0 0 100 152) has 16px of empty space above and below the
// actual rounded tile (y 16..136) — crop to the tile itself so the favicon
// isn't mostly blank margin at 16×16.
const raw = readFileSync(SRC_SVG, "utf8");
const cropped = raw.replace(/viewBox="0 0 100 152"/, 'viewBox="0 16 100 120"');
const svgBuffer = Buffer.from(cropped);

/** A minimal single-image ICO container wrapping a PNG — supported by every
 *  browser and OS since Vista; avoids pulling in an extra dependency. */
function pngToIco(png, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // one image

  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0); // width (0 = 256)
  entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
  entry.writeUInt8(0, 2); // palette
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // colour planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(png.length, 8); // image size
  entry.writeUInt32LE(6 + 16, 12); // offset

  return Buffer.concat([header, entry, png]);
}

async function png(size) {
  return sharp(svgBuffer, { density: 384 }).resize(size, size).png().toBuffer();
}

mkdirSync(path.join(ROOT, "src/app"), { recursive: true });

const icon32 = await png(32);
writeFileSync(path.join(ROOT, "src/app/icon.png"), await png(64));
writeFileSync(path.join(ROOT, "src/app/apple-icon.png"), await png(180));
writeFileSync(path.join(ROOT, "src/app/favicon.ico"), pngToIco(icon32, 32));

// Kept for anything that still links the old public/icons/ paths directly.
writeFileSync(path.join(ROOT, "public/icons/favicon-16x16.png"), await png(16));
writeFileSync(path.join(ROOT, "public/icons/favicon-32x32.png"), await png(32));
writeFileSync(path.join(ROOT, "public/icons/apple-touch-icon.png"), await png(180));
writeFileSync(path.join(ROOT, "public/icons/favicon.ico"), pngToIco(icon32, 32));

console.log("favicon prêt : src/app/{icon.png,apple-icon.png,favicon.ico} + public/icons/*");
