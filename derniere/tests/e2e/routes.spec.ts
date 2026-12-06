import { test, expect, assertClean, assertNoHorizontalScroll } from './fixtures';

const routes = [
  '/',
  '/acheter/',
  '/vendre/',
  '/vendre/or/bijoux/',
  '/vente-aux-encheres/',
  '/bureaux/',
  '/bureaux/aarschot/',
  '/province/anvers/',
  '/actualites/',
  '/contact/',
  '/estimation-gratuite/',
  '/planifiez-votre-rendez-vous/',
  '/faq/',
  '/prix-actuel-de-lor/',
  '/declaration-de-confidentialite/',
];

for (const route of routes) {
  test(`route ${route} : charge proprement, sans dépendance à la source`, async ({ page, clean }) => {
    const res = await page.goto(route, { waitUntil: 'load' });
    expect(res?.status(), `statut HTTP de ${route}`).toBeLessThan(400);
    // un seul <h1>
    await expect(page.locator('h1')).toHaveCount(1);
    // header + footer présents
    await expect(page.locator('header').first()).toBeVisible();
    await expect(page.locator('footer').first()).toBeVisible();
    await assertNoHorizontalScroll(page);
    assertClean(clean);
  });
}

test('URL inexistante → page 404 fidèle avec bon code HTTP', async ({ page }) => {
  const res = await page.goto('/cette-page-nexiste-pas-xyz/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/introuvable/i);
});

test('toutes les images rendues ont une largeur naturelle > 0', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' });
  // faire défiler pour déclencher le lazy-loading
  await page.evaluate(async () => {
    await new Promise<void>((r) => {
      let y = 0;
      const t = setInterval(() => {
        window.scrollBy(0, 800);
        y += 800;
        if (y > document.body.scrollHeight) {
          clearInterval(t);
          r();
        }
      }, 60);
    });
  });
  await page.waitForTimeout(500);
  const broken = await page.evaluate(() =>
    [...document.querySelectorAll('img')]
      .filter((img) => img.complete && img.naturalWidth === 0 && !img.getAttribute('data-broken-ok'))
      .map((img) => img.currentSrc || img.src),
  );
  expect(broken, `Images cassées: ${broken.join(', ')}`).toEqual([]);
});
