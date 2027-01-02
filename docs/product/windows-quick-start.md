# Moneyball FM · Windows quick start

## Choose how to launch

Use Windows x64 with .NET Framework 4.8 and Microsoft Edge WebView2 Runtime. The preview is unsigned. Check the package source and fingerprint before opening it. If Windows blocks execution, follow your device's software policy.

- **Setup.** Open Moneyball-Setup.exe and review the destination. OK installs for your account, adds Moneyball FM to Start and launches it. Cancel leaves the current installation alone.
- **Portable.** Extract the entire Moneyball-portable.zip into its own folder. Open Moneyball.exe from that folder. Keep its DLLs and www together.

Both use the same interface. After the runtime is present, you can launch offline without WSL, Node, a browser tab, Football Manager or a local server.

## First investigation

1. Select **Try a practice market** and **Import market**. All 24 players are fictional. Six meet the scoring threshold.
2. Select **Transfer budget**, enter 15 in millions and apply. Three estimates fit, two cross the cap and five players remain visible with crossings included.
3. Open a player, bookmark them, choose **Review** and apply a note. Applying a note keeps it in the running session.
4. Press **Ctrl+S**. Choose a new filename in a private project folder outside the application directory. Wait for the write confirmation. If the app requests a download, finish the copy and use **Project files → Verify copy**.
5. Reopen the saved JSON with **Ctrl+O** and check the shortlist. **Use my CSV** starts a separate market. The sample is never merged into your export.

## Test a fee before applying it

In the interactive preview choose **Test a budget** in Discover. Enter 15 to try €15m on the practice market. Switch between **Full fits** and **Check price**. Select Compare on another row to see its raw numbers and percentiles beside the leading full fit. Escape returns to the same fee group. **Review in filters** previews your cap. Only **Apply filters** commits it.

Open **Market charts** to inspect prices, shots and goals. Choose a dot or find a player in the sortable table. Select **View evidence** for the source record. Under Performance, **Compare market percentiles** explains each rate against eligible peers. Missing columns can leave a chart empty. Export Shots, Expected Goals per Shot, Goals and Expected Goals Overperformance as well as the required scoring fields to use every chart.

