import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: true,
  workers: 4,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { baseURL: 'http://localhost:3201', channel: 'chrome', viewport: { width: 1280, height: 800 } },
  webServer: {
    command: 'bunx serve out -l 3201',
    url: 'http://localhost:3201',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
})
