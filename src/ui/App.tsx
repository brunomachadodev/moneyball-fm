import { useProject } from './useProject'
import { Comparison } from './Comparison'
import { Explorer } from './Explorer'
import { Scope } from './Evidence'
import { FileContext, ProjectTools, ReviewPage, Prompt } from './Projects'
import { useMarket } from './useMarket'
import { Review, Workspace } from './Market'
import { useEffect, useRef, useState } from 'react'
import { monitorShell, type Availability } from '../device/offline'
import styles from './App.module.css'

export function App() {
  const [availability, setAvailability] = useState<Availability>('Checking offline access')
  const c = useProject()
  const {market:active} = c
  const [scope,setScope]=useState(false)
  const nav=c.p?.workspace.navigation
  const comparing=nav?.view==='comparison'
  const exploring=nav?.view==='explorer'
  const reviewing=!!nav?.reviewPlayerId || nav?.view==='shortlist'

  const current=nav?.returnView && nav.reviewPlayerId ? nav.returnView : nav?.view
  const section=current==='comparison'?c.p?.workspace.comparison.origin:current
  const market = useRef<HTMLInputElement>(null)
  const project = useRef<HTMLInputElement>(null)
  useEffect(() => monitorShell(setAvailability), [])

  const { stage, start, cancel, accept } = useMarket(c.publish)
  const choose = useRef<HTMLButtonElement>(null)
  const main = useRef<HTMLElement>(null)
  const live=!!active && !stage
  const initial = !active && !stage
  useEffect(() => {
    if(c.returnFocus.current && !stage){
      const target=document.getElementById(c.returnFocus.current)
      c.returnFocus.current=null
      if(target && !target.matches(':disabled')){target.focus();return}
      if(nav?.view==='shortlist'&&!nav.reviewPlayerId){
        document.getElementById('filter-'+nav.shortlistFilter)?.focus()
        c.report('The player left this filter. Returned to the shortlist filter.')
        return
      }
    }
    if (exploring && !stage && nav?.rowAnchorId) return
    if (stage || active) { main.current?.focus({preventScroll:true}); window.scrollTo(0,0) }
    else if (market.current?.dataset.used) choose.current?.focus()
  }, [stage, c.session?.key, reviewing, exploring, comparing, nav?.reviewPlayerId])

  return <>
    <header className={styles.header}>
      <div className={styles.brand}>
        <svg width="46" height="24" viewBox="0 0 46 24" aria-hidden="true">
          <path d="M3 23a20 20 0 0 1 40 0" fill="none" stroke="currentColor" strokeWidth="6"/>
          <path d="M23 5v7M10 10l5 5m21-5-5 5" stroke="currentColor" strokeWidth="3"/>
        </svg>
        Moneyball
      </div>
      <nav aria-label="Workspace">
        {live ? <button aria-current={section==='discover'?'page':undefined} disabled={!!c.draft||c.preview} onClick={()=>c.navigate('discover')}>Discover</button> : <span aria-current="page">Discover</span>}
        <button aria-current={section==='explorer'?'page':undefined} disabled={!live||!!c.draft||c.preview} onClick={()=>c.navigate('explorer')}>Explorer</button>
        <button aria-current={section==='shortlist'?'page':undefined} disabled={!live||!!c.draft||c.preview}
          onClick={()=>c.navigate('shortlist')}>Shortlist{live?' ('+c.p!.reviews.filter(r=>r.shortlisted).length+')':''}</button>
      </nav>
      {live ? <div className={styles.status}>
        <ProjectTools c={c} open={()=>project.current?.click()} csv={()=>market.current?.click()}/>
      </div> : <span role="status" className={styles.status}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="4" y="4" width="16" height="13" rx="1"/><path d="M4 17l-2 3h20l-2-3"/>
        </svg>
        {availability}
      </span>}
    </header>
    <main ref={main} tabIndex={-1} className={initial ? undefined : styles.review}>
      <input hidden type="file" accept=".csv" ref={market} onChange={e => {
        e.target.dataset.used = 'yes'
        if(!c.busy && !c.preview) start(e.target.files)
        e.target.value = ''
      }}/>
      <input hidden type="file" accept=".json" ref={project} onChange={e => {
        c.read(e.target.files?.[0]); e.target.value = ''
      }}/>
      {availability==='Offline access unavailable' && import.meta.env.PROD && <p className={styles.warning}>
        Save any changes to a file before closing. Reconnect and reopen this site to restore offline access.
      </p>}
      <p className={styles.feedback} role="status">{c.reading?'Validating project…':c.saving?'Writing project…':c.message}</p>
      {(c.pending || c.action || c.inspection) && <Prompt key={c.action??(c.inspection?'inspect':'open')} c={c}/>}
      {initial ? <>
      <p className={styles.eyebrow}>Market discovery</p>
      <h1>Start with your player search</h1>
      <p className={styles.intro}>Choose a Football Manager CSV to review your market.</p>
      <section aria-labelledby="drop-title" className={styles.drop}
        onDragOver={event => event.preventDefault()}
        onDrop={event => { event.preventDefault(); if(!c.busy) start(event.dataTransfer.files) }}>
        <svg aria-hidden="true" width="52" height="58" viewBox="0 0 48 56" stroke="currentColor" fill="none" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M28 3H9a4 4 0 0 0-4 4v42a4 4 0 0 0 4 4h30a4 4 0 0 0 4-4V18L28 3v15h15M24 43V26m-8 8 8-8 8 8"/>
        </svg>
        <h2 id="drop-title">Drop your Player Search CSV here</h2>
        <button disabled={c.busy} ref={choose} className={styles.primary} onClick={() => market.current?.click()}>Choose CSV</button>
        <p>Using FM27 Exporter? Hover over the player list and press F8.</p>
      </section>
      <div className={styles.resume}>
      <button disabled={c.busy} aria-description="Work on a copy" className={styles.secondary} onClick={() => project.current?.click()}>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <path d="M2 19V5q0-2 2-2h5l3 3h8q2 0 2 2v11q0 2-2 2H4q-2 0-2-2ZM2 10h20"/>
        </svg>
        Choose saved project <small aria-hidden="true">Work on a copy</small>
      </button>
      {'showOpenFilePicker' in window && <button disabled={c.busy} aria-description="Save to the original" className={styles.secondary} onClick={c.openDirect}>
        <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2"><path d="M13 5H4v15h15v-9M10 14l1-4 8-8 3 3-8 8z"/></svg>
        Open for editing <small aria-hidden="true">Save to the original</small></button>}
      </div>
      <p role="status" className={styles.notice}>Files stay on this device.</p>
      <details className={styles.help}><summary>Which FM view?</summary>In Player Search include Player, Club, Position, Division, Minutes and Non Penalty Expected Goals. Check the selection and row count before exporting.</details>
      </> : <>
        {stage && <p className={styles.eyebrow}>Market discovery</p>}
        {stage && active && <p>Current market · {active.rowCount} rows · unchanged until confirmed</p>}
        {typeof stage === 'string' ? <h1 role="status">{stage === 'reading' ? 'Reading CSV…' : 'Opening market…'}</h1>
          : stage && 'error' in stage ? <><h1>Check your export</h1><p role="alert">{stage.error}</p></>
          : stage ? <Review key={stage.id} meta={stage} active={active} accept={accept}/>
          : null}
        {active && <div hidden={!!stage} key={c.session!.key}>
          <FileContext c={c}/>
          <div className={styles.line}>
            <span className={styles.eyebrow}>{active.scope.ownClub || 'Central strikers'}　/　{c.controls!.applied.division??'Select division'}</span>
            <button className={String(active.scope.coverage)==='confirmed'?styles.link:styles.scope}
              disabled={c.preview||!!c.draft} onClick={()=>setScope(true)}>
              {String(active.scope.coverage)==='confirmed'?'Match coverage confirmed':'◷ Match coverage unconfirmed'} · Review scope
            </button>
          </div>
          {active.partialAccepted && <p className={styles.warning}>Partial export · {active.rowCount} of {active.expectedCount} expected</p>}
          {scope && <Scope c={c} close={()=>setScope(false)}/>}
          {comparing ? <Comparison c={c}/> : exploring ? <Explorer c={c}/> : <>
            {!reviewing && <Workspace c={c}/>}
            {reviewing && <ReviewPage c={c}/>}
          </>}
          <p className={styles.sr}>Market imported</p>
          <footer className={styles.foot}><span>{availability}</span><span>Files stay on this device · Save before closing</span></footer>
        </div>}
        {stage && <div className={styles.actions}>
          <button onClick={cancel}>Cancel</button>
          <button onClick={() => market.current?.click()} disabled={c.busy||c.preview}>Choose another file</button>
        </div>}
        {stage && <details><summary>Which FM view?</summary>Open Player Search and include Player, Club, Position, Division, Minutes and Non Penalty Expected Goals. Check the selection and row count, then export with F8.</details>}
      </>}
    </main>
  </>
}
