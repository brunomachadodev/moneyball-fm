import { compressed } from '../project/storage'
import { Shortlist, TermsEditor } from './Recruitment'
import { outstanding } from '../project/recruitment'
import { useModal, rate, minutes, rowSuffixes } from './Evidence'
import { measures } from '../analysis/rates'
import { useEffect, useRef, useMemo } from 'react'
import type { Controller } from './useProject'
import s from './App.module.css'

export function FileContext({c}:{c:Controller}){
  const {opened,files}=c.session!
  const direct=!files.needsCopy(c.p!) && !!files.destination && typeof window.showSaveFilePicker==='function'
  const filename=files.destination?.handle.name??opened
  if(!filename)return null
  const hint=direct?(files.conflict?'File changed · Use Save as':'Save updates this file'):typeof window.showSaveFilePicker==='function'?'Save to a new file':'Save downloads a new copy'
  return <div className={s.fileContext}>
    <strong>{direct?'Editing file':'Working on a copy of'}</strong>
    <bdi>{filename}</bdi>
    <span>{hint}</span>
  </div>
}

export function ProjectTools({c,open,csv,pair}:{c:Controller;pair:()=>void;open:()=>void;csv:()=>void}) {
  const portable=c.session?.opened && !c.session.files.destination
  const verify=useRef<HTMLInputElement>(null)
  const panel=useRef<HTMLDivElement>(null)
  const trigger=useRef<HTMLButtonElement>(null)
  function run(action:()=>void){
    panel.current?.hidePopover()
    trigger.current?.focus()
    action()
  }
  return <>
    <span role="status" className={s.saveState} data-dirty={c.dirty||!!c.draft}>
      <span className={s.sr}>Local project · </span>{c.draft?'Unsaved review draft':portable && !c.dirty?'No unsaved changes':c.status}
    </span>
    <div className={s.fileButtons}>
      <button aria-keyshortcuts="Control+S" title="Save (Ctrl+S)" className={s.save} disabled={c.busy||c.preview} onClick={()=>c.save('Save')}>
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2"><path d="M4 3h12l5 5v13H3V3zM7 3v6h9V3M7 21v-8h10v8"/></svg>Save
      </button>
      <button ref={trigger} popoverTarget="project-tools" aria-label="Project files" title="Project files">⌄</button>
    </div>
    <div id="project-tools" className={s.files} popover="auto" ref={panel}>
      <h2>Project files</h2>
      <p>Save before closing. Use a private folder because project files include your notes.</p>
      {c.p && compressed(c.p) && <p>Automatic compression · Open this JSON with this release or newer. Keep a copy for older releases.</p>}
      {c.preview && <p>Apply or cancel the preview to save or switch files.</p>}
      {typeof window.showSaveFilePicker==='function' && <button aria-description="Write to a new file" disabled={c.busy||c.preview} onClick={()=>run(()=>c.save('Save as'))}>Save as <small aria-hidden="true">New file · Ctrl+Shift+S</small></button>}
      <button aria-description="Get a separate copy" disabled={c.busy||c.preview} onClick={()=>run(()=>c.save('Download'))}>Download <small aria-hidden="true">Get a separate copy</small></button>
      <button aria-description="Check a downloaded file" disabled={c.busy} onClick={()=>run(()=>verify.current?.click())}>Verify copy <small aria-hidden="true">Check a downloaded file</small></button>
      <hr/>
      <button aria-description="Work on a copy" disabled={c.busy||c.preview} onClick={()=>run(open)}>Open project <small aria-hidden="true">Copy · Ctrl+O</small></button>
      {typeof window.showOpenFilePicker==='function' && typeof window.showSaveFilePicker==='function' && <button aria-description="Save to the original" disabled={c.busy||c.preview} onClick={()=>run(c.openDirect)}>Open for editing <small aria-hidden="true">Save to the original</small></button>}
      <button disabled={c.busy||c.preview} onClick={()=>run(pair)}>Import a capture pair</button>
      <button aria-description="Import market CSV" disabled={c.busy||c.preview} onClick={()=>run(csv)}>Choose another file <small aria-hidden="true">Import market CSV</small></button>
    </div>
    <input hidden ref={verify} type="file" accept=".moneyball.json,.json" onChange={e=>{
      c.read(e.target.files?.[0],true);e.target.value=''
    }}/>
  </>
}

