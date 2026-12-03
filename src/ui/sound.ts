// Procedural sound, no audio files: filtered noise for the pump, a short chime when ready.
// Always off until the user turns it on.

type Ctx = AudioContext;

export class Sound {
  private ctx: Ctx | null = null;
  private pump: AudioBufferSourceNode | null = null;
  private gain: GainNode | null = null;
  enabled = false;

  private ensure(): Ctx | null {
    if (this.ctx) return this.ctx;
    const AC = (globalThis as { AudioContext?: typeof AudioContext }).AudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    return this.ctx;
  }

  setEnabled(on: boolean, pumping: boolean): void {
    this.enabled = on;
    if (on && pumping) this.startPump();
    else this.stopPump();
  }

  startPump(): void {
    if (!this.enabled || this.pump) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Pink-ish noise (Paul Kellet's economy filter).
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.25;
    src.connect(lowpass).connect(gain).connect(ctx.destination);
    src.start();
    this.pump = src;
    this.gain = gain;
  }

  stopPump(): void {
    if (!this.pump || !this.ctx || !this.gain) return;
    const t = this.ctx.currentTime;
    this.gain.gain.setTargetAtTime(0, t, 0.08);
    this.pump.stop(t + 0.4);
    this.pump = null;
    this.gain = null;
  }

  chime(): void {
    if (!this.enabled) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    [1318.5, 1975.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.18, t + i * 0.09 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.6);
      osc.connect(g).connect(ctx.destination);
      osc.start(t + i * 0.09);
      osc.stop(t + i * 0.09 + 0.65);
    });
  }

  dispose(): void {
    this.stopPump();
    void this.ctx?.close();
    this.ctx = null;
  }
}
