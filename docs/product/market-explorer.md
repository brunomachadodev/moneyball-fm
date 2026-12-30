# Market explorer | One table, three layouts

**Product design proposal v0.2.** Three static desktop studies extend the [v2 dashboard](market-discovery.md). This document owns the Explorer interactions. [ST01](../analysis/strikers.md) owns performance and price rules. [Local projects](../architecture/local-projects.md) owns persistence. No implementation or usability study yet.

See [revised labels](interface-language.md) and [Explorer interactions](explorer-interactions.md) for studies 07-10. These supersede earlier interface wording.

## Purpose

Help the manager investigate a shortlist without maintaining formulas. Start with the same players and assumptions as Discover. Change the evidence on screen without losing the question being investigated. The primary sequence is scan the market, compare how players generated their output, then inspect a player in detail.

The studies use the [LaLiga snapshot](../validation/st01-experiment.md). All three enter through **View all 9** with no budget and no squad. The source contains 125 rows, 42 columns and 41 distinct header strings. Named mockups remain outside Git. Letters refer to the anonymized candidates in the experiment.

## Navigation and scope

Keep the v2 header, project status and save action. Mark Explorer active with text weight and an underline. Show the save and division, title, profile, exposure and visible count above the table. Keep Search players and Filters on the right. Place presets and Columns above the active filter summary.

| Entry | What opens | Return |
|---|---|---|
| View all 9 | Compact on the nine high-output leads, sorted by NP-xG/90 descending | Restore the originating Discover position |
| View all 125 | Full snapshot, including missing and low-minute rows with a reason column | Return to the previous dashboard context |
| Eligibility or budget count | Only the rows behind that count, with the condition visible and removable | Keep the previous count available |
| View imported stats | Highlight the player by stable row ID and open the source inspection described below | Reopen the initiating drawer |
| Explorer tab | Resume this project's last Explorer state. On first entry use the active market scope, or the full import if none exists | Preserve the last dashboard state |

Distinguish **reference group** from **visible rows**. Here, 31 players meet 900 minutes and set a 0.39 median. Nine meet the 0.45 output floor. Their own median is 0.50. Show "Median of 31 eligible strikers" with 0.39. Removing Top quarter for expected goals reveals 31. Show all imported reveals 125 while leaving the benchmark intact. Only an explicit change to reference settings, such as minimum minutes, rebuilds it. Use the context warning when match scope is unverified.

Profile, reference rules, fee and wage caps are shared with Discover. Text search, visible row subset, sort, column configuration and scroll position belong to Explorer. Show active restrictions as removable chips. Explicit View all navigation clears stale local search for that visit. Preserve the previous state for Back. A cap can be temporarily bypassed to inspect all imported rows without changing the dashboard setting. Label that state clearly.

## 04 | Compact

**Use first for scanning.** Keep one row per player. Show these eight headings in order. Player, Club, Age, Minutes, Goals, Expected goals per 90 excluding penalties, Expected assists per 90 and Transfer value. The bookmark belongs to the Player cell. The player name opens evidence. Show a full accessible name and club when abbreviating for width.

- Keep the player identity and header visible during scrolling. Prefer 44-52 px desktop rows, quiet horizontal rules, tabular figures, consistent decimals, readable range endpoints and no decorative score colors. Use pine and a direction arrow to identify the active sort.
- The initial lead order uses displayed NP-xG/90, then lower upper fee estimate, then name and stable row ID. Keep equal displayed rates tied in meaning. No hidden decimal tiebreak. Sorting the fee column defaults to its upper endpoint and labels that basis. Allow sorting by lower endpoint explicitly. Compare amounts numerically after unit normalization. Place unknown and unavailable values last in either direction.
- Search names and clubs with accent-insensitive matching while preserving original display spelling. Combine search with active filters. Update the count, and explain a zero result with Clear search or Remove filter. Never silently broaden the pool.
- Keep all-shot and non-penalty measures clearly labeled. Age is context only. Bookmarks synchronize with Discover and Shortlist independently from row selection. Selecting a row never creates a scouting decision.

## 05 | Grouped statistics

