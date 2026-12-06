/**
 * audit:refs — MISSION §24, §26, §39.
 * Recherche toute référence au domaine source dans le CODE (niveau 1) et la
 * SORTIE DE BUILD (niveau 2). Sort en code ≠ 0 si une référence non justifiée
 * est trouvée. (Le niveau 3 « exécution » est couvert par l'interception réseau
 * des tests Playwright.)
 *
 * Références JUSTIFIÉES (autorisées) :
 *   - email d'identité du domaine source (vit dans config/site.ts — MISSION §26)
 *   - lien d'avis Trustpilot (fr-be.trustpilot.com/review/comptoirdelor.be)
 *   - webshop externe shop-comptoirdelor.be (domaine distinct, whitelisté)
 *   - toute ligne portant le marqueur `audit:allow-source`
 */
import fs from 'node:fs';
import path from 'node:path';

// Variantes recherchées (insensible à la casse) — MISSION §26
const TRIGGER = /comptoirdelor\.be/i;

// Motifs justifiés : si la portion autour du match matche l'un d'eux → OK
const JUSTIFIED = [
  /shop-comptoirdelor\.be/i, // webshop externe (domaine distinct)
  /goudwisselkantoor\.(nl|be)/i,
  /goldwechselhaus\.de/i,
  /veiling\.goudwisselkantoor\.nl/i,
  /trustpilot\.com\/review\/comptoirdelor\.be/i, // lien d'avis (hôte = trustpilot.com)
  /[\w.+-]+@[\w.-]*comptoirdelor\.be/i, // email d'identité (MISSION §26)
];
const ALLOW_MARKER = 'audit:allow-source';

const CODE_ROOTS = [
  'app',
  'components',
  'features',
  'services',
  'lib',
  'hooks',
  'types',
  'styles',
  'config',
  'content',
  'public',
];
// Dossiers pouvant légitimement contenir le domaine (MISSION §26)
const EXCLUDED = new Set([
  'node_modules',
  '.git',
  '.next',
  'out',
  '.source-snapshots',
  '.crawl-cache',
  'registry',
  'docs',
  'scripts',
  'tests',
  '.mail-outbox',
]);
const TEXT_EXT = /\.(tsx?|jsx?|mjs|cjs|css|scss|json|svg|html?|md|txt|xml|webmanifest)$/i;

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (EXCLUDED.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function isJustified(line) {
  if (line.includes(ALLOW_MARKER)) return true;
  return JUSTIFIED.some((re) => re.test(line));
}

function scanFile(file) {
  const violations = [];
  let content;
  try {
    content = fs.readFileSync(file, 'utf8');
  } catch {
    return violations;
  }
  if (!TRIGGER.test(content)) return violations;
  const lines = content.split(/\r?\n/);
  lines.forEach((line, i) => {
    if (!TRIGGER.test(line)) return;
    if (isJustified(line)) return;
    violations.push({ file, line: i + 1, text: line.trim().slice(0, 160) });
  });
  return violations;
}

function scanRoots(roots, label) {
  const files = [];
  for (const r of roots) {
    if (r.endsWith('.next') || r === 'out') {
      // build : tous fichiers texte
      for (const f of walkAll(r)) if (TEXT_EXT.test(f)) files.push(f);
    } else {
      for (const f of walk(r)) if (TEXT_EXT.test(f)) files.push(f);
    }
  }
  const violations = [];
  for (const f of files) violations.push(...scanFile(f));
  console.log(`[${label}] fichiers scannés: ${files.length} · violations: ${violations.length}`);
  return violations;
}

function walkAll(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walkAll(full, out);
    else out.push(full);
  }
  return out;
}

console.log('=== audit:refs — recherche de références au domaine source ===');
const level1 = scanRoots(CODE_ROOTS, 'CODE');
const buildDir = fs.existsSync('.next') ? '.next' : fs.existsSync('out') ? 'out' : null;
const level2 = buildDir ? scanRoots([buildDir], 'BUILD') : [];
if (!buildDir) console.log('[BUILD] aucun build (.next/out) présent — lancer `npm run build` puis relancer.');

const all = [...level1, ...level2];
if (all.length) {
  console.log('\n❌ Références NON justifiées trouvées :');
  for (const v of all.slice(0, 100)) console.log(`  ${v.file}:${v.line}  ${v.text}`);
  if (all.length > 100) console.log(`  … et ${all.length - 100} de plus`);
  console.log(`\nTOTAL: ${all.length} référence(s) non justifiée(s).`);
  process.exit(1);
}
console.log('\n✅ Aucune référence non justifiée au domaine source.');
process.exit(0);
