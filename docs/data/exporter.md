# FM27 Exporter and Heffem

**2026-12-29 | Joint startup verified. Selected table exported.** Installed [FM27 Exporter 1.1.0](https://github.com/v1adicke/FM27-Exporter/releases/tag/v1.1.0) from the plugin-only release. The ZIP matched the GitHub SHA-256 digest. The extracted DLL matched the archive. Heffem and BepInEx core and configuration hashes were unchanged at installation.

The fresh Steam launch log confirms FM 27.2.1.2536568, Heffem Skin 2.1.6 with version check OK, FM27 Exporter 1.1.0 loaded and chainloader startup complete. The exporter reported F8 and a redirected user documents folder. Generated defaults include MaxRows = 25000, SelectedRowsMinimum = 2 and DropEmptyColumns = true. The [1.1.0 column filter](https://github.com/v1adicke/FM27-Exporter/blob/v1.1.0/src/FM27Exporter.Core/ExportTable.cs) drops a column only when its heading and values are empty. Check the actual view and hidden columns first. No save was opened for this test. See the subsequent [file comparison](../validation/first-export.md).

[M15](../delivery/m15-exporter.md) distinguishes this historical capture from the newer Heffem 2.2.3 startup log and the installed PDB Builder 0.4.0. See the [profile trial](m15-profiles.md) before changing the workflow.

## Evidence

| Check | Observation | Implication |
|---|---|---|
| Local session | BepInEx log reports FM 27.2.1, Heffem updated from 2.1.5 to 2.1.6, version check OK and chainloader startup complete. | Known working baseline for the skin alone. |
| Loader | Installed core is 6.0.0-be.793+dbc82f0 (abbreviated). [Build instructions](https://github.com/v1adicke/FM27-Exporter/blob/v1.1.0/docs/DEVELOPING.md) reference this same Windows IL2CPP build. | Keep the existing loader. |
| File overlap | Inspected the 1.1.0 plugin-only archive in memory. Its only plugin file is BepInEx/plugins/FM27Exporter/FM27Exporter.dll. HeffemSkin.dll is directly under plugins. | Separate files. Skip the bundled All Attributes view. |
| Keys | Heffem config shows F1. [Exporter settings](https://github.com/v1adicke/FM27-Exporter/blob/v1.1.0/src/FM27Exporter/Settings.cs) use F8 to export, Shift+F8 for diagnostics and Ctrl+F8 to add attributes. | No direct conflict observed. Use plain F8 only for the normal workflow. |
| FM patch | [Issue 3](https://github.com/v1adicke/FM27-Exporter/issues/3) documents reversed headings in 27.2. Version 1.1.0 matches columns by position. | Avoid 1.0.0. Check headers against actual values even on 1.1.0. |
| Skin interaction | No explicit joint compatibility guarantee found in the [issue tracker](https://github.com/v1adicke/FM27-Exporter/issues) or release notes. | The plugin reads displayed tables. Modified layout, scrolling and formatting still require a live test. |

## Output contract to verify

The [exporter settings](https://github.com/v1adicke/FM27-Exporter/blob/v1.1.0/src/FM27Exporter/Settings.cs) use the Windows Documents folder by default in the tested setup. The game and a separate shell can resolve different locations. Check the current session log or the configured output folder. For local-only capture, choose a non-synced location in the generated `BepInEx/config/local.fm27exporter.cfg` under `[Output]` using `Folder`.

Defaults are HTML, RTF and CSV. Formats can be restricted to csv. [CSV writer](https://github.com/v1adicke/FM27-Exporter/blob/v1.1.0/src/FM27Exporter.Core/CsvWriter.cs) writes UTF-8 with BOM and CRLF. CsvDelimiter defaults to comma, with semicolon and tab available. Preserve raw strings and record decimal conventions. Inspect the unedited file before opening in a spreadsheet.

## Installation record and remaining trial (resume at step 3)

1. With FM fully closed, use FM27Exporter-1.1.0-plugin-only.zip from the release above. Copy only the new FM27Exporter plugin directory under BepInEx/plugins. Stop if it already exists. Preserve the loader, skin, patchers and configuration.
2. Launch normally. Check BepInEx/LogOutput.log for both plugins, completion and new errors. Before first capture, verify Heffem renders, F1 works and the player list scrolls.
3. Use the [striker view test](striker-view.md). The [exporter guide](https://github.com/v1adicke/FM27-Exporter/tree/v1.1.0) says two or more selected rows limit export to the selection. Zero or one exports the full list on the current page. Hover the intended table and press F8. Record selection and page counts.
4. If fast export skips or repeats rows, repeat the same sample with FastExport set to false after a restart. If headers are wrong, reject the file even if row counts match. If F8 does nothing, check plugin startup and focus before changing any keys.
5. If the skin fails or FM becomes unstable, close FM and move only the newly introduced FM27Exporter directory outside plugins. Recheck the Heffem baseline. Keep personal logs and exports private.

Record the game, skin and exporter versions, observed folder, locale, headers, expected and actual counts, five row comparisons and skin behavior. A successful launch alone does not establish usable data.
