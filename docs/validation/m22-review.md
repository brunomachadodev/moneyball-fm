# M22 | Evidence and independent review

1 January 2027 · [Connected studies](../product/m22-opportunities.md) · [Milestone register](../delivery/roadmap.md)

## Scope and provenance

The design uses the actual 29 December 2026 14:42 Player Search file. Its SHA-256 matched the [frozen reference](st01-experiment.md). FM 27.2.1.2536568, Heffem 2.1.6, exporter 1.1.0, English labels and annual EUR. No Toolkit replays, current wages as proxy demands, squad data or new game session. The [M21 worksheet](m21-laliga.md) owns numerical definitions. Match coverage is unresolved and display names are omitted from this library.

The local handoff contains five 1440 × 960 screens in Moneyball-M22.pdf and five PNGs in M22-screens.zip. Tab and footer navigation is embedded in the PDF. This study exercises reading and navigation only.

## Evidence checks

Re-read the original CSV and verified the 42 headings, 125 rows, 31 eligible peers, 0.45 threshold and nine leads. Checked the named examples, minutes, rates, ranges, wages and shot figures used in the screens. The 900-minute shortfalls are 5 for 45, 235 for 52 and 223 for 35. All three shorter samples meet the same floor. The combined lead count remains nine.

| Cap (€m) | Full fits | Cross | Above | Best among full fits | Record |
|---:|---:|---:|---:|---:|---:|
| 10 | 2 | 0 | 7 | 0.47 | 9 |
| 25 | 3 | 3 | 3 | 0.47 | 9 |
| 28 | 4 | 2 | 3 | 0.47 | 9 |
| 30 | 5 | 1 | 3 | 0.54 | 55 |
| 33 | 6 | 0 | 3 | 0.54 | 55 |

All five rows reconcile to nine. At €25m, 9, 14 and 10 fit. Records 55, 61 and 46 cross. Records 13, 28 and 49 are above. The maximum refers only to full fits among the main leads. No evidence establishes an agreed price or wage. Check the two 0.47 examples against 2.17 vs 3.46 shots/90, 0.22 vs 0.14 expected goals per shot, 37 vs 50 shots and zero vs four free-kick attempts.

## Review disposition

Two independent specialists inspected the five first-pass rendered screens. The following revisions were applied before handoff.

| Perspective | Risk | Revision |
|---|---|---|
| Analytical integrity | Scoring could imply actual goals. The smaller samples include higher observed rates. | Define the penalty-excluded expectation above the results. Scope the first comparison to full fits and label all-shot statistics separately. |
| Analytical integrity | A fee intersection might look like a quote. The last budget column contained names under a metric heading. | Explain price uncertainty, separate crossing portions, identify the player and add the above-cap count. |
| Senior UX | Nearly full progress could imply qualification. Annual pay and the third smaller sample's cap status were ambiguous. | Print the exact shortfall, estimated annual wage demand and explicit fit or crossing text. |
| Senior UX | A jump from shorter samples to a different pair lacked context. | Name both players in the action, add direct comparison and return shortcuts and explain navigation. |

Reviewed rendered pages after revisions and checked all 34 internal PDF destinations, the persistent scope warning, text boundaries and ZIP integrity. The PDF is a design artifact. No application tests, live FM trial or accessibility certification were part of this documentation-only milestone.

## Manager walkthrough still pending

1. From fee fits, identify the highest rate and the missing cost. Expected answer is 9 and requested pay. Ask why 10 remains eligible at exactly €25m.
2. At price checks, ask whether 55 is affordable. The correct answer is unresolved. Ask which two could improve the best full-fit rate.
3. Explain why 45 remains separate despite being five minutes short. Check that 35's estimate crosses the cap and that demand is annual.
4. Compare 9 and 46. Identify the more frequent shooter and the player getting better chances on average. Ask which set-piece assumption needs verifying.
5. Explain the difference between €28m and €30m, then return to fee fits. Confirm that €25m is still applied. Record misunderstandings, accidental navigation and whether the manager can complete the exercise without prompting.

Before implementation, test the same tasks with narrow layouts and keyboard navigation, empty and missing states, an existing comparison, a saved decision and no squad. Keep M8 release qualification separate.
