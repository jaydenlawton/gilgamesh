import Phaser from 'phaser';
import { EpisodeScene } from '../scenes/EpisodeScene';
import { LevelGrid } from '../systems/Level';
import { Actor } from '../systems/Actor';
import { TILE } from '../config';

type BossState = 'idle' | 'walk' | 'swing' | 'pinned' | 'down';

// Episode 3 - The Cedar Forest (Tablets II-V)
// Climb through the forest with Enkidu. When he wants to turn back, Gilgamesh answers him
// with the speech about fame. Humbaba can only be beaten with Shamash's help,
// and then he begs for his life.
export class Ep3Cedar extends EpisodeScene {
  readonly index = 2;
  private enkidu!: Actor;
  private humbaba!: Phaser.GameObjects.Sprite;
  private boss: BossState = 'idle';
  private hits = 0;
  private swingCooldown = 0;
  private checkpoint = 3 * TILE;
  private following = true;
  private respawning = false;
  private calledShamash = false;
  private pinTimer?: Phaser.Time.TimerEvent;
  private readonly arenaStart = 110 * TILE;

  constructor() {
    super('Ep3');
  }

  protected setup() {
    this.boss = 'idle';
    this.hits = 0;
    this.following = true;
    this.respawning = false;
    this.calledShamash = false;
    this.checkpoint = 3 * TILE;

    const g = new LevelGrid(150);
    // forest floor with gaps to jump
    g.ground(0, 22);
    g.ground(25, 38);
    g.ground(38, 44, 14);
    g.ground(48, 66);
    g.ground(70, 74, 15);
    g.ground(78, 82, 13);
    g.ground(86, 150);
    // the cedars
    for (const x of [5, 13, 20, 28, 35, 42, 52, 60, 72, 80, 92, 98, 104, 112, 124, 136, 146]) {
      const ground = x === 42 ? 14 : x === 72 ? 15 : x === 80 ? 13 : 17;
      g.tree(x, ground, 8 + (x % 3));
    }
    // branches to climb on
    g.rect(29, 12, 4, 1, '-');
    g.rect(58, 13, 5, 1, '-');
    g.rect(90, 13, 4, 1, '-');
    g.rect(96, 10, 4, 1, '-');
    g.rect(101, 13, 4, 1, '-');
    for (const x of [9, 17, 31, 55, 63, 89, 118, 130, 142]) g.put(x, 16, x % 2 ? 'g' : 'p');
    this.buildLevel(g, 'grass', 'green');
    this.cameras.main.setBackgroundColor(0x5fbf88);
    this.setNight(0.25);

    this.spawnPlayer('gilgamesh', 3 * TILE, 17 * TILE);
    this.enkidu = this.addActor('enkidu', 1 * TILE, 17 * TILE, 'right');

    // checkpoints for when you fall
    for (const col of [25, 48, 70, 86]) this.onReach(col * TILE, () => (this.checkpoint = col * TILE + 10));
    this.onReach(64 * TILE, () => this.enkiduAfraid());
    this.onReach(this.arenaStart + 4 * TILE, () => this.startBoss());
  }

  protected async start() {
    this.playMusic('cedar');
    this.dialogue.setVar('spared_humbaba', false);
    await this.say('ep3_start');
    this.setObjective('Go deep into the Cedar Forest');
  }

  update(time: number, delta: number) {
    super.update();
    if (this.following && !this.player.locked) this.follow(this.enkidu, 36);
    if (!this.respawning && this.player.y > this.level.heightPx + 30) this.respawn();
    this.updateBoss(delta);
  }

  private async respawn() {
    this.respawning = true;
    await this.fadeCut(() => {
      this.player.setPosition(this.checkpoint, 14 * TILE).setVelocity(0, 0);
      this.enkidu.setPosition(this.checkpoint - 30, 14 * TILE).setVelocity(0, 0);
    }, 300);
    this.respawning = false;
  }

  private async enkiduAfraid() {
    this.lock();
    this.sound.play('roar_humbaba', { volume: 0.6 });
    this.cameras.main.shake(700, 0.01);
    await this.wait(800);
    this.enkidu.face(this.player.x);
    this.player.face(this.enkidu.x);
    await this.say('ep3_afraid');
    this.unlock();
  }

  // ---------- Humbaba ----------

  private async startBoss() {
    this.lock();
    this.following = false;
    this.setObjective('');
    // close the way back
    this.physics.world.setBounds(this.arenaStart, -200, this.level.widthPx - this.arenaStart, this.level.heightPx + 400);
    this.cameras.main.setBounds(this.arenaStart, 0, this.level.widthPx - this.arenaStart, this.level.heightPx);
    this.enkidu.setPosition(this.arenaStart + 2 * TILE, this.enkidu.y);
    this.enkidu.face('right');

    const groundY = 17 * TILE;
    this.humbaba = this.track(this.add.sprite(144 * TILE, groundY, 'humbaba').setOrigin(0.5, 62 / 64).setScale(1.8).setDepth(15).setFlipX(true));
    this.humbaba.play('humbaba-idle');
    this.sound.play('roar_humbaba', { volume: 0.8 });
    this.playMusic('battle');
    await this.say('ep3_boss_start');

    // two places where the sunlight reaches the forest floor
    for (const col of [118, 138]) {
      const x = col * TILE;
      const beam = this.track(this.add.rectangle(x, groundY / 2, 26, groundY, 0xfff2b0, 0.25).setDepth(3));
      this.tweens.add({ targets: beam, alpha: 0.12, duration: 900, yoyo: true, repeat: -1 });
      this.addInteraction({ x, y: groundY }, 'Call on Shamash', () => this.callShamash(), 30);
    }
    this.showHearts(3);
    this.setObjective('Stand in the sunlight and call on Shamash (E), then strike (X)');
    this.player.on('strike', this.strikeHumbaba, this);
    this.boss = 'walk';
    this.unlock();
  }

