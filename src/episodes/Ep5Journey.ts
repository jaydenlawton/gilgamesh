import Phaser from 'phaser';
import { EpisodeScene } from '../scenes/EpisodeScene';
import { LevelGrid } from '../systems/Level';
import { Actor } from '../systems/Actor';
import { TILE } from '../config';

// Episode 5 - Grief and the Journey (Tablets VII-X)
// Part 1: Enkidu's sickbed. Strength (X) does nothing here; all you can do is stay.
// Part 2: Gilgamesh alone in the wild, lions, the scorpion guardian, twelve hours of darkness
// inside Mount Mashu, Siduri, and the crossing of the Waters of Death.
export class Ep5Journey extends EpisodeScene {
  readonly index = 4;
  private day = 0;
  private lions: Phaser.GameObjects.Sprite[] = [];
  private guardian?: Actor;
  private guardianMoved = false;
  private checkpoint = 0;
  private respawning = false;
  private crossing = false;
  private raft?: Phaser.GameObjects.Container;
  private boatman?: Actor;
  private poles = 0;
  private triedToFight = false;

  constructor() {
    super('Ep5');
  }

  protected setup() {
    this.day = 0;
    this.lions = [];
    this.guardian = undefined;
    this.guardianMoved = false;
    this.respawning = false;
    this.crossing = false;
    this.triedToFight = false;
    this.buildSickroom();
  }

  protected async start() {
    this.playMusic('grief');
    await this.say('ep5_sick_start');
    this.setObjective('Stay with Enkidu');
  }

  // ---------- part 1: the sickroom ----------

  private buildSickroom() {
    const g = new LevelGrid(36);
    g.ground(0, 36);
    g.rect(0, 0, 36, 17, 'b');
    g.put(4, 16, 'd');
    g.rect(19, 15, 5, 1, '-'); // Enkidu's bed
    this.buildLevel(g, 'sand', 'pale');
    this.setNight(0.35);
    this.spawnPlayer('gilgamesh', 8 * TILE, 17 * TILE);
    const enkidu = this.addActor('enkidu', 21.5 * TILE, 15 * TILE, 'left');
    this.time.delayedCall(100, () => enkidu.lieDown());

    this.player.on('strike', async () => {
      if (this.crossing || this.lions.length) return;
      if (!this.triedToFight) {
        this.triedToFight = true;
        await this.say('ep5_nothing_to_fight');
      } else {
        this.floatText(this.player.x, this.player.y - 50, 'There is nothing to fight.');
      }
    });

    const sit = this.addInteraction(enkidu, 'Sit with him', async () => {
      sit.enabled = false;
      this.player.face(enkidu.x);
      if (this.day === 0) {
        await this.say('ep5_day1');
        await this.card(['Day 6'], 1400);
      } else if (this.day === 1) {
        await this.say('ep5_day6');
        await this.card(['Day 12'], 1400);
      } else {
        await this.say('ep5_day12');
        // he covers his friend's face
        this.track(this.add.rectangle(enkidu.x, enkidu.y + 14, 40, 14, 0xf3e6c8).setDepth(12));
        this.sound.play('heartbeat', { volume: 0.4 });
        await this.wait(2500);
        await this.goIntoTheWild();
        return;
      }
      this.day++;
      sit.enabled = true;
    }, 50);
  }

  // ---------- part 2: the journey ----------

  private async goIntoTheWild() {
    await this.newArea(() => this.buildJourney());
    this.playMusic('journey');
    await this.say('ep5_wild');
    this.setObjective('Go east, to the mountains where the sun rises');
  }

