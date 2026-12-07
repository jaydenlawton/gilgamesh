import Phaser from 'phaser';
import { GAME_W, GAME_H, FONT, EPISODES, markCompleted } from '../config';
import { Level, LevelGrid, Theme, drawBackground } from '../systems/Level';
import { Actor } from '../systems/Actor';
import { Player } from '../systems/Player';
import { DialogueBox } from '../systems/Dialogue';

interface Interaction {
  target: { x: number; y: number };
  label: string;
  radius: number;
  enabled: boolean;
  run: () => void | Promise<void>;
}

// Shared code for every episode: level, player, dialogue, HUD and small scripting helpers.
// Each episode overrides setup() (build the world) and start() (run the story).
export abstract class EpisodeScene extends Phaser.Scene {
  abstract readonly index: number;
  level!: Level;
  player!: Player;
  dialogue!: DialogueBox;
  hearts = 3;

  private interactions: Interaction[] = [];
  private triggers: { x: number; run: () => void; done: boolean }[] = [];
  private locks = 0;
  private prompt!: Phaser.GameObjects.Text;
  private objectiveText!: Phaser.GameObjects.Text;
  private heartIcons: Phaser.GameObjects.Image[] = [];
  private meterBg?: Phaser.GameObjects.Rectangle;
  private meterFill?: Phaser.GameObjects.Rectangle;
  private meterLabel?: Phaser.GameObjects.Text;
  private night?: Phaser.GameObjects.Rectangle;
  private invulnerable = false;
  private background: Phaser.GameObjects.Image[] = [];
  private areaObjects: Phaser.GameObjects.GameObject[] = [];
  private dark?: Phaser.GameObjects.Image;

  protected abstract setup(): void;
  protected abstract start(): void | Promise<void>;

  create() {
    // scenes get re-used when replayed, so reset everything here
    this.interactions = [];
    this.triggers = [];
    this.locks = 0;
    this.hearts = 3;
    this.heartIcons = [];
    this.invulnerable = false;
    this.meterBg = this.meterFill = this.meterLabel = this.night = this.dark = undefined;
    this.background = [];
    this.areaObjects = [];
    this.events.off('postupdate', this.moveDarkness, this);

    this.dialogue = new DialogueBox(this);
    this.prompt = this.add.text(0, 0, '', {
      fontFamily: FONT, fontSize: '10px', color: '#2a1d16', backgroundColor: '#e8c170', padding: { x: 3, y: 1 },
    }).setOrigin(0.5, 1).setDepth(900).setVisible(false);
    this.objectiveText = this.add.text(10, 8, '', {
      fontFamily: FONT, fontSize: '11px', color: '#f3e6c8', backgroundColor: '#2a1d16cc', padding: { x: 5, y: 3 },
    }).setScrollFactor(0).setDepth(950).setVisible(false);

    this.input.keyboard!.on('keydown', (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'KeyM') this.sound.mute = !this.sound.mute;
      if (e.code === 'Escape') this.leave();
    });

