# Device data pipeline | Import, calculate, save and reopen

**Pre-implementation design.** For current worker entry points, tests and file ownership use the [implementation map](code-map.md). Follow the [application boundaries](technical-design.md). The [input contract](../data/market-contract.md), [domain model](../data/domain-model.md) and [wire format](project-format.md) own the data. The sections below describe the original execution and failure-handling proposals.

## Execution model

Use one dedicated [Web Worker](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers) for an active import, project read or serialization job. It operates on a temporary candidate or immutable snapshot. It cannot apply changes or drive file pickers. The main thread owns the active project, editor, focus, ordinary selectors and write handles. The service worker has a separate job delivering the application.

Identify each job by session generation, operation ID and starting revision. Reopening the same project creates a new generation even if its stored ID is identical. A newer read supersedes the earlier read. Cancel or terminate obsolete workers and ignore late progress, errors and completions. If work changes during a read, recheck replacement consent against the latest revision. Never silently apply an old preview. Serialize writes and resolve pending writes before switching projects.

Transfer large byte buffers where ownership can move. Account for structured copies when passing records. Keep only compact preview summaries on the UI while the worker holds an unaccepted candidate. Release canceled candidates and object URLs. Measure peak memory with the current project, candidate, serialized bytes and canonical form present. [Web Crypto digest](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest) requires a complete input. Chunked parsing alone does not bound memory. Establish documented limits for file size, rows, nesting and field lengths from [profiling](../validation/engineering-qa.md) before release. Reject oversized input with a reason and retain the active project.

## Market and squad CSV

