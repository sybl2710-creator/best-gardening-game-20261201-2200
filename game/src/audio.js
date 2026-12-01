// Tiny WebAudio bleeps for planting, watering, harvesting and nightfall. Mutable with M.

export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (this.ctx) return this.ctx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try { this.ctx = new Ctx(); } catch { return null; }
    return this.ctx;
  }

  tone(freq, dur = 0.12, type = 'sine', gain = 0.05, slide = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.linearRampToValueAtTime(Math.max(60, freq + slide), now + dur);
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(gain, now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  plant() { this.tone(320, 0.14, 'triangle', 0.06, 120); }
  water() { this.tone(520, 0.22, 'sine', 0.045, -260); }
  harvest() { this.tone(660, 0.1, 'triangle', 0.06); setTimeout(() => this.tone(880, 0.14, 'triangle', 0.05), 80); }
  weed() { this.tone(220, 0.1, 'square', 0.035, -60); }
  snail() { this.tone(180, 0.16, 'sawtooth', 0.03, 90); }
  day() { this.tone(392, 0.3, 'sine', 0.04, 130); setTimeout(() => this.tone(523, 0.34, 'sine', 0.04), 180); }
  error() { this.tone(150, 0.1, 'sine', 0.04, -30); }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.muted) this.tone(440, 0.1, 'sine', 0.04);
    return this.muted;
  }
}
