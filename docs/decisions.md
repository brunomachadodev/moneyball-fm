# Decision history

Read entries chronologically. D05 applied during design. Later implementation decisions supersede early open questions. See the [roadmap](delivery/roadmap.md) and [current architecture](architecture/code-map.md).

## 2026-12-29 | Product direction | Confirmed by the manager

| ID | Choice | Consequence |
|---|---|---|
| D01 | Pure Moneyball | Evaluate football performance through observed match statistics. Exclude attributes, star ratings, reputation, current ability, potential ability and proxies derived from them. |
| D02 | Market discovery first | A market sample alone must produce useful leads. A vacancy, named starter or full squad import is never required. |
| D03 | Optional own-player comparison | Let the manager bring in an existing player for context. Keep the original market and its rankings intact. |
| D04 | Personal saves first | Optimize for one manager's workflow. Keep saves distinct. Defer accounts, collaboration and public distribution. |
| D05 | Design before implementation | Build a linked specification library now. No application code in this phase. |

These choices supersede the initial concept's mandatory starter and upgrade-only shortlist. The original research informs the [proposed scope](product/definition.md). Position, minimum minutes, cost thresholds, supported file types and technical architecture were open at this stage.

## 2026-12-29 | Local processing and dashboard direction

| ID | Decision | Status |
|---|---|---|
| D06 | All project data, analysis and file processing stay on the user's device. No application backend. The manager can export and reopen a portable local project. | Confirmed. Supersedes the earlier open question about processing location. |
| D07 | Make the first dashboard calmer and give the candidates more space. | Confirmed design preference. The two-card layout and drawer are proposed responses, pending a usability test. |

The [local file proposal](architecture/local-projects.md) uses readable versioned JSON with fingerprints for change detection. Serialization details, hashing algorithm and recovery policy are proposals. The [dashboard](product/market-discovery.md) records the independent UX critique and the resulting design choices. At that stage the implementation stack was open. See the later technical recommendation.

## Dashboard states | Proposed design decisions

The [three-state study](product/discovery-states.md) extends D07. Start with a local CSV or saved project. Keep unrestricted discovery to two explained choices, with all qualifying leads one action away. Open evidence in a temporary drawer that preserves market context. These layout decisions await testing. The local processing boundary in D06 still applies.

## Market explorer | Proposed design decisions

Use Compact for scanning. Change evidence through grouped column presets and reuse the dashboard drawer for individual review. Preserve order, player identity and benchmark across all three layouts. The [Explorer specification](product/market-explorer.md) records the design trade-offs. The [walkthrough](validation/explorer-ux.md) separates observed figures from proposed behavior. D01, D06 and D07 still apply.

## Explorer language and controls | Proposed after independent UX review

Use plain metric names and visible units across Discover and Explorer. Keep FM abbreviations searchable and preserve them in source inspection. Distinguish the eligible population from the displayed subset, transfer valuation from a quote and current pay from incoming wages. The [language guide](product/interface-language.md) takes precedence over earlier mockup wording.

Separate comparison-group changes from result filters, preview range uncertainty before applying and scope column changes to the active preset. See [studies 07-10](product/explorer-interactions.md). The EUR 25m budget is a demonstration. No analytical thresholds changed.

## Player comparison | Proposed design decisions

[Studies 11-13](product/player-comparison.md) keep two candidates in the same order across football and price views. A separate optional squad comparison preserves the market pair. Missing evidence prompts a local import. Keep transfer ranges and incoming terms separate. The [walkthrough](validation/comparison-ux.md) covers equal rates, incomplete squad data and budget uncertainty. No change to ST01 or the local processing boundary.

## Shortlist and recruitment | Proposed design decisions

[Studies 14-16](product/recruitment.md) separate bookmarking, investigating dated terms and recording manager decisions. Imported performance and valuations stay intact. Example quotes illustrate the final step only. The [capture backlog](data/capture.md) records the request to simplify own-squad exports and evaluate an optional local extension if the saved view proves insufficient.

## Full journey review | Recommendations pending validation

The [independent review of studies 01-16](validation/journey-review.md) proposes testing a single investigation over two sessions. Clarify import intent, distinguish applying changes from saving a file and reveal quote actions as evidence arrives. Resolve the different-CSV rule for squad attachments before implementing that flow. Consolidating comparison views and deferring column customization are test proposals. No approved scope or methodology changed.

## V3 | Proposed connected journey

