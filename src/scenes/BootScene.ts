import Phaser from 'phaser';
import { GAME_W, GAME_H, FONT } from '../config';

// Character sheets were made with the Universal LPC Spritesheet Generator.
// Each sheet has 9 columns of 64x64 frames, all facing right:
// row 0 walk (9), row 1 idle (2), row 2 slash (6), row 3 hurt/fall (6), row 4 jump (5), row 5 thrust (8)
export const CHARACTERS = [
  'gilgamesh', 'gilgamesh_mourning', 'enkidu_wild', 'enkidu', 'shamhat', 'ishtar', 'ninsun',
  'citizen_man', 'citizen_youth', 'citizen_woman', 'elder', 'siduri', 'urshanabi', 'humbaba', 'scorpion',
];

const MUSIC = ['title', 'uruk', 'wild', 'cedar', 'battle', 'grief', 'journey', 'sea'];
const SFX = [
  'jump', 'land', 'hit_1', 'hit_2', 'hurt', 'swing_1', 'bull_bellow', 'roar_humbaba', 'snake_hiss',
  'splash_big', 'splash_small', 'bubbles', 'thunder', 'door_slam', 'text_blip', 'ui_confirm', 'ui_click',
  'pickup', 'heartbeat', 'breath_sleep', 'bread_place', 'crowd_gasp', 'lyre_pluck_1', 'pole_push',
  'wind_gust', 'tree_fall', 'gong_soft', 'drum_hit',
];

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const bar = this.add.rectangle(GAME_W / 2 - 100, GAME_H / 2, 0, 6, 0xe8c170).setOrigin(0, 0.5);
    this.add.text(GAME_W / 2, GAME_H / 2 - 20, 'loading...', { fontFamily: FONT, fontSize: '12px', color: '#e8c170' }).setOrigin(0.5);
    this.load.on('progress', (p: number) => (bar.width = 200 * p));

    this.load.path = 'assets/';
    this.load.image('tiles', 'tiles/tiles.png');
    this.load.spritesheet('tile', 'tiles/tiles.png', { frameWidth: 18, frameHeight: 18 });
    this.load.spritesheet('bg', 'tiles/backgrounds.png', { frameWidth: 24, frameHeight: 24 });

    for (const key of CHARACTERS) {
      this.load.spritesheet(key, `sprites/${key}.png`, { frameWidth: 64, frameHeight: 64 });
    }
    this.load.spritesheet('bull', 'sprites/bull.png', { frameWidth: 128, frameHeight: 128 });
    this.load.spritesheet('gazelle', 'sprites/gazelle.png', { frameWidth: 64, frameHeight: 96 });
    this.load.spritesheet('lion', 'sprites/lion.png', { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('sheep', 'sprites/sheep.png', { frameWidth: 128, frameHeight: 128 });
    this.load.spritesheet('snake', 'sprites/snake.png', { frameWidth: 32, frameHeight: 32 });

    for (const m of MUSIC) this.load.audio(`music-${m}`, `audio/music/${m}.mp3`);
    for (const s of SFX) this.load.audio(s, `audio/sfx/${s}.mp3`);
  }

  async create() {
    for (const key of CHARACTERS) {
      const f = (start: number, end: number) => this.anims.generateFrameNumbers(key, { start, end });
      this.anims.create({ key: `${key}-walk`, frames: f(1, 8), frameRate: 12, repeat: -1 });
      this.anims.create({ key: `${key}-idle`, frames: f(9, 10), frameRate: 2, repeat: -1 });
      this.anims.create({ key: `${key}-slash`, frames: f(18, 23), frameRate: 18 });
      this.anims.create({ key: `${key}-fall`, frames: f(27, 32), frameRate: 10 });
      this.anims.create({ key: `${key}-jump`, frames: f(37, 39), frameRate: 8 });
      this.anims.create({ key: `${key}-thrust`, frames: f(45, 52), frameRate: 16 });
    }
    // animals: we only use the right-facing walk rows and flip them for left
    this.anims.create({ key: 'bull-walk', frames: this.anims.generateFrameNumbers('bull', { start: 12, end: 15 }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'gazelle-walk', frames: this.anims.generateFrameNumbers('gazelle', { start: 8, end: 11 }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'lion-walk', frames: this.anims.generateFrameNumbers('lion', { start: 10, end: 14 }), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'sheep-walk', frames: this.anims.generateFrameNumbers('sheep', { start: 12, end: 15 }), frameRate: 6, repeat: -1 });
    this.anims.create({ key: 'snake-move', frames: this.anims.generateFrameNumbers('snake', { start: 0, end: 3 }), frameRate: 6, repeat: -1 });

    // make sure the pixel font is ready before any text is drawn
    try {
      await Promise.all([document.fonts.load(`12px ${FONT}`), document.fonts.load(`bold 12px ${FONT}`)]);
    } catch {
      // fall back to monospace
    }
    this.scene.start('Title');
  }
}
