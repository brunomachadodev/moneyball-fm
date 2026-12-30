import { useEffect, useRef } from 'react'
import type { Controller } from './useProject'
import s from './App.module.css'

export function ProjectTools({ c,open }: { c:Controller;open:()=>void }) {
  const verify=useRef<HTMLInputElement>(null)
  const draft=c.draft
  return <>
    <section className={s.panel} aria-label="Project files">
      <h2>Local project · {draft ? 'Unsaved review draft' : c.status}</h2>
      <p>Anyone with the file can read your player data and notes. A checksum detects changes but cannot prove authorship. Choose a non-synced folder for privacy.</p>
      <div className={s.actions}>
        {(['Save','Save as','Download'] as const).map(action=><button key={action} disabled={c.busy||c.preview} onClick={()=>c.save(action)}>{action}</button>)}
        <button disabled={c.busy||c.preview} onClick={open}>Open project</button>
        {'showOpenFilePicker' in window && <button disabled={c.busy||c.preview} onClick={c.openDirect}>Open for editing</button>}
        <button disabled={c.busy} onClick={()=>verify.current?.click()}>Verify copy</button>
        <input hidden ref={verify} type="file" accept=".moneyball.json" onChange={e=>{
          c.read(e.target.files?.[0],true);e.target.value=''
        }}/>
      </div>
      {c.preview && <p>Apply or cancel the filter preview before saving or switching files.</p>}
      <p>Save before closing. A forced close can lose changes. Save as requires a new file.</p>
    </section>
  </>
}

export function ReviewPage({c}:{c:Controller}) {
  const p=c.p!
  const selected=p.workspace.navigation.reviewPlayerId
  const rows=c.market!.rows.filter(r=>r.resolution==='representative')
  const row=rows.find(r=>r.playerId===selected)
  const note=p.reviews.find(r=>r.playerId===selected)?.note ?? ''
  const name=String(row?.context.displayName?.raw ?? '')
  const draft=c.draft
  const review=p.reviews.find(r=>r.playerId===selected)
  const decision=draft ? draft.decision : review?.decision??null
  const update=(text:string,choice:typeof decision)=>{
    if(selected) c.setDraft({playerId:selected,text,decision:choice})
  }
  const list=p.workspace.navigation.view==='shortlist' && !selected
  return <>
    {list && <>
      <h1>Shortlist</h1>
      {!p.reviews.some(r=>r.shortlisted) && <p>No bookmarks yet. Open a player in Discover to add one.</p>}
      <div className={s.actions}>
        <button onClick={()=>c.navigate('discover')}>Go to Discover</button>
        {rows.map(r=>{
          const saved=p.reviews.find(v=>v.playerId===r.playerId)
          return saved?.shortlisted && <button key={r.id} onClick={()=>c.select(r.playerId!)}>
            {r.context.displayName?.raw} · {saved.decision ?? 'To review'}
          </button>
        })}
      </div>
    </>}
    {row && selected && <>
      <button className={s.link} disabled={!!draft} onClick={()=>c.navigate(p.workspace.navigation.returnView==='explorer'?'explorer':p.workspace.navigation.returnView==='discover'?'discover':'shortlist')}>
        ← Back to {p.workspace.navigation.returnView==='explorer'?'Explorer':p.workspace.navigation.returnView==='discover'?'Discover':'Shortlist'}
      </button>
      <h1>{name}</h1>
      <p>{row.context.club?.raw} · {String(row.performance.minutes?.value ?? 'Unknown')} minutes · {String(row.performance.nonPenaltyExpectedGoals?.value ?? 'Unknown')} expected goals excluding penalties</p>
      {p.corrections.filter(v=>v.sourceId===p.market.id && v.rowId===row.id).map(v=>
        <p key={v.id}>Corrected {p.market.columns.find(col=>col.field===v.field)?.label} · {v.reason} · {v.source} · {v.recordedAt}</p>)}
      <button className={s.link} disabled={!!draft} onClick={()=>c.bookmark(selected)}>{review?.shortlisted?'Remove bookmark':'Add bookmark'}</button>
    </>}
    <section className={s.panel} aria-label="Player review">
      {selected && <h2>My notes</h2>}
      <label>Inspect player<select disabled={!!draft||c.preview} value={selected??''} onChange={e=>c.select(e.target.value)}>
        <option value="">Choose a player</option>
        {rows.map(r=><option key={r.id} value={r.playerId!}>{r.context.displayName?.raw} · {r.context.club?.raw} · Row {r.recordNumber}</option>)}
      </select></label>
      {row && selected && <>
        <label>Decision for {name}<select value={decision??''} onChange={e=>update(draft?.text??note,(e.target.value||null) as typeof decision)}>
          <option value="">To review</option><option value="scout">Scout</option><option value="watch">Watch</option><option value="pass">Pass</option>
        </select></label>
        <label>Note for {name}<textarea rows={3} value={draft?.text ?? note} onChange={e=>update(e.target.value,decision)}/></label>
        {c.invalidDraft && <p role="alert">Remove invalid Unicode before applying.</p>}
        {draft && <p>Apply or discard this draft before switching players.</p>}
        <div className={s.actions}>
          {draft && <><button disabled={c.invalidDraft} onClick={c.apply}>Apply review</button><button onClick={()=>c.setDraft(undefined)}>Discard draft</button></>}
          {!draft && c.undo?.playerId===selected && <button onClick={c.undoNote}>Undo review</button>}
        </div>
        <p>Decisions stay in this project. Nothing is sent to Football Manager.</p>
        {(!review?.activeAskingPriceId || !review.activeWageRequestId) && <p>Still unverified · {[
          !review?.activeAskingPriceId && 'asking price',!review?.activeWageRequestId && 'requested wage'].filter(Boolean).join(' and ')}</p>}
      </>}
    </section>
  </>
}

export function Prompt({c}:{c:Controller}) {
  const ref=useRef<HTMLDialogElement>(null)
  function close() {c.setPending(undefined);c.setAction(undefined);c.setInspection(undefined)}
  useEffect(()=>{ref.current?.showModal()},[])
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
      <p>{pending.project.project.saveAlias} · {pending.project.market.rowCount} rows</p>
      <p>{c.dirty||c.draft||c.preview?'Unsaved changes and drafts will be discarded.':'The new investigation will replace this session.'}</p>
      <div className={s.actions}>
        <button onClick={()=>c.replace(pending)}>Discard and replace</button>
        {!c.preview && <button onClick={()=>{close();c.save('Save')}}>Save current and stay</button>}
      </div>
    </>}
    <button className={s.secondary} onClick={close}>{p?'Close':'Cancel'}</button>
  </dialog>
}
