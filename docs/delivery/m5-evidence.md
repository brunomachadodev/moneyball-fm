# M5 | Market Explorer

2026-12-29 · Production build 17b11a8 · app 0.1.0 · format 1 · ST01 0.2 · English mapping 1 · Chromium 161.0.8219.4 headless on Ubuntu WSL2. The [production checks](../../README.md#run-locally) passed with 45 unit tests and 22 [browser scenarios](../../tests/e2e/discovery.spec.ts), including an automated axe scan after recovering unknown wages. The build plugin still warns about inlineDynamicImports.

## Acceptance rehearsal

Used the [private LaLiga export](../validation/st01-experiment.md#population-and-reproducibility) with matching digest, English headers, EUR, annual pay, own club pre-excluded, no squad, no terms and unconfirmed match coverage. Disposable local profiles and files only. Letters follow [V3](../validation/v3-interactions.md).

| [Item](backlog.md#m5-explorer) | Observed |
|---|---|
| M5.1 · Passed | Discover opened six over an empty search result with strict overlaps. Resuming restored that search and clearing it showed three fits. Inspected 50 + 50 + 25 and returned. Compact, Shooting and Financials retained the selection. |
| M5.2 · Passed | 31 eligible, nine leads, six at EUR 25m. At 24/25/28/30/33 the fit counts were 2/3/4/5/6. Age ≤24 left three with 31 peers. The EUR 2m annual cap showed six pending, zero with unknowns excluded and six on recovery. |
| M5.3 · Passed | Searched B, inspected raw stats, cleared search, selected B then C. Upper ascending positions 2/5 became 5/2 on reversal and 1/6 by lower ascending. C stayed named outside strict results. Reveal showed 1,560 minutes. Undo restored the pair in six. Saved files had no reviews or bookmarks. Synthetic checks cover cross-page selection, named replacement, cancellation, slot two alone and keyboard focus. |
| M5.4 · Passed | Stopped the origin and reopened both projects offline in a separately provisioned profile. Financials restored all six in order with C focused and both slots intact. At 895 minutes, 32 peers yielded five dynamic or seven fixed at 0.45. At 1,200, 20 peers yielded four dynamic at 0.455 or six fixed. At 1,500 only eight remained and dynamic mode requested a fixed rate. A synthetic hidden anchor restored focus to the named heading with an explanation. |

## Capacity probe on 2df1615

AMD Ryzen 7 5700X, WSL2 memory 16,379,544 KiB. One run per size with the [QA protocol](../validation/engineering-qa.md#capacity-and-decision-thresholds). Synthetic CSVs used 42 matching headers including duplicate Expires, long unique names, missing wages, mixed points, ranges and missing prices. Timings in milliseconds include automation overhead. Cold includes a new browser profile through offline readiness. Canceled the first import then timed a second through preview, accepted to Discover, opened all rows, saved through download to disk and reopened over the current session. Excludes human file choice.

| Rows | CSV bytes | Project bytes | Cold | Preview | Accept | Table | Save | Reopen | Sort / search p95 | Peak RSS KiB |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|125|31713|634295|367|33|82|45|138|231|34 / 34|584880|
|1000|132862|5067543|340|92|130|61|526|852|33 / 34|686908|
|10000|1333862|50657545|348|408|987|171|4499|4453|33 / 34|1852904|

Raw samples in run order, alternating valuation reversal and search (a then empty), 30 each. Timed DOM input through two animation frames. Frame pacing limits resolution.

- 125 — 23,33,33,33,34,33,33,33,33,33,33,33,33,33,33,34,33,33,33,33,33,33,33,34,33,33,34,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,34,33,33,33,33,33,33,33,33,34,33,33,33,33
- 1000 — 17,33,33,33,33,34,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,34,33,33,33,33,33,33,33,33,33,33,34,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33
- 10000 — 19,33,33,33,33,34,33,34,33,33,33,33,33,33,33,33,33,33,33,34,33,33,33,34,33,33,33,33,33,33,33,34,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,34,33,33,33,33,33,33,33,33,33,33,33,34

No observed input stall or lost rows. Counts survived verification at each size. RSS sums browser descendants sampled every 25 ms and can double count shared pages. The 10k open and save stages and memory deserve further profiling before release. The 200 ms interaction trigger was never reached for these edits. No maximum is certified. Native file dialogs, device transfer, manager timing and the comparison journey remain outside this rehearsal.

## Independent engineering review

The independent engineering agent initially held M6. Build 17b11a8 fixed each finding and added regression coverage.

- Undo after applying temporary Discover results restores the original Explorer search and overlap preference.
- Removing slot one during a saved squad overlay returns the opponent to market mode. The attachment and slot two survive file verification.
- Scope preview labels its counts as Discover results.
- Removing an off-page selection retains the current page.
- Resolved namesakes show club and source row in pair controls.

Codex repeated both private offline replays and ran the production checks in the working tree and a clean clone with npm ci. All passed. The reviewer independently inspected the corrections and tests and cleared M6, relying on those runs for execution evidence. The capacity numbers above describe the earlier measured build.
