/**
 * Scenery painters. Each draws one element of the epic's world into a Pix at native resolution.
 * Architecture follows the archaeology of Uruk and its neighbours: buttressed mud-brick walls with
 * stepped crenellations, the Anu ziggurat with the whitewashed "White Temple" on its terrace,
 * flat-roofed houses with protruding palm-log beams, reed mudhif houses of the marshes, date
 * palms. The Cedar Forest uses the flat, tiered crowns of Cedrus libani rather than pine shapes.
 */
import { Pix, bayer, fbm, mix, noise1, rng, type Color } from './pix';
import { R, INK } from './palette';

export type Haze = { color: Color; t: number };
/** Pull a colour toward the sky for atmospheric perspective. */
export const hz = (c: Color, h?: Haze) => (h ? mix(c, h.color, h.t) : c);
const ramp = (r: Color[], h?: Haze) => r.map(c => hz(c, h));

// ---------------------------------------------------------------- sky
export type SkyOpts = {
  stops: Color[]; sun?: { x: number; y: number; r: number; color: Color; glow: Color };
  moon?: { x: number; y: number; r: number }; stars?: number; clouds?: { y: number; color: Color[]; cover: number; seed: number };
};
export function sky(p: Pix, o: SkyOpts) {
  // Keep the sky quiet behind the silhouettes: small tonal steps, narrow dither seams.
  const skyRamp = o.stops.flatMap((c, i) => i === o.stops.length - 1 ? [c] :
    [c, mix(c, o.stops[i + 1], 0.25), mix(c, o.stops[i + 1], 0.5), mix(c, o.stops[i + 1], 0.75)]);
  p.gradient(0, 0, p.w, p.h, skyRamp, 0.25);
  if (o.stars) {
    const r = rng(o.stars);
    for (let i = 0; i < p.w * 0.35; i++) {
      const x = r.int(0, p.w - 1), y = r.int(0, Math.floor(p.h * 0.6));
      const b = r.next();
      p.set(x, y, b > 0.92 ? 0xfff6dc : b > 0.6 ? 0xb8c4e8 : 0x6f7aa8);
      if (b > 0.985) { p.set(x - 1, y, 0x6f7aa8); p.set(x + 1, y, 0x6f7aa8); p.set(x, y - 1, 0x6f7aa8); p.set(x, y + 1, 0x6f7aa8); }
    }
  }
  if (o.sun) {
    const s = o.sun;
    for (let k = 3; k >= 1; k--) p.disc(s.x, s.y, s.r + k * 5, mix(o.stops[0], s.glow, 0.35 + (3 - k) * 0.25));
    p.disc(s.x, s.y, s.r, s.color);
    p.disc(s.x - s.r * 0.25, s.y - s.r * 0.25, s.r * 0.55, mix(s.color, 0xffffff, 0.5));
  }
  if (o.moon) moon(p, o.moon.x, o.moon.y, o.moon.r);
  if (o.clouds) {
    const c = o.clouds;
    for (let y = 0; y < p.h * 0.7; y++) for (let x = 0; x < p.w; x++) {
      const band = Math.exp(-((y - c.y) ** 2) / 900);
      const n = fbm(x * 0.012, y * 0.05, c.seed, 4) * band;
      if (n < 1 - c.cover) continue;
      const above = fbm(x * 0.012, (y - 3) * 0.05, c.seed, 4) * Math.exp(-((y - 3 - c.y) ** 2) / 900) < 1 - c.cover;
      const below = fbm(x * 0.012, (y + 2) * 0.05, c.seed, 4) * Math.exp(-((y + 2 - c.y) ** 2) / 900) < 1 - c.cover;
      p.set(x, y, above ? c.color[3] : below ? c.color[0] : n > 1.12 - c.cover ? c.color[2] : c.color[1]);
    }
  }
}