1. Capture the user-selected file and intended action. Fingerprint the original bytes. Decode strict UTF-8 with an optional leading BOM. Flag invalid decoding rather than silently changing player names.
2. Use [Papa Parse](https://www.papaparse.com/docs) locally with comma delimiter, quoted fields, positional arrays, string values and no automatic header mapping or type conversion. The surrounding worker owns concurrency. Keep an ordered first row. Do not split text on commas or newlines.
3. Check reported parse errors, quoting, field count and logical row widths independently. Accept a final line ending. Flag unexplained interior blank records, shifted columns or malformed input before acceptance. Test commas in positions and money, line breaks in quotes, accents and duplicate headings. Keep literal zero, blank, dash and unavailable markers distinct.
4. Map and normalize through the versioned [42-column mapping](../data/market-contract.md). Retain raw evidence for mapped cells and remove excluded values before transfer. Attach errors to the source, logical record, column and reason. Separate blocking schema failures from row-level exclusions and optional evidence warnings.
5. Preview counts, scope, units and ambiguity. Show a count discrepancy if supplied. Confirm explicitly before publishing a market or attaching a single same-save comparator. A problem in a squad row cannot erase the existing market. A failed read leaves the prior project and draft intact.

## Deterministic calculations

Use pure TypeScript functions and exact integer or rational intermediates. Keep decimal strings and bounded integer cents at the JSON boundary. Use native BigInt internally where intermediate products could exceed exact number bounds. Convert only after range checks. Do not place BigInt in portable JSON.

- Parse reported decimals as scaled values. Preserve the exported two-decimal ranking rate when valid. Apply the [ST01 consistency rules](../analysis/strikers.md) against total and minutes. For a derived nonnegative rate, propose nearest hundredth with exact halfway cases rounded up. Label it calculated. Keep this convention versioned and verify against FM examples before approval.
- A quarter of a hundredth is sufficient for the interpolated quartiles of two-decimal rates. At a threshold of 0.455 the exact comparison is 182 quarter-hundredths. A displayed 0.45 gives 180 and fails. A displayed 0.46 gives 184 and passes. Never round the threshold before inclusion. Break display-order ties deterministically without removing tied candidates.
- Convert monetary abbreviations exactly. Treat the EUR 25m cap as 2,500,000,000 cents. Compare annualized wages before display rounding. Compare price endpoints and availability separately. A quote cannot overwrite an imported valuation. Keep unknown wages visible under the chosen policy.
- Return result IDs with reason codes for exclusions, missing evidence, scope uncertainty and financial checks. Share the same calculation between preview and committed views. Only an accepted change affects the workspace.

## Validate a portable project

Use one [JSON Schema 2020-12](https://ajv.js.org/json-schema.html) definition per supported file version when implementation begins. Generate [Ajv standalone validators](https://ajv.js.org/standalone.html) at build time in strict mode. Bundle local schemas, disallow remote references and keep coercion, inserted defaults and automatic removal of fields disabled. Generate or check wire types against that definition. Keep domain types separate. Avoid parallel Zod and JSON Schema definitions for the same payload.

1. Enforce size and depth limits. Use the [jsonc-parser visitor](https://github.com/microsoft/node-jsonc-parser) as a token inspection step. Reject every syntax diagnostic, comments, trailing commas, duplicate decoded keys within each object, malformed Unicode and unsafe numeric tokens before ordinary JSON materialization. Escaped and literal spellings of the same key collide. The parser's recovery behavior must never make a damaged project acceptable. A schema validator alone cannot see an overwritten property.
2. Require strict JSON syntax and a recognized envelope. Validate the format and supported structural version without guessing. Reject unknown mandatory structure. Validate the version-specific document without mutations.
3. Follow [local integrity rules](local-projects.md) for the original document before migration or correction. Proposed canonicalizer is [canonicalize](https://github.com/erdtman/canonicalize), contingent on browser bundling and independent [RFC 8785](https://www.rfc-editor.org/rfc/rfc8785.html) examples. Omit only the project digest value property. Keep algorithm, canonicalization identifier and all other metadata. The independent CSV fingerprint can only be rechecked if the CSV is supplied.
4. Check identity uniqueness, resolution of every reference, distinct comparison slots, named quote ownership and kind, valid dates, explicit periods, ordered money bounds, raw versus normalized evidence and scope compatibility. Preserve legitimately unknown cells. Reject structural contradictions. A valid checksum cannot establish these relationships.
5. Resolve mapping and method versions. If inputs can be safely inspected but the recorded analytical method is absent, show read-only evidence. Never rank using substitute rules. Any supported migration writes a separate copy. Recompute derived views before switching to the candidate. Move only after unsaved work is resolved.

## Save protocol

Use standard file input for opening. Offer a download everywhere and feature-detect the [direct save picker](https://developer.mozilla.org/en-US/docs/Web/API/Window/showSaveFilePicker) on secure origins. Obtain the handle in the [confirming user gesture](https://developer.chrome.com/docs/capabilities/web-apis/file-system-access) before asynchronous serialization. Do not save browser handles in JSON.

| Event | Required behavior |
|---|---|
| Dirty draft at Save | Apply and save validates and commits the named draft. Discard draft and save explicitly excludes it. Cancel preserves the draft. An invalid draft cannot be written as applied. |
| Start write | Capture the exact applied revision N and its generation. Keep an immutable reference during the picker and serialization. Validate the outgoing document, assign save time, canonicalize and compute the checksum. |
| Direct write closes successfully | Mark only revision N as written. If revision N+1 exists, keep Changes since save. Never clear a newer draft or another project's status. |
| Canceled picker, write failure or rejected close | Preserve the workspace and previous confirmed revision. Explain the failure and offer Retry or Save as. Never silently switch to downloading after a deliberate cancellation. |
| Download fallback | Show Download requested. A [download attribute](https://developer.mozilla.org/en-US/docs/Web/API/HTMLAnchorElement/download) cannot establish receipt. Keep the file action explicit and permit local verification by reopening the downloaded copy. |
| Offline restart | Restore only verified applied state. Recompute filters and results. Keep notes verbatim, named targets independent and no comparison link for a single-player investigation. |

A failed Save as must leave the original file untouched. Browser exit warnings are best effort. A crash can lose unsaved work. Keep this limitation visible in the [file experience](local-projects.md).

## Competing files and delayed confirmation | M3.4

- Verify a downloaded file in an isolated candidate against the captured revision and expected digest. Verification is separate from Open project. It must never replace the active workspace or clear a later revision. If the old session is unavailable, report file validity only.
- Before overwriting a known destination, compare its current contents with the last observed file fingerprint. A shared project ID cannot identify a particular copy. If the destination changed or its identity cannot be established, offer a distinct Save as or explicit conflict resolution. Never merge automatically. A canceled conflict leaves edits dirty.
- Test two tabs loading the same file, one writing first and the other attempting a stale save. Also test an external replacement. A preflight check cannot guarantee atomic exclusion of a simultaneous external writer. Use separate copies when exclusive access cannot be established.
