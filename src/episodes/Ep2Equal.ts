import Phaser from 'phaser';
import { EpisodeScene } from '../scenes/EpisodeScene';
import { LevelGrid } from '../systems/Level';
import { Actor } from '../systems/Actor';
import { TILE } from '../config';

// Episode 2 - An Equal (Tablets I-II)
// Part 1: Gilgamesh's dream of the rock from the sky that he can't lift.
// Part 2: Enkidu in the wild with the gazelles, then Shamhat, bread and beer.
// Part 3: Enkidu blocks the wedding-house door. The wrestling match can't be won by either side.
export class Ep2Equal extends EpisodeScene {
  readonly index = 1;
  private gazelles: Phaser.GameObjects.Sprite[] = [];
  private herdFlees = false;

  constructor() {
    super('Ep2');
  }

  protected setup() {
    this.buildDream();
  }

  protected async start() {
    this.playMusic('title');
    await this.say('ep2_dream_start');
    this.setObjective('Walk through Uruk');
  }

  update() {
    super.update();
    this.updateHerd();
  }

  // ---------- part 1: the dream ----------

  private buildDream() {
    const g = new LevelGrid(50);
    g.ground(0, 50);
    g.house(2, 6, 5);
    g.house(11, 7, 6);
    g.house(36, 6, 4);
    g.house(44, 5, 6);
    this.buildLevel(g, 'sand', 'desert');
    this.spawnPlayer('gilgamesh', 4 * TILE, 17 * TILE);
    this.setNight(0.6);
    // stars
    for (let i = 0; i < 40; i++) {
      this.track(this.add.rectangle(Phaser.Math.Between(0, 900), Phaser.Math.Between(10, 150), 1, 1, 0xfff2b0).setScrollFactor(0.1).setDepth(801));
    }
    this.onReach(16 * TILE, () => this.starFalls());
  }

  private async starFalls() {
    this.lock();
    this.setObjective('');
    const x = 26 * TILE;
    const groundY = 17 * TILE;
    const glow = this.track(this.add.circle(x + 200, -40, 18, 0xfff2b0, 0.35).setDepth(810));
    const rock = this.track(this.add.circle(x + 200, -40, 9, 0xd9c27a).setStrokeStyle(2, 0x7a5532).setDepth(811));
    this.sound.play('wind_gust', { volume: 0.4 });
    await new Promise<void>((resolve) =>
      this.tweens.add({ targets: [glow, rock], x, y: groundY - 9, duration: 1200, ease: 'Quad.easeIn', onComplete: () => resolve() }),
    );
    this.sound.play('drum_hit', { volume: 0.7 });
    this.cameras.main.shake(400, 0.015);
    this.tweens.add({ targets: glow, scale: 1.4, alpha: 0.15, duration: 900, yoyo: true, repeat: -1 });
    this.unlock();
    this.setObjective('Lift the rock');

    const lift = this.addInteraction({ x, y: groundY }, 'Lift', async () => {
      lift.enabled = false;
      this.player.face(x);
      this.showMeter('Lift!');
      for (let i = 0; i < 6; i++) {
        this.player.strike('thrust');
        this.setMeter([0.1, 0.2, 0.26, 0.24, 0.18, 0.05][i]);
        this.sound.play('hit_2', { volume: 0.2 });
        await this.wait(350);
      }
      this.hideMeter();
      await this.say('ep2_star_heavy');
      await this.peopleGather(x);
    }, 50);
  }

  private async peopleGather(x: number) {
    const keys = ['citizen_man', 'citizen_woman', 'citizen_youth', 'elder'];
    const people = keys.map((k, i) => this.addActor(k, i < 2 ? 2 * TILE : 46 * TILE, 17 * TILE));
    await Promise.all(people.map((p, i) => p.moveTo(x + [-70, -45, 45, 70][i], 100)));
    people.forEach((p) => p.face(x));
    await this.say('ep2_people_gather');
    this.setObjective('Hold the rock');
    const hold = this.addInteraction({ x, y: 17 * TILE }, 'Hold it', async () => {
      hold.enabled = false;
      this.setObjective('');
      await this.player.moveTo(x - 10, 60);
      this.player.lieDown();
      this.sound.play('gong_soft', { volume: 0.5 });
      await this.wait(1500);
      await this.wakeUp();
    }, 50);
  }

