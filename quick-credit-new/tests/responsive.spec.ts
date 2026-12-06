import { test, expect } from "@playwright/test";

const WIDTHS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
];

const PAGES = ["/", "/a-propos", "/solutions", "/conseillers", "/actualites", "/contact", "/simulation"];

for (const vp of WIDTHS) {
  test.describe(`No horizontal overflow — ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });
    for (const path of PAGES) {
      test(`${path}`, async ({ page }) => {
        await page.goto(path, { waitUntil: "load" });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(2);
      });
    }
  });
}

test.describe("Navigation mode by width", () => {
  test("desktop shows inline nav", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Ouvrir le menu" })).toBeHidden();
  });

  test("mobile shows hamburger", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Ouvrir le menu" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeHidden();
  });
});
