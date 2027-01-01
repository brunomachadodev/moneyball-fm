import { useState } from 'react'
import { rate, type Results } from './Evidence'
import { PreviewStatus } from './FilterEditor'
import type { Controller } from './useProject'
import s from './App.module.css'

const fold=(text:string)=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
const size=8

export function Divisions({r,c,choose}:{r:Results;c:Controller;choose:(name:string)=>void}){
  const [query,search]=useState('')
  const [page,move]=useState(0)
  const needle=fold(query.trim())
  const rows=r.divisions.filter(d=>fold([d.name,...d.locations].join(' ')).includes(needle))
    .sort((a,b)=>b.matching-a.matching||b.eligible-a.eligible||b.rows-a.rows||a.name.localeCompare(b.name))
  const start=page*size
  const automatic=r.filters.fixedMinimum===null
  const pending=c.market!.scope.ownClubCheck==='unconfirmed'
  const total=r.divisions.reduce((sum,d)=>sum+d.rows,0)
  return <section aria-label="Division overview" className={s.summary}>
    {c.preview && <PreviewStatus text={r.empty??(r.eligible+' eligible · '+r.visible.length+' matching leads across divisions')}/>}
    <div className={s.benchmarks}>
      <div><strong>{r.inspected.length.toLocaleString('en-US')}</strong><span>Imported<small>{r.inspected.length-total} without division</small></span></div>
      <div><strong>{r.divisions.length}</strong><span>Division groups<small>{r.divisions.filter(d=>d.eligible>=20).length} with 20+ peers</small></span></div>
      <div><strong>{r.eligible}</strong><span>Eligible<small>{r.filters.minimumMinutes}+ minutes</small></span></div>
      <div><strong>{r.visible.length}</strong><span>Matching leads<small>Across divisions</small></span></div>
    </div>
    <div className={s.line}>
      <h2>Explore by division</h2>
      <div className={s.toolbar}>
        <button className={s.link} disabled={c.preview} onClick={()=>c.navigate('explorer',null,'imported')}>Inspect {r.inspected.length} imported</button>
        {r.visible.length>0 && <button className={s.primary} disabled={c.preview} onClick={()=>c.navigate('explorer',null,'discoverResults')}>Explore {r.visible.length} leads →</button>}
      </div>
    </div>
    <p>{pending?'Choose Review scope above and confirm your club to enable rankings.':
      automatic?'Each group needs 20 eligible strikers for its own top quarter. Use a fixed rate in Filters for smaller groups.':
      'Fixed minimum of '+rate(r.filters.fixedMinimum)+' expected goals per 90 excluding penalties across all divisions.'}</p>
    {!pending && r.empty && <p>{r.empty}</p>}
    <label>Find a division or country<input type="search" value={query} placeholder="Search division or club location" onChange={e=>{search(e.target.value);move(0)}}/></label>
    <p className={s.caption}>Search narrows this list only. Shared names are split by club location (Based In). Choose a division to see its players and charts.</p>
    <div className={s.directory}>
      <div><span>Division</span><span>Rows</span><span>Eligible</span><span>Leads</span></div>
      {rows.slice(start,start+size).map(d=><button key={d.name} disabled={c.preview} onClick={()=>choose(d.name)}>
        <span>{d.name}<small>{d.locations.filter(place=>!d.name.endsWith(' · '+place)).join(' · ')}</small></span>
        <span>{d.rows}</span><span>{pending?'—':d.eligible}</span><span>{pending||d.threshold===null?'—':d.matching}</span>
      </button>)}
    </div>
    <div className={s.line}>
      <span role="status">{rows.length?(start+1)+'–'+Math.min(start+size,rows.length)+' of '+rows.length+' divisions':'No matching divisions'}</span>
      <div className={s.toolbar}>
        <button disabled={!page} onClick={()=>move(page-1)}>Previous divisions</button>
        <button disabled={start+size>=rows.length} onClick={()=>move(page+1)}>Next divisions</button>
      </div>
    </div>
  </section>
}
