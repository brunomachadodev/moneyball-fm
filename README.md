# Moneyball FM27

A personal recruitment companion for Football Manager 27. Discover players whose performances merit a closer look at their price. Optionally compare them with someone already in your squad.

This personal preview supports projects saved by the current build. Future builds may change the [project format](docs/architecture/project-format.md#personal-preview-policy) without migrating earlier files.

## Windows desktop preview

Open **Moneyball-Setup.exe** to install for your Windows account, or extract **Moneyball-portable.zip** and launch **Moneyball.exe**. The unsigned x64 preview uses the installed WebView2 Runtime. Start with **Try a practice market**. No browser tab, local server or WSL is needed to use the package.

In Discover, choose **Test a budget** to compare fee scenarios without applying a filter. **Market charts** opens the three scatterplots. See the [guided practice](docs/product/windows-quick-start.md#test-a-fee-before-applying-it) and [M23.1 checks](docs/delivery/m23-interactive.md).

[Explore multiple divisions](docs/product/windows-quick-start.md#explore-a-wide-market) from a single Player Search CSV, up to 10,000 rows. The combined Explorer shows players meeting their own group’s threshold.

Use [History](docs/product/windows-quick-start.md#track-a-player-across-exports) to link verified market observations from the same save. Adding history creates a format 3 copy. Formats 1 and 2 still open.

See [replacement planning](docs/product/windows-quick-start.md#plan-a-replacement) to switch squad opponents. Multi-player attachments use a new format 2 copy. Existing format 1 projects still open.

For a short export or missing First Team statistics, see [how to check an export](docs/product/windows-quick-start.md#check-an-export) and the [M14 evidence](docs/delivery/m14-imports.md).

See the [Windows quick start](docs/product/windows-quick-start.md) for projects, shortcuts, updates and removal. See [M13](docs/delivery/m13-desktop.md) to build the package from source.

**UX preview · [release on hold](docs/delivery/release.md)** — Import an English Player Search CSV, confirm your club setting and use Discover to inspect a striker. Choose Review to apply a note or decision. Save and reopen offline without the CSV. Use Explorer to filter the market, inspect financials and select two players. Compare their performance and costs, or attach one player manually or several from a same-save squad CSV. Filter Shortlist by decision and record dated asking prices and wage requests in Costs. See [recruitment evidence](docs/delivery/m7-evidence.md).

- [UX review and refinements](docs/delivery/ux-refinement.md) documents the current interface.
- [Product definition](docs/product/definition.md) covers the manager's goals and proposed first release.
- [Spec library](docs/README.md) maps decisions, workflows, data, analysis and tests.
- [Agent guide](AGENTS.md) explains how to work in this repository.

Start with the [Market discovery dashboard](docs/product/market-discovery.md), [local project files](docs/architecture/local-projects.md) and [UX test plan](docs/validation/discovery-ux.md).

The [paired import preview](docs/architecture/m20a-pairs.md) checks synthetic toolkit CSV and receipt files offline. Continue using ordinary F8 imports for real projects.

## Run locally

Use Node 26 and npm 11. With nvm, run `nvm install` from the repository root. Then run the following commands.

```sh
npm ci
npx playwright install --with-deps chromium --only-shell
npm run check
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

The browser setup may need system package privileges. Open http://127.0.0.1:4173/ in a regular browser profile. Wait for **Ready offline**, then close the tabs, stop the preview and reopen the exact URL in the same profile. Clearing site data requires provisioning again. Use a dedicated origin for this app. Development mode (`npm run dev`) skips offline provisioning.

`npm run check` type-checks and builds before running Vitest and Playwright against the build. Rebuild before running either suite individually. Keep private files outside the checkout. See [M0 evidence and fixture rules](docs/delivery/m0-evidence.md).

## Tested limits

CSV preview accepts up to 10,000 rows, 256 columns and 16 MiB. [History benchmarks](docs/delivery/history-performance.md) cover retained memory, attaching snapshots, linking players and offline restoration. [Large projects](docs/product/windows-quick-start.md#save-a-large-market) compress automatically starting at 1,000 total market rows. Keep up to 40,000 across the active market and snapshots, subject to the 64 MiB limits on the file and compact payload. Save and verify an early copy for large markets. See [measured workloads and pending checks](docs/delivery/m8-evidence.md). The [M12 capacity study](docs/delivery/m12-performance.md) compares the production paths and explains the 25,000-row stress test. In **Source records**, use **Source page** for groups of 100. The record selector follows the current page and preserves the original row numbers.

## Keep an investigation

Open player evidence and choose **Review**. Enter a note or decision and choose **Apply review**. Use **Save** in the header for a direct write where supported. The arrow beside Save opens **Project files** for **Download**, **Verify copy**, opening another project or importing a new market. Choose a new filename on the first save or Save as. Use **Open for editing** to retain a file handle for future saves, or **Open a project copy** to read a portable copy. Check the filename above the workspace. **Working on a copy of** leaves the source untouched. **Editing file** identifies the destination for Save. If the file changed elsewhere, use **Save as** to choose a separate file.

Projects contain readable player evidence and private notes. Keep them outside the checkout in a non-synced folder. The checksum detects changes and offers no encryption or proof of authorship. The app has no autosave.
