# ST01 | Who is worth scouting for scoring chances?

**Proposed methodology v0.2** | 29 December 2026. Tested descriptively on [one 125-player snapshot](../validation/st01-experiment.md). Rules are proposals under the [confirmed product direction](../decisions.md). They have not been validated against later performances or actual deal prices.

See the [M21 decision study](m21-method.md), [M11 independent audit](m11-audit.md) and [sensitivity results](../validation/m11-sensitivity.md) before proposing changes to the thresholds or interpreting the list as evidence of value.

The first search asks which central strikers got valuable chances often enough to investigate at the prices shown. Keep performance, playing style, price and evidence separate. The dashboard should explain the next scouting action. The table should let the manager audit or challenge it.

## 1. Performance | Start from comparable opportunities

- Select a save, season, match scope, division and central striker eligibility. Deduplicate, exclude own-club rows and keep mixed positions visible with a flag. ST (C) eligibility does not tell us how many minutes someone played there. A division label alone cannot establish league-only match statistics.
- Freeze the reference population before financial or shortlist filters. Use the evidence rules below. Show both the number imported and the number ranked. If period or competition coverage is uncertain, label results provisional within the imported pool. Never silently combine incompatible periods.
- Rank by non-penalty expected goals per 90 minutes (NP-xG/90). Check the exported rate against 90 times total NP-xG divided by positive minutes. Keep the validated displayed rate at two decimals, including ties. Avoid splitting ties using rounded inputs. If only a total exists, derive a two-decimal rate and mark it calculated. If only a rate exists, require verified units and period.
- Start the scouting list at the 75th percentile (P75) of eligible rates, inclusive of ties. For a sorted list of N values, count from zero and interpolate linearly at 0.75 times (N minus 1). Use the same rule for other quartiles. For fewer than 20 eligible peers, show raw comparisons and let the manager choose a numerical minimum. The 20-player safeguard is provisional. No need to fill a quota.
- Display goals/90 as an outcome check. Finishing streaks, penalties and team service complicate interpretation. Do not award extra points for goals, conversion or overperformance. Do not assume a shortfall guarantees future improvement.

