# Implementation backlog | Striker MVP

[M0.1–M0.4 are Done](m0-evidence.md). [M1.1–M1.5 are Done](m1-evidence.md). [M2.1–M2.5 are Done](m2-evidence.md). [M3.1–M3.5 are Done](m3-evidence.md). [M4.1–M4.5 are Done](m4-evidence.md). [M5.1–M5.4 are Done](m5-evidence.md). [M6.1–M6.4 are Done](m6-evidence.md). [M7.1–M7.4 are Done](m7-evidence.md). See [M8 qualification](m8-evidence.md) for partial M8.1–M8.2 evidence, measured M8.3 limits and pending M8.4 trials. M8.5 holds release. Use the [roadmap](roadmap.md) for completion rules and the [release record](release.md) for evidence. Each Depends column lists direct item prerequisites. All listed prerequisites are required. A-numbers refer to [MVP acceptance](../validation/mvp-acceptance.md). The rightmost column defines the observable outcome for the item. Full release tests remain independent.

Use [B and C](../product/journey-v3.md) as anonymized aliases. Amounts in budget examples are EUR millions. Numerical expectations come from the [LaLiga checks](../validation/v3-interactions.md). Never substitute example negotiation terms for observed data.

## M0 Foundation

Deliver a reproducible development baseline and a locally available application. Follow the [architecture choices](../architecture/technical-design.md).

| ID | Deliverable | Depends | Gates | Item acceptance |
|---|---|---|---|---|
| M0.1 | Reproducible toolchain and project boundaries | None | A11 | Record compatible runtime and package versions, license review and lockfile. From a clean checkout, install, type-check and build the static app without personal paths, FM or an account. |
| M0.2 | Production smoke tests and synthetic inputs | M0.1 | A1, A10, A11 | Run Vitest and Playwright against the production build. Prove an intentional test failure is visible. Include invented market, incomplete squad, duplicate-heading and corrupt-file cases. Before using private exports, define ignore rules and an explicit allowlist for invented fixtures. Keep personal inputs and outputs outside the checkout. Disable screenshots, traces and videos on private runs. Prove a synthetic sentinel is absent from staged files and production assets. |
| M0.3 | Accessible application shell and initial offline provisioning | M0.2 | A11 | Bundle local assets and expose the file entry point. A provisioned browser closes all tabs and relaunches offline. A missing resource cannot produce a false ready indication. Test the same origin after stopping the static host and disconnecting. Verify visible focus and keyboard access. |
| M0.4 | Baseline protocol and reference evidence | None | A12 | Prepare equivalent spreadsheet and app tasks with a start, pause, resume and stop rule. Dry-run the timing worksheet with invented data, including export effort. Identify how to obtain both paired spreadsheet baselines and a fresh comparable sample for M8.4. Keep only anonymized measurements in shared records. |

## M1 Import

Deliver V3-01 and an isolated import candidate. The [input contract](../data/market-contract.md) owns field meanings.

| ID | Deliverable | Depends | Gates | Item acceptance |
|---|---|---|---|---|
| M1.1 | Source bytes and positional CSV reader | M0.2 | A1 | Read only a chosen file. Retain the original fingerprint and decode UTF-8, BOM, accents, quoted commas and embedded newlines. Flag malformed quotes, interior blanks and shifted row widths with record context. |
| M1.2 | Field map and normalized evidence | M1.1 | A1, A2 | Account for all 42 source positions. Keep Shots 23 and Expires 33 and 38 separate. Preserve raw markers, ages, periods, point values and ranges. Exclude disallowed fields. An all-shot rate alone fails the non-penalty check. |
| M1.3 | Identity, deduplication and evidence ownership | M1.2 | A1, A5 | Assign project-local source, row and player IDs. Two same-name records cannot silently merge. Retain ambiguous rows for inspection, allow deliberate resolution and count a representative once. |
| M1.4 | Worker preview, scope and replacement | M0.3, M1.3 | A1, A10 | Show intended action, count, units, scope and missing fields. Review an expected-count mismatch and confirm own-club exclusion. Reject the 29-row squad file as a market. Cancel and retry keep the prior workspace. A late import X cannot overwrite Y. |
| M1.5 | Local capture reconciliation | M1.4 | A1, A2 | Confirm the private reference fingerprint, 125 records, 19 clubs and correct column map. Spot-check five rows against source evidence. Label unknown competition coverage explicitly. Document unresolved semantics without inventing them. |

