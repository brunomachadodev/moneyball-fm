# Moneyball implementation map

Start from the [roadmap](../delivery/roadmap.md), [decisions](../decisions.md) and owning contract. For a change, follow one row across the table. Add a regression test to the matching suite. Keep domain rules independent of React and browser APIs.

| Change | Contract and implementation | First checks |
|---|---|---|
| F8 market or squad | [Market contract](../data/market-contract.md) → [reader](../../src/import/reader.ts) → [field mapping](../../src/import/evidence.ts) → [quality](../../src/import/quality.ts). Market and squad workers retain their own candidate. | [Market](../../tests/unit/market.test.ts), [quality](../../tests/unit/quality.test.ts), [import journeys](../../tests/e2e/import.spec.ts) |
| Toolkit pairs | [M20a](m20a-pairs.md) → [receipt validation](../../src/import/pair.ts) → [preview](../../src/ui/Pair.tsx). Only synthetic replay is admitted. | [Pair unit tests](../../tests/unit/pair.test.ts), [pair journeys](../../tests/e2e/pairs.spec.ts) and a fresh six-pair matrix |
| Ranking or affordability | [ST01](../analysis/strikers.md) and [M11](../analysis/m11-audit.md) → [rates](../../src/analysis/rates.ts), [costs](../../src/analysis/costs.ts), [discovery](../../src/analysis/discover.ts). Keep the reference cohort independent of budget. | [Analysis](../../tests/unit/analysis.test.ts) and [discovery](../../tests/e2e/discovery.spec.ts) |
| Discover or Explorer | [App](../../src/ui/App.tsx) routes to [Analysis](../../src/ui/Analysis.tsx) or [Explorer](../../src/ui/Explorer.tsx). [FilterEditor](../../src/ui/FilterEditor.tsx) owns shared decimal entry, validation, labels and preview announcements. Apply and cancel remain with the caller. | [Discovery](../../tests/e2e/discovery.spec.ts), [import](../../tests/e2e/import.spec.ts) |
| Comparison or decisions | [Comparison](../../src/project/comparison.ts) and [recruitment](../../src/project/recruitment.ts) operate on project data. The [controller](../../src/ui/useProject.ts) owns session and file actions. | [Comparison](../../tests/e2e/comparison.spec.ts), [recruitment](../../tests/e2e/recruitment.spec.ts) |
| Save or reopen | [Format 1](project-format.md) → [schema](../../src/project/schema.ts), [semantics](../../src/project/check.ts), [codec](../../src/project/codec.ts) and [file adapter](../../src/device/files.ts). Regenerate ignored validate.js via npm run schema. | [Project unit tests](../../tests/unit/project.test.ts), [project workflows](../../tests/e2e/projects.spec.ts) |
| Distribution | [Browser readiness](../../src/device/offline.ts), [service worker](../../src/sw.ts), [Windows packaging](../../desktop/Build.ps1) and [host](../../desktop/Moneyball.cs). | [Shell](../../tests/e2e/shell.spec.ts) and [desktop checks](../delivery/m13-desktop.md) |

## Cross-cutting rules

- File size ceilings live in [limits](../../src/device/limits.ts). Keep the 10,000-row CSV bound distinct from schema limits. [Digest](../../src/device/digest.ts) hashes bytes. CSV hashes cover the original bytes. Project integrity uses canonicalized content. A digest cannot authenticate a producer.
- The four task workers are [market](../../src/import/import.worker.ts), [squad](../../src/import/squad.worker.ts), [pair](../../src/import/pair.worker.ts) and [project](../../src/project/project.worker.ts). When adding one, check both TypeScript configs, cancellation, late replies, offline asset coverage and desktop packaging. The service worker is separate.
- [Playwright site](../../tests/e2e/site.ts) gives each test an isolated production host. [Actions](../../tests/e2e/actions.ts) contains repeated user steps. Keep scenario assertions in feature suites. After npm run build, use `npx playwright test tests/e2e/discovery.spec.ts` for a focused run. Run `npm run check` before handoff.
- Moneyball and Toolkit build independently. Exchange files and versioned evidence only. For a coordinated change record both revisions and run [the integration check](../delivery/m20a.md). Keep private data out of commits.

## Structural checkpoint · 1 January 2027

Three independent reviews covered the two codebases and library accuracy. Revision `9f982a1` moved shared filters out of Discover, consolidated byte limits and hashing and divided the 1,773-line browser file into seven workflow suites with isolated host lifetimes. The production check passed 58 unit tests including the optional replay matrix and 55 browser cases. Both repositories then accepted six fresh synthetic pairs from Toolkit `c11103b` after correcting the toolkit test loader. No scoring, project version, release status or live verification changed.
