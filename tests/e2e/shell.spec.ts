import { createServer } from 'node:http'
import { readFileSync, readdirSync } from 'node:fs'
import { chromium, expect, test, type Page } from '@playwright/test'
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
  await page.getByText('Source records',{exact:true}).click()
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
  await expect(page.getByText('Invalid JSON. Choose an intact project copy.')).toBeVisible()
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
  await page.getByText('Discard and replace').click()
  await page.getByText('Use row 2').click()
  await page.getByText('Source records',{exact:true}).click()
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
  await panel.getByLabel('Fixed rate').fill('10000000000')
  await expect(panel.getByRole('alert')).toBeVisible()
  await panel.getByLabel('Fixed rate').fill('')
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
  await click(page,'Explorer')
  await click(page,'Filters')
  await page.getByLabel('Annual wage cap').fill('2')
  await page.getByLabel('Keep unknown').uncheck()
  await click(page,'Show 0 players')
  await expect(page.getByText('Include unknown wages to restore 20 leads.')).toBeVisible()
  await click(page,'Include unknown wages')
  await expect(page.getByText(/20 pending wage checks/)).toBeVisible()
  expect((await new AxeBuilder({page}).analyze()).violations.map(v=>v.id)).toEqual([])
})

async function investigation(page:Page) {
  await page.goto(site.url)
  await page.locator('input[accept=".csv"]').setInputFiles('tests/fixtures/market.csv')
  await page.getByLabel('Your club').selectOption('preExcluded')
  await page.getByText('Import market').click()
  await page.getByLabel('Inspect player').selectOption({index:1})
  await page.getByRole('textbox',{name:/Note for/}).fill('An applied note')
  await page.getByText('Apply review').click()
}
const click = (page:Page,name:string)=>page.getByRole('button',{name,exact:true}).click()
const notes = (page:Page)=>page.getByRole('textbox',{name:/Note for/})
async function picker(page:Page) {
  await page.addInitScript(()=>{
    async function destination(){
      return (await navigator.storage.getDirectory()).getFileHandle('test.moneyball.json',{create:true})
    }
    Object.assign(window,{showSaveFilePicker:destination,showOpenFilePicker:async()=>[await destination()]})
  })
}

test('offline project restart with both a direct stream copy and a download',async({browser},info)=>{
  const profile=info.outputPath('offline')
  const first=await chromium.launchPersistentContext(profile)
  const copy=info.outputPath('copy.moneyball.json')
  const direct=info.outputPath('direct.moneyball.json')
  try{
    const page=first.pages()[0]!
    await picker(page)
    await investigation(page)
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
      await expect(page.getByText('1 eligible',{exact:false})).toBeVisible()
    } finally {await offline.close()}
  }
})

