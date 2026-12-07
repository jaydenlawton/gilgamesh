import * as C from '../../src/art/creatures';
import { Pix } from '../../src/art/pix';
// @ts-ignore
import { writePNG } from './png.mjs';
const sheets = [C.humbabaSheet(), C.bullSheet(), C.scorpionSheet(), C.serpentSheet(), C.gazelleSheet(), C.sheepSheet()];
const W = Math.max(...sheets.map(s => s.sheet.w)), H = sheets.reduce((a, s) => a + s.h + 4, 0);
const all = new Pix(W, H); let y = 0;
for (const s of sheets) { all.blit(s.sheet, 0, y); y += s.h + 4; }
writePNG(process.argv[2], W, H, all.rgba(), 3, [120, 110, 96]);
