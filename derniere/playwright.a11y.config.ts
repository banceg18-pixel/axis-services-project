import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT || 3100);
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './tests/a11y',
  fullyParallel: true,
  workers: 2,
  retries: 1,
  reporter: [['list']],
  timeout: 45_000,
  use: { baseURL, locale: 'fr-BE' },
  projects: [
    { name: 'a11y-desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'a11y-mobile', use: { ...devices['iPhone 13'] } },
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
