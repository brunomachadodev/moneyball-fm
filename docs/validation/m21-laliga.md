# M21 | LaLiga decision experiments

1 January 2027 · [Method and research](../analysis/m21-method.md) · [Earlier M11 sensitivity](m11-sensitivity.md)

## What was measured

Reopened the original 29 December 2026 14:42:00 Player Search CSV locally. SHA-256 matched `8e9eb1247a4c7cc882d7beacee1900c2c7838272b385f21f1a32f886f6a42fce`. The [capture audit](laliga-shots.md) identifies FM 27.2.1.2536568, Heffem 2.1.6 and exporter 1.1.0, English and annual EUR. This is the original 42-column file. The 125-row Toolkit replays are fictional and excluded. Numbers identify one-based data records, never stable player IDs. No squad, corrections, quotes, age or wage cap unless specified.

All 125 names were distinct in the original audit, with 19 clubs, ST (C) eligibility and Valencia absent. The file does not identify actual minutes at striker, complete competition coverage, player availability, save date or future results. Filtering and visibility can shape the pool. These are descriptive reruns of one cumulative snapshot.

For each positive-minute row let M be minutes, T the displayed total and R the displayed per-90 rate. Accept if |R × M − 90 × T| ≤ 0.005 × (M + 90) for a two-decimal total. For integer counts omit the additional 90. Keep validated displayed rates, round calculated examples half up to hundredths and use exact interpolated percentiles at zero-based index 0.75 × (N − 1). Include ties. Freeze the peer set before applying personal constraints. See [rate handling](../../src/analysis/rates.ts) and [selector](../../src/analysis/discover.ts).

## 1. Who crosses a threshold, and why?

| Minutes | Rows | Valid non-penalty xG/90 | At least 0.45 | Interpretation at default settings |
|---|---:|---:|---:|---|
| 0 | 43 | 0 | — | No denominator |
| 1–89 | 19 | 11 | 2 | Eight conflicts |
| 90–499 | 25 | 25 | 9 | Below monitoring floor |
| 500–599 | 1 | 1 | 1 | One record at 571, no basis for estimating reliability at 500 |
| 600–899 | 6 | 6 | 3 | 35, 45 and 52 for follow-up |
| 900–1,199 | 11 | 11 | 2 | 13 and 28 |
| 1,200–1,499 | 12 | 12 | 4 | 10, 14, 46 and 61 |
| 1,500+ | 8 | 8 | 3 | 9, 49 and 55 |

82 positive, 74 consistent, 31 peers. Peer median 0.39 and P75 0.45. Nine leads include both ties at 0.45. Twelve other valid rates reach 0.45 below 600 minutes. Record 17 has 25 shots and 1.22 over 305 minutes. A shot count alone cannot replace exposure.

Recalculate the benchmark separately in each scenario. Fits count full transfer intervals among main leads only.

| Eligibility change | Peers | P75 | Leads | €10m fits | €25m fits |
|---|---:|---:|---:|---|---|
| 500 minutes | 38 | 0.4575 | 10 | 9, 45, 52 | 9, 45, 52 |
| 600 | 37 | 0.450 | 12 | 9, 14, 45, 52 | 9, 10, 14, 45, 52 |
| 750 | 34 | 0.450 | 10 | 9, 14, 45 | 9, 10, 14, 45 |
| 895 | 32 | 0.455 | 8 | 9, 45 | 9, 45 |
| 900 · reference | 31 | 0.450 | 9 | 9, 14 | 9, 10, 14 |
| 900 and ≥20 shots | 28 | 0.455 | 7 | 9 | 9 |
| 1,200 | 20 | 0.455 | 5 | 9 | 9 |
| 1,250 | 19 | Disabled | — | — | — |

The shot rule removes 33, 37 and 47. All nine original leads already clear 20 shots. Only the new benchmark excludes 10 and 14. Holding the original cutoff instead retains all nine. Lowering minutes to 895 adds 45 and drops 10 and 14. Under a fixed 0.45 it adds 45 without losing either. Neither exercise changes any individual performance.

## 2. How sensitive are the rates to new minutes?

Hold 0.45 fixed. Add quiet minutes to one player at a time, using 90 × T / (M + additional minutes). This is a stress case with zero added non-penalty expected goals. A goalless match can still add expected goals.

