import { test } from './site'
import { chromium, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { investigation, click, notes, compareMarket, restartComparison, priceDraft } from './actions'

test('restart the same profile disconnected with the host stopped', async ({site}, info) => {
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

test('losing the cached stylesheet invalidates readiness', async ({site,  page, context }) => {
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
  await context.setOffline(false)
  await expect(page.getByText('Ready offline')).toBeVisible()
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText('Ready offline')).toBeVisible()
})

test('HTML fallback for a missing stylesheet cannot qualify the shell', async ({site,  page }) => {
  site.replaceCssWithHtml()
  await page.goto(site.url)
  await expect(page.getByText('Offline access unavailable')).toBeVisible({timeout:12000})
  expect(await page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(false)
})

test('failed worker install keeps the active release and a successful update waits for the draft tab',async({site, context,page})=>{
  await investigation(page,site.url)
  await expect(page.getByText('Ready offline')).toBeVisible()
  await notes(page).fill('Pending across update')
  const other=await context.newPage()
  await other.goto(site.url)
  const install=()=>other.evaluate(async()=>{
    const reg=await navigator.serviceWorker.ready
    const result=new Promise<string>(resolve=>reg.addEventListener('updatefound',()=>{
      const worker=reg.installing!
      worker.addEventListener('statechange',()=>{
        if(['installed','redundant'].includes(worker.state))resolve(worker.state)
      })
    },{once:true}))
    await reg.update()
    return result
  })
  site.update(true)
  expect(await install()).toBe('redundant')
  await context.setOffline(true)
  await other.reload()
  await expect(other.getByText('Ready offline')).toBeVisible()
  await context.setOffline(false)
  site.update(false)
  expect(await install()).toBe('installed')
  await other.close()
  expect(await page.evaluate(async()=>!!(await navigator.serviceWorker.ready).waiting)).toBe(true)
  await expect(notes(page)).toHaveValue('Pending across update')
  await click(page,'Apply review')
  const download=page.waitForEvent('download')
  await click(page,'Download')
  await page.locator('input[accept=".moneyball.json,.json"]').setInputFiles((await (await download).path())!)
  await expect(page.getByText('Downloaded copy verified.')).toBeVisible()
  await page.close()
  const next=await context.newPage()
  await next.goto(site.url)
  await expect(next.getByText('Ready offline')).toBeVisible()
  expect(await next.evaluate(async()=>{
    const channel=new MessageChannel()
    const version=new Promise<number>(resolve=>{
      channel.port1.onmessage=e=>resolve(e.data)
      setTimeout(()=>resolve(0),2000)
    })
    navigator.serviceWorker.controller!.postMessage('revision',[channel.port2])
    return version
  })).toBe(2)
})

for(const serviceWorkers of ['block','allow'] as const){
  test('local data audit with service workers '+serviceWorkers,async({site, browser},info)=>{
    const context=await browser.newContext({serviceWorkers})
    const unexpected:string[]=[]
    context.on('request',req=>{
      const url=new URL(req.url())
      if(url.origin!==new URL(site.url).origin||!site.paths.has(url.pathname)||url.search||url.hash||
        req.method()!=='GET'||req.postDataBuffer())unexpected.push(req.url())
    })
    const page=await context.newPage()
    const sentinel='M8-private-note-729'
    await compareMarket(page,site.url)
    await click(page,'Compare both')
    await click(page,'Compare with my squad')
    await click(page,'Import squad stats')
    await page.getByLabel('Squad CSV').setInputFiles('tests/fixtures/incomplete-squad.csv')
    await expect(page.getByLabel(/Squad player · 1/)).toBeVisible()
    await click(page,'Cancel')
    await click(page,'Costs')
    await click(page,'Record terms for South')
    await notes(page).fill(sentinel)
    await priceDraft(page,'26262999')
    await click(page,'Apply review')
    await restartComparison(page,info.outputPath('audit.json'))
    await expect(notes(page)).toHaveValue(sentinel)
    const state=await page.evaluate(async()=>{
      const urls:string[]=[]
      for(const name of await caches.keys()){
        const cache=await caches.open(name)
        for(const req of await cache.keys()){
          const url=new URL(req.url)
          const bytes=await (await cache.match(req))!.arrayBuffer()
          const hash=await crypto.subtle.digest('SHA-256',bytes)
          urls.push(url.pathname+' '+Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join(''))
        }
      }
      const storage=await navigator.storage.getDirectory()
      const entries:string[]=[]
      for await(const key of (storage as unknown as {keys():AsyncIterable<string>}).keys())entries.push(key)
      return {urls,entries,db:await indexedDB.databases(),local:localStorage.length,session:sessionStorage.length,cookies:document.cookie}
    })
    const {createHash}=await import('node:crypto')
    const assets=[...site.paths].filter(k=>k!=='/'&&k!=='/sw.js')
    expect(state.urls.sort()).toEqual(serviceWorkers==='block'?[]:assets.map(k=>k+' '+createHash('sha256').update(readFileSync('dist'+k)).digest('hex')).sort())
    expect({...state,urls:[]}).toEqual({urls:[],entries:[],db:[],local:0,session:0,cookies:''})
    expect(await context.cookies()).toEqual([])
    await context.close()
    expect(unexpected).toEqual([])
    expect(site.unexpected).toEqual([])
  })
}

test('cold offline investigation transfers between separately provisioned profiles',async({site},info)=>{
  const profiles=['first','second'].map(name=>info.outputPath(name))
  const file=info.outputPath('transfer.json')
  for(const profile of profiles){
    const ctx=await chromium.launchPersistentContext(profile)
    try{
      const page=ctx.pages()[0]!
      await page.goto(site.url)
      await expect(page.getByText('Ready offline')).toBeVisible()
    }finally{await ctx.close()}
  }
  await site.stop()
  for(const [i,profile] of profiles.entries()){
    const ctx=await chromium.launchPersistentContext(profile,{offline:true})
    try{
      const page=ctx.pages()[0]!
      if(i===0){
        await compareMarket(page,site.url)
        await click(page,'Explore 2 players →')
        await click(page,'Select North')
        await click(page,'Select South')
        await click(page,'Compare players')
        await click(page,'Compare with my squad')
        await click(page,'Import squad stats')
        await page.getByLabel('Squad CSV').setInputFiles('tests/fixtures/incomplete-squad.csv')
        await expect(page.getByLabel(/Squad player · 1/)).toBeVisible()
        await click(page,'Cancel')
        await click(page,'Bookmark South')
        await click(page,'Costs')
        await click(page,'Record terms for South')
        await notes(page).fill('Follow up')
        await click(page,'Apply review')
        await restartComparison(page,file)
      }else{
        await page.goto(site.url)
        await page.locator('input[accept=".json"]').setInputFiles(file)
      }
      await expect(notes(page)).toHaveValue('Follow up')
      await click(page,'Shortlist (1)')
      await expect(page.getByText('Ready offline')).toBeVisible()
    }finally{await ctx.close()}
  }
})

test('reprovision after origin eviction and reopen the external copy offline',async({site, page,context},info)=>{
  await investigation(page,site.url)
  const path=info.outputPath('retained.json')
  await restartComparison(page,path)
  const session=await context.newCDPSession(page)
  await page.goto('about:blank')
  await session.send('Storage.clearDataForOrigin',{origin:new URL(site.url).origin,storageTypes:'cache_storage,service_workers'})
  await page.goto(site.url)
  await expect(page.getByText('Ready offline')).toBeVisible()
  await site.stop()
  await context.setOffline(true)
  await page.reload()
  await page.locator('input[accept=".json"]').setInputFiles(path)
  await expect(notes(page)).toHaveValue('An applied note')
})

test('index eviction repairs only from the same release with registration intact',async({site, page,context})=>{
  await investigation(page,site.url)
  await expect(page.getByText('Ready offline')).toBeVisible()
  await context.setOffline(true)
  const restore=site.changeIndex()
  expect(await page.evaluate(async()=>{
    for(const name of await caches.keys()){
      const cache=await caches.open(name)
      for(const request of await cache.keys()){
        if(new URL(request.url).pathname==='/index.html')return cache.delete(request)
      }
    }
    return false
  })).toBe(true)
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await expect(page.getByText('Offline access unavailable')).toBeVisible()
  await context.setOffline(false)
  await page.evaluate(()=>new Promise<void>(resolve=>{
    const channel=new MessageChannel()
    channel.port1.onmessage=event=>{
      if(event.data===false)resolve()
    }
    navigator.serviceWorker.controller!.postMessage('verify-shell',[channel.port2])
  }))
  await expect(notes(page)).toHaveValue('An applied note')
  restore()
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await expect(page.getByText('Ready offline')).toBeVisible()
  await context.setOffline(true)
  await site.stop()
  await page.reload()
  await expect(page.getByText('Ready offline')).toBeVisible()
})
