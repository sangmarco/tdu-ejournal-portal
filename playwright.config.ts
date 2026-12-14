import { defineConfig, devices } from '@playwright/test';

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
});
