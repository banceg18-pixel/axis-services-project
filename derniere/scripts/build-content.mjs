/**
 * Transforme les données brutes de la source en données de référence du domaine
 * (content/*.json) consommées par LocalContentSource. MISSION §19, §34.4.
 */
import fs from 'node:fs';
import path from 'node:path';
import { localPathFor } from './lib/asset-path.mjs';
import { mergeAssetSources } from './lib/asset-sources.mjs';

const OUT = 'content';
fs.mkdirSync(OUT, { recursive: true });

const DAY_INDEX = {
  Lundi: 0,
  Mardi: 1,
  Mercredi: 2,
  Jeudi: 3,
  Vendredi: 4,
  Samedi: 5,
  Dimanche: 6,
};

function slugFromGuid(guid) {
  try {
    const p = new URL(guid).pathname.replace(/\/$/, '');
    return p.split('/').pop();
  } catch {
    return null;
  }
}

function buildWeeklyHours(oh) {
  // oh = { 'YYYYMMDD': { day_long, text, from, to, whole_day_closed } }
  const week = new Array(7).fill(null);
  if (oh && typeof oh === 'object') {
    for (const key of Object.keys(oh).sort()) {
      const e = oh[key];
      if (!e || !e.day_long) continue;
      const idx = DAY_INDEX[e.day_long];
      if (idx === undefined || week[idx]) continue; // 1re occurrence = horaire canonique
      const closed = e.whole_day_closed === 1 || e.whole_day_closed === '1' || !e.from;
      week[idx] = {
        day: idx,
        label: e.day_long,
        closed,
        from: e.from ? e.from.slice(0, 5) : undefined,
        to: e.to ? e.to.slice(0, 5) : undefined,
        text: (e.text || '').replace(/\s+/g, ' ').trim() || (closed ? 'Fermé' : ''),
      };
    }
  }
  // Complète les jours manquants comme fermés
  const labels = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  for (let i = 0; i < 7; i++) {
    if (!week[i]) week[i] = { day: i, label: labels[i], closed: true, text: 'Fermé' };
  }
  return week;
}

// ---------- Bureaux ----------
const raw = JSON.parse(fs.readFileSync('.source-snapshots/locations-raw.json', 'utf8'));
const bureaux = [];
for (const b of raw) {
  const slug = slugFromGuid(b.guid);
  if (!slug) continue;
  bureaux.push({
    id: String(b.id),
    slug,
    name: b.post_title,
    city: b.city || b.post_title,
    address: b.address || '',
    address2: b.address2 || '',
    zipcode: b.zipcode || '',
    country: b.country || 'BE',
    province: b.province || '',
    phone: (b.phone || '').replace(/\s+/g, ' ').trim(),
    phoneE164: b.phoneparsed ? '+' + String(b.phoneparsed).replace(/^0+/, '32').replace(/^\+/, '') : '',
    lat: Number(b.lat),
    lon: Number(b.lon),
    // thumbnail source (media CDN) — à localiser via assets:sync ; null tant que non téléchargé
    thumbnail: b.thumbnail ? localPathFor(b.thumbnail) : null,
    openingHours: buildWeeklyHours(b.opening_hours),
    disabled: !!b.disabled,
    disabledNotice: b.disabledNotice || '',
  });
}
// Tri : Belgique d'abord (site .be FR), puis NL, puis DE ; alphabétique intra-pays.
const COUNTRY_ORDER = { BE: 0, NL: 1, DE: 2 };
bureaux.sort((a, b) => {
  const ca = COUNTRY_ORDER[a.country] ?? 9;
  const cb = COUNTRY_ORDER[b.country] ?? 9;
  if (ca !== cb) return ca - cb;
  return a.name.localeCompare(b.name, 'fr');
});
// Mapping chemins locaux -> URL sources (pour assets:sync), hors content/
const thumbSources = {};
for (const b of raw) {
  if (b.thumbnail) thumbSources[localPathFor(b.thumbnail)] = b.thumbnail;
}
mergeAssetSources(thumbSources);
fs.writeFileSync(path.join(OUT, 'locations.json'), JSON.stringify(bureaux, null, 2));
console.log('content/locations.json :', bureaux.length, 'bureaux');

// ---------- Provinces ----------
const provMap = new Map();
for (const b of bureaux) {
  if (!b.province) continue;
  const slug = b.province
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (!provMap.has(slug))
    provMap.set(slug, { slug, name: b.province, country: b.country, bureauSlugs: [] });
  provMap.get(slug).bureauSlugs.push(b.slug);
}
const provinces = [...provMap.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
fs.writeFileSync(path.join(OUT, 'provinces.json'), JSON.stringify(provinces, null, 2));
console.log('content/provinces.json :', provinces.length, 'provinces');

// countries breakdown
const byCountry = {};
for (const b of bureaux) byCountry[b.country] = (byCountry[b.country] || 0) + 1;
console.log('Répartition pays:', JSON.stringify(byCountry));
