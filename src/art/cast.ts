/**
 * The cast, painted frame by frame.
 *
 * Each human is built from parts: an authored pixel head (profile, facing right), a torso, a
 * garment and limbs posed with simple two-bone IK. Every part is outlined on its own before it is
 * composited, which gives the clean interior lines of hand-made sprites. Frames are rendered once
 * at load into sprite sheets; nothing is rotated or scaled at runtime except mirroring.
 *
 * Costume notes (sources: Assyrian palace reliefs of the hero holding a lion; Sumerian votive
 * statues from Tell Asmar; the Standard of Ur; Akkadian cylinder seals of the hero and the
 * bull-man; the "Humbaba mask" terracottas from Sippar):
 *  - Gilgamesh: long hair and squared beard set in rows of curls, gold fillet with a lapis rosette,
 *    fringed carnelian kilt and shawl, gold armlets, the bronze crescent axe of Tablet II.
 *    In mourning (Tablets VIII–X) he wears a lion skin and lets his hair grow matted.
 *  - Enkidu: wild, "his whole body shaggy with hair, his hair like a woman's"; after Shamhat he
 *    is washed, anointed and clothed, so he gets a fringed kilt and tied hair.
 *  - Citizens: Sumerian men shaved and beardless in fleece (kaunakes) skirts; women with a band
 *    and bun, long fringed robes.
 */
import { Pix, type Color } from './pix';
import { R, INK } from './palette';

export const FW = 48, FH = 58, FX = 24, FY = 55;

type Grid = { rows: string[]; pal: Record<string, Color>; ax: number; ay: number };
type V = [number, number];

// ---------------------------------------------------------------- heads
const k = INK;
function head(rows: string[], pal: Record<string, Color>, ax?: number, ay?: number): Grid {
  return { rows, pal: { k, ...pal }, ax: ax ?? Math.floor(rows[0].length / 2), ay: ay ?? rows.length - 1 };
}
const skinPal = (s: Color[]) => ({ S: s[2], L: s[4], l: s[3], w: 0xf1e6d2, e: INK, m: 0x7a2a2a });

