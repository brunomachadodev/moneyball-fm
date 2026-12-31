# M12 | Market capacity and performance

31 December 2026 · Engineering benchmark · Project v1 · ST01 v0.2 · No squad required

**Keep 10,000 rows as the CSV ceiling.** The independent project limit is 64 MiB. On this 42-column shape a 25,000-row search can be explored in an isolated experiment but cannot be saved. Split the FM search or narrow the market before importing, and save and verify an early copy. A partial market changes the peer group. Preserve the filter scope when interpreting its percentiles.

## Scope and method

Compared the production build at e704c9f with c5fdcf0 on a Ryzen 7 5700X under Ubuntu WSL2, eight logical processors and approximately 16 GiB of WSL memory. Node 26.15.1, headless Playwright Chromium 161.0.8219.4. Each row is a fresh browser. The benchmark serves only the static build on loopback, waits for offline readiness and disconnects the browser context before selecting a file. No telemetry or backend. The [raw observations](m12-samples.md) contain aggregate counts, bytes and timings only.

- **Reference.** The [125-player capture](../validation/st01-experiment.md) must match its SHA-256 fingerprint. Both builds checked 31 eligible, median 0.39, top-quarter threshold 0.45 and nine leads on entry and after reopening. The club was already excluded.
- **Synthetic markets.** Deterministic English CSV with 42 columns, duplicate Expires headings, long accented names, 20 clubs, missing incoming wages and point, ranged and unknown prices. All have 900 minutes. Five equally frequent rates from 0.20 to 0.60 give median 0.40 and inclusive P75 of 0.50. Ties produce 40% leads. This intentionally stresses large groups sharing one rate. No FM database export completeness is implied.
- **Import.** Cold runs from browser launch to Ready offline. Preview includes automated file selection. Cancel the preview, reselect and confirm club exclusion. Accept runs from Import market to the expected lead action. Table includes opening Explorer, switching to all imported rows and checking the first 50.
- **Interaction.** Per market, 30 valuation sort reversals, 30 alternating searches and 30 transfer cap edits between zero and blank. Check direction, narrowed/restored counts and preview counts, then cancel and check the table. On supported sizes also measure 30 note edits after reopening. Each observation measures browser dispatch through two animation frames. The nearest-rank p95 is the 29th ordered sample. A roughly 33 ms floor is typical on this setup. The [200 ms investigation threshold](../validation/engineering-qa.md#capacity-and-decision-thresholds) applies to warm updates.
- **Files.** Save includes Download through completion of a temporary disk copy. Reopen includes full verification, scripted replacement of a live project and checking the restored Explorer. No native picker or human response delay. The browser copy and temporary file are cleaned up after the run. Gap measurements are the longest observed animation-frame intervals around each file operation. They are indicators of possible pauses, not direct input latency.
- **Source and review.** Time expanding Source records through the first table rows and two frames, verify row count, then check the last page reaches the final record. Review measures opening a featured player's review from the drawer until the note is visible. The synthetic note is never saved.
- **Memory.** Sample the Linux browser process tree approximately every 75 ms. Peak is summed RSS in MiB across the workflow, including the live workspace during replacement. Shared pages may be double counted and short peaks missed. The runner and Vite host are outside this number.

## Results

Milliseconds unless stated. Each arrow reads baseline → M12. File sizes were identical for corresponding runs.

| Rows | CSV bytes | JSON bytes | Cold | Preview | Accept | Table |
|---:|---:|---:|---:|---:|---:|---:|
| 125 | 31,713 | 634,295 | 326 → 339 | 44 → 52 | 77 → 81 | 63 → 71 |
| 1,000 | 183,116 | 4,963,770 | 297 → 297 | 102 → 102 | 140 → 135 | 77 → 82 |
| 5,000 | 917,916 | 24,810,970 | 197 → 298 | 277 → 276 | 348 → 322 | 124 → 118 |
| 10,000 | 1,836,416 | 49,619,972 | 307 → 303 | 473 → 473 | 1,015 → 976 | 178 → 149 |

| Rows | Save | Reopen | Source records | Open review | Peak MiB |
|---:|---:|---:|---:|---:|---:|
| 125 | 146 → 125 | 261 → 261 | 99 → 99 | 43 → 42 | 647 → 646 |
| 1,000 | 565 → 375 | 878 → 879 | 167 → 99 | 68 → 51 | 771 → 740 |
| 5,000 | 2,409 → 1,672 | 2,440 → 2,432 | 499 → 99 | 123 → 111 | 1,308 → 1,273 |
| 10,000 | 4,873 → 3,394 | 5,024 → 3,999 | 1,032 → 116 | 227 → 191 | 1,965 → 1,824 |

| Rows | Sort p95 | Search p95 | Filter p95 | Typing p95 | Save gap | Reopen gap |
|---:|---:|---:|---:|---:|---:|---:|
| 125 | 34 → 33 | 34 → 33 | 33 → 34 | 34 → 34 | 21 → 17 | 19 → 20 |
| 1,000 | 33 → 34 | 34 → 34 | 33 → 34 | 34 → 34 | 28 → 26 | 30 → 34 |
| 5,000 | 33 → 34 | 34 → 34 | 34 → 34 | 34 → 34 | 107 → 112 | 77 → 79 |
| 10,000 | 34 → 34 | 34 → 34 | 50 → 50 | 43 → 33 | 216 → 203 | 201 → 223 |

At 10,000 rows, Download took 30% less time, reopen 20% less and opening source records 89% less. Peak sampled browser RSS fell by 141 MiB. The largest observed interaction across the four supported sizes was 50 ms after changes. The small baseline shows no consistent change in navigation speed. Cold startup varied, including a 101 ms increase in the 5,000-row run before choosing any data. Reopen at 1,000 and 5,000 was essentially unchanged.

**Residual pauses.** The 10,000-row download and reopen still showed frame gaps of 203 and 223 ms. The latter increased from 201 ms even as total reopen time fell. Treat this as a separate responsiveness risk for large files. Measure worker handoff and rendering on a second device before considering a change to the project representation. The observed warm timings do not justify moving all interactions into workers or adding virtualization.

### 25,000 rows

Production refused the 4,606,916-byte CSV in 561 → 547 ms. Cancel returned to the ready state. An isolated build with only its CSV row ceiling relaxed allowed the following stress measurements.

| Measurement | Baseline | M12 |
|---|---:|---:|
| Preview / accept / table (ms) | 1,269 / 1,754 / 329 | 1,235 / 1,559 / 258 |
| Sort / search / cap p95 (ms) | 34 / 66 / 117 | 34 / 67 / 120 |
| Download to size rejection (ms) | 12,489 | 7,408 |
| Peak sampled browser MiB | 3,660 | 2,937 |

The isolated runs reached 10,000 leads, checked sorting and search across all 25,000 players and retained the table after the failed download. Neither produced a project. Reopening, source paging after restart and review typing were therefore unavailable at this size. Transient exploration without a recoverable project is insufficient for support.

## Changes and independent engineering review

- Rebuild normalized evidence as before, then compare every own property structurally. This avoids serializing each group twice during both save and reopen. Existing schema, semantic validation, duplicate-key checks and checksum verification stay active.
- Reuse canonical top-level members across the unsigned and signed serializations. Only integrity changes. Check the final byte budget using the fixed-width ASCII digest before hashing. The decoder independently canonicalizes the unsigned document. Unit tests compare the entire output with the canonicalization library, verify the digest independently and reject missing fields, altered column positions and changed nested money.
- Avoid sorting cells just to count invalid rows. Reuse market summaries, filter inputs, terms and results while their inputs are unchanged. Resolve duplicate identities with a set of existing player IDs. Materialize tied-player buttons only while expanded, using set membership to avoid scanning every tied ID per lead.
- Keep source evidence available in 100-row pages with original record numbers. The reviewer found that moving between full pages after scrolling could hide the first records of the next page. Remount the scroll region and selector together. The 201-row regression case checks a scrolled page, the next full page, the last single record, back navigation and opening and closing a large tied group.
- The independent engineer also requested stronger benchmark checks and flagged review typing. Assert labeled metrics before and after reopening, require the correct page size for each build, record file-stage frame gaps and measure note edits. Reuse player options during drafting. The picker still creates the full set when entering Review.

## Reproduction

Use the [local setup](../../README.md#run-locally) and a production build. Run `node scripts/benchmark.mjs` for synthetic markets. Set the optional `MARKET` environment variable to the private reference CSV to include the 125-player case. Size arguments such as `node scripts/benchmark.mjs 1000 5000` select individual cases. Standard output contains one JSON object per workload. Linux RSS requires `ps`.

For historical comparison use a disposable checkout of e704c9f with the same [benchmark runner](../../scripts/benchmark.mjs), dependency lock and build commands. Set `M12_BASELINE=1` only for the old unpaged source table. For the separate 25,000-row stress case use a disposable copy of each build. In that copy only, change the row guard in [reader.ts](../../src/import/reader.ts) from 10000 to 25000, rebuild and run `M12_LAB=1 node scripts/benchmark.mjs 25000`. The flag changes the runner's expectation only. The project size guard must remain unchanged. Never deploy the experimental build.

## Boundaries

The production build, both type checks, 46 unit tests and 47 browser tests passed. The existing build plugin deprecation warning remains. The reviewer rechecked the updated diff and reported no remaining material issues. The review was static and the timing runs were conducted separately. The [M8 release hold](release.md) remains. These runs cover a single machine and browser with one observation per file stage per build. Timing differences are descriptive. They cannot establish a guaranteed capacity for wider exports, extensive corrections, large shortlists, other browsers or physical devices. Native dialogs, live recruitment timings, a fresh export and the second device remain separate work.
