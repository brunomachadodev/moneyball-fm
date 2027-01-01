import { classify } from './costs'
import { restrictionFor, type discover } from './discover'

type Results = ReturnType<typeof discover>
type Lead = Results['leads'][number]
export type Step = { cap:number; best:number; count:number }

// All scoring leads, before age and wage restrictions, like the Discover fee counts.
// Keep plateaus so the next choice and the next rate improvement can differ.
export function feeSteps(leads:readonly Lead[]) {
  const priced=leads.flatMap(lead=>lead.price ? [{cap:lead.price.highMinor,rate:lead.rate}] : [])
    .sort((a,b)=>a.cap-b.cap)
  const steps:Step[]=[]
  for (const [index,{cap,rate}] of priced.entries()) {
    const last=steps.at(-1)
    const step={cap,best:Math.max(last?.best??rate,rate),count:index+1}
    if (last?.cap===cap) steps[steps.length-1]=step
    else steps.push(step)
  }
  return steps
}

export function scenario(result:Results, cap:number) {
  if (!Number.isSafeInteger(cap) || cap<0) throw Error('Invalid transfer cap')
  const filters={...result.filters,transferCap:cap}
  const groups={fit:[] as Lead[],overlap:[] as Lead[],above:[] as Lead[],
    unknown:[] as Lead[],unavailable:[] as Lead[]}
  let shown=0
  for (const lead of result.leads) {
    const fee=lead.fee==='unavailable' ? 'unavailable' : classify(lead.price,cap)
    if (fee==='unrestricted') throw Error('Missing transfer cap')
    groups[fee].push(lead)
    if (!restrictionFor(filters,lead.row.context.ageYears?.value,{fee,pay:lead.pay})) shown++
  }
  // Discover already sorts by descending rate, then upper estimate and record.
  const best=groups.fit[0]?.rate??null
  const leaders=groups.fit.filter(i=>i.rate===best)
  return {groups,best,leaders,shown}
}
