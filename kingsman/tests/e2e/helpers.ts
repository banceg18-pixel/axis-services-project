import type { Page } from "@playwright/test";

/** Collects console errors, uncaught exceptions and failed requests. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("response", (r) => {
    if (r.status() >= 400 && !r.url().endsWith("/does-not-exist/")) errors.push(`http ${r.status()} ${r.url()}`);
  });
  return errors;
}

/** Marks the intro and the 18+ notice as already seen so tests start on the page itself. */
export async function skipIntro(page: Page) {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem("kingsman-intro-seen", "1");
      localStorage.setItem("kingsman-age-gate", "1");
    } catch {
      /* ignore */
    }
  });
}

/** Scrolls the whole page in steps so lazy images and scroll triggers fire. */
export async function scrollThrough(page: Page, step = 600) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += step) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(120);
  }
}
