/** Original small-grid platformer art. '.' is transparent; every other cell is one pixel.
 * The same heads drive dialogue badges and animated world rigs. No raster portraits.
 */
export type PixelArt = { rows: string[]; palette: Record<string, string> };
const palette = {
  o: '#252735', h: '#53352d', s: '#df9958', l: '#ffd18a',
  w: '#fff6d9', e: '#262b39', g: '#f8cb45', b: '#46bac9',
  r: '#dc5844', d: '#983c36', v: '#79af54', m: '#416d43',
  t: '#b78249', k: '#775133', a: '#d4e4dc',
};
const art = (...rows: string[]): PixelArt => ({ rows, palette });
export const cast = {
  GILGAMESH: art(
    '....oo..oo......', '...oggogggooo...', '...ogggbggggo...',
    '..ohhhhhhhhho...', '..ohhllllllhho..', '..ohllwwewlsho..',
    '..ohllweewlssso.', '..ohllllllllsso.', '...ohllhllhso...',
    '...ohhhhhhhho...', '....ohhllhho....', '.....ohhhho.....',
    '......oooo......',
  ),
  ENKIDU: art(
    '....oo..ooo.....', '..oohhoohhho....', '.ohhhhhhhhhhoo..',
    '.ohhhllllhhhhh..', '.ohhlllllllhho..', '.ohllwwewllhho..',
    '.ohllweewllsso..', '.ohllllllllssso.', '.ohhlhhllhhso...',
    '.ohhhhhhhhhho...', '..ohhhlhhhoo....', '...ohhhhho......',
    '....ooooo.......',
  ),
  HUMBABA: art(
    '....oo........oo....', '...ovvo......ovvo...', '..ovmvvoooooovmvvo..',
    '.ovmmvvvvvvvvmmvvo..', '.ovmmtkkkkkkkmmvvo..', '.ommtlllllllltmmmo..',
    '.omtlkkllllkkltmmo..', '.omtlwwkllkwwltmmo..', '.omtlwewllwewltmmo..',
    '.omtlwwwllwwwltmmo..', '..otllllllllllto....', '..otlloooooollto....',
    '..oktlowwwloltkko...', '...oktloooltkko.....', '....oktttttkko......',
    '.....okkkkko........', '......ooooo.........',
  ),
};
// Supporting cast reuse tiny heads and palettes, with distinct hair/clothing cues.
const woman = art('...ooooooo....', '..ohhhhhhho...', '.ohhhhhhhhho..', '.ohhlllllhhho.', '.ohllwwewlhho.', '.ohllweewlsso.', '.ohlllllllso..', '.ohhlllllho...', '.ohhhllhhho...', '..ohhhhhho....', '...oooooo.....');
const elder = art('....oooooo....', '...owwwwwwo...', '..owwllllwwo..', '..owllwwewlo..', '..owllweewlso.', '..owlllllllso.', '...owwwwwwwo..', '...owwwwwwwo..', '....owwwwwo...', '.....ooooo....');
const villager = art('....oooooo....', '...okkkkkko...', '..okkkkkkkko..', '..ohlllllhho..', '..ohllwwewlo..', '..ohllweewlso.', '..ohlllllllso.', '...ohlllllho..', '....ohllho....', '.....oooo.....');
export const supportingCast: Record<string, PixelArt> = {
  SHAMHAT: woman, SIDURI: { ...woman, palette: { ...palette, h: '#734b75' } },
  ISHTAR: { ...woman, palette: { ...palette, h: '#bc783e', l: '#ffe0a6' } },
  UTNAPISHTIM: elder, 'UR-SHANABI': { ...elder, palette: { ...palette, w: '#b4c6ae' } },
  WORKER: villager, WORKERS: villager, CITIZEN: villager, CITIZENS: villager,
  SHEPHERD: villager, CAMP: villager, TRAVELLER: villager,
  "UTNAPISHTIM’S WIFE": woman,
  'SCORPION GUARDIAN': { ...cast.HUMBABA, palette: { ...palette, v: '#c79a5a', m: '#80593c' } },
};
export const allCast: Record<string, PixelArt> = { ...cast, ...supportingCast };
export const parts = {
  royalBody: art('..oooooooooo..', '.orrrggggrrro.', 'orrrrggggrrrro', 'ordrrggggrdrro', 'ordrrggggrdrro', '.orrrggggrrro.', '.oggggbgggggo.', '.orrrrrrrrrro.', '..orrrrrrrro..', '..oooooooooo..'),
  wildBody: art('..oooooooooo..', '.ovvvvvvtttvo.', 'ovvvvvvtttvvvo', 'omvvvvtttvvmvo', 'omvvvvttvvvmvo', '.ovvvttvvvvvo.', '.otttttttttto.', '.ovvvvvvvvvvo.', '..ovvvvvvvvo..', '..oooooooooo..'),
  boot: art('.oooo.', '.okko.', '.okko.', '.okko.', 'okkkko', 'okttto', 'oooooo'),
  hand: art('.ooo.', 'osllo', 'osllo', 'osllo', '.ooo.'),
  cape: art('.oooooo.', 'odrrrrro', 'odrrrrro', 'odrrrrro', 'odrrrrro', 'odrrrrro', 'odrrrro.', 'odrrrro.', 'odrrrro.', '.ooooo..'),
  axe: art('..ooo..', '..oaaao', '..oaawo', '..oaaao', '..oto..', '..oto..', '..oto..', '..oto..', '..oto..', '..ooo..'),
  guardianBody: art('...oooooooooooo...', '..ommmmmmmmmmmo..', '.omvvvvvvvvvvvmo.', 'omvvvttttttvvvmmo', 'omvvttkkkkttvvmmo', 'omvvtkkkkkktvvmmo', 'omvvtktllkktvvmmo', 'omvvtkkkkkktvvmmo', '.omvvttkkttvvvmo.', '..omvvvvvvvvvmo..', '...ooooooooooo...'),
  branch: art('.ooooo.', 'oktttko', 'oktttko', 'oktttko', 'oktttko', 'oktttko', 'oktttko', 'oktttko', 'oktttko', '.ooooo.'),
  fist: art('..oooooo..', '.oktllttko', 'okttllttko', 'okttttttko', 'okttttttko', '.okkkkkko.', '..oooooo..'),
};
export function pixelSize(art: PixelArt) {
  return { width: Math.max(...art.rows.map(row => row.length)), height: art.rows.length };
}
export function paintPixels(context: CanvasRenderingContext2D, art: PixelArt) {
  art.rows.forEach((row, y) => [...row].forEach((cell, x) => {
    if (cell === '.') return;
    context.fillStyle = art.palette[cell];
    context.fillRect(x, y, 1, 1);
  }));
}
export function badgeUrl(art: PixelArt) {
  const { width, height } = pixelSize(art);
  const pixels = art.rows.flatMap((row, y) => [...row].flatMap((cell, x) =>
    cell === '.' ? [] : [`<rect x="${x}" y="${y}" width="1" height="1" fill="${art.palette[cell]}"/>`])).join('');
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${pixels}</svg>`)}`;
}
