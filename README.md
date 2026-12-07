# Gilgamesh / ten episodes

A small retro browser platformer adapting the epic from the king's rule in Uruk to his return to its walls. Built with Phaser, TypeScript, Vite and Ink. Painted Mesopotamian scenery and animated characters, pixelfx effects, recorded music and ambience, and a clay-tablet interface with bundled serif fonts. Dialogue occupies a separate panel above the playfield.

## Run

```
git pull origin main
npm install
npm run dev
```

Open the URL Vite prints (normally http://localhost:5173). Select an episode and press Begin. All ten are available immediately. Sound is optional.

Arrows/A-D move; Up/Space jumps; E speaks/interacts; X uses strength; Down/S descends during the dive; Escape pauses. Touch controls are provided.

## Partner handoff

Start with the **[full campaign and retro design guide](docs/CAMPAIGN_GUIDE.md)**: all ten episode mechanics, code ownership, dependencies, art conventions, quotation handling, persistence, test commands and limitations.

- [Compact story revision](docs/SHORT_STORY_REVISION.md): shorter routes, plain dialogue, plot corrections and teammate editing rules.
- [Quotation catalogue](docs/QUOTE_CATALOGUE.md): supplied passages, references, excerpts and transcription flags.
- [Visual and audio overhaul](docs/VISUAL_AUDIO_OVERHAUL.md): current art architecture, audio mixer, asset credits and verification.
- [Asset provenance](docs/ART_AND_QUOTES.md): used Kenney files/licenses and current character workflow.
- [Third-party notices](THIRD_PARTY_NOTICES.md).
- [Original Cedar architecture](docs/IMPLEMENTATION_REPORT.md) and [design guide](docs/DESIGN_GUIDE.md): historical details, superseded where the campaign guide says otherwise.

## Episodes

1. The King of Uruk
2. Out of the Wild
3. An Equal at the Door
4. The Cedar Forest
5. The Bull of Heaven
6. What Strength Cannot Do
7. Alone in the Wild
8. The Farther Shore
9. The Flood / The Sleep
10. The Plant / The Wall

All ten episodes are compact scenes. Cedar has a short approach and a three-strike encounter. Conversations teach through actions and consequences; quotations show references. Illness, sleep and serpent loss preserve the epic's fixed outcomes.

## Build and check

```
npm run story
npm test
npm run build
npm run test:browser
npm run test:campaign
npm run test:presentation
```

`npm run story` compiles both Ink sources. `dist/` contains the static build. Browser tests use bundled Chromium on Linux; on macOS/Windows, run `npx playwright install chromium` first.

Completion and last episode persist locally. New chapters restart from their opening after reload; Cedar uses a new checkpoint/Ink save key for the shortened story. Browser tests accelerate some travel and encounters; human difficulty balancing still needs normal playtesting.

## Current screenshots

![Uruk](docs/screenshots/painted-uruk.png)

![Cedar Forest encounter](docs/screenshots/painted-cedar.png)
