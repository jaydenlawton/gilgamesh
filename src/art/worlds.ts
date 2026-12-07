/**
 * Episode compositions: which sky, which parallax layers, which props stand where the story's
 * interactions happen, how the scene is lit and graded. World coordinates are game units
 * (2 per art pixel); painters work in art pixels.
 */
import { Pix, fbm, mix, rng, type Color } from './pix';
import { R, INK } from './palette';
import * as S from './scenery';
import type { GroundStyle, Haze } from './scenery';

export const BASE = 233;           // art-pixel row of the walking surface (world y 465)
export type Layer = { key: string; f: number; pix: Pix; x: number; y: number; depth: number; fy?: number };
export type Light = { x: number; y: number; r: number; color: Color; k: number; flicker?: boolean };
export type FxPlace = { fx: string; x: number; y: number; scale?: number; depth?: number; alpha?: number; blend?: 'add' | 'normal'; scroll?: number; flip?: boolean };
export type World = {
  layers: Layer[];
  ground: GroundStyle | ((x: number) => GroundStyle);
  lights: Light[];
  fx: FxPlace[];
  grade: { tint: Color; amount: number; vignette: number; brightness?: number; contrast?: number; saturation?: number };
  ambience: string[];
  music: string;
  front?: Color;                   // colour of foreground silhouettes
  worldHeight?: number;
};

type Ctx = { minX: number; maxX: number; worldW: number; worldH: number; x0: number };
const native = (n: number) => Math.round(n / 2);
function layer(c: Ctx, key: string, f: number, depth: number, paint: (p: Pix, w: number) => void, h = 270): Layer {
  const w = Math.ceil((960 + (c.maxX - c.minX) * f) / 2) + 4;
  const p = new Pix(w, h);
  paint(p, w);
  return { key, f, pix: p, x: c.minX * f, y: 0, depth };
}
function worldLayer(c: Ctx, key: string, paint: (p: Pix) => void, depth = 1): Layer {
  const p = new Pix(native(c.worldW), native(c.worldH));
  paint(p);
  return { key, f: 1, pix: p, x: c.x0, y: 0, depth };
}
const sky = (c: Ctx, key: string, o: S.SkyOpts) => layer({ ...c, maxX: c.minX }, key, 0, -20, p => S.sky(p, o));

// Uruk: houses, the wall and the ziggurat seen from its streets
function urukBackdrop(c: Ctx, k: string, o: { night?: boolean; storm?: boolean; haze: Color; seed: number }): Layer[] {
  const far: Haze = { color: o.haze, t: o.night ? 0.55 : 0.5 }, mid: Haze = { color: o.haze, t: o.night ? 0.35 : 0.28 }, near: Haze = { color: o.haze, t: o.night ? 0.22 : 0.1 };
  const brick = (h: Haze) => R.mudbrick.map(x => S.hz(x, h));
  return [
    layer(c, k + '-far', 0.12, -15, (p, w) => {
      S.ridge(p, 214, 10, 0.02, o.seed, brick({ color: o.haze, t: 0.7 }));
      S.ziggurat(p, Math.round(w * 0.62), 214, 150, 96, brick(far), R.plaster.map(x => S.hz(x, { color: o.haze, t: o.night ? 0.6 : 0.3 })));
      for (let i = 0; i < 9; i++) S.palm(p, 20 + i * 57 + (i % 2) * 13, 216, 22 + (i % 3) * 6, o.seed + i, R.palm, R.bark, far);
    }),
    layer(c, k + '-mid', 0.3, -14, (p, w) => {
      for (let i = 0; i < 12; i++) S.palm(p, 10 + i * 47, 206, 30 + (i % 4) * 7, o.seed * 7 + i, R.palm, R.bark, mid);
      S.cityWall(p, 0, w, 224, 44, brick(mid), o.seed);
    }),
    layer(c, k + '-near', 0.6, -13, (p, w) => {
      const g = rng(o.seed + 40);
      let x = -10;
      while (x < w) {
        const hw = g.int(30, 52), hh = g.int(26, 46);
        S.house(p, x, 236, hw, hh, brick(near), { seed: x + o.seed, lit: o.night && g.next() > 0.3, awning: g.next() > 0.5 ? R.reed.map(v => S.hz(v, near)) : undefined, ladder: g.next() > 0.7, white: g.next() > 0.6 });
        if (g.next() > 0.55) S.palm(p, x + hw + 6, 236, 46 + g.int(0, 14), x, R.palm, R.bark, near);
        x += hw + g.int(6, 26);
      }
    }),
  ];
}

