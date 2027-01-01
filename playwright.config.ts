import { defineConfig } from '@playwright/test'

export default defineConfig({
  // Bound concurrent Chromium profiles on local machines and in WSL.
  workers: 2,
  testDir: 'tests/e2e',
  use: { screenshot: 'off', video: 'off', trace: 'off' },
})
