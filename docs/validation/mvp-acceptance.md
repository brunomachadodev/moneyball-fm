# MVP acceptance | Evidence required for release

See [engineering QA](engineering-qa.md) for proposed automated and manual evidence, including slow saves, delayed imports and offline relaunch.

See the [contract review](contract-checks.md) for source observations and file expectations mapped to A1-A12.

**Release criteria.** See [current gate status](../delivery/release.md). The [MVP boundary](../product/mvp.md) defines the release. The [v3 CSV walkthrough](v3-interactions.md) establishes reference values only. The [independent reviews](journey-review.md) and the two reviewers in the last v3 round identified risks. A screenshot or a correct calculation alone cannot pass these tests.

Use the original 125-row, 42-column [LaLiga market](st01-experiment.md), the 29-row incomplete First Team sample, and B and C from [v3](../product/journey-v3.md). Start each independent branch from a clean copy. Unless changed explicitly use 900 minutes, Top quarter, EUR 25m with overlaps and no wage cap. All money below is in EUR millions. Never populate real saves with test quotes.

Include the [checkpoint regressions](contract-checks.md#checkpoint-regressions) when assessing the relevant gates.

## Essential checks

### A1. Recover from a bad import

Open the squad file as a market while a valid project is active. Identify the missing minutes and expected goals excluding penalties. An all-shot column alone cannot satisfy that measure. Cancel or retry without replacing the current analysis. Flag a supplied FM count that differs from the read count. On the valid CSV show row count, units, both same-named expiry fields at positions 33 and 38 in this export and selectable scope review. Keep unsupported amounts out of budget checks.

### A2. Discover without dependencies

With no squad or budget, reproduce 125 imported, 31 eligible, median 0.39 and nine leads including both 0.45 ties. Inspect the evidence and exclusion reasons. The 43 zero-minute records have no ranked rate and two unavailable prices never appear free. Open Review scope from a later warning. Cancel preserves pair, filters and notes. Confirming compatible coverage updates the warning. Unconfirmed scope blocks upgrade claims. Complete one note and a decision for an unfeatured player with no comparison or quotes.

### A3. Preview, apply and undo the budget

Open Filters from the nine leads. With a 25 limit preview three full fits and three overlaps. Cancel leaves nine. Apply inclusive mode with Show 6 players in Explorer. Independently verify that **Explore 6 players** on Discover opens the same six despite conflicting Explorer settings. Resume through the Explorer tab and verify the earlier settings. Entire range fits alone returns three. Undo restores six. Inspect all 125 and return without changing the benchmark. At 24, 25, 28, 30 and 33 the visible count stays six while the full-fit counts become 2, 3, 4, 5 and 6. Update card reasons and counts in each preview. At 28 show both 0.47 leaders as tied, feature B on the lower maximum valuation and expose the other player. At 30 C moves into full fits. At 33 omit the empty overlap card. Clearing the budget restores nine. Zero yields an explained empty state with reset.

### A4. Preserve filter intent

From the baseline, preview 895 minutes. Expect 32 eligible and five visible in Top quarter versus seven with Fixed minimum 0.45. At 1,200 minutes expect 20 eligible, a 0.455 interpolated threshold and four versus six visible. Identify the mode, effective minimum and overlap setting in both views. At 1,500 minutes offer a numeric minimum because only eight remain. Cancel restores the baseline. Age at most 24 leaves three of the six without changing the 31-player benchmark. A 2 annual wage cap keeps six pending checks when unknowns are included and zero when excluded. Offer recovery. Never substitute current pay.

### A5. Keep selection, inspection and membership independent

Search for B, inspect the source and clear search. Select B then C without bookmarking. Reverse upper-end sorting. Their rows swap from positions 2 and 5 to 5 and 2 while the slots stay B then C. Inspect another row without replacing either. A third selection offers a named replacement or Cancel. Hide C using full fits only. Show Outside filters with Reveal or Remove. Reversing that filter leaves the pair intact. Open Costs with both bookmarks empty. Bookmark only C and return to verify B remains unmarked. Removing a bookmark retains notes and the pair.

### A6. Compare like evidence

Switch Performance and Costs without changing the pair. Explain the observed 0.07 rate difference and minimum 18.8 valuation gap without implying an agreed fee. Replace C temporarily with an own player. With unconfirmed market coverage, suppress the difference even if the incumbent has a rate. The incomplete squad export shows the missing fields before goal totals, with no manufactured rate or upgrade. Reject a different save. On a separate test copy with explicitly matched scope, test one compatible manual comparator at 0.39 with verified scope and sufficient minutes. B at 0.47 shows +0.08. Repeat with a deliberately constructed compatible test row, kept separate from the observed export. Cancel or remove to restore C, the original benchmark and the caller's position. No squad import may replace the market.

### A7. Record evidence for the intended player

Start with B and C unquoted. Choose **Record terms for C**. The editor repeats C's identity. Enter only a dated asking price with a source. Apply, then inspect B. B is unchanged, C needs only a wage and neither player was automatically bookmarked. Reopen and retrieve the unbookmarked review through the drawer without changing shortlist counts. Allow a later wage with its own source, date and period. A missing source or negative amount leaves other input intact. Explicit zero survives, blank stays unknown. Keep current pay and imported ranges visible separately. Compare quotes only with compatible terms for both players. In a disposable copy use the [illustrative quote example](../product/recruitment.md). At 25 the second asking price exceeds the limit by 1. The first asking price is 22 lower, with a wage request 1.5 higher per year. Do not combine these amounts. Scout, Watch, Pass and clearing a decision affect only the named player. Undo restores the previous state.

### A8. Protect drafts and notes

With edits pending, try switching players, leaving the editor and saving the project. Cancel keeps the draft. On separate save attempts, Discard draft and save excludes it, Apply and save includes it. Invalid drafts cannot be silently applied. An applied review still requires a file save. Restore a historical note verbatim under **My notes** and repeat with a blank note. Show outstanding terms separately. A note never becomes a generated instruction.

### A9. Resume the correct investigation

Run the [two-file test](v3-interactions.md) with both filter modes. Open offline on a clean device without the CSV. Verify the original scope warning, budget, overlap choice per view, active B review, B's Scout decision, C's To review state, ordered pair, Costs tab, original caller, Financials preset and upper-end sort. Preview 1,200 minutes after reopening to distinguish four results from six. Repeat with one shortlisted player and no pair. No broken comparison link appears. Also reopen C’s editor entered via Shortlist and Costs. Back restores Costs and then the filtered list without a loop. An attached comparator, when present, retains its separate source and scope.

### A10. Survive a failed save or open

Change only C. Cancel or fail Save as. Retain applied work for retry and leave the original copy unchanged. A download request alone never shows Saved to file. Reopen the second copy and verify only C's terms changed. Try damaged, unsupported and unresolved-player files. Preserve the valid workspace and reject unsafe replacement or guessed identities. See [local file scenarios](discovery-ux.md).

### A11. Work locally and accessibly

After local availability, complete the full route offline. Verify no account, external processing or telemetry is required and inspect for unintended requests. Use keyboard only, 200% zoom and a screen reader. Reach every field and footer action, hear the selected player, metric, unit, sort endpoint and settled preview, and return focus to the opener or a named fallback. Change only the second player's decision without relying on color. Check rendered contrast and focus visibility.

### A12. Beat the current workflow without losing trust

Have the manager investigate one lead, leave for FM, resume and record one new fact. Repeat on a fresh comparable snapshot with the same task in the spreadsheet. Record preparation, time to first credible lead, review and resumption separately. Exclude gameplay wait time equally. Require lower total task time on both paired runs, no formula repair, no lost edits or misattribution, and an unaided explanation of the benchmark, price uncertainty and next action. A justified pass counts. Recalculate expected counts for the fresh export. Never force the LaLiga numbers onto it.

## Last-round review coverage

| Reviewer concern | Required checks |
|---|---|
| Wrong expected-goals field, ambiguous Explore wording and inaccessible scope correction | A1-A3 |
| Hidden rule identity, overlap mode, unchanged counts, 895-minute reversal and 28 tie | A3, A4, A9 |
| Selection mistaken for bookmarking, order changes and filtered-out opponent | A5, A6 |
| Unnamed quote action and second-player contamination | A7, A9-A11 |
| Draft loss, note relabeling, misleading file status and false restoration | A8-A10 |

Record each run with check ID, snapshot, starting state, observed result, pass or fail, evidence and unresolved issue. Keep personal evidence outside Git. Mark blocked or unrun checks pending. Release requires every check to pass. Repeat affected cases after corrections. These are proposed personal-save criteria, not a claim of broader usability.
