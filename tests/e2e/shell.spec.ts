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

test('keyboard selection, preview, discrepancy and recovery without a squad', async ({ page }) => {
  await page.goto(site.url)
  await expect(page.getByText('Ready offline')).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations.map(v => v.id)).toEqual([])
  await page.keyboard.press('Tab')
  const button = page.getByRole('button', { name: 'Choose CSV' })
  await expect(button).toBeFocused()
  await expect(button).toHaveCSS('outline-width','3px')
  const chooser = page.waitForEvent('filechooser')
  await page.keyboard.press('Enter')
  await (await chooser).setFiles('tests/fixtures/market.csv')
  const file = page.locator('input[accept=".csv"]')
  await expect(page.getByText('Review market import')).toBeVisible()
  expect((await new AxeBuilder({ page }).analyze()).violations.map(v => v.id)).toEqual([])
  await page.setViewportSize({ width: 320, height: 720 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await page.getByLabel('Expected rows').fill('3')
  await expect(page.getByText('Import market')).toBeDisabled()
  await page.getByLabel('FM count differs').check()
  await page.getByLabel('Your club').selectOption('identified')
  await page.getByLabel('Club to exclude').selectOption('FC Harbor')
  await page.getByText('Import market').click()
  await expect(page.getByRole('cell',{ name:'Own club · excluded' })).toBeVisible()
  await file.setInputFiles('tests/fixtures/incomplete-squad.csv')
  await expect(page.getByRole('alert')).toContainText('Minutes')
  await file.setInputFiles('tests/fixtures/duplicate-heading.csv')
  await expect(page.getByRole('alert')).toContainText('Ambiguous')
  await page.getByRole('button', {name:'Cancel'}).click()
  await expect(page.getByRole('cell',{ name:'Own club · excluded' })).toBeVisible()
  await file.setInputFiles('tests/fixtures/market.csv')
  await expect(page.getByRole('button', { name:'Start separately' })).toBeVisible()
  await page.getByRole('button', {name:'Cancel'}).click()
  await expect(page.getByText('Partial export', { exact:false })).toBeVisible()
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
    await page.locator('input[accept=".csv"]').setInputFiles('tests/fixtures/market.csv')
    await page.getByText('Import market').click()
    await expect(page.getByText('Market imported')).toBeVisible()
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

test('superseded worker completion cannot overwrite the newer error', async ({ page }) => {
  await page.addInitScript(() => {
    const Native = window.Worker
    let first = true
    window.Worker = class extends Native {
      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options)
        if (!first) return
        first = false
        this.addEventListener('message', event => {
          event.stopImmediatePropagation()
          const deliver = this.onmessage
          Object.assign(window, { release: () => deliver?.call(this, event) })
        }, { once:true })
      }
    }
  })
  await page.goto(site.url)
  const file = page.locator('input[accept=".csv"]')
  await file.setInputFiles('tests/fixtures/market.csv')
  await page.waitForFunction(() => 'release' in window)
  await file.setInputFiles('tests/fixtures/incomplete-squad.csv')
  await expect(page.getByRole('alert')).toContainText('Minutes')
  await page.evaluate(() => (window as Window & { release?: () => void }).release?.())
  await expect(page.getByRole('alert')).toContainText('Minutes')
  await page.getByRole('button', {name:'Cancel'}).click()
  await expect(page.getByText('Choose CSV')).toBeFocused()
  await page.locator('input[accept=".json"]').setInputFiles('tests/fixtures/corrupt.moneyball.json')
  await expect(page.getByText('Project restoration is not available yet.')).toBeVisible()
})

test('explicit replacement and same-name resolution retain both records', async ({ page }) => {
  await page.goto(site.url)
  const file = page.locator('input[accept=".csv"]')
  await file.setInputFiles('tests/fixtures/market.csv')
  await page.getByText('Import market').click()
  await expect(page.getByText('Market imported')).toBeVisible()
  const csv = readFileSync('tests/fixtures/market.csv','utf8').replace('Ari Lake','"Vale, Rio"')
  await file.setInputFiles({ name:'new.csv', mimeType:'text/csv', buffer:Buffer.from(csv) })
  await page.getByText('Replace market').click()
  await page.getByText('Use row 2').click()
  await expect(page.getByRole('cell', {name:'duplicate'})).toHaveCount(1)
  await expect(page.getByRole('cell', {name:'Vale, Rio'})).toHaveCount(2)
})

test('missing totals require period-specific rate confirmation', async ({ page }) => {
  await page.goto(site.url)
  const csv = readFileSync('tests/fixtures/market.csv','utf8').replace(',5,0.50',',-,0.50')
  await page.locator('input[accept=".csv"]').setInputFiles({ name:'rate.csv', mimeType:'text/csv', buffer:Buffer.from(csv) })
  const submit = page.getByRole('button', { name:'Import market' })
  await expect(submit).toBeDisabled()
  await page.getByLabel('Period (required)').fill('Winter')
  await page.getByLabel('I verified').check()
  await expect(submit).toBeEnabled()
  await page.getByLabel('Period (required)').fill('Spring')
  await expect(submit).toBeDisabled()
})

test('ST01 live preview, cancellation, application, failed replacement and undo', async ({ page }) => {
  await page.goto(site.url)
  const file = page.locator('input[accept=".csv"]')
  const csv = readFileSync('tests/fixtures/market.csv','utf8')
  const rows = Array.from({length:20},(_,i)=>csv.split('\n')[1]!.replace('Vale, Rio','Striker '+i))
  await file.setInputFiles({name:'sample.csv',mimeType:'text/csv',buffer:Buffer.from([csv.split('\n')[0],...rows].join('\n'))})
  await page.getByLabel('Your club').selectOption('preExcluded')
  await page.getByText('Import market').click()
  const panel = page.getByRole('region',{name:'Striker analysis'})
  await expect(panel).toContainText('20 eligible · 20 leads · 20 shown')
  const filters = panel.getByRole('button',{name:'Filters',exact:true})
  await filters.click()
  await panel.getByLabel('Transfer cap').fill('0')
  await expect(panel).toContainText('0 shown')
  await panel.getByText('Cancel preview').click()
  await expect(panel).toContainText('20 shown')
  await filters.click()
  await panel.getByLabel('Transfer cap').fill('2')
  await expect(panel).toContainText('20 overlap')
  await panel.getByLabel('Include crossing').uncheck()
  await panel.getByText('Apply filters').click()
  await expect(panel).toContainText('20 leads · 0 shown')
  await file.setInputFiles('tests/fixtures/incomplete-squad.csv')
  await page.getByRole('button',{name:'Cancel'}).click()
  await expect(panel).toContainText('20 leads · 0 shown')
  await panel.getByText('Undo filters').click()
  await expect(panel).toContainText('20 shown')
  await filters.click()
  await panel.getByLabel('Annual wage cap').fill('2')
  await panel.getByLabel('Keep unknown').uncheck()
  await panel.getByText('Apply filters').click()
  await expect(panel).toContainText('Include unknown wages to restore 20 leads.')
  await panel.getByRole('button',{name:'Include unknown wages'}).click()
  await expect(panel).toContainText('20 pending wage checks')
  expect((await new AxeBuilder({page}).analyze()).violations.map(v=>v.id)).toEqual([])
})
