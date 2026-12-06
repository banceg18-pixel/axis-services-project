import { test, expect } from '@playwright/test';

// Pré-consentement cookies (déterministe) : la bannière ne s'affiche jamais → capture stable.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem(
        'cdo-cookie-consent',
        JSON.stringify({ necessary: true, analytics: false, marketing: false, ts: 0 }),
      );
    } catch {}
  });
});

const pages = [
  { name: 'accueil', path: '/' },
  { name: 'vendre', path: '/vendre/' },
  { name: 'bureaux', path: '/bureaux/' },
  { name: 'contact', path: '/contact/' },
  { name: 'faq', path: '/faq/' },
];

for (const p of pages) {
  test(`visuel ${p.name}`, async ({ page }) => {
    await page.goto(p.path, { waitUntil: 'load' });
    // consentement cookies fermé pour une capture stable
    const banner = page.getByRole('dialog', { name: /cookies/i });
    if (await banner.isVisible({ timeout: 4000 }).catch(() => false)) {
      await page.getByRole('button', { name: /refuser tout/i }).click();
      await banner.waitFor({ state: 'hidden' }).catch(() => {});
    }
    // stabiliser : polices chargées + court délai ; toHaveScreenshot re-tente
    // jusqu'à stabilité. Capture de la zone visible (au-dessus de la ligne de
    // flottaison) — le plein écran contient des zones variables (statut live,
    // listes longues) — §36.
    await page.evaluate(() => document.fonts.ready).catch(() => {});
    await page.waitForTimeout(800);
    await expect(page).toHaveScreenshot(`${p.name}.png`, {
      fullPage: false,
      mask: [page.locator('[data-open]')],
    });
  });
}
