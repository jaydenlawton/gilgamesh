// Bakes the pixelfx effects this game uses into sprite sheets under public/fx/.
// pixelfx (MIT, https://github.com/patch-gg/pixelfx) is not a runtime dependency: clone it and run
//   PIXELFX=/path/to/pixelfx node scripts/bake-fx.mjs
// Palettes are recoloured toward the game's Mesopotamian materials where the default would clash.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const root = process.env.PIXELFX;
if (!root || !fs.existsSync(path.join(root, 'tools/render.mjs'))) { console.error('Set PIXELFX to a pixelfx checkout.'); process.exit(1); }
const GOLD = ['#4a2a10', '#7a4c16', '#aa7520', '#d4a234', '#efc95a', '#fbe697', '#fff8d6'];
const CEDAR = ['#1d1416', '#4a3227', '#846345', '#2d5a41', '#5f9062', '#a58258'];
const EFFECTS = [
  // name, id, fps, options
  ['torch', 'fire/torch', 15],
  ['brazier', 'fire/brazier', 15],
  ['campfire', 'fire/campfire', 15],
  ['candle', 'fire/candle', 12],
  ['god-rays', 'weather/god-rays', 8],
  ['falling-leaves', 'weather/falling-leaves', 8, { palette: CEDAR }],
  ['fog', 'weather/fog', 6],
  ['storm', 'weather/storm', 10],
  ['shooting-stars', 'weather/shooting-stars', 10],
  ['fireflies', 'weather/fireflies', 8],
  ['ripples', 'water/ripples', 12],
  ['splash', 'water/splash', 20],
  ['bubbles', 'water/bubbles', 12],
  ['hit-spark', 'impacts/hit-spark', 24, { palette: GOLD }],
  ['blunt-hit', 'impacts/blunt-hit', 24],
  ['heavy-landing', 'impacts/heavy-landing', 20],
  ['quake', 'nature/quake', 16],
  ['leaf-storm', 'nature/leaf-storm', 14, { palette: CEDAR }],
  ['sunburst', 'holy/sunburst', 10, { palette: GOLD }],
  ['blessing', 'holy/blessing', 12, { palette: GOLD }],
  ['collect-burst', 'pickups/collect-burst', 20, { palette: ['#1d3322', '#406634', '#5d8540', '#86a650', '#b3c66a', '#fff8d6'] }],
  ['heavy-cleave', 'melee/heavy-cleave', 24, { palette: GOLD }],
  ['bird', 'critters/bird', 12],
  ['butterfly', 'critters/butterfly', 12],
  ['fish-school', 'critters/fish-school', 12],
];
const out = path.resolve('public/fx'), tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'fx-'));
fs.mkdirSync(out, { recursive: true });
const manifest = {};
for (const [name, id, fps, opts] of EFFECTS) {
  const args = [path.join(root, 'tools/render.mjs'), id, '--sheet', '--no-actor', '--fps', String(fps), '--out', tmp];
  if (opts) args.push('--opts', JSON.stringify(opts));
  execFileSync('node', args, { cwd: root, stdio: 'pipe' });
  const base = id.split('/')[1], dir = path.join(tmp, id);
  const json = JSON.parse(fs.readFileSync(path.join(dir, base + '.json'), 'utf8'));
  fs.copyFileSync(path.join(dir, base + '.png'), path.join(out, name + '.png'));
  const m = json.meta.pixelfx, f = json.frames[0].frame;
  manifest[name] = { id, w: f.w, h: f.h, frames: json.frames.length, fps: m.fps ?? fps, loop: !!m.loop, pivot: m.pivot ?? [f.w / 2, f.h / 2] };
  console.log(name.padEnd(16), id.padEnd(26), `${json.frames.length} frames ${f.w}x${f.h}`);
}
fs.writeFileSync(path.join(out, 'fx.json'), JSON.stringify(manifest, null, 1));
fs.writeFileSync(path.resolve('src/art/fx-manifest.json'), JSON.stringify(manifest, null, 1));
fs.rmSync(tmp, { recursive: true, force: true });
