# M11 | Does ST01 find undervalued strikers?

31 December 2026 · Independent methodology review · Documentation only · [ST01 v0.2](strikers.md) remains the baseline

The [M21 follow-up](m21-method.md) adds a redundancy test, exposure scenarios, wage coverage and a prospective validation protocol.

**Use the shortlist to decide whom to investigate.** The export supports a comparison of observed scoring chances and estimated transfer ranges. It cannot establish that a player will reproduce the output, that another club will sell at the displayed value or that the market has mispriced him. Keep the current defaults provisionally. No new score, field mapping or ranking change is approved.

[Reproduction tables](../validation/m11-sensitivity.md) cover the entire private 125-player LaLiga export, including the no-squad case. The [original experiment](../validation/st01-experiment.md) defines the A–D aliases. Numbers identify records within that file, never durable player identities.

## What should the manager do?

| Question | Recommendation for the example market |
|---|---|
| Who gets the first enquiry? | B (9) produced 0.47 non-penalty expected goals per 90 over 1,534 minutes. Check fee, requested wage and supply of close chances. Get a parallel quote for A (14), whose upper estimate is lower but whose 0.45 rate sits on the cutoff. |
| Should I stretch from €10m to €25m? | The best rate with the whole estimate inside either cap stays 0.47. Ask about C (55, 0.54) and 61 (0.50) before raising the cap. Both estimates cross €25m. Keep 46 as a different shooting profile. |
| What if I need a longer-term option? | Clarify the recruitment horizon first. Both €10m options are over 30. A manager-imposed age cap of 30 would remove both. Never infer future decline or resale price from this export. |
| Who is easy to miss? | Check 45 after the next appearance and review starter versus substitute evidence for 52. Both show strong rates on fewer than 900 minutes. Keep them separate from the main group. |
| How many deals are confirmed? | Zero. No lead has both incoming wage fields, even before checking actual terms. Neither a confirmed deal count nor a missing wage measures a player's quality. |

## Four independent reviews

Each specialist received a separate brief. Their observations were reconciled against the original CSV, the written method and the implemented selector. The tests below are exploratory and share one snapshot. Agreement between reviewers is not independent outcome evidence.

| Specialist | Challenge and result | Recommendation |
|---|---|---|
| Football recruitment analyst | Two players on 0.47 obtain their chances differently. Adding expected assists at equal weight retained only five of nine and removed all fully covered €25m options. | Keep scoring threat as the brief. Describe volume, quality and creation separately. Ask about service, role and set pieces. |
| Statistician | Removing one peer never changed any remaining classification. Moving the minimum by just five minutes changed the identity of one of two €10m fits. | Retain 900 minutes and inclusive P75 as editable policies. Show the effective cutoff and distinguish changes in exposure from changes in the benchmark. |
| FM data specialist | Five positive penalty counts have zero implied xG gap. All eight inconsistent primary rates occur below 90 minutes. Competition scope and simulation equivalence remain open. | Preserve the validated displayed non-penalty rate. Keep penalties, all-shot quality and source discrepancies visible. Verify exceptions in FM before deriving extra metrics. |
| Moneyball reviewer | Only three of the nine are on both the low and high estimate trade-off lists. A and B may reverse cost order. | Check actual terms across alternatives. Reject a single output-per-euro ranking and any automatic purchase verdict. |

## Research and implications

