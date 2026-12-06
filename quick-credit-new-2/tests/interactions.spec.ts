import { test, expect } from "@playwright/test";

test.describe("CTAs & cartes", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("hero CTA leads to the simulator", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("main").getByRole("link", { name: "Simuler mon crédit" }).first().click();
    await expect(page).toHaveURL(/\/simulation$/);
  });

  test("product card opens its detail page", async ({ page }) => {
    await page.goto("/prets");
    await page.getByRole("link", { name: /Prêt personnel/ }).first().click();
    await expect(page).toHaveURL(/\/prets\/pret-personnel$/);
    await expect(page.getByRole("heading", { name: "Prêt personnel" })).toBeVisible();
  });
});

test.describe("Blog — filtre", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("category filter narrows the grid", async ({ page }) => {
    await page.goto("/blog");
    await page.getByRole("button", { name: "Actualités" }).click();
    await expect(page.getByRole("link", { name: /signature 100 % électronique/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Comprendre le TAEG/ })).toHaveCount(0);
  });
});

test.describe("FAQ — accordéon", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("opening a question reveals its answer", async ({ page }) => {
    await page.goto("/faq");
    await page.getByRole("button", { name: /La simulation est-elle gratuite/ }).click();
    await expect(page.getByText(/ne vous engage à rien/)).toBeVisible();
  });
});

test.describe("Formulaire de contact", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("validates required fields", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Envoyer le message" }).click();
    await expect(page.getByText("Indiquez votre nom.")).toBeVisible();
    await expect(page.getByText("Indiquez votre e-mail.")).toBeVisible();
  });

  test("rejects an invalid email", async ({ page }) => {
    await page.goto("/contact");
    await page.getByLabel("Nom complet*").fill("Jean Dupont");
    await page.getByLabel("E-mail*").fill("pas-un-email");
    await page.getByRole("button", { name: "Envoyer le message" }).click();
    await expect(page.getByText("Adresse e-mail invalide.")).toBeVisible();
  });

  test("submits successfully", async ({ page }) => {
    await page.goto("/contact");
    await page.getByLabel("Nom complet*").fill("Jean Dupont");
    await page.getByLabel("E-mail*").fill("jean@example.com");
    await page.getByLabel("Message").fill("Une question sur le prêt perso.");
    await page.getByRole("button", { name: "Envoyer le message" }).click();
    await expect(page.getByRole("heading", { name: "Message envoyé" })).toBeVisible();
  });
});
