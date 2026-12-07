import { composeEpisode, composeCedar, BASE } from '../../src/art/worlds';
import { ground } from '../../src/art/scenery';
import { SPECS, paintSheet, FW, FH, FX, FY } from '../../src/art/cast';
import { Pix } from '../../src/art/pix';
// @ts-ignore
import { writePNG } from './png.mjs';
const [out, which, scrollArg] = process.argv.slice(2);
const idx = which === 'cedar' ? -1 : Number(which);
const w = idx < 0 ? composeCedar() : composeEpisode(idx);
const sx = Number(scrollArg || (idx < 0 ? 2500 : 0));
const view = new Pix(480, 270);
const groundBlocks = idx < 0 ? [[2100, 465, 1740, 75]] : idx === 1 || idx === 6 ? [[0, 465, 620, 75], [780, 465, 500, 75], [660, 400, 70, 18]] : idx === 7 ? [[0, 465, 760, 75], [1140, 465, 140, 75]] : idx === 9 ? [[0, 465, 380, 185], [850, 465, 430, 185], [1010, 390, 110, 18], [1150, 320, 130, 18]] : [[0, 465, 1280, 75]];
for (const l of [...w.layers].sort((a, b) => a.depth - b.depth)) {
  const ox = Math.round((l.x - sx * l.f) / 2);
  view.blit(l.pix, ox, 0);
}
for (const [x, y, bw, bh] of groundBlocks) {
  const g = ground(bw / 2, bh / 2, typeof w.ground === 'function' ? w.ground(x + bw / 2) : w.ground, x);
  view.blit(g, Math.round((x - sx) / 2), Math.round(y / 2));
}
const hero = paintSheet(SPECS[idx === 1 ? 'enkiduWild' : idx >= 6 && idx <= 8 ? 'gilgameshMourning' : 'gilgamesh']).sheet;
const frame = new Pix(FW, FH); for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const v = hero.get(x, y); if (v !== -1) frame.set(x, y, v); }
view.blit(frame, Math.round((260 - sx) / 2) - FX, BASE - FY + 1);
writePNG(out, 480, 270, view.rgba(), 2, [255, 0, 255]);
