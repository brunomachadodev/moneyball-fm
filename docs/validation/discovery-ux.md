# Market discovery | Design validation

**Paper tests proposed.** Counts recalculated from the [LaLiga snapshot](st01-experiment.md). There is no running app. No usability, offline or persistence test has passed yet.

## First impression

Show the [second design](../product/market-discovery.md) for five seconds, then hide it. Ask who merits a closer look, what remains unknown and how to compare the two. Record answers before prompting. Success means both names, the wage caveat and Compare both are understood. Ask which number belongs to each player and whether the fee is a quote. If the manager confuses a watch lead with a main recommendation, test a clearer heading before adding more UI.

## Budget changes on the actual snapshot

Use the proposed 900-minute benchmark and no wage cap. The median stays 0.39 and the screen stays 0.45. The count breakdown always starts with 125 imported, 31 eligible and nine high-output. A and B refer to the [anonymized comparison](st01-experiment.md). The number of highlighted cards can be smaller than the number passing.

| Fee cap | Full range within | Check price | Above | Watch within | Expected experience |
|---|---:|---:|---:|---:|---|
| None | 9 unconstrained | 0 | 0 | 3 | No invented budget. Show highest output and lower-cost alternative. |
| EUR 3m | 1 | 1 | 7 | 0 | A remains, B requires price verification. |
| EUR 10m | 2 | 0 | 7 | 2 | B and A can be compared. W1 needs five more minutes. |
| EUR 25m | 3 | 3 | 3 | 2 | Surface all three via Show all. A third watch estimate crosses the cap. |
| EUR 30m | 5 | 1 | 3 | 3 | Highest eligible output rises to 0.54. |

- Apply a wage cap at EUR 10m. Neither main lead has incoming terms. Show two pending wage checks and zero confirmed on both dimensions. Do not remove either or substitute current salary.
- At EUR 10m change minimum minutes from 900 to 600. Recompute to 37 eligible, 12 at or above 0.45, four fully within the fee cap. Remove any duplicate watch suggestions. Reset returns to 900 minutes and no caps.
- Inspect B, save a note, filter B out, review the reason and restore the cap. The note and original source values survive. Compare A and B without a squad. Pin a comparable own player and confirm the same nine leads remain.
- Test a 26-player view missing performance stats and the accidental 29-player First Team export. Both require actionable import feedback. Retain the active project if the import is cancelled.
- Tab through cards, compare, open a drawer, close it and return to the same control. Repeat at narrow width and enlarged text. Check long names, money ranges, keyboard access and legibility of the full labels.

## Local file round trip

Follow the [portable project contract](../architecture/local-projects.md). These checks are for a future prototype.

1. With network disabled and a local copy of the application, import the CSV. Set EUR 10m, shortlist B, write a note with accents, pin a comparison and make a dated correction. Save a copy. Check that the original CSV is unchanged.
2. Open that copy in a clean offline session with no access to the CSV. Verify the same market, settings, independent Expires fields, source text, warnings, quotes and decisions. With no corrected price, reproduce the 125 / 31 / 9 / 2 counts. Restore the original estimate to recover baseline results after a correction.
3. Import the original CSV twice. Offer duplicate handling with no double-counting. Try a different project containing a player with the same name. Never leak notes between saves.
4. Cancel a save, decline file permission, interrupt a download and try to replace an unsaved project. Verify the status remains accurate and cancellation keeps the session intact.
5. Open a truncated file, a modified note with stale checksum, duplicate JSON keys and a future format version. Keep the last valid project intact and explain recovery. Whitespace-only reformatting of a valid canonicalizable project should pass.
6. Check all application network activity through import, analysis, navigation, saving and reopening. Expect zero app-initiated external requests in the locally packaged version. Confirm that the file notice explains readable contents and possible folder synchronization.

## Three-state walkthrough

Run the [dashboard sequence](../product/discovery-states.md) with the 125-player file. The counts below are observed data expectations. The interactions remain untested.

1. Give the manager a fresh CSV and a saved project. Ask which one restores notes. A correct answer identifies Open saved project. Cancel each picker once and verify the empty screen remains empty.
2. Import the CSV with no caps. Ask why two players appear when nine qualify. Expect the highest output and the lowest upper fee estimate. Ask to inspect one of the other seven and return. Check that View all 9 and View all 125 open distinct groups. The three watch suggestions remain outside the nine.
3. Set EUR 10m. Expect two main matches and two watch rows. Open B and ask what the wage would be. The correct response is unknown, despite a visible current salary. Trace the rate to the source record. Return and close with Escape. Verify focus, cap, scroll and prior shortlist membership.
4. Repeat at narrow width using only the keyboard. Confirm that the background cannot be focused while the drawer is open. Record time to the first justified action, mistaken clicks and anything the manager could not explain.
