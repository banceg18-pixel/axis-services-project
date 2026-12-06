import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT || 3100);
const baseURL = `http://localhost:${PORT}`;

/**
 * Matrice d'appareils (MISSION §45.0) — E2E sur le BUILD DE PRODUCTION.
 * Desktop : Chromium / Firefox / WebKit ; Tablette : WebKit (iPad) + Chromium ;
 * Mobile : WebKit (iPhone) + Chromium (Pixel).
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 1,
  // Concurrence modérée : au-delà, cet environnement Windows sature la mémoire et
  // les navigateurs sont tués (crashs de worker). 2 workers = stable.
  workers: 2,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  timeout: 45_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'fr-BE',
  },
  projects: [
    { name: 'desktop-chromium-1440', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'desktop-chromium-1024', use: { ...devices['Desktop Chrome'], viewport: { width: 1024, height: 768 } } },
    // Firefox : conservé pour la matrice 3 moteurs ; peut être exclu via
    // SKIP_FIREFOX=1 (utile là où Firefox ne peut pas se lancer — voir L6).
    ...(process.env.SKIP_FIREFOX === '1'
      ? []
      : [{ name: 'desktop-firefox-1280', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } } }]),
    { name: 'desktop-webkit-1024', use: { ...devices['Desktop Safari'], viewport: { width: 1024, height: 768 } } },
    { name: 'tablet-ipad-mini', use: { ...devices['iPad Mini'] } },
    { name: 'tablet-ipad-landscape', use: { ...devices['iPad Mini landscape'] } },
    { name: 'mobile-iphone-se', use: { ...devices['iPhone SE'] } },
    { name: 'mobile-iphone-13', use: { ...devices['iPhone 13'] } },
    { name: 'mobile-pixel-7', use: { ...devices['Pixel 7'] } },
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