    this.setup();
    this.cameras.main.fadeIn(500);
    this.titleCard().then(() => this.start());
  }

  update(_time?: number, _delta?: number) {
    if (!this.player) return;
    // keep the HUD out of the way while someone is talking
    const hudAlpha = this.dialogue.active ? 0 : 1;
    this.objectiveText.setAlpha(hudAlpha);
    [this.meterBg, this.meterFill, this.meterLabel, ...this.heartIcons].forEach((o) => o?.setAlpha(hudAlpha));
    // show "[E] ..." over the closest thing the player can interact with
    const near = this.nearestInteraction();
    if (near && this.locks === 0) {
      this.prompt.setText(`E  ${near.label}`).setPosition(near.target.x, near.target.y - 52).setVisible(true);
    } else {
      this.prompt.setVisible(false);
    }
    for (const t of this.triggers) {
      if (!t.done && this.player.x >= t.x) {
        t.done = true;
        t.run();
      }
    }
  }

  // ---------- world ----------

  buildLevel(grid: LevelGrid, theme: Theme, background: 'desert' | 'green' | 'pale') {
    this.level = new Level(this, grid, theme);
    this.background = drawBackground(this, background, this.level.widthPx);
    this.physics.world.setBounds(0, -200, this.level.widthPx, this.level.heightPx + 400);
    this.cameras.main.setBounds(0, 0, this.level.widthPx, this.level.heightPx);
  }

  spawnPlayer(key: string, x: number, y: number) {
    this.player = new Player(this, x, y - 32, key);
    this.player.locked = this.locks > 0;
    this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, this.level.ground);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12, 0, 30);
    this.player.on('interact', () => this.interact());
    return this.player;
  }

  addActor(key: string, x: number, y: number, facing: 'left' | 'right' = 'left') {
    const a = new Actor(this, x, y - 32, key);
    a.face(facing);
    this.physics.add.collider(a, this.level.ground);
    this.areaObjects.push(a);
    return a;
  }

  // anything added with this is removed when the episode moves to a new area
  track<T extends Phaser.GameObjects.GameObject>(obj: T): T {
    this.areaObjects.push(obj);
    return obj;
  }

  // Swap to a different place in the same episode (e.g. from Uruk to the wild).
  async newArea(build: () => void) {
    this.cameras.main.fadeOut(500);
    await this.wait(550);
    this.level?.destroy();
    this.background.forEach((b) => b.destroy());
    this.areaObjects.forEach((o) => o.destroy());
    this.areaObjects = [];
    this.player?.destroy();
    this.interactions = [];
    this.triggers = [];
    this.hideMeter();
    this.hideHearts();
    this.setObjective('');
    this.setNight(0);
    this.setDarkness(false);
    this.physics.world.colliders.getActive().forEach((c) => c.destroy());
    build();
    this.cameras.main.fadeIn(500);
    await this.wait(500);
  }

  // A companion that walks after the player, jumps small gaps and catches up if left behind.
  follow(a: Actor, gap = 40) {
    if (a.lying || a.isMoving || !a.body) return;
    const body = a.body as Phaser.Physics.Arcade.Body;
    const target = this.player.x - gap * (this.player.flipX ? -1 : 1);
    const dx = target - a.x;
    if (Math.abs(this.player.x - a.x) > 260 || a.y > this.level.heightPx) {
      a.setPosition(this.player.x - gap, this.player.y - 10);
      a.setVelocity(0, 0);
      return;
    }
    if (Math.abs(dx) > 12) {
      const dir = Math.sign(dx);
      a.setVelocityX(dir * (Math.abs(dx) > 80 ? 150 : 110));
      a.face(dir < 0 ? 'left' : 'right');
      const gapAhead = !this.level.isSolid(a.x + dir * 22, a.feetY + 6);
      if (body.blocked.down && (body.blocked.left || body.blocked.right || gapAhead || this.player.y < a.y - 40)) {
        a.setVelocityY(-360);
      }
    } else {
      a.setVelocityX(0);
      a.face(this.player.x);
    }
  }

  // ---------- story helpers ----------

  lock() {
    this.locks++;
    this.player.locked = true;
  }

  unlock() {
    this.locks = Math.max(0, this.locks - 1);
    if (this.locks === 0) this.player.locked = false;
  }

  async say(knot: string) {
    this.lock();
    await this.dialogue.play(knot);
    this.unlock();
  }

  wait(ms: number) {
    return new Promise<void>((resolve) => this.time.delayedCall(ms, resolve));
  }

  addInteraction(target: { x: number; y: number }, label: string, run: () => void | Promise<void>, radius = 36) {
    const it: Interaction = { target, label, run, radius, enabled: true };
    this.interactions.push(it);
    return it;
  }

  onReach(x: number, run: () => void) {
    this.triggers.push({ x, run, done: false });
  }

  private nearestInteraction() {
    let best: Interaction | null = null;
    let bestD = Infinity;
    for (const it of this.interactions) {
      if (!it.enabled) continue;
      const d = Math.abs(it.target.x - this.player.x) + Math.abs(it.target.y - this.player.y) * 0.5;
      if (d < it.radius && d < bestD) {
        best = it;
        bestD = d;
      }
    }
    return best;
  }

  private async interact() {
    if (this.locks > 0 || this.dialogue.active) return;
    const it = this.nearestInteraction();
    if (!it) return;
    this.lock();
    try {
      await it.run();
    } finally {
      this.unlock();
    }
  }

  // ---------- HUD ----------

  setObjective(text: string) {
    this.objectiveText.setText(text).setVisible(text.length > 0);
  }

  showHearts(n = 3) {
    this.hideHearts();
    this.hearts = n;
    for (let i = 0; i < n; i++) {
      this.heartIcons.push(this.add.image(GAME_W - 16 - i * 20, 16, 'tile', 44).setScrollFactor(0).setDepth(950));
    }
  }

  hideHearts() {
    this.heartIcons.forEach((h) => h.destroy());
    this.heartIcons = [];
  }

  // knocks the player back and removes a heart; returns how many are left
  hurtPlayer(fromX: number) {
    if (this.invulnerable) return this.hearts;
    this.invulnerable = true;
    this.hearts--;
    this.heartIcons[this.hearts]?.setFrame(46);
    this.sound.play('hurt', { volume: 0.5 });
    this.cameras.main.shake(150, 0.01);
    this.player.setVelocity(this.player.x < fromX ? -220 : 220, -200);
    this.tweens.add({ targets: this.player, alpha: 0.3, duration: 100, yoyo: true, repeat: 5, onComplete: () => this.player.setAlpha(1) });
    this.time.delayedCall(1100, () => (this.invulnerable = false));
    return this.hearts;
  }

  showMeter(label: string, color = 0xe8c170) {
    this.hideMeter();
    this.meterLabel = this.add.text(GAME_W / 2, 50, label, { fontFamily: FONT, fontSize: '11px', color: '#f3e6c8', stroke: '#2a1d16', strokeThickness: 3 }).setOrigin(0.5, 1).setScrollFactor(0).setDepth(950);
    this.meterBg = this.add.rectangle(GAME_W / 2, 58, 204, 10, 0x2a1d16).setStrokeStyle(1, 0xe8c170).setScrollFactor(0).setDepth(950);
    this.meterFill = this.add.rectangle(GAME_W / 2 - 100, 58, 0, 6, color).setOrigin(0, 0.5).setScrollFactor(0).setDepth(951);
  }

  setMeter(value: number) {
    if (this.meterFill) this.meterFill.width = 200 * Phaser.Math.Clamp(value, 0, 1);
  }

  hideMeter() {
    this.meterBg?.destroy();
    this.meterFill?.destroy();
    this.meterLabel?.destroy();
    this.meterBg = this.meterFill = this.meterLabel = undefined;
  }

  // darken the screen (0 = day, ~0.6 = night)
  setNight(alpha: number, duration = 0) {
    if (!this.night) {
      this.night = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x0b1030, 0).setOrigin(0).setScrollFactor(0).setDepth(800);
    }
    if (duration === 0) this.night.setFillStyle(0x0b1030, alpha);
    else this.tweens.add({ targets: this.night, fillAlpha: alpha, duration });
  }

  // pitch darkness with a small light around the player (the tunnel through Mount Mashu)
  setDarkness(on: boolean) {
    if (!this.dark && on) {
      if (!this.textures.exists('darkness')) {
        const tex = this.textures.createCanvas('darkness', GAME_W * 2, GAME_H * 2)!;
        const ctx = tex.getContext();
        ctx.fillStyle = '#05040a';
        ctx.fillRect(0, 0, GAME_W * 2, GAME_H * 2);
        const grad = ctx.createRadialGradient(GAME_W, GAME_H, 20, GAME_W, GAME_H, 90);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, GAME_W * 2, GAME_H * 2);
        tex.refresh();
      }
      this.dark = this.add.image(0, 0, 'darkness').setScrollFactor(0).setDepth(850).setAlpha(0);
      this.events.on('postupdate', this.moveDarkness, this);
    }
    if (this.dark) this.tweens.add({ targets: this.dark, alpha: on ? 1 : 0, duration: 800 });
  }

  private moveDarkness() {
    if (!this.dark || !this.player?.body) return;
    const cam = this.cameras.main;
    this.dark.setPosition(this.player.x - cam.scrollX, this.player.y - cam.scrollY);
  }

  // simple rain made of falling lines
  startRain() {
    if (!this.textures.exists('raindrop')) {
      const g = this.make.graphics({}, false);
      g.fillStyle(0xbfd8ff, 0.8).fillRect(0, 0, 1, 7);
      g.generateTexture('raindrop', 1, 7);
      g.destroy();
    }
    return this.track(
      this.add.particles(0, -10, 'raindrop', {
        x: { min: 0, max: GAME_W }, speedY: { min: 380, max: 480 }, speedX: -40, lifespan: 1000, quantity: 3, frequency: 16,
      }).setScrollFactor(0).setDepth(820),
    );
  }

  floatText(x: number, y: number, text: string, color = '#f3e6c8') {
    const t = this.add.text(x, y, text, { fontFamily: FONT, fontSize: '11px', color, stroke: '#2a1d16', strokeThickness: 3 }).setOrigin(0.5).setDepth(900);
    this.tweens.add({ targets: t, y: y - 24, alpha: 0, duration: 1400, onComplete: () => t.destroy() });
  }

  playMusic(key: string, volume = 0.35) {
    this.sound.getAllPlaying().filter((s) => s.key.startsWith('music-')).forEach((s) => s.stop());
    this.sound.play(`music-${key}`, { loop: true, volume });
  }

  // fade to black, run something (e.g. move everyone), fade back in
  async fadeCut(fn: () => void | Promise<void>, ms = 500) {
    this.cameras.main.fadeOut(ms);
    await this.wait(ms);
    await fn();
    this.cameras.main.fadeIn(ms);
    await this.wait(ms);
  }

  // big centered text on a black screen (chapter cards, "Day 6", etc.)
  async card(lines: string[], ms = 2200) {
    const bg = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x120c09).setOrigin(0).setScrollFactor(0).setDepth(2000);
    const texts = lines.map((l, i) =>
      this.add.text(GAME_W / 2, GAME_H / 2 - (lines.length - 1) * 12 + i * 24, l, {
        fontFamily: FONT, fontSize: i === 0 ? '18px' : '12px', color: i === 0 ? '#e8c170' : '#c9b48f', align: 'center',
      }).setOrigin(0.5).setScrollFactor(0).setDepth(2001),
    );
    await this.wait(ms);
    await new Promise<void>((resolve) =>
      this.tweens.add({ targets: [bg, ...texts], alpha: 0, duration: 500, onComplete: () => resolve() }),
    );
    bg.destroy();
    texts.forEach((t) => t.destroy());
  }

  private titleCard() {
    const ep = EPISODES[this.index];
    return this.card([`Episode ${this.index + 1}: ${ep.title}`, ep.tablets, ep.theme], 2600);
  }

  async finish() {
    this.lock();
    markCompleted(this.index);
    this.cameras.main.fadeOut(1200);
    await this.wait(1300);
    this.sound.stopAll();
    if (this.index === EPISODES.length - 1) this.scene.start('Credits');
    else this.scene.start('Title', { selected: this.index + 1, justFinished: this.index });
  }

  private leave() {
    this.sound.stopAll();
    this.scene.start('Title', { selected: this.index });
  }
}