  private buildJourney() {
    const g = new LevelGrid(232);
    // desert
    g.ground(0, 42);
    for (const x of [6, 15, 24, 33]) g.put(x, 16, 'c');
    // foothills of Mount Mashu
    g.ground(42, 46, 15);
    g.ground(46, 50, 13);
    g.ground(50, 62, 12);
    // the mountain and the tunnel through it
    g.rect(57, 0, 64, 9, '#');
    g.ground(62, 80, 15);
    g.ground(83, 98, 15);
    g.ground(98, 102, 13);
    g.ground(102, 121, 15);
    g.ground(121, 150, 17);
    // garden of jewels and Siduri's tavern by the sea
    for (let x = 122; x < 131; x += 2) g.put(x, 16, 'j');
    g.tree(124, 17, 6);
    g.tree(129, 17, 7);
    g.house(133, 6, 5);
    // the Waters of Death, then Utnapishtim's island
    g.rect(150, 17, 46, 1, '~');
    g.rect(150, 18, 46, 2, 'o');
    g.ground(196, 232);
    g.tree(204, 17, 6);
    g.tree(222, 17, 8);
    for (const x of [200, 214, 228]) g.put(x, 16, 'g');
    this.buildLevel(g, 'sand', 'desert');
    this.setNight(0.45);
    this.checkpoint = 3 * TILE;
    this.spawnPlayer('gilgamesh_mourning', 3 * TILE, 17 * TILE);

    this.onReach(12 * TILE, () => this.lionsAttack());
    this.guardian = this.addActor('scorpion', 58 * TILE, 12 * TILE, 'left');
    const talkGuardian = this.addInteraction(this.guardian, 'Talk', async () => {
      talkGuardian.enabled = false;
      await this.say('ep5_scorpion');
      this.guardianMoved = true;
      await this.guardian!.moveTo(53 * TILE, 60);
      this.guardian!.face('right');
      this.setObjective('Walk through the mountain');
    }, 50);

    this.onReach(62 * TILE, () => {
      this.checkpoint = 63 * TILE;
      this.setDarkness(true);
      this.playMusic('grief', 0.25);
    });
    this.onReach(121 * TILE, () => {
      this.checkpoint = 122 * TILE;
      this.setDarkness(false);
      this.setNight(0.1, 1500);
      this.playMusic('sea');
      this.setObjective('Find a way across the sea');
    });

    const siduri = this.addActor('siduri', 140 * TILE, 17 * TILE, 'left');
    const talkSiduri = this.addInteraction(siduri, 'Talk', async () => {
      talkSiduri.enabled = false;
      await this.say('ep5_siduri');
    });

    this.boatman = this.addActor('urshanabi', 147 * TILE, 17 * TILE, 'right');
    const talkBoatman = this.addInteraction(this.boatman, 'Talk', async () => {
      talkBoatman.enabled = false;
      await this.say('ep5_urshanabi');
      this.startCrossing();
    });

    const utnapishtim = this.addActor('elder', 212 * TILE, 17 * TILE, 'left');
    const talkUtnapishtim = this.addInteraction(utnapishtim, 'Talk', async () => {
      talkUtnapishtim.enabled = false;
      await this.say('ep5_utnapishtim');
      await this.finish();
    });
  }

  update(time?: number, delta = 16) {
    super.update(time, delta);
    if (!this.player?.body || this.respawning) return;

    // the guardian won't let anyone past until you've spoken to him
    if (this.guardian && !this.guardianMoved && this.player.x > this.guardian.x - 24) {
      this.player.x = this.guardian.x - 24;
    }

    if (this.crossing) {
      this.updateRaft();
      return;
    }
    if (this.player.y > this.level.heightPx + 30) this.respawn('');
    if (this.level.isWater(this.player.x, this.player.feetY - 2)) this.respawn('The Waters of Death! Find the boatman.');
    this.updateLions(delta);
  }

  private async respawn(message: string) {
    this.respawning = true;
    await this.fadeCut(() => {
      this.player.setPosition(this.checkpoint, 13 * TILE).setVelocity(0, 0);
    }, 300);
    if (message) this.floatText(this.player.x, this.player.y - 50, message);
    this.respawning = false;
  }

  // ---------- lions ----------

  private lionsAttack() {
    this.showHearts(3);
    this.setObjective('Lions! Strike them (X)');
    this.sound.play('roar_humbaba', { volume: 0.3, rate: 1.4 });
    this.lions = [30, 38].map((col) =>
      this.track(this.add.sprite(col * TILE, 17 * TILE + 4, 'lion').setOrigin(0.5, 1).setDepth(15).play('lion-walk').setFlipX(true)),
    );
    this.player.on('strike', this.strikeLion, this);
  }

