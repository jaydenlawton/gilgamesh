# Cedar Forest: implementation and teammate handoff

> Historical Cedar-only guide. The current ten-episode implementation, retro character art and external dialogue dock are documented in [CAMPAIGN_GUIDE.md](CAMPAIGN_GUIDE.md). Its current-state instructions take precedence over the earlier design below.

Current build: revision 3. See [ART_AND_QUOTES.md](ART_AND_QUOTES.md) for current assets, character art and supplied quotations. See [REVISION_2.md](REVISION_2.md) for the animation, difficulty, interaction, quotation, and test changes.

## 1. What is delivered

One complete Cedar Forest episode: title screen → opening exchange → exploration → Enkidu's bridge assistance → forest traversal → guardian briefing → six-hit, two-phase Humbaba encounter → branching plea → playable cedar-door aftermath. Local checkpoints, continue, pause, optional synthesized sound, controls/source panel, and touch controls are included.

The intended session is approximately 8–12 minutes, a design estimate rather than a measured audience average. The original nine-episode proposal remains the larger project; this build implements only the Cedar Forest.

Visual direction: illustrated forest silhouettes, layered parallax, pale sun, atmospheric shafts, drifting motes, subdued green/gold palette, original geometric character art, serif editorial typography, and a restrained HTML interface. This takes simple side-scrolling movement from the Mario reference, not Nintendo imagery or music.

## 2. Exactly what was reused

| Technology/resource | Actual role | What it did NOT provide |
|---|---|---|
| Phaser **3.90.0**, MIT | Game loop, Canvas/WebGL renderer, Arcade Physics gravity/collision, camera follow, primitives, tweens, input, asset loading | Finished character controller, companion AI, boss, level design, or story |
| inkjs **2.3.2**, MIT | Compile Ink into JSON; execute knots, choices, tags, and variables in browser | Dialogue panel styling, game state transitions, or literary text |
| TypeScript **5.7.3**, Apache-2.0 | Static checks for application code | Runtime testing |
| Vite **6.4.1**, MIT | Development server, module bundling, production build | Hosting/deployment |
| Tiled JSON format | Editable object-layer terrain authored as standard map data | Tiled runtime/library or an imported tileset |
| Playwright **1.58.2**, Apache-2.0 | Automated real-browser smoke tests | Proof of subjective polish or every gameplay path |
| @sparticuz/chromium **143.0.4** (test-only), MIT package | Chromium distribution for restricted Linux test environment | Production runtime; browser engine has its own upstream notices |
| Browser Web Audio API | Oscillators and envelopes for optional original ambience and effects | Any downloaded music or samples |
| Browser localStorage API | Versioned checkpoint and reflection persistence | Cross-device/cloud saves |

The official Phaser Vite starter and platformer examples were research references, not copied source templates. Phaser AE, Excalibur, GDevelop, RexUI, React and Howler are not used. Revision 3 adds Kenney Pixel Platformer 1.2 terrain/vegetation (CC0) and AI-assisted character portraits; see ART_AND_QUOTES.md for the precise inventory and provenance. No external font or runtime network service is required.

Sources:
- https://github.com/phaserjs/phaser
- https://docs.phaser.io/phaser/concepts/physics/arcade
- https://github.com/phaserjs/template-vite-ts (research only)
- https://github.com/y-lohse/inkjs
- https://www.inklestudios.com/ink/
- https://doc.mapeditor.org/en/stable/manual/custom-properties/
- https://vite.dev/
- https://playwright.dev/
- https://github.com/Sparticuz/chromium

Exact transitive dependency versions are in package-lock.json. Runtime license copies are in docs/licenses. Keep notices when redistributing. No project-wide open-source license has been selected on the team's behalf.

## 3. Repository map

