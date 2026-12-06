import { defineConfig, devices } from "@playwright/test";

/**
 * Tests run against the production build (npm run build first) served by
 * `next start`. Chromium only: it is the engine installed with this
 * Playwright version.
 */
export default defineConfig({
  testDir: "tests",
  // full-page scroll sweeps are heavy: fewer workers, longer budget
  timeout: 120_000,
  fullyParallel: true,
  workers: 2,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: "http://localhost:4173", trace: "retain-on-failure" },
  webServer: {
    command: "npx next start -p 4173",
    url: "http://localhost:4173",
    reuseExistingServer: true,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
});
