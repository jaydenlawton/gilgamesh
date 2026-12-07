import Phaser from 'phaser';
import { EpisodeScene } from '../scenes/EpisodeScene';
import { LevelGrid } from '../systems/Level';
import { Actor } from '../systems/Actor';
import { TILE, GAME_W } from '../config';

// Episode 6 - The Flood and the Sleep (Tablet XI)
// Part 1: Utnapishtim's story, played: climb the boat before the flood catches you, then send out the birds.
// Part 2: the sleep test. You can tap as hard as you like - sleep always wins.
// That's the point: effort doesn't always lead to success.
export class Ep6Sleep extends EpisodeScene {
  readonly index = 5;
  private water?: Phaser.GameObjects.Rectangle;
  private waterRising = false;
  private respawning = false;

  constructor() {
    super('Ep6');
  }

  protected setup() {
    this.waterRising = false;
    this.respawning = false;
    this.buildFlood();
  }

  protected async start() {
    this.playMusic('sea');
    await this.say('ep6_flood_start');
    this.setObjective('Climb to the top of the boat before the water reaches you');
    this.waterRising = true;
    this.sound.play('thunder', { volume: 0.6 });
  }

  // ---------- part 1: the flood ----------

  private buildFlood() {
    const g = new LevelGrid(36);
    g.ground(0, 36);
    // the boat: decks to climb
    g.rect(4, 9, 2, 8, 'W');
    g.rect(30, 9, 2, 8, 'W');
    g.rect(6, 14, 7, 1, '-');
    g.rect(14, 11, 7, 1, '-');
    g.rect(6, 8, 7, 1, '-');
    g.rect(15, 5, 7, 1, '-');
    g.rect(24, 2, 7, 1, '-');
    g.put(27, 1, 'f');
    this.buildLevel(g, 'sand', 'pale');
    this.setNight(0.5);
    this.startRain();
    this.spawnPlayer('elder', 10 * TILE, 17 * TILE);
    this.cameras.main.setBackgroundColor(0x8fa3b0);
    this.water = this.track(this.add.rectangle(0, this.level.heightPx, this.level.widthPx, 400, 0x3d7fb8, 0.75).setOrigin(0, 0).setDepth(30));
  }

  update(time?: number, delta = 16) {
    super.update(time, delta);
    if (!this.water || !this.waterRising || !this.player?.body) return;
    if (!this.dialogue.active) this.water.y -= 8.5 * (delta / 1000);

    // reached the top deck?
    if (this.player.feetY <= 2 * TILE + 2 && this.player.x > 23 * TILE) {
      this.waterRising = false;
      this.afterTheFlood();
      return;
    }
    // water up to your chest: you're pushed back up to the nearest deck above the water
    if (!this.respawning && this.water.y < this.player.feetY - 26) this.rescue();
  }

  private async rescue() {
    this.respawning = true;
    const decks = [
      { x: 9, y: 14 }, { x: 17, y: 11 }, { x: 9, y: 8 }, { x: 18, y: 5 },
    ];
    const safe = decks.find((d) => d.y * TILE < this.water!.y - 30) ?? decks[decks.length - 1];
    await this.fadeCut(() => {
      this.player.setPosition(safe.x * TILE, safe.y * TILE - 40).setVelocity(0, 0);
      this.water!.y = Math.max(this.water!.y, safe.y * TILE + 40);
    }, 300);
    this.floatText(this.player.x, this.player.y - 50, 'Climb!');
    this.respawning = false;
  }

