export const episodes = [
  { title: 'THE KING OF URUK', tablet: 'I', theme: 'Power / responsibility', kind: 'uruk', intro: 'The people of Uruk complain to the gods about their king.', goal: 'Hear the citizens of Uruk', sky: 0x87b9c1, earth: 0xb37a4a },
  { title: 'OUT OF THE WILD', tablet: 'I–II', theme: 'Civilization / belonging', kind: 'wild', intro: 'Shamhat brings Enkidu from the wild into human society.', goal: 'Approach the herd, then meet Shamhat', sky: 0x8fbd96, earth: 0x8a8550 },
  { title: 'AN EQUAL AT THE DOOR', tablet: 'II', theme: 'Friendship / restraint', kind: 'wrestle', intro: 'Enkidu blocks Gilgamesh from entering a wedding house.', goal: 'Meet Enkidu at the wedding house', sky: 0xaeb4c5, earth: 0xad7852 },
  { title: 'THE CEDAR FOREST', tablet: 'II–V', theme: 'Fame / friendship / consequence', kind: 'cedar', intro: 'Gilgamesh and Enkidu enter the Cedar Forest to kill Humbaba and win fame.', goal: 'Walk with Enkidu', sky: 0x183135, earth: 0x8a7950 },
  { title: 'THE BULL OF HEAVEN', tablet: 'VI–VII', theme: 'Pride / consequence', kind: 'bull', intro: 'Gilgamesh rejects Ishtar. She sends the Bull of Heaven against Uruk.', goal: 'Meet Enkidu in the threatened square', sky: 0x906a8b, earth: 0xa57552 },
  { title: 'WHAT STRENGTH CANNOT DO', tablet: 'VII–VIII', theme: 'Illness / human limits', kind: 'illness', intro: 'The gods have sentenced Enkidu to die. Gilgamesh stays beside him.', goal: 'Sit beside Enkidu', sky: 0x5d6682, earth: 0x89725d },
  { title: 'ALONE IN THE WILD', tablet: 'VIII–IX', theme: 'Grief / fear of death', kind: 'grief', intro: 'Enkidu is dead. Gilgamesh leaves Uruk to find a way to escape death.', goal: 'Remember Enkidu, then continue into the wilderness', sky: 0x697087, earth: 0x9a825f },
  { title: 'THE FARTHER SHORE', tablet: 'IX–X', theme: 'Persistence / limits', kind: 'search', intro: 'Through the mountain, past Siduri, across the waters no living person may touch.', goal: 'Speak to the scorpion guardian', sky: 0x465c78, earth: 0x637776 },
  { title: 'THE FLOOD / THE SLEEP', tablet: 'XI', theme: 'Survival / effort / mortality', kind: 'sleep', intro: 'Utnapishtim explains the flood and asks Gilgamesh to go without sleep.', goal: 'Meet Utnapishtim', sky: 0x63889b, earth: 0x8d8060 },
  { title: 'THE PLANT / THE WALL', tablet: 'XI', theme: 'Loss / legacy', kind: 'return', intro: 'Utnapishtim reveals a plant that restores youth. Gilgamesh dives for it.', goal: 'Speak to Utnapishtim before leaving', sky: 0x669ba9, earth: 0xa17c53 },
] as const;
export type EpisodeKind = typeof episodes[number]['kind'];
