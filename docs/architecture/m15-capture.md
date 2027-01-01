# M15 · Proposed local capture contract

Implementation update · [M20a](m20a-pairs.md) implements the synthetic preview subset. The live contract below remains proposed.

Design only. Read the [research](../delivery/m15-exporter.md) and [profiles](../data/m15-profiles.md) first. Existing F8 exports remain ordinary CSVs. The toolkit's Studio receipt describes view setup and cannot stand in for capture evidence.

## Ownership and workflow

| Owner | Responsibility |
|---|---|
| Toolkit | Versioned view definitions and tests for each screen. Observe the installed build, capabilities and active table. Keep Unity access in the companion. |
| One collector | Capture a foreground list on explicit request. Emit original displayed values plus a separate quality receipt. No save access, scouting bypass, publishing or synthesized ratings. |
| Moneyball | Own the field meanings and canonical test cases. Verify both files locally, run the existing importer and present discrepancies. Keep player choice, scoring, scope confirmations and project writes here. |

Share a small, versioned profile description and synthetic CSV examples across releases. Record the target, ordered UI IDs, required native controls, expected exported labels, units and optional fields. Test against both repositories. Do not share extracted game registries, hardcoded paths, runtime imports or a build-time checkout requirement.

### 1. Provision a view once

Add an explicit **Ensure view** operation independent of **Export layout backup**. Preserve the existing queue semantics for old clients. Version new requests and reject unknown operations. The default daily path never opens the FMF dialog.

- Require one stable, visible target. Match the full collection, intended screen and active context. Use a separate squad allowlist and preset identity policy. Verify each requested ID against the running table, including on reuse.
- Reuse only a custom view with the exact intended title and ordered configuration. Reject ambiguous matches and same-name differences. Create only when absent, retain native file/name checks and reconcile after a crash before retrying. Preserve stock and Heffem views. Never delete or overwrite.
- Read back the selected configuration and visible headings. A configuration match without rendered data is insufficient. If required controls cannot be preserved, stop and use the manual custom view. Keep dialog locale, path and collision checks confined to explicit FMF backup.
- Avoid ongoing write permission to the plugins directory. If a design queue is needed, use a dedicated per-user folder for layout requests only, bounded payloads, expiry and status. Require a separate foreground action to collect rows. No arbitrary paths, remote commands or auto-capture on startup.

### 2. Collect once per screen

Prefer an upstream addition to the existing exporter. A private derivative should replace the collector for the trial, preserve attribution and use a deliberate single-owner strategy. Never run two collectors on the same list. Avoid F1, F8 and existing modified shortcuts unless deliberately retaining F8 as the sole collector. Keep the installed BepInEx and skin. Do not patch Heffem or switch game builds.

Serialize layout, dialog and capture operations. Do not rely on coordination with unmodified F8. During the baseline, finish setup before pressing F8. A future integrated adapter must lock its own actions and refuse an incompatible second collector. On unsupported builds disable automation and offer the manual workflow.

For the first automated profile require an unselected, unpaginated complete list. Snapshot the table instance, selected view, order, filters, visible headers and counts. Verify stable settled bindings throughout. Track index coverage, duplicate/recycled bindings and missing cells. Check representative rows again at completion. A count match alone misses same-size reorders. Cancel on focus loss, screen or save changes, ambiguous context, concurrent operations or timeout. Restore temporary settings and scroll position on success, cancellation and failure when the original target is still valid. Never manipulate another screen to restore state.

### 3. Deliver a CSV and receipt

Proposed pair in a manager-chosen, non-synced local folder. Use one random UUID as the basename of both `.csv` and `.capture.json`. The manager explicitly selects the pair through a dedicated import action. Never route receipt JSON through project reopening. No background watch, local service or newest-file matching.

