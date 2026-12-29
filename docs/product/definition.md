# Product definition

**Direction confirmed** in [D01-D07](../decisions.md). The release boundaries and success measures below are proposals.

## The job

When I explore the transfer market in one of my FM27 saves, I want to turn a list of player performances and costs into a few names worth investigating, so I can spend my scouting time on plausible bargains without maintaining spreadsheet formulas.

The user is the manager of this save. The session starts with curiosity about a market and ends with an informed next action in FM. A stronger starter can coexist with a good market opportunity, for example a cheap backup.

## What counts as value?

A player is interesting when comparable players offer less relevant performance at a similar cost, or similar performance costs more elsewhere. Show the alternatives and actual price differences. A strong player with unknown terms is a lead to investigate. Calling someone a proven bargain would require more evidence than a snapshot provides.

Performance comes exclusively from match statistics. Position and competition define comparability. Fees, wages and contract context inform affordability. Identity and age help identify players and can support manual filters. None of these biographical or financial fields increase a football performance rating. Manager notes stay separate from analytics.

## Proposed first usable version

See the [MVP scope](mvp.md) for priorities and deferrals and [acceptance criteria](../validation/mvp-acceptance.md) for the release decision.

| Capability | The manager can... | Boundary |
|---|---|---|
| Review one market snapshot | Check coverage, units, missing fields and exclusions before trusting results | One save, period and comparable group per search |
| Discover | See the strongest output and credible lower-cost alternatives, even without a budget | One performance profile initially |
| Investigate | Move between dashboard and sortable table with the same filters and evidence | Explanations on demand, no formula upkeep |
| Compare | Add one own player, inspect differences, then remove them without losing work | No squad-wide analysis required |
| Decide | Keep a shortlist with reasons, watch cases and terms to check for this save | Manual follow-up in FM |

The first profile proposed for testing is a central striker who gets good scoring chances. It has an intelligible outcome and a small input set. The [first dashboard](market-discovery.md) uses the 125-player experiment.

## What stays outside the first version

No attribute-based scouting, hidden ability lookup or potential forecasts. Leave live game connections, automated bids, all-position ratings, league-strength adjustments, tactical simulations, account systems and multi-season trends for separate decisions. All processing stays on the device. See the [local project specification](../architecture/local-projects.md) for the proposed JSON workflow.

## How to judge success

Run the same search with the current spreadsheet and the proposed workflow. Include data preparation in the time. Record time to first credible lead, total time to a reasoned shortlist, unexplained exclusions and manual formula edits. Repeat on a second snapshot.

The test succeeds if the manager can reach a justified decision faster, explain the price and performance trade-off, identify the main uncertainty and revisit the shortlist without repairing formulas. A decision to scout nobody counts when the evidence is weak. See the [test cases](../validation/plan.md).
