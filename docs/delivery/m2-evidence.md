# M2 — Striker analysis

2026-12-29 · e7b6083 · app 0.1.0 · ST01 v0.2 · English market mapping v1 · WSL2 Ubuntu 22.04.5 · Chromium 161.0.8219.4 headless · Codex engineering checks. [Backlog](backlog.md#m2-analysis) evidence only. Portable files and release qualification remain pending.

## Repeatable acceptance

Run [the production checks](../../README.md#run-locally). Both TypeScript configurations, static build, 31 Vitest tests and eight Playwright scenarios passed. The existing build-plugin deprecation warning persists. See [domain cases](../../tests/unit/analysis.test.ts) and [browser checks](../../tests/e2e/import.spec.ts).

| Item | Result | Observed evidence |
|---|---|---|
| M2.1 | Passed | Zero minutes removed the primary rate. A missing rate was calculated with exact half-up rounding. A discrepancy explained by a rounded total preserved the reported rate. Unresolved conflicts blocked ranking. Zero shots suppressed conversion, on-target share and quality. Conflicting secondary data did not remove the primary result. |
| M2.2 | Passed | Club confirmation, central position, division and representative checks preceded benchmarking. Mixed positions kept a warning. At 895 minutes the newly included row left the shorter group. Below 20 peers a numeric minimum was offered. |
| M2.3 | Passed | A blank transfer cap left performance unrestricted. A zero cap excluded all nine reference leads. Unknown and unavailable prices remained distinct. In synthetic data, 1.57–2.02 million annual demand stayed unknown until verified, then crossed a 2 million cap. An active dated 1.90 million request took precedence. Tests covered weekly annualization, overflow and zero. Salary never supplied demand. |
| M2.4 | Passed | One [calculation](../../src/analysis/discover.ts) supplies provisional and applied results, ordered identities, per-record reasons, tied leaders, profiles and price trade-offs. Confirmed cancellation, application, failed replacement recovery and one-step undo. Verified no leads, one player with both distinctions and missing prices. |
| M2.5 | Passed | Private record-level reconciliation and production browser checks below. |

## Private reference

Read the [original CSV](../validation/st01-experiment.md#population-and-reproducibility) outside the checkout. Verified the byte digest and selected pre-excluded own club for the test. No squad, notes, quotes, saved projects or private artifacts were required. Coverage remains unconfirmed.

An independent Python CSV and Decimal calculation selected reference rows by minutes on this already deduplicated, single-division striker export. It interpolated sorted reported rates and compared both EUR valuation endpoints. Compared group membership by source record, median, threshold and visible counts against TypeScript for four floors × two modes × eleven budgets, including unrestricted and zero. All 88 combinations matched. This independent method tests selection and grouping on this capture. Synthetic cases separately test inconsistent inputs.

- 125 imported, 43 zero-minute rows without rates, 31 eligible at 900 minutes, median 0.39, threshold 0.45 and nine leads including both boundary ties. Two eligible valuations were unavailable. Three shorter samples reached the threshold. Four leads survived the upper-estimate trade-off comparison.
- Profile thresholds were 2.56 shots per 90, 0.22 expected goals per shot and 0.175 expected assists per 90. Respectively three, six and one of the nine leads qualified. These signals can overlap.
- At EUR 25m the full-fit restriction alone returned three. Age at most 24 returned three with overlaps. A EUR 2m annual cap returned six pending checks or zero with unknowns excluded. No incoming demand was confirmed.

The production browser exercised the budget cases, dynamic floors and 895 and 1200 fixed previews, plus cancellation against the original CSV without screenshots, traces or recordings. Monetary figures below are EUR millions.

| Minimum minutes | Eligible | Dynamic floor | Visible at 25, dynamic | Visible at 25, fixed 0.45 |
|---|---:|---:|---:|---:|
| 895 | 32 | 0.455 | 5 | 7 |
| 900 | 31 | 0.45 | 6 | 6 |
| 1200 | 20 | 0.455 | 4 | 6 |
| 1500 | 8 | Choose a minimum | No automatic leads | 2 |

| Cap at 900 minutes | Fits | Crosses | Featured full-fit rate | Featured overlap rate |
|---|---:|---:|---:|---:|
| 24 | 2 | 4 | 0.47 | 0.54 |
| 25 | 3 | 3 | 0.47 | 0.54 |
| 28 | 4 | 2 | 0.47 tied, B featured | 0.54 |
| 30 | 5 | 1 | 0.54, C featured | 0.50 |
| 33 | 6 | 0 | 0.54 | No card |

## Handoff

The analysis panel is the M2 verification surface. Full Discover and Explorer workflows remain M4 and M5. M3 should persist applied intent and recompute via the same selector. Do not store calculated cards or ranks. The typed wage evidence inputs are exercised with synthetic data. Quote entry and confirmation interfaces remain future work. No result predicts future scoring or establishes affordability.

## Independent engineering review

The reviewer reproduced a recovery problem in 9474a00. When three leads were above budget and six others lacked wages, the empty result gave generic guidance. Revision e7b6083 counts players hidden solely by missing wages and offers to include them. Fee counts are labelled before age and wage filters. Synthetic regression coverage includes mixed exclusions and the recovery button.

The private production browser restored six pending checks while retaining EUR 25m. All 88 reference cases matched again. A clean clone passed npm ci and all 39 tests with zero vulnerabilities reported by npm. The independent reviewer verified the fix and cleared M3. There are no outstanding M2 review blockers.
