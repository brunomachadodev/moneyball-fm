# LaLiga shooting audit | 2026-12-29 14:42:00 local

FM 27.2.1.2536568, Heffem 2.1.6 and FM27 Exporter 1.1.0. English headers, annual EUR display. No squad rows required. Season and match competition scope remain unconfirmed.

## Capture

The Player Search log reports all 125 rows read over four steps in 1.9 seconds. All 42 headings and 5,250 data cells agree across CSV, HTML and pipe-delimited text after decoding and trimming padding. The previous 60 player-club pairs from 14:35:08 remain identical across the 32 shared columns. There are 65 additions. Filter changes cannot be inferred from the file.

All 125 names are distinct, with ST (C) eligibility and LaLiga division. There are 19 clubs and Valencia is absent. Counts reaching 1, 600, 900 and 1,200 minutes are 82, 37, 31 and 20 respectively. Division identifies club context only.

## Ten new headers

- Shots and ShT are total shots and shots on target. For all rows, goals <= ShT <= Shots.
- Conv % matches goals / Shots and Shot % matches ShT / Shots to the nearest percentage point across all 76 players with shots. Treat zero denominators as unavailable.
- xG/shot agrees with (Goals minus xG-OP) / Shots within 0.005 for all 76. This checks arithmetic without establishing the penalty convention.
- Shot/90 and ShT/90 match 90 times the total divided by minutes within 0.005 for all 63 players with at least 90 minutes. Among the 82 with positive minutes, eight Shot/90 and seven ShT/90 values disagree. Eight NP-xG/90 values also disagree.
- Shots From Outside The Box Per 90 minutes, Goals From Outside The Box and Free Kick Shots are populated. Their definitions need an in-game check.

## Implications

Eight players with shots and 22-66 minutes show zero Shot/90. Five with shots at 76-84 minutes have valid rates. No universal 90-minute cutoff. Preserve displayed rates, flag mismatches and label any recalculations separately. All 31 at 900+ minutes pass the tested rate checks.

Two columns share the header Expires (positions 23 and 38, counting from one). Preserve both by position until matched to their FM column tooltips. Verify the competition scope and spot-check five rows, including a cup player and a low-minute discrepancy, before using league percentiles. See [ST01](../data/striker-view.md).
