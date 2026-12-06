// Derives every logo file from the master SVG.
//
//   node scripts/generate-logo.mjs
//
// The master is public/logo/maison-joubert.svg (the logo as designed). From it
// this script builds:
//   maison-joubert-white.svg   the same logo for dark backgrounds (footer)
//   maison-joubert.png         raster copy for e-mails and PDF (they cannot use SVG)
//   maison-joubert-white.png   raster copy of the white version
//
// To change the logo: replace maison-joubert.svg, then run this script again.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const DIR = path.join(process.cwd(), "public", "logo");
const master = readFileSync(path.join(DIR, "maison-joubert.svg"), "utf8");

// Colour of each part on a light background → its counterpart on a dark one.
const DARK_BACKGROUND = {
  "#1F3352": "#FFFFFF", // navy "joubert" and the underline → white
  "#8F7538": "#E6D9B0", // gold "maison" → light champagne
};

let white = master;
for (const [from, to] of Object.entries(DARK_BACKGROUND)) {
  white = white.replace(new RegExp(from, "gi"), to);
}
writeFileSync(path.join(DIR, "maison-joubert-white.svg"), white);

for (const [file, svg] of [
  ["maison-joubert.png", master],
  ["maison-joubert-white.png", white],
]) {
  await sharp(Buffer.from(svg), { density: 300 })
    .resize({ width: 1200 })
    .png()
    .toFile(path.join(DIR, file));
}

const [, , w, h] = (master.match(/viewBox="([\d.\s-]+)"/)?.[1] ?? "0 0 0 0").split(/\s+/).map(Number);
console.log(`logo prêt (${w}×${h}, ratio ${(w / h).toFixed(2)}) : SVG + version blanche + 2 PNG dans public/logo/`);