const HEADS = {
  gilgamesh: head([
    '....kkkkk....',
    '...kjHjHjk...',
    '..kHhHhHhHk..',
    '..kGgbgGGgk..',
    '.khhHlLLLLk..',
    '.kjhSlLLLLLk.',
    '.khhSlLwkLLk.',
    '.kjhSSlLLLLLk',
    '.khhSSlLLLLk.',
    '.kjhhkHjHjHk.',
    '.khhkhHhHhHk.',
    '..kkjHjHjHjk.',
    '...khHhHhHk..',
    '...kjHjHjHk..',
    '....kkkkkk...',
  ], { ...skinPal(R.skinA), h: R.hair[1], H: R.hair[2], j: R.hair[3], g: R.gold[3], G: R.gold[5], b: R.lapis[4] }, 7),
  gilgameshMourning: head([
    '...k.kkkk.k..',
    '..khkjHjHkhk.',
    '.khHhHhHhHhk.',
    '.khHhhHhHHhk.',
    'khhHhSlLLLLk.',
    'khjhSSlLLLLLk',
    'khhhSSlwkLLk.',
    'kjhhSSlLLLLLk',
    'khhhSSlLLLLk.',
    'kjhhhkHhHhHk.',
    '.khhkhHhHhHk.',
    '.kkhhHhHhhHk.',
    '...khHhhHhk..',
    '...kHhhHhk...',
    '....kkkkk....',
  ], { ...skinPal(R.skinA), h: R.hair[1], H: R.hair[2], j: R.hair[3] }, 7),
  enkiduWild: head([
    '...k.kkk.k...',
    '..khkhHhkHk..',
    '.khHhHhHhHhk.',
    '.kHhHhhHhHHk.',
    'khhHhhSlLLLk.',
    'khHhhSlLLLLk.',
    'khhhhSlwkLLk.',
    'kHhhhSSlLLLLk',
    'khhhhSSlLLLk.',
    'khHhhSSlmLLk.',
    'khhhhhkHhHHk.',
    'khhHhhhhHhk..',
    '.khhhHhhhk...',
    '..khhhhhk....',
    '...kkkkk.....',
  ], { ...skinPal(R.skinB), h: R.fur[1], H: R.fur[2] }, 7),
  enkidu: head([
    '....kkkkk....',
    '...khHhHhk...',
    '..khHhHhHhk..',
    '..kvvvvvvvk..',
    '.khhHSlLLLk..',
    'khhhSlLLLLLk.',
    'khHhSlLwkLLk.',
    '.khhSSlLLLLLk',
    '.khhSSlLLLLk.',
    '.khhSSkHhHHk.',
    '..khkhHhHhHk.',
    '..kk.kHhHhk..',
    '......kkkk...',
  ], { ...skinPal(R.skinB), h: R.fur[1], H: R.fur[2], v: R.olive[4] }, 7),
  man: head([
    '....kkkkk...',
    '...klLLLLk..',
    '..kSlLLLLLk.',
    '..kSlLLLLLk.',
    '.kSSllLwkLk.',
    '.klSSlLLLLLk',
    '.kSSSlLLLLk.',
    '..kSSlLLmLk.',
    '...kSSlLLk..',
    '....kSSSk...',
    '....kkkkk...',
  ], { ...skinPal(R.skinC) }, 6),
  manB: head([
    '....kkkkk...',
    '...kHhHhHk..',
    '..khHhHhHhk.',
    '..khSlLLLLk.',
    '.khSSlLwkLk.',
    '.khSSlLLLLLk',
    '.khSSlLLLLk.',
    '..kSSlLLmLk.',
    '...kSSlLLk..',
    '....kSSSk...',
    '....kkkkk...',
  ], { ...skinPal(R.skinA), h: R.hair[1], H: R.hair[2] }, 6),
  woman: head([
    '....kkkkk...',
    '..kkhHHHHk..',
    '.khhhHHHHHk.',
    'khhkgggggk..',
    'khhkhSlLLLk.',
    '.kkhSlLLLLLk',
    '..khSlLwkLk.',
    '..khSSlLLLLk',
    '..khSSlLLLk.',
    '..khhSlLmLk.',
    '...khSSLLk..',
    '....kSSSk...',
    '....kkkkk...',
  ], { ...skinPal(R.skinC), h: R.hair[1], H: R.hair[2], g: R.gold[4] }, 7),
  shamhat: head([
    '...kkkkkk...',
    '..khHjHHHk..',
    '.khHhHHjHHk.',
    'khhHkrgrgrk.',
    'khHhhSlLLLk.',
    'khhhSlLLLLLk',
    'khHhSlLwkLk.',
    'khhhSSlLLLLk',
    'kjhhSSlLLLk.',
    'khhhhSlLmLk.',
    'khHhkhSLLk..',
    'khhhk.kSSk..',
    '.kkk..kkkk..',
  ], { ...skinPal(R.skinC), h: R.hair[1], H: R.hair[2], j: R.hair[3], g: R.gold[4], r: R.carnelian[4] }, 7),
  veiled: head([
    '....kkkkk...',
    '..kkvVVVVk..',
    '.kvvVVVVVVk.',
    'kvvVvvvvvvk.',
    'kvvVvSlLLLk.',
    'kvvVSlLLLLLk',
    'kvvVSlLwkLk.',
    'kvvVSSlLLLLk',
    'kvVvSSlLLLk.',
    'kvvVvSlLmLk.',
    'kvVvvkSLLk..',
    'kvvVvk.kk...',
    '.kkkk.......',
  ], { ...skinPal(R.skinC), v: R.linen[3], V: R.linen[4] }, 7),
  elder: head([
    '....kkkkk....',
    '...kwWWWWk...',
    '..kwWwWWWWk..',
    '.kwWwWlLLLk..',
    '.kwWwSlLLLLk.',
    '.kwwSSlwkLLk.',
    '.kwWSSlLLLLLk',
    '.kwwSSlLLLLk.',
    '.kwWwkWWWWWk.',
    '.kwwkWwWwWWk.',
    '..kkWwWwWWk..',
    '...kWwWwWk...',
    '...kwWwWWk...',
    '....kWwWk....',
    '.....kk......',
  ], { ...skinPal(R.skinA), w: R.white[2], W: R.white[3] }, 7),
  boatman: head([
    '....kkkkk....',
    '...kcCcCck...',
    '..kcCcCcCck..',
    '..khhSlLLLk..',
    '.khhSSlLLLLk.',
    '.khSSlLwkLLk.',
    '.khSSSlLLLLLk',
    '.khSSSlLLLLk.',
    '..khhkHhHHk..',
    '...khHhHhk...',
    '....kkkkk....',
  ], { ...skinPal(R.skinA), h: R.hair[2], H: R.hair[3], c: R.linen[2], C: R.linen[3] }, 7),
  hooded: head([
    '....kkkkk...',
    '..kkcCCCCk..',
    '.kccCCCCCCk.',
    'kccCcccccck.',
    'kccCchSlLLk.',
    'kccCSlLLLLLk',
    'kccCSlLwkLk.',
    'kcCcSSlLLLLk',
    'kccChhHhHLk.',
    '.kcCkhHhHk..',
    '..kkk.kkk...',
  ], { ...skinPal(R.skinB), c: R.wool[1], C: R.wool[2], h: R.hair[1], H: R.hair[2] }, 7),
  shepherd: head([
    '....kkkkk...',
    '..kkwWWWWk..',
    '.kwwWWWWWWk.',
    'kwwWwwwwwwk.',
    'kwwWhSlLLLk.',
    '.kwhSlLLLLLk',
    '..khSlLwkLk.',
    '..khSSlLLLLk',
    '..khhSHhHLk.',
    '...khhHhHk..',
    '....kkkkk...',
  ], { ...skinPal(R.skinB), w: R.wool[3], W: R.wool[4], h: R.hair[1], H: R.hair[2] }, 7),
  ishtar: head([
    '.k.k.k.k.k..',
    'kgkgkgkgkgk.',
    'kgGgGgGgGgk.',
    'kgGgGgGgGgk.',
    'khhkgggggk..',
    'khhhhSlLLLk.',
    'khHhSlLLLLLk',
    'khhhSlLwkLk.',
    'khHhSSlLLLLk',
    'khhhSSlLLLk.',
    'khHhhSlLmLk.',
    'khhhkhSLLk..',
    '.kkk..kkk...',
  ], { ...skinPal(R.skinC), h: R.hair[1], H: R.hair[2], g: R.gold[4], G: R.gold[5] }, 7),
  scorpion: head([
    '.k.......k..',
    'kgk.kkk.kgk.',
    '.kgkgggkgk..',
    '..kgGgGgk...',
    '.khhSlLLLk..',
    'khhSSlLLLLk.',
    'khSSSlLwkLk.',
    'khSSSlLLLLLk',
    'khhkhHjHjHk.',
    '.khkHjHjHk..',
    '..kkjHjHjk..',
    '....kkkkk...',
  ], { ...skinPal(R.scorpion), h: R.hair[1], H: R.hair[2], j: R.hair[3], g: R.gold[3], G: R.gold[5] }, 6),
};
export type HeadName = keyof typeof HEADS;

