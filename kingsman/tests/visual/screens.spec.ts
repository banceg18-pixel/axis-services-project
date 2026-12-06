import { expect, test } from "@playwright/test";
import { skipIntro } from "../e2e/helpers";

/**
 * Visual capture across the control widths of the brief. Full-page captures
 * are attached to the HTML report for review (and diffed against the
 * reference with scripts/shoot.mjs, see docs/test-report.md).
 */
const SIZES = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

test.describe.configure({ mode: "parallel" });

for (const size of SIZES) {
  test(`home @ ${size.width}×${size.height}`, async ({ browser }, info) => {
    test.skip(info.project.name !== "desktop", "sizes are set explicitly");
    const mobile = size.width < 768;
    const ctx = await browser.newContext({ viewport: size, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await skipIntro(page);
    await page.goto("/", { waitUntil: "networkidle" });
    const shot = await page.screenshot({ fullPage: true });
    await info.attach(`home-${size.width}`, { body: shot, contentType: "image/png" });
    // the hero title and main CTA are inside the first screen
    await expect(page.locator("h1")).toBeInViewport();
    await expect(page.locator("#top a").first()).toBeInViewport();
    await ctx.close();
  });
}
