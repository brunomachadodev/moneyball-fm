# V3 interaction validation | Two sessions in LaLiga

**Result.** The six-row example reconciles with the export. The same six rows can hide different filter settings. A saved count, two player names and a budget are insufficient to reconstruct this investigation.

**Evidence boundary.** Rechecked the original CSVs and traced the [six static studies](../product/journey-v3.md). Numbers below are dataset results. Navigation, state transitions and recovery steps are proposed acceptance checks. No live controls, round-trip project file, timed manager session or accessibility tests were run.

## Inputs

- Market CSV from 29 December 2026 at 14:42:00 local. Its fingerprint matches the [ST01 experiment](st01-experiment.md). See the [capture audit](laliga-shots.md) for build and English annual EUR units. All 125 records have 42 fields, LaLiga division and central striker eligibility. No own-club rows. Season and match coverage remain unconfirmed.
- First Team CSV from the same day at 14:34:04 local. Rechecked 29 rows and 22 headings. It is a separate incomplete squad example. The export time cannot confirm the in-game period.
- B and C follow the [v3 aliases](../product/journey-v3.md). EUR 25m, the two bookmarks, Scout and the follow-up note are study choices. Financial inputs below are in EUR millions.

## 1. Filters | V3-01 through V3-03

**Recalculated.** At 900 minutes, 31 eligible players give a median of 0.39 and top-quarter threshold of 0.45 expected goals per 90 excluding penalties. Nine clear the inclusive threshold, including two exactly at 0.45. For each of those nine, test the upper endpoint first. If it exceeds the cap, check whether the lower endpoint is at or below it. The remaining ranges start above the cap.

| Budget | Entire range fits | Overlaps only | Above cap | Shown with overlaps |
|---|---:|---:|---:|---:|
| Any | n/a | n/a | n/a | 9 |
| 0 | 0 | 0 | 9 | 0 |
| 0.5 | 0 | 1 | 8 | 1 |
| 5.2 | 2 | 0 | 7 | 2 |
| 10 | 2 | 0 | 7 | 2 |
| 24 | 2 | 4 | 3 | 6 |
| 25 | 3 | 3 | 3 | 6 |
| 28 | 4 | 2 | 3 | 6 |
| 30 | 5 | 1 | 3 | 6 |
| 33 | 6 | 0 | 3 | 6 |

**Finding F1.** A preview saying Show 6 players gives identical feedback at 24, 25, 28, 30 and 33. At 24, C enters on its lower boundary. At 25 a different player now fits exactly. At 30 C changes from Check price to Range fits and becomes the highest-rate full fit. At 33 the overlap card disappears. Preview both counts and refresh card reasons even when membership stays fixed. Do not switch an existing comparison to the new featured pair.

**Finding F2.** Under [ST01](../analysis/strikers.md), editing minutes can move the performance floor. The [earlier sensitivity table](st01-experiment.md) deliberately held 0.45 fixed. Comparing the two modes on the same file shows why the label matters.

| Minutes | Eligible | Median | Recalculated floor | Top quarter before budget | Fixed 0.45 before budget | At 25 including overlaps, dynamic / fixed |
|---|---:|---:|---:|---:|---:|---:|
| 895 | 32 | 0.395 | 0.455 | 8 | 10 | 5 / 7 |
| 900 | 31 | 0.39 | 0.45 | 9 | 9 | 6 / 6 |
| 1,200 | 20 | 0.395 | 0.455 | 5 | 7 | 4 / 6 |

Lowering the minimum to 895 admits a 0.55 player, raises the interpolated threshold and removes both 0.45 ties in dynamic mode. Show the proposed threshold and count before Apply. Preserve the choice of Top quarter or Fixed minimum even when the numbers coincide. Compare two-decimal rates to the unrounded threshold. A floor of 0.455 requires a displayed rate of at least 0.46. At 1,500 minutes only eight remain. Suppress automatic quartile filtering and offer a numeric minimum under the current small-group rule.

**Try next.** Start with six. Preview strict range handling at 25, cancel and expect six. Apply and expect three. Undo restores six. Add maximum age 24 to the overlap-inclusive six and expect three, including both 24-year-olds. The 31-player benchmark stays fixed through those result edits. A blank cap restores unrestricted price visibility. A zero cap explains why the nine leads are excluded. Never silently reset restrictions.

## 2. Selection | V3-03 and V3-04

**Recalculated.** B and C occupy rows 2 and 5 by ascending upper valuation. Descending swaps their row positions to 5 and 2. Sorting by ascending lower valuation puts them at 1 and 6. Storing row numbers would silently exchange identities on the first reversal.

| Action from six results | Expected outcome to test |
|---|---|
| Select B, then C. Reverse the sort. | Slots remain B then C. The first player's 1,534 minutes and second player's 1,560 follow their identities. No bookmarks change. |
| Open either row, then attempt a third selection. | Inspection leaves slots alone. Offer a named slot to replace or Cancel. Never silently evict a player. |
| Remove B, then fill the empty slot. | C stays in slot two. Exclude C from duplicate selection. With one selected, keep single-player review available. |
| Apply Entire range fits at 25. | C is outside results. Keep the named slot with an explanation and offer Reveal or Remove. Never count C among the three fits. |
| Restore overlaps and open Costs. Bookmark both explicitly. | B remains left and C right. Their minimum valuation gap is 18.8. Removing a bookmark leaves the comparison and notes intact. |
| Open My squad, cancel, then return to Explorer. | Preserve both market identities and return to the same sort, filters and originating control or named fallback. |

