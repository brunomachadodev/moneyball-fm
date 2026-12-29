# Validation plan

[First export](first-export.md) verified across three formats. Next test the minimal striker columns before expanding to ST01.

## Next session

See [ST01](../data/striker-view.md) for the capture checklist. Confirm language, wage display and capture method. Choose one save and one league. Follow the [capture procedure](../data/capture.md) for 10-20 market rows. Start without squad data. Add one own player only for the comparison test.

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

## Open questions in order

1. Can the chosen view supply comparable minutes and non-penalty xG? Verify units before choosing a profile.
2. How often are cost fields estimates, ranges or absent? This determines how useful cost comparisons can be.
3. Does the 900-minute starting point hide good leads? Compare outcomes at 600 and 1,200 minutes.
4. What performance difference matters enough to pay more? Ask the manager to choose between A and B and explain the choice before designing any scoring weights.

## Research context and later experiments

[Per Ninety](https://fmportugal.net/en/per-ninety-fm27/) already offers peer groups, percentiles, comparisons and shortlists. Test whether explaining the cost of extra performance between market alternatives is useful enough to distinguish this product.

**Later experiments.** Try a creator using expected assists and key passes per 90, then defenders with possession and opportunity context, then goalkeepers with goals prevented and shot volume. Validate each field separately. Track later-season performance from dated snapshots before introducing learned weights. Defer live integration, multi-season history, squad planning and automated recommendations across leagues.
