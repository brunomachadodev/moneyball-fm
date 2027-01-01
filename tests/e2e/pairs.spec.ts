import { test } from './site'
import { expect } from '@playwright/test'
import { click, compareMarket, confirmMarket } from './actions'
import AxeBuilder from '@axe-core/playwright'
import { fixture as pairFixture } from '../pair'

function captureFiles(team=false){
  const {csv,id,receipt}=pairFixture(team)
  return [
    {name:id+'.csv',mimeType:'text/csv',buffer:Buffer.from(csv)},
    {name:id+'.capture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(receipt))}
  ]
}

test('paired preview stays offline, rejects changed files and cannot publish a replay',async({site, page,context})=>{
  await page.goto(site.url)
  await expect(page.getByText('Ready offline')).toBeVisible()
  await context.setOffline(true)
  await page.reload()
  const files=captureFiles()
  await page.locator('input[accept=".json"]').setInputFiles(files[1]!)
  await expect(page.getByText(/This is a receipt/)).toBeVisible()
  await page.locator('input[accept=".csv"]').setInputFiles(files[0]!)
  await expect(page.getByRole('alert')).toContainText('Import a capture pair')
  await click(page,'Cancel')
  await click(page,'Import a capture pair')
  const input=page.getByLabel('CSV and receipt')
  await input.setInputFiles(files[1]!)
  await expect(page.getByRole('alert')).toContainText('together')
  await input.setInputFiles(files)
  await expect(page.getByText('Files match · Market')).toBeVisible()
  await expect(page.getByText(/1 of 1 row has/)).toBeVisible()
  expect((await new AxeBuilder({page}).analyze()).violations.map(v=>v.id)).toEqual([])
  await input.setInputFiles([{...files[0]!,buffer:Buffer.from(files[0]!.buffer.toString().replace('Example','Changed'))},files[1]!])
  await expect(page.getByRole('alert')).toContainText('checksum mismatch')
  await expect(page.getByText('Files match · Market')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button',{name:'Import a capture pair'})).toBeFocused()
  await page.locator('input[accept=".csv"]').setInputFiles('tests/fixtures/market.csv')
  await expect(page.getByText('Review market import')).toBeVisible()
  expect(site.unexpected).toEqual([])
})

test('pair inspection preserves the active market and squad dialog',async({site, page})=>{
  await compareMarket(page,site.url)
  await click(page,'Project files')
  await click(page,'Import a capture pair')
  await page.getByLabel('CSV and receipt').setInputFiles(captureFiles())
  await expect(page.getByText('Files match · Market')).toBeVisible()
  await page.keyboard.press('Escape')
  await confirmMarket(page)
  await click(page,'Compare both')
  await click(page,'Compare with my squad')
  await click(page,'Import squad stats')
  await page.getByLabel('Squad CSV').setInputFiles(captureFiles(true)[0]!)
  await expect(page.getByRole('alert')).toContainText('Import a capture pair')
  await click(page,'Import a capture pair')
  await page.getByLabel('CSV and receipt').setInputFiles(captureFiles())
  await expect(page.getByRole('dialog',{name:'Import a capture pair'})).toContainText('Choose a First Team pair')
  await page.getByLabel('CSV and receipt').setInputFiles(captureFiles(true))
  await expect(page.getByText('Files match · First Team')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByLabel('Squad CSV')).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(1)
})