/** The crescent of Sin, lying on its back as on Mesopotamian seals. */
export function moon(p: Pix, mx: number, my: number, r: number) {
  p.ellipse(mx, my, r, r, (x, y) => {
    const dx = x - mx, dy = y - (my - r * 0.45);
    return dx * dx + dy * dy < r * r * 0.8 ? -1 : y > my + r * 0.4 ? 0xd8dcc8 : 0xf6f0d6;
  });
}

// ---------------------------------------------------------------- land forms
/** A ridge line of mountains or hills; lit on slopes facing the light (left). */
export function ridge(p: Pix, base: number, height: number, scale: number, seed: number, r: Color[], opts: { snow?: Color; jag?: number } = {}) {
  const hAt = (x: number) => base - height * (0.55 * noise1(x * scale, seed) + 0.3 * noise1(x * scale * 2.7, seed + 5) + 0.15 * noise1(x * scale * 7, seed + 9) * (opts.jag ?? 1));
  for (let x = 0; x < p.w; x++) {
    const top = Math.round(hAt(x)), slope = hAt(x + 1) - hAt(x - 1);
    for (let y = top; y < p.h; y++) {
      const depth = y - top;
      let c = slope > 0.25 ? r[3] : slope < -0.25 ? r[1] : r[2];
      if (depth > 30) c = mix(c, r[0], Math.min(0.6, (depth - 30) / 60));
      if (opts.snow && depth < 3 && top < base - height * 0.75) c = opts.snow;
      if (depth === 0) c = slope > 0 ? r[4] ?? r[3] : r[2];
      p.set(x, y, c);
    }
  }
}
export function dunes(p: Pix, base: number, amp: number, seed: number, r: Color[]) {
  for (let x = 0; x < p.w; x++) {
    const h = (u: number) => base - amp * (0.6 + 0.4 * Math.sin(u * 0.025 + seed) * noise1(u * 0.01, seed) + 0.25 * Math.sin(u * 0.06 + seed * 2));
    const top = Math.round(h(x)), slope = h(x + 1) - h(x - 1);
    for (let y = top; y < p.h; y++) {
      const t = (y - top) / 40;
      let c = slope > 0 ? r[4] : r[2];
      if (t > 0.4) c = slope > 0 ? r[3] : r[2];
      if ((y + Math.round(x * 0.3)) % 11 === 0 && t > 0.2) c = r[2]; // wind ripples
      p.set(x, y, y === top ? r[5] ?? r[4] : c);
    }
  }
}

/** Open water seen at a low angle: horizontal glints that thin toward the horizon. */
export function sea(p: Pix, x0: number, y0: number, x1: number, y1: number, r: Color[], horizon: Color, seed = 1) {
  const g = rng(seed);
  p.shade(x0, y0, x1, y1, (x, y) => {
    const d = (y - y0) / Math.max(1, y1 - y0);
    if (y === y0) return horizon;
    return d < 0.2 ? r[4] : d < 0.5 ? r[3] : r[2];
  });
  for (let i = 0; i < (x1 - x0) * (y1 - y0) * 0.012; i++) {
    const y = g.int(y0 + 1, y1 - 1), d = (y - y0) / Math.max(1, y1 - y0), x = g.int(x0, x1 - 1), len = 1 + Math.round(d * 5);
    p.hline(x, Math.min(x1 - 1, x + len), y, g.next() > 0.7 ? horizon : r[5] ?? r[4]);
  }
}
/** Jagged peaks with rock strata, lit from the left. */
export function peak(p: Pix, cx: number, base: number, w: number, h: number, r: Color[], seed: number) {
  for (let x = Math.round(cx - w); x < cx + w; x++) {
    const u = Math.abs(x - cx) / w;
    const top = base - h * (1 - u) ** 1.5 - (noise1(x * 0.09, seed) - 0.5) * 34 * (1 - u) - (noise1(x * 0.35, seed + 3) - 0.5) * 12 * (1 - u * 0.5) - Math.abs(noise1(x * 0.9, seed + 5) - 0.5) * 6;
    for (let y = Math.round(top); y < base; y++) {
      const strata = (y + Math.round(noise1(x * 0.1, seed + 7) * 6)) % 9 === 0;
      let c = x < cx - w * 0.05 ? (x < cx - w * 0.5 ? r[2] : r[3]) : r[1];
      if (strata) c = r[0];
      if (y - top < 1.5) c = x < cx ? r[4] : r[2];
      p.set(x, y, c);
    }
  }
}

