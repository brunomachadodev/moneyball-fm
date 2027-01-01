import { csvBytes, receiptBytes } from '../device/limits'
import { captureCsv } from './captureName'
import { parseStrict } from '../device/strictJson'
import { readCsv } from './reader'
import { evidence } from './evidence'
import { quality } from './quality'

// Independent v1 baseline. Never infer the profile from a header subset.
const fields = {
  'portrait-name':'Player', club:'Club', position:'Position', 'club-division':'Division',
  'stats-minutes':'Minutes', 'non-penalty-expected-goals':'NP-xG', 'transfer-value':'Transfer Value',
  'chalkboard-stats-shots':'Shots', 'chalkboard-stats-expected-goals-per-shot':'xG/shot',
  'expected-assists':'xA', goals:'Goals', 'non-penalty-expected-goals-per90':'NP-xG/90', age:'Age',
  'chalkboard-stats-shots-per90':'Shot/90', 'expected-assists-per90':'xA/90',
  'expected-goals-overperformance':'xG-OP', 'stats-goals-per90':'Goals per 90 minutes',
  wage:'Salary', 'scouted-min-wage':'Min WD', 'scouted-max-wage':'Max WD'
} as const
type Field=keyof typeof fields
const market:Field[]=['portrait-name','club','position','club-division','stats-minutes',
  'non-penalty-expected-goals','transfer-value','chalkboard-stats-shots',
  'chalkboard-stats-expected-goals-per-shot','expected-assists','goals','non-penalty-expected-goals-per90','age']
const profiles:Record<'market'|'audit'|'squad',Field[]>={
  market,
  audit:[...market,'chalkboard-stats-shots-per90','expected-assists-per90','expected-goals-overperformance',
    'stats-goals-per90','wage','scouted-min-wage','scouted-max-wage'],
  squad:['portrait-name','club','position','stats-minutes','non-penalty-expected-goals',
    'non-penalty-expected-goals-per90','goals','chalkboard-stats-shots','chalkboard-stats-expected-goals-per-shot',
    'expected-assists','age']
}

function object(value:unknown):value is Record<string,unknown>{
  return !!value && typeof value==='object' && !Array.isArray(value)
}
function exact(actual:unknown,expected:Record<string,unknown>){
  return object(actual) && Object.keys(actual).length===Object.keys(expected).length &&
    Object.entries(expected).every(([k,v])=>Object.hasOwn(actual,k) && actual[k]===v)
}
function ordered(actual:unknown,expected:string[]){
  return Array.isArray(actual) && actual.length===expected.length && expected.every((v,i)=>actual[i]===v)
}
function utc(value:unknown){
  if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,7})?(?:Z|\+00:00)$/.test(value))return false
  const date=new Date(value)
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0,19)===value.slice(0,19)
}

export async function readPair(files:File[],squadOnly=false){
  const csv=files.find(f=>f.name.endsWith('.csv'))
  const receipt=files.find(f=>f.name.endsWith('.capture.json'))
  if(files.length!==2||!csv||!receipt)throw Error('Select one CSV and its .capture.json receipt together.')
  const id=csv.name.slice(0,-4)
  if(!captureCsv.test(csv.name)||id!==id.toLowerCase()
    ||receipt.name!==id+'.capture.json')throw Error('File names do not match. Choose both original files from one capture.')
  if(receipt.size>receiptBytes)throw Error('Receipt exceeds 64 KiB.')
  if(csv.size>csvBytes)throw Error('CSV exceeds 16 MiB.')
  const r=parseStrict(new TextDecoder('utf-8',{fatal:true}).decode(await receipt.arrayBuffer()),'receipt')
  if(!object(r)||r.version!==1||r.revision!==1||r.producer!=='toolkit-replay/1'||r.synthetic!==true)
    throw Error('Unsupported capture. Only toolkit replay version 1 is available for preview.')
  const {skin,profile,headers,columnIds,coverage,sha256,capturedUtc}=r
  if((skin!=='native'&&skin!=='heffem')||(profile!=='market'&&profile!=='audit'&&profile!=='squad'))
    throw Error('Unknown skin or view profile.')
  const squad=profile==='squad'
  if(squadOnly&&!squad)throw Error('Choose a First Team pair for this comparison.')
  if(!utc(capturedUtc)||!exact(r,{
    version:1,id,capturedUtc,producer:'toolkit-replay/1',synthetic:true,profile,revision:1,
    kind:squad?'squad':'market',skin,screen:squad?'FirstTeam':'PlayerDatabase',
    collection:squad?'FirstTeamSquadAndYouthTeamSquadCollection':'PlayerSearchResultsViewCollection',
    language:'en',currency:'unknown',payPeriod:'unknown',fmBuild:'unknown',skinBuild:'unknown',
    headers,columnIds,coverage,byteLength:csv.size,sha256
  }))throw Error('Receipt details or file size do not match this capture.')
  const ids=profiles[profile]
  const labels=ids.map((field,i)=>squad && field==='goals' && Array.isArray(headers) && headers[i]==='Gls'?'Gls':fields[field])
  if(!ordered(columnIds,ids)||!ordered(headers,labels))throw Error('Receipt columns do not match the selected view.')
  // readCsv hashes and parses one bounded buffer. Keep the receipt outside project state.
  const {columns,records,sourceDigest}=await readCsv(csv,squad,true)
  if(sourceDigest!==sha256)throw Error('CSV checksum mismatch. Choose the unchanged pair from one export.')
  if(!ordered(columns.map(c=>c.label),labels)||columns.some(c=>c.treatment!=='mapped'))
    throw Error('CSV headings differ from the receipt.')
  const n=records.length
  if(!exact(coverage,{scope:'full',found:n,displayed:n,selected:0,paged:false,capped:false,
    firstIndex:0,lastIndex:n-1,unique:n,written:n,missing:0,unsettled:0,anomalies:0,
    hiddenRequired:0,stable:true,scans:2,end:'complete'}))
    throw Error('Incomplete or unstable capture. Clear selections and export the full list again.')
  function* samples(){
    for(const row of records){
      if(!row[0]?.trim()||row.some(cell=>cell.length>4096))throw Error('Missing player or oversized cell in capture.')
      yield evidence(columns,row)
    }
  }
  return {profile,skin,rows:n,columns:labels.length,checks:quality(samples()),example:records[0]![0]!}
}
export type PairReport=Awaited<ReturnType<typeof readPair>>
