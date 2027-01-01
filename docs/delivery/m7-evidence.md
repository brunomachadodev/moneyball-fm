# M7 | Recruitment and return visits

2026-12-30 · 34efc61 · app 0.1.0 · format 1 · ST01 0.2 · English mapping 1 · Ubuntu WSL2 · Playwright Chromium headless. Codex engineering rehearsal of the [backlog](backlog.md#m7-recruitment) using the [production checks](../../README.md#run-locally).

## Verification

A clean local clone passed npm ci, type checking, the production build, 46 unit tests and 32 browser scenarios. Repeated the private offline replay on that build. The build plugin still reports its inlineDynamicImports deprecation. Independent review cleared M7 for M8.

| Item | Status | Outcome |
|---|---|---|
| M7.1 | Passed | Scout, Watch, Pass, clearing a decision and Undo applied to the named player. Removing and restoring membership preserved notes and decisions. Reopened an unbookmarked review from evidence without changing membership. Returning from a review that left the active filter focused that filter with an explanation. Automated axe scan passed on the synthetic shortlist. |
| M7.2 | Passed | Separate dates, sources and periods persisted. A missing source or period and negative, imprecise or out-of-range amounts blocked application. A zero price survived serialization. A weekly EUR 123.45 request became EUR 6,419.40 annually. Clearing the active price preserved the wage and historical observations. |
| M7.3 | Passed | Opened Costs from Shortlist. Each named action opened the matching review. On a synthetic pair, prices of EUR 4m and 26m differed by 22m. The latter exceeded the EUR 25m cap by 1m. The first wage of EUR 3m/year exceeded the second by 1.5m/year. Partial evidence withheld the combined comparison. |
| M7.4 | Passed | Replayed the two-file workflow below, the filtered comparison return and the shorter single-bookmark path. No squad was required. |

## Private two-session rehearsal

Used the [fingerprinted 125-row LaLiga market](../validation/st01-experiment.md#population-and-reproducibility) and disposable files outside Git. English headers, EUR and annual pay, own club pre-excluded, match scope unconfirmed. The game build and effective match period remain unknown. Decisions, notes and quote examples are invented. No real negotiation terms came from this CSV.

1. Confirmed 31 eligible and nine leads. Applied the EUR 25m budget, retained overlaps and opened the six in Financials. Selected B then C by upper valuation order. Bookmarked each deliberately. Opened B from Costs and drafted Scout with the note “Club reviewed last week”.
2. Canceled the save prompt, verified the note and then saved a separate discard branch without edits. Re-entered the draft and used Apply and save. Kept that baseline and another with fixed 0.45.
3. Stopped the server. Reopened offline using a separately provisioned Chromium profile without importing a CSV. Both reopened in B’s review with the note, Scout decision and scope warning. Back led to Costs, then Financials with six rows and upper ascending order. At 1,200 minutes the dynamic preview showed four, fixed showed six. C’s decision and note were blank.
4. On a disposable copy, applied only C’s EUR 26m price with an illustrative source and in-game date. Simulated a canceled Save as, retried by download and reopened. The sole quote belonged to C. Only C’s wage remained outstanding for that player. B kept the exact note, Scout and both unknowns. Reopened the original independently and verified unchanged bytes.
5. Reopened C’s review entered via the filtered Shortlist and Costs. Back restored the pair, then the same filter. Separate [browser tests](../../tests/e2e/recruitment.spec.ts) exercise focus fallback, the one-bookmark path without a pair, corrupt input, superseded writes, and a second wage observation.

The [release decision](release.md) remains on hold. This exercise used browser automation on one machine. Native file dialogs, another physical device, the manager’s timed sessions and a second comparable market remain outside these results.

## Independent engineering review

On 2026-12-30 the independent engineer reviewed build 6750fad and held M8. The review covered source, tests and recorded evidence. The engineer did not open personal exports. Build 34efc61 addressed four findings.

| Item | Failure | Regression check |
|---|---|---|
| M7.4 | Switching the player inside a review lost the return through Costs. | From filtered Shortlist, opened Costs and the second player, switched to the first and reopened the file. Back restored Costs with the original ordered pair, then the first row under the original filter. |
| M7.3 | An unbookmarked Explorer selection looked empty and could be overwritten silently. | Verified the selected name and Outside Shortlist status. Cancel retained the original. Confirm replaced only the chosen slot and preserved membership. |
| M7.4 | Evidence and terms used the same focus target. | Verified evidence focus on Performance and after restarting in a Costs review. Tested the separate named terms target. |
| M7.3 | A weekly wage appeared beside an unlabeled annual excess. | Verified EUR 50,000 per week, EUR 2.6m per year and EUR 600,000 over the annual cap together. |

The engineer rechecked all four fixes and the regression tests in 34efc61 and cleared M8. Codex ran the full suite on a clean clone and repeated the entire offline two-file rehearsal for both Top quarter and Fixed minimum 0.45. Both runs preserved the EUR 25m budget, overlap settings, B’s decision and note, C’s independently dated price, filtered return and original bytes after cancellation and retry. The [release gates](release.md) remain pending.