// ---------------------------------------------------------------- architecture
/** Uruk's great wall: buttressed, coursed brick with stepped (Mesopotamian) merlons. */
export function cityWall(p: Pix, x0: number, x1: number, base: number, h: number, r: Color[], seed = 1) {
  const top = base - h;
  for (let x = x0; x < x1; x++) {
    const bt = Math.floor((x - x0) / 26), inBut = (x - x0) % 26 < 9;
    const by = inBut ? top - 3 : top;
    for (let y = by; y < base; y++) {
      const course = (y - by) % 4 === 3, joint = (x + (Math.floor((y - by) / 4) % 2) * 4) % 8 === 0;
      let c = inBut ? ((x - x0) % 26 === 0 ? r[4] : (x - x0) % 26 === 8 ? r[1] : r[3]) : r[2];
      if (course) c = mix(c, r[0], 0.35);
      else if (joint && y > by + 2) c = mix(c, r[0], 0.25);
      if (fbm(x * 0.08, y * 0.08, seed + bt) > 0.66) c = mix(c, r[1], 0.4); // weathering
      p.set(x, y, c);
    }
    // stepped merlons
    const m = (x - x0) % 8;
    const stepH = m < 1 || m > 6 ? 0 : m < 2 || m > 5 ? 2 : 4;
    for (let k = 1; k <= stepH; k++) p.set(x, by - k, k === stepH ? r[4] : inBut ? r[3] : r[2]);
  }
  // a dark parapet line and shadow under the merlons
  p.hline(x0, x1 - 1, top + 1, mix(r[1], INK, 0.2), 0.5);
}

export function ziggurat(p: Pix, cx: number, base: number, w: number, h: number, r: Color[], temple: Color[]) {
  const tiers = 3, th = Math.floor(h * 0.72 / tiers);
  for (let t = 0; t < tiers; t++) {
    const tw = w * (1 - t * 0.26), y1 = base - t * th, y0 = y1 - th;
    for (let y = y0; y < y1; y++) for (let x = Math.round(cx - tw / 2); x < cx + tw / 2; x++) {
      const u = (x - (cx - tw / 2)) / tw;
      let c = u < 0.08 ? r[4] : u > 0.9 ? r[1] : r[2];
      if (Math.floor(x - cx) % 6 === 0) c = r[1];            // niched buttresses
      if ((y - y0) % 3 === 0) c = mix(c, r[0], 0.2);
      if (Math.abs(x - cx) < 5 + (y - y0) * 0.15) c = (y % 2) ? r[3] : r[4]; // central stair
      p.set(x, y, c);
    }
    p.hline(cx - tw / 2, cx + tw / 2, y0, r[4]);
  }
  // the White Temple on its terrace, whitewashed
  const ty = base - tiers * th, tw2 = w * 0.32, tH = Math.floor(h * 0.24);
  for (let y = ty - tH; y < ty; y++) for (let x = Math.round(cx - tw2 / 2); x < cx + tw2 / 2; x++) {
    const u = (x - (cx - tw2 / 2)) / tw2;
    let c = u < 0.15 ? temple[3] : u > 0.85 ? temple[1] : temple[2];
    if (Math.floor(x - cx) % 4 === 0 && y > ty - tH + 2) c = temple[1];
    p.set(x, y, c);
  }
  p.rect(cx - 2, ty - 6, 4, 6, INK);
}