export function ReviewPage({c}:{c:Controller}) {
  const p=c.p!
  const selected=p.workspace.navigation.reviewPlayerId
  const target=p.workspace.navigation.returnView??'shortlist'
  const shortlist=p.workspace.navigation.view==='shortlist' && !selected
  const source=c.market!.rows
  const rows=useMemo(()=>shortlist?[]:source.filter(r=>r.resolution==='representative'),[source,shortlist])
  const options=useMemo(()=>{
    const suffix=rowSuffixes(rows)
    return rows.map(r=><option key={r.id} value={r.playerId!}>{r.context.displayName?.raw} · {r.context.club?.raw}{suffix(r)}</option>)
  },[rows])
  const row=useMemo(()=>rows.find(r=>r.playerId===selected),[rows,selected])
  const note=p.reviews.find(r=>r.playerId===selected)?.note ?? ''
  const raw=String(row?.context.displayName?.raw ?? '')
  const name=useMemo(()=>row&&rows.some(r=>r.id!==row.id&&r.context.displayName?.raw===raw)
    ?raw+' · '+row.context.club?.raw+' · Row '+row.recordNumber:raw,[row,rows,raw])
  const decisionControl=useRef<HTMLSelectElement>(null)
  const primary=row ? measures(row,c.market!.scope.rateVerified && !!c.market!.scope.period).primary.value : null
  const draft=c.draft
  const review=p.reviews.find(r=>r.playerId===selected)
  const decision=draft ? draft.decision : review?.decision??null
  const base=draft??{playerId:selected!,text:note,decision}
  const update=(text:string,choice:typeof decision)=>{
    if(selected)c.setDraft({...base,text,decision:choice})
  }
  if(shortlist)return <Shortlist c={c}/>
  const picker=<label>{selected?'Switch player':'Inspect player'}<select disabled={!!draft||c.preview} value={selected??''} onChange={e=>c.select(e.target.value)}>
        <option value="">Choose a player</option>
        {options}
      </select></label>
  function back(){
    if(target==='shortlist')c.returnFocus.current='review-'+row!.id
    if(target==='comparison'){
      const {comparison:pair,navigation}=p.workspace
      const inspected=navigation.inspectedPlayerId
      const terms=!inspected && pair.tab==='costs' && pair.opponent==='market'
      const candidate=inspected??selected
      const visible=candidate===pair.leftPlayerId || (pair.opponent==='market' && candidate===pair.rightPlayerId)
      c.returnFocus.current=(terms?'terms-':'evidence-')+(visible?candidate:pair.leftPlayerId)
    }
    c.navigate(target)
  }
  return <>
    {row && selected && <>
      <button className={s.link} disabled={!!draft} onClick={back}>
        ← Back to {target[0]!.toUpperCase()+target.slice(1)}
      </button>
      <div className={s.reviewHeader}>
        <div>
          <h1>{name}</h1>
          <p>{row.context.club?.raw} · {minutes(row)} minutes · {rate(primary===null?null:primary*100)} expected goals per 90 excluding penalties</p>
        </div>
        {picker}
      </div>
      {p.corrections.filter(v=>v.sourceId===p.market.id && v.rowId===row.id).map(v=>
        <p key={v.id}>Corrected {p.market.columns.find(col=>col.field===v.field)?.label} · {v.reason} · {v.source} · {v.recordedAt}</p>)}
      <button className={s.link} disabled={!!draft} onClick={()=>c.bookmark(selected)}>{review?.shortlisted?'Remove bookmark':'Add bookmark'}</button>
    </>}
    <section key={selected} className={selected?s.panel:s.quickReview} aria-label="Player review">
      <div className={selected?s.reviewGrid:undefined}>
      <div>
      {selected?<h2>My notes</h2>:picker}
      {row && selected && <>
        <label>Decision for {name}<select ref={decisionControl} value={decision??''} onChange={e=>update(draft?.text??note,(e.target.value||null) as typeof decision)}>
          <option value="">To review</option><option value="scout">Scout</option><option value="watch">Watch</option><option value="pass">Pass</option>
        </select></label>
        <label>Note for {name}<textarea rows={3} value={draft?.text ?? note} onChange={e=>update(e.target.value,decision)}/></label>
      </>}
      </div>
      {row && selected && <div><TermsEditor c={c} id={selected} label={name} base={base}/>{outstanding(review) && <p className={s.feature}>Still unverified · {outstanding(review)}</p>}</div>}
      </div>
      {row && selected && <>
        {c.draftError && <p role="alert">{c.draftError}</p>}
        {draft && <p>Apply or discard this draft before switching players.</p>}
        <div className={s.actions}>
          {draft && <><button disabled={c.invalidDraft} className={s.commit} onClick={()=>{c.apply();decisionControl.current?.focus()}}>Apply review</button><button onClick={()=>{c.setDraft(undefined);decisionControl.current?.focus()}}>Discard draft</button></>}
          {!draft && c.undo?.playerId===selected && <button onClick={()=>{c.undoNote();decisionControl.current?.focus()}}>Undo review</button>}
        </div>
        <p className={s.caption}>Decisions stay in this project. Nothing is sent to Football Manager.</p>
      </>}
    </section>
  </>
}

