/**
 * assets:sync — MISSION §8, §9, §10, §12.
 * Télécharge les assets référencés par le contenu, calcule SHA-256, déduplique
 * (fichiers strictement identiques → une seule copie), met à jour
 * registry/assets-manifest.json, et réécrit les références du contenu vers les
 * chemins locaux. IDEMPOTENT : ne retélécharge pas un fichier déjà présent.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { localPathFor } from './lib/asset-path.mjs';

const PUBLIC = 'public';
const DELAY = Number(process.env.ASSETS_DELAY_MS || 400);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) comptoir-replica-research';

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}
function ensureDirFor(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
}

// ---------- 1. Rassembler les paires (localPath -> sourceUrl) depuis le registre ----------
const jobs = new Map(); // localPath -> sourceUrl
try {
  const reg = JSON.parse(fs.readFileSync('registry/asset-sources.json', 'utf8'));
  for (const [local, src] of Object.entries(reg.sources || {})) jobs.set(local, src);
} catch {
  console.log('registry/asset-sources.json introuvable — lancer les build-*.mjs d\'abord.');
}

console.log(`Assets à synchroniser depuis le registre : ${jobs.size}`);

// ---------- 2. Télécharger (idempotent) ----------
const byHash = new Map(); // sha -> canonicalLocalPath
const manifest = [];
const rewrite = new Map(); // localPath -> canonicalLocalPath (si dédupliqué)

async function download(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  const mime = res.headers.get('content-type') || '';
  return { buf, mime };
}

async function registerLocalFile(localPath, originalUrl, role) {
  const abs = path.join(PUBLIC, localPath.replace(/^\//, ''));
  if (!fs.existsSync(abs)) return null;
  const buf = fs.readFileSync(abs);
  const hash = sha256(buf);
  let width, height;
  if (/\.(png|jpe?g|webp|gif|avif)$/i.test(abs)) {
    try {
      const meta = await sharp(buf).metadata();
      width = meta.width;
      height = meta.height;
    } catch {}
  }
  const existing = manifest.find((m) => m.localPath === localPath);
  if (existing) {
    if (originalUrl && !existing.originalUrls.includes(originalUrl)) existing.originalUrls.push(originalUrl);
    return existing;
  }
  const entry = {
    localPath,
    sha256: hash,
    originalUrls: originalUrl ? [originalUrl] : [],
    mimeType: guessMime(abs),
    width,
    height,
    bytes: buf.length,
    role,
    usedBy: [],
    variantOf: null,
    license: role === 'font' ? 'a-verifier (Interstate = commerciale)' : 'a-verifier',
  };
  manifest.push(entry);
  return entry;
}

function guessMime(f) {
  const e = path.extname(f).toLowerCase();
  return (
    {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml',
      '.woff': 'font/woff',
      '.woff2': 'font/woff2',
      '.ttf': 'font/ttf',
      '.ico': 'image/x-icon',
    }[e] || 'application/octet-stream'
  );
}

let dl = 0,
  skipped = 0,
  deduped = 0,
  failed = 0;

for (const [localPath, sourceUrl] of jobs) {
  const abs = path.join(PUBLIC, localPath.replace(/^\//, ''));
  if (fs.existsSync(abs)) {
    skipped++;
  } else {
    try {
      const { buf } = await download(sourceUrl);
      const hash = sha256(buf);
      if (byHash.has(hash)) {
        // Doublon strict : ne pas écrire un 2e fichier, pointer vers le canonique
        rewrite.set(localPath, byHash.get(hash));
        deduped++;
        continue;
      }
      ensureDirFor(abs);
      fs.writeFileSync(abs, buf);
      byHash.set(hash, localPath);
      dl++;
      if (dl % 25 === 0) console.log(`  téléchargés: ${dl}…`);
      await sleep(DELAY);
    } catch (e) {
      failed++;
      console.log(`  ÉCHEC ${sourceUrl} : ${String(e).slice(0, 80)}`);
      continue;
    }
  }
  // enregistrer dans le manifest + dédup si le fichier existant a le même hash qu'un autre
  const buf = fs.existsSync(abs) ? fs.readFileSync(abs) : null;
  if (buf) {
    const hash = sha256(buf);
    if (byHash.has(hash) && byHash.get(hash) !== localPath) {
      rewrite.set(localPath, byHash.get(hash));
      try {
        fs.rmSync(abs);
      } catch {}
      deduped++;
      continue;
    }
    if (!byHash.has(hash)) byHash.set(hash, localPath);
  }
  await registerLocalFile(localPath, sourceUrl, roleFor(localPath));
}

function roleFor(lp) {
  if (/\/fonts\//.test(lp)) return 'font';
  if (/\/logos\//.test(lp)) return 'logo';
  if (/locations\//.test(lp)) return 'bureau-thumb';
  if (/\/media\/uploads\//.test(lp)) return 'photo';
  return 'image';
}

// ---------- 3. Enregistrer aussi les assets déjà locaux (fonts, logos, hero, icons) ----------
function walkDir(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walkDir(full));
    else out.push(full);
  }
  return out;
}
for (const dir of ['public/fonts', 'public/logos', 'public/images/home', 'public/icons']) {
  for (const f of walkDir(dir)) {
    const localPath = '/' + path.relative(PUBLIC, f).split(path.sep).join('/');
    await registerLocalFile(localPath, null, roleFor(localPath));
  }
}

// ---------- 4. Réécrire les références dédupliquées dans le contenu ----------
if (rewrite.size) {
  for (const file of ['news.json', 'locations.json']) {
    const p = path.join('content', file);
    if (!fs.existsSync(p)) continue;
    let txt = fs.readFileSync(p, 'utf8');
    for (const [from, to] of rewrite) txt = txt.split(`"${from}"`).join(`"${to}"`);
    fs.writeFileSync(p, txt);
  }
}

// ---------- 4b. Vérifier : annuler les références content vers des fichiers absents ----------
let nulled = 0;
for (const file of ['news.json', 'locations.json']) {
  const p = path.join('content', file);
  if (!fs.existsSync(p)) continue;
  const data = JSON.parse(fs.readFileSync(p, 'utf8'));
  const arr = Array.isArray(data) ? data : [data];
  let changed = false;
  for (const item of arr) {
    for (const field of ['image', 'thumbnail']) {
      const v = item[field];
      if (v && typeof v === 'string' && v.startsWith('/')) {
        const abs = path.join(PUBLIC, v.replace(/^\//, ''));
        if (!fs.existsSync(abs)) {
          item[field] = null;
          changed = true;
          nulled++;
        }
      }
    }
  }
  if (changed) fs.writeFileSync(p, JSON.stringify(data, null, 2));
}
if (nulled) console.log(`Références content annulées (fichier absent côté source) : ${nulled}`);

// ---------- 5. Écrire le manifest ----------
manifest.sort((a, b) => a.localPath.localeCompare(b.localPath));
const doc = {
  generatedAt: new Date().toISOString(),
  note: 'Généré par assets:sync. SHA-256, dimensions, dédup inclus.',
  count: manifest.length,
  assets: manifest,
};
fs.writeFileSync('registry/assets-manifest.json', JSON.stringify(doc, null, 2));

console.log(
  `\nTerminé. Téléchargés: ${dl} · déjà présents: ${skipped} · dédupliqués: ${deduped} · échecs: ${failed}`,
);
console.log(`Manifest : ${manifest.length} entrées.`);