export function house(p: Pix, x: number, base: number, w: number, h: number, r: Color[], o: { seed?: number; lit?: boolean; awning?: Color[]; ladder?: boolean; white?: boolean } = {}) {
  const top = base - h, R0 = rng(o.seed ?? x);
  for (let y = top; y < base; y++) for (let i = 0; i < w; i++) {
    const n = fbm((x + i) * 0.12, y * 0.12, o.seed ?? 3);
    let c = i === 0 ? r[4] : i === w - 1 ? r[1] : n > 0.6 ? r[3] : r[2];
    if (o.white) c = mix(c, R.plaster[4], n < 0.3 ? 0.25 : 0.5);
    if (n < 0.22) c = mix(c, r[1], 0.25); // worn plaster
    p.set(x + i, y, c);
  }
  p.hline(x - 1, x + w, top - 1, r[4]); p.hline(x - 1, x + w, top - 2, r[3]); // parapet
  for (let i = 3; i < w - 2; i += 5) { p.set(x + i, top + 2, INK); p.set(x + i + 1, top + 2, r[0]); } // palm-log beam ends
  const dw = Math.max(5, Math.round(w * 0.22)), dx = x + Math.round(w * (0.25 + R0.next() * 0.4)), dh = Math.min(h - 4, 13);
  p.rect(dx, base - dh, dw, dh, mix(INK, r[0], 0.4));
  p.hline(dx - 1, dx + dw, base - dh - 1, R.bark[3]); // lintel
  if (h > 24) {
    const wx = x + (dx - x > w / 2 ? 3 : w - 7), wy = top + 6;
    p.rect(wx, wy, 4, 3, o.lit ? R.gold[4] : mix(INK, r[0], 0.3));
    if (o.lit) { p.set(wx, wy, R.gold[6]); p.disc(wx + 2, wy + 1, 6, R.gold[4], 0.12); }
  }
  if (o.awning) {
    const a = o.awning;
    for (let i = -2; i < dw + 3; i++) { p.set(dx + i, base - dh - 4, a[3]); p.set(dx + i, base - dh - 3, (i % 2) ? a[2] : a[1]); }
    p.vline(dx - 2, base - dh - 3, base - 1, R.bark[2]); p.vline(dx + dw + 2, base - dh - 3, base - 1, R.bark[2]);
  }
  if (o.ladder) { const lx = x + w - 5; p.vline(lx, top - 6, base - 1, R.bark[3]); p.vline(lx + 3, top - 6, base - 1, R.bark[3]); for (let y = top - 4; y < base; y += 4) p.hline(lx, lx + 3, y, R.bark[2]); }
}

export function palm(p: Pix, x: number, base: number, h: number, seed: number, r: Color[] = R.palm, trunk: Color[] = R.bark, haze?: Haze) {
  const g = rng(seed), bend = g.range(-0.35, 0.35), rr = ramp(r, haze), tr = ramp(trunk, haze);
  let tx = x, ty = base;
  for (let t = 0; t < h; t++) {
    tx = x + Math.sin((t / h) * 1.4) * bend * h * 0.45; ty = base - t;
    const notch = t % 3 === 0;
    p.set(tx - 1, ty, notch ? tr[1] : tr[3]); p.set(tx, ty, notch ? tr[2] : tr[4]); p.set(tx + 1, ty, tr[1]);
  }
  // dates hanging under the crown
  for (let i = 0; i < 6; i++) p.set(tx - 2 + g.int(0, 4), ty + 2 + g.int(0, 3), hz(g.next() > 0.5 ? R.carnelian[4] : R.gold[3], haze));
  const fronds = 9;
  for (let f = 0; f < fronds; f++) {
    const a = -Math.PI / 2 + (f - (fronds - 1) / 2) * 0.42 + g.range(-0.1, 0.1), len = g.range(h * 0.28, h * 0.42);
    for (let s = 0; s < len; s++) {
      const u = s / len, droop = u * u * len * 0.75;
      const fx = tx + Math.cos(a) * s * 1.1, fy = ty + Math.sin(a) * s + droop;
      p.set(fx, fy, u < 0.3 ? rr[4] : rr[3]);
      if (s % 2 === 0 && s > 2) {
        const leaf = 2 + Math.round((1 - u) * 2);
        for (let l = 1; l <= leaf; l++) { p.set(fx, fy + l, l === leaf ? rr[1] : rr[2]); }
      }
    }
  }
  p.disc(tx, ty, 2, rr[5] ?? rr[4]);
}

