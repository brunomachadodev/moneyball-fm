import { test, expect } from 'vitest'
import { publish } from '../../src/import/market'
import { readMarket } from '../../src/import/reader'
import { encode, decode } from '../../src/project/codec'
import { fromMarket } from '../../src/project/model'
import { addSnapshot, baseline, setLink, timeline, validDates } from '../../src/project/history'
import type { Project } from '../../src/project/schema'

const jan={start:'2027-01-01',end:'2027-01-31'}
const feb={start:'2027-02-01',end:'2027-02-28'}
const mar={start:'2027-03-01',end:'2027-03-31'}
async function market(total:number,minutes=900){
  const csv='Player,Club,Position,Division,Minutes,NP-xG\nA,City,ST (C),League,'+minutes+','+total+'.00\nB,Town,ST (C),League,900,2.00'
  return publish(await readMarket(new Blob([csv])),{expectedCount:null,partialAccepted:false,ownClubCheck:'preExcluded',
    ownClub:'',period:'February',competitions:'Cup',rateVerified:false})
}
async function example(){
  const m=await market(4)
  const p=fromMarket(m)
  p.market.scope.coverage='confirmed'
  const a=await market(2)
  const id=p.market.rows[0]!.playerId!
  const added=addSnapshot(p,a,feb,jan)
  const linked=setLink(added,a.id,id,a.rows[0]!.id)
  return {m,p,a,id,added,linked}
}
test('only explicit links, unique in both directions, survive restoration',async()=>{
  const {m,p,a,id,added,linked}=await example()
  expect(p.formatVersion).toBe(1)
  expect(added.history!.snapshots[0]!.source.rows.every(r=>!r.playerId)).toBe(true)
  expect(()=>addSnapshot(p,m,feb,jan)).toThrow(/already/)
  expect(()=>addSnapshot(linked,a,feb,jan)).toThrow(/already/)
  expect(()=>setLink(linked,a.id,id,a.rows[1]!.id)).toThrow()
  expect(()=>setLink(linked,a.id,p.market.rows[1]!.playerId!,a.rows[0]!.id)).toThrow()
  const restored=await decode(new Blob([(await encode(linked)).bytes]))
  expect(restored.project).toEqual(linked)
  expect(setLink(linked,a.id,id,null)).toEqual(added)
  expect(linked.market).toEqual(p.market)
  expect(linked.players).toEqual(p.players)
})
test('chronological changes require adjacent links, disjoint windows and unchanged coverage',async()=>{
  const {id,added,linked}=await example()
  const later=await market(3,450)
  const p=setLink(addSnapshot(linked,later,feb,mar),later.id,id,later.rows[0]!.id)
  expect(timeline(p,id).map(o=>o.change)).toEqual(['First observation',20,20])
  expect(timeline(p,id)[2]!.short).toBe(true)
  expect(timeline(added,id)[1]!.change).toMatch(/unlinked/)
  p.market.scope.coverage='unconfirmed'
  expect(timeline(p,id)[1]!.change).toMatch(/coverage/)
  p.market.scope.coverage='confirmed'
  p.market.scope.period='Revised'
  expect(timeline(p,id)[1]!.change).toMatch(/Review/)
  Object.assign(p.history!,baseline(p,feb))
  p.history!.snapshots[0]!.source.scope.competitions=['League']
  expect(timeline(p,id)[1]!.change).toMatch(/Different/)
  p.history!.base={...feb,start:jan.end}
  expect(timeline(p,id)[1]!.change).toMatch(/Overlapping/)
})
test('ties suppress order-dependent changes and zero minutes never imply zero production',async()=>{
  const {linked,id}=await example()
  const extra=await market(5,0)
  const p=setLink(addSnapshot(linked,extra,feb,jan),extra.id,id,extra.rows[0]!.id)
  expect(timeline(p,id)[1]!.stats!.primary.value).toBeNull()
  for(let i=0;i<2;i++){
    expect(timeline(p,id)[2]!.change).toBe('Ambiguous end date')
    p.history!.snapshots.reverse()
  }
  p.history!.snapshots.shift()
  expect(timeline(p,id)[1]!.change).toBe('Rate unavailable')
})
test('invalid histories fail before writing',async()=>{
  const {linked}=await example()
  expect(validDates({...feb,end:'2027-02-29'})).toBe(false)
  for(const corrupt of [
    (p:Project)=>{p.formatVersion=2},
    (p:Project)=>{delete p.history},
    (p:Project)=>{p.history!.base.end='2027-02-29'},
    (p:Project)=>{p.history!.snapshots[0]!.source.rows[0]!.playerId='unknown'},
    (p:Project)=>{p.history!.snapshots[0]!.source.sourceDigest=p.market.sourceDigest},
    (p:Project)=>{p.history!.snapshots[0]!.source.rows[0]!.performance.minutes!.value=5},
    (p:Project)=>{p.history!.snapshots[0]!.sameSave=false as true}
  ]){
    const p=structuredClone(linked)
    corrupt(p)
    await expect(encode(p)).rejects.toThrow(/Invalid project/)
  }
})
