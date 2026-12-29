# Market input contract | English striker export v1

**Proposed mapping grounded in the [capture audit](../validation/laliga-shots.md).** The original market is the 29 December 2026 14:42:00 local CSV identified in the [ST01 experiment](../validation/st01-experiment.md). The map below accounts for all 42 headings. Positions count from one in this file. They are evidence for testing, not a universal FM layout.

## Import boundary

Preview locally. Detect the intended table, parse quoted CSV fields including embedded commas, retain the ordered header and count logical records excluding the header. A shifted or inconsistent row width blocks acceptance until corrected. Flag a mismatch with an expected FM count and ask the manager to retry or explicitly acknowledge partial coverage. Never replace a valid workspace during preview.

Match known labels by meaning and expected units. Preserve original spelling and position. Resolve duplicate labels by their distinct column IDs within this source. A reordered export requires a fresh mapping. Never bind an ambiguous heading solely by a familiar index. Unrecognized fields are excluded from analysis. Verify the penalty exclusion explicitly. A squad table lacking the required market columns must produce corrective guidance.

## Ordered source map

The normalized names below are the field keys for the [JSON proposal](../architecture/project-format.md). Within each line the items follow source order. An ignored heading remains in the map with no stored cell values. Context-only fields never change the football score.

| Position | Export heading in this file | Destination and meaning |
|---|---|---|
| 1 | Inf | Ignore. Mixed status flags are not evidence of performance or availability. |
| 2-6 | Player, Nation, Club, Age, Position | Identity context includes displayName, nation, club, ageYears, positionText. Preserve mixed positions. ST (C) is eligibility only. |
| 7 | Personality | Ignore and omit values. No personality or ability proxies. |
| 8-11 | Minutes, Goals, Goals per 90 minutes, NP-xG/90 | Performance includes minutes, goals, goalsPer90, nonPenaltyExpectedGoalsPer90. |
| 12 | Transfer Value | Financials include transferValue. Preserve the range or availability marker. |
| 13-15 | NP-xG, xG/shot, ShT/90 | Performance includes nonPenaltyExpectedGoals, expectedGoalsPerShot, shotsOnTargetPer90. |
| 16-18 | Shots From Outside The Box Per 90 minutes, Goals From Outside The Box, Free Kick Shots | Performance includes outsideBoxShotsPer90, outsideBoxGoals, freeKickShots. Inspect only while definitions remain uncertain. |
| 19-23 | Conv %, Shot %, ShT, Shot/90, Shots | Performance includes conversionPercent, onTargetPercent, shotsOnTarget, shotsPer90, shots. Column 23 is the total shot count. |
| 24-27 | xG/90, xG-OP, xA, xA/90 | Performance includes expectedGoalsPer90, goalsAboveExpected, expectedAssists, expectedAssistsPer90. Keep signed overperformance. Never substitute column 24 for 11. |
| 28-29 | Pens, Apps | Performance includes penaltiesText, appearancesText. Preserve notation. Do not infer starts or minutes. |
| 30-32 | Based In, Salary, Division | Context includes basedIn. Financials include currentWage. Context includes division. A club division cannot establish match coverage. |
| 33 | Expires | Context includes expirySourceA. Unresolved date meaning. |
| 34-37 | Contract Status, Minimum Fee Release Clause (Domestic Clubs), Set For Release, Contract Type | Context includes contractStatus, domesticClause, setForRelease, contractType. No automatic fee inference. |
| 38 | Expires | Context includes expirySourceB. Independent from 33 even when both dates match. |
| 39-40 | Minimum Fee Release Clause (Foreign Clubs), Minimum Fee Release Clause (Domestic Clubs in Higher Division) | Context includes foreignClause, higherDivisionClause. Keep applicability unknown pending verification. |
| 41-42 | Min WD, Max WD | Financials include expectedWageLow, expectedWageHigh. Indicative only. A pair of dashes yields unknown. |

## Normalized evidence

- **Required for market analysis.** Identify the player and club, central-striker eligibility and division from mapped evidence or explicitly confirmed snapshot context. Require a minutes column and either a non-penalty total or a verified non-penalty rate. Reject a missing core column set. Isolate individual missing values with a reason. Price and secondary shooting columns are optional. A market with no eligible rows is explainable.
- **Scope.** Store save, season, in-game date, period and competitions independently. Allow an explicit unconfirmed state for provisional within-export exploration. Rate-only evidence requires verified units and period. Do not combine uncertain scopes. The [domain model](domain-model.md) owns comparator matching.
- **Quantities.** Counts are nonnegative integers. Reported decimal rates retain source precision. Percentages use percentage points from 0 to 100. For B, 8 goals from 37 shots gives 22 percent conversion. Expected goals per shot of 0.22 is a separate measure. Zero attempts make shot ratios unavailable. Zero minutes invalidate rates regardless of a printed zero. Retain the source, reason and computed alternative separately. Use [ST01](../analysis/strikers.md) for rounding, mismatch handling, ties and eligibility.
- **Amounts.** Interpret English separators and K or M suffixes before comparison. EUR 500K to 5.2M becomes 500,000 to 5,200,000 euros. A numeric point has equal endpoints. A displayed zero valuation is an estimate only. Not for Sale is unavailable. A missing or one-sided range cannot pass an entire-range check. Negative amounts, inverted intervals, unsupported units and currency mismatches prevent affected checks. Never silently swap endpoints.
- **Wages.** Store the amount as reported and its period. A confirmed weekly amount times 52 gives its annual equivalent. Divide an annual amount by 52 only for weekly display. Compare using exact annual amounts before display rounding. The initial CSV mapping supports annual EUR. A manager can record an explicit weekly EUR quote. Never use current pay as incoming demand or a clause as an asking price.
- **Financial evidence.** Current wage, estimated demand, requested wage, transfer valuation and quoted asking price carry distinct meanings. Use imported valuation ranges for the illustrated discovery screen and a separately labelled quote comparison in Costs. For a wage check use an active compatible wage request first, otherwise an explicitly verified estimate marked as provisional. Missing or incompatible evidence requires verification. Do not infer agreed terms.

## Squad exception

The separate 29-row, 22-column First Team file from 14:34:04 has goals and pay but no minutes or non-penalty expected goals. Offer a single confirmed row as context or a manual entry. Preserve that source's own mapping, including its shorthand Gls for goals. Exclude ability, potential and unrelated details. Never apply the 42-column positions to this file. Keep the market intact and offer [capture recovery](capture.md#repeatable-own-squad-export).

## Confirmation limits

The observed exports do not prove save identity. Ask for the manager's club or explicit confirmation that it was pre-excluded. Keep the scope warning and inspection path available without an incumbent. Confirm the same save independently before attaching squad evidence. Never infer compatibility from matching aliases. The [source confirmation fields](../architecture/project-format.md#pre-implementation-clarifications-for-v1) preserve these assertions and wage-heading verification across reopen.
