import { useState } from 'react'
import { discover } from '../analysis/discover'
import { price, rate, useModal, rowSuffixes, minutes, valuation } from './Evidence'
import { costs, currentAnnualPay } from '../analysis/costs'
import { activeTerms, blank, euros, outstanding, quoteText, type Draft, type Input, type Quote } from '../project/recruitment'
import { compare } from '../project/comparison'
import { toggleSlot } from '../project/model'
import type { Controller } from './useProject'
import s from './App.module.css'

function ReplaceSlot({slot,current,next,finish}:{slot:number;current:string;next:string;finish:(apply:boolean)=>void}){
  const ref=useModal()
  return <dialog ref={ref} aria-labelledby="replace-title" onCancel={()=>finish(false)}>
    <h2 id="replace-title">Replace player {slot+1}?</h2>
    <p>Replace {current} with {next} in the comparison shared with Explorer?</p>
    <div className={s.actions}>
      <button onClick={()=>finish(false)}>Cancel</button>
      <button onClick={()=>finish(true)}>Replace player {slot+1}</button>
    </div>
  </dialog>
}

export function Shortlist({c}:{c:Controller}){
  const p=c.p!,w=p.workspace,n=w.navigation
  const result=discover(c.market!,c.controls!.applied,c.controls!.terms)
  const evidence=new Map(result.inspected.map(item=>[item.row.id,item]))
  const filter=n.shortlistFilter
  const reviews=new Map(p.reviews.filter(r=>r.shortlisted).map(r=>[r.playerId,r]))
  const players=c.market!.rows.filter(r=>r.resolution==='representative')
  const suffix=rowSuffixes(players)
  const rows=players.filter(r=>reviews.has(r.playerId!))
  const [replacement,replace]=useState<{slot:number;id:string}>()
  function label(row:typeof players[number]){
    return row.context.displayName?.raw+' · '+(row.context.club?.raw||'Unknown club')+' · Row '+row.recordNumber
  }
  const visible=rows.filter(r=>filter==='all'||(reviews.get(r.playerId!)?.decision??'pending')===filter)
  const pair=w.comparison
  const ids=[pair.leftPlayerId,pair.rightPlayerId]
  const chosen=ids.map(id=>players.find(r=>r.playerId===id))
  const outside=chosen.some(row=>row&&!reviews.has(row.playerId!))
  const actions=['all','pending','scout','watch','pass']
  const labels=['All','To review','Scout','Watch','Pass']
  const next=visible.find(r=>{const v=reviews.get(r.playerId!)!;return v.decision==='scout'&&outstanding(v)})??
    visible.find(r=>!reviews.get(r.playerId!)!.decision)
  function choose(slot:number,id:string){
    c.edit({...p,workspace:{...w,comparison:toggleSlot(pair,slot,id)}})
  }
  function open(){
    const doc=compare(p,ids[0]!,ids[1]!,'market')
    c.edit({...doc,workspace:{...doc.workspace,navigation:{...doc.workspace.navigation,rowAnchorId:null},comparison:{...doc.workspace.comparison,tab:'costs'}}})
  }
  return <>
    <h1>Shortlist</h1>
    <p>{rows.length} bookmarked · {result.eligible} eligible in market · {result.divisions.length?'Benchmarks by division':'Median '+rate(result.median)+' expected goals per 90 excluding penalties'}</p>
    <div className={s.segments}>{actions.map((key,i)=><button id={'filter-'+key} key={key} aria-pressed={filter===key}
      onClick={()=>c.edit({...p,workspace:{...w,navigation:{...n,shortlistFilter:key}}})}>
      {labels[i]} ({key==='all'?rows.length:rows.filter(r=>(reviews.get(r.playerId!)!.decision??'pending')===key).length})
    </button>)}</div>
    {!rows.length?<p>No bookmarks yet. Open a player in Discover to add one.</p>:!visible.length?<p>No bookmarks match this filter.</p>:null}
    {next && <div className={s.nextReview}>
      <div><span className={s.eyebrow}>Next review</span>
        <strong id="next-player">{next.context.displayName?.raw} · {next.context.club?.raw||'Unknown club'}{suffix(next)}</strong>
      </div>
      <button className={s.link} aria-describedby="next-player" onClick={()=>c.select(next.playerId!)}>
        {reviews.get(next.playerId!)!.decision?'Check '+outstanding(reviews.get(next.playerId!)):'Review player'} →
      </button>
    </div>}
    {rows.length===1 && <p>Bookmark a second player to compare from Shortlist.</p>}
    {rows.length>=2 && filter!=='all' && <p>Compare any two bookmarks, including players outside this filter.</p>}
    {rows.length>=2 && outside && <p>One or more selected players are outside Shortlist. Choose two bookmarks here or return to Explorer to compare the current selection.</p>}
    {replacement && <ReplaceSlot slot={replacement.slot} current={label(chosen[replacement.slot]!)}
      next={label(rows.find(r=>r.playerId===replacement.id)!)} finish={apply=>{
        if(apply)choose(replacement.slot,replacement.id)
        replace(undefined)
      }}/>}
    {rows.length>=2 && <div className={s.pair}>
      {chosen.map((row,k)=><label key={k}>Player {k+1}<select value={row?.playerId??''} onChange={event=>{
        const value=event.target.value
        if(value && row)replace({slot:k,id:value})
        else if(value||row)choose(k,value||row!.playerId!)
      }}>
        <option value="">{row?'Clear player '+(k+1):'Choose a bookmark'}</option>
        {row&&!reviews.has(row.playerId!)&&<option value={row.playerId!}>{label(row)} · Outside Shortlist</option>}
        {rows.filter(r=>r.playerId!==ids[1-k]).map(r=><option key={r.id} value={r.playerId!}>{r.context.displayName?.raw} · {r.context.club?.raw}{suffix(r)}</option>)}
      </select></label>)}
      <button className={s.primary} id="shortlist-pair" disabled={outside||!chosen.every(Boolean)} onClick={open}>Compare players</button>
    </div>}
    {!!visible.length && <div className={s.shortlist} tabIndex={0} role="region" aria-label="Bookmarked players">
      <table><thead><tr><th>Player</th><th>Expected goals per 90<br/>excluding penalties</th><th>Transfer value</th><th>My decision</th></tr></thead>
      <tbody>{visible.map(row=>{
        const id=row.playerId!,v=reviews.get(id)!,item=evidence.get(row.id)!
        const label=row.context.displayName?.raw+' · '+(row.context.club?.raw||'Unknown club')+' · Row '+row.recordNumber
        const value=item.stats.primary.value
        return <tr key={row.id}>
          <td><button className={s.link} aria-label={label} id={'review-'+row.id} onClick={()=>c.select(id)}>{row.context.displayName?.raw}</button>
            <small>{row.context.club?.raw||'Unknown club'} · {minutes(row)} min{suffix(row)}</small></td>
          <td>{value===null?'—':rate(value*100)}</td>
          <td>{price(item,true)}</td>
          <td><span className={s.badge} data-fee={v.decision==='scout'?'fit':'other'}>{labels[actions.indexOf(v.decision??'pending')]}</span>{v.note?' · Has notes':''}
            <small>{outstanding(v)?'Check '+outstanding(v):'Terms recorded'}</small></td>
        </tr>
      })}</tbody></table>
    </div>}
  </>
}