const props = {
  market(p: Pix, x: number) {
    // a reed-shaded stall with jars of oil and baskets of dates and barley
    p.rect(x - 22, BASE - 22, 44, 3, R.reed[3]);
    for (let i = -22; i < 22; i += 3) p.set(x + i, BASE - 20, R.reed[1]);
    p.vline(x - 21, BASE - 20, BASE, R.bark[2]); p.vline(x + 20, BASE - 20, BASE, R.bark[2]);
    p.rect(x - 18, BASE - 9, 36, 3, R.bark[3]);
    S.basket(p, x - 12, BASE - 9, R.carnelian[3]); S.basket(p, x, BASE - 9, R.gold[3]); S.basket(p, x + 12, BASE - 9, R.olive[3]);
    S.jar(p, x - 28, BASE, 14); S.jar(p, x + 28, BASE, 11, R.mudbrick.slice(1));
  },
  shrine(p: Pix, x: number) {
    // a stepped altar with the horned crown of Anu on a pedestal, as on kudurru stones
    for (let s = 0; s < 3; s++) p.rect(x - 22 + s * 5, BASE - 6 - s * 6, 44 - s * 10, 6, R.plaster[3 - s % 2]);
    p.rect(x - 4, BASE - 34, 8, 16, R.plaster[2]);
    p.rect(x - 7, BASE - 36, 14, 2, R.gold[3]);
    for (let t = 0; t < 4; t++) { p.hline(x - 6 + t, x + 5 - t, BASE - 38 - t * 2, R.gold[4 - (t % 2)]); p.set(x - 7 + t, BASE - 39 - t * 2, R.gold[5]); p.set(x + 6 - t, BASE - 39 - t * 2, R.gold[5]); }
    p.outline(INK);
  },
  weddingHouse(p: Pix, x: number) {
    S.house(p, x - 34, BASE, 68, 70, R.plaster, { seed: 77, white: true });
    // a tall doorway hung with palm fronds and garlands
    p.rect(x - 9, BASE - 30, 18, 30, mix(INK, R.carnelian[0], 0.4));
    p.rect(x - 11, BASE - 33, 22, 3, R.bark[3]);
    for (let i = -12; i <= 12; i += 2) { p.set(x + i, BASE - 34 + (i % 4 === 0 ? 1 : 0), R.palm[4]); p.set(x + i, BASE - 35, i % 4 ? R.carnelian[5] : R.gold[5]); }
    for (const sx of [-14, 14]) for (let y = 0; y < 20; y++) p.set(x + sx + Math.round(Math.sin(y * 0.5)), BASE - 33 + y, y % 3 ? R.palm[4] : R.palm[3]);
    S.torchPost(p, x - 22, BASE, 30); S.torchPost(p, x + 22, BASE, 30);
  },
  bed(p: Pix, x: number) {
    p.rect(x - 34, BASE - 12, 68, 4, R.bark[4]);
    p.rect(x - 32, BASE - 15, 64, 3, R.linen[4]);
    p.hline(x - 32, x + 31, BASE - 15, R.linen[5]);
    for (const lx of [-33, 31]) p.rect(x + lx, BASE - 9, 3, 9, R.bark[3]);
    // bull's-foot legs, as on Mesopotamian furniture
    for (const lx of [-33, 31]) p.rect(x + lx - 1, BASE - 2, 5, 2, R.bronze[3]);
    p.outline(INK);
  },
  statue(p: Pix, x: number) {
    // Enkidu's statue: a body of gold and a beard of lapis lazuli (Tablet VIII)
    p.rect(x - 12, BASE - 10, 24, 10, R.plaster[3]); p.hline(x - 12, x + 11, BASE - 10, R.plaster[4]);
    p.rect(x - 5, BASE - 34, 10, 24, R.gold[3]); p.vline(x - 5, BASE - 34, BASE - 11, R.gold[5]); p.vline(x + 4, BASE - 34, BASE - 11, R.gold[1]);
    p.disc(x, BASE - 39, 5, R.gold[4]);
    p.rect(x - 2, BASE - 37, 7, 6, R.lapis[3]); p.set(x, BASE - 34, R.lapis[5]); p.set(x + 2, BASE - 36, R.lapis[5]);
    p.outline(INK);
  },
  gemTree(p: Pix, x: number, seed: number) {
    // "carnelian bore its fruit… lapis lazuli bore foliage" (Tablet IX)
    const g = rng(seed);
    p.line(x, BASE, x + g.int(-3, 3), BASE - 26, R.bark[3], 2);
    for (let b = 0; b < 5; b++) { const bx = x + g.int(-9, 9), by = BASE - 30 + g.int(-6, 4); p.line(x, BASE - 22, bx, by, R.bark[3], 1); p.ellipse(bx, by, g.int(6, 9), g.int(4, 6), (xx, yy) => (fbm(xx * 0.4, yy * 0.4, seed + b) < 0.38 ? -1 : yy < by - 2 ? R.lapis[5] : xx > bx + 2 ? R.lapis[2] : R.lapis[4])); }
    for (let i = 0; i < 9; i++) { const fx = x + g.int(-12, 12), fy = BASE - 32 + g.int(-7, 7); p.set(fx, fy, R.carnelian[5]); p.set(fx + 1, fy, R.carnelian[4]); p.set(fx, fy + 1, R.carnelian[3]); }
    p.outline(INK);
  },
  tavern(p: Pix, x: number) {
    S.house(p, x - 24, BASE, 48, 36, R.mudbrick, { seed: 9, awning: R.reed, white: true });
    S.jar(p, x - 32, BASE, 16); S.jar(p, x - 26, BASE, 12); S.jar(p, x + 30, BASE, 15, R.mudbrick.slice(1));
    // the ale-wife's vat
    p.ellipse(x + 40, BASE - 7, 9, 7, (xx) => (xx < x + 37 ? R.kilnbrick[4] : R.kilnbrick[2]));
    p.ellipse(x + 40, BASE - 13, 8, 2, R.kilnbrick[0]);
    for (let i = 0; i < 16; i++) p.set(x - 22 + i * 3, BASE - 37 - (i % 2), R.olive[4]); // vine on the parapet
  },
  boat(p: Pix, x: number, y: number) {
    // a reed-bound boat with high curved ends
    for (let i = -22; i <= 22; i++) {
      const lift = Math.pow(Math.abs(i) / 22, 3) * 9;
      p.vline(x + i, y - 3 - lift, y + 2, Math.abs(i) > 18 ? R.reed[4] : (i % 4 === 0 ? R.reed[1] : R.reed[3]));
    }
    p.hline(x - 18, x + 18, y + 2, R.reed[1]);
    p.outline(INK);
  },
  mat(p: Pix, x: number) {
    for (let i = -20; i <= 20; i++) { p.set(x + i, BASE - 1, (i % 3) ? R.reed[3] : R.reed[2]); p.set(x + i, BASE - 2, (i % 3) ? R.reed[4] : R.reed[3]); }
  },
  pool(p: Pix, x: number, w: number) {
    p.ellipse(x, BASE + 2, w, 4, (xx, yy) => (yy < BASE + 1 ? R.water[6] : (xx + yy) % 5 === 0 ? R.water[5] : R.water[4]));
    S.reeds(p, x - w - 6, BASE, 8, 16, R.reed, 3); S.reeds(p, x + w - 2, BASE, 8, 14, R.reed, 4);
  },
};

