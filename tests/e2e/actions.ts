import { expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

export async function investigation(page:Page,url:string) {
  await page.goto(url)
  await page.locator('input[accept=".csv"]').setInputFiles('tests/fixtures/market.csv')
  await page.getByLabel('Your club').selectOption('preExcluded')
  await page.getByText('Import market').click()
  await page.getByText('Source records',{exact:true}).click()
  await page.getByLabel('Inspect player').selectOption({index:1})
  await page.getByRole('textbox',{name:/Note for/}).fill('An applied note')
  await page.getByText('Apply review').click()
}
export async function click(page:Page,name:string){
  const button=page.getByRole('button',{name,exact:true})
  if(['Download','Save as','Verify copy','Open for editing'].includes(name) && await page.getByRole('button',{name:'Project files'}).count())await page.getByRole('button',{name:'Project files'}).click()
  await button.click()
}
export const notes = (page:Page)=>page.getByRole('textbox',{name:/Note for/})
export async function picker(page:Page) {
  await page.addInitScript(()=>{
    async function destination(){
      return (await navigator.storage.getDirectory()).getFileHandle('test.moneyball.json',{create:true})
    }
    Object.assign(window,{showSaveFilePicker:destination,showOpenFilePicker:async()=>[await destination()]})
  })
}

export async function discoverMarket(page:Page,url:string) {
  await page.goto(url)
  const rows = Array.from({length:24},(_,i)=>{
    const value=i<16?0.2:0.45+(i-16)/100
    return ['Player '+i,'Club '+i,'League','ST (C)',900,(10*value).toFixed(2),value.toFixed(2),'€'+(i+1)+'M'].join(',')
  })
  const csv=['Player,Club,Division,Position,Minutes,NP-xG,NP-xG/90,Transfer Value',...rows].join('\n')
  await page.locator('input[accept=".csv"]').setInputFiles({name:'sample.csv',mimeType:'text/csv',buffer:Buffer.from(csv)})
  await page.getByLabel('Your club').selectOption('preExcluded')
  await click(page,'Import market')
  await expect(page.getByRole('article')).toHaveCount(2)
}

export async function compareMarket(page:Page,url:string){
  await page.goto(url)
  const csv=['Player,Club,Division,Position,Minutes,NP-xG,NP-xG/90,Transfer Value',
    'North,Forest,League,ST (C),1534,8.07,0.47,€500K - €5.2M',
    'South,City,League,ST (C),1560,9.37,0.54,€24M - €30M'].join('\n')
  await page.locator('input[accept=".csv"]').setInputFiles({name:'pair.csv',mimeType:'text/csv',buffer:Buffer.from(csv)})
  await page.getByLabel('Your club').selectOption('preExcluded')
  await click(page,'Import market')
  await click(page,'Filters')
  await page.getByLabel('Transfer cap').fill('25')
  await page.getByLabel('Fixed rate').fill('0.45')
  await click(page,'Apply filters')
}
export async function confirmMarket(page:Page){
  await page.getByRole('button',{name:/Review scope/}).click()
  await page.getByLabel('Match period').fill('Spring')
  await page.getByLabel('Competitions included').fill('Cup, League')
  await page.getByLabel('I verified the period').check()
  await click(page,'Apply scope')
}
export async function squadScope(page:Page,period='Spring'){
  await page.getByLabel('Squad period',{exact:true}).fill(period)
  await page.getByLabel('Squad competitions').fill('League, Cup')
  await page.getByLabel('I verified this squad').check()
  await page.getByLabel('Save provenance').selectOption('same')
}
export async function restartComparison(page:Page,path:string){
  const download=page.waitForEvent('download')
  await click(page,'Download')
  await (await download).saveAs(path)
  await page.reload()
  await page.locator('input[accept=".json"]').setInputFiles(path)
  await expect(page.getByText('Project verified and reopened.')).toBeVisible()
  return JSON.parse(readFileSync(path,'utf8'))
}

export async function priceDraft(page:Page,value:string){
  await page.locator('summary').filter({hasText:/^Asking price/}).click()
  await page.getByLabel('Asking price (€)').fill(value)
  await page.getByLabel('Asking price in-game date').fill('2027-01-02')
  await page.getByLabel('Asking price source').fill('Club')
}
export async function wageDraft(page:Page,value:string,period='year'){
  await page.locator('summary').filter({hasText:/^Requested wage/}).click()
  await page.getByLabel('Requested wage (€)').fill(value)
  await page.getByLabel('Requested wage source').fill('Agent')
  await page.getByLabel('Requested wage in-game date').fill('2027-01-05')
  if(period)await page.getByLabel('Wage period').selectOption(period)
}
