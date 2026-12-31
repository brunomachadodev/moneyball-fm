# M9–M10 | Market journey review and refinement

2026-12-31 · UI revision 1cae5a2 · local engineering preview · ST01 0.2 · project format 1

The manager chose UX and visual refinement while live testing was unavailable. The [v3 journey](../product/journey-v3.md) and [language guide](../product/interface-language.md) guided this pass. The reference was the written specification and the working app. Named captures stay outside Git. This pass leaves import mapping, eligibility, scoring, ranking, budgets, file semantics and the local-only boundary unchanged.

## M9 | What got in the way

Three independent specialists examined the existing UI. The design and football reviews used the rendered LaLiga journey. The accessibility review also exercised keyboard behavior in Chromium with invented data.

| Reviewer | Observation | Design response |
|---|---|---|
| Senior UX designer | A repeated project panel competed with player decisions. At 1440 × 900, the sixth financial row and the links for entering quotes were below the first screen. | Give file management one home. Move the market action above the cards. Put the quote action on each player. |
| Football recruitment analyst | A shortened rate label could be mistaken for the all-shot metric. The Costs view emphasized a scoring difference. Current pay sat inside the evidence cell. | Keep units beside the figure. Lead each comparison tab with its relevant difference. Separate valuation, current pay, requested wage and dated price. |
| Frontend accessibility specialist | Keyboard focus fell back to the page after escaping filters, canceling a draft download and applying a review. Narrow comparison cells split financial values. | Restore the opener or decision field, initially focus Cancel on confirmation, and keep wide tables inside keyboard-scrollable regions. |

## M10 | Interaction decisions

- **Start and import.** Explain opening a copy versus editing the original. Show sample rows beside club and scope controls on wide desktops, with stacked sections on smaller screens. Flag inspection-only mode until the manager resolves club exclusion.
- **Project files.** Save and current status remain in the header. The adjacent arrow opens Project files for downloads, verification, choosing a new export and opening projects. Direct file actions depend on browser capability. Save before closing. A download still requires verification. Source records contains the optional quick player picker for markets up to 500 rows. Every size supports individual review through player evidence.
- **Discover.** The four figures distinguish eligibility, the eligible median, threshold and displayed leads. The displayed count can change independently of the benchmark. Explore is above the featured pair. Opening the budget control focuses transfer cap. Small groups with no dynamic threshold can open the fixed-rate field directly. No minimum is applied automatically.
- **Transfer values.** When a budget is set, the two featured bars share a zero baseline and the larger of the cap and the two maximum estimates. The vertical mark is the cap. Text gives the actual estimate and classification. A point estimate has a minimum visual width. The bars describe valuations only. Missing information remains unknown.
- **Explorer.** The table distinguishes penalty-excluded expected goals per 90 from chance quality per shot. The latter may include penalties. Current annual pay has its own Financials column. The selected sort is emphasized, the pair remains numbered and the temporary route explains how to resume the prior view. The player column stays visible during horizontal scrolling at desktop widths.
- **Comparison and evidence.** Performance emphasizes the observed rate difference. Costs emphasizes the minimum valuation gap and keeps Record terms next to each eligible market player in a market pair. The evidence drawer aligns per-metric observations with their own top-quarter cutoffs and counts. Missing squad evidence continues to suppress unsupported differences.
- **Review and return.** The review repeats the per-90 rate. Outstanding checks sit with the terms, separately from personal notes. Applying commits to memory. Saving writes a project. Undo, discard and apply return focus to the decision field. Canceling a draft download restores the file control.
- **Input and keyboard.** Show field-specific number errors. Visual previews update immediately. The spoken summary waits 350 ms for edits to settle. Returning from a filter preview restores its opener or the Filters button when that opener no longer exists.

## Reproduction and evidence

The production build, type checks, 46 unit tests and 44 browser tests passed. The existing build plugin deprecation warning remains. All 13 states fit the document width at 320 × 520, 640 × 450, 1024 × 768, 1280 × 720, 1440 × 900 and 1920 × 1080. The six-row Financials table fit without horizontal scrolling at the four desktop sizes. Each width passed the offline shortlist replay.

Run the [production checks](../../README.md#run-locally). The [browser suite](../../tests/e2e/shell.spec.ts) includes four additional scenarios covering filter focus and invalid values, menu and draft focus, narrow comparisons and a small market with no automatic threshold. Axe scans include the open file menu. Synthetic cases protect the one-player workflow with no squad.

Replayed the [reference market](../validation/st01-experiment.md) in production Chromium on WSL2. Select the already-excluded club setting. With no cap, inspect nine leads. Preview EUR 25m and include overlaps. Confirm 31 eligible of 125, median 0.39 and threshold 0.45. Three ranges fit and three cross the cap. Open the six results, choose Financials, select and bookmark B then C, compare both tabs, apply a simulated Scout note to B, download from Shortlist, then reopen offline and verify Scout (1). The reference case uses no squad or quotes.

At 1440 × 900 the import fits one viewport. The last of six financial rows finishes around y = 872. The two Record terms buttons are visible in Costs without scrolling. At 1280 × 720 both Discover cards fit. At narrow widths the table regions scroll independently. Longer names, additional columns or browser font settings can require scrolling. The local gallery contains 13 states per width, including a simulated note and reopened shortlist. No real recruitment decision was made.

## Release boundary

The [M8 record](release.md) describes its own earlier build. The UI preview has no independent release qualification. Repeat the affected gates and browser matrix on the next candidate, especially the new file menu, keyboard return, saved-project restoration, 200% zoom and screen-reader output. Physical device checks, a fresh export and the manager trials stay pending. Screen geometry and automation cannot establish a faster recruitment decision.
