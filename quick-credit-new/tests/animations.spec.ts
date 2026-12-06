import { test, expect } from "@playwright/test";

test.describe("Scroll animations", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("stat counters count up to their target values", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Projets financés", { exact: true }).scrollIntoViewIfNeeded();
    // Les 3 compteurs atteignent leurs valeurs finales
    await expect(page.getByText("15 ans", { exact: true })).toBeVisible({ timeout: 5000 });
    await expect(page.getByText("5000+", { exact: true })).toBeVisible();
    await expect(page.getByText("98%", { exact: true })).toBeVisible();
  });

  test("below-the-fold sections reveal on scroll", async ({ page }) => {
    await page.goto("/");
    const heading = page.getByRole("heading", { name: "Ils ont concrétisé leur projet avec nous" });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible();
    await expect(heading).toHaveCSS("opacity", "1");
  });
});

test.describe("Reduced motion", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("content and counters are shown without animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByText("Projets financés", { exact: true }).scrollIntoViewIfNeeded();
    await expect(page.getByText("5000+", { exact: true })).toBeVisible();
    // Titres visibles immédiatement (pas d'état masqué)
    await expect(
      page.getByRole("heading", { name: /Un financement adapté à chaque projet/ })
    ).toBeVisible();
  });
});
