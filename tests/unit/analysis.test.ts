import { chartData } from '../../src/analysis/charts'
import { peerProfile } from '../../src/analysis/profile'
import { allShotExpected } from '../../src/analysis/rates'
import { feeSteps, scenario } from '../../src/analysis/budget'
import { test, expect } from 'vitest'
import { readMarket } from '../../src/import/reader'
import { publish, resolveGroup } from '../../src/import/market'
import { defaults, discover } from '../../src/analysis/discover'
import { costs, type Confirmation } from '../../src/analysis/costs'
import { measures, quartile } from '../../src/analysis/rates'

const header = 'Player,Club,Division,Position,Age,Minutes,NP-xG,NP-xG/90,Shots,Shot/90,xG/shot,xA,xA/90,Transfer Value,Salary,Min WD,Max WD,Conv %,Shot %'
function line(i:number, rate=45, price='€1M', minutes=900) {
  return ['Player '+i,'FC '+i,'League','ST (C)',24,minutes,(rate*minutes/9000).toFixed(2),(rate/100).toFixed(2),
    20,(1800/minutes).toFixed(2),'0.22','1.00',(90/minutes).toFixed(2),price,'€0 p/a','€1.57M p/a','€2.02M p/a','10%','50%'].join(',')
}
async function source(lines:string[]) {
  const data = await readMarket(new Blob([[header,...lines].join('\n')]))
  return publish(data,{expectedCount:null,partialAccepted:false,ownClub:'',ownClubCheck:'preExcluded',period:'',competitions:'',rateVerified:false})
}
const batch = (n:number) => Array.from({length:n},(_,i)=>line(i))

test('retain supplied, calculated, rounded-compatible and conflicting evidence distinctly', async () => {
  const market = await source([
    line(1).replace('4.50,0.45','4.45,-'),
    line(2,45,'€1M',901).replace('4.50,0.45','4.45,0.45'),
    line(3).replace('4.50,0.45','4.00,0.45'),
    line(4).replace(',900,',',0,'),
    line(5).replace('4.50,0.45','-,0.45').replace('-,0.45','-,-'),
  ])
  const r = discover(market)
  expect(r.inspected.map(x=>x.stats.primary.value)).toEqual([45,45,null,null,null])
  expect(r.inspected[1]!.stats.primary.calculated).toBe(44)
  expect(r.inspected[2]!.stats.primary.calculated).toBe(40)
  expect(r.eligible).toBe(2)
  const single = market.rows[0]!
  single.performance.nonPenaltyExpectedGoals!.value = null
  single.performance.nonPenaltyExpectedGoals!.state = 'unknown'
  single.performance.nonPenaltyExpectedGoalsPer90!.value = '0.50'
  single.performance.nonPenaltyExpectedGoalsPer90!.state = 'known'
  expect(measures(single,false).primary.value).toBeNull()
  expect(measures(single,true).primary.value).toBe(50)
})

test('independent profile samples and zero-shot suppression leave primary ranking intact', async () => {
  const market = await source([...batch(19),line(20).replace(',20,2.00,',',0,0.00,').replace('1.00,0.10','1.00,0.30')])
  const r = discover(market)
  expect(r.leads).toHaveLength(20)
  expect(r.benchmarks.map(b=>b.count)).toEqual([20,19,19])
  expect(r.inspected[19]!.stats).toMatchObject({conversion:null,onTarget:null})
  expect(r.inspected[0]!.tags).toEqual(['Frequent shooter'])
  const full = discover(await source(batch(20)))
  expect(full.leads[0]!.tags).toHaveLength(3)
})

test('division, positions, identity and own-club confirmation precede the benchmark', async () => {
  const market = await source([line(1),line(1),line(2).replace('ST (C)','"AM (L), ST (C)"'),line(3).replace('ST (C)','GK'),line(4).replace('League','Other')])
  const f = {...defaults(market),division:'League'}
  expect(discover(market).eligible).toBe(2)
  expect(discover(market,f).eligible).toBe(1)
  expect(discover(market,f).inspected[2]!.stats.warnings).toContain('Mixed positions')
  const resolved = resolveGroup(market,market.conflicts[0]!,0)
  expect(discover(resolved,f).eligible).toBe(2)
  resolved.scope.ownClubCheck='identified'
  resolved.scope.ownClub='FC 1'
  expect(discover(resolved,f).eligible).toBe(1)
  resolved.scope.ownClubCheck='unconfirmed'
  expect(discover(resolved,f).eligible).toBe(0)
})

