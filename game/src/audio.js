{
class Audio {
  constructor() {
    this.muted = false;
    this.ctx = null;
    this.lastHum = 0;
  }
  unlock() {
    try {
      this.ctx ??= new AudioContext();
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch {}
  }
  tone(f = 440, d = 0.15, type = 'sine', volume = 0.07) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.65, t + d);
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(this.ctx.destination);
    o.start(t);
    o.stop(t + d);
  }
  play(kind) {
    if (kind === 'scan') this.tone(850, 0.4);
    if (kind === 'alarm') this.tone(170, 0.3, 'sawtooth', 0.035);
    if (kind === 'discover') {
      [0, 150, 300].forEach((delay, i) => setTimeout(() => this.tone(450 + i * 220, 0.4), delay));
    }
    if (kind === 'wonder') {
      [
        [0, 523.25, 0.45, 'triangle', 0.08],
        [110, 659.25, 0.45, 'sine', 0.07],
        [220, 783.99, 0.5, 'triangle', 0.08],
        [340, 1046.5, 0.65, 'sine', 0.09],
      ].forEach(([delay, f, d, type, vol]) => setTimeout(() => this.tone(f, d, type, vol), delay));
    }
    if (kind === 'jump') this.tone(120, 0.8, 'triangle');
  }
  hum(time) {
    if (time - this.lastHum > 0.13) {
      this.lastHum = time;
      this.tone(70, 0.16, 'triangle', 0.035);
    }
  }
}
globalThis.AstralModules.Audio = Audio;
}
