import { test, expect } from "@playwright/test";

test.describe("Navigation — desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("primary nav links route correctly", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Nos solutions" }).click();
    await expect(page).toHaveURL(/\/solutions$/);
    await expect(page.getByRole("heading", { name: /Une solution de financement pour chaque projet/ })).toBeVisible();

    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Nos conseillers" }).click();
    await expect(page).toHaveURL(/\/conseillers$/);
  });

  test("logo returns home", async ({ page }) => {
    await page.goto("/a-propos");
    await page.getByRole("link", { name: /QuickConfort — accueil/ }).first().click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("footer solution links resolve", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Nos solutions" }).getByRole("link", { name: "Investissement locatif" }).click();
    await expect(page).toHaveURL(/\/solutions\/investissement-locatif$/);
    await expect(page.getByRole("heading", { name: "Investissement locatif" })).toBeVisible();
  });
});

test.describe("Navigation — mobile menu", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("hamburger opens, navigates, and closes with Escape", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Ouvrir le menu" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    // Échap ferme
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // Réouvrir et naviguer
    await page.getByRole("button", { name: "Ouvrir le menu" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "Contact" }).click();
    await expect(page).toHaveURL(/\/contact$/);
  });
});
