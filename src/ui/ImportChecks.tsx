import type { quality } from '../import/quality'
import s from './App.module.css'

export function ScoringChecks({checks,rows,verified=false}:{checks:ReturnType<typeof quality>;rows:number;verified?:boolean}){
  const q=verified?{...checks,usable:checks.usable+checks.rateOnly,rateOnly:0}:checks
  const issues=[
    [q.zero,'zero minutes'],[q.minutesMissing,'missing or invalid minutes'],
    [q.missing,'missing expected goals'],[q.invalid,'invalid scoring evidence'],
    [q.conflicts,'rate conflicts with total'],[q.rateOnly,'rate only · verify period and units']
  ] as const
  return <div className={s.checks}>
    <strong>{q.usable} of {rows} {rows===1?'row has':'rows have'} a usable scoring rate</strong>
    <p>Expected goals per 90 excluding penalties, before filters and club checks.</p>
    {q.usable!==rows && <p>{issues.filter(([count])=>count).map(([count,label])=>count+' '+label).join(' · ')}</p>}
    {q.examples.length>0 && <p>Check source records {q.examples.join(', ')}{q.conflicts>0?' · Conflicting rates stay out of rankings.':''}</p>}
    {!q.usable && !q.rateOnly && <p className={s.warning}>No scoring comparisons yet. Check Minutes and Non Penalty Expected Goals in FM.</p>}
  </div>
}

export function checkCount(expected:string,actual:number){
  const count=expected===''?null:Number(expected)
  return {count,badCount:count!==null && (!/^\d+$/.test(expected)||!Number.isSafeInteger(count)||count<1),mismatch:count!==null && count!==actual}
}

export function CountCheck({actual,expected}:{actual:number;expected:string}){
  const difference=Number(expected)-actual
  return <div aria-live="polite" className={s.countCheck}>
    {expected===''?'Count unchecked · Enter the number of players you intended to export.':
      checkCount(expected,actual).badCount?'Enter a positive whole number.':
      difference===0?'Row count matches FM. Check that the players and match scope are right.':
      <p className={s.warning}>{actual} rows read · {Math.abs(difference)} {difference>0?'fewer':'more'} than expected. Check filters, selected players and the current page in FM. Export again for the intended list.</p>}
    {actual===10000 && <p className={s.warning}>At the 10,000-row limit. Check whether FM found more players than it displayed.</p>}
  </div>
}
