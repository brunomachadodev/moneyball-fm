import { createServer } from 'node:http'
import { readFileSync, readdirSync } from 'node:fs'
import { chromium, expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// Exact paths only. No fallback HTML or HTTP caching to conceal broken precaching.
async function host() {
  const files = new Map(['index.html', 'sw.js', ...readdirSync('dist/assets').map(f => 'assets/' + f)]
    .map(f => ['/' + f, readFileSync('dist/' + f)] as const))
  const server = createServer(({ url }, response) => {
    const path = url === '/' ? '/index.html' : url ?? ''
    const file = files.get(path)
    const type = file === files.get('/index.html') ? 'text/html' : path.endsWith('.js') ? 'text/javascript' : path.endsWith('.css') ? 'text/css' : 'text/html'
    response.writeHead(file ? 200 : 404, { 'Content-Type': type, 'Cache-Control': 'no-store' })
    response.end(file)
  })
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Missing port')
  return {
    replaceCssWithHtml() {
      for (const path of files.keys()) {
        if (path.endsWith('.css')) files.set(path, files.get('/index.html')!)
      }
    },
    url: 'http://127.0.0.1:' + address.port + '/',
    async stop() {
      if (!server.listening) return
      await new Promise<void>(resolve => {
        server.close(() => resolve())
        server.closeAllConnections()
      })
    },
  }
}

let site: Awaited<ReturnType<typeof host>>
test.beforeEach(async () => { site = await host() })
test.afterEach(async () => { await site.stop() })

test('keyboard selection works without a squad or file processing', async ({ page }) => {
  await page.goto(site.url)
  await expect(page.getByText('Ready offline')).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations.map(v => v.id)).toEqual([])
  for (const [button, files] of [
    ['Choose CSV', ['market.csv', 'incomplete-squad.csv', 'duplicate-heading.csv']],
    ['Choose saved project', ['corrupt.moneyball.json']],
  ] as const) {
    await page.keyboard.press('Tab')
    const target = page.getByRole('button', { name: button })
    await expect(target).toBeFocused()
    await expect(target).not.toHaveCSS('outline-style', 'none')
    for (const file of files) {
      const chooser = page.waitForEvent('filechooser')
      await page.keyboard.press('Enter')
      await (await chooser).setFiles('tests/fixtures/' + file)
      await expect(page.getByText(file + ' selected.', { exact: false })).toBeVisible()
    }
  }
  await page.setViewportSize({ width: 320, height: 720 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('restart the same profile disconnected with the host stopped', async ({}, info) => {
  const profile = info.outputPath('profile')
  const online = await chromium.launchPersistentContext(profile)
  try {
    const page = online.pages()[0]!
    await page.goto(site.url)
    await expect(page.getByText('Ready offline')).toBeVisible()
  } finally {
    await online.close()
  }
  await site.stop()
  await expect(fetch(site.url)).rejects.toThrow()
  const offline = await chromium.launchPersistentContext(profile, { offline: true })
  try {
    const page = offline.pages()[0]!
    await page.goto(site.url)
    expect(await page.evaluate(() => navigator.onLine)).toBe(false)
    await expect(page.getByText('Ready offline')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Choose CSV' })).toBeEnabled()
  } finally {
    await offline.close()
  }
})

test('losing the cached stylesheet invalidates readiness', async ({ page, context }) => {
  await page.goto(site.url)
  await expect(page.getByText('Ready offline')).toBeVisible()
  expect(await page.evaluate(async () => {
    for (const name of await caches.keys()) {
      const cache = await caches.open(name)
      for (const request of await cache.keys()) {
        if (new URL(request.url).pathname.endsWith('.css')) return cache.delete(request)
      }
    }
    return false
  })).toBe(true)
  await context.setOffline(true)
  await expect(page.getByText('Offline access unavailable')).toBeVisible()
})

test('HTML fallback for a missing stylesheet cannot qualify the shell', async ({ page }) => {
  site.replaceCssWithHtml()
  await page.goto(site.url)
  await expect(page.getByText('Offline access unavailable')).toBeVisible()
})
