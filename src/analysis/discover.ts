import { divisionIndex } from '../import/divisions'
import { ownership, type Market } from '../import/market'
import { costs, type Terms } from './costs'
import { measures, quartile } from './rates'

export type Filters = {
  division: string | null
  minimumMinutes: number
  fixedMinimum: number | null // ten-thousandths, null selects top quarter
  transferCap: number | null // cents
  annualWageCap: number | null
  maximumAge: number | null
  includeOverlaps: boolean
  keepUnknownWages: boolean
}

export function defaults(market: Market): Filters {
  return { division:market.scope.division ?? null, minimumMinutes:900, fixedMinimum:null, transferCap:null,
    annualWageCap:null, maximumAge:null, includeOverlaps:true, keepUnknownWages:true }
}

const profiles = ['Frequent shooter','High-quality chances','Creates for others'] as const
type Profile = typeof profiles[number]
type Ranked = { rate:number; price:{ lowMinor:number; highMinor:number } | null; id:string; record:number }

function order(a: Ranked, b: Ranked) {
  return b.rate - a.rate || (a.price?.highMinor ?? Infinity) - (b.price?.highMinor ?? Infinity) || a.record - b.record
}

function frontier(rows: Ranked[], endpoint: 'lowMinor' | 'highMinor') {
  // In descending output order, only a cheaper endpoint can improve the frontier.
  const priced = rows.flatMap(r => r.price ? [{ id:r.id, rate:r.rate, cost:r.price[endpoint] }] : [])
  priced.sort((a,b) => b.rate-a.rate || a.cost-b.cost)
  let best = Infinity, bestRate = -1
  const ids: string[] = []
  for (const r of priced) {
    if (r.cost < best || (r.cost === best && r.rate === bestRate)) {
      best = r.cost
      bestRate = r.rate
      ids.push(r.id)
    }
  }
  return ids.reverse()
}

function highlights(rows: (Ranked & { fee:string })[], capped: boolean) {
  const cards: { id:string; reason:string; tied:string[] }[] = []
  function top(group: Ranked[], reason:string) {
    const first = group[0]
    if (!first) return
    cards.push({ id:first.id, reason, tied:group.filter(r => r.rate === first.rate).map(r => r.id) })
  }
  if (capped) {
    top(rows.filter(r => r.fee === 'fit'), 'Top rate · range fits')
    top(rows.filter(r => r.fee === 'overlap'), 'Top rate · check price')
  } else {
    top(rows, 'Top rate')
    const minimum = rows.reduce((best,r) => Math.min(best,r.price?.highMinor ?? Infinity), Infinity)
    const cheapest = rows.filter(r => r.price?.highMinor === minimum)
    if (cheapest[0]) {
      if (cheapest[0].id === cards[0]?.id) cards[0].reason += ' · lowest upper estimate'
      else cards.push({ id:cheapest[0].id, reason:'Lowest upper estimate', tied:cheapest.map(r => r.id) })
    }
  }
  return cards
}

export function restrictionFor(f:Filters, age:unknown, cost:Pick<ReturnType<typeof costs>,'fee'|'pay'>) {
  return f.maximumAge !== null && (typeof age !== 'number' || age > f.maximumAge) ? 'Age outside filter'
    : cost.fee === 'above' ? 'Above transfer cap'
    : cost.pay === 'above' ? 'Above wage cap'
    : f.transferCap !== null && cost.fee === 'unavailable' ? 'Unavailable'
    : f.transferCap !== null && cost.fee === 'unknown' ? 'Missing valuation'
    : cost.fee === 'overlap' && !f.includeOverlaps ? 'Range crosses cap'
    : cost.pay === 'unknown' && !f.keepUnknownWages ? 'Unknown wage' : null
}

