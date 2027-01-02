import { expect, test } from 'vitest'
import { createHash } from 'node:crypto'
import { gzipSync, gunzipSync } from 'node:zlib'
import { readMarket } from '../../src/import/reader'
import { publish } from '../../src/import/market'
import { compactSize, needsFullCheck } from '../../src/project/historyCapacity'
import { shareEvidence } from '../../src/project/sharedCells'
import { fromMarket, applyNote, corrected } from '../../src/project/model'
import { addSnapshot, setLink } from '../../src/project/history'
import { encode, decode } from '../../src/project/codec'
import { inflate, container } from '../../src/project/compression'
import { marketRows, compressed } from '../../src/project/storage'

async function sample(count:number,club='Port'){
  const csv=['Player,Ignored,Club,Position,Division,Minutes,NP-xG,Salary,Expires,Expires',
    ...Array.from({length:count},(_,i)=>['"A, ⚽ '+i+'"','skip',club,'ST (C)','League',900,'4.50','€1M p/a','2027','N/A'].join(','))]
  return publish(await readMarket(new Blob([csv.join('\n')])),{period:'Jan',competitions:'League',
    expectedCount:null,partialAccepted:false,rateVerified:false,ownClubCheck:'preExcluded',ownClub:''})
}
const hash=(b:Uint8Array)=>createHash('sha256').update(b).digest('hex')
const json=(x:unknown)=>new Blob([JSON.stringify(x)])

test('compression boundary counts the active market and all history and preserves unlinked rows',async()=>{
  const m=await sample(999)
  const id=m.rows[0]!.playerId!
  const p=applyNote(fromMarket(m),id,'Check this player\n⚽')
  expect((await encode(p)).compressed).toBe(false)
  const a=await sample(2,'City')
  const next=setLink(addSnapshot(p,a,{start:'2027-01-01',end:'2027-01-31'},
    {start:'2027-02-01',end:'2027-02-28'}),a.id,id,a.rows[0]!.id)
  expect(marketRows(next)).toBe(1001)
  expect(compressed(next)).toBe(true)
  const result=await encode(next)
  const outer=JSON.parse(new TextDecoder().decode(result.bytes))
  expect(outer.format).toBe(container)
  expect(hash(Buffer.from(outer.data,'base64'))).toBe(outer.sha256)
  const opened=await decode(new Blob([result.bytes]))
  expect(opened.project).toEqual(next)
  expect(opened.checksum).toBe(result.checksum)
  expect(opened.fingerprint).toBe(hash(result.bytes))
  expect(opened.project.history!.snapshots[0]!.source.rows[1]!.playerId).toBeNull()
})

test('reject damaged envelopes, invalid gzip and rechecksummed invalid content',async()=>{
  const result=await encode(fromMarket(await sample(1000)))
  const outer=JSON.parse(new TextDecoder().decode(result.bytes))
  const raw=JSON.parse(gunzipSync(Buffer.from(outer.data,'base64')).toString())
  const wrap=(b:Buffer)=>json({...outer,data:b.toString('base64'),sha256:hash(b)})
  await expect(decode(json({...outer,extra:true}))).rejects.toThrow(/header/)
  await expect(decode(json({...outer,version:2}))).rejects.toThrow(/version/)
  await expect(decode(json({...outer,sha256:'0'.repeat(64)}))).rejects.toThrow(/Checksum/)
  await expect(decode(json({...outer,data:'?'}))).rejects.toThrow(/data/)
  await expect(decode(wrap(Buffer.from('not gzip')))).rejects.toThrow()
  await expect(decode(wrap(gzipSync('{"a":1,"a":2}')))).rejects.toThrow(/Duplicate/)
  raw.market.rows[0].playerId='missing'
  await expect(decode(wrap(gzipSync(JSON.stringify(raw))))).rejects.toThrow(/identities/)
  raw.market.rows[1].raw.pop()
  await expect(decode(wrap(gzipSync(JSON.stringify(raw))))).rejects.toThrow(/row/)
})

test('bound decompression by emitted bytes even when the input is tiny',async()=>{
  const zipped=new Uint8Array(gzipSync('€'.repeat(50000)))
  expect(zipped.length).toBeLessThan(1000)
  await expect(inflate(zipped,149999)).rejects.toThrow(/safe size/)
  expect((await inflate(zipped,150000)).length).toBe(50000)
})

test('shared evidence stays local to each field and corrections never leak across rows',async()=>{
  const p=fromMarket(await sample(1000))
  const rows=p.market.rows
  shareEvidence(rows)
  const first=rows[0]!,second=rows[1]!
  expect(first.performance.minutes).toBe(second.performance.minutes)
  expect(first.context.displayName).not.toBe(second.context.displayName)
  p.corrections.push({id:'x',rowId:first.id,sourceId:p.market.id,field:'minutes',replacement:950,
    reason:'Checked',source:'FM',recordedAt:'2027-01-01T00:00:00Z'})
  const result=corrected(p,p.market)
  expect(result.rows[0]!.performance.minutes!.value).toBe(950)
  expect(result.rows[1]).toBe(second)
  expect(second.performance.minutes!.value).toBe(900)
  expect(first.performance.minutes!.value).toBe(900)
  expect(result.rows[0]!.context).toBe(first.context)
  const restored=(await decode(new Blob([(await encode(p)).bytes]))).project
  expect(corrected(restored,restored.market).rows[1]!.performance.minutes!.value).toBe(900)
  second.performance.minutes={...second.performance.minutes!,value:999}
  await expect(encode(p)).rejects.toThrow(/evidence/)
  second.performance.minutes=first.performance.minutes!
  second.context.club=first.performance.minutes!
  await expect(encode(p)).rejects.toThrow(/evidence/)
})

test('cached capacity matches actual compact bytes after link, note and unlink',async()=>{
  const p=fromMarket(await sample(999))
  expect(needsFullCheck(p)).toBe(true)
  const next=await sample(2,'Town')
  const dates={start:'2027-01-01',end:'2027-01-31'}
  const a=addSnapshot(p,next,dates,dates)
  const id=a.players[0]!.id
  const b=setLink(a,next.id,id,next.rows[0]!.id)
  const c=applyNote(b,id,'⚽\nQuoted "text"')
  const d=setLink(c,next.id,id,null)
  for(const state of [a,b,c,d,a]){
    expect(needsFullCheck(state)).toBe(false)
    const estimate=compactSize(state)
    const outer=JSON.parse(new TextDecoder().decode((await encode(state)).bytes))
    expect(estimate).toBe(gunzipSync(Buffer.from(outer.data,'base64')).length)
  }
  expect(compactSize(a)).toBeLessThan(compactSize(b))
  expect(compactSize(d)).toBeLessThan(compactSize(c))
  expect(needsFullCheck(applyNote(a,id,'a'.repeat(32*1024*1024)))).toBe(true)
})

test('legacy same-file squad cannot silently upgrade into unsavable history',async()=>{
  const p=fromMarket(await sample(1000))
  const playerId='own'
  p.players.push({id:playerId,externalNamespace:null,externalId:null})
  p.squad={...p.market,id:'squad',kind:'squadCsv',scope:{...p.market.scope,ownClubCheck:null,sameSaveConfirmed:true},
    rows:[{...p.market.rows[0]!,id:'squad-row',playerId}]}
  const legacy=(await decode(new Blob([(await encode(p)).bytes]))).project
  const dates={start:'2027-01-01',end:'2027-01-31'}
  const m=await sample(1,'Town')
  expect(()=>addSnapshot(legacy,m,dates,dates)).toThrow(/replace the squad/)
  expect(legacy.formatVersion).toBe(1)
})
