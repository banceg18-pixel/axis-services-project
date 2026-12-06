// Étape C — text style presets per breakpoint from Framer CSS → reference/framer/text-presets.json
import fs from 'node:fs';
import postcss from 'postcss';
function rules(css) { // flat list of {media, sel, body}
  const out = []; postcss.parse(css).walkRules(r => { const p = r.parent; out.push({ media: p.type === 'atrule' ? '@media ' + p.params : '', sel: r.selector, body: r.nodes.map(d => d.prop + ':' + d.value).join(';') }); }); return out;
}
const presets = {}, usage = {};
for (const f of fs.readdirSync('reference/css')) {
  const css = fs.readFileSync('reference/css/' + f, 'utf8');
  for (const r of rules(css)) { const m = r.sel.match(/\.framer-styles-preset-(\w+):not\(\.rich-text-wrapper\)/); if (!m) continue;
    const props = Object.fromEntries([...r.body.matchAll(/--framer-([\w-]+):([^;]+)/g)].map(x => [x[1], x[2].trim()]));
    const bp = /max-width:\s*809/.test(r.media) ? 'phone' : /max-width:\s*1199/.test(r.media) ? 'tablet' : r.media ? r.media : 'desktop';
    presets[m[1]] ??= {}; presets[m[1]][bp] = { 'font-family': props['font-family'], size: props['font-size'], weight: props['font-weight'], lh: props['line-height'], ls: props['letter-spacing'], transform: props['text-transform'], color: props['text-color'], align: props['text-alignment'], features: props['font-open-type-features'], pad: props['text-background-padding'] };
    (usage[m[1]] ??= new Set()).add(f.replace('.css', '')); }
}
for (const k in presets) presets[k].pages = [...usage[k]];
fs.writeFileSync('reference/framer/text-presets.json', JSON.stringify(presets, null, 1));
for (const [k, v] of Object.entries(presets)) console.log(k, v.desktop?.['font-family']?.slice(0, 12), ['desktop', 'tablet', 'phone'].map(b => v[b] ? `${v[b].size}/${v[b].lh}` : '-').join(' '), v.desktop?.transform, v.desktop?.color?.slice(-8));
export { rules };