// ---------------------------------------------------------------- specs
type Garment = { ramp: Color[]; len: number; fringe?: Color; tufts?: boolean; robe?: boolean };
export type Spec = {
  height: number;
  skin: Color[];
  head: HeadName;
  chest: 'bare' | 'robe' | 'hairy' | 'shawl';
  top?: Color[];          // chest garment ramp
  accent?: Color[];       // belt / jewellery
  skirt: Garment;
  feet?: Color[];         // sandals; barefoot when absent
  hairy?: boolean;
  back?: 'lion' | 'mane' | 'cloak' | 'veil' | null;
  backRamp?: Color[];
  hold?: 'axe' | 'crook' | 'staff' | 'pole' | 'cup' | null;
  armlets?: Color;
};

export const SPECS: Record<string, Spec> = {
  gilgamesh: { height: 40, skin: R.skinA, head: 'gilgamesh', chest: 'shawl', top: R.carnelian, accent: R.gold,
    skirt: { ramp: R.carnelian, len: 0.62, fringe: R.gold[4] }, feet: R.bronze, hold: 'axe', armlets: R.gold[4] },
  gilgameshMourning: { height: 40, skin: R.skinA, head: 'gilgameshMourning', chest: 'bare', accent: R.bronze,
    skirt: { ramp: R.wool, len: 0.6 }, feet: R.bronze, back: 'lion', backRamp: R.lion, hold: null },
  enkiduWild: { height: 39, skin: R.skinB, head: 'enkiduWild', chest: 'hairy', hairy: true,
    skirt: { ramp: R.fur, len: 0.42 }, back: 'mane', backRamp: R.fur, hold: null },
  enkidu: { height: 39, skin: R.skinB, head: 'enkidu', chest: 'bare', accent: R.bronze,
    skirt: { ramp: R.olive, len: 0.62, fringe: R.olive[5] }, feet: R.bronze, hairy: true, hold: null, armlets: R.bronze[3] },
  citizen: { height: 34, skin: R.skinC, head: 'man', chest: 'bare', accent: R.wool,
    skirt: { ramp: R.wool, len: 0.78, tufts: true }, hold: null },
  citizenB: { height: 34, skin: R.skinA, head: 'manB', chest: 'bare', accent: R.reed,
    skirt: { ramp: R.linen, len: 0.7, fringe: R.linen[2] }, hold: null },
  woman: { height: 33, skin: R.skinC, head: 'woman', chest: 'robe', top: R.lapis.slice(1), accent: R.gold,
    skirt: { ramp: R.lapis.slice(1), len: 1, fringe: R.gold[3], robe: true }, hold: null },
  shamhat: { height: 34, skin: R.skinC, head: 'shamhat', chest: 'robe', top: R.rose, accent: R.gold,
    skirt: { ramp: R.rose, len: 1, fringe: R.gold[4], robe: true }, hold: null, armlets: R.gold[4] },
  siduri: { height: 34, skin: R.skinC, head: 'veiled', chest: 'robe', top: R.violet, accent: R.gold,
    skirt: { ramp: R.violet, len: 1, fringe: R.linen[4], robe: true }, back: 'veil', backRamp: R.linen, hold: 'cup' },
  wife: { height: 33, skin: R.skinA, head: 'veiled', chest: 'robe', top: R.linen, accent: R.lapis,
    skirt: { ramp: R.linen, len: 1, fringe: R.lapis[3], robe: true }, back: 'veil', backRamp: R.linen, hold: null },
  utnapishtim: { height: 36, skin: R.skinA, head: 'elder', chest: 'robe', top: R.linen, accent: R.gold,
    skirt: { ramp: R.linen, len: 1, fringe: R.gold[3], robe: true }, hold: 'staff' },
  urshanabi: { height: 36, skin: R.skinA, head: 'boatman', chest: 'bare', accent: R.reed,
    skirt: { ramp: R.reed, len: 0.55, fringe: R.reed[1] }, hold: 'pole' },
  traveller: { height: 35, skin: R.skinB, head: 'hooded', chest: 'robe', top: R.wool, accent: R.bronze,
    skirt: { ramp: R.wool, len: 0.92, robe: true }, feet: R.bronze, back: 'cloak', backRamp: R.wool, hold: 'staff' },
  shepherd: { height: 35, skin: R.skinB, head: 'shepherd', chest: 'bare', accent: R.reed,
    skirt: { ramp: R.wool, len: 0.6, tufts: true }, back: 'cloak', backRamp: R.white, hold: 'crook' },
  ishtar: { height: 38, skin: R.skinC, head: 'ishtar', chest: 'robe', top: R.lapis, accent: R.gold,
    skirt: { ramp: R.lapis, len: 1, fringe: R.gold[5], robe: true, tufts: true }, hold: null, armlets: R.gold[4] },
};

