import Phaser from "phaser";
import { Narrative } from "./narrative";
import { Soundscape } from "./audio";
import "./style.css";
const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const sound = new Soundscape();
const SAVE = "gilgamesh.cedar.v1";
type Progress = {
  checkpoint: "entry" | "bridge" | "arena" | "complete";
  response: string;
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
    localStorage.setItem(SAVE, JSON.stringify(p));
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
    this.load.json("map", "maps/cedar.json");
    this.load.json("story", "cedar.json");
  }
  create() {
    world = this;
    this.drawWorld();
    this.createTextures();
    this.physics.world.setBounds(0, 0, 3840, 650);
    this.terrain = this.physics.add.staticGroup();
    const map = this.cache.json.get("map");
    for (const r of map.layers[0].objects) {
      if (r.type === "bridge") continue;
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
      this.add
        .rectangle(r.x + r.width / 2, r.y + 3, r.width, 6, 0x87946a)
        .setDepth(4);
      for (let x = r.x + 15; x < r.x + r.width; x += 35)
        this.add
          .line(0, 0, x, r.y + 12, x + 15, r.y + 32, 0x43513a, 0.5)
          .setOrigin(0)
          .setDepth(4);
    }
    this.player = this.physics.add
      .sprite(120, 400, "hero")
      .setDepth(10)
      .setCollideWorldBounds(true);
    this.player.body!.setSize(22, 52);
    this.player.body!.setOffset(17, 8);
    this.player.setMaxVelocity(330, 800);
    this.physics.add.collider(this.player, this.terrain);
    this.companion = this.figure(70, 435, false).setDepth(9);
    this.boss = this.guardian(3440, 465).setDepth(8);
    this.cameras.main.setBounds(0, 0, 3840, 540);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08, -220, 0);
    this.keys = this.input.keyboard!.addKeys(
      "A,D,W,SPACE,E,X,J,ESC,LEFT,RIGHT,UP",
    ) as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.addCapture(["SPACE", "UP", "LEFT", "RIGHT"]);
    this.narrative = new Narrative(this.cache.json.get("story"), () => {
      this.physics.resume();
      this.callback();
    });
    this.banner = this.add
      .text(480, 115, "", {
        fontFamily: "Georgia",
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
    $("#restart").onclick = () => location.reload();
    $("#reflect").onclick = () => this.journal();
    window.addEventListener("blur", () => {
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
    });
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
    const c = this.add.container(x, y),
      g = this.add.graphics();
    g.fillStyle(0x334b3d);
    g.fillTriangle(-62, -15, 0, -210, 68, -15);
    g.fillStyle(0x64734f);
    g.fillRoundedRect(-43, -145, 86, 115, 15);
    g.fillStyle(0x9b9b67);
    g.fillEllipse(0, -150, 100, 85);
    g.fillStyle(0x24382e);
    g.fillTriangle(-47, -160, -65, -215, -12, -180);
    g.fillTriangle(47, -160, 65, -215, 12, -180);
    g.fillStyle(0x263d32);
    g.fillRect(-23, -154, 15, 8);
    g.fillRect(10, -154, 15, 8);
    g.fillStyle(0xf5d28a);
    g.fillRect(-21, -153, 9, 4);
    g.fillRect(12, -153, 9, 4);
    g.lineStyle(4, 0x374b37);
    for (let i = -30; i <= 30; i += 12) g.lineBetween(i, -130, i * 0.7, -95);
    g.fillStyle(0x4a5b3f);
    g.fillRect(-55, -85, 20, 78);
    g.fillRect(35, -85, 20, 78);
    g.fillStyle(0x78825a);
    g.fillCircle(-58, -82, 23);
    g.fillCircle(58, -82, 23);
    c.add(g);
    return c;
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
    for (let x = 30; x < 3840; x += rand.between(50, 100)) {
      if (x > 825 && x < 1180) continue;
      const g = this.add.graphics().setDepth(5);
      g.lineStyle(2, 0x6f845b, 0.7);
      for (let j = 0; j < 5; j++)
        g.lineBetween(x, 465, x - 20 + j * 10, 440 - rand.between(0, 15));
    }
    this.add
      .text(180, 330, "THE CEDAR FOREST", {
        fontFamily: "Georgia",
        fontSize: "15px",
        color: "#acb99b",
        letterSpacing: 4,
      })
      .setAlpha(0.7);
    this.add
      .text(930, 518, "THE RAVINE", {
        fontFamily: "Georgia",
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
    if (s?.checkpoint === "complete") {
      this.showEnd(s.response);
      return;
    }
    if (s?.checkpoint === "bridge" || s?.checkpoint === "arena") {
      this.openBridge();
      this.phase = "crossed";
      this.checkpoint = 1250;
      this.player.setPosition(1250, 400);
      if (s.checkpoint === "arena") {
        this.phase = "battle";
        this.checkpoint = 3050;
        this.player.setPosition(3050, 400);
        this.bossTimer = this.time.now + 1600;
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
    this.player.setVelocity(0);
    this.physics.pause();
    this.narrative.start(knot);
    $("#prompt").textContent = "";
  }
  openBridge() {
    if (this.bridge) return;
    this.bridge = this.add.rectangle(1000, 475, 300, 20, 0x8b7953).setDepth(5);
    this.terrain.add(this.bridge);
    for (let x = 855; x < 1150; x += 25)
      this.add.rectangle(x, 462, 19, 7, 0xb6a173).setDepth(6);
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
      `<span class="eyebrow">FIELD NOTES / TABLET V</span><h2>What does victory cost?</h2><h3>Friendship as strength—and pressure</h3><p>The crossing makes companionship useful before the confrontation. Enkidu supports Gilgamesh, but his urging during the plea complicates the idea that friendship always makes us better.</p><h3>A guardian with a voice</h3><p>Humbaba first appears as an obstacle. When combat stops and he speaks, the player must encounter him as someone whose death requires justification.</p><h3>Fame, fear, and the forest</h3><p>Gilgamesh seeks a lasting name. The forest survives the encounter as a damaged place, making the cost of that ambition visible through silence and changed atmosphere.</p><h3>About this adaptation</h3><p>All dialogue here is original paraphrase, not quotation. The bridge, shockwave combat, and reflection choices are invented mechanics. Humbaba's death remains fixed; choices change how the player interprets it. Consult Tablet V in your assigned translation for the journey, confrontation, plea, Enkidu's urging, and felling of cedars. Exact page/line references must be added for your edition.</p><p>Controls: A/D or arrows to move; Space/↑ to jump; E to interact; X to strike during recovery; J for notes; Escape to pause. Falling restarts at the checkpoint.</p>`;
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
    this.wave?.destroy();
    this.wave = undefined;
    if (this.phase === "battle") {
      this.bossHealth = 3;
      this.bossState = "idle";
      this.bossTimer = this.time.now + 2000;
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
      Math.abs(this.player.x - this.boss.x) < 140
    ) {
      this.bossHealth--;
      this.bossState = "idle";
      this.bossTimer = this.time.now + 1400;
      this.boss.setAlpha(0.5);
      this.time.delayedCall(200, () => this.boss.setAlpha(1));
      this.cameras.main.shake(120, 0.004);
      if (this.bossHealth <= 0) {
        this.phase = "plea";
        this.wave?.destroy();
        this.wave = undefined;
        this.banner.setText("");
        this.talk("plea", () => {
          this.boss.setAlpha(0.22);
          this.cameras.main.flash(700, 171, 157, 110);
          sound.note(65);
          this.talk("aftermath", () =>
            this.showEnd(
              String(this.narrative.story.variablesState["response"]),
            ),
          );
        });
      }
    }
  }
  showEnd(response: string) {
    this.complete = true;
    this.physics.pause();
    save({ checkpoint: "complete", response });
    $("#ending").hidden = false;
    $("#ending-text").textContent =
      {
        listened:
          "You listened. The plea did not change the outcome, but it changed what victory could mean. A guardian had a voice before he became a trophy.",
        friend:
          "You turned to your friend. The bond that carried you through fear also carried you toward violence. Loyalty and wisdom are not always the same.",
        fame: "You thought of your name. It will endure—but remembrance cannot separate the achievement from its cost.",
      }[response] ||
      "The deed is accomplished. The silence asks what the heroes have won, and what they have destroyed.";
    this.objective("Episode complete · the forest remembers");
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
      this.bossTimer += delta;
      return;
    }
    const body = this.player.body as Phaser.Physics.Arcade.Body;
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
          this.openBridge();
          this.phase = "crossed";
          this.objective("Cross together · approach the guardian");
          save({ checkpoint: "bridge", response: "" });
        });
    }
    if (this.phase === "crossed" && this.player.x > 1200)
      this.checkpoint = 1250;
    if (this.phase === "crossed" && this.player.x > 2650) {
      $("#prompt").textContent = "E · Speak with Enkidu";
      if (interact)
        this.talk("warning", () => {
          this.phase = "battle";
          this.checkpoint = 3050;
          this.player.setPosition(3050, 410);
          this.cameras.main.stopFollow();
          this.cameras.main.pan(3360, 270, 600, "Sine.easeInOut");
          this.bossTimer = time + 2000;
          this.objective("Jump the shockwave · X when the guardian rests");
          save({ checkpoint: "arena", response: "" });
        });
    }
    if (this.phase === "battle") {
      if (this.player.x < 2955) this.player.x = 2955;
      if (this.player.x > 3370) this.player.x = 3370;
      if (time > this.bossTimer) {
        if (this.bossState === "idle") {
          this.bossState = "warn";
          this.bossTimer = time + 1000;
          this.banner.setText("The earth trembles. Prepare to jump.");
        } else if (this.bossState === "warn") {
          this.bossState = "wave";
          this.bossTimer = time + 1100;
          this.banner.setText("Jump!");
          this.waveX = 3390;
          this.wave = this.add
            .rectangle(this.waveX, 445, 35, 38, 0xd5ba7f, 0.9)
            .setDepth(11);
          this.cameras.main.shake(180, 0.004);
          sound.note(80);
        } else if (this.bossState === "wave") {
          this.bossState = "rest";
          this.bossTimer = time + 2500;
          this.banner.setText("His strength is spent. Move close · X");
        } else {
          this.bossState = "idle";
          this.bossTimer = time + 1100;
          this.banner.setText("");
        }
      }
      if (this.wave) {
        this.waveX -= delta * 0.48;
        this.wave.x = this.waveX;
        if (Math.abs(this.player.x - this.waveX) < 32 && this.player.y > 395)
          this.damage();
        if (this.waveX < 2920) {
          this.wave.destroy();
          this.wave = undefined;
        }
      }
      this.boss.setScale(
        1 + Math.sin(time * 0.002) * 0.012,
        1 + Math.sin(time * 0.002) * 0.012,
      );
    }
  }
}
document.querySelectorAll<HTMLButtonElement>("[data-key]").forEach((b) => {
  const k = b.dataset.key as keyof typeof touch;
  b.onpointerdown = (e) => {
    e.preventDefault();
    touch[k] = true;
    b.setPointerCapture(e.pointerId);
  };
  b.onpointerup = () => (touch[k] = false);
  b.onpointercancel = () => (touch[k] = false);
});
new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: 960,
  height: 540,
  backgroundColor: "#183135",
  antialias: true,
  physics: {
    default: "arcade",
    arcade: { gravity: { x: 0, y: 1400 }, debug: false },
  },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: Forest,
});
// Development-only inspection hook, excluded from production builds.
if (import.meta.env.DEV)
  (window as unknown as { cedar: () => Forest }).cedar = () => world;
