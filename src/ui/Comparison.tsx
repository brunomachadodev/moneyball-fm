import { PeerProfile } from './PeerProfile'
import { allShotExpected } from '../analysis/rates'
import { QuoteComparison } from './Recruitment'
import { currentAnnualPay } from '../analysis/costs'
import { useState, useEffect } from 'react'
import { back, compare, incumbent, removeOpponent, selectedSquadId, selectOpponent } from '../project/comparison'
import { corrected } from '../project/model'
import { discover } from '../analysis/discover'
import { Bookmark, Evidence, minutes, name, price, rate } from './Evidence'
import type { Controller } from './useProject'
import type { Item } from './ExplorerTable'
import { SquadPlan } from './SquadPlan'
import { Squad } from './Squad'
import s from './App.module.css'

const metric=(n:number|null)=>rate(n===null?null:n*100)
const money=(n:number)=>'€'+n/1e8+'m'
function gap(a:Item,b:Item,left:string,right:string){
  if(!a.price||!b.price)return 'Two usable transfer ranges are needed to measure the gap.'
  const [low,high]=a.price.highMinor<b.price.lowMinor?[a,b]:[b,a]
  const x=high.price!.lowMinor,y=low.price!.highMinor
  if(x<=y)return 'The valuations overlap. There is no minimum price advantage.'
  return (high===a?left:right)+' is valued at least '+money(x-y)+' higher ('+money(x)+' − '+money(y)+'). Actual fees may differ.'
}
const fee=(i:Item)=>({fit:'Range fits',overlap:'Check price',above:'Above cap',unavailable:'Unavailable',unknown:'Unknown',unrestricted:'No cap'})[i.fee]??'Unknown'
const wage=(i:Item)=>i.wage.range?i.wage.basis+' · '+money(i.wage.range.lowMinor)+' – '+money(i.wage.range.highMinor):'Unknown'

export function SquadButton({c}:{c:Controller}){
  const [editing,show]=useState(false)
  const p=c.p!,pair=p.workspace.comparison
  return <>
    {p.squad && (pair.opponent!=='squad'||p.workspace.navigation.view!=='comparison') &&
      (p.formatVersion>=2 ? <label>Squad opponent
        <select id="reuse-caller" value="" onChange={e=>{
          c.squadCaller.current='reuse-caller'
          c.edit(selectOpponent(p,e.target.value))
        }}>
          <option disabled value="">Choose player</option>
          {p.squad.rows.map(row=><option key={row.id} value={row.playerId!}>
            {row.context.displayName?.raw} · Row {row.recordNumber}{row.playerId===selectedSquadId(p)?' · Last selected':''}
          </option>)}
        </select></label> :
      <button id="reuse-caller" onClick={()=>{
        c.squadCaller.current='reuse-caller'
        c.edit(selectOpponent(p,selectedSquadId(p)!))
      }}>Compare with {p.squad.rows[0]!.context.displayName?.raw}</button>)}
    <button id="squad-caller" onClick={()=>{if(p.workspace.navigation.view==='explorer')c.squadCaller.current='squad-caller';show(true)}}>{p.squad?'Replace squad stats':'Compare with my squad'}</button>
    {editing && <Squad c={c} close={()=>show(false)}/>}
  </>
}

