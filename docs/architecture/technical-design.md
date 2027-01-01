# Technical architecture | Desktop browser MVP

**M13 update.** The original browser baseline below remains supported. The [Windows desktop preview](../delivery/m13-desktop.md) supersedes the earlier deferral of packaging for Windows x64. The native host supplies local assets on first launch and shares the same interface, workers and portable files. Browser service-worker requirements apply to web delivery only.

**Historical design proposal.** For the implemented controller, worker boundaries and test locations follow the [code map](code-map.md). The [confirmed product decisions](../decisions.md) and [MVP boundary](../product/mvp.md) govern this choice. The stack and state-management discussion below records assumptions before M0.

## Decision

Build one client-side application with three destinations, Discover, Explorer and Shortlist. Use React, strict TypeScript and Vite. Keep the entire investigation on the device. A static host may deliver identical application files to every manager. It receives no CSVs, projects, notes, player IDs or analytical requests. No application backend, database, login or telemetry.

The first useful proof is to import one market, inspect B, apply a note, save, close and reopen offline without the CSV. The [technical checks](../validation/engineering-qa.md) must establish this before broadening the UI.

## Technology choices

| Area | Select for MVP | Why and when to revisit |
|---|---|---|
| UI and build | React, strict TypeScript, Vite, npm lockfile | Three interactive destinations share the same player state. Vue is viable, with no specific capability gap driving a switch. A full-stack framework adds routing and server conventions outside this workflow. Use a separate type check because [Vite transpiles TypeScript](https://vite.dev/guide/features.html) without checking types. See [React's build guidance](https://react.dev/learn/build-a-react-app-from-scratch) and [strict mode](https://www.typescriptlang.org/tsconfig/strict.html). |
| Presentation | Semantic HTML, CSS Modules and shared CSS custom properties | Preserve the v2 color, spacing, typography and focus rules. Bundle icons and any fonts locally. Avoid a general component suite until repeated controls justify it. Use built-in controls where their behavior meets [v3](../product/journey-v3.md). |
| State and navigation | Project reducer, split React contexts, pure selectors, explicit return destinations | Separate slow-changing observations from frequent view edits. [Reducer and context](https://react.dev/learn/scaling-up-with-reducer-and-context) fit one workspace. No remote query cache. Reconsider a selector store only after measuring excessive updates. Keep player names, filters and file paths out of URLs and browser history. |
| Explorer | Native table with labelled controls and client-side pagination | Three fixed presets need stable sort, headings and keyboard access. Start with 50 rows per page as a test setting. Defer TanStack Table until customization grows. Use explicit IDs if adopted because [default row selection uses indexes](https://tanstack.com/table/v8/docs/api/features/row-selection). Consider virtualization only after measuring rendering cost and testing assistive technology. |
| Analysis | Framework-independent TypeScript with scaled integers and exact ratios | Keep one tested calculation for cards, rows and comparison. No embedded SQL engine or WebAssembly dependency for a single market. Revisit if profiling identifies a calculation bottleneck. |
| Import and persistence | Papa Parse, JSON Schema 2020-12, Ajv standalone, duplicate-key scan, canonical JSON and Web Crypto | Use the [data pipeline](data-pipeline.md) for mapping, semantic checks and save safety. Schema and domain checks serve different purposes. No handwritten CSV splitting. |
| Offline distribution | Static build, vite-plugin-pwa with a generated Workbox service worker and user-confirmed updates | A packaged desktop wrapper would introduce platform builds and updates. Reconsider for guaranteed offline first launch, native associations or a need for stronger filesystem integration. |
| Quality | Vitest, Playwright, axe and manual testing | Unit checks cover exact values. Browser journeys, native file dialogs and manager testing cover different risks. See [test strategy](../validation/engineering-qa.md). |

Select compatible stable releases and record exact resolved versions, supported Node version, license review and lockfile when implementation is authorized. Node and npm are development tools. The manager needs only a compatible browser and a provisioned app. No package version or minimum browser version is claimed tested yet.

## Ownership and direction

| Responsibility | Owns | Boundary |
|---|---|---|
| Domain | [Identity and evidence](../data/domain-model.md), eligibility, ST01, financial comparisons, corrections and invariants | Takes explicit inputs and returns results and reasons. No React, DOM, browser files, clocks or networking. |
| Application | Apply, cancel, undo, revision tracking, operation sequencing, active project replacement and return paths | The single authority for state transitions. Receives results from file adapters. No scoring in event handlers. |
| UI | Screens, focus, accessible labels, pagination, field errors and unsaved prompts | Reads derived views and requests actions by ID. A component cannot mutate a player or silently select a quote. |
| Device adapters | File choice, byte decoding, CSV and JSON boundaries, background jobs, clock and ID generation | Return either a validated candidate or structured issues. No direct UI updates. |
| Application delivery | Versioned local assets and update readiness | Cache packaged resources only. No player records, object URLs, project handles or drafts in delivery caches. |

UI actions flow through the application to the domain. Domain outputs feed shared selectors and the UI. File reads flow through an adapter into an isolated candidate, then through the same domain checks as manual entry. Separate modules in one build suffice. No service boundary is needed.

## State and table behavior

1. **Applied project.** Keep one authoritative in-memory snapshot of the [portable document's](project-format.md) semantic content. Immutable observations and keyed lookups support edits by ID. Save metadata and integrity belong to file operations. Each accepted persisted change advances a session revision, including an undo. A reverted change may conservatively remain dirty.
2. **Draft.** Keep import previews, filter previews and player-bound review drafts separate. Switching players, applying updates, opening another file and exiting must respect pending edits. An explicit Apply changes one target. Discarding a draft does not erase earlier applied work. Undo holds a bounded session history of changes, without copying the entire CSV per edit.
3. **Derived views.** Freeze the eligible population before narrowing results. Cache its statistics by source, relevant corrections, scope, benchmark and method version. Then evaluate performance rule, financial classification, view filters, search and stable sort. Paginate last. A budget-only change recomputes classifications and featured reasons even when six IDs remain identical. A note edit never recalculates ST01.
4. **Navigation.** Discover passes the initial overlap choice to Explorer. Subsequent local choices remain distinct. Store the sort endpoint and direction, caller, inspected row, active review and two ordered comparison slots separately. Restore the page containing the anchor after sorting. Expose hidden selections with a reason. A selection never bookmarks the player. On narrow screens keep row identity and visible metric units.

## Deployment and offline promise

Target desktop Chrome and Edge first, with Firefox exercising the portable fallback. Qualify individual versions through the browser matrix. Keep the core flow usable with file selection and download, independent of direct-write capability. No mobile or native packaging promise.

- Distribute [Vite static assets](https://vite.dev/guide/static-deploy.html) on HTTPS. For offline provisioning without a public host, furnish the same asset bundle on a trusted local loopback static origin. A provisioned app or local copy is a prerequisite on a second device. The JSON file contains data only. Do not promise that double-clicking built HTML works. See [Vite deployment caveats](https://vite.dev/guide/troubleshooting).
- Precache every resource needed for import, analysis, the worker, file validation and all screens. Include lazy chunks in the release manifest. Declare offline readiness after successful installation, active control and verification of the required asset set. Test cold relaunch. [Service worker lifecycle](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) and [storage eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) mean a prior visit alone is insufficient. Missing assets require reprovisioning. User files remain separate.
- Use [prompted updates](https://vite-pwa-org.netlify.app/guide/prompt-for-update.html). Keep a new version waiting while a draft, unsaved project or file operation exists. Require explicit resolution and coordination across open tabs before activating or reloading. Leave a working installation intact if a new release fails. App release, project format, mapping and method versions change independently.
- Serve packaged dependencies locally. No remote fonts, analytics, hosted error reporting, background file sync or third-party calls. A static origin may receive ordinary asset and update requests when online. Allow no user content in them. Offline operation must pass with all external traffic unavailable.

## Independent technical review

| Reviewer | Recommendation or challenge | Disposition |
|---|---|---|
| Frontend architect | Keep the table semantic and paginated. Preserve the original caller and prevent update reloads from discarding work. | Adopted. Defer headless grids, virtualization and native packaging. |
| Data engineer | Positional CSV, exact boundaries, pre-parse duplicate detection, isolated heavy file work and bounded memory. | Adopted. Use one temporary file worker per active job. Keep ordinary ST01 filtering on the main thread until profiling justifies a move. |
| QA specialist | A completed save can describe an older revision. Service workers can hide requests from a browser test. Native dialogs need separate evidence. | Adopted. Require revision-aware writes, a separate network audit and real browser file checks. |

The reviews are independent design assessments. The [verification plan](../validation/engineering-qa.md) records what would change these choices.
