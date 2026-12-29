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
