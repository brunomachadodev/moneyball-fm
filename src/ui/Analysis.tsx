import type { Terms } from '../analysis/costs'
import { useState } from 'react'
import { defaults, discover, type Filters } from '../analysis/discover'
import type { Market } from '../import/market'
import s from './App.module.css'

type Results = ReturnType<typeof discover>
const rate = (value:number | null) => value === null ? '—' : (value / 10000).toFixed(4).replace(/0{1,2}$/, '')
function decimal(value:number, digits:number) {
  if (!digits) return String(value)
  const text = String(value).padStart(digits+1,'0')
  return (text.slice(0,-digits) + '.' + text.slice(-digits)).replace(/0+$/, '').replace(/\.$/,'')
}
const mode = (f:Filters) => f.fixedMinimum === null ? 'Top quarter' : 'Fixed minimum'
const name = (r:Results['inspected'][number]) => String(r.row.context.displayName?.value ?? 'Unknown')
const numberFields = [
  ['minimumMinutes','Minimum minutes',0], ['fixedMinimum','Fixed rate · blank for top quarter',4],
  ['transferCap','Transfer cap (€ millions)',8], ['annualWageCap','Annual wage cap (€ millions)',8],
  ['maximumAge','Maximum age',0],
] as const

function Editor({ initial, divisions, preview, cancel, apply }: {
  initial:Filters; divisions:string[]; preview:(draft:Filters | null) => void; cancel:()=>void; apply:()=>void
}) {
  function change(form:HTMLFormElement) {
    const fields = new FormData(form)
    const draft = { ...initial }
    for (const [key,,digits] of numberFields) {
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
    draft.keepUnknownWages = fields.has('keepUnknownWages')
    preview(draft)
  }
  return <form onChange={e => change(e.currentTarget)} onSubmit={e => { e.preventDefault(); apply() }}>
    <h2>Preview filters</h2>
    <div className={s.grid}>
      <label>Division<select name="division" defaultValue={initial.division ?? ''}>
        <option value="">Select division</option>{divisions.map(d => <option key={d}>{d}</option>)}
      </select></label>
      {numberFields.map(([key,label,digits]) => <label key={key}>{label}
        <input name={key} inputMode="decimal" placeholder={key === 'fixedMinimum' ? 'Top quarter' : 'No limit'}
          defaultValue={initial[key] === null ? '' : decimal(initial[key],digits)}/>
      </label>)}
    </div>
    <label><input type="checkbox" name="includeOverlaps" defaultChecked={initial.includeOverlaps}/> Include crossing transfer ranges when capped</label>
    <label><input type="checkbox" name="keepUnknownWages" defaultChecked={initial.keepUnknownWages}/> Keep unknown wage demands</label>
    <div className={s.actions}><button type="submit">Apply filters</button><button type="button" onClick={cancel}>Cancel preview</button></div>
  </form>
}

function ResultsView({ result:r, recover }: { result:Results; recover?:()=>void }) {
  const capped = r.filters.transferCap !== null
  return <>
    <div aria-live="polite">
      <p className={s.meta}>{r.eligible} eligible · {r.leads.length} leads · {r.visible.length} shown</p>
      <p>{r.filters.minimumMinutes}+ minutes · Median {rate(r.median)} · {mode(r.filters)} {rate(r.threshold)}</p>
      {capped && <p>Before age and wage filters · €{decimal(r.filters.transferCap!,8)}m · {r.counts.fits} fit · {r.counts.overlaps} overlap · {r.counts.above} above · Overlaps {r.filters.includeOverlaps ? 'included' : 'excluded'}</p>}
      {r.filters.annualWageCap !== null && <p>Annual cap €{decimal(r.filters.annualWageCap,8)}m · {r.counts.pending} pending wage checks · Unknowns {r.filters.keepUnknownWages ? 'included' : 'excluded'}</p>}
      {r.filters.maximumAge !== null && <p>Age up to {r.filters.maximumAge}</p>}
      {r.empty && <p className={s.warning}>{r.empty}</p>}
    </div>
    {recover && r.empty && r.hiddenForWages > 0 && <div className={s.actions}>
      <button onClick={recover}>Include unknown wages</button>
    </div>}
    <div className={s.grid}>
      {r.cards.map(card => {
        const lead = r.visible.find(item => item.id === card.id)!
        return <article key={card.id} className={s.feature}>
          <span>{card.reason}</span>
          <h3>{name(lead)} · {rate(lead.rate*100)}</h3>
          <p>{lead.stats.minutes} min · {lead.row.financials.transferValue?.raw || 'Price unknown'}</p>
          <p>{lead.tags.join(' · ')}</p>
          {card.tied.length > 1 && <p>{card.tied.length} tied · {r.visible.filter(item => card.tied.includes(item.id)).map(name).join(', ')}</p>}
        </article>
      })}
    </div>
    <p>Valuations are estimates. Check price and wage demands before making an offer.</p>
    <details><summary>Review results and shorter samples ({r.watch.length})</summary>
      <ol>{[...r.visible,...r.watch].map(item => <li key={item.id}>
        {name(item)} · {rate(item.rate*100)} · {item.stats.minutes} min · {item.short ? 'Short sample' : 'Lead'} · {item.row.financials.transferValue?.raw || 'Unknown'} · {item.wage.basis}
      </li>)}</ol>
    </details>
    <details><summary>Check all {r.inspected.length} records and exclusions</summary>
      <ol>{r.inspected.map(item => <li key={item.row.id}>
        {name(item)} · {item.reason ?? (item.short ? 'Short sample' : 'Lead')} · {item.stats.primary.reason}
        {item.stats.warnings.map(w => ' · ' + w)}
      </li>)}</ol>
    </details>
  </>
}

export type Controls = { applied:Filters; setApplied:(f:Filters)=>void; terms:Terms; onEdit:(editing:boolean)=>void }
export function Analysis({ market, divisions, applied, setApplied, terms, onEdit }: Controls & { market:Market; divisions:string[] }) {
  const [previous,setPrevious] = useState<Filters>()
  const [editing,edit] = useState(false)
  function setEditing(value:boolean) { edit(value); onEdit(value) }
  const [draft,setDraft] = useState<Filters | null>(null)
  function commit(next:Filters) { setPrevious(applied); setApplied(next); setEditing(false) }
  const filters = editing ? draft : applied
  return <section className={s.panel} aria-label="Striker analysis">
    <h2>Expected goals per 90 excluding penalties</h2>
    <p>Provisional · within this export</p>
    {editing ? <Editor initial={applied} divisions={divisions} preview={setDraft}
      apply={() => draft && commit(draft)} cancel={() => setEditing(false)}/>
      : <div className={s.actions}>
        <button onClick={() => { setDraft(applied); setEditing(true) }}>Filters</button>
        {previous && <button onClick={() => { setApplied(previous); setPrevious(undefined) }}>Undo filters</button>}
        <button onClick={() => commit(defaults(market))}>Reset filters</button>
      </div>}
    {filters ? <ResultsView result={discover(market, filters, terms)} recover={editing ? undefined : () => commit({...applied, keepUnknownWages:true})}/> :
      <p role="alert">Enter nonnegative values. Use whole minutes and ages, up to ten whole digits and four decimals for rates and eight for millions.</p>}
  </section>
}