export function TermsEditor({c,id,label,base}:{c:Controller;id:string;label:string;base:Draft}){
  const p=c.p!, active=activeTerms(p,id)
  const row=c.market!.rows.find(r=>r.playerId===id&&r.resolution==='representative')!
  const original=p.market.rows.find(r=>r.id===row.id)!
  const history=p.quotes.filter(q=>q.playerId===id)
  function field(kind:Quote['kind'],title:string,q?:Quote){
    const value=base[kind]??blank
    function change(patch:Partial<Input>){c.setDraft({...base,[kind]:{...value,...patch}})}
    return <details className={s.term}>
      <summary>{title} · {q?quoteText(q):'Unknown'}{base[kind]?' · Draft':''}</summary>
      {q && <label><input type="checkbox" checked={value.clear} onChange={e=>change({clear:e.target.checked})}/> Clear current {title.toLowerCase()}</label>}
      {!value.clear && <>
        <label>{title} (€)<input inputMode="decimal" placeholder="Amount in euros" value={value.amount} onChange={e=>change({amount:e.target.value})}/></label>
        {kind==='wageRequest' && <label>Wage period<select value={value.period} onChange={e=>change({period:e.target.value as Input['period']})}>
          <option value="">Select period</option><option value="year">Per year</option><option value="week">Per week</option>
        </select></label>}
        <label>{title} source<input value={value.source} onChange={e=>change({source:e.target.value})}/></label>
        <label>{title} in-game date<input type="date" value={value.date} onChange={e=>change({date:e.target.value})}/></label>
      </>}
    </details>
  }
  return <>
    <h2>Record terms for {label}</h2>
    <p>Imported valuation · {valuation(costs(c.market!,original as typeof row,null,null,{}))}<br/>Current annual pay · {currentAnnualPay(row.financials.currentWage)}</p>
    <p>Leave a section blank to keep its current value. Enter 0 to confirm a zero amount.</p>
    <div>{field('askingPrice','Asking price',active.price)}{field('wageRequest','Requested wage',active.wage)}</div>
    {!!history.length && <details><summary>Quote history ({history.length})</summary>
      {history.map(q=><p key={q.id}>{q.kind==='askingPrice'?'Asking price':'Requested wage'} · {quoteText(q)} · {q===active.price||q===active.wage?'Current':'Historical'}</p>)}
    </details>}
  </>
}

