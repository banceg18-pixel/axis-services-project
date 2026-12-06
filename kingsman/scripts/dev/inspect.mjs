// Dev helper: evaluate a snippet on the running page at a given viewport.
// Usage: node scripts/dev/inspect.mjs <WxH[,touch]> <js expression> [--path=/]
import { chromium } from "@playwright/test";
const [size, expr, ...rest] = process.argv.slice(2);
const route = (rest.find((a) => a.startsWith("--path=")) ?? "--path=/").slice(7);
const [dims, flag] = size.split(",");
const [w, h] = dims.split("x").map(Number);
const touch = flag === "touch";
const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch });
await c.addInitScript(() => { try { sessionStorage.setItem("kingsman-intro-seen", "1"); sessionStorage.setItem("kingsman-promo-seen", "1"); localStorage.setItem("kingsman-age-notice", "1"); } catch {} });
const p = await c.newPage();
await p.goto((process.env.BASE_URL || "http://localhost:3000") + route, { waitUntil: "networkidle", timeout: 120000 });
await p.waitForTimeout(2500);
console.log(JSON.stringify(await p.evaluate(expr), null, 1));
await b.close();
