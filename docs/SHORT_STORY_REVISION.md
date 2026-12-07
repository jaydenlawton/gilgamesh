# Shorter episodes and clearer story

This revision replaces the abstract, aphoristic connecting dialogue with short explanations and ordinary speech. Quotations retain their existing wording, excerpts and source labels. The game still has all ten episodes, original small-grid characters, Kenney environment tiles and a dialogue dock above the world.

## Measured cuts

Counts below include visible dialogue and choice text, including quotations, but exclude Ink tags, variable declarations, knot names, assignments and diverts. All branches are counted, not only the route a player chooses. These are text counts, not measured play times.

| Area | Before | Now |
|---|---:|---:|
| Nine campaign chapters, words | 1,948 | 1,157 |
| Cedar Forest, words | 1,261 | 258 |
| Combined text, words | 3,209 | 1,415 (56% less) |
| Campaign chapter world width | 2,200 px | 1,280 px |
| Cedar starting x / finish around x | 120 / 3,620 | 2,250 / 3,620 |
| Wrestling exchanges | 3 | 2 |
| Humbaba hits | 6 | 3 |
| Bull hits | 4 | 2 |
| Punting strokes | 5 | 3 |

Cedar retains its old map coordinate system; the playable bounds now begin at x=2200 and the camera at x=2100. Earlier map objects are outside the playable route. Its dream exchange, one approach gap, guardian encounter, mercy plea and cedar-door ending remain. There is no bridge-cutting side quest.

## Plot corrections

- **Uruk:** Citizens complain about the king's abuses, then the gods create an equal. Removed the invented gate repair and water delivery, which suggested he had already become a responsible ruler.
- **Enkidu:** Explain the trapper, Shamhat, separation from the animals, bread/beer/clothing and protection of flocks. A traveller's news about Gilgamesh's claim on a bride sends him to Uruk. Removed grain delivery.
- **Friendship:** Explain why Enkidu blocks the wedding house. The dream quotation is Gilgamesh's recollection of Ninsun's explanation. Wrestling leads to recognition and friendship.
- **Forest:** Establish the fame-seeking expedition, Enlil's guardian and Shamash's intervention. Humbaba offers service, Enkidu urges killing him, and the friends leave with his head and cedar timber for a temple door.
- **Bull:** Connect Ishtar's proposal, Gilgamesh's refusal, her request to Anu, the Bull's attack and Enkidu's insult. The gods' decision follows the deaths of both Humbaba and the Bull.
- **Illness:** Replace water/blanket errands with Enkidu's curse and reversal, Gilgamesh's presence and the twelve-day illness ending in death.
- **Mourning:** Include the memorial statue and explain why losing Enkidu leads Gilgamesh to seek Utnapishtim. Remove the headwind obstacle.
- **Journey:** Connect Mashu, the dark passage, jewel garden and Siduri. Explain the broken Stone Ones, replacement poles and eventual use of clothing as a sail. Three strokes compress a much longer crossing.
- **Flood/sleep:** Utnapishtim tells the flood story to Gilgamesh; remove the invented ark-provision race. Explain Ea's warning and the exceptional gift to Utnapishtim and his wife. Gilgamesh falls asleep immediately on sitting down; the loaves then mark days asleep. There is no active stay-awake meter.
- **Plant/return:** Utnapishtim reveals the plant after his wife's request. Ur-shanabi remains the boatman. Explain the intended test on an old man, bathing, the snake's theft and skin-shedding, and the return to Uruk. Do not assert that the ending proves Gilgamesh is now a reformed king.

The adaptation compresses travel, omits speeches and combines textual traditions already identified by the supplied references. It is not a complete translation or a claim that every game action occurs literally in the epic. The three combat encounters retain abstract hit counts and platforming. The sleep animation compresses several days into 3.8 seconds after the dialogue; all reading remains untimed.

## Editing rules for the teammate

1. Start each scene by making the situation clear: who is present, what just happened and what the player is trying to do.
2. Use ordinary sentences in original dialogue. Let characters ask concrete questions, give advice and react. Keep poetic language inside attributed quotations rather than making every character speak in maxims.
3. Aim for two or three short interactions per episode, with one main action when the story supports it. Do not add errands just to fill space.
4. Keep cause and effect in order. Check who gives an object, issues a warning or takes an action before designing a mechanic around it.
5. Preserve the supplied quotation text and labels. Check uncertain transcriptions against the class edition before changing them; do not silently fix words inside quotation marks.
6. Use `story/campaign.ink` for the nine chapters and `story/cedar.ink` for Cedar. Run `npm run story` after editing and commit both compiled public JSON files.
7. Keep `src/episodes.ts` goals, `Chapter.drawLevel()` coordinates and `Chapter.advance()` interactions consistent. Cedar is in `src/main.ts`.

No dependencies or external assets were added. See [CAMPAIGN_GUIDE.md](CAMPAIGN_GUIDE.md) for the full component inventory and art workflow and [QUOTE_CATALOGUE.md](QUOTE_CATALOGUE.md) for quote placement.

## Reading references and limits

The supplied excerpts and class-study material remain the basis for quotation labels. The broader sequence was cross-checked against the [Metropolitan Museum's Gilgamesh overview](https://www.metmuseum.org/essays/gilgamesh) and [Kenyon's tablet summary](https://www2.kenyon.edu/Depts/Religion/Fac/Suydam/Reln310/Gilgameshsummary.htm). Secondary summaries are not a replacement for the assigned translation; details such as the serpent arriving while Gilgamesh bathes follow the supplied reading context. The source labels explicitly preserve unverified edition/transcription status. No new web-sourced quotation was added in this revision.

## Verification

- TypeScript and production build.
- Ink compilation and eight content tests: all knots/choices terminate, fixed plot outcomes, source labels, compact word budgets and safe Cedar checkpoints.
- Browser coverage of all ten completions, shortened encounter counts, required cooperation, immediate sleep/seven loaves, diving and unavoidable plant loss, reload/scene switching and mobile dialogue clearance.
- Actual keyboard input across the shortened Cedar approach; other full-route browser checks use positioning and accelerated clocks. These checks establish transitions and basic reachability, not a complete human difficulty study.

Cedar uses a new `gilgamesh.cedar.short.v1` save key because the removed story knots make old partial saves incompatible. Campaign completion tracking remains on `gilgamesh.campaign.v1`.
