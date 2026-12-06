import { defineConfig } from "@playwright/test";

// End-to-end tests of the customer journey, in test mode (simulated payments
// and providers). Run with `npm run build && npm run test:e2e`.
export default defineConfig({
  testDir: "e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3100",
    // Uses the Chrome installed on the machine (no browser download).
    channel: "chrome",
    locale: "fr-FR",
    timezoneId: "Europe/Paris",
    trace: "retain-on-failure",
  },
  outputDir: "test-results",
});
