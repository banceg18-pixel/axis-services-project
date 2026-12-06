// Generate every brand photo listed in brand/prompts.json with scripts/gemini-image.mjs, then rebuild the site images.
// usage: node scripts/gemini-batch.mjs [slotPrefix] [--force] [--dry-run]
//   slotPrefix  only slots starting with it (e.g. products/)
//   --force     regenerate even if brand/photos/<slot>.png exists
//   --dry-run   validate prompts.json and list what would run (no API call)
// Doc: docs/IMAGES-PROMPTS.md
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2), force = args.includes('--force'), dry = args.includes('--dry-run');
const prefix = args.find((a) => !a.startsWith('--')) ?? '';
const ASPECTS = ['1:1', '3:4', '4:3', '4:5', '5:4', '2:3', '3:2', '9:16', '16:9', '21:9'];
const entries = JSON.parse(fs.readFileSync('brand/prompts.json', 'utf8'));
const out = (slot) => `brand/photos/${slot}.png`;

// self-check: valid aspects, unique slots; refs must exist or be produced by an earlier entry
const seen = new Set();
for (const e of entries) {
  if (!ASPECTS.includes(e.aspect) || !e.prompt || seen.has(e.slot)) throw new Error('bad entry ' + e.slot);
  for (const r of e.refs) if (!fs.existsSync(r) && !seen.has(r.replace(/^brand\/photos\/|\.png$/g, ''))) throw new Error(`${e.slot}: ref ${r} is neither on disk nor generated earlier`);
  seen.add(e.slot);
}

const done = [], skipped = [], failed = [];
let streak = 0;
for (const e of entries.filter((x) => x.slot.startsWith(prefix))) {
  if (!force && fs.existsSync(out(e.slot))) { skipped.push(e.slot); continue; }
  const refs = e.refs.filter((r) => fs.existsSync(r) || (console.warn(`  ${e.slot}: ref ${r} missing, ignored`), false));
  console.log(`→ ${e.slot} (${e.aspect}, ${refs.length} ref)`);
  if (dry) { done.push(e.slot); continue; }
  const r = spawnSync(process.execPath, ['scripts/gemini-image.mjs', e.slot, e.aspect, e.prompt, ...refs], { stdio: 'inherit' });
  if (r.status === 0) { done.push(e.slot); streak = 0; } else { failed.push(e.slot); streak++; }
  // quota/billing errors fail every call: stop instead of burning retries on all slots
  if (streak >= 3) { console.error('3 failures in a row — stopping (billing/quota? see docs/IMAGES-PROMPTS.md)'); break; }
}
console.log(`\n${dry ? 'would generate' : 'generated'}: ${done.length}  skipped (exists): ${skipped.length}  failed: ${failed.length}`);
if (failed.length) console.log('failed:', failed.join(', '));
if (!dry && done.length) {
  for (const s of ['scripts/brand-assets.mjs', 'scripts/optimize-images.mjs']) {
    const r = spawnSync(process.execPath, [s], { stdio: 'inherit' });
    if (r.status !== 0) process.exit(r.status ?? 1);
  }
}
process.exit(failed.length ? 1 : 0);
