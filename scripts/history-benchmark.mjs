import assert from 'node:assert/strict'
import {chromium,expect} from '@playwright/test'
import {preview} from 'vite'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
const csv=process.env.MARKET
if(!csv)throw Error('Set MARKET to the 10,000-row reference CSV')
const source=readFileSync(csv)
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const browser=await chromium.launch()
try{
const page=await browser.newPage({viewport:{width:1440,height:1000}})
page.setDefaultTimeout(90000)
const click=name=>page.getByRole('button',{name,exact:true}).click()
await page.goto(server.resolvedUrls.local[0])
await page.getByText('Ready offline').waitFor()
await page.context().setOffline(true)

const cdp=await page.context().newCDPSession(page)
async function memory(label){
 await cdp.send('HeapProfiler.collectGarbage')
 console.log(label,'retained renderer JS heap bytes',(await cdp.send('Runtime.getHeapUsage')).usedSize)
}
let start=Date.now()
function elapsed(label){console.log(label,Date.now()-start);start=Date.now()}
const open=async path=>{
 await page.locator('input[accept=".json"]').setInputFiles(path)
 await page.getByText('157',{exact:true}).waitFor()
 elapsed('opened')
}
async function save(i){
 await click('Project files')
 const download=page.waitForEvent('download',{timeout:90000})
 await click('Download')
 const path=await (await download).path()
 elapsed('saved '+i)
 const bytes=readFileSync(path)
 const doc=JSON.parse(gunzipSync(Buffer.from(JSON.parse(bytes).data,'base64')))
 expect(doc.market.sourceDigest).toBe(createHash('sha256').update(source).digest('hex'))
 assert.equal(doc.market.rows.length,10000)
 expect(doc.history?.snapshots.length??0).toBe(i)
 for(const [index,snapshot] of (doc.history?.snapshots??[]).entries()){
   expect(snapshot.source.rows.length).toBe(10000)
   assert.equal(snapshot.source.rows.filter(r=>r.playerId).length,1)
   snapshot.source.rows.forEach((row,j)=>{
     const original=doc.market.rows[(j+index+1)%10000]
     if(JSON.stringify(row.raw)!==JSON.stringify(original.raw))throw Error('Snapshot raw evidence mismatch')
   })
   expect(snapshot.source.rows[9999-index].playerId).toBe(doc.market.rows[0].playerId)
 }
 console.log(bytes.length,doc.market.rows.length,doc.history?.snapshots.map(s=>[s.source.rows.length,s.source.rows.filter(r=>r.playerId).length]))
 return path
}
await page.locator('input[accept=".csv"]').setInputFiles(csv)
await page.getByLabel('Your club').selectOption('preExcluded')
await click('Import market')
await page.getByText('157',{exact:true}).waitFor()
elapsed('import')
await memory('market')
start=Date.now()
const first=await save(0)
start=Date.now()
await page.reload()
await open(first)
const lines=readFileSync(csv,'utf8').trimEnd().split(/\r?\n/)
const header=lines.shift()
if(lines.length!==10000)throw Error('row count')
await click('History')
await page.getByLabel('Find a market player').fill('Row 1')
for(let i=1;i<=3;i++){
 start=Date.now()
 await click('Add snapshot')
 const buffer=Buffer.from([header,...lines.slice(i),...lines.slice(0,i)].join('\r\n'))
 await page.getByLabel('Snapshot CSV').setInputFiles({name:'sample.csv',mimeType:'text/csv',buffer})
 if(i===1){
 await page.getByLabel('Market start').fill('2026-01-01')
 await page.getByLabel('Market end').fill('2026-12-31')
 }
 await page.getByLabel('Snapshot start').fill((2026+i)+'-01-01')
 await page.getByLabel('Snapshot end').fill((2026+i)+'-12-31')
 await page.getByLabel('Snapshot competitions').fill('Simulation')
 await page.getByLabel('I checked these dates').check()
 await page.getByLabel('This export belongs').check()
 await page.getByRole('dialog',{name:'Add market snapshot'}).getByRole('button',{name:'Add snapshot'}).click()
 await page.getByRole('button',{name:'Match player',exact:true}).waitFor()
 elapsed('attached '+i)
 await click('Match player')
 await page.getByLabel('Search snapshot rows').fill('Row '+(10001-i))
 await page.getByRole('radio').first().check()
 await page.getByLabel('I verified this is the same player').check()
 await click('Confirm link')
 await page.getByText(new RegExp((i+1)+' linked observations')).waitFor()
 elapsed('linked '+i)
}
await page.keyboard.press('Escape')
await memory('archive')
start=Date.now()
const path=await save(3)
start=Date.now()
await click('Project files')
await page.locator('input[accept=".moneyball.json,.json"]').setInputFiles(path)
await page.keyboard.press('Escape')
await page.getByText('Downloaded copy verified.').waitFor()
elapsed('verified')
start=Date.now()
await page.reload()
await open(path)
await memory('restored')
await click('History (3)')
await page.getByLabel('Find a market player').fill('Row 1')
await page.getByText(/4 linked observations/).waitFor()
console.log('verified offline')
await click('Add snapshot')
await page.getByLabel('Snapshot CSV').setInputFiles({name:'overflow.csv',mimeType:'text/csv',buffer:Buffer.from([header,lines[0]].join('\r\n'))})
await page.getByText(/would exceed 40,000/).waitFor()
console.log('overflow blocked')
}finally{await browser.close();await server.close()}
