# Portable project | JSON v1, v2 and v3

**Implemented file contract.** A single UTF-8 .moneyball.json document carries the applied investigation. [Local projects](local-projects.md) owns file actions, privacy, digest calculation and recovery policy. [Domain model](../data/domain-model.md) owns relationships. [Input contract](../data/market-contract.md) owns field meanings. See the [schema](../../src/project/schema.ts) and [semantic checks](../../src/project/check.ts).

## Personal preview policy

Only the current build must save, verify and reopen its own projects. Earlier personal builds have no compatibility guarantee. When the schema changes, update the writer, reader, tests and practice examples together. A migration path is optional. Reject unsupported input clearly and leave the open investigation and original file intact.

The current writer still produces formats 1, 2 and 3 depending on the workflow. The sections below describe that implementation. A future simplification can use one schema for zero, one or many squad players and zero or more dated snapshots. Compression is independent of those choices. F8 imports, Toolkit capture contracts and integrity checks have separate requirements.

## Squad versions

The [M24 implementation](../delivery/m24.md) uses one structural schema and version-specific semantic checks before accepting a document. A format 1 file never carries squadPlayerId. Its only retained squad row supplies the implicit opponent. Loading it does not upgrade the file. A new project also starts at 1.

Attaching multiple rows explicitly creates a format 2 investigation. The squad is one same-save source with one shared scope, column mapping and source digest. Each retained row must be a named representative with its own player and row IDs, unique original record number in range and a compatible club when identified. A market CSV cannot also be the squad source. Retained players cannot own market reviews, quotes or comparison slots. Manual entry remains single-player.

In format 2, squadPlayerId is a project-local player ID referencing a retained squad row, or null when no opponent is remembered. The squad overlay requires a non-null reference and left candidate. Restoring the market retains the remembered ID without changing either market slot. Removal clears that reference and never chooses another player automatically. The last removal clears the source. Version 2 remains in effect even with zero rows. Replacing the source discards its old players and corrections. The project keeps its other evidence and IDs.

## Envelope

All named top-level properties are required. Use empty arrays for no records and explicit null for absent optional values. Objects below use the listed members unless explicitly optional. Collections of records are arrays. Each ID is a nonempty opaque string, unique within its entity collection. All references are local. No IDs depend on display names, current table positions or disk paths.

| Property | JSON type | Required contents |
|---|---|---|
| format | string | Fixed value moneyball-fm |
| formatVersion | integer | 1, 2 or 3. Governs document structure. |
| savedAt | string | UTC timestamp including seconds and trailing Z. File time only. |
| project | object | id, saveAlias, ownClub (nullable), currency (EUR), displayPayPeriod (year or week). The alias is for people, never a cross-file key. |
| rules | object | profileId (ST01), methodVersion (proposed 0.2 as a string), mappingVersion (1). Preserve the analytical version separately from the format. |
| market | object | One accepted market source containing its scope, mapping and observations. |
| squad | object or null | Optional independent source. Manual and format 1 retain one observation. Format 2 and 3 CSV retains one or more selected observations. |
| squadPlayerId | ID or null | Absent in format 1. Required in formats 2 and 3. |
| history | object | Required only in format 3 and forbidden otherwise. |
| players | array | Player records with id, externalNamespace and externalId. Both external fields are null unless verified together. Read display context from the linked row. |
| reviews | array | At most one applied review per market player, including reviews without membership. |
| quotes | array | Dated, player-specific price and wage statements. No example quotes in a new project. |
| corrections | array | Explicit overrides of evidence with original values retained in place. |
| workspace | object | Applied settings, navigation and targets described below. |
| integrity | object | algorithm (SHA-256), canonicalization (RFC 8785), digest (64 lowercase hexadecimal characters). Omit only the digest property when computing the project checksum. |

Dates in the game use YYYY-MM-DD calendar strings where exact, independent of savedAt. A season or an imprecise period stays labelled text. Unknown dates are null. Save as writes an independent copy of the same investigation and retains its internal IDs. A newly imported market receives a new project ID. Never synchronize or merge copies automatically.

## Source and observation structure

