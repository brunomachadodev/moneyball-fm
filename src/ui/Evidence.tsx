import { ClubChoice } from './ClubChoice'
import { useEffect, useRef, useState } from 'react'
import { discover } from '../analysis/discover'
import { cells } from '../import/market'
import { toMarket } from '../project/model'
import type { Controller } from './useProject'
import s from './App.module.css'

export type Results = ReturnType<typeof discover>
type Item = Results['inspected'][number]
export const name = (r:Item) => String(r.row.context.displayName?.value ?? 'Unknown')
export const rate = (value:number | null) => value === null ? '—' : (value / 10000).toFixed(4).replace(/0{1,2}$/, '')

type PlayerRow=Pick<Item['row'],'context'|'recordNumber'>
export function rowSuffixes(rows:PlayerRow[]){
  const seen=new Set<string>(),duplicates=new Set<string>()
  const key=(row:PlayerRow)=>String(row.context.displayName?.raw??'').normalize().toLowerCase()
  for(const row of rows){
    const value=key(row)
    if(seen.has(value))duplicates.add(value)
    seen.add(value)
  }
  return (row:PlayerRow)=>duplicates.has(key(row))?' · Row '+row.recordNumber:''
}

export function minutes(row:Pick<Item['row'],'performance'>){
  const value=row.performance.minutes?.value
  return typeof value==='number'?value.toLocaleString('en-US'):'Unknown'
}

export function price(item:Item,compact=false) {
  return valuation(item,compact)
}

export function valuation(item:Pick<Item,'price'|'fee'>,compact=true){
  if(!item.price) return item.fee==='unavailable'?'Not for sale':'Unknown'
  const money=(n:number)=>compact && n%100000===0 ? '€'+n/1e8+'M' : new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',
    minimumFractionDigits:0,maximumFractionDigits:2}).format(n/100)
  const {lowMinor,highMinor}=item.price
  return lowMinor===highMinor?money(lowMinor):money(lowMinor)+' – '+money(highMinor)
}

export function useModal() {
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const node=ref.current!
    const caller=document.activeElement
    node.showModal()
    return ()=>{node.close(); if(caller instanceof HTMLElement && caller.isConnected) caller.focus()}
  },[])
  return ref
}

export function Bookmark({c,id,label}:{c:Controller;id:string;label:string}) {
  const saved=!!c.p!.reviews.find(r=>r.playerId===id)?.shortlisted
  return <button className={s.bookmark} aria-label={'Bookmark '+label} aria-pressed={saved}
    disabled={c.preview} onClick={()=>c.bookmark(id)}>
    <svg width="23" height="26" viewBox="0 0 24 28" aria-hidden="true">
      <path d="M4 3H20V25L12 19L4 25Z" stroke="currentColor" fill={saved?'currentColor':'none'} strokeWidth="2" strokeLinejoin="round"/>
    </svg>
  </button>
}

export function Evidence({c,item,results,close,fromStudy}:{fromStudy?:boolean;c:Controller;item:Item;results:Results;close:()=>void}) {
  const ref=useModal()
  const {row,stats}=item
  const reference=results.byDivision.get(item.division)??results
  const p=c.p!
  const id=row.resolution==='representative'?row.playerId:null
  const review=p.reviews.find(r=>r.playerId===id)
  const original=p.market.rows.find(r=>r.id===row.id)!
  const source=cells(original as typeof row)
  const value=stats.primary.value
  return <dialog ref={ref} className={s.drawer} aria-labelledby="player-name" onCancel={close}>
    <div className={s.line}><span className={s.eyebrow}>Player evidence</span><button onClick={close}>Close ×</button></div>
    <h2 id="player-name">{name(item)}</h2>
    <p>{row.context.club?.raw} · {row.context.positionText?.raw} · {row.context.division?.raw}</p>
    <p>{fromStudy && 'Applied filters · '}{item.reason ?? (item.short?'Shorter sample':'Meets the threshold')} · {minutes(row)} minutes</p>
    {id && <div className={s.line}>
      <button className={s.primary} disabled={c.preview} onClick={()=>{close(); c.select(id)}}>Review {name(item)}</button>
      <Bookmark c={c} id={id} label={name(item)}/>
    </div>}
    {review && <p>{review.decision ?? 'To review'}{review.note && ' · Has notes'}{p.quotes.some(q=>q.playerId===id) && ' · Has quotes'}</p>}
    <div className={s.metric}><strong>{rate(value===null?null:value*100)}</strong>Expected goals per 90<br/>excluding penalties</div>
    <p>{stats.primary.reason} · Median {rate(reference.median)} · Threshold {rate(reference.threshold)}</p>
    <p>Calculated from total · {rate(stats.primary.calculated===null?null:stats.primary.calculated*100)}</p>
    {stats.warnings.map(w=><p key={w} className={s.warning}>{w}</p>)}
    {String(c.market!.scope.coverage)==='unconfirmed' && <p className={s.warning}>Match coverage unconfirmed. Close to review scope.</p>}
    <details><summary>View imported stats · row {row.recordNumber}</summary>
      <ol>{p.market.columns.map(col=>{
        const cell=source.find(v=>v.columnPosition===col.position)
        const change=p.corrections.find(v=>v.sourceId===p.market.id && v.rowId===row.id && v.field===col.field)
        return <li key={col.position}><strong>{col.label}</strong> · {cell ? (cell.raw||'(blank)') : 'Ignored'} {cell?.unit}
          {cell?.reason && ' · '+cell.reason}
          {change && <p>Correction · {JSON.stringify(change.replacement)} · {change.reason} · {change.source} · {change.recordedAt}</p>}
        </li>
      })}</ol>
    </details>
    <h3>Playing profile</h3>
    <table className={s.profile}><thead><tr><th>Measure</th><th>Player</th><th>Top quarter</th></tr></thead>
    <tbody>{reference.benchmarks.map(b=>{
      const score=stats.metrics[b.name]
      const unit={'Frequent shooter':'Shots per 90','High-quality chances':'Expected goals per shot','Creates for others':'Expected assists per 90'}[b.name]
      return <tr key={b.name}>
        <th scope="row">{unit}</th>
        <td>{rate(score===null?null:score*100)}{item.tags.includes(b.name) && <small>{b.name}</small>}</td>
        <td>{rate(b.minimum)}<small>{b.count} players</small></td>
      </tr>
    })}</tbody></table>
    <p className={s.caption}>Expected goals per shot may include penalties.</p>
    <h3>Costs to verify</h3>
    <p>Transfer valuation · {price(item)}</p>
    <p>Imported current pay · {original.financials.currentWage?.raw || 'Unknown'}</p>
    <p>Incoming wage · {item.wage.basis}</p>
  </dialog>
}

