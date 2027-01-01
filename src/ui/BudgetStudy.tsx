import { useMemo, useState } from 'react'
import { feeSteps, scenario, type Step } from '../analysis/budget'
import { ProfileRows } from './PeerProfile'
import { decimal, parseDecimal, PreviewStatus } from './FilterEditor'
import { minutes, name, price, rate, rowSuffixes, useModal, type Results } from './Evidence'
import s from './App.module.css'
import b from './BudgetStudy.module.css'

const fee=(value:number)=>'€'+decimal(value,8)+'m'
const production=(value:number)=>rate(value*100)
const groups={fit:'Full fits',overlap:'Check price',above:'Above cap',unknown:'No estimate',unavailable:'Not for sale'}
type Group=keyof typeof groups

// Keep a stable local scale around the applied decision, even while typing a test cap.
function chartLimit(steps:Step[], base:number) {
  const current=steps.filter(step=>step.cap<=base).at(-1)
  const target=steps.find(step=>step.cap>base && step.best>(current?.best??-1))
    ?? steps.find(step=>step.cap>base)
  const edge=target?.cap??base
  if(!edge) return 0
  const unit=10**Math.max(0,Math.floor(Math.log10(edge))-1)*5
  return Math.min(Number.MAX_SAFE_INTEGER,(Math.floor(edge/unit)+1)*unit)
}

function Curve({steps,cap,base,best}:{steps:Step[];cap:number;base:number;best:number|null}) {
  const [full,setFull]=useState(false)
  const first=steps[0], last=steps.at(-1)
  if(!first || !last) return <p>No usable transfer estimates. Check values in the export.</p>
  const limit=chartLimit(steps,base)
  const zoom=limit<last.cap && cap<=limit
  const ceiling=zoom && !full ? limit : Math.max(last.cap,cap)
  const visible=steps.filter(step=>step.cap<=ceiling)
  if(!ceiling) return <p>All priced leads have zero transfer estimates. Check terms in FM.</p>
  const high=Math.max(1,visible.at(-1)!.best), low=Math.max(0,first.best-2)
  const x=(value:number)=>value/ceiling*1000
  const y=(value:number)=>146-132*(value-low)/(high-low)
  let path='M'+x(first.cap)+' '+y(first.best)
  for(const point of visible.slice(1)) path+=' H'+x(point.cap)+' V'+y(point.best)
  path+=' H1000'
  return <>
  <div className={b.plot} aria-hidden="true">
    <span>{production(high)}</span>
    {best!==null && <div className={b.marker}><i style={{left:x(cap)/10+'%',top:y(best)/160*100+'%'}}/></div>}
    <svg viewBox="0 0 1000 160" preserveAspectRatio="none">
      <path d="M0 14 H1000 M0 80 H1000 M0 146 H1000" stroke="#d5ded8" fill="none" vectorEffect="non-scaling-stroke"/>
      <path d={path} stroke="var(--pine)" strokeWidth="3" fill="none" vectorEffect="non-scaling-stroke"/>
      <path d={'M'+x(cap)+' 0 V160'} stroke="#a3540b" strokeDasharray="5 4" strokeWidth="2" vectorEffect="non-scaling-stroke"/>
    </svg>
    <span className={b.low}>{production(low)}</span>
    <div><span>€0</span><span>{fee(ceiling)}</span></div>
  </div>
  <div className={b.legend}>
    <span>Dashed line · {fee(cap)} test cap</span>
    {zoom && <button onClick={()=>setFull(!full)}>{full?'Zoom to '+fee(limit):'Full range · '+fee(last.cap)}</button>}
  </div>
  </>
}

