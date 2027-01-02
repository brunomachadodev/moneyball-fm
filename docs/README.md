# Moneyball spec library

**Start here** · [Milestones and next decisions](delivery/roadmap.md) · [Code and test map](architecture/code-map.md) · [Decision history](decisions.md) · [Release hold](delivery/release.md)

The app supports F8 market discovery without a squad, optional comparison and local project files. Toolkit pairs currently open in a synthetic preview only. Use the roadmap for current status. Older studies describe their own snapshots.

**Current preview** · [Project compatibility policy](architecture/project-format.md#personal-preview-policy) · [Memory and snapshot benchmarks](delivery/history-performance.md) · [Compressed projects and 40,000-row test](delivery/compressed-projects.md) · [Wide market discovery](delivery/wide-markets.md) · [M25 market history](delivery/m25.md) · [Track a player](product/windows-quick-start.md#track-a-player-across-exports) · [M23.1 interactive charts and budgets](delivery/m23-interactive.md) · [Windows walkthrough](product/windows-quick-start.md#test-a-fee-before-applying-it) · [M24 replacement planning](delivery/m24.md) · [Synthetic squad baseline](product/m24-squad-study.md). Retain several First Team players in format 2 or continue using existing format 1 projects.

**Design references** · [M22 opportunities](product/m22-opportunities.md) and [review](validation/m22-review.md) · [M23 chart contracts](product/m23-charts.md) and [review](validation/m23-review.md). The original PDFs are fixed studies. See M23.1 for the implemented routes and exceptions.

## Current operations and capture

| Question | Source of truth | Status |
|---|---|---|
| How do I check a CSV and receipt? | [Pair contract](architecture/m20a-pairs.md) · [M20a evidence](delivery/m20a.md) | Synthetic preview only. F8 remains available. |
| How can we automate FM27 capture? | [M15 feasibility](delivery/m15-exporter.md) · [View profiles](data/m15-profiles.md) · [Capture design](architecture/m15-capture.md) | Research and independent review complete, live verification pending |
| Is this export usable? | [M14 import quality](delivery/m14-imports.md) | Count mismatches, squad repair, offline reference checks and review |
| How do I install and resume my work? | [Windows quick start](product/windows-quick-start.md) | Desktop preview, shortcuts, offline files and updates |
| What changed for desktop delivery? | [M13 desktop evidence](delivery/m13-desktop.md) | Packaging, independent reviews and remaining manual checks |
| How can we simplify own-squad exports? | [Squad capture investigation](data/capture.md#repeatable-own-squad-export) | Deferred, add-on feasibility open |
| How are projects processed and saved? | [Local projects](architecture/local-projects.md) | Local-only confirmed, format proposed |
| How might we get data and what can we trust? | [FM27 evidence and capture](data/capture.md) | First capture verified |
| Can the exporter coexist with Heffem? | [Compatibility review](data/exporter.md) | Selected export verified |

## Delivery and release evidence

| Question | Source of truth | Status |
|---|---|---|
| What has the manager chosen? | [Decision history](decisions.md) | Confirmed |
| In what order should the MVP be delivered? | [Delivery roadmap](delivery/roadmap.md) | Progress, dependencies and future proposals |
| What can an engineer pick up next? | [Implementation backlog](delivery/backlog.md) | M0–M8 acceptance checks and remaining gates |
| What evidence is needed for release? | [Release record](delivery/release.md) | Gate status and paired trial worksheet |
| What passed on the candidate? | [M8 qualification](delivery/m8-evidence.md) | Browser, offline, privacy, keyboard and capacity evidence |
| Are we ready for implementation? | [Readiness review](delivery/checkpoint.md) | Historical checkpoint |
| What passed in M0? | [Foundation evidence](delivery/m0-evidence.md) | Build, privacy, offline shell and timing rehearsal |
| How was the LaLiga import checked? | [Market import evidence](delivery/m1-evidence.md) | Synthetic and private checks passed |
| How was ST01 verified? | [Analysis evidence](delivery/m2-evidence.md) | Synthetic cases and private reconciliation passed |
| Can an investigation resume offline? | [Project evidence](delivery/m3-evidence.md) | Synthetic and private round trips passed |
| Can I make and resume a decision from Discover? | [Discover evidence](delivery/m4-evidence.md) | Synthetic and private checks passed |
| Can I filter, select and reopen the same market? | [Explorer evidence](delivery/m5-evidence.md) | Private replay, capacity probe and independent review passed |
| Can I compare two leads or attach one incumbent? | [Comparison evidence](delivery/m6-evidence.md) | Private and constructed cases |
| Can I resume a filtered shortlist and compare dated terms? | [Recruitment evidence](delivery/m7-evidence.md) | Two-file checks and independent review passed |
| How did the interface change after M8? | [UX review and refinements](delivery/ux-refinement.md) | Initial specialist reviews, 13-screen design recheck and verification |
| How does the app scale? | [M12 performance study](delivery/m12-performance.md) | Real export, synthetic workloads and independent engineering review |

## Engineering and contracts

| Question | Source of truth | Status |
|---|---|---|
| Which technologies and boundaries support the MVP? | [Technical architecture](architecture/technical-design.md) | Original design and current implementation links |
| How were imports, calculations and file operations designed? | [Device data pipeline](architecture/data-pipeline.md) | Proposed execution and recovery rules |
| How will the implementation be checked? | [Engineering QA](validation/engineering-qa.md) | A1-A12 mapped, manual checks pending |
| What is essential for the first release and what can wait? | [MVP scope and priorities](product/mvp.md) | Proposed release boundary |
| How will we know the MVP is ready? | [MVP acceptance](validation/mvp-acceptance.md) | A1-A12, see release record for results |
| How are people, observations and decisions related? | [Domain model](data/domain-model.md) | Proposed entity boundaries and invariants |
| What does each exported column mean? | [Market input contract](data/market-contract.md) | 42 positions checked, semantics partly provisional |
| What must a portable file contain? | [Project JSON v1](architecture/project-format.md) | Implemented v1 contract |
| Which acceptance checks depend on the contract? | [Contract review](validation/contract-checks.md) | Original audit · see M3 for round trips |

## Recruitment method and source evidence

**Latest study** · [M21 research and next scouting actions](analysis/m21-method.md) · [LaLiga experiments](validation/m21-laliga.md). ST01 v0.2 remains provisional. Predictions and actual fees require follow-up.

| Question | Source of truth | Status |
|---|---|---|
| What did the first export contain? | [Player Search audit](validation/first-export.md) | Verified for 26 rows |
| Do exported rates match totals? | [Second export](validation/second-export.md) | One low-minute exception |
| Are shooting rates usable? | [LaLiga shooting audit](validation/laliga-shots.md) | 125 players, low-minute exceptions |
| Which columns go in the first view? | [ST01 striker view](data/striker-view.md) | All ten shooting fields captured |
| Which inputs are needed and what do they mean? | [Field dictionary](data/fields.md) | Proposed |
| How do we surface a useful lead? | [Striker analysis](analysis/strikers.md) | Proposed v0.2 |
| Does the method find bargains? | [M11 methodology audit](analysis/m11-audit.md) | Four specialist reviews, research and future validation |
| Which assumptions change the players we find? | [M11 sensitivity results](validation/m11-sensitivity.md) | Exposure, thresholds, alternatives, penalties and fee ranges |
| What changed the shortlist? | [125-player experiment](validation/st01-experiment.md) | Observed in one save |
| How will we test decisions and resolve unknowns? | [Validation plan](validation/plan.md) | Pending |

## Product and design studies

These are design references. For implemented interactions see the [workflow suites](architecture/code-map.md) and [UX review](delivery/ux-refinement.md).

| Question | Source of truth | Status |
|---|---|---|
| How does one investigation continue across two sessions? | [V3 connected journey](product/journey-v3.md) | Six static studies, proposed |
| Which v3 interactions have evidence and what remains untested? | [V3 interaction validation](validation/v3-interactions.md) | CSV checks and two independent reviews, prototype pending |
| Where does the full recruitment journey break down? | [Independent journey review](validation/journey-review.md) | Studies 01-16 reviewed, revisions proposed |
| What problem do we solve and where does scope end? | [Product definition](product/definition.md) | Confirmed direction, proposed scope |
| How does the dashboard work? | [Market discovery](product/market-discovery.md) | Second design, pending testing |
| How do first import, unrestricted search and player detail connect? | [Dashboard states](product/discovery-states.md) | Three static studies, pending testing |
| How do I investigate the market table? | [Market explorer](product/market-explorer.md) | Three static layouts, proposed |
| Which terms appear across the product? | [Interface language](product/interface-language.md) | Independent review applied, testing pending |
| How do filters, Financials and column changes work? | [Explorer interactions](product/explorer-interactions.md) | Three design studies with verified data |
| How was Explorer designed to be tested? | [Explorer walkthrough](validation/explorer-ux.md) | Dataset checked, UX untested |
| How do I compare players and terms? | [Player comparison](product/player-comparison.md) | Studies 11-13, proposed |
| How do we test comparison? | [Comparison walkthrough](validation/comparison-ux.md) | Figures checked, UX untested |
| How do I investigate saved players and record decisions? | [Shortlist and recruitment](product/recruitment.md) | Studies 14-16 and walkthrough, proposed |
| How will the dashboard be tested? | [UX and file tests](validation/discovery-ux.md) | Expected results, untested UI |
| What does a session feel like? | [Discovery and comparison](product/workflow.md) | Proposed |

## Maintaining the library

Confirmed means chosen by the manager. Proposed means open to revision. Verified means observed with a recorded sample and scope. Research alone does not verify behavior in a save.

For a new spec, give it a descriptive filename in the relevant folder. Include the question it answers, status, rules, a worked example or acceptance check, unresolved assumptions and links to its inputs. Add a row above. Keep external citations beside the claim. Keep prior decisions in the history and mark replacements explicitly.

For example, when adding a creator profile, reuse the field dictionary, put the new rules in analysis, and add cases to validation. The product definition should only change if the product scope changes.
