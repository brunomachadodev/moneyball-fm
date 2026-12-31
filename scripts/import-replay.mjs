// Optional, private capture checks. No player names or raw rows in reports.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { preview } from 'vite'
import { chromium, expect } from '@playwright/test'

function input(key,expected) {
  if(!process.env[key])throw Error('Supply the reference CSV in '+key)
  const buffer=readFileSync(process.env[key])
  if(createHash('sha256').update(buffer).digest('hex')!==expected)throw Error('Unexpected '+key+' capture')
  return {name:key+'.csv',mimeType:'text/csv',buffer}
}
const market=input('MARKET','8e9eb1247a4c7cc882d7beacee1900c2c7838272b385f21f1a32f886f6a42fce')
const squad=input('SQUAD','1fc6ab7d5966ab754a68ae302de2c31c190e012e08c0b3607939febdb8b2c2d8')
const server=await preview({preview:{host:'127.0.0.1',port:0}})
let browser
let step='offline shell'
try{
  browser=await chromium.launch()
  const p=await browser.newPage()
  p.setDefaultTimeout(7000)
  const button=name=>p.getByRole('button',{name,exact:true})
  const click=name=>button(name).click()
  const csv=p.locator('input[accept=".csv"]')
  const count=p.getByLabel('Expected rows')
  await p.goto(server.resolvedUrls.local[0])
  await p.getByText('Ready offline').waitFor()
  await p.context().setOffline(true)
  step='market quality and discrepancy'
  await csv.setInputFiles(market)
  await expect(p.getByText('74 of 125 rows have a usable scoring rate')).toBeVisible()
  await expect(p.getByText(/43 zero minutes.*8 rate conflicts/)).toBeVisible()
  await count.fill('126')
  await expect(button('Import market')).toBeDisabled()
  await count.fill('125')
  await p.getByLabel('Your club').selectOption('preExcluded')
  await click('Import market')
  await expect(button('Explore 9 players →')).toBeVisible()
  step='incorrect replacement'
  await csv.setInputFiles(squad)
  await expect(p.getByRole('alert')).toContainText(/29 rows · 22 columns.*Minutes.*excluding penalties.*First Team/)
  await click('Cancel')
  await expect(button('Explore 9 players →')).toBeVisible()
  await click('Filters')
  await p.getByLabel('Transfer cap').fill('25')
  await click('Apply filters')
  await click('Compare both')
  step='squad preflight'
  await click('Compare with my squad')
  await click('Import squad stats')
  const file=p.getByLabel('Squad CSV')
  await file.setInputFiles(market)
  await expect(p.getByRole('alert')).toContainText('market CSV')
  await file.setInputFiles(squad)
  const check=p.getByRole('region',{name:'Squad file checks'})
  await expect(check).toContainText(/Missing Minutes and Non Penalty Expected Goals/)
  await expect(check).toContainText('Club unavailable')
  step='incomplete incumbent'
  await p.getByLabel(/Squad player · 29/).selectOption({value:'11'})
  await expect(p.getByText('Missing positive minutes')).toBeVisible()
  await p.getByLabel('Save provenance').selectOption('same')
  await expect(button('Attach player')).toBeDisabled()
  await p.getByLabel('Attach for context only').check()
  await click('Attach player')
  await expect(p.getByText('Difference unavailable')).toBeVisible()
  await expect(p.getByRole('row',{name:/Goals scored/}).getByRole('cell').last()).toHaveText('5')
  await expect(p.getByText(/31 eligible of 125 imported/)).toBeVisible()
  step='offline round trip'
  const download=p.waitForEvent('download')
  await click('Project files')
  await click('Download')
  const path=await (await download).path()
  const project=JSON.parse(readFileSync(path,'utf8'))
  if(project.squad.rows.length!==1||project.squad.rowCount!==29||project.squad.rows[0].recordNumber!==11)
    throw Error('Unexpected attachment')
  await p.reload()
  await p.locator('input[accept=".json"]').setInputFiles(path)
  await expect(p.getByText('Difference unavailable')).toBeVisible()
  await expect(p.getByText(/Candidate minus incumbent/)).toHaveCount(0)
  await p.getByRole('button',{name:/^Restore /}).click()
  await expect(p.getByText(/recorded 0.07 more/)).toBeVisible()
  console.log('Passed offline reference checks. Market 125, rates 74, eligible 31, leads 9. Squad 29, one context row, comparison restored.')
}catch{
  throw Error('Private replay failed at '+step+'. Inspect locally without publishing raw data.')
}finally{
  await browser?.close()
  await server.close()
}
