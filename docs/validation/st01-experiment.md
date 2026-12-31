# ST01 experiment | LaLiga striker discovery

**29 December 2026, 14:42:00 local export** | Descriptive study of one personal save. See [capture audit](laliga-shots.md) for build, units and column checks, and [method](../analysis/strikers.md) for the proposed product rules.

The question was whether the exported market can produce defensible scouting leads before any squad comparison. The strongest practical result is a pair of low-fee possibilities and two shorter-sample alternatives. None has a confirmed deal. No player names, raw records or save files are stored here.

## Population and reproducibility

Use the Player Search CSV from the timestamp above, SHA-256 8e9eb1247a4c7cc882d7beacee1900c2c7838272b385f21f1a32f886f6a42fce. All 125 rows were accounted for. The sample spans 19 clubs, all marked LaLiga and ST (C), with no own-club entries. Scope of minutes and cup involvement remain open. This is a benchmark of the export, not a census or a forecast.

| Minutes | Rows | Treatment |
|---|---:|---|
| 0 | 43 | No rate |
| 1-89 | 19 | Inspect suppressed rates |
| 90-599 | 26 | Early evidence |
| 600-899 | 6 | Separate watch group |
| 900-1,199 | 11 | Main group |
| 1,200+ | 20 | Main group |

No scouting attributes, reputation, age, contract terms or salary entered performance ranking. Calculations use displayed rates after checking the totals. Ties stay tied. Financial scenarios are illustrative, not a budget supplied by the manager.

## 1. Which players generated chances?

The 31 main candidates had a median 1,299 minutes and 31 shots. Their displayed distributions use inclusive linear interpolation. Extra digits below show the thresholds used, not extra measurement precision.

| Measure | P25 | Median | P75 | At or above P75 |
|---|---:|---:|---:|---:|
| NP-xG/90 | 0.305 | 0.39 | 0.45 | 9 |
| Goals/90 | 0.335 | 0.44 | 0.59 | 8 |
| Shots/90 | 1.93 | 2.19 | 2.56 | 8 |
| xG/shot | 0.13 | 0.17 | 0.22 | 9 |
| xA/90 | 0.09 | 0.12 | 0.175 | 8 |

Only three players passed both the goals and NP-xG screens. Six chance-generation leads would be missed by using goals alone, while five goals leaders missed the chance screen. The two measures differ in penalty treatment as well as finishing. This comparison shows that the choice changes the shortlist. It does not establish which measure predicts future goals.

## 2. Can the same output come from different profiles?

Two players both delivered 0.54 NP-xG/90 and recorded zero penalty attempts. One took 4.14 shots/90 at 0.13 xG/shot. The other took 2.19 at 0.25. The first would need a high volume of opportunities. For the second investigate how the team created close chances. The second player's upper value estimate was EUR 30m compared with EUR 142m for the first. The gap is between estimates, not negotiated savings.

Among the nine leads, three reached the volume threshold, six reached the chance-quality threshold and one reached the creative threshold. Tags can overlap. A creative signal may also matter outside this list. The highest xA/90 in the full 31 was 0.28, paired with only 0.06 NP-xG/90. A future creator search should have its own objective.

## 3. What does a higher fee buy?

Of 125 rows, 106 had valuation ranges, 17 a single amount and two were unavailable. In the 31-player group the split was 27, two and two. Only 20 of 125 and five of 31 had both WD fields. None of the nine high-output leads did. The salary column cannot fill that gap.

**Rejected shortcut.** Rank the 29 priced main candidates by NP-xG/90 divided by the upper value in EUR millions. The five best ratios returned output of 0.45, 0.32, 0.47, 0.19 and 0.31 in that order. Three fell below the 0.39 median. This shortcut favors cheap players even when the brief calls for strong scoring threat.

**Performance first.** Retain the nine candidates at 0.45 or above. Four offered distinct trade-offs on displayed output and upper valuation. Leave alternatives accessible by profile. No incoming wages are known for this set.

| Anonymous comparison | NP-xG/90 | Transfer estimate (EUR m) | Output increase over previous row |
|---|---:|---:|---:|
| A | 0.45 | 1.2-2.5 | - |
| B | 0.47 | 0.5-5.2 | 0.02 |
| C | 0.54 | 24-30 | 0.07 |
| D | 0.63 | 76-114 | 0.09 |

A and B swap cost order at the lower bounds. If sorted on lower endpoints alone, B also beats A on output. Get actual terms for both. At the lower endpoints a different lead enters at EUR 22m for 0.50, with an upper estimate of EUR 33m. C and D offer much higher production at substantially higher estimates. D has mixed positioning. Check where the minutes came from.

