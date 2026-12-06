// Étape F — dump every transition-like literal from Framer modules, with component displayName context
import fs from 'node:fs';
const dir = 'reference/framer/js', out = [];
for (const f of fs.readdirSync(dir)) {
  const s = fs.readFileSync(`${dir}/${f}`, 'utf8');
  const names = [...s.matchAll(/(\w+)\.displayName=`([^`]+)`/g)].map(m => ({ i: m.index, n: m[2] }));
  if (!names.length) continue;
  const re = /(\w+)=\{[^{}]*?(?:\{[^{}]*\}[^{}]*?)*?(?:duration|stiffness|damping|ease|delay|speed|repeat)[^{}]*?(?:\{[^{}]*\}[^{}]*?)*\}/g;
  for (const m of s.matchAll(re)) { if (m[0].length > 400) continue; const comp = names.find(n => n.i > m.index)?.n || names.at(-1).n; out.push({ file: f, component: comp, snippet: m[0] }); }
}
fs.writeFileSync('reference/framer/animations-raw.json', JSON.stringify(out, null, 1));
const byComp = {}; for (const o of out) byComp[o.component] = (byComp[o.component] || 0) + 1; console.log(byComp);
