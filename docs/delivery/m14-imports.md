# M14 · Checking exports before recruitment decisions

2026-12-31 · Local preview. See the [manager guide](../product/windows-quick-start.md#check-an-export) and the [capture baseline](../data/exporter.md).

## Decisions

- Compare CSV records with the intended selection. Blank means unchecked. Entering a different count requires explicit acceptance in either workflow. Editing it clears acceptance. Report missing or extra rows, warn at 10,000 and retain discrepancies after reopening. A match cannot establish identity, save, period, competitions or completeness.
- Reject broken structure before replacing data. Check UTF-8, null characters, HTML, common wrong separators, duplicate mapped headings, blank records and record widths. Keep valid records with incomplete cells and preserve the raw evidence. A single-club market gets a hint because a targeted search can be legitimate.
- Count usable scoring rates before club, position, sample and price rules. Use the same calculation and rounding checks as ST01. Separate zero minutes from absent or invalid minutes. With positive minutes, distinguish missing, invalid, conflicting and verification-dependent evidence. A known zero total is valid. Flag up to five records for inspection using one-based CSV data records, excluding the header.
- Screen First Team headings before player selection. The exporter omits hidden columns and can drop headingless empty columns. See [M15](m15-exporter.md). Missing headings alone cannot establish why data is absent. Show re-export steps and manual entry. Reject the identical market by SHA-256 even under a new name. A different digest cannot establish provenance. Warn about missing clubs, require confirmation for multiple clubs and block a known club mismatch or unnamed player.
- Save only the selected squad record, source metadata and column mapping. Changing files resets checks. Changing players resets same-save, units, coverage and context consent. Missing scoring evidence requires a separate opt-in even with same-save confirmation. Goals and all-shot expected goals cannot fill the gap. Comparable rates still require aligned coverage. Cancel or a failed read preserves the previous attachment. Market discovery remains independent.
- Keep project format 1, ST01, local processing and the desktop distribution model. No automatic file discovery, changes to FM, repair of unknown values or inference of missing players.

## Private replay

Two English CSVs from 2026-12-29, FM 27.2.1.2536568 with Heffem 2.1.6 and FM27 Exporter 1.1.0. EUR, annual pay. Match coverage unconfirmed. These results describe this capture.

| File | Observations | Outcome |
|---|---|---|
| LaLiga Player Search, 14:42:00 | 125 records, 42 columns, 19 clubs | 74 usable + 43 zero minutes + 8 conflicting = 125. With own club marked pre-excluded, 31 eligible and 9 leads. |
| Valencia First Team, 14:34:04 | 29 records, 22 columns. Missing Club, Minutes and both non-penalty expected goals fields | Rejected as a replacement market. As a squad, record 11 retained five goals and no scoring difference. |

The offline replay deliberately entered 126 for the market, then corrected it to 125. At €25m it tested the two-player comparison, rejected the market as a squad, attached one Valencia record with consent, downloaded and reopened the project and restored the market pair with a 0.07 gap. The synthetic 29-of-60 test models a short selection separately. The real 29-row file is a squad.

Run `npm run check` on synthetic data. For the optional private replay, set MARKET and SQUAD to the two local CSV paths after building and run `node scripts/import-replay.mjs`. The script checks both fingerprints, disconnects the browser after shell readiness and reports aggregates. Keep exports and project files out of Git.

## Independent engineering review

The reviewer identified one import blocker and three usability issues. All four were addressed.

| Finding | Resolution |
|---|---|
| A zero-minute or invalid row could force verification for the whole market | Require units and period only for rows that become usable after verification. Mixed-file regression added. |
| Verified rates left the preview count stale | Update market and squad summaries as verification changes. Test the one-row squad. |
| Flagged market records could fall beyond the preview | Include flagged records in the inspection selector while keeping the three-row table. |
| Malformed number input could look empty | Use digits-only validation on both paths. Test incomplete exponent input. |

## Verification

Production build, 52 unit tests and 53 browser tests passed, including the no-squad journey. The two-file offline replay passed. Windows x64 smoke checks covered practice, download, verified reopen, Explorer and rejection of an incomplete package. Installer payload extraction, a temporary shortcut, launch and clean close passed in isolation. No installation was changed.

## Qualification limits

A corrected live First Team export with aligned competitions and period remains untested. The valid squad path uses synthetic examples. M8 manager trials, a fresh comparable export, second-device restoration and desktop manual checks remain open. The unsigned Windows build is a preview.
