/**
 * Registre des URL sources d'assets (localPath -> sourceUrl), utilisé par
 * assets:sync. Vit dans registry/ (dossier autorisé à contenir le domaine
 * source — MISSION §26), pour garder content/ sans référence au domaine source.
 */
import fs from 'node:fs';
import path from 'node:path';

const FILE = path.join('registry', 'asset-sources.json');

export function mergeAssetSources(entries) {
  let existing = {};
  try {
    existing = JSON.parse(fs.readFileSync(FILE, 'utf8')).sources || {};
  } catch {}
  for (const [local, src] of Object.entries(entries)) {
    if (local && src) existing[local] = src;
  }
  fs.mkdirSync('registry', { recursive: true });
  fs.writeFileSync(
    FILE,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        note: 'Mapping chemin local -> URL source, pour assets:sync. Dossier autorisé (MISSION §26).',
        sources: existing,
      },
      null,
      2,
    ),
  );
  return Object.keys(existing).length;
}
