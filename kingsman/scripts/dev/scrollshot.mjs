// Dev helper: scrolls through one element like a visitor (animations on) and
// takes a viewport screenshot every ~80 % of the viewport height.
// Usage: node scripts/dev/scrollshot.mjs <outDir> <selector> <WxH[,touch]> [--path=/]
import { chromium } from "@playwright/test";
import fs from "node:fs";
const args = process.argv.slice(2);
const [out, sel, size] = args;
const route = (args.find((a) => a.startsWith("--path=")) ?? "--path=/").slice(7);
const base = process.env.BASE_URL || "http://localhost:3000";
fs.mkdirSync(out, { recursive: true });
const [dims, flag] = size.split(",");
const [w, h] = dims.split("x").map(Number);
const touch = flag === "touch";
const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch });
await c.addInitScript(() => {
  try {
    sessionStorage.setItem("kingsman-intro-seen", "1");
    sessionStorage.setItem("kingsman-promo-seen", "1");
    localStorage.setItem("kingsman-age-notice", "1");
  } catch {}
});
const p = await c.newPage();
await p.goto(base + route, { waitUntil: "networkidle", timeout: 120000 });
await p.waitForTimeout(1500);
const { top, height } = await p.evaluate((s) => {
  const r = document.querySelector(s).getBoundingClientRect();
  return { top: r.top + scrollY, height: r.height };
}, sel);
// approach gradually so scroll-triggered entrances run
for (let y = Math.max(0, top - 2 * h); y < top; y += Math.round(h * 0.5)) {
  await p.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y);
  await p.waitForTimeout(150);
}
let i = 0;
for (let y = top - Math.round(h * 0.1); y < top + height; y += Math.round(h * 0.8)) {
  await p.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y);
  await p.waitForTimeout(1400);
  await p.screenshot({ path: `${out}/${w}_${String(i++).padStart(2, "0")}.png` });
}
console.log(`${i} shots`);
await b.close();
