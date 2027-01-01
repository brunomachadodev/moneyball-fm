import { incumbent, selectedSquadId, selectOpponent } from '../project/comparison'
import { corrected } from '../project/model'
import type { Controller } from './useProject'
import { minutes, rate } from './Evidence'
import s from './App.module.css'
import m from './SquadPlan.module.css'

export function SquadPlan({c,candidate,value}:{c:Controller;candidate:string;value:number|null}){
  const p=c.p!
  const source=corrected(p,p.squad!)
  const selected=p.workspace.comparison.opponent==='squad'?selectedSquadId(p):null
  return <section className={m.plan} aria-label="Replacement plan">
    <h2>Who would {candidate} replace?</h2>
    <p className={s.caption}>Candidate minus squad player · Expected goals per 90 excluding penalties. Positive means the candidate recorded more.</p>
    {source.rows.map(row=>{
      const {issues,stats}=incumbent(source,c.market!.scope,row)
      const score=stats.primary.value
      const diff=issues.length || value===null || score===null ? null : value-score
      const active=row.playerId===selected
      const label=row.context.displayName!.raw+' · Row '+row.recordNumber
      return <div key={row.id} className={m.row} aria-current={active}>
        <div><b>{label}</b><small>{row.context.club?.raw || 'Club missing'} · {row.context.positionText?.raw||'Role unknown'}</small></div>
        <span>{minutes(row)} min<small>{stats.minutes>0 && stats.minutes<900?'Short sample':'Minutes played'}</small></span>
        <span>{score===null?'—':rate(score*100)}<small>Squad rate</small></span>
        <span>{diff===null?'Withheld':(diff>0?'+':'')+(diff/100).toFixed(2)}
          <small>{issues.join(' · ') || (value===null?'Candidate rate missing':'Difference')}</small></span>
        <button className={s.outline} aria-pressed={active} aria-label={(active?'Selected ':'Compare with ')+label}
          onClick={()=>{if(!active)c.edit(selectOpponent(p,row.playerId!))}}>{active?'Selected':'Compare'}</button>
      </div>
    })}
    <p className={s.caption}>Select a player to review their evidence or remove them. The market pair stays available.</p>
  </section>
}