/** Cedrus libani: a tall trunk carrying flat, horizontal tiers of foliage. */
export function cedar(p: Pix, x: number, base: number, h: number, seed: number, r: Color[], bark: Color[], haze?: Haze) {
  const g = rng(seed), rr = ramp(r, haze), br = ramp(bark, haze);
  const tw = Math.max(2, Math.round(h / 22));
  for (let y = base - h; y < base; y++) for (let i = -tw; i <= tw; i++) {
    p.set(x + i, y, i === -tw ? br[3] : i === tw ? br[0] : (y + i * 3) % 7 === 0 ? br[1] : br[2]);
  }
  for (let i = -tw - 3; i <= tw + 3; i++) p.set(x + i, base - 1, br[1]); // root flare
  const tiers = Math.max(3, Math.round(h / 30));
  for (let t = 0; t < tiers; t++) {
    const u = t / (tiers - 1), ty = base - h * 0.42 - u * h * 0.6 + g.range(-4, 4);
    const w = (1 - u * 0.5) * h * 0.36 * g.range(0.7, 1.2), side = g.range(-0.45, 0.45) * w, th = Math.max(3, Math.round(h / 34) + 2);
    const cx = x + side;
    // the branch reaching out to the tier
    p.line(x, ty + th + 2, cx + (side > 0 ? w * 0.4 : -w * 0.4), ty + th, br[1], 1);
    for (let yy = -th; yy <= th; yy++) {
      const rowW = w * Math.sqrt(1 - (yy / (th + 1)) ** 2) * (yy < 0 ? 0.92 : 1);
      for (let xx = -rowW; xx <= rowW; xx++) {
        const n = fbm((cx + xx) * 0.25, (ty + yy) * 0.4, seed + t);
        if (n < 0.42 && Math.abs(xx) > rowW * 0.45) continue; // ragged, clumped edges
        if (n < 0.3) continue;
        const top = yy <= -th + 1, bot = yy >= th - 1;
        let c = top ? rr[5] : bot ? rr[1] : n > 0.55 ? rr[4] : rr[3];
        if (xx > rowW * 0.55 && !top) c = rr[2];
        p.set(cx + xx, ty + yy, c);
      }
    }
  }
}

export function shrub(p: Pix, x: number, base: number, w: number, h: number, r: Color[], seed: number) {
  p.ellipse(x, base - h / 2, w / 2, h / 2, (xx, yy) => {
    const n = fbm(xx * 0.3, yy * 0.3, seed);
    if (n < 0.35) return -1;
    return yy < base - h * 0.7 ? r[4] : xx > x + w * 0.2 ? r[2] : r[3];
  });
}
export function reeds(p: Pix, x: number, base: number, w: number, h: number, r: Color[], seed: number) {
  const g = rng(seed);
  for (let i = 0; i < w; i += 2) {
    const hh = h * g.range(0.6, 1), lean = g.range(-0.15, 0.15);
    for (let t = 0; t < hh; t++) p.set(x + i + Math.round(t * lean), base - t, t > hh - 4 ? r[4] : (i / 2) % 2 ? r[2] : r[3]);
    if (g.next() > 0.6) { p.set(x + i + Math.round(hh * lean), base - hh - 1, r[5] ?? r[4]); p.set(x + i + 1 + Math.round(hh * lean), base - hh - 2, r[5] ?? r[4]); }
  }
}
/** A reed mudhif: bundled reed arches over a long barrel vault. */
export function mudhif(p: Pix, x: number, base: number, w: number, h: number, r: Color[]) {
  p.ellipse(x + w / 2, base, w / 2, h, (xx, yy) => {
    if (yy >= base) return -1;
    const rib = Math.floor(xx - x) % 6 === 0;
    const u = (xx - x) / w;
    return rib ? r[1] : (yy + Math.floor(xx)) % 3 === 0 ? r[2] : u < 0.3 ? r[4] : u > 0.75 ? r[2] : r[3];
  });
  // arched doorway with a lattice
  p.ellipse(x + w / 2, base, w * 0.14, h * 0.55, (xx, yy) => (yy >= base ? -1 : (xx + yy) % 4 === 0 ? r[2] : INK));
  // bundled reed pillars at the end
  for (const ex of [x + 2, x + w - 4]) for (let y = base - h - 4; y < base; y++) { p.set(ex, y, r[4]); p.set(ex + 1, y, r[2]); }
}
export function rocks(p: Pix, x: number, base: number, w: number, h: number, r: Color[], seed: number) {
  const g = rng(seed);
  for (let i = 0; i < Math.max(1, w / 10); i++) {
    const rx = x + g.range(0, w), rw = g.range(4, 10), rh = g.range(3, h);
    p.ellipse(rx, base - rh / 2, rw, rh / 2 + 1, (xx, yy) => (yy < base - rh * 0.6 ? r[4] : xx > rx + rw * 0.3 ? r[1] : r[2]));
  }
}

