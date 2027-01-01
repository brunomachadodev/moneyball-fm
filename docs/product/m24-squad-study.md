# M24 design study | Who would this signing replace?

Historical baseline. See [M24 implementation and testing](../delivery/m24.md) for the retained selection, versioned files and replacement plan.

1 January 2027 · Synthetic investigation only · [Current comparison behavior](player-comparison.md) · [Current file format](../architecture/project-format.md) · [M23.1 preview](../delivery/m23-interactive.md)

## Decision to test

A striker can be a useful reserve even if the starter creates more chances. Keep the candidate fixed on the left. Let the manager switch the right side among explicitly selected players from one First Team source without repeating the import. Make the job visible through the named comparison. Do not infer a depth order from minutes, wages, age or name. Market discovery and the original pair must survive with zero, one or several squad records.

## What works today

Used the production preview offline. Imported the built-in fictional market, explicitly confirmed its fictional period and competition, and applied a €15m transfer cap. Twenty-four eligible players, six leads, three full fits and two crossing ranges. Compared the two featured players at 0.58 and 0.55. The source for the four alternatives below was a separate, invented four-row squad CSV. All figures are per 90 excluding penalties unless a total is indicated.

| Project copy | Minutes | Expected goals total | Rate | Candidate minus incumbent | Interpretation |
|---|---:|---:|---:|---:|---|
| 01 Market | — | — | — | — | Discovery without attachments |
| 02 Starter | 1,800 | 12.20 | 0.61 | −0.03 | No observed scoring advantage over the starter |
| 03 Reserve | 1,350 | 5.40 | 0.36 | +0.22 | A possible depth option. Still check role and wages |
| 04 Prospect | 720 | 5.20 | 0.65 | −0.07 | Provisional. Short exposure remains visible |
| 05 Missing | Missing | Missing | Missing | Withheld | Five goals are insufficient. Context only |

The first run confirmed squad scope alone and correctly withheld the expected difference because the market was unconfirmed. Repeated with both fictional scopes confirmed for Practice season and Practice League. Created five independent format-1 downloads through the real UI. Reopened every file offline, verified the displayed state and restored the original 0.03 market advantage from all four attachments. The local practice archive also contains the four-row CSV and a short guide. Its seven entries matched the source files. These figures do not describe Valencia. No actual player or private export is part of the kit.

This demonstrates why a switcher could help. Each switch currently requires a replacement and a new selection. It does not prove a multi-player file can migrate safely. The [real Valencia default view](../delivery/m14-imports.md) is still missing required statistics. No fictional row can fill that gap.

## Proposed journey

1. **Market only.** Keep Discover, Market charts, Test a budget and the existing pair unchanged. From Compare with my squad, offer the current manual single player or an explicit First Team import. A manager can leave at any point.
2. **Review one source.** Show source count versus expected, scope, save confirmation and club. List Player, club, position, minutes, scoring rate and any reason a difference is unavailable. Distinguish repeated names by club and original record number. Require explicit inclusion for each context-only observation. A count mismatch still needs its own acknowledgment. Never join on display name.
3. **Choose the comparison.** Show a selection preview such as “3 selected · 2 comparable · 1 context only”. Let the manager choose the first opponent explicitly. Keep a clear route to Restore market player. Switching opponents only changes the right column and the explanation of evidence. Reuse current scope checks on every change. The short-sample warning is independent of compatibility.
4. **Replace or remove.** Name the affected rows and corrections before replacing the source. Cancel keeps the current opponent and any edits. Removing the active row restores the market pair or returns to a single candidate. Never pick another incumbent silently.
5. **Reopen offline.** Restore the exact opponent and original ordered market slots. Keep all squad observations outside eligibility, fee groups, charts, market reviews and percentile denominators. Confirm the benchmark before and after every switch.

## File decision before implementation

Prefer a single optional First Team source and an explicit selected squad player ID over an array of unrelated imports. One source can carry multiple explicitly retained rows with the original record numbers, row count, digest, mapping and shared scope. Keep one manual attachment for the first iteration. Mixing evidence across periods and tracking another season belong to M25.

Format 1 explicitly retains one row. A multiple-row attachment or new persisted opponent reference requires a new structural version, a separate validator and a reviewed migration plan. Avoid repurposing the existing market right slot. Keep the current reader and writer operational while the upgrade is optional.

| Starting state | Proposed copy behavior | Rejection or recovery |
|---|---|---|
| No attachment | Preserve null source and no squad selection | Any active squad reference is invalid |
| One retained row | Preserve the source, row identity, player ID, original source count, scope and corrections. Carry the remembered opponent separately from whether the overlay is active | Never reconstruct omitted rows from a count or digest |
| New multiple selection | Require unique scoped player references, a single source and explicit active opponent when the overlay is visible | Reject repeated record numbers, dangling references, market ID collisions and mismatched saves before changing the current project |
| Older reader opens newer file | Explain the required reader version | No silent downgrade, overwrite or discarded rows |

Use [the local project rules](../architecture/local-projects.md) for integrity and draft protection. Verify the original before transformation, construct an isolated candidate, validate all references, recalculate from evidence, write a separately named copy, and verify it before treating the upgrade as complete. A failed write or cancel preserves the original and current workspace. No automatic migration during import.

## Proposed gates

- Decide whether users need several incumbents **saved together** or just a temporary preview before replacing one. Temporary preview can use the existing one-row file contract if it clearly states which single row will survive reopening. Avoid shipping two competing workflows.
- Rehearse with zero, one, and four synthetic rows plus duplicate names, an omitted club, an incompatible period and wrong-save rejection. The candidate and the 24-player population must remain unchanged. Verify save cancellation, replacement rollback, repeated switching, keyboard return and unknown-version rejection.
- Keep live capture qualification separate. A fresh First Team export with minutes and non-penalty expected goals is still needed for real-save claims. Neither the attached kit nor the existing context-only export qualifies the new workflow.
