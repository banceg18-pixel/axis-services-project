import { test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

/**
 * Captures full-page screenshots of every route at desktop and mobile widths.
 * Output: docs/comparison/<viewport>/<route>.png — place matching captures of the
 * reference site alongside them for side-by-side visual comparison.
 */

const routes = [
  "/",
  "/product/expense-management",
  "/product/budget-control",
  "/product/payment-invoicing",
  "/product/accounting-sync",
  "/pricing",
  "/security",
  "/integrations",
  "/customer-stories",
  "/customer-stories/how-fuse-helped-skyline-labs-close-in-11-hrs",
  "/about",
  "/career",
  "/contact",
  "/changelog",
  "/privacy-policy",
  "/terms-of-service",
  "/cookie-policy",
  "/this-page-does-not-exist",
];

const slug = (r: string) => (r === "/" ? "home" : r.replace(/^\//, "").replace(/\//g, "_"));

for (const route of routes) {
  test(`capture ${route}`, async ({ page }, testInfo) => {
    const vp = testInfo.project.name; // "desktop" | "mobile"
    const dir = path.join("docs", "comparison", vp);
    fs.mkdirSync(dir, { recursive: true });
    await page.goto(route, { waitUntil: "networkidle" });
    // Let reveal-on-scroll animations settle by scrolling through the page.
    await page.evaluate(async () => {
      await new Promise<void>((resolve) => {
        let y = 0;
        const step = () => {
          window.scrollTo(0, y);
          y += window.innerHeight;
          if (y < document.body.scrollHeight) setTimeout(step, 60);
          else { window.scrollTo(0, 0); setTimeout(resolve, 300); }
        };
        step();
      });
    });
    await page.screenshot({ path: path.join(dir, `${slug(route)}.png`), fullPage: true });
  });
}