// ---------------------------------------------------------------- ground strips
export type GroundStyle = 'brick' | 'earth' | 'forest' | 'sand' | 'rock' | 'shore' | 'floor' | 'wall' | 'garden';
/** A ground block w×h in native pixels; its top edge is the walking surface. */
export function ground(w: number, h: number, style: GroundStyle, seed = 1): Pix {
  const p = new Pix(w, h), g = rng(seed);
  const soil = style === 'forest' ? R.bark : style === 'sand' || style === 'shore' ? R.sand : style === 'rock' ? R.rock : style === 'floor' ? R.plaster : R.mudbrick;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = fbm(x * 0.09, y * 0.09, seed), d = y / h;
    let c = n > 0.66 ? mix(soil[2], soil[3], 0.5) : n < 0.3 ? mix(soil[2], soil[1], 0.5) : soil[2];
    if (d > 0.35) c = mix(c, soil[0], Math.min(0.7, (d - 0.35) * 1.2));
    if (y > 3 && y < 7) c = mix(c, soil[3], 0.3);
    if (style === 'rock' && (Math.floor(x * 0.25 + noise1(y * 0.2, seed) * 3) % 9 === 0)) c = soil[0];
    if (style === 'wall' || style === 'brick') {
      const course = Math.floor(y / 4), joint = (x + (course % 2) * 5) % 10 === 0;
      if (y % 4 === 0 || joint) c = mix(c, R.mudbrick[0], 0.45);
      if (style === 'wall' && n > 0.5) c = mix(c, R.kilnbrick[3], 0.35);
    }
    p.set(x, y, c);
  }
  // pebbles and shards
  for (let i = 0; i < w * h * 0.004; i++) { const x = g.int(0, w - 1), y = g.int(4, h - 1); p.set(x, y, soil[4] ?? soil[3]); p.set(x + 1, y, soil[1]); }
  // walking surface
  for (let x = 0; x < w; x++) {
    if (style === 'brick') {
      const b = (x % 9 === 0);
      p.set(x, 0, b ? R.kilnbrick[2] : R.kilnbrick[5]); p.set(x, 1, b ? R.kilnbrick[1] : R.kilnbrick[4]);
      p.set(x, 2, b ? R.kilnbrick[1] : R.kilnbrick[3]); p.set(x, 3, R.kilnbrick[1]);
    } else if (style === 'earth' || style === 'garden') {
      p.set(x, 0, R.mudbrick[5]); p.set(x, 1, R.mudbrick[4]);
      if (noise1(x * 0.4, seed) > 0.45) { const t = g.int(1, 4); for (let k = 1; k <= t; k++) p.set(x, -k + 1, k === t ? R.reed[4] : R.olive[3]); }
    } else if (style === 'forest') {
      p.set(x, 0, R.cedar[5]); p.set(x, 1, R.cedar[4]); p.set(x, 2, (x % 5) ? R.cedar[3] : R.bark[2]);
      if (noise1(x * 0.3, seed) > 0.55) p.set(x, 3, R.cedar[3]);
    } else if (style === 'sand' || style === 'shore') {
      p.set(x, 0, R.sand[5]); p.set(x, 1, R.sand[4]);
      if (style === 'shore' && x % 7 < 3) p.set(x, 2, R.sand[2]);
    } else if (style === 'rock') {
      p.set(x, 0, R.rock[5]); p.set(x, 1, R.rock[4]);
    } else if (style === 'floor') {
      p.set(x, 0, R.plaster[4]); p.set(x, 1, R.plaster[3]);
    } else if (style === 'wall') {
      const m = x % 8, step = m < 1 || m > 6 ? 0 : 1;
      p.set(x, 0, step ? R.mudbrick[6] : R.mudbrick[5]); p.set(x, 1, R.mudbrick[5]);
    }
  }
  if (style === 'earth' || style === 'garden' || style === 'forest') {
    // tufts drawn into the top rows only (the block cannot paint above itself)
    for (let x = 0; x < w; x += g.int(5, 12)) { p.set(x, 0, R.olive[4]); p.set(x + 1, 0, R.olive[5]); }
  }
  if (style === 'garden') for (let x = 4; x < w; x += g.int(8, 16)) { p.set(x, 1, g.next() > 0.5 ? R.carnelian[5] : R.lapis[5]); }
  return p;
}

