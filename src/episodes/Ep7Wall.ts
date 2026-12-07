import Phaser from 'phaser';
import { EpisodeScene } from '../scenes/EpisodeScene';
import { LevelGrid } from '../systems/Level';
import { Actor } from '../systems/Actor';
import { TILE, GAME_W } from '../config';

// Episode 7 - The Plant and the Wall (Tablet XI)
// Part 1: dive to the bottom of the deep water for the plant.
// Part 2: a snake takes it while Gilgamesh bathes. You can chase it, but you can't catch it.
// Part 3: walk the wall of Uruk. The only thing that lasts is what was built for the city.
export class Ep7Wall extends EpisodeScene {
  readonly index = 6;
  private breath = 1;
  private diving = false;
  private hasPlant = false;
  private urshanabi?: Actor;
  private plantIcon?: Phaser.GameObjects.Image;
  private snakeEscaped = false;

  constructor() {
    super('Ep7');
  }

  protected setup() {
    this.breath = 1;
    this.diving = false;
    this.hasPlant = false;
    this.snakeEscaped = false;
    this.urshanabi = undefined;
    this.buildDive();
  }

  protected async start() {
    this.playMusic('sea');
    await this.say('ep7_start');
    this.setObjective('Dive down to the plant (↓ to sink faster)');
  }

  update(time?: number, delta = 16) {
    super.update(time, delta);
    if (!this.player?.body) return;
    if (this.urshanabi && !this.player.locked) this.follow(this.urshanabi, 34);
    this.updateSwimming(delta);
  }

  // ---------- part 1: the dive ----------

  private buildDive() {
    const g = new LevelGrid(56);
    g.ground(0, 12, 7);
    g.ground(46, 56, 7);
    g.rect(12, 7, 34, 1, '~');
    g.rect(12, 8, 34, 11, 'o');
    g.ground(12, 46, 19);
    g.put(4, 6, 'g');
    g.put(50, 6, 'g');
    this.buildLevel(g, 'sand', 'pale');
    this.spawnPlayer('gilgamesh', 4 * TILE, 7 * TILE);
    this.addActor('elder', 9 * TILE, 7 * TILE, 'right');

    // the plant with thorns, at the very bottom
    const plant = this.track(this.add.image(38 * TILE, 18 * TILE + 9, 'tile', 124).setDepth(6));
    this.tweens.add({ targets: plant, scale: 1.2, duration: 700, yoyo: true, repeat: -1 });
    const take = this.addInteraction({ x: plant.x, y: 18 * TILE }, 'Take the plant', async () => {
      take.enabled = false;
      plant.destroy();
      this.hasPlant = true;
      this.showPlantIcon();
      this.sound.play('pickup', { volume: 0.5 });
      await this.surface();
    }, 34);
  }

  private updateSwimming(delta: number) {
    if (!this.level) return;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const inWater = this.level.isWater(this.player.x, this.player.y);
    if (inWater && !this.diving && !this.hasPlant) {
      this.diving = true;
      this.showMeter('Breath', 0x9fc6ff);
      this.sound.play('splash_big', { volume: 0.5 });
    }
    if (inWater) {
      // the stones pull him down slowly; the water slows everything
      body.setGravityY(-900 + 160);
      body.setMaxVelocityY(130);
      this.player.walkSpeed = 70;
      this.player.canJump = false;
      if (this.player.down && !this.player.locked) this.player.setVelocityY(130);
    } else {
      body.setGravityY(0);
      body.setMaxVelocityY(10000);
      this.player.walkSpeed = 130;
      this.player.canJump = true;
    }
    if (this.diving && !this.hasPlant) {
      this.breath -= (delta / 1000) / 16;
      this.setMeter(this.breath);
      if (Math.random() < 0.02) this.sound.play('bubbles', { volume: 0.2 });
      if (this.breath <= 0) this.outOfBreath();
    }
  }

  private async outOfBreath() {
    this.diving = false;
    this.hideMeter();
    await this.fadeCut(() => {
      this.player.setPosition(4 * TILE, 5 * TILE).setVelocity(0, 0);
      this.breath = 1;
    });
    this.floatText(this.player.x, this.player.y - 50, 'Out of breath. Try again.');
  }

  // he cuts the stones loose and the water carries him up to the far shore
  private async surface() {
    this.lock();
    this.diving = false;
    this.hideMeter();
    this.setObjective('');
    (this.player.body as Phaser.Physics.Arcade.Body).allowGravity = false;
    this.player.setVelocity(0, 0);
    await new Promise<void>((resolve) =>
      this.tweens.add({ targets: this.player, x: 48 * TILE, y: 7 * TILE - 40, duration: 2600, ease: 'Sine.easeInOut', onComplete: () => resolve() }),
    );
    (this.player.body as Phaser.Physics.Arcade.Body).allowGravity = true;
    this.sound.play('splash_small', { volume: 0.5 });
    await this.wait(500);
    await this.say('ep7_got_plant');
    await this.newArea(() => this.buildRoad());
    this.playMusic('journey');
    this.unlock();
    this.setObjective('Take the plant home to Uruk');
  }

  private showPlantIcon() {
    this.plantIcon?.destroy();
    this.plantIcon = this.add.image(GAME_W - 18, 18, 'tile', 124).setScrollFactor(0).setDepth(950).setScale(1.5);
  }

  // ---------- part 2: the road and the snake ----------

