import Phaser from 'phaser';
import { EpisodeScene } from '../scenes/EpisodeScene';
import { LevelGrid } from '../systems/Level';
import { Actor } from '../systems/Actor';
import { TILE } from '../config';

// Episode 1 - The King of Uruk (Tablet I)
// You play as Gilgamesh. The only way to finish the wall is to take sons away from their families.
// Letting one go home doesn't help: someone else's son takes his place.
export class Ep1Uruk extends EpisodeScene {
  readonly index = 0;
  private followers: Actor[] = [];
  private spareDoors: number[] = [];
  private buildSpot!: { enabled: boolean };

  constructor() {
    super('Ep1');
  }

  protected setup() {
    this.followers = [];
    this.spareDoors = [16, 42, 64];

    const g = new LevelGrid(112);
    g.ground(0, 112);
    g.house(3, 6, 5);
    g.house(12, 8, 6);
    g.house(25, 5, 4);
    g.house(38, 9, 7);
    g.house(52, 6, 5);
    g.house(61, 7, 6);
    g.house(72, 5, 4);
    // the unfinished wall: too high to jump without steps
    g.rect(94, 9, 18, 8, 'B');
    g.put(97, 8, 'f');
    g.put(108, 8, 'f');
    ['g', 'g', 'c'].forEach((d, i) => g.put(10 + i * 23, 16, d));
    g.put(80, 16, 'g');
    g.put(5, 16, 'P');
    [20, 34, 57, 77].forEach((x) => g.put(x, 16, '1')); // young men
    g.put(30, 16, '2'); // mother
    g.put(48, 16, '3'); // old man
    g.put(87, 16, '4'); // building spot

    this.buildLevel(g, 'sand', 'desert');
    const start = this.level.marker('P');
    this.spawnPlayer('gilgamesh', start.x, start.y);

    this.level.markers['1'].forEach((m) => this.addYouth(m.x, m.y));

    const mother = this.addActor('citizen_woman', this.level.marker('2').x, this.level.marker('2').y);
    this.addInteraction(mother, 'Talk', () => this.say('ep1_mother'));
    const elder = this.addActor('elder', this.level.marker('3').x, this.level.marker('3').y);
    this.addInteraction(elder, 'Talk', () => this.say('ep1_elder'));

    // sheep wandering in the street
    for (const x of [44, 68]) {
      const sheep = this.track(this.add.sprite(x * TILE, 17 * TILE - 26, 'sheep').play('sheep-walk').setDepth(8).setScale(0.8));
      this.tweens.add({
        targets: sheep, x: sheep.x + 70, duration: 4000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
        onYoyo: () => sheep.setFlipX(true), onRepeat: () => sheep.setFlipX(false),
      });
    }

    const spot = this.level.marker('4');
    this.buildSpot = this.addInteraction(spot, 'Build the wall', () => this.buildWall(), 50);
  }

  protected async start() {
    this.dialogue.setVar('youths_sent_home', 0);
    this.playMusic('uruk');
    await this.say('ep1_start');
    this.updateObjective();
  }

  update() {
    super.update();
    // the young men you take follow behind you in a line
    this.followers.forEach((f, i) => {
      if (f.isMoving || f.lying) return;
      const target = this.player.x - (i + 1) * 26 * (this.player.flipX ? -1 : 1);
      const dx = target - f.x;
      if (Math.abs(dx) > 8) {
        f.setVelocityX(Math.sign(dx) * 125);
        f.face(dx < 0 ? 'left' : 'right');
      } else {
        f.setVelocityX(0);
      }
    });
  }

  private updateObjective() {
    this.setObjective(`Find three young men to build the wall (${this.followers.length}/3)   E: talk`);
  }

  private addYouth(x: number, y: number) {
    const youth = this.addActor('citizen_youth', x, y, Math.random() < 0.5 ? 'left' : 'right');
    const talk = this.addInteraction(youth, 'Talk', async () => {
      youth.face(this.player.x);
      const before = this.dialogue.getVar<number>('youths_sent_home');
      await this.say('ep1_youth');
      talk.enabled = false;
      if (this.dialogue.getVar<number>('youths_sent_home') > before) {
        this.sendHome(youth);
      } else {
        this.followers.push(youth);
        this.updateObjective();
      }
    });
  }

  // he runs off home... and another son appears somewhere else in the city
  private sendHome(youth: Actor) {
    youth.moveTo(youth.x - 120, 140).then(() => {
      this.tweens.add({ targets: youth, alpha: 0, duration: 400, onComplete: () => youth.destroy() });
    });
    const door = this.spareDoors.shift() ?? 70;
    const replacement = (door * TILE) + 4;
    this.time.delayedCall(1200, () => {
      this.addYouth(replacement, 17 * TILE);
      this.floatText(replacement, 17 * TILE - 70, 'another son');
    });
  }

  private async buildWall() {
    if (this.followers.length < 3) {
      await this.say('ep1_not_enough');
      return;
    }
    this.buildSpot.enabled = false;
    this.setObjective('');
    const crew = this.followers;
    this.followers = [];
    // line everyone up left of the building site first, so nobody gets walled in by the new bricks
    await this.fadeCut(() => {
      this.player.stopMoving();
      this.player.setPosition(80 * TILE, this.player.y).face('right');
      crew.forEach((c, i) => {
        c.stopMoving();
        c.setPosition((84 + i) * TILE, this.player.y);
        c.face('right');
      });
    });

    // each young man builds one step, then collapses
    const steps = [
      { col: 88, top: 14 },
      { col: 90, top: 12 },
      { col: 92, top: 10 },
    ];
    for (let i = 0; i < 3; i++) {
      const f = crew[i];
      for (let row = 16; row >= steps[i].top; row--) {
        f.strike('thrust');
        this.level.setBrick(steps[i].col, row, true);
        this.level.setBrick(steps[i].col + 1, row, true);
        this.sound.play('drum_hit', { volume: 0.25 });
        await this.wait(260);
      }
      f.lieDown();
    }
    await this.wait(500);
    await this.say('ep1_wall');
    this.setObjective('Climb the wall');
    this.onReach(100 * TILE, () => this.ending());
  }

  private async ending() {
    this.lock();
    this.setObjective('');
    this.player.face('left');
    this.setNight(0.6, 2000);
    await this.wait(2200);
    await this.say('ep1_prayer');

    // Aruru throws the clay into the wild
    const cam = this.cameras.main;
    const clay = this.add.circle(cam.scrollX + 600, cam.scrollY - 10, 6, 0x9c6b3c).setDepth(900);
    this.sound.play('wind_gust', { volume: 0.4 });
    this.tweens.add({ targets: clay, x: cam.scrollX - 40, y: cam.scrollY + 260, duration: 1600, ease: Phaser.Math.Easing.Quadratic.In });
    await this.wait(2000);
    await this.finish();
  }
}
