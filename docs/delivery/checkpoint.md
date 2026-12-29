# Pre-implementation checkpoint

**Recommendation is to start M0 once requested.** The independent product and UX, data and football analytics, and engineering and QA reviews found no reason to change the proposed stack or repeat design discovery. This is a review of planning revision 7fc7d37. No application, live acceptance test or release candidate exists.

## What changed in the plan

| Review | Finding | Resolution and first proof |
|---|---|---|
| Product and UX | Discover depends on evidence that the full table delivers later. Saved filters could contradict an advertised count. | M4.1 and M4.5 provide a minimal path to an unfeatured lead. M5.1 tests explicit entry versus resuming a filtered Explorer. See [v3 handoffs](../product/journey-v3.md#checkpoint-handoffs--proposed-behavior). |
| Product and UX | An unbookmarked review could disappear. Returning from review could cycle between Shortlist and Costs. | M7.1 and M7.4 require drawer retrieval, independent membership, filtered return and focus recovery. [A7 and A9](../validation/mvp-acceptance.md) exercise these after reopen. |
| Data and analytics | No reliable cross-file key, ambiguous demand evidence and a fixed minutes band conflicted with adjustable eligibility. | M1.4 and M6.2 confirm source intent. M2.2 uses mutually exclusive groups. M2.3 and M3.2 retain verification, correction and reference rules. Run the [contract regressions](../validation/contract-checks.md#checkpoint-regressions). |
| Engineering and QA | A private sample blocked later work for other developers. Private test output could enter the repository. | M0.2 adds a sentinel check. M3.5 proves portability with invented evidence. M1.5, M2.5 and the local M3 replay still gate milestone closure. See the [roadmap](roadmap.md). |
| Engineering and QA | A download or competing tab could silently supersede newer changes. Offline testing could pass with the origin still serving resources. | M3.4 checks [revision and file conflicts](../architecture/data-pipeline.md). M0.3 and M8.1 require stopping the test host for offline proof. |
| Product and QA | A repeated task may reward prior knowledge. | M0.4 rehearses equivalent tasks. M8.4 switches the order on the fresh market and records familiarity. The [worksheet](release.md) supports a personal decision only. |

## Evidence and remaining uncertainty

The matching local [LaLiga reference](../validation/st01-experiment.md) still yields 31 eligible, nine leads, six visible at EUR 25m including overlaps, and two tied 0.47 full-fit leaders at EUR 28m. Recalculated dynamic versus fixed visible counts are five versus seven at 895 minutes and four versus six at 1,200. These confirm expected numbers only.

Before relying on the import, verify competition coverage and ambiguous headings in FM. Preserve provisional analysis until then. Confirm actual desktop file behavior, recovery, performance limits and accessibility with a running build. A second market and both timed trials remain necessary for release. All milestones and acceptance checks remain pending.

The next authorized engineering entry point would be [M0.1](backlog.md#m0-foundation). M0.4 can proceed independently. No implementation is part of this checkpoint.
