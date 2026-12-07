import Phaser from 'phaser';
import { TILE, GAME_H } from '../config';

// Levels are drawn as a grid of characters, then turned into a Phaser tilemap
// using Kenney's Pixel Platformer tiles (18x18).
//
// solid:      #  ground (top row gets grass/sand automatically)   B  baked brick   W  crate
//             -  wooden plank you can jump up through
// background: b  adobe house wall (no collision)   d  door (2 tiles tall)   T  tree trunk   L  leaves (canopy)
// decoration: g  grass   p  small pine   c  cactus   f  flag   j  jewel   s  sign
// water:      ~  water surface   o  deep water
// markers:    P  player start   0-9 used by each episode for NPCs, triggers, etc.

export type Theme = 'grass' | 'sand' | 'stone';

const TOP_TILE: Record<Theme, number> = { grass: 22, sand: 42, stone: 82 };
const FILL_TILE = 122;
const SOLID = '#BW-';

export class LevelGrid {
  cells: string[][];

  constructor(public width: number, public height = 20) {
    this.cells = Array.from({ length: height }, () => Array(width).fill(' '));
  }

  put(x: number, y: number, ch: string) {
    if (x >= 0 && y >= 0 && x < this.width && y < this.height) this.cells[y][x] = ch;
  }

  get(x: number, y: number) {
    return this.cells[y]?.[x] ?? ' ';
  }

  rect(x: number, y: number, w: number, h: number, ch: string) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.put(i, j, ch);
  }

  // solid ground from column x0 up to (not including) x1, with its top at row `top`
  ground(x0: number, x1: number, top = 17) {
    this.rect(x0, top, x1 - x0, this.height - top, '#');
  }

  // a simple mud-brick house in the background, with a door
  house(x: number, w: number, h: number, ground = 17) {
    this.rect(x, ground - h, w, h, 'b');
    this.put(x + Math.floor(w / 2), ground - 1, 'd');
  }

  // a tall cedar: trunk plus a block of leaves
  tree(x: number, ground = 17, height = 9) {
    this.rect(x, ground - height, 1, height, 'T');
    this.rect(x - 2, ground - height - 2, 5, 3, 'L');
  }

  // copy a few lines of ASCII art into the grid (spaces are left alone)
  stamp(x: number, y: number, lines: string[]) {
    lines.forEach((line, j) => [...line].forEach((ch, i) => ch !== ' ' && this.put(x + i, y + j, ch)));
  }
}

export class Level {
  map: Phaser.Tilemaps.Tilemap;
  ground: Phaser.Tilemaps.TilemapLayer;
  back: Phaser.Tilemaps.TilemapLayer;
  water: Phaser.Tilemaps.TilemapLayer;
  markers: Record<string, { x: number; y: number }[]> = {};
  widthPx: number;
  heightPx: number;