test('exact interpolation, small groups and exposure changes', async () => {
  expect(quartile([45,47],3)).toBe(4650)
  const market = await source([...batch(15), ...Array.from({length:5},(_,i)=>line(i+20,47)),line(30,55,'€1M',895),line(31,55,'€1M',599)])
  const r = discover(market)
  expect(r.threshold).toBe(4550)
  expect(r.leads).toHaveLength(5)
  expect(r.watch.map(x=>x.stats.minutes)).toEqual([895])
  const lower = discover(market,{...r.filters,minimumMinutes:895})
  expect(lower.eligible).toBe(21)
  expect(lower.watch).toHaveLength(0)
  expect(lower.leads[0]!.stats.warnings).toContain('Below 900 minutes')
  const small = await source(batch(19))
  expect(discover(small).threshold).toBeNull()
  expect(discover(small,{...defaults(small),fixedMinimum:4500}).leads).toHaveLength(19)
})

test('unverified pay, verified crossing estimate and dated request precedence', async () => {
  const m = await source([line(1)])
  const row=m.rows[0]!
  const confirmation:Confirmation = {sourceId:m.id,lowPosition:16,highPosition:17,source:'Checked in FM',currency:'EUR',period:'year',recordedAt:'2026-12-29T00:00:00Z'}
  expect(costs(m,row,null,2e8,{}).pay).toBe('unknown')
  expect(costs(m,row,null,2e8,{confirmation}).pay).toBe('overlap')
  expect(costs(m,row,null,2e8,{confirmation:{...confirmation,lowPosition:15}}).pay).toBe('unknown')
  const playerId=row.playerId!
  for(const [period,amount,expected] of [['year',1.9e8,'fit'],['week',4e6,'above'],['week',0,'fit'],['week',Number.MAX_SAFE_INTEGER,'overlap']] as const) {
    const requests=new Map([[playerId,{playerId,gameDate:'2027-01-01',source:'Agent',amount:{lowMinor:amount,highMinor:amount,currency:'EUR',period}}]])
    expect(costs(m,row,null,2e8,{confirmation,requests}).pay).toBe(expected)
  }
})

test('zero cap, unavailable and unknown prices, ties, upper and lower trade-offs', async () => {
  const m=await source([line(1,45,'€1M - €2M'),line(2,47,'€500K - €5M'),line(3,47,'€3M - €6M'),line(4,45,'-'),line(5,45,'Not for Sale')])
  const f={...defaults(m),fixedMinimum:4500}
  const r=discover(m,f)
  expect(r.upper).toEqual([m.rows[0]!.playerId,m.rows[1]!.playerId])
  expect(r.lower).toEqual([m.rows[1]!.playerId])
  expect(r.cards[0]!.tied).toHaveLength(2)
  expect(r.cards[0]!.id).toBe(m.rows[1]!.playerId)
  expect(r.visible).toHaveLength(5)
  expect(discover(m,{...f,transferCap:0}).visible).toHaveLength(0)
  const capped=discover(m,{...f,transferCap:5e8})
  expect(capped.counts).toMatchObject({fits:2,overlaps:1,unknown:1,unavailable:1})
  expect(discover(m,{...f,transferCap:5e8,includeOverlaps:false}).visible).toHaveLength(2)
  const only=discover(m,{...f,fixedMinimum:4700})
  expect(only.cards).toHaveLength(1)
  expect(only.cards[0]!.reason).toContain('lowest')
  expect(discover(m,{...f,fixedMinimum:5000}).cards).toHaveLength(0)
  expect(discover(m,{...f,annualWageCap:2e8,keepUnknownWages:false}).visible).toHaveLength(0)
})

test('inconsistent all-shot quality suppresses only that profile', async () => {
  const m = await source(batch(20))
  const p = m.rows[0]!.performance
  p.goals = { ...p.shots!, value:1 }
  p.goalsAboveExpected = { ...p.expectedAssists!, value:'-0.50' }
  const r = discover(m)
  expect(r.eligible).toBe(20)
  expect(r.benchmarks.map(b=>b.count)).toEqual([20,19,20])
  expect(r.inspected[0]!.tags).toEqual(['Frequent shooter','Creates for others'])
})

test('unknown wage recovery counts only otherwise visible leads', async () => {
  const m = await source([line(1,45,'€10M'),line(2,45,'€30M')])
  const filters = {...defaults(m),fixedMinimum:4500,transferCap:25e8,annualWageCap:2e8,keepUnknownWages:false}
  const r = discover(m,filters)
  expect(r.empty).toBe('Include unknown wages to restore 1 lead.')
  expect(r.hiddenForWages).toBe(1)
  expect(discover(m,{...filters,keepUnknownWages:true}).visibleIds).toEqual([m.rows[0]!.playerId])
})