export function BudgetStudy({result,inspect,close,review,confirmed}:{
  result:Results; inspect:(row:string)=>void; close:()=>void; review:(cap:number)=>void; confirmed:boolean
}) {
  const ref=useModal()
  const steps=useMemo(()=>feeSteps(result.leads),[result])
  const applied=result.filters.transferCap
  const start=applied??steps[0]?.cap??0
  const [input,setInput]=useState(decimal(start,8))
  const cap=parseDecimal(input,8)
  const view=useMemo(()=>cap===null?null:scenario(result,cap),[result,cap])
  const suffix=useMemo(()=>rowSuffixes(result.leads.map(i=>i.row)),[result])
  const [opponent,compare]=useState<string>()
  const [choice,choose]=useState<Group>('fit')
  const [limit,show]=useState(10)
  const [stepLimit,moreSteps]=useState(25)
  function change(value:string) {setInput(value);show(10)}
  const next=steps.find(i=>cap!==null && i.cap>cap)
  const better=steps.find(i=>cap!==null && i.cap>cap && i.best>(view?.best??-1))
  const selected=view?.groups[choice]??[]
  const best=view?.leaders[0]
  const other=opponent && selected.find(i=>i.id===opponent)
  const label=(i:Results['leads'][number])=>name(i)+suffix(i.row)
  return <dialog ref={ref} className={b.study} aria-labelledby="budget-title" onCancel={close}>
    <div className={s.line}><span className={s.eyebrow}>Fee preview</span><button onClick={close}>Close ×</button></div>
    <h2 id="budget-title">Test a transfer budget</h2>
    <p>{result.leads.length} scoring leads from {result.eligible} eligible players · Applied cap {applied===null?'off':fee(applied)}
      {!confirmed && <strong className={b.warning}> · Match coverage unconfirmed</strong>}</p>
    <div className={b.controls}>
      <label>Test cap (€ millions)
        <input inputMode="decimal" aria-invalid={cap===null} aria-describedby={cap===null?'cap-error':undefined}
          value={input} onChange={e=>change(e.target.value)}/>
      </label>
      {(applied!==null || steps.length>0) && <button className={s.outline} onClick={()=>change(decimal(start,8))}>{applied===null?'First fit':'Reset to applied'}</button>}
      {next && next!==better && <button className={s.outline} onClick={()=>change(decimal(next.cap,8))}>Next fit · {fee(next.cap)}</button>}
      {better && <button className={s.outline} onClick={()=>change(decimal(better.cap,8))}>{best?'Higher rate':'First full fit'} · {fee(better.cap)}</button>}
    </div>
    {view && cap!==null ? <>
      <PreviewStatus text={fee(cap)+', '+view.groups.fit.length+' full fits, '+view.groups.overlap.length+' crossing. '+(best?'Best rate '+production(best.rate):'No full fit')}/>
      <div className={b.overview}>
        <div>
          <h3>Best rate by transfer cap</h3>
          <Curve steps={steps} cap={cap} base={start} best={view.best}/>
        </div>
        <div className={b.insight}>
          <span>{best?'Best full fit':'No full fits'}</span>
          {best && <><strong>{production(best.rate)}</strong>
            <b>{label(best)}{view.leaders.length>1?' + '+(view.leaders.length-1)+' tied':''}</b></>}
          <p>{better?(best?'First higher rate at ':'First fit at ')+fee(better.cap)+' · '+production(better.best)
            :best?'No higher rate among priced leads.':'No priced leads to test.'}</p>
        </div>
      </div>
      <p>Rate = expected goals per 90 minutes excluding penalties. Estimates only. Check wages separately.</p>
      {(result.filters.maximumAge!==null || result.filters.annualWageCap!==null || !result.filters.keepUnknownWages) && <p>Fee groups include leads hidden by age or wage filters.</p>}
      <details><summary>All fee steps ({steps.length})</summary>
        <div className={b.steps}><table><thead><tr><th>Test cap</th><th>Full fits</th><th>Best rate</th></tr></thead>
          <tbody>{steps.slice(0,stepLimit).map(step=><tr key={step.cap}><td><button onClick={()=>change(decimal(step.cap,8))}>{fee(step.cap)}</button></td>
            <td>{step.count}</td><td>{production(step.best)}</td></tr>)}</tbody></table>
          {stepLimit<steps.length && <button onClick={()=>moreSteps(stepLimit+25)}>More steps ({steps.length-stepLimit} left)</button>}
        </div>
      </details>
      <div className={b.groups} role="group" aria-label="Fee groups">
        {(Object.keys(groups) as Group[]).map(key=><button key={key} aria-pressed={choice===key}
          onClick={()=>{choose(key);show(10)}}>{groups[key]} ({view.groups[key].length})</button>)}
      </div>
      {choice==='overlap' && <p>Only part of each estimate fits. Ask the club for a quote and check wage demands.</p>}
      {!selected.length && <p>No players in this group at {fee(cap)}.</p>}
      {selected.slice(0,limit).map(i=><div key={i.id} className={b.player}>
        <button onClick={()=>inspect(i.row.id)}>{label(i)}</button>
        <span>{minutes(i.row)} min</span><b>{production(i.rate)}</b><span className={b.money}>{price(i,true)}
          {choice==='overlap' && i.price && <small>Within cap · {fee(i.price.lowMinor)}{i.price.lowMinor!==cap && ' – '+fee(cap)}</small>}
        </span>
        {best && best!==i && <button className={b.compare} aria-label={'Compare '+label(i)+' with '+label(best)} onClick={()=>compare(i.id)}>Compare</button>}
      </div>)}
      {other && best && <QuickComparison result={result} best={best} other={other} left={label(best)} right={label(other)}
        cap={cap} status={groups[choice]} confirmed={confirmed} close={()=>compare(undefined)}/>}
      {selected.length>limit && <button onClick={()=>show(limit+20)}>Show more ({selected.length-limit} remaining)</button>}
      <div className={b.footer}>
        <span>{view.shown} would show in Discover with all filters. Crossing ranges {result.filters.includeOverlaps?'included':'excluded'}.</span>
        {applied!==cap && <button className={s.primary} onClick={()=>review(cap)}>Review in filters →</button>}
      </div>
    </>:<p id="cap-error" role="alert">Enter a nonnegative euro amount in millions with up to eight decimal places.</p>}
  </dialog>
}


type Lead=Results['leads'][number]
function QuickComparison({result,best,other,left,right,cap,status,confirmed,close}:{
  result:Results; best:Lead; other:Lead; left:string; right:string; cap:number; status:string; confirmed:boolean; close:()=>void
}){
  const ref=useModal()
  return <dialog ref={ref} className={b.study} aria-labelledby="quick-title" onCancel={e=>{e.stopPropagation();close()}}>
    <div className={s.line}><span className={s.eyebrow}>Fee preview · {fee(cap)}</span><button onClick={close}>Back to fees</button></div>
    <h2 id="quick-title">Compare with the best full fit</h2>
    <p>Temporary comparison · Explorer selections stay unchanged.
      {!confirmed && <strong className={b.warning}> Match coverage unconfirmed.</strong>}</p>
    <div className={b.pair}>
      {[best,other].map((i,index)=><div key={i.id}>
        <strong>{index===0?left:right}</strong>
        <span>{minutes(i.row)} min · {price(i,true)}</span>
        <span>{index===0||status===groups.fit?'Full fit':status}</span>
      </div>)}
    </div>
    <ProfileRows result={result} a={best} b={other} left={left} right={right}/>
    <p>Verify fees and wage demands in FM before deciding.</p>
  </dialog>
}
