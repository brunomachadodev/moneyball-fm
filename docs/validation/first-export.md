# First Player Search export

2026-12-29, 11:43:54 local time. FM 27.2.1.2536568, Heffem 2.1.6 and FM27 Exporter 1.1.0 on Windows. Existing Player Search view with English labels, EUR and annual WD figures. Save date, season, competition scope and detailed locale were not supplied.

## What passed

- Exporter log reports 26 selected from a list of 10,000, 26 full reads in one step and 26 columns written in 1.6 seconds. No bulk scrolling test yet.
- CSV was comma-delimited UTF-8 with BOM. Each format contained 26 headers and 26 rows of width 26. All 676 data cells and all labels matched in order after HTML decoding and stripping padding from the pipe-delimited text in the .rtf file. Prefer CSV for the next trial.
- All 26 Player names were distinct. All Position cells contained ST (C), including seven with additional positions. Role text follows position codes. Keep the original string and match the position within it. Quoted commas must survive parsing.
- Log reports position-based correction for reversed headings and 27 headings checked before 26 columns were written. The reason for the difference is unresolved. Cross-format agreement cannot detect a shared mapping error. Check the displayed columns in FM separately.

## What the data supports

| Observed header | Interpretation for this sample |
|---|---|
| Player, Nation, Club, Age, Position | Identity and context. Three Club values were dashes. No stable identifier observed. |
| Transfer Value | 17 ranges, 2 single positive amounts, 3 explicit zeros and 4 Not for Sale. Preserve both bounds, K/M units and availability. Zero is not proof of a free deal. |
| Min WD, Max WD | Four annual EUR pairs marked p/a and 22 pairs of dashes. Keep these apart from current wages. Confirm their exact meaning in the FM tooltip before using for affordability. |
| Ability, Potential, World Reputation, Personality and attribute groups | Exclude from recruitment analysis under [D01](../decisions.md). |

No minutes, NP-xG, xG, goals or shots. No performance ranking is possible. A sample selected from the top of a list cannot establish market percentiles.

## Next test

Duplicate the view and retain Player, Club, Position and Transfer Value. Add Minutes Played and Non-Penalty Expected Goals for the same period. Add total xG and Shots as cross-checks, plus current Wage if available. Select a small set of players with minutes, including a penalty taker. Export using F8. Compare five records to the visible table before expanding to the [full ST01 view](../data/striker-view.md). If NP-xG is unavailable, record the closest actual labels and avoid substituting total xG.
