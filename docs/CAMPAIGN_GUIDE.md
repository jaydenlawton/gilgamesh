# Full campaign / retro revision

This revision implements the ten planned episodes as a compact browser game. Nine new, shorter chapters join the existing Cedar Forest episode. The design favors simple side-view movement, a small color palette, readable pixel characters, plain monospace text, square buttons, and open-source engine components.

The dialogue panel sits **above** the canvas, in normal document flow. A fixed-height dock prevents the playfield from jumping when a conversation opens. Long dialogue/choice groups scroll inside that dock. Neither quotations nor portraits cover the world. The former realistic portrait atlas is removed from the current build.

## Episode map

| # | Episode | Player interaction / challenge | Interpretive purpose | Supplied quotations |
|---|---|---|---|---|
| 1 | Gilgamesh's Rule in Uruk | Listen to citizens; hold X to lift a gate beam; climb storehouse ledges and bring water to workers | Power can clear a gate without automatically earning trust; responsibility requires listening | I 67–70 excerpt; I 88–89; I 97–98 |
| 2 | Enkidu's Entry into Society | Play as Enkidu; animals withdraw; accept camp life and carry grain more slowly across broken ledges | Civilization offers mutual dependence while closing an earlier form of belonging | Original adaptation; no passage was supplied specifically for this episode |
| 3 | The Friendship | Jump Enkidu's rush and counter during recovery; three matched exchanges end in dialogue | A worthy friend is someone who can oppose and advise the king | I first dream, approx. 255–260; II 215–216 excerpt; II 219–220; Schøyen passage |
| 4 | Cedar Forest and Humbaba | Preserve/cut crossing, forest traversal, dreams, Shamash-assisted six-hit battle, plea, cedar door | Fame, ecological cost, mutual support, and friendship's pressure toward violence | II OB Y 142–144 excerpt; V 172–173; earlier independently sourced fame/wasteland fragments |
| 5 | Ishtar and the Bull | Dodge telegraphed charges and ground cracks; call Enkidu with E, then strike during his hold; four shared attacks | Success and solidarity can encourage dangerous confidence | VI 156–157 |
| 6 | Enkidu's Illness and Death | Retrieve water and a blanket; return to the bedside; sit with Enkidu | Care has value even when strength cannot cure or alter the decree | VII opening Hittite prose, first clause |
| 7 | Mourning and Journey | Cross gaps alone under intermittent headwinds; stop at a shelter to remember | Grief for Enkidu becomes fear for oneself, without making those emotions identical | VIII 46–49; IX 3–5 |
| 8 | Search for Utnapishtim | Scorpion guardian, broken mountain path, Siduri, then five timed rowing strokes with Ur-shanabi | Progress depends on listening, help and limits, not strength alone | Original adaptation connecting the supplied passages before/after this journey |
| 9 | Flood and Sleep Test | Gather four provisions and board the ark within 38 seconds; then attempt a fixed-outcome sleep test | Survival is not proof of moral superiority; effort does not guarantee every outcome | X 297–300 excerpt; XI 210–211 excerpt |
| 10 | Plant, Serpent, Return | Dive with limited breath; carry the plant to shore; rest while the serpent takes it; climb the walls with Ur-shanabi | Youth is not immortality; loss changes the meaning of returning to civic life | XI 311–313 excerpt with omission; XI 323–326 excerpt |

Episodes are selectable from the beginning for classroom use and testing. NEXT advances in story order; the ending also offers NEXT EPISODE. The last ending returns attention to the city instead of presenting immortality as a reward.

## What is reused

| Component | Version / license | Job |
|---|---|---|
| Phaser | 3.90.0 / MIT | Canvas rendering, Arcade Physics, collision, input, cameras, tweens, scenes |
| Ink + inkjs | inkjs 2.3.2 / MIT | Dialogue flow, branching choices, state, source/speaker/cinematic tags |
| Kenney Pixel Platformer | 1.2 / CC0 | The unchanged packed 18px environment atlas: terrain and vegetation |
| TypeScript | 5.7.3 / Apache-2.0 | Type checking |
| Vite | 6.4.1 / MIT | Development server and production build |
| Playwright | 1.58.2 / Apache-2.0 | Browser integration tests |
| @sparticuz/chromium | 143.0.4 / package MIT | Linux test browser distribution only; upstream browser notices apply |

No new runtime dependency was added. There is no CDN, external font, account, backend, or paid asset requirement. The official Phaser starter was researched earlier but not copied. Mario is a reference for readable platformer proportions and simple controls; Nintendo art/music/code is not bundled.

The actual used pack, source URL, downloaded archive and original license remain documented in `ART_AND_QUOTES.md` and `public/art/kenney/LICENSE.txt`. Recommended additional packs are not represented as used assets.

## What is custom

- `src/characters.ts`: tiny character grids and shared palettes. Each non-dot character describes one colored pixel. `paintPixels()` produces Phaser textures; `badgeUrl()` produces the same head as an inline SVG badge for dialogue.
- `src/presentation.ts`: large-headed, short-bodied Gilgamesh/Enkidu rigs with walk, jump, breathing, axe swing and hurt reactions. Humbaba uses the same coarse grid, enlarged. Supporting NPCs have simple head variations. The bull, deer and serpent are original code-drawn shapes.
- `src/campaign.ts`: the nine new episode mechanics, scenery layout, interaction phases, checkpoints and encounters.
- `src/main.ts`: original Cedar Forest scene plus episode selection, navigation, and completion persistence.
- `src/episodes.ts`: ordered episode names, themes, goals, introductory text and palette settings.
- `src/narrative.ts`: shared DOM dialogue renderer. Source labels remain legible; a cinematic tag emphasizes text in the dock without masking the game.
- `story/cedar.ink` and `story/campaign.ink`: original interpretive dialogue around the quoted excerpts.
- `src/style.css`: deliberately plain retro presentation. The dock is 164px tall on desktop / 226px on narrow screens; its own scrollbar handles long choice groups. No gradients, rounded cards, web fonts or decorative shadows.
- `src/audio.ts`: one shared, optional synthesized sound bus. No sampled music.

