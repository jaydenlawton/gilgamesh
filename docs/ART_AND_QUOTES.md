# Revision 3: pixel art and quotation handoff

The Cedar Forest episode now uses Kenney terrain and vegetation, custom Gilgamesh/Enkidu/Humbaba portrait art, more distinctive animated hero rigs, and cinematic emphasis for key quotations. This is a mixed presentation: pixel tiles and portraits over the existing illustrated parallax forest, with articulated code-drawn characters. It is not a full frame-by-frame pixel sprite animation conversion.

## Reusable asset packs

| Pack | License on creator's page | Where it helps | Status |
|---|---|---|---|
| [Kenney Pixel Platformer](https://kenney.nl/assets/pixel-platformer) | CC0 | Side-view ground, plants, small props, hazards; consistent 18px grid | **Included and used**, version 1.2 |
| [Kenney Pixel Platformer Blocks](https://kenney.nl/assets/pixel-platformer-blocks) | CC0 | Matching 18px blocks for Uruk walls, ruins and indoor challenges | Recommended; not downloaded or bundled |
| [Kenney Tiny Town](https://kenney.nl/assets/tiny-town) | CC0 | Optional town/overworld map between episodes | Recommended only for a separate map view; top-down 16px art does not drop directly into the side-view forest |

Use one dominant pack per camera perspective. Keep the same palette, scale and lighting treatment across episodes. Do not replace the literary cast with generic pack characters. For Uruk, adapt block colors toward baked clay and lapis; for the wilderness, reuse ground and vegetation with sparse placement; for the flood, author water behavior separately from its decorative tiles.

### Included pack provenance

- Author: Kenney, https://kenney.nl.
- Official pack page: https://kenney.nl/assets/pixel-platformer.
- Downloaded archive: https://opengameart.org/sites/default/files/kenney_pixel-platformer.zip, linked from https://opengameart.org/node/126068.
- Archive identifies **Pixel Platformer (1.2)**, creation date 07-10-2023, CC0.
- Included file: original unmodified `Tilemap/tilemap_packed.png`, copied to `public/art/kenney/pixel-platformer.png`.
- Original license copied to `public/art/kenney/LICENSE.txt`.
- The current official download endpoint returned 403 in this environment; the OpenGameArt archive was accessible. No code from another game is used.
- Atlas: 360 × 162px, 20 columns × 9 rows, 18 × 18px cells, no spacing.
- Used frames: 2 grass surface, 4 earth fill, 124/125 foliage, 126 sapling, 128 mushroom.
- Phaser tinting is applied at runtime; source pixels are unchanged. Draw at 2×. Ground rectangle collision stays separate, and decorative plants avoid hazard zones.
- Keep the shipped atlas/license together when copying into another episode. Other frames remain available in that atlas; their presence does not mean they are used.

## Character identity

| Character | Portrait and rig language | Dramatic purpose |
|---|---|---|
| Gilgamesh | Squared curled beard, gold circlet with lapis, crimson cloth, bronze/ochre | Royal order and confidence; a face capable of fear, not a superhero mask |
| Enkidu | Long unbound hair, shorter beard, olive cloth and hide, equal physical presence | A companion with another relationship to the wild; neither a pet nor a lesser fighter |
| Humbaba | Cedar-bark ridges, moss, amber eyes, an expressive humanlike face | A frightening guardian whose plea can still be heard as a person's request |

These are literary visual interpretations, not claims of archaeological reconstruction. The playable rigs retain breathing, stride, jump, axe swing, landing and hit reactions. New stepped hair/beard, cloth bands, crimson sash and lapis detail echo the portraits. Humbaba's existing arm animations remain, recolored to bark; his new portrait also supplies his battlefield bust and facial design.

`public/art/portraits.webp` is an original AI-assisted atlas generated with the built-in image-generation tool for this project. It is **not Kenney art and is not represented as CC0**. It contains three equal 216px cells (648 × 216px total), ordered Gilgamesh, Enkidu, Humbaba. Generated raster output was resized and encoded to WebP for the browser; the code-drawn rigs are separately editable in `src/presentation.ts`. No Nintendo art or music is included.

### Generation prompt

Use case: stylized-concept. Asset type: one game dialogue portrait atlas, transparent background, landscape aspect 3:1. Three equally sized portrait busts in three equal square columns, generous transparent padding between them, aligned along bottom. LEFT Gilgamesh, young ancient Mesopotamian king, brown skin, squared curled black beard, bronze-gold circlet with lapis insets, crimson draped cloth, confident but haunted gaze. CENTER Enkidu, equally powerful brown-skinned man, long wild dark hair, short beard, olive wool and rough hide, compassionate wary gaze, no crown. RIGHT Humbaba, ancient cedar forest guardian, terrifying but expressive humanlike face with labyrinthine ridges of bark, dark moss, amber eyes, cedar sprigs, melancholy rather than cartoon evil. All face three-quarter towards viewer, expressive eyes. High quality restrained pixel art, hard pixel clusters, 16-bit adventure game portrait style, consistent pixel grid, limited amber/olive/ochre/crimson palette, deep dark outlines. No text, labels, letters, frames, scenery, glow, gradients or shadows outside figures. Each entire bust fits its own column and never crosses into adjacent column. Original literary interpretations, no Nintendo characters. Output actual transparency.

## Quotations and pacing

The [quote catalogue](QUOTE_CATALOGUE.md) preserves all 17 supplied passages, page/tablet/line references, suggested scene cues, and transcription flags. Only the two Cedar passages are added to the playable episode. The rest are ready for the partner's future scenes.

- Entrance: the last two lines of the supplied Y 142–144 passage follow the existing fame fragment. Enkidu responds to the claim that a song can replace a life. The suspicious “days of men are numbers” line is omitted from gameplay and retained for checking in the catalogue.
- Surrender: Humbaba's “dead man” / “living slave” offer is delivered before the mercy/friendship/fame responses. It interrupts the player's combat success.
- New labels explicitly identify **supplied quotations**, with unverified edition/transcription status. Existing independently sourced fragments retain their distinct labels.
- A `cinematic:` tag adds gold emphasis and restrained letterbox framing. It lasts for that line only. Portraits follow `speaker:` tags. Narrator lines have no portrait. Text remains real DOM text; there is no forced typewriter delay.
- All dialogue stops action through `Forest.talk()`. The player can read at their own pace. Mobile panels can scroll, and reduced-motion preference disables the dialogue entrance animation (not every game effect).

### Reuse in another episode

1. Copy the preload call for `kenney-world` and retain the CC0 license. Use `18 × 18` frames, `setScale(2)` and nearest-neighbor rendering.
2. Keep collision rectangles and decorative sprites independent. Place prop origins at ground level; never use a plant sprite as evidence that a gap is solid.
3. Use `HeroRig(scene, true/false)` and the existing update signature. Keep the same skin/cloth/circlet vocabulary when changing poses.
4. Add new portrait identities to the speaker-position mapping in `src/narrative.ts`, or extend it to individual image URLs when the cast exceeds three. The current atlas has exactly three cells.
5. Add `# speaker:`, `# source:` and optionally `# cinematic:` to an Ink line. The cinematic value is a descriptive label, not a camera script. Remove the tag on subsequent original dialogue.
6. Use the supplied reference label until someone checks the edition. Preserve manuscript/version distinctions and do not silently fix quoted words.
7. Run `npm run story`, `npm test`, `npm run build`, `npm run test:browser`. For a new story file, extend the compiler script explicitly; it currently compiles Cedar only.

## Validation and limits

Build and content tests pass. Browser checks cover the two new quoted moments, reference labels, portrait/terrain loading, framing reset, both crossing paths, combat, aftermath, persistence and narrow viewport. Screenshots are under `test-results/`; updated examples are in `docs/screenshots/`. Browser tests accelerate some travel/combat through the dev hook; human difficulty balancing still benefits from a full keyboard playthrough. Phaser's existing large-chunk build warning remains.

No new runtime dependency, CDN, account or paid asset is required. The other episodes have not been implemented by this revision.