| Object | Members and invariants |
|---|---|
| Source | id, kind (marketCsv, squadCsv or manualSquad), sourceDigest, rowCount, expectedCount, partialAccepted, scope, columns and rows. Original byte digest for CSV. For manual input use a null digest, one row and an empty column map. expectedCount is nullable. partialAccepted records explicit acknowledgment of a count discrepancy. |
| Scope | saveAlias, gameDate, season, period, competitions, division, coverage, rateVerified, ownClubCheck, sameSaveConfirmed, demandEvidence, language, currency, payPeriod, gameBuild and exporterVersion. competitions is a list of labels. Unknown scalar metadata is null. coverage is unconfirmed or confirmed. Confirmation needs evidence of matching period and competitions. Do not upgrade scope from a division label. |
| Column | position (positive integer, one-based), label (exact text), field (mapped key or null), treatment (mapped, unresolved or ignored). Preserve the ordered list and repeated labels. Resolve a column by source ID and position. |
| Row | id, recordNumber, playerId, resolution, context, performance and financials. Data records count from one after the header. The market retains all rows. Squad retains the selected rows with their distinct original record numbers and original source count. Manual row uses recordNumber 1. |
| Resolution | representative, duplicate or unresolved. Unresolved rows have a null playerId. A duplicate points to the same player as its single representative. All linked IDs must exist. A known player with missing statistics can still have an inspectable representative row. |
| Evidence groups | context, performance and financials are objects keyed by the [mapped fields](../data/market-contract.md). Identity context lives under context. Each retained field contains one evidence cell. An absent optional column has no field entry. Manual fields use the same keys. Ignored values are never embedded. |
| Evidence cell | columnPosition, raw, state, value, unit and reason. Preserve exact decoded CSV text including empty strings, dashes and original decimal formatting. Manual cells have a null columnPosition and retain entered text. A state other than known requires a reason and a null normalized value. |
| Correction | id, sourceId, rowId (null for scope), field, replacement, reason, source and recordedAt. Target a mapped field or scope member in this source only. Use the same normalized type as the target and keep replacement evidence separate. Store at most one applied correction per target in v1. Explicit replacement overwrites that correction only. Removal restores the original value. Undo history is session-only. Do not redirect IDs, change ownership or turn guesses into imported evidence. |

For a CSV source, rowCount is the number of logical records read. Column positions must be consecutive and row numbers unique within the source. Each retained cell must agree with the mapped column. An unresolved column retains a unique inspection key such as expirySourceA, raw text and state unresolved without asserting its meaning. Reject duplicate mapped keys or ambiguous positional references. Recheck normalized values against their source and mapping on load. A supported file with a contradiction requires explicit review before using the affected evidence.

### Value conventions

- Known counts, ages, minutes and percentages reported as whole numbers use integers. Decimal measurements, including rates, use base-ten strings with a decimal point when fractional, no grouping or exponent. Preserve precision independently in raw. Signed overperformance is allowed. A percentage is stored in points. Text retains Unicode spelling. Record a meaningful unit such as minutes, goals, per90, perShot or percent, or null for text.
- States are known, unknown, unavailable, notApplicable, invalid and unresolved. Keep the raw marker to distinguish blank from dash. Interpret N/A as notApplicable only with confirmed meaning. Otherwise use unknown. A known numeric zero survives. Whether a known observation is usable for a rate or comparison is derived separately.
- A money value stores currency, lowMinor, highMinor and period. Use nonnegative integer euro cents within the exactly representable JSON integer range through 9,007,199,254,740,991. Require ordered bounds. A single value repeats its amount at both ends. Period is once for transfer amounts, year or week for wages. No automatic conversion between currencies. Check bounds before annualizing. Each of the two demand columns carries its own point amount if known. Combine only compatible endpoints.
- For example, B's transfer range is 50,000,000 to 520,000,000 cents and current annual pay is 309,000,000 cents. C's range is 2,400,000,000 to 3,000,000,000 cents. A EUR 25m cap is 2,500,000,000 cents. Separators here are for human reading. JSON integer tokens have no separators.

## Manager records

| Object | Members and invariants |
|---|---|
| Review | playerId, shortlisted (boolean), decision (null, scout, watch or pass), note (verbatim string, including empty), activeAskingPriceId and activeWageRequestId (nullable). No review means unbookmarked, undecided, no note and no selected terms. To review is the label for an undecided shortlisted player. |
| Quote | id, playerId, kind (askingPrice or wageRequest), amount (money point), gameDate, source (nonblank text), recordedAt (UTC timestamp). An asking price is once. A wage requires a pay period. A quote references a market player with a review. |
| Active term | The review's selected quote must exist and match both player and kind. Preserve superseded observations. Null means no current request of that kind. Never select by array order, name, latest file date or lowest amount. |

