# M21 | Which strikers merit an enquiry?

1 January 2027 · Research and decision specification · [LaLiga experiments](../validation/m21-laliga.md) · [ST01 v0.2](strikers.md) · [M11 audit](m11-audit.md)

**Recommendation for methodology v2.** Retain the provisional scoring screen. Improve the evidence behind the next scouting action. The 125-player export can distinguish observed scoring opportunities, exposure and estimated fee fit. No future performances, accepted offers or complete costs were observed. The results below are proposals for product decisions. No scoring change, feature or release is authorized by this study.

## Decision for this save

Start with the manager's recruitment horizon. At a €25m transfer ceiling, 31 peers produce nine leads. Three estimates fit completely, three cross the cap and three are above it. The first enquiry depends on whether this is cover for the next season or a longer-term search. All monetary figures are illustrative transfer estimates in euros. Record numbers refer only to this frozen export.

| Brief | Enquiry | Why and what would change the decision |
|---|---|---|
| Immediate scoring opportunities at modest fees | Ask about 9 (B) and 14 (A) together | 9 has 0.47 over 1,534 minutes at €0.5–5.2m. 14 has 0.45 over 1,272 at €1.2–2.5m. Their ranges overlap. Obtain requested annual pay, guaranteed years, extras and availability. Ages 35 and 37 matter if the brief sets a horizon. |
| Improve the best observed rate inside €25m | First ask about 55 (C), then 61 | 55 records 0.54 over 1,560 minutes at €24–30m. 61 records 0.50 over 1,342 at €22–33m. Within displayed estimates only €24–25m and €22–25m respectively intersect the budget. These intersections convey no odds. A quote still needs a wage check. |
| Maximum age 30, full estimate inside €25m | Inspect 10 and verify service | At 24, 10 is the only main fit. Its 0.45 over 1,220 minutes is exactly the threshold. Do not impose this age condition by default. |
| Need more shots | Compare 46 against 9 | Both show 0.47. Record 46 has 3.46 shots/90 at 0.14 xG/shot and four free-kick shots. Record 9 has 2.17 at 0.22 and no free-kick shots. Verify the planned role and set pieces before paying more for volume. |
| Time to monitor | Revisit 45 after the next appearance and check how 52 is used | At 895 and 665 minutes they have 0.55 and 0.59. Both estimated fees fit €10m. 52 shows 3 (16) appearances. Review starting opportunities and match state. Do not infer the share of minutes as a substitute. |

The strongest immediate finding is about **what to verify next**. Increasing the cap from €10m to €25m adds a younger option but leaves the highest fully covered observed rate at 0.47. None of the nine main leads has either wage-demand endpoint. All three shorter-sample candidates above the bar have both. Hiding missing pay would therefore make the main list disappear. Keep missing pay visible and ask for terms.

## Five independent reviews and resolution

Each specialist received a separate brief. They reviewed the existing evidence and challenged the proposed method. The [new calculations](../validation/m21-laliga.md) use the original export. Five reviews of one population still constitute one population.

| Reviewer | Question challenged | Resolution for the next iteration |
|---|---|---|
| Football data scientist | Would rewarding chance quality and shot frequency improve the primary signal? | Preserve one scoring axis. Their product closely reproduces all-shot xG/90. Show both components to explain style. |
| Recruitment analyst | Can a lower estimate or a cap crossing establish value? | Show the budget intersection, the alternative already inside the cap and missing guarantees. Compare dated quotes on a common horizon. |
| Statistician | Should minutes automatically change the score? | Retain minutes as context. Pre-specify shrinkage challengers and compare on later observations. Avoid fitted confidence from this snapshot. |
| FM27 specialist | Are rates and penalty fields consistent across views? | Validate each field independently. Preserve the original label, total, displayed rate and conflict. Verify the low-minute cases, scope, penalties and repeated expiry labels in FM. |
| Product designer | Can a manager explain why the list changed? | Show the eligible denominator, exact cutoff where necessary, price status and one next action. Reveal the arithmetic on request. |

## Research and transfer limits

### Scoring opportunities and the role

