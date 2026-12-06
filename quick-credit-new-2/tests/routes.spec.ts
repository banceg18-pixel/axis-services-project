import { test, expect } from "@playwright/test";

const ROUTES = [
  "/",
  "/prets",
  "/simulation",
  "/demande",
  "/comment-ca-marche",
  "/faq",
  "/a-propos",
  "/blog",
  "/contact",
  "/legal/mentions-legales",
  "/legal/confidentialite",
  "/prets/pret-personnel",
  "/prets/pret-auto",
  "/prets/pret-travaux",
  "/prets/pret-projets",
  "/prets/rachat-credits-conso",
  "/prets/pret-tresorerie",
  "/blog/credit-conso-ce-qui-change-en-2026",
  "/blog/bien-choisir-son-pret-personnel",
  "/blog/financer-sa-voiture-credit-ou-loa",
  "/blog/comprendre-le-taeg",
  "/blog/rachat-de-credits-conso-mode-demploi",
  "/blog/quickconso-lance-la-signature-electronique",
];

test.describe("Routes", () => {
  for (const path of ROUTES) {
    test(`loads ${path}`, async ({ page }) => {
      const res = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(res?.status(), `status for ${path}`).toBeLessThan(400);
      await expect(page.locator("h1").first()).toBeVisible();
      await expect(page.getByText("© 2026 QuickConso", { exact: false })).toBeVisible();
    });
  }

  test("unknown route returns custom 404", async ({ page }) => {
    const res = await page.goto("/cette-page-nexiste-pas", { waitUntil: "domcontentloaded" });
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  });

  test("direct reload of a detail route works", async ({ page }) => {
    await page.goto("/prets/pret-personnel");
    await page.reload();
    await expect(page.getByRole("heading", { name: "Prêt personnel" })).toBeVisible();
  });
});
