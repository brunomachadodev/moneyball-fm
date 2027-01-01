# MB27 - ST01 - Chance getters

**Proposed Player Database view v0.1** | Which central strikers consistently get valuable scoring chances at an interesting price? One market sample. No squad upload required.

## Build the view

In Recruitment, open the Player Database. Create a new custom view or duplicate an existing one. Use the column header menu to insert columns, remove nonessential fields and save under the name above. Keep the original view intact. Avoid the exporter's All Attributes preset.

Filter to players who can play central striker (ST C) across one or more divisions. Include Based In to distinguish shared division names. See [wide markets](../delivery/wide-markets.md). Use the same season and competition scope throughout. A club's division alone does not guarantee league-only statistics. Verify the scope against a player with cup appearances. Exclude your club from market targets. Leave minutes, age, wages, reputation, goals and value unrestricted during discovery. Record any unavoidable scouting filters.

## Column order

Names are search terms in English. Verify the actual localized labels and CSV headers before treating them as field names. [FMPortugal's striker view review](https://fmportugal.net/en/vistas-moneyball-ssorloser-fm27/) documents the core match and cost measures. Identity and scope fields are proposed additions.

| Order | Find in FM | What to capture |
|---|---|---|
| 01 | Player | Player label. Retain accents. |
| 02 | Club | Disambiguate names. |
| 03 | Position | Flag mixed striker and wing appearances. |
| 04 | Age | Identity and optional filters only. |
| 05 | Division or league | Peer context. Record once manually if unavailable and uniform. |
| 06 | Minutes played | Total in the same period as NP-xG. |
| 07 | Non-penalty expected goals (NP-xG) | Prefer total. If only a per-90 measure exists, label it explicitly. |
| 08 | Expected goals (xG) | Total including penalties if confirmed. Cross-check against NP-xG. |
| 09 | Goals | Total outcomes, including any penalties. |
| 10 | Shots | Total attempts for sample size. |
| 11 | Shots per 90 | Volume and arithmetic check against shots and minutes. |
| 12 | xG per shot | Average chance quality. Check the penalty convention. |
| 13 | Shots on target % | Descriptive accuracy. |
| 14 | Transfer value | Preserve ranges, unknowns and currency. |
| 15 | Wage | Current amount and pay period. |
| 16 | Contract expiry | Negotiation context. |

If width is limited, retain 01-03, 06-07 and 14-15 first. Record competition and season separately. If shots/90 is unavailable derive it from total shots and minutes. Verify the rightmost columns survive export. Keep any unavoidable FM columns in the raw sample and ignore them during analysis.

## What the application would derive

Sort the first trial by non-penalty xG per 90. A total of 6.75 over 1,350 minutes gives 0.45 per 90. With 45 shots in that span, volume is 3.00 shots per 90. Keep the proposed 900-minute split in the analysis so low-minute players remain visible. Use shot volume and quality to explain performance without double counting them. Do not derive non-penalty quality from all shots. No goals, stars, attributes or ratings enter the ranking.

Read [the analysis rules](../analysis/strikers.md) for cost comparisons and [the dictionary](fields.md) for missing data. A high rate signals chance getting in the current team. It does not establish finishing ability.

## First sample and acceptance checks

1. Record date, save alias, FM build, language, currency, wage period, competition scope, season and any league detail settings. Use [the exporter trial](exporter.md) or transcribe the same fields manually.
2. Select 10-20 rows on one page. Include a penalty taker, a player below 900 minutes, a value range, a masked wage and a player with cup appearances where possible. Use F8 for the selection only after confirming at least two rows are selected.
3. Check the first, middle and last records plus two edge cases against FM. Verify identity, minutes, NP-xG, xG, shots, prices and actual rightmost column. Move one column in a duplicate view, repeat and compare by header. Reject shifted headings or mismatched players.
4. Verify all selected rows arrived once. Test a longer list that requires scrolling before trusting bulk capture. Record page boundaries. Never interpret a single page as the full market.
5. Confirm 90 times shots divided by minutes agrees with shots/90 to displayed precision for positive minutes. Check penalty takers for distinct xG and NP-xG where applicable. Investigate a missing or ambiguous NP-xG field before ranking. Retain genuine zeros and unknowns separately.
6. Log observed headers, units, raw sample strings and exceptions using anonymized values. Report performance-only readiness separately from cost readiness. Repeat after material game, skin or exporter updates.

**Current result** | The [first export](../validation/first-export.md) used an existing view. [Core rates](../validation/second-export.md) tested. [All ten shooting fields captured](../validation/laliga-shots.md). This is a reproducible view specification. An importable FM view file requires creation and verification in FM.
