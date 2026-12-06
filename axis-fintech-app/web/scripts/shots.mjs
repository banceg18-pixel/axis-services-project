// Étape D step 4 / Phase 8: stitched full-page captures through the harness.
// Usage: node scripts/shots.mjs <original|clone> [--widths=1440,1200,810,390] [routes...]
import fs from 'node:fs';
import path from 'node:path';
import { openPage, stabilize, stitchedPage, launchBrowser, stopClone, WIDTHS_A, ROOT } from './lib/harness.mjs';

const args = process.argv.slice(2);
const target = args[0];
if (target !== 'original' && target !== 'clone') { console.error('target must be original|clone'); process.exit(2); }
const flag = (n) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
const widths = flag('widths') ? flag('widths').split(',').map(Number) : WIDTHS_A;
let routes = args.slice(1).filter((a) => !a.startsWith('--'));
if (!routes.length) routes = fs.readFileSync(path.join(ROOT, 'reference/html/urls.txt'), 'utf8').trim().split(/\r?\n/)
  .map((u) => new URL(u).pathname).filter((r) => r !== '/this-page-does-not-exist');
const slug = (r) => (r === '/' ? 'index' : r.slice(1).replace(/\//g, '_'));
const file = (r, w) => target === 'original'
  ? path.join(ROOT, `reference/screenshots/${slug(r)}/${w}/full.png`)
  : path.join(ROOT, `compare/${slug(r)}/${w}/clone.png`);

for (const route of routes) for (const width of widths) {
  const out = file(route, width);
  // One browser per capture: a reused browser hung on the next goto after a stabilize (DECISIONS).
  const browser = await launchBrowser();
  try {
    const { ctx, page, missing, errors } = await openPage({ target, route, width, browser, maskRandom: true });
    await stabilize(page);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await stitchedPage(page, out);
    await ctx.close();
    console.log(target, route, width, '→', path.relative(ROOT, out), `missing:${missing.length} errors:${errors.length}`);
  } finally { await browser.close(); }
}
await stopClone();
