import Phaser from "phaser";
import { Narrative, setHeroPortrait } from "./narrative";
import { soundscape } from "./audio";
import "./style.css";
import { Chapter, hearts, sourcesHtml } from "./campaign";
import { episodes } from "./episodes";
import { Effects } from "./presentation";
import { Actor, buildWorld, creature, fx, preloadFx, type Block } from "./art/stage";
import { composeCedar, type World } from "./art/worlds";
import { Banner, hidePrompt, showPrompt, locationCard } from "./ui";
const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const sound = soundscape;
const SAVE = "gilgamesh.cedar.short.v1";
type Progress = {
  checkpoint: "entry" | "bridge" | "arena" | "complete";
  response: string;
  storyState?: string;
  seenForest?: boolean;
  seenDream?: boolean;
};
function readSave(): Progress | null {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE) || "null");
    return s &&
      ["entry", "bridge", "arena", "complete"].includes(s.checkpoint) &&
      typeof s.response === "string"
      ? s
      : null;
  } catch {
    return null;
  }
}
function save(p: Progress) {
  try {
    localStorage.setItem(
      SAVE,
      JSON.stringify({
        ...p,
        storyState: world.narrative.story.state.ToJson(),
        seenForest: world.seenForest,
        seenDream: world.seenDream,
      }),
    );
  } catch {
    /* Storage is optional (private/embedded browsers). */
  }
}
const touch = {
  left: false,
  right: false,
  jump: false,
  interact: false,
  attack: false,
};
let world: Forest;
class Forest extends Phaser.Scene {
  constructor() { super("Cedar"); }
  player!: Phaser.Physics.Arcade.Sprite;
  companion!: Phaser.GameObjects.Container;
  boss!: Phaser.GameObjects.Container;
  terrain!: Phaser.Physics.Arcade.StaticGroup;
  bridge?: Phaser.GameObjects.Rectangle;
  keys!: Record<string, Phaser.Input.Keyboard.Key>;
  narrative!: Narrative;
  started = false;
  paused = false;
  modal = false;
  complete = false;
  phase = "entry";
  checkpoint = 120;
  health = 3;
  bossHealth = 3;
  rig!: Actor;
  friendRig!: Actor;
  bossArt!: Phaser.GameObjects.Sprite;
  worldArt!: World;
  lastStep = 0;
  fx!: Effects;
  playTime = 0;
  lastDust = 0;
  wasGrounded = false;
  seenForest = false;
  seenDream = false;
  seenWinds = false;
  chopped = false;
  tree!: Phaser.GameObjects.Container;
  support!: Phaser.GameObjects.Arc;
  hazards: { x: number; width: number }[] = [];
  waves: { shape: Phaser.GameObjects.Container; x: number }[] = [];
  rocks: {
    shape: Phaser.GameObjects.Arc;
    marker: Phaser.GameObjects.Rectangle;
    x: number;
    y: number;
    due: number;
  }[] = [];
  secondWaveAt = 0;
  bossBar!: Phaser.GameObjects.Text;
  fallenCedars: Phaser.GameObjects.Container[] = [];
  lastGround = -9999;
  jumpBuffer = -9999;
  previousJump = false;
  lastHit = -9999;
  lastAttack = -9999;
  bossTimer = 0;
  bossState = "idle";
  wave?: Phaser.GameObjects.Rectangle;
  waveX = 0;
  strike?: Phaser.GameObjects.Arc;
  callback = () => {};
  banner!: Banner;
  preload() {
    this.worldArt = composeCedar();
    preloadFx(this, [...this.worldArt.fx.map(f => f.fx), 'hit-spark', 'heavy-cleave', 'heavy-landing', 'blunt-hit', 'leaf-storm', 'quake', 'blessing']);
    this.load.json("map", "maps/cedar.json");
    this.load.json("story", "cedar.json");
  }
  create() {
    world = this;
    bindCedarTouch();
    $("#cover").hidden = false;
    $("#cover h1").textContent = "The Cedar Forest";
    $("#cover-tablet").textContent = "Tablet II–V";
    $("#cover p").textContent = episodes[3].intro;
    $("#start").textContent = "Begin";
    $("#pause").textContent = "Pause";
    this.fx = new Effects(this);
    this.createTextures();
    this.physics.world.setBounds(2200, 0, 1640, 650);
    this.terrain = this.physics.add.staticGroup();
    const map = this.cache.json.get("map");
    const blocks: Block[] = [];
    for (const r of map.layers[0].objects) {
      if (r.type === "bridge") continue;
      if (r.type === "hazard") {
        this.hazards.push({ x: r.x, width: r.width });
        const g = this.add.graphics().setDepth(6);
        g.fillStyle(0xa08b69);
        for (let x = r.x; x < r.x + r.width; x += 14)
          g.fillTriangle(x, 465, x + 7, 445, x + 14, 465);
        continue;
      }
      const p = this.add
        .rectangle(
          r.x + r.width / 2,
          r.y + r.height / 2,
          r.width,
          r.height,
          0x233831, 0,
        )
        .setDepth(3);
      this.terrain.add(p);
      blocks.push([r.x, r.y, r.width, r.height]);
    }
    buildWorld(this, 'cedar', this.worldArt, blocks);
    this.player = this.physics.add
      .sprite(2250, 438, "hero")
      .setDepth(10)
      .setCollideWorldBounds(true);
    this.player.body!.setSize(22, 52);
    this.player.body!.setOffset(17, 8);
    this.player.setMaxVelocity(330, 800);
    this.player.setAlpha(0);
    this.rig = new Actor(this, "gilgamesh");
    this.friendRig = new Actor(this, "enkidu");
    this.rig.update(2250, 465, 0, 0, true, 0);
    this.friendRig.update(2210, 465, 0, 0, true, 0);
    this.physics.add.collider(this.player, this.terrain);
    this.companion = this.add.container(2210, 465);
    this.support = this.add.circle(3070, 458, 37, 0xd4c57f, 0.15).setDepth(6);
    this.boss = this.add.container(3440, 465).setDepth(8);
    this.bossArt = creature(this, 'humbaba', 0, 0);
    this.boss.add(this.bossArt);
    this.cameras.main.setBounds(2100, 0, 1740, 540).setRoundPixels(true);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08, -220, 0);
    this.keys = this.input.keyboard!.addKeys(
      "A,D,W,SPACE,E,X,J,ESC,LEFT,RIGHT,UP",
    ) as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.addCapture(["SPACE", "UP", "LEFT", "RIGHT"]);
    this.narrative = new Narrative(this.cache.json.get("story"), () => {
      if (!this.paused && !this.modal) this.physics.resume();
      this.callback();
    });
    this.banner = new Banner();
    sound.scene(this.worldArt.music, this.worldArt.ambience);
    $("#start").onclick = () => this.begin(false);
    $("#resume").onclick = () => this.begin(true);
    $("#resume").hidden = !readSave();
    $("#journal").onclick = () => this.journal();
    $("#close").onclick = () => this.closeModal();
    $("#pause").onclick = () => this.togglePause();
    $("#restart").onclick = () => launchEpisode(3);
    $("#reflect").hidden = true;
    const onBlur = () => {
      Object.keys(touch).forEach(
        (k) => (touch[k as keyof typeof touch] = false),
      );
      if (
        this.started &&
        !this.complete &&
        !this.narrative.active &&
        !this.modal &&
        !this.paused
      )
        this.togglePause();
    };
    window.addEventListener("blur", onBlur);
    const speaker = (event: Event) => {
      const who = (event as CustomEvent<string>).detail;
      this.rig.hold(who === 'GILGAMESH' ? 'talk' : 'idle');
      this.friendRig.hold(who === 'ENKIDU' ? 'talk' : 'idle');
    };
    window.addEventListener('gilgamesh-speaker', speaker);
    this.events.once("shutdown", () => {
      window.removeEventListener("blur", onBlur);
      window.removeEventListener('gilgamesh-speaker', speaker);
      hidePrompt(); this.banner.setText('');
    });
    this.bossBar = this.add
      .text(480, 78, "", {
        fontFamily: "Marcellus, Georgia, serif",
        fontSize: "14px",
        color: "#d6c18b",
        letterSpacing: 3,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(30);
    this.objective("Enter the Cedar Forest");
    this.physics.pause();
  }
  createTextures() {
    if (this.textures.exists('hero')) return;
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xffffff); g.fillRect(0, 0, 58, 66);
    g.generateTexture('hero', 58, 66); g.destroy();
  }
  begin(resume: boolean) {
    $("#cover").hidden = true;
    this.started = true;
    this.physics.resume();
    sound.ui("confirm");
    locationCard("The Cedar Forest", "Tablet II–V");
    const s = resume ? readSave() : null;
    if (s?.storyState) {
      try {
        this.narrative.story.state.LoadJson(s.storyState);
      } catch {
        /* Incompatible story: resume the spatial checkpoint with default dialogue flags. */
      }
    }
    this.seenForest = true;
    this.seenDream = s?.seenDream || false;
    this.phase = "crossed";
    this.checkpoint = 2250;
    this.player.setPosition(2250, 410);
    if (s?.checkpoint === "complete") {
      this.showEnd(s.response);
      return;
    }
    if (s?.checkpoint === "arena") {
      this.phase = "battle";
      this.checkpoint = 3050;
      this.player.setPosition(3050, 410);
      this.bossTimer = this.playTime + 1600;
      this.cameras.main.stopFollow();
      this.cameras.main.setScroll(2880, 0);
    } else {
      save({ checkpoint: "entry", response: "" });
      this.talk("arrival", () => {});
    }
    this.objective(this.phase === "battle"
      ? "Jump roots · E beside Enkidu for Shamash · X to strike"
      : "Jump the gap · E to confront Humbaba");
  }

