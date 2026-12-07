# Painted art and recorded sound

The ten-episode campaign now shares a clay, bitumen, lapis and gold palette, a serif interface, animated pixel characters and layered scenery. Dialogue remains above the playfield. Story choices, supplied quotations, saved progress and fixed literary outcomes are preserved.

## Editing the presentation

- `src/art/pix.ts`: native-resolution pixel drawing, ramps, outlines and dithering.
- `src/art/palette.ts`: material colours.
- `src/art/cast.ts`: character designs, portraits and action frames. Enkidu changes from wild to clothed; Gilgamesh wears a lion skin during the mourning journey.
- `src/art/creatures.ts`: Humbaba, the Bull of Heaven, scorpion guardian, serpent, gazelles and sheep.
- `src/art/scenery.ts` and `worlds.ts`: architecture, cedar trees, props, parallax layers and chapter lighting. Material references include Sumerian votive figures, the Standard of Ur, Mesopotamian seals and terracotta Humbaba masks; this is an artistic interpretation across periods.
- `src/art/stage.ts`: Phaser textures, sprite actors, world composition and effects. Canvas uses a translucent colour wash; WebGL uses multiply grading and camera effects. Unsupported Canvas blend modes must never create an opaque wash.
- `src/ui.ts`, `index.html`, `src/style.css`: HTML prompts, location cards, responsive tablet panels and bundled fonts. Reduced-motion preferences shorten interface animation.
- `src/narrative.ts`: matching painted portraits, full immediately readable text, quotation styling and references.

Characters and scenery are drawn at a common native pixel scale and displayed at 2× in the 960×540 game. Collision bodies remain independent from art. Kenney assets and the earlier rig code are retained for historical reference; current scenes use the new art system.

## Effects and sound

The checked-in effects are rendered from [pixelfx](https://github.com/patch-gg/pixelfx) (MIT). To regenerate, clone that repository and run `PIXELFX=/path/to/pixelfx node scripts/bake-fx.mjs`. This updates both effect manifests and the PNG sheets. No pixelfx installation is needed to play or build.

`src/audio.ts` loads `public/audio/manifest.json` and lazily decodes local recordings through Web Audio. Music and ambience crossfade, footsteps follow terrain, attacks and story events have distinct sounds, and diving filters the world audio. A generation guard discards stale loop loads during rapid chapter changes. Audio unlocks after the first user gesture; the sound preference persists locally.

See [AUDIO_CREDITS.md](AUDIO_CREDITS.md) for every recording, license and edit. Music credits are also displayed in Sources. License files in `public/licenses/` are included in static builds.

## Verification

Run `npm run story`, `npm test`, `npm run build`, `npm run test:browser`, `npm run test:campaign` and `npm run test:presentation`.

The Cedar check covers walking animation, approach jumping, quotations, Shamash, three strikes, the cedar door, checkpoint resume, encounter reset, pause and mobile dialogue clearance. Campaign checks cover the other nine episodes, including the actual dive control for the deeper plant. Presentation checks sample rendered scenery in every chapter, save the chapter screenshots, exercise sound persistence and rapid scene switching, verify in-game music credits, check mobile width and decode all audio files. Browser servers disable file watching to avoid reloads during checks.

Screenshots are written to ignored `test-results/`; selected current images are in `docs/screenshots/`. Gameplay checks accelerate travel and encounter timing and do not establish human difficulty balancing or audio quality on every speaker/headphone setup.

The completed pass verified both Canvas and software WebGL rendering, all ten playable episodes, and decoding of all 74 shipped recordings.
