# Gilgamesh

A short retro platformer that retells *The Epic of Gilgamesh* in seven episodes. It's our creative response for the course: instead of writing an essay, we made a game, so that the player has to *do* the things the epic is about. You take the young men of Uruk from their fathers, you lose a wrestling match that nobody can win, you try to stay awake and can't.

Made with [Phaser 3](https://phaser.io), [Ink](https://www.inklestudios.com/ink/) for the dialogue, and open-source art and sound (see [CREDITS.md](CREDITS.md)).

## Running it

You need Node.js 18 or newer.

```
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173). `npm run build` makes a static version in `dist/` that you can put on any web host.

## Controls

| key | action |
|---|---|
| ← → or A D | walk |
| ↑, W or Space | jump |
| E | talk / interact |
| X | use strength (strike, push) |
| Space / Enter | next line of dialogue, ↑ ↓ to pick a choice |
| M | mute |
| Esc | back to the episode list |

All seven episodes can be played from the start. Each takes about 3–5 minutes.

## The episodes

Each episode matches one section of our reading notes. The quotes appear in a parchment box with the page, tablet and line numbers underneath. Everything else characters say is our own plain retelling, so it's easy to follow what's happening.

| # | Episode | Tablets | What you do | Quotes |
|---|---|---|---|---|
| 1 | The King of Uruk | I | As Gilgamesh, take three young men from their families to build the wall. If you let one go home, another son takes his place. The people pray, and the gods make Enkidu. | p. 5 (I 67–70), p. 6 (I 88–89), p. 6 (I 97–98) |
| 2 | An Equal | I–II | Gilgamesh dreams of a rock from the sky he can't lift. Enkidu runs with the gazelles until Shamhat gives him bread and beer, and then the herd runs from him. At the wedding house you wrestle Gilgamesh, and the match always ends even. | p. 12 (first dream), p. 19 (II 215–216), p. 19 (II 219–220), p. 19 (Schøyen) |
| 3 | The Cedar Forest | II–V | Climb through the forest with Enkidu. When he's afraid, Gilgamesh answers with his speech about fame. You can only beat Humbaba by calling on Shamash. Then Humbaba begs, and you choose, but the epic's ending stays the same. | p. 23 (OB Yale 142–144), p. 49 (V 172–173) |
| 4 | The Bull of Heaven | VI–VII | Refuse Ishtar (both answers end in a refusal), then dodge the Bull while Enkidu grabs its tail. You win, and that's why the gods decide Enkidu has to die. | p. 59 (VI 156–157), p. 61 (VII Hittite prose) |
| 5 | Grief and the Journey | VII–X | At Enkidu's sickbed, X (strength) does nothing; you can only stay with him. Then Gilgamesh walks alone through the wild: lions, the scorpion guardian, twelve hours of darkness inside Mount Mashu, Siduri, and the Waters of Death. | p. 72 (VIII 46–49), p. 80 (IX 3–5), p. 98 (X 297–300) |
| 6 | The Flood and the Sleep | XI | Play Utnapishtim's flood story and climb the boat before the water rises. Then the sleep test: tap as fast as you want, and sleep still wins. A loaf of bread appears for every day he sleeps. | p. 107 (XI 210–211) |
| 7 | The Plant and the Wall | XI | Dive for the plant. A snake takes it while you bathe, and you can chase it but never catch it. The game ends on the wall of Uruk, built by the same young men from episode 1. | p. 111 (XI 311–313), p. 112 (XI 323–326) |

### Design notes

- **Rules that teach the reading.** We tried to make the important ideas happen through what the player does, not through explanation. The power episode only lets you progress by taking people. The friendship episode has a fight with no winner. The sleep test is impossible on purpose. The serpent is faster than you.
- **Fixed outcomes.** Some choices (sparing Humbaba, answering Ishtar) are yours, but the story still goes where the epic goes. Sparing Humbaba gets remembered at Enkidu's deathbed, which is our way of showing that Gilgamesh can't undo what has been done.
- **Retro on purpose.** Simple tiles, pixel characters and a text box. The game should look like something two students could make, and it is.

## Project layout

```
src/
  main.ts                 game setup
  config.ts               episode list, screen size, saved progress
  story/gilgamesh.ink     ALL the dialogue and quotes (one knot per conversation)
  scenes/
    BootScene.ts          loads assets, creates animations
    TitleScene.ts         episode select
    EpisodeScene.ts       shared code: level, player, dialogue, HUD, helpers
    CreditsScene.ts
  episodes/Ep1Uruk.ts … Ep7Wall.ts   one file per episode
  systems/
    Level.ts              builds tilemaps from a character grid
    Actor.ts, Player.ts   characters and controls
    Dialogue.ts           runs Ink knots in a text box
public/assets/            tiles, character sheets, music, sound effects
scripts/check-story.mjs   compiles the Ink file and lists every quote
```

### Editing the story

All the text is in `src/story/gilgamesh.ink`. Each `=== knot ===` is one conversation. Lines look like `Speaker: text`. A quote is tagged like this:

```
Enkidu: I would do the same to you... #quote #ref:Page 59 - Tablet VI, lines 156-157
```

` / ` inside a quote starts a new verse line. Run `npm run check-story` after editing to make sure it still compiles. You can also open the file in [Inky](https://github.com/inkle/inky) to test the conversations on their own.

## Notes on the quotes

The quotes are typed from our class edition. While putting them into the game we fixed a few typos from our notes ("Enkidy", "Giglamesh", "nev er", "hastedned", "hte", "Clib the wall of Urul"). In the Old Babylonian Cedar Forest line we wrote "the days of men are **numbered**" where our notes had "numbers". Please check that one against the book.
