# Local projects and portable files

**Confirmed boundary** under [D06](../decisions.md). All user data processing takes place on the user's device. See [M3 evidence](../delivery/m3-evidence.md) for implemented file operations and remaining release tests.

## Operating model

A local browser application reads user-selected files, validates data, calculates metrics, renders the dashboard and writes exports on the device. No account, application backend, database service, remote calculation, AI service, telemetry, external fonts or third-party asset requests. Package assets and analytical rules with the app. A static distribution may deliver application files. The complete workflow must work offline once the application is available locally. Use a local package where even initial network access is unwanted. See the [technical recommendation](technical-design.md) for the proposed stack and provisioning choices.

The user controls the destination. A sync service may copy files from a managed folder independently of the app. Offer a reminder near Save as for users who want a non-synced folder. Never scan the FM folders automatically.

## Three different file actions

| Action | User expectation | Result |
|---|---|---|
| Import FM CSV | Start an analysis from an FM export | Preview and map the selected data locally. Keep the original file untouched. |
| Open project | Resume an existing search | Validate a portable project and reconstruct the saved workspace without needing the source CSV or the original computer. |
| Save project / Save as | Keep a working copy or branch the investigation | Write one versioned file. Offer a download where direct file writes are unavailable. Save as always creates a separate copy. |

Proposed extension is .moneyball.json. Suggested name is save alias, market and user-confirmed game date, with the date omitted when unknown. Keep full project export separate from a future shortlist-only export. A shortlist cannot restore a project.

## Version 1 contents in plain language

[M24](../delivery/m24.md) extends this baseline. Opening an older file preserves format 1. Attaching multiple players upgrades the in-memory investigation. A direct save across versions forces a new, empty destination. Reopening the written format 2 copy and checking its fingerprint must succeed before the handle becomes current. Cancel or failure leaves the original handle protected. Download fallback uses the existing Verify copy workflow. Keep the older file for older readers.

The [JSON contract](project-format.md) owns property names, evidence types, reference constraints and the reopen sequence. See the [domain model](../data/domain-model.md) for ownership.

| Section | Carry forward | Reason |
|---|---|---|
| Format | File type, format version, save time, project identity and analysis rule version | Detect incompatible files and avoid unexplained ranking changes. |
| Market | Save alias, optional club, game date, season, scope warnings, currency, pay period and optional comparison player | A file creation date cannot establish a game season. |
| Input | Source file digest, row count, mapping by column position and original label, imported values used for analysis and their original text, units and missing markers | Support offline recalculation and source inspection. Both Expires headers stay distinct. Omit unrelated attributes, portraits, full disk paths and the original CSV binary. |
| Identity | Persistent project-local IDs for snapshots, players and rows, source ID when trustworthy, explicit links to notes and quotes | A player's name or the source file checksum alone cannot identify them across different imports. |
| Workspace | Active view, return destination, active review player ID, filter mode (top quarter or fixed minimum), explicit fixed value when set, overlap choice per view, sort endpoint and direction, [Explorer presets](../product/market-explorer.md), search, row scope, profile, benchmark settings, budgets, sort, filters, selection, comparison tab and ordered player IDs, pinned comparison and expanded sections | Restore the manager's position. Do not carry temporary focus or machine-specific layout dimensions. |
| Decisions | Shortlist membership, Scout/Watch/Pass decisions, notes, dated quotes, corrections and provenance | Keep the manager's judgement independent from calculated suggestions. |
| Integrity | Digest algorithm, canonicalization version and project checksum | Detect accidental changes and support reproducible round trips. |

Recompute rankings, totals, charts and recommendations locally from saved inputs and the recorded method. Do not treat a cached rank as authoritative. If a rule version is unavailable, offer a read-only view of saved inputs and decisions plus an explicit migration to a copy. Explain changes before accepting them.

## What a hash does

