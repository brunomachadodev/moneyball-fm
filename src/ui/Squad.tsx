import { captureCsv, pairHint } from '../import/captureName'
import { Pair } from './Pair'
import type { SquadPreview } from '../import/quality'
import { checkCount, CountCheck, ScoringChecks } from './ImportChecks'
import { useEffect, useRef, useState } from 'react'
import { compare, incumbent, manual, squadSource, withSquad, type Sample } from '../project/comparison'
import type { Source } from '../project/schema'
import type { Controller } from './useProject'
import { rate, useModal } from './Evidence'
import s from './App.module.css'

export function Squad({c,close}:{c:Controller;close:()=>void}){
  const ref=useModal()
  const p=c.p!, market=c.market!, pair=p.workspace.comparison
  const [showPair,setPair]=useState(false)
  const [csv,mode]=useState(false)
  const [imported,list]=useState<SquadPreview>()
  const choices=imported?.choices??[]
  const [expected,setExpected]=useState('')
  const [partial,setPartial]=useState(false)
  const {count,badCount,mismatch:countDiffers}=checkCount(expected,choices.length)
  const [allowContext,acknowledge]=useState(false)
  const [allowMixed,checkMixed]=useState(false)
  const [selected,select]=useState<Sample>()
  const [error,fail]=useState('')
  const [busy,wait]=useState(false)
  const [save,confirm]=useState('')
  const [period,setPeriod]=useState('')
  const [matches,setMatches]=useState('')
  const [confirmed,verify]=useState(false)
  const [units,setUnits]=useState(false)
  const [values,change]=useState(['',p.project.ownClub??'','','',''])
  const worker=useRef<Worker|null>(null)
  function reset(){
    worker.current?.terminate();worker.current=null
    setExpected('');setPartial(false)
    list(undefined);acknowledge(false);checkMixed(false);select(undefined);fail('');wait(false);confirm('')
    setPeriod('');setMatches('');verify(false);setUnits(false)
  }
  useEffect(()=>()=>worker.current?.terminate(),[])
  function read(file?:File){
    reset()
    if(!file)return
    if(captureCsv.test(file.name))return fail(pairHint)
    if(!file.name.toLowerCase().endsWith('.csv'))return fail('Choose a CSV export.')
    try{
      const job=new Worker(new URL('../import/squad.worker.ts',import.meta.url),{type:'module'})
      worker.current=job
      job.onmessage=({data}:MessageEvent<Sample|SquadPreview|{error:string}>)=>{
        if(worker.current!==job)return
        wait(false)
        if('error' in data){reset();fail(data.error)}
        else if('choices' in data){
          if(data.sourceDigest===market.sourceDigest){
            reset();fail('This is your market CSV. Export First Team from the same save or choose Manual entry.')
          } else list(data)
        }
        else select(data)
      }
      job.onerror=job.onmessageerror=()=>{
        if(worker.current===job){reset();fail('Squad import interrupted. Choose the file again.')}
      }
      wait(true);job.postMessage(file)
    }catch{reset();fail('Could not open squad CSV. Check offline access.')}
  }
  const sample=csv?selected:manual(values)
  const competitions=matches.split(',').map(v=>v.trim()).filter(Boolean)
  const scope:Source['scope']={period:period.trim()||null,competitions,coverage:confirmed?'confirmed':'unconfirmed',
    rateVerified:units,sameSaveConfirmed:save==='same',saveAlias:null,ownClubCheck:null,season:null,division:null,
    gameDate:null,gameBuild:null,exporterVersion:null,demandEvidence:null,language:'en',currency:'EUR',payPeriod:'year'}
  const source=sample&&squadSource(sample,scope)
  const preview=source&&incumbent(source,market.scope)
  const club=sample?.context.club?.value
  const mismatch=p.project.ownClub && club && club!==p.project.ownClub
  const invalid=!csv && (Object.values(sample!.performance).some(v=>v.state==='invalid') ||
    (!!preview?.stats.minutes && (values[3]||values[4]) && preview.stats.primary.value===null && preview.stats.primary.reason!=='Missing or unverified rate'))
  const contextOnly=!!preview && preview.stats.primary.value===null
  const mixed=!!imported && imported.clubs>1
  const ready=!busy && !badCount && (!countDiffers||partial) && (!mixed||allowMixed) && (!contextOnly||allowContext) && source && !!sample?.context.displayName?.value && !invalid && !mismatch && save==='same' &&
    (!confirmed || (scope.period && competitions.length)) && (!units||scope.period)
  function attach(squad:Source){
    c.edit(compare(withSquad(p,{...squad,expectedCount:count,partialAccepted:countDiffers}),pair.leftPlayerId!,pair.rightPlayerId,'squad'))
    close()
  }
  return <dialog ref={ref} className={s.drawer} aria-labelledby="squad" onCancel={close}>
    <div className={s.line}><h2 id="squad">Compare with my squad</h2><button onClick={close}>Cancel</button></div>
    <p>Choose one player from the same save as {p.project.saveAlias}. Market results stay unchanged.</p>
    {p.squad && <p className={s.warning}>Attaching replaces {p.squad.rows[0]!.context.displayName?.raw} and any squad corrections.</p>}
    <div className={s.actions}>{['Manual entry','Import squad stats'].map((label,k)=>
      <button key={label} aria-pressed={csv===!!k} onClick={()=>{if(csv!==!!k){reset();mode(!!k)}}}>{label}</button>)}</div>
    {csv?<>
      <label>Squad CSV<input type="file" accept=".csv" onChange={e=>{read(e.target.files?.[0]);e.target.value=''}}/></label>
      <button className={s.link} disabled={busy} onClick={()=>setPair(true)}>Import a capture pair</button>
      {showPair && <Pair squadOnly close={()=>setPair(false)}/>}
      {busy && <p role="status">Reading squad…</p>}
      {error && <p role="alert">{error}</p>}
      {imported && <section aria-label="Squad file checks" className={s.fixView} aria-live="polite">
        {imported.missing.length>0 && <div className={s.warning}>
          <strong>First Team view needs more columns</strong>
          <p>Missing {imported.missing.join(' and ')}. Goals and total xG cannot replace penalty-excluded expected goals.</p>
          <ol>
            <li>In First Team, right-click a heading and choose Insert Column → Stats → General.</li>
            <li>Add Minutes and Non Penalty Expected Goals. Keep Player, Club and Position where available.</li>
            <li>Match the market period and competitions. Export with F8 and choose the new CSV above.</li>
          </ol>
          <p>Or use Manual entry. You can still inspect these players below.</p>
        </div>}
        {!imported.missing.length && <ScoringChecks checks={imported.checks} rows={choices.length} verified={units}/>}
        <label>Expected squad rows in FM (optional)
          <input type="text" inputMode="numeric" value={expected} onChange={e=>{setExpected(e.target.value);setPartial(false)}}/>
        </label>
        <CountCheck actual={choices.length} expected={expected}/>
        {countDiffers && !badCount && <label className={s.warning}><input type="checkbox" checked={partial} onChange={e=>setPartial(e.target.checked)}/> FM count differs. Use this squad sample.</label>}
        {!imported.clubs && <p>Club unavailable. Verify the player's club in FM before attaching.</p>}
        {mixed && <label className={s.warning}><input type="checkbox" checked={allowMixed} onChange={e=>checkMixed(e.target.checked)}/> This file contains {imported.clubs} clubs. I checked that it is my squad export.</label>}
      </section>}
      {!!choices.length && <label>Squad player · {choices.length} rows<select disabled={busy} defaultValue="" onChange={e=>{
        select(undefined);confirm('');acknowledge(false);setUnits(false);verify(false);wait(true);worker.current!.postMessage(Number(e.target.value))
      }}>
        <option disabled value="">Choose one row</option>
        {choices.map((text,i)=><option key={i} value={i+1}>{text}</option>)}
      </select></label>}
    </>:['Player name','Club','Minutes','Expected goals excluding penalties · total','Expected goals excluding penalties · per 90'].map((label,k)=>
      <label key={label}>{label}<input value={values[k]} onChange={e=>{
        const copy=[...values];copy[k]=e.target.value;change(copy);acknowledge(false);if(k<2)confirm('')
      }}/></label>)}
    <p>Market · {market.scope.period??'Unknown period'} · {market.scope.competitions.join(', ')||'Unknown competitions'}</p>
    <label>Squad period<input value={period} onChange={e=>{setPeriod(e.target.value);verify(false);setUnits(false);acknowledge(false)}}/></label>
    <label>Squad competitions, comma separated<input value={matches} onChange={e=>{setMatches(e.target.value);verify(false)}}/></label>
    <label><input type="checkbox" checked={confirmed} disabled={!scope.period||!competitions.length} onChange={e=>verify(e.target.checked)}/> I verified this squad period and coverage in FM</label>
    <label><input type="checkbox" checked={units} disabled={!scope.period} onChange={e=>{setUnits(e.target.checked);acknowledge(false)}}/> I verified the penalty-excluded per-90 units for this period</label>
    {preview && <section className={s.panel} aria-live="polite">
      <h3>{preview.row.context.displayName?.raw||'Enter a player name'} · {String(club??'Club missing')}</h3>
      <p>{csv?'CSV row '+sample!.recordNumber+' of '+sample!.rowCount:'Manual'} · English · EUR/year</p>
      {preview.issues.map(issue=><p key={issue}>{issue}</p>)}
      <p>{String(preview.row.performance.minutes?.value??'Unknown')} minutes · {rate(preview.stats.primary.value===null?null:preview.stats.primary.value*100)} expected goals per 90 excluding penalties</p>
      {invalid && <p role="alert">Check minutes and expected goals. Use whole minutes and up to two decimals for matching totals and rates.</p>}
      {!sample!.context.displayName?.value && csv && <p role="alert">This row has no player name. Choose another row.</p>}
      {csv && sample!.context.positionText?.value && !preview.stats.central && <p className={s.warning}>ST (C) is not listed. Check the player's role before comparing.</p>}
      {mismatch && <p role="alert">This club differs from your confirmed club.</p>}
    </section>}
    {contextOnly && !invalid && !!sample?.context.displayName?.value && !mismatch && <label className={s.warning}>
      <input type="checkbox" checked={allowContext} onChange={e=>acknowledge(e.target.checked)}/>
      Attach for context only. No scoring difference is available.{p.squad?' This replaces my current squad evidence.':''}
    </label>}
    <label>Save provenance<select value={save} onChange={e=>confirm(e.target.value)}>
      <option value="">Choose after checking in FM</option><option value="same">I confirm this is my player in the same save</option>
      <option value="different">Different save</option>
    </select></label>
    {save==='different' && <p role="alert">Different save. Choose a player from this market’s save.</p>}
    <button className={s.primary} disabled={!ready} onClick={()=>{if(ready)attach(source!)}}>Attach player</button>
  </dialog>
}