| Receipt group | Minimum information |
|---|---|
| Identity | Exact protocol version, capture UUID, UTC capture time, producer version, profile revision, intended market or squad kind, observed collection and screen, FM and skin build when available |
| Data binding | Raw CSV byte length and SHA-256 including any BOM, ordered raw header array including repeated labels, actual exported UI IDs in matching positions where verified, parsed record count |
| Coverage | Requested list scope, found count, displayed count, selected count, page status, expected index range, unique rows collected, written count, missing and unsettled counts, binding anomalies, hidden required columns, limit flag, stability status and collector end reason |
| Interpretation | Language, currency, pay period and available game context. Unknown observations stay unknown. Never copy player names, notes, absolute paths or the full save name into the receipt. |

Stage each file under a unique temporary name in the destination folder. Close and flush the CSV, then publish without replacement by same-directory rename. Publish the receipt last in the same way. No success receipt after cancellation or a failed write. An orphan is ineligible for paired import. Reject duplicate JSON keys, unsupported versions, unknown fields, invalid ranges, mismatched IDs and unbounded strings. Propose a 64 KiB receipt limit. Read each selected file once into bounded local memory. Verify and parse the same CSV bytes. The checksum detects mismatched data and cannot authenticate the producer or establish the save.

### 4. Decide what can enter a project

- **Stop and retry** for wrong screen, ambiguous identity, missing required headings, altered bytes, duplicate bindings, unstable rows, changed sort, contradictory counts or an incomplete pair. Keep current work untouched. Show the concrete failure. Do not silently downgrade a rejected pair.
- **Manual review only** for stock CSV or unverifiable coverage. Explain selection, paging and limits. Use the M14 expected-count check for an intentional sample. An unknown count cannot become a verified full export. Stay within 10,000 rows, 256 columns, 16 MiB CSV and 64 MiB project. Narrow searches instead of stitching overlapping pages.
- **Ready for preview** requires an exact profile, complete observed index coverage, stable bindings, matching counts and zero collection warnings. Continue through [M14 checks](../delivery/m14-imports.md). Never auto-commit. A correct file can still contain zero minutes, missing prices or conflicting rates.
- **Own player** requires the manager to recognize the senior team, club and player in the same save. Reject youth or unrelated teams. Recheck a known player in FM even for a one-club file. Confirm periods and competitions separately. Keep the current single selected row. No automatic pairing by timestamp or name.
- **Persistence** keeps the receipt transient. Map only existing validated source fields through [project format 1](local-projects.md). Preserve the digest, actual and manager-confirmed expected counts, accepted discrepancy and supported scope. Do not imply the receipt was revalidated on reopen. Durable new warnings, independent club identity or multi-player rosters require a separate schema decision and migration.

## Independent engineering review and dispositions

A separate engineering agent reviewed the design and both codebases. These are design changes for future implementation. Live risks remain open.

| Finding | Disposition and required regression |
|---|---|
| [Project validation](../../src/project/check.ts) stores a known own club only for an identified club present in the market. Pre-excluded markets can accept a wrong single club. | Require explicit senior team, club, save and player checks. Test an unrelated single club, a youth squad with the same club and an own player missing from search. |
| A matching row count can conceal page-only data or recycled rows. | Block automated readiness on uncertainty. Simulate a same-count reorder, missing index replaced by duplication and unsettled cells. |
| Builder checks FMF target collisions before reuse and always starts a backup after creation. | Separate provisioning and backup. Test two repeated ensures with an existing FMF, stale IDs, occupied titles and a crash after native creation. |
| Studio can run after losing foreground focus. Parallel F8 can move the table. | Keep Studio layout-only. Test focus loss and capture during setup, active dialog, stale request and duplicate collector. |
| [Start](../../src/ui/Start.tsx) expects a single file and [schema](../../src/project/schema.ts) rejects unknown properties. | Use a dedicated pair action and transient receipt. Test swapped files, malicious path fields, partial writes, unsupported version, stale receipt and reopening an existing project offline. |

**Exit criterion.** Demonstrate the [live matrix](../data/m15-profiles.md#live-qualification) and synthetic failure cases before claiming compatibility. If reliable screen identity, stable row coverage or adequate labels cannot be observed, retain explicit manual capture.