  talk(knot: string, cb: () => void) {
    this.callback = () => { this.rig.hold(undefined); this.friendRig.hold(undefined); cb(); };
    this.player.setVelocity(0).setAccelerationX(0);
    this.physics.pause();
    this.narrative.start(knot);
    hidePrompt();
  }
  objective(s: string) {
    $("#objective").textContent = s;
  }
  togglePause() {
    if (!this.started || this.complete || this.narrative.active || this.modal)
      return;
    this.paused = !this.paused;
    $("#pause").textContent = this.paused ? "Resume" : "Pause";
    this.banner.setText(this.paused ? "Paused · press Escape to return" : "");
    this.paused ? this.physics.pause() : this.physics.resume();
    sound.duck(this.paused);
  }
  journal() {
    this.modal = true;
    this.physics.pause();
    $("#modal").hidden = false;
    $('#modal-content').innerHTML = sourcesHtml() + `<h3>Cedar Forest</h3><p>Jump the root waves. Return to Enkidu’s golden light and press E to call Shamash. Move close and press X while Humbaba is bound by the winds.</p>`;
  }

  closeModal() {
    this.modal = false;
    $("#modal").hidden = true;
    if (this.started && !this.paused && !this.narrative.active && !this.complete)
      this.physics.resume();
  }
  damage() {
    if (this.time.now - this.lastHit < 1300) return;
    this.lastHit = this.time.now;
    this.health--;
    sound.sfx('hurt'); fx(this, 'blunt-hit', this.player.x, this.player.y);
    this.cameras.main.shake(160, 0.006);
    this.fx.burst(this.player.x, this.player.y, 0xdd9b7c, 16);
    this.player.setTint(0xeea68b);
    this.time.delayedCall(300, () => this.player.clearTint());
    hearts(this.health);
    if (this.health <= 0) this.respawn();
  }
  respawn() {
    this.health = 3;
    hearts(3);
    this.player.setPosition(this.checkpoint, 380).setVelocity(0);
    this.lastHit = this.time.now;
    this.clearAttacks();
    this.wave?.destroy();
    this.wave = undefined;
    if (this.phase === "battle") {
      this.bossHealth = 3;
      this.bossState = "idle";
      this.bossTimer = this.playTime + 2000;
      this.banner.setText("Together, try again.");
      this.time.delayedCall(1500, () => {
        if (!this.paused) this.banner.setText("");
      });
    }
  }
  attack() {
    if (this.time.now - this.lastAttack < 450) return;
    this.lastAttack = this.time.now;
    sound.sfx('swing'); fx(this, 'heavy-cleave', this.player.x + (this.player.flipX ? -35 : 35), this.player.y, { flip: this.player.flipX, loop: false });
    this.fx.slash(this.player.x, this.player.y, this.player.flipX ? -1 : 1);
    this.strike?.destroy();
    this.strike = this.add
      .circle(this.player.x + 34, this.player.y, 39, 0xe4c181, 0.25)
      .setDepth(12);
    this.tweens.add({
      targets: this.strike,
      alpha: 0,
      scaleX: 1.5,
      duration: 230,
      onComplete: () => this.strike?.destroy(),
    });
    if (
      this.phase === "battle" &&
      this.bossState === "rest" &&
      Math.abs(this.player.x - this.boss.x) < 140 &&
      !this.player.flipX
    ) {
      this.bossHealth--;
      sound.sfx("hit"); fx(this, "hit-spark", this.boss.x - 40, 380);
      this.fx.burst(this.boss.x - 40, 380, 0xe2cc89, 30, 100);
      this.tweens.add({
        targets: this.boss,
        x: 3455,
        angle: 4,
        duration: 100,
        yoyo: true,
      });
      this.bossState = "idle";
      this.bossTimer = this.playTime + 1400;
      this.boss.setAlpha(0.5);
      this.time.delayedCall(200, () => this.boss.setAlpha(1));
      this.cameras.main.shake(120, 0.004);
      if (this.bossHealth <= 0) {
        this.phase = "plea";
        this.bossArt.play("humbaba-kneel");
        this.clearAttacks();
        this.tweens.killTweensOf(this.boss);
        this.banner.setText("");
        this.bossBar.setText("");
        this.tweens.add({
          targets: this.boss,
          scaleY: 0.72,
          y: 470,
          duration: 650,
        });
        this.talk("plea", () => {
          this.tweens.add({
            targets: this.boss,
            angle: 85,
            alpha: 0.18,
            duration: 800,
          });
          this.fx.burst(3440, 430, 0x879269, 55, 170);
          sound.sfx("tree_fall");
          this.talk("aftermath", () => {
            this.phase = "aftermath";
            this.add.rectangle(3360, 270, 960, 540, 0x4b3828, 0.18).setDepth(2);
            this.fx.burst(3580, 250, 0x9a8055, 45, 170);
            sound.quiet();
            this.objective("Walk to the fallen cedar · E with Enkidu");
            this.support.setVisible(false);
            const stump = this.add.container(3630, 465).setDepth(7);
            stump.add([
              this.add.rectangle(0, -16, 50, 32, 0x756748),
              this.add.ellipse(0, -32, 50, 12, 0xb49a69),
              this.add.rectangle(100, -10, 160, 20, 0x6e6148),
            ]);
          });
        });
      }
    }
  }
  showEnd(response: string) {
    this.complete = true;
    this.physics.pause();
    save({ checkpoint: "complete", response });
    $("#ending").hidden = false;
    $("#ending h2").textContent = "THE FOREST REMEMBERS";
    window.dispatchEvent(new CustomEvent("gilgamesh-complete", { detail: 3 }));
    $("#ending-text").textContent =
      "Gilgamesh and Enkidu leave with Humbaba’s head and cedar timber. Enkidu plans a door for Enlil’s temple.";
    this.objective("Tablet complete · the forest remembers");
    hidePrompt(); this.banner.setText("");
  }
  clearAttacks() {
    this.waves.forEach((w) => w.shape.destroy());
    this.waves = [];
    this.rocks.forEach((r) => {
      r.shape.destroy();
      r.marker.destroy();
    });
    this.rocks = [];
    this.secondWaveAt = 0;
  }
  sendWave() {
    const shape = this.add.container(3390, 465).setDepth(11);
    const roots = this.add.graphics();
    roots.fillStyle(0xcdb077);
    for (let i = 0; i < 4; i++)
      roots.fillTriangle(
        -24 + i * 12,
        0,
        -18 + i * 12,
        -25 - (i % 2) * 15,
        -9 + i * 12,
        0,
      );
    roots.lineStyle(2, 0xf1d99b, 0.6);
    roots.lineBetween(-28, -8, 22, -10);
    shape.add(roots);
    this.waves.push({ shape, x: 3390 });
    this.fx.burst(3390, 455, 0xb8a16e, 18, 60);
    this.cameras.main.shake(120, 0.004);
    sound.sfx("roar_humbaba", { gain: 0.7 });
    fx(this, "quake", 3390, 465);
  }

