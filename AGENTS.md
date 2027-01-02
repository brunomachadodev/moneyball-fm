# Working on Moneyball FM27

Work from the repository root containing this file. From any checkout subdirectory, use `git rev-parse --show-toplevel` to locate it. Resolve project paths relative to that root. Check `git status --short --branch` and preserve unrelated edits. Do not assume a particular operating system, shell, username, drive or checkout name.

1. Read the [library index](docs/README.md) and [decision history](docs/decisions.md). Use the [code and test map](docs/architecture/code-map.md) to find the implementation and focused suite. Follow the links for the task at hand.
2. Check the [product definition](docs/product/definition.md) before proposing scope. Discovery works with zero squad rows. A comparison is optional. Never introduce attributes, stars or hidden ability into recommendations.
3. Follow the [delivery roadmap](docs/delivery/roadmap.md) and implement only authorized milestones. Run the [production checks](README.md#run-locally) and record evidence before closing an item.
4. Keep each rule in its owning document. Link to it elsewhere. Record user-approved changes in the decision history and revise affected examples and tests together. Label suggestions as proposals. Surface conflicts instead of silently choosing an interpretation.
5. For data claims, distinguish official documentation, community reports and observations from a specific save. Record build, locale, date, scope and units when verifying fields. Keep personal saves, screenshots and raw exports outside Git unless explicitly requested. Use invented or anonymized examples in specs.
6. Before handoff check relative links, arithmetic, Git diff and the no-squad case. Report what remains untested. Update the index when adding or moving a spec. On milestone changes update its roadmap row, link dated evidence and record decisions separately from proposals.
7. For FM exports, use the [capture guide](docs/data/capture.md) and an explicitly identified file or export folder. Keep machine-specific paths out of tracked files. Do not scan the user data tree recursively. Skip graphics and face packs.
8. Follow D06 and the [local project contract](docs/architecture/local-projects.md). Keep all user data processing on the device. No backend, telemetry or remote analytics.
9. Follow the [personal preview policy](docs/architecture/project-format.md#personal-preview-policy). Test all outputs the current build writes. Earlier personal project formats need no migration or ongoing support. Preserve local files and safe failure on unsupported input.
