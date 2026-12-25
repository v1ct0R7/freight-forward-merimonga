import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

// Use a system Chromium when PW_CHROMIUM_PATH is set (or the CI image ships one), otherwise Playwright's own.
const executablePath = process.env.PW_CHROMIUM_PATH ?? (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined)

// Port 5100, so the tests never meet your own `npm run dev` on 5000.
// End-to-end tests run against the dev server with the mock API (MSW).
// The browser is the Chromium preinstalled with Playwright; swiftshader gives WebGL without a GPU.
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5100',
    trace: 'off',
    locale: 'sq-AL',
    timezoneId: 'Europe/Tirane',
    launchOptions: { executablePath, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    // Phone and tablet widths run only for screenshots (SHOTS=dir npm run e2e -- e2e/screens.spec.js e2e/journey.spec.js).
    ...(process.env.SHOTS
      ? [
          { name: 'phone', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true } },
          { name: 'tablet', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 }, hasTouch: true } },
        ]
      : []),
  ],
  webServer: {
    command: 'npx vite --port 5100 --strictPort',
    env: { VITE_USE_MOCKS: 'true' },
    url: 'http://localhost:5100',
    reuseExistingServer: true,
    timeout: 120_000,
  },
})
