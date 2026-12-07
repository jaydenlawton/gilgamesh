# Partner start here: reproduce this game's design

> Historical Cedar-only guide. The current ten-episode implementation, retro character art and external dialogue dock are documented in [CAMPAIGN_GUIDE.md](CAMPAIGN_GUIDE.md). Its current-state instructions take precedence over the earlier design below.

Use the Cedar Forest revision 2 as the reference implementation. The goal is a coherent series of playable episodes: shared visual language and controls, with each episode expressing a different question through action and conversation.

Read alongside:
- [Implementation report](IMPLEMENTATION_REPORT.md): dependency inventory, architecture, setup, limitations.
- [Art and quotations](ART_AND_QUOTES.md): current asset and quotation handoff.
- [Revision 2](REVISION_2.md): current mechanics, quotation sources, animation/effects and validation.
- [Episode checklist](EPISODE_CHECKLIST.md): submission/review checklist.

## 1. Run the exact reference

```sh
git clone https://github.com/jaydenlawton/gilgamesh.git
cd gilgamesh
npm ci
npm run dev
```

If already cloned, commit/stash your own work as appropriate, then pull main. Use a separate feature branch for your episode. Keep package-lock.json: it pins the tested dependency graph. Current production dependencies are Phaser 3.90.0 and inkjs 2.3.2; do not mix Phaser 4 plugins/examples into this build without testing compatibility.

## 2. Visual design to retain

| Element | Current reference | How to extend |
|---|---|---|
| Logical game resolution | 960 × 540 | Keep collision/design coordinates independent of CSS display size. |
| Web frame | Maximum width 1320px; 5% side padding | Reuse the shell, chapter strip, HUD, footer, dialogue overlay. |
| Page background | #101b1e; radial center #233532 | Change atmosphere by episode while keeping dark, restrained framing. |
| Main text | #e4e2ce | Preserve strong contrast for dialogue. |
| Action/quotation accent | Muted gold; primary button #c6b17c | Reserve bright accents for interaction and legible warning cues. |
| Typography | Georgia/Times for narrative; Arial for controls and metadata | No external fonts needed. Keep dialogue substantially larger than labels. |
| Characters | Articulated geometric silhouettes, warm skin, red/gold Gilgamesh, green Enkidu | Preserve identifiable shapes/colors across episodes. |
| Scenery | Layered silhouettes, original vector shapes, parallax, sparse particles | Replace cedar geometry with city/desert/river forms, using the same level of detail. |
| HUD | One objective, player resolve, encounter-specific status | Avoid crowding the screen with unrelated counters. |
| Dialogue | Speaker, readable text, source label, choice buttons | Reuse src/narrative.ts and the CSS rather than building a second dialogue UI. |

Revision 3 combines Kenney Pixel Platformer 1.2 terrain/vegetation (CC0), custom AI-assisted dialogue portraits, articulated original character rigs, and original parallax scenery. Read [ART_AND_QUOTES.md](ART_AND_QUOTES.md) for the exact atlas, frames, licensing, palettes, prompt and integration steps. Older screenshots are iteration 1; revision 3 screenshots are explicitly named. Mario remains a movement reference, not an asset source.

### Layer order

Use the existing depth convention: background -10, sky -9, distant trees -3 through -1, light shafts 1, ground 3–4, scenery 5–7, guardian 8, character rigs 12, effects 20–23, in-canvas text 30. HTML dialogue and menus sit above the canvas. Drawing background at depth 0 would hide negatively layered scenery.

## 3. Reuse the animation and effects

Import `HeroRig` and `Effects` from `src/presentation.ts`.

```ts
const heroArt = new HeroRig(this, true);  // Gilgamesh
const friendArt = new HeroRig(this, false); // Enkidu
const fx = new Effects(this);
```

The rig is visual only. Retain a separate Arcade Physics body. In the reference, the old player sprite is invisible, its collision box is 22×52, and the visible rig follows its position. Do not add a second physics body to the rig.

Call `heroArt.update(x, footY, vx, vy, grounded, activeTimeMs, attackAgeMs, hurtAgeMs, facing)` during active gameplay. Facing is +1/right or -1/left. The existing player uses `player.y + 27` for footY; if you change body geometry, recalibrate that offset. Animation time is milliseconds. `vy` is currently accepted but not used; airborne posing is selected by `grounded`.

What this already gives you:
- Walk cycle with opposed legs and arm swing.
- Breathing, torso lean, moving cape, and airborne leg pose.
- A 300ms axe swing driven by attack age.
- Hurt flicker driven by hurt age.

The caller detects landing, triggers compression via a Phaser tween, and emits dust. Reuse that event logic from Forest.update. Keep collision dimensions stable while the artwork squashes or swings.

```ts
fx.burst(x, y, 0xb6b48a, 10, 30); // landing dust
fx.slash(x, y, facing);           // axe trail
```

Effects destroy their temporary objects when their tweens finish. `wind()` is **arena-specific**: its coordinates are hard-coded to the Cedar Forest fight. Parameterize those coordinates before using it in another scene. The boss rig is also scene-specific, not a general enemy component yet.

## 4. Movement and encounter feel