## 3. Incomplete evidence | V3-01, V3-04 and V3-05

| Observed evidence | Expected response to test |
|---|---|
| 43 market rows have zero minutes and an exported rate of zero. | Keep visible in the import audit with No minutes. Exclude from ranking. Preserve the raw zero for inspection. |
| Two market values read Not for Sale. | Keep unavailable separate from unknown or free. Neither belongs to the nine leads. |
| Both wage-demand fields are blank markers on all six visible candidates. | With a wage cap and unknowns retained, show six pending wage checks. Require known demands and zero remain. Explain why and offer to restore unknowns. |
| Three of the six have current pay at or below 2 per year. | A 2 annual limit returning three confirmed matches would expose use of the wrong column. No verified incoming demand exists for any of the six. |
| First Team has five goals and annual pay of 4.15 for the incumbent, but no minutes, non-penalty total or rate. | Flag the wrong market schema before replacement. As a squad attachment allow context only. Show missing fields before totals. Suppress rate, delta and upgrade. The cause of the missing columns remains unknown. |

With no squad, run the market path unchanged. With one player only, apply a note without a quote. Then enter an asking price alone with source and in-game date. Keep wages unknown. A later wage observation must retain its own date and pay period without erasing the price. Blank, zero, invalid input and cancellation need separate tests.

## 4. Restoration | V3-05 and V3-06

**Static finding.** Both images show the pair in order, the same minutes, budget, warning and unknown amounts. The note text survives visually, but its label changes from My notes to My next step. The images skip the draft decision, file write and reopen. They cannot establish that these operations work.

**Proposed two-file test.** Use a disposable project and [local file rules](../architecture/local-projects.md). Keep the original file separate for comparison. The following are expected outcomes, not observed persistence results.

1. **Establish the baseline.** Use top quarter, 900 minutes, 25 including overlaps, Financials, upper endpoint ascending. Select B then C from Explorer. Bookmark both deliberately. Select B in Shortlist. Draft Scout and a descriptive note such as "Club reviewed last week". Leave C at To review and all quote fields unknown.
2. **Try to save the pending draft.** Cancel keeps the editor intact. Discard draft and save excludes the draft. Apply and save includes it. Run these as separate branches. If applying succeeds but writing fails, preserve the applied state, show unsaved changes and enable retry. A requested download alone cannot confirm storage.
3. **Reopen the applied baseline offline** without the CSV or prior session storage. Verify B is active, the original note appears under My notes and C has no inherited note or decision. Also try a blank note. The action to collect terms comes from missing evidence. Confirm the same warning and budget. Back to comparison restores Costs, B left and C right. Back to Explorer restores the six rows, both slot IDs, Financials and sort direction.
4. **Probe the rule after reopening.** Change to 1,200 minutes in preview. Expect four visible. Repeat from a separately saved fixed 0.45 baseline and expect six. Cancel each preview. A screenshot match at 900 cannot distinguish these files.
5. **Change only C.** Record a dated asking price for C alone. Cancel or simulate a failed Save as. The original file reopened separately must still show unknown amounts. The current workspace must retain C's edit for retry. Save a second copy, reopen and check that only C has a price, both wages stay unknown and B retains Scout and the original note. C's outstanding action asks only for wages.
6. **Exercise recovery.** Open a damaged copy, an unsupported version and a copy with a missing player reference. Preserve the valid workspace and explain the problem. Do not guess another player from row position or name. Test with just B and no squad or comparison. Restore Shortlist without a broken link to a nonexistent pair.

## Independent review and disposition

Two independent reviewers examined V3-01 through V3-06 after the data pass. UX review identified ambiguous action targets, draft handling, note relabeling and missing routes back to scope review. Product QA challenged threshold identity, ties and the ability to distinguish a restored file from a visually similar default state. Both flagged the unnamed quote target and the unexplained jump from selection to bookmarks.

| Priority | Change proposed for the next interaction study | Evidence required |
|---|---|---|
| First | Make the quote target explicit, separate slot selection from bookmarking and guard drafts on save. | Complete the second-player-only and failed-save branches without changing B or losing work. |
| First | Show and persist filter mode, overlap handling and the sort endpoint. | Reproduce the 895 and 1,200 previews and the unchanged-count budget transitions. |
| Next | Show both tied leaders at 28 as tied in meaning. B and another full fit have 0.47. Use the lower maximum valuation to pick one card and expose the tie. | Manager can find both and explain why B appears first. |
| Next | Name penalty exclusion at import, use Explore 6 players, expose Review scope everywhere and preserve My notes. | Correct scope or cancel from a later screen without losing the pair, note or filters. |

See the [v3 interaction amendments](../product/journey-v3.md) for proposed wording. Before accepting these designs run the [manager walkthrough](journey-review.md) including keyboard, zoom, screen-reader and spreadsheet timing checks. Repeat on a second snapshot. Automated behavior and user comprehension remain open.
