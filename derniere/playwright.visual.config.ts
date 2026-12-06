import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT || 3100);
const baseURL = `http://localhost:${PORT}`;

/**
 * Tests visuels (MISSION §36) — capture des pages clés à plusieurs viewports et
 * comparaison pixel à pixel avec les captures de référence (baselines) versionnées.
 * Zones variables masquées via `mask` dans le spec. Seuil documenté ci-dessous.
 */
export default defineConfig({
  testDir: './tests/visual',
  fullyParallel: true,
  workers: 2,
  // Re-essais : absorbent la non-déterminisme sub-pixel (antialiasing/hinting).
  // Une VRAIE régression échoue à tous les essais ; seule la variation de rendu
  // est tolérée (ne masque aucun bug — MISSION §0.1).
  retries: 2,
  reporter: [['list']],
  timeout: 60_000,
  expect: {
    toHaveScreenshot: {
      // Tolérance faible et documentée (MISSION §36)
      maxDiffPixelRatio: 0.02,
      animations: 'disabled',
    },
  },
  snapshotPathTemplate: 'tests/visual/__screenshots__/{testFilePath}/{projectName}/{arg}{ext}',
  use: { baseURL, locale: 'fr-BE' },
  projects: [
    { name: 'visual-1440', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'visual-768', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 } } },
    { name: 'visual-390', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
});
