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
    this.physics.world.setBounds(0, 0, 1280, 650);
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
    this.cameras.main.setBounds(0, 0, 1280, 540).startFollow(this.player, true, 0.12, 0.12, -180, 0);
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
    for (let x = 0; x < 1440; x += 160) {
      const g = this.add.graphics().setDepth(-3);
      if (city && (this.index !== 9 || x > 900)) {
        g.fillStyle(this.episode.earth); g.fillRect(x, 310, 120, 155);
        g.lineStyle(3, 0x65594e);
        for (let y = 310; y < 465; y += 25) g.lineBetween(x, y, x + 120, y);
      } else if (this.index === 6 || this.index === 7) {
        g.fillStyle(0x525a65); g.fillRect(x, 340, 140, 125); g.fillRect(x + 25, 285, 90, 55);
      } else if (this.index === 8 || this.index === 9) {
        g.fillStyle(0x365b83); g.fillRect(x, 330, 160, 135);
        g.fillStyle(0x80b3bd); g.fillRect(x + 20, 360, 65, 4);
      } else {
        g.fillStyle(0x41665b); g.fillRect(x + 30, 300, 20, 165); g.fillRect(x, 260, 80, 60);
      }
    }
    if ([1, 6].includes(this.index)) {
      this.ground(0, 465, 620); this.ground(780, 465, 500); this.ground(660, 400, 70, 18);
    } else if (this.index === 7) {
      this.ground(0, 465, 760); this.ground(1140, 465, 140);
      this.add.rectangle(950, 500, 380, 80, 0x324f91).setDepth(1);
      this.add.rectangle(220, 60, 440, 120, 0x252735).setDepth(0);
    } else if (this.index === 9) { this.ground(0, 465, 380); this.ground(850, 465, 430); }
    else this.ground(0, 465, 1280);
    if (this.index === 0) {
      this.npc(300, 'CITIZEN'); this.npc(650, 'CITIZEN'); this.label(1000, 385, 'APPEAL TO THE GODS');
      this.add.rectangle(1000, 425, 60, 80, 0xbaa17b).setDepth(4);
    } else if (this.index === 1) {
      this.npc(300, 'SHAMHAT', 0xffd0b0); this.npc(560, 'CAMP'); this.npc(1040, 'TRAVELLER');
      for (let i = 0; i < 3; i++) {
        const d = this.add.container(440 + i * 70, 455).setDepth(5);
        d.add([this.add.rectangle(0, -10, 32, 16, 0xa66e43), this.add.rectangle(15, -24, 12, 20, 0xc99a5e), this.add.rectangle(-10, 3, 5, 18, 0x53352d), this.add.rectangle(10, 3, 5, 18, 0x53352d)]); this.deer.push(d);
      }
    } else if (this.index === 2) {
      this.add.rectangle(740, 370, 100, 190, 0x463539).setDepth(0);
      this.add.rectangle(740, 280, 130, 25, 0xc28e60).setDepth(0);
      this.enemyArt = new HeroRig(this, false); this.enemyArt.update(740, 465, 0, 0, true, 0); this.label(740, 350, 'THE WEDDING HOUSE');
    } else if (this.index === 4) {
      this.friend = this.npc(190, 'ENKIDU');
      const bull = this.add.container(740, 465).setDepth(9);
      const g = this.add.graphics(); g.fillStyle(0x252735); g.fillRect(-55, -66, 100, 48); g.fillRect(-62, -52, 40, 48);
      g.fillStyle(0xb76b48); g.fillRect(-49, -60, 88, 38); g.fillRect(-58, -46, 34, 34);
      g.fillStyle(0xf9d889); g.fillRect(-65, -70, 12, 28); g.fillRect(-25, -70, 12, 28);
      g.fillStyle(0x252735); g.fillRect(-36, -24, 16, 24); g.fillRect(20, -24, 16, 24);
      g.fillStyle(0xffffff); g.fillRect(-55, -43, 10, 8); g.fillStyle(0x252735); g.fillRect(-55, -41, 4, 4); bull.add(g); this.enemyArt = bull;
    } else if (this.index === 5) {
      this.add.rectangle(640, 225, 1280, 450, 0x695c55).setDepth(-1);
      this.friend = this.npc(340, 'ENKIDU'); this.friend.root.setAngle(90).setPosition(330, 435);
      this.add.rectangle(340, 453, 120, 20, 0x7d513a).setDepth(4);
      this.label(650, 400, 'STAY WITH ENKIDU');
    } else if (this.index === 6) {
      this.label(300, 400, 'MOURNING ENKIDU'); this.label(840, 400, 'THE WILDERNESS'); this.label(1160, 400, 'MOUNT MASHU');
    } else if (this.index === 7) {
      this.npc(300, 'SCORPION GUARDIAN', 0xe7b67c); this.npc(650, 'SIDURI', 0xddbcff); this.npc(1200, 'UR-SHANABI');
      this.boat = this.add.rectangle(780, 448, 90, 20, 0x9f653d).setDepth(7);
    } else if (this.index === 8) {
      this.npc(300, 'UTNAPISHTIM', 0xc7d9ff); this.npc(810, 'UTNAPISHTIM’S WIFE', 0xffd0b0);
      this.label(650, 410, 'SLEEP TEST'); this.add.rectangle(650, 459, 80, 12, 0xb49a69).setDepth(4);
      this.sleepShade = this.add.rectangle(0, 0, 960, 540, 0x272d48, 0).setOrigin(0).setScrollFactor(0).setDepth(15);
    } else if (this.index === 9) {
      this.npc(300, 'UTNAPISHTIM'); const guide = this.npc(1200, 'UR-SHANABI'); guide.root.y = 320;
      this.add.rectangle(615, 425, 470, 230, 0x286d8c, 0.8).setDepth(1);
      this.label(650, 290, 'DIVE FOR THE PLANT'); this.label(940, 390, 'BATHING POOL');
      this.plant = this.item(650, 430, 'plant', 0x9ee859);
      this.ground(1010, 390, 110, 18); this.ground(1150, 320, 130, 18);
      this.serpent = this.add.container(1080, 451).setVisible(false).setDepth(10);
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
      $('#ending-text').textContent = this.index === 9 ? 'Gilgamesh returns to Uruk with Ur-shanabi. He has neither immortality nor the plant.' : this.episode.theme;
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
    $('#modal-content').innerHTML = '<h2>CONTROLS / CREDITS</h2><p>Arrows or A/D: move. Up/Space: jump. E: speak or interact. X: use strength. Down/S: dive. Escape: pause. Every episode can be selected from the menu.</p><p>Phaser handles movement and rendering; Ink/inkjs runs dialogue. Environment tiles: Kenney Pixel Platformer 1.2, CC0. Small-grid characters and synthesized sound are original code. No Nintendo assets are used.</p><p>Quotations show their supplied page, tablet and line references. Supplied wording has not been independently checked against the edition. Suspect words are omitted using labelled excerpts; the complete transcription remains in docs/QUOTE_CATALOGUE.md. Other dialogue and the minigames are original adaptations.</p><p>Events follow the epic. Platform jumps, battle hit counts and three punting strokes are compressed game representations. Enkidu dies, Gilgamesh falls asleep immediately, and the snake takes the plant while he bathes.</p>';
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
      this.banner.setText(wrestling ? `X / MEET HIS STRENGTH  ${this.hits}/2` : this.held ? 'ENKIDU HOLDS IT / X BESIDE THE BULL' : 'E BESIDE ENKIDU / THEN X BESIDE THE BULL');
      if (!wrestling && this.near(190) && interact) { this.held = true; this.fx.burst(190, 400, 0xf8cb45); }
      if (attack && Math.abs(this.player.x - this.enemyX) < (wrestling ? 95 : 125) && this.player.y > 365 && (wrestling || this.held)) {
        this.hits++; this.fx.burst(this.enemyX, 410, 0xf8cb45, 12, 50); audio.note(180);
        if (this.hits >= 2) { this.finish(wrestling ? 'e2_mid' : 'e4_end'); return; }
        this.enemyState = 'warn'; this.enemyDue = now + 1000;
      } else if (now > this.enemyDue) { this.enemyState = 'warn'; this.enemyDue = now + 1000; }
    }
    if (!wrestling && this.crack && now > this.crackDue && now < this.crackDue + 1600) {
      this.crack.setFillStyle(0x252735).setDisplaySize(75, 18);
      if (Math.abs(this.player.x - this.crackX) < 48 && this.player.y > 414) this.hit();
    }
    if (this.enemyArt instanceof HeroRig) this.enemyArt.update(this.enemyX, 465, this.enemyState === 'charge' ? this.enemyDirection * 250 : 0, 0, true, now, 9999, 9999, this.player.x < this.enemyX ? -1 : 1);
    else this.enemyArt?.setPosition(this.enemyX, 465).setScale(this.enemyDirection < 0 ? 1 : -1, 1);
    this.objective(wrestling ? `Matched exchanges ${this.hits}/2` : `Shared attacks ${this.hits}/2`);
  }
  advance(interact: boolean, attack: boolean, delta: number) {
    const i = this.index, phase = this.phase, now = this.timeActive;
    if (phase === 0) {
      this.prompt(i === 4 ? 190 : i === 5 ? 340 : 300, 'SPEAK', interact, () => {
        this.phase = 1;
        this.talk(`e${i}_intro`, () => {
          this.enemyDue = this.timeActive + 1000; this.breath = this.timeActive;
          this.objective(['Hear the second citizen', 'Reach the shepherds’ camp', 'Jump the rush / X during his pause', '', 'Jump the charge / E beside Enkidu / X near the Bull', 'E / Listen to Enkidu', 'Cross the gap / continue through the wilderness', 'Meet Siduri at the shore', 'E at the mat / begin the sleep test', 'Down/S: dive / Up: surface / collect the plant'][i]);
        });
      }); return;
    }
    if (i === 0) {
      if (phase === 1) this.prompt(650, 'HEAR THE COMPLAINT', interact, () => { this.phase = 2; this.talk('e0_mid', () => this.objective('Hear the appeal to the gods')); });
      else this.prompt(1000, 'THE GODS RESPOND', interact, () => this.finish('e0_end'));
    } else if (i === 1) {
      this.deer.forEach(d => { if (this.player.x > 200) d.x += delta * 0.38; });
      if (phase === 1) this.prompt(560, 'BREAD / BEER / CLOTHES', interact, () => { this.phase = 2; this.checkpoint = 560; this.talk('e1_mid', () => this.objective('Meet the traveller going to Uruk')); });
      else this.prompt(1040, 'NEWS FROM URUK', interact, () => this.finish('e1_end'));
    } else if (i === 2 || i === 4) this.encounter(delta, interact, attack);
    else if (i === 5) {
      if (phase === 1) this.prompt(340, 'LISTEN', interact, () => { this.phase = 2; this.talk('e5_listen', () => this.objective('E / Stay beside Enkidu')); });
      else this.prompt(340, 'STAY BESIDE HIM', interact, () => this.finish('e5_end'));
      if (attack) this.banner.setText('An axe cannot help him here.');
    } else if (i === 6) {
      if (phase === 1) this.prompt(840, 'CONTINUE THE JOURNEY', interact, () => { this.phase = 2; this.checkpoint = 840; this.talk('e6_mid', () => this.objective('Reach Mount Mashu')); });
      else this.prompt(1160, 'MOUNT MASHU', interact, () => this.finish('e6_end'));
    } else if (i === 7) {
      if (phase === 1) this.prompt(650, 'ASK SIDURI', interact, () => { this.phase = 2; this.checkpoint = 650; this.talk('e7_mid', () => { this.player.setPosition(780, 410); (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(false); this.objective('E when green / three strokes represent the longer crossing'); }); });
      else if (phase === 2) {
        this.player.setVelocity(0).setAccelerationX(0); this.player.setPosition(780 + this.strokes * 120, 410); this.boat!.x = this.player.x;
        const beat = now % 1400, ready = beat > 550 && beat < 1100;
        this.banner.setText(`${ready ? '[ E / PUSH WITH THE POLE ]' : '[ WAIT FOR GREEN ]'}  ${this.strokes}/3`).setColor(ready ? '#9ee859' : '#ffffff');
        if (interact) {
          if (ready) { this.strokes++; audio.note(330); } else { this.strokes = 0; this.fx.burst(this.player.x, 448, 0x46bac9); }
          if (this.strokes === 3) { this.phase = 3; this.checkpoint = 1200; this.player.setPosition(1200, 410); this.boat!.x = 1200; (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(true); this.banner.setText(''); }
        }
      } else this.prompt(1200, 'REACH UTNAPISHTIM', interact, () => this.finish('e7_end'));
    } else if (i === 8) {
      if (phase === 1) this.prompt(650, 'SIT DOWN', interact, () => {
        this.phase = 2; this.player.setPosition(650, 438); this.rig.root.scaleY = 0.7;
        this.talk('e8_mid', () => { this.phase = 3; this.sleepStart = this.timeActive; this.sleepShade!.setAlpha(0.55); this.objective('Gilgamesh is asleep. Watch the days pass.'); });
      });
      else if (phase === 3) {
        this.player.setVelocity(0).setAccelerationX(0);
        const age = now - this.sleepStart, days = Math.min(7, Math.floor(age / 500));
        while (this.bread.length < days) this.bread.push(this.add.rectangle(520 + this.bread.length * 25, 451, 18, 10, 0xd3ad65).setDepth(10));
        this.banner.setText(`ASLEEP / DAY ${days} / ${days} LOAVES`);
        if (age > 3800) { this.sleepShade!.setAlpha(0); this.finish('e8_end'); }
      }
    } else if (i === 9) {
      if (phase === 1) {
        if (this.player.x > 380 && this.player.x < 850) {
          if (!this.swim) { this.swim = true; this.breath = now; }
          (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
          const up = this.keys.UP.isDown || this.keys.W.isDown || this.keys.SPACE.isDown || this.pointer.jump;
          const down = this.keys.DOWN.isDown || this.keys.S.isDown || this.pointer.down;
          this.player.setVelocityY(up ? -150 : down ? 150 : 25); this.player.y = Phaser.Math.Clamp(this.player.y, 310, 490);
          this.banner.setText(`BREATH ${Math.max(0, Math.ceil(12 - (now - this.breath) / 1000))} / ${this.collected ? 'PLANT FOUND / UP TO SURFACE' : 'DOWN TO THE PLANT'}`);
          this.collect('plant'); if (now - this.breath > 12000) this.resetFall();
        } else { this.swim = false; (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(true); }
        if (this.collected) this.prompt(940, 'ON THE ROAD HOME', interact, () => { this.phase = 2; this.checkpoint = 940; this.talk('e9_mid', () => this.objective('E / Bathe at the pool')); });
      } else if (phase === 2) this.prompt(940, 'BATHE', interact, () => {
        this.phase = 3; this.lossDue = now + 1400; this.plant!.setVisible(true).setPosition(970, 440);
        this.serpent!.setVisible(true); this.tweens.add({ targets: this.serpent, x: 970, duration: 900 });
        this.player.setVelocity(0); this.objective('While Gilgamesh bathes, the snake takes the plant.');
      });
      else if (phase === 3) {
        this.player.setVelocity(0).setAccelerationX(0);
        if (now > this.lossDue) { this.phase = 4; this.plant!.setVisible(false); this.tweens.add({ targets: this.serpent, x: 1100, alpha: 0, duration: 500 }); this.talk('e9_loss', () => this.objective('Return to Uruk / climb the wall')); }
      } else this.prompt(1200, 'SHOW UR-SHANABI THE WALLS', interact, () => this.finish('e9_end'), 294);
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
    this.player.setMaxVelocity(310, 800);
    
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