- Compute a SHA-256 fingerprint over the exact original CSV bytes during import. A match flags a byte-identical file. Different encoding or row order may change the fingerprint even for equivalent data. Never deduplicate players by file hash.
- Use a second SHA-256 digest for the project over the canonical UTF-8 representation of the full project envelope except the digest value itself. Include schema and method versions and the integrity settings. Use [RFC 8785 JSON canonicalization](https://www.rfc-editor.org/rfc/rfc8785.html) for deterministic ordering. Reject duplicate object keys and invalid numbers. Keep duplicate CSV headings as ordered column records. See [NIST Secure Hash Standard](https://csrc.nist.gov/pubs/fips/180-4/upd1/final).
- A checksum helps detect accidental corruption. Anyone able to change the file can also replace the checksum. The proposed JSON file is readable and includes player data and private notes. Hashing does not hide content or authenticate the author. Display a plain-language notice before the first export. Password protection would require a separate design decision.
- Verify the project digest before migration and before replacing the current workspace. A saved CSV fingerprint cannot verify a missing original CSV. Only compare that fingerprint when the user supplies a source file.

## Persistence and failure states

Work in memory by default. The portable file is the durable copy. No silent browser storage of player data in the initial proposal. Any future local recovery cache must be opt-in, removable and scoped to a project.

- **Local session** describes processing location. Beside it show **Unsaved**, **Changes since save**, **Saved to file** after a confirmed write or **Download requested** when the app cannot confirm completion. Never imply a download was written successfully. Let the user confirm receipt or open the downloaded file to verify it.
- **Open another project, import or close.** For unsaved work offer Save, Discard or Cancel. Use a best-effort browser exit warning where supported. A crash or forced close can lose unsaved changes. A failed or cancelled save retains the open project and changes.
- **Duplicate CSV.** Offer to return to the active snapshot or start a separate project. Under the [v3 proposal](../product/journey-v3.md), Start new market creates a separate project for a different market CSV. Add squad stats previews a separate same-save attachment with its own source, mapping, period and confirmed player link. Persist that evidence alongside the market without adding it to the benchmark. Reject mismatched saves and preserve the previous attachment on cancellation or error. No automatic merge, no notes transferred by name and no multi-season history implied.
- **Invalid, damaged or newer file.** Identify the issue, preserve the current state and original file, offer a different copy, and avoid presenting unverified rankings. Validate structure, field types and references locally even when a checksum matches. Imported text stays inert. Never load resources from links in a file.
- **Transfer between computers.** Open the project on a second device with a compatible copy of the application. All supported information must be recoverable with the network disabled, no original path and no prior local browser state.

For the [v3 restoration test](../validation/v3-interactions.md), restore the choices behind a view and recompute its results. Two identical sets of rows can represent different performance rules. Keep the inspection target separate from the ordered comparison slots and shortlist membership. Only applied edits belong in the file.

See the [device pipeline](data-pipeline.md) for revision-aware saves and the [acceptance scenarios](../validation/discovery-ux.md) for file behavior.

## History upgrades

[Format 3](project-format.md#market-history) uses the same fresh-file and reopen checks when upgrading either older version. Snapshot imports and link changes check domain constraints and capacity before publication. The [incremental check](../delivery/history-performance.md) avoids a full save for ordinary compressed projects. Plain files and compact payloads above 32 MiB still use the worker for an exact preflight. Every actual save and reopen runs complete validation. Every saved archive contains full mapped evidence, including unlinked rows. The 64 MiB ceiling applies to the entire document. Keep separate copies for older readers and before removing history. A checksum detects changes but cannot verify a manager's identity decision.

## Automatic compression

The [compressed container](project-format.md#compressed-container) travels through the same picker, offline worker, download and recovery paths. Direct editing records the actual storage type and logical version. Changing either requires an empty, separate destination. Verify a fresh compressed write by decoding it and comparing its on-disk fingerprint before adopting the handle. Existing direct destinations retain the exact-byte conflict check. Download verification compares the requested checksum with a fully validated file. Verification returns just the fingerprint and checksum from the worker. Opening returns the complete reconstructed investigation. Compressed files require a reader supporting this container.
