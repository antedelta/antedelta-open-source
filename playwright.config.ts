import { defineConfig, devices } from '@playwright/test';

const auditPort = Number(process.env.DESKTOP_AUDIT_PORT ?? 3100);
const auditBaseUrl = `http://127.0.0.1:${auditPort}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  timeout: 30 * 60 * 1000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: auditBaseUrl,
    trace: 'retain-on-failure'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ],
  webServer: {
    command: 'npm run build && node tests/static-server.mjs',
    env: { PORT: String(auditPort) },
    url: auditBaseUrl,
    reuseExistingServer: true,
    timeout: 180_000
  }
});
