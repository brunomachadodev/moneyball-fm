# M13 | Windows delivery and local projects

31 December 2026 · Preview 059e01c · [Quick start](../product/windows-quick-start.md) · [Release hold](release.md)

## Decision

The manager authorized a desktop alternative. The first target is Windows x64, matching the personal FM installation. A [WinForms host](../../desktop/Moneyball.cs) launches directly from Start or a portable folder and uses the installed WebView2 Runtime. The interface remains React and the same browser engine APIs run the existing workers. This delivers first launch without browser provisioning or an HTTP server while preserving the validated ST01 rules, offline project format, keyboard controls and browser fallback. A separate native implementation would need to reproduce each of those behaviors. A browser-only install still depends on initial provisioning. Bundling a second complete runtime would increase package size and update responsibilities.

The desktop package is unsigned. The installer is per-user, creates a new version directory and points a Start shortcut to the new executable after extraction. It retains previous builds for rollback. There is no automatic updater, file association, background service, system-wide installation or uninstall registration. A previous version can be launched from its own directory. Portable mode still uses the Windows runtime and a per-user runtime profile.

## Local boundary and daily use

- The desktop maps a reserved virtual hostname to the packaged www folder. It checks embedded SHA-256 fingerprints before starting and waits for the interface to mount. Missing or changed assets fail startup. This is a consistency check. It cannot authenticate an unsigned publisher.
- The host disables external navigation and new windows, filters resource requests, disables host objects and page messaging and uses an InPrivate runtime. Packaged content has a restrictive content security policy including no outbound connection requests. Desktop readiness depends on the embedded assets. The browser variant still checks the service worker and cache. No project data enters the installer, telemetry or an application backend. Runtime maintenance, OS history and user-chosen sync folders are outside the application's control.
- The [file contract](../architecture/local-projects.md) remains in force. Starting from a project copy preserves the original. Editing directly uses a session handle when supported. Verified downloads, revision checks, draft choices, conflict detection and market replacement stay separate. No automatic recovery, implicit project storage or recent-file tracking. Manual backups are necessary for crash recovery.
- An ordinary close checks the UI's writing, dirty, draft and preview state and the native transfer count. Pending writes block close. Unsaved or unknown state asks whether to discard, defaulting to staying open. The desktop copy dialog requires a fresh JSON filename and keeps the dialog open on a collision. Its title reports completion, interruption or cancellation. Verify the downloaded copy in the app before relying on it.
- The [start screen](../../src/ui/Start.tsx) accepts a single CSV or a JSON copy. Practice imports a generated CSV through the real worker and marks the saved project using the existing save alias. A project manually given the same alias would also show the practice hint. The hint has no effect on ranking or file handling. Practice excludes the club by construction. A real replacement starts with its own confirmation.

## Build and verification

Build from a clean checkout with the [normal toolchain](../../README.md#run-locally). Run npm run check first. On Windows with PowerShell 7, .NET Framework 4.8 and WebView2 installed, run the following from the checkout root with a private local output directory outside the repository.

```powershell
.\desktop\Build.ps1 -Output (Join-Path $env:LOCALAPPDATA 'MoneyballBuilds') -Smoke
```

The [build script](../../desktop/Build.ps1) pins Microsoft.Web.WebView2 1.0.4402.50 and verifies the package hash. A local NuGet package can be supplied via -SdkArchive for offline packaging. Use fresh dist assets. For WSL development copy desktop, dist and the named production dependency license folders to a fresh Windows staging folder, retaining relative paths. The [installer](../../desktop/Setup.cs) embeds the same ZIP delivered for portable use. Only the two top-level artifacts are distributable. Intermediate build folders contain the SDK and smoke test files. Keep the test harness outside the distributed archive.

| Check | Evidence |
|---|---|
| Existing and new tests | Both type checks, production build, 46 unit and 50 browser tests passed. The existing inlineDynamicImports deprecation warning remains. |
| LaLiga reference | The [M12 runner](m12-performance.md) replayed the 125-player export offline with no squad. It verified 31 eligible, 0.39 median, 0.45 cutoff and nine leads before and after saving. No personal data shipped. |
| New browser paths | Practice cancel and focus, sample save and JSON drop, replacement with real import settings, preview blocking, clean replacement, draft choice, Ctrl+O, Ctrl+S and Ctrl+Shift+S. At €15m the six practice leads become three full fits plus two crossings. |
| Windows packaging | Windows build 26300, WebView2 runtime 159.0.4402.78. Checked matching embedded payload and ZIP, no raw market or test files, setup extraction into a test directory, isolated shortcut target and production executable launch and clean exit. No real Start entry was created during testing. |
| Desktop automation | A [test-only executable](../../desktop/Smoke.cs) ran the packaged interface, imported 24 fictional players, downloaded a 40,339-byte project to a controlled destination, reopened it through validation, checked clean and unsaved states and reached Explorer. Removing the project worker in an isolated copy produced the expected incomplete-package startup error. Both picker functions were present. The test bypassed the interactive dialogs. |

The delivered ZIP SHA-256 is D51AE949B581797C41FDA3946BE268DAD421CC82A08C6203520569F529A04CD9. The setup SHA-256 is 42DFE59BE39391FF5588C50FFC3809FEF0903B7F72FE8992B4E7FCB77C183B6D. Rebuilds can differ because of archive and compiler metadata.

## Independent reviews

The senior UX reviewer inspected eight captures across 1366 × 768 and 320 × 740, then rechecked revised states and the setup source. Changes keep thresholds intact, make tables scroll horizontally, shorten practice setup, return focus after cancellation, clarify copy versus editing and replace the contradictory overwrite prompt with filename validation. The practice banner gives a direct path to the manager's own CSV.

The independent engineer requested full asset verification, a bounded startup wait, protection through native download completion, compatible JSON verification, stronger shortcut tests and a more useful sample distribution. These changes are in the preview. The final read-only recheck found no material outstanding code issues.

## Still to qualify

On an actual user session check interactive setup and Start launch, first-party file pickers, canceled and interrupted downloads, keyboard shortcuts under Windows, a dirty close with both answers, runtime absence, offline reboot, Windows scaling, screen readers and update rollback. Confirm a project written on one installation can be opened on a second physical machine. Existing M8 evidence for browser builds does not qualify this desktop preview. The fresh market, timed manager trials and second device remain pending.
