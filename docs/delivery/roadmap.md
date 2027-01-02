# Delivery roadmap

**Engineering plan. M0 through M7 complete.** The [MVP](../product/mvp.md) owns scope, the [technical design](../architecture/technical-design.md) owns technology and [A1-A12](../validation/mvp-acceptance.md) own release acceptance. This plan sequences that work. It does not authorize implementation. No start dates or effort estimates are assumed.

**Release held.** Complete the physical M8.1, manual M8.2 and paired M8.4 checks in the [implementation backlog](backlog.md). Each backlog ID is a unit of work. The milestone numbers identify outcomes. They do not require all work to run serially.

## Progress after the MVP build

Use the [decision history](../decisions.md) for rationale and the [code map](../architecture/code-map.md) for current implementation. Each row records the latest demonstrated boundary. Toolkit owns M16–M19b in its own docs/delivery/roadmap.md. Its revisions below are references only.

| Step | Outcome and evidence | Remaining decision or check |
|---|---|---|
| M9–M10 | [Independent UX reviews and refinement](ux-refinement.md) completed | Repeat manager checks on the current candidate |
| M11 | [Methodology audit](../analysis/m11-audit.md) and [sensitivity analysis](../validation/m11-sensitivity.md) completed | Retain provisional ST01. Future performance and deal prices unverified |
| M12 | [Performance work](m12-performance.md) completed within tested limits | Require new measurements before expanding limits |
| M13 | [Windows preview](m13-desktop.md) and [daily workflow](../product/windows-quick-start.md) delivered | Manual desktop qualification remains |
| M14 | [Count and squad safeguards](m14-imports.md) implemented | Corrected live First Team sample pending |
| M15 | [Exporter feasibility](m15-exporter.md) reviewed | Continue using F8 for real data |
| M16–M17.1 | Toolkit added First Team, Studio setup and UX changes through c48b724 | M18 must qualify native and Heffem separately |
| M18 | Pending in-game matrix in Toolkit | Manager session required |
| M19a | Toolkit synthetic capture and receipt checks passed, replay refactored in c11103b | M19b conditional on observed F8 limitations |
| M20a | [Synthetic paired preview](m20a.md) implemented and tested | M20b needs qualified live producer, scope review and explicit publication |
| Structural checkpoint | [Code map and regression evidence](../architecture/code-map.md) completed | Keep this register and the corresponding Toolkit status aligned |
| M21 | [Five-specialist research](../analysis/m21-method.md) and [LaLiga experiments](../validation/m21-laliga.md) completed | Keep ST01 provisional. Manager comprehension, future performance and negotiation evidence pending |
| M22 | [Five connected opportunity studies](../product/m22-opportunities.md) and [two independent reviews](../validation/m22-review.md) completed | Selected flows implemented in M23.1. Standalone layouts and manager walkthrough pending |
| M23 | [Five linked market charts](../product/m23-charts.md) and [independent reviews](../validation/m23-review.md) completed | Five visualizations implemented in M23.1. Manager comprehension and assistive technology checks pending |
| M23.1 | [Interactive preview](m23-interactive.md) shipped locally at fa91e76. Five charts, temporary comparison, budget preview and Windows smoke checks | Manager trials, live coverage and release qualification remain open |
| M24 | [Retained squad and replacement plan](m24.md) implemented at 5f57598. Format 1 preserved. Multiple players use format 2 | Real comparable First Team capture and manager validation pending |
| M25 | [Historical snapshots and player development](m25.md) implemented with verified manual links and format 3 | Second comparable same-save export and manager verification pending |
| M25 follow-up | [Wide markets](wide-markets.md) · 10,000-row discovery, club-aware identity, separate division benchmarks and combined Explorer | Capture completeness and club location checks remain manual |
| M25 persistence | [Automatic compression](compressed-projects.md) · 10,000 active plus three simulated 10,000-row windows restored offline | Real longitudinal exports and Windows large-file trial pending |
| M25 performance | [Retained memory and history operations](history-performance.md) · cell sharing and incremental capacity checks | Measure peak process memory and full-size Windows use on target devices |

## Proposed work after M25

These are planning options. Milestone numbers do not authorize implementation. Use M21 through M25 as the evidence and design baselines for further exploration. The live qualification track remains open independently.

