import { useState, useEffect } from 'react'
import { defaults, type Filters } from '../analysis/discover'
import type { Market } from '../import/market'
import s from './App.module.css'

export function decimal(value:number, digits:number) {
  if (!digits) return String(value)
  const text = String(value).padStart(digits+1,'0')
  return (text.slice(0,-digits) + '.' + text.slice(-digits)).replace(/0+$/, '').replace(/\.$/,'')
}
export function parseDecimal(text:string, digits:number) {
  const input=text.trim()
  if (!/^\d+(\.\d+)?$/.test(input)) return null
  const [whole, fraction = ''] = input.split('.')
  if (fraction.length > digits) return null
  const scaled=Number(whole + fraction.padEnd(digits,'0'))
  return Number.isSafeInteger(scaled) ? scaled : null
}

export function hasFilters(market:Market,filters:Filters){
  const initial=defaults(market)
  return (Object.keys(initial) as (keyof Filters)[]).some(key=>initial[key]!==filters[key])
}

export function FilterLabel(){
  return <><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none">
    <path d="M2 6h5m6 0h9M2 18h10m6 0h4"/><circle cx="10" cy="6" r="3"/><circle cx="15" cy="18" r="3"/>
  </svg> Filters</>
}
export const mode = (f:Filters) => f.fixedMinimum === null ? 'Top quarter' : 'Fixed minimum'
const numberFields = [
  ['minimumMinutes','Minimum minutes',0], ['fixedMinimum','Fixed rate (optional)',4],
  ['transferCap','Transfer cap (€ millions)',8], ['annualWageCap','Annual wage cap (€ millions)',8],
  ['maximumAge','Maximum age',0],
] as const

// Announce a single settled preview while the visible results update immediately.
export function PreviewStatus({text}:{text:string}) {
  const [message,setMessage]=useState('')
  useEffect(()=>{
    const timer=setTimeout(()=>setMessage(text),350)
    return ()=>clearTimeout(timer)
  },[text])
  return <span className={s.sr} role="status">{message}</span>
}

export function Editor({ focusRate, focusBudget, count, initial, divisions, preview, cancel, apply }: {
  focusRate?:boolean; focusBudget?:boolean; count?:number|null; initial:Filters; divisions:string[]; preview:(draft:Filters | null) => void; cancel:()=>void; apply:()=>void
}) {
  const [invalid,mark]=useState<string>()
  const [capped,cap]=useState(initial.transferCap!==null)
  function change(form:HTMLFormElement) {
    const fields = new FormData(form)
    mark(undefined)
    function fail(key:string){mark(key);preview(null)}
    cap(!!fields.get('transferCap'))
    const draft = { ...initial }
    for (const [key,,digits] of numberFields) {
      if(!fields.has(key)) continue
      const input = String(fields.get(key)).trim()
      if (!input && key !== 'minimumMinutes') { draft[key] = null; continue }
      const scaled = parseDecimal(input,digits)
      if (scaled === null) return fail(key)
      if (key === 'fixedMinimum' && scaled >= 10 ** 14) return fail(key)
      draft[key] = scaled
    }
    draft.division = String(fields.get('division')) || null
    draft.includeOverlaps = fields.has('includeOverlaps')
    if(count!==undefined) draft.keepUnknownWages = fields.has('keepUnknownWages')
    preview(draft)
  }
  return <form className={s.filters} onKeyDown={e=>{if(e.key==='Escape')cancel()}} onChange={e => change(e.currentTarget)} onSubmit={e => { e.preventDefault(); apply() }}>
    <h2>Preview filters</h2>
    <p>Fixed rate uses expected goals per 90 excluding penalties. Leave it blank to follow the top quarter.</p>
    <div className={s.grid}>
      <label>Division<select name="division" defaultValue={initial.division ?? ''}>
        <option value="">{divisions.length>1?'All divisions':'Select division'}</option>{divisions.map(d => <option key={d}>{d}</option>)}
      </select></label>
      {numberFields.filter(([key])=>count!==undefined||key!=='maximumAge').map(([key,label,digits]) => <label key={key}>{label}
        <input autoFocus={key===(focusRate?'fixedMinimum':focusBudget?'transferCap':'minimumMinutes')} name={key} aria-invalid={invalid===key} aria-describedby={invalid===key?'number-error':undefined} inputMode="decimal" placeholder={key === 'fixedMinimum' ? 'Top quarter' : 'No limit'}
          defaultValue={initial[key] === null ? '' : decimal(initial[key],digits)}/>
        {invalid===key && <small id="number-error">Use a nonnegative {digits?'number with up to '+digits+' decimals':'whole number'}.</small>}
      </label>)}
    </div>
    <label hidden={!capped}><input type="checkbox" name="includeOverlaps" defaultChecked={initial.includeOverlaps}/> Include crossing transfer ranges when capped</label>
    <label hidden={count===undefined}><input type="checkbox" name="keepUnknownWages" defaultChecked={initial.keepUnknownWages}/> Keep unknown wage demands</label>
    <div className={s.actions}><button className={s.commit} type="submit" disabled={!!invalid||count===null}>{count==null?'Apply filters':'Show '+count+(count===1?' player':' players')}</button><button type="button" onClick={cancel}>Cancel preview</button></div>
  </form>
}
