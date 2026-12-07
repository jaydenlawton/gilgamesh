/**
 * Phaser glue for the painted art: cast textures and animations, an Actor that drives a sprite
 * from a physics body, world building (parallax layers, ground, ravines, light pools, effects)
 * and the per-episode colour grade.
 */
import Phaser from 'phaser';
import { Pix, mix, type Color } from './pix';
import { R, INK } from './palette';
import { SPECS, paintSheet, paintBust, ANIMS, ANIM_ORDER, FW, FH, FX, FY } from './cast';
import * as C from './creatures';
import { ground as paintGround, glow, loaf as paintLoaf } from './scenery';
import type { World } from './worlds';
import fxManifest from './fx-manifest.json';

export const SCALE = 2;
type FxMeta = { w: number; h: number; frames: number; fps: number; loop: boolean; pivot: number[] };
const FXM = fxManifest as Record<string, FxMeta>;

function addSheet(scene: Phaser.Scene, key: string, pix: Pix, fw: number, fh: number) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.addCanvas(key, pix.toCanvas())!;
  const n = Math.floor(pix.w / fw);
  for (let i = 0; i < n; i++) tex.add(i, 0, i * fw, 0, fw, fh);
}
export function addImage(scene: Phaser.Scene, key: string, pix: Pix) {
  if (!scene.textures.exists(key)) scene.textures.addCanvas(key, pix.toCanvas());
  return key;
}

// ---------------------------------------------------------------- cast
export type CastName = keyof typeof SPECS;
export function ensureCast(scene: Phaser.Scene, names: string[]) {
  for (const name of names) {
    const key = 'cast-' + name;
    if (scene.textures.exists(key)) continue;
    const { sheet, index } = paintSheet(SPECS[name]);
    addSheet(scene, key, sheet, FW, FH);
    for (const anim of ANIM_ORDER) {
      const a = ANIMS[anim], k = `${name}-${anim}`;
      if (scene.anims.exists(k)) continue;
      scene.anims.create({ key: k, frames: scene.anims.generateFrameNumbers(key, { start: index[anim], end: index[anim] + a.frames - 1 }), frameRate: a.rate, repeat: a.loop ? -1 : 0 });
    }
  }
}
const CREATURES: Record<string, () => ReturnType<typeof C.humbabaSheet>> = {
  humbaba: C.humbabaSheet, bull: C.bullSheet, scorpion: C.scorpionSheet, serpent: C.serpentSheet, gazelle: C.gazelleSheet, sheep: C.sheepSheet,
};
const RATES: Record<string, number> = { idle: 3, walk: 12, run: 12, slither: 8 };
export function ensureCreature(scene: Phaser.Scene, name: string) {
  const key = 'beast-' + name;
  if (scene.textures.exists(key)) return key;
  const s = CREATURES[name]();
  addSheet(scene, key, s.sheet, s.w, s.h);
  for (const [anim, start] of Object.entries(s.index)) {
    const n = s.counts[anim];
    scene.anims.create({ key: `${name}-${anim}`, frames: scene.anims.generateFrameNumbers(key, { start, end: start + n - 1 }), frameRate: RATES[anim] ?? 6, repeat: n > 1 ? -1 : 0 });
  }
  return key;
}
export function creature(scene: Phaser.Scene, name: string, x: number, y: number, anim = 'idle') {
  ensureCreature(scene, name);
  const s = scene.add.sprite(x, y, 'beast-' + name).setOrigin(0.5, 1).setScale(SCALE);
  s.play(`${name}-${anim}`);
  return s;
}

