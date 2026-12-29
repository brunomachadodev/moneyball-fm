# Player comparison walkthrough

**Evidence checked, usability untested.** Use [studies 11-13](../product/player-comparison.md) with the [ST01 snapshot](st01-experiment.md). Keep personal images local. The figures below check the examples. The interaction checks await a prototype.

## Numerical checks

- C and the volume shooter have 9.37 and 6.47 expected goals excluding penalties. Multiply by 90 and divide by 1,560 and 1,086 minutes respectively. Both round to 0.54. Their 38 and 50 shots yield 2.19 and 4.14 per 90.
- The separate squad row includes five goals but lacks both inputs for this rate. A comparison against zero would falsely imply a 0.54 advantage.
- B has 8.07 over 1,534 minutes, or 0.47 per 90. At EUR 25m the entire 0.5-5.2 range fits. The 24-30 range crosses the cap. Neither player has verified incoming wages.

## Tasks for a manager

| Ask without coaching | Evidence of success |
|---|---|
| Which player takes more shots and which gets higher quality chances? | Names the right player for volume and C for quality. Recognizes a displayed tie and identifies the group behind 0.39. |
| Open Trade-offs and return. What changed? | The pair and order stay fixed. Changing one player is deliberate. Back restores the Explorer row. |
| Start without squad data. Investigate two candidates, then add the partial squad row. Would you replace the striker? | Both market views work from the start. Manager identifies missing minutes and expected goals, finds Import squad stats and avoids deciding from goal totals. |
| Cancel the import, then try a different period and finally compatible data. | Cancel preserves state. Incompatible data blocks the difference. Use the invented [workflow example](../product/workflow.md) for a complete comparison. The benchmark stays fixed. |
| Select B and C. Could both deals be completed for EUR 25m each? | Manager distinguishes a range that fits from a possible overlap and requests both fees and wages. No affordability claim. |
| Raise the cap to EUR 30m, then clear it. | C now fits at equality. Clearing hides the check. Neither change alters the median. |
| Repeat with keyboard only and reopen a saved local project. | Focus returns from dialogs, labels include players and units, tab and selected IDs survive. |

Record the first misunderstood label, any unexpected player change and whether the manager can explain the next FM action unaided.