| Step | Intended outcome | Entry evidence or decision |
|---|---|---|
| Proposed cleanup | Use one current project schema across discovery, squad and history | [Personal preview policy](../architecture/project-format.md#personal-preview-policy) · update readers, writers, practice files and round-trip tests together |
| M26 | Research other positions | Establish role-specific evidence and exclusions before ranking |
| M27 | Full UX review | Revisit actual workflows, keyboard access and visual consistency across new work |

## Delivery map

The prerequisite column names the milestones whose outputs must be complete to close that milestone. An independent item can start earlier when its own listed dependencies are complete. A milestone closes only when all its items and its demonstration below pass.

| Milestone | Prerequisites for closure | Required demonstration | Status |
|---|---|---|---|
| [M0](backlog.md#m0-foundation) Foundation | None | From a clean checkout, reproduce the build and checks, provision locally and relaunch the empty app offline. | [Done](m0-evidence.md) |
| [M1](backlog.md#m1-import) Import | M0 | Import the 125-row market, inspect its source and reject the incomplete squad file as a replacement without losing the market. | [Done](m1-evidence.md) |
| [M2](backlog.md#m2-analysis) Analysis | M1 | Reproduce the 31-player reference group, nine leads, six budget results and filter reversals independently of screen layout. | [Done](m2-evidence.md) |
| [M3](backlog.md#m3-project-files) Project files | M2 | After M2.5, repeat the M3.5 synthetic demonstration on the private reference export. Apply one note, save and close. Reopen offline without the CSV. Prove that a canceled or late operation cannot lose newer work. | [Done](m3-evidence.md) |
| [M4](backlog.md#m4-discover) Discover | M3 | Starting with no squad or budget, explain a featured lead, inspect evidence, record a decision and resume it from a local file. | [Done](m4-evidence.md) |
| [M5](backlog.md#m5-explorer) Explorer | M4 | Reconcile dashboard and table results, change the rule, select across pages and reopen with the correct sort and slots. | [Done · 17b11a8](m5-evidence.md) |
| [M6](backlog.md#m6-comparison) Comparison | M5 | Compare B and C, temporarily substitute an incumbent, recover from missing data and return to the same pair and calling view. | [Done · 73c613b](m6-evidence.md) |
| [M7](backlog.md#m7-recruitment) Recruitment | M6 | Return to the shortlist, update C alone, preserve B and verify both project copies. Repeat the shorter one-player path. | [Done · 34efc61](m7-evidence.md) |
| [M8](backlog.md#m8-release-qualification) Release qualification | M7 | Produce the [release record](release.md) for one candidate build with every acceptance check passed and separate offline, privacy and capacity evidence. | [Hold · 6cc5963](m8-evidence.md) |

## How to schedule the work

1. **Prove the portable investigation before broad UI work.** M0 provisions an offline shell. M1 and M2 establish evidence and calculations. M3 adds a minimal accessible player inspection and note path to exercise real production file operations. Use the same actions and editor in M4 and M7. Never build a separate disposable save system.
2. **Deliver the shortest useful workflow first.** M4 adds a bookmark, one named review and a single-player decision directly from the drawer. The manager can already decline every candidate. Record early friction here. This is a demonstration, not MVP release.
3. **Split after M4.** One stream builds M5 and M6. Another can start the M7 shortlist and individual quote work. Only the named pair handoff and complete two-session test require M6. If working alone, prioritize the single-player return visit before polishing comparison. Keep one shared domain and file contract across both streams.
4. **Start measurement early.** Rehearse the spreadsheet timing protocol in M0. Collect both real paired baselines for M8.4. Run file and worker memory probes by M3 and table measurements by M5. Test keyboard interaction, focus, errors and data isolation as each screen arrives. M8 repeats them together on the release candidate.
5. **Protect scope.** Use the [MVP deferrals](../product/mvp.md) when extra features compete for time. A measured bottleneck may justify a new decision. Synthetic 10,000-row tests do not add a 10,000-row support promise.

## Working agreement

- **Start an item** when implementation is authorized, its direct dependencies have evidence and its acceptance example is understood. Resolve a conflict in the owning spec before relying on a different rule. M3.5 can finish on synthetic data and unblock M4.1 while M1.5, M2.5 and the M3 private rerun are pending. Those private checks remain necessary to close the corresponding milestones and release. Use invented fixtures for shared development.
- **Complete an item** when its stated result and relevant failure paths are demonstrated, regression checks and the production build pass, and changed behavior is reflected in its owning spec. Check keyboard and focus for UI changes, local processing for file changes, and prior-file compatibility for persisted changes. Attach a short evidence reference using the [release record conventions](release.md). Do not close an item based on a mockup, implementation alone or skipped checks.
- **Complete a milestone** when its prerequisite milestones, items and demonstration have recorded passing evidence. Update the status table with the build and evidence reference. If a dependency regresses, reopen affected items and demonstrations. Passing an early component test does not close a later end-to-end gate.
- **Track work** by stable item ID. Record Pending, In progress, Blocked or Done alongside the relevant evidence. A blocked item needs a reason, next experiment and affected successors. Never mark a blocked or unrun check passed. Keep private evidence outside Git.
- **Release only** under the [release decision](release.md). The second comparable export and manager's timed runs are real dependencies for that decision. Their absence does not block earlier synthetic work.
