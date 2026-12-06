// Dev helper: exercise the order flow and the promo pop-up, with screenshots.
import { chromium } from "@playwright/test";
import fs from "node:fs";
const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
for (const [w, h, touch] of [[1440, 900, false], [390, 844, true]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch });
  await c.addInitScript(() => { try { sessionStorage.setItem("kingsman-intro-seen", "1"); localStorage.setItem("kingsman-age-notice", "1"); } catch {} });
  const p = await c.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 160)));
  await p.goto("http://localhost:3000/", { waitUntil: "networkidle", timeout: 120000 });
  await p.waitForTimeout(2000);
  // promo pop-up: scroll, then wait > 8 s
  const t0 = Date.now();
  await p.mouse.wheel(0, 600); await p.evaluate(() => window.scrollTo(0, 900));
  await p.waitForTimeout(4000);
  const early = await p.locator('[role="dialog"]').count();
  await p.waitForTimeout(5200);
  const shown = await p.locator('[role="dialog"]').count();
  await p.screenshot({ path: `${out}/${w}_promo.png` });
  console.log(w, "promo early:", early, "after", Math.round((Date.now() - t0) / 1000), "s:", shown);
  await p.getByRole("button", { name: "J'en profite" }).click();
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${out}/${w}_checkout_promo.png` });
  const summary = await p.locator('[role="dialog"]').innerText();
  console.log(w, "summary:", summary.replace(/\s+/g, " ").slice(0, 260));
  const pay = p.getByRole("button", { name: /Payer par carte/ });
  console.log(w, "pay disabled before consent:", await pay.isDisabled());
  await p.locator('[role="dialog"] input[type="checkbox"]').check({ force: true });
  console.log(w, "pay disabled after consent:", await pay.isDisabled());
  await pay.click();
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${out}/${w}_unavailable.png` });
  const wa = await p.locator('[role="dialog"] a[href^="https://wa.me/"]').getAttribute("href");
  console.log(w, "fallback whatsapp:", decodeURIComponent(wa ?? "none").slice(0, 200));
  await p.keyboard.press("Escape");
  await p.waitForTimeout(400);
  console.log(w, "dialog closed by Escape:", (await p.locator('[role="dialog"]').count()) === 0);
  // offer with delivery choice
  await p.locator("#offres").scrollIntoViewIfNeeded();
  await p.locator('[data-id="decouverte"] button').click();
  await p.waitForTimeout(700);
  await p.locator('[role="dialog"] label', { hasText: "Retrait gratuit" }).click();
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${out}/${w}_checkout_decouverte.png` });
  const totals = await p.locator('[role="dialog"] dl').innerText();
  console.log(w, "decouverte retrait totals:", totals.replace(/\s+/g, " "));
  console.log(w, "errors:", errs.length ? errs : "none");
  await c.close();
}
// API: not configured -> 503, bad input
const r1 = await fetch("http://localhost:3000/api/checkout/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ offerId: "boite", adultAndTerms: true }) });
console.log("api POST without keys:", r1.status, await r1.text());
await b.close();
