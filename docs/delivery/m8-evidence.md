# M8 | Release qualification, 2026-12-30

**Hold release.** See the [gate record and outstanding trials](release.md). Codex ran these engineering checks against 6cc5963, app 0.1.0, format 1, English mapping 1, ST01 0.2. No private exports or saved investigations are included.

## Candidate

A fresh clone with Node 26.15.1 and npm 11 on Ubuntu WSL2 passed npm ci and npm run check, including both type checks, production build, 46 unit tests and 40 [browser scenarios](../../tests/e2e/shell.spec.ts). The working build and clean build matched on both SHA-256 checks below. Tests used Playwright Chromium 161.0.8219.4 headless unless specified. Browser evidence applies to this build only.

| File | SHA-256 |
|---|---|
| dist/index.html | 84989ab21eb7c0b927e7cebb56fc555a8b18d98ee327427beb37a215e62a69df |
| dist/sw.js | 1a67e791e63b96bee9e9ec668fe0164eada499738151473965bc6b1a2cb878dc |

## Reference investigation

Replayed the [125-player reference](../validation/st01-experiment.md) locally in temporary profiles, with the club already excluded, match coverage unconfirmed and no initial squad. The table combines private observations with explicitly marked automated controls using invented players. Money is in EUR millions.

| Gate | Starting point and observed checks |
|---|---|
| A1 | Verified the source digest, 42 headers including Shots at 23 and Expires at 33 and 38. An expected 126 blocked acceptance. Entering 125 allowed import. The 29-row First Team file raised an error as a replacement market. Cancel retained all 125. Automated cases cover malformed input, duplicate headings and unit ambiguity. |
| A2 | No budget yielded 31 eligible, median 0.39 and nine leads. Paging all rows found two eligible 0.45 ties, 43 zero-minute rows with no rate and two unavailable valuations. Synthetic scope confirmation, cancellation and an unfeatured Pass without a pair also passed. |
| A3 | Previewing 24, 25, 28, 30 and 33 left six shown with 2, 3, 4, 5 and 6 fits respectively. Both leaders appeared as tied at 28. Cancel returned nine. Applying 25 opened six. Automated cases cover zero, reset, undo and independent Explorer filters. |
| A4 | At 895 minutes, 32 eligible gave five dynamic versus seven fixed at 0.45. At 1,200, 20 gave four versus six. Confirmed the 0.455 interpolated threshold at 1,200. At 1,500 only eight remained and the preview requested a fixed minimum. Age through 24 left three. Annual wage cap 2 gave six pending checks, zero when unknowns were excluded. |
| A5 | Searched B and inspected source evidence. Selected B then C in Financials. Full fits hid C while keeping the slot. Undo restored six and bookmarking C left B unmarked. Reversing valuation order exchanged positions two and five. Costs reopened with the original pair. Synthetic cases exercise paging, replacement, hidden slots, independent membership, named fallback and return focus. |
| A6 | Observed 0.07 scoring difference and 18.8 minimum valuation gap. The real squad selection lacked positive minutes and gave no difference. Removing it restored the market opponent. Automated matched manual and CSV cases use 0.39 to yield +0.08. Those are illustrative only. |
| A7–A8 | Verified cancel, discard and apply during download. B retained Scout and the original note. C started blank. A dated test price on C left only the wage outstanding. Synthetic controls cover the opposite price and wage gaps, explicit zero, validation, clearing, Undo and unbookmarked reviews. Manager interpretation remains pending. |
| A9–A10 | Stopped the host and opened each copy offline in a separately provisioned profile without the CSV. Repeated both filter modes, verified four versus six at 1,200, Costs, return to Financials, overlap intent and filtered Shortlist return. Simulated cancellation retained C's applied change for a second download. Reopened the original unchanged. Repeated the [M3 single-player replay](m3-evidence.md) with no pair or bookmark, a browser stream via a test picker and actual downloads. |

## M8.1 and M8.2 | Partial evidence