| Setting | Current value |
|---|---|
| Gravity | 1400 px/s² |
| Maximum horizontal speed | 330 px/s |
| Horizontal acceleration | 1500 px/s² |
| Horizontal drag | 1700 px/s² |
| Jump velocity | -540 px/s |
| Early-release upward cap | -220 px/s |
| Coyote window | 100ms |
| Jump buffer | 130ms |
| Axe cooldown | 450ms |
| Player hit protection | 1300ms |

Keep shared movement consistent across episodes unless the story deliberately changes it. Difficulty should come from readable combinations of obstacles, not silently changing jump physics.

For encounters, reuse the structure **warning → action → recovery/interaction → consequence**. Every dangerous attack needs a visual warning. The current guardian raises its arms before root waves and marks the ground before falling branches. Audio is optional, so it must never be the only warning.

The six-hit guardian uses a short opening earned by E beside Enkidu's light. In phase two it adds a second wave and falling branch. Damage alone does not open the plea; the encounter state transition does. Use active-play time for attack deadlines so conversations and pause cannot consume an opening. Clear temporary hazards on retry.

## 5. Teach through interactions

Start each episode with a tension, then make the player's action expose it. Avoid explaining the entire meaning in a final essay.

| Cedar Forest example | General pattern to reuse |
|---|---|
| Preserve the tree and jump beams, or cut it for a simple bridge | A practical tradeoff expresses a theme; the world changes visibly. |
| Enkidu's reassurance questioned at a stop | Let companions disagree and admit uncertainty. |
| Shamash's winds are required to create an opening | Make dependence part of the mechanic, then complicate what the help means. |
| Humbaba speaks after combat ends | Change the question from overcoming danger to justifying an action. |
| Walk to the cedar door after the killing | Put the aftermath in a playable place; let dialogue respond to what happened. |

A good conversation gives each speaker a motive, lets the player choose a stance, and changes later speech or action where promised. Do not turn NPCs into lecturers who all agree on the moral. Do not imply a choice changes the plot if it only changes interpretation. Fixed epic outcomes should be disclosed when an apparent choice might otherwise promise an alternate ending.

## 6. Write and cite dialogue

Write new passages in `story/<episode>.ink`. Reuse the `speaker:` tag. Add a `source:` tag only for verified exact wording; the adapter automatically labels other lines as original adaptation. Source labels are displayed with the line, not hidden at the end.

```ink
=== city_gate ===
# speaker: ENKIDU
You have heard their fear. What will you do with the power they fear?
* [Ask the citizens to speak.]
    # speaker: GILGAMESH
    Let them finish before I answer.
    -> END
* [Insist that order must come first.]
    # speaker: ENKIDU
    Then listen for whom that order protects.
    -> END
```

This example is invented dialogue, not a quotation from the epic. Add state variables when later passages should remember a choice. Compile the story with the same inkjs compiler version; the existing `npm run story` targets cedar.ink only, so add the new target explicitly.

The provided study packets contain analysis, not the full translation. Use them to develop questions; verify quotations against the named translation or a properly attributed published excerpt. Preserve brackets/ellipses and identify the translation. See REVISION_2.md for the exact sources used so far. Never label the modified scholarly wasteland rendering as Helle's book wording.

## 7. Build another episode without breaking this one

1. Create a new branch and choose one interpretive question plus one central mechanic.
2. Create a new Phaser scene with a unique scene key; use Forest as a reference, not a shared file both teammates edit at once.
3. Copy the map to a new filename and edit in Tiled. Current terrain uses rectangular object layers, not painted tile layers. `ground` creates static collision; `hazard` denotes thorns in this scene's loader.
4. Update the scene's bounds, start point, triggers, checkpoints, and camera. Current marker objects are annotations; moving them alone does not move the code's interaction coordinates.
5. Import HeroRig, Effects, Narrative, and Soundscape. Extract a shared controller/base scene only after checking that the second episode truly needs the same logic. There is no generic episode-manager API in the current build.
6. Add story source/compiled output and scene-specific visuals. Keep UI IDs unique; the current DOM is designed for one active gameplay scene at a time.
7. Register the new scene and add a deliberate episode-selection/transition path. The current start screen enters Cedar Forest only.
8. Use a unique versioned save key and preserve relevant Ink state. Test old/corrupt/unavailable storage gracefully.
9. Link the new episode's interpretation, sources, and reused components from its handoff document.

Do not run `scripts/build-content.mjs` over the current map: it is the original bootstrap and would overwrite the authored revision-2 terrain. `scripts/compile-story.mjs` compiles only the story and is safe for map edits.

## 8. Review before merging

Run `npm test`, `npm run build`, and `npm run test:browser`. The browser test uses the provided Linux Chromium package; on Windows/macOS install Playwright Chromium first as described in the implementation report.

Also play the episode without teleporting or changing state. Existing smoke tests intentionally accelerate some encounters; they are integration tests, not proof of final human difficulty balance. Check every route, failure/retry, dialogue branch, quotation label, end transition, save/resume, silent play, and a narrow/touch viewport.

A finished episode should feel recognizably part of this game, make its interpretive question understandable through play, and remain usable without reading the development report.
