import { needsFullCheck } from '../project/historyCapacity'
import { useMemo, useState } from 'react'
import type { Controller } from './useProject'
import { baseline, scopeChanged, validDates, candidates, identity, playerName, setLink, timeline, type RecordRow } from '../project/history'
import { Dates, SnapshotImport } from './SnapshotImport'
import { rate, useModal } from './Evidence'
import { job } from '../device/files'
import s from './App.module.css'
import h from './History.module.css'

const metric=(value:number|null|undefined)=>value==null?'—':rate(value*100)
type Props={c:Controller;close:()=>void}

function Match({c,close,anchor,sourceId}:Props & {anchor:RecordRow;sourceId:string}){
  const ref=useModal()
  const p=c.p!
  const source=p.history!.snapshots.find(v=>v.source.id===sourceId)!.source
  const [query,search]=useState('')
  const [limit,show]=useState(15)
  const [selected,pick]=useState<string>()
  const [verified,verify]=useState(false)
  const [busy,wait]=useState(false)
  const [error,fail]=useState('')
  const {rows,exact}=useMemo(()=>candidates(source.rows,anchor,query),[source,anchor,query])
  const chosen=rows.find(r=>r.id===selected)
  async function link(){
    if(!chosen || !verified)return
    wait(true)
    try{
      const next=setLink(p,source.id,anchor.playerId!,chosen.id)
      if(needsFullCheck(next))await job({project:next})
      if(!ref.current?.open)return
      c.edit(next)
      close()
    }catch(e){fail(e instanceof Error?e.message:'Could not link player.')}
    finally{wait(false)}
  }
  return <dialog ref={ref} className={s.drawer} aria-labelledby="match-title" onCancel={e=>{e.stopPropagation();close()}}>
    <div className={s.line}><h2 id="match-title">Verify player identity</h2><button onClick={close}>Cancel</button></div>
    <p>Active market</p><strong>{identity(anchor)}</strong>
    <p>{source.scope.period} · {source.scope.competitions.join(', ')} · {source.sourceDigest?.slice(0,8)}</p>
    <p>Check the FM profile in this save. Names can repeat and clubs can change. Leave uncertain records unlinked.</p>
    <fieldset className={h.form} disabled={busy}>
      <label>Search snapshot rows<input type="search" value={query} onChange={e=>{search(e.target.value);show(15);pick(undefined);verify(false)}}/></label>
      <p role="status">{exact} exact name {exact===1?'match':'matches'} in the full snapshot · {rows.length} named rows in this search</p>
      {exact>1 && <strong className={s.warning}>Multiple players share this name. Check every candidate before linking.</strong>}
      <div className={h.options}>
        {rows.slice(0,limit).map(row=><label key={row.id}>
          <input type="radio" name="match" checked={selected===row.id} disabled={!!row.playerId}
            onChange={()=>{pick(row.id);verify(false)}}/> {identity(row)}{row.playerId && ' · Already linked'}
        </label>)}
        {rows.length>limit && <button className={s.link} onClick={()=>show(limit+25)}>Show more rows</button>}
      </div>
      {chosen && <div className={s.panel}>
        <strong>{identity(chosen)}</strong>
        {playerName(anchor)!==playerName(chosen) && <p className={s.warning}>Different display names. Check both profiles.</p>}
        {(['nation','ageYears'] as const).some(field=>anchor.context[field]?.value!=null &&
          chosen.context[field]?.value!=null && anchor.context[field]?.value!==chosen.context[field]?.value) &&
          <p className={s.warning}>Age or nation differs. Check the date of birth and save in FM before linking.</p>}
        {anchor.context.club?.value!==chosen.context.club?.value && <p className={s.warning}>Club changed. Check transfer history.</p>}
        <label><input type="checkbox" checked={verified} onChange={e=>verify(e.target.checked)}/> I verified this is the same player in FM</label>
      </div>}
      <button className={s.primary} disabled={!chosen||!verified} onClick={link}>Confirm link</button>
    </fieldset>
    {error && <p role="alert">{error}</p>}
  </dialog>
}

