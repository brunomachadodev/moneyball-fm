# M15 · Dedicated market and squad capture

2026-12-31 · Research and independent design review complete. Implementation proposed. No change to either installed plugin, the app, or saved projects.

## Recommendation

Keep **FM27 Toolkit** as the home for FM-specific work. Give the manager two reusable views, **MB Market 01** and **MB Squad 01**, and retain the installed F8 exporter for the first trial. Start with the squad. The existing market already works. The biggest unknown is whether the First Team table can supply comparable evidence for one incumbent.

The daily goal is one deliberate capture per visible list. Opening and filtering a market is the manager's choice. The squad is optional. Moneyball previews local files, checks evidence and asks before replacing anything. One button that silently visits both screens would change FM state and risks collecting the wrong team. No evidence reviewed here establishes a supported API for that job.

- [View profiles, field mappings and live qualification](../data/m15-profiles.md)
- [Proposed capture protocol, failure handling and engineering review](../architecture/m15-capture.md)
- [Current M14 behavior and private replay](m14-imports.md)

## What the manager would do

| Step | Can do today | Proposed improvement |
|---|---|---|
| Set up once | Keep the working LaLiga view. Make a separate First Team custom view using the [repair guide](../product/windows-quick-start.md#repair-a-first-team-view). | Toolkit checks the correct screen, creates a missing named layout once or reuses an exact match. Keep Heffem presets intact. |
| Find players | Filter Player Database, note found vs shown, clear partial selections, hover and press F8. Choose the CSV and enter the intended count. | One foreground capture checks the actual view, columns, selection, page and stability. A local receipt accompanies a successful file. |
| Compare my player | Switch to First Team in the same save, select the stats view, F8, then Compare with my squad. Confirm the player, club, period and competitions. | The dedicated action refuses a wrong screen, prompts for senior-team confirmation and offers the checked file when choosing an incumbent. |
| Resume | Save and reopen the local project. | Same workflow. No exporter required for reopening. No automatic replacement or background access to a save. |

**Low-cost experiment.** If Player Database can show your own players, filter a separate search to your club with the working striker view. Confirm the incumbent actually appears and compare his minutes and non-penalty xG with First Team before using manual entry. Scouting visibility, loans, eligibility and competition scope can differ. This establishes at most one verified comparison. Never route a market search as an automatically trusted squad or add the incumbent to the peer group.

## Evidence from the two projects

Moneyball baseline `1328630`, sibling `fm27-toolkit` baseline `bcd683a` (originally `d245d14` before re-signing). The toolkit is an independent checkout. No clone dependency, symlink or shared installation path is required.

| Evidence | Interpretation |
|---|---|
| Toolkit README, RESEARCH and `player_view.py` | The archive tools describe or reproduce existing layouts. The compiler builds a candidate table definition. Neither produces player observations. Keep archive work separate from the daily path. |
| `companion/Layout.cs`, `Plugin.cs`, `ExportJob.cs` | Builder 0.4.0 accepts Player Search only. Creation and reuse lead to FM's local view-save dialog. A successful FMF envelope check says nothing about player rows or re-importability. |
| `studio/files.js` and `companion/StudioQueue.cs` | The existing JSON queue sends layout IDs. Its saved receipt pertains to an FMF. Keep Studio as an optional design tool. Do not turn a browser folder grant into unattended data capture. |
| Toolkit's historical trials | Four columns on 0.1.0 and ten on 0.2.0 were reported rendered. No live end-to-end evidence for the 0.4.0 queue, native dialog, new profiles or a First Team adapter. |
| Windows install checked read-only | Installed Builder DLL matched the 0.4.0 ZIP entry and generated binary byte-for-byte. Available startup log showed FM 27.2.1.2536568, BepInEx 6.0.0-be.793, **Heffem 2.2.3**, **Builder 0.2.0**, Exporter 1.1.0, successful skin version check and completed chainloader. The log does not establish 0.4.0 startup. |
| [Earlier CSV evidence](../validation/laliga-shots.md) and [M14](m14-imports.md) | English, EUR, annual pay, Heffem 2.1.6 on 2026-12-29. LaLiga 125 × 42 and Valencia 29 × 22. M15 compared headers only. Neither scope nor the new skin combination was requalified. |

## How much of an exporter already exists?

Sports Interactive describes [squad views and recruitment filters](https://www.footballmanager.com/the-dugout/maximising-your-first-hours-fm27) and [customisation](https://www.footballmanager.com/fm27/features/fm27-clearer-interface-smoother-navigation). The extraction details below come from community implementations. No joint Heffem guarantee was found.

1. [FM27 Exporter 1.1.0](https://github.com/v1adicke/FM27-Exporter/releases/tag/v1.1.0) matches the toolkit's reference commit `1e604c5`. The [27.2 heading incident](https://github.com/v1adicke/FM27-Exporter/issues/3) matters even at the correct row count. [TableView](https://github.com/v1adicke/FM27-Exporter/blob/1e604c500b6fc73a43d4eed1f6d1b07d07fb360e/src/FM27Exporter/TableView.cs) reads rendered headers and compares pane and cell order. Validate values under the actual headings at each supported scale.
2. [Settings](https://github.com/v1adicke/FM27-Exporter/blob/1e604c500b6fc73a43d4eed1f6d1b07d07fb360e/src/FM27Exporter/Settings.cs) and the local configuration agree on F8, a selection threshold of two, fast mode, 25,000 maximum rows and comma CSV alongside HTML and RTF. [ExportJob](https://github.com/v1adicke/FM27-Exporter/blob/1e604c500b6fc73a43d4eed1f6d1b07d07fb360e/src/FM27Exporter/ExportJob.cs) can restrict rows through selected indices or highlighted rows. A paginated table exports the current page. A single selection normally exports the list. A 29-row file alone cannot diagnose a 60-result search.
3. [FastList](https://github.com/v1adicke/FM27-Exporter/blob/1e604c500b6fc73a43d4eed1f6d1b07d07fb360e/src/FM27Exporter/FastList.cs) reveals virtual rows. [IndexedCollector](https://github.com/v1adicke/FM27-Exporter/blob/1e604c500b6fc73a43d4eed1f6d1b07d07fb360e/src/FM27Exporter.Core/IndexedCollector.cs) tracks indices, waits for bindings and can give up on a row. The job can switch to scrolling. It can write a file and signal success with missing, unsettled or capped rows. CSV alone loses those warnings. This is the strongest reason for eventual producer integration.
4. Hidden headings are removed in the job. [WithoutEmptyColumns](https://github.com/v1adicke/FM27-Exporter/blob/1e604c500b6fc73a43d4eed1f6d1b07d07fb360e/src/FM27Exporter.Core/ExportTable.cs) removes columns with **both** an empty heading and no values. Turning that option off cannot restore an omitted named statistic. The observed Valencia layout is consistent with a preset lacking the fields.
5. For a voluntary dedicated workflow, consider CSV only, timestamps, a private non-synced folder and `SelectedRowsMinimum = 0` for whole lists. This changes all F8 exports and disables intentional selection-only exports. Leave defaults alone during qualification. Never raise the Moneyball limits to match the plugin. Test the legacy path on the same frozen list if fast mode disagrees.

## Alternatives and decision threshold

| Path | Benefit | Cost and decision |
|---|---|---|
| Existing F8 plus toolkit profiles | Reuses the working collector. No new plugin for the first trial. | Cannot preserve capture warnings in CSV. Start here. |
| Upstream enhancement or maintained MIT adapter | Can report collector outcomes at their source, validate views and stage files atomically. | Prefer an upstream extension. If unavailable, pin and adapt one collector after the trial. Budget for patch retesting. No stable public post-export hook was identified in the inspected version. |
| [FM View Exporter](https://github.com/ElectroHugin/FM-View-Exporter) | Alternative F9 reader with CSV settings, scrolling controls and a documented column contract. | Different header and licensing conventions. Consider an isolated comparison if F8 misses data. A different collector still needs the right squad layout. |
| [Community FMF packs](https://github.com/cburns33/fm27-filters-and-views) or native layout export | Potential setup convenience across machines. | No row collection. Defer until clean import and subsequent data capture are verified. |
| Desktop watcher, log scraping or UI macros | Might save a file picker click. | Cannot prove the intended table or bind warnings to bytes reliably. Prefer an explicit paired import. |
| Save parsing, hidden ratings, direct database or memory access | Outside the visible evidence needed for this product. | Excluded. Avoid new save-version, privacy and fairness dependencies. |

## Suggested delivery order

1. **Offline toolkit work.** Separate layout selection from FMF publishing. Test target-specific profiles, shared squad context, collision handling, stale requests and recovery using fixtures. Keep View Studio optional.
2. **Live gate.** Run the [controlled trial](../data/m15-profiles.md#live-qualification) with the existing exporter. Stop if the squad cannot reproduce the correct player and scope. A faster collector will not resolve that.
3. **Dedicated capture only if justified.** If residual errors or repeated steps warrant it, implement the [producer and consumer contract](../architecture/m15-capture.md). Test the consumer first with synthetic pairs. Compare setup time, repeat actions, failures, lost columns, game responsiveness and corrected values against F8.
4. **Ship decision.** Require repeated correct results, no silent partial capture, no Heffem regressions and a demonstrably simpler repeat journey. Keep manual CSV and manual entry. M8 remains independent.

The [BepInEx plugin guidance](https://docs.bepinex.dev/master/articles/dev_guide/plugin_tutorial/2_plugin_start.html?tabs=tabid-unityil2cpp) covers plugin identity and dependencies. Check the actual local wrappers and applicable [SEGA terms](https://games.sega.com/eula/?lang=en) before expanding or distributing a mod. Preserve upstream notices for reused code. Keep game assemblies, extracted catalogs, private exports and personal paths out of version control. No publisher approval is inferred.
