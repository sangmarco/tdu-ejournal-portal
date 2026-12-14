import { defineConfig, devices } from '@playwright/test';

<<<<<<< Updated upstream
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  retries: 0,
  reporter: [['list'], ['html', {open:'never'}]],
  use: {baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3117', trace:'retain-on-failure'},
  projects: [
    {name:'desktop-vi', use:{...devices['Desktop Chrome'], locale:'vi-VN'}},
    {name:'mobile-en', use:{...devices['Desktop Chrome'], viewport:{width:375,height:812}, locale:'en-US'}}, 
  ],
=======
const externalBaseUrl = process.env.PLAYWRIGHT_BASE_URL;
const port = process.env.PLAYWRIGHT_PORT ?? '3101';
const baseURL = externalBaseUrl ?? `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  outputDir: 'test-results',
  use: {
    baseURL,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium-1440', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'chromium-1024', use: { ...devices['Desktop Chrome'], viewport: { width: 1024, height: 900 } } },
    { name: 'chromium-768', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 900 } } },
    { name: 'chromium-375', use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 } } },
  ],
  webServer: externalBaseUrl ? undefined : {
    command: 'node scripts/playwright-server.cjs',
    url: `${baseURL}/vi`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      ...process.env,
      PORT: port,
      NEXT_PUBLIC_SITE_URL: baseURL,
    },
  },
>>>>>>> Stashed changes
});
