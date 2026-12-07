import Phaser from "phaser";
import { Narrative } from "./narrative";
import { soundscape } from "./audio";
import "./style.css";
import { Chapter } from "./campaign";
import { episodes } from "./episodes";
import { HeroRig, Effects, guardianRig } from "./presentation";
const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const sound = soundscape;
const SAVE = "gilgamesh.cedar.v2";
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
  bossHealth = 6;
  rig!: HeroRig;
  friendRig!: HeroRig;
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
  banner!: Phaser.GameObjects.Text;
  preload() {
    this.load.spritesheet("kenney-world", "art/kenney/pixel-platformer.png", { frameWidth: 18, frameHeight: 18 });
    this.load.json("map", "maps/cedar.json");
    this.load.json("story", "cedar.json");
  }
  create() {
    world = this;
    bindCedarTouch();
    $("#cover").hidden = false;
    $("#cover h1").textContent = "THE CEDAR FOREST";
    $("#cover p").textContent = episodes[3].intro;
    $("#start").textContent = "START EPISODE";
    $("#pause").textContent = "PAUSE";
    $("#sound").textContent = sound.enabled ? "SOUND ON" : "SOUND OFF";
    this.fx = new Effects(this);
    this.drawWorld();
    this.createTextures();
    this.physics.world.setBounds(0, 0, 3840, 650);
    this.terrain = this.physics.add.staticGroup();
    const map = this.cache.json.get("map");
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
          0x233831,
        )
        .setDepth(3);
      this.terrain.add(p);
      // Decorative CC0 tile art is independent from collision rectangles.
      this.add.tileSprite(r.x, r.y, r.width / 2, r.height / 2, "kenney-world", 4)
        .setOrigin(0).setScale(2).setTint(0x8b9c83).setDepth(3);
      this.add.tileSprite(r.x, r.y, r.width / 2, 18, "kenney-world", 2)
        .setOrigin(0).setScale(2).setTint(0xa7b78a).setDepth(4);
      if (r.type === "ground") {
        for (let x = r.x + 45; x < r.x + r.width - 24; x += 95) {
          if (map.layers[0].objects.some((h: {type: string; x: number; width: number}) =>
              h.type === "hazard" && x > h.x - 25 && x < h.x + h.width + 25)) continue;
          const frame = [124, 125, 126, 128][Math.floor(x / 95) % 4];
          this.add.image(x, r.y, "kenney-world", frame).setOrigin(0.5, 1)
            .setScale(2).setTint(0xa7b78a).setDepth(5);
        }
      }
    }
    this.player = this.physics.add
      .sprite(120, 438, "hero")
      .setDepth(10)
      .setCollideWorldBounds(true);
    this.player.body!.setSize(22, 52);
    this.player.body!.setOffset(17, 8);
    this.player.setMaxVelocity(330, 800);
    this.player.setAlpha(0);
    this.rig = new HeroRig(this, true);
    this.friendRig = new HeroRig(this, false);
    this.rig.update(120, 465, 0, 0, true, 0);
    this.friendRig.update(70, 465, 0, 0, true, 0);
    this.physics.add.collider(this.player, this.terrain);
    this.companion = this.add.container(70, 465);
    this.tree = this.add.container(815, 465).setDepth(7);
    this.tree.add([
      this.add.rectangle(0, -65, 23, 130, 0x696345),
      this.add.triangle(0, -130, 0, 0, 100, 0, 50, -180, 0x5d7855),
    ]);
    this.add
      .text(788, 315, "CEDAR", { fontSize: "10px", color: "#d4c38b" })
      .setDepth(7);
    this.support = this.add.circle(3070, 458, 37, 0xd4c57f, 0.15).setDepth(6);
    this.boss = this.guardian(3440, 465).setDepth(8);
    this.cameras.main.setBounds(0, 0, 3840, 540);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08, -220, 0);
    this.keys = this.input.keyboard!.addKeys(
      "A,D,W,SPACE,E,X,J,ESC,LEFT,RIGHT,UP",
    ) as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.addCapture(["SPACE", "UP", "LEFT", "RIGHT"]);
    this.narrative = new Narrative(this.cache.json.get("story"), () => {
      if (!this.paused && !this.modal) this.physics.resume();
      this.callback();
    });
    this.banner = this.add
      .text(480, 115, "", {
        fontFamily: "monospace",
        fontSize: "23px",
        color: "#ead8a1",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(30);
    $("#start").onclick = () => this.begin(false);
    $("#resume").onclick = () => this.begin(true);
    $("#resume").hidden = !readSave();
    $("#journal").onclick = () => this.journal();
    $("#close").onclick = () => this.closeModal();
    $("#pause").onclick = () => this.togglePause();
    $("#sound").onclick = () => {
      const on = sound.toggle();
      $("#sound").textContent = on ? "Sound on" : "Sound off";
      $("#sound").setAttribute("aria-pressed", String(on));
    };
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
    this.events.once("shutdown", () => window.removeEventListener("blur", onBlur));
    this.bossBar = this.add
      .text(480, 78, "", {
        fontSize: "12px",
        color: "#d6c18b",
        letterSpacing: 3,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(30);
    this.objective("Enter the Cedar Forest");
  }
  createTextures() {
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0x24302c);
    g.fillRect(18, 37, 9, 25);
    g.fillRect(31, 37, 9, 25);
    g.fillStyle(0xc7a36c);
    g.fillRect(13, 21, 33, 25);
    g.fillStyle(0x8b4940);
    g.fillTriangle(13, 27, 45, 27, 39, 50);
    g.fillStyle(0xd8ba89);
    g.fillCircle(29, 15, 10);
    g.fillStyle(0x29312a);
    g.fillRect(19, 5, 20, 8);
    g.fillRect(22, 20, 15, 9);
    g.fillStyle(0xdfc578);
    g.fillRect(18, 8, 22, 4);
    g.fillStyle(0xeee0af);
    g.fillRect(34, 15, 3, 2);
    g.generateTexture("hero", 58, 66);
    g.destroy();
  }
  figure(x: number, y: number, royal: boolean) {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(0x1b2927);
    g.fillRect(-12, -18, 9, 18);
    g.fillRect(4, -18, 9, 18);
    g.fillStyle(royal ? 0x944f40 : 0x839175);
    g.fillTriangle(-19, -43, 18, -43, 15, -12);
    g.fillRect(-14, -42, 28, 25);
    g.fillStyle(0xb79565);
    g.fillCircle(0, -52, 10);
    g.fillStyle(0x302d22);
    g.fillCircle(-3, -58, 10);
    g.fillRect(-10, -57, 7, 19);
    g.fillRect(-4, -48, 12, 6);
    g.lineStyle(3, 0x97845b);
    g.lineBetween(20, -42, 20, 0);
    c.add(g);
    return c;
  }
  guardian(x: number, y: number) {
    return guardianRig(this, x, y);
  }
  drawWorld() {
    this.add
      .rectangle(0, 0, 960, 540, 0x183135)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(-10);
    const sky = this.add.graphics().setScrollFactor(0).setDepth(-9);
    for (let i = 0; i < 16; i++) {
      sky.fillStyle(0x536755, 0.035);
      sky.fillRect(0, 150 + i * 22, 960, 22);
    }
    sky.fillStyle(0xe1d3a0, 0.5);
    sky.fillCircle(735, 100, 42);
    sky.fillStyle(0xbac6a6, 0.06);
    sky.fillCircle(735, 100, 84);
    const rand = new Phaser.Math.RandomDataGenerator(["cedar-forest"]);
    for (let layer = 0; layer < 3; layer++) {
      const f = 0.18 + layer * 0.25,
        g = this.add
          .graphics()
          .setScrollFactor(f, 1)
          .setDepth(layer - 3);
      for (let x = -120; x < 3900; x += rand.between(95, 190)) {
        const y = rand.between(395, 485),
          h = rand.between(250, 480),
          w = rand.between(40, 90);
        g.fillStyle([0x254346, 0x294a43, 0x305143][layer], 0.85);
        g.fillRect(x, y - h, w * 0.22, h);
        for (let j = 0; j < 5; j++)
          g.fillTriangle(
            x - w * (1 - j * 0.12),
            y - h * 0.2 - j * h * 0.15,
            x + w * (1 - j * 0.12),
            y - h * 0.2 - j * h * 0.15,
            x,
            y - h * 0.7 - j * h * 0.09,
          );
      }
    }
    const rays = this.add.graphics().setScrollFactor(0.1, 0).setDepth(1);
    rays.fillStyle(0xd9d1a0, 0.035);
    for (let x = 200; x < 1100; x += 220)
      rays.fillTriangle(x, 0, x + 100, 0, x - 180, 500);
    for (let i = 0; i < 70; i++) {
      const x = rand.between(0, 3840),
        y = rand.between(120, 440),
        dot = this.add
          .circle(x, y, rand.realInRange(1, 2.5), 0xddd29b, 0.5)
          .setDepth(6);
      this.tweens.add({
        targets: dot,
        y: y - 25,
        alpha: 0.1,
        duration: rand.between(2000, 5000),
        yoyo: true,
        repeat: -1,
      });
    }
    this.add
      .text(180, 330, "THE CEDAR FOREST", {
        fontFamily: "monospace",
        fontSize: "15px",
        color: "#acb99b",
        letterSpacing: 4,
      })
      .setAlpha(0.7);
    this.add
      .text(930, 518, "THE RAVINE", {
        fontFamily: "monospace",
        fontSize: "11px",
        color: "#6c8984",
        letterSpacing: 3,
      })
      .setOrigin(0.5);
  }
  begin(resume: boolean) {
    $("#cover").hidden = true;
    this.started = true;
    const s = resume ? readSave() : null;
    if (s?.storyState) {
      try {
        this.narrative.story.state.LoadJson(s.storyState);
      } catch {
        /* Incompatible story: resume the spatial checkpoint with default dialogue flags. */
      }
    }
    this.seenForest = s?.seenForest || false;
    this.seenDream = s?.seenDream || false;
    if (s?.checkpoint === "complete") {
      this.showEnd(s.response);
      return;
    }
    if (s?.checkpoint === "bridge" || s?.checkpoint === "arena") {
      this.openBridge(
        Boolean(this.narrative.story.variablesState["wounded_tree"]),
      );
      this.phase = "crossed";
      this.checkpoint = 1250;
      this.player.setPosition(1250, 400);
      if (s.checkpoint === "arena") {
        this.phase = "battle";
        this.checkpoint = 3050;
        this.player.setPosition(3050, 400);
        this.bossTimer = this.playTime + 1600;
        this.cameras.main.stopFollow();
        this.cameras.main.setScroll(2880, 0);
      }
    } else {
      save({ checkpoint: "entry", response: "" });
      this.talk("arrival", () => {});
    }
    this.objective(
      this.phase === "battle"
        ? "Jump the shockwave · X when the guardian rests"
        : "Walk with Enkidu · find a way across",
    );
  }
  talk(knot: string, cb: () => void) {
    this.callback = cb;
    this.player.setVelocity(0).setAccelerationX(0);
    this.physics.pause();
    this.narrative.start(knot);
    $("#prompt").textContent = "";
  }
  openBridge(cut = false) {
    if (this.bridge) return;
    if (cut) {
      this.bridge = this.add
        .rectangle(1000, 475, 300, 20, 0x8b7953)
        .setDepth(5);
      this.terrain.add(this.bridge);
      this.chopped = true;
      this.tweens.add({
        targets: this.tree,
        angle: 85,
        duration: 700,
        ease: "Cubic.easeIn",
        onComplete: () => {
          this.fx.burst(900, 450, 0xb9a06e, 35, 120);
          this.cameras.main.shake(180, 0.004);
        },
      });
    } else {
      // Three separated beams: intentional jump sequence, not a continuous bridge.
      for (const [x, y] of [
        [895, 445],
        [1000, 405],
        [1100, 445],
      ]) {
        const beam = this.add.rectangle(x, y, 66, 16, 0x9c8b60).setDepth(5);
        this.terrain.add(beam);
        this.bridge = beam;
        this.tweens.add({
          targets: beam,
          alpha: 0.65,
          duration: 1000,
          yoyo: true,
          repeat: -1,
        });
      }
    }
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
  }
  journal() {
    this.modal = true;
    this.physics.pause();
    $("#modal").hidden = false;
    $("#modal-content").innerHTML =
      `<span class="eyebrow">CONTROLS & SOURCES</span><h2>Walk. Listen. Answer.</h2><p>A/D or arrows: move. Space/↑: jump. Release early for a short jump. E: interact or call Shamash beside Enkidu's golden light. X: strike. Escape: pause.</p><p>The story's interpretation is carried by conversations and actions during play. No quiz or final essay is required.</p><h3>Quotation labels</h3><p>Quoted lines display their source beneath the dialogue. Other speech is original adaptation. The fame fragments use Sophus Helle's 2021 book translation, verified in his article “Repeating the Unrepeatable,” p. 139 (OB Yale 148–50). The wasteland line uses the modified George/al-Rawi rendering in Helle's “Chronotope of the Threshold,” p. 195 (V 303), not his book wording.</p><p>The entrance and surrender also use your supplied quotations (p. 23, OB Y 142–144, last two lines; p. 49, V 172–173). These carry supplied-reference labels because the edition has not been independently checked. Terrain and plants: Kenney Pixel Platformer 1.2 (CC0). Characters and dialogue badges: original small-grid platformer designs, shared between the animated rigs and interface.</p><p>Your supplied study packets informed the dream exchange, forest ecology, divided divine authority, Enkidu's pressure, and the cedar door. Their page ranges are reading pointers, not quotations.</p>`;
  }

  closeModal() {
    this.modal = false;
    $("#modal").hidden = true;
    if (!this.paused && !this.narrative.active && !this.complete)
      this.physics.resume();
  }
  damage() {
    if (this.time.now - this.lastHit < 1300) return;
    this.lastHit = this.time.now;
    this.health--;
    sound.note(90);
    this.cameras.main.shake(160, 0.006);
    this.fx.burst(this.player.x, this.player.y, 0xdd9b7c, 16);
    this.player.setTint(0xeea68b);
    this.time.delayedCall(300, () => this.player.clearTint());
    $("#health").textContent = Array(this.health).fill("◆").join(" ") || "—";
    if (this.health <= 0) this.respawn();
  }
  respawn() {
    this.health = 3;
    $("#health").textContent = "◆ ◆ ◆";
    this.player.setPosition(this.checkpoint, 380).setVelocity(0);
    this.lastHit = this.time.now;
    this.clearAttacks();
    this.wave?.destroy();
    this.wave = undefined;
    if (this.phase === "battle") {
      this.bossHealth = 6;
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
    sound.note(260);
    this.fx.slash(this.player.x, this.player.y, this.player.flipX ? -1 : 1);
    if (
      this.phase === "cut" &&
      Math.abs(this.player.x - 815) < 100 &&
      !this.player.flipX
    ) {
      this.openBridge(true);
      this.phase = "crossed";
      this.objective("Cross the fallen cedar · listen in the grove");
    }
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
          sound.note(65);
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
      "The cedar door will go to Enlil's sanctuary. The friends return with a victory—and a question neither can answer.";
    this.objective("Episode complete · the forest remembers");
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
    sound.note(80);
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
    const armPose =
      this.bossState === "warn"
        ? 2.2
        : this.bossState === "rest"
          ? 0.4
          : Math.sin(time * 0.003) * 0.12;
    (this.boss.getByName("leftArm") as Phaser.GameObjects.Container).rotation =
      armPose;
    (this.boss.getByName("rightArm") as Phaser.GameObjects.Container).rotation =
      -armPose;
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
          this.bossHealth <= 3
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
        this.bossTimer = time + (this.bossHealth <= 3 ? 2300 : 1300);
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
        if (this.bossHealth <= 3) {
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
        this.boss.setAlpha(0.75);
        this.tweens.add({ targets: this.boss, alpha: 1, duration: 400 });
      };
      if (!this.seenWinds) {
        this.seenWinds = true;
        this.talk("winds", open);
      } else open();
    }
    for (const w of this.waves) {
      w.x -= delta * (this.bossHealth <= 3 ? 0.58 : 0.48);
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
      this.fx.burst(this.player.x, this.player.y + 28, 0xb6b48a, 10, 30);
      this.tweens.add({
        targets: this.rig.root,
        scaleY: 0.84,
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
      sound.note(440);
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
    $("#prompt").textContent = "";
    if (this.phase === "entry" && this.player.x > 650 && this.player.x < 860) {
      $("#prompt").textContent = "E · Ask Enkidu about the crossing";
      if (interact)
        this.talk("bridge", () => {
          if (this.narrative.story.variablesState["wounded_tree"]) {
            this.phase = "cut";
            this.objective("X beside the marked cedar · fell the trunk");
          } else {
            this.openBridge();
            this.phase = "crossed";
            this.objective("Jump the stepping beams · keep moving");
          }
        });
    }

    if (
      this.phase === "crossed" &&
      this.player.x > 1200 &&
      this.checkpoint < 1200
    ) {
      this.checkpoint = 1250;
      save({ checkpoint: "bridge", response: "" });
    }
    if (
      this.phase === "crossed" &&
      this.player.x > 1240 &&
      !this.seenForest &&
      body.blocked.down
    ) {
      this.seenForest = true;
      this.talk("forest", () =>
        this.objective("Cross the broken roots · jump gaps and thorns"),
      );
      return;
    }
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
      $("#prompt").textContent = "E · Confront the guardian";
      if (interact) this.talk("warning", () => this.startBattle());
    }
    if (this.phase === "battle") this.battle(this.playTime, delta, interact);
    if (this.phase === "aftermath") {
      if (this.player.x > 3540) {
        $("#prompt").textContent = "E · The cedar door";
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
  $("#progress").textContent = `${completed.length}/${episodes.length} COMPLETE`;
}
function launchEpisode(index: number) {
  Object.keys(touch).forEach(key => touch[key as keyof typeof touch] = false);
  currentEpisode = index; saveCampaign(); refreshMenu();
  for (const key of ["Cedar", "Chapter"]) {
    if (game.scene.getScene(key)) { game.scene.stop(key); game.scene.remove(key); }
  }
  $("#dialogue").hidden = true; $("#dialogue-dock").classList.remove("speaking");
  $("#stage").classList.remove("cinematic");
  $("#ending").hidden = true; $("#modal").hidden = true; $("#prompt").textContent = "";
  $("#health").textContent = "♥ ♥ ♥";
  $("#chapter-title").textContent = `${String(index + 1).padStart(2, "0")} / TABLET ${episodes[index].tablet}`;
  $("#chapter-theme").textContent = episodes[index].theme;
  $("#idle-title").textContent = episodes[index].title;
  $("#idle-text").textContent = "ARROWS: MOVE / SPACE: JUMP / E: SPEAK / X: STRENGTH";
  document.querySelector<HTMLButtonElement>("#next-episode")!.disabled = index === episodes.length - 1;
  $("#continue-episode").hidden = index === episodes.length - 1;
  if (index === 3) game.scene.add("Cedar", new Forest(), true);
  else game.scene.add("Chapter", new Chapter(), true, { index });
}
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
