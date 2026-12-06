// Étape E: generates the docs/COMPORTEMENTS.md registry from the measured artefacts on disk (no browser, re-runnable).
// One line per (behaviour family, page), each with its measurement source, the proof it needs and its status.
// Sources: reference/framer/effects/*.json, src/generated/pages/*.json, reference/dom/original/*.json (snapshot.mjs),
// src/interactions/controls/specs.ts, docs/{LINKS,ANIMATIONS,COMPOSANTS-CODE}.md, compare/<page>/<width>/dom-diff.json.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, WIDTHS_A } from './lib/harness.mjs';

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const PAGES = path.join(ROOT, 'src/generated/pages');
const slugOf = (f) => f.replace(/\.json$/, '');
const BPS = { desktop: '≥1200', tablet: '810–1199', phone: '≤809' };

// Interactive components measured from the bundles (variant tables).
const specs = [...read('src/interactions/controls/specs.ts').matchAll(/^ "([^"]+)": \{$/gm)].map((m) => m[1]);

// Links per page.
const linksByPage = {};
for (const l of read('docs/LINKS.md').split(/\r?\n/)) {
  const m = /^\| ([^|]+) \|/.exec(l);
  if (m && !/^\s*Page\s*$/.test(m[1]) && !/^-+$/.test(m[1].trim())) linksByPage[m[1].trim()] = (linksByPage[m[1].trim()] ?? 0) + 1;
}
// Animation ids per page.
const animByPage = {};
for (const l of read('docs/ANIMATIONS.md').split(/\r?\n/)) {
  const m = /^\| (A-\d+) \| ([^|]+) \|/.exec(l);
  if (m) (animByPage[m[2].trim()] ??= []).push(m[1]);
}

const rows = [];
let n = 0;
const add = (page, el, bp, trigger, result, source, proof, status) =>
  rows.push({ id: `C-${String(++n).padStart(3, '0')}`, page, el, bp, trigger, result, source, proof, status });

// ---- Global behaviours (page = toutes), from the code components doc and the ported components.
add('toutes', 'Préchargeur', 'liste A', 'chargement de page', 'à mesurer : apparence, 3 couleurs, durée, sortie, règle d\'affichage, stockage',
  'docs/COMPOSANTS-CODE.md (non trouvé dans les bundles à ce jour)', 'compare/code-components.md + images toutes les 50 ms', '[ ] à mesurer');
add('toutes', 'Défilement adouci', 'liste A', 'molette / tactile', 'seule la chaîne `lenis-prevent` existe dans toplevel-deps ; smooth-scroll porté dans src/code-components/smooth-scroll',
  'reference/framer/js/toplevel-deps + docs/DECISIONS.md', 'scénario différentiel de défilement', '[ ] à mesurer');
add('toutes', 'Transitions entre pages', 'liste A', 'navigation interne', 'à mesurer', 'site publié', 'scénario différentiel de navigation', '[ ] à mesurer');
add('toutes', 'Curseur personnalisé', 'liste A', 'déplacement du pointeur', 'à mesurer (aucun `cursor` custom repéré dans les bundles)', 'bundles', 'capture avant/après', '[ ] à mesurer');
add('404', 'Mini-jeu « Break the 404 »', 'liste A', 'clavier / souris / tactile', 'portage complet : 30 tuiles, 3 vies (max 5), dt ≤ 0,033 s, meilleur score en localStorage',
  'docs/COMPOSANTS-CODE.md (module 3Nj6…ICySvld1)', 'compare/code-components.md (séquences scriptées)', '[ ] à mesurer');
for (const c of specs) add('toutes', `Composant « ${c} » (variantes + gestes)`, 'liste A', 'survol / appui / variante',
  'table de variantes extraite du bundle', 'src/interactions/controls/specs.ts', 'comparaison d\'états (Phase 8 §3)', '[ ] à mesurer');

