# Explorer | LaLiga usability walkthrough

**Status** | Dataset expectations checked against the [125-player snapshot](st01-experiment.md). The three static studies are described in the [Explorer spec](../product/market-explorer.md). No interactive behavior has been tested.

## One task across three layouts

Ask the manager to identify a player with a low estimated fee, investigate how the chances were generated and decide what to ask in FM. Start on Discover without a cap. Give no hints about the controls. Record time, wrong turns, lost context and whether the manager correctly distinguishes a valuation from a quote.

| Step | Expected observation |
|---|---|
| Open View all 9 | Nine of 125 in Compact. The median is 0.39 for the 31 eligible peers. The median of the visible nine is 0.50 and must not replace it. |
| Check the sorted rate column | Rates descend through 0.63, 0.55, 0.54, 0.54, 0.50, 0.47, 0.47, 0.45 and 0.45. Ties remain visible. |
| Switch to Shooting | The same nine rows retain their order. The two 0.54 rows show 2.19 and 4.14 shots/90 respectively, with xG/shot of 0.25 and 0.13. The first has 21 of 38 on target and the second 34 of 50. |
| Switch to Financials | Both 0.54 rows keep their identity. Their valuation ranges are EUR 24-30m and EUR 94-142m. All nine lack incoming wage demands. Current salaries stay distinct. |
| Sort on ascending upper fee | The first two upper values are EUR 2.5m and EUR 5.2m. Sorting on the lower value reverses those two. The ranges overlap. |
| Restore Compact and the original sort, then inspect B | Row six opens. The delta is +0.08 versus the original 31 peers. With 1,534 minutes and 8.07 NP-xG, the rate rounds to 0.47. Current salary is known and incoming wage is unknown. |
| Inspect the source and return | Confirm the two Expires headings at positions 23 and 38 remain distinct. Return to the same player, then the same row. |
| Toggle the bookmark and switch to Discover | One shared membership change, no automatic Scout verdict. Closing the drawer alone leaves decisions intact. |

## Boundaries and recovery

- Removing only High output shows 31. The full market shows 125, including 43 zero-minute rows. Explanations distinguish no exposure from a measured zero.
- Under the high-output screen, EUR 10m gives two full fee-range matches. EUR 3m gives one full match and one crossing estimate. The 0.39 benchmark stays fixed. Confirm no selection or note shifts to an adjacent row.
- Switching presets with an active fee sort preserves order and names the hidden sort key. Reset columns changes only the current preset. Verify search and bookmarks survive a switch.
- Check accented names, duplicate display names in a synthetic sample, invalid rates, unknown amounts, zero shots, width at increased zoom, and an empty result with a one-action recovery.
- Save and reopen offline. Verify that the correct player, customized columns, filters, scope and sort are restored without the original CSV. Test keyboard-only navigation and drawer focus return.
- Repeat with the full import. No cohort change may be caused by a column switch, row selection or search. Record what the manager expects to happen before shipping the defaults.

## Independent review follow-up | Studies 07-10

The [language guide](../product/interface-language.md) and [interaction studies](../product/explorer-interactions.md) supersede earlier labels. Counts and prices below were checked against the original 125-player export. The user tasks remain untested.

1. Without opening help, explain 0.47, 31 and 0.39. Look for expected goals per 90 excluding penalties, the eligible players and their median respectively. Ask which number is actual goals. Confirm that chance quality and shots scored are distinguishable when the values coincidentally look alike.
2. Open Filters from the nine. Enter EUR 25m. Entire range fits previews three. Including overlaps previews six. Cancel restores nine. Apply instead and verify that Discover sees the new budget while its fully covered count stays three.
3. Set maximum age to 25 with overlaps included. Of four original leads aged 25 or younger, one fits, two cross the cap and one exceeds it. Clear the age limit. Exclude missing incoming wages and verify zero rows with an explanation. Restore missing wages and confirm six again.
4. Switch to Financials. Sort ascending by upper value. Expect EUR 2.5m, 5.2m, 25m, 28m, 30m and 33m. The EUR 25m endpoint passes. Explain why current pay is available but incoming pay remains unknown for all six. Toggle weekly and back. Transfer values must stay unchanged.
5. Clear the budget. In Compact search for xG/shot, read the 0.22 example, add Chance quality, remove Age and reorder via keyboard. Verify the count goes 8 to 9 to 8. Cancel once, then repeat and apply. Check the other presets, hidden-sort feedback and local save/reopen. Verify no change to the 31-player reference population.
