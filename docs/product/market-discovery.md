# Market discovery dashboard

**Design proposal 0.2 | Desktop first | No implementation.** The [local-only constraint](../decisions.md) is confirmed. The layout and interface choices are proposals for a paper test. The [analysis spec](../analysis/strikers.md) owns the calculations. The [LaLiga experiment](../validation/st01-experiment.md) owns the sample and anonymous labels.

For new screens use the [reviewed interface language](interface-language.md). The original frame below records the earlier v2 study.

## The first decision

After importing a market, the manager should be able to answer three questions without opening a spreadsheet. Who deserves a price check? Who warrants another look after more minutes? What evidence could change that decision?

Lead with the next scouting action. Keep the source table one click away. The manager can work without a squad, a budget or a network connection. A new search starts with no financial caps. The EUR 10m screen below is an example, never a prefilled personal budget.

## From launch to a useful list

See [three dashboard states](discovery-states.md) for entry, unrestricted results and player evidence. The EUR 10m layout below follows an explicit fee-cap change.

1. **New project** offers Import FM CSV and Open project. Explain that data stays on the device and saving creates a portable file. Allow drag and drop, a keyboard-accessible file picker and Cancel.
2. **Review import** previews the table title, row and column counts, field matches, currency, pay period and game-date scope. Detect a First Team export instead of silently treating it as Player Search. Preserve both Expires headings by position. Leave ambiguous fields unused until resolved. Keep nonessential missing data visible without blocking discovery.
3. Ask for the save label, optional own club, season and competition scope. Record unknowns honestly. A file timestamp is not an in-game date. If cup coverage is unknown, show "Match scope unverified" with a way to resolve it. An available Division column alone cannot clear that warning.
4. **Explore market** enters Discover with the selected profile and initial benchmark. Show progress for large imports and allow cancel without replacing the current project. Project files skip CSV mapping and restore the workspace after verification.

## Screen plan

The following annotated frame represents one state of the local dashboard. Letters refer to the private snapshot through anonymous examples. Use the player's display name and club in the app.

    Moneyball                Discover   Explorer   Shortlist       Unsaved changes   Save project
    VALENCIA / LALIGA
    Market discovery                                                Fee cap 10m     Filters
    Central strikers  /  900+ min  /  View all 125 players

    Two strikers fit the fee cap. Both need wage checks.

    B                                  Bookmark     A                                Bookmark
    Club  /  1,534 min                              Club  /  1,272 min
    NP-xG/90          Estimated fee                 NP-xG/90          Estimated fee
    0.47              EUR 0.5-5.2m                  0.45              EUR 1.2-2.5m
    Peer median 0.39                                Peer median 0.39

    B leads by 0.02 NP-xG/90. Their fee ranges overlap.                         Compare both

    Watch for more minutes
    Player                           Minutes          NP-xG/90           Estimated fee
    W1                                  895              0.55             EUR 6.6-10m
    W2                                  665              0.59             EUR 5.8-8.2m

    How we narrowed 125 to 2     /     Market plot     /     Review data

### Design review and layout

The manager found the first design crowded. An independent UX review identified repeated player details, a bright save button and equal visual weight across many controls as the main sources of friction. In this revision:

- Give the two candidates equal space. Do not preselect a player. Replace the always-open evidence panel with a drawer. Lead with the financial caveat and choose one primary action, Compare both. Put the secondary file action in the toolbar. Keep chart and count breakdown one action away.
- Aim for a 1,120-1,200 px centered workspace on desktop, 64 px header, 40-48 px between sections, 24 px card gap, 24-32 px internal padding and an 8 px spacing grid. Give long names room to wrap. Match card baselines. Tabs and an outlined save control sit on ivory. Use charcoal ink, deep pine for the primary action and rates, white cards and restrained amber with text for uncertainty. Use tabular figures. No faces or external assets.
- Each card shows name, club, minutes, rate, peer median, estimated fee range and a bookmark. Move shots, profile labels, wage details, full explanations and notes to the drawer. The wage uncertainty remains in the headline. Show scope warnings on the context line when applicable. Keep room for short watch triggers such as "5 more minutes".
- Stack cards when two columns cannot fit the names and metrics. Use a full-width detail panel on narrow screens. Keep navigation, saving and compare reachable at zoom. Avoid sideways page scrolling. All controls work by keyboard with visible focus. Distinguish selection by text or shape as well as color. Label icon controls with the player name. Announce changed counts after filters. Restore focus and scroll position after closing details.

## Behavior by area

