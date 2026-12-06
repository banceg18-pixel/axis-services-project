import { test, expect } from "@playwright/test";

const routesPubliques = ["/", "/inscription", "/connexion", "/devenir-nettoyeur", "/legal"];

test.describe("navigation", () => {
  for (const route of routesPubliques) {
    test(`charge ${route}`, async ({ page }) => {
      const res = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(res?.status(), `statut pour ${route}`).toBeLessThan(400);
      await expect(page.locator("h1, h2").first()).toBeVisible();
    });
  }

  test("route inconnue affiche la page 404", async ({ page }) => {
    await page.goto("/cette-page-nexiste-pas");
    await expect(page.getByRole("heading", { name: /introuvable/i })).toBeVisible();
  });

  test("l'espace client redirige vers la connexion si non connecté", async ({ page }) => {
    await page.goto("/espace-client", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/connexion/, { timeout: 10000 });
  });
});
