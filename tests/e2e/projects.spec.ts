import { test } from './site'
import { chromium, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { investigation, click, notes, picker, compareMarket, restartComparison } from './actions'
import AxeBuilder from '@axe-core/playwright'

test('offline project restart with both a direct stream copy and a download',async({site, browser},info)=>{
  const profile=info.outputPath('offline')
  const first=await chromium.launchPersistentContext(profile)
  const copy=info.outputPath('copy.moneyball.json')
  const direct=info.outputPath('direct.moneyball.json')
  try{
    const page=first.pages()[0]!
    await picker(page)
    await investigation(page,site.url)
    await expect(page.getByText('Ready offline')).toBeVisible()
    await click(page,'Save')
    await expect(page.getByText('Local project · Saved to file')).toBeVisible()
    const json=await page.evaluate(async()=> (await (await (await navigator.storage.getDirectory()).getFileHandle('test.moneyball.json')).getFile()).text())
    const {writeFileSync}=await import('node:fs')
    writeFileSync(direct,json)
    const download=page.waitForEvent('download')
    await click(page,'Download')
    await (await download).saveAs(copy)
  } finally {await first.close()}
  // Provision a second empty profile before the host stops.
  const other=info.outputPath('fresh')
  const clean=await chromium.launchPersistentContext(other)
  try{
    await clean.pages()[0]!.goto(site.url)
    await expect(clean.pages()[0]!.getByText('Ready offline')).toBeVisible()
  } finally {await clean.close()}
  await site.stop()
  await expect(fetch(site.url)).rejects.toThrow()
  for(const path of [direct,copy]){
    const offline=await chromium.launchPersistentContext(other,{offline:true})
    try {
      const page=offline.pages()[0]!
      await page.goto(site.url)
      await page.locator('input[accept=".json"]').setInputFiles(path)
      await expect(notes(page)).toHaveValue('An applied note')
      await click(page,'Discover')
      await expect(page.getByRole('region',{name:'Striker analysis'})).toContainText('1 Eligible of 2 imported')
    } finally {await offline.close()}
  }
})

test('draft handling, download verification, edit preservation and canceling replacement',async({site, page},info)=>{
  await page.addInitScript(()=>Object.assign(window,{showSaveFilePicker:undefined}))
  await investigation(page,site.url)
  await click(page,'Undo review')
  await expect(notes(page)).toHaveValue('')
  await notes(page).fill('Draft')
  await expect(page.getByLabel('Switch player')).toBeDisabled()
  await click(page,'Save')
  await click(page,'Cancel')
  await expect(notes(page)).toHaveValue('Draft')
  for(const action of ['Discard draft and save','Apply and save']){
    await notes(page).fill('Pending')
    await click(page,'Save')
    const download=page.waitForEvent('download')
    await click(page,action)
    const path=info.outputPath(action+'.moneyball.json')
    await (await download).saveAs(path)
    await expect(page.getByText(/Download requested/)).toBeVisible()
    const doc=JSON.parse(readFileSync(path,'utf8'))
    expect(doc.reviews[0]?.note??'').toBe(action.startsWith('Apply')?'Pending':'')
  }
  await notes(page).fill('Latest')
  await click(page,'Apply review')
  const saved=info.outputPath('Apply and save.moneyball.json')
  await page.locator('input[accept=".moneyball.json,.json"]').setInputFiles(saved)
  await expect(page.getByText('Downloaded copy verified.')).toBeVisible()
  await expect(page.getByText('Local project · Changes since save')).toBeVisible()
  const input=page.locator('input[accept=".json"]')
  await input.setInputFiles('tests/fixtures/corrupt.moneyball.json')
  await expect(page.getByText(/Invalid JSON/)).toBeVisible()
  await input.setInputFiles(saved)
  await click(page,'Cancel')
  await expect(notes(page)).toHaveValue('Latest')
  await input.setInputFiles(saved)
  await click(page,'Discard and replace')
  await expect(notes(page)).toHaveValue('Pending')
})

test('cancel, denied permission and failed close keep the original copy and newer edits',async({site, page})=>{
  await picker(page)
  await investigation(page,site.url)
  await click(page,'Save')
  await expect(page.getByText('Local project · Saved to file')).toBeVisible()
  await notes(page).fill('Newer')
  await expect(page.getByText('Local project · Unsaved review draft')).toBeVisible()
  await click(page,'Apply review')
  for(const mode of ['AbortError','NotAllowedError','close']){
    await page.evaluate(mode=>{
      Object.assign(window,{showSaveFilePicker:async()=>{
        if(mode!=='close') throw new DOMException('failure',mode)
        return {isSameEntry:async()=>false,getFile:async()=>new Blob([]),createWritable:async()=>({
          write:async()=>{},close:async()=>{throw Error('Close failed')},abort:async()=>{}
        })}
      }})
    },mode)
    await click(page,'Save as')
    await expect(page.getByText(mode==='close'?/Close failed/:mode==='AbortError'?/Canceled\./:/File access failed/)).toBeVisible()
    await expect(notes(page)).toHaveValue('Newer')
    await expect(page.getByText('Local project · Changes since save')).toBeVisible()
    const original=await page.evaluate(async()=> (await (await (await navigator.storage.getDirectory()).getFileHandle('test.moneyball.json')).getFile()).text())
    expect(JSON.parse(original).reviews[0].note).toBe('An applied note')
  }
})

test('late close cannot mark a newer revision clean',async({site, page})=>{
  await page.addInitScript(()=>Object.assign(window,{showSaveFilePicker:async()=>({
    getFile:async()=>new Blob([]),createWritable:async()=>({
      write:async()=>{},close:()=>new Promise<void>(resolve=>Object.assign(window,{finish:resolve}))
    })
  })}))
  await investigation(page,site.url)
  await click(page,'Save')
  await page.waitForFunction(()=> 'finish' in window)
  await notes(page).fill('Newer')
  await click(page,'Apply review')
  await page.evaluate(()=>(window as Window & {finish?:()=>void}).finish?.())
  await expect(page.getByText('Local project · Changes since save')).toBeVisible()
  await expect(notes(page)).toHaveValue('Newer')
})

test('two tabs reject stale overwrites of the same file',async({site, page,context})=>{
  await picker(page)
  await investigation(page,site.url)
  await click(page,'Save')
  await expect(page.getByText('Local project · Saved to file')).toBeVisible()
  const second=await context.newPage()
  await picker(second)
  await investigation(second,site.url)
  await click(second,'Open for editing')
  await click(second,'Discard and replace')
  await expect(second.getByText('Project verified and reopened.')).toBeVisible()
  for (const tab of [page,second]) {
    await notes(tab).fill(tab===page?'First':'Second')
    await click(tab,'Apply review')
    await click(tab,'Save')
    if(tab===page) await expect(tab.getByText('Local project · Saved to file')).toBeVisible()
  }
  await expect(second.getByText(/Destination changed/)).toBeVisible()
  await expect(second.getByText('File changed · Use Save as')).toBeVisible()
  await expect(notes(second)).toHaveValue('Second')
  await page.evaluate(async()=>{
    const file=await (await navigator.storage.getDirectory()).getFileHandle('test.moneyball.json')
    const stream=await file.createWritable()
    await stream.write('external')
    await stream.close()
  })
  await click(page,'Save')
  await expect(page.getByText(/Destination changed/)).toBeVisible()
  await expect(page.getByText('Local project · Unsaved')).toBeVisible()
  await click(page,'Save')
  await expect(page.getByText(/Destination changed/)).toBeVisible()
  await page.evaluate(()=>Object.assign(window,{showSaveFilePicker:async()=> (await navigator.storage.getDirectory()).getFileHandle('recovery.json',{create:true})}))
  await click(page,'Save as')
  await expect(page.getByText('Local project · Saved to file')).toBeVisible()
  const copies=await page.evaluate(async()=>{
    const dir=await navigator.storage.getDirectory()
    const read=async(name:string)=>(await (await dir.getFileHandle(name)).getFile()).text()
    return [await read('test.moneyball.json'),JSON.parse(await read('recovery.json')).reviews[0].note]
  })
  expect(copies).toEqual(['external','First'])
})

test('unsupported method stays read-only until migration, a delayed open protects new edits',async({site, page},info)=>{
  await investigation(page,site.url)
  const path=info.outputPath('method.moneyball.json')
  const download=page.waitForEvent('download')
  await click(page,'Download')
  await (await download).saveAs(path)
  const doc=JSON.parse(readFileSync(path,'utf8'))
  const {createHash}=await import('node:crypto')
  doc.rules.methodVersion='future'
  delete doc.integrity.digest
  doc.integrity.digest=createHash('sha256').update(JSON.stringify(doc)).digest('hex')
  await page.locator('input[accept=".json"]').setInputFiles({name:'future.moneyball.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))})
  await expect(page.getByText('Read-only evidence')).toBeVisible()
  await click(page,'Create copy with ST01 0.2')
  await click(page,'Discard and replace')
  await expect(notes(page)).toHaveValue('An applied note')
  await expect(page.getByText('Local project · Unsaved')).toBeVisible()
  await page.evaluate(()=>{
    const Native=window.Worker
    window.Worker=class extends Native {
      constructor(url:string|URL,options?:WorkerOptions){
        super(url,options)
        this.addEventListener('message',event=>{
          event.stopImmediatePropagation()
          Object.assign(window,{releaseRead:()=>this.onmessage?.call(this,event)})
        },{once:true})
      }
    }
  })
  await page.locator('input[accept=".json"]').setInputFiles(path)
  await page.waitForFunction(()=>'releaseRead' in window)
  await notes(page).fill('Updated during validation')
  await click(page,'Apply review')
  await page.evaluate(()=>(window as Window & {releaseRead?:()=>void}).releaseRead?.())
  await expect(page.getByText(/Unsaved changes and drafts/)).toBeVisible()
  await click(page,'Cancel')
  await expect(notes(page)).toHaveValue('Updated during validation')
})

test('oversized attempts and cancellation preserve the current review',async({site, page})=>{
  await investigation(page,site.url)
  async function oversized(type:'csv'|'json',mb:number){
    await page.locator('input[accept=".'+type+'"]').evaluate((el,{mb,type})=>{
      const dt=new DataTransfer()
      dt.items.add(new File([new Uint8Array(mb*1024*1024+1)],'large.'+type))
      ;(el as HTMLInputElement).files=dt.files
      el.dispatchEvent(new Event('change',{bubbles:true}))
    },{mb,type})
  }
  await oversized('csv',16)
  await expect(page.getByRole('alert')).toContainText('16 MiB')
  await click(page,'Cancel')
  await oversized('json',64)
  await expect(page.getByText(/64 MiB/)).toBeVisible()
  await page.locator('input[accept=".csv"]').setInputFiles({name:'large.csv',mimeType:'text/csv',
    buffer:Buffer.from('Player,Club,Position,Division,Minutes,NP-xG\n'+'A,B,ST (C),League,900,5\n'.repeat(10001))})
  await expect(page.getByRole('alert')).toContainText('10,000 rows')
  await click(page,'Cancel')
  await oversized('csv',16)
  await click(page,'Cancel')
  await expect(notes(page)).toHaveValue('An applied note')
})

test('project menu and draft prompt return keyboard users to the correct control',async({site, page})=>{
  await investigation(page,site.url)
  const files=page.getByRole('button',{name:'Project files'})
  await notes(page).fill('Recheck')
  await files.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button',{name:'Download'})).toBeVisible()
  expect((await new AxeBuilder({page}).analyze()).violations.map(v=>v.id)).toEqual([])
  await page.keyboard.press('Escape')
  await expect(files).toBeFocused()
  await click(page,'Download')
  await expect(page.getByRole('button',{name:'Cancel'})).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(files).toBeFocused()
  await expect(notes(page)).toHaveValue('Recheck')
  await click(page,'Apply review')
  await expect(page.getByLabel('Decision for')).toBeFocused()
  await notes(page).fill('Discard')
  await click(page,'Discard draft')
  await expect(page.getByLabel('Decision for')).toBeFocused()
  await expect(notes(page)).toHaveValue('Recheck')
})

test('project context follows the active destination across Save as and navigation',async({site, page},info)=>{
  await picker(page)
  await investigation(page,site.url)
  await restartComparison(page,info.outputPath('portable.moneyball.json'))
  await expect(page.getByText('Working on a copy of')).toBeVisible()
  await expect(page.getByText('portable.moneyball.json',{exact:true})).toBeVisible()
  await click(page,'Save')
  await expect(page.getByText('test.moneyball.json',{exact:true})).toBeVisible()
  await expect(page.getByText('Save updates this file')).toBeVisible()
  await page.evaluate(()=>Object.assign(window,{showSaveFilePicker:async()=> (await navigator.storage.getDirectory()).getFileHandle('revised.json',{create:true})}))
  await click(page,'Save as')
  await expect(page.getByText('revised.json',{exact:true})).toBeVisible()
  await click(page,'Explorer')
  await expect(page.getByText('revised.json',{exact:true})).toBeVisible()
})

test('practice works offline, can be saved and reopened by dropping JSON and never marks a real import',async({site, page},info)=>{
  await page.goto(site.url)
  await expect(page.getByText('Ready offline')).toBeVisible()
  await page.context().setOffline(true)
  const practice=page.getByRole('button',{name:'Try a practice market'})
  await practice.click()
  await expect(page.getByRole('button',{name:'Import market'})).toBeInViewport()
  await click(page,'Cancel')
  await expect(practice).toBeFocused()
  await practice.click()
  await click(page,'Import market')
  await expect(page.getByRole('button',{name:'Explore 6 players →'})).toBeVisible()
  await expect(page.locator('main')).toHaveAttribute('data-close','unsaved')
  await click(page,'Filters')
  await page.getByLabel('Transfer cap').fill('15')
  await click(page,'Apply filters')
  await expect(page.getByRole('heading',{name:'3 ranges fit · 2 cross the budget'})).toBeVisible()
  await expect(page.getByRole('button',{name:'Explore 5 players →'})).toBeVisible()
  const path=info.outputPath('practice.moneyball.json')
  const download=page.waitForEvent('download')
  await click(page,'Download')
  await (await download).saveAs(path)
  await page.reload()
  const data=await page.evaluateHandle(json=>{
    const dt=new DataTransfer()
    dt.items.add(new File([json],'practice.moneyball.json'))
    return dt
  },readFileSync(path,'utf8'))
  await page.getByRole('region',{name:'Start or resume'}).dispatchEvent('drop',{dataTransfer:data})
  await expect(page.getByText('Working on a copy of')).toBeVisible()
  await expect(page.locator('main')).toHaveAttribute('data-close','clean')
  const chooser=page.waitForEvent('filechooser')
  await click(page,'Use my CSV')
  await (await chooser).setFiles('tests/fixtures/market.csv')
  await expect(page.getByLabel('Your club')).toHaveValue('unconfirmed')
  await click(page,'Replace market')
  await click(page,'Open project')
  await expect(page.getByText(/Practice market · Fictional/)).toHaveCount(0)
})

test('file shortcuts respect previews, the direct destination and a clean replacement',async({site, page})=>{
  await picker(page)
  await compareMarket(page,site.url)
  await click(page,'Filters')
  await page.keyboard.press('Control+s')
  await expect(page.getByText(/Apply or cancel the preview before/)).toBeVisible()
  await click(page,'Cancel preview')
  await page.keyboard.press('Control+s')
  await expect(page.getByText('Save updates this file')).toBeVisible()
  const chooser=page.waitForEvent('filechooser')
  await page.keyboard.press('Control+o')
  const file=await chooser
  const data=await page.evaluate(async()=>await (await (await navigator.storage.getDirectory()).getFileHandle('test.moneyball.json')).getFile().then(f=>f.text()))
  await file.setFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(data)})
  await expect(page.getByRole('dialog')).toContainText('backup.json')
  await page.getByRole('dialog').getByRole('button',{name:'Open project'}).click()
  await expect(page.getByText('Working on a copy of')).toBeVisible()
})

test('save shortcuts preserve draft choice and change only the selected destination',async({site, page})=>{
  await picker(page)
  await investigation(page,site.url)
  await notes(page).fill('Keep this observation')
  await page.keyboard.press('Control+s')
  await expect(page.getByRole('dialog')).toContainText('A review is still a draft')
  await click(page,'Apply and save')
  await expect(page.getByText('test.moneyball.json',{exact:true})).toBeVisible()
  await page.evaluate(()=>Object.assign(window,{showSaveFilePicker:async()=> (await navigator.storage.getDirectory()).getFileHandle('alternate.json',{create:true})}))
  await page.keyboard.press('Control+Shift+s')
  await expect(page.getByText('alternate.json',{exact:true})).toBeVisible()
  const saved=await page.evaluate(async()=>{
    const dir=await navigator.storage.getDirectory()
    return Promise.all(['test.moneyball.json','alternate.json'].map(async name=>
      JSON.parse(await (await (await dir.getFileHandle(name)).getFile()).text()).reviews[0].note))
  })
  expect(saved).toEqual(['Keep this observation','Keep this observation'])
})
