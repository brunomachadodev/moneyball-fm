# Moneyball FM27

Concept draft 0.1 | 29 December 2026 | No implementation decisions yet

**Which striker should I scout first, given who starts for me and what I can spend?**

The manager supplies a save snapshot, a football need and two budget limits. The product returns a short list of plausible upgrades, the evidence for each, and the specific question to resolve in FM. Sometimes the useful answer is to keep the starter.

## A first session

1. Choose a starter and a need. Start with a central striker who gets on the end of good chances. Set a maximum transfer fee and weekly wage. These are separate constraints.
2. Bring in strikers from one league and season. Review a preview showing the period, currency, missing fields, duplicates and rows that will be excluded. Add the starter separately if needed.
3. Open the dashboard. See the starter's benchmark, how many candidates were evaluated, and up to three names. Highlight the biggest improvement, the least expensive improvement and anyone needing a price check. Let one player occupy multiple distinctions without repeating the card.
4. Select a name to see the starter and candidate side by side. Every conclusion opens the underlying rows in the table. Change a limit once and both views update. Keep selection and filters when switching.
5. Mark Scout, Watch or Pass with a note. Return to FM to verify interest, likely terms, registration, injuries and tactical fit. Replace estimates with reported terms and see whether the decision changes.

### Paper prototype with invented data

Same league and period. Fee cap EUR 4m, wage cap EUR 25k/week. Fees and wages here are hypothetical quotes. NP-xG measures expected goals from shots excluding penalties.

| Player | Minutes | NP-xG | NP-xG/90 | Fee | Wage/week | Decision |
|---|---:|---:|---:|---:|---:|---|
| Starter | 1,800 | 7.20 | 0.36 | - | - | Benchmark |
| A | 1,800 | 9.60 | 0.48 | EUR 3.8m | EUR 23k | Scout for highest eligible output |
| B | 1,350 | 6.75 | 0.45 | EUR 1.6m | EUR 18k | Scout for lower cost |
| C | 270 | 2.10 | 0.70 | EUR 1m | EUR 12k | Watch for more minutes |
| D | 1,620 | 9.00 | 0.50 | EUR 2-5m | Unknown | Check terms |

**Example dashboard copy**

> B gets chances worth 0.09 more expected goals per 90 than your starter. A leads B by only 0.03 and costs EUR 2.2m more upfront. Check whether B gets similar service in your formation.

The per-90 gap describes past performance. It does not predict extra goals after a transfer. Lower the fee cap to EUR 2m and B stays eligible. A drops out with a visible reason. D still needs a quote. This interaction is the first usability test.

### Two views of one decision

- Dashboard: budget controls, starter comparison, decision cards, and a fee versus NP-xG/90 plot with starter and budget lines. List unknown fees separately. Show ranges as intervals. Avoid displaying a guessed midpoint as a quote.
- Table: sortable, filterable rows with pinned name and status, raw and calculated columns, units in headers, a starter row and a clear reason for every exclusion. Allow corrections to terms while preserving the imported value. No formula editing required.
- Shared detail: show source value, calculation, minutes, group size and caveats on demand. A user should be able to challenge any recommendation in two clicks.

## Getting data from FM27

