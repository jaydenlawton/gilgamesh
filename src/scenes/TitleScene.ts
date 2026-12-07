import Phaser from 'phaser';
import { GAME_W, GAME_H, FONT, EPISODES, getCompleted } from '../config';

export class TitleScene extends Phaser.Scene {
  private selected = 0;

  constructor() {
    super('Title');
  }

  init(data: { selected?: number }) {
    this.selected = data.selected ?? 0;
  }

  create() {
    this.cameras.main.setBackgroundColor('#1b1410');
    this.sound.stopAll();
    this.sound.play('music-title', { loop: true, volume: 0.35 });

    // a little scene along the bottom: Uruk's wall and its two heroes
    for (let x = 0; x < GAME_W; x += 18) {
      this.add.image(x, GAME_H - 9, 'tile', 6).setOrigin(0, 0.5);
      this.add.image(x, GAME_H - 27, 'tile', 6).setOrigin(0, 0.5);
    }
    this.add.sprite(GAME_W / 2 - 150, GAME_H - 66, 'gilgamesh').play('gilgamesh-idle');
    this.add.sprite(GAME_W / 2 + 150, GAME_H - 66, 'enkidu').play('enkidu-idle').setFlipX(true);

    this.add.text(GAME_W / 2, 40, 'GILGAMESH', { fontFamily: FONT, fontSize: '32px', fontStyle: 'bold', color: '#e8c170' }).setOrigin(0.5);
    this.add.text(GAME_W / 2, 70, 'the epic in seven short episodes', { fontFamily: FONT, fontSize: '12px', color: '#c9b48f' }).setOrigin(0.5);

    const done = getCompleted();
    const items = EPISODES.map((ep, i) =>
      this.add.text(GAME_W / 2 - 130, 100 + i * 20, '', { fontFamily: FONT, fontSize: '13px', color: '#f3e6c8' }),
    );
    const credits = this.add.text(GAME_W / 2 - 130, 100 + EPISODES.length * 20 + 6, '', { fontFamily: FONT, fontSize: '13px', color: '#f3e6c8' });
    const total = EPISODES.length + 1;

    const refresh = () => {
      items.forEach((t, i) => {
        const mark = done.includes(i) ? '✓' : ' ';
        t.setText(`${i === this.selected ? '▶' : ' '} ${i + 1}. ${EPISODES[i].title}  ${mark}`);
        t.setColor(i === this.selected ? '#e8c170' : '#f3e6c8');
      });
      credits.setText(`${this.selected === EPISODES.length ? '▶' : ' '}    Sources & credits`);
      credits.setColor(this.selected === EPISODES.length ? '#e8c170' : '#c9b48f');
    };
    refresh();

    this.add.text(GAME_W / 2, GAME_H - 52, '↑↓ choose   Enter start   M mute', { fontFamily: FONT, fontSize: '10px', color: '#c9b48f' }).setOrigin(0.5);

    const go = () => {
      this.sound.play('ui_confirm', { volume: 0.4 });
      this.sound.stopByKey('music-title');
      if (this.selected === EPISODES.length) this.scene.start('Credits');
      else this.scene.start(EPISODES[this.selected].scene);
    };
    this.input.keyboard!.on('keydown', (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.selected = (this.selected + total - 1) % total;
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') this.selected = (this.selected + 1) % total;
      else if (e.code === 'KeyM') this.sound.mute = !this.sound.mute;
      else if (e.code === 'Enter' || e.code === 'Space') return go();
      else return;
      this.sound.play('ui_click', { volume: 0.3 });
      refresh();
    });
  }
}