// ---------------------------------------------------------------- props
export function jar(p: Pix, x: number, base: number, h = 12, r: Color[] = R.kilnbrick) {
  p.ellipse(x, base - h * 0.45, h * 0.38, h * 0.45, (xx, yy) => (xx < x - 1 ? r[4] : xx > x + h * 0.15 ? r[1] : r[3]));
  p.rect(x - 2, base - h - 1, 4, 2, r[2]); p.hline(x - 3, x + 2, base - h - 2, r[4]);
  p.hline(x - h * 0.3, x + h * 0.3, base - h * 0.6, r[1]); // painted band
}
export function basket(p: Pix, x: number, base: number, fill: Color) {
  p.rect(x - 5, base - 5, 11, 5, R.reed[3]);
  for (let i = -5; i <= 5; i += 2) p.vline(x + i, base - 5, base - 1, R.reed[2]);
  p.ellipse(x, base - 6, 5, 2, fill);
}
export function torchPost(p: Pix, x: number, base: number, h = 30) {
  p.vline(x, base - h, base - 1, R.bark[2]); p.vline(x + 1, base - h, base - 1, R.bark[1]);
  p.rect(x - 2, base - h - 2, 6, 3, R.bronze[2]);
}
/** A loaf of bread at stage 0 (fresh) … 6 (mouldy), as Utnapishtim's wife marks the days. */
export function loaf(p: Pix, x: number, base: number, stage: number) {
  const c = [R.gold[4], R.gold[3], R.bronze[3], R.sand[3], R.linen[3], R.olive[3], R.olive[2]][Math.min(6, stage)];
  p.ellipse(x, base - 3, 6, 3, (xx, yy) => (yy < base - 4 ? mix(c, 0xffffff, 0.2) : xx > x + 2 ? mix(c, INK, 0.3) : c));
  if (stage >= 4) for (let i = 0; i < 4; i++) p.set(x - 3 + i * 2, base - 4 + (i % 2), R.white[3]);
  p.outline(INK);
}

/** Glow textures for additive light pools. */
export function glow(r: number, c: Color, falloff = 2): Pix {
  const p = new Pix(r * 2, r * 2);
  for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) {
    const d = Math.hypot(x + 0.5 - r, y + 0.5 - r) / r;
    if (d >= 1) continue;
    const a = Math.pow(1 - d, falloff);
    if (a > bayer(x, y) * 0.9) p.set(x, y, mix(0x000000, c, Math.min(1, a * 1.4)));
  }
  return p;
}
