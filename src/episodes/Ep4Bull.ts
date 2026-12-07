import Phaser from 'phaser';
import { EpisodeScene } from '../scenes/EpisodeScene';
import { LevelGrid } from '../systems/Level';
import { Actor } from '../systems/Actor';
import { TILE } from '../config';

type BullState = 'none' | 'paw' | 'charge' | 'stunned' | 'dead';

// Episode 4 - The Bull of Heaven (Tablets VI-VII)
// Whatever you answer, Gilgamesh insults Ishtar. Her Bull wrecks Uruk:
// jump over its charges, and when it smashes into the wall Enkidu grabs its tail so you can strike.
// The victory is what gets Enkidu killed.
export class Ep4Bull extends EpisodeScene {
  readonly index = 3;
  private enkidu!: Actor;
  private bull!: Phaser.GameObjects.Sprite;
  private state: BullState = 'none';
  private hits = 0;
  private dir = -1;
  private stateTime = 0;
  private readonly groundY = 17 * TILE;
  private readonly leftWall = 4 * TILE + 46;
  private readonly rightWall = 56 * TILE - 46;

  constructor() {
    super('Ep4');
  }

  protected setup() {
    this.state = 'none';
    this.hits = 0;
    const g = new LevelGrid(60);
    g.ground(0, 60);
    g.rect(0, 10, 4, 7, 'B'); // Uruk's walls on both sides
    g.rect(56, 10, 4, 7, 'B');
    g.put(2, 9, 'f');
    g.put(57, 9, 'f');
    g.house(8, 6, 5);
    g.house(17, 8, 7);
    g.house(31, 5, 4);
    g.house(40, 9, 6);
    g.house(51, 4, 3);
    this.buildLevel(g, 'sand', 'desert');
    this.spawnPlayer('gilgamesh', 28 * TILE, this.groundY);
    this.enkidu = this.addActor('enkidu', 22 * TILE, this.groundY, 'right');
  }

  protected async start() {
    this.playMusic('uruk');
    this.lock();
    const ishtar = this.addActor('ishtar', 34 * TILE, this.groundY, 'left').setAlpha(0);
    this.tweens.add({ targets: ishtar, alpha: 1, duration: 1200 });
    this.sound.play('gong_soft', { volume: 0.5 });
    await this.wait(1200);
    this.player.face('right');
    await this.say('ep4_ishtar');
    this.tweens.add({ targets: ishtar, alpha: 0, y: ishtar.y - 80, duration: 1200 });
    ishtar.body!.enable = false;
    await this.wait(1200);
    ishtar.destroy();

    // the storm and the Bull
    this.setNight(0.35, 1500);
    this.startRain();
    this.sound.play('thunder', { volume: 0.7 });
    this.cameras.main.flash(300, 255, 255, 255);
    this.playMusic('battle');
    this.bull = this.track(this.add.sprite(46 * TILE, -100, 'bull').setOrigin(0.5, 89 / 128).setScale(1.4).setDepth(15).setTint(0xf2c45a));
    this.bull.play('bull-walk').anims.pause();
    await new Promise<void>((resolve) =>
      this.tweens.add({ targets: this.bull, y: this.groundY, duration: 900, ease: 'Quad.easeIn', onComplete: () => resolve() }),
    );
    this.cameras.main.shake(500, 0.02);
    this.sound.play('bull_bellow', { volume: 0.8 });
    await this.say('ep4_bull_arrives');
    this.showHearts(3);
    this.setObjective('Jump over the Bull. When it hits the wall, strike its head (X)');
    this.player.on('strike', this.strikeBull, this);
    this.setBull('paw');
    this.unlock();
  }

  private setBull(s: BullState) {
    this.state = s;
    this.stateTime = 0;
    if (s === 'paw') {
      this.dir = this.player.x < this.bull.x ? -1 : 1;
      this.bull.setFlipX(this.dir < 0).anims.pause();
      this.sound.play('bull_bellow', { volume: 0.5 });
    }
    if (s === 'charge') this.bull.anims.resume();
  }

