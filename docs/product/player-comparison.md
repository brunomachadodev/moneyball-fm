# Player comparison | Three scouting questions

For the [MVP](mvp.md), the [v3 journey](journey-v3.md) combines these older studies into Performance and Costs. My squad changes the opponent. Back follows the actual caller.

**Proposed studies 11-13.** Static desktop designs. [ST01](../analysis/strikers.md) owns the calculations. The [language guide](interface-language.md) owns labels. Use the [LaLiga snapshot](../validation/st01-experiment.md) for the market and a separate 29-row First Team export for the squad example. Named images and source files stay outside Git.

## From Explorer and back

Choose Compare on a player in [Explorer](market-explorer.md). Put that player on the left. Offer a second market player or a squad player on the right, with club and minutes to distinguish similar names. Exclude duplicate identities. Cancel restores focus to Compare. A shortlist is optional.

Keep Explorer active in the v2 header. Use one page with three tabs, two equally prominent cards and a short table. Keep names above values, with minutes beside age and club. Give the main rate two lines, **Expected goals per 90** and **Excluding penalties**. Read them as one phrase. Associate each table value with both its player and metric. Use text alongside status icons. At narrow widths put the metric above each pair of values and keep both names visible. Never use color to declare a winner.

- Side by side and Trade-offs share the ordered market pair. Change players explicitly replaces a slot. My squad remembers a separate opponent for the left candidate. Returning restores the market pair. The three illustrations show different deliberate selections.
- Back to Explorer restores the preset, filters, order, selected row and scroll. If an applied budget hides that row, explain why and offer to reveal it. Preserve both selected players in comparison even if either falls outside the filter.
- Keep the eligible group independent of the pair. In these market studies the median is 0.39 expected goals per 90 excluding penalties for 31 of 125 imported players. Nine meet the 0.45 threshold. Make the median explanation available on focus. Competition coverage is unconfirmed. Describe this snapshot without predicting future goals.
- Bookmarks toggle shortlist membership independently. Give each control a player-specific accessible name and pressed state. View imported stats opens local evidence including original headings and units. Save project restores the tab and selections by project-local IDs under the [local project contract](../architecture/local-projects.md). Ask before resolving ambiguous identities after reimport.

## 11 | Side by side

**Do two identical rates describe the same striker?** Show the two shot rows first. Both players had zero recorded penalty attempts. Use the imported chance quality field independently of the penalty-excluded rate.

| Measure | C | Volume shooter |
|---|---:|---:|
| Minutes | 1,560 | 1,086 |
| Expected goals per 90 excluding penalties | 0.54 | 0.54 |
| Shots per 90 | 2.19 | 4.14 |
| Expected goals per shot | 0.25 | 0.13 |
| Expected assists per 90 | 0.11 | 0.15 |
| Goals scored | 6 | 10 |
| Transfer value (EUR millions) | 24-30 | 94-142 |

At two decimals the rates tie. The right player takes 1.95 more shots per 90. C averages 0.12 more expected goals per shot. Review how each gets chances before choosing a fit. Goal totals span different minutes. Both expected wages are unknown. Explore trade-offs keeps these exact players.

## 12 | My squad

[M24](../delivery/m24.md) extends the single-opponent examples below to multiple retained players and one active comparison.

**Does C improve on the current striker?** The squad export contains five goals and EUR 4.15m current annual pay. C has six goals and EUR 1.19m current annual pay. Show these as context. The squad row lacks minutes and expected goals excluding penalties. Show Missing data, explain the absent fields and offer Import squad stats. Suppress rate differences and any upgrade claim. Never infer minutes from appearances or savings from current pay.

With no squad rows, offer a local import or the [manual comparison](workflow.md). Keep both market tabs available. Preview the matching player, save, period, competition scope and units before attaching a new row. Cancel leaves the prior selection intact. If scope conflicts or remains uncertain, explain the mismatch and withhold the difference. If minutes are zero or missing, leave the rate unavailable. With compatible evidence, show candidate minus incumbent, minutes for both and the ST01 exposure warning for short samples. Keep the incumbent out of the market benchmark.

## 13 | Trade-offs

**How much separates the valuations for a small difference in output?** Here the manager explicitly selected B and C and set the [example transfer budget](explorer-interactions.md) to EUR 25m.

| Measure | B | C |
|---|---:|---:|
| Minutes | 1,534 | 1,560 |
| Expected goals per 90 excluding penalties | 0.47 | 0.54 |
| Transfer value (EUR millions) | 0.5-5.2 | 24-30 |
| Budget check | Range fits | Check price |
| Current annual wage (EUR millions) | 3.09 | 1.19 |
| Expected wage | Unknown | Unknown |

C leads by 0.07 on displayed rates. The closest endpoints are EUR 18.8m apart (24 minus 5.2). If ranges overlap, say so and withhold a price advantage. A valuation gap cannot establish the actual fee difference. Keep the annual wage line separate.

Budget edits follow Explorer's shared Apply and Cancel rules. With no cap omit the check. Record terms for [player] opens the named [recruitment review](recruitment.md). Compare quotes stays in Costs when compatible evidence exists for both players. Keep incomplete terms visible and preserve the imported ranges. Only compare complete, compatible quotes under ST01. No automatic contact with clubs or remote processing.

Run the [comparison walkthrough](../validation/comparison-ux.md) before accepting the design.

## M6 delivered behavior

Choose Compare both from Discover or Compare players from the Explorer pair. Financials opens Costs. The other presets and Discover open Performance. Back follows the caller. A new pair requires confirmation if it would displace an existing selection in Discover. Membership changes only through the individual bookmark buttons.

From slot one alone or from the comparison page choose Compare with my squad. Select one CSV row or enter a player manually, then confirm same-save provenance. Period and competition confirmation is separate. A standalone per-90 observation also requires explicit unit verification. The active market and the attachment must both have confirmed coverage with matching periods and competition lists before showing a candidate-minus-incumbent difference. The app compares trimmed, case-insensitive names and ignores competition order. Known season conflicts also block the difference. Review scope changes the market. Replace squad stats changes the incumbent after confirmation.

Restore the market opponent to keep the attachment for later. Remove squad player asks for confirmation and discards the attached observation and its corrections. Removing the only opponent returns to the caller with one candidate. See [M6 evidence](../delivery/m6-evidence.md).
