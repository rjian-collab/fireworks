// 全部聲音即時合成：128 BPM 電子管弦配樂＋煙火音爆（音爆套用 0.4 秒聲速延遲）。
import { BEAT, ZERO } from './show.js';
const DELAY = .4, LOOK = 1.2;
const f = n => 440 * 2 ** ((n - 69) / 12);
const CHORDS = [[50, 57, 62, 65], [46, 58, 62, 65], [53, 57, 60, 65], [48, 55, 60, 64]];

export class Sound {
  constructor() { this.on = false; this.cursor = null; }
  async enable() {
    if (!this.ctx) {
      const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = c.createGain(); this.master.gain.value = .8;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
      this.master.connect(comp).connect(c.destination);
      const n = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const ir = c.createBuffer(2, c.sampleRate * 3, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const x = ir.getChannelData(ch); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3; }
      this.verb = c.createConvolver(); this.verb.buffer = ir;
      const vg = c.createGain(); vg.gain.value = .35; this.verb.connect(vg).connect(this.master);
    }
    await this.ctx.resume(); this.on = true; this.reset();
  }
  disable() { this.on = false; this.reset(); }
  reset() { // 停止所有已排程的聲音
    this.cursor = null;
    if (this.bus) { const b = this.bus; b.gain.setTargetAtTime(0, this.ctx.currentTime, .04); setTimeout(() => b.disconnect(), 400); this.bus = null; }
  }
  // 每個畫格呼叫：把 [cursor, t+LOOK) 內的事件排入時間軸
  update(program, t) {
    if (!this.on || !program) return;
    if (this.last !== undefined && Math.abs(t - this.last) > 1.5) this.reset();
    this.last = t;
    if (!this.bus) { this.bus = this.ctx.createGain(); this.bus.connect(this.master); this.bus.connect(this.verb); }
    if (this.cursor === null) this.cursor = t;
    const end = t + LOOK; if (end <= this.cursor) return;
    const at = x => this.ctx.currentTime + Math.max(0, x - t);
    this.vol = 1;
    for (const s of program.sounds) { const x = s.t + (s.type === 'lift' || s.type === 'comet' ? .1 : DELAY); if (x >= this.cursor && x < end) this.fire(s, at(x)); }
    this.vol = 2.4; // 配樂相對音爆的音量
    for (const [x, fn] of this.score()) if (x >= this.cursor && x < end) fn(at(x));
    this.cursor = end;
  }
  env(at, peak, a, d, pan = 0) {
    const c = this.ctx, g = c.createGain(), p = c.createStereoPanner(); p.pan.value = pan;
    g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(peak * this.vol, at + a); g.gain.exponentialRampToValueAtTime(.0001, at + a + d);
    g.connect(p).connect(this.bus); return g;
  }
  hiss(at, peak, dur, type, freq, to, pan, q = .7) {
    const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = this.noise; s.loop = true;
    b.type = type; b.Q.value = q; b.frequency.setValueAtTime(freq, at); b.frequency.exponentialRampToValueAtTime(to, at + dur);
    s.connect(b).connect(this.env(at, peak, .004, dur, pan)); s.start(at, Math.random()); s.stop(at + dur + .1);
  }
  tone(at, note, dur, peak, type, a = .01, cut = 0, pan = 0, slide = 0) {
    const c = this.ctx, o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f(note), at);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + dur * .5);
    let out = o; if (cut) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = cut; o.connect(b); out = b; }
    out.connect(this.env(at, peak, a, dur, pan)); o.start(at); o.stop(at + a + dur + .1);
  }
  fire({ type, pan, gain }, at) {
    if (type === 'lift') { this.tone(at, 38, .25, gain * .5, 'sine', .004, 0, pan, 30); this.hiss(at, gain * .1, .5, 'bandpass', 500, 1500, pan); }
    else if (type === 'comet') this.hiss(at, gain * .16, .45, 'bandpass', 900, 3200, pan, 2);
    else if (type === 'crackle') for (let i = 0; i < 18; i++) this.hiss(at + Math.random() * 1.3, gain * .22 * Math.random(), .04, 'highpass', 3000, 5000, pan + (Math.random() - .5) * .4);
    else {
      const sal = type === 'salute';
      this.hiss(at, gain * (sal ? 1.1 : .75), sal ? .5 : 1.3, 'lowpass', sal ? 6500 : 1800, 90, pan);
      this.tone(at, 45, sal ? .5 : .9, gain * .95, 'sine', .004, 0, pan, 32);
    }
  }
  score() {
    if (this._score) return this._score;
    const e = [], add = (t, fn) => e.push([t, fn]);
    for (let i = 0; i < 10; i++) add(i, at => { this.tone(at, 74, .16, .13, 'triangle'); this.tone(at, 38, .35, .3, 'sine', .004, 0, 0, 40); });
    add(4, at => [38, 45, 50].forEach(n => this.tone(at, n, 1.2, .05, 'sawtooth', 5.8, 500)));
    const beats = Math.floor((52 - ZERO) / BEAT);
    for (let b = 0; b < beats; b++) {
      const t = ZERO + b * BEAT, ch = CHORDS[(b >> 2) % 4], act3 = t >= 25, act4 = t >= 42;
      if (b % 4 === 0) add(t, at => {
        for (const n of ch) for (const d of [-.06, .06]) this.tone(at, n + 12 + d, 1.9, .028, 'sawtooth', .25, act3 ? 2400 : 1300, d * 8);
        this.tone(at, ch[0] - 12, 1.7, .16, 'triangle', .02);
      });
      add(t, at => this.tone(at, 43, .22, act4 ? .5 : .36, 'sine', .003, 0, 0, 38));
      if (act3 && b % 2) add(t, at => this.hiss(at, .13, .16, 'bandpass', 1900, 1300, 0));
      const div = act3 ? 4 : 2;
      for (let k = 0; k < div; k++) add(t + k * BEAT / div, at => this.tone(at, ch[1 + (b * div + k) % 3] + 12 + (k % 2 ? 12 : 0), .2, .05, 'square', .004, act3 ? 3200 : 2000, k % 2 ? .35 : -.35));
      if (act3) add(t + BEAT / 2, at => this.hiss(at, .05, .05, 'highpass', 7000, 8000, .1));
    }
    // 終章後只留弦樂長音淡出
    add(52, at => [38, 50, 57, 62, 66, 69].forEach((n, i) => this.tone(at, n, 7.2, .07, i ? 'sawtooth' : 'triangle', .02, 1100, (i - 2.5) * .15)));
    return this._score = e.sort((a, b) => a[0] - b[0]);
  }
}