export function discover(market: Market, f = defaults(market), terms: Terms = {}) {
  for (const value of [f.minimumMinutes, f.fixedMinimum, f.transferCap, f.annualWageCap, f.maximumAge])
    if (value !== null && (!Number.isSafeInteger(value) || value < 0)) throw Error('Invalid filter value')

  const index=divisionIndex(market.rows)
  const across=index.names.length>1 && (!f.division || !index.names.includes(f.division))
  const records = market.rows.map((row,i) => {
    const division=index.keys[i]!
    const stats = measures(row, market.scope.rateVerified && !!market.scope.period)
    const owner = ownership(row, market)
    const block = owner !== 'Market' ? owner
      : !division ? 'Division unknown'
      : !across && division !== f.division ? 'Outside division'
      : !stats.central ? 'Not a central striker'
      : stats.primary.value === null ? stats.primary.reason : null
    const eligible = !block && stats.minutes >= f.minimumMinutes
    const short = !block && !eligible && stats.minutes >= 600
    return { row, stats, block, eligible, short, division }
  })
  const peers = records.filter(r => r.eligible)
  function reference(group:typeof peers){
    const rates=group.map(r=>r.stats.primary.value!)
    const benchmarks=profiles.map(name=>{
      const values=group.map(r=>r.stats.metrics[name]).filter(v=>v!==null)
      return {name,count:values.length,minimum:values.length>=20?quartile(values,3):null}
    })
    return {median:quartile(rates,2),threshold:f.fixedMinimum??(group.length>=20?quartile(rates,3):null),benchmarks}
  }
  const groups=new Map<string,typeof records>()
  if(across)for(const record of records){
    if(!record.division)continue
    const group=groups.get(record.division)??[]
    group.push(record)
    groups.set(record.division,group)
  }
  const divisions=Array.from(groups,([name,group])=>{
    const eligible=group.filter(r=>r.eligible)
    const locations=[...new Set(group.map(r=>String(r.row.context.basedIn?.value??'')).filter(Boolean))].sort()
    return {name,locations,rows:group.length,eligible:eligible.length,matching:0,...reference(eligible)}
  })
  const byDivision=new Map(divisions.map(d=>[d.name,d]))
  const summary=reference(across?[]:peers)
  const {threshold,median,benchmarks}=summary
  const inspected = records.map(({ row, stats, block, eligible, short, division }) => {
    const local=byDivision.get(division)
    const {threshold,benchmarks}=local??summary
    const cost = costs(market, row, f.transferCap, f.annualWageCap, terms)
    const age = row.context.ageYears?.value
    const tags: Profile[] = []
    if (eligible) for (const { name, minimum } of benchmarks) {
      const value = stats.metrics[name]
      if (minimum !== null && value !== null && value * 100 >= minimum) tags.push(name)
    }
    const performance = block ?? (!eligible && !short ? 'Below minutes floor'
      : threshold === null ? 'Choose a fixed minimum'
      : stats.primary.value! * 100 < threshold ? 'Below scoring threshold' : null)
    const restriction = restrictionFor(f,age,cost)
    if(local && eligible && !performance && !restriction)local.matching++
    return { row, stats, eligible, short, tags, division, ...cost, performance, restriction, reason:performance ?? restriction }
  })

  const qualified = inspected.flatMap(r => r.performance === null
    ? [{ ...r, id:r.row.playerId!, record:r.row.recordNumber, rate:r.stats.primary.value! }] : []).sort(order)
  const leads = qualified.filter(r => r.eligible)
  const visible = leads.filter(r => !r.restriction)
  const watch = qualified.filter(r => r.short && !r.restriction)
  const count = (fee:string) => leads.filter(r => r.fee === fee).length
  const hiddenForWages = leads.filter(r => r.restriction === 'Unknown wage').length
  const empty = visible.length ? null : market.scope.ownClubCheck === 'unconfirmed' ? 'Confirm your club at import to rank players.'
    : !f.division && !across ? 'No known division. Inspect the imported rows.'
    : !peers.length ? 'No eligible players. Review minutes and source evidence.'
    : across && divisions.every(d=>d.threshold===null) ? 'No division has 20 eligible peers. Choose a fixed minimum.'
    : !across && threshold === null ? 'Fewer than 20 peers. Choose a fixed minimum.'
    : !leads.length ? 'No player meets the scoring threshold.'
    : hiddenForWages ? 'Include unknown wages to restore ' + hiddenForWages + (hiddenForWages === 1 ? ' lead.' : ' leads.')
    : 'No leads match these restrictions. Review age, valuations and wages.'
  return { divisions, byDivision, filters:f, inspected, eligible:peers.length, median, threshold, benchmarks, leads, visible, watch, empty, hiddenForWages,
    visibleIds:visible.map(r => r.id),
    counts:{ fits:count('fit'), overlaps:count('overlap'), above:count('above'),
      unknown:count('unknown'), unavailable:count('unavailable'),
      pending:visible.filter(r => f.annualWageCap !== null && (r.pay === 'overlap' || r.pay === 'unknown')).length },
    upper:frontier(visible,'highMinor'), lower:frontier(visible,'lowMinor'),
    cards:across?[]:highlights(visible, f.transferCap !== null) }
}
