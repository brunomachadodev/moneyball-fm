# M23 | Market visualizations

1 January 2027 · Design study · [M22 opportunities](m22-opportunities.md) · [Numerical checks and review](../validation/m23-review.md)

See [M23.1 implementation and evidence](../delivery/m23-interactive.md) for current behavior and the differences from this design study.

## One investigation, two ways to read it

Keep the three main destinations. Within Discover, every M22 view opens an explanatory chart and each chart links back to its source. The combined local PDF uses pages 1–5 for the opportunity views and 6–10 for charts. Tabs switch within the current group. The dark footer buttons cycle through the five charts. The lighter controls return to the relevant table or comparison. No new ranking, project state or backend.

The study keeps Valencia, LaLiga, a €25m transfer cap, no wage or age cap, no squad and unconfirmed match coverage. Use the [M21 population](../validation/m21-laliga.md) of 31 eligible peers from 125 imported rows. The 0.45 threshold includes ties. Budget and chart zoom do not change the reference population. Nine main leads qualify on scoring opportunities. The shorter samples are outside the benchmark.

| M22 entry | M23 destination | Decision |
|---|---|---|
| Fee fits | 06 · Price vs production | Which high-rate players fit on the entire estimate? |
| Shot profiles | 07 · Volume vs quality | Do two similar rates rely on different kinds of chances? |
| Price checks | 08 · Goals vs expectation | Is an outcome shortfall worth inspecting before an enquiry? |
| Emerging players | 09 · Percentiles | Who sets the benchmark that shorter samples have not yet entered? Return to raw shot profiles directly. |
| Budget scenarios | 10 · Frontier | When does a higher cap change the best fully covered rate? |

## Chart contracts

1. **Price vs production.** Plot the upper transfer estimate in €m against expected goals per 90 minutes excluding penalties. Keep the cap inclusive. Shade or label context without treating every dot to the right as unobtainable. Its lower estimate may cross the cap. The initial €0–40m extent deliberately excludes 11 higher estimates and two unavailable players. Report both counts. Surface both endpoints and wage uncertainty before any enquiry. Never plot unknown prices at zero.
2. **Volume vs quality.** Each dot is a player. Plot shots per 90 against expected goals per shot. These cover all shots. Use the two 0.47 examples to ask about service and set pieces. No spatial shot data is available. Do not infer clinical finishing or multiply the displayed values to reconstruct penalty-excluded production.
3. **Goals vs expectation.** Plot derived all-shot expected goals on x and observed goals on y, both as totals. Subtract signed xG overperformance from goals on the same scope. Label the derivation and equal-total diagonal. Vertical gaps equal the reported overperformance. Always show minutes when inspecting a player. Omit unsupported rows and give the reason when overperformance is absent, as it is in the compact market preset. Never substitute non-penalty expectations. No forecast of a rebound.
4. **Percentiles.** Within the frozen eligible group use valid observations for each measure. Sort ascending, average tied one-based ranks, then calculate 100 × (rank − 1) / (N − 1). Round once for display. Label the reference count per measure if coverage differs. Suppress a percentile below 20 valid observations and show raw values. Keep ST01's interpolated P75 rule independent of the displayed percentile. Higher describes quantity, with no composite score or reward for redundant dimensions.
5. **Frontier.** For each hypothetical cap, take the maximum scoring rate among the nine leads with a numeric upper fee endpoint at or below that cap. Leave an empty interval before the first full fit. The step starts at the inclusive fee endpoint and remains flat until a strictly higher rate fits. Keep ties available on inspection. The €0–35m window emphasizes the current decision. Label the truncated vertical scale and retain the €25m marker. A plateau can still add younger or tactically different players. This compares fee scenarios only, with no claim about negotiated cost, wages or future performance.

## Proposed interaction rules

The PDF demonstrates navigation and fixed examples only. For a future build, let hover, keyboard focus or tap reveal the same evidence and units. Selecting a point pins its record in the side panel. Where points coincide expose all identities without changing coordinates. Provide an equivalent sortable list and visible focus. On narrow screens place the notes below the chart. Use shapes, labels and numbers in addition to color.

Offer explicit actions to inspect the exact visible subset in Explorer, compare or bookmark. Preserve the caller, filters, existing comparison slots, unsaved notes and shortlist. Confirm slot replacement. Closing returns focus to the initiating control. Zoom and hypothetical caps remain local to the chart until a manager explicitly applies a filter. Never alter the selected market by following a chart link. When no players remain, show the binding constraint and a way back.
