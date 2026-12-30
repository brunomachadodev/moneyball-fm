import type { Project, Source } from './schema'
import type { Market } from '../import/market'
import type { Filters } from '../analysis/discover'
import { defaults } from '../analysis/discover'
import type { Terms } from '../analysis/costs'

export function filters(p: Project): Filters {
  const { benchmark:b, budget, discover } = p.workspace
  const [whole, fraction=''] = (b.fixedMinimum ?? '').split('.')
  return {
    division:b.division, minimumMinutes:b.minimumMinutes,
    fixedMinimum:b.fixedMinimum === null ? null : Number(whole + fraction.padEnd(4,'0')),
    transferCap:budget.transferCap?.lowMinor ?? null, annualWageCap:budget.annualWageCap?.lowMinor ?? null,
    maximumAge:null, includeOverlaps:discover.includeOverlaps, keepUnknownWages:true
  }
}

export function workspace(f:Filters, prior?:Project['workspace']): Project['workspace'] {
  const point = (amount:number|null, period:'once'|'year') => amount === null ? null :
    {currency:'EUR' as const, lowMinor:amount, highMinor:amount, period}
  const digits = String(f.fixedMinimum).padStart(5,'0')
  return {
    benchmark:{division:f.division,position:'ST C',minimumMinutes:f.minimumMinutes,
      thresholdMode:f.fixedMinimum===null?'topQuarter':'fixed',
      fixedMinimum:f.fixedMinimum===null?null:digits.slice(0,-4)+'.'+digits.slice(-4)},
    budget:{transferCap:point(f.transferCap,'once'),annualWageCap:point(f.annualWageCap,'year')},
    discover:{includeOverlaps:f.includeOverlaps},
    explorer:{preset:'compact',search:'',rowScope:'results',includeOverlaps:true,sortField:'transferValue',
      sortEndpoint:'upper',sortDirection:'ascending',entryScope:null,...prior?.explorer,
      maximumAge:f.maximumAge,keepUnknownWages:f.keepUnknownWages},
    comparison:prior?.comparison ?? {leftPlayerId:null,rightPlayerId:null,opponent:'market',tab:'performance',origin:null},
    navigation:prior?.navigation ?? {view:'discover',returnView:null,inspectedPlayerId:null,reviewPlayerId:null,
      shortlistFilter:'all',rowAnchorId:null,expandedSections:[]}
  }
}

export function fromMarket(m:Market): Project {
  const { conflicts,scope:{ownClub,...scope},...source } = m
  return {
    format:'moneyball-fm', formatVersion:1, rules:{profileId:'ST01',methodVersion:'0.2',mappingVersion:1},
    project:{id:crypto.randomUUID(),saveAlias:'My market',ownClub,currency:'EUR',displayPayPeriod:'year'},
    market:{ ...source,scope:{...scope,language:'en',currency:'EUR',payPeriod:'year',division:scope.division ?? null} }, squad:null,
    players:m.rows.flatMap(r=>r.playerId && r.resolution==='representative' ?
      [{id:r.playerId,externalNamespace:null,externalId:null}] : []),
    reviews:[],quotes:[],corrections:[],workspace:workspace(defaults(m))
  }
}

export function corrected(p:Project, source:Source) {
  const overrides = p.corrections.filter(c=>c.sourceId===source.id)
  if (!overrides.length) return source
  const result = structuredClone(source)
  const rows = new Map(result.rows.map(r=>[r.id,r]))
  for (const c of overrides) {
    if (!c.rowId) Object.assign(result.scope,{[c.field]:c.replacement})
    else {
      const row = rows.get(c.rowId)!
      const target = row.context[c.field] ?? row.performance[c.field] ?? row.financials[c.field]
      Object.assign(target!,{value:c.replacement,state:'known',reason:null})
    }
  }
  return result
}

export function toMarket(p:Project): Market {
  const source = corrected(p,p.market)
  const groups = new Map<string,number[]>()
  source.rows.forEach((row,i)=>{
    if (row.resolution !== 'unresolved') return
    const name = row.context.displayName?.value
    if (typeof name !== 'string') return
    const key = name.normalize('NFC').toLowerCase().replace(/\s+/g,' ')
    const group = groups.get(key) ?? []
    group.push(i)
    groups.set(key,group)
  })
  // The wire validator checks the discriminants, cell map and row shapes first.
  return {...source,scope:{...source.scope,ownClub:p.project.ownClub},conflicts:[...groups.values()].filter(g=>g.length>1)} as Market
}

export function terms(p:Project): Terms {
  const quotes = new Map(p.quotes.map(q=>[q.id,q]))
  return { confirmation:p.market.scope.demandEvidence ?? undefined,
    requests:new Map(p.reviews.flatMap(r=>r.activeWageRequestId ? [[r.playerId,quotes.get(r.activeWageRequestId)!] as const] : [])) }
}

export function applyNote(p:Project, playerId:string, note:string):Project {
  const existing = p.reviews.find(r=>r.playerId===playerId)
  const review = existing ? {...existing,note} : {playerId,note,shortlisted:false,decision:null,activeAskingPriceId:null,activeWageRequestId:null}
  return {...p,reviews:[...p.reviews.filter(r=>r.playerId!==playerId),review]}
}

export function toggleSlot(pair:Project['workspace']['comparison'],slot:number,id:string) {
  const key=slot===0?'leftPlayerId':'rightPlayerId'
  const next={...pair,[key]:pair[key]===id?null:id}
  if(!next.leftPlayerId) next.opponent='market'
  return next
}
