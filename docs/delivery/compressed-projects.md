# Large market persistence | 1 January 2027

[Manager guide](../product/windows-quick-start.md#save-a-large-market) · [Container contract](../architecture/project-format.md#compressed-container) · [Code map](../architecture/code-map.md)

## Offline qualification

Used the private English 42-column F8 [wide market](wide-markets.md) and its previous plain format 1 project. FM build and match coverage remain unverified. No squad required. Reopened the old project offline, downloaded the compact copy and reopened it, then added three simulated historical CSVs. Rotate the original records by one, two and three positions while preserving the header. Use distinct test windows and link active row 1 to records 10,000, 9,999 and 9,998 respectively. The dates and links test persistence only. They do not measure real development.

| Case | File bytes | Save | Reopen |
|---|---:|---:|---:|
| Original plain market | 49,980,976 | Prior file | 5.39 s |
| Compressed market | 1,787,851 | 2.25 s | 2.95 s |
| Compressed market plus three full snapshots | 5,318,759 | 8.09 s | 8.96 s |

Single production Chromium run with networking disabled after offline readiness. Timings include automated UI steps and reload for compressed opens. These are observations on one machine. The single market shrank 96.4%. The 40,000-row download verified in 6.55 s. Snapshot additions took 4.42–9.37 s and identity confirmations 4.55–7.30 s including preflight. Compression reduces disk usage. This baseline held expanded evidence in memory. See the subsequent [history performance measurements](history-performance.md).

- Independently decoded both downloads. Checked all mapped active values against the old document, every archived value against its rotated original and each linked player ID. Confirmed 157 leads, three links, four observations and 29,997 unlinked archive rows. The next one-row CSV was blocked. No private exports or test projects are tracked.
- Production build, both TypeScript checks, 74 unit tests and 67 Chromium tests passed with Toolkit replay configured. [Compact tests](../../tests/unit/compression.test.ts) exercise the threshold, history, ignored fields, checksum, malformed payloads, duplicate keys, expansion bounds and invalid references. [Squad test](../../tests/unit/project.test.ts) preserves format 2 selection, corrections and decisions. [Direct editing](../../tests/e2e/compression.spec.ts) protects an older plain file and restores a separate compressed copy.
- Reference replay retained 125 market rows, 74 usable scoring rates, 31 eligible and nine leads. The 29-row incomplete squad remained context only. Windows smoke passed including the deliberate incomplete-package rejection. ZIP integrity and bundled assets matched the build. Setup and portable are unsigned. No installation performed.
- Portable SHA-256 `9c4bba729797a7f0f8f0c469f4e49d0c1f5abacee9d7bc232c31e20118094b24`. Setup SHA-256 `199f437e74f2c28f7152a9b28dc194f7be2cd936b30c21b3d0bd20a69b08dbab`.

## Independent engineering review

The reviewer flagged a 32 MiB compact cap that could strand valid larger legacy files. Raised the compact ceiling to the existing 64 MiB limit, omitted ignored cells, retained a plain fallback for container overhead and guarded the actual write type. Verification now returns only checksums after full validation to avoid copying the entire project back into an already populated UI. Documented the distinction between stored gzip checksums and plain canonical checksums. The implementing agent ran the tests after these changes.

Remaining checks include a full-size Windows desktop trial and a genuinely different same-save market. Older builds require the original plain file. Keep the original when saving the new copy.
