# Art and quotation inventory

The current art and sound system is described in [VISUAL_AUDIO_OVERHAUL.md](VISUAL_AUDIO_OVERHAUL.md). The atlas and small-grid character sections below document the previous build; the Kenney files remain in the repository but are no longer loaded at runtime. Quotation provenance remains applicable.

Read [CAMPAIGN_GUIDE.md](CAMPAIGN_GUIDE.md) for all ten episodes, source files, implementation patterns, tests and limitations. The game now uses coarse, original platformer characters throughout. The realistic pixelated portraits from revision 3 are superseded and removed from the active build.

## Public asset packs

| Pack | Creator's license | Use | Status |
|---|---|---|---|
| [Kenney Pixel Platformer](https://kenney.nl/assets/pixel-platformer) | CC0 | Side-view ground, vegetation and small environmental details | Included and used, version 1.2 |
| [Kenney Pixel Platformer Blocks](https://kenney.nl/assets/pixel-platformer-blocks) | CC0 | Possible future matching blocks and masonry details | Recommendation only; not bundled |
| [Kenney Tiny Town](https://kenney.nl/assets/tiny-town) | CC0 | Possible separate top-down episode map | Recommendation only; not bundled; not suited directly to the current side-view camera |

Included pack provenance:

- Author: Kenney, https://kenney.nl.
- Official pack page: https://kenney.nl/assets/pixel-platformer.
- Downloaded archive: https://opengameart.org/sites/default/files/kenney_pixel-platformer.zip, linked from https://opengameart.org/node/126068.
- Archive identifies Pixel Platformer (1.2), creation date 07-10-2023, CC0.
- The unmodified `Tilemap/tilemap_packed.png` is stored at `public/art/kenney/pixel-platformer.png`.
- Original license: `public/art/kenney/LICENSE.txt`.
- Atlas: 360 × 162px; 20 columns × 9 rows; 18 × 18px cells without spacing.
- Cedar uses frames 2 (grass), 4 (earth), 124/125 (foliage), 126 (sapling), 128 (mushroom). The campaign also uses frame 42 for warm-colored platform surfaces. Runtime tinting changes mood; the source PNG is unchanged.
- Tiles are drawn at 2× with nearest-neighbor filtering. Decorative art does not define collision. Full atlas inclusion makes other frames available without implying that all are used.
- The official download endpoint returned 403 during the earlier asset pass; the OpenGameArt archive was accessible. No source code from another game was copied.

## Original character system

`src/characters.ts` is the editable source. A short string grid describes each head/body part: dots are transparent and letters index a small palette. Phaser canvas textures and the DOM dialogue badges are generated from those same pixels. This keeps faces consistent across world and dialogue.

Gilgamesh uses a gold/lapis circlet, beard and red tunic. Enkidu uses unbound dark hair and green cloth. Humbaba uses a leaf crown, bark-colored face and exaggerated readable eyes. Supporting faces distinguish Shamhat, Siduri, Ishtar, Utnapishtim, Ur-shanabi, citizens, shepherds and the scorpion guardian. The deer, bull, serpent and architectural props use simple code-drawn shapes.

`src/presentation.ts` articulates separate parts for walking, jumping, breathing, attacks and reactions. These are original AI-assisted code assets, not downloaded Nintendo characters. There is no realistic portrait raster, generated painting, external font or sampled music in the current runtime. Earlier revision screenshots and Git history document the replaced direction; they are not current design targets.

## Quotations

The [catalogue](QUOTE_CATALOGUE.md) preserves every supplied transcription, reference and flagged typo. The campaign now incorporates the supplied passages across the relevant episodes, using labelled excerpts where questionable words occur. Society entry and the search journey use original dialogue because no specific passage was supplied for those scenes.

The game does not silently correct uncertain book wording. Examples: the first line of Y 142–144 is omitted because “numbers” needs checking; the wedding-house quotation uses its second line; the decree uses its first clause; the toil passage uses its two middle lines; the sleep passage uses its second line; the plant passage marks a middle omission; the return-wall passage omits its misspelled opening line.

Speaker and source tags remain in Ink. `cinematic:` now emphasizes the quotation in the external dialogue dock; it does not place a letterbox or overlay on the playfield. Every other line is labelled original adaptation. The earlier fame and wasteland fragments keep their distinct independently sourced attributions, including the distinction between Helle's book translation and a modified scholarly rendering.
