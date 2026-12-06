import { test, expect } from "@playwright/test";

test.describe("CTAs", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("header CTA opens the simulator page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("banner").getByRole("link", { name: "Simuler mon prêt" }).click();
    await expect(page).toHaveURL(/\/simulation$/);
  });

  test("hero CTA jumps to the on-page simulator", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("main").getByRole("link", { name: "Simuler mon prêt" }).first().click();
    await expect(page).toHaveURL(/#simulateur/);
    await expect(page.getByRole("heading", { name: /Estimez votre mensualité/ })).toBeVisible();
  });

  test("solution card opens its detail page", async ({ page }) => {
    await page.goto("/solutions");
    await page.getByRole("link", { name: /Prêt immobilier/ }).first().click();
    await expect(page).toHaveURL(/\/solutions\/pret-immobilier$/);
    await expect(page.getByRole("heading", { name: "Prêt immobilier" })).toBeVisible();
  });
});

test.describe("Actualités — interactions", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("category filter narrows results", async ({ page }) => {
    await page.goto("/actualites");
    await page.getByRole("button", { name: "Conseils" }).click();
    // Un article Conseils reste, l'article Actualités est filtré.
    await expect(
      page.getByRole("link", { name: /Réussir son premier achat immobilier/ })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /nouvelle agence à Lyon/ })
    ).toHaveCount(0);
  });

  test("search filters by keyword", async ({ page }) => {
    await page.goto("/actualites");
    await page.getByLabel("Rechercher par mot-clé").fill("locatif");
    await expect(page.getByRole("link", { name: /Investissement locatif : comment financer/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /nouvelle agence à Lyon/ })).toHaveCount(0);
  });

  test("Load More reveals additional posts", async ({ page }) => {
    await page.goto("/actualites");
    const before = await page.locator("a[href^='/actualites/']").count();
    const loadMore = page.getByRole("button", { name: "Voir plus d'articles" });
    await expect(loadMore).toBeVisible();
    await loadMore.click();
    const after = await page.locator("a[href^='/actualites/']").count();
    expect(after).toBeGreaterThan(before);
  });
});

test.describe("Contact form", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("validates required fields", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Envoyer le message" }).click();
    await expect(page.getByText("Merci d'indiquer votre nom complet.")).toBeVisible();
    await expect(page.getByText("Merci d'indiquer votre e-mail.")).toBeVisible();
  });

  test("rejects an invalid email", async ({ page }) => {
    await page.goto("/contact");
    await page.getByLabel("Nom complet*").fill("Jean Dupont");
    await page.getByLabel("E-mail*").fill("pas-un-email");
    await page.getByRole("button", { name: "Envoyer le message" }).click();
    await expect(page.getByText("Saisissez une adresse e-mail valide.")).toBeVisible();
  });

  test("submits successfully and shows confirmation", async ({ page }) => {
    await page.goto("/contact");
    await page.getByLabel("Nom complet*").fill("Jean Dupont");
    await page.getByLabel("E-mail*").fill("jean@example.com");
    await page.getByLabel("Message").fill("Je souhaite étudier un financement.");
    await page.getByRole("button", { name: "Envoyer le message" }).click();
    await expect(page.getByRole("heading", { name: "Message envoyé" })).toBeVisible();
  });
});
