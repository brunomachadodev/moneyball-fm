# M3 — Portable local investigations

2026-12-29 · 3023036 · app 0.1.0 · format 1 · ST01 0.2 · English mapping 1 · WSL2 Ubuntu 22.04.5 · Playwright Chromium 161.0.8219.4 headless · Codex engineering run. [M3 backlog](backlog.md#m3-project-files) only. The [release gates](release.md) remain pending.

## Acceptance

Use [local setup](../../README.md#run-locally). Both strict TypeScript builds and the production bundle passed. The existing build plugin deprecation warning remains. [Unit checks](../../tests/unit/project.test.ts) and [browser scenarios](../../tests/e2e/projects.spec.ts) use invented data. The initial run passed 43 unit and 14 browser tests.

| Item | Result | Starting condition, intervention and observed outcome |
|---|---|---|
| M3.1 | Passed | Imported with no squad, selected a representative and applied a note. Undo restored blank text. Pending drafts blocked switching. Cancel preserved the draft, discard omitted it and apply included it. No bookmark, decision or comparison was created by the note. |
| M3.2 | Passed | Round-tripped the full envelope including a manual attachment, inspection, two independent slots, navigation, quote and non-member review. Replaced and removed a minutes correction, recovering the original. Preserved unresolved evidence. Rejected duplicate decoded keys, unsafe tokens, bad dates, wrong units, changed cells, broken links and wrong quote ownership even after recalculating checksums. Tested canonical ordering and independent SHA-256 verification. |
| M3.3 | Passed | Used direct streams and actual browser downloads. Damaged input kept the active project. An unsupported method offered read-only evidence and an explicit separate ST01 copy. A late read required replacement consent after a newer edit. |
| M3.4 | Passed | Simulated cancellation, permission denial and rejected close left the original bytes and new edits intact. Delayed write N left N+1 dirty. Verified an older download without replacing newer text. Two tabs shared a file, the stale writer was blocked and an external change was detected. |
| M3.5 | Passed | Both invented and private investigations opened in an independently provisioned offline profile, after closing the original browser and stopping the host. No CSV was selected on reopening. Both direct and downloaded copies restored the applied note. |

## Private reproduction and baseline

Use only the [reference export](../validation/st01-experiment.md#population-and-reproducibility) and temporary profiles outside the checkout. Keep recordings off. Confirm the fingerprint, choose the pre-excluded club setting, apply EUR 25m, select the first record and apply a rehearsal note. Save, download and verify. Confirm the note references the first player ID, with neither squad nor bookmark. Close the browser. Stop the host and verify a fetch fails. With a separate pre-provisioned profile offline, open each saved copy independently. Confirm 125 players, 42 mapped headings, 31 eligible, nine leads and six shown with three fits and three overlaps. Preview 1,200 minutes. Both copies returned four results under Top quarter and six with a fixed 0.45 minimum. All observations matched. Temporary private files and profiles were removed.

One baseline run read 31,713 CSV bytes and wrote 634,599 project bytes. Chromium page JS heap snapshots were approximately 3.4 MB at launch, 5.7 MB after import, 22.2 MB after direct save and 13.2–13.3 MB after reopening. Summed browser-process RSS sampled roughly every 25 ms peaked around 512 MiB including browser and worker overhead. Shared pages can be counted more than once. Heap readings exclude isolated worker heaps. This is a single reference measurement, not a performance guarantee or a qualified file size limit.

## What remains unproven

The automation substituted the native picker with a browser origin-private file handle. Chromium performed actual stream writes and closes. Failure paths used injected faults. Windows native dialogs, OS permissions, another physical device, Firefox, manual accessibility and larger stress probes remain for release testing. No native picker claim follows from headless automation. The 64 MiB file and 32-level JSON depth limits are provisional. Web Locks coordinate cooperating same-origin writers. A simultaneous external write after the content check remains possible.

The v1 model carries later-screen choices without implementing those screens. The current UI provides one note editor, no shortlist or comparison workflow. No crash recovery, encryption or automatic backup is provided. Closing an unsaved tab can lose work.

## Independent engineering review

The reviewer inspected d1e2fb0 and identified an incorrect saved indication after an external replacement, a filter input wider than the wire format and ambiguous draft status. Revision 3023036 invalidated confirmation on a destination conflict, retained the old fingerprint to prevent an unsafe retry, displayed unsaved drafts separately and aligned rate input with the schema. The two-tab regression now checks that recovery writes a new copy with the current note while the external bytes remain unchanged.

The corrected revision passed all 57 automated tests from a clean clone including schema generation. npm ci reported zero known vulnerabilities. Both private offline replays passed again. The reviewer inspected the fixes and their regression tests and cleared M4 with no outstanding M3 blockers. The reviewer used source and anonymized evidence only.
