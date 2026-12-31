# Engineering QA | Technical release evidence

Use the [release record](../delivery/release.md) to link evidence to work items. The [roadmap](../delivery/roadmap.md) stages the minimal offline proof at M3 and full qualification at M8.

**Qualification protocol.** See [M8 results](../delivery/m8-evidence.md). The [MVP checks](mvp-acceptance.md) own product acceptance. This document assigns technical evidence for each check under the [architecture proposal](../architecture/technical-design.md). The [data pipeline](../architecture/data-pipeline.md) defines operation ordering.

## Proof order after implementation approval

1. Prove one complete local round trip on the production build. Import a synthetic market, inspect one striker, apply a note, save, close and reopen without the original CSV. Test direct write and download paths. Do this before broad UI work.
2. Reproduce the private [LaLiga reference results](v3-interactions.md) on the manager's device. Compare the same numbers with independently worked examples. Verify the filter mode after reopening. Do not build expected values by calling the function being tested.
3. Exercise selection, comparisons, partial quotes, error recovery and late operations. Repeat with a second comparable export. Finish with accessibility, offline delivery and the manager's spreadsheet comparison.

Use [Vitest](https://vitest.dev/guide/) for domain rules, adapters with controlled failures and application transitions. Run [Playwright](https://playwright.dev/docs/browsers) against a production static build on a stable origin. Use labelled controls and visible results. Automated fixtures must be invented, including names and comments. Keep private exports, portable files, screenshots, traces and reports containing personal data outside Git and shared automation.

## Coverage by acceptance check

| Gate | Automated evidence planned | Additional evidence |
|---|---|---|
| A1 | UTF-8 BOM, accents, quoted commas and line breaks, malformed records, interior blanks, missing non-penalty field, unexpected count, duplicate columns and unsupported units. | Inspect Shots 23 and Expires 33 and 38 on the original file. Reject the incomplete squad schema as a market. |
| A2 | No squad, no budget, missing denominators, zero versus unavailable, provisional scope and cancel. | Reconcile 125 imported, 31 eligible, median 0.39 and nine leads against the local CSV. |
| A3 | Null versus zero cap, preview, cancel, apply and undo. Exercise 24, 25, 28, 30 and 33 million. Expect six visible and 2, 3, 4, 5 and 6 full fits. | Check both tied leaders at 28 and explanations after a budget change. |
| A4 | Dynamic and fixed threshold at 895, 900 and 1,200 minutes. Verify 0.455 interpolation, age, missing wages and the under-20 fallback. | Reopen indistinguishable baseline views. At 1,200 confirm four versus six visible. |
| A5 | Select across page boundaries, reverse sort, hide C, inspect a third player, cancel replacement and bookmark only C. | Verify selection order, named fallback and keyboard focus after return. |
| A6 | Replace an opponent with manual and CSV comparators. Suppress deltas for unknown scope. Remove attachment without changing the market pair. | Check the incomplete 29-row example. Use invented compatible evidence for a positive case. |
| A7 | Apply dated terms for C only, separate wage dates and periods, explicit zero and independent Undo. Reject cross-player and wrong-kind references. | Confirm an unaided manager can distinguish valuation, current pay and requested pay. |
| A8 | Exercise every draft resolution, invalid input, blank and historical notes, switching players and updates while editing. | Confirm the labels distinguish applying, saving and actual receipt. |
| A9 | Reopen an exported copy in a second clean browser context after provisioning the app. Compare all applied choices, group, slots, return path, scope, note and decision. | Transfer to another device with no CSV and no prior project state. Repeat the no-pair path. |
| A10 | Fail or delay reads, writes and stream closure. Use duplicate escaped keys, wrong types, invalid references with a consistent checksum, unsupported versions, read-only method fallback and canonical reference examples. | Use a real browser picker, cancellation, permission denial and download receipt. Inspect the original and second copy independently. |
| A11 | Offline launch and request audit below. Add [axe through Playwright](https://playwright.dev/docs/accessibility-testing) on all six states including errors and overlays. | Keyboard only, 200% zoom, contrast, visible focus, status announcements and NVDA on Windows. Change only the second player's decision. |
| A12 | Prepare reproducible tasks and record the build and reference evidence. | Manager times preparation, analysis and return against the spreadsheet on both markets. Only live observations can satisfy this gate. |

## Failure experiments

| Intervention | Expected result |
|---|---|
| Start import X, then start Y. Complete X last. | X cannot replace Y or clear Y's errors. The active project survives a failed Y. |
| Open a valid candidate. Edit the current project during validation. | Recheck the current revision and resolve the new edits before replacement. |
| Save revision N, edit C to create N+1, then finish writing N. | Reopening that copy shows N. The editor still shows N+1 with unsaved changes. Retry writes the newer state. |
| Cancel Save as or reject stream close. | Preserve the prior confirmed file, current edits and a retry path. Never display success or start a second transfer. |
| Download initiated without confirmed receipt. | Show Download requested. Verify by opening the actual downloaded file independently. |
| Offer a new application release while another tab holds a draft. | Defer activation and reload. Resolve outstanding work explicitly. A failed update leaves the previous working release available. |

## Browser and offline matrix

- **Primary desktop runs.** Test installed stable Chrome and Edge on Windows with actual file dialogs when supported. Record browser, OS, release and file capability. Test Firefox with ordinary open and download. Also force the fallback in a primary browser. Playwright engines alone do not establish native dialog behavior.
- **Offline delivery.** Enable the service worker. Provision the app without user data, confirm the full release is active, close every tab, stop the test origin server and disconnect the network. Relaunch using that provisioned profile. Import, save and reopen with all views, fonts and worker resources available. Repeat on a second clean, separately provisioned profile. Use [browser-context offline control](https://playwright.dev/docs/api/class-browsercontext#browser-context-set-offline) for automation and a disconnected device for final confirmation. Test incomplete cache recovery separately. Reprovision the same origin after cache eviction and verify the external project remains usable.
- **Independent network audit.** [Playwright documents missing routing events with service workers](https://playwright.dev/docs/network#missing-network-events-and-service-workers). In a separate online run block service workers, allow only exact packaged asset URLs and fail on unexpected destinations, parameters or request bodies. Repeat with the worker enabled using browser-level network evidence. Inspect Cache Storage and browser storage for a distinctive synthetic note and player data. Verify no CSV, project, drafts or handles survive outside the selected file. Record browser-managed download history separately from app storage.
- **File correctness.** Keep a fixed set of independently prepared format examples. Test canonicalization with varied key order, Unicode and nested objects. Verify a byte change in the CSV affects its own fingerprint. A changed project value with a stale checksum fails. A structurally wrong but intact file fails semantic validation. Use the [contract walkthrough](contract-checks.md) for the two-file comparison.

## Capacity and decision thresholds

Measure the 125-row baseline, then synthetic 1,000 and 10,000-row markets with 42 columns, long labels, missing wages, duplicate headers and mixed prices. The larger sizes are stress probes. They do not establish that FM can export that many rows correctly.

Record machine, browser, dataset bytes, serialized bytes and build. Separate cold launch from warm operation. Measure import to preview, accepted import to first results, save preparation, reopen to interactive state, peak memory including the old workspace, and filter or sort to visible update. Exclude time waiting for a human file choice. Repeat at least 30 representative edits for interactive measurements and report the 95th percentile, raw samples and any stalled input. Check cancellation and result consistency at each size.

Use 200 ms at the 95th percentile for warm filter and sort updates as a provisional investigation trigger, not a measured guarantee. Profile calculation, copying and rendering separately. If computation dominates, move that work to a revision-aware worker. If rendering dominates, reduce rendered rows and measure again before considering virtualization. If file operations exceed memory headroom, reduce copies and establish a tested input limit before release. A smaller capability claim is preferable to silent truncation. See [measured workloads and guards](../delivery/m8-evidence.md#m83--capacity). For the later offline benchmark, including filter previews, notes and the separate 25,000-row experiment, follow [M12](../delivery/m12-performance.md).

Track remaining checks in the [release record](../delivery/release.md). A passing source audit does not substitute for A1-A12.