[Anzer and Bauer's event and positional study](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2021.624475/full) shows how defender and goalkeeper positioning can distinguish shots from similar locations. [StatsBomb's recruitment workflow](https://blogarchive.statsbomb.com/articles/soccer/using-statsbomb-iq-for-player-recruitment-forwards/) starts with the contributions a forward is expected to make. Those examples support asking about service and role. The FM file cannot reconstruct individual shot locations, defensive pressure or runs that received no pass.

Use non-penalty expected goals per 90 minutes as the scoring-opportunity measure. It describes the value of shots the player took, incorporating service from teammates. It cannot isolate movement or forecast how the player will perform at Valencia. Keep chance creation as a separate question. The [M11 equal-weight creation experiment](../validation/m11-sensitivity.md) removed all €25m full fits. A different tactical brief deserves an explicit search.

### Exposure and regression

[Analytics FC's longitudinal forward analysis](https://analyticsfc.co.uk/blog/2025/02/11/are-some-players-consistently-good-finishers/) found more persistence in expected-goal production than finishing, with weaker persistence among movers. That is practitioner evidence from real football. [Bayesian mixed-model research](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2025.1504362/full) illustrates why structured player and contextual variation matters. Neither supplies a calibrated FM minutes minimum or a valid shrinkage weight.

Maintain 900 minutes as an editable exposure rule, 600 as the lower boundary for shorter samples and 20 peers as the automatic percentile safeguard. Keep fewer than 20 shots as a caution on shot measures. A hard shot floor would remove two leads here through the benchmark even though both have enough shots. A controlled 500 vs 2,000 minute example illustrates sensitivity. One snapshot cannot separate variation within a player from differences between players.

### Finishing

[Davis and Robberechts](https://arxiv.org/abs/2401.09940) describe how shot distributions and model bias can confound the interpretation of goals above expected. [Böttger and Vischer's 2026 discussion paper](https://www.wiwi.uni-muenster.de/io/en/en/research/downloads/DP-IO_03_2026) found some persistent differences across player-seasons alongside substantial variation. Treat this as working-paper evidence. There is no contradiction between persistent differences in a population and considerable uncertainty for one striker.

Show goals and signed all-shot xG overperformance separately. Record 55 has six goals and −3.37 overperformance. Investigate the shots, period and role. Avoid a rebound prediction or finishing penalty. Do not subtract non-penalty xG from all goals to measure finishing. Among 14 positive Pens entries the [prior diagnostic](../validation/m11-sensitivity.md) found five with no implied gap. No universal penalty adjustment is defensible.

### Price and market inefficiency

[Franceschi and colleagues' systematic review](https://onlinelibrary.wiley.com/doi/full/10.1111/joes.12552) distinguishes transaction prices from estimated valuations. [CIES research on paid transfers](https://football-observatory.com/IMG/sites/mr/mr53/en/) uses remaining contract duration, age, career and performance context. These are useful reasons to collect negotiating evidence. Importing a real-world pricing function or treating the FM interval as a probability distribution would exceed the evidence.

Compare only options compatible with the brief. One player has a clear displayed fee advantage at equal or greater output when their upper estimate is strictly below the other's lower estimate and their observed rate is at least as high. Record 9 meets both conditions against 46. Apply this test after hard constraints. Treat its result as a prompt to compare costs and roles. Keep the alternative available. Salary at the current club is separate from requested pay. A cheaper fee can lose its advantage on wages. Unavailable and missing prices remain distinct.

### FM27 and measurement

[Sports Interactive's FM27 data notes](https://www.footballmanager.com/fm27/features/fm27-2d-match-engine-game-editor-and-deeper-world-upgrades) identify increased precision for several per-90 measures, including non-penalty xG. [Its interface notes](https://www.footballmanager.com/fm27/features/fm27-clearer-interface-smoother-navigation) describe custom views and scaling. Neither establishes the precise rounding or visibility of the tested build. The [third-party exporter documentation](https://github.com/v1adicke/FM27-Exporter) describes multi-selection and current-page capture. Check the installed version, visible order and counts independently. A verified file pair cannot prove representativeness.

Follow the [source tests](../validation/m21-laliga.md) before deriving additional fields. Keep both displayed NP-xG and its rate in the compact view. Use the wider audit when investigating quality or wage evidence. Preserve missing values and mark calculated rates. Do not infer a contract opportunity from the two Expires headings. Native FM and Heffem still require separate live checks.

## Product proposal for M22

The [M22 connected studies](../product/m22-opportunities.md) explore these proposals. See the [review](../validation/m22-review.md) for the changes after inspection.

Use existing discovery and comparison surfaces. Keep the summary short and show one action per player. Detailed calculations can open from the evidence view. Preserve pure performance inputs, market-only use and a manager-controlled shortlist.

| Situation | Suggested wording | Guardrail |
|---|---|---|
| Default | “9 leads from 31 eligible · 125 imported” | Show the current exposure minimum and scoring threshold nearby. Separate shorter samples from manager decisions. |
| Fee fully fits | “Fee estimate fits · Ask about wages” | Show only if pay is unresolved. Never suggest an agreed deal. |
| Crossing | “€24–30m · Crosses €25m · Ask about fee” | Preserve the entire estimate. If the ceiling is below the low endpoint, say above budget. |
| Short sample | “895 of 900 minutes · Recheck after the next appearance” | Recheck output and peers. No guaranteed promotion. |
| Tied rates | “Same rate · More shots from lower-quality chances” | Show both rates, shots/90 and xG/shot. Suppress comparisons with missing or conflicting evidence. |
| Negative outcome gap | “Fewer goals than expected · Review shots” | State all-shot scope. No buy, rebound or regression-risk badge. |

Proposed acceptance probes before implementation sign-off:

1. Preview 900 → 895 minutes. Explain 31 → 32 peers, cutoff 0.450 → 0.455, 9 → 8 leads, 45 entering and 10 and 14 leaving. Cancel restores filters, comparison slots and original membership. At 1,250 minutes, 19 peers require a fixed floor.
2. Change €10m → €25m. Keep all 31 peers. Explain the extra full fit and unchanged best rate. At €25m distinguish three full fits from three crossings and three above. Never call all six affordable.
3. Compare 9 and 46. Ask the manager which takes more shots, which receives higher-value chances and what information is missing to decide. Test keyboard, touch and narrow layouts without relying on color or hover.
4. Ask who merits a quote, why 14 left when minutes changed, whether 45 must enter after five minutes and whether 55 is affordable. Record misunderstandings. These manager trials are pending.

## Validation plan before changing the score

[Brown's early-versus-late evaluation](https://arxiv.org/abs/0803.3697) motivates comparing simple baselines to shrinkage on held-out observations. Baseball batting proportions do not supply a binomial model for fractional xG per minute. The [time-ordered evaluation approach](https://otexts.com/fpp3/tscv.html) motivates keeping future observations out of tuning. The following is a proposed protocol, with no held-out results yet.

1. **Freeze the decision.** Before looking at later data register the same save, snapshot date, period, competitions, filter, intended role, inclusion policy, fee and wage constraints and observation horizon. Use the next 12 scheduled league fixtures as a proposed follow-up interval only if league-only scope is verified. Otherwise establish a fresh comparable baseline. The current export lacks that confirmation.
2. **Follow all candidates.** Retain the original 31 and all six 600–899 cases, including the three below threshold. Record non-matches, injury or non-selection when known, role and team changes and missingness by group. Verify identity manually with multiple fields. Never join by name alone. Keep new entrants separate.
3. **Isolate new minutes.** For matching cumulative windows calculate 90 × change in NP-xG / change in minutes. Never subtract displayed rates. Flag resets, corrections, scope changes, negative totals or zero exposure. Report rounded-total sensitivity of up to 0.01 on the difference. Use 450 additional minutes as a provisional evaluation minimum with 270 and all positive minutes as sensitivity checks. Show exclusion counts before error metrics.
4. **Compare forecasts fairly.** On the same matched original peers compare raw displayed rate, frozen median 0.39 and the predeclared 450, 900 and 1,800 minute adjustments from the experiment. Use equal-player mean absolute error in future NP-xG/90, paired error differences, median error and minutes-weighted sensitivity. For a fresh cohort recompute the training median and cutoff. Separate movers and role changes. Report shorter samples independently.
5. **Evaluate decisions separately.** Report later median rates for original leads and other peers, fraction clearing the original floor, later qualifying players missed and changes in the top group. Keep denominators visible. For finishing, compare later all-shot goals minus all-shot xG per 90 by original residual sign on matched scopes. Distinguish residual movement from a gain in goals. Evaluate a rebound claim against positive-gap and near-zero comparators with similar initial chance rates and minutes. If matching fails, report insufficient evidence.
6. **Test recruiting value.** Record dated fee requests, wage demands, guaranteed years, bonuses and failed enquiries for comparable options before choosing a signing. Report quote availability and errors against estimates separately from later football performance. Uncontacted players are unknown. One signing cannot establish market-wide mispricing or a causal upgrade.
7. **Decision gate.** Use the first follow-up for diagnosis. Freeze any chosen alternative before a second untouched interval. Retain ST01 if the alternative fails to beat both simple baselines on player-weighted error, reverses under exposure sensitivity, worsens lead separation or relies on unexplained attrition. Even a pass merits review in other saves before a general claim. Do not tune and certify on the same 31.

## Disposition

Carry forward explanations of exposure, threshold changes, shot profiles and fee enquiries. Defer automatic shrinkage, confidence percentages, outcome bonuses, a unified value score, age penalties, contract labels and team corrections. Keep the [release gates](../delivery/release.md) and [project format](../architecture/project-format.md) unchanged.
