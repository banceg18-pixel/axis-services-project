// Contrôle de lancement : liste tout ce qui ne doit pas être publié tel quel (contenu de démo du template Saro,
// promesses financières, coordonnées de l'auteur, etc.). Sort en code 1 tant qu'il reste quelque chose.
// Usage : npm run check:launch   (prérequis : node scripts/data.mjs a été lancé)
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const rel = (f) => path.relative(ROOT, f).replaceAll('\\', '/');
const ls = (dir, re) => (fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true }).map((f) => path.join(dir, f)).filter((f) => re.test(f)) : []);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const files = [
  ...ls(path.join(ROOT, 'content'), /\.mdx?$/),
  ...ls(path.join(ROOT, 'src/data'), /\.ts$/),
  ...ls(path.join(ROOT, 'src/generated/pages'), /\.json$/),
  path.join(ROOT, 'src/styles/tokens.css'),
].filter((f) => fs.existsSync(f));
const dataFiles = files.filter((f) => rel(f).startsWith('src/data/'));
if (!dataFiles.length) { console.error('src/data/ vide : lancer d’abord node scripts/data.mjs'); process.exit(2); }

// --- Règles -------------------------------------------------------------------------------------------
const rules = [
  ['Contenu de démonstration', 'demo: true', /"?demo"?\s*:\s*true/],
  ['Statistiques', '2,400 / 2.4K équipes', /\b2,400\b\+?|\b2\.4K\b/],
  ['Statistiques', '$1.8B / $18B', /\$1\.8B|\$18B/],
  ['Statistiques', 'note 4.9/5', /\b4\.9(\s?\/\s?5| out of 5| from)/],
  ['Statistiques', '$2.1M économisés', /\$2\.1M/],
  ['Statistiques', '38K cartes', /\b38K\b/],
  ['Promesses financières', 'rendement 4.2%', /\b4\.2%\+?/],
  ['Promesses financières', 'cashback 1.5%', /\b1\.5%|cashback/i],
  ['Promesses financières', 'frais 0.9% / 0.4% / 0.3%', /\b0\.[934]%/],
  ['Promesses financières', '12,000 banques', /12,000 banks/i],
  ['Promesses financières', '190 pays', /\b190 countries/i],
  ['Promesses financières', '40 devises', /\b40 (local )?currencies/i],
  ['Promesses financières', 'règlement le jour même / 46 pays', /same-day settlement|\b46 countries/i],
  ['Promesses financières', 'SOC 2 Type II', /SOC ?2/],
  ['Promesses financières', 'offre startups < $5M / garantie $5M', /\$5M\b|Growth free/],
  ['Bureaux et adresses', 'adresses des bureaux', /100 Hudson St|12 Shoreditch High St|Rua do Alecrim 41/],
  ['Coordonnées de l’auteur du template', 'viyako.designs@gmail.com, ViyakoDesigns, viyako.design(s)', /viyako(\.designs?|designs)/i], // « Built by Viyako » (crédit obligatoire) n'est pas visé
  ['Réseaux sociaux vers la racine d’un site', 'lien social générique', /https?:\/\/(www\.)?(linkedin|dribbble|instagram|x|twitter|facebook|youtube|github|behance)\.com\/?(?=["'\s)\]]|$)/i],
];

// Noms propres de démonstration, relevés dans les données générées (pas de liste en dur).
const names = new Set();
for (const f of dataFiles) {
  if (/pricing\.ts$|site\.config\.ts$/.test(f)) continue; // noms de plans / de marque, pas des personnes ni des clients
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/"(name|company)"\s*:\s*"([^"]+)"/g)) names.add(m[2]);
}
for (const f of files.filter((f) => /\.md$/.test(f))) {
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/^(author|company|quoteAuthor):\s*"([^"]+)"/gm)) names.add(m[2]);
}
for (const n of [...names].sort((a, b) => b.length - a.length)) rules.push(['Noms (clients, personnes, équipe, investisseurs)', n, new RegExp(`\\b${esc(n)}\\b`)]);