// ---------------------------------------------------------------- poses
export type Pose = {
  bob?: number; lean?: number; crouch?: number;
  fF: V; fB: V;      // feet, from the feet origin (y up negative)
  hF: V; hB: V;      // hands, from each shoulder
  w?: number;        // held weapon angle (radians; 0 points up, + clockwise)
  headDy?: number;
};
const STAND: Pose = { fF: [3, 0], fB: [-3, 0], hF: [0, 12], hB: [0, 12], w: 0.35 };

function walk(i: number, n = 8): Pose {
  const a = (i / n) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
  return {
    bob: Math.abs(s) > 0.7 ? 1 : 0, lean: 1,
    fF: [Math.round(s * 5), c > 0.2 ? -Math.round(c * 2) : 0],
    fB: [Math.round(-s * 5), c < -0.2 ? -Math.round(-c * 2) : 0],
    hF: [Math.round(-s * 4), 11], hB: [Math.round(s * 4), 11], w: 0.6 - s * 0.3,
  };
}
const POSES: Record<string, Pose[]> = {
  idle: [0, 0, 1, 1].map(b => ({ ...STAND, bob: b, hF: [0, 12 - b] as V, hB: [0, 12 - b] as V })),
  walk: Array.from({ length: 8 }, (_, i) => walk(i)),
  jump: [{ ...STAND, bob: -1, fF: [4, -5], fB: [-3, -3], hF: [4, 4], hB: [-5, 3], w: -0.4 }],
  fall: [{ ...STAND, fF: [3, -1], fB: [-4, -2], hF: [6, 2], hB: [-6, 1], w: 0.9 }],
  attack: [
    { ...STAND, lean: -1, crouch: 1, hF: [-4, -6], hB: [-5, 4], w: -2.2 },
    { ...STAND, lean: 0, hF: [0, -11], hB: [-3, -2], w: -0.6, fF: [5, 0] },
    { ...STAND, lean: 2, crouch: 1, hF: [9, -1], hB: [2, 6], w: 1.35, fF: [6, 0], fB: [-4, 0] },
    { ...STAND, lean: 2, crouch: 2, hF: [8, 7], hB: [1, 8], w: 2.4, fF: [6, 0], fB: [-4, 0] },
    { ...STAND, lean: 1, crouch: 1, hF: [5, 7], hB: [-1, 9], w: 1.5, fF: [5, 0] },
  ],
  hurt: [{ ...STAND, lean: -2, crouch: 1, hF: [-3, 3], hB: [-7, 2], w: -0.6, fF: [5, 0], fB: [-4, 0] }],
  talk: [
    { ...STAND, hF: [6, 3], hB: [-1, 11], w: 0.8 },
    { ...STAND, bob: 0, hF: [7, 1], hB: [-1, 11], w: 0.9 },
  ],
  sit: [{ ...STAND, crouch: 9, fF: [8, 0], fB: [5, 0], hF: [7, 5], hB: [4, 6], lean: 1, w: 1.6 }],
  kneel: [{ ...STAND, crouch: 7, fF: [6, 0], fB: [-6, -1], hF: [5, 6], hB: [2, 8], lean: 2, w: 1.6 }],
  push: [
    { ...STAND, lean: 2, hF: [6, 2], hB: [2, 4], fF: [5, 0], fB: [-5, 0], w: 2.6 },
    { ...STAND, lean: 3, crouch: 1, hF: [8, 6], hB: [4, 7], fF: [5, 0], fB: [-5, 0], w: 2.8 },
    { ...STAND, lean: 1, crouch: 2, hF: [4, 9], hB: [0, 9], fF: [5, 0], fB: [-5, 0], w: 3.0 },
  ],
  grieve: [
    { ...STAND, crouch: 8, lean: 3, fF: [7, 0], fB: [-5, -1], hF: [3, -4], hB: [1, -5], headDy: 1, w: 1.6 },
    { ...STAND, crouch: 8, lean: 3, fF: [7, 0], fB: [-5, -1], hF: [3, -3], hB: [1, -4], headDy: 2, w: 1.6 },
  ],
  raise: [{ ...STAND, hF: [3, -12], hB: [-3, -12], w: 0, bob: -1 }],
};

