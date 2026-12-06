// Étape D — rendered DOM, geometry, full-page screenshot. usage: node scripts/capture.mjs ref|clone [widths] [pages]
import { chromium } from 'playwright'; import fs from 'node:fs';
import { ORIGIN, CLONE, WIDTHS_A, PAGES, prepare, geometry, pool, stitched } from './lib.mjs';
const mode = process.argv[2] || 'ref', base = mode === 'ref' ? ORIGIN : CLONE, root = mode === 'ref' ? 'reference' : 'compare/_clone';
const widths = process.argv[3] ? process.argv[3].split(',').map(Number) : WIDTHS_A;
const pages = process.argv[4] ? process.argv[4].split(',') : Object.keys(PAGES);
const b = await chromium.launch(); const jobs = pages.flatMap(p => widths.map(w => [p, w]));
await pool(jobs, 4, async ([p, w]) => {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
  await prepare(page, base + PAGES[p]);
  for (const d of ['dom', 'geometry', 'screenshots']) fs.mkdirSync(`${root}/${d}/${p}`, { recursive: true });
  if (mode === 'ref') fs.writeFileSync(`${root}/dom/${p}/${w}.html`, await page.content());
  fs.writeFileSync(`${root}/geometry/${p}/${w}.json`, JSON.stringify(await geometry(page)));
  await page.screenshot({ path: `${root}/screenshots/${p}/${w}-top.png` });
  await stitched(page, `${root}/screenshots/${p}/${w}.png`);
  const h = await page.evaluate(() => [document.documentElement.scrollHeight, document.documentElement.scrollWidth]);
  console.log(mode, p, w, 'h', h[0], 'sw', h[1]); await ctx.close();
});
await b.close();
