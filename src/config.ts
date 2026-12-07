export const GAME_W = 640;
export const GAME_H = 360;
export const TILE = 18;

export const FONT = '"Pixelify Sans", monospace';

export interface EpisodeInfo {
  scene: string;
  title: string;
  tablets: string;
  theme: string;
}

// One episode per section of our reading notes.
export const EPISODES: EpisodeInfo[] = [
  { scene: 'Ep1', title: 'The King of Uruk', tablets: 'Tablet I', theme: 'Having power vs. using it responsibly' },
  { scene: 'Ep2', title: 'An Equal', tablets: 'Tablets I–II', theme: 'From rivals to brothers' },
  { scene: 'Ep3', title: 'The Cedar Forest', tablets: 'Tablets II–V', theme: 'Fame, fear and mercy' },
  { scene: 'Ep4', title: 'The Bull of Heaven', tablets: 'Tablets VI–VII', theme: 'Pride and what comes after victory' },
  { scene: 'Ep5', title: 'Grief and the Journey', tablets: 'Tablets VII–X', theme: 'Grief becomes fear of death' },
  { scene: 'Ep6', title: 'The Flood and the Sleep', tablets: 'Tablet XI', theme: 'Effort does not always lead to success' },
  { scene: 'Ep7', title: 'The Plant and the Wall', tablets: 'Tablet XI', theme: 'Human limits and what we leave behind' },
];

// Saved progress (which episodes have been finished).
export function getCompleted(): number[] {
  try {
    return JSON.parse(localStorage.getItem('gilgamesh-completed') ?? '[]');
  } catch {
    return [];
  }
}

export function markCompleted(index: number) {
  const done = new Set(getCompleted());
  done.add(index);
  try {
    localStorage.setItem('gilgamesh-completed', JSON.stringify([...done]));
  } catch {
    // storage can be blocked (private mode); progress just won't be saved
  }
}
