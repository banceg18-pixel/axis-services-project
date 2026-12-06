// Dev helper: screenshot one element (selector) at given viewports.
// Usage: node scripts/dev/section.mjs <outDir> <selector> <WxH[,touch]>...
import { chromium } from "@playwright/test";
import fs from "node:fs";
const [out, sel, ...sizes] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const s of sizes) {
  const [dims, flag] = s.split(",");
  const [w, h] = dims.split("x").map(Number);
  const touch = flag === "touch";
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch, reducedMotion: "reduce" });
  await c.addInitScript(() => { try { sessionStorage.setItem("kingsman-intro-seen", "1"); sessionStorage.setItem("kingsman-promo-seen", "1"); localStorage.setItem("kingsman-age-notice", "1"); } catch {} });
  const p = await c.newPage();
  await p.goto((process.env.BASE_URL || "http://localhost:3000") + "/", { waitUntil: "networkidle", timeout: 120000 });
  await p.waitForTimeout(1500);
  const el = p.locator(sel).first();
  await el.scrollIntoViewIfNeeded();
  await p.waitForTimeout(800);
  await el.screenshot({ path: `${out}/${sel.replace(/[^a-z0-9]/gi, "")}_${w}.png` });
  await c.close();
}
await b.close();
