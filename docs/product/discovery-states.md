# Discover | Three states of one workspace

**Design proposal, v2 visual direction.** Based on the [125-player LaLiga export](../validation/st01-experiment.md) and [ST01 method](../analysis/strikers.md). Figures were rechecked against the original CSV. The screens are static studies. Interaction, persistence and accessibility still need testing. Named mockups are private design materials outside Git. A, B and D below refer to the anonymized comparison in the experiment.

Apply the [reviewed terminology](interface-language.md) to new designs. Quoted text in these original studies documents earlier mockups.

## Path through the screens

First launch → Choose CSV → Review import → Explore market → Unrestricted discovery → Set EUR 10m → [Two fee matches](market-discovery.md) → Open B → Close → Same two matches.

The EUR 10m cap is a deliberate user action between screens two and three. B is also accessible directly through View all 9. Opening any player must preserve the current filters. A saved project can enter at its saved view without reimporting the CSV.

Keep the v2 navigation, warm canvas, pine action color, consistent type scale and generous gaps. The featured area never grows beyond two cards. Show one main action at a time. The evidence drawer is the only state that dims the workspace.

## 01 | First import

**Problem.** The manager has a file, but the app cannot know the market yet. Showing zero prospects would imply a failed search.

- Show Discover as active. Keep Explorer and Shortlist unavailable until a valid project exists. Replace the save control with On this device. Do not show counts, stored paths, sample players or a project name.
- Center a single drop zone under Start with your player search. Choose CSV is the primary button. Dragging a single CSV and using the keyboard picker lead to the same review. Open saved project is a separate secondary path for a portable project file.
- Name FM27 Exporter in the F8 hint. Hovering the wrong region previously exported a 29-player First Team table. The helper should say to hover over the player list. The app does not read FM directly.
- Use "Moneyball processes your files locally." Folder synchronization remains under the user's control. Follow the [file contract](../architecture/local-projects.md) for verification, readable contents and unsaved work.
- In review, show Player Search, 125 rows, 42 columns, LaLiga, EUR and annual salary for this file. Preserve both Expires columns. Ask for missing season or competition context. If uncertain, carry a provisional scope warning into the dashboard. Never use the file timestamp as a game date.
- An invalid table or a missing primary measure shows a specific correction and Choose another file. Cancel returns to the prior state. Confirming a new import sets Unsaved changes and opens the unrestricted dashboard.

## 02 | Unrestricted market

**Problem.** Nine opportunities deserve investigation. Nine equal cards would hide the comparison and push the watch group far down the page.

Start with Fee cap Any, no wage cap and the proposed default of 900 minutes. Keep a quiet link to all 125 records beside the profile. The headline counts all nine performers at or above 0.45, including ties. Its disclosure explains that 31 eligible players set a median of 0.39. This is the imported group, with match scope still to verify.

| Featured reason | Candidate | Minutes | NP-xG/90 | Estimated fee |
|---|---|---:|---:|---:|
| Highest output | D | 1,109 | 0.63 | EUR 76-114m |
| Lowest upper estimate among the nine | A | 1,272 | 0.45 | EUR 1.2-2.5m |

The 0.18 difference is historical. Both wage demands are unknown. The second card illustrates a conservative fee comparison. Another player has a lower starting estimate. Never call A the guaranteed cheapest signing. The benchmark and price logic belong to [ST01](../analysis/strikers.md).

- **Compare both** opens the two featured candidates together. **View all 9** opens [Explorer](market-explorer.md) scoped to the nine, including the seven unfeatured rows. **View all 125 players** opens the entire snapshot with eligibility reasons. Returning restores the prior scroll and focus.
- **Watch for more minutes** lists three players outside the nine. In order of proximity to 900 minutes they have 895, 677 and 665 minutes, with rates of 0.55, 0.45 and 0.59. Their remaining exposure is 5, 223 and 235 minutes. At EUR 10m the middle player drops out because the range is EUR 21-26m.
- For larger pools, show at most three watch rows plus View all watch candidates. Keep the two-card limit at 9, 30 or 100 leads. Only nine were observed here. If one player wins both distinctions, render one card and an optional comparison picker. Explain empty results with a reset action.
- The EUR 10m view replaces D with B. Nine still clear the performance rule, two fully fit the estimated fee cap. Reset restores unrestricted discovery without changing decisions.

## 03 | Player evidence drawer

**Problem.** A fee estimate and a rate warrant a closer look. The manager needs to distinguish useful evidence from missing terms while staying oriented.

Open the right-hand drawer from the candidate name or row. Bookmark remains a separate control. On desktop use roughly 40% of the viewport, with a readable width and independent scroll. On narrow screens use the full width. Keep the underlying content stationary and inactive.

| Reading order | Evidence for B in the EUR 10m study | Decision supported |
|---|---|---|
| Identity and tag | 35 years, 1,534 minutes, high-quality chances | Age gives context only. The tag comes from xG per shot. |
| Benchmark | 0.47 NP-xG/90 against 0.39 for 31 peers | Both bars share a zero origin and scale. The difference is +0.08. |
| Supporting statistics | 37 shots, 0.22 xG per shot, 2.17 shots/90, 8 goals | Shot quality reaches the 0.22 upper quartile. Volume is close to the 2.19 median. |
| Financials | EUR 0.5-5.2m estimate, EUR 3.09m annual salary, unknown wage demand | Verify fee and incoming wage in FM before describing affordability. |
| Source | 8.07 total NP-xG over 1,534 minutes | Inspect source row opens the corresponding Explorer record. Returning restores this drawer. |

**Add to shortlist** records membership once and updates both bookmark states. Never assign a Scout verdict automatically. **Compare** pins this player and opens the comparison picker. Either action can be taken without a squad. An explicit decision or note marks the workspace changed. Opening the drawer alone does not imply a recruitment decision.

Move keyboard focus into the labeled drawer, keep Tab within it and offer Close and Escape. Close restores the originating row and scroll position. Retain saved shortlist changes. A screen reader should announce both rate values and the group size without needing to interpret bar length. When data is missing, use Unknown or Insufficient minutes and suppress misleading bars.

## Review questions

Can the manager distinguish restoring a project from importing a fresh search? Are the two featured reasons understood without mistaking them for first and second place? Does the panel make it clear that the known salary cannot establish affordability? Use the [walkthrough](../validation/discovery-ux.md) before accepting these choices.
