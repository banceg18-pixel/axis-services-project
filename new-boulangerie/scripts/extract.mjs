// Étapes B/C/F(partial)/G(list) — parse raw HTML into css, tokens, fonts, modules, asset URLs
import fs from 'node:fs'; import path from 'node:path';
const H = 'reference/html', out = (p, d) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, typeof d === 'string' ? d : JSON.stringify(d, null, 2)); };
const files = fs.readdirSync(H).filter(f => f.endsWith('.html'));
const tokens = {}, fonts = new Map(), modules = new Set(), assets = new Map(), searchIdx = new Set(), meta = {};
for (const f of files) {
  const html = fs.readFileSync(path.join(H, f), 'utf8'), page = f.replace('.html', '');
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
  out(`reference/css/${page}.css`, css);
  for (const m of css.matchAll(/(--token-[\w-]+)\s*:\s*([^;}]+)/g)) tokens[m[1]] = m[2].trim();
  for (const m of css.matchAll(/@font-face\s*\{([^}]*)\}/g)) {
    const b = m[1], g = k => (b.match(new RegExp(k + '\s*:\s*([^;]+)')) || [])[1]?.trim();
    const url = (b.match(/url\(([^)]+)\)/) || [])[1]?.replace(/["']/g, '');
    fonts.set(url + g('font-family') + g('font-weight') + g('unicode-range'), { family: g('font-family'), weight: g('font-weight'), style: g('font-style'), display: g('font-display'), unicodeRange: g('unicode-range'), url });
  }
  for (const m of html.matchAll(/https:\/\/framerusercontent\.com\/sites\/[^"'\s)]+\.mjs/g)) modules.add(m[0]);
  for (const m of html.matchAll(/https:\/\/framerusercontent\.com\/(images|assets)\/[^"'\s)?,]+/g)) {
    const a = assets.get(m[0]) || new Set(); a.add(page); assets.set(m[0], a);
  }
  for (const m of html.matchAll(/framer-search-index" content="([^"]+)"/g)) searchIdx.add(m[1]);
  const g = re => (html.match(re) || [])[1];
  meta[page] = { title: g(/<title>([^<]*)<\/title>/), description: g(/<meta name="description" content="([^"]*)"/), ogImage: g(/<meta property="og:image" content="([^"]*)"/), favicon: g(/<link[^>]+rel="icon"[^>]+href="([^"]+)"/) };
}
out('reference/framer/tokens.json', tokens);
out('reference/framer/fonts.json', [...fonts.values()]);
out('reference/framer/modules.json', [...modules]);
out('reference/framer/assets.json', Object.fromEntries([...assets].map(([k, v]) => [k, [...v]])));
out('reference/framer/meta.json', meta);
out('reference/framer/search-index-urls.json', [...searchIdx]);
console.log({ tokens: Object.keys(tokens).length, fonts: fonts.size, modules: modules.size, assets: assets.size, searchIdx: searchIdx.size });