export function History({c,close}:Props){
  const ref=useModal()
  const p=c.p!
  const [editing,edit]=useState(false)
  const [dates,setDates]=useState(p.history?.base??{start:'',end:''})
  const [adding,add]=useState(false)
  const [match,link]=useState<string>()
  const [remove,ask]=useState<string>()
  const [query,search]=useState('')
  const [player,select]=useState(p.workspace.navigation.reviewPlayerId??p.workspace.comparison.leftPlayerId)
  const market=c.market!
  const players=useMemo(()=>market.rows.filter(r=>r.resolution==='representative' &&
    identity(r).toLowerCase().includes(query.trim().toLowerCase())),[market,query])
  const anchor=players.find(r=>r.playerId===player)??players[0]
  const options=players.slice(0,100)
  if(anchor && !options.includes(anchor))options.unshift(anchor)
  const observations=useMemo(()=>timeline(p,anchor?.playerId??''),[p,anchor])
  const snapshots=p.history?.snapshots??[]
  function discard(id:string){
    const remaining=snapshots.filter(v=>v.source.id!==id)
    c.edit({...p,history:{...p.history!,snapshots:remaining}})
    ask(undefined)
    edit(false)
  }
  return <dialog ref={ref} className={h.history} aria-labelledby="history-title" onCancel={close}>
    <div className={s.line}><span className={s.eyebrow}>Player development</span><button onClick={close}>Close ×</button></div>
    <div className={s.line}><h2 id="history-title">Market history</h2><button className={s.primary} onClick={()=>add(true)}>Add snapshot</button></div>
    <p>Track one market player across exports from the same save. Confirm each link yourself. Rankings stay on the active market.</p>
    {String(market.scope.coverage)!=='confirmed' && <p className={s.warning}>Active match coverage unconfirmed. Use Review scope before comparing against this market.</p>}
    {p.history && snapshots.length>0 && <>
      {scopeChanged(p) && <p className={s.warning}>Market scope changed. Review market dates before comparing.</p>}
      {editing ? <div className={s.panel}>
        <p>{market.scope.period||'Period unconfirmed'} · {market.scope.competitions.join(', ')}</p>
        <Dates label="Market" value={dates} change={setDates}/>
        <button disabled={!validDates(dates)} onClick={()=>{
          c.edit({...p,history:{...p.history!,...baseline(p,dates)}})
          edit(false)
        }}>Confirm market dates and competitions</button>
        <button onClick={()=>edit(false)}>Cancel</button>
      </div>:<button className={s.link} onClick={()=>{setDates(p.history!.base);edit(true)}}>Review market dates</button>}
    </>}
    {!snapshots.length && <p className={s.panel}>Add an earlier or later Player Search CSV to start a timeline. No squad required.</p>}
    <div className={h.filters}>
      <label>Find a market player<input type="search" value={query} onChange={e=>{const q=e.target.value
        search(q)
        const matches=(r:RecordRow)=>r.resolution==='representative' && identity(r).toLowerCase().includes(q.trim().toLowerCase())
        if(!anchor || !matches(anchor))select(market.rows.find(matches)?.playerId??null)
        ask(undefined)}}/></label>
      <label>Track player<select value={anchor?.playerId??''} onChange={e=>{select(e.target.value);ask(undefined)}}>
        {options.map(row=><option key={row.id} value={row.playerId!}>{identity(row)}</option>)}
      </select></label>
    </div>
    {players.length>100 && <p>Showing the first 100 of {players.length} matches and the selected player. Search by name, club or row number to narrow the list.</p>}
    {!anchor && <p>No resolved players match. Clear the search or resolve duplicate rows in the active market.</p>}
    {anchor && snapshots.length>0 && <>
      <h3>{playerName(anchor)} · {observations.filter(v=>v.row).length} linked observations</h3>
      <p>Rate = expected goals per 90 excluding penalties. Change compares adjacent windows, later minus earlier.
        Short samples are provisional. Changes in role or club can affect output.</p>
    </>}
    {snapshots.length>0 && observations.map(({source,dates,row,stats,change,short})=>{
      const base=source.id===p.market.id
      const matches=source.rows.filter(r=>r.playerId!==null).length
      return <section className={h.period} key={source.id} aria-label={(base?'Active market ':'Snapshot ')+dates.end}>
        <div className={s.line}><strong>{dates.start} – {dates.end}</strong>
          <span>{base?'Active market':matches+' linked of '+source.rowCount} · {source.sourceDigest?.slice(0,8)}{source.partialAccepted?' · Partial export':''}</span></div>
        <p>{source.scope.competitions.join(', ')||'Competitions unknown'} · {source.scope.coverage}</p>
        {row && stats ? <>
          <p>{identity(row)}</p>
          <div className={h.metrics}>
            <span>Minutes<b>{row.performance.minutes?.value===0?0:stats.minutes||'—'}</b></span><span>Rate<b>{metric(stats.primary.value)}</b></span>
            <span>Change<b>{typeof change==='number'?(change>0?'+':'')+(change/100).toFixed(2):change}</b></span>
            <span>Shots / 90<b>{metric(stats.volume.value)}</b></span>
            <span>Expected assists / 90<b>{metric(stats.creation.value)}</b></span>
          </div>
          {stats.primary.value===null && <p>{stats.primary.reason}</p>}
          {short && <p className={s.warning}>Short sample · Under 900 minutes in this or the preceding observation.</p>}
        </>:<p>No confirmed link. Missing observations are left blank.</p>}
        {!base && <div className={s.line}>
          {anchor && (row?<button className={s.link} onClick={()=>c.edit(setLink(p,source.id,anchor!.playerId!,null))}>Unlink player</button>
            :<button className={s.outline} onClick={()=>link(source.id)}>Match player</button>)}
          <button onClick={()=>ask(source.id)}>Remove snapshot</button>
        </div>}
        {remove===source.id && <div className={s.warning}>
          <p>Remove this snapshot and all {matches} player links?</p>
          <button onClick={()=>discard(source.id)}>Confirm removal</button><button onClick={()=>ask(undefined)}>Cancel</button>
        </div>}
      </section>
    })}
    {adding && <SnapshotImport c={c} close={()=>add(false)}/>}
    {match && anchor && <Match c={c} close={()=>link(undefined)} anchor={anchor} sourceId={match}/>}
  </dialog>
}