These are project-authored, AI-assisted code assets, not historical reconstructions or third-party character packs. The previous AI-generated realistic portraits are superseded and not shipped in the active art directory. Old revision screenshots are historical references only.

## Keep the art consistent

Use readable silhouettes and large features. Gilgamesh keeps a gold/lapis circlet and red tunic; Enkidu keeps unbound dark hair and green clothing; Humbaba uses a bark-colored face and leaf crown. Each should remain recognizable at the small in-game scale. Do not increase face detail until it reads like a downsampled painting.

Change a grid or palette in `characters.ts` to change both the game head and dialogue badge. `HeroRig(scene, royal, identity?)` accepts an optional supporting-cast name; NPCs hide the axe arm. Collision boxes stay separate from visual scale. Keep new environment art at integer multiples of its native tile grid with nearest-neighbor sampling. Articulation rotates separate sprite parts; this is not a hand-drawn frame-by-frame animation sheet.

## Story and quotation conventions

Read `QUOTE_CATALOGUE.md` for the full supplied transcriptions and the exact omissions used in the build. Quoted passages have a `source:` tag and usually a `cinematic:` tag. Original speech carries an original-adaptation label. No unverified correction is presented as exact book text.

The entry into society and the search episode use original dialogue because no quote was supplied specifically for their scenes. They still use the same dialogue system. The campaign is an interpretive adaptation, not a line-by-line reproduction. Short passages with apparent transcription mistakes are excerpted around the questionable words, with the excerpt identified. Manuscript/version distinctions remain in the labels.

The friendship dream quote is spoken as Gilgamesh's recollection; the wedding-house line is narrated. The Enkidu society episode deliberately shifts the playable viewpoint to Enkidu; this makes the change in belonging experiential. The flood portion likewise reenacts Utnapishtim's account. Both viewpoint decisions should be mentioned in an artist's statement.

Choices change the conversation, not the epic's fixed deaths/losses. Caregiving is not a healing meter. Pressing E during the sleep test records effort but cannot avert sleep; seven loaves mark passing time. The serpent loss explicitly announces that no saving input exists. These limits are stated before the mechanic, rather than disguising a scripted result as player failure.

## Mechanics and state

Each chapter has an explicit numeric `phase`; the `advance()` method selects the active interaction. `talk()` pauses physics and the active-play clock while Ink runs. A callback resumes the next phase after the conversation. `finish()` runs the final knot and emits `gilgamesh-complete`. The central menu owns completed-episode tracking.

New platform chapters use acceleration 1500, drag 1700, speed cap 310, gravity 1400, jump -540, 100ms coyote time and 130ms jump buffering. Grain carry lowers speed to 245. Fallen characters return to a chapter checkpoint. Wrestling and the bull use three resolve hearts and reset encounter hits after exhaustion. Rowing misses restart that five-stroke crossing. Flood timeout resets provisions and returns to the route start. A failed dive restores the plant and breath trial. Dialogue and pause stop these clocks.

Storage key `gilgamesh.campaign.v1` remembers the last visited episode and completed episode IDs. **The nine new chapters restart from their opening when reloaded; partial inventory/Ink state is not persisted.** Their checkpoints work during the current play session. Cedar retains its separate `gilgamesh.cedar.v2` spatial and Ink save/resume. Storage failure never prevents play.

All scenes are removed/recreated when selected, with their input handlers rebound. A single shared soundscape avoids stacking audio. Sources/help, pause and touch controls work across episodes. Down/S or the down touch button descends while diving.

## Partner workflow

1. Pull `main`, run `npm install`, then `npm run dev`.
2. Pick any episode in the menu; completion is not required to preview later chapters.
3. To edit prose, change its Ink knot and run `npm run story`. This compiles both stories to the two public JSON files.
4. To change a new chapter's layout or behavior, edit the matching index in `Chapter.drawLevel()` / `Chapter.advance()`. Keep world geometry, goal text and interaction coordinates consistent.
5. To change Cedar, edit the original Forest scene and its Tiled object map. Map markers remain annotations; they do not automatically relocate scripted events.
6. For a new literary decision, add an Ink variable and have later dialogue respond. Preserve the distinction between a choice of interpretation and an alternate plot outcome.
7. For new art, reuse the grid/palette helpers, Kenney atlas and original license. Record any additional asset's actual source and license before bundling it.
8. Run the checks below and play through the altered route with normal controls.

## Checks and practical limits

Commands:

```
npm run story
npm test
npm run build
npm run test:browser
npm run test:campaign
```

Content tests traverse every campaign conversation and immediate choice, verify quotation labels, preserve the Cedar branches, and check the stated fixed outcomes. Browser tests cover Cedar plus all nine new episode completions, required cooperation, inventory/care steps, rowing timing, flood reset, sleep/loaves, diving/serpent loss, scene switching, persistence, and dialogue clearance above desktop/mobile canvases.

Integration tests deliberately use programmatic positioning and accelerated encounter clocks to reach each transition. They do not establish perfect human difficulty balance or replace a full unassisted playthrough. New chapters are concise scenes, not nine expansions as large as Cedar. Phaser still produces the existing large-chunk build warning. Touch controls are available; desktop keyboard is the primary play target. There is no screen-reader-equivalent mode for the action portions.