/** A character sprite with the old rig's update signature: physics stays separate from art. */
export class Actor {
  sprite: Phaser.GameObjects.Sprite;
  override?: string;
  constructor(private scene: Phaser.Scene, public name: string, x = 0, footY = 465) {
    ensureCast(scene, [name]);
    this.sprite = scene.add.sprite(x, footY, 'cast-' + name, 0).setOrigin(FX / FW, (FY + 1) / FH).setScale(SCALE).setDepth(12);
    this.play('idle');
  }
  get root() { return this.sprite; }
  setCharacter(name: string) {
    ensureCast(this.scene, [name]);
    this.name = name;
    this.sprite.setTexture('cast-' + name, 0);
    const cur = this.sprite.anims.currentAnim?.key.split('-').pop() ?? 'idle';
    this.play(cur, true);
  }
  play(anim: string, force = false) {
    const k = `${this.name}-${anim}`;
    if (!force && this.sprite.anims.currentAnim?.key === k && this.sprite.anims.isPlaying) return this;
    this.sprite.play(k, !force);
    return this;
  }
  /** Hold an animation (sit, lie, talk…) until released with hold(undefined). */
  hold(anim?: string) { this.override = anim; if (anim) this.play(anim); return this; }
  face(dir: number) { this.sprite.setFlipX(dir < 0); return this; }
  update(x: number, footY: number, vx: number, vy: number, grounded: boolean, t: number, attackAge = 9999, hurtAge = 9999, facing = 1) {
    this.sprite.setPosition(Math.round(x), Math.round(footY));
    this.sprite.setFlipX(facing < 0);
    this.sprite.alpha = hurtAge < 900 ? (Math.floor(t / 80) % 2 ? 0.45 : 1) : 1;
    if (this.override) { this.play(this.override); return; }
    if (attackAge < 300) {
      if (this.sprite.anims.currentAnim?.key !== `${this.name}-attack`) this.play('attack', true);
      this.sprite.anims.pause(); this.sprite.setFrame(this.sprite.anims.currentAnim!.frames[Math.min(4, Math.floor(attackAge / 60))].frame.name);
      return;
    }
    if (this.sprite.anims.isPaused) this.sprite.anims.resume();
    if (hurtAge < 260) this.play('hurt');
    else if (!grounded) this.play(vy < 0 ? 'jump' : 'fall');
    else if (Math.abs(vx) > 20) { this.play('walk'); this.sprite.anims.timeScale = Phaser.Math.Clamp(Math.abs(vx) / 260, 0.5, 1.3); }
    else { this.play('idle'); this.sprite.anims.timeScale = 1; }
  }
  setVisible(v: boolean) { this.sprite.setVisible(v); return this; }
  destroy() { this.sprite.destroy(); }
}

// ---------------------------------------------------------------- dialogue portraits
const portraitCache: Record<string, string> = {};
function pixUrl(p: Pix) {
  const c = p.toCanvas();
  return c.toDataURL();
}
export function portraitUrl(spec: string): string {
  if (portraitCache[spec]) return portraitCache[spec];
  let bust: Pix;
  if (spec === 'humbaba') {
    const s = C.humbabaSheet(), b = new Pix(40, 40);
    for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) { const v = s.sheet.get(31 + x, 12 + y); if (v !== -1) b.set(x, y, v); }
    bust = b;
  } else if (spec === 'scorpion') {
    const s = C.scorpionSheet(), b = new Pix(28, 28);
    for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) { const v = s.sheet.get(28 + x, 2 + y); if (v !== -1) b.set(x, y, v); }
    bust = b;
  } else if (spec === 'narrator') {
    bust = tabletIcon();
  } else bust = paintBust(SPECS[spec]);
  return (portraitCache[spec] = pixUrl(bust));
}
/** A clay tablet with wedges: the narrator's mark. */
function tabletIcon() {
  const p = new Pix(24, 24);
  p.poly([[4, 2], [19, 2], [21, 5], [21, 20], [19, 22], [4, 22], [2, 20], [2, 4]], (x, y) => (x < 5 ? R.mudbrick[5] : x > 18 ? R.mudbrick[3] : R.mudbrick[4]));
  for (let row = 0; row < 5; row++) for (let i = 0; i < 4; i++) {
    const x = 5 + i * 4 + (row % 2), y = 5 + row * 3;
    p.set(x, y, R.mudbrick[1]); p.set(x + 1, y, R.mudbrick[2]); p.set(x, y + 1, R.mudbrick[2]);
  }
  p.outline(INK);
  return p;
}