| Path | Purpose |
|---|---|
| `src/main.ts` | Phaser scene, art construction, movement, checkpoints, companion, guardian, UI wiring |
| `src/narrative.ts` | Reusable Ink-to-HTML adapter; reads speaker tags and renders choices |
| `src/audio.ts` | Reusable opt-in synthesized soundscape |
| `src/presentation.ts` | Articulated character animation and reusable particle/slash/wind effects |
| `src/style.css` | Responsive title, HUD, dialogue, notes, ending, controls |
| `story/cedar.ink` | Human-editable original narrative |
| `public/cedar.json` | Compiled narrative, committed for reproducible builds |
| `public/maps/cedar.json` | Tiled-format object map |
| `scripts/compile-story.mjs` | Safe narrative-only compilation |
| `scripts/build-content.mjs` | Initial bootstrap for BOTH story and map; overwrites the map |
| `tests/content.test.mjs` | Tests linear passages, all plea branches, map checkpoint safety |
| `scripts/smoke.mjs` | Browser smoke test, screenshots, state-transition checks |
| `vite.config.ts` | Relative production paths and dependency chunks |

## 4. Runtime architecture

The Phaser scene owns spatial/gameplay state. Ink owns dialogue and the selected reflection. `talk(knot, callback)` stops the player and pauses physics; `Narrative` advances the passage using HTML buttons; completion resumes physics and invokes the callback. The bridge choice creates either separated stepping beams, or requires an axe strike to fell a tree into a continuous bridge; the guardian encounter begins after its briefing; the plea begins after six valid attacks during wind-assisted openings.

The scene's phases are `entry`, `crossed`, `battle`, and `plea`, followed by completion. Saves store `entry`, `bridge`, `arena`, or `complete`, the response, the serialized Ink state, and visited conversation flags. Revision 2 uses a new save key so older saves cannot skip its interactions. Resume returns to a safe checkpoint, not an exact mid-dialogue or mid-combat frame. Storage errors are tolerated so private browsing does not break play.

The controller adds acceleration, braking, a 100 ms coyote window, 130 ms jump buffering, and variable jump height on top of Arcade Physics. These are custom gameplay code, not an imported controller. Rectangular collision geometry keeps traversal understandable. Enkidu uses a simple scripted follow/assistance routine, not general pathfinding.

The boss cycle is idle → raised-arm warning → root wave → regroup with Enkidu → E to invoke Shamash → 1.8-second opening. Six hits are required. At three remaining health, the guardian emits two staggered waves and drops a branch on the marked player position. The player must move out of the mark. Three player hits reset the encounter; falling returns to the checkpoint. Narrative discussions are attached to the first invocation and to the plea, so combat mechanics teach dependence and conflicting divine authority.

## 5. Authoring another episode

1. Branch from this commit. Run `npm ci` and `npm run dev`.
2. Design one interpretive question and one primary mechanic before writing code.
3. Reuse `Narrative` and the HTML interface. Write `story/<episode>.ink`, with knots for each interaction. Use `# speaker: NAME` tags. Keep narrative text outside TypeScript.
4. Add a compiler target for that story. The existing `npm run story` only compiles cedar.ink. Commit both source and compiled output.
5. Open a copy of `public/maps/cedar.json` in Tiled. Terrain is an **object layer**, not a tile layer. Rectangles in the terrain layer become static colliders. Preserve the expected schema, or update the loader. The bridge is a special optional collider.
6. Duplicate the Forest scene into a new scene and change the scene key, map/story keys, start location, phase transitions, and objectives. Initially keep changes explicit; extract a shared BaseEpisode once a second real episode demonstrates the common parts.
7. Add the new scene to Phaser's scene list and an episode selector/menu. The current build is a single scene; it does not already contain a generic nine-episode manager.
8. Give each episode its own versioned save key. Decide checkpoint locations and verify that they are on safe terrain.
9. Reuse the sound/UI systems. Replace forest-specific rendering or assets and guardian logic as needed.
10. Add tests for narrative choices, safe checkpoints, completion, and resume. Play through manually with ordinary controls before presenting.