export function Scope({c,close}:{c:Controller;close:()=>void}) {
  const ref=useModal()
  const market=c.market!
  const p=c.p!
  const [period,setPeriod]=useState(market.scope.period??'')
  const [competitions,setCompetitions]=useState(market.scope.competitions.join(', '))
  const [confirmed,setConfirmed]=useState(String(market.scope.coverage)==='confirmed')
  const [club,setClub]=useState(p.project.ownClub??'')
  const [check,setCheck]=useState(market.scope.ownClubCheck)
  const [verified,setVerified]=useState(market.scope.rateVerified)
  const labels=competitions.split(',').map(v=>v.trim()).filter(Boolean)
  const clubs=Array.from(new Set(market.rows.map(r=>r.context.club?.value).filter(v=>typeof v==='string'))).sort()
  const changes=p.corrections.filter(v=>v.sourceId===market.id && v.rowId===null)
  const next={...p,project:{...p.project,ownClub:check==='identified'?club:null},
    market:{...p.market,scope:{...p.market.scope,ownClubCheck:check,period:changes.some(v=>v.field==='period')?p.market.scope.period:period.trim()||null,
      competitions:changes.some(v=>v.field==='competitions')?p.market.scope.competitions:labels,
      coverage:(confirmed?'confirmed':'unconfirmed') as 'confirmed'|'unconfirmed',rateVerified:verified}}}
  const before=discover(market,c.controls!.applied,c.controls!.terms)
  const after=discover(toMarket(next),c.controls!.applied,c.controls!.terms)
  const incompatible=check==='identified' && p.squad?.rows.some(r=>!!r.context.club?.value && r.context.club.value!==club)
  const blocked=incompatible || check==='identified'&&!club || confirmed&&(!period.trim()||!labels.length) || market.scope.rateVerified&&(!period.trim()||!verified)
  return <dialog ref={ref} className={s.drawer} onCancel={close} aria-labelledby="scope-title">
    <h2 id="scope-title">Review scope</h2>
    <p>Division describes the club. Confirm which matches supplied the statistics in Football Manager.</p>
    <label>Own club check<select value={check} onChange={e=>setCheck(e.target.value as typeof check)}>
      <option value="unconfirmed">Unconfirmed · inspection only</option>
      <option value="preExcluded">My club is absent from this export</option>
      <option value="identified">Exclude a club in this file</option>
    </select></label>
    {check==='identified' && <ClubChoice clubs={clubs} value={club} choose={setClub}/>}
    <label>Match period<input value={period} disabled={changes.some(v=>v.field==='period')} onChange={e=>{setPeriod(e.target.value);setConfirmed(false);setVerified(false)}}/></label>
    <label>Competitions included<input value={competitions} disabled={changes.some(v=>v.field==='competitions')} onChange={e=>{setCompetitions(e.target.value);setConfirmed(false)}}/></label>
    {changes.map(v=><p key={v.id}>{v.field} correction · {v.reason} · {v.source} · {v.recordedAt}</p>)}
    {market.scope.rateVerified && <label><input type="checkbox" checked={verified} onChange={e=>setVerified(e.target.checked)}/> I verified the per-90 units for this period.</label>}
    <label><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> I verified the period and competitions in FM.</label>
    <section aria-live="polite" className={s.panel}>
      <h3>Benchmark preview</h3>
      <p>Eligible · {before.eligible} → {after.eligible}</p>
      {before.divisions.length?<p>Benchmarks calculated separately for each division.</p>:<>
      <p>Median · {rate(before.median)} → {rate(after.median)}</p>
      <p>Threshold · {rate(before.threshold)} → {rate(after.threshold)}</p></>}
      <p>Discover results · {before.visible.length} → {after.visible.length}</p>
    </section>
    {blocked && <p role="alert">{incompatible?'Club conflicts with attached squad evidence.':'Complete the selected club and match confirmations.'}</p>}
    <div className={s.actions}>
      <button disabled={!!blocked} onClick={()=>{c.edit(next);close()}}>Apply scope</button>
      <button onClick={close}>Cancel</button>
    </div>
  </dialog>
}