The separate [squad practice kit](m24-squad-study.md#what-works-today) has five independent project copies. Open one JSON at a time with Ctrl+O. Those older copies retain at most one squad player. The M24 practice project contains all four fictional opponents together.

## Your FM27 save

In Recruitment → Player Database use an English striker view with Player, Club, Position, Division, Minutes and Non Penalty Expected Goals. Add Transfer Value in EUR and Shots. With FM27 Exporter installed, clear any partial selection, hover over the list and press F8. Choose the CSV or drop it on the start screen. Check the count against FM. Exclude your club, then confirm match coverage before interpreting the results. A squad file is optional.

CSV preview is limited to 10,000 rows, 256 columns and 16 MiB. Projects are limited to 64 MiB. Save a trial copy early if you have a large market.

## Check an export

Enter the number of players you meant to export in **Expected rows in FM**. If FM found 60 and Moneyball reads 29, check the filters, selection and visible list. Export again or explicitly accept the smaller sample. Leaving the count blank skips that check. A match alone cannot confirm the players or competition scope.

The scoring summary counts rows with usable non-penalty expected goals per 90 before the minutes threshold, positions or club exclusions. Expand **Inspect source columns and values** to check flagged market records against FM. Verify period and units when only a per-90 value is available.

### Repair a First Team view

1. In **Compare with my squad → Import squad stats**, choose the First Team CSV from the same save. The file check runs before you select a player.
2. If Minutes or Non Penalty Expected Goals is missing, right-click a First Team heading in FM and use **Insert Column → Stats → General**. Add both fields and keep Player, Club and Position where available. Use the same period and competitions as your market. Clear unintended selections, hover over the table and press F8.
3. Choose the new CSV, check its count, select one player and verify the save, club and coverage. Use **Manual entry** if you can verify the values directly in FM.
4. If only goals are available, you can attach the row for context. The scoring difference stays unavailable. Replacing a player also replaces previous squad corrections. Cancel to keep the existing player. Save the project to keep your choice.

## Plan a replacement

1. Open **Replacement-plan.moneyball.json** to try the four fictional opponents immediately. For a real save, select a candidate in Explorer or open a market pair and choose **Compare with my squad → Import squad stats**.
2. Choose the First Team CSV. Check the source count, then **Select several players**. Search and check the rows to keep. Check the original row number when names repeat. Pick **Compare first**, verify your save and scope, and acknowledge any context-only rows individually.
3. Attach the selection. In **Who would … replace?**, read the signed difference as candidate minus squad player. A positive number means the candidate recorded more expected goals per 90 excluding penalties. A small sample or an unverified period needs further investigation.
4. Choose **Compare** on a different row. The candidate stays fixed. **Restore** brings back the market pair. **Remove squad player** removes only the selected row after confirmation. **Replace squad stats** replaces the whole attachment and its corrections. Reselect every player you want to keep.
5. Save a new copy after first attaching multiple players. Keep your original for older apps. Format 2 projects require this preview or a compatible newer reader. For downloads, choose a fresh filename and use **Verify copy**.

## Everyday use

| Action | Effect |
|---|---|
| Ctrl+O, Open a project copy or dropping a JSON at Start | Opens a copy. Save chooses a new destination. |
| Open for editing, where available | Keeps the selected file as the Save destination for this session. Check the filename above the workspace. |
| Ctrl+S | Saves the project. A pending review draft asks what to include. |
| Ctrl+Shift+S | Saves to a separate new file or requests a download if direct saving is unavailable. |
| Arrow beside Save → Download | Requests a portable copy. Use a fresh name and Verify copy before closing. |

Project files contain readable notes and player data. Keep them private. A synced folder may upload files through its own sync service. Moneyball does not keep a recovery copy or recent-project list. Unsaved work can be lost on a crash. Keep an earlier verified copy before replacing important changes. If a file changed elsewhere, use Save as. If opening fails, keep the current workspace and try an earlier intact copy.

## Updates and removal

Save your projects and close Moneyball. Run a newer setup to add a separate version and redirect the Start shortcut. Previous builds remain under `%LOCALAPPDATA%\Moneyball FM\Versions`. To return to an earlier one, open that version's Moneyball.exe. For portable updates extract to a new folder.

To remove the installed preview, first check that your projects are stored separately. Close the app, remove its Moneyball FM Start shortcut and remove only the application version folders you no longer need. Portable builds have no Start shortcut. The embedded runtime may keep a local profile under `%LOCALAPPDATA%\Moneyball FM\WebView`. That profile is separate from your project files. Keep the shared WebView2 runtime for other programs.

## Check toolkit examples

Unzip the synthetic examples. Choose **Import a capture pair** on the start screen or under Project files. Select both files from one profile folder. The [preview](../architecture/m20a-pairs.md) checks the files locally and leaves your project unchanged. For your own FM exports keep using Choose CSV or Squad CSV.

## Track a player across exports

1. Open your market and use **Review scope** to confirm the matches included. Choose **History** beside it, then **Add snapshot**. Choose a standalone F8 Player Search CSV from the same save. Keep the active market for the players you want to track.
2. Enter the first and last in-game dates covered by each set of statistics. Use the full period for season-to-date exports, even when you exported on different days. Enter the competitions consistently. Check the row count against FM.
3. Find the market player, choose **Match player** on the relevant card and verify the profile in FM. Check birth date and transfer history for namesakes. If uncertain, leave the row unlinked. **Unlink player** reverses one choice. **Remove snapshot** discards every link in that export.
4. Read the dates, minutes and competition labels before using the change. Overlapping windows still show individual measures. If you changed the active scope use **Review market dates**. To correct a snapshot, remove it and import it again.
5. Close History and save a new format 3 file. Keep the original for older versions. Reopen the new copy and check your links. In the fictional Development project, search for Emil Ramos to see three observations.

## Explore a wide market

1. Export one Player Search CSV with Division and Based In. Check the total found against rows shown in FM. At 10,000 rows the export may cover only a sample.
2. Confirm your club is absent only if verified. Otherwise use **Exclude a club in this file** and search for its exact name, or keep inspection mode.
3. Use **Explore by division** to find a division or club location. Search narrows the directory. Select a group for charts and budgets, then **All divisions** to return. Open the combined leads to search players, clubs, divisions or countries in Explorer.
4. A dash in Leads means no benchmark or pending club confirmation. Use Filters to set a fixed rate for smaller groups. **All imported** includes records missing a division or club. Review possible duplicates only when both name and known club repeat.
5. If an older project reports separated rows, check the results and save your changes. Keep a backup before replacing the previous project.

## Save a large market

Open your existing project or import the CSV normally. From 1,000 market rows including history, Moneyball compresses the project automatically. Use **Save** and choose a new file if prompted. Keep the original for older builds. The new file still ends in .moneyball.json. Open it directly in this version of Moneyball. If downloading, use **Project files → Verify copy** before closing.

**History → Add snapshot** shows current usage. Allow up to 40,000 rows across all market files, including unlinked records. Each CSV is still limited to 10,000 rows. The file and compact data must each fit 64 MiB. If a snapshot will not fit, save and verify a separate copy before removing older windows from that copy. Removing a window also removes its links. Compression does not protect private information. Keep projects in a private folder.
