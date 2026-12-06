// MISSION §8 step 7 + §8 Livrables: generates compare/report.md (per page and width) and docs/RAPPORT.md
// from the measurement files on disk. No browser, re-runnable. Anything not measured is said to be not measured.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, WIDTHS_A } from './lib/harness.mjs';

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const json = (p) => (exists(p) ? JSON.parse(read(p)) : null);
const count = (p, re) => (exists(p) ? read(p).split(/\r?\n/).filter((l) => re.test(l)).length : 0);

const dom = json('compare/dom-report.json') ?? {};
const px = json('compare/report.json') ?? {};
const routes = [...new Set(Object.keys(dom).map((k) => k.split(' @')[0]))].sort();
const slug = (r) => (r === '/' ? 'index' : r.slice(1).replace(/\//g, '_'));

// ---------- compare/report.md
const md = ['# Comparaison original / clone', '',
  `Généré par \`scripts/report.mjs\` le ${new Date().toISOString().slice(0, 10)}.`,
  'Seuils MISSION §0 : pixels ≤ 2 %, écart de hauteur ≤ 2 px, géométrie ≤ 2 px, typographie et couleurs identiques,',
  'textes et retours à la ligne identiques, hauteur de page à ± 0,5 %.', '',
  '- « Pixels » vient de `scripts/compare.mjs` (captures cousues, zones aléatoires masquées) ; « — » = pas encore mesuré.',
  '- Les autres colonnes viennent de `scripts/snapshot.mjs` (`compare/<page>/<largeur>/dom-diff.json`).',
  '- « Animé » = éléments déplacés par une animation (la leur ou celle d\'un ancêtre) : validés par les courbes (Phase 5), pas par un rect figé.', '',
  '| Page | Largeur | Pixels | Δhauteur | Hauteur % | Géométrie | Styles | Textes | Lignes | Animé | Absents | En trop | Statut |',
  '|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
let ok = 0, ko = 0;
for (const r of routes) for (const w of WIDTHS_A) {
  const d = dom[`${r} @${w}`];
  if (!d) continue;
  const p = px[`${r} @${w}`];
  const pass = d.texts === 0 && d.lines === 0 && d.styles === 0 && d.geom === 0 && Math.abs(d.heightDelta) <= 2
    && Math.abs(d.heightPct) <= 0.5 && d.missing === 0 && (!p || p.pixels <= 2);
  pass ? ok++ : ko++;
  md.push(`| \`${r}\` | ${w} | ${p ? p.pixels + ' %' : '—'} | ${d.heightDelta} px | ${d.heightPct} % | ${d.geom} | ${d.styles} | ${d.texts} | ${d.lines} | ${d.animatedGeom ?? '—'} | ${d.missing} | ${d.extra} | ${pass ? 'OK' : 'KO'} |`);
}
md.splice(2, 0, `**${ok + ko} couples (page, largeur) mesurés : ${ok} OK, ${ko} KO.**`, '');
md.push('', '## Reste à mesurer', '',
  `- Largeurs sans capture DOM : ${WIDTHS_A.filter((w) => !routes.some((r) => dom[`${r} @${w}`])).join(', ') || 'aucune'}.`,
  `- Pixels : ${Object.keys(px).length} couple(s) sur ${ok + ko} (\`npm run compare\`).`,
  '- Découpage par section (`data-section` ↔ `reference/sections.json`) : non fait.',
  '- États (menus ouverts, survols, onglets, filtres, bascule, FAQ, erreurs de formulaire, écrans du jeu) : non faits.', '');
fs.mkdirSync(path.join(ROOT, 'compare'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'compare/report.md'), md.join('\n') + '\n');

// ---------- docs/RAPPORT.md
const pkg = json('package.json');
const comport = { total: count('docs/COMPORTEMENTS.md', /^\| C-\d+/), ok: (read('docs/COMPORTEMENTS.md').match(/\[x\] prouvé/g) ?? []).length,
  part: (read('docs/COMPORTEMENTS.md').match(/\[~\]/g) ?? []).length };
let launch = { total: '—', out: 'non exécuté' };
try { execFileSync(process.execPath, [path.join(ROOT, 'scripts/check-launch.mjs')], { encoding: 'utf8' }); }
catch (e) { const o = String(e.stdout ?? ''); launch = { total: /TOTAL : (\d+)/.exec(o)?.[1] ?? '—', out: o.split('Résumé :')[1]?.trim() ?? o.slice(-800) }; }
const r = [];
r.push('# RAPPORT', '', `Généré par \`scripts/report.mjs\` le ${new Date().toISOString().slice(0, 10)}. Site cible : https://sarofinance.framer.website/.`,
  'Chaque affirmation renvoie à un fichier du dépôt. Ce qui n\'a pas été mesuré est dit non mesuré.', '');
r.push('## 1. Pages reproduites', '', `${routes.length} routes mesurées, détail par page et par largeur dans [compare/report.md](../compare/report.md).`, '',
  '| Page | Largeurs mesurées | Comparaison |', '|---|---|---|');
for (const route of routes) r.push(`| \`${route}\` | ${WIDTHS_A.filter((w) => dom[`${route} @${w}`]).join(', ') || '—'} | [dom-diff](../compare/${slug(route)}/1440/dom-diff.json) |`);
r.push('');
r.push('## 2. Stack et versions', '', '| Paquet | Version | Raison |', '|---|---|---|');
const why = { next: 'export statique, App Router (MISSION §4)', react: 'imposé par Next', motion: 'mêmes paramètres d\'animation que Framer', playwright: 'banc de mesure commun', pixelmatch: 'comparaison pixel', pngjs: 'lecture/écriture PNG', sharp: 'assemblage des captures', marked: 'rendu du markdown des collections', typescript: 'types', eslint: 'qualité', prettier: 'format' };
for (const [k, v] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) r.push(`| ${k} | ${v} | ${why[k] ?? '—'} |`);
r.push('', 'Choix et écarts consignés dans [docs/DECISIONS.md](DECISIONS.md).', '');
r.push('## 3. Provenance', '',
  '- **Projet Framer / MCP** : indisponible dans cette session (aucun MCP, pas de dossier `framer-code/`) → voir DECISIONS.',
  '- **Code source** : extrait des bundles publiés (`reference/framer/js/`, 87 modules) et prettifié dans `reference/framer-code/extracted/`.',
  '- **Site publié** : HTML brut des 35 routes (`reference/html/`), archive HAR (`reference/har/`, 145 fichiers), DOM rendu et styles calculés (`reference/dom/`), effets par breakpoint (`reference/framer/effects/`), assets (`public/assets/`).', '');
r.push('## 4. Registre des comportements', '',
  `${comport.total} lignes dans [docs/COMPORTEMENTS.md](COMPORTEMENTS.md) : **${comport.ok} prouvées**, ${comport.part} avec écarts, ${comport.total - comport.ok - comport.part} à mesurer.`,
  'Une ligne ne passe à `[x]` que lorsque son fichier de preuve existe et respecte les seuils.', '');
r.push('## 5. Animations et composants de code', '',
  exists('compare/animations.md') ? `- Courbes : voir [compare/animations.md](../compare/animations.md) (${count('compare/animations.md', /\| KO \|$/)} canaux KO).` : '- Courbes : **non mesurées** (`npm run curves`).',
  exists('compare/code-components.md') ? '- Composants de code : voir [compare/code-components.md](../compare/code-components.md).' : '- Composants de code : **non mesurés** (`npm run code:compare`).',
  `- Paramètres relevés : ${count('docs/ANIMATIONS.md', /^\| A-\d+/)} animations dans [docs/ANIMATIONS.md](ANIMATIONS.md).`,
  '- Préchargeur : aucun module trouvé dans les bundles → non reproduit (voir COMPOSANTS-CODE.md).', '');
r.push('## 6. Tests', '',
  `- Tests fonctionnels : ${fs.existsSync(path.join(ROOT, 'tests/functional')) ? fs.readdirSync(path.join(ROOT, 'tests/functional')).length + ' fichiers (`npm run test:e2e`)' : 'aucun'} — résultat du dernier passage : non consigné.`,
  `- Tests différentiels : ${fs.existsSync(path.join(ROOT, 'tests/scenarios')) ? fs.readdirSync(path.join(ROOT, 'tests/scenarios')).length + ' fichiers' : '**absents**'} (\`npm run test:diff\`).`, '');
r.push('## 7. Résumé chiffré', '', `- ${ok + ko} couples (page, largeur) : ${ok} OK, ${ko} KO — [compare/report.md](../compare/report.md).`,
  `- Pixels mesurés : ${Object.entries(px).map(([k, v]) => `${k} = ${v.pixels} %`).join(' ; ') || 'aucun'}.`,
  `- Textes : ${Object.values(dom).reduce((n, d) => n + d.texts, 0)} écart(s) sur ${Object.keys(dom).length} couples. Retours à la ligne : ${Object.values(dom).reduce((n, d) => n + d.lines, 0)}. Styles : ${Object.values(dom).reduce((n, d) => n + d.styles, 0)}. Géométrie figée : ${Object.values(dom).reduce((n, d) => n + d.geom, 0)}.`, '');
r.push('## 8. Différences restantes', '', 'Voir [docs/LIMITATIONS.md](LIMITATIONS.md) (L-01 à L-04) et la colonne « Animé » de compare/report.md.',
  'Les planches `original | clone | diff` sont dans `compare/<page>/<largeur>/`.', '');
r.push('## 9. Fonctions nécessitant un service externe', '',
  '- Envoi des formulaires : `submitForm()` utilise `NEXT_PUBLIC_FORM_ENDPOINT` si la variable existe, sinon simule une réussite. Rien n\'est envoyé aux services Framer.', '');
r.push('## 10. check:launch', '', `**${launch.total} élément(s) à traiter avant publication** (sortie non nulle tant qu'il en reste).`, '', '```', launch.out, '```', '');
r.push('## 11. Limitations', '', read('docs/LIMITATIONS.md').split('\n').slice(1).join('\n').trim(), '');
fs.writeFileSync(path.join(ROOT, 'docs/RAPPORT.md'), r.join('\n') + '\n');
console.log(`compare/report.md (${ok + ko} couples, ${ok} OK, ${ko} KO) · docs/RAPPORT.md (${r.length} lignes, check:launch ${launch.total})`);