// ---------------------------------------------------------------- effects
export function preloadFx(scene: Phaser.Scene, names: string[]) {
  for (const n of new Set(names)) {
    const m = FXM[n];
    if (!m || scene.textures.exists('fx-' + n)) continue;
    scene.load.spritesheet('fx-' + n, `fx/${n}.png`, { frameWidth: m.w, frameHeight: m.h });
  }
}
export const fxNames = Object.keys(FXM);
export function fx(scene: Phaser.Scene, name: string, x: number, y: number, o: { scale?: number; depth?: number; alpha?: number; blend?: 'add' | 'normal'; scroll?: number; flip?: boolean; loop?: boolean } = {}) {
  const m = FXM[name];
  if (!m || !scene.textures.exists('fx-' + name)) return undefined;
  const key = 'fx-' + name + (o.loop === false ? '-once' : '');
  if (!scene.anims.exists(key)) scene.anims.create({ key, frames: scene.anims.generateFrameNumbers('fx-' + name), frameRate: m.fps, repeat: (o.loop ?? m.loop) ? -1 : 0 });
  const s = scene.add.sprite(x, y, 'fx-' + name).setOrigin(m.pivot[0] / m.w, m.pivot[1] / m.h).setScale(o.scale ?? SCALE).setDepth(o.depth ?? 20).setAlpha(o.alpha ?? 1);
  if (o.scroll !== undefined) s.setScrollFactor(o.scroll);
  if (o.flip) s.setFlipX(true);
  if (o.blend === 'add') s.setBlendMode(Phaser.BlendModes.ADD);
  s.play(key);
  if (!(o.loop ?? m.loop)) s.once('animationcomplete', () => s.destroy());
  else s.anims.setProgress(Math.random());
  return s;
}