The design builds on [StatsBomb's discussion of chance generation](https://blogarchive.statsbomb.com/articles/soccer/a-beginners-guide-to-analyzing-players-using-stats/) and [role-specific recruitment](https://blogarchive.statsbomb.com/articles/soccer/using-statsbomb-iq-for-player-recruitment-forwards/). The thresholds here are local experiments.

## 2. Playing profiles | Explain where the output came from

Use independent descriptions. A player may qualify for several or none. Calculate each P75 on valid data for that metric in the same reference group. Show the raw measure, comparator and sample size. Suppress tags when fewer than 20 have valid data for that metric.

| Description | Trigger | In-game question |
|---|---|---|
| Frequent shooter | Shots/90 at or above P75 | Can our team supply that many attempts? |
| High-quality chances | xG/shot at or above P75 with positive shots | Does the player get close chances or benefit from penalties? |
| Creates for others | xA/90 at or above P75 | Does the creation come centrally, from wide areas or set pieces? |

Use all-shot measures as exported. They may include penalties. Never multiply them to infer non-penalty output. Show penalty attempts, starts/substitutions, shots, conversion, on-target share and outside-box attempts as context. No inferred attributes or tactical role labels. High shot volume and shot quality already help explain NP-xG/90. Adding them to a weighted sum would double-count much of the evidence.

## 3. Value | Ask what the extra fee buys

1. Apply the performance floor first. Below-floor players remain searchable. A low fee alone never qualifies a player. A free transfer still needs a wage and signing-cost check.
2. Keep the [field dictionary](../data/fields.md) distinctions. Transfer value is an estimate. Current salary is context. A dated fee quote and expected incoming wages belong in separate fields. Verify clause eligibility and expiry before using a clause. Treat Not for Sale as unavailable, not zero. Compare like currencies and pay periods.
3. For each supplied cap, an upper bound at or below the cap passes that screen. A lower bound above it fails. A crossing range or missing figure requires verification. Without a cap do not exclude on that dimension. Any failed constraint takes precedence. Estimated terms always stay provisional. Missing demands mean total affordability is unknown.
4. Among eligible leads with numeric estimates, show the best output for each increase in the upper fee estimate. A lead is redundant for this view if another has equal or higher output and an equal or lower upper estimate, with at least one strict improvement. Keep all rows and show both ends of ranges. Overlapping ranges do not establish which quote will be cheaper. Compare lower bounds as a sensitivity check. Never hide an alternative in a different requested style.
5. Once fee AND incoming wage quotes are available, compare quoted players separately. Deprioritize one only if another matches or beats its output while costing no more in both dimensions, with one strict advantage. Keep incomplete terms in a verification list. Do not add annual wages directly to fees or compare an incumbent salary with an incoming demand as if equivalent.

## 4. Confidence | Show the reason for uncertainty

| Exposure | Treatment |
|---|---|
| Zero minutes or missing essential evidence | Keep row with a reason. No rate or ranking. |
| 1-599 minutes | Early evidence. Inspect manually, exclude from default suggestions. |
| 600-899 minutes | At the default 900-minute minimum, show promising shorter samples separately if they reach the frozen performance floor. |
| 900+ minutes | Include in the benchmark when rates are valid. Show minutes, shots, appearances and any context warnings. |

The table describes the 900-minute default. When the manager changes the minimum, assign positive-minute rows with valid evidence at or above the selected minimum to the benchmark first. Among remaining rows, only those with at least 600 minutes and below the selected minimum can enter the shorter-sample group. Apply the current performance threshold and budget checks to that group. With no active threshold, omit automatic suggestions. Never count a player in both groups. Keep the exposure warning for a player below 900 even when explicitly included.

Flag fewer than 20 shots for extra review of shot-based measures. Keep the player in the minutes-qualified group. Label unusual substitute usage and multi-position eligibility for follow-up. Show when a one-shot change could move a player across the screen. Never describe these thresholds as statistical confidence levels.

A rate mismatch beyond half the displayed unit triggers review. First check whether rounding of the total could explain it. Keep original and calculated values separate. Exclude unresolved primary-rate conflicts from automated ranking, suppress only the affected tag for secondary conflicts. Never use zero attempts as evidence of poor conversion. Rebuild the reference group if the manager explicitly changes the exposure rule.

## 5. Recommendations | Give a reason and a next action

- **Check terms** for strong output with uncertain price or wages. Show the leading option, a lower-cost alternative, and the cost and output differences. If the highest-output option is also cheapest, show it once.
- **Scout** when the manager wants to investigate the football fit or terms are credible. State one tactical question based on the player's profile. Never imply a signing verdict.
- **Watch** promising short samples separately. Give a concrete recheck trigger such as 900 minutes or a new start. Keep interest, price and exposure reasons visible together.
- **No qualifying lead** is valid. Explain whether the blocker was performance, exposure, availability or budget. Never quietly relax a limit. Scout, Watch and Pass remain the manager's saved decisions. Suggested actions must not overwrite them.

Present the action and financial caveat once for each group. Show rate, median, minutes and estimated fee on each card. Reveal shots, profile, wage evidence and follow-up in the [detail drawer](../product/market-discovery.md). Link to the same filtered rows in the table. See [tested examples](../validation/st01-experiment.md).

Optional own-player comparison subtracts the pinned player's rate from the market lead's rate. Pinning never changes the market, shortlist or benchmark. With incompatible scope or thin evidence show the caveat and suppress an upgrade claim. Keep the [small invented workflow](../product/workflow.md) as a separate manual-comparison test.

## M2 implementation conventions

[Implementation evidence](../delivery/m2-evidence.md) records the first live reconciliation. Scoring observations use integer hundredths. Thresholds use ten-thousandths so linear quartiles stay exact. Treat English FM expected totals as rounded to hundredths even when trailing zeros are omitted. Allow half a hundredth on the reported rate plus the propagated half-hundredth of a rounded total. Exact counts have no total-rounding allowance. Total-only rates round half up. A discrepancy in all-shot quality is checked against goals minus reported overperformance where available.

A blank fixed rate selects Top quarter. Price, wage and age restrictions apply after the benchmark. Show all performance leads without a fee limit, including missing or unavailable estimates, and exclude unpriced cases from numeric fee comparisons. A crossing verified wage estimate needs checking. The unknown-wage switch applies to missing evidence. Use the lower maximum valuation to feature a tied leader, then original record order for display stability. Keep all ties accessible.