export function QuoteComparison({c,left,right}:{c:Controller;left:string;right:string}){
  const p=c.p!,pair=p.workspace.comparison
  const a=activeTerms(p,pair.leftPlayerId!),b=activeTerms(p,pair.rightPlayerId!)
  if(!a.price&&!a.wage&&!b.price&&!b.wage)return null
  const {transferCap,annualWageCap}=c.controls!.applied
  function difference(x:number,y:number,measure:string){
    return x===y?'Equal '+measure:(x<y?left:right)+' has the lower '+measure+' by '+euros(Math.abs(x-y))
  }
  function limit(value:number|undefined,cap:number|null,unit='cap'){
    if(value===undefined||cap===null)return ''
    return value<=cap?' · Within '+unit:' · '+euros(value-cap)+' over '+unit
  }
  return <section className={s.panel} aria-label="Compare quotes">
    <h2>Quoted terms</h2>
    <div className={s.grid}>{[a,b].map((v,k)=>{
      const id=k?pair.rightPlayerId!:pair.leftPlayerId!,label=k?right:left
      return <div key={id}><h3>{label}</h3>
        <p>Asking price · {v.price?quoteText(v.price):'Unknown'}{limit(v.fee,transferCap)}</p>
        <p>Requested wage · {v.wage?quoteText(v.wage):'Unknown'}{v.wage?.amount.period==='week'?' · '+euros(v.annual!)+' per year':''}{limit(v.annual,annualWageCap,'annual cap')}</p>

      </div>
    })}</div>
    {a.fee!==undefined&&a.annual!==undefined&&b.fee!==undefined&&b.annual!==undefined?
      <div className={s.feature}><p>{difference(a.fee,b.fee,'asking price')}</p><p>{difference(a.annual,b.annual,'annual wage request')}</p></div>:
      <p>Record both prices and both wage requests to compare quotes.</p>}
    <p>Weekly requests use 52 weeks per year. Prices and wages are checked separately.</p>
  </section>
}
