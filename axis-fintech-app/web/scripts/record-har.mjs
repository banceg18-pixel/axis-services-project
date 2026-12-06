// Étape A: build the frozen HAR archive from the live site, one file per (route, width).
// Usage: node scripts/record-har.mjs [--all] [--widths=1440,390] [--force] [routes...]
import fs from 'node:fs';
import path from 'node:path';
import { openPage, stabilize, launchBrowser, harFile, WIDTHS_A, ROOT } from './lib/harness.mjs';

const args = process.argv.slice(2);
const flag = (n) => args.find((a) => a.startsWith(`--${n}`));
const widths = flag('widths') ? flag('widths').split('=')[1].split(',').map(Number) : WIDTHS_A;
let routes = args.filter((a) => !a.startsWith('--'));
if (flag('all')) routes = fs.readFileSync(path.join(ROOT, 'reference/html/urls.txt'), 'utf8').trim().split(/\r?\n/)
  .map((u) => new URL(u).pathname);
const jobs = routes.flatMap((route) => widths.map((width) => ({ route, width })))
  .filter((j) => flag('force') || !fs.existsSync(harFile(j.route, j.width)));
console.log(`${jobs.length} recordings`);

async function run({ route, width }) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const browser = await launchBrowser(); // fresh browser per recording (reused one hangs, see DECISIONS)
    try {
      const { ctx, page } = await openPage({ target: 'record', route, width, browser, freezeClock: !/404|does-not-exist/.test(route) });
      await stabilize(page, { preloaderMs: 4000, settleMs: 1000 }); // 404: real clock, the game crashes the renderer under frame-stepping (see LIMITATIONS)
      await ctx.close(); // HAR written on close
      console.log('recorded', route, width);
      return;
    } catch (e) { console.log('FAIL', route, width, attempt, e.message.split('\n')[0]); }
    finally { await browser.close(); }
  }
}
const queue = [...jobs];
await Promise.all(Array.from({ length: Number(process.env.JOBS ?? 1) }, async () => { while (queue.length) await run(queue.shift()); }));
