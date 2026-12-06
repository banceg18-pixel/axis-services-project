// Étape J: generates docs/AUDIT.md from what is already on disk (no browser, re-runnable).
// Sources: src/generated/pages/*.json (extracted trees), reference/framer/tokens.json, reference/dom/ (snapshot.mjs),
// src/styles/framer.css, public/assets/manifest.json, docs/{ANIMATIONS,LINKS,COMPOSANTS-CODE}.md, out/.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib/harness.mjs';

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const lines = (p) => (exists(p) ? read(p).split(/\r?\n/) : []);
const PAGES = path.join(ROOT, 'src/generated/pages');
const files = fs.readdirSync(PAGES).filter((f) => f.endsWith('.json')).sort();

// 1. Sections and anchors, in document order, first breakpoint variant only.
const pages = [];
const compCount = {};
for (const f of files) {
  const j = JSON.parse(fs.readFileSync(path.join(PAGES, f), 'utf8'));
  const sections = [], seen = new Set(), comps = new Set();
  (function walk(n) {
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach(walk);
    const a = n.a ?? {}, name = a['data-framer-name'], cls = a.class ?? '';
    if (n.t === 'section' && !seen.has(a.id ?? name)) { seen.add(a.id ?? name); sections.push({ id: a.id, name }); }
    if (name && /-container\b/.test(cls)) comps.add(name);
    (n.c ?? []).forEach(walk);
  })(j.body);
  for (const c of comps) compCount[c] = (compCount[c] ?? 0) + 1;
  const meta = Object.fromEntries((j.meta?.metas ?? []).map((m) => [m.key, m.content]));
  pages.push({ route: j.route, file: f, title: j.meta?.title, description: meta.description, og: meta['og:image'],
    breakpoints: (j.breakpoints ?? []).map((b) => b.mediaQuery).filter((v, i, s) => s.indexOf(v) === i), sections, comps: comps.size });
}

// 2. Text styles per breakpoint, from the captured original DOM.
const domDir = path.join(ROOT, 'reference/dom/original');
const widths = exists('reference/dom/original')
  ? [...new Set(fs.readdirSync(domDir).map((f) => +f.match(/_(\d+)\.json$/)?.[1]).filter(Boolean))].sort((a, b) => b - a) : [];
