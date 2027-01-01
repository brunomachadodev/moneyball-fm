import { test, expect } from 'vitest'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { readPair } from '../../src/import/pair'
import { fixture } from '../pair'

const {csv,receipt,id}=fixture()
function pair(text=csv,json=JSON.stringify(receipt)){
  return [new File([json],id+'.capture.json'),new File([text],id+'.csv')]
}
test('either file order and one read per file',async()=>{
  const files=pair()
  for(const f of files){
    let reads=0
    const read=f.arrayBuffer.bind(f)
    f.arrayBuffer=()=>{expect(++reads).toBe(1);return read()}
  }
  expect(await readPair(files)).toMatchObject({rows:1,columns:13,checks:{usable:1}})
  await expect(readPair(pair(),true)).rejects.toThrow(/First Team/)
  const team=fixture(true)
  expect(await readPair(pair(team.csv,JSON.stringify(team.receipt)).reverse(),true)).toMatchObject({profile:'squad'})
})
test('reject missing, oversized, renamed and changed files',async()=>{
  const files=pair()
  for(const invalid of [[],files.slice(1),files.slice(0,1),[...files,...files],
    [files[0]!,new File([csv],'other.csv')],pair(csv,' '.repeat(65537)),
    pair(csv.slice(1)),pair(csv.replace('Example','Changed')),pair('x'.repeat(16777217)),
    [new File([new Uint8Array([255])],id+'.capture.json'),files[1]!]]){
    await expect(readPair(invalid)).rejects.toThrow()
  }
})
test('exact receipt grammar and binding',async()=>{
  const valid=JSON.stringify(receipt)
  for(const change of [{version:2},{synthetic:false},{producer:'other'},{id:'other'},{skin:'custom'},
    {profile:'toString'},{revision:2},{capturedUtc:'2027-02-30T12:00:00Z'},{path:'/tmp'},{kind:'squad'},
    {collection:'wrong'},{screen:'FirstTeam'},{sha256:null},{headers:receipt.headers.slice(1)},
    {columnIds:receipt.columnIds.slice().reverse()},{headers:undefined},{coverage:null}]){
    await expect(readPair(pair(csv,JSON.stringify({...receipt,...change})))).rejects.toThrow()
  }
  for(const bad of [valid.replace('"found":1','"found":1,"found":1'),valid.replace('"version":1','"version":1.0'),
    valid.replace('{','{"version":1,'),'/* comment */'+valid,valid.slice(0,-1),'['.repeat(40)+']'.repeat(40)]){
    await expect(readPair(pair(csv,bad))).rejects.toThrow()
  }
})
test('reject all contradictory coverage claims',async()=>{
  for(const [key,value] of Object.entries({...receipt.coverage,extra:1})){
    const coverage={...receipt.coverage,[key]:typeof value==='boolean'?!value:'wrong'}
    await expect(readPair(pair(csv,JSON.stringify({...receipt,coverage})))).rejects.toThrow(/Incomplete/)
  }
  for(const claim of [{found:60,displayed:29},{written:2},{selected:1},{unique:0},{scans:1}]){
    await expect(readPair(pair(csv,JSON.stringify({...receipt,coverage:{...receipt.coverage,...claim}})))).rejects.toThrow()
  }
})
test('even a recomputed checksum cannot override ordered headers or missing identity',async()=>{
  for(const text of [csv.slice(1),csv.replaceAll('\r\n','\n'),csv.slice(0,-2),csv.replaceAll('"',''),csv.replace('Player',' Player'),csv.replace('Example',' '),csv.replace('Example','x'.repeat(4097))]){
    const meta={...receipt,byteLength:Buffer.byteLength(text),sha256:createHash('sha256').update(text).digest('hex')}
    await expect(readPair(pair(text,JSON.stringify(meta)))).rejects.toThrow()
  }
})

const dir=process.env.MONEYBALL_REPLAY
if(dir)test('toolkit M19a synthetic matrix',async()=>{
  const seen=new Set()
  for(const name of readdirSync(dir).filter(f=>f.endsWith('.capture.json'))){
    const file=(n:string)=>new File([new Uint8Array(readFileSync(dir+'/'+n))],n)
    const report=await readPair([file(name),file(name.replace('.capture.json','.csv'))])
    expect(report.rows).toBe(report.profile==='squad'?29:125)
    expect(report.checks.usable).toBe(report.rows)
    seen.add(report.profile+'/'+report.skin)
  }
  expect(seen).toEqual(new Set(['market','audit','squad'].flatMap(p=>[p+'/native',p+'/heffem'])))
})
