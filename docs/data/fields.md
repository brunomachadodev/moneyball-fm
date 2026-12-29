# Field dictionary

See the [domain model](domain-model.md) for ownership and the [market input contract](market-contract.md) for observed source positions and normalization.

Logical fields for [capture](capture.md). See [observed headers](../validation/first-export.md) for the initial selection. See the [rate checks](../validation/second-export.md) for match statistics.

**Minimum for discovery**. Identify a player and record position, competition and period from the row or snapshot. Mark unknown match scope explicitly and allow only provisional within-export analysis until confirmed. Require minutes and a verified performance measure for ranking. A market with no price evidence can show performance only. A cost comparison needs comparable prices. Own-player data is optional.

| Purpose | Fields | Handling |
|---|---|---|
| Identify | Name, club, position, age, league, season, snapshot date | Prefer a stable player ID if present. Flag ambiguous matches. Do not merge on name alone. |
| Rank | Minutes, total non-penalty xG or verified NP-xG per 90 | Confirm totals versus rates, period and penalty treatment. Positive minutes required. |
| Explain | Shots/90, xG/shot, goals, total xG, shots on target %, optional non-penalty goals and shots | Inspect volume, chance quality and recent outcomes. Label penalty-inclusive measures. |
| Check cost | Transfer value low/high, current wage, pay period, currency, contract expiry, transfer status | Keep estimates separate from asking fee and expected wage demands. Accept missing values. |
| Decide | Optional own player, optional caps, reported terms, notes, disposition | Manager inputs. Preserve date and source of each quote. |

Test localized decimals and thousands separators, abbreviated millions, weekly versus annual wages, unknown markers, genuine zeros and repeated exports. Annualize weekly wages by multiplying by 52. Divide annual pay by 52 only for weekly display. Never mix currencies without a known conversion. Treat a free agent's fee as zero only if confirmed, and flag signing costs.

## Interpretation checks

- A blank, a dash and an actual zero must be distinguished using the game view. Unknown terms must never produce a free transfer.
- Record each price as an estimate or quote, with lower and upper bounds when supplied. Never use a midpoint to assert affordability.
- Tag own-player rows as comparison data. If the player also appears in the search, exclude the manager's own club from recruitment targets consistently before analysis. Pinning a player never adds another peer.
- Verify the meaning of every imported rate against a known total and minutes where possible. For example, 6.75 NP-xG over 1,350 minutes equals 0.45 per 90. Applying the conversion again would corrupt the comparison.

See [striker analysis](../analysis/strikers.md) for use of these fields.
