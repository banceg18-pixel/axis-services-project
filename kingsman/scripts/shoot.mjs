// Screenshot sweep of a local page: viewport captures every 80 % of the
// viewport height (after letting scroll-triggered animations settle) plus
// console/page errors. Used for visual review and the reference comparison.
// Usage: node scripts/shoot.mjs <path> <outDir> [w x h ...]   e.g. / shots 1440x900 390x844
import { chromium } from "@playwright/test";
import fs from "node:fs";

const [, , route = "/", outDir = "shots", ...sizes] = process.argv;
const BASE = process.env.BASE_URL || "http://localhost:4173";
const viewports = (sizes.length ? sizes : ["1440x900", "390x844"]).map((s) => {
  const [w, h] = s.split("x").map(Number);
  return { width: w, height: h };
});
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
for (const vp of viewports) {
  const mobile = vp.width < 768;
  const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("response", (r) => r.status() >= 400 && errors.push(`http ${r.status()}: ${r.url()}`));
  await page.goto(BASE + route, { waitUntil: "networkidle" });
  await page.waitForTimeout(3200);
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = Math.round(vp.height * 0.8);
  let i = 0;
  for (let y = 0; y < H; y += step) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(1100);
    await page.screenshot({ path: `${outDir}/${vp.width}_s${String(i).padStart(2, "0")}_${y}.png` });
    i++;
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  console.log(`${vp.width}x${vp.height}: height ${H}, ${i} shots, horizontal overflow ${overflow}px`);
  if (errors.length) console.log(errors.join("\n"));
  await ctx.close();
}
await browser.close();