  markRock(x: number, time: number) {
    const marker = this.add
      .rectangle(x, 462, 66, 6, 0xf1bc6a, 0.8)
      .setDepth(21);
    const shape = this.add.circle(x, 70, 16, 0x8c8660).setDepth(20);
    this.rocks.push({ shape, marker, x, y: 70, due: time + 950 });
  }
  startBattle() {
    this.phase = "battle";
    sound.scene("music_battle", this.worldArt.ambience);
    this.checkpoint = 3050;
    this.player.setPosition(3050, 410);
    this.cameras.main.stopFollow();
    this.cameras.main.pan(3360, 270, 600, "Sine.easeInOut");
    this.bossTimer = this.playTime + 1800;
    this.objective("Dodge · regroup at Enkidu’s light · E for Shamash");
    save({ checkpoint: "arena", response: "" });
  }
  battle(time: number, delta: number, interact: boolean) {
    this.player.x = Phaser.Math.Clamp(this.player.x, 2955, 3370);
    const anim = this.bossState === 'warn' ? 'humbaba-raise' : this.bossState === 'rest' ? 'humbaba-bound' : this.bossState === 'wave' ? 'humbaba-slam' : 'humbaba-idle';
    if (this.bossArt.anims.currentAnim?.key !== anim) this.bossArt.play(anim);
    this.bossBar.setText("HUMBABA  " + "◆ ".repeat(this.bossHealth));
    this.companion.x = 3070;
    this.companion.y = 465;
    this.support.setAlpha(0.15 + Math.sin(time * 0.005) * 0.08);
    if (this.secondWaveAt && time > this.secondWaveAt) {
      this.sendWave();
      this.secondWaveAt = 0;
    }
    if (time > this.bossTimer) {
      if (this.bossState === "idle") {
        this.bossState = "warn";
        this.bossTimer = time + 850;
        this.banner.setText(
          this.bossHealth <= 1
            ? "His arms rise. Two strikes. Watch the ground."
            : "His arms rise. Jump the root wave.",
        );
        this.tweens.add({
          targets: this.boss,
          y: 445,
          scaleX: 1.08,
          scaleY: 1.12,
          duration: 700,
        });
      } else if (this.bossState === "warn") {
        this.bossState = "wave";
        this.bossTimer = time + (this.bossHealth <= 1 ? 2300 : 1300);
        this.banner.setText("Jump!");
        this.sendWave();
        this.tweens.add({
          targets: this.boss,
          y: 465,
          scaleX: 1.15,
          scaleY: 0.9,
          duration: 100,
          yoyo: true,
        });
        if (this.bossHealth <= 1) {
          this.secondWaveAt = time + 950;
          this.markRock(this.player.x, time);
        }
      } else if (this.bossState === "wave") {
        this.bossState = "call";
        this.bossTimer = time + 3200;
        this.banner.setText("Return to Enkidu’s light · E to call the winds");
      } else {
        this.bossState = "idle";
        this.bossTimer = time + 750;
        this.banner.setText("");
      }
    }
    if (
      this.bossState === "call" &&
      interact &&
      Math.abs(this.player.x - 3070) < 100
    ) {
      const open = () => {
        this.bossState = "rest";
        this.bossTimer = this.playTime + 1800;
        this.banner.setText("Shamash binds him · move close and strike X");
        this.fx.wind();
        sound.sfx("wind_gust"); fx(this, "leaf-storm", 3440, 390, { loop: false });
        this.boss.setAlpha(0.75);
        this.tweens.add({ targets: this.boss, alpha: 1, duration: 400 });
      };
      if (!this.seenWinds) {
        this.seenWinds = true;
        this.talk("winds", open);
      } else open();
    }
    for (const w of this.waves) {
      w.x -= delta * (this.bossHealth <= 1 ? 0.58 : 0.48);
      w.shape.x = w.x;
      w.shape.rotation = Math.sin(time * 0.03) * 0.14;
      if (Math.abs(this.player.x - w.x) < 32 && this.player.y > 395)
        this.damage();
    }
    this.waves = this.waves.filter((w) => {
      if (w.x < 2920) {
        w.shape.destroy();
        return false;
      }
      return true;
    });
    for (const r of this.rocks) {
      if (time > r.due) {
        r.y += delta * 0.85;
        r.shape.y = r.y;
        r.shape.rotation += delta * 0.004;
        if (
          Math.abs(this.player.x - r.x) < 30 &&
          Math.abs(this.player.y - r.y) < 42
        )
          this.damage();
      } else r.marker.alpha = 0.4 + Math.sin(time * 0.025) * 0.4;
    }
    this.rocks = this.rocks.filter((r) => {
      if (r.y > 465) {
        this.fx.burst(r.x, 455, 0xb8ad7b, 16);
        r.shape.destroy();
        r.marker.destroy();
        return false;
      }
      return true;
    });
  }
  update(time: number, delta: number) {
    if (!this.player) return;
    if (Phaser.Input.Keyboard.JustDown(this.keys.J)) {
      this.modal ? this.closeModal() : this.journal();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) {
      this.modal ? this.closeModal() : this.togglePause();
    }
    if (
      !this.started ||
      this.paused ||
      this.modal ||
      this.complete ||
      this.narrative.active
    ) {
      this.player.setVelocityX(0);

      return;
    }
    this.playTime += delta;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    this.rig.update(
      this.player.x,
      this.player.y + 27,
      body.velocity.x,
      body.velocity.y,
      body.blocked.down,
      this.playTime,
      this.time.now - this.lastAttack,
      this.time.now - this.lastHit,
      this.player.flipX ? -1 : 1,
    );
    this.friendRig.update(
      this.companion.x,
      this.companion.y,
      body.velocity.x * 0.8,
      0,
      true,
      this.playTime + 200,
      9999,
      9999,
      this.player.flipX ? -1 : 1,
    );
    if (body.blocked.down && !this.wasGrounded) {
      fx(this, "heavy-landing", this.player.x, this.player.y + 28, { loop: false });
      sound.sfx("land");
      this.tweens.add({
        targets: this.rig.root,
        scaleY: 1.68,
        duration: 90,
        yoyo: true,
      });
    }
    if (
      body.blocked.down &&
      Math.abs(body.velocity.x) > 30 &&
      this.playTime - this.lastDust > 130
    ) {
      this.fx.burst(this.player.x, this.player.y + 28, 0x999b73, 3, 16);
      this.lastDust = this.playTime;
      if (this.playTime - this.lastStep > 240) { sound.step("grass"); this.lastStep = this.playTime; }
    }
    this.wasGrounded = body.blocked.down;
    for (const h of this.hazards)
      if (
        this.player.x > h.x - 8 &&
        this.player.x < h.x + h.width + 8 &&
        this.player.y > 410
      )
        this.damage();
    const left = this.keys.A.isDown || this.keys.LEFT.isDown || touch.left,
      right = this.keys.D.isDown || this.keys.RIGHT.isDown || touch.right;
    this.player.setAccelerationX(left ? -1500 : right ? 1500 : 0);
    this.player.setDragX(1700);
    this.player.setFlipX(left ? true : right ? false : this.player.flipX);
    const jump =
      this.keys.SPACE.isDown ||
      this.keys.W.isDown ||
      this.keys.UP.isDown ||
      touch.jump;
    if (body.blocked.down) this.lastGround = time;
    if (jump && !this.previousJump) this.jumpBuffer = time;
    if (time - this.jumpBuffer < 130 && time - this.lastGround < 100) {
      this.player.setVelocityY(-540);
      this.jumpBuffer = -999;
      this.lastGround = -999;
      sound.sfx("jump");
    }
    if (!jump && this.previousJump && body.velocity.y < -220)
      this.player.setVelocityY(-220);
    this.previousJump = jump;
    const interact =
      Phaser.Input.Keyboard.JustDown(this.keys.E) || touch.interact;
    touch.interact = false;
    if (Phaser.Input.Keyboard.JustDown(this.keys.X) || touch.attack) {
      touch.attack = false;
      this.attack();
    }
    if (this.player.y > 570) {
      this.respawn();
      return;
    }
    this.companion.x = Phaser.Math.Linear(
      this.companion.x,
      this.phase === "entry" && this.player.x > 600 ? 770 : this.player.x - 70,
      0.035,
    );
    this.companion.y = body.blocked.down
      ? Math.min(465, this.player.y + 32)
      : 465;
    this.companion.setScale(this.player.flipX ? -0.95 : 0.95, 1);
    hidePrompt();
    if (
      this.phase === "crossed" &&
      this.player.x > 2030 &&
      !this.seenDream &&
      body.blocked.down
    ) {
      this.seenDream = true;
      this.talk("dream", () => {});
      return;
    }
    if (this.phase === "crossed" && this.player.x > 2650) {
      showPrompt("Confront Humbaba", (this.player.x - this.cameras.main.scrollX) / 960, 0.62);
      if (interact) this.talk("warning", () => this.startBattle());
    }
    if (this.phase === "battle") this.battle(this.playTime, delta, interact);
    if (this.phase === "aftermath") {
      if (this.player.x > 3540) {
        showPrompt("The cedar door", (3630 - this.cameras.main.scrollX) / 960, 0.62);
        if (interact)
          this.talk("door", () =>
            this.showEnd(
              String(this.narrative.story.variablesState["response"]),
            ),
          );
      }
    }
  }
}
function bindCedarTouch() {
  document.querySelectorAll<HTMLButtonElement>("[data-key]").forEach((b) => {
    const k = b.dataset.key as keyof typeof touch;
    b.onpointerdown = (e) => { e.preventDefault(); touch[k] = true; b.setPointerCapture(e.pointerId); };
    b.onpointerup = b.onpointercancel = () => (touch[k] = false);
  });
}
const CAMPAIGN_SAVE = "gilgamesh.campaign.v1";
let currentEpisode = 0;
let completed: number[] = [];
try {
  const stored = JSON.parse(localStorage.getItem(CAMPAIGN_SAVE) || "null");
  if (stored) {
    currentEpisode = Number.isInteger(stored.last) && stored.last >= 0 && stored.last < episodes.length ? stored.last : 0;
    completed = Array.isArray(stored.completed) ? stored.completed.filter((n: number) => Number.isInteger(n) && n >= 0 && n < episodes.length) : [];
  }
} catch { /* Playing does not require storage. */ }
let game: Phaser.Game;
const picker = document.querySelector<HTMLSelectElement>("#episode-select")!;
function saveCampaign() {
  try { localStorage.setItem(CAMPAIGN_SAVE, JSON.stringify({ last: currentEpisode, completed })); } catch { /* optional */ }
}
function refreshMenu() {
  picker.replaceChildren(...episodes.map((episode, index) => {
    const option = document.createElement("option"); option.value = String(index);
    option.textContent = `${completed.includes(index) ? "* " : ""}${String(index + 1).padStart(2, "0")} / ${episode.title}`;
    return option;
  }));
  picker.value = String(currentEpisode);
  $("#progress").textContent = `${completed.length}/${episodes.length} complete`;
}
function launchEpisode(index: number) {
  Object.keys(touch).forEach(key => touch[key as keyof typeof touch] = false);
  currentEpisode = index; saveCampaign(); refreshMenu();
  setHeroPortrait(index >= 6 && index <= 8 ? "gilgameshMourning" : "gilgamesh");
  sound.underwater(false); sound.duck(false);
  hidePrompt(); new Banner().setText("").setColor("#f3e6c8");
  $("#location").classList.remove("show");
  for (const key of ["Cedar", "Chapter"]) {
    if (game.scene.getScene(key)) { game.scene.stop(key); game.scene.remove(key); }
  }
  $("#dialogue").hidden = true; $("#dialogue-dock").classList.remove("speaking");
  $("#stage").classList.remove("cinematic");
  $("#ending").hidden = true; $("#modal").hidden = true; $("#prompt").textContent = "";
  hearts(3);
  $("#chapter-title").textContent = `${String(index + 1).padStart(2, "0")} / TABLET ${episodes[index].tablet}`;
  $("#idle-title").textContent = episodes[index].title;
  $("#idle-text").textContent = episodes[index].theme;
  document.querySelector<HTMLButtonElement>("#next-episode")!.disabled = index === episodes.length - 1;
  $("#continue-episode").hidden = index === episodes.length - 1;
  if (index === 3) game.scene.add("Cedar", new Forest(), true);
  else game.scene.add("Chapter", new Chapter(), true, { index });
}
$('#sound').textContent = sound.enabled ? 'Sound on' : 'Sound off';
$('#sound').setAttribute('aria-pressed', String(sound.enabled));
$('#sound').onclick = () => {
  const on = sound.toggle();
  $('#sound').textContent = on ? 'Sound on' : 'Sound off';
  $('#sound').setAttribute('aria-pressed', String(on));
};
picker.onchange = () => launchEpisode(Number(picker.value));
$("#next-episode").onclick = $("#continue-episode").onclick = () => { if (currentEpisode < episodes.length - 1) launchEpisode(currentEpisode + 1); };
window.addEventListener("gilgamesh-complete", (event) => {
  const index = (event as CustomEvent<number>).detail;
  if (!completed.includes(index)) completed.push(index);
  saveCampaign(); refreshMenu();
});
refreshMenu();
new Phaser.Game({
  type: Phaser.AUTO, parent: "game", width: 960, height: 540,
  backgroundColor: "#183135", antialias: false, pixelArt: true, roundPixels: true,
  physics: { default: "arcade", arcade: { gravity: { x: 0, y: 1400 }, debug: false } },
  scale: { mode: Phaser.Scale.NONE }, scene: [],
  callbacks: { postBoot: (booted) => { game = booted; launchEpisode(currentEpisode); } },
});
if (import.meta.env.DEV) (window as unknown as { cedar: () => Forest }).cedar = () => world;
