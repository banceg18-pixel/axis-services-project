// Brand visuals for La Boulangerie de Paris → brand/build/*.png + brand/asset-names.json (merged by optimize-images.mjs).
// For every image slot: brand/photos/<slot>.(jpg|jpeg|png|webp) if present (Gemini photos, see docs/IMAGES-PROMPTS.md),
// otherwise an on-brand placeholder built from the official illustrations (brand/source/Illustrations).
// Product photos replace the illustrated cards only when ALL products have a photo (no mixed grid).
// usage: node scripts/brand-assets.mjs
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';

const ILL = 'brand/source/Illustrations/Illustrations/', LOGO = 'brand/source/Logotype/Logotype/', PHOTOS = 'brand/photos/', OUT = 'brand/build/';
const C = { navy: '#00314a', gold: '#d4af37', cream: '#fdf6f0', rose: '#f7d1cd', sage: '#a7c7a7', terracotta: '#d9822b' };
fs.mkdirSync(OUT, { recursive: true });
// zip-extracted names may be NFD (accents): resolve 'dir/Name.png' against the real directory entry
const norm = (x) => x.normalize('NFC').toLowerCase();
const R = (dir, name) => { const f = fs.readdirSync(dir).find((e) => norm(e) === norm(name)); if (!f) throw new Error('missing ' + dir + name); return dir + f; };
const names = {};
const hex = (h) => ({ r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16) });

/** Line art recoloured to `color` (alpha kept), trimmed, fitted in a w×h box. */
async function art(file, color, w, h) {
  const src = sharp(R(ILL, file)).trim();
  const alpha = await src.clone().extractChannel(3).toBuffer();
  const meta = await sharp(alpha).metadata();
  const tinted = await sharp({ create: { width: meta.width, height: meta.height, channels: 3, background: hex(color) } }).joinChannel(alpha).png().toBuffer();
  return sharp(tinted).resize(Math.round(w), Math.round(h), { fit: 'inside' }).png().toBuffer();
}
/** Placeholder: solid brand background + illustrations. items: [file, colour, boxW, boxH, cx, cy] (fractions of the canvas). */
async function compose(slot, W, H, bg, items) {
  const layers = [];
  for (const [file, color, bw, bh, cx, cy, flip] of items) {
    let buf = await art(file, color, bw * W, bh * H);
    if (flip) buf = await sharp(buf).flop().toBuffer();
    const m = await sharp(buf).metadata();
    layers.push({ input: buf, left: Math.round(cx * W - m.width / 2), top: Math.round(cy * H - m.height / 2) });
  }
  await sharp({ create: { width: W, height: H, channels: 3, background: bg } }).composite(layers).png().toFile(OUT + slot.replace('/', '__') + '.png');
  names[OUT + slot.replace('/', '__') + '.png'] = slot;
}
const photoFor = (slot) => ['jpg', 'jpeg', 'png', 'webp'].map((e) => PHOTOS + slot + '.' + e).find((p) => fs.existsSync(p));
/** Photo slot: cover-crop the supplied photo to the slot ratio. */
async function photo(slot, W, H, file) {
  const out = OUT + slot.replace('/', '__') + '.png';
  await sharp(file).rotate().resize(W, H, { fit: 'cover', position: 'attention' }).png().toFile(out);
  names[out] = slot;
}

