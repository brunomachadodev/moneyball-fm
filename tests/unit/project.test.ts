import { commitReview, problemWith, blank, activeTerms } from '../../src/project/recruitment'
import { test, expect } from 'vitest'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import canonicalize from 'canonicalize'
import { publish } from '../../src/import/market'
import { readMarket } from '../../src/import/reader'
import { encode, decode } from '../../src/project/codec'
import { applyNote, fromMarket, filters, terms, toggleSlot, toMarket } from '../../src/project/model'
import type { Project } from '../../src/project/schema'
import { discover } from '../../src/analysis/discover'

const stamp='2026-12-29T12:00:00Z'
const cash={currency:'EUR',lowMinor:190000000,highMinor:190000000,period:'year'} as const
async function example() {
  const m=publish(await readMarket(new Blob([readFileSync('tests/fixtures/market.csv')])),{
    ownClub:'',ownClubCheck:'preExcluded',expectedCount:null,partialAccepted:false,
    period:'Autumn',competitions:'Cup',rateVerified:false})
  const [a,b]=m.rows.map(r=>r.playerId!) as [string,string]
  const p=applyNote(applyNote(fromMarket(m),a,'  Check €\n<svg> ⚽  '),b,'')
  p.reviews[0]!.decision='scout'
  p.reviews[0]!.activeWageRequestId='term'
  p.reviews[1]!.shortlisted=true
  p.quotes.push({id:'term',playerId:a,kind:'wageRequest',amount:cash,gameDate:'2027-01-02',source:'Manager',recordedAt:stamp})
  p.workspace.comparison={leftPlayerId:a,rightPlayerId:b,tab:'costs',opponent:'market',origin:'explorer'}
  Object.assign(p.workspace.navigation,{view:'shortlist',returnView:'comparison',reviewPlayerId:a,inspectedPlayerId:b,rowAnchorId:m.rows[0]!.id,expandedSections:['costs']})
  Object.assign(p.workspace.explorer,{preset:'financials',entryScope:'imported',includeOverlaps:false})
  Object.assign(p.workspace.benchmark,{thresholdMode:'fixed',fixedMinimum:'0.45'})
  p.workspace.budget.annualWageCap={...cash}
  p.corrections.push({id:'fix',sourceId:m.id,rowId:m.rows[0]!.id,field:'minutes',replacement:880,reason:'Checked',source:'FM',recordedAt:stamp})
  p.players.push({id:'own',externalNamespace:null,externalId:null})
  p.squad={...p.market,id:'s',kind:'manualSquad',columns:[],sourceDigest:null,rowCount:1,
    scope:{...p.market.scope,ownClubCheck:null,sameSaveConfirmed:true},
    rows:[{id:'s1',recordNumber:1,playerId:'own',resolution:'representative',financials:{},performance:{},
      context:{displayName:{raw:'Keeper',value:'Keeper',unit:null,reason:null,state:'known',columnPosition:null}}}]}
  return p
}
async function round(p:Project) {return (await decode(new Blob([(await encode(p)).bytes]))).project}

test('canonical bytes, independent SHA-256 and complete v1 round trip',async()=>{
  expect(canonicalize({z:'\n',a:1,'😀':2,'€':3,'\r':'x'})).toBe('{"\\r":"x","a":1,"z":"\\n","€":3,"😀":2}')
  const p=await example()
  expect(await round(p)).toEqual(p)
  const {bytes}=await encode(p)
  const text=new TextDecoder().decode(bytes)
  const parsed=JSON.parse(text)
  expect(text).toBe(canonicalize(parsed))
  const hash=parsed.integrity.digest
  delete parsed.integrity.digest
  expect(createHash('sha256').update(JSON.stringify(parsed)).digest('hex')).toBe(hash)
  expect(text).not.toMatch(/"draft"|"visibleIds"|"conflicts"|"undo"/)
  const opened=await decode(new Blob([JSON.stringify(JSON.parse(text),null,2)]))
  expect(opened.checksum).toBe(hash)
  expect(terms(opened.project).requests?.size).toBe(1)
  expect(filters(opened.project).fixedMinimum).toBe(4500)
  await expect(decode(new Blob([text.replace('Keeper','Striker')]))).rejects.toThrow('Checksum')
})

test('replace and remove corrections without altering the original, unresolved evidence survives',async()=>{
  let p=await round(await example())
  expect(toMarket(p).rows[0]!.performance.minutes!.value).toBe(880)
  p.corrections[0]!.replacement=950
  p=await round(p)
  expect(toMarket(p).rows[0]!.performance.minutes!.value).toBe(950)
  p.corrections=[]
  p=await round(p)
  expect(discover(toMarket(p),filters(p),terms(p)).eligible).toBe(1)
  expect(toMarket(p).rows[0]!.performance.minutes!.value).toBe(900)
  const unresolved=structuredClone(p.market.rows[0]!)
  Object.assign(unresolved,{id:'third',playerId:null,resolution:'unresolved',recordNumber:3})
  p.market.rows.push(unresolved)
  p.market.rowCount++
  expect((await round(p)).market.rows[2]!.playerId).toBeNull()
})

