import { defineConfig, devices } from '@playwright/test'

import { playwrightEnv } from './tests/e2e/playwright-config-env'
import { requireIsolatedTestEnvironment } from './tests/isolated-test-environment'

requireIsolatedTestEnvironment('test')

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests/e2e',
  globalSetup: './tests/e2e/setup-accounts.ts',
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: playwrightEnv.isCi,
  /* Retry on CI only */
  retries: playwrightEnv.isCi ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: playwrightEnv.isCi ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [['list'], ['html', { open: 'never' }]],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: 'http://127.0.0.1:3100',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: 'chromium' },
    },
  ],
  webServer: {
    command: 'bun run build && bun run start --hostname 127.0.0.1 --port 3100',
    reuseExistingServer: false,
    timeout: 180_000,
    url: 'http://127.0.0.1:3100',
  },
})