// ---------------------------------------------------------------- drawing
function ik(a: V, b: V, l1: number, l2: number, bend: number): V {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  let d = Math.hypot(dx, dy);
  const reach = l1 + l2 - 0.01;
  const ux = dx / (d || 1), uy = dy / (d || 1);
  if (d > reach) d = reach;
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d || 1), h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  return [a[0] + ux * along - uy * h * bend, a[1] + uy * along + ux * h * bend];
}
function part(fn: (p: Pix) => void, ink: Color = INK) {
  const p = new Pix(FW, FH);
  fn(p);
  p.outline(ink);
  return p;
}
function limb(p: Pix, a: V, j: V, b: V, ramp: Color[], w: number, lit: number) {
  p.line(a[0], a[1], j[0], j[1], ramp[lit], w);
  p.line(j[0], j[1], b[0], b[1], ramp[lit], w);
  // a lit edge on the left (light comes from the upper left)
  if (w > 1) { p.line(a[0] - 1, a[1], j[0] - 1, j[1], ramp[lit + 1] ?? ramp[lit], 1); p.line(j[0] - 1, j[1], b[0] - 1, b[1], ramp[lit + 1] ?? ramp[lit], 1); }
}
function hairyDots(p: Pix, x0: number, y0: number, x1: number, y1: number, c: Color, seed: number) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++)
    if (p.filled(x, y) && ((x * 7 + y * 13 + seed) % 5 === 0)) p.set(x, y, c);
}

