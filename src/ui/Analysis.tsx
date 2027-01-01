import { Divisions } from './Divisions'
import { MarketCharts } from './MarketCharts'
import { BudgetStudy } from './BudgetStudy'
import { decimal, Editor, mode, PreviewStatus, FilterLabel, hasFilters } from './FilterEditor'
import { compare } from '../project/comparison'
import type { Terms } from '../analysis/costs'
import { useState, useRef, useEffect, useMemo } from 'react'
import { defaults, discover, type Filters } from '../analysis/discover'
import type { Market } from '../import/market'
import s from './App.module.css'
import { Bookmark, Evidence, price, rate, name, type Results } from './Evidence'
import type { Controller } from './useProject'

function TiedPlayers({card,rows,inspect}:{
  card:Results['cards'][number]; rows:Results['visible']; inspect:(id:string)=>void
}){
  const [open,setOpen]=useState(false)
  const tied=useMemo(()=>open?new Set(card.tied):null,[open,card.tied])
  return <details onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>{card.tied.length} tied · see players</summary>
    <p>{card.reason==='Lowest upper estimate'?'These players share the lowest upper estimate.':'Equal rates share the lead. A lower maximum valuation takes display priority.'}</p>
    {tied && rows.filter(i=>tied.has(i.id)).map(i=><button key={i.id} className={s.link} onClick={()=>inspect(i.row.id)}>{name(i)}</button>)}
  </details>
}

