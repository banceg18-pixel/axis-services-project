import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

/**
 * Playwright config for FoxBike end-to-end workflow tests.
 * Reuses a running dev server on :3100 if present, otherwise starts one.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  // Serialized: the on-demand dev server + multiple Chromium workers can
  // exhaust memory on constrained machines. One worker is reliable here.
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  timeout: 30_000,
  expect: { timeout: 7_000 },
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    // Low-memory Chromium flags for constrained machines.
    launchOptions: {
      args: ["--disable-dev-shm-usage", "--disable-gpu", "--no-sandbox"],
    },
  },
  projects: [
    {
      name: "desktop-chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 5"] },
    },
  ],
  webServer: {
    // Production server (no on-demand compilation) — far lighter than dev.
    // Requires `npm run build` first.
    command: `npm run start -- -p ${PORT}`,
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
