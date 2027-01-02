import { cell, mapColumns, evidence, fields, type Column, type Field } from '../import/evidence'
import { corrected } from './model'
import type { Document, Source } from './schema'

function check(valid:unknown, what='references'): asserts valid {
  if (!valid) throw Error('Invalid project ' + what + '. Open another copy.')
}
// Both inputs are schema-checked JSON or rebuilt evidence. Compare every own
// field, including nested money values, without serializing each cell twice.
function same(a:unknown,b:unknown):boolean {
  if (a===b) return true
  if (!a || !b || typeof a!=='object' || typeof b!=='object' || Array.isArray(a)!==Array.isArray(b)) return false
  const keys=Object.keys(a)
  if (keys.length!==Object.keys(b).length) return false
  for (const key of keys) {
    if (!Object.hasOwn(b,key) || !same(Reflect.get(a,key),Reflect.get(b,key))) return false
  }
  return true
}
function unique(ids:string[]) {
  const result = new Set(ids)
  check(result.size === ids.length,'IDs')
  return result
}
function date(text:string) {
  const d = new Date(text)
  check(Number.isFinite(+d) && d.toISOString().slice(0,10) === text.slice(0,10),'date')
}
function point(m:Document['quotes'][number]['amount'], pay:boolean) {
  check(m.lowMinor===m.highMinor && (pay ? m.period!=='once' : m.period==='once'),'amount')
  if (m.period==='week') check(Number.isSafeInteger(m.lowMinor*52),'annual pay')
}

type RecordRow = Source['rows'][number]
const allCells = (r:RecordRow) => ({...r.context,...r.performance,...r.financials})
const allFields = new Set<string>([...Object.values(fields),'expirySourceA','expirySourceB'])
function manualColumns(row:RecordRow):Column[] {
  return Object.keys(allCells(row)).map((field,i)=>{
    check(allFields.has(field),'manual evidence')
    return {field:field as Field,label:field,position:i+1,treatment:field.startsWith('expiry')?'unresolved':'mapped'}
  })
}

// Validate each distinct cell object once per source and field. The complete
// row shape still has to match, including fields with unknown values.
function marketEvidence(columns:Column[]){
  const template=evidence(columns,columns.map(()=>''))
  const groups=(['context','performance','financials'] as const).map(key=>{
    const entries=Object.entries(template[key]).map(([field,expected])=>({
      field,column:columns[expected.columnPosition-1]!,unit:expected.unit,seen:new WeakSet<object>()
    }))
    return {key,entries}
  })
  return (row:RecordRow)=>{
    for(const {key,entries} of groups){
      const group=row[key]
      check(Object.keys(group).length===entries.length,'evidence or units')
      for(const {field,column,unit,seen} of entries){
        const actual=group[field]
        check(actual,'evidence or units')
        if(seen.has(actual))continue
        check(same(actual,cell(column,actual.raw,unit)),'evidence or units')
        seen.add(actual)
      }
    }
  }
}

