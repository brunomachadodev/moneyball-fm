import { scoringRate } from '../analysis/rates'
import { evidence, type Column, type Evidence } from './evidence'

// Independent of price, position and minutes cutoffs. Review the evidence before ranking.
export function quality(rows:Iterable<Evidence>,verified=false) {
  const counts={usable:0,rateOnly:0,zero:0,minutesMissing:0,missing:0,conflicts:0,invalid:0}
  const examples:number[]=[]
  let record=0
  for(const {performance:p} of rows){
    record++
    if(p.minutes?.value===0){counts.zero++;continue}
    if(!p.minutes?.value)counts.minutesMissing++
    else {
      const rate=scoringRate(p,verified)
      if(rate.value!==null){counts.usable++;continue}
      if(rate.reason==='Rate conflicts with total')counts.conflicts++
      else if(rate.reason!=='Missing or unverified rate')counts.invalid++
      else if(scoringRate(p,true).value!==null){counts.rateOnly++;continue}
      else counts.missing++
    }
    if(examples.length<5)examples.push(record)
  }
  return {...counts,examples}
}

export function squadPreview(columns:Column[],records:string[][],sourceDigest:string){
  const at=(field:string)=>columns.findIndex(c=>c.field===field)
  const name=at('displayName'),club=at('club'),position=at('positionText')
  if(name<0)throw Error('Missing Player column. Choose an English First Team view with Player, Minutes and Non Penalty Expected Goals.')
  const missing=[]
  if(at('minutes')<0)missing.push('Minutes')
  if(at('nonPenaltyExpectedGoals')<0 && at('nonPenaltyExpectedGoalsPer90')<0)
    missing.push('Non Penalty Expected Goals (NP-xG or NP-xG/90)')
  const clubs=new Set<string>()
  let named=0
  function* samples(){
    for(const values of records){
      const sample=evidence(columns,values)
      if(sample.context.displayName?.value)named++
      if(sample.context.club?.value)clubs.add(String(sample.context.club.value))
      yield sample
    }
  }
  const checks=quality(samples())
  if(!named)throw Error('No named players. Check the Player column and export the First Team list again.')
  return {checks,missing,sourceDigest,clubs:clubs.size,
    choices:records.map((r,k)=>[k+1,r[name],r[club],r[position]].filter(Boolean).join(' · '))}
}
export type SquadPreview=ReturnType<typeof squadPreview>
