import { defineConfig, devices } from '@playwright/test'

const executablePath = process.env.CHROMIUM_PATH || undefined
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  timeout: 45_000,
  expect: { timeout: 7_000 },
  reporter: 'line',
  // Built files are served under a subpath, exactly as GitHub Pages does.
  webServer: { command: 'node tests/serve.mjs', url: 'http://127.0.0.1:4173/burgundy-journal/', reuseExistingServer: true },
  use: { baseURL: 'http://127.0.0.1:4173/burgundy-journal/', timezoneId: 'Africa/Tunis', locale: 'en-GB', reducedMotion: 'reduce', serviceWorkers: 'block', launchOptions: { executablePath } } as any,
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 860 } } },
    { name: 'phone', use: { ...devices['Pixel 7'], locale: 'en-GB' } },
  ],
})
