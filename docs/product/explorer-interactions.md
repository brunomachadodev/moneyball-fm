# Explorer interactions | Filters, Financials and Choose columns

**Static design proposals 08-10.** Study 07 revises Compact after the [language review](interface-language.md). Keep the [v2 Explorer shell](market-explorer.md), original [LaLiga snapshot](../validation/st01-experiment.md) and [local processing rules](../architecture/local-projects.md). The EUR 25m limit is an illustrative input chosen to expose three different outcomes. No personal budget is assumed.

## 08 | Preview before applying filters

Open a right drawer over the last committed result set. The nine rows in the dimmed background remain unchanged until Show 6 players is activated. The drawer separates two kinds of change.

1. **Comparison group.** Show division, position and minimum minutes with an Edit action. The example has 31 eligible central strikers with at least 900 minutes and a median of 0.39. Editing this group recalculates its count, median and percentile threshold in the draft. Show the previous and proposed figures before committing. If the group becomes too small, follow [ST01](../analysis/strikers.md) and offer a numeric minimum.
2. **Narrow results.** Performance requirement, maximum age, budget, range handling and expected wages narrow the candidate list. They never change the benchmark. Combine active requirements with AND. The top-quarter option includes ties. The numeric alternative includes the stated minimum. Maximum age is inclusive and never enters the football rating.

Show controls with units. Blank means Any. A zero budget is a real limit. Reject invalid or negative amounts inline. With no budget hide range handling. With a budget start at Entire range fits. Include overlapping ranges also admits valuations that start at or below the budget and end above it. Show a separate count for unknown prices. Not for sale remains separate. An overlap never becomes a full fit.

**Keep unknown expected wages** is on by default. With a wage limit, missing demands remain visible for verification. Unchecking the option explicitly requires known demands even if the wage limit is Any. When this removes all results, say how many lack expected wages and offer to restore them. Never substitute current salary. An expected range crossing the wage limit needs verification. Show pending wage checks separately from fee outcomes.

**Apply and undo.** Keep the preview and result count beside an accessible sticky footer. Announce updates after input settles. Cancel, Escape and Close discard edits. Reset filters stages clearing result restrictions while preserving comparison settings. Commit once via Show N players. Only comparison settings and shared budgets propagate to Discover. Age, result scope, range visibility and inclusion of unknowns stay local to Explorer. Remove one chip without erasing the others. Preserve prior results if applying fails.

## 09 | Read transfer values as ranges

After applying the draft, choose Financials and explicitly sort by the upper end of Transfer value, ascending. Switching presets alone preserves the original sort. Six players are shown. The comparison group stays 31. The fee check applies to the valuation only.

| Annual study, anonymous row | Expected goals per 90 excluding penalties | Transfer value, EUR m | Current wage, EUR m/year | Fee check at EUR 25m |
|---|---:|---:|---:|---|
| A | 0.45 | 1.2-2.5 | 1.78 | Within range |
| B | 0.47 | 0.5-5.2 | 3.09 | Within range |
| Third | 0.45 | 21-25 | 2.43 | Within range |
| Fourth | 0.47 | 18.5-28 | 2.08 | Check price |
| C | 0.54 | 24-30 | 1.19 | Check price |
| Sixth | 0.50 | 22-33 | 1.66 | Check price |

- Show "3 ranges fit. 3 need a price check." Avoid language suggesting an agreement. The third upper bound equals the cap and passes. The fourth starts lower but could exceed it. Three further top-quarter values lie entirely above the cap.
- Keep Player, Minutes and the qualified rate visible. Label the sort endpoint and direction. Allow a switch to Lower end. With only six rows shown, the visible median is 0.47. The benchmark remains 0.39.
- All six incoming wage ranges are missing. Replace a column of six identical Unknown labels with one visible statement. Offer the column under Columns. If any demands are present show their range and explicitly mark the missing ones. Treat a confirmed zero as distinct from Unknown.
- Annual / Weekly affects wage labels and amounts only. Divide annual amounts by 52 before display rounding. Keep original units, decision thresholds and rankings stable. Clearly distinguish current pay from the wage being requested.
- Keep the duplicate Expires headers at source positions 33 and 38 out of default contract columns until matched in FM. Retain them by position in View imported stats. One selected row has a EUR 40m foreign-club clause. Its scope and applicability need verification. Never use it as the offered fee. When verified, label clause amount, condition and expiry together. Offer contract fields via Columns when usable.

## 10 | Customize a preset

This study returns to the original nine-player Compact view with no cap. Opening Columns never resets a budget. The return to nine is a separate user choice.

- The modal title is Choose columns. State which preset will change. Keep the eight current fields on the right with Player pinned. Use the left pane for available fields grouped by purpose. Search both plain labels and FM aliases, including xG/shot, NP-xG and xA. Already visible matches locate the field in the right pane instead of adding duplicates.
- Selecting a label previews its definition, unit, FM alias and a numeric example. The plus control adds it once. The study previews Chance quality before adding it. A plus changes the count from eight to nine. Removing Age brings it back to eight. The minus control hides a field only. No imported values, rankings or notes change.
- Reorder with handles or keyboard Move up and Move down actions. Announce the destination and keep focus on the moved item. Maintain a visible sort label for any hidden sort key. Restore defaults resets only the draft for this preset. Cancel and Escape leave the previous layout intact. Apply to Compact commits once. Undo restores the previous field order and visibility.
- Persist applied changes per preset in the [local project](../architecture/local-projects.md). Stable field identity survives translation. Duplicate source headings retain distinct IDs and position hints. Unavailable fields have a reason. Pure Moneyball exclusions stay outside the selectable field list.
- On narrow displays use a full screen panel with Available and Shown tabs retaining the current draft. Put focus into the dialog, keep the background inactive, preserve the footer at zoom and restore focus to the opening control.

See [walkthrough and numerical checks](../validation/explorer-ux.md). These proposals await manager testing.
