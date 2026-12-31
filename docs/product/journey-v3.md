# V3 | One market investigation across two sessions

**Six connected desktop studies, proposed for testing.** This is the current design reference for the path below. The [independent review](../validation/journey-review.md) explains why it changes studies 01-16. Keep those studies for alternative paths and design history. The [method](../analysis/strikers.md) and local-only boundary remain unchanged. Named images stay outside Git.

See [the implemented UX pass](../delivery/ux-refinement.md) for current controls, the header file menu and the desktop replay.

## Evidence and continuity

Use the [125-row market snapshot](../validation/st01-experiment.md). The EUR 25m transfer budget and inclusion of overlapping ranges are deliberate example inputs. No wage cap. The manager's bookmarks, Scout choice, note and file reopening are simulated. No asking price or requested wage was supplied. The market division does not establish which matches contributed to these figures.

| Constant | B, first slot | C, second slot |
|---|---:|---:|
| Minutes | 1,534 | 1,560 |
| Expected goals per 90 excluding penalties | 0.47 | 0.54 |
| Transfer value in EUR millions | 0.5-5.2 | 24-30 |
| Current annual wage in EUR millions | 3.09 | 1.19 |
| Budget check on the valuation | Range fits | Check price |

Maintain the warm canvas, pine actions, clear type hierarchy, two-card maximum and three main destinations. Preserve the amber match-coverage warning until the manager confirms coverage. Keep reported facts, manager input and unresolved questions visually distinct. Use [plain metric names](interface-language.md). The same pair is a storytelling choice. Discovery and a single-player decision still work without a squad or second selection.

## Session one

### V3-01 | Review market import

After Choose CSV, show the table, 125 rows, 42 columns and a preview. B and C illustrate recognizable rows, with no ranking implied. A check mark confirms column presence only. Verify the penalty-excluded measure, valid minutes, units and row coverage before ranking. Review scope shows the period, competitions, EUR and annual pay basis. Compare with the expected FM count where available. Explain any mismatch and offer Choose another file without clearing existing work.

Keep budget and overlap choices optional. Default to unrestricted discovery. Only show overlap handling once a budget exists. Which FM view? links to the [capture guide](../data/capture.md). If essential fields are absent name them and show how to retry. Unconfirmed match scope permits provisional discovery but blocks like-for-like upgrade claims.

### V3-02 | Discover

31 eligible central strikers have at least 900 minutes. Their median is 0.39. Nine meet the 0.45 top-quarter threshold including ties. Three ranges lie entirely above EUR 25m, three fit and three overlap. Explore 6 players keeps the last two groups. Inspect 125 imported temporarily shows exclusions. Neither action recomputes the median.

For this overlap-inclusive view, feature the highest displayed rate in each of the two visible budget groups. B leads the full fits and C leads the overlaps. This tests a different card selection from the [unrestricted dashboard](discovery-states.md). It changes presentation only. Explain Top rate on focus with the group and qualified metric. If a group is empty omit its card. Keep equal displayed rates tied in meaning. No affordability verdict follows.

### V3-03 | Explore and select

Explore 6 players opens the same results. The study shows Financials sorted explicitly by upper valuation endpoint, ascending. Preserve this sort on return. Use the six [verified financial rows](explorer-interactions.md) with neutral price typography and text plus symbols. An upper bound equal to the budget fits.

Test Compact, Shooting and Financials first. Keep metric definitions accessible directly from headings. Defer the separate Performance preset and full column editor for this test. Record any spreadsheet detour. In comparison mode the checkboxes populate two named slots in selection order. Sorting does not swap them. Removing a slot leaves the other intact. Opening a row inspects evidence. Selection alone never adds a bookmark.

### V3-04 | Compare

Compare players from Financials opens Costs. Performance switches evidence for the ordered pair. Compare with my squad temporarily replaces the opponent. Preserve C for return. Offer manual entry or a scoped squad attachment. Show missing fields and recovery before raw totals when comparison is unsafe. Follow the [comparison rules](player-comparison.md).

The manager has explicitly bookmarked B and C in this frame. Back restores the caller, selection, filters, sort, scroll and focus. Compare both from Discover returns there. The EUR 18.8m minimum gap is 24 minus 5.2. It applies to valuations alone. Keep annual pay separate. Record terms for [player] opens only the named review. If neither card is active, ask which player first. As evidence arrives, offer Complete missing terms or Compare quotes in the same Costs view. Show dates and sources and check actual asking prices separately from wages.

### V3-05 | Review in Shortlist

Keep B selected with C visible. Each quote row expands independently for an amount, source and in-game date. Require a pay period for wage input and retain the source unit. Blank means unknown. A note alone is valid. Preserve the [recruitment history](recruitment.md). B's draft is Scout with a reminder to ask the club for a price and check wages. C remains To review. Scout sends nothing to FM.

