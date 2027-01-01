# M4 — Discover and one-player follow-up

2026-12-29 · ded76d8 · app 0.1.0 · format 1 · ST01 0.2 · English mapping 1 · Ubuntu 22.04.5 WSL2 · Playwright Chromium 161.0.8219.4 headless · Codex engineering rehearsal. Covers the [M4 backlog](backlog.md#m4-discover). Release qualification remains pending.

## Repeatable evidence

Follow [local setup](../../README.md#run-locally). Type checks, production build, 44 unit tests and 18 [browser scenarios](../../tests/e2e/discovery.spec.ts) passed. Existing offline and source checks now navigate back from the restored review and expand the source table. The build plugin deprecation warning persists.

| Item | Result | Action and observation |
|---|---|---|
| M4.1 | Passed | Imported without a squad, budget or selection. Two distinctions appeared alongside the scoring rule and denominator. Opened evidence with Enter, checked the raw measure, closed with Escape and recovered keyboard focus. Automated axe scan passed on the synthetic drawer. Imported records exposed exclusion reasons. |
| M4.2 | Passed | The private budget preview retained six players at 25, 28, 30 and 33 million EUR while full fits moved from three to six. B led fits and C led overlaps at 25. At 28 B shared the lead with another 0.47 player. C led fits at 30. Only one card remained at 33. Cancel restored nine. Synthetic checks covered strict ranges, apply, undo, zero cap and clearing. |
| M4.3 | Passed | A synthetic own-club exclusion preview changed 24 eligible to 23. Cancel retained the leader. Recording a verified period and competition cleared the warning. A separate corrected project displayed the effective EUR 1m valuation and retained the imported EUR 24m label, unit, reason and provenance. |
| M4.4 | Passed | Empty Shortlist returned to Discover. Bookmarked an unfeatured player, applied a Pass and note, removed the bookmark, and reopened the saved review with both fields intact. No pair or comparison return target appeared. |
| M4.5 | Passed | Rehearsed the [shortest route](../product/mvp.md) against the private source as described below. No squad, second selection, fee quote or wage request was needed. |

## Private two-session check

Used the [fingerprinted LaLiga CSV](../validation/st01-experiment.md#population-and-reproducibility) in a disposable profile outside Git, with own club pre-excluded. Tested budget previews, then canceled to the unrestricted 31 eligible and nine leads. Opened the 1,086-minute lead by keyboard from the full list. Confirmed this player was absent from both featured cards. Bookmarked the player and saved a rehearsal note in copy one.

The 0.54 expected goals per 90 excluding penalties exceeded the 0.45 threshold, but even the EUR 94m low valuation exceeded the illustrative EUR 25m limit. Neither asking price nor wage demand was known. This is an engineering example of a reasoned Pass. No manager decision or actual offer was recorded. Match competition coverage, positional minutes and final terms remain unclear.

Closed the browser, stopped the server, verified the host was unreachable and relaunched a separately provisioned profile offline. Reopened the named review without the CSV, recorded Pass and saved copy two. Reopened copy two to verify the player, note and decision. Reopened copy one to confirm the note and undecided state. Returned to nine leads from both and verified copy one remained byte-identical. Temporary profiles and copies were removed. No private screenshots, recordings, names or raw records were added to Git.

## Boundaries

Explore opens a read-only list in Discover. Full Explorer selection, sorting and pagination are M5. Shortlist supports the one-player route. Comparison, squad attachment, terms editing and the full review queue remain later work. Coverage confirmation is a manager assertion. This run provides no real-manager usability timing, native Windows picker or screen-reader qualification.

## Independent review

The engineer reviewed 7759729 and identified two M4.3 issues. The named editor could present raw statistics when calculations used corrections. The project validator could reject a confirmed period supplied by a correction. Missing minutes also appeared as zero. Revision ded76d8 now shows effective figures and correction provenance, distinguishes unknown minutes from zero and validates coverage after applying validated overrides. Regressions cover 900 minutes corrected to 880, a corrected period saved and reopened without altering the original null, and invalid empty confirmed scope.

The private two-copy rehearsal passed again. A clean clone passed all 62 tests and npm reported no known vulnerabilities. The independent reviewer verified the fixes and tests by inspection, without accessing private data, and cleared M5.