function validateSource(source:Source, market:boolean) {
  const {scope,columns,rows,rowCount,expectedCount,partialAccepted}=source
  const manual = source.kind==='manualSquad'
  check((source.kind==='marketCsv')===market && (market ? rows.length===rowCount : rows.length<=rowCount),'source')
  check(manual ? !columns.length && !source.sourceDigest && rowCount===1 : columns.length && source.sourceDigest,'source shape')
  check(partialAccepted === (expectedCount!==null && expectedCount!==rowCount),'coverage count')
  check(market ? scope.ownClubCheck && scope.sameSaveConfirmed===null :
    scope.ownClubCheck===null && scope.sameSaveConfirmed===true && rows.every(row=>row.resolution==='representative'),'club confirmation')
  if (scope.gameDate) date(scope.gameDate)
  check(scope.payPeriod==='year','pay period')
  const demand = scope.demandEvidence
  if (demand) {
    date(demand.recordedAt)
    check(demand.sourceId===source.id && demand.period===scope.payPeriod &&
      columns[demand.lowPosition-1]?.field==='expectedWageLow' &&
      columns[demand.highPosition-1]?.field==='expectedWageHigh','wage confirmation')
  }
  const labels = columns.map(c=>c.label)
  const mapped = manual ? manualColumns(rows[0]!) : mapColumns(labels,rowCount,!market)
  if (!manual) check(same(columns,mapped),'column map')
  const validateMarket=market && rows.length>=500?marketEvidence(mapped):null
  const ids = new Set<string>()
  for (const [i,r] of rows.entries()) {
    check(r.recordNumber>=1 && r.recordNumber<=rowCount && (!market || r.recordNumber===i+1),'record order')
    check((r.playerId===null)===(r.resolution==='unresolved'),'resolution')
    if(validateMarket)validateMarket(r)
    else {
      const cells = allCells(r)
      const groups = evidence(mapped,mapped.map(c=>c.field ? cells[c.field]?.raw ?? '' : ''))
      if (manual) for (const group of Object.values(groups)) for (const cell of Object.values(group)) Object.assign(cell!,{columnPosition:null})
      for (const key of ['context','performance','financials'] as const) check(same(groups[key],r[key]),'evidence or units')
    }
    if (r.resolution==='representative') {
      check(r.context.displayName?.value && !ids.has(r.playerId!),'representative')
      ids.add(r.playerId!)
    }
  }
  for (const r of rows) if (r.playerId) check(ids.has(r.playerId),'player link')
  return ids
}

function validateCorrections(doc:Document,source:Source) {
  const rows = new Map(source.rows.map(r=>[r.id,r]))
  const targets = new Set<string>()
  for (const c of doc.corrections.filter(c=>c.sourceId===source.id)) {
    date(c.recordedAt)
    const key=JSON.stringify([c.rowId,c.field])
    check(!targets.has(key),'duplicate correction')
    targets.add(key)
    const v=c.replacement
    if (!c.rowId) {
      check(['season','period','competitions','gameDate','division'].includes(c.field),'scope correction')
      if (c.field==='competitions') check(Array.isArray(v) && v.every(s=>s.trim()),'competitions')
      else {
        check(typeof v==='string' && v.trim(),'scope correction')
        if (c.field==='gameDate') { check(/^\d{4}-\d\d-\d\d$/.test(v)); date(v) }
      }
      continue
    }
    const row=rows.get(c.rowId)
    check(row && allFields.has(c.field) && !['club','displayName','expirySourceA','expirySourceB'].includes(c.field),'correction target')
    const cell=allCells(row)[c.field]
    check(cell,'correction cell')
    if (cell.unit==='EUR' || cell.unit==='EUR/year') {
      check(typeof v==='object' && !Array.isArray(v) && v.highMinor>=v.lowMinor,'corrected amount')
      if (cell.unit==='EUR/year') {point(v,true);check(v.period==='year')}
      else check(v.period==='once')
    } else if (!cell.unit) check(typeof v==='string' && v.trim(),'corrected text')
    else if (['expected','per90','perShot'].includes(cell.unit)) {
      check(typeof v==='string' && /^-?\d+(\.\d+)?$/.test(v) && (c.field==='goalsAboveExpected'||!v.startsWith('-')),'corrected decimal')
    } else check(typeof v==='number' && (cell.unit!=='percent'||v<=100),'corrected count')
  }
  const scope=corrected(doc,source).scope
  check(scope.coverage!=='confirmed'||(scope.period && scope.competitions.length),'corrected scope')
  check(!scope.rateVerified || scope.period,'rate period')
}

