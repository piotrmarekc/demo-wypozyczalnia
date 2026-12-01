import { defineConfig, devices } from '@playwright/test';

/**
 * E2E dla S-01 na prawdziwym stosie: Postgres z docker compose, backend (jar) na :8080,
 * ng serve z proxy /api na :4200. Playwright sam uruchamia i zatrzymuje backend i frontend.
 * Warunki wstępne: `docker compose up -d --wait` oraz `cd backend && ./mvnw -q -DskipTests package`.
 */
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.e2e.ts',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4200',
    viewport: { width: 1440, height: 900 },
    locale: 'pl-PL',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } }],
  webServer: [
    {
      command: 'java -jar ../backend/target/wypozyczalnia-0.0.1-SNAPSHOT.jar',
      url: 'http://localhost:8080/api/users',
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: 'npm --prefix ../frontend start',
      url: 'http://localhost:4200',
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
});