function ResultsView({ result:r, c, recover, editRate, review }: { review:(cap:number)=>void; result:Results; editRate:()=>void; c:Controller; recover?:()=>void }) {
  const [study,setStudy]=useState<'budget'|'charts'>()
  const [selected,inspect]=useState<string>()
  const [list,setList]=useState<'all'|'watch'>()
  const [confirmPair,setConfirm]=useState(false)
  const active=r.inspected.find(i=>i.row.id===selected)
  const cap=r.filters.transferCap
  const capped=cap!==null
  const rows=list==='all'?r.leads:list==='watch'?r.watch:r.visible
  const players=new Map(c.p!.reviews.map(v=>[v.playerId,v]))
  const h=r.counts
  const all=r.visible.length===r.leads.length
  const breakdown=h.fits+(h.fits===1?' range fits':' ranges fit')+' · '+h.overlaps+(h.overlaps===1?' crosses':' cross')+' the budget'
  const pair=c.p!.workspace.comparison
  const [first,second]=r.cards
  const featured=r.cards.map(card=>({card,lead:r.visible.find(item=>item.id===card.id)!}))
  const scale=Math.max(cap??0,...featured.map(({lead})=>lead.price?.highMinor??0))
  const replaces=(pair.leftPlayerId&&pair.leftPlayerId!==first?.id)||(pair.rightPlayerId&&pair.rightPlayerId!==second?.id)
  function openPair(){
    if(first && second)c.edit(compare(c.p!,first.id,second.id,'market'))
  }
  const open=(kind:typeof list)=>setList(kind===list?undefined:kind)
  return <>
    {c.preview && <PreviewStatus text={r.empty??(r.eligible+' eligible, '+r.visible.length+' shown. '+mode(r.filters)+' '+rate(r.threshold)+(capped?', '+h.fits+' fit, '+h.overlaps+' overlap':'')+'.')}/>}
    <div className={s.summary}>
      <div className={s.benchmarks}>
        <div><strong>{r.eligible}</strong> <span>Eligible of {r.inspected.length} imported<small>{r.filters.minimumMinutes}+ minutes</small></span></div>
        <div><strong>{rate(r.median)}</strong><span>Market median<small>Eligible strikers</small></span></div>
        <div><strong>{rate(r.threshold)}</strong><span>{mode(r.filters)}<small>Scoring threshold</small></span></div>
        <div data-preview={c.preview}><strong>{r.visible.length}</strong> <span>
          {all?(r.visible.length===1?'Matching lead':'Matching leads'):'Shown from '+r.leads.length+(r.leads.length===1?' lead':' leads')}
          <small>{c.preview?'Live preview':all?'All leads shown':'After filters'}</small>
        </span></div>
      </div>
      <p className={s.caption}>Median and threshold use expected goals per 90 minutes excluding penalties.</p>
      <div className={s.line}>
        <h2>{r.empty ?? (capped?breakdown:'Featured strikers')}</h2>
        <div className={s.actions}>
          {r.eligible>0 && !c.preview && <button className={s.outline} onClick={()=>setStudy('charts')}>Market charts</button>}
          {!!r.leads.length && !c.preview && <button className={s.outline} onClick={()=>setStudy('budget')}>Test a budget</button>}
          {!!r.visible.length && !c.preview && <button className={s.primary} onClick={()=>c.navigate('explorer',null,'discoverResults')}>Explore {r.visible.length} {r.visible.length===1?'player':'players'} →</button>}
        </div>
      </div>
      {capped && <p className={s.caption}>{r.empty && breakdown+' · '}{h.above} above €{decimal(cap,8)}m{h.unknown>0 && ' · '+h.unknown+' unknown'}{h.unavailable>0 && ' · '+h.unavailable+' unavailable'} · Overlaps {r.filters.includeOverlaps?'included':'excluded'}{scale>0 && r.cards.length>0 && ' · Vertical line marks your budget'}{r.filters.annualWageCap!==null && ' · Budget counts before wage filters'}</p>}
      {r.filters.annualWageCap !== null && <p>Annual cap €{decimal(r.filters.annualWageCap,8)}m · {h.pending} pending wage checks · Unknowns {r.filters.keepUnknownWages?'included':'excluded'}</p>}
      {r.filters.maximumAge !== null && <p>Age up to {r.filters.maximumAge}</p>}
    </div>
    {recover && r.eligible>0 && r.threshold===null && <button id="discover-rate" className={s.outline} onClick={editRate}>Set a fixed rate</button>}
    {recover && r.empty && r.hiddenForWages > 0 && <button className={s.link} onClick={recover}>Include unknown wages</button>}
    <div className={s.cards}>
      {featured.map(({card,lead})=>{
        return <article key={card.id} className={s.lead} data-fee={lead.fee}>
          <div className={s.line}>
            <span className={s.eyebrow}>{card.reason.replace(/lowest upper estimate/i,'Lowest maximum valuation')}</span>
            <Bookmark c={c} id={lead.id} label={name(lead)}/>
          </div>
          <h3><button aria-describedby={'why-'+lead.record} onClick={()=>inspect(lead.row.id)}>{name(lead)}</button></h3>
          <p>{lead.row.context.club?.raw} · {lead.stats.minutes.toLocaleString('en-US')} min</p>
          <div className={s.metric} id={'why-'+lead.record}>
            <strong>{rate(lead.rate*100)}</strong><span>Expected goals per 90<br/>excluding penalties</span>
            <span className={s.sr}>{card.reason.replace(/lowest upper estimate/i,'Lowest maximum valuation')}</span>
          </div>
          <div className={s.price}>Transfer value <strong>{price(lead,true)}</strong></div>
          {cap!==null && scale>0 && lead.price && <div className={s.range} aria-hidden="true">
            <span style={{left:100*lead.price.lowMinor/scale+'%',width:100*(lead.price.highMinor-lead.price.lowMinor)/scale+'%'}}/>
            <i style={{left:100*cap/scale+'%'}}/>
          </div>}
          <div className={s.line}>
            <span className={s.badge}>{lead.fee==='fit'?'✓ Range fits':lead.fee==='overlap'?'◷ Check price':'Check terms'}</span>
            <button className={s.link} aria-description={name(lead)} onClick={()=>inspect(lead.row.id)}>View evidence →</button>
          </div>
          {card.tied.length>1 && <TiedPlayers card={card} rows={r.visible} inspect={inspect}/>}
        </article>
      })}
    </div>
    {r.visible.length>0 && <p className={s.caption}>{r.visible.every(i=>!i.wage.range)?'Incoming wages are unknown for all shown players. ':''}Transfer values are estimates.</p>}
    {confirmPair && first && second && !c.preview && <div className={s.actions}>
      <p>Replace the Explorer selection with these two featured players?</p>
      <button onClick={openPair}>Replace pair</button><button onClick={()=>setConfirm(false)}>Cancel</button>
    </div>}
    <div className={s.routes}>
      {second && <button id="discover-caller" disabled={c.preview} className={s.link}
        onClick={()=>replaces?setConfirm(true):openPair()}>Compare both</button>}
      <button disabled={c.preview} className={s.link} onClick={()=>c.navigate('explorer',null,'imported')}>Inspect {r.inspected.length} imported</button>
      {r.watch.length>0 && <button className={s.link} onClick={()=>open('watch')}>Shorter samples ({r.watch.length})</button>}
      {r.leads.length!==r.visible.length && <button className={s.link} onClick={()=>open('all')}>All {r.leads.length} leads</button>}
    </div>
    {list && <section className={s.panel} aria-label="Player results">
      <div className={s.line}><h2>{list==='watch'?'Shorter samples':list==='all'?'All leads':'Matching players'}</h2><button onClick={()=>setList(undefined)}>Close list</button></div>
      {!rows.length && <p>No players in this group.</p>}
      {rows.map(i=>{
        const saved=players.get(i.row.playerId??'')
        return <div className={s.result} key={i.row.id}>
          <button className={s.link} onClick={()=>inspect(i.row.id)}>{name(i)}</button>
          <span>{i.row.context.club?.raw} · {String(i.row.performance.minutes?.value ?? 'Unknown')} min</span>
          <strong>{i.stats.primary.value===null?'—':rate(i.stats.primary.value*100)}</strong>
          <span>{i.reason??(i.short?(r.filters.minimumMinutes-i.stats.minutes)+' min short':'Lead')}{saved?.shortlisted?' · Bookmarked':''}{saved?.note || saved?.decision?' · Reviewed':''}</span>
        </div>
      })}
    </section>}
    {study==='charts' && !c.preview && <MarketCharts result={r} confirmed={String(c.market!.scope.coverage)==='confirmed'}
      inspect={inspect} close={()=>setStudy(undefined)}/>}
    {study==='budget' && !c.preview && <BudgetStudy result={r} confirmed={String(c.market!.scope.coverage)==='confirmed'}
      inspect={inspect} close={()=>setStudy(undefined)} review={cap=>{setStudy(undefined);review(cap)}}/>}
    {active && <Evidence fromStudy={!!study} c={c} item={active} results={r} close={()=>inspect(undefined)}/>}
  </>
}

