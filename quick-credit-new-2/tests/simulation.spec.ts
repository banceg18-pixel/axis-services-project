import { test, expect } from "@playwright/test";

test.describe("Simulateur", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("affiche la mensualité et le coût", async ({ page }) => {
    await page.goto("/simulation");
    await expect(page.getByText("par mois")).toBeVisible();
    await expect(page.getByText("Capital", { exact: true })).toBeVisible();
  });

  test("la carte d'éligibilité du hero calcule une mensualité", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("Votre mensualité", { exact: true })).toBeVisible();
  });
});

test.describe("Demande (wizard pleine page)", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("bloque si l'objet du crédit n'est pas choisi", async ({ page }) => {
    await page.goto("/demande");
    await page.getByRole("button", { name: "Continuer" }).click(); // étape 1 -> 2 (projet)
    await page.getByRole("button", { name: "Continuer" }).click(); // sans choisir
    await expect(page.getByText("Choisissez l'objet de votre crédit.")).toBeVisible();
  });

  test("parcourt les 4 étapes et confirme l'envoi", async ({ page }) => {
    await page.goto("/demande");
    // Étape 1 — montant & durée (valide par défaut)
    await page.getByRole("button", { name: "Continuer" }).click();
    // Étape 2 — projet
    await page.getByRole("button", { name: "Prêt auto" }).click();
    await page.getByRole("button", { name: "Continuer" }).click();
    // Étape 3 — profil
    await page.getByLabel("Situation professionnelle*").selectOption({ label: "CDI" });
    await page.getByLabel("Revenus nets mensuels du foyer (€)*").fill("2500");
    await page.getByRole("button", { name: "Continuer" }).click();
    // Étape 4 — coordonnées
    await page.getByLabel("Prénom*").fill("Jean");
    await page.getByLabel("Nom*", { exact: true }).fill("Dupont");
    await page.getByLabel("E-mail*").fill("jean@example.com");
    await page.getByLabel("Téléphone*").fill("0600000000");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Envoyer ma demande" }).click();

    await expect(page.getByRole("heading", { name: /Demande envoyée/ })).toBeVisible();
  });
});
