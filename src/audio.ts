// Original synthesized ambience; no sampled or third-party audio.
export class Soundscape {
  context?: AudioContext;
  bus?: GainNode;
  enabled = false;
  toggle() {
    if (!this.context) {
      this.context = new AudioContext();
      this.bus = this.context.createGain();
      this.bus.gain.value = 0;
      this.bus.connect(this.context.destination);
      [110, 164.81, 220.3].forEach((f, i) => {
        const o = this.context!.createOscillator(),
          g = this.context!.createGain();
        o.type = "sine";
        o.frequency.value = f;
        g.gain.value = 0.018 / (i + 1);
        o.connect(g);
        g.connect(this.bus!);
        o.start();
      });
    }
    this.context.resume();
    this.enabled = !this.enabled;
    this.bus!.gain.setTargetAtTime(
      this.enabled ? 1 : 0,
      this.context.currentTime,
      0.3,
    );
    return this.enabled;
  }
  quiet() {
    if (this.context && this.bus)
      this.bus.gain.setTargetAtTime(
        this.enabled ? 0.2 : 0,
        this.context.currentTime,
        1.5,
      );
  }
  note(f = 330) {
    if (!this.enabled || !this.context) return;
    const o = this.context.createOscillator(),
      g = this.context.createGain();
    o.frequency.setValueAtTime(f, this.context.currentTime);
    o.frequency.exponentialRampToValueAtTime(
      f / 2,
      this.context.currentTime + 0.2,
    );
    g.gain.setValueAtTime(0.06, this.context.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.3);
    o.connect(g);
    g.connect(this.bus!);
    o.start();
    o.stop(this.context.currentTime + 0.3);
  }
}

export const soundscape = new Soundscape();
