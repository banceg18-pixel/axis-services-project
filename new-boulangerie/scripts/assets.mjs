// Étape G — collect every framerusercontent image/asset URL (raw HTML + rendered DOM + CSS), strip query, download originals once.
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp';
const files = [...fs.readdirSync('reference/html').filter(f => f.endsWith('.html')).map(f => 'reference/html/' + f)];
if (fs.existsSync('reference/dom')) for (const d of fs.readdirSync('reference/dom')) for (const f of fs.readdirSync('reference/dom/' + d)) files.push(`reference/dom/${d}/${f}`);
const urls = new Map();
for (const f of files) {
  const page = f.includes('/dom/') ? f.split('/')[2] : path.basename(f, '.html'), s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/https:\/\/framerusercontent\.com\/(?:images|assets)\/[A-Za-z0-9_-]+\.(?:png|jpe?g|webp|gif|svg|mp4|webm|avif)/g)) {
    if (/\.woff2?$/.test(m[0])) continue; const u = urls.get(m[0]) || new Set(); u.add(page); urls.set(m[0], u);
  }
}
fs.mkdirSync('reference/assets', { recursive: true });
const manifest = [];
for (const [url, pages] of urls) {
  const local = 'reference/assets/' + url.split('/').pop();
  if (!fs.existsSync(local)) { const r = await fetch(url); if (!r.ok) { console.warn('FAIL', url, r.status); continue; } fs.writeFileSync(local, Buffer.from(await r.arrayBuffer())); }
  let meta = {}; try { meta = await sharp(local).metadata(); } catch {}
  manifest.push({ url, original: local, width: meta.width, height: meta.height, bytes: fs.statSync(local).size, pages: [...pages].sort() });
}
fs.writeFileSync('reference/assets-manifest.json', JSON.stringify(manifest, null, 1));
console.log(manifest.length, 'assets', (manifest.reduce((a, m) => a + m.bytes, 0) / 1e6).toFixed(1), 'MB');
