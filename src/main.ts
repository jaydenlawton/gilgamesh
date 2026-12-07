import Phaser from 'phaser';
import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/700.css';
import { GAME_W, GAME_H } from './config';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { CreditsScene } from './scenes/CreditsScene';
import { Ep1Uruk } from './episodes/Ep1Uruk';
import { Ep2Equal } from './episodes/Ep2Equal';
import { Ep3Cedar } from './episodes/Ep3Cedar';
import { Ep4Bull } from './episodes/Ep4Bull';
import { Ep5Journey } from './episodes/Ep5Journey';
import { Ep6Sleep } from './episodes/Ep6Sleep';
import { Ep7Wall } from './episodes/Ep7Wall';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_W,
  height: GAME_H,
  pixelArt: true,
  backgroundColor: '#1b1410',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 900 }, debug: false } },
  scene: [BootScene, TitleScene, CreditsScene, Ep1Uruk, Ep2Equal, Ep3Cedar, Ep4Bull, Ep5Journey, Ep6Sleep, Ep7Wall],
});

// handy for debugging in the browser console
if (import.meta.env.DEV) (window as unknown as { game: Phaser.Game }).game = game;