export type Controls = { applied:Filters; setApplied:(f:Filters)=>void; terms:Terms; onEdit:(editing:boolean)=>void }
export function Analysis({ c, market, divisions, applied, setApplied, terms, onEdit }: Controls & { c:Controller; market:Market; divisions:string[] }) {
  const [seed,setSeed]=useState(applied)
  const [previous,setPrevious] = useState<Filters>()
  const [editor,edit] = useState<'budget'|'filters'|'rate'>()
  const editing=!!editor
  const filtersButton=useRef<HTMLButtonElement>(null)
  const returnTo=useRef<string>('')
  useEffect(()=>{
    if(!editing && returnTo.current){
      const target=document.getElementById(returnTo.current)
      ;(target??filtersButton.current)?.focus()
      returnTo.current=''
    }
  },[editing])
  function open(control:'budget'|'filters'|'rate',initial=applied) {
    returnTo.current='discover-'+control
    setSeed(initial)
    setDraft(initial)
    edit(control)
    onEdit(true)
  }
  function close(){edit(undefined);onEdit(false)}
  const [draft,setDraft] = useState<Filters | null>(null)
  function commit(next:Filters) { setPrevious(applied); setApplied(next); close() }
  const filters = editing ? draft : applied
  const result=useMemo(()=>filters && discover(market,filters,terms),[market,filters,terms])
  return <section aria-label="Striker analysis">
    <div className={s.heading}>
      <h1>Market discovery</h1>
      {!editing && <button id="discover-budget" className={s.outline} onClick={()=>open('budget')}>
        Transfer budget · {applied.transferCap===null?'Any':'€'+decimal(applied.transferCap,8)+'m'} ▾
      </button>}
    {editing ? <Editor focusRate={editor==='rate'} focusBudget={editor==='budget'} initial={seed} divisions={divisions} preview={setDraft}
      apply={() => draft && commit(draft)} cancel={close}/>
      : <div className={s.toolbar}>
        {divisions.length>1 && applied.division && <button className={s.link} onClick={()=>commit({...applied,division:null})}>← All divisions</button>}
        <button id="discover-filters" ref={filtersButton} onClick={()=>open('filters')}><FilterLabel/></button>
        {previous && <button onClick={() => { setApplied(previous); setPrevious(undefined) }}>Undo filters</button>}
        {(applied.transferCap!==null||applied.annualWageCap!==null) && <button onClick={()=>commit({...applied,transferCap:null,annualWageCap:null})}>Clear budget</button>}
        {hasFilters(market,applied) && <button onClick={() => commit(defaults(market))}>Reset filters</button>}
      </div>}
    </div>
    {result?.divisions.length ? <Divisions r={result} c={c} choose={division=>commit({...applied,division})}/>
      :result ? <ResultsView c={c} editRate={()=>open('rate')} result={result} review={cap=>open('budget',{...applied,transferCap:cap})} recover={editing ? undefined : () => commit({...applied, keepUnknownWages:true})}/> :
      <p role="alert">Enter nonnegative values. Use whole minutes and ages, up to ten whole digits and four decimals for rates and eight for millions.</p>}
  </section>
}
