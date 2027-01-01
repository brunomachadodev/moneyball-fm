import { History } from './History'
import { Pair } from './Pair'
import { useProject } from './useProject'
import { Comparison } from './Comparison'
import { Explorer } from './Explorer'
import { Scope } from './Evidence'
import { FileContext, ProjectTools, ReviewPage, Prompt } from './Projects'
import { useMarket } from './useMarket'
import { Review, Workspace } from './Market'
import { useEffect, useRef, useState } from 'react'
import { Start, sampleFile, sampleName } from './Start'
import { desktop, monitorShell, type Availability } from '../device/offline'
import styles from './App.module.css'

export function App() {
  const [availability, setAvailability] = useState<Availability>('Checking offline access')
  const c = useProject()
  const {market:active} = c
  const [pair,setPair]=useState(false)
  const [history,showHistory]=useState(false)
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

  const { stage, start, cancel, accept } = useMarket((m,practice)=>c.publish(m,practice?sampleName:undefined))
  const practiceTrigger=useRef(false)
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
    else if(practiceTrigger.current){document.getElementById('practice')?.focus();practiceTrigger.current=false}
    else if (market.current?.dataset.used) choose.current?.focus()
  }, [stage, c.session?.key, reviewing, exploring, comparing, nav?.reviewPlayerId])

  useEffect(()=>{
    if(!c.preview && c.message==='Apply or cancel the preview before saving or opening a project.')c.report('')
  },[c.preview,c.message])
  useEffect(()=>{
    function shortcut(event:KeyboardEvent){
      if(!(event.ctrlKey||event.metaKey)||event.altKey)return
      const key=event.key.toLowerCase()
      if(key!=='s'&&(key!=='o'||event.shiftKey))return
      event.preventDefault()
      if(event.repeat||stage||c.busy||document.querySelector('dialog[open]'))return
      if(c.preview){c.report('Apply or cancel the preview before saving or opening a project.');return}
      document.getElementById('project-tools')?.hidePopover()
      if(key==='o')project.current?.click()
      else if(live)void c.save(event.shiftKey?'Save as':'Save')
    }
    window.addEventListener('keydown',shortcut)
    return ()=>window.removeEventListener('keydown',shortcut)
  })
  return <>
    <header className={styles.header} data-home={initial}>
      <div className={styles.brand}>
        <svg width="46" height="24" viewBox="0 0 46 24" aria-hidden="true">
          <path d="M3 23a20 20 0 0 1 40 0" fill="none" stroke="currentColor" strokeWidth="6"/>
          <path d="M23 5v7M10 10l5 5m21-5-5 5" stroke="currentColor" strokeWidth="3"/>
        </svg>
        Moneyball
      </div>
      {!initial && <nav aria-label="Workspace">
        {live ? <button aria-current={section==='discover'?'page':undefined} disabled={!!c.draft||c.preview} onClick={()=>c.navigate('discover')}>Discover</button> : <span aria-current="page">Discover</span>}
        <button aria-current={section==='explorer'?'page':undefined} disabled={!live||!!c.draft||c.preview} onClick={()=>c.navigate('explorer')}>Explorer</button>
        <button aria-current={section==='shortlist'?'page':undefined} disabled={!live||!!c.draft||c.preview}
          onClick={()=>c.navigate('shortlist')}>Shortlist{live?' ('+c.p!.reviews.filter(r=>r.shortlisted).length+')':''}</button>
      </nav>}
      {live ? <div className={styles.status}>
        <ProjectTools c={c} pair={()=>setPair(true)} open={()=>project.current?.click()} csv={()=>market.current?.click()}/>
      </div> : <span role="status" className={styles.status}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="4" y="4" width="16" height="13" rx="1"/><path d="M4 17l-2 3h20l-2-3"/>
        </svg>
        {desktop?'Desktop · Ready offline':availability}
      </span>}
    </header>
    <main data-close={c.saving?'writing':c.dirty||c.draft||c.preview?'unsaved':'clean'} ref={main} tabIndex={-1} className={initial ? undefined : styles.review}>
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
      {pair && <Pair close={()=>setPair(false)}/>}
      {initial ? <Start pair={()=>setPair(true)} choose={choose} busy={c.busy}
        csv={()=>market.current?.click()} open={()=>project.current?.click()} edit={c.openDirect}
        practice={()=>{practiceTrigger.current=true;start([sampleFile()],true)}}
        drop={files=>{
          if(files.length===1 && files[0]?.name.toLowerCase().endsWith('.json'))void c.read(files[0])
          else start(files)
        }}/> : <>
        {stage && !(typeof stage==='object' && 'practice' in stage && stage.practice) && <p className={styles.eyebrow}>Market discovery</p>}
        {stage && active && <p>Current market · {active.rowCount} rows · unchanged until confirmed</p>}
        {typeof stage === 'string' ? <h1 role="status">{stage === 'reading' ? 'Reading CSV…' : 'Opening market…'}</h1>
          : stage && 'error' in stage ? <><h1>Check your export</h1><p role="alert">{stage.error}</p></>
          : stage ? <Review key={stage.id} meta={stage} active={active} accept={accept}/>
          : null}
        {active && <div hidden={!!stage} key={c.session!.key}>
          <FileContext c={c}/>
          {c.p!.project.saveAlias===sampleName && <p className={styles.practice}>Practice market · Fictional players. Choose Test a budget and try €15m, then compare two players. <button className={styles.link} disabled={c.busy||c.preview} onClick={()=>market.current?.click()}>Use my CSV</button></p>}
          <div className={styles.line}>
            <span className={styles.eyebrow}>{active.scope.ownClub || 'Central strikers'}　/　{c.controls!.applied.division??'Select division'}</span>
            <div className={styles.toolbar}>
            <button disabled={c.busy||c.preview||!!c.draft} onClick={()=>showHistory(true)}>History{c.p!.history?' ('+c.p!.history.snapshots.length+')':''}</button>
            <button className={String(active.scope.coverage)==='confirmed'?styles.link:styles.scope}
              disabled={c.preview||!!c.draft} onClick={()=>setScope(true)}>
              {String(active.scope.coverage)==='confirmed'?'Match coverage confirmed':'◷ Match coverage unconfirmed'} · Review scope
            </button>
            </div>
          </div>
          {history && <History c={c} close={()=>showHistory(false)}/>}
          {active.partialAccepted && <p className={styles.warning}>Partial export · {active.rowCount} of {active.expectedCount} expected · Rankings reflect the imported sample.</p>}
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
