/**
 * Creatures and monsters of the epic, painted frame by frame.
 *  - Humbaba: guardian of the Cedar Forest. His face follows the Old Babylonian terracotta
 *    "Humbaba masks" from Sippar, a grimace drawn as one coiled line like entrails; lion claws,
 *    a mane of cedar fronds, bark and moss for a body.
 *  - The Bull of Heaven: a vast dark celestial bull with horns of lapis lazuli (Tablet VI tells of
 *    thirty minas of lapis in each horn), its hide flecked with stars.
 *  - The scorpion-man at Mount Mashu: a bearded man with a horned cap of divinity above a
 *    scorpion's body, as on Assyrian and Kassite seals.
 *  - The serpent that takes the plant, gazelles of Enkidu's herd, fat-tailed sheep of the shepherds.
 */
import { Pix, fbm, type Color } from './pix';
import { R, INK } from './palette';
import { paintHuman, SPECS, FX, FY, type Spec } from './cast';

type Strip = { sheet: Pix; index: Record<string, number>; w: number; h: number; counts: Record<string, number> };
function strip(w: number, h: number, anims: Record<string, Pix[]>): Strip {
  const frames: Pix[] = [], index: Record<string, number> = {}, counts: Record<string, number> = {};
  for (const [name, list] of Object.entries(anims)) { index[name] = frames.length; counts[name] = list.length; frames.push(...list); }
  const sheet = new Pix(w * frames.length, h);
  frames.forEach((f, i) => sheet.blit(f, i * w, 0));
  return { sheet, index, w, h, counts };
}
const outlined = (p: Pix) => { p.outline(INK); p.rim(0xfff1c8, 0.18); return p; };

