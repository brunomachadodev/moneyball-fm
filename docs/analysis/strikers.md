# Finding scoring threats at a reasonable price

Hypothesis for a first discovery profile. Test with the [worked example](../product/workflow.md) and [field dictionary](../data/fields.md). This profile measures the chances a striker gets. It cannot establish finishing talent or predict output after a transfer.

## Define the market

1. Compare central strikers in the same league, season and competition scope. Flag mixed-position appearances. Show the size and limits of the imported pool.
2. Start with 900 minutes for ranked players and a separate watch group below that. This is a convenient ten-match threshold, not statistical proof. Repeat at 600 and 1,200 minutes and inspect changes. Show minutes and shots alongside rates.
3. Compute NP-xG/90 as total NP-xG times 90 divided by minutes. Use a supplied rate directly if verified. Rank by this one measure for this one need. Shots/90 and xG/shot explain the result and overlap with it, so adding weights for both would reward similar evidence repeatedly. Avoid reading a short conversion streak as sustainable finishing ability.
4. For a broad sample, consider showing the percentage of comparable players below the selected player, with half credit for ties. Exclude the selected player from their own comparison. Freeze peers before price filters. For small samples use raw rates only. The minimum peer count remains open.

## Find value without a starter

- Check fee and wage separately against any supplied limits. A lower bound above either applicable cap means over budget. A range crossing a cap or missing terms means verify. A current wage or estimated value is provisional even when it looks affordable. No caps means no budget exclusion.
- Among candidates with comparable quoted terms, flag alternatives that match or beat another player's output while costing no more in both fee and wages, with at least one strict improvement. Retain all rows in the table. Never combine different units into a single price.
- From the remaining options show the output leader and the cheaper trade-offs with explicit gaps. A rock-bottom fee alone cannot establish value. If only estimates exist, show provisional comparisons separately. If prices are missing, surface performance leads to price-check. Never force a winner.
- For example, a player at 0.40 NP-xG/90, EUR 2m and EUR 20k/week is less attractive on all three measures than B at 0.45, EUR 1.6m and EUR 18k/week. A at 0.48, EUR 3.8m and EUR 23k/week offers more output at a higher cost. Show A and B together.

## Optional comparison

Subtract the own player's rate from the candidate's rate. Keep market order and eligibility unchanged. If periods, roles or leagues differ, flag context and suppress an upgrade conclusion. With insufficient minutes show a sample warning. Do not compare the own player's historical purchase fee to a new quote as if both were current.

Recheck the result in FM. Service quality, team dominance, substitute usage and tactical responsibilities affect output. A tiny difference can be noise. No automatic signing verdict, cross-league conversion or claim of proven market mispricing.

[StatsBomb's player analysis guide](https://blogarchive.statsbomb.com/articles/soccer/a-beginners-guide-to-analyzing-players-using-stats/) motivates expected goals and sample checks. Its [forward recruitment walkthrough](https://blogarchive.statsbomb.com/articles/soccer/using-statsbomb-iq-for-player-recruitment-forwards/) explains how a tactical brief changes the metrics and peer group. These real-football methods are hypotheses for FM27. Their predictive power in the game still needs testing.
