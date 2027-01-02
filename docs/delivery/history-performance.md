# History performance | 1 January 2027

[Storage contract](../architecture/project-format.md#compressed-container) · [Previous capacity study](compressed-projects.md) · [Code map](../architecture/code-map.md)

## Workload

Use the private English 42-column F8 Player Search export from the [wide market study](wide-markets.md). FM build and match coverage remain unverified. The benchmark simulates the own-club exclusion and uses no squad. On Node 26.15.1 with Chromium 161.0.8219.4 in WSL, run a production build and the [Playwright benchmark](../../scripts/history-benchmark.mjs).

```sh
npm run build
MARKET="/path/to/reference.csv" node scripts/history-benchmark.mjs
```

This harness expects the specific 10,000-row reference with 157 leads, one physical line per record. Use the same script and dependencies with baseline commit `09d9839` in a separate checkout. All browser operations after offline readiness run disconnected. Each timed attachment includes preparing a rotated CSV, importing and completing the date and competition form. Each link time includes opening the picker, searching, choosing and confirming. Restore includes reload. Save measures download completion. Independent decoding and assertions are outside the timed save. Reported heap is the renderer's retained JavaScript heap after forced garbage collection. It excludes worker and peak process memory, native allocations and other apps.

## Measurements

Two runs per build, each in a new browser. Times below are arithmetic means in seconds. Heap sizes use decimal MB. Treat small changes as noise.

| Measure | Before | After |
|---|---:|---:|
| Import 10,000 rows | 1.650 | 1.160 |
| Market heap, MB | 57.46 | 14.35 |
| Save market | 2.517 | 2.017 |
| Restore market | 2.707 | 2.367 |
| Attach first snapshot | 5.932 | 1.132 |
| Link first snapshot | 4.780 | 0.174 |
| Attach second snapshot | 5.989 | 1.311 |
| Link second snapshot | 6.239 | 0.184 |
| Attach third snapshot | 9.344 | 1.043 |
| Link third snapshot | 8.867 | 0.180 |
| Archive heap, MB | 206.78 | 35.43 |
| Save archive | 6.553 | 5.762 |
| Verify downloaded archive | 6.363 | 6.367 |
| Restore archive | 8.638 | 5.978 |
| Restored heap, MB | 203.72 | 34.24 |

Retained archive heap fell 82.9%. Verification was essentially unchanged. An intermediate build took 7.15 seconds to save the archive. After validating repeated cells once per source and field, the two final saves were 6.278 and 5.245 seconds against 6.609 and 6.497 at baseline. Final restore ranged from 5.080 to 6.875 seconds. The limited sample cannot establish latency guarantees.

The three simulated files rotate records by one, two and three positions. No additional save evidence was inferred. The benchmark checks the active source digest, 10,000 active rows, each archive's mapped raw values, one explicit link per archive, correct row identity and 157 leads. It verifies the downloaded copy, restores four observations while offline and rejects the next row above 40,000. The first baseline run preceded the additional raw-value assertions. The repeated baseline and both final runs include them.

## Implementation constraints

- At 500+ rows per market source, share equivalent cells only within the same mapped field and source. Raw strings are exact keys. Never share player IDs, row objects or evidence across sources. When reconstructing compressed data, derive cells from original raw values before sharing. Expanded legacy files pass validation before sharing.
- Corrections copy the affected path. Never mutate an imported cell, row or array. Each market validator checks row shape and field membership, then checks every distinct cell object against a fresh parse once per field per validation. The source-local cache ends with that validation.
- Use the same compact row representation for capacity measurement and persistence. Weak caches keyed by immutable row and array identities store byte counts. Recalculate metadata and changed rows. A link replaces one row and its containing array. New attachments check scope, dates, source reuse, legacy compatibility and aggregate count. Link controls continue to enforce profile confirmation and one-to-one identity.
- For compressed projects at or below 32 MiB compact UTF-8, use this size check to avoid writing and compressing a temporary project on every attachment and link. The remaining space covers gzip overhead and Base64 expansion. Plain projects and larger compact payloads retain exact worker preflight. Full validation, canonical encoding, integrity checks, copy protection and the 64 MiB limits remain in place for persistence. No project format changes.

## Independent engineering review

The reviewer found a format 1 edge case where an existing squad could share its market digest. That file still opens, but format 3 cannot represent the collision. Reject the attachment before changing the investigation and explain how to remove or replace the squad. Added a 1,000-row regression test. The reviewer also requested explicit assertion of link counts and raw evidence, measurement boundaries and reporting of slower runs. The implementation agent ran the checks. [Tests](../../tests/unit/compression.test.ts) cover corrections with shared cells, modified units and fields, accurate compact lengths across link, note and unlink, and the large-payload fallback.

## Qualification

Production build, both TypeScript checks, 77 unit and 67 browser tests passed with the Toolkit replay directory configured. The private 125-row reference replay retained 74 usable, 31 eligible and nine leads. The incomplete squad remained context only. The Windows smoke test passed, including the intentional incomplete-package rejection. ZIP integrity and bundled asset equality passed. No installation performed.

Unsigned portable SHA-256 `8c4ae336029a1261f3fcc9c25b1b9c49a5896baffd3479e57b75fab429e95266`. Setup SHA-256 `d5a26b97ea9fea9103ffafe5e2ef7ebf20ef409d9a02346ce2f7aaa3c854ef8a`.

Still open are full-size Windows measurements, peak process memory and genuinely distinct same-save observations. No file format, market capacity or release gate changes.
