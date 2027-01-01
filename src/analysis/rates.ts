import type { Row } from '../import/reader'

type Observation = Row['performance']['minutes']
export type Rate = { value: number | null; calculated: number | null; reason: string }

// Whole hundredths for observations. Interpolation uses ten-thousandths.
function hundredths(cell: Observation) {
  const text = cell?.value
  if (typeof text !== 'string' || !/^\d{1,10}(\.\d{1,2})?$/.test(text)) return null
  const [whole, fraction = ''] = text.split('.')
  return Number(whole + fraction.padEnd(2, '0'))
}

function per90(total: Observation, rate: Observation, minutes: number, verified = true): Rate {
  const supplied = hundredths(rate)
  if (!minutes) return { value:null, calculated:null, reason:'No positive minutes' }
  const count = typeof total?.value === 'number'
  const amount = count ? BigInt(total.value as number) * 100n : hundredths(total)
  const invalid = rate?.state === 'invalid' || (rate?.state === 'known' && supplied === null)
  if (invalid || total?.state === 'invalid' || (total?.state === 'known' && amount === null))
    return { value:null, calculated:null, reason:'Invalid evidence' }
  if (amount === null) {
    if (supplied === null || !verified) return { value:null, calculated:null, reason:'Missing or unverified rate' }
    return { value:supplied, calculated:null, reason:'Reported rate only' }
  }
  const numerator = BigInt(amount) * 90n
  const denominator = BigInt(minutes)
  const calculated = Number((2n * numerator + denominator) / (2n * denominator))
  if (!Number.isSafeInteger(calculated) || calculated > Number.MAX_SAFE_INTEGER / 100)
    return { value:null, calculated:null, reason:'Rate outside supported range' }
  if (supplied === null) return { value:calculated, calculated, reason:'Calculated from total' }
  const delta = 2n * (BigInt(supplied) * denominator - numerator)
  const difference = delta < 0n ? -delta : delta
  // One half-unit on the supplied rate plus one on a rounded FM total.
  if (difference > denominator + (count ? 0n : 90n))
    return { value:null, calculated, reason:'Rate conflicts with total' }
  return { value:supplied, calculated, reason:difference > denominator ? 'Consistent with rounded total' : 'Reported' }
}

export function scoringRate(p:Row['performance'],verified:boolean) {
  const minutes=Number(p.minutes?.value??0)
  return per90(p.nonPenaltyExpectedGoals,p.nonPenaltyExpectedGoalsPer90,minutes,verified)
}

// Signed hundredths. This includes penalties and cannot substitute for the ST01 rate.
export function allShotExpected(p:Row['performance']){
  const over=p.goalsAboveExpected?.value, goals=p.goals?.value
  if(typeof goals!=='number' || typeof over!=='string') return null
  const absolute=hundredths({...p.goalsAboveExpected!,value:over.replace(/^-/, '')})
  if(absolute===null)return null
  return BigInt(goals)*100n-BigInt(over.startsWith('-')?-absolute:absolute)
}

export function measures(row: Row, verified: boolean) {
  const p = row.performance
  const minutes = Number(p.minutes?.value ?? 0)
  const shots = p.shots?.value
  const attempts = typeof shots === 'number' && shots > 0
  const primary = scoringRate(p,verified)
  const volume = per90(p.shots, p.shotsPer90, minutes)
  const creation = per90(p.expectedAssists, p.expectedAssistsPer90, minutes)
  let quality = attempts ? hundredths(p.expectedGoalsPerShot) : null
  const expected=allShotExpected(p)
  const position = String(row.context.positionText?.value ?? '')
  const warnings = []
  if (quality !== null && typeof shots === 'number' && expected!==null) {
    const error = 2n * (BigInt(quality) * BigInt(shots) - expected)
    if ((error < 0n ? -error : error) > BigInt(shots) + 1n) {
      quality = null
      warnings.push('Expected goals per shot conflicts with totals')
    }
  }
  if (minutes < 900 && minutes > 0) warnings.push(minutes < 600 ? 'Early evidence' : 'Below 900 minutes')
  if (typeof shots === 'number' && shots < 20) warnings.push('Fewer than 20 shots')
  if (position.includes(',')) warnings.push('Mixed positions')
  return {
    minutes, primary, volume, creation, warnings,
    central: /\bST\s*\(C\)/i.test(position),
    goals: per90(p.goals, p.goalsPer90, minutes),
    conversion: attempts ? p.conversionPercent?.value ?? null : null,
    onTarget: attempts ? p.onTargetPercent?.value ?? null : null,
    metrics: {
      'Frequent shooter': volume.value,
      'High-quality chances': quality,
      'Creates for others': creation.value,
    },
  }
}

export function quartile(values: number[], q: 2 | 3) {
  if (!values.length) return null
  const sorted = [...values].sort((a,b) => a-b)
  const index = (sorted.length - 1) * q
  const lo = sorted[Math.floor(index / 4)]!
  const hi = sorted[Math.ceil(index / 4)]!
  return lo * 100 + (hi - lo) * (index % 4) * 25
}
