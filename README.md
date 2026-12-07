# Gilgamesh — The Cedar Forest

A browser-playable, single-player narrative platformer adapting the Cedar Forest episode of *Gilgamesh*. Built with Phaser 3.90, TypeScript, Vite, and Ink/inkjs. Kenney CC0 pixel terrain, custom character portraits/animated rigs, and synthesized sound; no external runtime services or accounts.

## Partner handoff

**Latest: [pixel art and quotation guide](docs/ART_AND_QUOTES.md)** — asset sources/licenses, character designs, reusable integration steps, and the [complete supplied quote catalogue](docs/QUOTE_CATALOGUE.md).

Start with the **[design replication guide](docs/DESIGN_GUIDE.md)** for the visual system, animation API, movement settings, dialogue approach, and step-by-step process for adding another episode. Then read the [implementation report](docs/IMPLEMENTATION_REPORT.md) and [revision 2 notes](docs/REVISION_2.md).

## Play locally

Requires Node.js 20.19+ or 22+.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite (normally http://localhost:5173). Click **Enter the forest**. Sound is optional and starts only after clicking Sound.

A/D or arrows: move. Space/W/↑: jump (release early for a shorter jump). E: talk. X: strike. J: controls/sources. E beside Enkidu’s light: call Shamash. Escape: pause. Touch buttons appear on touch devices. Dialogue choices use buttons. Follow Enkidu's advice during the guardian encounter.

## Development

```sh
npm run story    # compile .ink after narrative edits
npm test         # narrative branch and map checks
npm run build    # TypeScript check + production bundle
npm run test:browser  # full browser smoke test
```

`public/maps/cedar.json` is an editable Tiled JSON object map. **Do not rerun the map bootstrap after editing it**: the bootstrap intentionally overwrites the initial map.

See [the full implementation and handoff report](docs/IMPLEMENTATION_REPORT.md), [third-party notices](THIRD_PARTY_NOTICES.md), and [the episode authoring checklist](docs/EPISODE_CHECKLIST.md).

## Publishing

`npm run build` creates `dist/`. Serve that directory on a static host. Vite uses relative asset paths so the build works under a repository subpath as well as at a domain root. For itch.io, zip the **contents** of `dist/` with index.html at the ZIP root and upload as HTML5.

See [revision 2 changes and quotation sources](docs/REVISION_2.md).

No multiplayer, backend, analytics, AI dialogue, Nintendo assets, or external fonts are included. Progress is stored locally on this browser/device. It is not a cloud save.

![Cedar Forest title screen](docs/screenshots/title.png)