test.each([
  '{"n":1,"\\u006e":1}', '{"x":"\\ud800"}','{"x":9007199254740992}','{"x":1.0000000000000000001}',
  '{"x":1e0}','{"x":-0}','{"x":0,}','{/*no*/}', '['.repeat(40)+']'.repeat(40),
])('reject malformed or noncanonical tokens before materialization %s',async input=>{
  await expect(decode(new Blob([input]))).rejects.toThrow(/JSON|number/)
})

test('reject semantic errors even with recomputed checksums',async()=>{
  const p=await example()
  const attacks:((v:Project)=>void)[]=[
    v=>v.players.push(v.players[0]!),v=>v.reviews[0]!.activeWageRequestId='missing',
    v=>v.quotes[0]!.playerId=v.players[1]!.id,v=>v.quotes[0]!.amount.period='once',
    v=>v.quotes[0]!.gameDate='2027-02-30',v=>v.market.rows[0]!.playerId='missing',
    v=>v.market.rows[0]!.performance.minutes!.unit='seconds',
    v=>delete v.market.rows[0]!.performance.minutes,
    v=>Object.assign(v.market.rows[0]!.financials.transferValue!.value!,{highMinor:123456789}),
    v=>v.market.rows[0]!.performance.minutes!.columnPosition=1,v=>v.market.columns[0]!.position=3,
    v=>v.workspace.navigation.rowAnchorId='missing',v=>v.workspace.comparison.rightPlayerId=v.workspace.comparison.leftPlayerId=v.players[0]!.id,
    v=>v.squad!.scope.sameSaveConfirmed=false,v=>v.corrections[0]!.replacement='abc',
    v=>v.corrections.push({...v.corrections[0]!,id:'extra'}),v=>Object.assign(v,{ranks:[1]}),
  ]
  for(const mutate of attacks){
    const copy=structuredClone(p)
    mutate(copy)
    const doc={...copy,savedAt:stamp,integrity:{algorithm:'SHA-256',canonicalization:'RFC 8785'}}
    const digest=createHash('sha256').update(canonicalize(doc)!).digest('hex')
    Object.assign(doc.integrity,{digest})
    await expect(decode(new Blob([JSON.stringify(doc)]))).rejects.toThrow(/Invalid project/)
  }
  p.rules.methodVersion='future'
  expect((await round(p)).rules.methodVersion).toBe('future')
  await expect(decode(new Blob(['{"formatVersion":2}']))).rejects.toThrow('Unsupported')
})

test('confirmed scope needs a period and competitions after corrections',async()=>{
  const p=await example()
  p.market.scope.coverage='confirmed'
  p.corrections.push({...p.corrections[0]!,id:'scope',rowId:null,field:'competitions',replacement:[]})
  await expect(round(p)).rejects.toThrow('corrected scope')
  p.corrections=[]
  p.market.scope.period=null
  await expect(round(p)).rejects.toThrow('corrected scope')
})

test('clearing the first market slot exits a squad overlay without losing the attachment',async()=>{
  const p=await example()
  const w=p.workspace
  Object.assign(w.navigation,{view:'explorer',returnView:'discover',reviewPlayerId:null})
  w.comparison.opponent='squad'
  const original=await round(p)
  const pair=original.workspace.comparison
  original.workspace.comparison=toggleSlot(pair,0,pair.leftPlayerId!)
  const saved=await round(original)
  expect(saved.workspace.comparison).toEqual({...pair,leftPlayerId:null,opponent:'market'})
  expect(saved.squad).toEqual(p.squad)
})


test('partial quotes retain active references, exact cents and superseded observations',async()=>{
  const p=await example()
  const playerId=p.players[1]!.id
  const draft={playerId,text:'',decision:null}
  const askingPrice={...blank,date:'2027-01-02',source:'Club',amount:'0'}
  const first=commitReview(p,{...draft,askingPrice})
  const wageRequest={...askingPrice,source:'Agent',period:'week' as const,amount:'123.45'}
  const second=await round(commitReview(first,{...draft,wageRequest}))
  expect(activeTerms(second,playerId)).toMatchObject({fee:0,annual:641940})
  const third=await round(commitReview(second,{...draft,askingPrice:{...blank,clear:true}}))
  expect(activeTerms(third,playerId).fee).toBeUndefined()
  expect(activeTerms(third,playerId).annual).toBe(641940)
  expect(third.quotes).toEqual(second.quotes)
  expect(third.reviews[0]).toEqual(p.reviews[0])
  for(const change of [{date:''},{date:'2027-02-29'},{amount:'1e6'},{amount:'1.234'},{source:' '},{amount:'-1'},{amount:'90071992547409.91'}]){
    expect(problemWith({...draft,wageRequest:{...wageRequest,...change}})).toBeTruthy()
  }
})