| Example fee cap | Entire range within cap | Crosses cap | Entirely above |
|---|---:|---:|---:|
| EUR 3m | 1 | 1 | 7 |
| EUR 10m | 2 | 0 | 7 |
| EUR 25m | 3 | 3 | 3 |
| EUR 30m | 5 | 1 | 3 |

Raising the cap from EUR 10m to EUR 25m adds one fully covered estimate without improving the maximum output of 0.47. At EUR 30m the maximum rises to 0.54. At EUR 10m raising the output requirement to 0.50 leaves no fully covered lead.

## 4. What changes when evidence requirements change?

Recompute the median and P75 for each pool. Hold the original 0.45 screen fixed for the last two columns so changes in membership remain interpretable.

| Minimum minutes | Eligible | Median | P75 | At least 0.45 | Also upper value at most EUR 10m |
|---|---:|---:|---:|---:|---:|
| 90 | 63 | 0.39 | 0.47 | 22 | 9 |
| 600 | 37 | 0.39 | 0.45 | 12 | 4 |
| 900 | 31 | 0.39 | 0.45 | 9 | 2 |
| 1,200 | 20 | 0.395 | 0.455 | 7 | 2 |

- **Exposure.** Three of six players in the watch group met the output floor. Two also fit the EUR 10m fee screen. One was just five minutes short of 900. The leader at a 90-minute minimum recorded 1.22 in 305 minutes. The 900-minute leader recorded 0.63. A separate watch group preserves options without mixing the two samples.
- **Shot counts.** Requiring at least 20 attempts leaves 28 of 31, with median 0.395. All nine initial leads have at least 20 shots. Keep the warning for thin samples.
- **Position mix.** Seventeen of 31 also list other positions. Restricting to the other 14 moves the median to 0.435 and P75 to 0.47. Flag this smaller group as exploratory. Eligibility cannot tell us where their minutes were played.
- **Rounding.** The two 0.45 entries reconstruct to about 0.448 and 0.452 from rounded totals. Recomputing P75 at full precision yields about 0.45005 and separates them. Retain the displayed tie and flag boundary cases.
- **One-shot sensitivity.** Subtract 0.17 NP-xG, the numeric size of the group's median xG/shot, from each lead's total in turn. Recompute at unchanged minutes and round to two decimals against the original 0.45 floor. Seven of nine stay above or at it. The two boundary leads drop to 0.44. This hypothetical perturbation is not a confidence interval or evidence that a particular shot occurred.

## 5. What should the manager see?

Example EUR 10m discovery session, with no wage limit specified. The shortlist shows a proposed action for each lead.

**Check terms for B and A.** B generated 0.47 per 90 versus a median of 0.39, over 1,534 minutes and 37 shots. Chance quality was 0.22 per shot. A generated 0.45 over 1,272 minutes and 31 shots. A has the lower upper estimate and B has the lower starting estimate. Ask for both fee and salary expectations. A's output is close to the cutoff. No claim of a confirmed bargain.

**Prioritize a follow-up on the 895-minute player.** Output of 0.55 from 30 attempts clears the main benchmark. Estimated fee EUR 6.6-10m. Check the next appearance and likely terms. A second watch case has 0.59 in 665 minutes, 23 shots and EUR 5.8-8.2m estimated value. The appearance field reads 3 (16). Investigate substitute usage before projecting a starting role.

**No automatic purchase.** If the manager requires confirmed terms today, report zero confirmed deals. Offer the price checks and watch cases separately. If a player is pinned for comparison, the population stays 31 and the discovery list stays nine.

## Next falsification tests

The [M11 audit](../analysis/m11-audit.md) extends these tests with a proposed follow-up protocol. The [new calculations](m11-sensitivity.md) use this same snapshot.

1. Verify period, cup coverage, positions and WD meanings in FM. Compare the two near-budget alternatives against actual quotes. Reclassify using both fee and wage constraints.
2. Save the original 31 and the six watch cases as a fixed private cohort. At a later snapshot in the same season check club changes, resets and scope before differencing minutes and NP-xG totals. Never subtract per-90 rates to estimate later output.
3. For players with at least 450 new comparable minutes, compare median later NP-xG/90 for the original nine, the eight goals leaders and the full eligible group. Report overlap, exclusions and minutes separately. Track who earned playing time among watch cases. Repeat in a second window before changing defaults. If the chance screen fails to separate later output, revisit the profile and threshold.
4. Time the workflow against the spreadsheet and ask whether the suggested next action changed the scouting decision. Record failure cases even if no player was signed.