  constructor(private scene: Phaser.Scene, private grid: LevelGrid, private theme: Theme) {
    this.map = scene.make.tilemap({ tileWidth: TILE, tileHeight: TILE, width: grid.width, height: grid.height });
    const tiles = this.map.addTilesetImage('tiles', 'tiles', TILE, TILE, 0, 0)!;
    this.back = this.map.createBlankLayer('back', tiles)!.setDepth(2);
    this.ground = this.map.createBlankLayer('ground', tiles)!.setDepth(5);
    this.water = this.map.createBlankLayer('water', tiles)!.setDepth(30).setAlpha(0.8);
    this.widthPx = grid.width * TILE;
    this.heightPx = grid.height * TILE;

    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) this.placeTile(x, y, grid.get(x, y));
    }

    this.ground.setCollisionByExclusion([-1]);
    // planks: only collide when landing on them from above
    this.ground.forEachTile((t) => {
      if (grid.get(t.x, t.y) === '-') t.setCollision(false, false, true, false);
    });
  }

  private placeTile(x: number, y: number, ch: string) {
    const g = this.grid;
    const above = g.get(x, y - 1);
    switch (ch) {
      case '#':
        this.ground.putTileAt(SOLID.includes(above) && above !== '-' ? FILL_TILE : TOP_TILE[this.theme], x, y);
        break;
      case 'B': this.ground.putTileAt(6, x, y); break;
      case 'W': this.ground.putTileAt(26, x, y); break;
      case '-': {
        const l = g.get(x - 1, y) === '-', r = g.get(x + 1, y) === '-';
        this.ground.putTileAt(!l ? 48 : !r ? 50 : 49, x, y);
        break;
      }
      case 'b': this.back.putTileAt(g.get(x, y - 1) === 'b' ? 24 : 4, x, y); break; // adobe (mud-brick) house wall
      case 'd':
        this.back.putTileAt(150, x, y);
        this.back.putTileAt(130, x, y - 1);
        break;
      case 'T': this.back.putTileAt(g.get(x, y + 1) === 'T' ? 116 : 137, x, y); break;
      case 'L': {
        const l = g.get(x - 1, y) === 'L', r = g.get(x + 1, y) === 'L';
        const u = g.get(x, y - 1) === 'L', d = g.get(x, y + 1) === 'L';
        const col = !l ? 0 : !r ? 2 : 1;
        const row = !u ? [17, 18, 19] : !d ? [57, 58, 59] : [37, 38, 39];
        this.back.putTileAt(row[col], x, y);
        break;
      }
      case 'g': this.back.putTileAt(125, x, y); break;
      case 'p': this.back.putTileAt(126, x, y); break;
      case 'c': this.back.putTileAt(127, x, y); break;
      case 'f': this.back.putTileAt(111, x, y); break;
      case 'j': this.back.putTileAt(67, x, y); break;
      case 's': this.back.putTileAt(87, x, y); break;
      case '~': this.water.putTileAt(33, x, y); break;
      case 'o': this.water.putTileAt(73, x, y); break;
      case ' ': break;
      default:
        // markers
        (this.markers[ch] ??= []).push({ x: x * TILE + TILE / 2, y: y * TILE + TILE });
    }
  }

  marker(ch: string, i = 0) {
    const m = this.markers[ch]?.[i];
    if (!m) throw new Error(`missing marker ${ch}`);
    return m;
  }

  // add or remove a solid brick at runtime (used for building and breaking things)
  setBrick(x: number, y: number, solid: boolean) {
    if (solid) this.ground.putTileAt(6, x, y).setCollision(true);
    else this.ground.removeTileAt(x, y);
  }

  isWater(px: number, py: number) {
    return !!this.water.getTileAtWorldXY(px, py);
  }

  isSolid(px: number, py: number) {
    return !!this.ground.getTileAtWorldXY(px, py);
  }

  destroy() {
    this.map.destroy();
  }
}

// Parallax background made from Kenney's background tiles.
// 'desert' = orange dunes, 'green' = hills and trees, 'pale' = clouds.
export function drawBackground(scene: Phaser.Scene, kind: 'desert' | 'green' | 'pale', worldWidth: number) {
  const set = {
    desert: { sky: 0xfbc97b, hills: [12, 13], fill: [20, 21] },
    green: { sky: 0x7ff0a5, hills: [14, 15], fill: [22, 23] },
    pale: { sky: 0xdff6f5, hills: [8, 9, 10, 11], fill: [16, 17, 18, 19] },
  }[kind];
  scene.cameras.main.setBackgroundColor(set.sky);
  const scale = 3;
  const size = 24 * scale;
  const factor = 0.3;
  const count = Math.ceil((worldWidth * factor + scene.scale.width) / size) + 1;
  const hillsY = GAME_H - size * 2.2;
  const images: Phaser.GameObjects.Image[] = [];
  for (let i = 0; i < count; i++) {
    images.push(scene.add.image(i * size, hillsY, 'bg', set.hills[i % set.hills.length]));
    images.push(scene.add.image(i * size, hillsY + size, 'bg', set.fill[i % set.fill.length]));
    images.push(scene.add.image(i * size, hillsY + size * 2, 'bg', set.fill[i % set.fill.length]));
  }
  images.forEach((img) => img.setOrigin(0).setScale(scale).setScrollFactor(factor, 0).setDepth(-10));
  return images;
}