  private async afterTheFlood() {
    this.lock();
    this.setObjective('');
    await this.say('ep6_rain');
    const birds: [string, number, boolean][] = [
      ['ep6_dove', 0xffffff, true],
      ['ep6_swallow', 0x34497a, true],
      ['ep6_raven', 0x1b1b1b, false],
    ];
    for (const [knot, color, comesBack] of birds) {
      const bird = this.add.ellipse(this.player.x + 10, this.player.y - 20, 10, 6, color).setDepth(40);
      this.sound.play('wind_gust', { volume: 0.2 });
      await new Promise<void>((resolve) =>
        this.tweens.add({ targets: bird, x: GAME_W + 100, y: 40, duration: 1400, yoyo: comesBack, onComplete: () => resolve() }),
      );
      bird.destroy();
      await this.say(knot);
    }
    this.unlock();
    await this.newArea(() => this.buildIsland());
    this.playMusic('grief');
    await this.say('ep6_sleep_start');
    await this.sleepTest();
  }

  // ---------- part 2: the sleep test ----------

  private utnapishtim!: Actor;

  private buildIsland() {
    this.water = undefined;
    const g = new LevelGrid(40);
    g.ground(0, 40);
    g.tree(6, 17, 7);
    g.tree(33, 17, 8);
    g.house(24, 6, 5);
    for (const x of [3, 12, 20, 37]) g.put(x, 16, 'g');
    this.buildLevel(g, 'sand', 'pale');
    this.spawnPlayer('gilgamesh_mourning', 15 * TILE, 17 * TILE);
    this.player.face('right');
    this.utnapishtim = this.addActor('elder', 20 * TILE, 17 * TILE, 'left');
    this.addActor('citizen_woman', 23 * TILE, 17 * TILE, 'left');
  }

  private async sleepTest() {
    this.lock();
    this.player.pose(28); // he squats down
    this.showMeter('Stay awake!  tap ← → as fast as you can', 0x9fc6ff);
    this.setObjective('Stay awake for six days and seven nights');
    let awake = 1;
    let t = 0;
    let last = '';
    const onKey = (e: KeyboardEvent) => {
      const k = ['ArrowLeft', 'KeyA'].includes(e.code) ? 'L' : ['ArrowRight', 'KeyD'].includes(e.code) ? 'R' : '';
      if (k && k !== last) {
        last = k;
        awake += 0.06;
      }
    };
    this.input.keyboard!.on('keydown', onKey);
    this.sound.play('breath_sleep', { volume: 0.4, loop: true });
    // sleep gets stronger every second, faster than anyone can tap
    while (awake > 0) {
      await this.wait(50);
      t += 0.05;
      awake = Math.min(1, awake - (0.08 + t * 0.18) * 0.05);
      this.setMeter(awake);
      this.setNight(0.85 * (1 - Math.max(0, awake)));
    }
    this.input.keyboard!.off('keydown', onKey);
    this.hideMeter();
    this.setObjective('');
    this.player.lieDown();
    await this.wait(800);
    await this.say('ep6_squat');

    // seven loaves, one for each day he sleeps
    const zzz = () => this.floatText(this.player.x, this.player.y - 40, 'z z z', '#9fc6ff');
    this.input.keyboard!.on('keydown', zzz);
    const colors = [0x3d5c3a, 0x4f6b4a, 0x6b6b4a, 0x8a6a3a, 0xa8743a, 0xc68a3e, 0xd9a456];
    for (let day = 0; day < 7; day++) {
      this.track(this.add.ellipse(this.player.x - 40 + day * 13, 17 * TILE - 4, 11, 7, colors[day]).setStrokeStyle(1, 0x3b2414).setDepth(12));
      this.sound.play('bread_place', { volume: 0.4 });
      this.floatText(this.player.x, 110, `Day ${day + 1}`, '#f3e6c8');
      await this.wait(1100);
    }
    this.input.keyboard!.off('keydown', zzz);
    this.sound.stopByKey('breath_sleep');

    await this.utnapishtim.moveTo(this.player.x + 30, 60);
    this.utnapishtim.strike('thrust');
    await this.wait(400);
    this.setNight(0, 800);
    this.player.standUp();
    await this.wait(800);
    await this.say('ep6_wake');
    await this.finish();
  }
}
