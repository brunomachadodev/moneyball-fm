export const fields = {
  Player: 'displayName', Nation: 'nation', Club: 'club', Age: 'ageYears', Position: 'positionText',
  Minutes: 'minutes', Goals: 'goals', 'Goals per 90 minutes': 'goalsPer90',
  'NP-xG/90': 'nonPenaltyExpectedGoalsPer90', 'Transfer Value': 'transferValue',
  'NP-xG': 'nonPenaltyExpectedGoals', 'xG/shot': 'expectedGoalsPerShot', 'ShT/90': 'shotsOnTargetPer90',
  'Shots From Outside The Box Per 90 minutes': 'outsideBoxShotsPer90',
  'Goals From Outside The Box': 'outsideBoxGoals', 'Free Kick Shots': 'freeKickShots',
  'Conv %': 'conversionPercent', 'Shot %': 'onTargetPercent', ShT: 'shotsOnTarget',
  'Shot/90': 'shotsPer90', Shots: 'shots', 'xG/90': 'expectedGoalsPer90',
  'xG-OP': 'goalsAboveExpected', xA: 'expectedAssists', 'xA/90': 'expectedAssistsPer90',
  Pens: 'penaltiesText', Apps: 'appearancesText', 'Based In': 'basedIn',
  Salary: 'currentWage', Division: 'division', 'Contract Status': 'contractStatus',
  'Minimum Fee Release Clause (Domestic Clubs)': 'domesticClause',
  'Set For Release': 'setForRelease', 'Contract Type': 'contractType',
  'Minimum Fee Release Clause (Foreign Clubs)': 'foreignClause',
  'Minimum Fee Release Clause (Domestic Clubs in Higher Division)': 'higherDivisionClause',
  'Min WD': 'expectedWageLow', 'Max WD': 'expectedWageHigh',
} as const

export type Field = typeof fields[keyof typeof fields] | 'expirySourceA' | 'expirySourceB'
export type Column = { position: number; label: string; field: Field | null; treatment: 'ignored' | 'mapped' | 'unresolved' }

export function mapColumns(labels: string[], count: number, squad = false): Column[] {
  const seen = new Set<string>()
  let expiry = 0
  const columns = labels.map((label, index): Column => {
    const key = label.trim()
    const field = squad && key === 'Gls' ? 'goals' : key === 'Expires' ? (++expiry === 1 ? 'expirySourceA' : 'expirySourceB')
      : Object.hasOwn(fields, key) ? fields[key as keyof typeof fields] : null
    if (field && seen.has(field)) throw Error('Ambiguous heading at column ' + (index + 1) + ' (' + key + '). Remove the extra column and retry.')
    if (field) seen.add(field)
    return { label, position: index + 1, field, treatment: !field ? 'ignored' : key === 'Expires' ? 'unresolved' : 'mapped' }
  })
  const missing = ['Player', 'Club', 'Position', 'Minutes', 'Division'].filter(k => !labels.some(l => l.trim() === k))
  if (!seen.has('nonPenaltyExpectedGoals') && !seen.has('nonPenaltyExpectedGoalsPer90')) missing.push('expected goals excluding penalties (NP-xG or NP-xG/90)')
  if (!squad && missing.length) {
    const squadHint=labels.some(label=>label.trim()==='Picked'||label.trim()==='Gls')
      ? ' This may be a First Team view. For an own player, open Compare with my squad from a market comparison.' : ''
    throw Error(count + ' rows · ' + labels.length + ' columns. Missing ' + missing.join(', ') +
      '. Export the striker view from Player Search and try again.'+squadHint)
  }
  return columns
}

type Money = { currency: 'EUR'; lowMinor: number; highMinor: number; period: 'year' | 'once' }
type Cell = {
  columnPosition: number; raw: string; unit: string | null; reason: string | null
  state: 'known' | 'invalid' | 'unavailable' | 'unknown' | 'unresolved'
  value: string | number | Money | null
}
type Group = Partial<Record<Field, Cell>>
export type Evidence = { context: Group; performance: Group; financials: Group }

function cents(text: string) {
  const match = /^€(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?([KM]?)$/.exec(text)
  if (!match) return null
  const scale = match[3] === 'M' ? 8 : match[3] === 'K' ? 5 : 2
  const fraction = match[2] ?? ''
  if (fraction.length > scale) return null
  const amount = Number(match[1]!.replaceAll(',', '') + fraction.padEnd(scale, '0'))
  return Number.isSafeInteger(amount) ? amount : null
}

function euro(text: string, wage: boolean): Money | null {
  if (wage && !text.endsWith(' p/a')) return null
  const parts = wage ? [text.slice(0, -4)] : text.split(/\s*[-–]\s*/)
  const lowMinor = cents(parts[0]!)
  const highMinor = cents(parts[1] ?? parts[0]!)
  if (parts.length > 2 || lowMinor === null || highMinor === null || highMinor < lowMinor) return null
  return { currency: 'EUR', lowMinor, highMinor, period: wage ? 'year' : 'once' }
}

export function cell(column: Column, raw: string, unit: string | null): Cell {
  const base = { columnPosition: column.position, raw, unit }
  const text = raw.trim()
  const missing = (state: Exclude<Cell['state'], 'known'>, reason: string): Cell =>
    ({ ...base, state, reason, value: null })
  if (column.treatment === 'unresolved') return missing('unresolved', 'Expiry meaning unverified')
  if (!text || text === '-' || text === 'N/A') return missing('unknown', 'Not reported')
  if (unit === 'EUR' && /^not for sale$/i.test(text)) return missing('unavailable', 'Not for sale')
  let value: Cell['value'] = text
  if (unit === 'EUR' || unit === 'EUR/year') value = euro(text, unit === 'EUR/year')
  else if (unit === 'percent') value = /^\d+%$/.test(text) && parseInt(text) <= 100 ? parseInt(text) : null
  else if (unit === 'per90' || unit === 'perShot' || unit === 'expected') {
    const pattern = column.field === 'goalsAboveExpected' ? /^-?\d+(\.\d+)?$/ : /^\d+(\.\d+)?$/
    if (!pattern.test(text)) value = null
  } else if (unit) value = /^\d+$/.test(text) && Number.isSafeInteger(Number(text)) ? Number(text) : null
  return value === null ? missing('invalid', 'Check value or units') : { ...base, value, state: 'known', reason: null }
}

const counts = ['minutes','goals','shots','shotsOnTarget','freeKickShots','outsideBoxGoals']
const wages = ['currentWage','expectedWageLow','expectedWageHigh']

export function evidence(columns: Column[], values: string[]): Evidence {
  const result: Evidence = { context: {}, performance: {}, financials: {} }
  for (const column of columns) {
    const f = column.field
    if (!f) continue
    const financial = wages.includes(f) || f === 'transferValue'
    const unit = wages.includes(f) ? 'EUR/year' : f === 'transferValue' || f.endsWith('Clause') ? 'EUR'
      : f === 'ageYears' ? 'years' : counts.includes(f) ? f
      : f.endsWith('Per90') ? 'per90' : f.endsWith('Percent') ? 'percent'
      : f.endsWith('PerShot') ? 'perShot'
      : ['nonPenaltyExpectedGoals','goalsAboveExpected','expectedAssists'].includes(f) ? 'expected' : null
    const group = financial ? result.financials
      : unit === 'years' || unit === 'EUR' || (!unit && !f.endsWith('Text')) || f === 'positionText'
        ? result.context : result.performance
    group[f] = cell(column, values[column.position - 1]!, unit)
  }
  return result
}