// ---------------------------------------------------------------- Humbaba
const HW = 96, HH = 100;
type HPose = { arm: number; crouch: number; lean: number; bow: number; jaw: number };
function humbaba(q: HPose, seed = 3): Pix {
  const p = new Pix(HW, HH), cx = 48 + q.lean, base = HH - 3, hipY = base - 30 + q.crouch;
  const bark = R.bark, moss = R.cedar;
  const layer = (fn: (l: Pix) => void) => { const l = new Pix(HW, HH); fn(l); l.outline(INK); p.blit(l, 0, 0); };
  const tex = (x: number, y: number, ramp: Color[], lo = 1, hi = 4) => {
    const n = fbm(x * 0.22, y * 0.12, seed);
    return ramp[Math.max(lo, Math.min(hi, Math.floor(lo + n * (hi - lo + 1))))];
  };
  // legs with lion paws
  for (const side of [-1, 1]) layer(l => {
    const x = cx + side * 11;
    l.poly([[x - 7, hipY], [x + 6, hipY], [x + 5, base - 4], [x - 6, base - 4]], (px, py) => tex(px, py, bark, side < 0 ? 1 : 2, side < 0 ? 3 : 4));
    l.ellipse(x + 2, base - 3, 8, 3, R.lion[side < 0 ? 2 : 3]);
    for (let c = 0; c < 4; c++) l.set(x - 3 + c * 3, base - 1, 0xe8dcc0);
  });
  const armY = hipY - 34 + Math.round(q.crouch * 0.5);
  // far arm
  const arm = (side: number, lit: boolean) => layer(l => {
    const sx = cx + side * 20, sy = armY + 4;
    const ang = q.arm * (side < 0 ? 1 : 1), len = 26;
    const ex = sx + side * 6 + Math.sin(ang) * 4, ey = sy + Math.cos(ang) * 12 * (ang > 1.5 ? -0.6 : 1);
    const hx = ex + side * 2 + Math.sin(ang) * 8, hy = sy + Math.cos(ang) * len * (ang > 1.5 ? -0.9 : 1) - (ang > 1.5 ? 8 : 0);
    l.line(sx, sy, ex, ey, lit ? bark[3] : bark[2], 7);
    l.line(ex, ey, hx, hy, lit ? bark[3] : bark[2], 6);
    l.disc(hx, hy, 5, lit ? R.lion[3] : R.lion[2]);
    for (let c = -1; c <= 1; c++) { l.set(hx + c * 3, hy + 5, 0xf0e4c8); l.set(hx + c * 3, hy + 6, 0xf0e4c8); }
  });
  arm(-1, false);
  // body: a hulking trunk of bark and moss, broad at the shoulders
  layer(l => {
    l.poly([[cx - 24, armY], [cx + 24, armY], [cx + 19, hipY + 2], [cx - 18, hipY + 2]], (x, y) => {
      const n = fbm(x * 0.15, y * 0.15, seed + 9);
      if (n > 0.64) return tex(x, y, moss, 3, 5);
      if ((x - cx + 40) % 9 === 0 && y > armY + 6) return bark[1]; // bark furrows
      return x < cx - 12 ? tex(x, y, bark, 3, 5) : x > cx + 13 ? tex(x, y, bark, 1, 3) : tex(x, y, bark, 2, 4);
    });
    for (let x = cx - 18; x <= cx + 19; x += 2) for (let d = 0; d < 6; d++) l.set(x + (d & 1), hipY - 3 + d, d > 3 ? moss[3] : moss[4]);
  });
  // mane of cedar fronds around the face
  const fy = armY - 8 + q.bow;
  layer(l => {
    for (let a = 0; a < Math.PI * 2; a += 0.21) {
      const r = 21 + ((a * 7) % 4);
      for (let t = 0; t < r; t += 1) {
        const x = cx + 2 + Math.cos(a) * t, y = fy + Math.sin(a) * t * 0.95;
        if (t > 12) l.set(x, y, t > r - 3 ? moss[5] : (Math.floor(t + a * 3) & 1) ? moss[3] : moss[4]);
      }
    }
  });
  // the coiled face
  layer(l => {
    const fx = cx + 3;
    l.ellipse(fx, fy, 15, 14, (x, y) => {
      const dx = x - fx, dy = y - fy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const coil = Math.sin(d * 1.1 - a * 2 + seed);
      if (coil > 0.55) return R.kilnbrick[2];
      if (coil > 0.3) return R.lion[2];
      return x < fx - 4 ? R.lion[4] : x > fx + 6 ? R.lion[2] : R.lion[3];
    });
    // heavy brows and bulging eyes
    for (const ex of [fx - 6, fx + 5]) {
      l.hline(ex - 4, ex + 4, fy - 6, R.kilnbrick[1]); l.hline(ex - 3, ex + 3, fy - 5, R.kilnbrick[1]);
      l.ellipse(ex, fy - 2, 3, 3, 0xf2e6cc);
      l.set(ex + 1, fy - 2, INK); l.set(ex + 1, fy - 1, INK);
    }
    // grimace: a wide mouth of teeth, the jaw drops when he roars
    const my = fy + 5, j = q.jaw;
    l.rect(fx - 9, my, 19, 4 + j, R.kilnbrick[0]);
    for (let x = fx - 8; x <= fx + 8; x += 2) { l.set(x, my, 0xf2e6cc); l.set(x, my + 3 + j, 0xf2e6cc); }
    l.hline(fx - 10, fx + 10, my - 1, R.kilnbrick[2]);
  });
  arm(1, true);
  p.rim(0xfff1c8, 0.15);
  return p;
}
export function humbabaSheet(): Strip {
  const P = (o: Partial<HPose>): HPose => ({ arm: 0.15, crouch: 0, lean: 0, bow: 0, jaw: 0, ...o });
  return strip(HW, HH, {
    idle: [humbaba(P({})), humbaba(P({ crouch: 1, arm: 0.2 }))],
    raise: [humbaba(P({ arm: 2.6, crouch: -2, jaw: 3 }))],
    slam: [humbaba(P({ arm: 0.9, crouch: 4, lean: 3, jaw: 2 }))],
    hurt: [humbaba(P({ arm: 0.6, lean: 4, crouch: 1, jaw: 1 }))],
    bound: [humbaba(P({ arm: 0.05, crouch: 2, jaw: 0 }))],
    kneel: [humbaba(P({ arm: 0.4, crouch: 14, bow: 4, lean: 2 }))],
  });
}

