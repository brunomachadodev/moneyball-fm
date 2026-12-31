# Release record | Striker MVP

**Current decision — hold.** The [M0 shell](m0-evidence.md), [M1 import](m1-evidence.md), [M2 analysis](m2-evidence.md), [M3 projects](m3-evidence.md), [M4 Discover](m4-evidence.md), [M5 Explorer](m5-evidence.md), [M6 comparison](m6-evidence.md) and [M7 recruitment](m7-evidence.md) passed milestone checks. The [2026-12-30 qualification record](m8-evidence.md) covers candidate 6cc5963. M8.1 and M8.2 have pending physical and manual checks. M8.3 passed for the measured workloads. M8.4 awaits paired trials. M8.5 blocks release until all gates pass. The [backlog](backlog.md) defines where to correct failures. [MVP acceptance](../validation/mvp-acceptance.md) owns expected behavior and [engineering QA](../validation/engineering-qa.md) owns the test method. The source audit is a reference for expected values.

The [subsequent UX preview](ux-refinement.md) changes the interface. The gate table below remains specific to 6cc5963. Repeat qualification on the build selected for live trials.

## Recording progress

Use a separate dated record for each candidate. Identify the build and revision, app and file format versions, mapping and ST01 versions, browser, OS, input alias, test environment and reviewer. For each item or gate record its ID, date, starting state, action, expected and observed result, status and evidence reference. For a failure include the affected work item, correction and retest result. Shared records contain only anonymized evidence. Keep named data, traces, screenshots and projects on the manager's device.

Use Pending, Blocked, Failed or Passed for checks. Do not carry a pass across a relevant change without repeating the affected check. Run the full suite on the candidate proposed for release. Early demonstrations can identify defects without establishing release readiness.

## Coverage and retest map

The item references below identify primary proof points. A failed check can require changes to several earlier items. The full acceptance scenarios still apply.

| Gate | Primary items | Evidence to attach | Current result |
|---|---|---|---|
| A1 | M1.2, M1.4, M1.5 | Positional mapping and recovery from wrong or partial input | Passed |
| A2 | M2.5, M4.3, M4.5 | Population reconciliation and one-player investigation without dependencies | Passed |
| A3 | M2.4, M4.2, M5.2 | Unchanged visible counts with changed classifications, tie and undo | Passed |
| A4 | M2.2, M5.2, M5.4 | Both threshold modes before and after reopen, unknown wages and small group | Passed |
| A5 | M5.3, M6.1, M7.3 | Ordered slots across filtering and paging, independent bookmark and caller | Passed |
| A6 | M6.2, M6.3, M6.4 | Incomplete and compatible own-player evidence, restored opponent | Passed |
| A7 | M7.1, M7.2, M7.3 | Named C-only edit, dated observations, unchanged B and explicit decision | Pending |
| A8 | M3.1, M3.3, M7.4 | All draft outcomes, invalid edits, notes and prompts | Passed |
| A9 | M3.5, M5.4, M6.4, M7.4, M8.1 | Offline reopen with and without a pair, plus second-device restoration | Pending |
| A10 | M3.2, M3.4, M7.4, M8.2 | Late operation, denied save, bad file and two-copy recovery | Pending |
| A11 | M0.3, M8.1, M8.2, M8.3 | Independent network and storage audit, accessibility and offline operation | Pending |
| A12 | M0.4, M8.4 | Both paired trials, manager explanation and observed errors | Pending |

## Remaining qualification for 6cc5963

All results above refer to the [same engineering run](m8-evidence.md). For A7, confirm unaided interpretation of valuation versus asking price and current versus requested pay during M8.4. For A9 repeat M8.1 on the second device. For A10 and A11 complete M8.2 with native Windows dialogs, real offline operation, 200% zoom and NVDA. For A12 independently establish expectations on the fresh market and complete both paired trials including preparation and return. Repeat affected gates and the production suite after any correction. Keep M8.5 on hold until all evidence is recorded.

## Paired trial worksheet

Ask the manager to identify a central striker worth pursuing or explain why none qualifies, record one decision, leave and resume with one new fact. Use the same recruitment question and constraints for the two tools within each market. An unaided Pass identifies the relevant benchmark, the concrete reason to decline and the remaining uncertainty without coaching. Record prior familiarity with each tool and market. Record actual seconds for export and preparation, analysis through a reasoned decision, and resumption through the next applied and preserved fact. Track time to first credible lead separately as a checkpoint within analysis. Never add that checkpoint twice. Pause gameplay waiting equally. Use spreadsheet first on the reference market and candidate first on the fresh market. Restore the same FM state for each paired run, with no prior investigation artifacts carried over. Record task order and repeat the baseline if the task or market differs. The fresh market needs its own independently checked expectations. These two trials support a decision for this manager only.

| Market | Workflow | Preparation | Analysis | Resume | Total | First lead | Errors and manager explanation |
|---|---|---|---|---|---|---|---|
| Reference | Spreadsheet | Pending | Pending | Pending | Pending | Pending | Pending |
| Reference | Candidate | Pending | Pending | Pending | Pending | Pending | Pending |
| Fresh | Spreadsheet | Pending | Pending | Pending | Pending | Pending | Pending |
| Fresh | Candidate | Pending | Pending | Pending | Pending | Pending | Pending |

## Decision rule

M8.5 is the final decision. Require all prior items and demonstrations, A1-A12 passed for this candidate and evidence of tested limits. Check both paired totals separately. Faster averages cannot mask a failed market, lost edit, wrong-player update or unsupported affordability claim. A missing second export or unavailable manager keeps A12 pending. The 200 ms performance trigger calls for profiling, not an automatic pass or rejection. Record the outcome, remaining limitations and corrective work. Update the [roadmap](roadmap.md) only after the evidence is attached.