### Important current limitations for map editing

The terrain rectangles are read from Tiled data. Marker objects are included as useful authoring annotations, but the initial scene still uses explicit numeric interaction/boss coordinates. Moving a marker alone does not move its interaction. Update the corresponding scene values, or first replace those values with a marker lookup by name. World/camera bounds are currently 3840×540. Do not assume arbitrary map dimensions are already supported.

### Suggested division of teammate work

- Writer: Ink passages, interpretation, edition-specific citations.
- Level designer: Tiled rectangles, traversal routes, interaction placement.
- Programmer: episode-specific mechanic and scene transitions.
- Artist/audio: replace or extend the original art while retaining one coherent style.

Separate episode branches reduce conflicts in `main.ts`. Extract a shared menu/controller only as needed; avoid copying and modifying the narrative adapter in every episode.

## 6. Literary and design decisions

Most dialogue is original adaptation; three previously sourced fragments and two supplied excerpts/passages are explicitly attributed. See the revision guide for exact sources and the distinction between Helle’s book translation and a modified scholarly rendering. Invented bridge assistance turns friendship into a mechanic. The guardian battle presents power as effective; the plea interrupts that confidence. Three responses (listen, defer to Enkidu, seek fame) change later conversations, **not the epic's outcome**. The UI states this explicitly. The ending avoids implying that a different button could save Humbaba in this adaptation.

The old explanatory field notes and final essay have been removed. Conversations at the crossing, forest, dream stop, Shamash invocation, plea, and cedar door carry the interpretation. The supplied I–VI / VII–XII packets informed these interactions; they are not primary text. Source tags distinguish verified fragments from invented dialogue. The custom combat and crossing belong in the artist’s statement as interpretive decisions.

## 7. Accessibility and presentation

HTML dialogue uses real buttons and visible keyboard focus; notes are readable DOM text. Combat does not depend on audio. Sound is off by default and must be started by a user gesture. Touch controls are included. A desktop keyboard remains the primary target. Canvas action is not screen-reader equivalent; there is no fully accessible alternate narrative-only mode yet. This is a useful future addition for a classroom audience.

## 8. Validation and remaining work

See the final validation section appended below for actual results. Automated smoke tests include some programmatic scene positioning, so they verify wiring and transitions, not a complete human traversal. A manual end-to-end playthrough, touch-device check, and audio balance pass remain recommended.

The large Phaser production chunk is expected; Vite may warn about its size. No backend is needed. Relative paths support subdirectory hosting.

The requested environment-local preview encountered isolated command networking: processes could bind locally but were not visible to the external browser. The environment rejected permission to run a server outside that isolation. This does not affect a teammate running `npm run dev` on their own computer. Do not claim the environment URL is user-accessible without verifying it.

### Final validation results

- `npm run build`: passed (TypeScript and Vite production build).
- `npm test`: 5 tests passed, including all three plea responses and safe checkpoint map checks.
- `npm run test:browser`: passed in headless Chromium. Covered boot, actual keyboard movement, E interactions, bridge creation, arena start, journal open/close, valid boss-hit transition into Ink, ending, reload, save/resume, both crossing choices, phase-two hazards, encounter reset, and pause freeze. No browser exceptions observed.
- Title and gameplay screenshots were inspected; fixed background depth ordering and adjusted the arena camera to frame the guardian.
- Browser smoke uses programmatic positioning and vulnerable-state setup for faster encounter testing. It is not an unassisted start-to-finish gameplay test.
- Formatting: Prettier 3.5.3 run as a one-time development tool (not part of runtime).
- Local external-browser preview: blocked by environment network isolation; not verified accessible to the user.

For browser tests on Linux the bundled @sparticuz/chromium binary is used. On macOS/Windows, run `npx playwright install chromium` first; the test uses standard Playwright Chromium there. Screenshots are written to the ignored `test-results/` folder.
