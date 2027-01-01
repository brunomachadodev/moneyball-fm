import { useEffect, useMemo, useRef, useState } from 'react'
import { defaults, discover, type Filters } from '../analysis/discover'
import { compare } from '../project/comparison'
import { SquadButton } from './Comparison'
import { terms, toggleSlot, workspace } from '../project/model'
import { summarize } from '../import/market'
import { decimal, Editor, mode, PreviewStatus, FilterLabel, hasFilters } from './FilterEditor'
import { Evidence, name, rate, useModal } from './Evidence'
import { ExplorerTable, matching, sorted, sortLabel, type Item, type Settings } from './ExplorerTable'
import type { Controller } from './useProject'
import s from './App.module.css'

const size=50
function Replace({candidate,pair,choose}:{candidate:string;pair:string[];choose:(slot?:number)=>void}){
  const ref=useModal()
  return <dialog ref={ref} aria-labelledby="replace" onCancel={()=>choose()}>
    <h2 id="replace">Make room for {candidate}</h2>
    <div className={s.actions}><button onClick={()=>choose()}>Cancel</button>{pair.map((i,k)=><button key={k} onClick={()=>choose(k)}>Replace {k+1} · {i}</button>)}
    </div>
  </dialog>
}

export function Explorer({c}:{c:Controller}){
  const p=c.p!, market=c.market!, w=p.workspace
  const {explorer:saved,navigation:nav,comparison}=w
  const {onEdit,applied}=c.controls!
  const e:Settings=saved.entryScope?{...saved,search:'',maximumAge:null,keepUnknownWages:true,
    includeOverlaps:w.discover.includeOverlaps,rowScope:saved.entryScope==='imported'?'imported':'results'}:saved
  const [draft,preview]=useState<Filters|null>()
  const [previous,undo]=useState<typeof w>()
  const [active,inspect]=useState<Item>()
  const [candidate,replace]=useState<Item>()
  const editing=draft!==undefined
  const filters={...applied,maximumAge:e.maximumAge,keepUnknownWages:e.keepUnknownWages,includeOverlaps:e.includeOverlaps}
  const f=draft??filters
  const r=useMemo(()=>discover(market,f,terms(p)),[market,p.quotes,p.reviews,f.division,f.minimumMinutes,
    f.fixedMinimum,f.transferCap,f.annualWageCap,f.includeOverlaps,f.maximumAge,f.keepUnknownWages])
  const divisions=useMemo(()=>summarize(market).divisions,[market])
  const ambiguous=useMemo(()=>{
    const seen=new Set<string>(),duplicates=new Set<string>()
    for(const row of market.rows){
      const key=String(row.context.displayName?.value??'Unknown').normalize().toLowerCase()
      if(seen.has(key)) duplicates.add(key)
      seen.add(key)
    }
    return duplicates
  },[market])
  const identity=(i:Item)=>ambiguous.has(name(i).normalize().toLowerCase())
    ?name(i)+' · '+(i.row.context.club?.raw||'Unknown club')+' · Row '+i.row.recordNumber:name(i)
  const matches=matching(r,e)
  const rows=editing?matches:sorted(matches,e)
  const hasWages=rows.some(i=>i.wage.range)
  const filterButton=useRef<HTMLButtonElement>(null)
  const anchor=nav.rowAnchorId
  const index=anchor?rows.findIndex(i=>i.row.id===anchor):0
  const start=Math.floor(Math.max(0,index)/size)*size
  const heading=useRef<HTMLHeadingElement>(null)
  useEffect(()=>{
    if(!anchor)return
    const target=Array.from(document.querySelectorAll<HTMLElement>('[data-row]')).find(el=>el.dataset.row===anchor)
    ;(target??heading.current)?.focus()
  },[])
  const pair=[comparison.leftPlayerId,comparison.rightPlayerId]
  const selected=pair.map(id=>id?r.inspected.find(i=>i.row.playerId===id&&i.row.resolution==='representative'):undefined)
  function update(changes:Partial<typeof w>,rowAnchorId=anchor){
    c.edit({...p,workspace:{...w,...changes,navigation:{...nav,rowAnchorId}}})
  }
  function local(changes:Partial<Settings>){
    update({explorer:{...e,entryScope:null,...changes}},null)
  }
  function finish(){
    preview(undefined);onEdit(false)
    requestAnimationFrame(()=>filterButton.current?.focus())
  }
  function commit(next:Filters){
    const {budget,benchmark}=workspace(next)
    undo(w)
    update({benchmark,budget,explorer:{...e,entryScope:null,rowScope:'results',maximumAge:next.maximumAge,
      keepUnknownWages:next.keepUnknownWages,includeOverlaps:next.includeOverlaps}},null)
    finish()
  }
  function pick(i:Item,slot:number){
    const next=toggleSlot(comparison,slot,i.row.playerId!)
    update({comparison:next},pair[slot]===i.row.playerId?anchor:i.row.id)
    replace(undefined)
  }
  function toggle(i:Item){
    const slot=pair.includes(i.row.playerId)?pair.indexOf(i.row.playerId):pair.indexOf(null)
    if(slot<0) replace(i)
    else pick(i,slot)
  }
  const count=e.rowScope==='results'?rows.length:matching(r,{...e,rowScope:'results'}).length
  const label=count+' '+(count===1?'player':'players')
  const direction=e.sortDirection==='ascending'?'descending':'ascending'
  return <>
    <div className={s.heading}>
      <h1 ref={heading} tabIndex={-1}>Market explorer</h1>
      {!editing && <button className={s.link} onClick={()=>c.navigate('discover')}>← Back to Discover</button>}
    {editing ? <Editor initial={filters} divisions={divisions} preview={preview} count={draft?count:null}
      apply={()=>draft && commit(draft)} cancel={finish}/> :
      <div className={s.toolbar}>
        <button ref={filterButton} onClick={()=>{preview(filters);onEdit(true)}}><FilterLabel/></button>
        {previous && <button onClick={()=>{
          update({benchmark:previous.benchmark,budget:previous.budget,explorer:{...saved,
            search:previous.explorer.entryScope?previous.explorer.search:saved.search,
            maximumAge:previous.explorer.maximumAge,keepUnknownWages:previous.explorer.keepUnknownWages,
            includeOverlaps:previous.explorer.includeOverlaps,entryScope:previous.explorer.entryScope,rowScope:previous.explorer.rowScope}})
          undo(undefined)
        }}>Undo filters</button>}
        {(f.transferCap!==null||f.annualWageCap!==null) && <button onClick={()=>commit({...filters,transferCap:null,annualWageCap:null})}>Clear budget</button>}
        {hasFilters(market,filters) && <button onClick={()=>commit(defaults(market))}>Reset filters</button>}

      </div>}
    </div>
    {draft===null?<p role="alert">Check filter values. Use nonnegative numbers and whole minutes and ages.</p>:
    <div className={s.context}>
      {editing && <PreviewStatus text={r.empty??(r.eligible+' eligible, '+label+' matching. '+mode(f)+' '+rate(r.threshold)+'.')}/>}
      <strong>{editing?'Preview · ':''}{f.minimumMinutes}+ minutes · {r.eligible} eligible · {r.leads.length} leads · {label} matching</strong>
      <p>{r.divisions.length?(f.fixedMinimum===null?'Top quarter by division':'Fixed minimum '+rate(f.fixedMinimum)):mode(f)+' '+rate(r.threshold)+' · Median '+rate(r.median)}
        {f.transferCap!==null && ' · €'+decimal(f.transferCap,8)+'m · '+r.counts.fits+' fit · '+r.counts.overlaps+' cross the budget'+(f.maximumAge!==null||f.annualWageCap!==null?' before age and wage filters':'')+' · Overlaps '+(f.includeOverlaps?'included':'excluded')}
        {f.maximumAge!==null && ' · Age up to '+f.maximumAge}
        {f.annualWageCap!==null && ' · €'+decimal(f.annualWageCap,8)+'m/year · '+r.counts.pending+' pending wage checks'}
        {!f.keepUnknownWages && ' · Unknown wages excluded'}
      </p>
      {r.empty && <p>{r.empty}</p>}
      {!editing && r.hiddenForWages>0 && <button className={s.link} onClick={()=>commit({...filters,keepUnknownWages:true})}>Include unknown wages</button>}
    </div>}
    {editing && e.search && <p>Search active · {e.search}</p>}
    {!editing && <>
      {saved.entryScope && <p className={s.caption}>From Discover · Changing search, rows or filters replaces your previous view. <button className={s.link} onClick={()=>c.navigate('explorer')}>Resume previous Explorer</button></p>}
      <div className={s.controls}>
        <label>Search players or clubs<input type="search" placeholder="Player, club, division or country" value={e.search} onChange={event=>local({search:event.target.value})}/></label>
        <label>Rows<select value={e.rowScope} onChange={event=>local({rowScope:event.target.value as Settings['rowScope']})}>
          <option value="results">Matching leads</option><option value="eligible">All eligible</option><option value="imported">All imported</option>
        </select></label>
        <label>Columns<select value={e.preset} onChange={event=>update({explorer:{...saved,preset:event.target.value as Settings['preset']}})}>
          <option value="compact">Compact</option><option value="shooting">Shooting</option><option value="financials">Financials</option>
        </select></label>
        <label>Sort valuation by<select value={e.sortEndpoint??'upper'} onChange={event=>update({explorer:{...saved,sortField:'transferValue',sortEndpoint:event.target.value as Settings['sortEndpoint']}})}>
          <option value="upper">Highest estimate</option><option value="lower">Lowest estimate</option>
        </select></label>
      </div>
      {e.rowScope!=='results' && <p>Inspecting {e.rowScope==='eligible'?'all eligible players':'all imported rows'} regardless of result filters. Applying filters returns to matching leads.</p>}
      {e.search && <button className={s.link} onClick={()=>local({search:''})}>Clear search</button>}
      {index<0 && <p role="status">Saved row outside this view. Returned to Market explorer.</p>}
      {pair.some(Boolean) && <section className={s.tray} aria-label="Selected pair" aria-live="polite">
        {selected.map((i,k)=><div key={k}>
          <strong>{k+1} · {i?identity(i):'Choose a player'}</strong>
          {i && <>
            {!rows.some(v=>v.row.id===i.row.id) && <span>Outside filters · {i.reason??'Search or row scope'}</span>}
            <button className={s.link} aria-label={'Reveal '+identity(i)} onClick={()=>inspect(i)}>Reveal</button>
            <button className={s.link} aria-label={'Remove '+identity(i)} onClick={()=>pick(i,k)}>Remove</button>
          </>}
        </div>)}
        {pair[0] && <div className={s.actions}>
          {pair[1] && <button id="pair-caller" onClick={()=>c.edit(compare(p,pair[0]!,pair[1]!,'market'))}>Compare players</button>}
          {!pair[1] && <SquadButton c={c}/>}
        </div>}
      </section>}
      <div className={s.line}>
        <strong role="status">{rows.length?start+1+'–'+Math.min(start+size,rows.length)+' of '+rows.length:'No matching rows'} · {sortLabel(e)}</strong>
        {rows.length>size && <div className={s.actions}>
          <button disabled={!start} onClick={()=>update({},rows[start-size]!.row.id)}>Previous page</button>
          <button disabled={start+size>=rows.length} onClick={()=>update({},rows[start+size]!.row.id)}>Next page</button>
        </div>}
      </div>
      {!!rows.length && <ExplorerTable identity={identity} hasWages={hasWages} key={start} rows={rows.slice(start,start+size)} e={e} slots={pair} toggle={toggle}
        bookmarks={new Set(p.reviews.filter(v=>v.shortlisted).map(v=>v.playerId))}
        inspect={i=>{update({},i.row.id);inspect(i)}}
        sort={field=>update({explorer:{...saved,sortField:field,sortDirection:field===e.sortField?direction:'ascending'}})}/>}
      <p id="units" className={s.caption}>Expected goals per 90 exclude penalties. {e.preset==='shooting'?'Expected goals per shot may include penalties.':'Transfer values are estimates.'} — means missing or unusable.</p>
      {e.preset==='financials' && !!rows.length && !hasWages && <p className={s.caption}>Incoming wages unknown for all shown players. Current pay is annual.</p>}
      {active && <Evidence c={c} item={active} results={r} close={()=>inspect(undefined)}/>}
      {candidate && <Replace candidate={identity(candidate)} pair={selected.map(i=>identity(i!))} choose={slot=>slot===undefined?replace(undefined):pick(candidate,slot)}/>}
    </>}
  </>
}
