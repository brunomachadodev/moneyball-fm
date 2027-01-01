import { test, expect } from 'vitest'
import { createHash } from 'node:crypto'
import { readMarket } from '../../src/import/reader'
import { publish, resolveGroup, ownership, summarize, type Settings } from '../../src/import/market'

const header = 'Player,Club,Position,Division,Minutes,NP-xG'
const row = 'Ari,FC Vale,ST (C),League,900,5.20'
const settings: Settings = { expectedCount:null, partialAccepted:false, ownClub:'', ownClubCheck:'preExcluded', period:'', competitions:'', rateVerified:false }
const read = (text: string) => readMarket(new Blob([text]))

test('digest includes BOM and original line endings, positional quoting and raw evidence survive', async () => {
  const text = '\uFEFF' + header + ',Expires,Age,Expires,Personality,Ability,Shots,Salary,xG-OP,Conv %,Apps\r\n"Ári, ""Z""\r\nL",FC Vale,"AM, ST (C)",Liga,900,5.20,2026,22,N/A,secret,hidden,0,€1.25M p/a,-1.30,0%,3 (4)\r\n'
  const data = await read(text)
  expect(data.sourceDigest).toBe(createHash('sha256').update(text).digest('hex'))
  const r = data.rows[0]!
  expect(r.context.displayName?.value).toBe('Ári, "Z"\r\nL')
  expect(r.context.expirySourceA).toMatchObject({ columnPosition:7, raw:'2026', state:'unresolved' })
  expect(r.context.expirySourceB).toMatchObject({ columnPosition:9, raw:'N/A', state:'unresolved' })
  expect(r.context.ageYears?.value).toBe(22)
  expect(r.performance).toMatchObject({ shots:{ value:0 }, goalsAboveExpected:{ value:'-1.30' }, conversionPercent:{ value:0 }, appearancesText:{ raw:'3 (4)' } })
  expect(r.financials.currentWage?.value).toMatchObject({ lowMinor:125000000, period:'year' })
  expect(JSON.stringify(data)).not.toMatch(/secret|hidden/)
})

test.each([
  [row + '\n\n' + row, /Blank record 2/], [row + ',x', /Record 1/],
  ['"Ari', /quote in record 1/], ['a"b', /quote in record 1/], ['"a"b', /quote in record 1/],
])('invalid record %s', async (value, reason) => {
  await expect(read(header + '\n' + value)).rejects.toThrow(reason)
})

test('invalid encoding, all-shot substitution and ambiguous mapped columns fail', async () => {
  await expect(readMarket(new Blob([new Uint8Array([0xff])]))).rejects.toThrow('UTF-8')
  await expect(read(header.replace('NP-xG','xG/90') + '\n' + row)).rejects.toThrow('excluding penalties')
  await expect(read(header + ',Shots,Shots\n' + row + ',0,1')).rejects.toThrow('Ambiguous')
})

test.each([
  ['€500K - €5.2M', 'known', 50000000, 520000000], ['€0','known',0,0],
  ['"€1,000"','known',100000,100000], ['€7M - €1M','invalid'], ['€2M -','invalid'],
  ['-€3','invalid'], ['£1M','invalid'], ['Not for Sale','unavailable'], ['-','unknown'], ['','unknown'],
] as const)('transfer evidence %s', async (...args) => {
  const [amount,state,low,high] = args
  const data = await read(header + ',Transfer Value,Salary\n' + row + ',' + amount + ',€4K p/w')
  const f = data.rows[0]!.financials
  expect(f.transferValue?.state).toBe(state)
  expect(f.transferValue?.value).toEqual(state === 'known' ? { lowMinor:low, highMinor:high, currency:'EUR', period:'once' } : null)
  expect(f.currentWage?.state).toBe('invalid')
})

test('rate-only needs explicit period and units, count discrepancy requires acceptance', async () => {
  const data = await read(header + '/90\n' + row)
  expect(() => publish(data,settings)).toThrow('period')
  const verified = { ...settings, rateVerified:true, period:'Autumn', expectedCount:2 }
  expect(() => publish(data,verified)).toThrow('count')
  expect(publish(data,{ ...verified, partialAccepted:true }).partialAccepted).toBe(true)
})

test('same-name, same-club observations stay isolated until an explicit resolution', async () => {
  const source = await read([header,row,row.replace('FC Vale','fc  VALE'),row.replace('Ari','-')].join('\n'))
  const market = publish(source,{ ...settings, ownClubCheck:'identified', ownClub:'FC Vale' })
  expect(summarize(market).unresolved).toBe(3)
  const group = market.conflicts[0]!
  const separate = resolveGroup(market,group,'separate')
  expect(separate.rows[0]!.playerId).not.toBe(separate.rows[1]!.playerId)
  expect(ownership(separate.rows[0]!,separate)).toContain('excluded')
  const merged = resolveGroup(market,group,1)
  expect(merged.rows.filter(r => r.resolution === 'representative')).toHaveLength(1)
  expect(merged.rows[0]!.playerId).toBe(merged.rows[1]!.playerId)
  expect(merged.rows[2]!.playerId).toBeNull()
  expect(market.rows[0]!.playerId).toBeNull()
})

test('inconsistent record endings cannot hide a split row, quoted line breaks remain valid', async () => {
  await expect(read(header + '\r\n' + row + '\nAri')).rejects.toThrow('Mixed line endings at record 1')
  expect((await read(header + '\n' + row.replace('Ari', '"A\r\nB"'))).rows[0]!.context.displayName?.raw).toBe('A\r\nB')
  await expect(read(header + ','.repeat(256) + '\n' + row)).rejects.toThrow('Too many columns')
})

test('reordered mapped columns bind to new positions and unknown cells stay out', async () => {
  const data = await read('Shots,Player,Club,Minutes,NP-xG,Division,Position,Other\n4,A,FC,45,0.50,Liga,ST (C),private')
  expect(data.rows[0]!.performance.shots).toMatchObject({columnPosition:1,value:4})
  expect(data.columns[7]?.field).toBeNull()
  expect(JSON.stringify(data)).not.toContain('private')
})

test('a missing total in an otherwise complete market still requires rate verification', async () => {
  const data = await read(header + ',NP-xG/90\n' + row + ',0.52\n' + row.replace('5.20','-') + ',0.45')
  expect(summarize(data).rateOnly).toBe(true)
  expect(() => publish(data,settings)).toThrow('period')
  expect(publish(data,{ ...settings, period:'Autumn', rateVerified:true }).scope.rateVerified).toBe(true)
})

test('zero minutes and invalid totals cannot trigger verification for other rows',async()=>{
  const data=await read(header+',NP-xG/90\n'+row+',0.52\nOther,Ford,ST (C),League,0,,0\nThird,Vale,ST (C),League,900,bad,0.23')
  expect(summarize(data).rateOnly).toBe(false)
  expect(publish(data,settings).scope.rateVerified).toBe(false)
})

test('same names at different or missing clubs get independent identities',async()=>{
  const market=publish(await read([header,row,row.replace('FC Vale','FC Lake'),
    row.replace('FC Vale','-'),row.replace('FC Vale','N/A')].join('\n')),settings)
  expect(market.conflicts).toEqual([])
  expect(new Set(market.rows.map(r=>r.playerId)).size).toBe(4)
  expect(market.rows.map(r=>ownership(r,market))).toEqual(['Market','Market','Club unknown','Club unknown'])
})
