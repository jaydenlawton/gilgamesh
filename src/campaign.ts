import Phaser from 'phaser';
import { Narrative } from './narrative';
import { Effects } from './presentation';
import { episodes } from './episodes';
import { soundscape } from './audio';
import { Banner, showPrompt, hidePrompt, locationCard } from './ui';
import { composeEpisode, type World } from './art/worlds';
import { Actor, buildWorld, creature, fx, preloadFx, loafTexture, plantTexture, boatTexture, crackTexture, type Block } from './art/stage';
const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const audio = soundscape;
type Pickup = { image: Phaser.GameObjects.Image; x: number; y: number; taken: boolean; kind: string };
const COMMON_FX = ['hit-spark', 'blunt-hit', 'heavy-landing', 'splash', 'quake', 'collect-burst', 'blessing', 'sunburst', 'fog', 'bubbles', 'ripples'];
/** Who plays Gilgamesh in each chapter: in mourning he wears a lion skin until Utnapishtim has him washed and clothed (Tablet XI). */
export function heroFor(index: number) { return index === 1 ? 'enkiduWild' : index >= 6 && index <= 8 ? 'gilgameshMourning' : 'gilgamesh'; }

/** Nine short authored episodes; Cedar keeps its more elaborate Forest scene. */
export class Chapter extends Phaser.Scene {
  index = 0;
  episode = episodes[0] as typeof episodes[number];
  world!: World;
  player!: Phaser.Physics.Arcade.Sprite;
  rig!: Actor;
  friend?: Actor;
  enemyArt?: Actor | Phaser.GameObjects.Sprite;
  cast: Record<string, Actor | Phaser.GameObjects.Sprite> = {};
  narrative!: Narrative;
  terrain!: Phaser.Physics.Arcade.StaticGroup;
  blocks: Block[] = [];
  keys!: Record<string, Phaser.Input.Keyboard.Key>;
  fx!: Effects;
  phase = 0; started = false; paused = false; modal = false; complete = false;
  timeActive = 0; health = 3; lastHit = -9999; lastAttack = -9999; checkpoint = 120;
  callback = () => {};
  collectibles: Pickup[] = []; collected = 0;
  enemyX = 740; enemyState = 'warn'; enemyDue = 0; enemyDirection = -1; hits = 0; held = false;
  crackX = -100; crackDue = 0; crack?: Phaser.GameObjects.Image;
  boat?: Phaser.GameObjects.Image; strokes = 0;
  sleepStart = 0; sleepResists = 0; sleepShade?: Phaser.GameObjects.Rectangle;
  bread: Phaser.GameObjects.Image[] = [];
  plant?: Phaser.GameObjects.Image; serpent?: Phaser.GameObjects.Sprite; lossDue = 0;
  swim = false; breath = 0; jumpDown = false; lastGround = -9999; jumpBuffer = -9999; wasGrounded = true; lastStep = 0;
  banner!: Banner; pointer: Record<string, boolean> = {};
  deer: Phaser.GameObjects.Sprite[] = [];
  hitStop = 0;
  constructor() { super('Chapter'); }
  init(input: { index?: number }) {
    this.index = input.index || 0; this.episode = episodes[this.index];
    this.phase = 0; this.started = false; this.paused = false; this.modal = false; this.complete = false;
    this.timeActive = 0; this.health = 3; this.lastHit = -9999; this.lastAttack = -9999; this.checkpoint = 120;
    this.collectibles = []; this.collected = 0; this.blocks = []; this.cast = {};
    this.enemyX = 740; this.enemyState = 'warn'; this.enemyDue = 0; this.hits = 0; this.held = false;
    this.crack = undefined; this.crackX = -100; this.crackDue = 0;
    this.boat = undefined; this.strokes = 0; this.bread = [];
    this.sleepResists = 0; this.sleepShade = undefined; this.serpent = undefined; this.plant = undefined;
    this.swim = false; this.breath = 0; this.jumpDown = false; this.lastGround = -9999; this.jumpBuffer = -9999;
    this.friend = undefined; this.enemyArt = undefined; this.deer = []; this.pointer = {}; this.hitStop = 0;
  }
  preload() {
    this.load.json('campaign-story', 'campaign.json');
    this.world = composeEpisode(this.index);
    preloadFx(this, [...COMMON_FX, ...this.world.fx.map(f => f.fx)]);
  }
  create() {
    this.fx = new Effects(this);
    hearts(3);
    const height = this.world.worldHeight ?? 540;
    this.physics.world.setBounds(0, 0, 1280, Math.max(650, height));
    this.terrain = this.physics.add.staticGroup();
    if (!this.textures.exists('campaign-body')) {
      const g = this.make.graphics({ x: 0, y: 0 }); g.fillStyle(0xffffff); g.fillRect(0, 0, 24, 52);
      g.generateTexture('campaign-body', 24, 52); g.destroy();
    }
    this.drawLevel();
    this.player = this.physics.add.sprite(120, 410, 'campaign-body').setAlpha(0).setCollideWorldBounds(true);
    this.player.setMaxVelocity(310, 800); this.physics.add.collider(this.player, this.terrain);
    this.rig = new Actor(this, heroFor(this.index), 120, 465);
    this.keys = this.input.keyboard!.addKeys('A,D,W,S,SPACE,E,X,J,ESC,LEFT,RIGHT,UP,DOWN') as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.addCapture(['SPACE', 'UP', 'DOWN', 'LEFT', 'RIGHT']);
    this.cameras.main.setBounds(0, 0, 1280, height).startFollow(this.player, true, 0.1, this.index === 9 ? 0.1 : 0.12, -180, this.index === 9 ? 60 : 0);
    this.cameras.main.setRoundPixels(true);
    this.banner = new Banner();
    this.narrative = new Narrative(this.cache.json.get('campaign-story'), () => { if (!this.paused && !this.modal) this.physics.resume(); this.callback(); });
    $('#cover').hidden = false; $('#ending').hidden = true; $('#modal').hidden = true;
    $('#cover-title').textContent = this.episode.title; $('#cover-text').textContent = this.episode.intro;
    $('#cover-tablet').textContent = `Tablet ${this.episode.tablet}`;
    $('#start').textContent = 'Begin'; $('#resume').hidden = true;
    $('#start').onclick = () => this.begin();
    $('#restart').onclick = () => this.scene.restart({ index: this.index });
    $('#reflect').hidden = true;
    $('#pause').textContent = 'Pause'; $('#pause').onclick = () => this.togglePause();
    $('#journal').onclick = () => this.sources();
    $('#close').onclick = () => { this.modal = false; $('#modal').hidden = true; if (this.started && !this.complete && !this.paused && !this.narrative.active) this.physics.resume(); };
    document.querySelectorAll<HTMLButtonElement>('[data-key]').forEach(button => {
      const name = button.dataset.key!;
      button.onpointerdown = e => { e.preventDefault(); this.pointer[name] = true; button.setPointerCapture(e.pointerId); };
      button.onpointerup = button.onpointercancel = () => { this.pointer[name] = false; };
    });
    const blur = () => { this.pointer = {}; if (this.started && !this.narrative.active && !this.paused && !this.complete && !this.modal) this.togglePause(); };
    const speaker = (e: Event) => this.speaking((e as CustomEvent<string>).detail);
    window.addEventListener('blur', blur); window.addEventListener('gilgamesh-speaker', speaker);
    this.events.once('shutdown', () => { window.removeEventListener('blur', blur); window.removeEventListener('gilgamesh-speaker', speaker); hidePrompt(); this.banner.setText(''); });
    this.objective(this.episode.goal); this.physics.pause();
    audio.scene(this.world.music, this.world.ambience);
    if (import.meta.env.DEV) (window as unknown as { chapter: () => Chapter }).chapter = () => this;
  }
  ground(x: number, y: number, width: number, height = 75) {
    const body = this.add.rectangle(x + width / 2, y + height / 2, width, height, 0, 0);
    this.terrain.add(body);
    this.blocks.push([x, y, width, height]);
  }
  npc(x: number, name: string, who: string, face = -1, y = 465) {
    const a = new Actor(this, who, x, y).face(face);
    a.sprite.setDepth(10);
    this.cast[name] = a;
    return a;
  }
  drawLevel() {
    const i = this.index;
    if ([1, 6].includes(i)) { this.ground(0, 465, 620); this.ground(780, 465, 500); this.ground(660, 400, 70, 18); }
    else if (i === 7) { this.ground(0, 465, 760); this.ground(1140, 465, 140); }
    else if (i === 9) { this.ground(0, 465, 380, 185); this.ground(850, 465, 430, 185); this.ground(1010, 390, 110, 18); this.ground(1150, 320, 130, 18); }
    else this.ground(0, 465, 1280);
    buildWorld(this, `ep${i}`, this.world, this.blocks);
    if (i === 0) {
      this.npc(300, 'CITIZEN', 'citizen'); this.npc(650, 'CITIZEN2', 'woman');
      this.npc(190, 'bystander', 'citizenB', 1).sprite.setDepth(5); this.npc(860, 'bystander2', 'citizen', -1).sprite.setDepth(5);
    } else if (i === 1) {
      this.npc(300, 'SHAMHAT', 'shamhat'); this.npc(560, 'CAMP', 'shepherd'); this.npc(1040, 'TRAVELLER', 'traveller');
      for (const sx of [500, 625]) creature(this, 'sheep', sx, 466).setDepth(6).setFlipX(sx > 560);
      for (let k = 0; k < 3; k++) { const d = creature(this, 'gazelle', 440 + k * 70, 466).setDepth(6); this.deer.push(d); }
    } else if (i === 2) {
      this.enemyArt = this.npc(740, 'ENKIDU', 'enkidu');
    } else if (i === 4) {
      this.friend = this.npc(190, 'ENKIDU', 'enkidu', 1);
      this.enemyArt = creature(this, 'bull', 740, 467).setDepth(9);
      const ishtar = this.npc(720, 'ISHTAR', 'ishtar', -1, 360); ishtar.sprite.setScale(1.4).setDepth(-13.5).setScrollFactor(0.3);
      this.crack = this.add.image(-200, 466, crackTexture(this)).setOrigin(0.5, 0).setScale(2).setDepth(4).setVisible(false);
    } else if (i === 5) {
      this.friend = this.npc(340, 'ENKIDU', 'enkidu', 1, 437); this.friend.hold('lie'); this.friend.sprite.setDepth(4);
    } else if (i === 7) {
      this.cast['SCORPION GUARDIAN'] = creature(this, 'scorpion', 300, 467).setFlipX(true).setDepth(10);
      this.npc(650, 'SIDURI', 'siduri'); this.npc(1200, 'UR-SHANABI', 'urshanabi');
      this.boat = this.add.image(780, 478, boatTexture(this)).setOrigin(0.5, 1).setScale(2).setDepth(11);
    } else if (i === 8) {
      this.npc(300, 'UTNAPISHTIM', 'utnapishtim'); this.npc(810, 'UTNAPISHTIM’S WIFE', 'wife');
      this.sleepShade = this.add.rectangle(0, 0, 960, 540, 0x10142a, 0).setOrigin(0).setScrollFactor(0).setDepth(17);
    } else if (i === 9) {
      this.npc(300, 'UTNAPISHTIM', 'utnapishtim'); this.npc(1200, 'UR-SHANABI', 'urshanabi', -1, 320);
      this.plant = this.add.image(650, 640, plantTexture(this)).setOrigin(0.5, 1).setScale(2).setDepth(7);
      this.collectibles.push({ image: this.plant, x: 650, y: 600, taken: false, kind: 'plant' });
      this.serpent = creature(this, 'serpent', 1100, 466, 'slither').setDepth(10).setVisible(false).setFlipX(true);
    }
  }
  /** Whoever is speaking gestures; everyone else stands easy. */
  speaking(name: string) {
    if (!this.rig.override) this.rig.play(name === (this.index === 1 ? 'ENKIDU' : 'GILGAMESH') ? 'talk' : 'idle');
    for (const [who, a] of Object.entries(this.cast)) {
      if (!(a instanceof Actor) || a.override === 'lie') continue;
      a.play(who.replace(/\d$/, '') === name ? 'talk' : 'idle');
    }
  }
  begin() {
    $('#cover').hidden = true; this.started = true; this.physics.resume(); this.objective(this.episode.goal);
    locationCard(this.episode.place, `Tablet ${this.episode.tablet}`);
    audio.ui('confirm');
  }
  objective(text: string) { $('#objective').textContent = text; }
  talk(knot: string, after: () => void = () => {}) {
    this.callback = () => { for (const a of Object.values(this.cast)) if (a instanceof Actor && a.override !== 'lie') a.play('idle'); after(); };
    this.player.setVelocity(0).setAccelerationX(0); this.physics.pause();
    hidePrompt(); this.banner.setText('').setVisible(false); this.narrative.start(knot);
  }
  finish(knot: string) {
    this.phase = 99;
    this.talk(knot, () => {
      this.complete = true; this.physics.pause(); $('#ending').hidden = false;
      $('#ending-title').textContent = this.index === 9 ? 'Back to Uruk' : this.episode.title;
      $('#ending-text').textContent = this.index === 9 ? 'Gilgamesh returns to Uruk with Ur-shanabi. He has neither immortality nor the plant, only the city and its wall.' : this.episode.closing;
      audio.ui('page');
      window.dispatchEvent(new CustomEvent('gilgamesh-complete', { detail: this.index }));
    });
  }
  togglePause() {
    if (!this.started || this.narrative.active || this.complete || this.modal) return;
    this.paused = !this.paused; $('#pause').textContent = this.paused ? 'Resume' : 'Pause';
    this.banner.setText(this.paused ? 'Paused' : '').setVisible(this.paused); this.paused ? this.physics.pause() : this.physics.resume();
    audio.duck(this.paused);
  }
  sources() {
    this.modal = true; this.physics.pause(); $('#modal').hidden = false;
    $('#modal-content').innerHTML = sourcesHtml();
  }
  hit() {
    if (this.timeActive - this.lastHit < 1200) return;
    this.lastHit = this.timeActive; this.health--;
    audio.sfx('hurt'); fx(this, 'blunt-hit', this.player.x, this.player.y, { depth: 22 });
    this.cameras.main.shake(140, 0.006); this.hitStop = 70;
    if (this.health <= 0) { this.health = 3; this.hits = 0; this.enemyState = 'warn'; this.enemyDue = this.timeActive + 1100; this.enemyX = 740; this.held = false; this.player.setPosition(120, 410).setVelocity(0); }
    hearts(this.health);
  }
  resetFall() {
    audio.underwater(false);
    this.player.body!.enable = true; this.player.setPosition(this.checkpoint, 400).setVelocity(0); this.player.body!.gravity.y = 0;
    this.swim = false; (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
    if (this.index === 9 && this.phase === 1) {
      this.collected = 0; this.collectibles.forEach(p => { p.taken = false; p.image.setVisible(true); }); this.breath = this.timeActive;
    }
    fx(this, 'heavy-landing', this.checkpoint, 466, { depth: 22 });
    audio.sfx('land');
    this.objective('Try the crossing again. Your conversation progress is kept.');
  }
  near(x: number, y = 439, radius = 78) { return Math.abs(this.player.x - x) < radius && Math.abs(this.player.y - y) < 90; }
  prompt(x: number, text: string, interact: boolean, action: () => void, y = 439) {
    if (this.near(x, y)) {
      const cam = this.cameras.main;
      showPrompt(text, (x - cam.scrollX) / 960, (y - 70 - cam.scrollY) / 540);
      if (interact) { audio.ui('confirm'); action(); }
    }
  }
  collect(kind?: string) {
    for (const item of this.collectibles) {
      if (item.taken || (kind && item.kind !== kind)) continue;
      if (Math.abs(this.player.x - item.x) < 42 && Math.abs(this.player.y - item.y) < 48) {
        item.taken = true; item.image.setVisible(false); this.collected++;
        audio.sfx('pickup'); fx(this, 'collect-burst', item.x, item.y, { depth: 22 });
      }
    }
  }
  encounter(delta: number, interact: boolean, attack: boolean) {
    const wrestling = this.index === 2;
    const now = this.timeActive;
    this.player.x = Phaser.Math.Clamp(this.player.x, 45, 895);
    this.cameras.main.stopFollow(); this.cameras.main.setScroll(0, 0);
    if (this.enemyState === 'warn') {
      this.banner.setText(wrestling ? 'Enkidu braces · jump his rush' : 'The horns lower · jump the charge');
      if (now > this.enemyDue) {
        this.enemyState = 'charge'; this.enemyDirection = this.player.x < this.enemyX ? -1 : 1; this.enemyDue = now + 1500;
        audio.sfx(wrestling ? 'swing' : 'bull_bellow'); if (!wrestling) audio.sfx('hooves');
      }
    } else if (this.enemyState === 'charge') {
      this.enemyX += this.enemyDirection * (wrestling ? 400 : 480) * delta / 1000;
      if (Math.abs(this.player.x - this.enemyX) < (wrestling ? 38 : 65) && this.player.y > 386) this.hit();
      if (this.enemyX < 70 || this.enemyX > 835 || now > this.enemyDue) {
        this.enemyX = Phaser.Math.Clamp(this.enemyX, 70, 835); this.enemyState = 'rest'; this.enemyDue = now + (wrestling ? 2500 : 3900); this.held = false;
        this.cameras.main.shake(wrestling ? 90 : 220, wrestling ? 0.003 : 0.008);
        if (!wrestling) {
          // "At the snort of the Bull of Heaven a pit opened up" (Tablet VI)
          this.crackX = this.player.x; this.crackDue = now + 800;
          this.crack!.setPosition(this.crackX, 466).setVisible(true).setAlpha(0.5).setScale(1.2, 1);
          audio.sfx('wood_crack');
        }
      }
    } else {
      this.banner.setText(wrestling ? `X · meet his strength  ${this.hits}/2` : this.held ? 'Enkidu holds the bull · X beside it' : 'E beside Enkidu · then X beside the bull');
      if (!wrestling && this.near(190) && interact) { this.held = true; fx(this, 'blessing', 190, 466, { depth: 21 }); audio.sfx('drum_hit'); }
      if (attack && Math.abs(this.player.x - this.enemyX) < (wrestling ? 95 : 125) && this.player.y > 365 && (wrestling || this.held)) {
        this.hits++; fx(this, 'hit-spark', this.enemyX + (this.player.x < this.enemyX ? -30 : 30), 410, { depth: 22, flip: this.player.x > this.enemyX });
        audio.sfx(wrestling ? 'hit_2' : 'hit_1'); this.cameras.main.shake(120, 0.006); this.hitStop = 90;
        if (this.hits >= 2) { this.finish(wrestling ? 'e2_mid' : 'e4_end'); return; }
        this.enemyState = 'warn'; this.enemyDue = now + 1000;
      } else if (now > this.enemyDue) { this.enemyState = 'warn'; this.enemyDue = now + 1000; }
    }
    if (!wrestling && this.crack && now > this.crackDue && now < this.crackDue + 1600) {
      if (this.crack.alpha < 1) { this.crack.setAlpha(1).setScale(2, 2.4); fx(this, 'quake', this.crackX, 466, { depth: 21, scale: 1.2 }); }
      if (Math.abs(this.player.x - this.crackX) < 48 && this.player.y > 414) this.hit();
    } else if (this.crack && now > this.crackDue + 1600) this.crack.setVisible(false);
    const facing = this.player.x < this.enemyX ? -1 : 1;
    if (this.enemyArt instanceof Actor) {
      this.enemyArt.update(this.enemyX, 465, this.enemyState === 'charge' ? this.enemyDirection * 250 : 0, 0, true, now, this.enemyState === 'charge' ? 9999 : 9999, now - this.lastAttack < 260 ? 100 : 9999, this.enemyState === 'charge' ? this.enemyDirection : facing);
    } else if (this.enemyArt) {
      const bull = this.enemyArt;
      bull.setPosition(this.enemyX, 467).setFlipX(this.enemyState === 'charge' ? this.enemyDirection < 0 : facing < 0);
      const anim = this.enemyState === 'charge' ? 'bull-walk' : this.enemyState === 'warn' ? 'bull-rear' : this.held ? 'bull-hurt' : 'bull-idle';
      if (bull.anims.currentAnim?.key !== anim) bull.play(anim);
    }
    if (this.friend) this.friend.update(190, 465, 0, 0, true, now, 9999, 9999, this.enemyX > 190 ? 1 : -1);
    if (this.friend && this.held) this.friend.play('push');
    this.objective(wrestling ? `Matched exchanges ${this.hits}/2` : `Shared attacks ${this.hits}/2`);
  }
  advance(interact: boolean, attack: boolean, delta: number) {
    const i = this.index, phase = this.phase, now = this.timeActive;
    if (phase === 0) {
      this.prompt(i === 4 ? 190 : i === 5 ? 340 : 300, 'Speak', interact, () => {
        this.phase = 1;
        if (i === 5) this.rig.hold('kneel'); if (i === 6) this.rig.hold('grieve');
        this.talk(`e${i}_intro`, () => {
          this.rig.hold(undefined);
          this.enemyDue = this.timeActive + 1000; this.breath = this.timeActive;
          this.objective(['Hear the second citizen', 'Reach the shepherds’ camp', 'Jump the rush · X during his pause', '', 'Jump the charge · E beside Enkidu · X near the Bull', 'E · listen to Enkidu', 'Cross the gap · continue through the wilderness', 'Meet Siduri at the shore', 'E at the mat · begin the sleep test', 'Walk into the sea · the stones carry you down · Up to surface'][i]);
          if (i === 0) fx(this, 'sunburst', 1000, 300, { depth: 1, alpha: 0.8 });
        });
      }); return;
    }
    if (i === 0) {
      if (phase === 1) this.prompt(650, 'Hear the complaint', interact, () => { this.phase = 2; this.talk('e0_mid', () => this.objective('Hear the appeal to the gods')); });
      else this.prompt(1000, 'The gods respond', interact, () => { fx(this, 'blessing', 1000, 466, { depth: 21 }); audio.sfx('gong_soft'); this.finish('e0_end'); });
    } else if (i === 1) {
      this.deer.forEach(d => {
        if (this.player.x > 200) { d.x += delta * 0.38; if (d.anims.currentAnim?.key !== 'gazelle-run') d.play('gazelle-run'); if (d.x > 1400) d.setVisible(false); }
      });
      if (phase === 1) this.prompt(560, 'Bread, beer and clothes', interact, () => {
        this.phase = 2; this.checkpoint = 560;
        this.talk('e1_mid', () => {
          // washed, anointed and clothed, Enkidu "became human" (Tablet II)
          this.rig.setCharacter('enkidu'); fx(this, 'blessing', this.player.x, this.player.y + 26, { depth: 21 }); audio.sfx('gong_soft');
          this.objective('Meet the traveller going to Uruk');
        });
      });
      else this.prompt(1040, 'News from Uruk', interact, () => this.finish('e1_end'));
    } else if (i === 2 || i === 4) this.encounter(delta, interact, attack);
    else if (i === 5) {
      if (phase === 1) this.prompt(340, 'Listen', interact, () => { this.phase = 2; this.rig.hold('kneel'); this.talk('e5_listen', () => { this.rig.hold(undefined); this.objective('E · stay beside Enkidu'); }); });
      else this.prompt(340, 'Stay beside him', interact, () => { this.rig.hold('kneel'); audio.sfx('heartbeat', { stopAfter: 6 }); this.finish('e5_end'); });
      if (attack) this.banner.setText('An axe cannot help him here.');
    } else if (i === 6) {
      if (phase === 1) this.prompt(840, 'Continue the journey', interact, () => { this.phase = 2; this.checkpoint = 840; this.talk('e6_mid', () => this.objective('Reach Mount Mashu')); });
      else this.prompt(1160, 'Mount Mashu', interact, () => this.finish('e6_end'));
    } else if (i === 7) {
      if (phase === 1) this.prompt(650, 'Ask Siduri', interact, () => { this.phase = 2; this.checkpoint = 650; this.talk('e7_mid', () => { this.player.setPosition(780, 410); (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(false); this.rig.hold('push'); this.objective('E when the pole glows · three strokes stand for the long crossing'); }); });
      else if (phase === 2) {
        this.player.setVelocity(0).setAccelerationX(0); this.player.setPosition(780 + this.strokes * 120, 410); this.boat!.x = this.player.x;
        this.boat!.y = 478 + Math.sin(now * 0.004) * 2;
        const beat = now % 1400, ready = beat > 550 && beat < 1100;
        this.banner.setText(`${ready ? 'E · push with the pole' : 'Wait…'}  ${this.strokes}/3`).setColor(ready ? '#f3d36b' : '#e9dfc6');
        if (interact) {
          if (ready) { this.strokes++; audio.sfx('pole_push'); this.rig.play('push', true); fx(this, 'ripples', this.player.x - 40, 480, { depth: 12, loop: false }); }
          else { this.strokes = 0; audio.sfx('splash_small'); fx(this, 'splash', this.player.x, 470, { depth: 22 }); }
          if (this.strokes === 3) { this.phase = 3; this.checkpoint = 1200; this.player.setPosition(1200, 410); this.boat!.x = 1110; this.rig.hold(undefined); (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(true); this.banner.setText('').setColor('#e9dfc6'); }
        }
      } else this.prompt(1200, 'Reach Utnapishtim', interact, () => this.finish('e7_end'));
    } else if (i === 8) {
      if (phase === 1) this.prompt(650, 'Sit down', interact, () => {
        this.phase = 2; this.player.setPosition(650, 438); this.rig.hold('sit');
        this.talk('e8_mid', () => {
          // "as soon as Gilgamesh squatted down, sleep blew over him like a fog" (Tablet XI)
          this.phase = 3; this.sleepStart = this.timeActive; this.rig.hold('lie');
          this.tweens.add({ targets: this.sleepShade, fillAlpha: 0.55, duration: 900 });
          fx(this, 'fog', 480, 300, { scroll: 0, scale: 3, depth: 18, alpha: 0.75 });
          audio.sfx('breath_sleep', { stopAfter: 4.5 }); audio.duck(true);
          this.objective('Gilgamesh is asleep. Watch the days pass.');
        });
      });
      else if (phase === 3) {
        this.player.setVelocity(0).setAccelerationX(0);
        const age = now - this.sleepStart, days = Math.min(7, Math.floor(age / 500));
        while (this.bread.length < days) {
          // Utnapishtim's wife bakes a loaf for each day; the oldest dry out and moulder
          const n = this.bread.length;
          this.bread.push(this.add.image(560 + n * 26, 466, loafTexture(this, 6 - n)).setOrigin(0.5, 1).setScale(2).setDepth(19));
          audio.sfx('bread_place');
        }
        this.banner.setText(`Asleep · day ${days} · ${days} ${days === 1 ? 'loaf' : 'loaves'}`);
        if (age > 3800) { this.sleepShade!.setFillStyle(0x10142a, 0); audio.duck(false); this.rig.hold(undefined); this.finish('e8_end'); }
      }
    } else if (i === 9) {
      if (phase === 1) {
        if (this.player.x > 380 && this.player.x < 850 && this.player.y > 425) {
          if (!this.swim) { this.swim = true; this.breath = now; audio.sfx('splash_big'); fx(this, 'splash', this.player.x, 470, { depth: 22 }); audio.underwater(true); }
          (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
          const up = this.keys.UP.isDown || this.keys.W.isDown || this.keys.SPACE.isDown || this.pointer.jump;
          const down = this.keys.DOWN.isDown || this.keys.S.isDown || this.pointer.down;
          // heavy stones tied to his feet pull him down (Tablet XI)
          this.player.setVelocityY(up ? -140 : down ? 170 : 70); this.player.y = Phaser.Math.Clamp(this.player.y, 430, 612);
          this.banner.setText(`Breath ${Math.max(0, Math.ceil(12 - (now - this.breath) / 1000))} · ${this.collected ? 'the plant is yours · up to the surface' : 'down to the plant'}`);
          this.collect('plant'); if (now - this.breath > 12000) { audio.underwater(false); this.resetFall(); }
        } else if (this.swim) { this.swim = false; audio.underwater(false); (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(true); this.banner.setText(''); }
        if (this.collected) this.prompt(940, 'On the road home', interact, () => { this.phase = 2; this.checkpoint = 940; this.talk('e9_mid', () => this.objective('E · bathe at the pool')); });
      } else if (phase === 2) this.prompt(940, 'Bathe', interact, () => {
        this.phase = 3; this.lossDue = now + 1400; this.plant!.setVisible(true).setPosition(985, 466).setScale(1.4);
        this.rig.hold('sit'); audio.sfx('splash_small'); fx(this, 'ripples', 940, 470, { depth: 13 });
        this.serpent!.setVisible(true); audio.sfx('snake_hiss'); this.tweens.add({ targets: this.serpent, x: 990, duration: 900 });
        this.player.setVelocity(0); this.objective('While Gilgamesh bathes, the snake takes the plant.');
      });
      else if (phase === 3) {
        this.player.setVelocity(0).setAccelerationX(0);
        if (now > this.lossDue) {
          this.phase = 4; this.plant!.setVisible(false); this.rig.hold(undefined);
          // "a snake smelled the scent of the plant… as it went away it shed its skin"
          this.add.sprite(985, 466, 'beast-serpent', this.anims.get('serpent-skin').frames[0].frame.name).setOrigin(0.5, 1).setScale(2).setDepth(9);
          this.serpent!.setFlipX(false);
          this.tweens.add({ targets: this.serpent, x: 1180, alpha: 0, duration: 900 });
          this.talk('e9_loss', () => this.objective('Return to Uruk · climb the wall'));
        }
      } else this.prompt(1200, 'Show Ur-shanabi the walls', interact, () => this.finish('e9_end'), 294);
    }
  }
  update(_time: number, delta: number) {
    if (!this.player) return;
    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) this.togglePause();
    if (Phaser.Input.Keyboard.JustDown(this.keys.J)) this.sources();
    if (!this.started || this.narrative.active || this.paused || this.complete || this.modal) return;
    if (this.hitStop > 0) { this.hitStop -= delta; this.physics.world.timeScale = 4; return; }
    this.physics.world.timeScale = 1;
    this.timeActive += Math.min(delta, 50);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const left = this.keys.A.isDown || this.keys.LEFT.isDown || this.pointer.left;
    const right = this.keys.D.isDown || this.keys.RIGHT.isDown || this.pointer.right;
    const jumping = this.keys.W.isDown || this.keys.UP.isDown || this.keys.SPACE.isDown || this.pointer.jump;
    const direction = (right ? 1 : 0) - (left ? 1 : 0);
    const locked = (this.index === 7 && this.phase === 2) || (this.index === 8 && this.phase >= 2 && this.phase !== 99) || (this.index === 9 && this.phase === 3);
    this.player.setAccelerationX(locked ? 0 : direction * 1500).setDragX(this.swim ? 900 : 1700);
    this.player.setMaxVelocity(this.swim ? 180 : 310, 800);
    if (body.blocked.down) this.lastGround = this.timeActive;
    if (jumping && !this.jumpDown) this.jumpBuffer = this.timeActive;
    if (!locked && !this.swim && this.timeActive - this.jumpBuffer < 130 && this.timeActive - this.lastGround < 100) { this.player.setVelocityY(-540); this.jumpBuffer = -9999; this.lastGround = -9999; audio.sfx('jump'); }
    if (!jumping && this.jumpDown && body.velocity.y < -220) this.player.setVelocityY(-220);
    this.jumpDown = !!jumping;
    if (direction && !locked) this.player.setFlipX(direction < 0);
    // landing: a puff of dust and a soft thud; footsteps on the walking surface
    if (body.blocked.down && !this.wasGrounded) { fx(this, 'heavy-landing', this.player.x, this.player.y + 26, { depth: 11, scale: 1, alpha: 0.8 }); audio.sfx('land'); }
    if (body.blocked.down && Math.abs(body.velocity.x) > 60 && this.timeActive - this.lastStep > 300) { this.lastStep = this.timeActive; audio.step(this.surface()); }
    this.wasGrounded = body.blocked.down;
    if (this.swim) { this.rig.hold('swim'); if (Math.random() < 0.04) fx(this, 'bubbles', this.player.x + 10, this.player.y - 10, { depth: 13, scale: 1, loop: false }); }
    else if (this.rig.override === 'swim') this.rig.hold(undefined);
    this.rig.update(this.player.x, this.player.y + 26, body.velocity.x, body.velocity.y, body.blocked.down, this.timeActive, this.timeActive - this.lastAttack, this.timeActive - this.lastHit, this.player.flipX ? -1 : 1);
    if (this.player.y > (this.index === 9 ? 640 : 585)) this.resetFall();
    const interact = Phaser.Input.Keyboard.JustDown(this.keys.E) || this.pointer.interact;
    const attack = Phaser.Input.Keyboard.JustDown(this.keys.X) || this.pointer.attack;
    if (attack && !locked) { this.lastAttack = this.timeActive; audio.sfx('swing'); }
    this.pointer.interact = false; this.pointer.attack = false;
    hidePrompt();
    this.advance(!!interact, !!attack, Math.min(delta, 50));
    this.banner.setVisible(!!this.banner.text);
  }
  surface() {
    const w = this.world.ground, s = typeof w === 'function' ? w(this.player.x) : w;
    return s === 'brick' || s === 'wall' || s === 'floor' || s === 'rock' ? 'stone' : s === 'sand' || s === 'shore' ? 'sand' : s === 'forest' || s === 'garden' ? 'grass' : 'dirt';
  }
}

export function hearts(n: number) {
  const el = $('#health');
  el.replaceChildren(...[0, 1, 2].map(k => { const s = document.createElement('i'); s.className = k < n ? 'heart' : 'heart spent'; return s; }));
  el.setAttribute('aria-label', `Resolve ${n} of 3`);
}

export function sourcesHtml() {
  return `<span class="eyebrow">Controls &amp; sources</span><h2>How to play</h2>
<dl class="keys"><dt><kbd>A</kbd><kbd>D</kbd> or <kbd>←</kbd><kbd>→</kbd></dt><dd>Walk</dd><dt><kbd>Space</kbd> or <kbd>↑</kbd></dt><dd>Jump (release early for a short hop)</dd>
<dt><kbd>E</kbd></dt><dd>Speak, interact, call on a companion</dd><dt><kbd>X</kbd></dt><dd>Strength: strike or wrestle</dd><dt><kbd>S</kbd> or <kbd>↓</kbd></dt><dd>Dive</dd><dt><kbd>Esc</kbd></dt><dd>Pause</dd><dt><kbd>J</kbd></dt><dd>This page</dd></dl>
<h3>Quotations</h3><p>Lines set in italics with a tablet reference are quoted from the group's supplied study passages (Sophus Helle's translation, Yale, 2021; page, tablet and line as supplied). The full transcriptions, and the passages that were shortened, are listed in <a href="https://github.com/jaydenlawton/gilgamesh/blob/main/docs/QUOTE_CATALOGUE.md" target="_blank" rel="noopener">the quotation catalogue</a>. Everything else is our own adaptation. Events follow the epic; jumps, hit counts and the three punting strokes are compressed game representations.</p>
<h3>Music credits</h3><p>“Temple of the Manes”, “Desert City”, “Teller of the Tales”, “Hidden Wonders”, “Old Road”, “Evening Fall (Harp)”, “Ibn Al-Noor” and “River Fire” by <a href="https://incompetech.com/" target="_blank" rel="noopener">Kevin MacLeod (incompetech.com)</a>. Licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">Creative Commons Attribution 4.0</a>. Tracks were excerpted, normalized, looped and converted to MP3 for the game.</p><h3>Art &amp; sound</h3><p>Characters, creatures and scenery are original pixel art painted in code for this project, drawn from Mesopotamian sources: Assyrian reliefs of the hero, Sumerian votive statues, the Standard of Ur, the Sippar Humbaba masks, Kassite and Akkadian seals. Fire, water, weather and impact effects are rendered from <a href="https://github.com/patch-gg/pixelfx" target="_blank" rel="noopener">pixelfx</a> (MIT, Patch &amp; Hugo Duprez). Fonts: Marcellus, Alegreya and Noto Sans Cuneiform (SIL Open Font License). Recorded sounds and music are openly licensed; every file is credited in <a href="licenses/AUDIO_CREDITS.md" target="_blank" rel="noopener">the audio credits</a>. Built with Phaser and Ink. <a href="licenses/PIXELFX.txt" target="_blank" rel="noopener">pixelfx license</a>; font licenses: <a href="licenses/ALEGREYA.txt" target="_blank" rel="noopener">Alegreya</a>, <a href="licenses/MARCELLUS.txt" target="_blank" rel="noopener">Marcellus</a>, <a href="licenses/NOTO_SANS_CUNEIFORM.txt" target="_blank" rel="noopener">Noto Sans Cuneiform</a>.</p>`;
}
