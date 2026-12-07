/**
 * Sound: recorded music, ambience and effects (openly licensed; see docs/AUDIO_CREDITS.md) on a
 * small Web Audio mixer. Buses: music, ambience, effects, interface. Music and ambience crossfade
 * between episodes; effects vary slightly in pitch so repeats don't sound mechanical; a low-pass
 * filter muffles the world underwater. Sound is never the only cue for anything.
 */
type Entry = { file: string; kind: 'music' | 'amb' | 'sfx'; loop: boolean; gain: number; duration: number };
type Playing = { src: AudioBufferSourceNode; gain: GainNode; id: string };
const PREF = 'gilgamesh.sound.v1';

export class Soundscape {
  context?: AudioContext;
  enabled = true;
  private manifest: Record<string, Entry> = {};
  private ready: Promise<void>;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private master?: GainNode; private world?: GainNode; private filter?: BiquadFilterNode;
  private bus: Record<string, GainNode> = {};
  private music?: Playing; private ambience: Playing[] = [];
  private want: { music?: string; amb: string[] } = { amb: [] };
  private lastBlip = 0; private ducked = false;
  private generation = 0;
  constructor() {
    try { const v = localStorage.getItem(PREF); if (v !== null) this.enabled = v === '1'; } catch { /* optional */ }
    this.ready = fetch('audio/manifest.json').then(r => r.json()).then(m => { this.manifest = m; }).catch(() => {});
    const unlock = () => { this.init(); this.context?.resume(); };
    window.addEventListener('pointerdown', unlock, { capture: true });
    window.addEventListener('keydown', unlock, { capture: true });
  }
  private init() {
    if (this.context) return;
    const ctx = this.context = new AudioContext();
    this.master = ctx.createGain(); this.master.gain.value = this.enabled ? 1 : 0; this.master.connect(ctx.destination);
    // music and ambience pass through a filter that closes underwater; effects and UI stay clear
    this.filter = ctx.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 20000; this.filter.connect(this.master);
    this.world = ctx.createGain(); this.world.connect(this.filter);
    for (const [name, g, out] of [['music', 0.8, this.world], ['amb', 0.9, this.world], ['sfx', 0.9, this.master], ['ui', 0.7, this.master]] as const) {
      const n = ctx.createGain(); n.gain.value = g; n.connect(out); this.bus[name] = n;
    }
    this.apply();
  }
  private load(id: string) {
    if (!this.buffers.has(id)) this.buffers.set(id, this.ready.then(async () => {
      const e = this.manifest[id];
      if (!e || !this.context) return null;
      try { const r = await fetch(e.file); return await this.context.decodeAudioData(await r.arrayBuffer()); } catch { return null; }
    }));
    return this.buffers.get(id)!;
  }
  private start(id: string, bus: string, o: { loop?: boolean; gain?: number; rate?: number; fade?: number; pan?: number; stopAfter?: number } = {}): Promise<Playing | null> {
    if (!this.context) return Promise.resolve(null);
    return this.load(id).then(buf => {
      const ctx = this.context!;
      if (!buf || !ctx) return null;
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = o.loop ?? this.manifest[id]?.loop ?? false;
      src.playbackRate.value = o.rate ?? 1;
      const gain = ctx.createGain(), level = (o.gain ?? 1) * (this.manifest[id]?.gain ?? 0.7);
      let node: AudioNode = gain;
      if (o.pan) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; gain.connect(p); node = p; }
      node.connect(this.bus[bus]); src.connect(gain);
      const t = ctx.currentTime;
      if (o.fade) { gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(level, t + o.fade); } else gain.gain.value = level;
      src.onended = () => { src.disconnect(); gain.disconnect(); if (node !== gain) node.disconnect(); };
      src.start(t, src.loop ? Math.random() * Math.max(0, buf.duration - 4) : 0);
      if (o.stopAfter) { gain.gain.setTargetAtTime(0, t + o.stopAfter, 0.4); src.stop(t + o.stopAfter + 2); }
      return { src, gain, id };
    });
  }
  private stop(p: Playing | undefined, fade = 1.5) {
    if (!p || !this.context) return;
    const t = this.context.currentTime;
    p.gain.gain.cancelScheduledValues(t); p.gain.gain.setTargetAtTime(0, t, fade / 3);
    p.src.stop(t + fade + 0.2);
  }
  private apply() {
    if (!this.context) return;
    const generation = ++this.generation;
    const { music, amb } = this.want;
    if (this.music?.id !== music) {
      this.stop(this.music, 2.5); this.music = undefined;
      if (music) this.start(music, 'music', { loop: true, fade: 3 }).then(p => { if (p && this.generation === generation && this.want.music === music) { this.stop(this.music); this.music = p; } else this.stop(p ?? undefined, 0.1); });
    }
    const keep = this.ambience.filter(a => amb.includes(a.id));
    for (const a of this.ambience) if (!amb.includes(a.id)) this.stop(a, 2);
    this.ambience = keep;
    for (const id of amb) if (!keep.some(a => a.id === id)) this.start(id, 'amb', { loop: true, fade: 2.5 }).then(p => { if (p) { if (this.generation === generation && this.want.amb.includes(id)) this.ambience.push(p); else this.stop(p, 0.1); } });
  }
  /** Set the music and ambience for a scene; they crossfade from whatever was playing. */
  scene(music: string, amb: string[]) { this.want = { music, amb }; this.apply(); }
  toggle() {
    this.init();
    this.context?.resume();
    this.enabled = !this.enabled;
    try { localStorage.setItem(PREF, this.enabled ? '1' : '0'); } catch { /* optional */ }
    this.master?.gain.setTargetAtTime(this.enabled ? 1 : 0, this.context!.currentTime, 0.15);
    return this.enabled;
  }
  sfx(name: string, o: { gain?: number; pan?: number; stopAfter?: number; rate?: number } = {}) {
    if (!this.context || !this.enabled) return;
    const variants: Record<string, string[]> = { swing: ['swing_1', 'swing_2'], hit: ['hit_1', 'hit_2', 'hit_3'], gong: ['gong_soft', 'bowl'], lyre: ['lyre_pluck_1', 'lyre_pluck_2', 'lyre_pluck_3'] };
    const list = variants[name] ?? [name];
    const id = list[Math.floor(Math.random() * list.length)];
    this.start(id, 'sfx', { ...o, loop: o.stopAfter ? true : false, rate: o.rate ?? 0.94 + Math.random() * 0.12 });
  }
  step(surface: 'dirt' | 'stone' | 'sand' | 'grass') { this.sfx(`step_${surface}_${1 + Math.floor(Math.random() * 4)}`, { gain: 0.6 }); }
  ui(kind: 'click' | 'hover' | 'confirm' | 'back' | 'page') { this.init(); if (this.enabled) this.start('ui_' + kind, 'ui'); }
  /** The soft tick of text appearing; throttled. */
  blip() {
    if (!this.context || !this.enabled) return;
    const now = performance.now();
    if (now - this.lastBlip < 55) return;
    this.lastBlip = now;
    this.start('text_blip', 'ui', { gain: 0.5, rate: 0.9 + Math.random() * 0.2 });
  }
  /** A struck drum and a plucked string mark a quoted passage of the epic. */
  quote() { if (!this.context || !this.enabled) return; this.sfx('drum_hit', { gain: 0.8, rate: 1 }); setTimeout(() => this.sfx('lyre', { gain: 0.6, rate: 1 }), 120); }
  duck(on: boolean) {
    this.ducked = on;
    if (this.world && this.context) this.world.gain.setTargetAtTime(on ? 0.35 : 1, this.context.currentTime, 0.4);
  }
  underwater(on: boolean) {
    if (this.filter && this.context) this.filter.frequency.setTargetAtTime(on ? 520 : 20000, this.context.currentTime, on ? 0.08 : 0.3);
    if (on) this.sfx('bubbles', { gain: 0.8 });
  }
  /** Legacy hooks kept for the Cedar scene. */
  quiet() { if (!this.ducked) this.duck(true); setTimeout(() => this.duck(false), 4000); }
  note(_f = 330) { this.sfx('hit_wood', { gain: 0.5 }); }
}

export const soundscape = new Soundscape();