export function composeEpisode(index: number): World {
  const c: Ctx = { minX: 0, maxX: 320, worldW: 1280, worldH: index === 9 ? 650 : 540, x0: 0 };
  const k = `ep${index}`;
  switch (index) {
    case 0: { // Uruk at midday
      const haze = 0xd9cfb4;
      return {
        layers: [
          sky(c, k + '-sky', { stops: [0x3f6fae, 0x6f9cc8, 0xa9c3d2, 0xd9cfb4], sun: { x: 380, y: 38, r: 9, color: 0xfff4d0, glow: 0xfbe6a8 }, clouds: { y: 70, color: [0xb8c4d0, 0xd8dee2, 0xeef0ee, 0xffffff], cover: 0.42, seed: 4 } }),
          ...urukBackdrop(c, k, { haze, seed: 11 }),
          worldLayer(c, k + '-world', p => { props.market(p, 90); props.market(p, 410); S.jar(p, 230, BASE, 13); S.basket(p, 250, BASE, R.gold[3]); props.shrine(p, 500); S.palm(p, 545, BASE, 58, 3); S.palm(p, 30, BASE, 50, 8); }),
        ],
        ground: 'brick', lights: [{ x: 1000, y: 380, r: 90, color: 0xffb050, k: 0.4, flicker: true }],
        fx: [{ fx: 'brazier', x: 1000, y: 392, scale: 1.6, depth: 2 }, { fx: 'bird', x: 300, y: 120, scroll: 0.3, scale: 2 }, { fx: 'bird', x: 760, y: 90, scroll: 0.2, scale: 2, flip: true }],
        grade: { tint: 0xffe0b0, amount: 0.08, vignette: 0.28, brightness: 1.02, saturation: 1.05 },
        ambience: ['amb_city'], music: 'music_uruk', front: 0x3a2522,
      };
    }
    case 1: { // the steppe at dawn: the watering place, then the shepherds' camp
      const haze = 0xe7b48c;
      return {
        layers: [
          sky(c, k + '-sky', { stops: [0x2b3566, 0x5c4f86, 0xb7708a, 0xe89a78, 0xf4c88c], sun: { x: 70, y: 196, r: 13, color: 0xfff0c8, glow: 0xf6b07c }, clouds: { y: 110, color: [0x9a5a78, 0xd58884, 0xf4b496, 0xffe2c0], cover: 0.4, seed: 21 } }),
          layer(c, k + '-far', 0.12, -15, (p, w) => { S.ridge(p, 214, 22, 0.012, 5, R.olive.map(x => S.hz(x, { color: haze, t: 0.65 }))); S.ziggurat(p, w - 60, 212, 40, 26, R.mudbrick.map(x => S.hz(x, { color: haze, t: 0.75 })), R.plaster.map(x => S.hz(x, { color: haze, t: 0.7 }))); }),
          layer(c, k + '-mid', 0.3, -14, (p, w) => { S.ridge(p, 226, 12, 0.03, 9, R.olive.map(x => S.hz(x, { color: haze, t: 0.4 }))); for (let i = 0; i < 10; i++) S.shrub(p, 20 + i * 61, 224, 22, 12, R.olive.map(x => S.hz(x, { color: haze, t: 0.35 })), i); }),
          layer(c, k + '-near', 0.6, -13, (p, w) => { for (let i = 0; i < 9; i++) S.shrub(p, 30 + i * 83, 238, 30, 18, R.olive.map(x => S.hz(x, { color: haze, t: 0.15 })), 50 + i); S.palm(p, 140, 238, 50, 5, R.palm, R.bark, { color: haze, t: 0.15 }); }),
          worldLayer(c, k + '-world', p => { props.pool(p, 245, 34); S.reeds(p, 180, BASE, 14, 22, R.reed, 2); S.mudhif(p, 250, BASE, 48, 30, R.reed); for (let s = 0; s < 3; s++) S.jar(p, 305 + s * 7, BASE, 9); S.rocks(p, 340, BASE, 20, 6, R.rock, 3); S.shrub(p, 480, BASE, 26, 16, R.olive, 7); S.palm(p, 600, BASE, 52, 9); }),
        ],
        ground: x => (x > 620 && x < 780 ? 'rock' : 'earth'),
        lights: [{ x: 600, y: 440, r: 70, color: 0xff9040, k: 0.35, flicker: true }],
        fx: [{ fx: 'campfire', x: 600, y: 466, scale: 1.4, depth: 4 }, { fx: 'butterfly', x: 200, y: 400, scale: 2 }, { fx: 'bird', x: 600, y: 140, scroll: 0.25, scale: 2 }],
        grade: { tint: 0xffc8a0, amount: 0.1, vignette: 0.3, saturation: 1.05 },
        ambience: ['amb_steppe'], music: 'music_wild', front: 0x2e2a1c,
      };
    }
    case 2: { // night in Uruk, the wedding house lit by torches
      const haze = 0x2a3466;
      return {
        layers: [
          sky(c, k + '-sky', { stops: [0x070a1e, 0x0f1638, 0x1c2658, 0x2a3466], stars: 7, moon: { x: 110, y: 50, r: 10 } }),
          ...urukBackdrop(c, k, { night: true, haze, seed: 23 }),
          worldLayer(c, k + '-world', p => { props.weddingHouse(p, 370); S.jar(p, 300, BASE, 12); S.jar(p, 440, BASE, 14); S.palm(p, 470, BASE, 60, 12, R.palm.map(x => mix(x, haze, 0.2)), R.bark); }),
        ],
        ground: 'brick',
        lights: [{ x: 696, y: 382, r: 110, color: 0xff9a40, k: 0.55, flicker: true }, { x: 784, y: 382, r: 110, color: 0xff9a40, k: 0.55, flicker: true }],
        fx: [{ fx: 'torch', x: 696, y: 410, scale: 1, depth: 3 }, { fx: 'torch', x: 784, y: 410, scale: 1, depth: 3 }, { fx: 'shooting-stars', x: 480, y: 170, scroll: 0, scale: 3, depth: -19, alpha: 0.8 }],
        grade: { tint: 0x5a70c8, amount: 0.16, vignette: 0.45, brightness: 0.92, saturation: 0.95 },
        ambience: ['amb_night', 'amb_fire'], music: 'music_uruk', front: 0x0c0e1e,
      };
    }
    case 4: { // the Bull of Heaven in a storm over Uruk
      const haze = 0x6a3a5a;
      return {
        layers: [
          sky(c, k + '-sky', { stops: [0x170c26, 0x2c1640, 0x55234e, 0x8a3c50, 0xb8684e], clouds: { y: 60, color: [0x1c1028, 0x3a1e46, 0x5e2e56, 0x8c4a62], cover: 0.6, seed: 31 } }),
          ...urukBackdrop(c, k, { storm: true, haze, seed: 41 }),
          worldLayer(c, k + '-world', p => { S.jar(p, 60, BASE, 12); S.house(p, 470, BASE, 40, 30, R.mudbrick, { seed: 5 }); }),
        ],
        ground: 'brick', lights: [],
        fx: [{ fx: 'storm', x: 480, y: 170, scroll: 0, scale: 3, depth: -18, alpha: 0.9 }],
        grade: { tint: 0xc86080, amount: 0.12, vignette: 0.5, brightness: 0.95, contrast: 1.08 },
        ambience: ['amb_storm', 'amb_city'], music: 'music_battle', front: 0x1a0e18,
      };
    }
    case 5: { // Enkidu's sickroom at night, lit by one lamp
      return {
        layers: [
          worldLayer(c, k + '-room', p => {
            p.shade(0, 0, p.w, p.h, (x, y) => {
              const course = Math.floor(y / 5), joint = (x + (course % 2) * 6) % 12 === 0;
              const n = ((x * 13 + y * 7) % 23) / 23;
              let col = mix(R.plaster[1], R.mudbrick[3], 0.45 + n * 0.15);
              if ((y % 5 === 0 || joint) && fbm(x * 0.05, y * 0.05, 4) < 0.4) col = mix(col, R.mudbrick[1], 0.5); // brick showing through worn plaster
              if (y < 30) col = mix(col, R.bark[1], 0.5);
              return col;
            });
            for (let x = 4; x < p.w; x += 14) p.rect(x, 22, 6, 5, R.bark[1]); // ceiling beam ends
            p.hline(0, p.w, 27, R.bark[2]);
            // window onto the night, with Sin's crescent
            const wx = 300, wy = 70;
            p.rect(wx - 2, wy - 2, 64, 54, R.mudbrick[1]);
            p.gradient(wx, wy, 60, 50, [0x0b1030, 0x1a2458, 0x2a3a78]);
            for (let i = 0; i < 18; i++) p.set(wx + (i * 37) % 60, wy + (i * 23) % 40, 0xd8e0ff);
            S.moon(p, wx + 40, wy + 16, 6);
            p.vline(wx + 30, wy, wy + 49, R.bark[2]);
            // niches with jars, a loom, a hanging cloth
            p.rect(90, 120, 30, 26, R.mudbrick[1]); S.jar(p, 98, 146, 12); S.jar(p, 111, 146, 9);
            p.rect(480, 110, 30, 30, R.mudbrick[1]); S.jar(p, 495, 140, 14, R.mudbrick.slice(1));
            for (let y = 60; y < 150; y++) for (let x = 560; x < 600; x++) p.set(x, y, (x + Math.floor(y / 3)) % 6 < 2 ? R.carnelian[2] : R.lapis[1]);
            p.rect(0, BASE - 2, p.w, 2, R.mudbrick[1]);
            props.bed(p, 170);
            // the oil lamp on a stand
            p.rect(226, BASE - 26, 3, 26, R.bark[3]); p.ellipse(227, BASE - 28, 6, 2, R.kilnbrick[3]);
          }, -12),
        ],
        ground: 'floor',
        lights: [{ x: 454, y: 400, r: 220, color: 0xffa050, k: 0.55, flicker: true }],
        fx: [{ fx: 'candle', x: 454, y: 410, scale: 1, depth: 3 }],
        grade: { tint: 0x203060, amount: 0.25, vignette: 0.65, brightness: 0.78, contrast: 1.05 },
        ambience: ['amb_interior', 'amb_night'], music: 'music_grief', front: 0x0e0a10,
      };
    }
    case 6: { // leaving Uruk at dusk; the desert toward the twin peaks of Mashu
      const haze = 0xc0705a;
      return {
        layers: [
          sky(c, k + '-sky', { stops: [0x15122e, 0x3a2250, 0x7a3252, 0xc0584a, 0xe8915a], sun: { x: 400, y: 186, r: 12, color: 0xffe0a0, glow: 0xf08850 }, stars: 3 }),
          layer(c, k + '-far', 0.12, -15, (p, w) => {
            // the twin peaks of Mashu, where the sun goes in and out
            const r = R.rock.map(x => S.hz(x, { color: haze, t: 0.55 }));
            S.peak(p, w - 130, 218, 70, 120, r, 3); S.peak(p, w - 40, 218, 70, 132, r, 8);
            S.ridge(p, 216, 18, 0.02, 3, R.sand.map(x => S.hz(x, { color: haze, t: 0.55 })));
          }),
          layer(c, k + '-mid', 0.3, -14, (p) => S.dunes(p, 226, 16, 4, R.sand.map(x => S.hz(x, { color: haze, t: 0.35 })))),
          layer(c, k + '-near', 0.6, -13, (p, w) => { S.cityWall(p, 0, 170, 236, 52, R.mudbrick.map(x => S.hz(x, { color: haze, t: 0.2 }))); S.palm(p, 190, 236, 54, 4, R.palm, R.bark, { color: haze, t: 0.2 }); S.dunes(p, 238, 8, 7, R.sand.map(x => S.hz(x, { color: haze, t: 0.15 }))); S.rocks(p, w - 120, 238, 60, 10, R.rock, 9); }),
          worldLayer(c, k + '-world', p => { props.statue(p, 150); S.rocks(p, 450, BASE, 40, 8, R.rock, 4); S.shrub(p, 520, BASE, 18, 10, R.bark, 3); S.rocks(p, 600, BASE, 30, 12, R.rock, 7); }),
        ],
        ground: x => (x < 620 ? 'earth' : x < 780 ? 'rock' : 'sand'),
        lights: [{ x: 300, y: 380, r: 80, color: 0xffd070, k: 0.25 }],
        fx: [],
        grade: { tint: 0xf08860, amount: 0.12, vignette: 0.45, saturation: 0.95 },
        ambience: ['amb_desert_wind'], music: 'music_journey', front: 0x1e1018,
      };
    }
    case 7: { // through Mashu, the jewelled garden, Siduri by the sea, the Waters of Death
      const haze = 0x2f6a6a;
      return {
        layers: [
          sky(c, k + '-sky', { stops: [0x06101e, 0x0c2236, 0x174052, 0x2f6a6a, 0x7aa496], stars: 9 }),
          layer(c, k + '-far', 0.12, -15, (p, w) => { S.ridge(p, 210, 70, 0.015, 12, R.rock.map(x => S.hz(x, { color: haze, t: 0.5 })), { jag: 2 }); S.sea(p, 0, 214, w, 270, R.sea.map(x => S.hz(x, { color: haze, t: 0.3 })), 0x8fb0a0, 2); }),
          layer(c, k + '-mid', 0.3, -14, (p, w) => { S.ridge(p, 232, 90, 0.03, 4, R.rock.map(x => S.hz(x, { color: haze, t: 0.35 })), { jag: 2 }); S.sea(p, Math.round(w * 0.45), 214, w, 270, R.sea, 0x6fa0a0, 5); }),
          worldLayer(c, k + '-world', p => {
            // mouth of the tunnel through Mashu
            p.ellipse(40, BASE, 34, 60, (x, y) => (y >= BASE ? -1 : y < BASE - 50 ? R.rock[3] : R.rock[2]));
            p.ellipse(40, BASE, 18, 40, (x, y) => (y >= BASE ? -1 : INK));
            props.gemTree(p, 110, 1); props.gemTree(p, 190, 2); props.gemTree(p, 245, 3);
            props.tavern(p, 330);
            // the Waters of Death, flat and still, with mist
            S.sea(p, 380, BASE - 1, 570, p.h, R.water.slice(0, 3).concat([R.water[1], R.water[1], R.water[3]]), R.water[5], 9);
            props.boat(p, 390, BASE + 2);
          }),
        ],
        ground: x => (x < 760 ? 'garden' : 'shore'),
        lights: [{ x: 220, y: 400, r: 70, color: 0xe04a5a, k: 0.3 }, { x: 380, y: 400, r: 70, color: 0x4a7ae0, k: 0.3 }, { x: 650, y: 430, r: 70, color: 0xffa050, k: 0.3, flicker: true }],
        fx: [{ fx: 'fog', x: 950, y: 430, scale: 2, depth: 5, alpha: 0.5 }],
        grade: { tint: 0x4ac0b0, amount: 0.1, vignette: 0.5, brightness: 0.92 },
        ambience: ['amb_sea', 'amb_desert_wind'], music: 'music_sea', front: 0x07141a,
      };
    }
    case 8: { // Utnapishtim's island at the mouth of the rivers
      const haze = 0x7a86a8;
      return {
        layers: [
          sky(c, k + '-sky', { stops: [0x141a38, 0x2c3a68, 0x5e6e9c, 0xb08a96, 0xe8b08a], sun: { x: 60, y: 200, r: 10, color: 0xfff0c8, glow: 0xe8a080 }, clouds: { y: 100, color: [0x504a74, 0x8a7898, 0xc898a0, 0xf0c0a8], cover: 0.35, seed: 8 } }),
          layer(c, k + '-far', 0.12, -15, (p, w) => S.sea(p, 0, 196, w, 270, R.sea, 0xd8b8a8, 4)),
          layer(c, k + '-mid', 0.3, -14, (p, w) => { for (let i = 0; i < 5; i++) S.palm(p, 30 + i * 120, 230, 40 + i % 2 * 10, 70 + i, R.palm, R.bark, { color: haze, t: 0.3 }); S.reeds(p, 0, 232, w, 14, R.reed.map(x => S.hz(x, { color: haze, t: 0.3 })), 3); }),
          worldLayer(c, k + '-world', p => { S.mudhif(p, 70, BASE, 70, 40, R.reed); props.mat(p, 325); S.jar(p, 150, BASE, 12); S.reeds(p, 560, BASE, 30, 20, R.reed, 9); S.palm(p, 620, BASE, 62, 5); }),
        ],
        ground: 'shore', lights: [],
        fx: [{ fx: 'ripples', x: 300, y: 410, scroll: 0.12, scale: 2, depth: -14, alpha: 0.7 }],
        grade: { tint: 0x8090d0, amount: 0.1, vignette: 0.4 },
        ambience: ['amb_sea'], music: 'music_sea', front: 0x10142a,
      };
    }
    case 9: { // the plant at the bottom of the Apsu, the pool, and the walls of Uruk
      const haze = 0xe0a070;
      return {
        worldHeight: 650,
        layers: [
          sky(c, k + '-sky', { stops: [0x232a52, 0x6a4a6a, 0xc0706a, 0xec9e64, 0xf6cf8a], sun: { x: 300, y: 196, r: 14, color: 0xfff2c8, glow: 0xf4a464 }, clouds: { y: 90, color: [0x7a4a62, 0xc0706a, 0xeca078, 0xffd8a8], cover: 0.38, seed: 3 } }),
          layer(c, k + '-far', 0.12, -15, (p, w) => S.sea(p, 0, 200, w, 270, [R.sea[1], R.sea[2], R.sea[3], R.sea[4], R.sea[5], 0xf4c08a], 0xffe0b0, 6)),
          layer(c, k + '-mid', 0.3, -14, (p, w) => { S.ziggurat(p, Math.round(w * 0.8), 200, 110, 90, R.mudbrick.map(x => S.hz(x, { color: haze, t: 0.45 })), R.plaster.map(x => S.hz(x, { color: haze, t: 0.4 }))); S.cityWall(p, Math.round(w * 0.55), w, 226, 50, R.mudbrick.map(x => S.hz(x, { color: haze, t: 0.35 }))); }),
          worldLayer(c, k + '-world', p => {
            // the deep, the plant at its floor, kelp and stones
            p.shade(190, BASE - 4, 425, p.h, (x, y) => {
              const d = (y - BASE) / (p.h - BASE);
              if (y === BASE - 4) return R.water[7];
              const ray = d < 0.7 && Math.sin(x * 0.21 + Math.sin(y * 0.13) * 3) > 0.93 && (y % 3 === 0);
              return ray ? R.water[4] : d < 0.15 ? R.water[4] : d < 0.45 ? R.water[3] : d < 0.75 ? R.water[2] : R.water[1];
            });
            for (let x = 190; x < 425; x++) for (let y = p.h - 10; y < p.h; y++) p.set(x, y, (x + y) % 4 ? R.sand[2] : R.sand[1]);
            for (let i = 0; i < 7; i++) S.reeds(p, 200 + i * 33, p.h - 10, 4, 18 + (i % 3) * 8, R.scale, 20 + i);
            S.rocks(p, 220, p.h - 9, 40, 8, R.rock, 3); S.rocks(p, 360, p.h - 9, 40, 8, R.rock, 4);
            props.pool(p, 470, 22);
            // the city wall of Uruk, its oven-baked brick, at the end of the road
            S.cityWall(p, 500, 640, BASE, 76, R.mudbrick, 5);
          }),
        ],
        ground: x => (x >= 1000 ? 'wall' : 'shore'),
        lights: [],
        fx: [{ fx: 'bubbles', x: 650, y: 600, scale: 1.5, depth: 3, alpha: 0.9 }, { fx: 'ripples', x: 940, y: 470, scale: 1.2, depth: 3 }, { fx: 'fish-school', x: 560, y: 540, scale: 1.5, depth: 2 }],
        grade: { tint: 0xffa070, amount: 0.1, vignette: 0.4, saturation: 1.05 },
        ambience: ['amb_sea'], music: 'music_title', front: 0x2a1820,
      };
    }
  }
  throw Error('Cedar uses composeCedar');
}