The [six v3 studies](product/journey-v3.md) apply the journey review to one market pair across two sessions. Test one featured candidate per visible budget group when overlaps are included, three Explorer presets, one comparison with two evidence views and an integrated shortlist review. Separate applying work from saving the local file. Distinguish new market imports from optional squad attachments. These proposals take precedence for this walkthrough. No implementation or user validation yet.

## V3 interaction validation | Findings and proposed corrections

The [CSV and static walkthrough](validation/v3-interactions.md) reproduced the six candidates and found identical results can conceal different filter rules. The [proposed amendments](product/journey-v3.md) clarify named quote targets, drafts, notes and the filter choices to restore. Two independent reviews challenged the flow. No live interaction, save or recovery test has passed yet.

## MVP scope and acceptance | Proposed after v3 validation

The [release proposal](product/mvp.md) prioritizes a single personal-save striker investigation that resumes offline. Explorer, market comparison and one optional incumbent are included. Squad automation, extra analysis views and history across snapshots are deferred. The [acceptance criteria](validation/mvp-acceptance.md) make the last UX and QA findings release checks, including named edits, explicit bookmarking, filter identity, draft protection and verified recovery. The CSV supports the numerical examples. Live behavior and spreadsheet time savings remain unverified. D01-D07 stand unchanged.

## Data contract and domain model | Proposed v1

The [domain model](data/domain-model.md) separates player identity, observed evidence, manager decisions and workspace selection. The [input map](data/market-contract.md) preserves duplicate headings by position. A source recheck corrected the expiry positions to 33 and 38 in this market export. Position 23 is Shots. Their precise expiry meanings remain open.

The [portable JSON proposal](architecture/project-format.md) retains versioned inputs, ordered references, independent terms and applied choices. Recompute analytical results after validation. The [contract review](validation/contract-checks.md) maps these proposals to A1-A12. D06 remains confirmed. No schema implementation, stack choice or file round trip is implied.

## Technical architecture | Recommended after independent reviews

Adopt a client-only React, strict TypeScript and Vite design for planning. The [architecture review](architecture/technical-design.md) records the frontend, data engineering and QA assessments, alternatives and reasons to reconsider them. Prefer a native paginated table, local applied state, static offline delivery and a portable project. Keep all manager data on the device under D06.

The [device pipeline](architecture/data-pipeline.md) specifies positional CSV handling, exact ST01 arithmetic, standalone validation and revision-aware saves. [Engineering QA](validation/engineering-qa.md) maps all twelve MVP checks to planned evidence. This recommendation leaves implementation, dependency installation and version pinning for a later request. No delivery or performance claims have been verified.

## Incremental delivery | Proposed M0-M8 plan

The [roadmap](delivery/roadmap.md) and [backlog](delivery/backlog.md) bring a minimal offline launch into M0 and one applied note into M3 so a portable investigation can be demonstrated before expanding the UI. M4 delivers the single-player decision path. Individual M7 review work may proceed alongside M5 and M6 before integrating named financial edits. M8 qualifies one candidate against the [release record](delivery/release.md). The original MVP scope and A1-A12 criteria still apply. Planning does not start implementation.

## Pre-implementation review | Proposed clarifications

The [checkpoint](delivery/checkpoint.md) records three independent reviews. Keep the existing MVP and architecture. Separate synthetic development evidence from private milestone sign-off, require explicit source confirmations and preserve both navigation intent and newer edits. Review findings are reflected in the relevant backlog and acceptance checks. No implementation or release authorization is implied.

## 2026-12-29 | M0 implementation

The manager authorized foundation work and its WSL and project dependencies. [M0 evidence](delivery/m0-evidence.md) records the local production build, synthetic checks and rehearsal. Entry stops at selection. M1 import remains pending.

## 2026-12-29 | M1 implementation

The manager authorized market import and private reconciliation. [M1 evidence](delivery/m1-evidence.md) records the positional mapping, explicit replacement and identity review. An accepted source stays in memory. M2 analysis remains pending.

## 2026-12-29 | M2 implementation

The manager authorized ST01 analysis and reconciliation. [M2 evidence](delivery/m2-evidence.md) records the shared selector, provisional filter controls, synthetic checks and reference results. No saved project or M3 implementation is implied.

## 2026-12-29 | M3 implementation

The manager authorized local project files and the private two-session check. [M3 evidence](delivery/m3-evidence.md) records revision-aware saves, download verification, read-only handling and offline restoration. M4 remains pending.

## 2026-12-29 | M4 implementation

The manager authorized Discover and the private single-player rehearsal. The [M4 record](delivery/m4-evidence.md) covers budget states, scope, source inspection and player-bound follow-up. The temporary results list precedes M5 Explorer.

