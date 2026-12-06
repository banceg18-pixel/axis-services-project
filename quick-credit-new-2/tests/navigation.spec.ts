import { test, expect } from "@playwright/test";

test.describe("Navigation — desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("primary nav links route correctly", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Nos prêts" }).click();
    await expect(page).toHaveURL(/\/prets$/);
    await expect(page.getByRole("heading", { name: /Un crédit pour chaque projet/ })).toBeVisible();

    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "FAQ" }).click();
    await expect(page).toHaveURL(/\/faq$/);
  });

  test("logo returns home", async ({ page }) => {
    await page.goto("/a-propos");
    await page.getByRole("link", { name: /QuickConso — accueil/ }).first().click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("footer loan links resolve", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Nos prêts" }).getByRole("link", { name: "Prêt auto" }).click();
    await expect(page).toHaveURL(/\/prets\/pret-auto$/);
  });
});

test.describe("Navigation — mobile menu", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("hamburger opens, navigates, and closes with Escape", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Ouvrir le menu" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.getByRole("button", { name: "Ouvrir le menu" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "Blog" }).click();
    await expect(page).toHaveURL(/\/blog$/);
  });
});