const typo = {};
for (const w of widths) {
  const agg = new Map();
  for (const f of fs.readdirSync(domDir).filter((n) => n.endsWith(`_${w}.json`))) {
    const j = JSON.parse(fs.readFileSync(path.join(domDir, f), 'utf8'));
    for (const e of Object.values(j.elements)) {
      if (!e.text) continue;
      const s = e.s;
      const k = [s.fontFamily.split(',')[0].replace(/"/g, ''), s.fontSize, s.fontWeight, s.lineHeight, s.letterSpacing, s.textTransform, s.fontFeatureSettings].join(' | ');
      agg.set(k, (agg.get(k) ?? 0) + 1);
    }
  }
  typo[w] = [...agg.entries()].sort((a, b) => b[1] - a[1]);
}

// 3. Grids / max widths, tokens, assets, counts.
const maxw = [...read('src/styles/framer.css').matchAll(/max-width:\s*([^;}]+)/g)].reduce((m, [, v]) => (m[v.trim()] = (m[v.trim()] ?? 0) + 1, m), {});
const tokens = JSON.parse(read('reference/framer/tokens.json'));
const assets = JSON.parse(read('public/assets/manifest.json'));
const anims = lines('docs/ANIMATIONS.md').filter((l) => /^\| A-\d+/.test(l)).length;
const links = lines('docs/LINKS.md').filter((l) => /^\|/.test(l)).length - 2;
const comport = lines('docs/COMPORTEMENTS.md').filter((l) => /^\| C-\d+/.test(l)).length;
const framerCalls = fs.readdirSync(path.join(ROOT, 'out')).filter((f) => f.endsWith('.html'))
  .filter((f) => read(`out/${f}`).includes('framerusercontent')).length;
const fonts = exists('public/assets/fonts') ? fs.readdirSync(path.join(ROOT, 'public/assets/fonts')) : [];

const md = [];
md.push('# AUDIT', '', `Généré par \`scripts/audit.mjs\` le ${new Date().toISOString().slice(0, 10)}. Chaque chiffre vient d'un fichier du dépôt.`, '');
md.push('## 1. Résumé', '',
  `| Élément | Valeur | Source |`, `|---|---|---|`,
  `| Pages extraites | ${pages.length} | src/generated/pages/ |`,
  `| Sections repérées | ${pages.reduce((n, p) => n + p.sections.length, 0)} | arbres extraits (balises \`section\`) |`,
  `| Ancres | ${pages.reduce((n, p) => n + p.sections.filter((s) => s.id).length, 0)} | \`id\` des sections |`,
  `| Composants partagés | ${Object.keys(compCount).length} | conteneurs \`framer-*-container\` nommés |`,
  `| Tokens CSS | ${Object.keys(tokens).length} | reference/framer/tokens.json |`,
  `| Polices auto-hébergées | ${fonts.length} fichiers | public/assets/fonts/ |`,
  `| Assets | ${assets.length} | public/assets/manifest.json |`,
  `| Pages HTML du clone appelant un domaine Framer | ${framerCalls} | grep sur out/*.html |`,
  `| Animations recensées | ${anims} | docs/ANIMATIONS.md |`,
  `| Liens recensés | ${links} | docs/LINKS.md |`,
  `| Comportements recensés (C-xxx) | ${comport} | docs/COMPORTEMENTS.md |`, '');

md.push('## 2. Pages, sections dans l\'ordre et ancres', '');
for (const p of pages) {
  md.push(`### \`${p.route}\``, '', `- titre : ${p.title ?? '—'}`, `- description : ${p.description ?? '—'}`,
    `- og:image : ${p.og ? p.og.split('/').pop() : '—'}`, `- breakpoints présents dans le SSR : ${p.breakpoints.length}`,
    `- composants conteneurs nommés : ${p.comps}`, '',
    p.sections.length ? '| # | Section | Ancre |\n|---|---|---|' : '_Aucune balise `section` dans l\'arbre._');
  p.sections.forEach((s, i) => md.push(`| ${i + 1} | ${s.name ?? '—'} | ${s.id ? '`#' + s.id + '`' : '—'} |`));
  md.push('');
}

md.push('## 3. Composants partagés (présents sur plusieurs pages)', '', '| Composant | Pages |', '|---|---|');
for (const [n, c] of Object.entries(compCount).sort((a, b) => b[1] - a[1]).filter(([, c]) => c > 1)) md.push(`| ${n} | ${c} |`);
md.push('');

md.push('## 4. Tokens', '', '| Variable | Valeur |', '|---|---|');
for (const [k, v] of Object.entries(tokens)) md.push(`| \`${k}\` | \`${v}\` |`);
md.push('');

md.push('## 5. Styles de texte par largeur capturée', '');
if (!widths.length) md.push('_Aucune capture dans reference/dom/ : lancer `npm run snapshot`._', '');
for (const w of widths) {
  md.push(`### ${w} px — ${typo[w].length} styles distincts`, '', '| Occurrences | Famille | Taille | Graisse | Interligne | Espacement | Casse | font-feature-settings |', '|---|---|---|---|---|---|---|---|');
  for (const [k, c] of typo[w].slice(0, 40)) md.push(`| ${c} | ${k.split(' | ').join(' | ')} |`);
  md.push('');
}

md.push('## 6. Grilles et largeurs max (src/styles/framer.css)', '', '| max-width | Règles |', '|---|---|');
for (const [v, c] of Object.entries(maxw).sort((a, b) => b[1] - a[1]).slice(0, 15)) md.push(`| ${v} | ${c} |`);
md.push('');

md.push('## 7. Préchargeur, composants de code, interactions, animations',
  '', '- Composants de code et préchargeur : voir [COMPOSANTS-CODE.md](COMPOSANTS-CODE.md).',
  '- Animations, une ligne par effet avec ses paramètres : voir [ANIMATIONS.md](ANIMATIONS.md).',
  '- Comportements et interactions : voir [COMPORTEMENTS.md](COMPORTEMENTS.md).',
  '- Liens et cibles : voir [LINKS.md](LINKS.md).', '');

md.push('## 8. Assets', '', `- ${assets.length} fichiers dans \`public/assets/\`, manifeste : \`public/assets/manifest.json\`.`,
  `- ${framerCalls} page HTML du clone référence un domaine Framer (attendu : 0).`,
  `- Polices auto-hébergées : ${fonts.join(', ') || '—'}.`, '');

md.push('## 9. Trous connus à la date de génération', '',
  `- Largeurs capturées dans reference/dom/ : ${widths.join(', ') || 'aucune'} (liste A attendue : 1440, 1200, 810, 390).`,
  `- Comportements recensés : ${comport} (registre à compléter, Étape E).`,
  '- Courbes image par image : voir reference/curves/ (Phase 5).', '');

fs.writeFileSync(path.join(ROOT, 'docs/AUDIT.md'), md.join('\n') + '\n');
console.log(`docs/AUDIT.md: ${md.length} lignes, ${pages.length} pages, ${pages.reduce((n, p) => n + p.sections.length, 0)} sections, ${Object.keys(compCount).length} composants, largeurs ${widths.join('/') || '—'}`);
