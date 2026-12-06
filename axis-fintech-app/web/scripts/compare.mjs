// Phase 8: full-page original vs clone through the shared harness, one browser at a time (low-RAM PC).
// Usage: node scripts/compare.mjs [--widths=1440,1200,810,390] [--refresh-ref] [routes...]   (clone must be built in out/)
import fs from 'node:fs';
import path from 'node:path';
import { openPage, stabilize, stitchedPage, launchBrowser, stopClone, WIDTHS_A, ROOT } from './lib/harness.mjs';
import { comparePng } from './lib/compare.mjs';

const args = process.argv.slice(2);
const flag = (n) => args.find((a) => a.startsWith(`--${n}`));
const widths = flag('widths') ? flag('widths').split('=')[1].split(',').map(Number) : WIDTHS_A;
let routes = args.filter((a) => !a.startsWith('--'));
if (!routes.length) routes = fs.readFileSync(path.join(ROOT, 'reference/html/urls.txt'), 'utf8').trim().split(/\r?\n/)
  .map((u) => new URL(u).pathname).filter((r) => r !== '/this-page-does-not-exist');
const slug = (r) => (r === '/' ? 'index' : r.slice(1).replace(/\//g, '_'));

async function shot(target, route, width, file) {
  const browser = await launchBrowser();
  try {
    const { ctx, page, missing, errors } = await openPage({ target, route, width, browser, maskRandom: true });
    await stabilize(page);
    await stitchedPage(page, file);
    await ctx.close();
    return { missing: missing.length, errors: errors.length };
  } finally { await browser.close(); }
}

const reportFile = path.join(ROOT, 'compare/report.json');
const report = fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : {};
for (const route of routes) for (const width of widths) {
  const s = slug(route);
  const ref = path.join(ROOT, `reference/screenshots/${s}/${width}/full.png`);
  const clone = path.join(ROOT, `compare/${s}/${width}/clone.png`);
  try {
    const refInfo = (!fs.existsSync(ref) || flag('refresh-ref')) ? await shot('original', route, width, ref) : null;
    const cloneInfo = await shot('clone', route, width, clone);
    const r = comparePng(ref, clone, path.join(ROOT, `compare/${s}/${width}/strip.png`));
    report[`${route} @${width}`] = { pixels: +(r.ratio * 100).toFixed(3), heightDelta: r.heightDelta, ref: refInfo, clone: cloneInfo,
      ok: r.ratio <= 0.02 && Math.abs(r.heightDelta) <= 2 };
    console.log(route, width, report[`${route} @${width}`]);
  } catch (e) { console.log('FAIL', route, width, e.message.split('\n')[0]); }
  fs.mkdirSync(path.dirname(reportFile), { recursive: true });
  fs.writeFileSync(reportFile, JSON.stringify(report, null, 1));
}
await stopClone();
