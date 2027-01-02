import {expect} from '@playwright/test'
import canonicalize from 'canonicalize'
import {createHash} from 'node:crypto'
import {test} from './site'
import {click,picker} from './actions'
import {publish} from '../../src/import/market'
import {readMarket} from '../../src/import/reader'
import {fromMarket} from '../../src/project/model'

test('large plain files upgrade only into a new destination and reopen offline',async({page,site})=>{
  const csv=['Player,Club,Position,Division,Minutes,NP-xG',
    ...Array.from({length:1000},(_,i)=>'Player '+i+',Town,ST (C),League,900,'+(i%10))].join('\n')
  const m=publish(await readMarket(new Blob([csv])),{expectedCount:null,partialAccepted:false,
    period:'',competitions:'',rateVerified:false,ownClubCheck:'preExcluded',ownClub:''})
  const doc={...fromMarket(m),savedAt:'2027-01-01T00:00:00Z',integrity:{algorithm:'SHA-256',canonicalization:'RFC 8785'}}
  const digest=createHash('sha256').update(canonicalize(doc)!).digest('hex')
  const original=JSON.stringify({...doc,integrity:{...doc.integrity,digest}})
  await picker(page)
  await page.goto(site.url)
  await page.getByText('Ready offline').waitFor()
  await page.context().setOffline(true)
  await page.evaluate(async text=>{
    const file=await (await navigator.storage.getDirectory()).getFileHandle('test.moneyball.json',{create:true})
    const stream=await file.createWritable()
    await stream.write(text)
    await stream.close()
  },original)
  await click(page,'Open for editing')
  await page.getByText('Inspect 1000 imported').waitFor()
  await click(page,'Save')
  await expect(page.getByText(/Choose a separate new file/)).toBeVisible()
  await page.evaluate(()=>Object.assign(window,{showSaveFilePicker:async()=>
    (await navigator.storage.getDirectory()).getFileHandle('compact.json',{create:true})})&&true)
  await click(page,'Save')
  await expect(page.getByText(/Write completed/)).toBeVisible()
  const [plain,copy]=await page.evaluate(async()=>{
    const dir=await navigator.storage.getDirectory()
    return Promise.all(['test.moneyball.json','compact.json'].map(async file=>(await (await dir.getFileHandle(file)).getFile()).text()))
  })
  expect(plain).toBe(original)
  expect(copy!.length).toBeLessThan(original.length/2)
  expect(JSON.parse(copy!).format).toBe('moneyball-fm-compressed')
  await page.reload()
  await page.locator('input[accept=".json"]').setInputFiles({name:'new.json',mimeType:'application/json',buffer:Buffer.from(copy!)})
  await expect(page.getByText('Inspect 1000 imported')).toBeVisible()
})
