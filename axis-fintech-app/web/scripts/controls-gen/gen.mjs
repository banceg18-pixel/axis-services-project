// Generates variant specs from prettified Framer bundles. usage: node gen.mjs > specs.json
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire('C:/Users/Chris/Desktop/Axis Fintech app/web/package.json');
const acorn = require('acorn');
const DIR = 'C:/Users/Chris/Desktop/Axis Fintech app/web/reference/framer-code/extracted/';
const JOBS = [
  ['Button', 'toplevel-deps', 1833, 2497], ['NavLink', 'toplevel-deps', 1207, 1766], ['SubmitButton', 'toplevel-deps', 3802, 4161],
  ['FilterPill', 'pgngK5a0T', 41, 364], ['MockButton', 'Y9I4KtJ_n', 222, 552], ['FAQItem', 'XPKeZDViS', 135, 474],
  ['SaroCard', 'NKd2GPa3e', 140, 553], ['FeatureNav', 'page-home', 388, 968], ['PhoneCard', 'page-home', 6034, 6272],
  ['ProductFolder', 'page-home', 6278, 7058], ['FeatureCard', 'page-home', 7089, 8866], ['Segmented', 'page-home', 8872, 9358],
  ['TeamCard', 'page-about', 1658, 2177], ['RoleRow', 'page-about', 2183, 2672],
];
const only = process.argv[2];
const cache = {};
const out = {};
for (const [name, file, s, e] of JOBS) {
  if (only && only !== name) continue;
  const src = cache[file] ??= fs.readFileSync(DIR + file + '.pretty.mjs', 'utf8');
  const lines = src.split('\n');
  const startOff = lines.slice(0, s - 1).join('\n').length + 1;
  const endOff = lines.slice(0, e).join('\n').length;
  const seg = src.slice(startOff, endOff);
  const ev = (t) => { try { return Function('"use strict";return (' + t + ')')(); } catch { return { __src: t.replace(/\s+/g, ' ').slice(0, 300) }; } };
  // assignments (X = {...}) inside the segment
  const assigns = {};
  for (const m of seg.matchAll(/\((\w+) = (\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\})\)/g)) assigns[m[1]] = m[2];
  const objs = Object.values(assigns).map(ev).filter(o => o && !o.__src);
  const ids = /^[A-Za-z0-9_]{9}$/;
  const classes = objs.find(o => Object.values(o).length && Object.values(o).every(v => typeof v === 'string' && v.startsWith('framer-v-')));
  const names = objs.find(o => Object.values(o).length && Object.entries(o).every(([k, v]) => typeof v === 'string' && ids.test(v) && !ids.test(k)));
  const gestures = objs.find(o => Object.values(o).length && Object.values(o).every(v => v && typeof v === 'object' && ('hover' in v || 'pressed' in v)));
  const def = (seg.match(/defaultVariant: `(\w+)`/) || [])[1];
  const tr = Object.fromEntries(Object.entries(assigns).map(([k, v]) => [k, ev(v)]).filter(([, v]) => v && (v.type === 'spring' || v.type === 'tween')));
  const ast = acorn.parse(seg, { ecmaVersion: 'latest', sourceType: 'module', allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true });
  const els = [];
  const txt = (n) => seg.slice(n.start, n.end);
  (function w(n, t) {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'ObjectExpression') {
      const keys = Object.fromEntries(n.properties.filter(p => p.key).map(p => [p.key.name ?? p.key.value, p]));
      if (keys.value && keys.children && !keys.className && keys.value.value.type === 'Identifier') t = tr[keys.value.value.name] ?? t;
      if (keys.className) {
        const cls = (txt(keys.className.value).match(/framer-[a-z0-9]+/g) || []).filter(c => !c.startsWith('framer-styles-preset'));
        const rec = { cls: cls[0], name: keys['data-framer-name'] ? ev(txt(keys['data-framer-name'].value)) : undefined, t };
        if (keys.variants) rec.variants = ev(txt(keys.variants.value));
        if (keys.style) rec.style = ev(txt(keys.style.value).replace(/\.\.\.\w+,?/g, ''));
        for (const k of ['whileHover', 'whileTap', 'onTap', 'onMouseEnter', 'animate', 'transformTemplate']) if (keys[k]) rec[k] = txt(keys[k].value).replace(/\s+/g, ' ').slice(0, 200);
        if (rec.cls && !rec.cls.startsWith('framer-styles')) els.push(rec);
      }
    }
    for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && w(x, t)); else if (v && typeof v.type === 'string') w(v, t); }
  })(ast, undefined);
  out[name] = { classes, names, gestures, def, transitions: tr, els };
}
console.log(JSON.stringify(out, null, 1));