  private updateBoss(delta: number) {
    if (!this.humbaba || this.boss === 'idle' || this.boss === 'down' || this.player.locked) return;
    const h = this.humbaba;
    const dx = this.player.x - h.x;
    this.swingCooldown -= delta;

    if (this.boss === 'walk') {
      h.setFlipX(dx < 0);
      if (Math.abs(dx) > 40) {
        h.x += Math.sign(dx) * 48 * (delta / 1000);
        h.play('humbaba-walk', true);
      } else if (this.swingCooldown <= 0) {
        this.boss = 'swing';
        this.swingCooldown = 1400;
        h.play('humbaba-slash');
        this.time.delayedCall(300, () => {
          const close = Math.abs(this.player.x - h.x) < 62 && this.player.y > h.y - 90;
          if (close && this.boss === 'swing') {
            const left = this.hurtPlayer(h.x);
            if (left <= 0) this.bossReset();
          }
          if (this.boss === 'swing') this.boss = 'walk';
        });
      } else {
        h.play('humbaba-idle', true);
      }
    }
  }

  private async callShamash() {
    if (this.boss === 'pinned') {
      this.floatText(this.player.x, this.player.y - 50, 'The winds are already holding him!');
      return;
    }
    if (this.boss !== 'walk' && this.boss !== 'swing') return;
    if (!this.calledShamash) {
      this.calledShamash = true;
      await this.say('ep3_shamash');
    } else {
      this.floatText(this.player.x, this.player.y - 50, 'Shamash, help me!');
    }
    this.sound.play('wind_gust', { volume: 0.6 });
    this.boss = 'pinned';
    const h = this.humbaba;
    h.anims.pause();
    h.setTint(0x9fc6ff);
    // the thirteen winds
    for (let i = 0; i < 13; i++) {
      const line = this.add.rectangle(h.x - 120, h.y - 100 + i * 7, 26, 2, 0xffffff, 0.8).setDepth(16);
      this.tweens.add({ targets: line, x: h.x + 120, duration: 500, delay: i * 60, repeat: 3, onComplete: () => line.destroy() });
    }
    this.floatText(h.x, h.y - 130, 'Pinned! Strike with X', '#e8c170');
    this.pinTimer?.remove();
    this.pinTimer = this.time.delayedCall(5000, () => {
      if (this.boss === 'pinned') this.unpin();
    });
  }

  private unpin() {
    this.boss = 'walk';
    this.humbaba.clearTint();
    this.humbaba.anims.resume();
  }

  private async strikeHumbaba() {
    if (this.boss !== 'pinned') return;
    const h = this.humbaba;
    if (Math.abs(this.player.x - h.x) > 66) return;
    this.hits++;
    this.sound.play('hit_1', { volume: 0.6 });
    this.sound.play('roar_humbaba', { volume: 0.5 });
    this.cameras.main.shake(200, 0.01);
    h.setTintFill(0xffffff);
    this.time.delayedCall(120, () => h.setTint(0x9fc6ff));
    // he staggers back, which gives you a moment to get away
    this.tweens.add({ targets: h, x: h.x + (h.x > this.player.x ? 80 : -80), duration: 250 });
    if (this.hits >= 3) {
      this.boss = 'down';
      h.clearTint();
      await this.plea();
    } else {
      this.swingCooldown = 1500;
      this.pinTimer?.remove();
      this.pinTimer = this.time.delayedCall(1000, () => this.unpin());
    }
  }

  private async bossReset() {
    this.boss = 'idle';
    await this.fadeCut(() => {
      this.player.setPosition(this.arenaStart + 4 * TILE, 15 * TILE).setVelocity(0, 0);
      this.humbaba.setPosition(144 * TILE, 17 * TILE).clearTint();
      this.hits = 0;
      this.showHearts(3);
    });
    this.floatText(this.player.x, this.player.y - 50, 'Try again');
    this.boss = 'walk';
  }

  private async plea() {
    this.lock();
    this.player.off('strike', this.strikeHumbaba, this);
    this.hideHearts();
    this.setObjective('');
    this.humbaba.play('humbaba-fall');
    this.humbaba.anims.stop();
    this.humbaba.setFrame(28); // kneeling
    await this.enkidu.moveTo(this.player.x - 40, 140);
    this.player.face(this.humbaba.x);
    await this.say('ep3_plea');
    this.player.strike();
    this.sound.play('hit_2', { volume: 0.6 });
    this.humbaba.play('humbaba-fall');
    await this.wait(1500);
    this.sound.play('tree_fall', { volume: 0.7 });
    this.cameras.main.shake(800, 0.008);
    await this.wait(1200);
    await this.finish();
  }
}