| Record | Minutes | Displayed | +45 | +90 | +180 |
|---|---:|---:|---:|---:|---:|
| 28 | 1,109 | 0.63 | 0.60 | 0.58 | 0.54 |
| 49 | 2,041 | 0.55 | 0.54 | 0.53 | 0.51 |
| 55 | 1,560 | 0.54 | 0.53 | 0.51 | 0.48 |
| 13 | 1,086 | 0.54 | 0.51 | 0.50 | 0.46 |
| 61 | 1,342 | 0.50 | 0.49 | 0.47 | 0.45 |
| 9 | 1,534 | 0.47 | 0.46 | 0.45 | 0.42 |
| 46 | 1,299 | 0.47 | 0.46 | 0.44 | 0.41 |
| 14 | 1,272 | 0.45 | 0.43 | 0.42 | 0.39 |
| 10 | 1,220 | 0.45 | 0.44 | 0.42 | 0.39 |
| At or above cutoff | | 9 | 7 | 6 | 5 |

Varying each T by ±0.005 leaves the +45 and +90 classifications unchanged. At +180 record 61 can round to 0.44 or 0.45. The count is therefore four or five within that rounding envelope. Adding 0.20 instead of zero over 90 minutes raises 46 to 0.45, while 10 and 14 still round to 0.43. Use scenarios to explain sensitivity. Never label a countdown or a survival probability.

Controlled illustration independent of FM data: take two hypothetical players both at exactly 0.50. After 90 quiet minutes each is at 0.50 × M / (M + 90). At 500 starting minutes the rate becomes 0.42, at 2,000 it becomes 0.48. This shows denominator sensitivity only. It cannot estimate uncertainty about ability.

**Reaching 900.** With all other peers unchanged, advance only one shorter sample to 900 with zero new chances. Record 45 has 5.50 already, so reaches 0.55 after five minutes and would raise P75 to 0.455. Record 52 has 4.38 and would reach 0.44 after 235 minutes. Record 35 has 3.42 and would reach 0.34 after 223. At exactly 900 a displayed 0.45 requires 4.45 before rate rounding. The illustrative shortfalls are 0, 0.07 and 1.03 respectively, subject to total precision. Recompute actual peers each time.

**Regression challenger.** Set adjusted rate to (M × R + k × 0.39)/(M + k), using displayed R and unrounded adjusted rates. The hypothetical minutes k have no empirical calibration.

| k | Recomputed P75 | At new P75 | At original 0.45 | Record 9 | Record 14 |
|---:|---:|---:|---:|---:|---:|
| 0 | 0.45000 | 9 | 9 | 0.4700 | 0.4500 |
| 450 | 0.43408 | 8 | 6 | 0.4519 | 0.4343 |
| 900 | 0.42483 | 8 | 5 | 0.4404 | 0.4251 |
| 1,800 | 0.41454 | 8 | 3 | 0.4268 | 0.4148 |

All three moving thresholds drop only 10, breaking a displayed tie through exposure. A fixed threshold now answers a different question on a compressed scale. This reproduces and extends M11. No evidence favors a weight.

## 3. Would more metrics improve the shortlist?

Spearman correlations below use Pearson correlation of ascending ranks with tied observations assigned their average rank. No coefficients were fitted. The product uses displayed all-shot attempts per 90 multiplied by all-shot xG per shot before rounding. Each row uses its own common population.

| Group | Volume vs NP-xG/90 | Quality vs NP-xG/90 | Volume vs quality | Product vs NP-xG/90 | Product vs all-shot xG/90 |
|---|---:|---:|---:|---:|---:|
| 31 peers | 0.573 | 0.611 | −0.088 | 0.910 | 0.994 |
| 22 peers with Pens = 0 | 0.547 | 0.594 | −0.192 | 0.998 | 0.998 |
| 37 at 600+ | 0.692 | 0.651 | 0.091 | 0.943 | 0.996 |

Within the 31, six leads meet the quality P75 of 0.22 and the other three meet volume P75 of 2.56. Only 49 also meets expected assists P75 of 0.175. The separate profiles are useful even though their product largely reproduces another statistic. On the same 31, add the three midranks for NP-xG/90, volume and quality. P75 of that sum is 62.5. Eight qualify, all original leads except 10. Doubling the primary rank gives a cutoff of 86.75 and the same eight. Both lose the sole age-30-or-younger €25m full fit. This is a counterexample to treating more dimensions as automatic improvement.

