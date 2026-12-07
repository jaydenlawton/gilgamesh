/**
 * A tiny pixel-painting toolkit. Every piece of art in the game is painted with it at native
 * resolution (one unit = one art pixel) and displayed at exactly 2x, so characters, scenery,
 * props and effects share one pixel grid.
 *
 * Techniques follow common pixel-art practice: limited hue-shifted ramps, ordered (Bayer)
 * dithering only for transitions, selective outlines (a darker step of the neighbouring colour
 * instead of pure black), and light from the upper left.
 */
export type Color = number; // 0xRRGGBB

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

export function rgb(c: Color) { return [(c >> 16) & 255, (c >> 8) & 255, c & 255]; }
export function pack(r: number, g: number, b: number): Color {
  const k = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (k(r) << 16) | (k(g) << 8) | k(b);
}
export function mix(a: Color, b: Color, t: number): Color {
  const A = rgb(a), B = rgb(b);
  return pack(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}
/** Pick a step from a ramp (dark → light) with t in 0..1. */
export const step = (ramp: Color[], t: number) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(t * (ramp.length - 1))))];

/** Seeded random numbers (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (lo: number, hi: number) => lo + (hi - lo) * next(),
    int: (lo: number, hi: number) => Math.floor(lo + (hi - lo + 1) * next()),
    pick: <T>(xs: readonly T[]) => xs[Math.floor(next() * xs.length)],
  };
}

/** Smooth value noise in 0..1, seeded, tileable in x when `period` is given. */
export function noise1(x: number, seed = 0, period = 0) {
  const h = (i: number) => {
    if (period) i = ((i % period) + period) % period;
    let n = (i * 374761393 + seed * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return h(i) + (h(i + 1) - h(i)) * u;
}
export function noise2(x: number, y: number, seed = 0) {
  const h = (i: number, j: number) => {
    let n = (i * 374761393 + j * 668265263 + seed * 2147483647) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x: number, y: number, seed = 0, octaves = 4) {
  let s = 0, amp = 0.5, f = 1, norm = 0;
  for (let o = 0; o < octaves; o++) { s += noise2(x * f, y * f, seed + o * 31) * amp; norm += amp; amp *= 0.5; f *= 2; }
  return s / norm;
}

export class Pix {
  readonly d: Uint32Array; // 0 = empty, otherwise 0x01000000 | rgb
  constructor(readonly w: number, readonly h: number) { this.d = new Uint32Array(w * h); }
  inside(x: number, y: number) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  get(x: number, y: number): Color | -1 {
    x |= 0; y |= 0;
    if (!this.inside(x, y)) return -1;
    const v = this.d[y * this.w + x];
    return v ? v & 0xffffff : -1;
  }
  filled(x: number, y: number) { return this.get(x, y) !== -1; }
  /** Set a pixel. alpha < 1 dithers with the Bayer matrix (true pixel-art translucency). */
  set(x: number, y: number, c: Color, a = 1) {
    x = Math.floor(x); y = Math.floor(y);
    if (!this.inside(x, y) || a <= 0) return;
    if (a < 1 && bayer(x, y) >= a) return;
    this.d[y * this.w + x] = 0x01000000 | c;
  }
  /** Blend a colour over what's there (for glow/tint passes on opaque layers). */
  tint(x: number, y: number, c: Color, t: number) {
    const v = this.get(x, y);
    if (v === -1) return;
    this.set(x, y, mix(v, c, t));
  }
  clear(x: number, y: number) { if (this.inside(x |= 0, y |= 0)) this.d[y * this.w + x] = 0; }
  rect(x: number, y: number, w: number, h: number, c: Color, a = 1) {
    for (let j = Math.floor(y); j < Math.floor(y + h); j++) for (let i = Math.floor(x); i < Math.floor(x + w); i++) this.set(i, j, c, a);
  }
  hline(x0: number, x1: number, y: number, c: Color, a = 1) { for (let x = Math.floor(Math.min(x0, x1)); x <= Math.max(x0, x1); x++) this.set(x, y, c, a); }
  vline(x: number, y0: number, y1: number, c: Color, a = 1) { for (let y = Math.floor(Math.min(y0, y1)); y <= Math.max(y0, y1); y++) this.set(x, y, c, a); }
  /** Bresenham line, optionally thick (square brush). */
  line(x0: number, y0: number, x1: number, y1: number, c: Color, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    const o = Math.floor((w - 1) / 2);
    for (;;) {
      if (w === 1) this.set(x0, y0, c); else this.rect(x0 - o, y0 - o, w, w, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, c: Color | ((x: number, y: number, u: number, v: number) => Color | -1), a = 1) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        if (u * u + v * v > 1) continue;
        const col = typeof c === 'function' ? c(x, y, u, v) : c;
        if (col !== -1) this.set(x, y, col, a);
      }
  }
  disc(cx: number, cy: number, r: number, c: Color, a = 1) { this.ellipse(cx, cy, r, r, c, a); }
  /** Filled polygon (even-odd scanline). */
  poly(pts: [number, number][], c: Color | ((x: number, y: number) => Color | -1), a = 1) {
    let y0 = Infinity, y1 = -Infinity;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs: number[] = [], sy = y + 0.5;
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= sy && by > sy) || (by <= sy && ay > sy)) xs.push(ax + ((sy - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) {
          const col = typeof c === 'function' ? c(x, y) : c;
          if (col !== -1) this.set(x, y, col, a);
        }
    }
  }
  /** Per-pixel shader over a box. Return -1 to skip. */
  shade(x0: number, y0: number, x1: number, y1: number, fn: (x: number, y: number) => Color | -1) {
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(this.h, Math.ceil(y1)); y++)
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(this.w, Math.ceil(x1)); x++) {
        const c = fn(x, y);
        if (c !== -1) this.set(x, y, c);
      }
  }
  /** Vertical gradient through a ramp, with dithered steps between bands. */
  gradient(x: number, y: number, w: number, h: number, ramp: Color[], dither = 1) {
    for (let j = 0; j < h; j++) {
      const t = (j / Math.max(1, h - 1)) * (ramp.length - 1), i = Math.floor(t), f = t - i;
      // solid bands with a narrow dithered seam between them
      const fs = dither ? Math.max(0, Math.min(1, (f - 0.5) * 3.2 + 0.5)) : f;
      for (let k = 0; k < w; k++) {
        const pick = fs > bayer(x + k, y + j) ? Math.min(ramp.length - 1, i + 1) : i;
        this.set(x + k, y + j, ramp[pick]);
      }
    }
  }
  /** Paint a pixel grid: rows of characters, '.' or ' ' transparent, others looked up in pal. */
  grid(rows: string[], pal: Record<string, Color>, x: number, y: number, flip = false) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch === '.' || ch === ' ') return;
      const c = pal[ch];
      if (c === undefined) return;
      this.set(flip ? x + row.length - 1 - i : x + i, y + j, c);
    }));
  }
  blit(src: Pix, dx: number, dy: number, flip = false) {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      const v = src.d[y * src.w + x];
      if (v) this.set(dx + (flip ? src.w - 1 - x : x), dy + y, v & 0xffffff);
    }
  }
  /**
   * Selective outline: every empty pixel touching a filled one becomes `ink(neighbour)`.
   * Pass a constant for a uniform line. Diagonals off keeps it a clean 1px line.
   */
  outline(ink: Color | ((n: Color) => Color), diagonal = false) {
    const add: [number, number, Color][] = [];
    const nb = diagonal ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.d[y * this.w + x]) continue;
      for (const [dx, dy] of nb) {
        const n = this.get(x + dx, y + dy);
        if (n !== -1) { add.push([x, y, typeof ink === 'function' ? ink(n) : ink]); break; }
      }
    }
    for (const [x, y, c] of add) this.set(x, y, c);
  }
  /** Rim light: filled pixels whose upper-left neighbour is empty get brightened toward `c`. */
  rim(c: Color, t = 0.35, dx = -1, dy = -1) {
    const hit: number[] = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
      if (this.d[y * this.w + x] && !this.filled(x + dx, y + dy)) hit.push(x, y);
    for (let i = 0; i < hit.length; i += 2) this.tint(hit[i], hit[i + 1], c, t);
  }
  /** Copy as RGBA bytes. */
  rgba(): Uint8ClampedArray {
    const out = new Uint8ClampedArray(this.w * this.h * 4);
    for (let i = 0; i < this.d.length; i++) {
      const v = this.d[i];
      if (!v) continue;
      out[i * 4] = (v >> 16) & 255; out[i * 4 + 1] = (v >> 8) & 255; out[i * 4 + 2] = v & 255; out[i * 4 + 3] = 255;
    }
    return out;
  }
  toCanvas(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = this.w; c.height = this.h;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(this.w, this.h);
    img.data.set(this.rgba());
    ctx.putImageData(img, 0, 0);
    return c;
  }
}