  update(time?: number, delta = 16) {
    super.update(time, delta);
    if (this.state === 'none' || this.state === 'dead' || this.player.locked) return;
    const b = this.bull;
    this.stateTime += delta;

    if (this.state === 'paw' && this.stateTime > 1300 - this.hits * 250) this.setBull('charge');

    if (this.state === 'charge') {
      b.x += this.dir * (240 + this.hits * 50) * (delta / 1000);
      // jumped high enough? if not, the Bull runs you over
      const close = Math.abs(this.player.x - b.x) < 44;
      if (close && this.player.feetY > this.groundY - 36) {
        if (this.hurtPlayer(b.x) <= 0) this.resetFight();
      }
      if ((this.dir < 0 && b.x <= this.leftWall) || (this.dir > 0 && b.x >= this.rightWall)) {
        b.x = Phaser.Math.Clamp(b.x, this.leftWall, this.rightWall);
        this.cameras.main.shake(300, 0.015);
        this.sound.play('door_slam', { volume: 0.6 });
        this.setBull('stunned');
        b.anims.pause();
        // Enkidu runs behind the Bull and grabs its tail
        this.enkidu.moveTo(b.x - this.dir * 70, 200).then(() => this.enkidu.face(b.x));
        this.floatText(b.x, b.y - 90, 'Enkidu grabs its tail!', '#e8c170');
      }
    }

    if (this.state === 'stunned' && this.stateTime > 3500) {
      this.setBull('paw');
    }
  }

  private headX() {
    return this.bull.x + this.dir * 40;
  }

  private async strikeBull() {
    if (this.state !== 'stunned') return;
    if (Math.abs(this.player.x - this.headX()) > 50) return;
    this.hits++;
    this.sound.play('hit_1', { volume: 0.6 });
    this.sound.play('bull_bellow', { volume: 0.6 });
    this.cameras.main.shake(200, 0.01);
    this.bull.setTintFill(0xffffff);
    this.time.delayedCall(120, () => this.bull.setTint(0xf2c45a));
    if (this.hits >= 3) {
      this.state = 'dead';
      await this.victory();
    } else {
      // it turns around to face you again
      this.time.delayedCall(500, () => this.setBull('paw'));
    }
  }

  private async resetFight() {
    this.state = 'none';
    await this.fadeCut(() => {
      this.player.setPosition(28 * TILE, this.groundY - 40).setVelocity(0, 0);
      this.bull.setPosition(46 * TILE, this.groundY);
      this.showHearts(3);
    });
    this.floatText(this.player.x, this.player.y - 50, 'Try again');
    this.setBull('paw');
  }

  private async victory() {
    this.lock();
    this.player.off('strike', this.strikeBull, this);
    this.hideHearts();
    this.setObjective('');
    this.bull.anims.stop();
    this.tweens.add({ targets: this.bull, angle: this.dir * -90, alpha: 0.6, y: this.groundY - 10, duration: 700 });
    this.sound.play('crowd_gasp', { volume: 0.5 });
    await this.wait(1200);

    // Ishtar appears on top of the wall
    const ishtar = this.addActor('ishtar', 58 * TILE, 9 * TILE, 'left');
    this.cameras.main.stopFollow();
    this.cameras.main.pan(50 * TILE, this.groundY - 120, 800);
    await this.enkidu.moveTo(50 * TILE, 160);
    this.enkidu.face('right');
    await this.say('ep4_after');
    // Enkidu throws the Bull's leg at her
    const leg = this.add.ellipse(this.enkidu.x, this.enkidu.y - 10, 18, 8, 0xc9a35a).setDepth(40);
    this.enkidu.strike();
    this.tweens.add({ targets: leg, x: ishtar.x, duration: 700 });
    this.tweens.add({ targets: leg, y: ishtar.y - 60, duration: 350, yoyo: true, ease: 'Quad.easeOut', onComplete: () => leg.destroy() });
    this.tweens.add({ targets: leg, angle: 540, duration: 700 });
    await this.wait(900);
    this.tweens.add({ targets: ishtar, alpha: 0, duration: 800 });
    await this.wait(900);

    // that night the gods decide
    this.cameras.main.pan(this.player.x, this.groundY - 120, 600);
    this.setNight(0.75, 2000);
    this.sound.play('thunder', { volume: 0.4 });
    await this.wait(2000);
    await this.say('ep4_council');
    await this.enkidu.moveTo(this.player.x + 40, 80);
    this.enkidu.face(this.player.x);
    this.player.face(this.enkidu.x);
    await this.say('ep4_dream');
    this.enkidu.lieDown();
    this.sound.play('heartbeat', { volume: 0.5 });
    await this.wait(2000);
    await this.finish();
  }
}
