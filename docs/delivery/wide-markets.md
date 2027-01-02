# Wide markets | 1 January 2027

[User guide](../product/windows-quick-start.md#explore-a-wide-market) · [Code map](../architecture/code-map.md) · [History boundary](m25.md)

## Identity and reopening

Group unresolved named rows by NFC, trimmed, case-folded and whitespace-normalized name and known club. Use a structured pair to prevent concatenation collisions. Assign separate local IDs to independent observations. A missing club never joins another row and remains outside rankings. An unnamed record stays unresolved. A repeated pair remains inspectable in a collapsed review queue. Separate or choose a representative explicitly. Never sum records.

On opening older projects, apply this rule only to previously unresolved active market rows. Report new IDs and mark the session dirty. Preserve prior representative and duplicate choices, squad rows and historical links. No schema upgrade. Name and club cannot establish identity across dates.

## Discovery

For multiple groups, a null division filter opens the directory. Use the original exact division label and split labels seen at several club locations using Based In. Preserve original cells. Location is a proxy. It can split cross-border leagues and cannot distinguish two same-named competitions in the same country. Without Based In, only the label is available. Missing divisions remain inspectable.

Apply the same 900-minute default, position and ownership checks inside each group. Estimate medians and top-quarter thresholds per group before price restrictions. Require 20 peers for automatic thresholds. A user-specified fixed minimum applies directly, including in smaller groups. Pool matching rows for browsing only. Do not show a pooled median, shared percentile for different groups, league strength adjustments or cross-league featured picks. Choose one group for charts. The directory shows eight groups at a time, ordered by visible matches, eligible count, row count and name. Directory search never changes the applied market. Explorer searches names, clubs, division labels and locations.

## Offline evidence

Observed on English F8 CSVs supplied 1 January 2027. Build and actual competition scope unverified. The replay simulated the manager confirming own club absent, with no budget. Counts describe this export only.

- 10,000 rows, 42 columns, 3,918 known club labels, 620 distinct reported division labels and 136 locations. Splitting shared labels produced 648 groups. A label-only trial returned 192 leads and incorrectly grouped clubs from four locations under Super League. Location-aware run returned 157 matches in 22 groups with at least 20 eligible peers. 3,162 eligible overall. No manual identity review.
- 116 name-only groups affected 250 rows. All 19 repeated name and club pairs used missing clubs. Reconstructed the old unresolved state locally and reopened it. All 250 independent IDs were issued and the same 157 matches returned.
- 2,247 rows lacked division and 2,135 lacked club, with overlap. Scoring checks found 5,199 usable rates, 4,614 zero-minute rows and 187 conflicts. No rates imputed. At the display ceiling, actual search completeness is unknown.
- Switched into one division and back, downloaded a 49,980,976-byte project and reopened offline in Chromium. All 10,000 IDs and the combined Explorer count survived. The 64 MiB project cap still applies. A second such market could exceed the original plain format limit. See [compressed projects](compressed-projects.md) for the later round trip.
- Separate Serie A file retained single-division discovery, 234 rows, 27 eligible and eight leads. Original 125-row replay retained 74 usable, 31 eligible and nine leads with the incomplete 29-row squad.
- Both type checks, production build, 70 unit and 66 Chromium tests passed, including 360px and axe on the directory. Windows packaging smoke passed and the incomplete package was rejected as expected. ZIP integrity and asset equality passed. Large-file workflow tested in Chromium. Unsigned Windows packages built without installation. Private files remain outside Git.
