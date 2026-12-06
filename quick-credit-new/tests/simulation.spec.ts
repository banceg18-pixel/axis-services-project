import { test, expect } from "@playwright/test";

test.describe("Simulateur", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("affiche une mensualité estimée", async ({ page }) => {
    await page.goto("/simulation");
    await expect(page.getByText("Mensualité estimée")).toBeVisible();
    await expect(page.getByText("Coût total du crédit")).toBeVisible();
  });
});

test.describe("Demande de financement (modale multi-étapes)", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("la modale s'ouvre et bloque si l'étape 1 est vide", async ({ page }) => {
    await page.goto("/simulation");
    // Le bouton de la section « Demande » ouvre la modale sans pré-remplissage
    await page.getByRole("button", { name: "Créer mon dossier" }).last().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Continuer" }).click();
    await expect(page.getByText("Indiquez le montant de votre projet.")).toBeVisible();
  });

  test("parcourt les 3 étapes et confirme la création du dossier", async ({ page }) => {
    await page.goto("/simulation");
    // Le bouton du simulateur ouvre la modale pré-remplie (type + montant)
    await page.getByRole("button", { name: "Créer mon dossier" }).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    // Étape 1 pré-remplie → continuer
    await dialog.getByRole("button", { name: "Continuer" }).click();

    // Étape 2 — profil
    await dialog.getByLabel("Situation professionnelle*").selectOption({ label: "CDI" });
    await dialog.getByLabel("Revenus nets du foyer (€/mois)*").fill("4500");
    await dialog.getByRole("button", { name: "Continuer" }).click();

    // Étape 3 — coordonnées
    await dialog.getByLabel("Prénom*").fill("Jean");
    await dialog.getByLabel("Nom*", { exact: true }).fill("Dupont");
    await dialog.getByLabel("E-mail*").fill("jean@example.com");
    await dialog.getByLabel("Téléphone*").fill("0600000000");
    await dialog.getByRole("checkbox").check();
    await dialog.getByRole("button", { name: "Créer mon dossier" }).click();

    await expect(page.getByRole("heading", { name: "Dossier créé" })).toBeVisible();
  });
});
