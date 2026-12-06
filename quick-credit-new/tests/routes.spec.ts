import { test, expect } from "@playwright/test";

const ROUTES = [
  "/",
  "/a-propos",
  "/solutions",
  "/conseillers",
  "/actualites",
  "/contact",
  "/simulation",
  "/legal/mentions-legales",
  "/legal/confidentialite",
  // solutions detail
  "/solutions/pret-immobilier",
  "/solutions/primo-accedant",
  "/solutions/investissement-locatif",
  "/solutions/rachat-de-credits",
  "/solutions/renegociation-pret",
  "/solutions/pret-relais",
  "/solutions/pret-travaux",
  "/solutions/assurance-emprunteur",
  // conseillers detail
  "/conseillers/camille-laurent",
  "/conseillers/thomas-mercier",
  "/conseillers/sarah-benali",
  "/conseillers/julien-rousseau",
  "/conseillers/aicha-nourry",
  "/conseillers/lucas-fontaine",
  // actualités detail
  "/actualites/taux-immobiliers-tendances-2026",
  "/actualites/reussir-son-premier-achat-immobilier",
  "/actualites/investissement-locatif-financer-son-projet",
  "/actualites/rachat-de-credits-quand-y-penser",
  "/actualites/assurance-emprunteur-faire-jouer-la-concurrence",
  "/actualites/comprendre-le-taux-d-endettement",
  "/actualites/quickconfort-ouvre-une-nouvelle-agence-a-lyon",
];

test.describe("Routes", () => {
  for (const path of ROUTES) {
    test(`loads ${path}`, async ({ page }) => {
      const res = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(res?.status(), `status for ${path}`).toBeLessThan(400);
      // A primary heading renders
      await expect(page.locator("h1").first()).toBeVisible();
      // Footer present (shared layout rendered)
      await expect(page.getByText("© 2026 QuickConfort", { exact: false })).toBeVisible();
    });
  }

  test("unknown route returns custom 404", async ({ page }) => {
    const res = await page.goto("/this-page-does-not-exist", { waitUntil: "domcontentloaded" });
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  });

  test("direct reload of a detail route works", async ({ page }) => {
    await page.goto("/conseillers/camille-laurent");
    await page.reload();
    await expect(page.getByRole("heading", { name: "Camille Laurent" })).toBeVisible();
  });
});