test('fee steps preserve equal upper bounds, plateaus, zero and missing evidence',async()=>{
  const market=await source([
    line(1,45,'€0'),line(2,47,'€1M - €5M'),line(3,45,'€5M'),line(4,47,'€5M - €8M'),
    line(5,54,'€8M - €10M'),line(6,70,'Not for Sale'),line(7,60,'-'),line(8,60,'€0',800),
  ])
  const result=discover(market,{...defaults(market),fixedMinimum:4500})
  const million=100000000
  expect(feeSteps(result.leads)).toEqual([
    {cap:0,best:45,count:1},{cap:5*million,best:47,count:3},
    {cap:8*million,best:47,count:4},{cap:10*million,best:54,count:5},
  ])
  const sample=scenario(result,8*million)
  expect(sample.leaders.map(l=>l.record)).toEqual([2,4])
  expect(sample.groups.unavailable.map(l=>l.record)).toEqual([6])
  expect(sample.groups.unknown.map(l=>l.record)).toEqual([7])
  expect(sample.groups.overlap.map(l=>l.record)).toEqual([5])
  expect(result.filters.transferCap).toBeNull()
  expect(result.visible).toHaveLength(7)
  expect(()=>scenario(result,-1)).toThrow()
  expect(()=>scenario(result,1.5)).toThrow()
})

test('fee preview and applied Discover agree across restrictions without changing the benchmark',async()=>{
  const market=await source([...batch(20),line(20,60,'€3M - €5M'),line(21,70,'€6M'),line(22,51,'-')])
  for(const extra of [{},{includeOverlaps:false},{maximumAge:20},{keepUnknownWages:false},{annualWageCap:0}]){
    const filters={...defaults(market),...extra}
    const result=discover(market,filters)
    expect(scenario(result,0).best).toBeNull()
    for(const cap of [0,1e8,3e8,5e8-1,5e8,6e8]){
      const sample=scenario(result,cap)
      const actual=discover(market,{...filters,transferCap:cap})
      expect(sample.shown).toBe(actual.visible.length)
      expect(actual.threshold).toBe(result.threshold)
      expect(sample.groups.fit).toHaveLength(actual.counts.fits)
      expect(sample.groups.overlap).toHaveLength(actual.counts.overlaps)
      expect(Object.values(sample.groups).flat()).toHaveLength(actual.leads.length)
    }
  }
})

test('percentiles use distinct valid samples, average tied ranks and exclude short observations',async()=>{
  const market=await source([...batch(19),line(19,47).replace(',20,2.00,',',0,0.00,'),line(20,47,'€0',800)])
  const r=discover(market,{...defaults(market),transferCap:0})
  const profile=peerProfile(r,r.inspected[0]!,r.inspected[19]!)
  expect(profile[0]).toMatchObject({count:20,left:{rank:47,raw:45},right:{rank:100,raw:47}})
  expect(profile[2]).toMatchObject({count:19,left:{raw:22,rank:null},right:{raw:null,rank:null}})
  expect(profile[3]).toMatchObject({count:20,left:{rank:50},right:{rank:50}})
  expect(peerProfile(r,r.inspected[20]!,r.inspected[19]!)[0]?.left).toEqual({rank:null,raw:47})
})

test('derived all-shot totals subtract signed overperformance and require both inputs',async()=>{
  const csv=['Player,Club,Division,Position,Minutes,NP-xG,Goals,xG-OP',
    'North,FC,League,ST (C),900,4.50,6,-3.37','East,FC,League,ST (C),900,4.50,12,5.96',
    'West,FC,League,ST (C),900,4.50,0,-','South,FC,League,ST (C),900,4.50,-,1.00']
  const data=await readMarket(new Blob([csv.join('\n')]))
  expect(data.rows.map(r=>allShotExpected(r.performance))).toEqual([937n,604n,null,null])
  const market=publish(data,{expectedCount:null,partialAccepted:false,ownClub:'',ownClubCheck:'preExcluded',period:'',competitions:'',rateVerified:false})
  const result=discover(market)
  expect(chartData(result,'goals')).toMatchObject({points:[{x:937,y:600},{x:604,y:1200}],missing:2})
  expect(chartData(result,'shots')).toMatchObject({points:[],missing:4})
  expect(chartData(result,'fee')).toMatchObject({points:[],missing:4})
})

test('multi-division results use local cutoffs, eligibility and playing profiles',async()=>{
  const m=await source([...batch(20),...Array.from({length:20},(_,i)=>line(i+20,80).replace('League','Other')),line(40).replace('League','-')])
  const r=discover(m)
  expect(r.eligible).toBe(40)
  expect(r.threshold).toBeNull()
  expect(r.byDivision.get('League')?.threshold).toBe(4500)
  expect(r.byDivision.get('Other')?.threshold).toBe(8000)
  expect(r.visible.length).toBe(40)
  expect(r.inspected[40]!.eligible).toBe(false)
  expect(peerProfile(r,r.inspected[0]!,r.inspected[20]!)[0]!.left.rank).toBeNull()
  expect(peerProfile(r,r.inspected[0]!,r.inspected[1]!)[0]!.count).toBe(20)
  for(const d of r.divisions){
    const single=discover(m,{...defaults(m),division:d.name})
    expect(single.threshold).toBe(d.threshold)
    expect(single.visible.length).toBe(d.matching)
  }
})
