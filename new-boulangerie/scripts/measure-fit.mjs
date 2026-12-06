// Measure Framer-style "fit text" viewBoxes for the brand fonts.
// usage: node scripts/measure-fit.mjs '<json>'  where json = [{ "id": "...", "text": "line1\nline2", "font": "display|body", "size": 120, "lineHeight": 1.25, "align": "left|justify" }]
// Prints { id: { viewBox: "0 0 W H", size } } — W = widest line (ceil), H = lines × size × lineHeight (ceil).
// Needs the static server on :3000 (fonts served from /assets/fonts).
import { chromium } from 'playwright';
const items = JSON.parse(process.argv[2] || '[]');
const b = await chromium.launch(); const p = await b.newPage();
await p.goto('http://localhost:3000/'); await p.evaluate(() => document.fonts.ready);
const out = await p.evaluate(async (items) => {
  const fam = { display: '"Geographica Script"', body: '"Champagne Limousines"' };
  const res = {};
  for (const it of items) {
    await document.fonts.load(`400 ${it.size}px ${fam[it.font || 'display']}`);
    const lines = it.text.split('\n');
    let w = 0;
    for (const l of lines) {
      const s = document.createElement('span');
      s.style.cssText = `position:absolute;white-space:pre;font-family:${fam[it.font || 'display']};font-size:${it.size}px;font-weight:${it.weight || 400};text-transform:${it.transform || 'none'};letter-spacing:${it.letterSpacing || 'normal'}`;
      s.textContent = l; document.body.appendChild(s);
      w = Math.max(w, s.getBoundingClientRect().width); s.remove();
    }
    res[it.id] = { viewBox: `0 0 ${Math.ceil(w)} ${Math.ceil(lines.length * it.size * (it.lineHeight || 1.25))}`, size: it.size };
  }
  return res;
}, items);
console.log(JSON.stringify(out, null, 1));
await b.close();
