import { needsFullCheck } from '../project/historyCapacity'
import { marketRows, maxMarketRows } from '../project/storage'
import { useState } from 'react'
import { useMarket } from './useMarket'
import { job } from '../device/files'
import { addSnapshot, validDates, type WindowDates } from '../project/history'
import type { Controller } from './useProject'
import { checkCount, CountCheck, ScoringChecks } from './ImportChecks'
import { useModal } from './Evidence'
import s from './App.module.css'
import h from './History.module.css'

const blank={start:'',end:''}
export function Dates({label,value,change}:{label:string;value:WindowDates;change:(next:WindowDates)=>void}){
  return <div className={h.dates}>
    <label>{label} start<input type="date" value={value.start} onChange={e=>change({...value,start:e.target.value})}/></label>
    <label>{label} end<input type="date" value={value.end} onChange={e=>change({...value,end:e.target.value})}/></label>
    {value.start && value.end && !validDates(value) && <p role="alert">Check the date order.</p>}
  </div>
}

export function SnapshotImport({c,close}:{c:Controller;close:()=>void}){
  const ref=useModal()
  const p=c.p!
  const [base,editBase]=useState(p.history?.base??blank)
  const [dates,setDates]=useState(blank)
  const [competitions,setCompetitions]=useState('')
  const [confirmed,confirm]=useState(false)
  const [same,verify]=useState(false)
  const [units,setUnits]=useState(false)
  const [expected,setExpected]=useState('')
  const [partial,acknowledge]=useState(false)
  const [saving,wait]=useState(false)
  const [error,fail]=useState('')
  const {stage,start,accept}=useMarket(async market=>{
    wait(true)
    try{
      const next=addSnapshot(p,market,base,dates)
      if(needsFullCheck(next))await job({project:next})
      if(!ref.current?.open)return
      c.edit(next)
      c.report(p.formatVersion===3?'Snapshot added. Save to keep it.':'History added. Save a new format 3 copy and keep your original for older versions.')
      close()
    }catch(e){fail(e instanceof Error?e.message:'Snapshot could not be added.')}
    finally{wait(false)}
  },'History accepts standalone F8 exports only. Choose a Player Search CSV.')
  const meta=stage && typeof stage==='object' && 'rowCount' in stage?stage:null
  const {count,badCount,mismatch}=checkCount(expected,meta?.rowCount??0)
  const duplicate=meta && [p.market,p.squad,...(p.history?.snapshots.map(v=>v.source)??[])].some(s=>s?.sourceDigest===meta.sourceDigest)
  const used=marketRows(p)
  const full=meta && used+meta.rowCount>maxMarketRows
  const ready=meta && !full && !duplicate && !badCount && (!mismatch||partial) && confirmed && same &&
    validDates(base) && validDates(dates) && competitions.split(',').some(v=>v.trim()) && (!meta.rateOnly||units)
  return <dialog ref={ref} className={s.drawer} aria-labelledby="snapshot-title" onCancel={e=>{e.stopPropagation();close()}}>
    <div className={s.line}><h2 id="snapshot-title">Add market snapshot</h2><button onClick={close}>Cancel</button></div>
    <p>Choose a standalone F8 Player Search export from this save. The active market and rankings stay unchanged.</p>
    <p>{used.toLocaleString('en-US')} of 40,000 market rows in use across this project. Large projects compress automatically.</p>
    <fieldset className={h.form} disabled={saving||stage==='applying'}>
      <label>Snapshot CSV<input type="file" accept=".csv" onChange={e=>{
        if(!e.target.files?.length)return
        start(e.target.files);e.target.value=''
        fail('');verify(false);confirm(false);setUnits(false);setExpected('');acknowledge(false);setDates(blank);setCompetitions('')
      }}/></label>
      {typeof stage==='string' || saving ? <p role="status">Checking snapshot…</p>:null}
      {stage && typeof stage==='object' && 'error' in stage && <p role="alert">{stage.error}</p>}
      {duplicate && <p role="alert">This export is already in the project.</p>}
      {full && <p role="alert">This snapshot would exceed 40,000 market rows. Save a separate copy before removing history.</p>}
      {meta && !duplicate && !full && <>
        <ScoringChecks checks={meta.checks} rows={meta.rowCount} verified={units}/>
        <label>Expected snapshot rows (optional)<input value={expected} onChange={e=>{setExpected(e.target.value);acknowledge(false)}}/></label>
        <CountCheck expected={expected} actual={meta.rowCount}/>
        {mismatch && !badCount && <label><input type="checkbox" checked={partial} onChange={e=>acknowledge(e.target.checked)}/> Accept partial snapshot</label>}
        <p>Enter the first and last in-game dates covered by the statistics. Overlapping windows show raw measures only.</p>
        {!p.history?.snapshots.length && <>
          <p>Active market · {c.market!.scope.period||'Period unconfirmed'} · {c.market!.scope.competitions.join(', ')||'Review scope to enable differences'}</p>
          <Dates label="Market" value={base} change={d=>{editBase(d);confirm(false)}}/>
        </>}
        <Dates label="Snapshot" value={dates} change={d=>{setDates(d);confirm(false);setUnits(false)}}/>
        <label>Snapshot competitions (comma separated)<input value={competitions} onChange={e=>{setCompetitions(e.target.value);confirm(false)}}/></label>
        {meta.rateOnly && <label><input type="checkbox" checked={units} onChange={e=>setUnits(e.target.checked)}/> I verified the penalty-excluded per-90 units in FM</label>}
        <label><input type="checkbox" checked={same} onChange={e=>verify(e.target.checked)}/> This export belongs to the same save as {p.project.saveAlias}</label>
        <label><input type="checkbox" checked={confirmed} onChange={e=>confirm(e.target.checked)}/> I checked these dates and competitions in FM</label>
        {p.formatVersion!==3 && <p>History requires a new format 3 copy. Keep your original for older versions.</p>}
        <button className={s.primary} disabled={!ready} onClick={()=>accept({expectedCount:count,partialAccepted:partial,
          ownClub:'',ownClubCheck:'unconfirmed',period:dates.start+' – '+dates.end,competitions,rateVerified:units})}>Add snapshot</button>
      </>}
    </fieldset>
    {error && <p role="alert">{error} Choose the file again to retry.</p>}
  </dialog>
}