/** The Cedar Forest: world x 2100..3840, camera scroll 2100..2880. */
export function composeCedar(): World {
  const c: Ctx = { minX: 2100, maxX: 2880, worldW: 1740, worldH: 540, x0: 2100 };
  const haze = 0x3f6a5a;
  return {
    layers: [
      sky({ ...c, minX: 0, maxX: 0 }, 'cedar-sky', { stops: [0x0c1c22, 0x173a3a, 0x2f5a4c, 0x6f8a62, 0xc6c08a], sun: { x: 360, y: 60, r: 12, color: 0xfff6d0, glow: 0xe8e0a0 } }),
      layer(c, 'cedar-far', 0.15, -15, (p, w) => { S.ridge(p, 200, 120, 0.008, 7, R.rock.map(x => S.hz(x, { color: haze, t: 0.6 })), { jag: 1.5 }); for (let x = 10; x < w; x += 44) S.cedar(p, x + (x * 7) % 17, 214, 60 + (x % 3) * 16, x, R.cedar, R.bark, { color: haze, t: 0.6 }); }),
      layer(c, 'cedar-mid', 0.35, -14, (p, w) => { for (let x = 0; x < w; x += 84) S.cedar(p, x + (x * 3) % 29, 226, 100 + (x % 5) * 12, x + 3, R.cedar, R.bark, { color: haze, t: 0.36 }); }),
      layer(c, 'cedar-near', 0.65, -13, (p, w) => { for (let x = 40; x < w; x += 170) S.cedar(p, x + (x * 5) % 37, 238, 170 + (x % 4) * 14, x + 9, R.cedar, R.bark, { color: haze, t: 0.14 }); }),
      worldLayer(c, 'cedar-world', p => {
        // Humbaba's great cedar and the stump left after the felling
        S.cedar(p, 760, BASE, 220, 99, R.cedar, R.bark);
        for (let i = 0; i < 12; i++) S.shrub(p, 30 + i * 70, BASE, 24, 12, R.cedar, 30 + i);
        S.rocks(p, 420, BASE, 40, 10, R.rock, 2);
      }),
    ],
    ground: 'forest',
    lights: [{ x: 3070, y: 440, r: 90, color: 0xffe8a0, k: 0.3 }],
    fx: [{ fx: 'god-rays', x: 480, y: 270, scroll: 0, scale: 3, depth: -11, alpha: 0.85, blend: 'add' }, { fx: 'falling-leaves', x: 480, y: 270, scroll: 0.8, scale: 3, depth: 21, alpha: 0.9 }],
    grade: { tint: 0x80c090, amount: 0.08, vignette: 0.5, brightness: 0.95, saturation: 0.95 },
    ambience: ['amb_forest'], music: 'music_cedar', front: 0x061210,
  };
}