## M2 Analysis

Deliver a single calculation path for preview, applied results and restored files. Use [ST01](../analysis/strikers.md) and the [device pipeline](../architecture/data-pipeline.md).

| ID | Deliverable | Depends | Gates | Item acceptance |
|---|---|---|---|---|
| M2.1 | Usable statistics and evidence reasons | M1.2 | A2, A6 | Validate positive denominators, rounded totals, supplied and calculated rates, mixed positions and low exposure. Zero minutes never rank. Zero shots suppress shot ratios independently. Unresolved primary conflicts stop ranking. |
| M2.2 | Eligible population and threshold modes | M2.1, M1.3 | A2, A4 | Exclude own players and unresolved duplicates. Distinguish dynamic quartiles from fixed minima. An exact 0.455 excludes 0.45. At an 895-minute floor the 895-minute row belongs to the benchmark alone. Fewer than 20 peers prompt for a numeric minimum. |
| M2.3 | Valuation and wage classification | M1.2 | A3, A4, A7 | Compare integer cents and annualized compatible pay. Distinguish blank, zero, unavailable, fit, overlap and above-cap cases. Test unverified numeric demands, a verified crossing range and a superseding wage request. Current pay cannot satisfy a demand check. |
| M2.4 | Shared result calculation and card reasons | M2.2, M2.3 | A2-A4 | Apply restrictions after the benchmark. Return ordered IDs, counts, explanations, tied-card reasons and independent profile tags. Test small samples and upper-bound trade-offs against A2 and A3. Handle no qualifying lead, one player winning both distinctions and missing price evidence without silently widening filters. |
| M2.5 | Reference reconciliation | M1.5, M2.4 | A2-A4 | Independently match 31 eligible, 0.39 median, nine leads including both ties, six visible at 25 and three full fits. Reproduce the 895 and 1,200 minute reversals and the 24 through 33 budget cases. |

## M3 Project files

Deliver the first offline investigation before dashboard expansion. Use the [portable format](../architecture/project-format.md) and [contract checks](../validation/contract-checks.md).

| ID | Deliverable | Depends | Gates | Item acceptance |
|---|---|---|---|---|
| M3.1 | Applied state, revisions and minimal review | M1.4, M2.1 | A7, A8 | Inspect a player and apply or cancel a note bound to that ID. Keep review, membership and slots separate. Undo an edit. Resolve a pending draft explicitly before switching or saving. |
| M3.2 | Versioned document reader and writer | M1.3, M0.2 | A9, A10 | Round-trip independent synthetic examples for every v1 section. Check exact token handling, duplicate decoded keys, canonical bytes, integrity, units, unique IDs, references and quote ownership. Round-trip a replaced and removed correction. Accept unresolved rows but reject dangling IDs. Exclude drafts and computed rankings. |
| M3.3 | File operations and safe replacement | M3.1, M3.2, M2.4 | A8-A10 | Open, Save and Save as support direct writes where available and a download fallback. Recheck current edits before replacement. Reject damaged and unsupported files. Offer safe read-only evidence when a recorded analysis method is unavailable. |
| M3.4 | Failure and revision tests | M3.3 | A8-A10 | Cancel a picker, deny permission and reject stream close. The original and applied edits survive failed Save as. Completing N cannot mark N+1 clean. A requested download never confirms receipt. Verify an old download without replacing newer edits and test competing writes from two tabs. |
| M3.5 | First two-session demonstration | M0.3, M2.4, M3.4 | A9-A11 | On a provisioned production build import an invented market, inspect one striker, apply a note, save, close and reopen offline without the CSV. Repeat on the private reference market for M3 milestone closure only. Verify direct and downloaded copies, worker availability and baseline memory use. |