export function semantics(doc:Document) {
  date(doc.savedAt)
  const {market,squad,project,workspace:{benchmark:b,budget,comparison:c,navigation:n}}=doc
  check((doc.formatVersion===3)===Object.hasOwn(doc,'history'),'history version')
  const archives=doc.history?.snapshots.map(v=>v.source)??[]
  const sources=squad?[market,squad]:[market]
  const all=[...sources,...archives]
  const sourceIds=unique(sources.map(s=>s.id))
  unique(all.map(s=>s.id))
  unique(all.flatMap(s=>s.rows.map(r=>r.id)))
  const players=unique(doc.players.map(p=>p.id))
  const ids=validateSource(market,true)
  if(doc.history){
    const dates=(d:{start:string;end:string})=>{
      date(d.start); date(d.end)
      check(d.start<=d.end,'match dates')
    }
    dates(doc.history.base)
    const digests=new Set([market.sourceDigest,squad?.sourceDigest])
    for(const {source,dates:window} of doc.history.snapshots){
      dates(window)
      check(!digests.has(source.sourceDigest),'duplicate export')
      digests.add(source.sourceDigest)
      const scope=source.scope
      check(scope.period===window.start+' – '+window.end && scope.competitions.length>0 &&
        scope.coverage==='confirmed' && scope.ownClubCheck==='unconfirmed','snapshot scope')
      const linked=validateSource(source,true)
      check(source.rows.every(row=>row.resolution!=='duplicate'),'snapshot resolution')
      for(const id of linked)check(ids.has(id),'history player')
    }
  }
  if(doc.formatVersion===1){
    check(!Object.hasOwn(doc,'squadPlayerId') && (!squad || squad.rows.length===1),'format 1 squad')
  } else {
    check(doc.squadPlayerId!==undefined,'format 2 squad selection')
    check(!squad || squad.sourceDigest===null || squad.sourceDigest!==market.sourceDigest,'squad source')
    check(c.opponent!=='squad' || doc.squadPlayerId,'active squad player')
  }
  if(squad) check(new Set(squad.rows.map(r=>r.recordNumber)).size===squad.rows.length,'squad record numbers')
  const other=squad?validateSource(squad,false):new Set<string>()
  if(doc.squadPlayerId) check(other.has(doc.squadPlayerId),'selected squad player')
  check(players.size===ids.size+other.size && [...ids,...other].every(id=>players.has(id)),'player identities')
  for(const id of other) check(!ids.has(id),'squad link')
  for(const p of doc.players) check(!!p.externalId===!!p.externalNamespace,'external ID')
  check((market.scope.ownClubCheck==='identified')===!!project.ownClub,'own club')
  if(project.ownClub) check(market.rows.some(r=>r.context.club?.value===project.ownClub),'own club')
  if(project.ownClub && squad) check(squad.rows.every(r=>!r.context.club?.value || r.context.club.value===project.ownClub),'squad club')
  unique(doc.corrections.map(c=>c.id))
  for(const correction of doc.corrections) check(sourceIds.has(correction.sourceId))
  for(const source of sources) validateCorrections(doc,source)
  const reviewed=unique(doc.reviews.map(r=>r.playerId))
  unique(doc.quotes.map(q=>q.id))
  const quotes=new Map(doc.quotes.map(q=>[q.id,q]))
  for(const q of doc.quotes) {
    check(reviewed.has(q.playerId),'quote owner')
    date(q.gameDate); date(q.recordedAt); point(q.amount,q.kind==='wageRequest')
  }
  for(const r of doc.reviews) {
    check(ids.has(r.playerId),'review owner')
    for(const [id,kind] of [[r.activeAskingPriceId,'askingPrice'],[r.activeWageRequestId,'wageRequest']] as const) {
      if(id) check(quotes.get(id)?.playerId===r.playerId && quotes.get(id)?.kind===kind,'active quote')
    }
  }
  check((b.thresholdMode==='fixed')===(b.fixedMinimum!==null),'threshold')
  if(budget.transferCap) point(budget.transferCap,false)
  if(budget.annualWageCap) {point(budget.annualWageCap,true);check(budget.annualWageCap.period==='year')}
  for(const id of [c.leftPlayerId,c.rightPlayerId,n.reviewPlayerId,n.inspectedPlayerId]) if(id) check(ids.has(id),'workspace identity')
  check(!c.rightPlayerId || c.rightPlayerId!==c.leftPlayerId,'comparison')
  if(c.opponent==='squad') check(squad && c.leftPlayerId,'opponent')
  if(n.view==='comparison'||n.returnView==='comparison') check(c.leftPlayerId && (c.rightPlayerId||c.opponent==='squad'),'comparison')
  if(n.rowAnchorId) check(market.rows.some(r=>r.id===n.rowAnchorId),'row anchor')
  check(n.view!==n.returnView,'navigation')
}
