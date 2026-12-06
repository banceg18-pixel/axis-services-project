// Phase 7 — compare reference vs clone captures. usage: node scripts/compare.mjs [pages] [widths]
// Inputs: reference/{screenshots,geometry}/<page>/<w>.*, compare/_clone/{screenshots,geometry}/<page>/<w>.*, reference/sections.json
// Outputs: compare/<page>/<w>/<section>.png (original | clone | diff), compare/report.md, compare/report.json
import fs from 'node:fs';
import sharp from 'sharp';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { WIDTHS_A, PAGES } from './lib.mjs';

const pages = process.argv[2] ? process.argv[2].split(',') : Object.keys(PAGES);
const widths = process.argv[3] ? process.argv[3].split(',').map(Number) : WIDTHS_A;
const SECTIONS = JSON.parse(fs.readFileSync('reference/sections.json'));
const TH = { diff: 3, height: 4, geo: 4 };
const load = (p) => JSON.parse(fs.readFileSync(p));
const norm = (t) => (t || '').toLowerCase().replace(/\s+/g, ' ').trim();

async function raw(p, y, w, h) {
  const { data } = await sharp(p).extract({ left: 0, top: y, width: w, height: h }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return data;
}
// Continuously moving zones (tickers/marquees): rects taken from both geometries, painted magenta on both images.
function maskRects(geo, names) {
  return geo.filter((e) => names.some((n) => e.name === n || e.section === n || e.mask === n)).map((e) => e.rect);
}
function paint(buf, W, h, rects, y0) {
  for (const r of rects) {
    const top = Math.max(0, Math.round(r[1] - y0)), bot = Math.min(h, Math.round(r[1] + r[3] - y0));
    const l = Math.max(0, Math.round(r[0])), rt = Math.min(W, Math.round(r[0] + r[2]));
    for (let y = top; y < bot; y++) for (let x = l; x < rt; x++) { const i = (y * W + x) * 4; buf[i] = 255; buf[i + 1] = 0; buf[i + 2] = 255; buf[i + 3] = 255; }
  }
}
async function cmp(R, C, ry, rh, cy, ch, W, rMask, cMask, outPng) {
  const h = Math.min(rh, ch);
  if (h < 1) return { diff: 100, h: 0 };
  const a = await raw(R, ry, W, h), b = await raw(C, cy, W, h);
  paint(a, W, h, rMask, ry); paint(b, W, h, cMask, cy);
  const d = new PNG({ width: W, height: h });
  const n = pixelmatch(a, b, d.data, W, h, { threshold: 0.1 });
  if (outPng) {
    const S = W > 800 ? 0.5 : 1, sw = Math.round(W * S), sh = Math.max(1, Math.round(h * S));
    const mk = (buf) => sharp(buf, { raw: { width: W, height: h, channels: 4 } }).resize(sw, sh).png().toBuffer();
    await sharp({ create: { width: sw * 3 + 20, height: sh, channels: 4, background: '#000' } })
      .composite([{ input: await mk(a), left: 0, top: 0 }, { input: await mk(b), left: sw + 10, top: 0 }, { input: await mk(d.data), left: 2 * sw + 20, top: 0 }])
      .png().toFile(outPng);
  }
  return { diff: +((100 * n) / (W * h)).toFixed(2), h };
}
// Elements matched by tag+text; rects relative to section top.
// Elements inside masked (continuously moving) zones are skipped.
const inside = (e, rects) => rects.some((m) => e.rect[1] >= m[1] && e.rect[1] < m[1] + m[3]);
function geoDiff(rg, cg, y0r, y1r, y0c, y1c, rMask = [], cMask = []) {
  const key = (e) => (e.text ? `${e.tag === 'H1' || e.tag === 'H2' || e.tag === 'H3' || e.tag === 'H4' ? 'H' : e.tag}:${norm(e.text)}` : null);
  const inR = rg.filter((e) => e.rect[1] >= y0r && e.rect[1] < y1r && key(e) && !inside(e, rMask));
  const inC = cg.filter((e) => e.rect[1] >= y0c && e.rect[1] < y1c && key(e) && !inside(e, cMask));
  const used = new Set(), out = [];
  for (const r of inR) {
    const c = inC.find((c) => !used.has(c) && key(c) === key(r)) || inC.find((c) => !used.has(c) && norm(c.text) === norm(r.text));
    if (!c) { out.push({ el: key(r).slice(0, 60), missing: true }); continue; }
    used.add(c);
    const dx = +(c.rect[0] - r.rect[0]).toFixed(1), dy = +((c.rect[1] - y0c) - (r.rect[1] - y0r)).toFixed(1);
    const dw = +(c.rect[2] - r.rect[2]).toFixed(1), dh = +(c.rect[3] - r.rect[3]).toFixed(1);
    const fam = (v) => (v || '').split(',')[0].replace(/"/g, '').trim();
    const st = ['font-family', 'color', 'font-size'].filter((k) => (k === 'font-family' ? fam(r.style[k]) !== fam(c.style[k]) : r.style[k] !== c.style[k]));
    if ([dx, dy, dw, dh].some((v) => Math.abs(v) > TH.geo) || st.length) out.push({ el: key(r).slice(0, 60), dx, dy, dw, dh, style: st.map((k) => `${k}: ${r.style[k]} → ${c.style[k]}`) });
  }
  return out;
}

const rows = [];
for (const p of pages) for (const w of widths) {
  const R = `reference/screenshots/${p}/${w}.png`, C = `compare/_clone/screenshots/${p}/${w}.png`;
  if (!fs.existsSync(R) || !fs.existsSync(C)) { rows.push({ page: p, w, section: 'FULL', status: 'MISSING' }); continue; }
  const rg = load(`reference/geometry/${p}/${w}.json`), cg = load(`compare/_clone/geometry/${p}/${w}.json`);
  const rm = await sharp(R).metadata(), cm = await sharp(C).metadata();
  fs.mkdirSync(`compare/${p}/${w}`, { recursive: true });
  const conf = SECTIONS[p] || {}, masks = conf._masks || [];
  const rMask = maskRects(rg, masks), cMask = maskRects(cg, masks);
  const full = await cmp(R, C, 0, rm.height, 0, cm.height, w, rMask, cMask, `compare/${p}/${w}/_full.png`);
  const dH = cm.height - rm.height;
  rows.push({ page: p, w, section: 'FULL', diff: full.diff, dH, dHpct: +((100 * dH) / rm.height).toFixed(2), status: full.diff <= TH.diff && Math.abs(dH) <= rm.height * 0.01 ? 'OK' : 'KO' });
  for (const [sec, refName] of Object.entries(conf)) {
    if (sec.startsWith('_')) continue;
    const rr = rg.find((e) => e.name === refName), cc = cg.find((e) => e.section === sec);
    if (!rr || !cc) { rows.push({ page: p, w, section: sec, status: 'MISSING', note: !rr ? 'ref' : 'clone' }); continue; }
    const [ry, rh, cy, ch] = [rr.rect[1], rr.rect[3], cc.rect[1], cc.rect[3]].map(Math.round);
    const res = await cmp(R, C, ry, Math.min(rh, rm.height - ry), cy, Math.min(ch, cm.height - cy), w, rMask, cMask, `compare/${p}/${w}/${sec}.png`);
    const geo = geoDiff(rg, cg, ry, ry + rh, cy, cy + ch, rMask, cMask);
    rows.push({ page: p, w, section: sec, diff: res.diff, dH: ch - rh, geo: geo.length, geoList: geo.slice(0, 20), status: res.diff <= TH.diff && Math.abs(ch - rh) <= TH.height && !geo.length ? 'OK' : 'KO' });
  }
  console.log(p, w, rows.filter((r) => r.page === p && r.w === w).map((r) => `${r.section}:${r.diff ?? '-'}%${r.dH !== undefined ? ' dH' + r.dH : ''}${r.geo ? ' g' + r.geo : ''} ${r.status}`).join(' | '));
}

// Merge with previous rows for pages/widths not re-run this time
let prev = [];
try { prev = load('compare/report.json'); } catch {}
const all = prev.filter((r) => !(pages.includes(r.page) && widths.includes(r.w))).concat(rows);
fs.writeFileSync('compare/report.json', JSON.stringify(all, null, 1));
let md = `# Rapport de comparaison\n\nSeuils : diff ≤ ${TH.diff} % (zones animées masquées), écart de hauteur par section ≤ ${TH.height} px, pleine page ±1 %, géométrie ≤ ${TH.geo} px.\nGénéré par \`npm run compare\` (${new Date().toISOString()}). Images : original | clone | diff.\n\n| Page | Largeur | Section | Diff % | Δ hauteur | Écarts géo | Statut | Image |\n|---|---|---|---|---|---|---|---|\n`;
for (const r of all) md += `| ${r.page} | ${r.w} | ${r.section} | ${r.diff ?? '-'} | ${r.dH ?? '-'}${r.dHpct !== undefined ? ` (${r.dHpct}%)` : ''} | ${r.geo ?? '-'} | ${r.status}${r.note ? ' ' + r.note : ''} | ${r.status === 'MISSING' ? '' : `[png](${r.page}/${r.w}/${r.section === 'FULL' ? '_full' : r.section}.png)`} |\n`;
const ok = all.filter((r) => r.status === 'OK').length;
md += `\n**${ok}/${all.length} OK**\n\n## Détail des écarts géométriques\n`;
for (const r of all.filter((r) => r.geoList?.length)) md += `\n### ${r.page} ${r.w} ${r.section}\n` + r.geoList.map((g) => `- ${g.el}${g.missing ? ' — absent du clone' : ` Δx ${g.dx} Δy ${g.dy} Δw ${g.dw} Δh ${g.dh}`}${g.style?.length ? ' — ' + g.style.join('; ') : ''}`).join('\n') + '\n';
fs.writeFileSync('compare/report.md', md);
console.log(`${ok}/${all.length} OK`);
