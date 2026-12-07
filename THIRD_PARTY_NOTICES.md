# Third-party inventory

Direct production dependencies:

| Component | Pinned version | License | Source | Actual use |
|---|---|---|---|---|
| Phaser | 3.90.0 | MIT | https://github.com/phaserjs/phaser | Rendering, Arcade Physics, cameras, keyboard input, graphics, tweens, scene lifecycle |
| inkjs | 2.3.2 | MIT | https://github.com/y-lohse/inkjs | Ink compiler and browser narrative runtime |

Direct development dependencies: TypeScript 5.7.3 (Apache-2.0), Vite 6.4.1 (MIT), @playwright/test 1.58.2 (Apache-2.0). See package-lock.json for exact transitive dependencies. The test-only Chromium distribution is documented in package.json and the implementation report; it is not bundled into the game.

Retain package-provided LICENSE and copyright notices when redistributing dependencies. Copies of the direct runtime dependency licenses are in docs/licenses/.

The application's code, original dialogue were created for this repository. The official Phaser template/examples informed selection but were not copied. Tiled is an authoring format; Inky is optional and not bundled.

The repository retains **Kenney Pixel Platformer 1.2 (CC0)**: `public/art/kenney/pixel-platformer.png`, the unchanged packed terrain atlas from the previous renderer. It is no longer loaded by the game. Its original license is alongside it. Download source, exact frames and runtime tinting are documented in [ART_AND_QUOTES.md](docs/ART_AND_QUOTES.md). Pixel Platformer Blocks and Tiny Town are recommendations only.

Characters, creatures, portraits and scenery are original code art in `src/art/`. Animated effects in `public/fx/` were baked from [pixelfx](https://github.com/patch-gg/pixelfx), Copyright (c) 2026 Patch and Hugo Duprez, MIT. The full notice ships at `public/licenses/PIXELFX.txt`; the generator is `scripts/bake-fx.mjs`.

Recorded music, ambience and effects ship in `public/audio/`. Full per-file sources, authors, licenses and modifications are in [AUDIO_CREDITS.md](docs/AUDIO_CREDITS.md), also shipped under `public/licenses/`. Music is by Kevin MacLeod (incompetech.com), CC BY 4.0, with attribution and modification notices in the in-game Sources panel. Other recorded audio is CC0.

Bundled fonts are Alegreya 5.3.1, Marcellus 5.3.1 and Noto Sans Cuneiform 5.3.1, distributed by Fontsource under SIL Open Font License 1.1. Their original notices ship in `public/licenses/`. They are served locally; the game makes no external font or audio requests.

The adaptation includes the previously sourced translation fragments and user-supplied passages/excerpts distributed across the campaign. Each quotation has its own attribution in-game. Supplied references have not been independently checked; the complete transcription, excerpt mapping and editorial flags are in [QUOTE_CATALOGUE.md](docs/QUOTE_CATALOGUE.md). All other dialogue is original adaptation. The new campaign and current design are documented in [CAMPAIGN_GUIDE.md](docs/CAMPAIGN_GUIDE.md).
