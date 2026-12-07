import Phaser from 'phaser';
import { Narrative } from './narrative';
import { HeroRig, Effects } from './presentation';
import { episodes } from './episodes';
import { soundscape } from './audio';
const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const audio = soundscape;
type Pickup = { image: Phaser.GameObjects.Container; x: number; y: number; taken: boolean; kind: string };
/** Nine short authored episodes; Cedar keeps its more elaborate Forest scene. */
export class Chapter extends Phaser.Scene {
  index = 0;
  episode = episodes[0] as typeof episodes[number];
  player!: Phaser.Physics.Arcade.Sprite;
  rig!: HeroRig;
  friend?: HeroRig;
  enemyArt?: HeroRig | Phaser.GameObjects.Container;
  narrative!: Narrative;
  terrain!: Phaser.Physics.Arcade.StaticGroup;
  keys!: Record<string, Phaser.Input.Keyboard.Key>;
  fx!: Effects;
  phase = 0; started = false; paused = false; modal = false; complete = false;
  timeActive = 0; health = 3; lastHit = -9999; lastAttack = -9999; checkpoint = 120;
  callback = () => {};
  collectibles: Pickup[] = []; collected = 0;
  gate?: Phaser.GameObjects.Rectangle; lift = 0;
  enemyX = 740; enemyState = 'warn'; enemyDue = 0; enemyDirection = -1; hits = 0; held = false;
  crackX = -100; crackDue = 0; crack?: Phaser.GameObjects.Rectangle;
  boat?: Phaser.GameObjects.Rectangle; strokes = 0;
  water?: Phaser.GameObjects.Rectangle; floodStart = 0;
  sleepStart = 0; sleepResists = 0; sleepShade?: Phaser.GameObjects.Rectangle;
  bread: Phaser.GameObjects.Rectangle[] = [];
  plant?: Phaser.GameObjects.Container; serpent?: Phaser.GameObjects.Container; lossDue = 0;
  swim = false; breath = 0; jumpDown = false; lastGround = -9999; jumpBuffer = -9999;
  banner!: Phaser.GameObjects.Text; pointer: Record<string, boolean> = {};
  deer: Phaser.GameObjects.Container[] = [];
  constructor() { super('Chapter'); }
  init(input: { index?: number }) {
    this.index = input.index || 0; this.episode = episodes[this.index];
    this.phase = 0; this.started = false; this.paused = false; this.modal = false; this.complete = false;
    this.timeActive = 0; this.health = 3; this.lastHit = -9999; this.lastAttack = -9999; this.checkpoint = 120;
    this.collectibles = []; this.collected = 0; this.lift = 0; this.gate = undefined;
    this.enemyX = 740; this.enemyState = 'warn'; this.enemyDue = 0; this.hits = 0; this.held = false;
    this.crack = undefined; this.crackX = -100; this.crackDue = 0;
    this.boat = undefined; this.strokes = 0; this.water = undefined; this.bread = [];
    this.sleepResists = 0; this.sleepShade = undefined; this.serpent = undefined; this.plant = undefined;
    this.swim = false; this.breath = 0; this.jumpDown = false; this.lastGround = -9999; this.jumpBuffer = -9999;
    this.friend = undefined; this.enemyArt = undefined; this.deer = []; this.pointer = {};
  }
  preload() {
    this.load.json('campaign-story', 'campaign.json');
    this.load.spritesheet('kenney-world', 'art/kenney/pixel-platformer.png', { frameWidth: 18, frameHeight: 18 });
  }
  create() {
    this.fx = new Effects(this);
    this.physics.world.setBounds(0, 0, 2200, 650);
    this.terrain = this.physics.add.staticGroup();
    if (!this.textures.exists('campaign-body')) {
      const g = this.make.graphics({ x: 0, y: 0 }); g.fillStyle(0xffffff); g.fillRect(0, 0, 24, 52);
      g.generateTexture('campaign-body', 24, 52); g.destroy();
    }
    this.drawLevel();
    this.player = this.physics.add.sprite(120, 410, 'campaign-body').setAlpha(0).setCollideWorldBounds(true);
    this.player.setMaxVelocity(310, 800); this.physics.add.collider(this.player, this.terrain);
    this.rig = new HeroRig(this, this.index !== 1);
    this.rig.update(120, 436, 0, 0, true, 0);
    this.keys = this.input.keyboard!.addKeys('A,D,W,S,SPACE,E,X,J,ESC,LEFT,RIGHT,UP,DOWN') as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.addCapture(['SPACE', 'UP', 'DOWN', 'LEFT', 'RIGHT']);
    this.cameras.main.setBounds(0, 0, 2200, 540).startFollow(this.player, true, 0.12, 0.12, -180, 0);
    this.banner = this.add.text(480, 56, '', { fontFamily: 'monospace', fontSize: '16px', color: '#fff6cf', backgroundColor: '#252735', padding: { x: 8, y: 5 } }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(20);
    this.narrative = new Narrative(this.cache.json.get('campaign-story'), () => { if (!this.paused && !this.modal) this.physics.resume(); this.callback(); });
    $('#cover').hidden = false; $('#ending').hidden = true; $('#modal').hidden = true;
    $('#cover h1').textContent = this.episode.title; $('#cover p').textContent = this.episode.intro;
    $('#start').textContent = 'START EPISODE'; $('#resume').hidden = true;
    $('#start').onclick = () => this.begin();
    $('#restart').onclick = () => this.scene.restart({ index: this.index });
    $('#reflect').hidden = true;
    $('#pause').textContent = 'PAUSE'; $('#pause').onclick = () => this.togglePause();
    $('#journal').onclick = () => this.sources();
    $('#close').onclick = () => { this.modal = false; $('#modal').hidden = true; if (!this.paused && !this.narrative.active) this.physics.resume(); };
    $('#sound').textContent = audio.enabled ? 'SOUND ON' : 'SOUND OFF';
    $('#sound').onclick = () => { $('#sound').textContent = audio.toggle() ? 'SOUND ON' : 'SOUND OFF'; };
    document.querySelectorAll<HTMLButtonElement>('[data-key]').forEach(button => {
      const name = button.dataset.key!;
      button.onpointerdown = e => { e.preventDefault(); this.pointer[name] = true; button.setPointerCapture(e.pointerId); };
      button.onpointerup = button.onpointercancel = () => { this.pointer[name] = false; };
    });
    const blur = () => { this.pointer = {}; if (this.started && !this.narrative.active && !this.paused && !this.complete && !this.modal) this.togglePause(); };
    window.addEventListener('blur', blur); this.events.once('shutdown', () => window.removeEventListener('blur', blur));
    this.objective(this.episode.goal); this.physics.pause();
    if (import.meta.env.DEV) (window as unknown as { chapter: () => Chapter }).chapter = () => this;
  }
  ground(x: number, y: number, width: number, height = 75) {
    const body = this.add.rectangle(x + width / 2, y + height / 2, width, height, this.episode.earth).setDepth(2);
    this.terrain.add(body);
    this.add.tileSprite(x, y, width / 2, height / 2, 'kenney-world', 4).setOrigin(0).setScale(2).setTint(this.episode.earth).setDepth(2);
    this.add.tileSprite(x, y, width / 2, 18, 'kenney-world', [0, 2, 4, 5, 9].includes(this.index) ? 42 : 2).setOrigin(0).setScale(2).setDepth(3);
  }
  label(x: number, y: number, value: string) {
    return this.add.text(x, y, value, { fontFamily: 'monospace', fontSize: '12px', color: '#fff6cf', backgroundColor: '#252735', padding: { x: 4, y: 3 } }).setOrigin(0.5).setDepth(6);
  }
  npc(x: number, name: string, tint = 0xffffff) {
    const rig = new HeroRig(this, false, name); rig.arm.setVisible(false); rig.root.setDepth(5);
    rig.update(x, 465, 0, 0, true, 0); rig.torso.list.forEach(child => { if (child instanceof Phaser.GameObjects.Image) child.setTint(tint); });
    this.label(x, 385, name); return rig;
  }
  item(x: number, y: number, kind: string, color = 0xf8cb45) {
    const image = this.add.container(x, y).setDepth(7);
    image.add([this.add.rectangle(0, 0, 20, 22, 0x252735), this.add.rectangle(0, -1, 14, 16, color)]);
    this.label(x, y - 28, kind.toUpperCase());
    const pickup = { image, x, y, taken: false, kind }; this.collectibles.push(pickup); return image;
  }
  drawLevel() {
    this.add.rectangle(0, 0, 960, 540, this.episode.sky).setOrigin(0).setScrollFactor(0).setDepth(-10);
    const city = [0, 2, 4, 5, 9].includes(this.index);
    for (let x = 0; x < 2400; x += 160) {
      if (city && (this.index !== 9 || x > 1450)) {
        const h = 130 + (x % 3) * 30;
        this.add.rectangle(x, 465 - h / 2, 130, h, 0x65594e).setDepth(-3);
        for (let y = 465 - h; y < 460; y += 24)
          for (let xx = x - 60; xx < x + 60; xx += 30)
            this.add.rectangle(xx + (y % 2 ? 8 : 0), y, 25, 18, this.index === 9 ? 0xb78758 : 0x8b6b51).setDepth(-2);
      } else {
        const g = this.add.graphics().setDepth(-3);
        if (this.index === 6 || this.index === 7) {
          g.fillStyle(this.index === 7 ? 0x30384b : 0x777365);
          g.fillRect(x - 35, 345, 150, 120); g.fillRect(x - 10, 280, 100, 65); g.fillRect(x + 15, 245, 50, 35);
        } else if (this.index === 8 || this.index === 9) {
          g.fillStyle(0x365b83); g.fillRect(x - 20, 330, 180, 135);
          g.fillStyle(0x80b3bd); g.fillRect(x, 352, 60, 4); g.fillRect(x + 90, 390, 40, 4);
        } else {
          g.fillStyle(0x41665b); g.fillRect(x, 295, 24, 170); g.fillRect(x - 30, 260, 84, 52); g.fillRect(x - 14, 224, 52, 40);
        }
      }
    }
    if (this.index === 5) {
      this.add.rectangle(1100, 225, 2200, 450, 0x695c55).setDepth(-1);
      for (let x = 220; x < 2200; x += 500) {
        this.add.rectangle(x, 220, 95, 100, 0x252735).setDepth(0);
        this.add.rectangle(x, 220, 8, 100, 0xa78b60).setDepth(0);
        this.add.rectangle(x, 220, 95, 8, 0xa78b60).setDepth(0);
      }
    }
    if (this.index === 7) this.add.rectangle(650, 60, 1300, 120, 0x252735).setDepth(0);
    if (this.index === 2) {
      this.add.rectangle(740, 370, 100, 190, 0x463539).setDepth(0);
      this.add.rectangle(740, 280, 130, 25, 0xc28e60).setDepth(0);
      this.add.rectangle(690, 375, 20, 180, 0xc28e60).setDepth(0);
      this.add.rectangle(790, 375, 20, 180, 0xc28e60).setDepth(0);
    }
    if (this.index === 8) {
      this.add.rectangle(1770, 420, 220, 75, 0x775133).setDepth(0);
      this.add.rectangle(1770, 380, 260, 15, 0xc69860).setDepth(1);
      this.add.rectangle(1770, 430, 190, 8, 0xc69860).setDepth(1);
    }
    if ([1, 6, 7].includes(this.index)) {
      const spans = this.index === 7 ? [[0, 650], [780, 200], [1100, 230], [1460, 100], [2000, 200]] : [[0, 620], [760, 360], [1250, 350], [1760, 440]];
      spans.forEach(([x, width]) => this.ground(x, 465, width));
      if (this.index === 7) [[650, 400, 70], [980, 380, 70], [1330, 400, 70]].forEach(([x, y, w]) => this.ground(x, y, w, 18));
      else [[650, 400, 70], [1140, 390, 70], [1630, 400, 65]].forEach(([x, y, w]) => this.ground(x, y, w, 18));
    } else if (this.index === 9) { this.ground(0, 465, 380); this.ground(1280, 465, 920); }
    else this.ground(0, 465, 2200);
    if (this.index === 0) {
      this.npc(300, 'WORKER'); this.npc(690, 'CITIZEN'); this.npc(1960, 'WORKERS');
      this.gate = this.add.rectangle(530, 405, 34, 120, 0x654633).setDepth(6); this.terrain.add(this.gate);
      [[730, 390, 120], [880, 320, 110], [1030, 250, 150]].forEach(([x, y, w]) => this.ground(x, y, w, 18));
      this.item(1100, 225, 'water', 0x46bac9);
    } else if (this.index === 1) {
      this.npc(320, 'SHAMHAT', 0xffd0b0); this.npc(560, 'CAMP'); this.npc(2020, 'SHEPHERD');
      for (let i = 0; i < 3; i++) {
        const d = this.add.container(440 + i * 80, 455).setDepth(5);
        d.add([this.add.rectangle(0, -10, 32, 16, 0xa66e43), this.add.rectangle(15, -24, 12, 20, 0xc99a5e), this.add.rectangle(-10, 3, 5, 18, 0x53352d), this.add.rectangle(10, 3, 5, 18, 0x53352d)]); this.deer.push(d);
      }
    } else if (this.index === 2) {
      this.enemyArt = new HeroRig(this, false); this.enemyArt.update(740, 465, 0, 0, true, 0); this.label(740, 350, 'ENKIDU / THE DOOR');
    } else if (this.index === 4) {
      this.friend = this.npc(190, 'ENKIDU');
      const bull = this.add.container(740, 465).setDepth(9);
      const g = this.add.graphics(); g.fillStyle(0x252735); g.fillRect(-55, -66, 100, 48); g.fillRect(-62, -52, 40, 48);
      g.fillStyle(0xb76b48); g.fillRect(-49, -60, 88, 38); g.fillRect(-58, -46, 34, 34);
      g.fillStyle(0xf9d889); g.fillRect(-65, -70, 12, 28); g.fillRect(-25, -70, 12, 28);
      g.fillStyle(0x252735); g.fillRect(-36, -24, 16, 24); g.fillRect(20, -24, 16, 24);
      g.fillStyle(0xffffff); g.fillRect(-55, -43, 10, 8); g.fillStyle(0x252735); g.fillRect(-55, -41, 4, 4); bull.add(g); this.enemyArt = bull;
    } else if (this.index === 5) {
      this.friend = this.npc(340, 'ENKIDU'); this.friend.root.setAngle(90).setPosition(330, 435);
      this.add.rectangle(340, 453, 120, 20, 0x7d513a).setDepth(4);
      [[750, 390, 160], [950, 330, 170], [1280, 390, 100], [1430, 310, 130]].forEach(([x, y, w]) => this.ground(x, y, w, 18));
      this.item(1020, 305, 'water', 0x46bac9); this.item(1490, 285, 'blanket', 0xdc5844);
    } else if (this.index === 6) {
      this.label(320, 400, 'AN EMPTY PLACE'); this.label(970, 400, 'SHELTER'); this.label(2040, 400, 'TOWARD MASHU');
      this.add.rectangle(325, 455, 60, 18, 0x775133); this.add.rectangle(960, 425, 35, 80, 0x677081);
    } else if (this.index === 7) {
      this.npc(320, 'SCORPION GUARDIAN', 0xe7b67c); this.npc(1480, 'SIDURI', 0xddbcff); this.npc(2100, 'UR-SHANABI');
      this.add.rectangle(1780, 500, 440, 80, 0x324f91).setDepth(1);
      this.boat = this.add.rectangle(1540, 448, 90, 20, 0x9f653d).setDepth(7);
    } else if (this.index === 8) {
      this.npc(300, 'UTNAPISHTIM', 0xc7d9ff);
      [[520, 390, 140], [780, 315, 140], [1090, 365, 140], [1390, 290, 140], [1670, 370, 200]].forEach(([x, y, w]) => this.ground(x, y, w, 18));
      this.item(590, 365, 'grain'); this.item(850, 290, 'seed', 0x79af54); this.item(1160, 340, 'tools', 0xcccccc); this.item(1460, 265, 'water', 0x46bac9);
      this.label(1820, 320, 'ARK'); this.label(2000, 410, 'SLEEPING MAT');
      this.water = this.add.rectangle(1100, 650, 2200, 260, 0x447cac, 0.8).setDepth(8);
      this.sleepShade = this.add.rectangle(0, 0, 960, 540, 0x272d48, 0).setOrigin(0).setScrollFactor(0).setDepth(15);
    } else if (this.index === 9) {
      this.npc(300, 'UR-SHANABI'); this.npc(2080, 'UR-SHANABI');
      this.add.rectangle(830, 425, 900, 230, 0x286d8c, 0.8).setDepth(1);
      this.label(850, 290, 'THE DEEP'); this.label(1400, 390, 'BATHING POOL'); this.label(2050, 330, 'THE WALLS OF URUK');
      this.plant = this.item(900, 430, 'plant', 0x9ee859);
      this.ground(1800, 390, 120, 18); this.ground(1980, 320, 220, 18);
      this.serpent = this.add.container(1610, 451).setVisible(false).setDepth(10);
      this.serpent.add([this.add.rectangle(0, 0, 70, 10, 0x79af54), this.add.rectangle(-32, -5, 16, 15, 0xa0d05b), this.add.rectangle(-37, -8, 3, 3, 0x252735)]);
    }
  }
  begin() { $('#cover').hidden = true; this.started = true; this.physics.resume(); this.objective(this.episode.goal); }
  objective(text: string) { $('#objective').textContent = text; }
  talk(knot: string, after: () => void = () => {}) {
    this.callback = after; this.player.setVelocity(0).setAccelerationX(0); this.physics.pause();
    $('#prompt').textContent = ''; this.banner.setText('').setVisible(false); this.narrative.start(knot);
  }
  finish(knot: string) {
    this.phase = 99;
    this.talk(knot, () => {
      this.complete = true; this.physics.pause(); $('#ending').hidden = false;
      $('#ending h2').textContent = this.index === 9 ? 'BACK TO URUK' : 'EPISODE COMPLETE';
      $('#ending-text').textContent = this.index === 9 ? 'The wall remains. Gilgamesh returns mortal, with a different understanding of what can endure.' : this.episode.theme;
      window.dispatchEvent(new CustomEvent('gilgamesh-complete', { detail: this.index }));
    });
  }
  togglePause() {
    if (!this.started || this.narrative.active || this.complete || this.modal) return;
    this.paused = !this.paused; $('#pause').textContent = this.paused ? 'RESUME' : 'PAUSE';
    this.banner.setText(this.paused ? 'PAUSED' : '').setVisible(this.paused); this.paused ? this.physics.pause() : this.physics.resume();
  }
  sources() {
    this.modal = true; this.physics.pause(); $('#modal').hidden = false;
    $('#modal-content').innerHTML = '<h2>CONTROLS / CREDITS</h2><p>Arrows or A/D: move. Up/Space: jump. E: speak or interact. X: use strength. Down/S: dive. Escape: pause. Every episode can be selected from the menu.</p><p>Phaser handles movement and rendering; Ink/inkjs runs dialogue. Environment tiles: Kenney Pixel Platformer 1.2, CC0. Small-grid characters and synthesized sound are original code. No Nintendo assets are used.</p><p>Quotations show their supplied page, tablet and line references. Supplied wording has not been independently checked against the edition. Suspect words are omitted using labelled excerpts; the complete transcription remains in docs/QUOTE_CATALOGUE.md. Other dialogue and the minigames are original adaptations.</p><p>Care cannot cure Enkidu; the sleep trial and serpent loss follow fixed literary outcomes. Those scenes do not hide a winning input. Your choices change the conversation.</p>';
  }
  hit() {
    if (this.timeActive - this.lastHit < 1200) return;
    this.lastHit = this.timeActive; this.health--; audio.note(90); this.fx.burst(this.player.x, this.player.y, 0xdc5844, 6, 30);
    if (this.health <= 0) { this.health = 3; this.hits = 0; this.enemyState = 'warn'; this.enemyDue = this.timeActive + 1100; this.enemyX = 740; this.held = false; this.player.setPosition(120, 410).setVelocity(0); }
    $('#health').textContent = '♥ '.repeat(this.health);
  }
  resetFall() {
    this.player.body!.enable = true; this.player.setPosition(this.checkpoint, 400).setVelocity(0); this.player.body!.gravity.y = 0;
    this.swim = false; (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
    if (this.index === 9 && this.phase === 1) {
      this.collected = 0; this.collectibles.forEach(p => { p.taken = false; p.image.setVisible(true); }); this.breath = this.timeActive;
    }
    this.fx.burst(this.checkpoint, 450, 0xf8cb45, 8, 30);
    this.objective('Try the crossing again. Your conversation progress is kept.');
  }
  near(x: number, y = 439, radius = 78) { return Math.abs(this.player.x - x) < radius && Math.abs(this.player.y - y) < 90; }
  prompt(x: number, text: string, interact: boolean, action: () => void, y = 439) {
    if (this.near(x, y)) { $('#prompt').textContent = `E / ${text}`; if (interact) action(); }
  }
  collect(kind?: string) {
    for (const item of this.collectibles) {
      if (item.taken || (kind && item.kind !== kind)) continue;
      if (Math.abs(this.player.x - item.x) < 42 && Math.abs(this.player.y - item.y) < 48) {
        item.taken = true; item.image.setVisible(false); this.collected++; audio.note(440); this.fx.burst(item.x, item.y, 0xf8cb45, 8, 30);
      }
    }
  }
  encounter(delta: number, interact: boolean, attack: boolean) {
    const wrestling = this.index === 2;
    const now = this.timeActive;
    this.player.x = Phaser.Math.Clamp(this.player.x, 45, 895);
    this.cameras.main.stopFollow(); this.cameras.main.setScroll(0, 0);
    if (this.enemyState === 'warn') {
      this.banner.setText(wrestling ? 'ENKIDU BRACES / JUMP HIS RUSH' : 'HORNS LOWER / JUMP THE CHARGE');
      if (now > this.enemyDue) { this.enemyState = 'charge'; this.enemyDirection = this.player.x < this.enemyX ? -1 : 1; this.enemyDue = now + 1500; }
    } else if (this.enemyState === 'charge') {
      this.enemyX += this.enemyDirection * (wrestling ? 400 : 480) * delta / 1000;
      if (Math.abs(this.player.x - this.enemyX) < (wrestling ? 38 : 65) && this.player.y > 386) this.hit();
      if (this.enemyX < 70 || this.enemyX > 835 || now > this.enemyDue) {
        this.enemyX = Phaser.Math.Clamp(this.enemyX, 70, 835); this.enemyState = 'rest'; this.enemyDue = now + (wrestling ? 2500 : 3900); this.held = false;
        if (!wrestling) { this.crackX = this.player.x; this.crackDue = now + 800; this.crack?.destroy(); this.crack = this.add.rectangle(this.crackX, 462, 75, 6, 0xf8cb45).setDepth(10); }
      }
    } else {
      this.banner.setText(wrestling ? `X / MEET HIS STRENGTH  ${this.hits}/3` : this.held ? 'ENKIDU HOLDS IT / X BESIDE THE BULL' : 'E BESIDE ENKIDU / THEN X BESIDE THE BULL');
      if (!wrestling && this.near(190) && interact) { this.held = true; this.fx.burst(190, 400, 0xf8cb45); }
      if (attack && Math.abs(this.player.x - this.enemyX) < (wrestling ? 95 : 125) && this.player.y > 365 && (wrestling || this.held)) {
        this.hits++; this.fx.burst(this.enemyX, 410, 0xf8cb45, 12, 50); audio.note(180);
        if (this.hits >= (wrestling ? 3 : 4)) { this.finish(wrestling ? 'e2_mid' : 'e4_end'); return; }
        this.enemyState = 'warn'; this.enemyDue = now + 1000;
      } else if (now > this.enemyDue) { this.enemyState = 'warn'; this.enemyDue = now + 1000; }
    }
    if (!wrestling && this.crack && now > this.crackDue && now < this.crackDue + 1600) {
      this.crack.setFillStyle(0x252735).setDisplaySize(75, 18);
      if (Math.abs(this.player.x - this.crackX) < 48 && this.player.y > 414) this.hit();
    }
    if (this.enemyArt instanceof HeroRig) this.enemyArt.update(this.enemyX, 465, this.enemyState === 'charge' ? this.enemyDirection * 250 : 0, 0, true, now, 9999, 9999, this.player.x < this.enemyX ? -1 : 1);
    else this.enemyArt?.setPosition(this.enemyX, 465).setScale(this.enemyDirection < 0 ? 1 : -1, 1);
    this.objective(wrestling ? `Matched exchanges ${this.hits}/3` : `Shared attacks ${this.hits}/4`);
  }
  advance(interact: boolean, attack: boolean, delta: number) {
    const i = this.index, phase = this.phase, now = this.timeActive;
    if (phase === 0) {
      this.prompt(i === 4 ? 190 : i === 5 ? 340 : 300, 'SPEAK', interact, () => {
        this.phase = 1;
        this.talk(`e${i}_intro`, () => { this.enemyDue = this.timeActive + 1300; this.floodStart = this.timeActive; this.breath = this.timeActive; this.objective(["Hold X beside the fallen beam", "Reach the human camp / E for bread", "Meet Enkidu’s rush, then counter with X", "", "Jump the charge / work with Enkidu", "Bring water from the upper shelf", "Cross the broken path / rest at the shelter", "Cross the dark ledges / find Siduri", "Gather four provisions / board the ark", "Dive for the plant / surface at the far bank"][this.index]); });
      }); return;
    }
    if (i === 0) {
      if (phase === 1 && this.gate) {
        this.objective('Hold X beside the fallen beam');
        if (this.near(475) && (this.keys.X.isDown || this.pointer.attack)) { this.lift += delta; this.gate.y = 405 - Math.min(this.lift / 12, 100); (this.gate.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject(); }
        if (this.lift > 1200) { this.gate.destroy(); this.gate = undefined; this.phase = 2; this.objective('Speak to the citizen beyond the gate'); }
      } else if (phase === 2) this.prompt(690, 'LISTEN', interact, () => { this.phase = 3; this.talk('e0_mid', () => this.objective('Climb to the water / carry it to the workers')); });
      else if (phase === 3) { this.collect('water'); if (this.collected) this.prompt(1960, 'GIVE WATER / LISTEN', interact, () => this.finish('e0_end')); }
    } else if (i === 1) {
      this.deer.forEach(d => { if (this.player.x > 200) d.x += delta * 0.38; });
      if (phase === 1) this.prompt(560, 'BREAD AT THE CAMP', interact, () => { this.phase = 2; this.checkpoint = 560; this.talk('e1_mid', () => this.objective('Carry grain across the ledges / reach the shepherd')); });
      else this.prompt(2020, 'JOIN THE WATCH', interact, () => this.finish('e1_end'));
    } else if (i === 2 || i === 4) this.encounter(delta, interact, attack);
    else if (i === 5) {
      if (phase === 1) { this.objective('Bring water from the upper shelf'); this.collect('water'); if (this.collectibles[0].taken) this.prompt(340, 'OFFER WATER', interact, () => { this.phase = 2; this.talk('e5_water'); }); }
      else if (phase === 2) { this.objective('Bring the blanket / return to Enkidu'); this.collect('blanket'); if (this.collectibles[1].taken) this.prompt(340, 'COVER HIM', interact, () => { this.phase = 3; this.talk('e5_blanket'); }); }
      else { this.objective('Stay beside Enkidu'); this.prompt(340, 'SIT WITH HIM', interact, () => this.finish('e5_end')); }
      if (attack) this.banner.setText('STRENGTH CANNOT CURE THIS. YOU CAN STAY.');
    } else if (i === 6) {
      this.banner.setText(Math.sin(now / 1800) > 0.4 ? 'HEADWIND / KEEP YOUR FOOTING' : 'A MOMENT OF SHELTER');
      if (phase === 1) this.prompt(970, 'REST / REMEMBER', interact, () => { this.phase = 2; this.checkpoint = 970; this.talk('e6_mid'); });
      else this.prompt(2040, 'CONTINUE TOWARD MASHU', interact, () => this.finish('e6_end'));
    } else if (i === 7) {
      if (phase === 1) this.prompt(1480, 'SIDURI / UR-SHANABI', interact, () => { this.phase = 2; this.checkpoint = 1480; this.talk('e7_mid', () => { this.player.setPosition(1540, 410); (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(false); }); });
      else if (phase === 2) {
        this.player.setVelocity(0).setAccelerationX(0); this.player.setPosition(1540 + this.strokes * 100, 410); this.boat!.x = this.player.x;
        const beat = now % 1400; const ready = beat > 550 && beat < 1100;
        this.banner.setText(`${ready ? '[ E / ROW NOW ]' : '[ WAIT FOR GREEN ]'}  ${this.strokes}/5`).setColor(ready ? '#9ee859' : '#ffffff');
        if (interact) {
          if (ready) { this.strokes++; audio.note(330); } else { this.strokes = 0; this.fx.burst(this.player.x, 448, 0x46bac9); }
          if (this.strokes === 5) { this.phase = 3; this.checkpoint = 2050; this.player.setPosition(2050, 410); (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(true); this.banner.setText(''); }
        }
      } else this.prompt(2100, 'THE FARTHER SHORE', interact, () => this.finish('e7_end'));
    } else if (i === 8) {
      if (phase === 1) {
        this.collect(); const remaining = Math.max(0, 38 - (now - this.floodStart) / 1000);
        this.water!.y = 650 - (38 - remaining) * 4;
        this.banner.setText(`PROVISIONS ${this.collected}/4 / FLOOD ${Math.ceil(remaining)}s`);
        if (remaining === 0) { this.floodStart = now; this.collected = 0; this.collectibles.forEach(p => { p.taken = false; p.image.setVisible(true); }); this.player.setPosition(350, 400); this.objective('The flood overtook this retelling. Try the ark route again.'); }
        if (this.collected === 4) this.prompt(1800, 'BOARD THE ARK', interact, () => { this.phase = 2; this.water!.setVisible(false); this.talk('e8_mid', () => this.objective('Sit on the sleeping mat')); }, 340);
      } else if (phase === 2) this.prompt(2000, 'TRY TO STAY AWAKE', interact, () => { this.phase = 3; this.sleepStart = now; this.sleepResists = 0; this.rig.root.scaleY = 0.7; this.player.setPosition(2000, 438); });
      else if (phase === 3) {
        this.player.setVelocity(0).setAccelerationX(0);
        if (interact) { this.sleepResists++; audio.note(200); }
        const age = now - this.sleepStart; const days = Math.min(7, Math.floor(age / 1300));
        while (this.bread.length < days) this.bread.push(this.add.rectangle(1880 + this.bread.length * 25, 451, 18, 10, 0xd3ad65).setDepth(10));
        this.sleepShade!.setAlpha(Math.min(0.65, age / 14000));
        this.banner.setText(`SLEEP APPROACHES / ${days} LOAVES / EFFORT ${this.sleepResists}`);
        if (age > 9400) { this.sleepShade!.setAlpha(0.2); this.finish('e8_end'); }
      }
    } else if (i === 9) {
      if (phase === 1) {
        if (this.player.x > 380 && this.player.x < 1280) {
          if (!this.swim) { this.swim = true; this.breath = now; }
          (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
          const up = this.keys.UP.isDown || this.keys.W.isDown || this.keys.SPACE.isDown || this.pointer.jump;
          const down = this.keys.DOWN.isDown || this.keys.S.isDown || this.pointer.down;
          this.player.setVelocityY(up ? -150 : down ? 150 : 25); this.player.y = Phaser.Math.Clamp(this.player.y, 310, 490);
          this.banner.setText(`BREATH ${Math.max(0, Math.ceil(18 - (now - this.breath) / 1000))} / ${this.collected ? 'PLANT FOUND / SURFACE AT FAR BANK' : 'FIND THE PLANT'}`);
          this.collect('plant'); if (now - this.breath > 18000) this.resetFall();
        } else { this.swim = false; (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(true); }
        if (this.collected) this.prompt(1400, 'REST AT THE POOL', interact, () => { this.phase = 2; this.checkpoint = 1400; this.talk('e9_mid'); });
      } else if (phase === 2) this.prompt(1400, 'SET DOWN THE PLANT / BATHE', interact, () => {
        this.phase = 3; this.lossDue = now + 2200; this.plant!.setVisible(true).setPosition(1450, 440);
        this.serpent!.setVisible(true); this.tweens.add({ targets: this.serpent, x: 1450, duration: 1300 });
        this.player.setVelocity(0); this.objective('The serpent takes the plant. There is no saving input.');
      });
      else if (phase === 3) {
        this.player.setVelocity(0).setAccelerationX(0);
        if (now > this.lossDue) { this.phase = 4; this.plant!.setVisible(false); this.tweens.add({ targets: this.serpent, x: 1700, alpha: 0, duration: 700 }); this.talk('e9_loss', () => this.objective('Climb the walls / speak to Ur-shanabi')); }
      } else this.prompt(2080, 'SURVEY THE BRICKWORK', interact, () => this.finish('e9_end'), 294);
    }
  }
  update(_time: number, delta: number) {
    if (!this.player) return;
    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) this.togglePause();
    if (Phaser.Input.Keyboard.JustDown(this.keys.J)) this.sources();
    if (!this.started || this.narrative.active || this.paused || this.complete || this.modal) return;
    this.timeActive += Math.min(delta, 50);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const left = this.keys.A.isDown || this.keys.LEFT.isDown || this.pointer.left;
    const right = this.keys.D.isDown || this.keys.RIGHT.isDown || this.pointer.right;
    const jumping = this.keys.W.isDown || this.keys.UP.isDown || this.keys.SPACE.isDown || this.pointer.jump;
    const direction = (right ? 1 : 0) - (left ? 1 : 0);
    const locked = (this.index === 7 && this.phase === 2) || (this.index === 8 && this.phase === 3) || (this.index === 9 && this.phase === 3);
    this.player.setAccelerationX(locked ? 0 : direction * 1500).setDragX(1700);
    this.player.setMaxVelocity(this.index === 1 && this.phase > 1 ? 245 : 310, 800);
    if (this.index === 6 && Math.sin(this.timeActive / 1800) > 0.4) this.player.setAccelerationX(direction * 1500 - 550);
    if (body.blocked.down) this.lastGround = this.timeActive;
    if (jumping && !this.jumpDown) this.jumpBuffer = this.timeActive;
    if (!locked && !this.swim && this.timeActive - this.jumpBuffer < 130 && this.timeActive - this.lastGround < 100) { this.player.setVelocityY(-540); this.jumpBuffer = -9999; this.lastGround = -9999; audio.note(270); }
    if (!jumping && this.jumpDown && body.velocity.y < -220) this.player.setVelocityY(-220);
    this.jumpDown = !!jumping;
    if (direction) this.player.setFlipX(direction < 0);
    this.rig.update(this.player.x, this.player.y + 26, body.velocity.x, body.velocity.y, body.blocked.down, this.timeActive, this.timeActive - this.lastAttack, this.timeActive - this.lastHit, this.player.flipX ? -1 : 1);
    if (this.player.y > 585) this.resetFall();
    const interact = Phaser.Input.Keyboard.JustDown(this.keys.E) || this.pointer.interact;
    const attack = Phaser.Input.Keyboard.JustDown(this.keys.X) || this.pointer.attack;
    if (attack) this.lastAttack = this.timeActive;
    this.pointer.interact = false;
    $('#prompt').textContent = '';
    this.advance(!!interact, !!attack, Math.min(delta, 50));
    this.banner.setVisible(!!this.banner.text);
  }
}
