import { divisionIndex } from './divisions'
import { quality } from './quality'
import type { Candidate, Row } from './reader'

export type Settings = {
  expectedCount: number | null
  partialAccepted: boolean
  ownClubCheck: 'unconfirmed' | 'preExcluded' | 'identified'
  ownClub: string
  period: string
  competitions: string
  rateVerified: boolean
}

export function summarize(source: Candidate & {scope?:{rateVerified:boolean;period:string|null}}) {
  const { rows, ...meta } = source
  const index=divisionIndex(rows)
  const unique = (key: 'club' | 'basedIn') =>
    [...new Set(rows.flatMap(row => {
      const value = row.context[key]?.value
      return typeof value === 'string' ? [value] : []
    }))].sort()
  const checks=quality(rows,!!source.scope?.rateVerified && !!source.scope.period)
  const flagged=checks.examples.filter(n=>n>3).map(n=>rows[n-1]!)
  return { ...meta, checks, flagged, samples: rows.slice(0, 3), locations:unique('basedIn').length,missingDivision:rows.filter(r=>!r.context.division?.value).length,
    clubs: unique('club'), divisions:index.names,divisionLabels:index.labels,
    validMinutes: rows.filter(row => Number(row.performance.minutes?.value) > 0).length,
    invalid: rows.filter(row => [row.context,row.performance,row.financials].some(group =>
      Object.values(group).some(c => c.state === 'invalid'))).length,
    unresolved: rows.filter(row => !row.playerId).length,
    rateOnly: checks.rateOnly>0,
    optionalMissing: ['Transfer Value','Shots','Salary','Min WD','Max WD'].filter(label =>
      !source.columns.some(c => c.label.trim() === label)) }
}

export function cells(row: Row) {
  return Object.values({ ...row.context, ...row.performance, ...row.financials })
    .sort((a,b) => a.columnPosition - b.columnPosition)
}

export type Summary = ReturnType<typeof summarize>

export function publish(source: Candidate, settings: Settings) {
  const meta = summarize(source)
  const { ownClubCheck, expectedCount, partialAccepted } = settings
  const ownClub = ownClubCheck === 'identified' ? settings.ownClub.trim() : null
  const period = settings.period.trim() || null
  const competitions = settings.competitions.split(',').map(c => c.trim()).filter(Boolean)
  if (expectedCount !== null && (!Number.isSafeInteger(expectedCount) || expectedCount < 1 ||
    expectedCount !== source.rowCount && !partialAccepted)) throw Error('Review the expected count.')
  if (ownClubCheck === 'identified' && !meta.clubs.includes(ownClub!)) throw Error('Select your club from the export.')
  if (meta.rateOnly && (!period || !settings.rateVerified)) throw Error('Verify the non-penalty rate and period.')
  return { ...source, expectedCount, partialAccepted: expectedCount !== null && expectedCount !== source.rowCount,
    scope: { ownClubCheck, ownClub, period, competitions, coverage: 'unconfirmed' as const,
      rateVerified: !!period && settings.rateVerified, division: meta.divisions.length === 1 ? meta.divisions[0] : null,
      saveAlias: null, gameDate: null, season: null, sameSaveConfirmed: null, demandEvidence: null,
      gameBuild: null, exporterVersion: null, language: 'en', currency: 'EUR', payPeriod: 'year' } }
}
export type Market = ReturnType<typeof publish>

export function resolveGroup(source: Market, group: number[], choice: number | 'separate'): Market {
  if (!source.conflicts.includes(group) || choice !== 'separate' && !group.includes(choice)) throw Error('Unknown group or row')
  const rows = source.rows.slice()
  const shared = crypto.randomUUID()
  for (const index of group) {
    rows[index] = { ...rows[index]!, playerId: choice === 'separate' ? crypto.randomUUID() : shared,
      resolution: choice === 'separate' || choice === index ? 'representative' : 'duplicate' }
  }
  return { ...source, rows, conflicts: source.conflicts.filter(g => g !== group) }
}

export function ownership(row: Row, market: Market) {
  if (row.resolution !== 'representative') return row.resolution
  if (!row.context.club?.value) return 'Club unknown'
  if (market.scope.ownClubCheck === 'unconfirmed') return 'Club check pending'
  return row.context.club.value === market.scope.ownClub ? 'Own club · excluded' : 'Market'
}

export type Reply = { preview: Summary } | { market: Market } | { error: string }
