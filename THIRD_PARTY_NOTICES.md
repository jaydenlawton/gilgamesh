# Third-party inventory

Direct production dependencies:

| Component | Pinned version | License | Source | Actual use |
|---|---|---|---|---|
| Phaser | 3.90.0 | MIT | https://github.com/phaserjs/phaser | Rendering, Arcade Physics, cameras, keyboard input, graphics, tweens, scene lifecycle |
| inkjs | 2.3.2 | MIT | https://github.com/y-lohse/inkjs | Ink compiler and browser narrative runtime |

Direct development dependencies: TypeScript 5.7.3 (Apache-2.0), Vite 6.4.1 (MIT), @playwright/test 1.58.2 (Apache-2.0). See package-lock.json for exact transitive dependencies. The test-only Chromium distribution is documented in package.json and the implementation report; it is not bundled into the game.

Retain package-provided LICENSE and copyright notices when redistributing dependencies. Copies of the direct runtime dependency licenses are in docs/licenses/.

The project's application code, illustrations, story paraphrases, and synthesized audio were created for this repository. No third-party art, music, fonts, or Mario/Nintendo material is included. Kenney was researched but its download was blocked, so it was NOT used. The official Phaser template and examples informed framework selection, but the repository was authored independently rather than cloned from that template. Tiled is an external authoring tool/file format; its application code is not embedded. Inky is optional and is not bundled.

The literary work is the source of the adaptation; three brief attributed translation fragments are included for close reading (see docs/REVISION_2.md). All other dialogue is original adaptation. Exact edition-specific references remain an editorial task for the team.
