import Phaser from 'phaser';
import { GAME_W, GAME_H, FONT } from '../config';

// Full credits with links are in CREDITS.md. This screen shows the short version.
const LINES = [
  ['GILGAMESH', 'title'],
  ['A creative response to the Epic of Gilgamesh', ''],
  ['', ''],
  ['Quotations', 'head'],
  ['All quoted lines come from our class edition of the epic.', ''],
  ['Page, tablet and line numbers are shown under each quote.', ''],
  ['', ''],
  ['Built with', 'head'],
  ['Phaser 3 (MIT)  ·  Ink / inkjs by inkle (MIT)  ·  Vite (MIT)', ''],
  ['Pixelify Sans font by Stefie Justprince (SIL OFL)', ''],
  ['', ''],
  ['Art', 'head'],
  ['Tiles and backgrounds: Kenney "Pixel Platformer" (CC0)', ''],
  ['Characters: Universal LPC Spritesheet Generator, many artists (CC-BY-SA 3.0 / GPL 3.0)', ''],
  ['Bull: Evert, after Daniel Eddeland & Nila122 (CC-BY-SA 3.0)  ·  Sheep: Daniel Eddeland (CC-BY 3.0)', ''],
  ['Gazelle and lion: tapatilorenzo, LPC Animals 2022 (CC-BY 4.0)  ·  Snake: Baŝto (CC-BY-SA 4.0)', ''],
  ['', ''],
  ['Music', 'head'],
  ['Kevin MacLeod (incompetech.com), licensed under CC BY 4.0:', ''],
  ['"Temple of the Manes", "Desert City", "Teller of the Tales", "Hidden Wonders",', ''],
  ['"Old Road", "Evening Fall (Harp)", "Ibn Al-Noor", "River Fire"', ''],
  ['Sound effects: CC0 recordings from freesound.org (see CREDITS.md)', ''],
  ['', ''],
  ['Thank you for playing.', 'head'],
];

export class CreditsScene extends Phaser.Scene {
  constructor() {
    super('Credits');
  }

  create() {
    this.cameras.main.setBackgroundColor('#1b1410');
    this.sound.stopAll();
    this.sound.play('music-title', { loop: true, volume: 0.3 });
    const container = this.add.container(0, GAME_H);
    let y = 0;
    for (const [text, style] of LINES) {
      const size = style === 'title' ? '24px' : style === 'head' ? '13px' : '10px';
      const color = style === '' ? '#f3e6c8' : '#e8c170';
      container.add(this.add.text(GAME_W / 2, y, text, { fontFamily: FONT, fontSize: size, color, align: 'center' }).setOrigin(0.5, 0));
      y += style === 'title' ? 34 : 16;
    }
    this.tweens.add({ targets: container, y: Math.min(30, GAME_H - y - 30), duration: 14000, ease: 'Sine.easeOut' });
    this.add.text(GAME_W / 2, GAME_H - 12, 'Enter / Esc: back to the episodes', { fontFamily: FONT, fontSize: '10px', color: '#c9b48f' }).setOrigin(0.5);
    const back = () => this.scene.start('Title');
    this.input.keyboard!.on('keydown', (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Escape') back();
    });
  }
}
