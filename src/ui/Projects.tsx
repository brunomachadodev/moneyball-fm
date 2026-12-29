import { useEffect, useRef } from 'react'
import type { Controller } from './useProject'
import s from './App.module.css'

export function ProjectTools({ c,open }: { c:Controller;open:()=>void }) {
  const verify=useRef<HTMLInputElement>(null)
  const p=c.p!
  const selected=p.workspace.navigation.reviewPlayerId
  const rows=p.market.rows.filter(r=>r.resolution==='representative')
  const row=rows.find(r=>r.playerId===selected)
  const note=p.reviews.find(r=>r.playerId===selected)?.note ?? ''
  const name=String(row?.context.displayName?.raw ?? '')
  const draft=c.draft
  return <>
    <section className={s.panel} aria-label="Project files">
      <h2>Local project · {c.status}</h2>
      <p>Files include player data and private notes in readable text. The checksum checks for changes. It does not encrypt files or prove who wrote them. Choose a non-synced folder for privacy.</p>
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
    <section className={s.panel} aria-label="Player review">
      <h2>My notes</h2>
      <label>Inspect player<select disabled={!!draft} value={selected??''} onChange={e=>c.select(e.target.value)}>
        <option value="">Choose a player</option>
        {rows.map(r=><option key={r.id} value={r.playerId!}>{r.context.displayName?.raw} · {r.context.club?.raw} · Row {r.recordNumber}</option>)}
      </select></label>
      {row && selected && <>
        <p>{row.performance.minutes?.raw} minutes · {row.performance.nonPenaltyExpectedGoals?.raw || '—'} expected goals excluding penalties</p>
        <label>Note for {name}<textarea rows={3} value={draft?.text ?? note}
          onChange={e=>c.setDraft({playerId:selected,text:e.target.value})}/></label>
        {c.invalidDraft && <p role="alert">Remove invalid Unicode before applying.</p>}
        {draft && <p>Apply or discard this draft before switching players.</p>}
        <div className={s.actions}>
          {draft && <><button disabled={c.invalidDraft} onClick={c.apply}>Apply note</button><button onClick={()=>c.setDraft(undefined)}>Discard draft</button></>}
          {!draft && c.undo?.playerId===selected && <button onClick={c.undoNote}>Undo note</button>}
        </div>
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
      <h2 id="confirm-title">A note is still a draft</h2>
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
