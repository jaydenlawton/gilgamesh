# Revision 2 — meaning through action

## What changed

- Replaced static visible hero/companion drawings with articulated rigs: idle breathing, swinging legs and arms, airborne poses, axe swings, cape motion, landing compression, and damage flicker. The Arcade collision body remains independent of animation.
- Animated the guardian's raised arms, anticipation, slam compression, recoil, surrender, and collapse.
- Added footstep/landing dust, curved axe trails, impact fragments, root-wave geometry, wind streaks, marked falling branches, tree-fall debris, and aftermath color/audio changes. Existing parallax and drifting lights remain.
- Three separated stepping beams replace the automatic full bridge when the player preserves the tree. Choosing the shortcut requires an actual axe strike; the falling cedar produces a continuous crossing.
- Added three thorn areas and gaps along the forest route. Conversations trigger only when grounded, preventing a dialogue pause from dropping the player into a gap.
- Humbaba now requires six hits and changes attack pattern halfway through. A proximity-based E interaction beside Enkidu calls Shamash and opens a short vulnerability window. Standing beside the boss and repeatedly attacking cannot bypass this requirement.
- The former final essay/field notes are gone. A brief controls/sources panel remains. Completion requires walking to the cut cedar after the fight and discussing the door for Enlil.

## Narrative design and reference use

The supplied **Gilgamesh I–VI · The One-Hour Study Packet.html** informed: the forest's life and divine guardian, the ambiguous value of reassurance, Shamash versus Enlil, Enkidu's shift from caution to insistence, and the difference between overcoming a threat and killing a defeated opponent.

The supplied **Gilgamesh VII–XII · The One-Hour Study Packet.html** informed the cedar-door motif: an object meant to preserve achievement and appease a god will later be unable to protect its maker. The present episode does not jump ahead to Enkidu's death or tell the player that a simple moral verdict exhausts the text.

Both packets explicitly identify themselves as summaries/analysis rather than reproductions of Helle's translation. They were read as reference material, not treated as verbatim epic text. They have not been copied into this public repository.

The new original dialogue runs through ambition → practical crossing choice → forest encounter → uncertain dream interpretation → divided divine authority → plea → door. Earlier choices affect later speech through Ink variables (`ambition`, `wounded_tree`, `heard_forest`, `questioned`, `response`). `ambition` is currently recorded for future episodes; the crossing, dream, and plea choices already have callbacks. Do not tell players every choice changes mechanics: the bridge does, while several others change interpretation and conversation. Humbaba's death remains the fixed epic outcome, disclosed before the adapted killing.

## Verified brief quotations

The game uses three short fragments, each with an in-dialogue source label. Other lines are marked original adaptation.

1. **Opening fame statement**: Helle's *Gilgamesh* (Yale, 2021), Old Babylonian Yale tablet 148–50, as reproduced and attributed in Sophus Helle, *Repeating the Unrepeatable: The Temporal Logic of Babylonian Epics*, printed p. 139, footnote 4. The excerpt intentionally ends at the colon; it is a fragment of the longer statement.
2. **Fame choice at the plea**: the conclusion of the same statement, same source. Relocating this remembered statement to the plea is an adaptation, not a claim about its original scene placement.
3. **Wasteland statement**: Tablet V 303, George & al-Rawi (2014) as **modified by Helle** in *The Chronotope of the Threshold in Gilgamesh* (2021), printed p. 195. Square brackets are retained. This is **not presented as wording from Helle's 2021 book translation**.

Primary verification sources:
- https://sophushelle.com/wp-content/uploads/2025/05/Helle-2022-Repeating-the-Unrepeatable.pdf — see printed p. 139 (PDF page 5), including note 4. The PDF's printed running header is 2024; the filename's year should not be used as publication metadata.
- https://sophushelle.com/wp-content/uploads/2021/04/helle-2021-chronotope-of-the-threshold.pdf — see printed p. 195 (PDF page 11), V 303–306 attribution.

For a future all-Helle-book edition, replace the scholarly wasteland fragment only after checking the assigned copy. Do not silently relabel it. The packets' Tablet V pp. 43–53 are reading pointers, not evidence that any specific quotation appears on a particular page.

## Reuse by teammates

`HeroRig.update(...)` accepts position, velocity, grounded state, animation time, attack age, hurt age, and facing. It can be used for other scenes without changing the physics engine. `Effects` exposes burst, slash, and wind; effects destroy themselves after their tween completes. Change colors and durations for other environments.

Dialogue tags use `speaker:` and optional `source:`. The HTML adapter displays source text and a distinct quotation border when the latter is present. Leave the tag absent for invented dialogue; the UI labels it automatically. Never insert user-authored strings as HTML.

The level loader now recognizes `hazard` rectangles in addition to `ground` and the special bridge. The map bootstrap is a historical v1 starting point; it does not regenerate revision 2's authored gaps and hazards. Edit the committed map directly in Tiled. Interactions still use explicit scene positions, as described in the main report.

The v2 save key stores Ink state plus spatial checkpoint and conversation flags. Death/falling restarts a checkpoint, not the whole literary conversation. The boss simulation uses active-play time, so paused/dialogue time does not consume the vulnerability or warning window. Pure visual ambient tweens may continue while physics is paused.

## Validation

- Five content tests cover every conversation branch, the fixed plea outcome, crossing-dependent text and serialization, quotation source tags/bracket preservation, and safe map checkpoints.
- Browser smoke tests cover animated movement, both crossing choices including the axe action, forest/dream interactions, the first Shamash invocation, six-hit combat handoff, the playable door aftermath, save/resume, phase-two hazards, damage reset, pause, and narrow viewport rendering.
- The smoke test accelerates some encounters with scene positioning/state setup. It is not evidence of a complete unaided human playthrough or final difficulty balance.
- No new production dependency, third-party art, or remote runtime service was added.
