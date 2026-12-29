# MVP | A striker investigation the manager can resume

Follow the [delivery roadmap](../delivery/roadmap.md) for sequencing and the [implementation backlog](../delivery/backlog.md) for item dependencies. This document remains the source of scope.

**Proposed release boundary.** [D01-D07](../decisions.md) remain confirmed. This document owns inclusion and priority. The [v3 journey](journey-v3.md) owns interactions, [ST01](../analysis/strikers.md) owns analysis and [MVP acceptance](../validation/mvp-acceptance.md) owns release checks. Older layouts are design history where they differ. No technology choice or implementation approval is implied.

## The outcome

A manager can import one market, explain why a central striker deserves attention, leave for FM and reopen a local project to record what they learned. They can choose to pursue nobody. No mandatory squad, budget, second player, confirmed quote or spreadsheet calculation stands between the manager and that outcome.

**Shortest route.** Review market import → Discover → inspect one player → shortlist and apply a note → save project → reopen offline → record one dated fact or a decision → save and reopen. Explorer and comparison are available whenever evidence needs checking. They are optional steps for the manager and required capabilities for this release.

## Essential for the first release

The order below prioritizes the first complete investigation before adding comparison paths. Each row must meet the linked [acceptance criteria](../validation/mvp-acceptance.md).

| Priority order | What the manager can do | Limit for this release | Checks |
|---|---|---|---|
| 1. Trust the import | Choose a local market CSV, inspect its scope, fix a wrong view and recover without losing work | One personal save and one market snapshot per project. Start with the observed English FM27 Exporter striker view, EUR and annual pay. Preview unsupported units and stop affected calculations. | A1, A2 |
| 2. Find a credible lead | Use unrestricted Discover or apply a budget. Inspect up to two explained cards, exclusions, minutes and original stats. | One central-striker profile and division per search. Keep provisional coverage visible. No blended score. | A2-A4 |
| 3. Keep and resume work | Bookmark one player, add a note, apply Scout, Watch or Pass, record partial terms and return to the same investigation offline | Three destinations only. A local project file is the durable copy. No automatic FM action. | A7-A11 |
| 4. Challenge the results | Search and sort Explorer, switch Compact, Shooting and Financials, change minutes, dynamic or fixed threshold, age, budget, overlap and wage handling | Three fixed presets with on-demand definitions. Separate benchmark edits from narrowing results. | A3-A5 |
| 5. Compare evidence | Compare two candidates in Performance and Costs, or temporarily replace the opponent with one own player | Two ordered slots. Allow manual own-player entry or a confirmed same-save CSV row. No roster dashboard. Keep evidence and manager intent separate. | A5-A8 |
| Throughout | Use the keyboard, understand labels, recover from errors and work locally | Desktop first. Keep v2 spacing, text alongside status icons, player-specific actions and plain metric names. | A1-A12 |

**Evidence for the boundary.** In the [LaLiga walkthrough](../validation/v3-interactions.md), all six visible players lack verified incoming wages. Requiring full terms would block every investigation. The 29-row squad sample lacks the evidence needed for rates. Manual comparison and an honest missing-data state keep the market useful while the export process is investigated. The two-session path is the reason reliable saving belongs in the first release.

## Defer deliberately

| Later capability | What serves the job now | Reconsider when |
|---|---|---|
| Column editor, additional presets, custom formulas, extra charts and a separate final-decision page | Fixed presets, source inspection, two comparison tabs and one review editor | A timed investigation repeatedly requires a spreadsheet to answer a specific missing question. |
| Whole-squad management, bulk refresh, custom add-on or mod | One confirmed comparator, manual fallback and [repeatable export investigation](../data/capture.md#repeatable-own-squad-export) | A saved squad view still fails to supply comparable evidence reliably, or export steps dominate measured time. |
| Automatic matching across imports, historical trends and multiple markets in one file | Start a separate market project. Keep dated observations within the current project. | A second snapshot exposes repeated re-entry and there is dependable evidence for identity and scope. |
| Other positions, cross-league adjustments, more export formats, currencies and locales | One tested profile, explicit mapping and visible unsupported fields | A representative export and a validated comparison rule exist for the next case. |
| Contract projections, automated price estimates and reminders | Dated asking prices, wage requests, explicit missing terms and manual next steps | Actual negotiation records support a defensible calculation or repeated follow-up need. |

**Product boundaries.** Attribute or hidden-ability recommendations conflict with pure Moneyball. Backend processing, accounts required to resume, telemetry and remote analytics conflict with local use. Automated bids and game control are outside the manager's research workflow. These are not assumed future features.

## Release decision

Require the [acceptance walkthrough](../validation/mvp-acceptance.md) on the reference market and a fresh comparable snapshot. Maintain the [spreadsheet comparison](definition.md) including preparation and resumption. Defer extra views first if scope grows. Never trade away correct player attribution, recoverable work, explicit uncertainty or the no-squad route.
