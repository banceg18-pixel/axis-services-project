import { test, expect } from "@playwright/test";

test.describe("Animations au défilement", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("les compteurs atteignent leurs valeurs", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Clients financés", { exact: true }).scrollIntoViewIfNeeded();
    await expect(page.getByText("2 min", { exact: true })).toBeVisible({ timeout: 5000 });
    await expect(page.getByText("100%", { exact: true })).toBeVisible();
  });

  test("les sections sous la ligne de flottaison apparaissent", async ({ page }) => {
    await page.goto("/");
    const heading = page.getByRole("heading", { name: /vous simplifier la vie/ });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible();
  });
});

test.describe("Reduced motion", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("contenu et compteurs visibles sans animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByText("Clients financés", { exact: true }).scrollIntoViewIfNeeded();
    await expect(page.getByText("2 min", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Un crédit pour chaque projet/ })).toBeVisible();
  });
});
