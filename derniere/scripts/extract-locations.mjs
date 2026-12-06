// Extrait le tableau des 190 bureaux passé à LocationFinder([...]) dans la home.
import fs from 'node:fs';

const h = fs.readFileSync('.source-snapshots/home-fr.html', 'utf8');
const marker = 'LocationFinder([';
const start = h.indexOf(marker);
if (start < 0) {
  console.error('LocationFinder([ introuvable');
  process.exit(1);
}
const arrStart = start + marker.length - 1; // sur le '['
let depth = 0;
let end = -1;
let inStr = false;
let esc = false;
for (let i = arrStart; i < h.length; i++) {
  const ch = h[i];
  if (inStr) {
    if (esc) esc = false;
    else if (ch === '\\') esc = true;
    else if (ch === '"') inStr = false;
    continue;
  }
  if (ch === '"') inStr = true;
  else if (ch === '[') depth++;
  else if (ch === ']') {
    depth--;
    if (depth === 0) {
      end = i;
      break;
    }
  }
}
if (end < 0) {
  console.error('Fin du tableau introuvable');
  process.exit(1);
}
const raw = h.slice(arrStart, end + 1);
let data;
try {
  data = JSON.parse(raw);
} catch (e) {
  console.error('JSON.parse a échoué:', e.message);
  fs.writeFileSync('.source-snapshots/locations-raw.txt', raw);
  process.exit(1);
}
fs.mkdirSync('.source-snapshots', { recursive: true });
fs.writeFileSync('.source-snapshots/locations-raw.json', JSON.stringify(data, null, 2));
console.log('Bureaux extraits:', data.length);
const sample = data[1];
console.log('Clés d\'un bureau:', Object.keys(sample).join(', '));
console.log('Exemple:', JSON.stringify({
  id: sample.id, cdn_id: sample.cdn_id, post_title: sample.post_title,
  guid: sample.guid, zipcode: sample.zipcode, country: sample.country,
  lat: sample.lat, lon: sample.lon, type: sample.type, province: sample.province,
  thumbnail: sample.thumbnail,
}, null, 2));
// Provinces & pays distincts
const provinces = [...new Set(data.map((d) => d.province))].sort();
const countries = [...new Set(data.map((d) => d.country))].sort();
console.log('Pays:', countries.join(', '));
console.log('Provinces:', provinces.join(' | '));
