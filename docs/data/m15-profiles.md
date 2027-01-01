# M15 · Two FM27 views to qualify

Companion to the [feasibility decision](../delivery/m15-exporter.md). All profiles are proposals. Keep the 42-column ST01 reference until a substitute demonstrates parity for the intended task.

## What the installed menus support

On 2026-12-31 the toolkit's existing reader inspected the local desktop table-view metadata. Bundle SHA-256 began `f8f99a578afa`. Count distinct nonempty menu property IDs. For candidate IDs, require an enabled leaf without a recorded requirement. Inspect preset column configurations separately.

| Desktop collection | Distinct IDs | Evidence |
|---|---:|---|
| `PlayerSearchResultsViewCollection` | 360 | All 20 proposed market IDs pass the menu check. The installed collection includes HeffemPlayersView. |
| `FirstTeamSquadAndYouthTeamSquadCollection` | 409 | 17 of those 20 pass. The exceptions are portrait-name and both scouted wage demands. The collection spans senior and youth contexts. |

**Identity is the tricky field.** Neither plain name nor portrait-name appeared as a squad menu leaf. The installed Heffem Squad View and FirstTeamTableSelectionInfo presets contain portrait-name. Preserve the recognized native identity and required selection controls from a tested squad base. Check for exactly one exported Player field and reject ambiguity. Never insert a market-only name ID by assumption. The ordinary FirstTeamTableStatsxG preset has all-shot expected goals. It lacks both penalty-excluded IDs.

The 22 configured entries of the installed Heffem Squad View line up with the historical 22-column Valencia header, including Player, Gls and no Club, Minutes or NP-xG. This supports the wrong-view explanation. It cannot prove which view was active in an earlier session. The two repeated Mor headings remain irrelevant to scoring.

## Ordered candidate layouts

**MB Market 01** is a 13-column fit and capture probe. This JSON is compatible with the toolkit's design input. Sending it to the installed Builder would trigger its existing FMF workflow. Use offline validation first.

```json
{
  "name": "MB Market 01",
  "columns": [
    "portrait-name",
    "club",
    "position",
    "club-division",
    "stats-minutes",
    "non-penalty-expected-goals",
    "transfer-value",
    "chalkboard-stats-shots",
    "chalkboard-stats-expected-goals-per-shot",
    "expected-assists",
    "goals",
    "non-penalty-expected-goals-per90",
    "age"
  ]
}
```

**MB Market Audit 01** appends these seven IDs in order to preserve additional cross-checks and financial context.

```json
[
  "chalkboard-stats-shots-per90",
  "expected-assists-per90",
  "expected-goals-overperformance",
  "stats-goals-per90",
  "wage",
  "scouted-min-wage",
  "scouted-max-wage"
]
```

The toolkit's Python Player Search compiler preserved both ordered candidates. Summed factory default widths were 1,590 and 2,340 respectively. These are layout hints, not measured screen requirements. The wider view risks hiding late columns. Neither profile replaces all 42 fields. In particular, the short version loses wage context and some rate consistency checks. Never compare secondary tags as equivalent when evidence differs.

**MB Squad 01** starts with the native Player control. Preserve other mandatory UI controls. Request these data fields in order after Player. This is a design for a new squad adapter, incompatible with the current Player Search-only queue.

| UI ID | English CSV header to verify | Purpose |
|---|---|---|
| club | Club | Check the incumbent's club |
| position | Position | Detect mixed roles |
| stats-minutes | Minutes | Exposure |
| non-penalty-expected-goals | NP-xG | Scoring total |
| non-penalty-expected-goals-per90 | NP-xG/90 | Independent transcription check against the total |
| goals | Gls or Goals | Context |
| chalkboard-stats-shots | Shots | Sample and volume |
| chalkboard-stats-expected-goals-per-shot | xG/shot | All-shot chance quality |
| expected-assists | xA | Creation |
| age | Age | Disambiguation only |

The ten requested squad fields all pass the desktop menu check. Test the first five before expanding. A translated menu label does not establish the emitted header. Market-only mappings include club-division → Division, transfer-value → Transfer Value, wage → Salary, and scouted-min-wage / scouted-max-wage → Min WD / Max WD. The other audit headings to check are Shot/90, xA/90, xG-OP and Goals per 90 minutes. Compare against [Moneyball's exact heading map](../../src/import/evidence.ts). A player called Name instead of Player would fail this contract. Do not guess aliases from similar text.

## Offline evidence and reproducibility

- In toolkit revision `bcd683a` (originally `d245d14` before re-signing), use the existing `player_registry.load` and `leaves` on the table-view bundle. Restrict the menu check to the exact desktop collections above. Expand preset references separately. Do not transfer filter, phone, international or reserve IDs by label.
- Pass the market JSON to `player_view.py` with the local Player Search registry. Repeat with the seven extra fields appended. Compare the returned ordered column IDs and sum the first factory default width for each ID. These checks establish candidate structure only.
- Five Python player tests passed. The existing offline C# check binary reported 60 passes in an isolated working directory with synthetic requests. The optional real FMF fixture was absent there. This differs from the toolkit's original 61-check run. No game process was started.
- Only the header records from the two explicitly identified CSVs were compared for M15. The [M14 replay](../delivery/m14-imports.md) owns the earlier player-level counts. No saved-game inspection or new capture occurred.

## Live qualification

Use a disposable custom view and an unchanged save. Record FM, loader, skin, Builder and exporter versions, locale, units, resolution and scaling. Keep logs private. Never alter a Heffem preset.

1. **Baseline.** Restart after installation changes. Confirm the expected versions in the new log, skin rendering, F1, dropdown, scrolling, sorting, F8 and absence of new plugin errors. First use the existing market and a manually prepared squad view. Avoid concurrent Studio requests.
2. **Valencia first.** Record senior team, club, date, period, competitions, player count and selection. Confirm an incumbent in FM, including his minutes and non-penalty xG. Check a cup participant and a low-minute player. Reproduce the old incomplete view warning, then capture the corrected one. Validate every promised heading, raw units and at least five matched rows across the list. Expect 29 only if the same roster and filters are genuinely present.
3. **Market.** Compare the wide reference and proposed layouts without advancing time or changing filters. Check first, middle, last, mixed-position and conflicting-rate examples. Reconcile every common identity and primary field, accepting no unexplained swaps or dropped values. Never join by display name alone. The frozen reference yielded 74 usable rates, 43 zero minutes, 8 conflicts, 31 eligible and 9 leads. Apply those figures only to identical data and settings.
4. **Adversarial cases.** Test zero, one and multiple selected rows, 29 of 60, pagination, 10,000 shown with more found, narrow width, inactive window, sort change mid-scroll, missing values, duplicated headings, youth team, unrelated single club, changed save and interrupted writes. Require rejection or explicit manual review, never silent success.
5. **Repeatability.** Repeat each good capture three times including after restart at normal and narrower widths. Compare parsed values and record elapsed times and manual actions. If fast mode differs, repeat with the documented slower collector. Keep each original and restore settings after the trial.
6. **Round trip.** Confirm the same period and competitions separately. Attach exactly one player, save, reopen offline and restore the original pair. Require an unchanged market, no invented difference on mismatched scope and successful market-only use.
7. **Rollback.** With FM closed, restore only the changed companion or collector and its backed-up settings. Never leave duplicate plugin copies in the loader tree. Recheck the baseline. A native FMF backup is a separate test requiring clean re-import and a matching CSV.
