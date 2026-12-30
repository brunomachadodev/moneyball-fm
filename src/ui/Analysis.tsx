import { compare } from '../project/comparison'
import type { Terms } from '../analysis/costs'
import { useState } from 'react'
import { defaults, discover, type Filters } from '../analysis/discover'
import type { Market } from '../import/market'
import s from './App.module.css'
import { Bookmark, Evidence, price, rate, name, type Results } from './Evidence'
import type { Controller } from './useProject'

export function decimal(value:number, digits:number) {
  if (!digits) return String(value)
  const text = String(value).padStart(digits+1,'0')
  return (text.slice(0,-digits) + '.' + text.slice(-digits)).replace(/0+$/, '').replace(/\.$/,'')
}
export const mode = (f:Filters) => f.fixedMinimum === null ? 'Top quarter' : 'Fixed minimum'
const numberFields = [
  ['minimumMinutes','Minimum minutes',0], ['fixedMinimum','Fixed rate · blank for top quarter',4],
  ['transferCap','Transfer cap (€ millions)',8], ['annualWageCap','Annual wage cap (€ millions)',8],
  ['maximumAge','Maximum age',0],
] as const

export function Editor({ count, initial, divisions, preview, cancel, apply }: {
  count?:number|null; initial:Filters; divisions:string[]; preview:(draft:Filters | null) => void; cancel:()=>void; apply:()=>void
}) {
  const [capped,cap]=useState(initial.transferCap!==null)
  function change(form:HTMLFormElement) {
    const fields = new FormData(form)
    cap(!!fields.get('transferCap'))
    const draft = { ...initial }
    for (const [key,,digits] of numberFields) {
      if(!fields.has(key)) continue
      const input = String(fields.get(key)).trim()
      if (!input && key !== 'minimumMinutes') { draft[key] = null; continue }
      const [whole, fraction = ''] = input.split('.')
      const scaled = Number(whole + fraction.padEnd(digits,'0'))
      if (!/^\d+(\.\d+)?$/.test(input) || fraction.length > digits || !Number.isSafeInteger(scaled)) return preview(null)
      if (key === 'fixedMinimum' && scaled >= 10 ** 14) return preview(null)
      draft[key] = scaled
    }
    draft.division = String(fields.get('division')) || null
    draft.includeOverlaps = fields.has('includeOverlaps')
    if(count!==undefined) draft.keepUnknownWages = fields.has('keepUnknownWages')
    preview(draft)
  }
  return <form onKeyDown={e=>{if(e.key==='Escape')cancel()}} onChange={e => change(e.currentTarget)} onSubmit={e => { e.preventDefault(); apply() }}>
    <h2>Preview filters</h2>
    <div className={s.grid}>
      <label>Division<select name="division" defaultValue={initial.division ?? ''}>
        <option value="">Select division</option>{divisions.map(d => <option key={d}>{d}</option>)}
      </select></label>
      {numberFields.filter(([key])=>count!==undefined||key!=='maximumAge').map(([key,label,digits]) => <label key={key}>{label}
        <input autoFocus={key==='minimumMinutes'} name={key} inputMode="decimal" placeholder={key === 'fixedMinimum' ? 'Top quarter' : 'No limit'}
          defaultValue={initial[key] === null ? '' : decimal(initial[key],digits)}/>
      </label>)}
    </div>
    <label hidden={!capped}><input type="checkbox" name="includeOverlaps" defaultChecked={initial.includeOverlaps}/> Include crossing transfer ranges when capped</label>
    <label hidden={count===undefined}><input type="checkbox" name="keepUnknownWages" defaultChecked={initial.keepUnknownWages}/> Keep unknown wage demands</label>
    <div className={s.actions}><button type="submit" disabled={count===null}>{count==null?'Apply filters':'Show '+count+(count===1?' player':' players')}</button><button type="button" onClick={cancel}>Cancel preview</button></div>
  </form>
}

