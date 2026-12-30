import type { Project, Source } from './schema'
import { evidence, mapColumns } from '../import/evidence'
import { measures } from '../analysis/rates'
import type { Row } from '../import/reader'

export type Sample=Pick<Source,'columns'|'rowCount'|'sourceDigest'> &
  Pick<Source['rows'][number],'context'|'performance'|'financials'|'recordNumber'>
export function manual(values:string[]):Sample {
  const groups=evidence(mapColumns(['Player','Club','Minutes','NP-xG','NP-xG/90'],1,true),values)
  const sample:Sample={...groups,recordNumber:1,columns:[],rowCount:1,sourceDigest:null}
  for(const group of [sample.context,sample.performance,sample.financials])
    for(const cell of Object.values(group)) cell.columnPosition=null
  return sample
}
export function squadSource(sample:Sample,scope:Source['scope']):Source {
  const {columns,rowCount,sourceDigest,...row}=sample
  return {id:crypto.randomUUID(),kind:sourceDigest?'squadCsv':'manualSquad',columns,rowCount,sourceDigest,
    expectedCount:null,partialAccepted:false,scope,rows:[{...row,id:crypto.randomUUID(),
      resolution:'representative',playerId:crypto.randomUUID()}]}
}

export function withSquad(p:Project,squad:Source|null):Project {
  const players=p.players.filter(v=>v.id!==p.squad?.rows[0]?.playerId)
  if(squad) players.push({id:squad.rows[0]!.playerId!,externalNamespace:null,externalId:null})
  return {...p,players,squad,corrections:p.corrections.filter(v=>v.sourceId!==p.squad?.id)}
}

export function compare(p:Project,left:string,right:string|null,opponent:'market'|'squad'):Project {
  const {navigation:n,comparison:pair,explorer}=p.workspace
  const origin=n.view==='comparison'?pair.origin:n.view
  const tab=n.view==='comparison'?pair.tab:origin==='explorer'&&explorer.preset==='financials'?'costs':'performance'
  return {...p,workspace:{...p.workspace,comparison:{leftPlayerId:left,rightPlayerId:right,opponent,origin,tab},
    navigation:{...n,view:'comparison',returnView:origin,reviewPlayerId:null,inspectedPlayerId:null}}}
}
export function back(p:Project):Project {
  const {comparison:c,navigation:n}=p.workspace
  const view=c.origin??'discover'
  return {...p,workspace:{...p.workspace,navigation:{...n,view,returnView:view==='explorer'?'discover':null,
    reviewPlayerId:null,inspectedPlayerId:null}}}
}

export function incumbent(source:Source,market:Pick<Source['scope'],'period'|'coverage'|'competitions'|'season'>){
  const row=source.rows[0]!
  const scope=source.scope
  const stats=measures(row as Row,scope.rateVerified&&!!scope.period)
  const issues:string[]=[]
  if(!stats.minutes) issues.push('Missing positive minutes')
  if(!row.performance.nonPenaltyExpectedGoals?.value && !row.performance.nonPenaltyExpectedGoalsPer90?.value)
    issues.push('Missing expected goals excluding penalties')
  else if(stats.minutes && stats.primary.value===null) issues.push(stats.primary.reason)
  const norm=(s:string|null)=>s?.trim().normalize().toLowerCase()
  const competitions=(s:Pick<Source['scope'],'competitions'>)=>JSON.stringify(s.competitions.map(norm).sort())
  if(market.coverage!=='confirmed') issues.push('Market match coverage unconfirmed')
  if(scope.coverage!=='confirmed') issues.push('Squad match coverage unconfirmed')
  if(scope.coverage==='confirmed' && market.coverage==='confirmed' &&
    (norm(market.period)!==norm(scope.period)||competitions(scope)!==competitions(market)||
    (scope.season&&market.season&&norm(scope.season)!==norm(market.season))))
    issues.push('Periods or competitions differ')
  return {row,stats,issues}
}