function weapon(p: Pix, kind: string, hand: V, ang: number) {
  const dx = Math.sin(ang), dy = -Math.cos(ang);
  const at = (t: number): V => [hand[0] + dx * t, hand[1] + dy * t];
  if (kind === 'axe') {
    const a = at(-3), b = at(14);
    p.line(a[0], a[1], b[0], b[1], R.bark[3], 1);
    // bronze crescent blade (the "axe of three talents"), perpendicular to the haft, opening forward
    const nx = Math.cos(ang), ny = Math.sin(ang);
    for (let t = 8; t <= 15; t++) for (let s = 1; s <= 5; s++) {
      const curve = Math.abs(t - 11.5) * 0.65;
      if (s > 5 - curve) continue;
      const q = at(t);
      const edge = s >= 5 - curve - 0.6;
      p.set(q[0] + nx * s, q[1] + ny * s, edge ? R.bronze[4] : (t + s) % 3 === 0 ? R.bronze[1] : R.bronze[2]);
    }
    const q = at(13), r = at(10);
    p.set(q[0] - nx, q[1] - ny, R.bronze[2]); p.set(r[0] - nx, r[1] - ny, R.bronze[2]);
  } else if (kind === 'crook' || kind === 'staff') {
    const a = at(-8), b = at(14);
    p.line(a[0], a[1], b[0], b[1], R.bark[4], 1);
    if (kind === 'crook') {
      const c: V = [b[0] + 1, b[1] - 1];
      p.set(c[0], c[1], R.bark[4]); p.set(c[0] + 1, c[1], R.bark[4]); p.set(c[0] + 2, c[1] + 1, R.bark[4]); p.set(c[0] + 2, c[1] + 2, R.bark[4]);
    }
  } else if (kind === 'pole') {
    const a = at(-14), b = at(16);
    p.line(a[0], a[1], b[0], b[1], R.reed[3], 1);
  } else if (kind === 'cup') {
    p.rect(hand[0] - 1, hand[1] - 3, 3, 3, R.kilnbrick[4]);
    p.set(hand[0] - 1, hand[1] - 3, R.kilnbrick[5]);
  }
}