A missing quote is represented by an empty collection or null selection. Never manufacture a zero-price observation. A historical note is still a note. Derive missing-term prompts separately. The decision and shortlist fields are independent of quote presence. Editing a non-bookmarked candidate must remain recoverable through that player's review.

## Workspace

These required groups preserve intent even when two screens look identical. Boolean options must remain explicit. Use null for an unset cap, optional target or empty slot. A numeric zero cap is meaningful.

| Group | Persisted choices |
|---|---|
| benchmark | division, position (ST C), minimumMinutes, thresholdMode (topQuarter or fixed), fixedMinimum (decimal string required only in fixed mode, otherwise null). Use the accepted source scope, preserving unconfirmed coverage for provisional results. The effective percentile is derived. |
| budget | transferCap and annualWageCap as nullable money points, once and year respectively. Shared across views. |
| discover | includeOverlaps. Ignore the flag while no transfer budget is set. |
| explorer | preset (compact, shooting or financials), search, rowScope (results, eligible or imported), maximumAge, includeOverlaps, keepUnknownWages, sortField, sortEndpoint (lower, upper or null), sortDirection (ascending or descending). Persist the applied per-view overlap choice even if Discover differs. Fixed presets use the recorded version’s field layout. For an explicit Discover handoff, retain applied Explorer settings and store a separate nullable entryScope (discoverResults or imported). Derive the temporary set from saved Discover intent and clear entryScope when returning or explicitly resuming the tab. |
| comparison | leftPlayerId, rightPlayerId, opponent (market or squad), tab (performance or costs), origin (discover, explorer, shortlist or null). Each market slot can stand alone while selecting, including slot two. Both IDs must be distinct when populated. A squad overlay requires a left candidate and attachment. Keep the right market ID during the overlay. |
| navigation | view (discover, explorer, comparison or shortlist), returnView, inspectedPlayerId, reviewPlayerId, shortlistFilter, rowAnchorId and expandedSections. Use nullable references and stable section names. A row anchor names a row in the market. A review may return to comparison, which uses its own origin for the next Back. No circular return chains. |

Opening a comparison requires a valid pair or an active squad overlay. A single market selection can remain in the tray on another screen. Treat filtered-out players as valid references. If an anchor is hidden, explain the exclusion and focus a named fallback. A missing referenced identity is a file error. No pair means no comparison return link. Store the active review separately from the inspected player and comparison slots. When entering review from a comparison, inspectedPlayerId retains the evidence drawer player or stays null for direct terms entry. Switching the editor changes reviewPlayerId and preserves that distinction. Older files with an inspected player return to the evidence action. On Shortlist, a null reviewPlayerId identifies the list. A populated reviewPlayerId identifies the editor. When the editor returns to comparison and its origin is Shortlist, consume the editor return target before returning to the filtered list. Preserve the shortlistFilter and use the row anchor for focus recovery.

## Reopening contract

1. Read into a temporary candidate. Validate the envelope and integrity per [local projects](local-projects.md). Reject duplicate object keys, malformed numbers, unknown structural versions and unresolved required references without replacing the active project. Do not silently discard unknown data and resave it.
2. Validate types, units, dates, source shape, uniqueness, ownership and state combinations. Preserve recoverable source evidence flagged invalid. A structurally invalid file is different from a valid file containing an unavailable statistic.
3. Resolve the recorded mapping and analytical rules. If the structure is supported but the analysis version is unavailable, offer read-only evidence and explicit migration to a copy. Keep the original untouched. Never silently substitute the current rule set.
4. Apply valid corrections and recompute scope warnings, rates, exclusions, benchmark, filtered results, card reasons, cost checks and next actions. Restore navigation after resolving identities. Only then offer replacement of unsaved work.
5. Exclude drafts, undo stacks, computed scores, cached row order, filesystem paths, portraits, unrelated CSV cells and the source file binary. A verified reopen requires only the portable file and a compatible local app. A file digest provides no confidentiality.

See the [acceptance mapping](../validation/contract-checks.md). See [M3 evidence](../delivery/m3-evidence.md) for the scope of tested interoperability.

## Pre-implementation clarifications for v1

