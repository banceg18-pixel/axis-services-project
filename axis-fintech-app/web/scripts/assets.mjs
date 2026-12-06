// Étape H: download every asset referenced by the extracted pages/CSS (full-res originals) and write the manifest.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const urls = JSON.parse(fs.readFileSync(path.join(ROOT, 'reference/framer/asset-urls.json'), 'utf8'));
const pagesDir = path.join(ROOT, 'src/generated/pages');
const pages = fs.readdirSync(pagesDir).map((f) => [f, fs.readFileSync(path.join(pagesDir, f), 'utf8')]);
const css = fs.readFileSync(path.join(ROOT, 'src/styles/framer.css'), 'utf8');

const manifest = [];
const entries = Object.entries(urls);
let i = 0;
async function worker() {
  while (i < entries.length) {
    const [url, local] = entries[i++];
    const file = path.join(ROOT, 'public', local);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    if (!fs.existsSync(file)) {
      const res = await fetch(url);
      if (!res.ok) { console.log('FAIL', res.status, url); continue; }
      fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    }
    let width, height;
    if (/\.(png|jpe?g|webp|avif|gif|svg)$/i.test(file)) {
      try { ({ width, height } = await sharp(file).metadata()); } catch {}
    }
    const usages = pages.filter(([, s]) => s.includes(local)).map(([f]) => f.replace('.json', ''));
    if (css.includes(local)) usages.push('framer.css');
    manifest.push({ url, local, width, height, bytes: fs.statSync(file).size, usages });
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
manifest.sort((a, b) => a.local.localeCompare(b.local));
fs.writeFileSync(path.join(ROOT, 'public/assets/manifest.json'), JSON.stringify(manifest, null, 1));
console.log(`assets ${manifest.length}/${entries.length}, ${(manifest.reduce((s, m) => s + m.bytes, 0) / 1e6).toFixed(1)} MB`);
