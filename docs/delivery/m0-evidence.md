# M0 foundation evidence

2026-12-29 · build 7ddaff3 · app 0.1.0 · Ubuntu 22.04.5 on WSL2 · Playwright Chromium 161.0.8219.4 headless · engineering run by Codex. Invented inputs only. Project format, field map and ST01 are outside this build. [Release gates](release.md) remain pending.

## M0.1 — Passed

A fresh local Git clone with an empty working tree diff reproduced the [setup](../../README.md#run-locally) with Node 26.15.1 and npm 11.21.3. npm ci installed 359 packages. Both strict TypeScript configurations and the static build passed without FM, an account or machine paths. Chromium required libnspr4, libnss3 and libasound2 on this host.

[Direct pins](../../package.json) and [resolved versions](../../package-lock.json) cover React 19.3.1, Vite 8.4.6, TypeScript 7.1.2, Vitest 5.1.2, Playwright 1.66.1, axe integration 4.14.1, Vite PWA 2.0.0 and Workbox 7.4.1. npm audit reported zero known issues after overriding Workbox Build's glob to 15.0.20. Recheck the override on upgrade. The plugin emits an inlineDynamicImports deprecation warning. The worker still built and ran.

Lockfile license metadata review found MIT for React, Vite, Workbox, Vitest and type packages, Apache-2.0 for TypeScript and Playwright Test and MPL-2.0 for the axe adapter used in tests. Additional declarations include ISC, BSD two and three clause, BlueOak, CC-BY-4.0 and MIT OR CC0. Retain license and attribution notices and review bundled dependencies again before distribution. This covers local use only.

## M0.2 — Passed

- Clean production check passed two [Vitest checks](../../tests/unit/entry.test.ts) and four [Playwright scenarios](../../tests/e2e/shell.spec.ts). Adding an intentional failing equality in the disposable clone printed the test name and exited 1.
- Only invented market.csv, incomplete-squad.csv, duplicate-heading.csv and corrupt.moneyball.json under tests/fixtures are approved data fixtures. These are small selection examples. Parsing and rejection are future checks.
- [Ignore rules](../../.gitignore) precede any private work. Keep real inputs, browser profiles, reports and outputs outside the checkout. Never substitute real data into an allowed fixture. Use isolated external output directories for private runs. Screenshots, video and traces are off in [Playwright](../../playwright.config.ts).
- In the disposable clone, put a unique synthetic token into a CSV under public and a project under private. Both were ignored. After staging all, the diff was empty. Searching the Git index and rebuilt dist found no token. Vite public directory copying is disabled.

## M0.3 — Passed

With zero squad rows, Tab showed focus and Enter opened both choosers. All four names produced selection feedback. The initial screen had zero automated axe violations and no horizontal overflow at 320 CSS pixels. Manual assistive technology checks remain pending.

A persistent profile reached Ready offline. Closing the browser, stopping the host, confirming a failed fetch and relaunching the same profile offline at the same URL restored the shell and CSV action. Deleting cached CSS then disconnecting cleared readiness. An HTML fallback in place of CSS also failed verification. Only the empty shell is available. Clearing browser storage requires provisioning again.

## M0.4 — Passed rehearsal

Use the [paired worksheet](release.md) for actual measurements. For each tool start at the same saved FM screen with the same budget, striker question and blank investigation. Start the clock before setting up the view. Count export, transfer and setup through the first usable table as preparation. Count investigation through saving one reasoned pursuit or pass as analysis. Mark the first credible lead within analysis. Pause only for forced gameplay waits and restart at the first actionable screen. Exclude the planned absence after closing. Restart before reopening and stop after applying, saving and verifying the same new fact for the intended player.

Dry run with invented timestamps in seconds, no manager observations. The task was to consider a fictional striker under a EUR 2m limit and later record a EUR 2.2m asking price.

| Tool | Start | Table ready (export included) | Pause to resume | First lead, active analysis | Decision | Reopen to stop | Preparation + analysis + resume |
|---|---|---|---|---|---|---|---|
| Spreadsheet | 0 | 60 | 90 to 120 | 80 | 330 | 400 to 460 | 60 + 240 + 60 = 360 |
| Candidate | 0 | 50 | 100 to 130 | 70 | 270 | 300 to 345 | 50 + 190 + 45 = 285 |

Recomputed both totals from timestamps, subtracting the 30 second wait once and excluding the absence. These invented values test worksheet arithmetic only.

For M8.4 obtain a private reproducible save for the 125-row reference and another unexamined, comparable striker market with the same view, period and units. Independently verify counts, eligibility and financial examples before timing. Run spreadsheet then candidate on reference and reverse order on fresh, restoring the saved state for each tool. Collect a separate real spreadsheet baseline for each pair. Record anonymized timings, familiarity, errors and unaided explanation. Missing saves or an unavailable manager keep A12 pending.

## Independent engineering review

The senior engineering reviewer inspected ed293b1 and the evidence on 2026-12-29. The offline tests and scope met M0. The reviewer reproduced one M0.2 failure. Git could stage RTF, uppercase HTML and unexpected fixture files. Revision 7ddaff3 added case-insensitive exporter exclusions and denied all fixture names except the four approved paths.

A new clean clone passed npm ci, the build, both Vitest checks and all four browser tests. The intentional failure again exited 1. All ten synthetic paths including mixed formats and an unrelated binary fixture were ignored, all four approved examples stayed tracked, staging was empty and the unique marker was absent from the index and rebuilt production assets.

The reviewer independently verified the revised Git rules at 7ddaff3, closed the finding and cleared M1 with no remaining foundation blockers.
