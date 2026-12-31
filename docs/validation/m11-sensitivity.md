# M11 | LaLiga sensitivity results

31 December 2026 · One frozen export · Descriptive audit of ST01 v0.2 · [Recommendations and sources](../analysis/m11-audit.md)

## Reproduce the reference

Use the [original 14:42:00 Player Search file](st01-experiment.md) of 29 December 2026. The local SHA-256 matched the published fingerprint. [Capture details](laliga-shots.md) identify FM 27.2.1.2536568, Heffem 2.1.6, exporter 1.1.0, English labels and annual EUR. The export has 42 columns. Season, match coverage, simulation detail and actual minutes at striker remain unverified. No squad, corrections, quotes or wage cap. The club was already excluded. Record numbers below count data rows from one, excluding the header. They are local references for this file only.

All calculations were repeated locally from the CSV. Count positive minutes, validate total against rate using the [ST01 rounding rule](../analysis/strikers.md), select the minimum, then calculate percentiles on the eligible group before applying price or age filters. For percentile p interpolate at zero-based index (N − 1) × p/100. Use displayed two-decimal rates unless a test explicitly changes the input. Retain all values at or above the exact cutoff. A fee fit means the full estimated interval is within the illustrative cap. Unknown incoming wages remain unresolved throughout.

125 imported → 82 with minutes → 63 with at least 90 → 37 with at least 600 → 31 with at least 900. All 31 pass primary rate checks. Median non-penalty expected goals per 90 (NP-xG/90) is 0.39. Nine reach 0.45. The former A, B, C, D examples are records 14, 9, 55, 28 respectively.

| Record | Minutes | NP-xG/90 | Shots | Transfer estimate (€m) | At €25m |
|---|---:|---:|---:|---:|---|
| 28 | 1,109 | 0.63 | 30 | 76–114 | Above |
| 49 | 2,041 | 0.55 | 55 | 212–254 | Above |
| 55 (C) | 1,560 | 0.54 | 38 | 24–30 | Crosses |
| 13 | 1,086 | 0.54 | 50 | 94–142 | Above |
| 61 | 1,342 | 0.50 | 43 | 22–33 | Crosses |
| 9 (B) | 1,534 | 0.47 | 37 | 0.5–5.2 | Fits |
| 46 | 1,299 | 0.47 | 50 | 18.5–28 | Crosses |
| 14 (A) | 1,272 | 0.45 | 31 | 1.2–2.5 | Fits |
| 10 | 1,220 | 0.45 | 27 | 21–25 | Fits |

## 1. How much does exposure change the decision?

Rebuild the peer set at each minimum. The fixed column holds the original 0.45 floor. All other result columns use the new P75. Shared means members of the original nine still selected.

| Minutes | Eligible | P75 | Leads | Shared | €10m fits | €25m fits | Fixed leads |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 600 | 37 | 0.450 | 12 | 9 | 4 | 5 | 12 |
| 895 | 32 | 0.455 | 8 | 7 | 2 | 2 | 10 |
| 900 | 31 | 0.450 | 9 | 9 | 2 | 3 | 9 |
| 950 | 28 | 0.455 | 7 | 7 | 1 | 1 | 9 |
| 1,200 | 20 | 0.455 | 5 | 5 | 1 | 1 | 7 |
| 1,250 | 19 | Off | — | — | — | — | 6 |

At 895, record 45 enters at 0.55. Records 10 and 14 fall below the new cutoff despite unchanged performances. The number of €10m fits stays two but the identities change. At 1,200, records 13 and 28 leave for minutes and 10 and 14 for threshold. At 1,250 the product needs a manual minimum. With 19 observations, an inactive screen must not be presented as zero qualifying players.

The three default watch cases are 35 (677 minutes, 0.45, €21–26m), 45 (895, 0.55, €6.6–10m) and 52 (665, 0.59, €5.8–8.2m). At 900 re-evaluate both accumulated output and peers. Five additional minutes alone cannot guarantee promotion. Record 52 shows 3 (16) appearances, so check substitute usage.

## 2. Is the cutoff stable?

Keep the 31 peers and vary the percentile. These alternatives are audit scenarios.

| Percentile | Threshold | Leads | €10m fits | €25m fits |
|---|---:|---:|---:|---:|
| 70 | 0.430 | 10 | 2 | 3 |
| 75 | 0.450 | 9 | 2 | 3 |
| 80 | 0.470 | 7 | 1 | 1 |
| 85 | 0.485 | 5 | 0 | 0 |

