# Moneyball FM27

A personal recruitment companion for Football Manager 27. Discover players whose performances merit a closer look at their price. Optionally compare them with someone already in your squad.

**M2 preview** — Import an English Player Search CSV, confirm your club setting and explore striker benchmarks locally. Use Filters to preview changes before applying. The market lasts only for this tab session. See [import](docs/delivery/m1-evidence.md) and [analysis evidence](docs/delivery/m2-evidence.md).

- [Product definition](docs/product/definition.md) covers the manager's goals and proposed first release.
- [Spec library](docs/README.md) maps decisions, workflows, data, analysis and tests.
- [Agent guide](AGENTS.md) explains how to work in this repository.

Start with the [Market discovery dashboard](docs/product/market-discovery.md), [local project files](docs/architecture/local-projects.md) and [UX test plan](docs/validation/discovery-ux.md).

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