## M4 Discover

Deliver V3-02 and the first usable one-player route. The [v3 amendments](../product/journey-v3.md) take precedence over older screen labels.

| ID | Deliverable | Depends | Gates | Item acceptance |
|---|---|---|---|---|
| M4.1 | Unrestricted Discover and evidence drawer | M3.5 | A2, A11 | Without a squad, budget or second selection show at most two explained leads, the eligible denominator, threshold and a read-only route to all leads and exclusion reasons. A lead can be opened by keyboard. Closing restores the caller. |
| M4.2 | Budget preview and result states | M4.1 | A3, A4 | Show shared budget, overlap policy and fit counts. At 25 feature B and C in their respective groups. At 28 expose the tie. At 30 C changes groups. At 33 omit the empty card. Cancel, apply, undo and clear have distinct outcomes. Zero yields a recoverable empty state. |
| M4.3 | Scope repair and source inspection | M4.1 | A1, A2, A6 | Open Review scope from the warning. Cancel preserves state. Confirm changes with a benchmark preview. Show raw label, unit and correction provenance without overwriting originals. Hide unsupported upgrade claims. |
| M4.4 | Single-player follow-up | M4.1, M3.1 | A2, A7-A9 | Bookmark one player, apply a note and decision, save and reopen the review directly. The blank shortlist links to discovery. No second player, quote, squad or missing Back target blocks completion. |
| M4.5 | Short-route rehearsal | M4.2, M4.3, M4.4 | A2, A8, A9 | Complete the decision-only branch of the [shortest route](../product/mvp.md) with a reasoned Pass on an unfeatured player using the production build. Record where evidence is unclear and verify the original snapshot remains recoverable. |

## M5 Explorer

Deliver V3-03. Keep one shared calculation path across the dashboard, filter preview and table.

| ID | Deliverable | Depends | Gates | Item acceptance |
|---|---|---|---|---|
| M5.1 | Table, presets and navigation | M4.5 | A2, A3, A5 | Explore 6 players opens the same six even over a stale search or strict local setting. Tab resume restores the prior Explorer settings. Inspect all 125 and return. Search, sort and filter the entire result before pagination. Compact, Shooting and Financials preserve row identity. Explain metric units and the valuation endpoint. |
| M5.2 | Benchmark and result controls | M5.1 | A3, A4 | Preview before changing the active view. At 1,200 minutes show four dynamic versus six fixed results. Apply maximum age 24 for three of the original six. At a 2 annual wage limit show six pending or zero known with recovery. Preserve per-view overlap choices. |
| M5.3 | Two-slot selection independent of inspection | M5.1 | A5 | Select across pages. Reverse the sort without swapping IDs. Hiding C leaves a named slot with Outside filters, Reveal and Remove. A third player requires choosing a replacement. Opening or selecting a row never changes membership. |
| M5.4 | Restored workspace and capacity probe | M5.2, M5.3 | A4, A5, A9, A11 | Reopen both rule modes, test their 1,200-minute previews and restore the anchor or named fallback. Measure the production table at 125 and synthetic 1,000 and 10,000 rows. Record slow stages, memory and any data loss. |

## M6 Comparison

Deliver V3-04 as Performance and Costs. Keep the original market pair when changing the opponent.