**What a rate measures.** Expected goals estimate the quality of shots taken. Location, angle and other inputs vary by model. [Hudl's xG explanation](https://www.hudl.com/blog/expected-goals-xg-explained) describes these differences. [Anzer and Bauer](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2021.624475/full) demonstrate the use of synchronized event and positional data, including goalkeeper position. The FM aggregates contain no such event trace. They cannot separate service from movement, explain unattempted opportunities or reconstruct the FM model.

**Prediction and finishing.** [Mead, O'Hare and McMenemy](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0282295) evaluated future team performance. Applying that finding to a single striker changing clubs in FM would require a new test. [Research on Bayesian mixed models](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2025.1504362/full) explicitly considers team and player variation. [Research on uncertainty in xG](https://doi.org/10.1515/jqas-2024-0081) treats uncertainty in the estimates themselves. Aggregate minutes, shots and rounded totals do not identify those components. Avoid confidence percentages, automatic finishing bonuses and claims that a negative gap must reverse. Goals and the primary rate also differ in penalty treatment.

**Tactical fit.** [StatsBomb's forward recruitment study](https://blogarchive.statsbomb.com/articles/soccer/using-statsbomb-iq-for-player-recruitment-forwards/) starts from the desired role. A player asked to create for others deserves a different search. The present screen may miss that player by design. Shot volume and shot quality already explain parts of the primary rate. Adding both as extra rewards risks counting the same contribution twice. Never multiply the displayed all-shot metrics to reconstruct a penalty-excluded rate.

**Team dominance.** Nine different clubs supply nine leads. This does not settle whether strong teams inflate rates. For a future test collect team non-penalty xG during each player's actual minutes, position played, starter status, opposition and score state. Compare output and share of on-pitch team chances separately, excluding zero denominators. Summed striker totals omit teammates and mix different minutes. A club's season total also cannot serve as an on-pitch denominator. No team correction is justified yet.

**Price versus value.** The [CIES transfer valuation study](https://football-observatory.com/IMG/sites/mr/mr53/en/) includes contract and player context in real transfer estimates. Its coefficients cannot price this save. Here a lower fee may reflect contract length, age, negotiating circumstances or another constraint. Distinguish three questions. Does the estimate fit? Can we obtain verified terms? Did the player subsequently offer more relevant output for comparable cost? The first can be answered for all nine. The other two remain open.

**FM evidence boundary.** Sports Interactive describes [custom views](https://www.footballmanager.com/fm27/features/fm27-clearer-interface-smoother-navigation) and [Player Database filters](https://www.footballmanager.com/the-dugout/maximising-your-first-hours-fm27). The third-party [exporter v1.1.0](https://github.com/v1adicke/FM27-Exporter/tree/v1.1.0) captures displayed cells, can restrict rows by selection and exports only the current page of paginated lists. The [local three-format audit](../validation/laliga-shots.md) supports transcription fidelity. These sources do not verify that the 125 are the entire market, that all matches were league games, that the game uses any particular penalty coefficient or that simulation settings are comparable. Record those limits on interpretation even when arithmetic passes.

## Decisions to defer

- **Optimal sample size.** 900 minutes is ten full-match equivalents. All nine have at least 20 shots in this save. Neither threshold proves reliability. The 20-peer minimum prevents automatic ranking of smaller pools but is itself a policy. Keep the shorter-sample group and avoid treating a cutoff crossing as a football breakthrough.
- **Replacement score.** No fitted shrinkage weight, all-purpose creator score, universal penalty adjustment or age discount. The [sensitivity study](../validation/m11-sensitivity.md) shows which players these would move. A changed list alone is insufficient reason to adopt one.
- **Possible future explanations.** If manager trials show confusion, distinguish players lost to minutes versus a rising percentile, flag borderline displayed ties and show when a higher cap adds choices without improving maximum observed threat. These are proposals. The current cards are highlights, not a full cost-efficiency ranking.

## Proposed follow-up protocol

Freeze the following checks before reviewing later results. They extend the [original falsification plan](../validation/st01-experiment.md#next-falsification-tests) and require future evidence.

1. **Reconcile scope first.** Record build, save, in-game dates, filter settings, expected count, selection, pagination, loaded leagues, simulation detail, units and exact FM tooltips. Check a cup participant against league and all-club totals. Check records 16 and 21 against penalties taken, scored, shootouts and shot totals, a low-minute discrepancy such as 15, and a mixed-position lead such as 28. Keep ambiguous fields unresolved. Follow the [capture guide](../data/capture.md).
2. **Freeze a private cohort.** Keep all 31 peers plus six shorter samples, original thresholds, memberships and budgets. Record all nine leads, the eight goals leaders and near misses. Retain players who disappear in the follow-up log. Match identities manually if necessary. Never join on file row, name alone or current club alone. Record transfers, injuries, resets and exclusions.
3. **Test future production.** In a later non-overlapping window of the same season, difference cumulative totals only after matching scope. For players with at least 450 new comparable minutes calculate 90 × change in NP-xG / change in minutes. Do not subtract per-90 rates. Keep changed clubs or roles in a separate portability analysis. Report available, excluded and below-exposure counts by original group. Track whether watch cases reached 900 minutes independently of later output.
4. **Compare policies fairly.** Primary comparison is median later NP-xG/90 of the original nine against the other 22, with raw counts and distributions. Also compare with the goals group, the full 31 and an equal-size top-eight rate list if no tie must be broken. The present boundary is tied, so retain both and disclose unequal sizes. Report overlap and the players unique to each policy. For an operational miss count, freeze 0.45 as the later target and report selected players below it and unselected players meeting it among evaluable cases. Report unevaluable players separately. This tests repeat production, never intrinsic talent.
5. **Test cost independently.** Request comparable dated terms for A, B, 55 and 61 plus a realistic alternative outside the screen. Log refusals and missing responses. Separate guaranteed fee, incoming annual pay, guaranteed years, mandatory extras, conditional costs and resale assumptions. Compare like horizons, keep both budget constraints and report any change in ordering. Verify WD meanings before using them. Avoid estimating savings from unaccepted offers.
6. **Decision rule.** Repeat in a second comparable window. If the lead median fails to exceed the non-lead median, investigate context, lost minutes and threshold effects before expanding. Prefer a challenger only if it improves later results at comparable scouting effort in both windows without hiding missing evidence or systematically losing credible budget options. Mixed or sparse evidence leaves the default provisional. A favorable result would support this use case only. A claim of market mispricing would still require comparable executable deals and evidence of delivered value.

## Status

The desk audit is complete. No user testing, new market, squad, actual terms or later performance was available. The unchanged application passed its production build, type checks, 46 unit and 46 browser tests. The existing build-plugin deprecation warning remains. Those checks cover implementation behavior. The [M8 hold](../delivery/release.md) remains in force.
