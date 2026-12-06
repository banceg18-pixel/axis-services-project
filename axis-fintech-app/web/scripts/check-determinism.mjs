// Phase 0 step 8: two successive captures of the same page must differ by < 0.1 % pixels.
// Usage: node scripts/check-determinism.mjs [original|record|live|clone] [route] [width]
import path from 'node:path';
import fs from 'node:fs';
import { openPage, stabilize, fullPage, closeBrowser, stopClone, ROOT } from './lib/harness.mjs';
import { comparePng } from './lib/compare.mjs';

const [target = 'original', route = '/', width = '1440'] = process.argv.slice(2);
const dir = path.join(ROOT, 'compare/determinism', target);
const shots = [];
for (const run of [1, 2]) {
  const { ctx, page, missing, errors } = await openPage({ target, route, width: +width });
  await stabilize(page);
  const f = path.join(dir, `run${run}.png`);
  await fullPage(page, f);
  shots.push(f);
  console.log(`run${run}: missing=${missing.length} errors=${errors.length}`);
  if (missing.length) console.log('  missing sample:', missing.slice(0, 5));
  await ctx.close();
}
const r = comparePng(shots[0], shots[1], path.join(dir, 'diff.png'));
const ok = r.ratio < 0.001;
console.log(`diff ${(r.ratio * 100).toFixed(4)} % (${r.diffPixels}/${r.total}), height delta ${r.heightDelta}px → ${ok ? 'OK' : 'KO'}`);
fs.writeFileSync(path.join(dir, 'result.json'), JSON.stringify({ target, route, width: +width, ...r, ok }, null, 2));
await closeBrowser(); await stopClone();
process.exit(ok ? 0 : 1);
