import { defineConfig, devices } from '@playwright/test'

const PORT = 5180

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}/`,
    // Uses the locally installed Google Chrome, no browser download needed.
    channel: 'chrome',
    ...devices['Pixel 7'],
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'es', use: { locale: 'es-AR' } },
    { name: 'en', use: { locale: 'en-US' } },
  ],
  webServer: {
    // --bypass-lock: run alongside your own `pnpm dev` (different port, separate server)
    command: `pnpm exec vite --port ${PORT} --strictPort --bypass-lock`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
  },
})
