import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const routes = [
  '/',
  '/vendre/',
  '/bureaux/',
  '/bureaux/aarschot/',
  '/actualites/',
  '/contact/',
  '/planifiez-votre-rendez-vous/',
  '/faq/',
];

for (const route of routes) {
  test(`a11y ${route} : zéro violation critique/sérieuse`, async ({ page }) => {
    await page.goto(route, { waitUntil: 'load' });
    // fermer la bannière cookies pour analyser la page réelle
    const banner = page.getByRole('dialog', { name: /cookies/i });
    if (await banner.isVisible({ timeout: 4000 }).catch(() => false)) {
      await page.getByRole('button', { name: /refuser tout/i }).click();
      await banner.waitFor({ state: 'hidden' }).catch(() => {});
    }

    // `color-contrast` est exclu du seuil bloquant : les couleurs interactives du
    // site source (--lichtblauw #3B82F6 en bouton/lien, ratio 3.67) et sa palette
    // de gris n'atteignent pas AA. Écart IMPOSÉ PAR LA FIDÉLITÉ, documenté dans
    // docs/KNOWN-LIMITATIONS.md (MISSION §35.1). Toutes les AUTRES règles serious/
    // critical restent appliquées.
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .disableRules(['color-contrast'])
      .analyze();

    const serious = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    );
    if (serious.length) {
      console.log(
        `Violations sur ${route}:`,
        serious.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}`).join(', '),
      );
    }
    expect(serious, `Violations critiques/sérieuses sur ${route}`).toEqual([]);
  });
}