Six leads are below all-shot xG, three above. Among the nine, the six whose estimated fee fits or crosses €25m are exactly the six below xG. A negative finishing filter would reproduce this price slice by coincidence. There is no subsequent period to determine reversal. The [M11 alternative objectives](m11-sensitivity.md) also show why goals-only or equal weighting of creation changes the brief.

## 4. What does the price evidence buy?

Use the same nine. An interval fits when high ≤ cap, crosses when low ≤ cap < high, and is above when low > cap. All nine have numeric estimates. No inferred wage, quote or probability of landing inside a range.

| Cap (€m) | Full fits | Crossing | Best observed rate among fits |
|---:|---|---|---:|
| 2.5 | 14 | 9 | 0.45 |
| 5.2 | 9, 14 | None | 0.47 |
| 10 | 9, 14 | None | 0.47 |
| 20 | 9, 14 | 46 | 0.47 |
| 25 | 9, 10, 14 | 46, 55, 61 | 0.47 |
| 28 | 9, 10, 14, 46 | 55, 61 | 0.47 |
| 30 | 9, 10, 14, 46, 55 | 61 | 0.54 |
| 33 | 9, 10, 14, 46, 55, 61 | None | 0.54 |

Fee-rank correlation with NP-xG/90 is 0.262 using low endpoints and 0.279 using highs for 29 priced peers. Exclude two Not for Sale records. Restrict to 25 priced peers aged at most 30 and these become 0.400 and 0.416. Among the nine leads alone they become 0.827 and 0.869. Selected subsets tell different stories. None estimates a fair price.

Both wage-demand endpoints are present for 5/31 peers, 0/9 leads and 3/3 shorter-sample candidates meeting the bar. The other three shorter samples have neither endpoint. Requiring complete demands would empty the main list. Ignoring them would imply false certainty. Treat completeness as a separate follow-up question.

| Shorter sample | Minutes | Rate | Fee (€m) | Demand (€m/year) | Fee + two years (€m) |
|---|---:|---:|---|---|---|
| 35 | 677 | 0.45 | 21–26 | 2.60–3.37 | 26.20–32.74 |
| 45 | 895 | 0.55 | 6.6–10 | 2.16–2.76 | 10.92–15.52 |
| 52 | 665 | 0.59 | 5.8–8.2 | 1.65–2.20 | 9.10–12.60 |

Illustrative only. Add twice the low annual demand to the low fee and likewise for highs. Assume two guaranteed years, no bonuses, intermediaries, signing fees or resale. Do not compare a combined figure to a transfer-only cap. Intervals for 45 and 52 overlap. Records 9 and 46 tie at 0.47. The gap from 9's upper fee to 46's lower is €13.3m. Over two years with equal extras, 9 remains cheaper at every displayed fee combination only if the extra annual pay for 9 is below €6.65m. Neither actual demand is known.

## 5. Can compact views support the same conclusions?

Project the wide evidence onto the [candidate view fields](../data/m15-profiles.md) without inventing omitted observations. This is a field-availability exercise. No new in-game export took place.

| Reported per-90 field | Conflicts among 82 positive-minute records | Recomputed from totals among 31 |
|---|---|---|
| NP-xG | 15, 53, 57, 65, 68, 76, 86, 108 | All match |
| Shots | Same eight | All match |
| Expected assists | 15, 53, 57, 68, 122 | 30 shows 0.22 vs calculated 0.23, within total rounding tolerance |
| Goals | 15, 68, 76 | 2 shows 0.62 vs calculated 0.63, within half-unit rate tolerance |

Nine distinct rows have at least one conflict. Keep field-specific warnings. Record 122 has consistent zero NP-xG but an inconsistent creation rate. Removing the reported rate also removes the ability to detect a discrepancy. Among 31, calculated volume and creation preserve both P75 values and tag membership. Calculated goals P75 moves from 0.590 to 0.595 without changing membership. Core eligibility survives the 13-field projection for this snapshot. The narrow view loses incoming pay and the quality cross-check against goals minus xG overperformance. Neither market preset supplies Pens. The 11-data-field squad view cannot establish a market division or price.

In FM compare 15 (46 minutes, 0.83 NP-xG, 2 shots, both displayed rates zero) with 89 (76 minutes, 0.40, 3 shots, rates 0.47 and 3.55). Check the period and tooltip for 122, penalty cases 16 and 21, mixed-position 28 and a cup participant. Confirm both Expires headings independently. No common penalty constant, low-minute rule or contract label can be inferred from this file.