## 2026-12-29 | M5 implementation

The manager authorized the [Explorer milestone](delivery/m5-evidence.md) and independent review. The local format retains its existing keys. A single occupied right slot is valid outside a comparison. Benchmark and budget are shared. Age, unknown wage visibility and overlap choices belong to Explorer independently of Discover.

## 2026-12-29 | M6 implementation

The manager authorized [M6 comparison](delivery/m6-evidence.md) and independent engineering review. Performance and Costs share an ordered market pair. One optional same-save observation has independent scope. The private First Team export supports context only. A compatible test incumbent is synthetic.

## 2026-12-30 | M7 implementation

[Recruitment](delivery/m7-evidence.md) uses the existing format 1 review and active quote references. The decision filter controls the list and next action. All bookmarks remain available for comparison. Undo restores prior active references and keeps committed observations available in history.

## 2026-12-30 | M8 qualification

The manager authorized [candidate qualification](delivery/m8-evidence.md) and independent review. The manager asked to leave second-device evidence, a fresh market and manager timings pending. Engineering narrowed the provisional CSV ceiling to the largest measured workload and added recovery for missing immutable resources. The [release decision](delivery/release.md) remains on hold.

## 2026-12-31 | M9 and M10 UX focus

The manager prioritized UX and visual refinement while live testing is unavailable. The [UX record](delivery/ux-refinement.md) covers the independent reviews and implemented changes. The previous release hold stands. The ranking method and file format remain unchanged.

## 2026-12-31 | Independent design recheck