  private async wakeUp() {
    await this.fadeCut(() => {
      this.setNight(0);
      this.children.list.filter((o) => o instanceof Actor && o !== this.player).forEach((o) => o.destroy());
      this.children.list.filter((o) => o instanceof Phaser.GameObjects.Arc).forEach((o) => o.destroy());
      this.player.standUp();
      this.player.setPosition(20 * TILE, this.player.y);
      this.player.face('right');
      this.addActor('ninsun', 24 * TILE, 17 * TILE, 'left');
    }, 800);
    await this.say('ep2_ninsun');
    await this.newArea(() => this.buildWild());
    this.playMusic('wild');
    await this.say('ep2_wild_start');
    this.setObjective('Run with the herd to the water hole');
  }

  // ---------- part 2: the wild ----------

  private buildWild() {
    const g = new LevelGrid(90);
    g.ground(0, 62);
    g.ground(70, 90);
    g.ground(18, 24, 15); // small hills to jump
    g.ground(32, 36, 14);
    g.ground(36, 40, 15);
    g.ground(50, 56, 15);
    // the water hole
    g.rect(62, 17, 8, 1, '~');
    g.rect(62, 18, 8, 1, 'o');
    g.ground(62, 70, 19);
    for (const x of [6, 14, 27, 44, 47, 76, 84]) g.put(x, 16, x % 2 ? 'g' : 'p');
    g.tree(10);
    g.tree(42, 17, 7);
    g.tree(80);
    this.buildLevel(g, 'grass', 'green');
    this.spawnPlayer('enkidu_wild', 3 * TILE, 17 * TILE);

    this.herdFlees = false;
    this.gazelles = [0, 1, 2, 3].map((i) =>
      this.track(this.add.sprite((6 + i * 3) * TILE, 17 * TILE, 'gazelle').setOrigin(0.5, 89 / 96).setDepth(9).play('gazelle-walk')),
    );

    const shamhat = this.addActor('shamhat', 73 * TILE, 17 * TILE, 'left');
    const talk = this.addInteraction(shamhat, 'Talk', async () => {
      talk.enabled = false;
      await this.say('ep2_shamhat');
      this.foodScene(shamhat);
    });
  }

  // the gazelles run alongside Enkidu... until he has changed
  private updateHerd() {
    if (!this.gazelles.length || !this.player?.body) return;
    const dt = this.game.loop.delta / 1000;
    this.gazelles.forEach((gz, i) => {
      if (!gz.active) return;
      let speed = 0;
      if (this.herdFlees) {
        if (Math.abs(gz.x - this.player.x) < 150 || gz.getData('running')) {
          gz.setData('running', true);
          speed = -220;
        }
      } else {
        const target = Phaser.Math.Clamp(this.player.x + (i - 1.5) * 34 + 20, 0, 60 * TILE);
        const dx = target - gz.x;
        speed = Math.abs(dx) > 10 ? Math.sign(dx) * Math.min(160, Math.abs(dx) * 3) : 0;
      }
      gz.x += speed * dt;
      gz.y = this.groundUnder(gz.x);
      if (speed !== 0) {
        gz.setFlipX(speed < 0);
        gz.anims.play('gazelle-walk', true);
      } else gz.anims.pause();
      if (gz.x < -60) gz.destroy();
    });
  }

  // top of the ground at this x (gazelles aren't physics bodies, they just follow the hills)
  private groundUnder(x: number) {
    for (let y = 0; y < this.level.heightPx; y += TILE) {
      if (this.level.isSolid(x, y + 1)) return y;
    }
    return this.level.heightPx;
  }