- **Offline startup passed in automation.** Provisioned two empty profiles, closed all tabs, stopped the server and restarted with browser networking disabled. Imported an invented pair, opened Explorer, compared, previewed squad data, applied a review, saved, reopened and visited Shortlist. The second profile opened the same file. No account or CSV was needed to resume.
- **Recovery passed in automation.** Removing CSS invalidated readiness. Reconnecting fetched the missing hashed asset and offline reload worked. A test update serving HTML for CSS failed installation and the old shell still launched offline. A second update waited through a dirty tab until its review was saved, verified and closed. After clearing worker registration and Cache Storage in a disposable profile, online reprovisioning restored offline access to an external file. Save first before closing a damaged session. For full eviction, revisit the same origin online and wait for Ready offline.
- **Local data audit passed.** With the worker blocked and enabled, observed browser requests and server traffic during market and squad input, terms, a distinctive note, download and reopen. Only packaged GETs were observed, with no query data or bodies. Cache contents matched packaged asset hashes or were empty with caching blocked. No app entries in IndexedDB, origin file storage, local or session storage or cookies. Browser-managed downloads and their history remain outside app storage.
- **Windows fallback passed.** Windows 11 Pro build 26300, installed Chrome 159.0.8154.113, Edge 159.0.4402.78 and Firefox 147.0.1, isolated headless sessions. Imported 22 synthetic rows, edited a note, downloaded, read the file and reopened in a fresh tab. Forced fallback on both Chromium browsers. Firefox used ordinary download after relaunching in an isolated instance. Tests for denied writes, cancellation, late completion and failed close use controlled adapters.
- **Automated accessibility passed.** Keyboard navigation changed South's decision alone and returned focus to the named control. At 640 × 450, half a 1280 × 900 desktop, the document fit the width. Axe reported no violations in the tested import, Discover, Explorer, comparison tabs, review, Shortlist, overlay and error states. Verify the full field sequence, rendered contrast, focus and spoken output manually.
- **Pending.** On a physically disconnected Windows machine and a second clean device, repeat cold startup and file transfer including no-pair and attached cases. Exercise native open, save, cancel and permission refusal in Chrome and Edge. Repeat the [A11 procedure](../validation/mvp-acceptance.md#a11-work-locally-and-accessibly) at real 200% zoom with NVDA. Headless checks cannot establish these outcomes.

## M8.3 | Capacity

Passed the [bounded probe](../validation/engineering-qa.md#capacity-and-decision-thresholds). AMD Ryzen 7 5700X, eight WSL processors, 16,379,544 KiB available to WSL. Each size used a new profile. Synthetic rows used the same 42 headings, duplicate expiry fields, long names, missing wages and mixed point, ranged or unknown valuations. Cold includes launch to Ready offline. Timed initial preview, canceled, reselected and measured acceptance to Discover, all-row table, download to disk and validated replacement over the live workspace. One observation per file stage in ms including automation overhead. Peak sums browser process RSS at roughly 25 ms intervals, rounded to MiB. Shared pages may count twice.

| Rows | CSV bytes | JSON bytes | Cold | Preview | Accept | Table | Save | Reopen | Sort / search p95 | Peak MiB |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|125|31713|634295|364|41|72|39|126|225|33 / 34|575|
|1000|132862|5067543|342|97|133|63|505|841|33 / 33|687|
|10000|1333862|50657545|349|411|2105|176|4298|4462|33 / 34|1837|

Alternated 30 valuation sort reversals and 30 search edits per size. Checked direction, narrowed and restored counts, then the first page count after reopen. Sampled through two animation frames, nearest-rank p95 at sample 29 in sorted order. No observed stalls or 200 ms interaction trigger. Raw samples below are losslessly abbreviated. Each sequence has 30 observations of 33 ms except the listed one-based positions.

| Rows | Sort exceptions | Search exceptions |
|---|---|---|
|125|1 = 26|8, 10, 13, 26 = 34|
|1000|1 = 18|17 = 34|
|10000|1 = 26|4, 18, 28 = 34|

The provisional 25,000-row CSV ceiling exceeded what was measured. At this density a file that large would exceed the 64 MiB project limit. The candidate limits CSV preview to 10,000 rows, 16 MiB and 256 columns. The measured 10,000-row shape took several seconds to save and reopen. Wider rows or extensive notes can still exceed the independent project limit. Verify a copy early. No guarantee covers arbitrary inputs or FM export completeness. Tests refused 10,001 rows, 16 MiB plus one CSV byte and 64 MiB plus one project byte while preserving the prior review.

## M8.4 and M8.5

The manager requested that fresh data, paired timings and second-device checks stay pending. No measured manager speedup is claimed. Use the [worksheet and requalification map](release.md) on this candidate or repeat affected checks for a replacement. Release remains on hold.

## Independent engineering review

The first review of 7a98d4d identified one high-priority M8.1 defect. Evicting only index.html left a registered worker unable to restore offline access. The full-eviction test had removed the registration too. Candidate 6cc5963 embeds SHA-256 integrity metadata for all six precached files. The new regression keeps the registration, rejects a changed page, checks the applied note, restores the original page online and reloads offline after host shutdown. The targeted recovery, update and privacy tests passed.

One initial run on 6cc5963 timed out waiting for a file chooser in the keyboard import test. The unchanged test passed five consecutive individual runs and the full clean-checkout rerun passed all 86 tests. The cause was not reproduced. Monitor this scenario during native checks. The build plugin still reports the inlineDynamicImports deprecation.

The independent reviewer rechecked 6cc5963, verified all six integrity values against the built files and cleared the M8.1 defect. No further engineering blockers were found. The physical, manual and manager gates remain open.
