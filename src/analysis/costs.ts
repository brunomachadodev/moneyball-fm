import type { Market } from '../import/market'
import type { Row } from '../import/reader'

export type Range = { lowMinor: number; highMinor: number }
type Amount = Range & { currency: string; period: 'year' | 'week' | 'once' }
export type Request = { playerId: string; amount: Amount; gameDate: string; source: string }
export type Confirmation = {
  sourceId: string; lowPosition: number; highPosition: number
  currency: string; period: string; source: string; recordedAt: string
}
export type Terms = { confirmation?: Confirmation; requests?: ReadonlyMap<string, Request> }

export function classify(range: Range | null, cap: number | null) {
  if (!range) return 'unknown'
  if (cap === null) return 'unrestricted'
  if (range.highMinor <= cap) return 'fit'
  return range.lowMinor <= cap ? 'overlap' : 'above'
}

function compatible(value: unknown, period: string): value is Amount {
  if (!value || typeof value !== 'object') return false
  const m = value as Amount
  return m.currency === 'EUR' && m.period === period && Number.isSafeInteger(m.lowMinor) &&
    Number.isSafeInteger(m.highMinor) && m.lowMinor >= 0 && m.highMinor >= m.lowMinor
}

function annual(m: Amount) {
  if (!compatible(m, 'week') && !compatible(m, 'year')) return null
  const point = m.lowMinor * (m.period === 'week' ? 52 : 1)
  return m.lowMinor === m.highMinor && Number.isSafeInteger(point) ? point : null
}

function demand(market: Market, row: Row, terms: Terms) {
  const request = row.playerId && terms.requests?.get(row.playerId)
  if (request && request.playerId === row.playerId && request.source.trim() && request.gameDate) {
    const amount = annual(request.amount)
    if (amount !== null) return { range:{ lowMinor:amount, highMinor:amount }, basis:'Request' }
  }
  const c = terms.confirmation
  const { expectedWageLow: low, expectedWageHigh: high } = row.financials
  if (c && c.sourceId === market.id && c.source.trim() && c.recordedAt && c.currency === 'EUR' &&
      c.period === 'year' && low?.columnPosition === c.lowPosition && high?.columnPosition === c.highPosition &&
      compatible(low.value, 'year') && compatible(high.value, 'year')) {
    const lowMinor = annual(low.value), highMinor = annual(high.value)
    if (lowMinor !== null && highMinor !== null && highMinor >= lowMinor)
      return { range:{ lowMinor, highMinor }, basis:'Indicative estimate' }
  }
  return { range:null, basis:'Unknown demand' }
}

export function costs(market: Market, row: Row, feeCap: number | null, wageCap: number | null, terms: Terms) {
  const value = row.financials.transferValue
  const price = compatible(value?.value, 'once') ? value.value : null
  const wage = demand(market, row, terms)
  return { price, fee:value?.state === 'unavailable' ? 'unavailable' as const : classify(price, feeCap),
    wage, pay:classify(wage.range, wageCap) }
}

export function currentAnnualPay(cell:{state:string;value:unknown}|undefined){
  if(cell?.state!=='known'||!compatible(cell.value,'year')||cell.value.lowMinor!==cell.value.highMinor)return 'Unknown'
  return new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',minimumFractionDigits:0,
    maximumFractionDigits:2}).format(cell.value.lowMinor/100)
}
