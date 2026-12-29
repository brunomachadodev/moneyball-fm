# Journey review | From FM export to a reopened decision

**Independent design review, studies 01-16. Recommendations awaiting a manager walkthrough.** The senior UX, accessibility and football analytics reviewers each visually inspected all 16 numbered desktop images. Product scope was reviewed separately. The observations below combine their findings with a check against the written specs. This is a static review. No manager has been timed, no file has been saved through the proposed app and no accessibility conformance has been established.

**Main finding.** A manager can identify a promising striker on one screen and still lose track of which sample, player, price or saved file the next screen describes. Keep the v2 spacing, two featured candidates, shared player drawer, three main destinations and plain metric names. Test a continuous investigation before adding more layouts.

## Resolve first

These issues can change the recruitment decision or cause lost work. The proposed wording is for the next design study. Existing decisions and analytical rules remain in force.

### 1. Show what was imported before trusting it

**01, 02, 12.** The file picker explains F8. The next illustrated state already recommends players. The [import review](../product/discovery-states.md) exists in writing but has no study. A wrong view may look plausible until an incumbent lacks minutes. A club division alone cannot establish which matches contributed to a rate.

- Add a small Which FM view? guide and a review showing intended use, detected table, rows read, expected count if known, required fields, currency, pay period and confirmed game context. For the market example show 125 rows and 42 columns. If FM reports 60 and the file contains 29, flag the difference and offer to retry. Do not infer the cause or claim completeness from a file alone.
- Keep unconfirmed competition coverage visible while browsing. Identify missing required fields by name. Preserve the open workspace on cancel or failure. Let market discovery proceed with zero squad rows.
- **Open spec conflict.** The [file contract](../architecture/local-projects.md) starts a new project for a different CSV. [My squad](../product/player-comparison.md) expects to attach another CSV. Propose separate actions, **Start new market** and **Add squad stats**. The second previews a same-save attachment, confirms identity and scope, and leaves market rows, notes and the pair untouched. No automatic matching by name. Define how to reopen the attached evidence before accepting this change. The [exporter investigation](../data/capture.md#repeatable-own-squad-export) can wait.
- Put the missing-data message and corrective action before the six versus five goal totals. Collapse those totals under context until minutes and coverage support a comparison. Never compute an upgrade from missing data.

### 2. Give Save one meaning

**01, 14-16.** A manager sees three saved players, Save review, Save decisions and Unsaved changes together. Under the local file proposal a close can still lose those edits.

| Manager action | Proposed feedback | What survives |
|---|---|---|
| Add to shortlist | 3 shortlisted | Membership in the current workspace. No automatic Scout decision. |
| Apply review or Apply decisions | Review applied. Save project to keep changes. Offer Undo and Save project. | Applied edits in the current workspace. Cancel discards only the draft. |
| Save project | Saved to file after confirmed write. Download requested when receipt is unknown. | The confirmed file or a download the manager must locate. Keep changes on cancellation or failure. |
| Open saved project | Show project identity and saved game context before replacing unsaved work. | Restore the saved snapshot, pair, quotes, decisions and notes offline. |

Use the [persistence rules](../architecture/local-projects.md) for exit warnings and recovery. Never imply that Scout placed an assignment in FM.

### 3. Show what the money evidence supports

**08, 09, 13-16.** The label changes from Within range to Range fits to Within budget. A green transfer value can span the budget. Compare quotes appears while both incoming wages are unknown. A single date and source can incorrectly attribute a club price and an agent request to the same conversation.

| Evidence available | Proposed action or label | Decision boundary |
|---|---|---|
| Imported valuation only | Range fits, Check price or Above budget. Use neutral text for the numeric range. | Compare endpoints against the transfer budget. Keep unavailable and unknown separate. |
| No quotes | Record terms | Open the selected player's review with blank amounts. Never prefill from current pay. |
| Some terms missing or incompatible | Complete missing terms or Review terms | Name the player and field. Keep partial entries, original unit, date and source per observation. Return to the same pair. |
| Compatible dated terms for both | Compare quotes | Show source and in-game date for each. Say Asking price within budget. Check annual wage separately. A request is still negotiable. |

Keep the example banner in 16. The EUR 4m and 26m requests and EUR 3m and 1.5m annual wages are invented. Never load them into a personal project. The lower asking price and higher annual demand point in opposite directions. Avoid a single winner or combined cost without evidence of contract terms.

## Screen-by-screen findings

The earlier studies are historical variants. Treat [07 and the reviewed vocabulary](../product/interface-language.md) as the reference for new work. Different pairs and budget examples across images were deliberate. Continuity still needs demonstration.

| Study | Visible issue or strength | Proposed next iteration |
|---|---|---|
| 01 First import | Choose CSV and Open saved project are distinct. The transition to results is missing. | Keep both paths. Add the review and retry described above. |
| 02 Discover | Two useful choices, two competing View all links and an unexplained threshold. Watch also means a saved decision later. | Use Explore 9 matches and Inspect 125 imported. Explain 9 of 31 eligible meet 0.45 including ties. Label the 895-minute case Promising, 5 more minutes to reach 900. Reassess then. |
| 03 Discover detail | Strong side-by-side benchmark, older terminology. | Reuse 06's drawer with revised names. Retain the 0.47 versus 0.39 text and 31-player denominator independently of the bars. |
| 04 Compact | The older count hides the eligible group. | Retire this variant in favor of 07. Keep the original as design history. |
| 05 Shooting | Chance quality and finishing can look interchangeable. | Explain expected goals per shot separately from percentage of shots scored. Flag uncertain penalty coverage. Avoid multiplying rounded shot measures to reconstruct a penalty-excluded rate. |
| 06 Explorer detail | A selected row, bookmark and Compare can imply three meanings of selection. | Opening inspects. Bookmarking adds to Shortlist. Compare fills a named slot. Keep View imported stats in the same location as 03. |
| 07 Revised Compact | Distinct shown, eligible and imported counts work well. Comparing two rows still requires finding a starting point. | Keep counts and offer a single Compare players action using the same two-slot picker as 14. |
| 08 Filters | Excellent preview. Wage and range controls compete with the main filter even when limits are absent. | Reveal overlap options after a budget and unknown-wage handling after a wage limit. Mark shared limits. Announce six pending results separately from nine applied. |
| 09 Financials | The upper endpoint sort is clear. Green overlapping values weaken the price warning. | Retain explicit endpoint and text plus symbol. Use Range fits consistently. Keep pay period adjacent to wages. |
| 10 Columns | Useful field definition is hidden in an advanced editor. Dragging is the only visible way to reorder. | Expose the explanation from metric labels. If customization stays, surface Move up and Move down on selection. |
| 11 Side by side | The two 0.54 rates tell a clear story. A fixed Back to Explorer cannot cover every entry. | Say tied at displayed precision. Preserve order and return to the actual origin, including Discover. |
| 12 My squad | Changing opponent is presented as changing evidence. A market bookmark appears on the incumbent. | Offer Compare with my squad in the opponent slot. Remember the market opponent. Show Change squad player and keep the missing-data recovery prominent. |
| 13 Trade-offs | Useful price gap, premature quote action. | Use one Costs view with a visible distinction between valuations and quoted terms. Describe the 0.07 difference as observed chance generation. |
| 14 Shortlist | One next action helps. Manager status alone hides missing terms. | Add a quiet missing-field hint for the active player. Keep Watch voluntary, optionally with a reason to revisit. Pass retains evidence. |
| 15 Investigation | Imported facts and edits are well separated. One shared source risks misattribution. | Allow note-only and separate dated entries. Keep valid input after errors. Apply review returns to the caller. |
| 16 Decision | The illustrative disclosure works. Identical selectors are easy to confuse when cards scroll away. | Keep player names visible and name each decision control for its player. Reveal decisions in the same pair after reviewing terms. |

## Reduce the work before adding screens

**Product scope proposal.** The shortest useful journey is one player across two sessions. The longer [workflow](../product/workflow.md) remains available. A manager can pass with a reason before checking every term. Completing both quotes is a condition for a full cost comparison only.

- **Keep** Discover, Explorer and Shortlist. Use Compact, Shooting and Financials as the first presets to test. Keep sorting, explanations and access to imported evidence. Defer the separate Performance preset and full column editor in that test. Record any question that forces the manager back to a spreadsheet. That is evidence to restore customization.
- **Combine** 11, 13 and 16 around one ordered pair with Performance and Costs views. Preserve valuations when showing quotes. Use the opponent picker for 12. Avoid introducing a separate final-decision destination. Test whether the manager can still find own-player comparison from the picker.
- **Preserve context.** Use the actual caller for Back, maintaining filters, selected row, scroll and focus. Do not change the active navigation destination on entry from Discover or Shortlist. An explicit change of player, budget or scope should be visible. A filtered-out opener needs a named fallback and a way to reveal it.
- **Defer** export automation until the saved squad view has been tested. Keep the manual path and honest recovery. No additional recruitment stages, rankings or changes to [ST01](../analysis/strikers.md) are proposed.

## Next walkthrough | One investigation over two sessions

Use the [observed market example](st01-experiment.md). Give the manager the tasks without revealing the expected answers. Use paper states to test comprehension first. File behavior requires a later working prototype.

| Task | Evidence to look for |
|---|---|
| 1. Bring in a market with no squad. Find a plausible lower-priced lead. | Manager distinguishes 125 imported, 31 eligible and nine leads. Can explain why the two featured cards represent different questions. |
| 2. Explore a EUR 25m budget including overlaps. What still needs checking? | Six shown, three ranges fully fit, three cross the limit. All six expected wages unknown. Benchmark stays 0.39. No claim of a secured deal. |
| 3. Shortlist B, note a question for FM and leave. | Manager can distinguish applying a note from writing the project file. Cancel one save, retry and confirm the file. No second candidate required. |
| 4. Reopen offline. Bring back only an asking price. | Manager finds the question, records source and in-game date, leaves wage blank, makes a reasoned decision and identifies the next unknown. Save and reopen again to verify. |
| 5. Optional pair. Compare B and C, then add the illustrative terms from 16 in a disposable study. | Same identities and order throughout. The nearest valuation endpoints differ by EUR 18.8m. The example asking prices differ by EUR 22m. The annual requests differ by EUR 1.5m in the other direction. |
| 6. Optional squad. Try an incomplete export and cancel. | Manager identifies the missing minutes and expected goals, sees no upgrade claim and returns to B and C without changing the market or losing the review. |

Time both sessions including preparation and resumption against the spreadsheet. Separate time spent playing FM from tool use. Record wrong turns, unexplained exclusions, manual arithmetic, lost edits and prompts needed. Repeat on a fresh snapshot under the [validation plan](plan.md). A faster run fails if the manager loses work or mistakes a valuation for a quote. A reasoned decision to pursue nobody succeeds.

### Accessibility checks for a later prototype

- **03, 06, 08, 10.** Open, navigate and cancel every overlay by keyboard. Focus stays in the named panel, Escape discards draft changes and the opener regains focus. At 200% zoom every field and footer action remains reachable without covering focus.
- **04-10, 14.** Open a player without changing bookmark state and reverse the bookmark without opening the row. Announce the player, pressed state, sort endpoint and direction. Announce a settled preview once. If reordering is retained, change a column position without dragging, hear the destination and cancel.
- **11-13, 16.** With a screen reader, identify each value by player and metric and change only the second player's decision. At narrow widths preserve player identity without relying on memory or color.
- **08, 09, 15.** Try a weekly amount, annual amount, blank, zero and missing source. Preserve the original unit, associate an error with its field and retain other valid input. Verify contrast, focus visibility and target sizes on rendered controls.

These checks supplement the [Explorer](explorer-ux.md), [comparison](comparison-ux.md), [recruitment](../product/recruitment.md) and [file](discovery-ux.md) scenarios. No test results are claimed.
