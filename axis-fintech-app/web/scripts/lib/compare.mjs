// Pixel / geometry / text comparisons (MISSION §8 step 5).
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

function pad(png, w, h) {
  if (png.width === w && png.height === h) return png;
  const out = new PNG({ width: w, height: h });
  out.data.fill(0);
  PNG.bitblt(png, out, 0, 0, Math.min(png.width, w), Math.min(png.height, h), 0, 0);
  return out;
}

/** Returns {ratio, diffPixels, total, heightDelta}; writes original|clone|diff strip if `out` given. */
export function comparePng(fileA, fileB, out, { threshold = 0.1, masks = [] } = {}) {
  let a = PNG.sync.read(fs.readFileSync(fileA));
  let b = PNG.sync.read(fs.readFileSync(fileB));
  const w = Math.max(a.width, b.width), h = Math.max(a.height, b.height);
  a = pad(a, w, h); b = pad(b, w, h);
  for (const m of masks) for (const img of [a, b]) for (let y = m.y; y < m.y + m.h && y < h; y++)
    for (let x = m.x; x < m.x + m.w && x < w; x++) img.data.fill(0, (y * w + x) * 4, (y * w + x) * 4 + 4);
  const diff = new PNG({ width: w, height: h });
  const n = pixelmatch(a.data, b.data, diff.data, w, h, { threshold });
  if (out) {
    const strip = new PNG({ width: w * 3, height: h });
    PNG.bitblt(a, strip, 0, 0, w, h, 0, 0);
    PNG.bitblt(b, strip, 0, 0, w, h, w, 0);
    PNG.bitblt(diff, strip, 0, 0, w, h, w * 2, 0);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, PNG.sync.write(strip));
  }
  const ha = PNG.sync.read(fs.readFileSync(fileA)).height, hb = PNG.sync.read(fs.readFileSync(fileB)).height;
  return { ratio: n / (w * h), diffPixels: n, total: w * h, heightDelta: hb - ha };
}

/** Compare two ordered text lists (spaces normalised). */
export function compareTexts(a, b) {
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const A = a.map(norm), B = b.map(norm);
  const diffs = [];
  for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) diffs.push({ i, original: A[i], clone: B[i] });
  return diffs;
}