- **Rounding.** The two 0.45 rates sit at sorted positions 23 and 24 counting from one. Using rounded totals to break that tie would exclude 14. Keep the [original rounding test](st01-experiment.md) visible when interpreting small gaps.
- **Delete one peer.** In 31 runs the recalculated P75 was 0.445 nine times and 0.450 in 22. No remaining player's classification changed.
- **Delete one club.** Eighteen clubs supply eligible players. The 18 recalculations yielded 0.445 five times, 0.450 eleven times and 0.455 twice. Only the last two runs changed remaining classifications, losing one and two leads respectively. A distinct test scores each player against the other clubs only. Eight of nine remain, record 10 drops out and nobody enters. These checks measure dependence on who is in the benchmark. They cannot isolate team service.
- **Quiet minutes.** Add 90 or 180 minutes of zero additional NP-xG to each lead separately, keeping the 0.45 floor. Round 90 × exported total / (minutes + extra minutes) half up to hundredths. Six survive +90 and five survive +180. At +90, B just passes with 0.45 from 8.07 over 1,624 minutes, A falls to 0.42. At +180 neither €10m fit passes. Starting with the rounded 0.47 instead of B's total would wrongly drop B at +90.
- **Pull rates toward the median.** Weight each displayed rate by its minutes and add 450, 900 or 1,800 hypothetical minutes at 0.39, then divide by combined minutes. Recompute P75 before rounding. All three variants retain the same eight, dropping 10 and breaking the displayed tie with 14 through exposure. With 900 added minutes P75 is about 0.42483. Keeping the old 0.45 instead would yield five, including neither A nor B. No prior weight has been estimated from future observations. Avoid deploying this adjustment.

These scenarios share data. They measure sensitivity, not sampling probabilities or forecast accuracy.

## 3. Would another objective select the same strikers?

Use the same 31 and recompute P75 separately. The sum uses both displayed rates with equal weight. It deliberately gives creation equal importance to getting shots.

| Objective per 90 | P75 | Selected | Shared with nine | €25m fits | Entrants relative to baseline |
|---|---:|---:|---:|---:|---|
| NP-xG | 0.450 | 9 | 9 | 3 | — |
| Goals | 0.590 | 8 | 3 | 1 | 2, 11, 16, 47, 62 |
| Exported xG | 0.470 | 9 | 8 | 3 | 62 |
| NP-xG + expected assists | 0.565 | 8 | 5 | 0 | 3, 7, 31 |

Goals alone retains 13, 28 and 49. Six of the nine leads show negative xG overperformance. This is a reason to investigate finishing and penalty context, never a guarantee of improvement. Holding 0.45 fixed instead of moving P75, exported xG adds 16 and 62, both with two recorded penalties. The combined creation screen loses 9, 10, 14 and 46. Only 55 and 61 cross €25m among its eight. None fits fully.

Records 9 and 46 tie at 0.47 but show 2.17 vs 3.46 shots per 90, 0.22 vs 0.14 xG per shot, 0.65 vs 1.87 outside shots per 90 and zero vs four free-kick shots. Check service and set pieces before treating them as substitutes. Seventeen of 31 list other positions, including 28 and 49 among the nine. Restricting to the other 14 would disable the automatic threshold.

## 4. Can penalties be removed from every metric?

Compute the diagnostic gap Goals − xG-OP − NP-xG from displayed totals. All 111 records showing zero Pens have zero gap. Of 14 showing positive Pens, nine have 0.83–0.85 per listed penalty and five have zero. Among the 31 peers, eight of nine positive Pens rows have a positive gap. Record 16 shows two penalties, a 1.69 gap and 0.45 xG/90 against 0.29 NP-xG/90. Record 21 shows one, zero gap and both rates at 0.19. The export does not explain the exception.

As a stress test only, assume every Pens entry is an attempt included in Shots. Divide NP-xG by Shots minus Pens and round to hundredths. Quality P75 changes from 0.22 to 0.215, and nine tags become eight. Only A loses the tag (6.33 / 30 ≈ 0.21 versus displayed 0.23). The nine primary leads are unchanged. The denominator assumption is unverified. Do not replace the field, infer penalty goals or subtract a constant.

The eight conflicting positive-minute primary rates are records 15, 53, 57, 65, 68, 76, 86 and 108, all at 22–66 minutes. None reaches the default cohort. Zero minutes remain a distinct missing denominator. See [shot reconciliation](laliga-shots.md) for the other fields.

## 5. Where is there a price advantage?

Freeze the performance group. Compare equal or higher observed output at lower fees, using the same endpoint for everyone. Keep ties and exclude unpriced rows from numeric comparisons.

- Lower-end trade-offs in ascending price order are 9, 61, 55 and 28. Upper-end trade-offs are 14, 9, 55 and 28. Only three appear on both lists.
- Require a rival's upper estimate to be strictly below the candidate's lower estimate and its rate to be at least as high. This leaves 14, 9, 61, 55 and 28. Record 9 beats 10 and 46 by this test, 55 beats 13 and 28 beats 49. The intervals describe the screen, with no guaranteed bounds on deals.
- At €25m, only 55 and 61 among the crossings could improve on the best fully covered 0.47. Record 46 offers a different shooting profile. At €10m and €25m the maximum fully covered rate is identical. At €30m it rises to 0.54.
- A hypothetical maximum age of 30 excludes B (35) and A (37). Only 10 remains fully covered at €25m, alongside all three crossings. Apply the manager's constraints before comparing alternatives. Keep the original benchmark. Age alone carries no performance penalty.
- The five highest NP-xG/90 divided by upper €m among 29 priced peers are 14, 30, 9, 21 and 41. Three score below the peer median. Conversely, calculating a new P75 using only whole-range €25m fits would leave just ten peers, below the automatic minimum.

B minus A spans −€2m to +€4m using opposite endpoints. If both signed for two guaranteed seasons and B requested €1m more per year, that difference would become €0m to +€6m before extras. This hypothetical comparison illustrates the missing information. Neither current salary nor the most favorable endpoint establishes a saving.
