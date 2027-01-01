# FM27 evidence and capture

Research from 2026-12-29. Local setup checked. First selection verified. ST01 partially tested. The first experiment asks whether the [minimum fields](fields.md) survive capture with their meaning intact.

See [import checks](../delivery/m14-imports.md) for interpreting the preview and [repairing a squad view](../product/windows-quick-start.md#check-an-export).

## Locating files on a new machine

- The documentation can be reviewed from any checkout without installing FM or having a personal save. The Windows and Steam observations below describe a tested configuration only.
- For live capture, identify the game installation using the launcher or the location provided by the manager. Resolve plugin paths relative to that installation.
- Use the exported file selected by the manager or the output directory reported by the exporter. User data may be redirected or synced independently of the game installation. Do not assume a particular drive or Documents folder.
- Inspect only named directories and top-level export files. Never recursively enumerate the user data root. Skip graphics, face packs and saves when locating exports.

**Local baseline.** See the [exporter compatibility review](exporter.md) for the tested FM patch, skin, loader and output settings. Observed English headers and annual WD amounts.

**First capture.** Use the [striker view](striker-view.md) and [controlled trial](exporter.md). A manual sample remains possible without changing the game.

**Confirmed by Sports Interactive.** FM27 has [custom table views](https://www.footballmanager.com/fm27/features/fm27-clearer-interface-smoother-navigation) and [Player Database quick filters](https://www.footballmanager.com/the-dugout/maximising-your-first-hours-fm27) for contract and availability situations. A view configures columns. It does not itself contain the save's player rows.

**Community evidence.** The [FM27 interface AMA recap](https://sortitoutsi.net/content/77801/fm27-what-we-learned-from-chris-ama) reports no native player data export. [SsorLoser's views documented by FMPortugal](https://fmportugal.net/en/vistas-moneyball-ssorloser-fm27/) show a plausible striker dataset. [FM27 Exporter](https://github.com/v1adicke/FM27-Exporter) documents an F8 export of lists to CSV, HTML and RTF using BepInEx. These are third-party findings. Joint startup passed. See the [first export audit](../validation/first-export.md).

**First capture procedure for desktop FM27**

1. Record game version, save date, language, currency, wage period, competition, season, league detail settings and any scouting restrictions. Use the same competition scope for minutes and all performance fields. Check the meaning of the columns with a player who has also played cup games.
2. In Recruitment, open the Player Database. Select a broad pool of central strikers from one or more leagues. Include Division and Based In for [wide markets](../delivery/wide-markets.md). Check the shown count against the total found when FM displays 10,000 players. Configure a custom view with the [field dictionary](fields.md). Optionally capture an own player using equivalent columns. Avoid filtering by price or goals before collecting peers.
3. For the paper test, transcribe 10-20 rows from the view or a screenshot. Include an unknown wage, a transfer range, a penalty taker and a low-minute player. Keep the original visible for checking. No mod needed.
4. For a larger trial, if the manager already uses or chooses a compatible exporter, test a CSV from that same view. Check the exporter's selection behavior, encoding, separator, exact headers, units and row count. Compare five rows to the game including a masked value. Keep the original file untouched. If CSV is unavailable, evaluate an HTML table sample before promising format support.
5. Check that stats populate across different clubs. Investigate clusters of blanks or zeros, especially across simulation settings. If NP-xG is missing, show an incomplete analysis. Never silently substitute total xG. If manual capture is too slow and export is unavailable, resolve capture before building a dashboard.

## What to record

For each attempt record the input method, game build, save context, exact labels, screenshot-to-row checks, exceptions and time taken. Mark findings as specific to that sample. Keep the raw evidence local and summarize anonymized results in the [validation plan](../validation/plan.md).

## Repeatable own-squad export

The 29-row First Team file used in [My squad](../product/player-comparison.md) included goals and salary but lacked minutes and non-penalty expected goals. A default squad view is a possible cause. The file alone cannot establish which view was used or whether the exporter supports every field.

First test a saved First Team view matching the market striker columns. Include the incumbent and verify the selected row count, identity, minutes, expected goals excluding penalties, shooting and creation fields against the game. Confirm same save, date, competition coverage and units. Flag missing columns before accepting a comparison. Keep previous valid squad data until replacement is confirmed. Repeat after advancing the save and check that player links survive.

If switching views or missing fields still impede repeatable capture, evaluate a dedicated local add-on, mod or exporter extension. Aim for one action to export both scopes as clearly labelled files with a column and row-count check. Test coexistence with Heffem and the existing exporter, preserve manual import and limit extraction to visible data. Feasibility is open. No mod is required for discovery or authorized for development in this study.