**Change columns in place.** A preset changes the question answered by the table while preserving row IDs, active restrictions, order and selected player. The visual study shows Shooting. Performance and Financials share this layout. Player, Minutes and NP-xG/90 remain visible across grouped presets.

| Preset | Groups and suggested fields | Purpose |
|---|---|---|
| Performance | Outcomes (goals, goals/90), chances (NP-xG, xG/90), creation (xA, xA/90), exposure (appearances) | Separate opportunity from outcomes |
| Shooting | Volume (shots, shots/90), accuracy (on target, on-target percentage), chance quality (xG/shot), finishing (shots scored %) | Compare volume, chance quality and actual outcomes |
| Financials | Valuation (estimated fee range), salary (current, period), expected terms (WD low and high when verified), contract (status and expiry when resolved) | Identify the next financial question |

Retain the two header levels in Shooting. Remove the extra tinted column from the initial study and emphasize only the active sort. Conversion measures an outcome. Explain it separately from chance quality in the header definition. Distinguish the percentage of shots on target from the on-target count. Show a dash with an explanation for undefined ratios. Retain actual zero outcomes where denominators are positive.

**Columns** lets the manager find, show, hide and reorder supported fields for the current preset, then restore its defaults. Keep Player pinned. Provide a keyboard alternative to dragging. If the active sort key moves out of view, show a sort indicator with its name and direction. Never expose excluded scouting attributes as ranking inputs. Offer full metric names, units and source or calculation on focus. Keep raw and calculated rates distinct when they disagree.

## 06 | Player detail drawer

**Investigate without leaving the result set.** Reuse the [Discover evidence drawer](discovery-states.md). In this study B is sixth under the default lead sort. A pale mint row, left rule and explicit selection state anchor the player while the rest of the table is dimmed. The drawer opens over the table and preserves its dimensions.

The panel shows the 0.47 versus 0.39 comparison, 37 shots, 0.22 xG per shot, 2.17 shots per 90 and eight goals. Keep the EUR 0.5-5.2m estimate, EUR 3.09m current annual salary and unknown incoming demand separate. Ask for terms before judging affordability.

- **View imported stats** opens a read-only field list for the same ID, with original text, label, column position, units, normalized value and derivation where applicable. Preserve the route back to the drawer. Never pick between the two Expires columns based on heading alone.
- **Add to shortlist** toggles membership once. Preserve notes and any decision when unmarking. [**Compare**](player-comparison.md) starts with this player and offers a second market or own player. Cancel returns to the same player.
- Escape or Close restores keyboard focus and both scroll offsets. If a changed quote removes the player from the current set, explain the removal, offer Reveal row and keep the saved note on the original identity.

## Responsive behavior and local state

At narrow widths keep identity and the active metric legible. Allow horizontal scroll inside the table only. Collapse secondary controls into an accessible menu. Use the full viewport for detail on small screens. Announce sorted headings, counts and bookmark changes. Keep keyboard focus inside the open drawer and provide all information without hover.

Save the active preset, field order and visibility by stable field ID, search, sort, row scope, selected row and filters with the project. Restore a logical row anchor where possible rather than fixed screen coordinates. Do not save open menus, focus or transient loading state. Preserve original source data when recording corrections. No remote processing or external assets.

## What to test next

Can the manager find a lower-cost alternative, explain why two players have equal rates and different shot patterns, and return to the same row after checking the evidence? Run the [Explorer walkthrough](../validation/explorer-ux.md) before accepting these decisions.

## M5 delivered behavior

[V3](journey-v3.md) and the [M5 rehearsal](../delivery/m5-evidence.md) narrow the earlier design study. Compact starts with ascending upper valuation. Search ignores accents and case. The table sorts all matches, breaks ties by source order and pages by 50. Shooting and Financials retain the sort even when its column is hidden. Pay uses annual units. All-unknown incoming wages collapse to one statement.

Explore and Inspect set aside local restrictions until tab resume. Editing search, row scope or applying filters adopts the temporary view. Applying filters switches to matching leads. All eligible and all imported are inspection scopes. Reveal opens evidence without widening results. The numbered pair buttons are independent of bookmarks. Reset restores the default benchmark and budget, with Undo. The separate column editor, weekly pay switch and comparison screen remain deferred.
