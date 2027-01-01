# M6 | Player comparison

2026-12-29 · 73c613b · app 0.1.0 · format 1 · ST01 0.2 · English mapping 1 · Ubuntu WSL2 · Playwright Chromium 161.0.8219.4 headless. Codex ran the [production checks](../../README.md#run-locally), including 45 unit tests and 26 [browser scenarios](../../tests/e2e/comparison.spec.ts). Type checks and production build passed. The build plugin still warns about inlineDynamicImports.

## [Backlog](backlog.md#m6-comparison) rehearsal

Used the two [private local exports](../validation/v3-interactions.md) and disposable profiles outside Git. Checked the LaLiga market digest, 125 rows, no squad, own club pre-excluded and no bookmarks. English export with EUR and annual pay. Game build and match scope unverified. B and C follow [V3](../product/journey-v3.md). All same-save and coverage confirmations were simulated in test copies. Export timestamps cannot establish either.

| Item | Status | Observed outcome |
|---|---|---|
| M6.1 | Passed | At EUR 25m, Compare both opened B then C. C recorded 0.54 versus 0.47 expected goals per 90 excluding penalties. C’s lower valuation of 24 less B’s upper 5.2 gave a minimum estimated gap of 18.8 million EUR. Bookmarked C alone, switched tabs, canceled the squad dialog and returned to the focused Discover button. Explorer Financials opened Costs and restored the six matches and comparison control. |
| M6.2 | Passed | Selected one player in the 29-row First Team file. Different save disabled attachment. With explicit confirmation the file retained one original row, 29 as the source count, 126 identities, one review and the same 125 market rows. The 31 eligible market players stayed fixed. A synthetic invalid CSV produced a recoverable error. |
| M6.3 | Passed | The incomplete row showed missing minutes and missing expected goals before the five goals. Annual pay of EUR 4.15m remained context. No difference appeared. In a separate copy a constructed 900-minute, 3.90 total manual incumbent still had no difference until confirming the market period and competition. Then B minus incumbent gave +0.08. A constructed CSV row gave the same result. A synthetic mismatched period blocked the difference. |
| M6.4 | Passed | Stopped the test origin and reopened four project files offline in a separately provisioned profile. The incomplete, manual and constructed CSV cases restored their own evidence and the ordered B/C pair on request. Back returned to Financials and six results. With only B, removing the attachment returned to Explorer with a null right ID and a valid saved project. |

Automated checks also covered rate-only confirmation, a review round trip, cancellation by Escape, failed imports, replacement, retention of one synthetic record out of 29, tab persistence and an axe scan on Costs. Manager usability, native file dialogs, a second physical device, a real comparable incumbent and the M7 quote workflow remain unverified. See [release gates](release.md).

## Independent engineering review

The independent engineering agent held M7 after reviewing 2bca777. Build 73c613b resolved all five findings with browser regression coverage.

- Costs and Financials read effective annual EUR amounts. A weekly value stays unknown in the annual line and original evidence remains accessible. A corrected EUR 1m salary replaced EUR 4m in the comparison.
- Reusing an incumbent returns focus to that control. Removing the only opponent returns focus to the add action.
- Removal confirmation belongs to the original source ID and cannot transfer to a replacement.
- Controls and table headings distinguish namesakes by club and source row.
- Missing or zero minutes no longer introduce a stray zero in the manual preview.

The reviewer inspected the fixes and tests and cleared M7. Codex ran the production checks in the working tree and a clean clone, repeated all four private offline replays and checked page-two focus recovery. Synthetic layout probes on the initial build found no document overflow at 320, 390, 768, 1024 or 1440 CSS pixels. The independent review used the reported execution results without opening private data.
