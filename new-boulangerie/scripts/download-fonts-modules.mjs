// Download fonts to public/assets/fonts and Framer page modules to reference/framer/js (read-only analysis)
import fs from 'node:fs';
const fonts = JSON.parse(fs.readFileSync('reference/framer/fonts.json')), mods = JSON.parse(fs.readFileSync('reference/framer/modules.json'));
fs.mkdirSync('public/assets/fonts', { recursive: true }); fs.mkdirSync('reference/framer/js', { recursive: true });
const get = async (u, p) => { if (fs.existsSync(p)) return; const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); fs.writeFileSync(p, Buffer.from(await r.arrayBuffer())); };
const map = [];
for (const f of fonts) if (f.url) {
  const fam = f.family.replace(/"/g, '').toLowerCase(), sub = (f.url.match(/([\w-]+)\.woff2$/) || [])[1].slice(0, 8);
  const local = `public/assets/fonts/${fam}-${f.weight}-${sub}.woff2`; await get(f.url, local); map.push({ ...f, local });
}
fs.writeFileSync('reference/framer/fonts-local.json', JSON.stringify(map, null, 2));
for (const m of mods) await get(m, 'reference/framer/js/' + m.split('/').pop());
console.log('fonts', map.length, 'modules', mods.length);
