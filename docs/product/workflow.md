# Discover, investigate, compare

See the [connected v3 study](journey-v3.md) for the current two-session design and the shorter single-player path.

Proposed experience for [the first version](definition.md). The example below is invented. The [dashboard design](market-discovery.md) uses observed data.

## First session

The [MVP](mvp.md) supports a single lead. Steps 4 and 5 are optional branches.

1. Choose a save and bring in one market snapshot. Check how many players are comparable, how many have incomplete terms and which rows need review.
2. Use the central-striker profile. Start with the whole comparable market. Add fee and wage limits independently if desired.
3. Review the dashboard. Open a lead to see the closest alternatives, relevant match output, cost differences and what to verify.
4. Open the same selection in [Market explorer](market-explorer.md). Inspect excluded rows and change filters. Return without losing the selected player, sort order or limits.
5. Open [Player comparison](player-comparison.md) with two candidates or optionally pin an own player. Compare like-for-like rates and minutes. Remove the comparison at any time.
6. Bookmark a player and apply a note or a Scout, Watch or Pass decision. Revisit the shortlist for this save after checking terms in FM. Preserve the imported estimates alongside dated corrections.
7. Save a [portable project](../architecture/local-projects.md) to keep decisions and resume on this or another device.

## Example search

One league and season. The manager has set a EUR 4m fee cap and EUR 25k weekly wage cap. Prices for A, B and C are hypothetical quotes.

| Player | Minutes | NP-xG | NP-xG/90 | Fee | Wage/week | Decision |
|---|---:|---:|---:|---:|---:|---|
| A | 1,800 | 9.60 | 0.48 | EUR 3.8m | EUR 23k | Scout for highest eligible output |
| B | 1,350 | 6.75 | 0.45 | EUR 1.6m | EUR 18k | Scout for lower cost |
| C | 270 | 2.10 | 0.70 | EUR 1m | EUR 12k | Watch for more minutes |
| D | 1,620 | 9.00 | 0.50 | EUR 2-5m | Unknown | Check terms |

**Dashboard lead**

> B costs EUR 2.2m less upfront and EUR 5k less per week than A. B recorded 0.45 non-penalty expected goals per 90 minutes against A's 0.48. Check whether B would get similar service in your formation.

**Optional comparison**

Pin an own striker with 7.20 non-penalty expected goals in 1,800 minutes. Their rate is 0.36, so B recorded 0.09 more per 90. Pin a different player at 0.52 and B trails by 0.07. B remains a market lead in both cases. These differences describe past output.

**Change one constraint**

Lower the fee cap to EUR 2m. A moves to over budget, B stays eligible and D still needs a quote. Clear both caps and examine the wider market. Comparing a player never changes the peer group.

## Shared interface behavior

- **Dashboard** with budget controls, optional squad comparison, paired candidate cards and a detail drawer. The optional fee plot is deferred. List unknown fees separately. Show ranges as intervals. Avoid displaying a guessed midpoint as a quote.
- **Table** with sortable, filterable rows with pinned name and status, raw and calculated columns, units in headers, an optional pinned comparison row and a clear reason for every exclusion. Allow corrections to terms while preserving the imported value. No formula editing required.
- **Shared detail** showing source value, calculation, minutes, group size and caveats on demand. A user should be able to challenge any recommendation in two clicks.

See [analysis rules](../analysis/strikers.md) and [acceptance cases](../validation/plan.md).
