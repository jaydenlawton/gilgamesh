export const episodes = [
  { title: 'THE KING OF URUK', tablet: 'I', theme: 'Power / responsibility', kind: 'uruk', intro: 'A city is more than its king. Listen to the people beneath the walls.', goal: 'Speak to the worker at the gate', sky: 0x87b9c1, earth: 0xb37a4a },
  { title: 'OUT OF THE WILD', tablet: 'I–II', theme: 'Civilization / belonging', kind: 'wild', intro: 'Play as Enkidu at the boundary between the herd and the human world.', goal: 'Approach the herd, then meet Shamhat', sky: 0x8fbd96, earth: 0x8a8550 },
  { title: 'AN EQUAL AT THE DOOR', tablet: 'II', theme: 'Friendship / restraint', kind: 'wrestle', intro: 'Someone stands in the king’s way. Strength meets strength.', goal: 'Meet Enkidu at the wedding house', sky: 0xaeb4c5, earth: 0xad7852 },
  { title: 'THE CEDAR FOREST', tablet: 'II–V', theme: 'Fame / friendship / consequence', kind: 'cedar', intro: 'Two friends seek a name beyond the walls. A guardian asks what it will cost.', goal: 'Walk with Enkidu', sky: 0x183135, earth: 0x8a7950 },
  { title: 'THE BULL OF HEAVEN', tablet: 'VI–VII', theme: 'Pride / consequence', kind: 'bull', intro: 'Victory brings the friends closer. It does not place them above the gods.', goal: 'Meet Enkidu in the threatened square', sky: 0x906a8b, earth: 0xa57552 },
  { title: 'WHAT STRENGTH CANNOT DO', tablet: 'VII–VIII', theme: 'Illness / human limits', kind: 'illness', intro: 'The axe is useless here. Stay with Enkidu through his illness.', goal: 'Sit beside Enkidu', sky: 0x5d6682, earth: 0x89725d },
  { title: 'ALONE IN THE WILD', tablet: 'VIII–IX', theme: 'Grief / fear of death', kind: 'grief', intro: 'The road has room for two. Only one set of footsteps answers.', goal: 'Reach the abandoned campsite', sky: 0x697087, earth: 0x9a825f },
  { title: 'THE FARTHER SHORE', tablet: 'IX–X', theme: 'Persistence / limits', kind: 'search', intro: 'Through the mountain, past Siduri, across the waters no living person may touch.', goal: 'Speak to the scorpion guardian', sky: 0x465c78, earth: 0x637776 },
  { title: 'THE FLOOD / THE SLEEP', tablet: 'XI', theme: 'Survival / effort / mortality', kind: 'sleep', intro: 'Hear Utnapishtim’s flood story. Then try to overcome the nearest likeness of death.', goal: 'Meet Utnapishtim', sky: 0x63889b, earth: 0x8d8060 },
  { title: 'THE PLANT / THE WALL', tablet: 'XI', theme: 'Loss / legacy', kind: 'return', intro: 'One last hope under the water. Then the long road home.', goal: 'Speak to Ur-shanabi before the dive', sky: 0x669ba9, earth: 0xa17c53 },
] as const;
export type EpisodeKind = typeof episodes[number]['kind'];
