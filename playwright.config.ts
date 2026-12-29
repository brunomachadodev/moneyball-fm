import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/e2e',
  use: { screenshot: 'off', video: 'off', trace: 'off' },
})
