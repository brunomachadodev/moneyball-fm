# M1 — Local market import

2026-12-29 · eb3add3 · app 0.1.0 · WSL2 Ubuntu 22.04.5 · Chromium 161.0.8219.4 headless · engineering validation by Codex. English striker mapping v1. No portable format or ST01 calculation yet. These results cover the [M1 backlog](backlog.md#m1-import). [Release acceptance](release.md) remains pending.

## Repeatable checks

Use the [local setup](../../README.md#run-locally). Papa Parse 5.7.2 and its TypeScript definitions 5.5.3 declare MIT. The production check passed both TypeScript configurations, bundling, 23 Vitest tests and seven Playwright scenarios. Browser automation uses invented files. The [unit tests](../../tests/unit/market.test.ts) and [browser checks](../../tests/e2e/import.spec.ts) own the repeatable examples.

| Item | Result | Action and observation |
|---|---|---|
| M1.1 | Passed | A chosen CSV is read in a temporary worker. SHA-256 includes the BOM and original line endings. Accents, quoted commas, escaped quotes and multiline data survived. Invalid UTF-8, stray quotes, blank records and shifted widths failed with corrective messages. |
| M1.2 | Passed | Checked the [ordered source map](../data/market-contract.md), age, percentages, negative overperformance, periods, points, ranges, zero and missing markers. Unsupported money and inverted bounds stayed invalid. An all-shot rate alone failed. A rate-only market required unit confirmation and a period. |
| M1.3 | Passed | Project-local UUIDs distinguish sources, rows and players. A same-name pair started unresolved. Separate identities or a single chosen representative preserved both rows. An unnamed row remained unresolved. Own-club rows remained inspectable and marked excluded. |
| M1.4 | Passed | With no squad, keyboard file selection reached review. A count mismatch required explicit acknowledgment. A failed replacement and cancel preserved the active market. The same bytes offered resume or a separate start. A deliberately delayed worker callback could not overwrite a newer error. Offline restart with the host stopped imported the test CSV. Automated accessibility checks passed after restricting input styling to visible controls. |
| M1.5 | Passed | Reconciled both private inputs on the production build as described below. |

## Private reconciliation

Use only the two files identified by [capture evidence](../data/market-contract.md), outside the checkout. Use a fresh temporary browser profile and disable screenshots, traces and recording. Keep private values in memory and report aggregate outcomes only.

1. Open the 14:42 Player Search CSV. The worker digest matched the [published SHA-256](../validation/st01-experiment.md#population-and-reproducibility). The preview showed 125 rows, 19 clubs, 42 columns and 82 positive-minute observations. Accept 125 expected rows and the pre-excluded club setting as test inputs. The CSV cannot independently confirm the manager's club.
2. Compare the accepted worker response to a separate Python standard-library CSV read with UTF-8 BOM handling and the ordered spec keys. All 42 labels and key positions matched. The 125 distinct player identities retained 40 cells each. All 5,000 raw values matched with no invalid formats. Inf and Personality values were omitted.
3. In the source inspector check records 1, 32, 63, 94 and 125 against the independent read for name, club, minutes, expected goals excluding penalties per 90, valuation, Shots at 23 and separate expiry fields at 33 and 38. All five matched.
4. Choose the 14:34 First Team export as a replacement. The alert identified 29 rows, 22 columns, missing minutes and missing expected goals excluding penalties. Cancel restored 125 market rows.

## Boundaries for M2

This is an in-memory investigation. Confirming replacement discards the prior session. The preview retains a three-row sample on the UI while the worker owns the candidate. Provisional input guards are 16 MiB, 25,000 rows and 256 columns. These are rejection thresholds and do not establish supported sizes. Release profiling and native accessibility checks remain outstanding.

Treat division as club context. Period and competitions are manager annotations and coverage remains unconfirmed. Expiry meanings, wage-demand applicability, cup inclusion and the [shooting discrepancies](../validation/laliga-shots.md) remain open. Keep raw reported rates even when unusable. M2 must independently check denominators, eligibility, verified units, representative status and ownership before ranking. Unconfirmed own-club status permits inspection only. No comparison or affordability claim follows from import.

## Independent engineering review

The reviewer assessed 1e8b4f6 against the backlog and used synthetic data. Two cases needed correction before analysis.

- Mixed unquoted record endings could absorb a blank line into a value. Validate one line ending style outside quoted fields and pass it to Papa Parse. Embedded quoted line breaks remain valid.
- The presence of a total column could conceal a row with only a rate. Check each row for a known rate without a usable total. Require explicit verification and a period, and reset confirmation when the period changes.

Revision eb3add3 added regression checks for both, a reordered mapping test and guidance on same-name resolution. A fresh local clone passed npm ci with zero reported vulnerabilities and all 30 checks. The private reconciliation was repeated on this build, including the five inspector checks and the squad rejection. The existing build plugin deprecation warning remains.

The independent engineer verified both fixes at eb3add3, including blank, dashed, N/A and invalid totals with a usable rate. No M1 blockers remain. M2 is cleared for planning and implementation when authorized.