// --- Lecture : un tableau de « lignes » par fichier ------------------------------------------------------
// Les pages JSON tiennent sur une ligne : on y lit le texte rendu (feuilles + attributs + meta). Les compteurs
// animés sont découpés en un <span> par caractère ("$","1","8","B") : on recolle les feuilles d'un caractère.
function jsonLines(p) {
  const out = [p.meta?.title, ...(p.meta?.metas || []).map((m) => m.content)];
  let run = '';
  const flush = () => { if (run) out.push(run); run = ''; };
  (function walk(n) {
    if (typeof n === 'string') { if (n.trim().length === 1) run += n.trim(); else { flush(); out.push(n); } return; }
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) return n.forEach(walk);
    for (const [k, v] of Object.entries(n.a || {})) if (k !== 'class' && k !== 'style' && typeof v === 'string') out.push(v);
    walk(n.c);
  })(p.body);
  flush();
  return out.filter(Boolean);
}

const hits = new Map(); // catégorie -> Map(clé fichier+règle -> {file, label, lines[], count})
const add = (cat, file, label, line) => {
  if (!hits.has(cat)) hits.set(cat, new Map());
  const k = file + '\0' + label;
  const h = hits.get(cat).get(k) ?? { file, label, lines: [], count: 0 };
  h.count++;
  if (line && !h.lines.includes(line)) h.lines.push(line);
  hits.get(cat).set(k, h);
};

for (const f of files) {
  const r = rel(f);
  const isJson = f.endsWith('.json');
  const lines = isJson ? jsonLines(JSON.parse(fs.readFileSync(f, 'utf8'))) : fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((l, i) => {
    for (const [cat, label, re] of rules) {
      const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
      for (const _ of l.matchAll(g)) add(cat, r, label, isJson ? 1 : i + 1);
    }
  });
  if (/\/(privacy|terms)\.json$/.test(r)) add('Pages légales à réécrire pour la vraie entreprise', r, 'texte juridique du template', 1);
}

// Polices : seules Switzer (Fontshare, ITF Free Font License), Inter / Inter Display (OFL) et Geist Mono (OFL) sont confirmées.
const FONTS_OK = new Set(['switzer', 'inter', 'inter display', 'geist mono', 'sans-serif', 'serif', 'monospace', 'system-ui', 'inherit', 'initial']);
for (const f of ls(path.join(ROOT, 'src/styles'), /\.css$/)) {
  fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => {
    for (const m of l.matchAll(/font-family\s*:\s*([^;}]+)/g)) {
      for (const fam of m[1].replace(/var\([^)]*\)?/g, '').split(',').map((s) => s.trim().replace(/^["']|["']$/g, '').toLowerCase()).filter(Boolean)) {
        if (!FONTS_OK.has(fam.replace(/ placeholder$/, '')) && !/[()]/.test(fam)) add('Polices à licence non confirmée', rel(f), fam, i + 1);
      }
    }
  });
}

// --- Sortie ----------------------------------------------------------------------------------------
let total = 0;
for (const [cat, m] of hits) {
  const items = [...m.values()];
  const n = items.reduce((a, h) => a + h.count, 0);
  total += n;
  console.log(`\n== ${cat} (${n})`);
  for (const h of items.sort((a, b) => a.file.localeCompare(b.file))) {
    const ln = h.lines.slice(0, 8).join(',') + (h.lines.length > 8 ? ',…' : '');
    console.log(`  ${h.file}:${ln}  ${h.label}${h.count > 1 ? `  (×${h.count})` : ''}`);
  }
}
console.log(`\nRésumé :`);
for (const [cat, m] of hits) console.log(`  ${cat}: ${[...m.values()].reduce((a, h) => a + h.count, 0)} occurrences dans ${new Set([...m.values()].map((h) => h.file)).size} fichiers`);
if (!hits.has('Polices à licence non confirmée')) console.log('  Polices à licence non confirmée: 0 (Switzer, Inter, Inter Display, Geist Mono uniquement)');
console.log(`TOTAL : ${total} élément(s) à traiter avant publication${total ? '' : ' — rien à signaler'}.`);
console.log('(Les pages JSON contiennent les 3 breakpoints : un même texte y compte jusqu’à 3 fois.)');
process.exit(total ? 1 : 0);