function ResultsView({ result:r, c, recover }: { result:Results; c:Controller; recover?:()=>void }) {
  const [selected,inspect]=useState<string>()
  const [list,setList]=useState<'all'|'watch'>()
  const [confirmPair,setConfirm]=useState(false)
  const active=r.inspected.find(i=>i.row.id===selected)
  const capped=r.filters.transferCap!==null
  const rows=list==='all'?r.leads:list==='watch'?r.watch:r.visible
  const players=new Map(c.p!.reviews.map(v=>[v.playerId,v]))
  const h=r.counts
  const pair=c.p!.workspace.comparison
  const [first,second]=r.cards
  const replaces=(pair.leftPlayerId&&pair.leftPlayerId!==first?.id)||(pair.rightPlayerId&&pair.rightPlayerId!==second?.id)
  function openPair(){
    if(first && second)c.edit(compare(c.p!,first.id,second.id,'market'))
  }
  const open=(kind:typeof list)=>setList(kind===list?undefined:kind)
  return <>
    <div className={s.summary} aria-live="polite">
      <p>Central strikers · {r.filters.minimumMinutes}+ minutes · {r.eligible} eligible · {r.leads.length} leads · {r.visible.length} shown · {r.inspected.length} imported</p>
      <h2>{r.empty ?? (capped ? h.fits+' '+(h.fits===1?'range fits':'ranges fit')+'. '+h.overlaps+(h.overlaps===1?' needs a price check.':' need a price check.') : r.leads.length+(r.leads.length===1?' meets':' meet')+' the scoring threshold.')}</h2>
      <p>{mode(r.filters)} {rate(r.threshold)} · Median {rate(r.median)} · Expected goals per 90 excluding penalties</p>
      {capped && <p>€{decimal(r.filters.transferCap!,8)}m before age and wage filters · {h.fits} fit · {h.overlaps} overlap · {h.above} above · Overlaps {r.filters.includeOverlaps?'included':'excluded'}</p>}
      {r.filters.annualWageCap !== null && <p>Annual cap €{decimal(r.filters.annualWageCap,8)}m · {h.pending} pending wage checks · Unknowns {r.filters.keepUnknownWages?'included':'excluded'}</p>}
      {r.filters.maximumAge !== null && <p>Age up to {r.filters.maximumAge}</p>}
    </div>
    {recover && r.empty && r.hiddenForWages > 0 && <button className={s.link} onClick={recover}>Include unknown wages</button>}
    <div className={s.cards}>
      {r.cards.map(card=>{
        const lead=r.visible.find(i=>i.id===card.id)!
        return <article key={card.id} className={s.lead}>
          <div className={s.line}>
            <span className={s.eyebrow}>{card.reason}</span>
            <Bookmark c={c} id={lead.id} label={name(lead)}/>
          </div>
          <h3><button aria-describedby={'why-'+lead.record} onClick={()=>inspect(lead.row.id)}>{name(lead)}</button></h3>
          <p>{lead.row.context.club?.raw} · {lead.stats.minutes.toLocaleString('en-US')} min</p>
          <div className={s.metric} id={'why-'+lead.record}>
            <strong>{rate(lead.rate*100)}</strong><span>Expected goals per 90<br/>excluding penalties</span>
            <span className={s.sr}>{card.reason}</span>
          </div>
          <div className={s.price}>Transfer value <strong>{price(lead,true)}</strong></div>
          <div className={s.line}>
            <span>{lead.fee==='fit'?'✓ Range fits':lead.fee==='overlap'?'◷ Check price':'Check terms'}</span>
            <button className={s.link} onClick={()=>inspect(lead.row.id)}>View evidence →</button>
          </div>
          {card.tied.length>1 && <details><summary>{card.tied.length} tied · see players</summary>
            <p>Equal rates share the lead. A lower maximum valuation takes display priority.</p>
            {r.visible.filter(i=>card.tied.includes(i.id)).map(i=><button key={i.id} className={s.link} onClick={()=>inspect(i.row.id)}>{name(i)}</button>)}
          </details>}
        </article>
      })}
    </div>
    {r.visible.length>0 && <p>{r.visible.every(i=>!i.wage.range)?'Incoming wages are unknown for all shown players. ':''}Transfer values are estimates.</p>}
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
      {!!r.visible.length && <button disabled={c.preview} className={s.primary} onClick={()=>c.navigate('explorer',null,'discoverResults')}>Explore {r.visible.length} {r.visible.length===1?'player':'players'} →</button>}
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
          <span>{i.reason??(i.short?'Short sample':'Lead')}{saved?.shortlisted?' · Bookmarked':''}{saved?.note || saved?.decision?' · Reviewed':''}</span>
        </div>
      })}
    </section>}
    {active && <Evidence c={c} item={active} results={r} close={()=>inspect(undefined)}/>}
  </>
}

export type Controls = { applied:Filters; setApplied:(f:Filters)=>void; terms:Terms; onEdit:(editing:boolean)=>void }
export function Analysis({ c, market, divisions, applied, setApplied, terms, onEdit }: Controls & { c:Controller; market:Market; divisions:string[] }) {
  const [previous,setPrevious] = useState<Filters>()
  const [editing,edit] = useState(false)
  function setEditing(value:boolean) { edit(value); onEdit(value) }
  const [draft,setDraft] = useState<Filters | null>(null)
  function commit(next:Filters) { setPrevious(applied); setApplied(next); setEditing(false) }
  const filters = editing ? draft : applied
  return <section aria-label="Striker analysis">
    <div className={s.line}>
      <h1>Market discovery</h1>
      {!editing && <button className={s.outline} onClick={()=>{setDraft(applied);setEditing(true)}}>
        Transfer budget · {applied.transferCap===null?'Any':'€'+decimal(applied.transferCap,8)+'m'} ▾
      </button>}
    </div>
    {editing ? <Editor initial={applied} divisions={divisions} preview={setDraft}
      apply={() => draft && commit(draft)} cancel={() => setEditing(false)}/>
      : <div className={s.toolbar}>
        <button onClick={() => { setDraft(applied); setEditing(true) }}>Filters</button>
        {previous && <button onClick={() => { setApplied(previous); setPrevious(undefined) }}>Undo filters</button>}
        {(applied.transferCap!==null||applied.annualWageCap!==null) && <button onClick={()=>commit({...applied,transferCap:null,annualWageCap:null})}>Clear budget</button>}
        <button onClick={() => commit(defaults(market))}>Reset filters</button>
      </div>}
    {filters ? <ResultsView c={c} result={discover(market, filters, terms)} recover={editing ? undefined : () => commit({...applied, keepUnknownWages:true})}/> :
      <p role="alert">Enter nonnegative values. Use whole minutes and ages, up to ten whole digits and four decimals for rates and eight for millions.</p>}
  </section>
}