// ---- Per page, from the captured effects and the extracted trees.
for (const f of fs.readdirSync(PAGES).filter((x) => x.endsWith('.json')).sort()) {
  const slug = slugOf(f);
  const j = JSON.parse(fs.readFileSync(path.join(PAGES, f), 'utf8'));
  const route = j.route;
  const fx = exists(`reference/framer/effects/${slug}.json`) ? JSON.parse(read(`reference/framer/effects/${slug}.json`)) : {};

  // families from the effect props
  const fam = { appear: new Map(), loop: new Map(), hover: new Map(), text: new Map(), scroll: new Map() };
  for (const [bp, list] of Object.entries(fx)) for (const e of list ?? []) {
    const p = e.props ?? {}, key = `${e.name ?? e.cls}`;
    const push = (m) => { const s = m.get(key) ?? new Set(); s.add(BPS[bp] ?? bp); m.set(key, s); };
    if (p.__framer__styleAppearEffectEnabled && p.__framer__enter) push(fam.appear);
    if (p.__framer__loopEffectEnabled) push(fam.loop);
    if (p.whileHover) push(fam.hover);
    if (p.effect?.type === 'appear') push(fam.text);
    if (p.__framer__styleTransformEffectEnabled) push(fam.scroll);
  }
  // sections, anchors, forms and sticky from the tree / the captured DOM
  const sections = [], fields = [];
  (function walk(nd) {
    if (!nd || typeof nd !== 'object') return;
    if (Array.isArray(nd)) return nd.forEach(walk);
    const a = nd.a ?? {};
    if (nd.t === 'section' && a.id) sections.push(a.id);
    if (['input', 'select', 'textarea'].includes(nd.t)) fields.push(`${nd.t}${a.type ? `[${a.type}]` : ''}${a.name ? ` name=${a.name}` : ''}`);
    (nd.c ?? []).forEach(walk);
  })(j.body);
  const uniq = (xs) => [...new Set(xs)];

  let sticky = [];
  const domF = path.join(ROOT, `reference/dom/original/${slug}_1440.json`);
  if (fs.existsSync(domF)) {
    const d = JSON.parse(fs.readFileSync(domF, 'utf8'));
    sticky = Object.values(d.elements).filter((e) => e.s.position === 'sticky').map((e) => `${e.name ?? '?'} (top ${e.s.top})`);
    sticky = uniq(sticky);
  }
  // proof status from the DOM comparison of this page
  const diffs = WIDTHS_A.map((w) => [w, path.join(ROOT, `compare/${slug}/${w}/dom-diff.json`)]).filter(([, p]) => fs.existsSync(p));
  const clean = diffs.map(([w, p]) => { const d = JSON.parse(fs.readFileSync(p, 'utf8')); return [w, d.texts.length === 0 && d.lines.length === 0 && d.styles.length === 0 && d.geom.length === 0]; });
  const okW = clean.filter(([, ok]) => ok).map(([w]) => w);
  const domStatus = !diffs.length ? '[ ] à mesurer'
    : okW.length === diffs.length ? `[x] prouvé à ${okW.join('/')} px — compare/${slug}/<w>/dom-diff.json`
      : `[~] écarts à ${clean.filter(([, ok]) => !ok).map(([w]) => w).join('/')} px — compare/${slug}/<w>/dom-diff.json`;

  const ids = animByPage[slug]?.length ? `${animByPage[slug][0]}…${animByPage[slug].at(-1)}` : '—';
  if (fam.appear.size) add(route, `Apparitions au défilement (${fam.appear.size} éléments)`, [...new Set([...fam.appear.values()].flatMap((s) => [...s]))].join(', '),
    'entrée/sortie du cadre, seuil par élément', `valeurs enter/exit et transitions : ${ids}`, `reference/framer/effects/${slug}.json`, 'courbes (Phase 5) + state-diff', '[ ] à mesurer');
  if (fam.text.size) add(route, `Révélations de texte (${fam.text.size})`, [...new Set([...fam.text.values()].flatMap((s) => [...s]))].join(', '),
    'au montage ou à l\'entrée dans le cadre', 'découpage mot/caractère, stagger et valeurs de départ dans ANIMATIONS.md', `reference/framer/effects/${slug}.json`, 'courbes (Phase 5)', '[ ] à mesurer');
  if (fam.loop.size) add(route, `Boucles infinies — tickers et flottements (${fam.loop.size})`, [...new Set([...fam.loop.values()].flatMap((s) => [...s]))].join(', '),
    'permanent, pause hors écran', 'legs identité→boucle, repeatDelay, mirror/loop', `reference/framer/effects/${slug}.json`, 'échantillonnage de phase + masque dans les captures statiques', '[ ] à mesurer');
  if (fam.hover.size) add(route, `Survols déclarés (${fam.hover.size})`, [...new Set([...fam.hover.values()].flatMap((s) => [...s]))].join(', '),
    'pointerenter / pointerleave', 'valeurs whileHover et transition', `reference/framer/effects/${slug}.json`, 'capture avant/après hover (Phase 8 §3)', '[ ] à mesurer');
  if (fam.scroll.size) add(route, `Transformations liées au défilement (${fam.scroll.size})`, [...new Set([...fam.scroll.values()].flatMap((s) => [...s]))].join(', '),
    'position de défilement', 'cibles, bornes et ressort', `reference/framer/effects/${slug}.json`, 'séquence de défilement (Phase 8 §2)', '[ ] à mesurer');
  if (sticky.length) add(route, `Sections collantes (${sticky.length}) : ${sticky.slice(0, 4).join(' ; ')}${sticky.length > 4 ? ' …' : ''}`, '≥1200 (mesuré)',
    'défilement', 'position: sticky, valeur de top mesurée', `reference/dom/original/${slug}_1440.json`, 'séquence de défilement + pixels par section', domStatus);
  if (sections.length) add(route, `Ancres (${sections.length}) : ${sections.map((s) => '#' + s).join(' ')}`, 'liste A',
    'clic sur un lien d\'ancre', 'position d\'arrivée du défilement', 'arbre extrait (id des sections)', 'scénario différentiel d\'ancre', '[ ] à mesurer');
  if (fields.length) add(route, `Formulaire — champs (${fields.length}) : ${uniq(fields).join(', ')}`, 'liste A',
    'saisie, envoi vide, envoi invalide', 'types, options, case à cocher, états chargement/succès/erreur', 'arbre extrait', 'scénario différentiel de formulaire (côté original : cas vides/invalides)', '[ ] à mesurer');
  if (linksByPage[slug]) add(route, `Liens (${linksByPage[slug]})`, 'liste A', 'clic', 'destination, target et rel', 'docs/LINKS.md', 'scénario différentiel des cibles', '[ ] à mesurer');
  add(route, 'Textes, retours à la ligne, géométrie et styles rendus', diffs.length ? diffs.map(([w]) => w).join('/') + ' px' : 'liste A',
    'page stabilisée, défilement 0', 'liste ordonnée des textes, premier mot de chaque ligne, rect et styles calculés de chaque élément',
    `reference/dom/original/${slug}_<w>.json`, `compare/${slug}/<w>/dom-diff.json`, domStatus);
}