| Area | Behavior | Why |
|---|---|---|
| Header | Discover, Explorer and Shortlist share a project. Save project stays visible. Its menu includes Open and Save a copy. Show session state separately from file status. | Closing a tab should never be mistaken for saving a project. |
| Search controls | Start with ST01 and 900 minutes. Keep the fee cap visible. Put minutes, wage cap, style and Reset under Filters with active settings summarized. Show currency and wage period. Reset restores default controls only. | Changing the benchmark is a different action from narrowing prices. |
| How we narrowed the list | Expand the counts below the watch rows. Each count opens its underlying rows in Explorer, including reasons for exclusions and an easy return. View all opens the original 125. | Explain what happened to every player. |
| Main leads | Feature the output leader and the lowest upper estimate among distinct qualifying trade-offs. If identical, show one. Sort ties by upper estimate, then name. Never break a performance tie by hidden precision. Provide Show all leads. | Surface the choice without hiding alternatives. |
| Watch for more minutes | Separate suggested follow-ups from saved Watch decisions. Order by minutes remaining until review, then output. Show the review trigger. | A player five minutes short deserves attention without distorting the benchmark. |
| Player drawer | Open from a name. Lead with evidence, show two bars from zero on the same scale with values and group size, then context, financial uncertainty and a specific question for FM. | A price-check recommendation needs a reason. |
| Source and comparison | Inspect source row opens Explorer with the player highlighted. Compare pins the selection and offers another market player or an optional own player. | No squad import is required. |
| Market plot | Expand below the list to inspect output versus fee. Show fee intervals horizontally, output vertically, budget and performance lines, and the selected player. Offer a table equivalent and separate rows for unknown prices. | The full market extends far beyond the example cap. A full-range chart alone would compress the low-fee choices. |

## Counts and state changes

- At 900 minutes, 43 have zero minutes, 45 have 1-599, six have 600-899 and 31 qualify. The main floor is 0.45 NP-xG/90, the median is 0.39 and nine pass including ties. Explain NP-xG as expected goals excluding penalties on first use. The numerator is not actual goals.
- The last count includes the subset of nine high-output players whose entire estimate fits, before simplifying the displayed trade-offs. With no fee cap omit that step. At EUR 10m two pass and seven are above. Two further watch suggestions come from the six shorter samples and never inflate the main count.
- A range that crosses the cap goes under Check price, separated from full-range matches. A missing fee goes under Unknown price. A current wage cannot satisfy a demand cap. With a wage cap, show the number clearing both constraints and the number awaiting wages on a separate line. Never describe a player as affordable on fee alone.
- Keep the benchmark fixed through price, wage, style, shortlist and comparison changes. Explicit changes to the profile, market scope or minimum minutes recalculate it and announce the new denominator and floor. Limit the default short-sample watch band to 600-899 minutes at the 900 preset. At other minimums show shorter samples as review rows below that minimum without double counting them.
- Start with no drawer open. Preserve an explicit selection while eligible. If filtered out, retain an explanation and offer to reveal the row or select another lead. Do not silently attach a note to a replacement. At EUR 3m B moves to Check price, A remains in range and neither watch suggestion fits.
- A candidate card is separate from the manager's decision. The bookmark toggles shortlist membership without assigning a verdict. Add to shortlist performs the same add and offers Scout, Watch, Pass and notes. Allow undo. Removing a bookmark preserves existing notes and decision history. Recording a dated quote changes the financial assessment while preserving original estimates.
- Empty results name the constraint and offer one reversible action. Never relax it automatically. If only uncertain terms remain, show them as questions to check. For too few peers offer raw comparisons under the ST01 rule. If the source lacks match statistics, show missing headings and return to import review.

## Worked interaction

B generates 0.08 more NP-xG/90 than the peer median. A trails B by 0.02 and has a lower upper estimate. B has the lower starting estimate. The ranges overlap, so the next action is to check both prices and incoming wages. W1 needs five more minutes to enter the main group at current settings. W2 has stronger observed output but a smaller sample. Ask whether substitute appearances explain it.

With two featured candidates, Compare both opens their side-by-side evidence. With one, offer Inspect player and an optional comparison picker. With more, show the total count plus Show all leads. When a single alternative is both cheapest and highest, explain the other options in Explorer.

Open B, mark Scout and add a note. Compare with A. Lower the fee cap to EUR 3m and inspect why B moved. Return to EUR 10m. Open Explorer, verify the original NP-xG and minutes, then return and save a project. The [paper test](../validation/discovery-ux.md) and [local file contract](../architecture/local-projects.md) define the expected result.
