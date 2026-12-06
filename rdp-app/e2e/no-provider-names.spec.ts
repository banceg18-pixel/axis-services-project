import { expect, test } from "@playwright/test";

// Acceptance criterion (docs/RDPFLEX_SPEC.md §13): no infrastructure provider
// name ever reaches the customer. The full HTML is checked, including the
// React Server Components payload embedded in the page. Emails are added in phase 4.

const PROVIDERS = /vultr|contabo|ovh/i;

const pages = [
  "/",
  "/commander",
  "/commander?offre=basique",
  "/commander?config=libre",
  "/commander?offre=premium&ville=paris&etape=duree",
  "/connexion",
  "/inscription",
  "/cgv",
  "/utilisation-acceptable",
  "/confidentialite",
  "/remboursement",
  "/guide",
];

for (const path of pages) {
  test(`no provider name on ${path}`, async ({ page }) => {
    // Each page only ships the translations its client components use
    // (src/i18n/client-scopes.ts): a forgotten namespace shows up here.
    const missing: string[] = [];
    page.on("console", (message) => {
      if (message.text().includes("MISSING_MESSAGE")) missing.push(message.text());
    });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const html = await page.content();
    expect(html.match(PROVIDERS)?.[0] ?? null).toBeNull();
    expect(missing).toEqual([]);
  });
}
