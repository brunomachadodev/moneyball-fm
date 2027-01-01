# M20a | Paired import and integrity

## Manager workflow

Choose **Import a capture pair** from the start screen or Project files. Select the original CSV and matching .capture.json together, in either order. In Compare with my squad → Import squad stats the same control accepts only First Team pairs. Check the profile, reported skin, counts, first example and scoring evidence. Close or press Escape to return without applying changes.

Version 1 supports only the synthetic toolkit replay. A successful check opens a read-only preview. A live producer needs a separate reviewed contract and live evidence. Do not edit the replay marker to enable project use. Continue using **Choose CSV** for ordinary F8 markets or **Squad CSV** for the optional incumbent. A project copy opens through the usual project command.

## Trust and ownership

FM27 Toolkit M19a implementation `6d293a8` owns generation. Moneyball independently pins the accepted [profile and receipt contract](../../src/import/pair.ts). See the [M15 design](m15-capture.md) for the proposed live workflow. Calibration, club ownership, scope and recommendation decisions remain downstream. No direct plugin connection, newest-file lookup, watched directory, backend or telemetry.

A [dedicated worker](../../src/import/pair.worker.ts) reads both files locally. The [preview](../../src/ui/Pair.tsx) replaces the previous check on reselection, terminates the worker on close and ignores stale results. Only the summary and first example reach the interface. No project, source, review, file destination or autosave is created. The worker has no publish or attachment operation. Project format 1 and ST01 are unchanged.

## Version 1 admission rules

1. Require exactly two files with the same lowercase UUID v4 stem and exact extensions. Reserve UUID v4 CSV names in both ordinary CSV pickers and market drop. Direct .capture.json project opens to the pair action. No automatic downgrade. A renamed bare CSV carries no reliable provenance. An unrelated F8 CSV named solely with a UUID would also trigger the guard.
2. Limit the receipt to 64 KiB and CSV to 16 MiB before reading. Decode strict UTF-8. The shared [JSON parser](../../src/device/strictJson.ts) rejects duplicate keys, malformed Unicode, comments, noncanonical integers and excessive nesting. Compare exact keys, types and values at both object levels. Reject additional metadata including paths.
3. Require version and revision 1, toolkit-replay/1, synthetic true, matching ID and byte length, UTC calendar timestamp, native or heffem, language en and unknown build and unit fields. Validate timestamp syntax without inferring freshness or same-save status from the clock.
4. Market and audit require PlayerDatabase and PlayerSearchResultsViewCollection. Match 13 or 20 ordered field IDs and labels. Squad requires FirstTeam and FirstTeamSquadAndYouthTeamSquadCollection with 11 data fields including one Player. The two UI controls are absent. Only squad accepts Gls as an alternative to Goals. Require exact raw headings and mapped columns.
5. [Read CSV](../../src/import/reader.ts) hashes and parses the same bounded buffer once. In replay mode verify the BOM, fully quoted comma-delimited fields, doubled quotes, CRLF and final record terminator against the parsed values. Require the lowercase SHA-256 digest including BOM. Keep ordinary F8 dialect support separate. Reject blank player names and cells longer than 4,096 UTF-16 units.
6. Bind coverage to the actual parsed record count from 1 to 10,000. Require found, displayed, unique and written to equal that count, indices zero through count minus one, scope full, two scans, stable true and end complete. Selected, missing, unsettled, anomalies and hiddenRequired must be zero. Both paged and capped must be false.
7. Run [M14 quality checks](../delivery/m14-imports.md) independently. A matching pair can contain unusable rates. Never infer producer authenticity, unique player identity, senior ownership, actual binding stability or match coverage from a checksum. Someone able to rewrite both files can regenerate the digest.

## Future live gate

Require separate native and Heffem evidence for observed ordered headers, screen identity, selection, binding coverage, restarts and interrupted capture. Define actual build, unit and producer fields before adding an explicit market review and one-player attachment path. Preserve ordinary F8 and optional squad use. Never reuse an unchecked receipt as permanent project metadata.
