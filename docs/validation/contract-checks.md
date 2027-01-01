# Data contract review | LaLiga evidence and file expectations

**Status.** Source observations verified against the original CSVs. This is the pre-implementation audit. See [M3 round trips](../delivery/m3-evidence.md) and the [release record](../delivery/release.md) for later results and pending manager checks. See [MVP acceptance](mvp-acceptance.md) for the full tasks, the [domain relationships](../data/domain-model.md) and [JSON v1](../architecture/project-format.md) for the proposals under review.

## Source observations

Rechecked the fingerprint recorded in the [ST01 experiment](st01-experiment.md). The [capture audit](laliga-shots.md) records build, locale, timestamp and scope caveats. The two inputs remain separate. These observations describe one save.

| Observation | Contract implication |
|---|---|
| 125 market records, 42 headings, 19 clubs and 125 distinct display names. No stable player ID column. | Give the project its own identities. A future duplicate-name case needs a deliberately prepared test. |
| Shots occupies position 23. Expires appears at 33 and 38. Position 38 contains 118 N/A markers and seven date strings. | The earlier position 23 expiry reference was erroneous. Preserve both expiry texts independently. The seven dates do not establish which contract term the header means. |
| 43 records have zero minutes. 49 have no shots, including six with positive minutes. | A player can have a valid minutes denominator but no shot denominator. Preserve any printed zero while withholding the inappropriate calculation. |
| 106 transfer ranges, ten positive point values, seven displayed zero values and two Not for Sale markers. | The four categories total 125. A numeric valuation including zero is never an actual offer. |
| Both wage-demand cells are dashes on 105 rows. The other 20 have paired values. The six illustrated candidates all lack demands. | Preserve indicative endpoints and original labels. Do not manufacture requests. Verify meaning before relying on a demand estimate. |
| The First Team input contains 29 records and 22 headings, including goals and salary but no minutes or non-penalty expected goals. | Reject as the wrong market schema. Allow one confirmed context-only attachment without copying the other 28 records. |

## Two-session file walkthrough

Use the same anonymized B and C as the [v3 interactions](v3-interactions.md). Here the source record numbers exclude the header and are specific to this exact export. They are provenance, never a proposed identity key.

| Saved information | Baseline file | Second copy after editing C alone |
|---|---|---|
| Original market | B is record 9 and C is record 55. All 125 records are accounted for. | Same source and row links. File checksum can change without a changed source digest. |
| Performance | B has 8.07 over 1,534 minutes. C has 9.37 over 1,560. | Display 0.47 and 0.54 again after recalculation. Never persist an upgrade verdict. |
| Investigation | B and C bookmarked. B has Scout and a historical note. C has no decision. | Both memberships, the exact note and both decision states survive. |
| Financial observations | No quotes. Both active references on each player are null. | Use a disposable dated asking price for C. Exactly one active asking-price reference belongs to C. B has none. Both wage references remain null. |
| Workspace | B left, C right, market opponent, Costs, active B review, Explorer origin, Financials, upper endpoint ascending, EUR 25m including overlaps. No squad. | Active review changes to C. Pair order, caller, scope uncertainty and budget survive. Opening the original file separately still shows B and no quote. |

A second baseline uses a fixed minimum of 0.45 instead of Top quarter. At 900 minutes both show six. After offline reopen, previewing 1,200 minutes must produce four for Top quarter and six for Fixed minimum. Compare the saved rules even when the visible players coincide.

## Acceptance trace

| MVP gate | Contract evidence to inspect or exercise |
|---|---|
| A1 | Ordered headers, row widths, expected count, unit errors and penalty exclusion. Reject an incompatible preview without changing the current source. |
| A2 | Rebuild 31 eligible, median 0.39 and nine leads without squad, budget or quotes. Explain invalid denominators. |
| A3 | Null cap restores nine. Zero returns none. Verify strict versus inclusive range handling and different fit counts at unchanged result size. |
| A4 | Reopen both filter modes. Verify explicit overlap choice per view, current pay versus unknown demand, small groups and preview cancellation. |
| A5 | Reverse sort and hide C. IDs stay fixed. Selection alone creates no review or bookmark. Reject duplicate slot IDs. |
| A6 | Attach one manual or CSV comparator. Require matching evidence for a delta. Restore the previous opponent. Incomplete scope yields no delta. |
| A7 | Use the two files above. Reject an active quote pointing to another player or the wrong kind. Test zero, an inverted range and a later wage with its own source and date. |
| A8 | Apply, discard and cancel draft branches. The file contains only applied reviews. Restore blank and historical notes verbatim. |
| A9 | Reopen on a clean offline device. Check full return path and a one-player project without comparison or squad. |
| A10 | With disposable test files, distinguish damaged bytes from structurally invalid references in an otherwise intact file. Reject unsupported format versions. Preserve old file and applied edits after failed Save as. |
| A11 | Check the portable file for omitted sensitive and irrelevant fields. Confirm no network dependency. Keyboard, focus, zoom and screen-reader behavior require the live interface. |
| A12 | Time the real investigation and a fresh market against the spreadsheet. Persistence alone cannot establish a productivity gain. |

## Remaining evidence gaps

Confirm the two expiry labels in FM, competition and season coverage, and a complete squad view. Test duplicate identities, unsupported currency, reordered columns, malformed files and portability with disposable examples. Keep real exports and project files outside Git. No live gate is closed by this source audit.

## Checkpoint regressions

The reference recheck found five numeric wage-demand pairs among the 31 eligible players and none among the nine leading players. Two unavailable valuations occur in the 31. The normal six-row example cannot validate a numeric wage filter. Add the following independent checks to the corresponding [acceptance gates](mvp-acceptance.md).

| Gate | Probe and expected result |
|---|---|
| A1, A6 | Confirm the market was pre-excluded without a squad file. Repeat with an identified own club present in synthetic input and exclude it. Reject a conflicting squad save with the same alias. An incomplete same-save row stays context only. |
| A2 | At the default 900 minutes the 895-minute player is a shorter sample. At 895 include the player once in the benchmark and remove the duplicate suggestion. On a synthetic cohort with only 19 valid shot-quality values suppress that profile tag. A player with fewer than 20 shots retains the thin-sample warning. |
| A3 | At EUR 30m, C at 0.54 and EUR 24-30m exceeds the 0.50 overlap leader with EUR 22-33m on output and has a lower upper estimate. The overlap leader still has a lower starting estimate. Show why each card appears and withhold any best-buy verdict. |
| A4, A9 | In an invented row use a 1.57 to 2.02 annual demand range against a 2 limit, all in EUR millions. Unverified headings produce unknown. Verified headings produce a crossing estimate needing review. A compatible dated request at 1.90 takes precedence. Reopen each state and retain its source. |
| A8, A10 | Replace then remove a correction and recover the original evidence. Save an unresolved row for inspection. A different copy with a dangling player ID must fail safely. Verify an earlier download without clearing newer edits. |
