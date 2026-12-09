import { defineConfig, devices } from '@playwright/test';

/**
 * Pruebas de punta a punta en Chromium, Firefox y WebKit, y pruebas responsive en tres anchos.
 * En CI se instalan los tres navegadores; en local alcanza con: npx playwright test --project=chromium
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['html', { open: 'never' }], ['github']] : [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    locale: 'es-AR',
    trace: 'off',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: /responsive/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: /responsive/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: /responsive/ },
    {
      name: 'celular',
      use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } },
      testMatch: /responsive|accesibilidad/,
    },
    {
      name: 'tablet',
      use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 } },
      testMatch: /responsive/,
    },
    {
      name: 'escritorio',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
      testMatch: /responsive/,
    },
  ],
});
