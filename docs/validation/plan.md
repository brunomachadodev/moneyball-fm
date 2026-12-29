# Validation plan

The [MVP acceptance checks](mvp-acceptance.md) define the proposed release decision. Use this plan for research and exploratory cases.

[ST01 experiment](st01-experiment.md) complete for the existing snapshot. The next tests cover football context, actual prices and later performance.
See the [dashboard and local file scenarios](discovery-ux.md) for the next design review.
Use the [independent journey review](journey-review.md) for the cross-screen test over two sessions. It includes a single-player path and optional comparison branches.

## Next session

Check five rows against FM, including cup and low-minute players. Identify both Expires columns using tooltips. See [ST01](../data/striker-view.md).

Use the [follow-up protocol](st01-experiment.md) to check the two low-fee leads, the watch group and the goals-only comparison. Keep the original benchmark fixed during budget tests.

| Step | Activity | Evidence to move on |
|---|---|---|
| 1. Observe | Walk through one actual transfer search and time the spreadsheet process, including setup. | We can name the decision, current friction and constraints. |
| 2. Verify data | Capture one small sample. Check five rows manually and reconcile every discrepancy. | Required values and units are traceable from FM to the comparison. |
| 3. Test the logic | Rank the sample by hand. Change minutes and caps. Review exclusions with the manager. | The manager can explain why a cheaper alternative, unknown price or tiny sample appears where it does. |
| 4. Sketch | Draw the two views and shared player detail. Test finding a target, changing the cap and checking a rejected player. | The manager can do all three without opening a formula or losing filters. |
| 5. Decide on a build | Repeat with a fresh snapshot and compare total time, data errors and shortlist usefulness with the existing workflow. | Proceed if the process saves work and preserves trust. Otherwise fix the weakest step first. |

## Acceptance checks for the paper prototype

Use the [invented market](../product/workflow.md). Keep actual observations separate from expected results.

| Action | Expected outcome |
|---|---|
| Supply market rows only, no budget | A and B can be compared. No prompt blocks discovery on missing squad data. |
| Apply the example limits | A leads eligible output, B costs less, C has too few minutes, D needs terms. |
| Change the fee cap to EUR 2m | Both views explain A's exclusion. B stays visible. D remains uncertain. |
| Pin own players at 0.36 and 0.52, then clear | B's differences are +0.09 and -0.07. Market order, filters and shortlist stay unchanged. |
| Hide all wages or remove all prices | No claim of confirmed affordability. Performance leads remain inspectable. |
| Supply zero minutes, missing NP-xG or duplicate rows | Show the affected rows for review. No invented rates or double counting. |
| Remove all eligible candidates | Explain why the list is empty and which constraint could be revisited. |
| Reopen a saved lead after switching saves | Notes and decisions belong only to the original save. |

## Questions to revisit after the first experiment

1. The view supplies both fields. Do the minutes and NP-xG refer to matching competitions?
2. None of the nine main leads has both WD fields. How often can we obtain real terms?
3. After another snapshot, did the 600-899 minute watch group sustain its output?
4. What performance difference matters enough to pay more? Ask the manager to choose between A and B and explain the choice before designing any scoring weights.

## Research context and later experiments

[Per Ninety](https://fmportugal.net/en/per-ninety-fm27/) already offers peer groups, percentiles, comparisons and shortlists. Test whether explaining the cost of extra performance between market alternatives is useful enough to distinguish this product.

**Later experiments.** Try a creator using expected assists and key passes per 90, then defenders with possession and opportunity context, then goalkeepers with goals prevented and shot volume. Validate each field separately. Track later-season performance from dated snapshots before introducing learned weights. Defer live integration, multi-season history, squad planning and automated recommendations across leagues.