export function paintHuman(s: Spec, pose: Pose, opts: { noWeapon?: boolean } = {}): Pix {
  const H = s.height, legLen = Math.round(H * 0.4), thigh = Math.ceil(legLen / 2) + 1, shin = legLen - thigh + 1;
  const torsoLen = Math.round(H * 0.29), armU = Math.round(H * 0.155), armL = Math.round(H * 0.155);
  const bob = pose.bob ?? 0, lean = pose.lean ?? 0, crouch = pose.crouch ?? 0;
  const hip: V = [FX + Math.round(lean * 0.4), FY - legLen + crouch + bob];
  const sh: V = [hip[0] + lean, hip[1] - torsoLen];
  const shF: V = [sh[0] + 1, sh[1] + 2], shB: V = [sh[0] - 2, sh[1] + 2];
  const footF: V = [FX + pose.fF[0], FY + pose.fF[1]], footB: V = [FX + pose.fB[0], FY + pose.fB[1]];
  const hipF: V = [hip[0] + 1, hip[1]], hipB: V = [hip[0] - 1, hip[1]];
  const kneeF = ik(hipF, footF, thigh, shin, -1), kneeB = ik(hipB, footB, thigh, shin, -1);
  const handF: V = [shF[0] + pose.hF[0], shF[1] + pose.hF[1]], handB: V = [shB[0] + pose.hB[0], shB[1] + pose.hB[1]];
  const elbF = ik(shF, handF, armU, armL, 1), elbB = ik(shB, handB, armU, armL, 1);
  const skin = s.skin, gar = s.skirt.ramp, top = s.top ?? gar, acc = s.accent ?? R.gold;
  const out = new Pix(FW, FH);
  const layers: Pix[] = [];

  // back drapery: lion skin, wild mane, cloak or veil hanging from the shoulders
  if (s.back) layers.push(part(p => {
    const r = s.backRamp ?? R.wool, bx = sh[0] - 3, by = sh[1] - 2;
    const len = s.back === 'mane' ? torsoLen + 2 : s.back === 'veil' ? torsoLen + 6 : torsoLen + Math.round(legLen * 0.7);
    const sway = Math.round(lean * -0.6);
    p.poly([[bx + 2, by], [bx + 6, by], [bx + 3 + sway, by + len], [bx - 3 + sway, by + len - 1]], (x, y) => (x + y) % 4 === 0 ? r[1] : x < bx ? r[3] : r[2]);
    if (s.back === 'lion') {
      // mane at the shoulders, paws hanging at the bottom
      p.ellipse(bx + 3, by + 2, 4, 3, (x, y) => ((x + y) & 1 ? r[1] : r[0]));
      p.rect(bx - 3 + sway, by + len - 1, 2, 3, r[4]); p.rect(bx + 1 + sway, by + len - 1, 2, 3, r[4]);
    }
  }));
  // far arm and leg, a step darker
  layers.push(part(p => {
    limb(p, shB, elbB, handB, s.chest === 'robe' && s.skirt.robe ? top : skin, 2, 2);
    p.rect(handB[0] - 1, handB[1] - 1, 2, 2, skin[3]);
    if (s.hairy) hairyDots(p, 0, 0, FW, FH, R.fur[1], 3);
  }));
  layers.push(part(p => {
    limb(p, hipB, kneeB, footB, skin, 3, 2);
    p.rect(footB[0] - 1, footB[1] - 2, 4, 2, s.feet ? s.feet[1] : skin[2]);
    if (s.hairy) hairyDots(p, 0, 0, FW, FH, R.fur[1], 5);
  }));
  layers.push(part(p => {
    limb(p, hipF, kneeF, footF, skin, 3, 3);
    p.rect(footF[0] - 1, footF[1] - 2, 4, 2, s.feet ? s.feet[2] : skin[3]);
    if (s.feet) p.set(footF[0] + 2, footF[1] - 1, s.feet[3]);
    if (s.hairy) hairyDots(p, 0, 0, FW, FH, R.fur[1], 2);
  }));
  // torso
  layers.push(part(p => {
    const x0 = sh[0] - 4, y0 = sh[1], y1 = hip[1];
    const ramp = s.chest === 'robe' ? top : skin;
    p.poly([[x0, y0 + 1], [x0 + 1, y0], [x0 + 8, y0], [x0 + 9, y0 + 1], [hip[0] + 4, y1], [hip[0] - 4, y1]], (x, y) => {
      const u = x - x0;
      return u <= 1 ? ramp[4] : u >= 7 ? ramp[2] : (s.chest !== 'robe' && y === y0 + 4 && u > 2 && u < 8) ? ramp[2] : ramp[3];
    });
    if (s.chest !== 'robe') p.set(hip[0] + 1, y1 - 3, skin[2]);
    if (s.chest === 'hairy') hairyDots(p, 0, 0, FW, FH, R.fur[1], 1);
    if (s.chest === 'shawl') {
      // the royal shawl wrapped from the far shoulder across to the near hip
      p.poly([[x0, y0 + 1], [x0 + 4, y0], [hip[0] + 4, y1 - 2], [hip[0] + 4, y1], [hip[0] - 1, y1]], (x, y) => ((x + y) % 3 === 0 ? top[2] : top[3]));
      for (let t = 0; t < 8; t++) p.set(x0 + 4 + Math.round(t * 0.55), y0 + t + 1, acc[4]);
    }
    if (s.chest === 'robe') {
      p.rect(sh[0] - 1, y0, 3, 2, skin[3]);          // neckline
      p.hline(sh[0] - 2, sh[0] + 2, y0 + 2, acc[4]);   // necklace
      p.set(sh[0], y0 + 3, acc[5] ?? acc[4]);
    }
    // belt
    p.hline(hip[0] - 4, hip[0] + 4, y1 - 1, acc[2]);
    p.hline(hip[0] - 4, hip[0] + 4, y1 - 2, acc[3]);
    p.set(hip[0] + 1, y1 - 2, acc[5] ?? acc[4]);
  }));
  // skirt / robe: its hem spreads with the stride
  layers.push(part(p => {
    const top = hip[1] - 2;
    const len = Math.max(3, Math.round(legLen * s.skirt.len));
    const hemY = Math.min(FY - 1, hip[1] + len);
    const k = (hemY - hip[1]) / legLen;
    const lx = Math.min(hip[0] - 4, Math.round(hipB[0] + (s.skirt.robe ? footB[0] - hipB[0] : kneeB[0] - hipB[0]) * Math.min(1, k * 1.3)) - 2);
    const rx = Math.max(hip[0] + 4, Math.round(hipF[0] + (s.skirt.robe ? footF[0] - hipF[0] : kneeF[0] - hipF[0]) * Math.min(1, k * 1.3)) + 2);
    p.poly([[hip[0] - 4, top], [hip[0] + 5, top], [rx + 1, hemY + 1], [lx, hemY + 1]], (x, y) => {
      const u = (x - lx) / Math.max(1, rx - lx);
      if (s.skirt.tufts && (y - top) % 3 === 2) return (x + Math.floor((y - top) / 3)) % 2 ? gar[1] : gar[2]; // kaunakes fleece tiers
      if ((x - hip[0]) % 3 === 0 && y > top + 2) return gar[2];   // folds
      return u < 0.25 ? gar[4] : u > 0.8 ? gar[2] : gar[3];
    });
    if (s.skirt.fringe) for (let x = lx; x <= rx; x++) {
      p.set(x, hemY, s.skirt.fringe);
      if (x % 2 === 0 && hemY + 1 < FY) p.set(x, hemY + 1, s.skirt.fringe);
    }
    // the diagonal edge of a wrapped Mesopotamian skirt
    if (!s.skirt.robe) for (let t = 0; t < len - 1; t++) p.set(hip[0] + 4 - Math.round(t * 0.5), top + 2 + t, gar[1]);
  }));
  // head
  const hd = HEADS[s.head];
  layers.push(part(p => p.grid(hd.rows, hd.pal, sh[0] + 1 - hd.ax, sh[1] + 2 - hd.ay + (pose.headDy ?? 0) - 1), INK));
  // near arm with its held object
  layers.push(part(p => {
    if (s.hold && !opts.noWeapon && s.hold !== 'cup') weapon(p, s.hold, handF, pose.w ?? 0.35);
  }));
  layers.push(part(p => {
    limb(p, shF, elbF, handF, s.chest === 'robe' && s.skirt.robe ? top : skin, 2, 3);
    p.rect(handF[0] - 1, handF[1] - 1, 2, 2, skin[4]);
    if (s.armlets) { const m: V = [Math.round((shF[0] + elbF[0]) / 2), Math.round((shF[1] + elbF[1]) / 2)]; p.set(m[0], m[1], s.armlets); p.set(m[0] - 1, m[1], s.armlets); }
    if (s.hold === 'cup' && !opts.noWeapon) weapon(p, 'cup', handF, 0);
    if (s.hairy) hairyDots(p, 0, 0, FW, FH, R.fur[1], 4);
  }));
  for (const l of layers) out.blit(l, 0, 0);
  out.rim(0xfff1c8, 0.22);
  return out;
}

