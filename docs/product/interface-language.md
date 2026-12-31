# Interface language | Discover and Explorer

**Design proposal following an independent senior UX review.** This is the reference for user-facing terms across the dashboard, tables, filters, drawer and future comparisons. Earlier mockups preserve the history of the design. Imported headings, saved field IDs and the [ST01 calculations](../analysis/strikers.md) remain unchanged.

## Review and response

The reviewer found three risks. A manager could mistake expected output for goals scored, assume the visible rows define the benchmark or treat a valuation as an obtainable deal. The revised Compact study (07) spells out the two rates, gives the comparison group its own count and relabels the money column. Studies 08-10 apply the same vocabulary.

Keep the denominator and penalty exclusion visible. Use two lines when space is tight. Give the complete phrase to assistive technology. Do not require hover for a qualification that changes the decision. Offer an explanation on focus, click or tap with the source label, units, a player example and calculation. Search accepts familiar FM abbreviations, punctuation variants and plain language.

## Metric labels

| Source or old label | Show in the interface | Meaning and example |
|---|---|---|
| NP-xG/90 | Expected goals / 90, second line Excl. penalties | Expected goals per 90 minutes, excluding penalties. How many goals the player's non-penalty chances were worth per 90 minutes. For B, 8.07 times 90 divided by 1,534 rounds to 0.47. |
| NP-xG | Expected goals, excluding penalties | Total for the selected period. No division by minutes. |
| xG/90 | Expected goals / 90, second line All shots | Keep separate from the non-penalty rate. Confirm penalty scope before using the All shots qualifier. |
| xA/90 | Expected assists / 90 | Expected assists from chances created for teammates per 90 minutes. |
| xG/shot | Chance quality, second line Expected goals / shot | A value of 0.22 means an average estimated scoring probability of 22% per shot. It does not mean the player scored 22% of attempts. |
| Shot/90 and ShT/90 | Shots per 90 and Shots on target per 90 | Repeat the unit in exports and comparisons. |
| ShT and Shot % | Shots on target and On target % | B hit the target with 19 of 37 shots, or 51%. |
| Conv % | Shots scored % | Put under Finishing. B scored 8 of 37, or 22%. This happens to resemble B's chance quality. The other 0.54-rate example has 0.25 expected goals per shot and scored 16%. |
| xG-OP | Goals above expected | Explain negative values as goals below expectation. Verify scope before interpreting. |
| Apps | Appearances | Preserve original text. Confirm the meaning of the parenthesized count before labeling starts and substitute appearances. |

Use the full phrase "Expected goals per 90, excluding penalties" in filters and detail. Reserve the compact two-line form for cards and tables. Use plain statements in comparisons, such as "His chances were worth 0.47 goals per 90 compared with 0.39 for eligible strikers." Place that text under the penalty-qualified heading. No change to the data model or peer population is implied.

## Context and actions

| Earlier wording | Preferred wording and behavior |
|---|---|
| 9 of 125 players | 9 shown · 31 eligible · 125 imported. Give each count an action to inspect the corresponding group. On selection explain any temporary filter bypass. |
| Peer median | Median of 31 eligible strikers. The median is the middle value after ordering their rates. The selected nine have a different median. |
| High output | Top quarter for expected goals. Show the rule alongside it, 0.45 or more per 90 excluding penalties. Explain that ties count and the threshold changes with the group. A custom minimum gets a numeric label instead. |
| Highest output | Highest expected goals per 90, excluding penalties. |
| Lowest upper estimate | Lowest maximum valuation. Explain that this compares the top ends of the qualifying ranges. |
| Estimated fee | Transfer value. FM estimates can differ from the asking price. Use Asking price or Agreed fee only with dated evidence. |
| Salary, Min WD, Max WD | Current annual wage is paid by the current club. Expected wage describes a possible new contract. Keep missing or unverified demands Unknown. Use Wage requested for a verified quote. |
| Check terms | Ask about fee and wages. When reporting two matches use "Two transfer valuations fit the budget. Expected wages are unknown." |
| Watch for more minutes | Promising, fewer than 900 minutes. Show a review trigger such as "5 more minutes". Reserve Watch for a manager's saved decision. |
| Inspect source row | View imported stats. Show original label, value, unit, calculation and corrections. |

## Labels across the journey

- Use **Matching leads** when all leads are visible and **Shown from 9 leads** when only some are visible. Pair **Live preview** with the result count until Apply or Cancel. Show how many valuations cross the budget even when those players are hidden.
- Use **Highest estimate · low to high** for an ascending sort on the upper end of transfer values. **Status** describes the row. **View imported stats** opens its evidence.
- Identify comparison slots by player number and source. Keep source rows in evidence and use them to disambiguate namesakes. Use **Switch player** beside the review identity. Keep the next task separate from the player name.
- **Working on a copy of** identifies a source file. **Editing file** identifies a retained destination. After a conflict, show **File changed · Use Save as**. A verified download does not resolve a conflict with that destination.

## Visual and accessibility rules

Use a direction arrow and a single emphasized numeric column for sorting. Remove the extra tinted chance-quality column from the earlier Shooting study. Selection uses a row rule and an explicit state. Fee status includes text and a symbol. Headers wrap instead of removing essential units at narrow widths. Keep ambiguity visible when an FM label has multiple plausible meanings. The [interaction spec](explorer-interactions.md) applies these choices to the real selection.
