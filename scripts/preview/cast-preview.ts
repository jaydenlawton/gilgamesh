import { SPECS, paintSheet, FW, FH } from '../../src/art/cast';
import { Pix } from '../../src/art/pix';
// @ts-ignore
import { writePNG } from './png.mjs';
const out = process.argv[2];
const names = (process.argv[3] || Object.keys(SPECS).join(',')).split(',');
const pick = (process.argv[5]||'').split(',').filter(Boolean).map(Number);
const rows = names.map(n => { const sh = paintSheet(SPECS[n]).sheet; if (!pick.length) return sh; const o = new Pix(FW*pick.length, FH); pick.forEach((f,i)=>{ for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const v=sh.get(f*FW+x,y); if(v!==-1)o.set(i*FW+x,y,v);} }); return o; });
const w = Math.max(...rows.map(r => r.w)), all = new Pix(w, FH * rows.length);
rows.forEach((r, i) => all.blit(r, 0, i * FH));
writePNG(out, all.w, all.h, all.rgba(), Number(process.argv[4] || 3), [92, 84, 96]);
