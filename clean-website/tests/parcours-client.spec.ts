import { test, expect } from "@playwright/test";

// Réponse simulée de la Base Adresse Nationale pour des tests déterministes.
const banMock = {
  features: [
    {
      properties: { label: "10 Rue de Rivoli 75004 Paris", city: "Paris", postcode: "75004" },
      geometry: { coordinates: [2.35, 48.855] },
    },
  ],
};

async function sInscrire(page: import("@playwright/test").Page) {
  await page.goto("/inscription", { waitUntil: "domcontentloaded" });
  await page.locator("html.js").waitFor();
  const suffixe = Date.now();
  await page.getByLabel("Prénom").fill("Camille");
  await page.getByLabel("Nom").fill("Durand");
  await page.getByLabel("E-mail").fill(`camille${suffixe}@exemple.fr`);
  await page.getByLabel("Téléphone").fill("06 12 34 56 78");
  await page.getByLabel("Mot de passe").fill("motdepasse1");
  await page.getByRole("button", { name: /créer mon compte/i }).click();
  await expect(page).toHaveURL(/\/espace-client$/, { timeout: 10000 });
}

test.describe("parcours client", () => {
  test("inscription puis tableau de bord vide", async ({ page }) => {
    await sInscrire(page);
    await expect(page.getByRole("heading", { name: /bonjour camille/i })).toBeVisible();
    await expect(page.getByText(/aucune demande/i)).toBeVisible();
  });

  test("création d'une demande de bout en bout", async ({ page }) => {
    await page.route("**/api-adresse.data.gouv.fr/search/**", (route) =>
      route.fulfill({ json: banMock })
    );

    await sInscrire(page);
    await page.goto("/espace-client/nouvelle-demande", { waitUntil: "domcontentloaded" });
    await page.locator("html.js").waitFor();

    // Étape 1 — logement
    await page.getByPlaceholder(/rue de la paix/i).fill("10 rue de rivoli");
    await page.getByRole("button", { name: /10 Rue de Rivoli/i }).click();
    await page.getByLabel(/surface/i).fill("65");
    await page.getByLabel(/nombre de pièces/i).fill("3");
    await page.getByRole("button", { name: "Continuer" }).click();

    // Étape 2 — prestation (défauts)
    await expect(page.getByText("Options (facultatif)")).toBeVisible();
    await page.getByRole("button", { name: "Continuer" }).click();

    // Étape 3 — planning
    await page.getByLabel(/date souhaitée/i).fill("2030-12-02");
    await page.getByLabel(/créneau horaire/i).selectOption("10:00");
    await page.getByRole("button", { name: "Continuer" }).click();

    // Étape 4 — paiement
    await expect(page.getByText(/total à régler/i)).toBeVisible();
    await page.getByRole("button", { name: /payer .* et réserver/i }).click();

    // Détail de la demande : recherche d'une équipe
    await expect(page).toHaveURL(/\/espace-client\/demandes\//, { timeout: 15000 });
    await expect(page.getByText(/recherche d'une équipe/i).first()).toBeVisible();
  });
});
