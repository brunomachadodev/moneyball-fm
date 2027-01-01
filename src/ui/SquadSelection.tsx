import { useState } from 'react'
import type { incumbent } from '../project/comparison'
import { minutes, rate } from './Evidence'
import s from './App.module.css'
import m from './SquadPlan.module.css'

export function SquadSelection({choices,picked,assessments,busy,toggle,first,choose,accepted,accept,club}:{
  choices:string[]; picked:number[]; assessments:ReturnType<typeof incumbent>[]; busy:boolean; toggle:(n:number)=>void
  first:number|undefined; choose:(n:number)=>void; accepted:number[]; accept:(ids:number[])=>void; club:string|null
}){
  const [query,search]=useState('')
  const [limit,show]=useState(30)
  const selected=new Set(picked)
  const matches=choices.map((text,i)=>({text,n:i+1})).filter(o=>o.text.toLowerCase().includes(query.trim().toLowerCase()))
  const usable=assessments.filter(a=>!a.issues.length).length
  return <section aria-label="Select squad players">
    <label>Find a squad player<input type="search" value={query} onChange={e=>{search(e.target.value);show(30)}}/></label>
    <div className={m.list}>
      {matches.slice(0,limit).map(({text,n})=><label key={n}>
        <input type="checkbox" checked={selected.has(n)} aria-disabled={busy} onChange={()=>{if(!busy)toggle(n)}}/> {text}
      </label>)}
      {!matches.length && <p>No matching rows. Clear the search to see the squad.</p>}
      {matches.length>limit && <button className={s.link} onClick={()=>show(limit+30)}>Show more players</button>}
    </div>
    <p role="status">{assessments.length} selected · {usable} with matching coverage and rate</p>
    {assessments.length>1 && <p>Multiple players require project format 2 or newer. Keep a separate copy for older versions.</p>}
    <fieldset className={m.selected}><legend>Compare first</legend>
      {assessments.map(({row,stats,issues})=>{
        const n=row.recordNumber, invalid=!row.context.displayName?.value || (club && row.context.club?.value && club!==row.context.club.value)
        return <div key={n}>
          <label><input type="radio" name="initial-opponent" checked={first===n} disabled={busy || !!invalid} onChange={()=>choose(n)}/> {choices[n-1]}</label>
          <p>{minutes(row)} min · {stats.primary.value===null?'Rate unavailable':rate(stats.primary.value*100)+' per 90 excluding penalties'}</p>
          {invalid && <p role="alert">Remove this row. Check the name and club.</p>}
          {row.context.positionText?.value && !stats.central && <p>Check role · ST (C) is absent.</p>}
          {issues.length>0 && <small>{issues.join(' · ')}</small>}
          {!invalid && stats.primary.value===null && <label><input type="checkbox" disabled={busy} checked={accepted.includes(n)}
            onChange={e=>accept(e.target.checked?[...accepted,n]:accepted.filter(id=>id!==n))}/> Keep row {n} for context only</label>}
        </div>
      })}
    </fieldset>
  </section>
}