A senior UX designer reviewed all 13 states before and after the [follow-up changes](delivery/ux-refinement.md#independent-design-recheck). Keep the two featured players, the warm canvas and green actions. Make the active file, cohort behind each count and next recruitment action explicit. Preserve the M8 release hold and keep the player captures private.

## 2026-12-31 | M11 analytical methodology audit

The manager authorized four independent reviews, external research and analysis of the original LaLiga export. The [audit](analysis/m11-audit.md) recommends retaining ST01 v0.2 provisionally for scouting enquiries. The [sensitivity study](validation/m11-sensitivity.md) documents the effects of alternative rules. No code, new defaults or model changes were requested. Later output, comparable terms and the M8 release checks remain open.

## 2026-12-31 | M12 performance and capacity

The manager authorized benchmarking, optimization and independent review. The [M12 study](delivery/m12-performance.md) records the measured workloads and implementation trade-offs. Preserve the CSV and saved-project limits, ST01 v0.2 and project format 1. Continue to qualify real recruitment sessions and physical devices separately under M8.

## 2026-12-31 | M13 installation and daily use

The manager authorized desktop alternatives and independent UX and engineering reviews. The [M13 implementation](delivery/m13-desktop.md) adds a Windows x64 host, per-user setup, a portable ZIP and an offline practice market. It preserves D06, the shared React interface, ST01 v0.2 and local JSON format 1. See the [daily workflow](product/windows-quick-start.md). The preview is unsigned and manual qualification remains open.

## 2026-12-31 | M14 import resilience

The manager requested better handling of incomplete exports and incorrect squad views with independent engineering review. [M14](delivery/m14-imports.md) adds local checks and recovery instructions, preserves optional squad comparison and keeps ST01 and project format 1 unchanged. An accepted count mismatch stays visible. A player with missing scoring evidence requires explicit consent for a context-only attachment.

## 2026-12-31 | M15 exporter research

The manager requested a dedicated capture feasibility study, review of FM27 Toolkit and independent engineering review. [M15](delivery/m15-exporter.md) proposes reusing Toolkit for screen-specific views and qualifying First Team with the installed F8 collector before deciding whether to adapt it. Keep the local CSV fallback and optional squad. Implementation, installation and changes to project format remain separate decisions.

## 2027-01-01 | M20a paired import

The manager requested paired import and integrity checks using the toolkit replay, alongside F8. [M20a](delivery/m20a.md) isolates the synthetic preview from real projects. Reserve toolkit filenames, keep receipts transient and leave project version 1 unchanged. A live producer requires a separate admission decision.

## 2027-01-01 | Structural checkpoint

The manager requested a review of both projects before M21. Keep shared input checks and controls in one place, organize browser tests by workflow and keep the [roadmap](delivery/roadmap.md) separate from this chronological log. Record evidence against the tested revision. M21–M27 are proposals. Existing scoring and release gates remain in force.

## 2027-01-01 | M21 analytical methodology research

The manager authorized research, five independent reviews and analysis of the original 125-player LaLiga export. [M21](analysis/m21-method.md) recommends keeping the ST01 v0.2 scoring screen provisional and explaining threshold sensitivity, chance profiles and unresolved costs. The [experiments](validation/m21-laliga.md) distinguish reported evidence from scenarios. No ranking, UX, schema or implementation change was authorized. M22 remains proposed. Validate any predictive change on later non-overlapping observations.

## 2027-01-01 | M22 recruitment opportunity designs

The manager authorized five connected mockups and independent reviews using the original LaLiga export. [M22](product/m22-opportunities.md) explores fee fits, price checks, smaller samples, shot profiles and budget scenarios within Discover. Preserve the original scoring reference and separate transfer estimates, wage evidence and actual quotes. The [review record](validation/m22-review.md) documents corrections and pending comprehension checks. No application behavior, ranking or project format changed.

## 2027-01-01 | M23 market chart designs

The manager authorized five connected visualizations and independent reviews. [M23](product/m23-charts.md) keeps the M22 cohort and separates non-penalty production from all-shot evidence. The budget curve uses inclusive upper estimates and excludes wages. [Review findings](validation/m23-review.md) record corrections and pending manager tasks. The walkthrough uses fixed states. Scoring, persistence and application behavior remain unchanged.

## 2027-01-01 | Interactive market evidence

The manager authorized moving from mature designs to implementation and testing. [M23.1](delivery/m23-interactive.md) adds the five M23 visualizations and selected M22 workflows to Discover and Performance. Keep scenarios temporary until explicit filter application, protect the existing pair during quick comparisons, and derive charts locally from the existing eligible group. No changes to ST01 ranking, project format, live capture qualification or release status.

The [M24 study](product/m24-squad-study.md) explores squad replacement with separate fictional copies. Persisting multiple opponents is a proposal. Format 1 still retains at most one.

## 2027-01-01 | M24 retained First Team selection

The manager authorized multi-player replacement planning with backward compatibility, synthetic checks and independent review. [M24](delivery/m24.md) retains selected rows from one squad source. Keep one explicitly selected opponent separate from both market slots. New and legacy single-player projects remain format 1 until multiple rows are attached. Use a [format 2 copy](architecture/project-format.md#squad-versions) for the upgraded investigation. No inferred depth ranking, changes to ST01 or cross-snapshot joins.

## 2027-01-01 | M25 player history

The manager authorized historical snapshots and development tracking with reliable matching, backward compatibility and independent review. [M25](delivery/m25.md) uses explicit manager verification per link because the available export lacks a verified persistent identifier. Use one active market and additional dated, same-save observations. Keep history separate from recruitment decisions and rankings. Add [format 3](architecture/project-format.md#market-history) only on explicit snapshot attachment. Defer automated identity, squad history and rate projections until supported by evidence.

## 2027-01-01 | Wide market imports

The manager requested single-file multi-division scouting and independent identities for namesakes at different clubs. Adopt [wide market discovery](delivery/wide-markets.md). Scope automatic thresholds to division groups, use club location to split repeated labels where possible and offer combined results. Preserve explicit identity decisions on reopen. No changes to history linking, the 20-peer floor or the project envelope.

## 2027-01-01 | Large markets and local history

The manager requested compression, historical snapshots, older project compatibility and review. Keep the single .moneyball.json workflow and domain formats 1–3. Use a separate [compressed container](architecture/project-format.md#compressed-container) for large investigations. Preserve raw mapped evidence and reconstruct derived cells using mapping version 1. Protect the prior file when changing representation. The initial [tested capacity](delivery/compressed-projects.md) covers four full-width markets. Future increases require memory and round-trip measurements.

## 2027-01-01 | Retained memory and snapshot operations

The manager requested before-and-after evidence using the 10,000-row market. [History performance](delivery/history-performance.md) keeps the existing storage contract and capacity. Share identical evidence within a field and source, isolate corrections by copying only changed paths and use incremental capacity checks for ordinary history edits. The 32 MiB threshold selects the checking strategy only. Full save and restore validation remains mandatory. Keep multi-player matching explicit.

## 2027-01-01 | Personal preview compatibility

The manager confirmed that there are no earlier project files requiring support. This supersedes the backward compatibility requirement in the M24, M25 and compression decisions for future development. The [personal preview policy](architecture/project-format.md#personal-preview-policy) applies to Moneyball project files. Current workflows still require reliable offline save and restore. Revisit compatibility guarantees before distributing the application to other managers.