test('draft handling, download verification, edit preservation and canceling replacement',async({page},info)=>{
  await page.addInitScript(()=>Object.assign(window,{showSaveFilePicker:undefined}))
  await investigation(page)
  await click(page,'Undo review')
  await expect(notes(page)).toHaveValue('')
  await notes(page).fill('Draft')
  await expect(page.getByLabel('Inspect player')).toBeDisabled()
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
  await page.locator('input[accept=".moneyball.json"]').setInputFiles(saved)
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

test('cancel, denied permission and failed close keep the original copy and newer edits',async({page})=>{
  await picker(page)
  await investigation(page)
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

test('late close cannot mark a newer revision clean',async({page})=>{
  await page.addInitScript(()=>Object.assign(window,{showSaveFilePicker:async()=>({
    getFile:async()=>new Blob([]),createWritable:async()=>({
      write:async()=>{},close:()=>new Promise<void>(resolve=>Object.assign(window,{finish:resolve}))
    })
  })}))
  await investigation(page)
  await click(page,'Save')
  await page.waitForFunction(()=> 'finish' in window)
  await notes(page).fill('Newer')
  await click(page,'Apply review')
  await page.evaluate(()=>(window as Window & {finish?:()=>void}).finish?.())
  await expect(page.getByText('Local project · Changes since save')).toBeVisible()
  await expect(notes(page)).toHaveValue('Newer')
})

test('two tabs reject stale overwrites of the same file',async({page,context})=>{
  await picker(page)
  await investigation(page)
  await click(page,'Save')
  await expect(page.getByText('Local project · Saved to file')).toBeVisible()
  const second=await context.newPage()
  await picker(second)
  await investigation(second)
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

test('unsupported method stays read-only until migration, a delayed open protects new edits',async({page},info)=>{
  await investigation(page)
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

async function discoverMarket(page:Page) {
  await page.goto(site.url)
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

test('Discover restores keyboard focus and previews scope without changing filters',async({page})=>{
  await discoverMarket(page)
  const caller=page.getByRole('article').first().getByRole('button',{name:'View evidence →'})
  await caller.focus()
  await page.keyboard.press('Enter')
  const dialog=page.getByRole('dialog')
  await expect(dialog).toContainText('Player 23')
  await dialog.getByText(/View imported stats/).click()
  await expect(dialog).toContainText('NP-xG/90 · 0.52 per90')
  expect((await new AxeBuilder({page}).analyze()).violations.map(v=>v.id)).toEqual([])
  await page.keyboard.press('Escape')
  await expect(caller).toBeFocused()
  const scope=page.getByRole('button',{name:/Review scope/})
  await scope.click()
  await page.getByLabel('Own club check').selectOption('identified')
  await page.getByLabel('Club to exclude').selectOption('Club 23')
  await expect(dialog).toContainText('Eligible · 24 → 23')
  await click(page,'Cancel')
  await expect(page.getByRole('article').first()).toContainText('Player 23')
  await scope.click()
  await page.getByLabel('Match period').fill('Autumn')
  await page.getByLabel('Competitions included').fill('League')
  await page.getByLabel('I verified the period').check()
  await click(page,'Apply scope')
  await expect(scope).toContainText('Match coverage confirmed')
  await click(page,'Filters')
  await page.getByLabel('Transfer cap').fill('0')
  await click(page,'Apply filters')
  await expect(page.getByRole('article')).toHaveCount(0)
  await click(page,'Clear budget')
  await expect(page.getByRole('article')).toHaveCount(2)
  await page.getByRole('button',{name:/Inspect 24 imported/}).click()
  await expect(page.getByRole('region',{name:'Player results'})).toContainText('Below scoring threshold')
})

test('unfeatured Pass survives bookmark removal and reopens directly without a pair',async({page},info)=>{
  await discoverMarket(page)
  await click(page,'Shortlist (0)')
  await click(page,'Go to Discover')
  await page.getByRole('button',{name:/Explore .* players/}).click()
  await click(page,'Player 20')
  await click(page,'Bookmark Player 20')
  await click(page,'Review Player 20')
  await page.getByLabel('Decision for').selectOption('pass')
  await notes(page).fill('Above the threshold but the estimate exceeds the limit. Verify the price.')
  await click(page,'Apply review')
  await click(page,'Remove bookmark')
  await expect(page.getByRole('button',{name:'Shortlist (0)'})).toBeVisible()
  const download=page.waitForEvent('download')
  await click(page,'Download')
  const path=info.outputPath('pass.moneyball.json')
  await (await download).saveAs(path)
  await page.reload()
  await page.locator('input[accept=".json"]').setInputFiles(path)
  await expect(page.getByRole('heading',{name:'Player 20'})).toBeVisible()
  await expect(page.getByLabel('Decision for')).toHaveValue('pass')
  await expect(notes(page)).toHaveValue(/Above the threshold/)
  await expect(page.getByText('Back to comparison')).toHaveCount(0)
  await click(page,'← Back to Explorer')
  await click(page,'← Back to Discover')
  await expect(page.getByRole('article')).toHaveCount(2)
})

test('corrected evidence retains imported raw values and provenance',async({page},info)=>{
  await discoverMarket(page)
  const path=info.outputPath('original.moneyball.json')
  const download=page.waitForEvent('download')
  await click(page,'Download')
  await (await download).saveAs(path)
  const doc=JSON.parse(readFileSync(path,'utf8'))
  doc.corrections=[{id:'fixture',sourceId:doc.market.id,rowId:doc.market.rows[23].id,field:'transferValue',
    replacement:{currency:'EUR',lowMinor:100000000,highMinor:100000000,period:'once'},
    source:'FM check',reason:'Revised estimate',recordedAt:'2026-12-29T12:00:00Z'}]
  doc.corrections.push({...doc.corrections[0],id:'minutes',field:'minutes',replacement:880,reason:'Checked minutes'})
  doc.corrections.push({...doc.corrections[0],id:'period',rowId:null,field:'period',replacement:'Autumn',reason:'Verified season'})
  const {default:canonicalize}=await import('canonicalize')
  const {createHash}=await import('node:crypto')
  delete doc.integrity.digest
  doc.integrity.digest=createHash('sha256').update(canonicalize(doc)!).digest('hex')
  await page.locator('input[accept=".json"]').setInputFiles({name:'corrected.moneyball.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))})
  await click(page,'Discard and replace')
  await click(page,'Inspect 24 imported')
  await page.getByRole('region',{name:'Player results'}).getByRole('button',{name:'Player 23',exact:true}).click()
  const drawer=page.getByRole('dialog')
  await expect(drawer).toContainText('Transfer valuation · €1,000,000')
  await drawer.getByText(/View imported stats/).click()
  await expect(drawer).toContainText('Transfer Value · €24M EUR')
  await expect(drawer).toContainText('Revised estimate · FM check')
  await expect(drawer).toContainText('Minutes · 900 minutes')
  await click(page,'Review Player 23')
  await expect(page.getByText(/Club 23 · 880 minutes/)).toBeVisible()
  await expect(page.getByText(/Corrected Minutes · Checked minutes/)).toBeVisible()
  await page.getByRole('button',{name:/Review scope/}).click()
  await expect(page.getByLabel('Match period')).toHaveValue('Autumn')
  await page.getByLabel('Competitions included').fill('League')
  await page.getByLabel('I verified the period').check()
  await click(page,'Apply scope')
  const saving=page.waitForEvent('download')
  await click(page,'Download')
  const second=info.outputPath('confirmed.moneyball.json')
  await (await saving).saveAs(second)
  expect(JSON.parse(readFileSync(second,'utf8')).market.scope.period).toBeNull()
  await page.reload()
  await page.locator('input[accept=".json"]').setInputFiles(second)
  await page.getByRole('button',{name:/Match coverage confirmed/}).click()
  await expect(page.getByLabel('Match period')).toHaveValue('Autumn')
  await expect(page.getByRole('dialog')).toContainText('Verified season')
})

test('missing minutes stay unknown in the results and drawer',async({page})=>{
  await page.goto(site.url)
  const csv=readFileSync('tests/fixtures/market.csv','utf8').replace(',900,',',-,')
  await page.locator('input[accept=".csv"]').setInputFiles({name:'minutes.csv',mimeType:'text/csv',buffer:Buffer.from(csv)})
  await page.getByLabel('Your club').selectOption('preExcluded')
  await click(page,'Import market')
  await click(page,'Inspect 2 imported')
  const list=page.getByRole('region',{name:'Player results'})
  await expect(list.getByRole('row').filter({hasText:'FC Lantern'}).getByRole('cell').nth(3)).toHaveText('—')
  await expect(list.getByRole('row').filter({hasText:'FC Harbor'}).getByRole('cell').nth(3)).toHaveText('0')
  await click(page,'Vale, Rio')
  await expect(page.getByRole('dialog')).toContainText('Unknown minutes')
})

test('Explorer keeps two independent slots across pages, sorting and a right-only restart',async({page},info)=>{
  await page.goto(site.url)
  const lines=Array.from({length:125},(_,i)=>['Prospect '+i,'Team','League','ST (C)',900,5,'€'+(i+1)+'M'].join(','))
  const csv=['Player,Club,Division,Position,Minutes,NP-xG,Transfer Value',...lines].join('\n')
  await page.locator('input[accept=".csv"]').setInputFiles({name:'market.csv',mimeType:'text/csv',buffer:Buffer.from(csv)})
  await page.getByLabel('Your club').selectOption('preExcluded')
  await click(page,'Import market')
  await click(page,'Explore 125 players →')
  const table=page.getByRole('table')
  const pair=page.getByRole('region',{name:'Selected pair'})
  await expect(table.locator('tbody tr')).toHaveCount(50)
  await click(page,'Select Prospect 0')
  await click(page,'Next page')
  await click(page,'Remove Prospect 0')
  await expect(page.getByText(/51–100 of 125/)).toBeVisible()
  await click(page,'Previous page')
  await click(page,'Select Prospect 0')
  await click(page,'Next page')
  await click(page,'Select Prospect 51')
  await expect(pair).not.toContainText('Outside filters')
  await click(page,'Transfer value')
  await expect(table.locator('tbody tr').first()).toContainText('Prospect 74')
  await click(page,'Prospect 74')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button',{name:'Prospect 74',exact:true})).toBeFocused()
  await click(page,'Select Prospect 74')
  await click(page,'Cancel')
  await expect(pair).toContainText('1 · Prospect 0')
  await click(page,'Select Prospect 74')
  await click(page,'Replace 1 · Prospect 0')
  await expect(pair).toContainText('1 · Prospect 74')
  await expect(pair).toContainText('2 · Prospect 51')
  await click(page,'Remove Prospect 74')
  await page.getByRole('searchbox').fill('Prospect 124')
  await expect(table.locator('tbody tr')).toHaveCount(1)
  await expect(pair).toContainText('Outside filters')
  await click(page,'Reveal Prospect 51')
  await page.keyboard.press('Escape')
  await click(page,'Prospect 124')
  await page.keyboard.press('Escape')
  const download=page.waitForEvent('download')
  await click(page,'Download')
  const path=info.outputPath('slots.moneyball.json')
  await (await download).saveAs(path)
  await page.reload()
  await page.locator('input[accept=".json"]').setInputFiles(path)
  await expect(page.getByRole('button',{name:'Prospect 124',exact:true})).toBeFocused()
  await expect(pair).toContainText('2 · Prospect 51')
  await click(page,'Select Prospect 124')
  await expect(pair).toContainText('1 · Prospect 124')
  await click(page,'Clear search')
  await expect(pair).not.toContainText('Outside filters')
  await expect(page.getByRole('button',{name:'Shortlist (0)'})).toBeVisible()
})

test('Explorer preserves local restrictions across temporary Discover routes and rule previews',async({page})=>{
  await discoverMarket(page)
  await click(page,'Explorer')
  await click(page,'Filters')
  await page.getByLabel('Transfer cap').fill('21')
  await page.getByLabel('Include crossing').uncheck()
  await click(page,'Show 3 players')
  await page.getByRole('searchbox').fill('Club 23')
  await click(page,'Discover')
  await expect(page.getByText(/Overlaps included/)).toBeVisible()
  await click(page,'Explore 3 players →')
  await expect(page.locator('tbody tr')).toHaveCount(3)
  await page.getByLabel('Columns').selectOption('shooting')
  await expect(page.getByText(/xG \/ shot includes/)).toBeVisible()
  await click(page,'Filters')
  await page.getByLabel('Maximum age').fill('24')
  await click(page,'Show 0 players')
  await click(page,'Undo filters')
  await click(page,'Explorer')
  await page.getByRole('button',{name:/Review scope/}).click()
  await expect(page.getByRole('dialog')).toContainText('Discover results · 3 → 3')
  await click(page,'Cancel')
  await expect(page.getByRole('searchbox')).toHaveValue('Club 23')
  await expect(page.getByText(/Overlaps excluded/)).toBeVisible()
  await click(page,'Clear search')
  await click(page,'Filters')
  await page.getByLabel('Minimum minutes').fill('1200')
  await expect(page.getByText(/0 eligible/)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button',{name:'Filters',exact:true})).toBeFocused()
  await expect(page.locator('tbody tr')).toHaveCount(3)
  await click(page,'Filters')
  await page.getByLabel('Fixed rate').fill('0.455')
  await click(page,'Show 4 players')
  await expect(page.getByText(/Fixed minimum 0.455/)).toBeVisible()
  await click(page,'Undo filters')
  await expect(page.getByText(/Top quarter 0/)).toBeVisible()
})

test('hidden row falls back to the named Explorer heading after reopening',async({page},info)=>{
  await discoverMarket(page)
  await click(page,'Explorer')
  await click(page,'Player 23')
  await page.keyboard.press('Escape')
  await click(page,'Discover')
  await click(page,'Filters')
  await page.getByLabel('Transfer cap').fill('21')
  await click(page,'Apply filters')
  await click(page,'Explorer')
  const download=page.waitForEvent('download')
  await click(page,'Download')
  const path=info.outputPath('hidden.moneyball.json')
  await (await download).saveAs(path)
  await page.reload()
  await page.locator('input[accept=".json"]').setInputFiles(path)
  await expect(page.getByRole('heading',{name:'Market explorer'})).toBeFocused()
  await expect(page.getByText(/Saved row outside/)).toBeVisible()
  await expect(page.locator('tbody tr')).toHaveCount(3)
})

test('separately resolved namesakes have identifiable pair controls',async({page})=>{
  await page.goto(site.url)
  const csv=readFileSync('tests/fixtures/market.csv','utf8').replace('Ari Lake','"Vale, Rio"')
  await page.locator('input[accept=".csv"]').setInputFiles({name:'same.csv',mimeType:'text/csv',buffer:Buffer.from(csv)})
  await page.getByLabel('Your club').selectOption('preExcluded')
  await click(page,'Import market')
  await click(page,'Separate players')
  await click(page,'Inspect 2 imported')
  await click(page,'Select Vale, Rio · FC Lantern · Row 1')
  await click(page,'Select Vale, Rio · FC Harbor · Row 2')
  await click(page,'Remove Vale, Rio · FC Lantern · Row 1')
  await expect(page.getByRole('region',{name:'Selected pair'})).toContainText('2 · Vale, Rio · FC Harbor · Row 2')
})