**Confirmed by Sports Interactive.** FM27 has [custom table views](https://www.footballmanager.com/fm27/features/fm27-clearer-interface-smoother-navigation) and [Player Database quick filters](https://www.footballmanager.com/the-dugout/maximising-your-first-hours-fm27) for contract and availability situations. A view configures columns. It does not itself contain the save's player rows.

**Community evidence.** The [FM27 interface AMA recap](https://sortitoutsi.net/content/77801/fm27-what-we-learned-from-chris-ama) reports no native player data export. [SsorLoser's views documented by FMPortugal](https://fmportugal.net/en/vistas-moneyball-ssorloser-fm27/) show a plausible striker dataset. [FM27 Exporter](https://github.com/v1adicke/FM27-Exporter) documents an F8 export of lists to CSV, HTML and RTF using BepInEx. These are third-party findings. No game build, mod or export has been tested here.

**First capture procedure for desktop FM27**

1. Record game version, save date, language, currency, wage period, competition, season, league detail settings and any scouting restrictions. Use the same competition scope for minutes and all performance fields. Check the meaning of the columns with a player who has also played cup games.
2. In Recruitment, open the Player Database. Select a broad pool of central strikers from one league. Configure a custom view with the fields below. Capture the starter using equivalent columns. Avoid filtering by price or goals before collecting peers.
3. For the paper test, transcribe 10-20 rows from the view or a screenshot. Include an unknown wage, a transfer range, a penalty taker and a low-minute player. Keep the original visible for checking. No mod needed.
4. For a larger trial, if the manager already uses or chooses a compatible exporter, test a CSV from that same view. Check the exporter's selection behavior, encoding, separator, exact headers, units and row count. Compare five rows to the game including a masked value. Keep the original file untouched. If CSV is unavailable, evaluate an HTML table sample before promising format support.
5. Check that stats populate across different clubs. Investigate clusters of blanks or zeros, especially across simulation settings. If NP-xG is missing, show an incomplete analysis. Never silently substitute total xG. If manual capture is too slow and export is unavailable, resolve capture before building a dashboard.

## Data dictionary for the first experiment

| Purpose | Fields | Handling |
|---|---|---|
| Identify | Name, club, position, age, league, season, snapshot date | Prefer a stable player ID if present. Flag ambiguous matches. Do not merge on name alone. |
| Rank | Minutes, total non-penalty xG or verified NP-xG per 90 | Confirm totals versus rates, period and penalty treatment. Positive minutes required. |
| Explain | Shots/90, xG/shot, goals, total xG, shots on target %, optional non-penalty goals and shots | Inspect volume, chance quality and recent outcomes. Label penalty-inclusive measures. |
| Check cost | Transfer value low/high, current wage, pay period, currency, contract expiry, transfer status | Keep estimates separate from asking fee and expected wage demands. Accept missing values. |
| Decide | Starter, caps, reported terms, notes, disposition | Manager inputs. Preserve date and source of each quote. |

Test localized decimals and thousands separators, abbreviated millions, weekly versus annual wages, unknown markers, genuine zeros and repeated exports. Normalize annual wages by dividing by 52. Never mix currencies without a known conversion. Treat a free agent's fee as zero only if confirmed, and flag signing costs.

## Decision rules to test

1. Compare like with like. Begin with the same league, season, competition scope and striker position. A multi-position player's aggregate minutes may include wing appearances. Flag that uncertainty. If the starter is outside the group or lacks sufficient minutes, show a descriptive comparison without an upgrade verdict.
2. Start with 900 minutes for ranked players and a separate watch group below that. This is a convenient ten-match threshold, not statistical proof. Repeat at 600 and 1,200 minutes and inspect changes. Show minutes and shots alongside rates.
3. Compute NP-xG/90 as total NP-xG times 90 divided by minutes. Use a supplied rate directly if verified. Rank by this one measure for this one need. Shots/90 and xG/shot explain the result and overlap with it, so adding weights for both would reward similar evidence repeatedly. Avoid reading a short conversion streak as sustainable finishing ability.
4. Show the raw difference from the starter. For sufficiently broad samples, show the percentage of eligible peers below the player, with half credit for ties. Freeze that group before budget filters. Label it as the imported pool. For the small paper sample use raw differences only.
5. Check fee and wage separately. A lower bound above either cap means over budget. A range crossing a cap or missing terms means verify. When only value and current wage are available, label the result provisional even if both look affordable. Keep an explicit path for checking promising unknowns.
6. Among quoted options within both caps and above the starter, highlight trade-offs. If another candidate has at least equal output, no higher fee and no higher wage, with one strict advantage, deprioritize the more expensive or weaker option. Retain it in the grid. Show the highest output and lowest fee on the remaining list, then the lowest wage if distinct. No quota to fill.
7. Recheck the result in FM. Service quality, team dominance, substitute usage and tactical responsibilities affect output. A tiny difference can be noise. No automatic signing verdict, cross-league conversion or claim of proven market mispricing.

[StatsBomb's player analysis guide](https://blogarchive.statsbomb.com/articles/soccer/a-beginners-guide-to-analyzing-players-using-stats/) motivates expected goals and sample checks. Its [forward recruitment walkthrough](https://blogarchive.statsbomb.com/articles/soccer/using-statsbomb-iq-for-player-recruitment-forwards/) explains how a tactical brief changes the metrics and peer group. These real-football methods are hypotheses for FM27. Their predictive power in the game still needs testing.

## Product design sequence

| Step | Activity | Evidence to move on |
|---|---|---|
| 1. Observe | Walk through one actual transfer search and time the spreadsheet process, including setup. | We can name the decision, current friction, starter and constraints. |
| 2. Verify data | Capture one small sample. Check five rows manually and reconcile every discrepancy. | Required values and units are traceable from FM to the comparison. |
| 3. Test the logic | Rank the sample by hand. Change minutes and caps. Review exclusions with the manager. | The manager can explain why a cheaper alternative, unknown price or tiny sample appears where it does. |
| 4. Sketch | Draw the two views and shared player detail. Test finding a target, changing the cap and checking a rejected player. | The manager can do all three without opening a formula or losing filters. |
| 5. Decide on a build | Repeat with a fresh snapshot and compare total time, data errors and shortlist usefulness with the existing workflow. | Proceed if the process saves work and preserves trust. Otherwise fix the weakest step first. |

[Per Ninety](https://fmportugal.net/en/per-ninety-fm27/) already offers peer groups, percentiles, comparisons and shortlists. Test whether explaining the price of an upgrade over the current starter is useful enough to distinguish this product.

**Later experiments.** Try a creator using expected assists and key passes per 90, then defenders with possession and opportunity context, then goalkeepers with goals prevented and shot volume. Validate each field separately. Track later-season performance from dated snapshots before introducing learned weights. Defer live integration, multi-season history, squad planning and automated recommendations across leagues.

**Next design conversation.** Pick an actual vacancy, confirm the desktop platform and language, and decide what the manager would accept as a data capture routine. The striker example is a proposal. The first real search should determine the profile.
