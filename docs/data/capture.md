# FM27 evidence and capture

Research from 2026-12-29. Local setup checked. Export validation pending. The first experiment asks whether the [minimum fields](fields.md) survive capture with their meaning intact.

## Personal Windows installation

- Steam game folder `F:\SteamLibrary\steamapps\common\Football Manager 27`
- User data folder `%USERPROFILE%\OneDrive\Documents\Sports Interactive\Football Manager 27`
- Inspect only named directories and top-level export files. Never recursively enumerate the user data root. Skip graphics, face packs and saves when locating exports.

**Observed on 2026-12-29.** The BepInEx core and startup log show 6.0.0-be.793. The log reports Heffem Skin 2.1.5 loading and chainloader startup completing. The configured skin shortcut is F1. Only HeffemSkin.dll appeared in the plugins directory. No CSV, HTML or RTF export was visible directly in either root. The FM patch, in-game language and wage period remain unverified.

**Proposed capture trial.** The [exporter documentation](https://github.com/v1adicke/FM27-Exporter) offers a plugin-only package for existing BepInEx 6 installations. Preserve the existing loader and skin. Compatibility with this particular setup remains untested. If the manager opts into a trial, use the current performance view with F8. Avoid Ctrl+F8, which adds attributes. Check row count and five player records against the game before relying on the export. A manual sample remains possible without changing the game.

**Confirmed by Sports Interactive.** FM27 has [custom table views](https://www.footballmanager.com/fm27/features/fm27-clearer-interface-smoother-navigation) and [Player Database quick filters](https://www.footballmanager.com/the-dugout/maximising-your-first-hours-fm27) for contract and availability situations. A view configures columns. It does not itself contain the save's player rows.

**Community evidence.** The [FM27 interface AMA recap](https://sortitoutsi.net/content/77801/fm27-what-we-learned-from-chris-ama) reports no native player data export. [SsorLoser's views documented by FMPortugal](https://fmportugal.net/en/vistas-moneyball-ssorloser-fm27/) show a plausible striker dataset. [FM27 Exporter](https://github.com/v1adicke/FM27-Exporter) documents an F8 export of lists to CSV, HTML and RTF using BepInEx. These are third-party findings. No game build, mod or export has been tested here.

**First capture procedure for desktop FM27**

1. Record game version, save date, language, currency, wage period, competition, season, league detail settings and any scouting restrictions. Use the same competition scope for minutes and all performance fields. Check the meaning of the columns with a player who has also played cup games.
2. In Recruitment, open the Player Database. Select a broad pool of central strikers from one league. Configure a custom view with the [field dictionary](fields.md). Optionally capture an own player using equivalent columns. Avoid filtering by price or goals before collecting peers.
3. For the paper test, transcribe 10-20 rows from the view or a screenshot. Include an unknown wage, a transfer range, a penalty taker and a low-minute player. Keep the original visible for checking. No mod needed.
4. For a larger trial, if the manager already uses or chooses a compatible exporter, test a CSV from that same view. Check the exporter's selection behavior, encoding, separator, exact headers, units and row count. Compare five rows to the game including a masked value. Keep the original file untouched. If CSV is unavailable, evaluate an HTML table sample before promising format support.
5. Check that stats populate across different clubs. Investigate clusters of blanks or zeros, especially across simulation settings. If NP-xG is missing, show an incomplete analysis. Never silently substitute total xG. If manual capture is too slow and export is unavailable, resolve capture before building a dashboard.

## What to record

For each attempt record the input method, game build, save context, exact labels, screenshot-to-row checks, exceptions and time taken. Mark findings as specific to that sample. Keep the raw evidence local and summarize anonymized results in the [validation plan](../validation/plan.md).