Apply review commits the draft to memory. Offer Undo and a clear reminder to Save project. Guard pending edits when switching players, leaving or saving. Cancel restores the prior review. A failed or canceled file save keeps applied work available for retry. Show Download requested if a write cannot be confirmed. Never claim success on that basis.

## Session two

### V3-06 | Reopen and resume

The manager has applied the review, saved the local project and reopened the verified file. Show the file name, selected player, decision, My notes and outstanding terms. The mockup uses an actionable example note. Keep the outstanding action separate even if the wording coincides. Preserve arbitrary notes verbatim. Do not automatically reinterpret them as instructions. Return to comparison restores B and C, the EUR 25m budget and the original scope warning. No CSV reimport, account or network access is needed under the [file proposal](../architecture/local-projects.md).

Record terms can add a dated asking price alone. The wage remains unknown and the next action asks for that missing amount. Apply, save and reopen again before treating the investigation as complete.

## Acceptance checks

Use the [MVP acceptance criteria](../validation/mvp-acceptance.md) for the [proposed scope](mvp.md). Run the [two-session walkthrough](../validation/journey-review.md) against the spreadsheet. Check the six visible rows, both group leaders, 31-player denominator, recovery after wrong input and canceled saves, restored selection and unknown wages. Try a single lead without squad data. Test keyboard-only operation, named comparison slots, focus restoration, 200% zoom and screen-reader announcements. Verify that the second player can be edited without changing the first. Static images demonstrate intent only. Timing, accessibility, export reliability and offline restoration remain untested.

## Interaction amendments after the data walkthrough

**Proposals for the next iteration.** These clarify the six static frames. See [interaction evidence and recovery checks](../validation/v3-interactions.md). The images themselves remain unchanged.

- **01-03.** Name Expected goals excluding penalties in the import check. Make Match coverage unconfirmed reopen Review scope from every screen. Label the action Explore 6 players. Keep Top quarter or Fixed minimum visible, including the effective rate and overlap choice. Preview the fit and overlap counts even when the visible total stays constant. In a tie, show the tied count and use the lower maximum valuation for the featured card, with all tied players accessible.
- **02-03.** Explore carries the dashboard budget and overlap choice into the initial Explorer results. Subsequent Explorer-only range edits follow the [filter proposal](explorer-interactions.md). Keep both views' choices separately on return. Clearing the budget hides the range controls. A hidden selected player remains in the tray with Outside filters and an explanation. A third selection requires choosing a slot to replace.
- **03-05.** Show the unbookmarked comparison before the manager toggles each bookmark. Selection never implies membership. Replace the shared Record terms action with Record terms for [player] or a named player picker. Repeat the target in the editor. Allow review without automatically bookmarking a player. After recording a price alone, prompt for that player's missing wage only.
- **05-06.** For a pending draft, offer Apply and save, Discard draft and save, or Cancel. Explain that discarding affects only that draft. Keep My notes on reopen and show the suggested next action separately. Omit Back to comparison if no pair exists.

## Checkpoint handoffs | Proposed behavior

- **Before Explorer ships.** Discover provides a minimal read-only list of all leads and inspectable exclusions. Open an unfeatured player in the same evidence drawer and make a decision. This list reuses the results and drawer that Explorer will expose.
- **Explicit entry versus resume.** Explore 6 players creates a temporary results view matching the advertised six IDs. Set aside any local search, age, unknown-wage restriction or overlap choice that would change that set. Explain the temporary scope. Back restores Discover. The Explorer tab resumes the previously applied Explorer settings until the manager explicitly adopts changes there. A selected player can remain outside that view. Never lose a slot to make counts agree.
- **Review without bookmarking.** Show Review on a named player's drawer with an indicator when notes, decisions or quotes already exist. A review stays retrievable through the full imported market after reopening or removing a bookmark. Shortlist counts reflect membership alone.
- **Return from review.** Distinguish the Shortlist list from the player editor. For Shortlist list → Costs → C review, Back first restores Costs and then the original filtered list. Restoring the file inside the editor must produce the same path. If changing the decision hides C, announce why and focus the list heading. Avoid creating a second navigation entry for the same return target.

## M4 implementation

The [Discover rehearsal](../delivery/m4-evidence.md) uses the two-card layout with a keyboard-accessible evidence drawer. Explore opens the current results, All leads retains candidates outside restrictions, and Inspect imported includes exclusions. Review opens a named editor with an independent bookmark, decision and verbatim note. The saved editor resumes directly. Review scope previews benchmark changes before committing. Explorer and pair actions remain pending.