// ---------------------------------------------------------------- Bull of Heaven
const BW = 120, BH = 72;
function bull(phase: number, mode: 'walk' | 'idle' | 'rear' | 'hurt'): Pix {
  const p = new Pix(BW, BH), base = BH - 3, r = R.bull;
  const layer = (fn: (l: Pix) => void) => { const l = new Pix(BW, BH); fn(l); l.outline(INK); p.blit(l, 0, 0); };
  const a = phase * Math.PI * 2, gallop = mode === 'walk';
  const lift = mode === 'rear' ? 8 : 0, bodyY = base - 34 - (gallop ? Math.round(Math.abs(Math.sin(a)) * 2) : 0);
  const legs: [number, number, boolean][] = [[30, 0, false], [82, Math.PI, false], [36, Math.PI * 0.5, true], [88, Math.PI * 1.5, true]];
  const drawLeg = (x: number, off: number, near: boolean) => layer(l => {
    const sw = gallop ? Math.sin(a + off) * 7 : 0, up = gallop ? Math.max(0, Math.cos(a + off)) * 5 : 0;
    const front = x > 60, ly = front ? -lift : 0;
    const kx = x + sw * 0.4, ky = bodyY + 24 + ly, fx = x + sw, fy = base - up + (front ? -lift * 1.2 : 0);
    l.line(x, bodyY + 12 + ly, kx, ky, near ? r[3] : r[1], 6);
    l.line(kx, ky, fx, fy - 3, near ? r[3] : r[1], 4);
    l.rect(fx - 3, fy - 3, 6, 3, R.gold[near ? 2 : 1]);
  });
  for (const [x, off, near] of legs) if (!near) drawLeg(x, off, near);
  layer(l => {
    const tilt = (x: number) => (x > 60 ? -lift * ((x - 60) / 60) : 0);
    l.poly([[16, bodyY + 2], [36, bodyY - 4], [60, bodyY - 8], [76, bodyY - 16], [90, bodyY - 10], [98, bodyY + 4], [92, bodyY + 18], [64, bodyY + 20], [30, bodyY + 19], [16, bodyY + 12]].map(([x, y]) => [x, y + tilt(x)] as [number, number]),
      (x, y) => {
        const n = fbm(x * 0.1, y * 0.2, 5);
        const c = y < bodyY - 4 + tilt(x) ? r[4] : x < 30 ? r[3] : n > 0.6 ? r[3] : r[2];
        // gold star flecks on the hide
        return (x * 31 + y * 17) % 97 === 0 ? R.gold[5] : (x * 13 + y * 7) % 89 === 0 ? R.gold[3] : c;
      });
    // tail with a tuft
    l.line(18, bodyY + 2, 10, bodyY + 14 + Math.round(Math.sin(a) * 2), r[2], 1);
    l.disc(10, bodyY + 16, 2, r[1]);
    // head, lowered when charging
    const hx = 100, hy = bodyY + (mode === 'walk' ? 10 : mode === 'rear' ? -10 : 2);
    l.poly([[88, hy - 10], [104, hy - 10], [114, hy + 8], [108, hy + 15], [94, hy + 12]], (x, y) => (x > 106 ? r[2] : r[3]));
    l.ellipse(110, hy + 11, 5, 4, r[1]);
    l.set(107, hy + 9, R.gold[4]);
    // the eye, glowing
    l.set(101, hy - 3, R.carnelian[5]); l.set(102, hy - 3, R.carnelian[4]);
    // lapis horns curving forward and up
    for (let t = 0; t < 14; t++) {
      const x = 95 + t * 1.2, y = hy - 11 - Math.sin(t / 13 * Math.PI * 0.85) * 9 + (t > 10 ? (t - 10) * 1.5 : 0);
      l.rect(x, y, t < 9 ? 4 : 2, t < 9 ? 3 : 2, t < 3 ? R.lapis[3] : t > 10 ? R.lapis[6] : R.lapis[4 + (t % 2)]);
    }
  });
  for (const [x, off, near] of legs) if (near) drawLeg(x, off, near);
  if (mode === 'hurt') p.shade(0, 0, BW, BH, (x, y) => { const v = p.get(x, y); return v === -1 ? -1 : (x + y) % 2 ? R.carnelian[5] : v; });
  p.rim(0xd6e4ff, 0.3);
  return p;
}
export function bullSheet(): Strip {
  return strip(BW, BH, {
    idle: [bull(0, 'idle'), bull(0.25, 'idle')],
    walk: Array.from({ length: 6 }, (_, i) => bull(i / 6, 'walk')),
    rear: [bull(0, 'rear')],
    hurt: [bull(0, 'hurt')],
  });
}

// ---------------------------------------------------------------- scorpion-man
const SW = 64, SH = 64;
function scorpionMan(i: number): Pix {
  const p = new Pix(SW, SH), base = SH - 3, r = R.scorpion;
  const layer = (fn: (l: Pix) => void) => { const l = new Pix(SW, SH); fn(l); l.outline(INK); p.blit(l, 0, 0); };
  const sway = Math.round(Math.sin(i / 4 * Math.PI * 2) * 1.5);
  // tail arching over the back to a stinger
  layer(l => {
    for (let t = 0; t < 22; t++) {
      const a = t / 21 * Math.PI * 1.15;
      const x = 18 - Math.sin(a) * 14 + 6, y = base - 12 - Math.sin(a * 0.9) * 26 - t * 0.6 + (t > 18 ? sway : 0);
      l.disc(x, y, t > 18 ? 1.5 : 2.2, t % 3 === 0 ? r[2] : r[3]);
    }
    l.line(10, base - 44 + sway, 14, base - 40 + sway, R.carnelian[4], 2);
  });
  // segmented body and legs
  for (let leg = 0; leg < 4; leg++) layer(l => {
    const x = 20 + leg * 7, lift = (leg + i) % 2 ? 1 : 0;
    l.line(x, base - 10, x - 4, base - 4 - lift, r[1 + (leg % 2)], 2);
    l.line(x - 4, base - 4 - lift, x - 2, base, r[1 + (leg % 2)], 1);
  });
  layer(l => l.ellipse(28, base - 12, 14, 6, (x, y) => ((x - 14) % 4 === 0 ? r[1] : y < base - 14 ? r[4] : r[3])));
  // a bearded man's upper body rising from the front of the scorpion body
  const man = paintHuman({ ...SPECS.citizen, head: 'scorpion', skin: R.scorpion, accent: R.gold, skirt: { ramp: R.scorpion, len: 0.2 }, height: 40 } as Spec,
    { fF: [2, 0], fB: [-2, 0], hF: [5, 4 + (i % 2)], hB: [-2, 11], bob: i % 2 });
  const cut = FY - 14;
  for (let y = 0; y < cut; y++) for (let x = 0; x < man.w; x++) { const v = man.get(x, y); if (v !== -1) p.set(x + 40 - FX, y + (base - 12) - cut, v); }
  return p;
}
export function scorpionSheet(): Strip { return strip(SW, SH, { idle: [0, 1, 2, 3].map(scorpionMan) }); }

