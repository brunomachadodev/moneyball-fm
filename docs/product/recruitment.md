# Shortlist and recruitment decisions

For the [MVP](mvp.md), use the integrated v3 shortlist editor and Costs comparison. The separate decision screen and batch editor remain historical studies.

**Proposed studies 14-16.** Continue from [player comparison](player-comparison.md). The [LaLiga snapshot](../validation/st01-experiment.md) supplies match results and transfer values. The saved subset, notes, manager decisions and quoted terms are examples. Keep named images and exports outside Git.

## 14 | Shortlist

Which saved player needs attention next? Keep one four-column table and one suggested action. Show club and minutes below the player name. Use [plain labels](interface-language.md) with the penalty qualification always visible. A shortlist is a manager's saved subset. The analytical group stays at 31 eligible strikers even when viewing one bookmark.

| Player and minutes | Expected goals per 90 excluding penalties | Transfer value in EUR millions | My decision |
|---|---:|---:|---|
| B, 1,534 | 0.47 | 0.5-5.2 | Scout |
| C, 1,560 | 0.54 | 24-30 | To review |
| Volume shooter, 1,086 | 0.54 | 94-142 | Watch |

A new bookmark starts in **To review** unless it already has a decision. **Scout** means actively investigate in FM. **Watch** means revisit later. **Pass** means stop pursuing while retaining the evidence. Each player counts once. Removing a bookmark preserves decisions, notes and quotes. Clearing a decision returns the player to To review.

Show the first visible Scout missing terms as the next action in list order. Name exactly what is missing. Otherwise offer the first unreviewed player or omit the suggestion. An empty list links to Explorer. With one player, explain that Compare players needs a second selection. With two or more, let the manager choose an ordered pair. Opening a row starts a review. Back restores the filter, position and focus.

## 15 | Recruitment investigation

Place read-only evidence on the left and Record terms on the right. B's EUR 3.09m current annual wage and EUR 0.5-5.2m valuation remain visible. Both quote fields start blank. View imported stats reveals the underlying evidence.

- Allow a note or decision alone. A supplied amount needs an in-game date, source, currency and explicit wage period where applicable. Record separate observations for a club price and an agent request received at different times. Retain history and allow inspection of each source and date.
- Blank means unknown. Preserve explicit zero, reject negatives and flag incompatible units. A later note or partial quote must never erase the other amount. Keep unconfirmed estimates separate from requests.
- Apply review updates the workspace. Cancel in a pending navigation or save prompt preserves the draft. Discard only on explicit choice. See [draft handling](journey-v3.md). Save project writes the [portable local file](../architecture/local-projects.md). Neither action changes FM.

## 16 | Recruitment decision

In v3, Compare quotes retains the ordered pair in Costs. Shortlist selection opens the same review with Shortlist as the return destination. For missing terms offer Record terms for [player] and return to the pair after editing. Let the manager decide with partial information. Withhold a complete deal comparison until both sides have compatible evidence under [ST01](../analysis/strikers.md).

**Illustrative quotes only.** The export contains no verified asking prices or wage requests for this pair. Keep the example banner on the study. Never seed a personal project with these numbers.

| Example in EUR millions | B | C |
|---|---:|---:|
| Asking price | 4 | 26 |
| Wage requested per year | 3 | 1.5 |
| Transfer budget check at 25 | Within budget | 1 over budget |
| Draft decision | Scout | Watch |

B's asking price is EUR 22m lower. His requested annual wage is EUR 1.5m higher. C leads by 0.07 expected goals per 90 excluding penalties. None of these establishes an agreed fee, payment schedule or total cost. Check the wage limit independently if supplied. Show the quote date and source on inspection. Never replace missing quotes with current pay or valuation endpoints.

Apply review changes only the named player with Undo. Changing a budget or refreshing the import never changes a manager decision. Keep both candidates visible when one exceeds budget. Give each selector a player-specific accessible name, expose status in text and support keyboard return to the originating row.

## Walkthrough before acceptance

1. Start with no squad or bookmarks. Bookmark the three example players from Explorer. Verify All 3, To review 1, Scout 1, Watch 1 and Pass 0 after assigning the example decisions.
2. Open B. Apply just a note, then a dated asking price. The next action should ask only for wages. Cancel a wage edit and confirm the original pay and price survive.
3. Enter the example terms in a disposable study. At EUR 25m, C exceeds the transfer limit by EUR 1m. At EUR 26m both prices fit. No wage verdict follows from either change.
4. Apply the illustrated decisions one player at a time. Expect Watch 2 and To review 0. Undo restores the original counts. Pass and unbookmark a player, then restore the bookmark and check history. Save and reopen locally to verify the decisions survive.
5. Repeat with keyboard only. Ask the manager to distinguish the imported value, club request and wage request, then explain their next action in FM.

Static studies only. Usability and persistence remain untested.

## M7 delivered behavior

Filter Shortlist by decision. The next action follows the visible rows in market source order. Pair selectors draw from all bookmarks so a filtered list can still compare a visible candidate with another bookmark. Costs opens a named editor. Back follows the comparison to its caller. A row that leaves the active filter returns focus to the filter and explains why.

Expand either quote section independently. Enter full EUR amounts with up to two decimals, an in-game date, a source and a period for each wage. Applying a new observation makes it current. An untouched section keeps its current value. Explicit clearing or Undo can retire an observation while preserving its history. Apply review commits the note, decision and supplied terms together. Saving the project persists them.

The quote panel distinguishes the imported estimate and current salary from dated requests. Both players need a price and wage before showing the two monetary gaps. Compare each quote against its own cap. Annualize weekly requests at 52 weeks. See [M7 verification](../delivery/m7-evidence.md).

### Selection and return behavior

Shortlist and Explorer share the same ordered slots. A selected player without a bookmark stays named as Outside Shortlist. With at least two bookmarks, choose a replacement in the intended slot and confirm the names, cancel to keep the pair or explicitly clear that slot. Comparing from Shortlist requires two selected bookmarks. Explorer remains available for an unbookmarked pair.

Switching the player in a review preserves the caller. Returning from evidence focuses the evidence action. Returning from Record terms focuses the matching quote action when available. When Shortlist was the starting point, the next Back follows the last reviewed row or explains why it is outside the filter.

Costs shows a weekly request with its source period and yearly equivalent. Wage cap differences are annual. For example, EUR 50,000 per week totals EUR 2,600,000 per year and exceeds a EUR 2m annual limit by EUR 600,000 per year.