  private foodScene(shamhat: Actor) {
    this.setObjective('Eat the bread and drink the beer');
    const y = 17 * TILE - 4;
    const bread = this.track(this.add.ellipse(shamhat.x - 30, y, 14, 7, 0xc68a3e).setStrokeStyle(1, 0x6b4a2b).setDepth(9));
    const jug = this.track(this.add.rectangle(shamhat.x - 48, y - 3, 7, 12, 0x8a5a2b).setStrokeStyle(1, 0x3b2414).setDepth(9));
    let done = 0;
    const finished = async () => {
      if (++done < 2) return;
      await this.fadeCut(() => this.player.setCharacter('enkidu'), 900);
      this.herdFlees = true;
      this.gazelles.forEach((gz, i) => gz.active && gz.setPosition((40 + i * 3) * TILE, this.groundUnder((40 + i * 3) * TILE)));
      this.setObjective('Go back to the gazelles');
      this.onReachBack(46 * TILE, async () => {
        this.lock();
        await this.wait(1200);
        await this.say('ep2_herd_runs');
        await this.newArea(() => this.buildDoor());
        this.playMusic('uruk');
        await this.say('ep2_door_start');
        this.setObjective('Wait at the door of the wedding house');
        this.unlock();
      });
    };
    const eat = this.addInteraction({ x: bread.x, y: 17 * TILE }, 'Eat', async () => {
      eat.enabled = false;
      bread.destroy();
      this.sound.play('pickup', { volume: 0.4 });
      await this.say('ep2_bread');
      await finished();
    }, 30);
    const drink = this.addInteraction({ x: jug.x, y: 17 * TILE }, 'Drink', async () => {
      drink.enabled = false;
      jug.destroy();
      this.sound.play('pickup', { volume: 0.4 });
      await this.say('ep2_beer');
      await finished();
    }, 30);
  }

  // like onReach, but for walking left
  private onReachBack(x: number, run: () => void) {
    const check = () => {
      if (this.player?.active && this.player.x <= x) {
        this.events.off('update', check);
        run();
      }
    };
    this.events.on('update', check);
  }

  // ---------- part 3: the door ----------

  private buildDoor() {
    this.gazelles = [];
    const g = new LevelGrid(50);
    g.ground(0, 50);
    g.house(2, 6, 4);
    g.house(24, 10, 6); // the wedding house, door at column 29
    g.house(40, 6, 5);
    this.buildLevel(g, 'sand', 'desert');
    this.spawnPlayer('enkidu', 6 * TILE, 17 * TILE);
    this.setNight(0.5);
    this.onReach(26 * TILE, () => this.wrestle());
  }

  private async wrestle() {
    this.lock();
    this.setObjective('');
    const doorX = 29 * TILE + TILE / 2;
    await this.player.moveTo(doorX - 4, 90);
    const gil = this.addActor('gilgamesh', 48 * TILE, 17 * TILE, 'left');
    await gil.moveTo(doorX + 36, 120);
    this.player.face('right');
    await this.say('ep2_block');

    // tug of war: tap left/right quickly. Gilgamesh always pushes back just as hard.
    this.showMeter('Wrestle!  tap ← → as fast as you can');
    this.playMusic('battle');
    let pos = 0.5;
    let last = '';
    let elapsed = 0;
    let wallsShook = false;
    const onKey = (e: KeyboardEvent) => {
      const k = ['ArrowLeft', 'KeyA'].includes(e.code) ? 'L' : ['ArrowRight', 'KeyD'].includes(e.code) ? 'R' : '';
      if (k && k !== last) {
        pos += 0.03;
        last = k;
        this.sound.play('hit_1', { volume: 0.15 });
      }
    };
    this.input.keyboard!.on('keydown', onKey);
    while (elapsed < 9000) {
      await this.wait(50);
      if (this.dialogue.active) continue;
      elapsed += 50;
      // the further Enkidu gets ahead, the harder Gilgamesh pushes
      pos -= 0.004 + (pos - 0.5) * 0.12;
      if (elapsed > 7000) pos += (0.5 - pos) * 0.15; // ...and it always ends even
      pos = Phaser.Math.Clamp(pos, 0.1, 0.9);
      this.setMeter(pos);
      const centre = doorX + 16;
      this.player.x = centre - 18 + (pos - 0.5) * 60;
      gil.x = centre + 18 + (pos - 0.5) * 60;
      if (elapsed % 400 === 0) {
        this.player.strike('thrust');
        gil.strike('thrust');
      }
      if (!wallsShook && elapsed >= 3500) {
        wallsShook = true;
        this.cameras.main.shake(600, 0.02);
        this.sound.play('door_slam', { volume: 0.7 });
        this.level.back.removeTileAt(29, 16);
        this.level.back.removeTileAt(29, 15);
        await this.say('ep2_wrestle');
      }
    }
    this.input.keyboard!.off('keydown', onKey);
    this.hideMeter();
    gil.face(this.player.x);
    this.player.face(gil.x);
    await this.wait(600);
    await this.say('ep2_friends');
    await this.finish();
  }
}