// ---------------------------------------------------------------- world
export type Block = [number, number, number, number];
export type Built = { lights: Phaser.GameObjects.Image[]; grade: Phaser.GameObjects.Rectangle };
export function buildWorld(scene: Phaser.Scene, key: string, w: World, blocks: Block[]): Built {
  for (const l of w.layers) {
    const k = addImage(scene, 'layer-' + l.key, l.pix);
    scene.add.image(l.x, l.y, k).setOrigin(0).setScale(SCALE).setScrollFactor(l.f, l.f === 0 ? 0 : l.f).setDepth(l.depth);
  }
  const style = (x: number) => (typeof w.ground === 'function' ? w.ground(x) : w.ground);
  // ravines under any gap in the walking surface
  const floor = blocks.filter(b => b[1] >= 460).sort((a, b) => a[0] - b[0]);
  for (let i = 0; i + 1 < floor.length; i++) {
    const gx = floor[i][0] + floor[i][2], gw = floor[i + 1][0] - gx;
    if (gw <= 4) continue;
    const p = new Pix(Math.ceil(gw / 2), 60);
    const rock = style(gx) === 'sand' ? R.sand : R.rock;
    p.shade(0, 0, p.w, p.h, (x, y) => {
      const wall = Math.min(x, p.w - 1 - x) < 4 + y * 0.12;
      return wall ? mix(rock[2], INK, y / 70) : mix(rock[1], INK, Math.min(1, 0.3 + y / 40));
    });
    scene.add.image(gx, 465, addImage(scene, `ravine-${key}-${i}`, p)).setOrigin(0).setScale(SCALE).setDepth(2);
  }
  blocks.forEach(([x, y, bw, bh], i) => {
    const g = paintGround(Math.ceil(bw / 2), Math.ceil(bh / 2), style(x + bw / 2), x + y);
    scene.add.image(x, y, addImage(scene, `ground-${key}-${i}`, g)).setOrigin(0).setScale(SCALE).setDepth(3);
  });
  for (const f of w.fx) fx(scene, f.fx, f.x, f.y, { scale: f.scale ?? SCALE, depth: f.depth ?? 4, alpha: f.alpha, blend: f.blend, scroll: f.scroll, flip: f.flip });
  // colour grade: a multiplied wash over the scene, then light pools added on top
  const cam = scene.cameras.main;
  const wash = mix(0xffffff, w.grade.tint, w.grade.amount * 2.2);
  // Canvas can map unsupported multiply blending to source-over, which would hide the world.
  const webgl = scene.renderer.type === Phaser.WEBGL;
  const grade = scene.add.rectangle(0, 0, 960, 540, webgl ? wash : w.grade.tint, webgl ? 1 : w.grade.amount)
    .setOrigin(0).setScrollFactor(0).setDepth(15);
  if (webgl) grade.setBlendMode(Phaser.BlendModes.MULTIPLY);
  const lights = w.lights.map((l, i) => {
    const r = Math.round(l.r / 2);
    const img = scene.add.image(l.x, l.y, addImage(scene, `glow-${r}-${l.color}`, glow(r, l.color, 1.6))).setScale(SCALE).setDepth(16).setBlendMode(Phaser.BlendModes.ADD).setAlpha(l.k);
    if (l.flicker) scene.tweens.add({ targets: img, alpha: { from: l.k * 0.8, to: l.k * 1.1 }, scale: { from: SCALE * 0.97, to: SCALE * 1.03 }, duration: 180 + i * 37, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    return img;
  });
  if (scene.renderer.type === Phaser.WEBGL && cam.postFX) {
    cam.postFX.clear();
    const cm = cam.postFX.addColorMatrix();
    if (w.grade.saturation) cm.saturate(w.grade.saturation - 1, true);
    if (w.grade.contrast) cm.contrast(w.grade.contrast - 1, true);
    if (w.grade.brightness) cm.brightness(w.grade.brightness, true);
    cam.postFX.addVignette(0.5, 0.5, 0.92 - w.grade.vignette * 0.3, w.grade.vignette * 0.6);
  }
  return { lights, grade };
}

// ---------------------------------------------------------------- props as textures
export function loafTexture(scene: Phaser.Scene, stage: number) {
  const p = new Pix(16, 8); paintLoaf(p, 8, 8, stage);
  return addImage(scene, 'loaf-' + stage, p);
}
/** The plant of rejuvenation: "like a boxthorn, its thorns will prick your hands". */
export function plantTexture(scene: Phaser.Scene) {
  const p = new Pix(20, 22);
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.35;
    for (let t = 0; t < 14 + (i % 2) * 4; t++) {
      const x = 10 + Math.cos(a) * t * 0.6, y = 21 + Math.sin(a) * t;
      p.set(x, y, t % 4 === 3 ? R.scale[5] : R.scale[2 + (i % 2)]);
      if (t % 3 === 1) p.set(x + (i < 3 ? -1 : 1), y, R.linen[4]); // thorns
    }
  }
  p.disc(10, 5, 2, R.gold[5]); p.set(6, 8, R.carnelian[5]); p.set(14, 7, R.carnelian[5]);
  p.outline(INK);
  return addImage(scene, 'plant', p);
}
export function boatTexture(scene: Phaser.Scene) {
  const p = new Pix(52, 16);
  for (let i = -24; i <= 24; i++) {
    const lift = Math.pow(Math.abs(i) / 24, 3) * 10;
    for (let y = Math.round(10 - lift); y <= 13; y++) p.set(26 + i, y, Math.abs(i) > 20 ? R.reed[4] : (i % 4 === 0 ? R.reed[1] : y === 10 ? R.reed[4] : R.reed[3]));
  }
  p.outline(INK);
  return addImage(scene, 'boat', p);
}
export function crackTexture(scene: Phaser.Scene) {
  const p = new Pix(40, 10);
  for (let x = 0; x < 40; x++) { const d = Math.round(Math.sin(x * 0.7) * 1.5 + 4); for (let y = 0; y < d; y++) p.set(x, y, y > d - 2 ? R.kilnbrick[1] : INK); }
  return addImage(scene, 'crack', p);
}
export { FW, FH, FX, FY };
export const tint = (c: Color) => c;