- **ownClubCheck** on the market is identified, preExcluded or unconfirmed. Identified requires a manager-confirmed ownClub and exclusion of matching club rows. PreExcluded records the manager's explicit confirmation that their club was excluded in FM. Contradictory visible evidence requires review. If unconfirmed, allow inspection and request confirmation before featuring players. Use null for squad sources. No squad file is required.
- **sameSaveConfirmed** is null on the market and must be true for an accepted squad attachment. Capture the manager's explicit confirmation for the selected source. Reject known conflicting saves even with identical aliases. A reported club must match the identified own club. If the squad source omits Club, the explicit manager confirmation supplies the link and the imported club remains missing. This assertion does not confirm the period or competition coverage.
- **demandEvidence** is null by default. When the manager verifies the meaning of both wage-demand headings for this source, preserve the two column positions, source of confirmation, confirmed currency, period and recordedAt timestamp in this object. Only a matching mapping and compatible numeric pair can supply an indicative range. Changing mapping or units invalidates the confirmation. This never produces a requested wage.
- An unresolved input row with null playerId may be saved for inspection. A non-null player reference with no matching identity makes the file structurally invalid. Corrections never change identity links.

## Implemented v1 conventions

The required boolean rateVerified preserves explicit rate-only confirmation for the recorded period. Source columns retain duplicate labels. Only digest is omitted from integrity when calculating SHA-256. JSON number tokens must be nonnegative safe integers in ordinary integer notation. Decimal measurements, including signed overperformance, stay strings. Filter minima retain four fractional places. A correction carries the normalized replacement value while the original cell stays intact. The project contains no worker state, handles, transient draft, undo history, calculated results or source binary.

TypeBox supplies the schema and TypeScript types from a single definition. The build generates the standalone Ajv 2020 validator locally. The project worker performs token checks, structural and semantic validation, digest verification and reconstruction. Unknown method versions permit read-only inspection and explicit recalculation into a separate copy. Future structural versions require a compatible reader.

## Market history

Format 3 inherits format 2 squad selection. When upgrading format 1, copy the implicit opponent ID or null. Removing the last snapshot leaves an empty history in v3. Opening, browsing or cancelling never upgrades a project.

History contains base (inclusive start and end as ISO calendar dates), basePeriod (nullable string), baseCompetitions (strings) and snapshots (array). Store the effective market scope at date confirmation. A changed period or competition set suspends differences involving that market until review.

Each snapshot stores dates in the same shape as base, sameSave fixed to true and source of kind marketCsv. Period equals start + “ – ” + end. Require confirmed coverage, competitions and unconfirmed own-club status. Retain the original order, mapping, counts and evidence. No archive corrections or duplicate designations. Source and row IDs are unique throughout the document. Reject repeated CSV digests against all sources. A named representative points to one active market representative player ID, unique per snapshot. Unlinked rows use unresolved and null. No additional player records, calculated changes or pending selections are serialized. See [comparison rules](../delivery/m25.md#comparison-rules).

## Compressed container

This optional storage layer wraps the same domain versions 1–3. The plain envelope and original integrity calculation above remain valid. The writer targets the compact representation for 1,000–40,000 active plus historical market rows. Squad rows retain their existing representation. Smaller files and legacy plain projects above this row range retain plain storage. The snapshot dialog rejects additions beyond 40,000 rows before publication.

The outer UTF-8 JSON object has exactly five members. format is moneyball-fm-compressed, version is integer 1, encoding is gzip+base64, data is canonical standard Base64 of the gzip bytes, and sha256 is their lowercase SHA-256 hex digest. The checksum covers the gzip bytes. The independent file fingerprint covers all on-disk bytes. Neither provides authentication or secrecy.

The writer canonicalizes the compact document before gzip. It includes savedAt and excludes the plain integrity object. For market and snapshot rows retain id, recordNumber, playerId and resolution, replacing context, performance and financials with a raw string array in mapped column order. Include unresolved expiry columns and skip ignored columns. Preserve the full column map, source digests, links, reviews, corrections and workspace. Never persist computed scores. A future mapping change must retain a compatible reconstruction path.

Reject files above 64 MiB before reading. Apply strict JSON validation, check the container, decode Base64 and verify the checksum before inflation. Count decompressed bytes as they arrive and stop above 64 MiB. Parse strictly again, validate the compact schema, enforce the aggregate row limit and check widths. Regenerate cells from the source labels and original mapped values. Apply the original structural and semantic guards before publishing. The shared validator receives a transient integrity member carrying the already-verified container digest. It is never serialized as an expanded-document checksum. If Base64 overhead alone pushes a write over the disk cap, try the plain writer with its original cap. Never overwrite an existing destination when the actual representation changes.
