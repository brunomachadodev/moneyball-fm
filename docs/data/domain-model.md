# Domain model | A personal recruitment investigation

**Proposed MVP model.** One manager investigates central strikers in one market snapshot from one FM save. [MVP](../product/mvp.md) defines scope, [field contract](market-contract.md) defines observations and [project format](../architecture/project-format.md) defines persistence. The model is independent of storage technology.

## Relationships

Read each row from the owner to the related record. Required quantities apply to an accepted project. An import preview can be incomplete.

| Owner | Related records | Meaning and constraints |
|---|---|---|
| Project | One save context, one market snapshot, zero or one squad attachment, one workspace | A project is an investigation. More than one project can use the same save alias. They share no mutable records. |
| Market snapshot | One ordered column map and one or more source rows | Captures a single export, including rows excluded from ranking. Replacing the market starts a new project. |
| Squad attachment | One manual observation or a selection of confirmed rows from one First Team CSV under the [versioned contract](../architecture/project-format.md#squad-versions) | Retain only the selected evidence and its own provenance. The source may have 29 rows. It contributes zero market peers. |
| Project | One or more player identities | A player is the subject of evidence. The ID survives sorting, filtering, editing and reopening. Club, age, name and role describe a particular observation. |
| Source row | Zero or one player link, one performance record and one imported financial record | Partial records are allowed. Quarantine unresolved rows without an identity. At most one representative row per player per snapshot may enter analysis. |
| Market player | Zero or one recruitment record | Holds independent shortlist membership, current manager decision, note and selected quote references. A player can be reviewed without a bookmark. |
| Market player | Zero or more dated financial observations | Each statement concerns one player and one term. An asking price and a wage request can come from different sources on different days. |
| Workspace | One comparison-group definition, result settings, two ordered market slots, one optional own-player overlay | The group defines the benchmark. Result settings narrow the view. The slots identify actual candidates. All three can change independently. |
| Comparison group | Zero or more eligible market observations, derived | Compute membership and statistics using the saved [ST01](../analysis/strikers.md) version. Never add the squad player, a bookmark or a quote to the population. |

## Identity and provenance

- Assign opaque, project-local IDs to sources, rows, players and financial observations. References must resolve within the file. A source ID and one-based data-row number identify an original record for inspection only. They cannot identify someone in a different export.
- The 125-row export contains 125 distinct names and no stable game player identifier. Preserve an explicitly verified external identifier with its namespace if available. A name match, club match, row index or file fingerprint never authorizes a merge. A byte-identical import offers to resume or start separately.
- For potential duplicates, keep all rows, record the ambiguity and withhold them from automated ranking until resolved. An explicit resolution either assigns separate identities or chooses one representative and retains the others as duplicates. Never sum minutes across possible duplicates or attach notes by guesswork. Unresolved rows remain inspectable but cannot receive decisions.
- Retain original context, mapped source and game-date evidence. A manager confirmation or correction is a separate assertion with its target, replacement, source and reason. Preserve the original. An export timestamp and a file save timestamp cannot stand in for an in-game date.
- For an own player require manager confirmation of save and identity before attaching. Reject a mismatched save. Require compatible period, competition scope, units and positive minutes before computing a difference. When the player also appears in the market, exclude the own-club record under the existing eligibility rule. A newly discovered classification error requires explicit scope correction and benchmark preview. Merely pinning a player never changes a benchmark.

## State changes that must stay separate

| Action | Change | Preserve |
|---|---|---|
| Inspect a row | Inspection target | Slots, bookmarks, decisions and review target |
| Select B then C | Left and right slot IDs | Both initially unbookmarked. Sorting may reverse their positions in the table. |
| Compare with my squad | Switch the visible opponent to the attachment | Right market slot C and both original market records. With only B, return to a single selection. |
| Bookmark or remove | Membership only | Quotes, notes and decision, including Pass. No automatic Scout action. |
| Apply review for C | Commit only the draft bound to C. Create the recruitment record if needed. | B and all imported evidence. An unreviewed player has no decision and displays To review. |
| Record a new term | Append a dated observation and explicitly select it for that player and term | Prior observations and the selected observation for the other term. Editing a note never clears a price. |
| Clear a decision or withdraw a quote | Clear only that decision or active reference. Retain prior evidence. | Shortlist membership and unrelated terms. A withdrawn quote is never silently revived. |
| Change scope | Preview changed eligibility and invalidate incompatible comparisons after confirmation | Original source values and user work. Cancel leaves the accepted scope intact. |

Draft, Apply, Undo and Save are separate events. Bind a draft to a player before entering an amount. Guard switching players while it is dirty. An invalid draft cannot be applied. Undo reverses the last applied change to the relevant state, including active quote pointers. A previously written file changes only on a successful new save. No event here contacts FM.

## Worked investigation

B's 1,534 minutes and 8.07 expected goals excluding penalties yield 0.47 per 90 at displayed precision. The estimated range is EUR 0.5m to 5.2m. C has 1,560 minutes, 9.37 and 0.54, with a EUR 24m to 30m range. Keep B left and C right even though the maximum valuation sort reverses their table positions when toggled.

Bookmark both and apply Scout and a note to B. C still displays To review. A later asking price entered only for C creates one financial observation for C. Both requested wages remain unknown. No overall affordability claim is available. This path uses no squad. See [contract checks](../validation/contract-checks.md) for the corresponding file expectations.

## M25 extension

The [history contract](../architecture/project-format.md#market-history) extends the original single-market model. An active market player may have zero or one verified observations per archived market. A row belongs to exactly one source and can be linked to at most one market player. Unlinking leaves its evidence intact. Removing a snapshot removes all its links. Neither action changes the active player, notes, comparison, shortlist or squad. History does not create new identities for previously unseen players.

## Within-export identity

[Wide market rules](../delivery/wide-markets.md) supersede the original same-name warning. A repeated display name alone never blocks an import. Only a shared normalized name and known club creates a review group. A missing club provides no match evidence. These are observation-level decisions in a single export. History still requires explicit verification across exports.
