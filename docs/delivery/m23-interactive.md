# M23.1 | Interactive recruitment evidence

1 January 2027 · Source revision `fa91e76` · [M22 scenarios](../product/m22-opportunities.md) · [M23 definitions](../product/m23-charts.md) · [Windows instructions](../product/windows-quick-start.md)

This preview implements the five visualizations inside existing workflows. It preserves the [ST01](../analysis/strikers.md) scoring rule, [format 1](../architecture/project-format.md), single optional squad attachment and [release hold](release.md). The named screenshots and Windows builds are local outputs. The earlier design PDFs remain historical.

## Where each question lives

| Question | Entry and behavior | Boundary |
|---|---|---|
| Which rates fit the price? | Discover → Market charts → Price vs production. Select a dot or a name. The card shows minutes, both fee endpoints and status against the applied cap. | The initial €40m window is offered when it separates priced players. All estimates restores priced peers. Unavailable and unknown values stay off the axes. |
| How do players get chances? | Volume vs quality pairs shots per 90 and expected goals per shot. Inspect reported free-kick shots when present. | Use the same validated secondary measures as the evidence drawer. Never infer locations, finishing skill or the penalty-excluded rate from these measures. |
| Where did actual results differ? | Goals vs expectation plots all-shot totals against the equal-total line. Performance also shows the derived total when available for market players. | Require reported goals and signed overperformance. Omit negative derived totals. Never substitute the primary rate or project a rebound. |
| Where does each player stand? | Performance → Compare market percentiles or the temporary comparison below. Read the raw values, ranks and valid denominators side by side. | Apply the [M23 tied-rank rule](../product/m23-charts.md#chart-contracts) independently per measure. Outside-group rows retain raw values. Fewer than 20 valid values suppress ranks. No percentile for an incumbent. |
| What does the next euro change? | Discover → Test a budget. Inspect the step curve, next fit, first higher rate, or all fee steps. Open any of five fee groups. Compare a row with the first full-fit leader. | The curve uses scoring leads before age and wage restrictions. The footer separately applies all restrictions. The best rate can stay flat when new players join. |

## Interaction and state

- Market charts requires an eligible player. It uses every eligible peer, including those below the scoring floor or outside budget. The table searches and sorts the plotted subset only. Pinning changes the card and ring. A missing pin on another chart produces a notice and temporary fallback. Restoring coverage recovers the original pin unless another selection was made. Players at identical coordinates can be cycled. Near overlaps can always be selected in the table. Ten rows appear per page.
- Test a budget requires a scoring lead, even if none pass the applied fee restrictions. When uncapped, it starts at the lowest known upper endpoint or a trial of zero if none exist. The applied cap stays off. An empty interval before the first fit has no maximum. A zero fee is distinct from unknown. Each distinct upper endpoint has one step, including plateaus. Next fit appears separately when it precedes the first higher rate. The chart stays near the applied decision until zoomed out or the trial leaves the window. Read the labeled vertical range and the exact step table. The curve uses a truncated scale.
- Full fits and Check price show full estimates. The latter also prints the portion inside the test cap. The range intersection is a question for the selling club. No inferred negotiation success, wage or all-in cost. Equal leaders follow existing display order. Compare opens a temporary pair with the first leader and leaves Explorer slots, reviews and the squad alone. A missing leader removes the shortcut. Escape restores the caller, then closes the study on the next press.
- Preview, search, pin, zoom and quick comparison are local to the dialog. View evidence labels the **applied** filter result. Explicit bookmark and review actions retain their existing semantics. Review in filters stages the typed amount using the shared parser. Apply filters changes the project and enables Undo. Cancel leaves the applied investigation unchanged. No new project fields, external requests, dependencies or analysis versions.
- The original five opportunity tabs were a design exercise. The implementation uses two Discover actions, the existing shorter-sample list with an exact minute shortfall, and Performance. The standalone Emerging players layout, reminders, persistent chart state, arbitrary selection of two trial players and exact chart-subset routing into Explorer remain outside this slice. Use Explorer for an arbitrary saved pair.

## Verification record

| Exercise | Observed |
|---|---|
| Production | Node 26.15.1, both TypeScript targets, production and offline builds, 62 unit tests including the optional replay case and 61 Chromium cases passed. Fresh Toolkit `a234014` produced six synthetic pairs after 78 offline checks. See [replay setup](m20a.md). |
| Real exports | Ran [private replay](../../scripts/import-replay.mjs) with MARKET and SQUAD pointing at the hash-checked [market and incomplete squad](m14-imports.md). Network disabled after provisioning. Market 125, usable rates 74, eligible 31, threshold 0.45, leads 9. The 29-row wrong view still failed market replacement. A context-only attachment remained unranked through JSON reopen. Restored the market pair and its 0.07 difference. |
| Price and budget | 18 points in view, 11 higher and two unavailable. The endpoint at €25m fits. At €25m, €28m, €30m, €33m and €114m the fit counts were 3, 4, 5, 6 and 7. Best rates were 0.47, 0.47, 0.54, 0.54 and 0.63. At €25m, three further ranges cross. |
| Other measures | 31 usable volume/quality pairs and 31 outcomes. Record 55 displays 6 against 9.37 expected. Records 9 and 46 reproduced 82/82, 47/97, 75/38 and 5/12 across the four rows. See [reference calculations](../validation/m23-review.md). |
| Interaction | Keyboard return through nested dialogs, overlapping points, table selection, a selection outside zoom, missing measures, temporary comparison with an existing pair, invalid input, preview cancel/apply/undo, one-cent fee boundaries and layout checks at widths 320, 375, 768 and 1366 CSS pixels. Automated axe checks covered representative open states. Rendered wide and narrow captures reviewed locally. |
| Large synthetic case | One offline Chromium run used 10,000 eligible strikers at 900 minutes, 0.45, 30 shots at 0.15 per shot, €1k through €10m in €1k steps. Found the last record among 10,000 coincident shot points. At €5m, 5,000 fit and 5,000 were above. The step table initially rendered 25 entries. A functional stress check only. |
| Windows x64 | Staged fresh dist, desktop sources and dependency licenses. Used [M13 packaging](m13-desktop.md) with the pinned local SDK. Verified setup payload, ZIP exclusions, practice, a 51,876-byte download, verified reopen, both studies, unchanged clean state and Explorer. Removing a worker in the test copy caused the expected startup rejection. No installation or Start changes. |

Unsigned portable ZIP SHA-256 `E0BA815598D17DE3DD5F01A45F950CA8C38422401C2E3EC971DE157937239BEC`. Setup SHA-256 `A438A71F67D7FAD19F46F9D75289610CCED7F388752BBFA6F246C0703599308B`. Results apply to this build only.

## Practice without a save

The built-in fictional practice market now includes internally consistent expected goals per shot, signed overperformance, expected assists and free-kick shots. Its existing six-lead fee example is unchanged. The [M24 exercise](../product/m24-squad-study.md) goes further using five independent projects generated and reopened by the production interface. A separate local nine-page guide illustrates the LaLiga route using captures from the running app. The guide links between pages and has no write access to a project.

## Still open

Repeat the [manager probes](../validation/m23-review.md#pending-manager-probes) without coaching. Check assistive technology, touch target comfort and the real Windows picker workflow. Automated coverage cannot establish comprehension or accessibility conformance. No new live FM capture, adoption trial, second-device result or paired timing was obtained. The [release gate](release.md) remains open.
