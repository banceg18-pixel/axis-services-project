import { test, expect } from "@playwright/test";

const WIDTHS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 390, height: 844 },
];

const PAGES = ["/", "/prets", "/simulation", "/demande", "/comment-ca-marche", "/faq", "/a-propos", "/blog", "/contact"];

for (const vp of WIDTHS) {
  test.describe(`Pas de débordement horizontal — ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });
    for (const path of PAGES) {
      test(`${path}`, async ({ page }) => {
        await page.goto(path, { waitUntil: "load" });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(overflow, `débordement horizontal sur ${path}`).toBeLessThanOrEqual(2);
      });
    }
  });
}

test.describe("Mode de navigation selon la largeur", () => {
  test("desktop affiche la nav inline", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Ouvrir le menu" })).toBeHidden();
  });

  test("mobile affiche le hamburger", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Ouvrir le menu" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeHidden();
  });
});
