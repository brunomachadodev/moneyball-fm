# Second Player Search export | 2026-12-29 11:55:15 local

FM 27.2.1.2536568, Heffem 2.1.6, FM27 Exporter 1.1.0. English headers, EUR, annual WD when populated. Season and competition scope unconfirmed. No squad data required.

## Observed

- 26 selected from 10,000 displayed. All 21 headers and 546 data cells match across CSV, HTML and pipe-delimited RTF after decoding and removing padding. All shared columns match the [previous sample](first-export.md) in order. The log checked 22 headings and wrote 21. Verify visible headers in game before assuming alignment.
- New headers include Minutes, Goals, Goals per 90 minutes, NP-xG/90, NP-xG, xG/90, xG-OP, xA, xA/90, Pens and Apps. Ignore Personality. No shot volume, division, contract expiry or current wage in this sample.
- Four rows have zero minutes, seven have 1-899, and 15 meet 900. The 600-minute cutoff retains the same 15. At 1,200 minutes 12 remain. This selection spans clubs from multiple leagues and cannot provide a league benchmark.
- For positive minutes compare 90 times the displayed total divided by minutes to the exported rate within half a hundredth. Goals match 22/22. NP-xG and xA each match 21/22. All three match for all 15 at 900+ minutes.
- One 52-minute row reports NP-xG 0.47 and xA 0.21 but both rates read 0.00. Derived rates are approximately 0.81 and 0.36. Cause unknown. Preserve original and derived values separately, mark discrepancies for review, and treat zero-minute rates as unavailable.
- Thirteen rows have positive Pens but only four have different displayed xG/90 and NP-xG/90. Verify scope and definitions before inferring penalty contribution. Do not reconstruct NP-xG from Pens.

## Next test

Check the 52-minute row against the game and compare five records including penalty takers. For one league and consistent period, add total shots, shots per 90, xG per shot and shots on target percentage where available. Keep Minutes and both NP-xG fields. Confirm the competition scope against a player with cup minutes. Test a selection requiring scrolling. See [ST01](../data/striker-view.md).
