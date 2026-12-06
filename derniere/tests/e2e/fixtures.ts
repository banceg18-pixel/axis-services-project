import { test as base, expect, type Page } from '@playwright/test';

/**
 * Fixture qui applique les garanties d'exécution de la MISSION :
 *  - §26 niveau 3 : AUCUNE requête vers le domaine source (ni médias tiers du groupe)
 *  - §45.9 : aucune `console.error`, aucune `pageerror`
 *  - §38/§45.10 : aucune ressource LOCALE en erreur (HTTP ≥ 400)
 * Les erreurs sont collectées et vérifiées via `assertClean()`.
 */

const SOURCE_HOST = /comptoirdelor\.be|goudwisselkantoor\.(nl|be)|goldwechselhaus\.de|cdn\.goudwisselkantoor|media\.goudwisselkantoor/i;

// Erreurs console tolérées (documentées) : aucune pour l'instant.
const ALLOWED_CONSOLE: RegExp[] = [];

export interface CleanCollector {
  sourceRequests: string[];
  consoleErrors: string[];
  pageErrors: string[];
  badResponses: string[];
}

export const test = base.extend<{ clean: CleanCollector }>({
  // Pré-consentement cookies : la bannière n'interfère pas avec les tests
  // (la bannière elle-même est testée séparément dans cookie.spec via le test de base).
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem(
          'cdo-cookie-consent',
          JSON.stringify({ necessary: true, analytics: false, marketing: false, ts: Date.now() }),
        );
      } catch {}
    });
    await use(page);
  },
  clean: async ({ page }, use) => {
    const c: CleanCollector = {
      sourceRequests: [],
      consoleErrors: [],
      pageErrors: [],
      badResponses: [],
    };

    page.on('request', (req) => {
      if (SOURCE_HOST.test(req.url())) c.sourceRequests.push(req.url());
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!ALLOWED_CONSOLE.some((re) => re.test(text))) c.consoleErrors.push(text);
      }
    });
    page.on('pageerror', (err) => c.pageErrors.push(String(err)));
    page.on('response', (res) => {
      const url = res.url();
      const status = res.status();
      if (status >= 400 && new URL(url).host === new URL(page.url() || 'http://localhost').host) {
        c.badResponses.push(`${status} ${url}`);
      }
    });

    await use(c);
  },
});

export function assertClean(c: CleanCollector) {
  expect(c.sourceRequests, 'Requêtes vers le domaine source').toEqual([]);
  expect(c.pageErrors, 'Erreurs de page (pageerror)').toEqual([]);
  expect(c.consoleErrors, 'Erreurs console').toEqual([]);
  expect(c.badResponses, 'Réponses HTTP ≥ 400 (ressources locales)').toEqual([]);
}

/** Ferme la bannière cookies de façon fiable (attend son apparition). */
export async function dismissCookies(page: Page) {
  const banner = page.getByRole('dialog', { name: /cookies/i });
  if (await banner.isVisible({ timeout: 4000 }).catch(() => false)) {
    await page.getByRole('button', { name: /refuser tout/i }).click();
    await banner.waitFor({ state: 'hidden' }).catch(() => {});
  }
}

/** Vérifie l'absence de défilement horizontal (MISSION §45.2). */
export async function assertNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => {
    return {
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    };
  });
  expect(
    overflow.scrollWidth,
    `Débordement horizontal: scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`,
  ).toBeLessThanOrEqual(overflow.innerWidth + 1);
}

export { expect };
