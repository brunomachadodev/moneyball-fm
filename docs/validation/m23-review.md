# M23 | Chart checks and review

1 January 2027 · [Chart contracts](../product/m23-charts.md) · [M22 baseline](m22-review.md)

See [M23.1 implementation and evidence](../delivery/m23-interactive.md) for current behavior and the differences from this design study.

## Reproduction

Reopened the 29 December 2026 14:42 Player Search CSV and matched the [original SHA-256](st01-experiment.md). FM 27.2.1.2536568, Heffem 2.1.6, exporter 1.1.0, English and annual EUR. No synthetic data or squad. The actual competition scope remains unknown. The [M21 experiment](m21-laliga.md) owns inclusion and rounding rules. Numbers identify records in this snapshot. Named screens remain outside Git.

| Check | Observed result |
|---|---|
| Population | 125 imported, 31 eligible at 900+ minutes, 9 at or above 0.45. No budget-based reranking. |
| Price window | 18 plotted + 11 above €40m + 2 not for sale = 31. Records 9, 14 and 10 fully fit the cap among leads. Record 10 sits on both inclusive limits at €25m and 0.45. |
| Shot profiles | 9 and 46 tie on 0.47. Volume is 2.17 vs 3.46 and quality 0.22 vs 0.14. Zero vs four free-kick shots. All 31 have usable measures. |
| Outcome gaps | 55 has 6 − (−3.37) = 9.37 expected over 1,560 minutes. 11 has 12 − 5.96 = 6.04 over 1,364. Both are all-shot totals. Neither defines a forecast. |
| Percentiles | 9 vs 46, respectively. Scoring opportunity 82/82, shots per 90 47/97, expected goals per shot 75/38 and expected assists per 90 5/12. All denominators 31. Their tied scoring rank is 25.5, giving 81.67 before rounding. |
| Frontier | First fit 14 at €2.5m and 0.45. Record 9 lifts it to 0.47 at €5.2m. Record 46 ties at €28m. Record 55 improves it to 0.54 at €30m. Beyond the displayed window, 28 improves it again to 0.63 at €114m. |

## Independent review and revisions

An analytical reviewer and a senior visualization reviewer independently inspected the five rendered charts. Both flagged the exclusive wording at €25m, a name covering a peer and the 97 label crossing a plotted line. Revised the headline to include the boundary, moved the name and moved the value beyond the marker. Renamed Shot map to Volume vs quality to avoid implying locations. Specified free-kick shots and kept the denominator and penalty scope visible.

Local handoff includes Moneyball-M23.pdf and M23-charts.zip. Verified ten pages, 85 internal links with in-range destinations, the five tab targets per page, forward and return routes, persistent match warning and text bounds. Inspected the rendered designs. The illustrated app header is contextual. Tabs and footer buttons navigate. The PDF cannot change actual filters or player selections.

## Pending manager probes

- From fee fits find the exact-cap player. Explain the 13 missing price points and why a point beyond €25m might still merit a quote.
- From shot profiles distinguish volume from chance quality. From percentiles recover the raw comparison. Explain why a shared 82 does not mean an 82% chance of scoring.
- From price checks identify the negative residual. Explain why using all goals minus non-penalty expectations would mix definitions.
- From emerging players explain why the three shorter samples do not receive peer ranks. From budget scenarios find the first improvement above the current cap and a cheaper addition that changes only the choice of profile.
- Before implementation approval, test focus restoration, non-color alternatives, coincident points, missing columns, smaller groups, zero fits and a narrow viewport. No live session, application change, accessibility certification or release qualification is implied.
