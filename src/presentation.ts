import Phaser from "phaser";
/** Articulated original art. Render independently from the Arcade collision body. */
export class HeroRig {
  root: Phaser.GameObjects.Container;
  torso: Phaser.GameObjects.Container;
  leftLeg: Phaser.GameObjects.Rectangle;
  rightLeg: Phaser.GameObjects.Rectangle;
  arm: Phaser.GameObjects.Container;
  cape: Phaser.GameObjects.Triangle;
  lastX = 0;
  constructor(
    private scene: Phaser.Scene,
    royal = true,
  ) {
    this.root = scene.add.container(0, 0).setDepth(12);
    this.torso = scene.add.container(0, -31);
    this.leftLeg = scene.add
      .rectangle(-7, -18, 8, 23, 0x26332d)
      .setOrigin(0.5, 0);
    this.rightLeg = scene.add
      .rectangle(7, -18, 8, 23, 0x26332d)
      .setOrigin(0.5, 0);
    this.cape = scene.add
      .triangle(-6, -25, 0, 0, 25, 0, 0, 37, royal ? 0x994f43 : 0x4f705d)
      .setOrigin(0.5, 0);
    const body = scene.add
      .rectangle(0, 0, 28, 28, royal ? 0xb89350 : 0x6c7850)
      .setOrigin(0.5, 0);
    const head = scene.add.circle(0, -12, 10, 0xc4a476),
      hair = scene.add.rectangle(-1, -19, 20, 8, 0x2c3028),
      beard = scene.add.rectangle(2, -4, 14, 8, 0x303428),
      eye = scene.add.rectangle(6, -12, 3, 2, 0xf5e4b5);
    this.arm = scene.add.container(10, 3);
    this.arm.add(scene.add.rectangle(0, 0, 7, 24, 0xc6a16d).setOrigin(0.5, 0));
    const axe = scene.add.graphics();
    axe.lineStyle(3, 0x857b5a);
    axe.lineBetween(2, 17, 8, 42);
    axe.fillStyle(0xd7d6ad);
    axe.fillTriangle(7, 27, 24, 25, 11, 39);
    this.arm.add(axe);
    this.torso.add([body, head, hair, beard, eye, this.arm]);
    // Stepped curls, banded beard and woven cloth: original small-scale designs.
    const details = scene.add.graphics();
    details.fillStyle(0x252a23);
    for (let y = -22; y < (royal ? -14 : 9); y += 4)
      details.fillRect(-13 - (y % 3), y, royal ? 7 : 9, 4);
    for (let y = -6; y < (royal ? 6 : 2); y += 3)
      details.fillRect(-5, y, 13 - Math.max(y, 0), 2);
    details.fillStyle(royal ? 0xe5bf65 : 0xa79c70);
    for (let x = -12; x < 13; x += 6) details.fillRect(x, 22, 3, 5);
    details.fillRect(-14, 17, 28, 3);
    this.torso.add(details);
    if (royal) {
      this.torso.add(scene.add.rectangle(0, -20, 24, 4, 0xe5bf65));
      this.torso.add(scene.add.rectangle(4, -20, 4, 4, 0x437784));
      this.torso.add(scene.add.rectangle(-7, 7, 5, 19, 0x994f43));
    }
    this.root.add([this.leftLeg, this.rightLeg, this.cape, this.torso]);
  }
  update(
    x: number,
    footY: number,
    vx: number,
    vy: number,
    grounded: boolean,
    t: number,
    attackAge = 9999,
    hurtAge = 9999,
    facing = 1,
  ) {
    this.root.setPosition(x, footY).setScale(facing, this.root.scaleY);
    const walking = grounded && Math.abs(vx) > 15,
      cycle = Math.sin(t * 0.021),
      stride = walking ? cycle * 0.7 : 0;
    this.leftLeg.rotation = grounded ? stride : -0.45;
    this.rightLeg.rotation = grounded ? -stride : 0.55;
    this.torso.y =
      -34 + (walking ? Math.abs(cycle) * 3 : Math.sin(t * 0.003) * 1.2);
    this.torso.rotation = Phaser.Math.Clamp(vx / 1600, -0.12, 0.12) * facing;
    this.arm.rotation =
      attackAge < 300
        ? -2.6 + (attackAge / 300) * 3.8
        : walking
          ? -stride * 0.6
          : 0.08;
    this.cape.rotation =
      -0.18 - Math.abs(vx) / 1200 + Math.sin(t * 0.014) * 0.06;
    this.root.alpha = hurtAge < 1000 ? (Math.floor(t / 70) % 2 ? 0.35 : 1) : 1;
    if (!grounded) this.torso.y -= 3;
  }
}
export class Effects {
  constructor(private scene: Phaser.Scene) {}
  burst(x: number, y: number, color: number, count = 12, force = 70) {
    for (let i = 0; i < count; i++) {
      const p = this.scene.add
        .rectangle(
          x,
          y,
          Phaser.Math.Between(2, 5),
          Phaser.Math.Between(2, 6),
          color,
        )
        .setDepth(22);
      const a = Math.random() * Math.PI * 2;
      this.scene.tweens.add({
        targets: p,
        x: x + Math.cos(a) * force,
        y: y + Math.sin(a) * force + 20,
        angle: Phaser.Math.Between(-180, 180),
        alpha: 0,
        duration: Phaser.Math.Between(260, 600),
        onComplete: () => p.destroy(),
      });
    }
  }
  slash(x: number, y: number, facing: number) {
    const g = this.scene.add
      .graphics()
      .setDepth(23)
      .setPosition(x, y)
      .setScale(facing, 1);
    g.lineStyle(5, 0xf1d79a, 0.9);
    g.beginPath();
    g.arc(0, 0, 48, -1.3, 1.1);
    g.strokePath();
    g.lineStyle(2, 0xffffff, 0.7);
    g.beginPath();
    g.arc(0, 0, 54, -1.1, 0.8);
    g.strokePath();
    this.scene.tweens.add({
      targets: g,
      alpha: 0,
      angle: 35,
      duration: 220,
      onComplete: () => g.destroy(),
    });
  }
  wind() {
    for (let i = 0; i < 16; i++) {
      const line = this.scene.add
        .rectangle(2930, 160 + i * 18, 130, 2, 0xe6d8a5, 0.5)
        .setDepth(20);
      this.scene.tweens.add({
        targets: line,
        x: 3550,
        duration: 550,
        delay: i * 22,
        alpha: 0,
        onComplete: () => line.destroy(),
      });
    }
  }
}