/** Rotate a frame 90° (pixel-exact) for lying, sleeping and swimming. */
export function rotate(p: Pix, cw: boolean): Pix {
  const B = 96, o = new Pix(B, B), cx = FW / 2, cy = FH / 2;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const v = p.get(x, y);
    if (v === -1) continue;
    const dx = x - cx, dy = y - cy;
    o.set(Math.round(B / 2 + (cw ? -dy : dy)), Math.round(B / 2 + (cw ? dx : -dx)), v);
  }
  let low = 0, minX = B, maxX = 0;
  for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) if (o.filled(x, y)) { low = y; minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
  const r = new Pix(FW, FH), sx = Math.round(FX - (minX + maxX) / 2), sy = FY - 1 - low;
  for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) { const v = o.get(x, y); if (v !== -1) r.set(x + sx, y + sy, v); }
  return r;
}

export const ANIMS: Record<string, { frames: number; rate: number; loop: boolean }> = {
  idle: { frames: 4, rate: 3, loop: true }, walk: { frames: 8, rate: 12, loop: true },
  jump: { frames: 1, rate: 1, loop: false }, fall: { frames: 1, rate: 1, loop: false },
  attack: { frames: 5, rate: 18, loop: false }, hurt: { frames: 1, rate: 1, loop: false },
  talk: { frames: 2, rate: 4, loop: true }, sit: { frames: 1, rate: 1, loop: false },
  kneel: { frames: 1, rate: 1, loop: false }, push: { frames: 3, rate: 6, loop: false },
  grieve: { frames: 2, rate: 2, loop: true }, raise: { frames: 1, rate: 1, loop: false },
  lie: { frames: 1, rate: 1, loop: false }, swim: { frames: 4, rate: 6, loop: true },
};
export const ANIM_ORDER = Object.keys(ANIMS);

/** Paint every animation of a character into one horizontal strip. */
export function paintSheet(s: Spec): { sheet: Pix; index: Record<string, number> } {
  const frames: Pix[] = [], index: Record<string, number> = {};
  for (const name of ANIM_ORDER) {
    index[name] = frames.length;
    if (name === 'lie') frames.push(rotate(paintHuman(s, STAND, { noWeapon: true }), false));
    else if (name === 'swim') for (let i = 0; i < 4; i++) frames.push(rotate(paintHuman(s, walk(i * 2), { noWeapon: true }), true));
    else for (const pose of POSES[name]) frames.push(paintHuman(s, pose, { noWeapon: name === 'grieve' }));
  }
  const sheet = new Pix(FW * frames.length, FH);
  frames.forEach((f, i) => sheet.blit(f, i * FW, 0));
  return { sheet, index };
}

/** A bust for the dialogue portrait: the head and shoulders of the idle frame. */
export function paintBust(s: Spec): Pix {
  const f = paintHuman(s, STAND, { noWeapon: true });
  const H = s.height, top = FY - H - 4, size = 24;
  const b = new Pix(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const v = f.get(FX - 12 + x + 1, top + y);
    if (v !== -1) b.set(x, y, v);
  }
  return b;
}