| ID | Deliverable | Depends | Gates | Item acceptance |
|---|---|---|---|---|
| M6.1 | Market-pair journey | M5.4 | A5, A6 | Enter from Discover or Explorer, begin with empty bookmarks, toggle only C and preserve slot order across both tabs. Explain the observed 0.07 rate and 18.8 minimum valuation gaps. Restore the actual caller, filters, row and focus. |
| M6.2 | One manual or attached incumbent | M5.4, M1.4 | A1, A6 | Preview a named manual entry or a single selected CSV row with its own scope. Confirm same-save provenance independently of the alias. Reject a known mismatch. A 29-row source retains only the confirmed comparator. No attachment replaces market data or enters the benchmark. |
| M6.3 | Compatible and incomplete evidence | M6.1, M6.2 | A6, A9 | Missing minutes or unconfirmed match coverage shows recovery before raw totals and suppresses the difference. With verified test data, 0.47 versus 0.39 gives +0.08 for both manual and attached inputs. Cancel restores C. |
| M6.4 | Comparison resumption | M6.3 | A5, A6, A9 | Reopen with an incumbent overlay. Check independent evidence and restore B and C. Repeat with only one market player, removing the incumbent without creating an invalid pair. Verify the original return path. |

## M7 Recruitment

Deliver V3-05 and V3-06. M7.1 and M7.2 can run alongside M5 and M6. The final comparison handoff joins the two paths.

| ID | Deliverable | Depends | Gates | Item acceptance |
|---|---|---|---|---|
| M7.1 | Integrated shortlist and review | M4.5 | A7, A8 | Reuse the M4 review. To review, Scout, Watch, Pass, clear and Undo change only the named player. Removing a bookmark preserves decisions and notes. Re-adding restores them. Find an unbookmarked C review through the drawer after reopen without changing membership. Protect edits during switches and navigation. |
| M7.2 | Independent financial observations | M7.1, M2.3 | A7, A8 | Accept a dated price alone and later a wage with its own source and period. Reject negatives and missing sources. Distinguish blank and zero. Preserve earlier observations and imported values. Derive a wage-only prompt when a price is known. |
| M7.3 | Named handoff and quote comparison | M7.2, M6.4 | A5-A7 | Enter a pair from Shortlist. Record terms for C identifies C throughout editing. B and membership stay untouched. Compare only compatible quotes in Costs. Use the illustrative case to show a 22 price difference and an opposite 1.5 annual wage difference separately. |
| M7.4 | Two-session investigation | M7.3 | A7-A10 | Run the [two-file test](../validation/v3-interactions.md). Reopen the original and a copy with C's change. Verify B's Scout status and verbatim note, C's remaining unknowns, blank-note behavior, independent return targets and saved filter intent. Reopen inside C review and return through Costs to the filtered Shortlist list. Test focus fallback when C leaves the filter. Repeat without squad or pair. |

## M8 Release qualification

Qualify one identified production build using [engineering QA](../validation/engineering-qa.md). Keep the application and personal evidence separate.

| ID | Deliverable | Depends | Gates | Item acceptance |
|---|---|---|---|---|
| M8.1 | Complete offline delivery and updates | M7.4 | A9-A11 | Launch after provisioning with all tabs previously closed and network disconnected. Exercise all screens, worker and file operations on a clean second device. Missing assets require recovery. A new release waits for dirty tabs and failed updates preserve the working build. |
| M8.2 | Browser, storage and accessibility qualification | M8.1 | A8-A11 | Verify Chrome and Edge on Windows, Firefox fallback, native denial and forced downloads. Audit requests both with and without the service worker. Find no personal data in application caches or outbound requests. Pass keyboard, 200% zoom, screen reader, focus and contrast checks. |
| M8.3 | Capacity and reliability qualification | M8.1 | A1, A3-A5, A9-A11 | Repeat import, filter, sort, save and reopen measurements. Record supported limits and explicit refusal beyond them. Investigate slow paths under the QA protocol. A canceled oversized operation never replaces active work. |
| M8.4 | Paired manager trials | M8.1, M0.4 | A12 | Time the manager on the reference and a fresh comparable export against the spreadsheet. Include preparation and resumption. Both paired runs must meet A12. Count a reasoned decision to pursue nobody as valid. Keep all private files local. |
| M8.5 | Release decision | M2.5, M8.2, M8.3, M8.4 | A1-A12 | Complete the [release record](release.md) for the same build. Confirm the M3 private replay, M0-M7 demonstrations, M8.1-M8.4 results and every gate have evidence. If anything is pending or fails, hold release, name the responsible backlog item and list the retests. |