  private updateLions(delta: number) {
    for (const lion of this.lions) {
      const dx = this.player.x - lion.x;
      if (lion.x > 44 * TILE && dx > 0) continue; // lions don't follow you up the mountain
      if (Math.abs(dx) > 26) {
        lion.x += Math.sign(dx) * 95 * (delta / 1000);
        lion.setFlipX(dx < 0);
      } else if (this.player.feetY > 17 * TILE - 30) {
        if (this.hurtPlayer(lion.x) <= 0) {
          this.showHearts(3);
          this.lions.forEach((l) => (l.x += 200));
        }
      }
    }
  }

  private strikeLion() {
    const facing = this.player.flipX ? -1 : 1;
    const lion = this.lions.find((l) => Math.abs(l.x - this.player.x) < 60 && Math.sign(l.x - this.player.x) === facing);
    if (!lion) return;
    this.sound.play('hit_1', { volume: 0.5 });
    this.lions = this.lions.filter((l) => l !== lion);
    lion.anims.stop();
    this.tweens.add({ targets: lion, alpha: 0, angle: facing * 90, duration: 600, onComplete: () => lion.destroy() });
    if (this.lions.length === 0) {
      this.player.off('strike', this.strikeLion, this);
      this.hideHearts();
      this.setObjective('Go east, to the mountains where the sun rises');
    }
  }

  // ---------- crossing the Waters of Death ----------

  private startCrossing() {
    this.crossing = true;
    this.poles = 16;
    const y = 17 * TILE - 9;
    this.raft = this.track(
      this.add.container(150 * TILE + 30, y, [
        this.add.image(-18, 0, 'tile', 48), this.add.image(0, 0, 'tile', 49), this.add.image(18, 0, 'tile', 49), this.add.image(36, 0, 'tile', 50),
      ]).setDepth(25),
    );
    for (const a of [this.player, this.boatman!]) {
      const body = a.body as Phaser.Physics.Arcade.Body;
      body.allowGravity = false;
      a.setVelocity(0, 0);
      a.face('right');
    }
    this.lock();
    this.updatePoles();
    this.input.keyboard!.on('keydown', this.pushPole, this);
  }

  private updatePoles() {
    this.setObjective(`Push the boat with a pole (X)   poles left: ${this.poles}`);
  }

  private updateRaft() {
    if (!this.raft) return;
    this.player.setPosition(this.raft.x + 22, this.raft.y - 9 - 30);
    this.boatman!.setPosition(this.raft.x - 8, this.raft.y - 9 - 30);
  }

  private pushPole(e: KeyboardEvent) {
    if (e.code !== 'KeyX' || e.repeat) return;
    if (!this.raft || this.dialogue.active || this.tweens.isTweening(this.raft) || this.poles <= 0) return;
    this.poles--;
    this.updatePoles();
    this.player.strike('thrust');
    this.sound.play('pole_push', { volume: 0.5 });
    this.sound.play('splash_small', { volume: 0.3 });
    // the used pole is dropped in the water
    const pole = this.add.rectangle(this.raft.x - 20, this.raft.y + 4, 2, 20, 0x8a5a2b).setDepth(24).setAngle(30);
    this.tweens.add({ targets: pole, alpha: 0, y: pole.y + 10, duration: 1500, onComplete: () => pole.destroy() });
    this.tweens.add({
      targets: this.raft, x: this.raft.x + 60, duration: 450, ease: 'Sine.easeOut',
      onComplete: () => {
        if (this.raft && this.raft.x >= 194 * TILE) this.arrive();
      },
    });
  }

  private async arrive() {
    this.input.keyboard!.off('keydown', this.pushPole, this);
    this.crossing = false;
    for (const a of [this.player, this.boatman!]) (a.body as Phaser.Physics.Arcade.Body).allowGravity = true;
    this.player.setPosition(198 * TILE, 15 * TILE);
    this.boatman!.setPosition(196.5 * TILE, 15 * TILE);
    this.checkpoint = 198 * TILE;
    this.setObjective('Speak to Utnapishtim');
    this.unlock();
  }
}