  private buildRoad() {
    const g = new LevelGrid(90);
    g.ground(0, 40);
    g.rect(40, 17, 6, 1, '~');
    g.rect(40, 18, 6, 1, 'o');
    g.ground(40, 46, 19);
    g.ground(46, 90);
    for (const x of [8, 19, 30, 52, 63, 81]) g.put(x, 16, 'c');
    g.tree(36, 17, 6);
    g.tree(49, 17, 7);
    this.buildLevel(g, 'sand', 'desert');
    this.setNight(0.3);
    this.spawnPlayer('gilgamesh', 4 * TILE, 17 * TILE);
    this.urshanabi = this.addActor('urshanabi', 2 * TILE, 17 * TILE, 'right');
    this.showPlantIcon();
    this.onReach(33 * TILE, async () => {
      this.lock();
      await this.say('ep7_pool');
      this.unlock();
      this.setObjective('Bathe in the pool (E)');
      const bathe = this.addInteraction({ x: 39 * TILE, y: 17 * TILE }, 'Bathe', async () => {
        bathe.enabled = false;
        await this.snakeTakesThePlant();
      }, 40);
    });
  }

  private async snakeTakesThePlant() {
    this.setObjective('');
    // he leaves the plant on the bank and steps into the water
    this.plantIcon?.destroy();
    const plant = this.track(this.add.image(38 * TILE, 17 * TILE - 9, 'tile', 124).setDepth(8));
    await this.player.moveTo(42.5 * TILE, 60);
    this.sound.play('splash_small', { volume: 0.5 });
    await this.wait(1500);

    const snake = this.track(this.add.sprite(60 * TILE, 17 * TILE - 12, 'snake').play('snake-move').setScale(1.5).setDepth(9));
    this.sound.play('snake_hiss', { volume: 0.6 });
    await new Promise<void>((resolve) => this.tweens.add({ targets: snake, x: plant.x + 10, duration: 2600, onComplete: () => resolve() }));
    await this.say('ep7_snake');
    // it sheds its skin and slides away with the plant
    this.track(this.add.ellipse(plant.x, 17 * TILE - 3, 16, 4, 0xb8b0a0).setDepth(7));
    this.sound.play('snake_hiss', { volume: 0.4 });
    const hole = this.track(this.add.ellipse(76 * TILE, 17 * TILE - 2, 20, 6, 0x2a1d16).setDepth(7));
    this.tweens.add({
      targets: [snake, plant], x: hole.x, duration: 3200,
      onComplete: () => {
        snake.destroy();
        plant.destroy();
        this.snakeEscaped = true;
      },
    });
    this.unlock();
    this.setObjective('Catch the snake!');
    // wait until it's gone, then the chase is over whether you're close or not
    while (!this.snakeEscaped) await this.wait(100);
    this.lock();
    this.setObjective('');
    this.player.stopMoving();
    await this.wait(800);
    this.player.pose(28);
    await this.say('ep7_weep');
    this.player.standUp();
    await this.newArea(() => this.buildWall());
    this.playMusic('uruk');
    await this.say('ep7_walls');
    this.unlock();
    this.setObjective('Walk the wall and study the brickwork (E)');
  }

  // ---------- part 3: the wall of Uruk ----------

  private seen = 0;

  private buildWall() {
    this.seen = 0;
    const g = new LevelGrid(100);
    g.rect(0, 11, 100, 9, 'B'); // standing on top of the wall
    // the city behind it
    g.house(6, 6, 4, 11);
    g.house(15, 8, 5, 11);
    g.house(30, 5, 3, 11);
    g.house(37, 7, 6, 11);
    for (let step = 0; step < 4; step++) g.rect(50 + step * 2, 9 - step * 2, 16 - step * 4, 2, 'b'); // ziggurat
    g.house(70, 6, 4, 11);
    g.house(80, 9, 6, 11);
    g.house(92, 5, 3, 11);
    for (let x = 3; x < 100; x += 12) g.put(x, 10, 'f');
    this.buildLevel(g, 'sand', 'desert');
    this.spawnPlayer('gilgamesh', 3 * TILE, 11 * TILE);
    this.urshanabi = this.addActor('urshanabi', 1 * TILE, 11 * TILE, 'right');
    // people of Uruk, families together
    this.addActor('citizen_man', 25 * TILE, 11 * TILE, 'left');
    this.addActor('citizen_woman', 26.5 * TILE, 11 * TILE, 'left');
    this.addActor('citizen_youth', 28 * TILE, 11 * TILE, 'left');
    this.addActor('elder', 64 * TILE, 11 * TILE, 'left');
    this.addActor('citizen_youth', 84 * TILE, 11 * TILE, 'right');
    this.addActor('citizen_woman', 85.5 * TILE, 11 * TILE, 'left');

    const spots: [number, string, string][] = [
      [20, 'Study the brickwork', 'ep7_brick_youths'],
      [45, 'Look at the foundations', 'ep7_brick_foundation'],
      [74, 'Look out over the city', 'ep7_brick_city'],
    ];
    for (const [col, label, knot] of spots) {
      const it = this.addInteraction({ x: col * TILE, y: 11 * TILE }, label, async () => {
        it.enabled = false;
        await this.say(knot);
        this.seen++;
        if (this.seen === spots.length) await this.ending();
      }, 40);
    }
  }

  private async ending() {
    this.lock();
    this.setObjective('');
    this.player.face('right');
    this.setNight(0.4, 2500);
    await this.wait(1500);
    await this.say('ep7_end');
    await this.wait(800);
    await this.finish();
  }
}
