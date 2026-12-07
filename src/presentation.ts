import Phaser from "phaser";
import { cast, allCast, parts, paintPixels, pixelSize, type PixelArt } from "./characters";

function sprite(scene: Phaser.Scene, key: string, art: PixelArt, x = 0, y = 0) {
  if (!scene.textures.exists(key)) {
    const { width, height } = pixelSize(art);
    const texture = scene.textures.createCanvas(key, width, height)!;
    paintPixels(texture.context, art);
    texture.refresh();
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
  return scene.add.image(x, y, key);
}

/** Short, large-headed, original platformer characters. Art never changes collision bounds. */
export class HeroRig {
  root: Phaser.GameObjects.Container;
  torso: Phaser.GameObjects.Container;
  leftLeg: Phaser.GameObjects.Image;
  rightLeg: Phaser.GameObjects.Image;
  arm: Phaser.GameObjects.Container;
  cape: Phaser.GameObjects.Image;
  constructor(scene: Phaser.Scene, royal = true, identity?: string) {
    this.root = scene.add.container(0, 0).setDepth(12);
    this.leftLeg = sprite(scene, "cast-boot", parts.boot, -6, -14).setOrigin(0.5, 0).setScale(2);
    this.rightLeg = sprite(scene, "cast-boot", parts.boot, 6, -14).setOrigin(0.5, 0).setScale(2);
    this.cape = sprite(scene, "cast-cape", parts.cape, -12, -36).setOrigin(0.5, 0).setScale(2).setVisible(royal);
    this.torso = scene.add.container(0, -14);
    const body = sprite(scene, royal ? "cast-royal-body" : "cast-wild-body", royal ? parts.royalBody : parts.wildBody)
      .setOrigin(0.5, 1).setScale(2);
    const head = sprite(scene, identity ? `cast-npc-${identity}` : royal ? "cast-gilgamesh" : "cast-enkidu", identity && allCast[identity] ? allCast[identity] : royal ? cast.GILGAMESH : cast.ENKIDU, 0, -17)
      .setOrigin(0.5, 1).setScale(2.5);
    this.arm = scene.add.container(12, -17);
    this.arm.add([
      sprite(scene, "cast-hand", parts.hand, 0, 4).setOrigin(0.5, 0).setScale(2),
      sprite(scene, "cast-axe", parts.axe, 4, 7).setOrigin(0.5, 0.2).setScale(2),
    ]);
    this.torso.add([body, head, this.arm]);
    this.root.add([this.cape, this.leftLeg, this.rightLeg, this.torso]);
  }
  update(x: number, footY: number, vx: number, vy: number, grounded: boolean,
    t: number, attackAge = 9999, hurtAge = 9999, facing = 1) {
    this.root.setPosition(Math.round(x), Math.round(footY)).setScale(facing, this.root.scaleY);
    const walking = grounded && Math.abs(vx) > 15;
    const cycle = Math.sin(t * 0.021);
    const stride = walking ? cycle * 0.55 : 0;
    this.leftLeg.rotation = grounded ? stride : -0.5;
    this.rightLeg.rotation = grounded ? -stride : 0.5;
    this.torso.y = -14 + (walking ? Math.round(Math.abs(cycle) * 2) : Math.round(Math.sin(t * 0.003)));
    this.torso.rotation = Phaser.Math.Clamp(vx / 2400, -0.08, 0.08) * facing;
    this.arm.rotation = attackAge < 300 ? -2.6 + (attackAge / 300) * 3.8 : walking ? -stride * 0.6 : 0.08;
    this.cape.rotation = -0.1 - Math.abs(vx) / 1600;
    this.root.alpha = hurtAge < 1000 ? (Math.floor(t / 70) % 2 ? 0.35 : 1) : 1;
    if (!grounded) this.torso.y -= 2;
  }
}

/** Same small-grid design language as the heroes, enlarged for the guardian. */
export function guardianRig(scene: Phaser.Scene, x: number, y: number) {
  const root = scene.add.container(x, y);
  root.add([
    sprite(scene, "cast-boot", parts.boot, -28, 0).setOrigin(0.5, 1).setScale(5, 4),
    sprite(scene, "cast-boot", parts.boot, 28, 0).setOrigin(0.5, 1).setScale(5, 4),
    sprite(scene, "cast-guardian-body", parts.guardianBody, 0, -21).setOrigin(0.5, 1).setScale(6),
    sprite(scene, "cast-humbaba", cast.HUMBABA, 0, -65).setOrigin(0.5, 1).setScale(6),
  ]);
  for (const side of [-1, 1]) {
    const arm = scene.add.container(side * 48, -85).setName(side < 0 ? "leftArm" : "rightArm");
    arm.add([
      sprite(scene, "cast-branch", parts.branch).setOrigin(0.5, 0).setScale(3, 4),
      sprite(scene, "cast-fist", parts.fist, 0, 38).setOrigin(0.5, 0.5).setScale(4),
    ]);
    root.add(arm);
  }
  return root;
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
