// Dev helper: screenshots of the running site (default http://localhost:3000).
// Usage: node scripts/dev/shot.mjs <outDir> <WxH[,touch]>... [--full] [--path=/]
import { chromium } from "@playwright/test";
import fs from "node:fs";
const args = process.argv.slice(2);
const out = args[0];
const full = args.includes("--full");
const route = (args.find((a) => a.startsWith("--path=")) ?? "--path=/").slice(7);
const sizes = args.slice(1).filter((a) => /^\d+x\d+/.test(a));
const base = process.env.BASE_URL || "http://localhost:3000";
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const s of sizes) {
  const [dims, flag] = s.split(",");
  const [w, h] = dims.split("x").map(Number);
  const touch = flag === "touch";
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch });
  await c.addInitScript(() => { try { sessionStorage.setItem("kingsman-intro-seen", "1"); sessionStorage.setItem("kingsman-promo-seen", "1"); localStorage.setItem("kingsman-age-notice", "1"); } catch {} });
  const p = await c.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 160)));
  await p.goto(base + route, { waitUntil: "networkidle", timeout: 120000 });
  await p.waitForTimeout(3500);
  await p.screenshot({ path: `${out}/${w}x${h}_top.png` });
  if (full) {
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += Math.round(h * 0.7)) { await p.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y); await p.waitForTimeout(220); }
    await p.waitForTimeout(1200);
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" })); await p.waitForTimeout(600);
    await p.screenshot({ path: `${out}/${w}x${h}_full.png`, fullPage: true });
  }
  const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log(`${w}x${h}${touch ? " touch" : ""}: overflow ${ov}px, errors ${errs.length ? JSON.stringify(errs.slice(0, 5)) : "none"}`);
  await c.close();
}
await b.close();
