import { useMemo, useRef, useState } from 'react'
import { chartData, closeFee, type Chart, type Point } from '../analysis/charts'
import { decimal } from './FilterEditor'
import { minutes, name, price, rowSuffixes, useModal, type Results } from './Evidence'
import { MarketPlot } from './MarketPlot'
import m from './MarketCharts.module.css'
import s from './App.module.css'

const titles={
  fee:['Price vs production','Upper estimate','Expected goals per 90 excluding penalties'],
  shots:['Volume vs quality','Shots per 90','Expected goals per shot'],
  goals:['Goals vs expectation','Expected goals','Goals scored'],
} as const
const amount=(value:number)=>'€'+decimal(value,8)+'m'
const metric=(value:number)=>(value/100).toFixed(2)
const perPage=10
function ceiling(n:number){
  const unit=2*10**Math.max(0,Math.floor(Math.log10(Math.max(n,1)))-1)
  return Math.max(unit,Math.ceil(n*1.03/unit)*unit)
}

export function MarketCharts({result,confirmed,close,inspect}:{
  result:Results;confirmed:boolean;close:()=>void;inspect:(row:string)=>void
}){
  const ref=useModal()
  const card=useRef<HTMLDivElement>(null)
  const [kind,setKind]=useState<Chart>('fee')
  const [full,expand]=useState(false)
  const [pin,pick]=useState<string>()
  const [query,search]=useState('')
  const [page,go]=useState(0)
  const [sort,order]=useState({key:'y' as 'x'|'y',descending:true})
  const cap=result.filters.transferCap
  const data=useMemo(()=>chartData(result,kind),[result,kind])
  const canZoom=kind==='fee' && data.points.some(p=>p.x>closeFee) && data.points.some(p=>p.x<=closeFee)
  const zoom=canZoom && !full
  const points=useMemo(()=>zoom?data.points.filter(p=>p.x<=closeFee):data.points,[zoom,data])
  const suffix=useMemo(()=>rowSuffixes(result.inspected.map(i=>i.row)),[result])
  const label=(p:Point)=>name(p.item)+suffix(p.item.row)
  const active=points.find(p=>p.item.row.id===pin)??points.find(p=>p.item.row.playerId===result.cards[0]?.id)??points[0]
  const matches=useMemo(()=>{
    const key=query.trim().toLowerCase()
    return points.filter(p=>name(p.item).toLowerCase().includes(key))
      .sort((a,b)=>(a[sort.key]-b[sort.key])*(sort.descending?-1:1)||a.item.row.recordNumber-b.item.row.recordNumber)
  },[points,query,sort])
  const [,horizontal,vertical]=titles[kind]
  const maxX=ceiling(points.reduce((max,p)=>Math.max(max,p.x),0))
  const maxY=ceiling(points.reduce((max,p)=>Math.max(max,p.y),0))
  const total=kind==='goals'
  const money=kind==='fee'
  const x={label:horizontal,max:zoom?closeFee:total?Math.max(maxX,maxY):maxX,display:money?amount:metric}
  const y={label:vertical,max:total?Math.max(maxX,maxY):maxY,display:total?(value:number)=>String(value/100):metric}
  const shared=active?points.filter(p=>p.x===active.x && p.y===active.y):[]
  const next=active && shared.length>1 ? shared[(shared.indexOf(active)+1)%shared.length] : null
  function sortBy(key:'x'|'y'){
    order({key,descending:sort.key!==key||!sort.descending})
    go(0)
  }
  function heading(key:'x'|'y',title:string){
    return <th scope="col" aria-sort={sort.key===key?(sort.descending?'descending':'ascending'):'none'}>
      <button onClick={()=>sortBy(key)}>{title}{sort.key===key?(sort.descending?' ↓':' ↑'):''}</button>
    </th>
  }
  return <dialog ref={ref} className={m.study} onCancel={close} aria-labelledby="market-charts">
    <div className={s.line}><h2 id="market-charts">Market charts</h2><button onClick={close}>Close ×</button></div>
    <div className={m.switch} role="group" aria-label="Choose chart">
      {(Object.keys(titles) as Chart[]).map(key=><button key={key} aria-pressed={kind===key}
        onClick={()=>{if(!pin && active)pick(active.item.row.id);setKind(key);go(0);search('')}}>{titles[key][0]}</button>)}
    </div>
    <p role="status">{points.length} of {result.eligible} eligible plotted · {result.filters.minimumMinutes}+ minutes
      {zoom && ' · '+(data.points.length-points.length)+' above €40m'}
      {data.missing>0 && ' · '+data.missing+' missing or unusable'}
      {data.unavailable>0 && ' · '+data.unavailable+' not for sale'}
      {!confirmed && <strong> · Match coverage unconfirmed</strong>}</p>
    {canZoom && <button className={s.outline} onClick={()=>{expand(!full);go(0)}}>{full?'Zoom to €40m':'Show all estimates'}</button>}
    {pin && active?.item.row.id!==pin && <p>Previous selection outside this chart. {active && 'Showing another plotted player.'}</p>}
    {active ? <>
      <div className={m.layout}>
        <MarketPlot points={points} x={x} y={y} active={active} diagonal={total} cap={money?cap:null} select={p=>pick(p.item.row.id)}/>
        <div ref={card} tabIndex={-1} className={m.card} aria-live="polite">
          <small>Selected player</small>
          <h3>{label(active)}</h3>
          <span>{active.item.row.context.club?.raw} · {minutes(active.item.row)} min</span>
          <dl><dt>{horizontal}</dt><dd>{x.display(active.x)}</dd>
            <dt>{vertical}</dt><dd>{y.display(active.y)}</dd></dl>
          {money && <span>{price(active.item,true)} · {{fit:'Full fit',overlap:'Check price',above:'Above cap',unrestricted:'No cap',unknown:'Unknown',unavailable:'Unavailable'}[active.item.fee]}</span>}
          {total && <span>Goals minus expected · {active.y>active.x?'+':''}{metric(active.y-active.x)}</span>}
          {kind==='shots' && <span>Free-kick shots · {String(active.item.row.performance.freeKickShots?.value??'Unknown')}</span>}
          {next && <button onClick={()=>pick(next.item.row.id)}>Next of {shared.length} at this point</button>}
          <button className={s.primary} onClick={()=>inspect(active.item.row.id)}>View evidence →</button>
        </div>
      </div>
      <p>{money?(cap===null?'No transfer cap. ':cap>x.max?'Cap above chart range. ':'Dashed line · '+amount(cap)+' cap. ')+
        'Estimates can cross the cap. Check fees and wages in FM.':total?
        'Dashed line marks equal totals. Expected goals include penalties and equal goals minus reported overperformance. Past differences cannot predict a rebound.':
        'Both axes use all shots. Chance quality tells you what kinds of opportunities a player gets.'}</p>
      <p>Choose a point or select a player below. Budget filters leave the peer group unchanged.</p>
      <label>Find a plotted player<input type="search" value={query} onChange={e=>{search(e.target.value);go(0)}}/></label>
      <table className={m.list} aria-label={titles[kind][0]}>
        <thead><tr><th scope="col">Player · {matches.length}</th>{heading('x',horizontal)}{heading('y',vertical)}</tr></thead>
        <tbody>
        {matches.slice(page*perPage,(page+1)*perPage).map(p=><tr key={p.item.row.id}>
          <td><button aria-pressed={p===active} onClick={()=>{pick(p.item.row.id);card.current?.focus()}}>{label(p)}</button></td>
          <td>{x.display(p.x)}</td><td>{y.display(p.y)}</td>
        </tr>)}
        </tbody>
      </table>
      {!matches.length && <p role="status">No plotted player matches that name. Clear the search to see the full list.</p>}
      {matches.length>perPage && <div className={s.line}>
        <button disabled={!page} onClick={()=>go(page-1)}>Previous</button>
        <span>Page {page+1} of {Math.ceil(matches.length/perPage)}</span>
        <button disabled={(page+1)*perPage>=matches.length} onClick={()=>go(page+1)}>Next</button>
      </div>}
    </>:<p>{money?'Check transfer estimates.':total?'Include Goals and xG-OP (expected goals overperformance) in the same export.':'Include shots, minutes and expected goals per shot.'} No usable pairs.</p>}
  </dialog>
}