export function Comparison({c}:{c:Controller}){
  const p=c.p!,w=p.workspace,pair=w.comparison,market=c.market!
  const r=discover(market,c.controls!.applied,c.controls!.terms)
  const find=(id:string|null)=>r.inspected.find(i=>i.row.playerId===id && i.row.resolution==='representative')!
  const a=find(pair.leftPlayerId),b=find(pair.rightPlayerId)
  const [active,inspect]=useState<Item>()
  const [removing,ask]=useState<string>()
  const source=pair.opponent==='squad'&&p.squad?corrected(p,p.squad):null
  const opponent=selectedSquadId(p)
  useEffect(()=>ask(undefined),[opponent,pair.opponent])
  const own=source?incumbent(source,market.scope,source.rows.find(row=>row.playerId===opponent)!):null
  const right=own??b
  const other=own?String(own.row.context.displayName?.value):name(b)
  const same=name(a).normalize().toLowerCase()===other.normalize().toLowerCase()
  function identity(label:string,item:typeof right,isSquad=false){
    if(isSquad && p.formatVersion>=2)return label+' · Row '+item.row.recordNumber
    if(!same)return label
    return label+' · '+(isSquad?'My squad':item.row.context.club?.raw||'Market')+' · Row '+item.row.recordNumber
  }
  const left=identity(name(a),a),title=identity(other,right,!!own)
  const x=a.stats.primary.value,y=right.stats.primary.value
  const expected=(item:Item)=>{
    const total=allShotExpected(item.row.performance)
    return total!==null && total>=0n ? (total/100n)+'.'+String(total%100n).padStart(2,'0') : '—'
  }
  const outcomes=!own && pair.tab==='performance' && [a,b].some(i=>expected(i)!=='—')
  const issues=own?[...own.issues]:[]
  if(x===null)issues.push(left+' · '+a.stats.primary.reason)
  if(!own && y===null)issues.push(title+' · '+right.stats.primary.reason)
  const delta=issues.length||x===null||y===null?null:x-y
  const costs=pair.tab==='costs'
  const hasQuotes=p.reviews.some(v=>(v.playerId===pair.leftPlayerId||v.playerId===pair.rightPlayerId)
    && (v.activeAskingPriceId||v.activeWageRequestId))
  function leave(doc=p){
    c.returnFocus.current=pair.origin==='shortlist'?(w.navigation.rowAnchorId?'review-'+w.navigation.rowAnchorId:'shortlist-pair'):pair.origin==='explorer'?(pair.rightPlayerId?'pair-caller':doc.squad?c.squadCaller.current:'squad-caller'):'discover-caller'
    c.edit(back(doc))
  }
  function restore(remove:boolean){
    if(remove){
      const next=removeOpponent(p,opponent!)
      if(!pair.rightPlayerId)c.returnFocus.current='squad-caller'
      c.edit(next)
    }else c.edit(compare(p,pair.leftPlayerId!,pair.rightPlayerId,'market'))
    ask(undefined)
  }
  function line(label:string,left:string,right:string){
    return <tr><th scope="row">{label}</th><td>{left}</td><td>{right}</td></tr>
  }
  return <section aria-label="Player comparison">
    <div className={s.line}><h1>Player comparison</h1>
      <button className={s.link} onClick={()=>leave()}>← Back to {pair.origin==='explorer'?'Explorer':pair.origin==='shortlist'?'Shortlist':'Discover'}</button>
    </div>
    <div className={s.line}>
      <div className={s.actions}>{(['performance','costs'] as const).map(tab=>
        <button key={tab} aria-pressed={pair.tab===tab} onClick={()=>c.edit({...p,workspace:{...w,comparison:{...pair,tab}}})}>
          {tab==='performance'?'Performance':'Costs'}</button>)}</div>
      <div className={s.toolbar}>
        {own && pair.rightPlayerId && <button onClick={()=>restore(false)}>Restore {name(b)}</button>}
        <SquadButton c={c}/>
        {own && <button onClick={()=>ask(own.row.id)}>Remove squad player</button>}
      </div>
    </div>
    {own && removing===own.row.id && <div className={s.warning}>
      <p>Remove {title} (row {own.row.recordNumber}) and their attached evidence from this project?
        {source!.rows.length>1 && ' Other squad players will stay.'}</p>
      <div className={s.actions}><button onClick={()=>restore(true)}>Confirm removal</button><button onClick={()=>ask(undefined)}>Cancel</button></div>
    </div>}
    {p.squad && p.formatVersion>=2 && <SquadPlan c={c} candidate={left} value={x}/>}
    <p className={s.caption}>{r.divisions.length?'Benchmarks by division':'Market median '+rate(r.median)} · {r.eligible} eligible of {market.rowCount} imported · {r.filters.minimumMinutes}+ minutes</p>
    {issues.length>0 && <div className={s.warning} role="status">
      <strong>Difference unavailable</strong>
      <ul>{issues.map(issue=><li key={issue}>{issue}</li>)}</ul>
      {own?'Review scope and replace squad stats with minutes and expected goals excluding penalties for the same matches.':'Review imported minutes and expected goals excluding penalties.'}
    </div>}
    {costs && !own && <p className={s.insight}>{gap(a,b,left,title)}</p>}
    {(!costs||own) && delta!==null && <p className={s.insight}>{own?
      'Candidate minus incumbent · '+(delta>0?'+':'')+(delta/100).toFixed(2):
      delta===0?'Equal displayed rates':(delta>0?left:title)+' recorded '+(Math.abs(delta)/100).toFixed(2)+' more'} expected goals per 90 excluding penalties.</p>}
    <div className={s.cards}>
      {[a,right].map((item,k)=>{
        const squad=k===1&&own
        const label=k===0?left:title
        const row=item.row
        return <article key={row.id} className={s.lead}>
          <div className={s.line}>
            <span className={s.eyebrow}>Player {k+1} · {squad?'My squad':'Market'}</span>
            {!squad && <Bookmark c={c} id={row.playerId!} label={label}/>}
          </div>
          <h2>{label}</h2>
          <p>{row.context.club?.raw||'Club missing'} · {minutes(row)} minutes</p>
          {costs?<p className={s.price}>Transfer value <strong>{squad?'Incumbent':price(k===0?a:b,true)}</strong></p>:
            <div className={s.metric}><strong>{metric(item.stats.primary.value)}</strong>Expected goals per 90<br/>excluding penalties</div>}
          {squad && source?.partialAccepted && <p className={s.warning}>Squad count differs · {source.rowCount} rows, {source.expectedCount} expected</p>}
          {squad?<p>{source!.kind==='manualSquad'?'Manual entry':'Squad CSV · '+source!.rowCount+' rows'} · {source!.scope.period??'Period unknown'} · {source!.scope.competitions.join(', ')||'Competitions unknown'} · {source!.scope.coverage}</p>:
            <div className={s.line}>
            <button id={'evidence-'+row.playerId} className={s.link} onClick={()=>inspect(k===0?a:b)}>View evidence<span className={s.sr}> for {label}</span></button>
            {costs&&!own && <button id={'terms-'+row.playerId} className={s.outline} onClick={()=>c.select(row.playerId!,true)}>Record terms<span className={s.sr}> for {label}</span></button>}
            </div>}
        </article>
      })}
    </div>
    {[a,right].some(i=>i.stats.minutes>0&&i.stats.minutes<900) && <p className={s.warning}>Short sample · under 900 minutes. Treat rates as provisional.</p>}

    {costs && !own && !hasQuotes && <p className={s.quoteHint}>No quotes yet. Choose <strong>Record terms</strong> to add a dated asking price or wage request.</p>}
    {costs && <p className={s.caption}>Transfer values are estimates. Current pay does not establish incoming demands.</p>}
    <div className={s.comparison} role="region" aria-label="Player measures" tabIndex={0}><table aria-label={costs?'Costs':'Performance'}>
      <thead><tr><th>Measure</th><th scope="col">{left}</th><th scope="col">{title}</th></tr></thead>
      <tbody>{costs?<>
        {r.filters.transferCap!==null&&line('Transfer cap · '+money(r.filters.transferCap),fee(a),own?'—':fee(b))}
        {line('Current annual pay',currentAnnualPay(a.row.financials.currentWage),currentAnnualPay(right.row.financials.currentWage))}
        {line('Incoming annual wage',wage(a),own?'—':wage(b))}
      </>:<>
        {line('Shots per 90',metric(a.stats.volume.value),metric(right.stats.volume.value))}
        {line('Expected goals per shot',metric(a.stats.metrics['High-quality chances']),metric(right.stats.metrics['High-quality chances']))}
        {line('Expected assists per 90',metric(a.stats.creation.value),metric(right.stats.creation.value))}
        {!own && [a,b].some(i=>i.row.performance.freeKickShots?.value!=null) &&
          line('Free-kick shots',String(a.row.performance.freeKickShots?.value??'—'),String(b.row.performance.freeKickShots?.value??'—'))}
        {line('Goals scored',String(a.row.performance.goals?.value??'—'),String(right.row.performance.goals?.value??'—'))}
        {outcomes && line('Expected goals · all shots',expected(a),expected(b))}
      </>}</tbody>
    </table></div>
    {costs && source && <details><summary>Squad pay evidence</summary>
      <p>Original imported pay · {p.squad!.rows.find(row=>row.playerId===opponent)!.financials.currentWage?.raw||'Unknown'}</p>
    </details>}
    <p className={s.caption}>{!costs && 'Expected goals per shot may include penalties. '}— means unavailable or inapplicable.</p>
    {outcomes && <p className={s.caption}>All-shot totals include penalties. Expected goals are derived from goals minus reported overperformance. These gaps describe past matches.</p>}
    {!costs && !own && <PeerProfile result={r} a={a} b={b} left={left} right={title}/>}
    {costs && !own && <QuoteComparison c={c} left={left} right={title}/>}
    {active && <Evidence c={c} item={active} results={r} close={()=>inspect(undefined)}/>}
  </section>
}