const done = rows.filter((r) => r.status.startsWith('[x]')).length, part = rows.filter((r) => r.status.startsWith('[~]')).length;
const md = ['# COMPORTEMENTS', '',
  `Généré par \`scripts/comportements.mjs\` le ${new Date().toISOString().slice(0, 10)}. ${rows.length} lignes : ${done} prouvées, ${part} avec écarts, ${rows.length - done - part} à mesurer.`,
  'Chaque ligne nomme sa source de mesure et la preuve attendue. Une ligne ne passe à `[x]` que lorsque le fichier de preuve existe et respecte les seuils de MISSION §0.', '',
  '| ID | Page | Élément / famille | Largeurs | Déclencheur | Résultat mesuré | Source | Preuve attendue | Statut |', '|---|---|---|---|---|---|---|---|---|'];
for (const r of rows) md.push(`| ${r.id} | ${r.page} | ${r.el} | ${r.bp} | ${r.trigger} | ${r.result} | ${r.source} | ${r.proof} | ${r.status} |`);
fs.writeFileSync(path.join(ROOT, 'docs/COMPORTEMENTS.md'), md.join('\n') + '\n');
console.log(`docs/COMPORTEMENTS.md: ${rows.length} lignes (${done} prouvées, ${part} partielles, ${rows.length - done - part} à mesurer)`);
