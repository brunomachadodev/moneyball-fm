# M22 | Recruitment opportunities in Discover

1 January 2027 · Connected desktop design study · [Review and acceptance probes](../validation/m22-review.md) · [Method](../analysis/m21-method.md) · [Reference arithmetic](../validation/m21-laliga.md)

See [M23.1 implementation and evidence](../delivery/m23-interactive.md) for current behavior and the differences from this design study.

## Manager decision

Who should I call first, what do I need to check and would a different budget change that answer? The five views explain an existing discovery result. They share one investigation. They introduce no new score, permanent navigation destination or automatic shortlist decision.

Keep the [v3 visual direction](journey-v3.md). Use a warm canvas, pine actions, amber qualifications, one question, one evidence panel and one next step. The two-player view uses two equal cards. Keep the [metric definition](interface-language.md) above every result. The footer route and page numbers are for the study. Existing project tools, Explorer, Shortlist and scope controls remain part of the application. No implementation is included.

## One consistent investigation

Valencia, LaLiga, central strikers. The [original 125 records](../validation/st01-experiment.md) have no own-club rows. No squad, age limit, wage cap, corrections or quotes. Transfer cap €25m, crossing estimates included for review. Match period and competition coverage unconfirmed throughout. All player references below are one-based identifiers within this export. Named artifacts stay outside Git.

The eligibility minimum is 900 minutes. Of 31 eligible, nine reach 0.45 expected goals per 90 minutes excluding penalties. Keep both ties. Retain that reference cohort throughout all five screens. A separate group covers 600–899 minutes. Reuse [ST01](../analysis/strikers.md) and the existing price and eligibility checks. Never award additional points for the explanatory fields.

The five local tabs allow jumps in either direction. The primary footer buttons connect 01 → 02 → 03 → 04 → 05 → 01. Secondary routes connect 01 → 05, 02 ↔ 04 and 05 → 02. This lets a manager check a fee, investigate role fit and return directly to the enquiry. The PDF is a fixed-state walkthrough. Only these links work. It cannot change a budget, contact a club or save a project.

## 01 · Fee fits

**Which leads could I pursue within the fee cap?** Include the entire main-lead estimate when its high endpoint is at most the cap. Show 9, 14 and 10. Display 9 first at 0.47, then the two 0.45 ties by lower upper fee. The tie order is for scanning only. Explain that the other six divide between three price checks and three above the cap. Ask for wages for every full fit. An estimate inside the cap says nothing conclusive about availability or total acquisition cost.

## 02 · Price checks

**Whose asking price could change the decision?** For low ≤ cap < high, show the full range and its intersection with the budget. Order by descending observed rate. Record 55 at 0.54 overlaps from €24m to €25m. Record 61 at 0.50 overlaps from €22m to €25m. Record 46 at 0.47 overlaps from €18.5m to €25m. Lead with 55 for the stated scoring brief. The overlap is a negotiating question, never an estimated probability or a quote. All three have unknown demands.

Offer the comparison shortcut for 46 because its primary rate equals 9's. The comparison is an illustration of differing shot profiles, with no asserted role equivalence. Do not displace the [v3](journey-v3.md) comparison of 9 and 55 or a manager's existing slots.

## 03 · Emerging players

**Which smaller samples deserve another look?** “Emerging” refers to evidence still accumulating. There is no age rule or claim of improvement. Show 45, 52 and 35 separately from the nine. The study leads with 45 because the next appearance could reach the minimum. It then highlights 52 for the strongest observed rate and 35 at the cutoff. This proposed editorial order is specific to the example.

Show minutes, exact shortfall, observed rate, transfer range, explicit cap status and estimated annual wage demand. Progress encodes minutes alone. On a later import check actual output and recompute the benchmark. A player reaching 900 can fall below the recalculated threshold. Review starts and game state for 52 before interpreting 3 (16) appearances. No automatic tracking, reminders or Watch decision.

## 04 · Shot profiles

**Would the two players serve the same purpose?** Compare 9 and 46 at 0.47. Their actual goals per 90 differ. Show all-shot volume and chance quality in separate rows. Use matching zero-based scales within each row across both players, 0–4 shots per 90 and 0–0.30 expected goals per shot for this illustration. Keep printed values and totals. A future layout must expand the shared scale when necessary. Never compare bar lengths across different units.

Use the four free-kick shots versus zero to ask about set pieces. Do not infer the source of all chances or equate chance quality with finishing. If these fields are missing in a compact view, omit the unsupported prompt. Preserve the original comparison and return focus to the caller on exit.

## 05 · Budget scenarios

**What does increasing the fee cap change?** Each row partitions the same nine by full fit, crossing and above. Show the best observed rate among full fits and the associated player. At €28m the fourth fit ties the existing best. At €30m the fifth raises the best from 0.47 to 0.54. At €33m the sixth adds choice without raising that maximum. Use common zero-based bars with labels. The €25m current row remains highlighted. These five caps are explanatory examples, not optimization results.

Changing a scenario must never commit a filter, quote or shortlist edit. Future implementation should route any deliberate budget change through the existing filter preview and confirmation. Include all co-leaders in a tie. If there are no fits show an unavailable maximum and the reason. Use separate counts for unpriced and unavailable leads where present. An inactive cap must never imply that every fee fits.

## Boundaries for future implementation

- Reuse the current peer group and avoid duplicate ranking logic. Show the applied constraints and distinguish all leads from the visible subset. A wage ceiling or age filter can change the actionable alternatives without redefining the scoring benchmark.
- With fewer than 20 peers and no manual threshold, prompt for a fixed floor before suggesting leads. With no known fee, request an estimate. With no shorter samples, explain the range checked. Never fill an empty view by silently relaxing the brief.
- Keep scope, applied filters, shortlist, player selections and unsaved notes intact on navigation. Existing terms should show their dated source separately from export estimates. No inferred action should overwrite a manager decision.
- Use keyboard-reachable tabs, visible focus and a textual alternative to every bar. At narrow widths stack label/value pairs while preserving units and warnings. Do not depend on hovering or color. These are proposed acceptance conditions pending interaction testing.

## Connected chart walkthrough

[M23](m23-charts.md) pairs each study with a chart in a separate walkthrough. Return to the originating study with the same cohort, fee cap and player context.