export function Prompt({c}:{c:Controller}) {
  const ref=useModal()
  function close() {c.setPending(undefined);c.setAction(undefined);c.setInspection(undefined)}
  useEffect(()=>{ref.current?.querySelector<HTMLButtonElement>('[data-cancel]')?.focus()},[ref])
  const {inspection:p,pending,action}=c
  return <dialog ref={ref} aria-labelledby="confirm-title" onCancel={close}>
    {p ? <>
      <h2 id="confirm-title">Read-only evidence</h2>
      <p>Method {p.rules.methodVersion} is unavailable. No rankings were calculated. Use a compatible version to edit this project.</p>
      <p>Creating a separate copy with ST01 0.2 recalculates rankings and filters. Results may change. The original stays untouched.</p>
      <button onClick={c.migrate}>Create copy with ST01 0.2</button>
      <details><summary>Review original evidence and decisions</summary><pre>{JSON.stringify(p,null,2)}</pre></details>
    </> : action ? <>
      <h2 id="confirm-title">A review is still a draft</h2>
      <p>Choose what to include in this file.</p>
      <div className={s.actions}>
        <button disabled={c.invalidDraft} onClick={()=>c.save(action,'apply')}>Apply and save</button>
        <button onClick={()=>c.save(action,'discard')}>Discard draft and save</button>
      </div>
    </> : pending && <>
      <h2 id="confirm-title">Replace this investigation?</h2>
      <p>{pending.opened && <><bdi>{pending.opened}</bdi> · </>}{pending.project.project.saveAlias} · {pending.project.market.rowCount} rows</p>
      <p>{c.dirty||c.draft||c.preview?'Unsaved changes and drafts will be discarded.':'The new investigation will replace this session.'}</p>
      <div className={s.actions}>
        <button onClick={()=>c.replace(pending)}>{c.dirty||c.draft||c.preview?'Discard and replace':'Open project'}</button>
        {!c.preview && <button onClick={()=>{close();c.save('Save')}}>Save current and stay</button>}
      </div>
    </>}
    <button data-cancel className={s.secondary} onClick={close}>{p?'Close':'Cancel'}</button>
  </dialog>
}