// ---------------------------------------------------------------- the serpent
function serpent(i: number, shed = false): Pix {
  const p = new Pix(48, 16), r = shed ? R.linen : R.scale;
  for (let x = 3; x < 42; x++) {
    const y = 10 + Math.sin(x * 0.35 - i * Math.PI / 2) * 2.5 * (x / 42);
    const w = x > 36 ? 3 : x < 8 ? 1 + x / 4 : 2;
    for (let d = 0; d < w; d++) p.set(x, y - d + 1, d === w - 1 ? r[4] : (x + i) % 4 === 0 ? r[1] : r[2 + (d % 2)]);
  }
  // head with a flicking tongue
  const hy = 10 + Math.sin(42 * 0.35 - i * Math.PI / 2) * 2.5;
  p.ellipse(43, hy - 1, 3, 2, r[3]);
  if (!shed) { p.set(44, hy - 2, INK); if (i % 2) { p.set(47, hy, R.carnelian[4]); p.set(46, hy, R.carnelian[4]); } }
  if (!shed) p.outline(INK); else p.outline(R.linen[1]);
  return p;
}
export function serpentSheet(): Strip { return strip(48, 16, { slither: [0, 1, 2, 3].map(i => serpent(i)), skin: [serpent(0, true)] }); }

// ---------------------------------------------------------------- gazelle and sheep
function gazelle(i: number, run: boolean): Pix {
  const p = new Pix(36, 30), base = 28, r = R.sand, a = (i / 4) * Math.PI * 2;
  const leg = (x: number, off: number, near: boolean) => {
    const s = run ? Math.sin(a + off) * 4 : 0;
    p.line(x, base - 10, x + s, base - 1, near ? r[2] : r[1], 1);
  };
  leg(10, 0, false); leg(23, Math.PI, false);
  p.ellipse(16, base - 13, 9, 4, (x, y) => (y > base - 12 ? 0xf0e4cc : y < base - 15 ? r[4] : r[3]));
  p.hline(9, 24, base - 12, r[1]); // flank stripe
  leg(12, Math.PI, true); leg(25, 0, true);
  const hy = run ? base - 19 : base - 22;
  p.line(24, base - 15, 27, hy + 3, r[3], 2);
  p.ellipse(28, hy + 1, 3, 2, r[3]);
  p.set(30, hy + 2, INK); p.set(28, hy, INK);
  // lyre-shaped horns
  p.line(27, hy - 1, 26, hy - 6, R.bark[2], 1); p.set(27, hy - 7, R.bark[2]);
  p.set(8, base - 15, r[4]); p.set(7, base - 14, 0xf0e4cc);
  p.outline(INK);
  return p;
}
export function gazelleSheet(): Strip {
  return strip(36, 30, { idle: [gazelle(0, false), gazelle(1, false)], run: [0, 1, 2, 3].map(i => gazelle(i, true)) });
}
function sheep(i: number): Pix {
  const p = new Pix(26, 20), base = 18, w = R.wool;
  p.line(7, base - 6, 7 + (i % 2), base, w[1], 1); p.line(17, base - 6, 17 - (i % 2), base, w[1], 1);
  p.ellipse(12, base - 9, 8, 5, (x, y) => ((x + y) % 3 === 0 ? w[3] : y < base - 11 ? w[4] : w[3]));
  p.ellipse(4, base - 8, 3, 3, w[4]); // the fat tail of Mesopotamian sheep
  p.ellipse(21, base - 10 + (i % 2), 3, 2, R.skinB[2]);
  p.set(22, base - 11 + (i % 2), INK); p.set(19, base - 12 + (i % 2), R.skinB[1]);
  p.line(9, base - 6, 9, base, w[2], 1); p.line(15, base - 6, 15, base, w[2], 1);
  p.outline(INK);
  return p;
}
export function sheepSheet(): Strip { return strip(26, 20, { idle: [sheep(0), sheep(1)] }); }
