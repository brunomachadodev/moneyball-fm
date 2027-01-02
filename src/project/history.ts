import { marketRows, maxMarketRows } from './storage'
import type { Market } from '../import/market'
import type { Row } from '../import/reader'
import { measures } from '../analysis/rates'
import { selectedSquadId } from './comparison'
import { corrected } from './model'
import type { Project, Source } from './schema'

type Archive=NonNullable<Project['history']>
export type WindowDates=Archive['base']
export type Snapshot=Archive['snapshots'][number]
export type RecordRow=Source['rows'][number]

export function validDates(d:WindowDates) {
  return d.start<=d.end && [d.start,d.end].every(v=>/^\d{4}-\d\d-\d\d$/.test(v)
    && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v)
}

export function baseline(p:Project,base:WindowDates){
  const {period,competitions}=corrected(p,p.market).scope
  return {base,basePeriod:period,baseCompetitions:competitions}
}

export function scopeChanged(p:Project){
  if(!p.history)return false
  const {period,competitions}=corrected(p,p.market).scope
  return period!==p.history.basePeriod || coverageKey(competitions)!==coverageKey(p.history.baseCompetitions)
}

export function addSnapshot(p:Project,market:Market,base:WindowDates,dates:WindowDates):Project {
  if(!validDates(base)||!validDates(dates))throw Error('Check both match windows.')
  if(p.squad?.sourceDigest && p.squad.sourceDigest===p.market.sourceDigest)
    throw Error('The squad and market use the same export. Remove or replace the squad before adding history.')
  if(marketRows(p)+market.rows.length>maxMarketRows)throw Error('This snapshot would exceed 40,000 market rows.')
  if(!market.scope.competitions.length||market.scope.competitions.some(v=>!v.trim()))throw Error('Check the snapshot competitions.')
  const prior=p.history?.snapshots??[]
  if([p.market,p.squad,...prior.map(s=>s.source)].some(s=>s?.sourceDigest===market.sourceDigest))
    throw Error('This export is already in the project. Choose a different CSV.')
  const {conflicts,scope:{ownClub,...scope},rows,...rest}=market
  const source:Source={...rest,scope:{...scope,division:scope.division??null,language:'en',currency:'EUR',payPeriod:'year',
    period:dates.start+' – '+dates.end,coverage:'confirmed',ownClubCheck:'unconfirmed'},
    rows:rows.map(row=>({...row,playerId:null,resolution:'unresolved'}))}
  return {...p,formatVersion:3,squadPlayerId:selectedSquadId(p),
    history:{...(p.history && prior.length?p.history:baseline(p,base)),snapshots:[...prior,{source,dates,sameSave:true}]}}
}

export function setLink(p:Project,sourceId:string,playerId:string,rowId:string|null):Project {
  const history=p.history
  const target=history?.snapshots.find(s=>s.source.id===sourceId)
  if(!history || !target || !p.market.rows.some(r=>r.playerId===playerId && r.resolution==='representative'))
    throw Error('Choose a resolved market player and snapshot.')
  const source=target.source
  if(rowId!==null){
    const row=source.rows.find(r=>r.id===rowId)
    if(!row?.context.displayName?.value || row.playerId || source.rows.some(r=>r.playerId===playerId))
      throw Error('Remove the existing link before matching another row.')
  }
  const rows=source.rows.map(r=> (rowId===null ? r.playerId===playerId : r.id===rowId)
    ? {...r,playerId:rowId===null?null:playerId,resolution:rowId===null?'unresolved' as const:'representative' as const} : r)
  return {...p,history:{...history,snapshots:history.snapshots.map(s=>s===target?{...s,source:{...source,rows}}:s)}}
}

const normalize=(s:string)=>s.trim().normalize('NFC').toLowerCase().replace(/\s+/g,' ')
export const playerName=(row:RecordRow)=>String(row.context.displayName?.value??'')
export function identity(row:RecordRow){
  const c=row.context
  return [playerName(row)||'Unnamed',c.club?.value||'Club unknown',c.nation?.value,c.ageYears?.value && 'Age '+c.ageYears.value,
    c.positionText?.value,'Row '+row.recordNumber].filter(Boolean).join(' · ')
}
export function candidates(rows:RecordRow[],anchor:RecordRow,query:string){
  const name=normalize(playerName(anchor))
  const search=normalize(query)
  const exact:RecordRow[]=[],other:RecordRow[]=[]
  let count=0
  for(const row of rows){
    if(!playerName(row))continue
    const same=normalize(playerName(row))===name
    if(same)count++
    if(search && !normalize(identity(row)).includes(search))continue
    if(same)exact.push(row)
    else other.push(row)
  }
  return {rows:exact.concat(other),exact:count}
}

const coverageKey=(labels:string[])=>JSON.stringify([...new Set(labels.map(normalize))].sort())
function observe(source:Source,dates:WindowDates,id:string,stale=false){
  const row=source.rows.find(r=>r.playerId===id && r.resolution==='representative')
  const stats=row?measures(row as Row,source.scope.rateVerified && !!source.scope.period):null
  return {source,dates,row,stats,stale}
}
type Observation=ReturnType<typeof observe>
function difference(a:Observation|undefined,b:Observation){
  if(!b.row)return 'No confirmed link'
  if(!a)return 'First observation'
  if(!a.row)return 'Previous snapshot unlinked'
  if(a.stale||b.stale)return 'Review market dates'
  if(a.source.scope.coverage!=='confirmed'||b.source.scope.coverage!=='confirmed')return 'Check match coverage'
  if(a.dates.end>=b.dates.start)return 'Overlapping matches'
  if(coverageKey(a.source.scope.competitions)!==coverageKey(b.source.scope.competitions))return 'Different competitions'
  const before=a.stats?.primary.value,after=b.stats?.primary.value
  if(before==null || after==null)return 'Rate unavailable'
  return after-before
}

export function timeline(p:Project,id:string){
  if(!p.history)return []
  const observations=[observe(corrected(p,p.market),p.history.base,id,scopeChanged(p)),
    ...p.history.snapshots.map(s=>observe(s.source,s.dates,id))]
  observations.sort((a,b)=>a.dates.end.localeCompare(b.dates.end)||a.dates.start.localeCompare(b.dates.start))
  const tied=(i:number)=>!!observations[i] && [i-1,i+1].some(j=>observations[j]?.dates.end===observations[i]!.dates.end)
  return observations.map((item,i)=>({...item,change:tied(i)||tied(i-1)?'Ambiguous end date':difference(observations[i-1],item),
    short:[item,observations[i-1]].some(o=>o?.stats && o.stats.minutes>0 && o.stats.minutes<900)}))
}
