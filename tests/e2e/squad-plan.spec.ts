import {expect,type Page} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import {test} from './site'
import {click,compareMarket,confirmMarket,picker,restartComparison,squadScope} from './actions'

const team=['Player,Club,Position,Minutes,NP-xG,NP-xG/90,Goals,Salary',
  'Starter,Harbour,ST (C),1800,12.20,0.61,11,€2M p/a',
  'Reserve,Harbour,ST (C),1350,5.40,0.36,5,€1M p/a',
  'Reserve,Harbour,ST (C),720,5.20,0.65,6,€500K p/a',
  'Missing,Harbour,ST (C),,,,5,-'].join('\n')

async function selectTeam(page:Page,nums:number[]){
  await click(page,'Compare with my squad')
  await click(page,'Import squad stats')
  await page.getByLabel('Squad CSV').setInputFiles({name:'team.csv',mimeType:'text/csv',buffer:Buffer.from(team)})
  await page.getByLabel('Select several players').check()
  for(const [index,n] of nums.entries()){
    const row=page.getByRole('checkbox',{name:new RegExp('^'+n+' ·')})
    await row.focus()
    await page.keyboard.press('Space')
    await expect(page.getByText(new RegExp('^'+(index+1)+' selected ·'))).toBeVisible()
    await expect(row).toBeFocused()
  }
  await page.getByRole('radio',{name:/^2 ·/}).check()
  await squadScope(page)
}

test('switch, round-trip and remove a retained opponent without replacing the market pair',async({site,page},info)=>{
  await compareMarket(page,site.url)
  await confirmMarket(page)
  await click(page,'Compare both')
  await page.context().setOffline(true)
  await selectTeam(page,[1,2,3,4])
  await expect(page.getByRole('button',{name:'Attach 4 selected'})).toBeDisabled()
  await page.getByLabel('Keep row 4 for context only').check()
  await page.getByLabel('Save provenance').selectOption('different')
  await expect(page.getByRole('button',{name:'Attach 4 selected'})).toBeDisabled()
  await page.getByLabel('Save provenance').selectOption('same')
  await click(page,'Attach 4 selected')
  await expect(page.getByText(/Candidate minus incumbent · \+0.11/)).toBeVisible()
  await click(page,'Costs')
  await expect(page.getByRole('row',{name:/Current annual pay/})).toContainText('€1,000,000')
  await click(page,'Compare with Reserve · Row 3')
  await expect(page.getByText(/Short sample · under/)).toBeVisible()
  await expect(page.getByRole('row',{name:/Current annual pay/})).toContainText('€500,000')
  await click(page,'Compare with Missing · Row 4')
  await expect(page.getByText('Difference unavailable')).toBeVisible()
  await click(page,'Compare with Starter · Row 1')
  await click(page,'Performance')
  await expect(page.getByText(/Candidate minus incumbent · -0.14/)).toBeVisible()
  await click(page,'Compare with Reserve · Row 2')
  const saved=await restartComparison(page,info.outputPath('full.json'))
  expect(saved.formatVersion).toBe(2)
  expect(saved.squad.rows).toHaveLength(4)
  expect(saved.squadPlayerId).toBe(saved.squad.rows[1].playerId)
  await expect(page.getByText(/Candidate minus incumbent · \+0.11/)).toBeVisible()
  await click(page,'Replace squad stats')
  await click(page,'Cancel')
  await click(page,'Remove squad player')
  await click(page,'Confirm removal')
  await expect(page.getByText(/South recorded 0.07 more/)).toBeVisible()
  const after=await restartComparison(page,info.outputPath('after.json'))
  expect(after.squad.rows.map((r:{recordNumber:number})=>r.recordNumber)).toEqual([1,3,4])
  expect(after.squadPlayerId).toBeNull()
  expect(after.players).toHaveLength(5)
  expect(after.market).toEqual(saved.market)
  await page.setViewportSize({width:360,height:800})
  await click(page,'Compare with Reserve · Row 3')
  await expect(page.getByText(/Candidate minus incumbent · -0.18/)).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  expect((await new AxeBuilder({page}).analyze()).violations.map(v=>v.id)).toEqual([])
})

test('format 1 editing needs a fresh destination and verified copy when the squad grows',async({site,page})=>{
  await picker(page)
  await compareMarket(page,site.url)
  await confirmMarket(page)
  await click(page,'Compare both')
  await click(page,'Save')
  await expect(page.getByText(/Write completed/)).toBeVisible()
  const original=await page.evaluate(async()=> (await (await (await navigator.storage.getDirectory()).getFileHandle('test.moneyball.json')).getFile()).text())
  expect(JSON.parse(original).formatVersion).toBe(1)
  await selectTeam(page,[1,2])
  await click(page,'Attach 2 selected')
  await click(page,'Save')
  await expect(page.getByText(/Choose a separate new file/)).toBeVisible()
  await page.evaluate(()=>{Object.assign(window,{showSaveFilePicker:async()=>{throw new DOMException('cancel','AbortError')}})})
  await click(page,'Save')
  await expect(page.getByText(/Canceled. Your work is unchanged/)).toBeVisible()
  await page.evaluate(()=>{Object.assign(window,{showSaveFilePicker:async()=>(await navigator.storage.getDirectory()).getFileHandle('new.json',{create:true})})})
  await click(page,'Save')
  await expect(page.getByText(/Write completed/)).toBeVisible()
  const copies=await page.evaluate(async()=>{
    const dir=await navigator.storage.getDirectory()
    return Promise.all(['test.moneyball.json','new.json'].map(async file=>(await (await dir.getFileHandle(file)).getFile()).text()))
  })
  expect(copies[0]).toBe(original)
  expect(JSON.parse(copies[1]!).formatVersion).toBe(2)
})

test('preflight error or late completion after cancel keeps the current squad',async({page,site})=>{
  await compareMarket(page,site.url)
  await confirmMarket(page)
  await click(page,'Compare both')
  await selectTeam(page,[1,2])
  await click(page,'Attach 2 selected')
  await click(page,'Replace squad stats')
  await page.getByLabel('Player name').fill('Other')
  await page.getByLabel('Minutes',{exact:true}).fill('900')
  await page.getByLabel(/excluding penalties · total/).fill('4')
  await squadScope(page)
  await page.evaluate(()=>{
    const Native=window.Worker
    let fail=true
    window.Worker=class extends Native {
      override postMessage(data:unknown){
        if(!String(JSON.stringify(data)).includes('formatVersion'))return super.postMessage(data)
        if(fail){
          fail=false
          this.dispatchEvent(new MessageEvent('message',{data:{error:'Project exceeds the 64 MiB file limit.'}}))
        }else setTimeout(()=>super.postMessage(data),200)
      }
    }
  })
  await click(page,'Attach player')
  await expect(page.getByRole('alert')).toContainText('64 MiB')
  await click(page,'Attach player')
  await click(page,'Cancel')
  await page.waitForTimeout(500)
  await expect(page.getByText(/Candidate minus incumbent · \+0.11/)).toBeVisible()
  await expect(page.getByRole('button',{name:'Selected Reserve · Row 2'})).toBeVisible()
})