/** Cut a pastry shot on a light seamless background out to a transparent PNG, keeping a soft natural shadow. */
async function cutout(file) {
  const { data, info } = await sharp(file).rotate().removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, n = w * h;
  // background luminance = median of the border pixels
  const border = [];
  for (let x = 0; x < w; x += 4) for (const y of [0, h - 1]) { const i = (y * w + x) * 3; border.push((data[i] + data[i + 1] + data[i + 2]) / 3); }
  for (let y = 0; y < h; y += 4) for (const x of [0, w - 1]) { const i = (y * w + x) * 3; border.push((data[i] + data[i + 1] + data[i + 2]) / 3); }
  border.sort((a, b) => a - b); const bgL = border[border.length >> 1];
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const out = Buffer.alloc(n * 4);
  for (let p = 0; p < n; p++) {
    const r = data[p * 3], g = data[p * 3 + 1], b = data[p * 3 + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), chroma = mx - mn, dark = bgL - (r + g + b) / 3;
    // pastry = saturated (warm white surface has chroma but low saturation) or clearly darker than the backdrop
    const sat = mx ? chroma / mx : 0;
    const obj = Math.max(ss(0.16, 0.32, sat) * ss(12, 34, chroma), ss(60, 105, dark));
    // soft contact shadow only; ignore the backdrop's gentle vignette
    const shadow = obj < 0.98 ? Math.min(0.3, Math.max(0, dark - 16) / 55 * 0.3) : 0;
    const a = Math.max(obj, shadow);
    // shadow pixels become a warm dark tint so they read as a shadow on any background
    const k = a > 0 ? obj / a : 1;
    out[p * 4] = Math.round(r * k + 58 * (1 - k)); out[p * 4 + 1] = Math.round(g * k + 40 * (1 - k)); out[p * 4 + 2] = Math.round(b * k + 30 * (1 - k));
    out[p * 4 + 3] = Math.round(a * 255);
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } }).trim({ threshold: 1 }).png().toBuffer();
}
/** Transparent square canvas with the cut-out centred (object ≈ `fill` of the side), like the template's floating donuts. */
async function floating(slot, file, side, fill, rotate = 0, flip = false) {
  let buf = await cutout(file);
  if (flip) buf = await sharp(buf).flop().toBuffer();
  if (rotate) buf = await sharp(buf).rotate(rotate, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  buf = await sharp(buf).resize(Math.round(side * fill), Math.round(side * fill), { fit: 'inside' }).png().toBuffer();
  const m = await sharp(buf).metadata(), out = OUT + slot.replace('/', '__') + '.png';
  await sharp({ create: { width: side, height: side, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: buf, left: Math.round((side - m.width) / 2), top: Math.round((side - m.height) / 2) }]).png().toFile(out);
  names[out] = slot;
}
/** Product card: photo cut-out (or line art) centred on Crème artisan, 3:2. */
async function productCard(slot, src, isPhoto) {
  const W = 2148, H = 1432, out = OUT + slot.replace('/', '__') + '.png';
  const buf = isPhoto ? await sharp(await cutout(src)).resize(Math.round(W * 0.62), Math.round(H * 0.72), { fit: 'inside' }).png().toBuffer()
    : await art(src, C.navy, W * 0.5, H * 0.56);
  const m = await sharp(buf).metadata();
  await sharp({ create: { width: W, height: H, channels: 3, background: C.cream } })
    .composite([{ input: buf, left: Math.round((W - m.width) / 2), top: Math.round((H - m.height) / 2 + H * 0.04) }]).png().toFile(out);
  names[out] = slot;
}

// ---- Logo & monogram (official files, untouched shapes; only the published colour variants are used) ----
fs.mkdirSync('public/assets/brand', { recursive: true });
const svg = fs.readFileSync(LOGO + 'SVG/LBP.svg', 'utf8');
fs.writeFileSync('public/assets/brand/logo-marine.svg', svg);
fs.writeFileSync('public/assets/brand/logo-blanc.svg', svg.replace(/#00314a/gi, '#ffffff'));
fs.writeFileSync('public/assets/brand/logo-or.svg', svg.replace(/#00314a/gi, '#d4af37'));
for (const [f, o] of [['LBP_Monogramme - Marine.png', 'monogramme-marine'], ['LBP_Monogramme - Or parisien.png', 'monogramme-or'], ['LBP_Monogramme - Blanc.png', 'monogramme-blanc']])
  await sharp(R(LOGO + 'PNG/', f)).trim().resize({ height: 240 }).webp({ quality: 90 }).toFile(`public/assets/brand/${o}.webp`);
// favicon = monogram on Marine
const mono = await sharp(R(LOGO + 'PNG/', 'LBP_Monogramme - Crème.png')).trim().resize(150, 150, { fit: 'inside' }).toBuffer();
await sharp({ create: { width: 192, height: 192, channels: 3, background: C.navy } }).composite([{ input: mono, gravity: 'center' }]).png().toFile('public/favicon.png');

// ---- Products ----
const PRODUCTS = {
  croissant: 'LBP_Croissant.png', 'pain-au-chocolat': 'LBP_Pain au chocolat.png', 'pain-suisse': 'LBP_Pain suisse strié.png',
  'pain-aux-raisins': 'LBP_Pain au raisin.png', 'brioche-au-sucre': 'LBP_Brioche au sucre.png', 'noeud-cajou': 'LBP_Noeud Cajou.png',
  'baguette-classique': 'LBP_Baguette.png', 'baguette-tradition': 'LBP_Baguette traditionnelle.png', 'paris-brest': 'LBP_Paris Brest.png',
  'tarte-citron': 'LBP_Tartre citron.png', 'cake-marbre': 'LBP_Cake marbré.png', cookie: 'LBP_Cookie.png',
  'cro-dog': 'LBP_Cro-Dog.png', quiche: 'LBP_Quiche.png', friand: 'LBP_Friand.png', 'sandwich-poulet': 'LBP_Sandwich au poulet.png',
};
const prodPhotos = Object.fromEntries(Object.keys(PRODUCTS).map((s) => [s, photoFor('products/' + s)]));
const allPhotos = Object.values(prodPhotos).every(Boolean);
for (const [slug, ill] of Object.entries(PRODUCTS)) await productCard(`products/${slug}-card`, allPhotos ? prodPhotos[slug] : ill, allPhotos);
console.log(allPhotos ? 'product cards: photos' : `product cards: illustrations (${Object.values(prodPhotos).filter(Boolean).length}/16 photos in brand/photos/products/)`);

// ---- Floating pastries (home intro) — user photos ----
const intro = [['home/intro-right', photoFor('home/intro-right') ?? PHOTOS + 'croissant.jpg', 0.78, -8, false],
  ['home/intro-left', photoFor('home/intro-left') ?? PHOTOS + 'pain-au-chocolat.jpg', 0.74, 10, false],
  ['home/intro-top', photoFor('home/intro-top') ?? PHOTOS + 'croissant.jpg', 0.55, 24, true]];
for (const [slot, f, fill, rot, flip] of intro) if (fs.existsSync(f)) await floating(slot, f, 2400, fill, rot, flip);
// loader: round brioche (rotates like the template's donut)
await floating('loader/donut', photoFor('loader/donut') ?? PHOTOS + 'brioche-au-sucre.jpg', 1200, 0.92).catch(async () => {
  const b = await art('LBP_Brioche au sucre.png', C.navy, 1100, 1100), m = await sharp(b).metadata(), out = OUT + 'loader__donut.png';
  await sharp({ create: { width: 1200, height: 1200, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: b, left: (1200 - m.width) >> 1, top: (1200 - m.height) >> 1 }]).png().toFile(out);
  names[out] = 'loader/donut';
});

// ---- Photo slots (placeholders until brand/photos/<slot> exists) ----
const SLOTS = {
  // text sits in the top ~65 % of the hero: illustrations stay in a low band so they never run under the copy
  'hero/home-hero': [3840, 2160, C.navy, [['LBP_Illustration pain 2.png', C.cream, 0.12, 0.24, 0.2, 0.86], ['LBP_Illustration Viennoiserie 1.png', C.cream, 0.12, 0.24, 0.5, 0.86], ['LBP_Illustration Patisserie.png', C.cream, 0.12, 0.24, 0.8, 0.86]]],
  'home/about': [1340, 1674, C.gold, [['LBP_Illustration Standard.png', C.navy, 0.72, 0.7, 0.5, 0.52]]],
  'home/featured-title': [560, 448, C.navy, [['LBP_Croissant.png', C.gold, 0.7, 0.6, 0.5, 0.5]]],
  'home/quote-1': [1665, 2082, C.gold, [['LBP_Illustration Viennoiserie 2.png', C.navy, 0.74, 0.62, 0.5, 0.54]]],
  'home/quote-2': [1665, 2082, C.cream, [['LBP_Illustration Pain 1.png', C.navy, 0.7, 0.7, 0.5, 0.52]]],
  'home/quote-3': [3045, 1713, C.gold, [['LBP_Illustration Cake.png', C.navy, 0.4, 0.74, 0.5, 0.52]]],
  'home/cta': [3840, 2160, C.navy, [
    ['LBP_Croissant.png', C.gold, 0.14, 0.2, 0.1, 0.2], ['LBP_Baguette.png', C.gold, 0.16, 0.24, 0.9, 0.2], ['LBP_Paris Brest.png', C.gold, 0.13, 0.2, 0.1, 0.8],
    ['LBP_Pain au chocolat.png', C.gold, 0.13, 0.2, 0.9, 0.8], ['LBP_Cookie.png', C.gold, 0.08, 0.12, 0.28, 0.1], ['LBP_Brioche au sucre.png', C.gold, 0.08, 0.13, 0.72, 0.9]]],
  'about/hero': [1110, 1386, C.navy, [['LBP_Illustration Pain 3.png', C.cream, 0.7, 0.72, 0.5, 0.52]]],
  'about/banner': [4320, 2430, C.gold, [['LBP_Illustration Pain 1.png', C.navy, 0.2, 0.62, 0.22, 0.55], ['LBP_Illustration Standard.png', C.navy, 0.22, 0.66, 0.5, 0.55], ['LBP_Illustration Cake.png', C.navy, 0.24, 0.5, 0.79, 0.56]]],
  'about/quality-1': [1147, 1372, C.cream, [['LBP_Baguette traditionnelle.png', C.navy, 0.62, 0.62, 0.5, 0.5]]],
  'about/quality-2': [1024, 1535, C.navy, [['LBP_Pain au raisin.png', C.cream, 0.66, 0.5, 0.5, 0.5]]],
  'about/quality-3': [1254, 1254, C.gold, [['LBP_Paris Brest.png', C.navy, 0.64, 0.6, 0.5, 0.5]]],
  'about/quality-4': [1087, 1446, C.cream, [['LBP_Illustration Viennoiserie 2.png', C.navy, 0.72, 0.6, 0.5, 0.54]]],
  'team/chef-boulanger': [1320, 1320, C.cream, [['LBP_Illustration Pain 3.png', C.navy, 0.6, 0.7, 0.5, 0.52]]],
  'team/cheffe-patissiere': [1320, 1320, C.cream, [['LBP_Illustration Patisserie.png', C.navy, 0.6, 0.7, 0.5, 0.52]]],
  'team/responsable-boutique': [1320, 1320, C.cream, [['LBP_Illustration Viennoiserie 2.png', C.navy, 0.66, 0.66, 0.5, 0.52]]],
  'team/tourier': [1320, 1320, C.cream, [['LBP_Illustration Viennoiserie 1.png', C.navy, 0.6, 0.7, 0.5, 0.52]]],
};
for (const [slot, [W, H, bg, items]] of Object.entries(SLOTS)) {
  const p = photoFor(slot);
  if (p) await photo(slot, W, H, p); else await compose(slot, W, H, bg, items);
}
// signature (about hero) = gold monogram on transparent
{
  const out = OUT + 'about__signature.png';
  const m = await sharp(R(LOGO + 'PNG/', 'LBP_Monogramme - Or parisien.png')).trim().resize(380, 380, { fit: 'inside' }).toBuffer(), mm = await sharp(m).metadata();
  await sharp({ create: { width: 832, height: 468, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: m, left: (832 - mm.width) >> 1, top: (468 - mm.height) >> 1 }]).png().toFile(out);
  names[out] = 'about/signature';
}
fs.writeFileSync('brand/asset-names.json', JSON.stringify(names, null, 1));
console.log(Object.keys(names).length, 'brand images →', OUT);
