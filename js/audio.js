// 全部聲音即時合成：弦樂、定音鼓與煙火音爆。
// 120 BPM，每拍 0.5 秒，所以 10、26、38、42、48 秒的段落點都落在拍上。
const LOOK = 1.2, DELAY = { lift: .15, comet: .15, pop: .45, crackle: .5, niagara: .2, giant: .9 }, FAR = .8;
const f = n => 440 * 2 ** ((n - 69) / 12);
const DM = [50, 57, 62, 65], BB = [46, 58, 62, 65], GM = [43, 55, 62, 70], A7 = [45, 57, 61, 64], F = [53, 57, 60, 65], CC = [48, 55, 60, 64], D = [50, 57, 62, 66];

export class Sound {
  constructor() { this.on = false; this.cursor = null; }
  async enable() {
    if (!this.ctx) {
      const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = c.createGain(); this.master.gain.value = .58;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
      this.master.connect(comp).connect(c.destination);
      const n = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const ir = c.createBuffer(2, c.sampleRate * 4.5, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const x = ir.getChannelData(ch); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3; }
      this.verb = c.createConvolver(); this.verb.buffer = ir;
      const vg = c.createGain(); vg.gain.value = .5; this.verb.connect(vg).connect(this.master);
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
    for (const s of program.sounds) { const x = s.t + (DELAY[s.type] ?? FAR); if (x >= this.cursor && x < end) this.fire(s, at(x)); }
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
    const rnd = Math.random;
    if (type === 'lift') { this.tone(at, 36, .4, gain * .8, 'sine', .004, 0, pan, 34); this.hiss(at, gain * .22, .22, 'lowpass', 420, 90, pan); } // 發射筒的「咚」
    else if (type === 'comet') { this.tone(at, 40, .16, gain * .3, 'sine', .004, 0, pan, 38); this.hiss(at, gain * .10, .5, 'bandpass', 700, 2200, pan, 1.5); }
    else if (type === 'pop') this.hiss(at, gain, .25, 'lowpass', 2400, 300, pan);
    else if (type === 'crackle') for (let i = 0; i < 26; i++) this.hiss(at + rnd() * 1.4, gain * .16 * rnd(), .04, 'highpass', 2500, 4200, pan + (rnd() - .5) * .3);
    else if (type === 'niagara') this.hiss(at, gain * .2, 4.2, 'bandpass', 2600, 1200, 0, .5);
    else if (type === 'giant') { // 30–55 Hz 為主的衝擊波，加上長谷迴聲
      for (const [n, g, d] of [[33, 1.1, 3.4], [28, .9, 3.8], [24, .7, 3.2]]) this.tone(at, n, d, gain * g * .6, 'sine', .012, 0, 0, 31);
      this.hiss(at, gain * .8, 2.6, 'lowpass', 520, 45, 0);
      for (const [d, g, p] of [[.7, .3, -.7], [1.25, .22, .7], [2, .15, -.4], [2.9, .1, .5]]) this.hiss(at + d, gain * g, 1.8, 'lowpass', 260, 50, p);
    } else {
      const sal = type === 'salute';
      this.hiss(at, gain * (sal ? .8 : .7), sal ? .6 : 1.5, 'lowpass', sal ? 4200 : 1300, 70, pan);
      this.tone(at, 41, sal ? .5 : 1.2, gain * .9, 'sine', .005, 0, pan, 32);
      this.hiss(at + .5, gain * .16, 1.6, 'lowpass', 500, 60, -pan * .6); // 河面迴響
    }
  }
  strings(at, notes, dur, peak, cut, a = .5) {
    for (const [i, n] of notes.entries()) for (const d of [-.07, .07]) this.tone(at, n + d, dur, peak, 'sawtooth', a, cut, (i / notes.length - .4) * .9 + d);
  }
  timpani(at, note, peak, pan = 0) { this.tone(at, note, .7, peak, 'sine', .004, 0, pan, f(note) * .94); this.hiss(at, peak * .25, .08, 'lowpass', 900, 200, pan); }
  score() {
    if (this._score) return this._score;
    const e = [], add = (t, fn) => e.push([t, fn]);
    // 第一幕不配樂，只有環境水聲與發射聲
    for (let t = 0; t < 10; t += 2) add(t, at => this.hiss(at, .012, 2.2, 'lowpass', 500, 380, 0));
    // 第二幕：低音弦樂切入，中音聲部漸次加入
    [DM, BB, GM, A7, DM, BB, GM, A7].forEach((c, i) => add(10 + i * 2, at => {
      this.strings(at, [c[0] - 12, c[0]], 2.1, .045, 480 + i * 60, .35);
      if (i > 2) this.strings(at, c.slice(1), 2.1, .016, 900 + i * 90, .7);
      this.timpani(at, 38, i ? .16 : .3);
    }));
    // 第三幕：副歌，38 秒轉 D 大調
    [DM, BB, F, CC, BB, CC, D, D].forEach((c, i) => {
      const t0 = 26 + i * 2, top = i >= 6;
      add(t0, at => { this.strings(at, [c[0] - 12, ...c, c[3] + 12], 2, top ? .032 : .026, top ? 3000 : 2100, .12); this.timpani(at, 38, .42); });
      const lead = [[74, 77], [77, 74], [81, 77], [79, 76], [77, 82], [79, 84], [86, 85], [86, 81]][i];
      lead.forEach((n, j) => add(t0 + j, at => this.strings(at, [n, n - 12], 1.1, .024, 3400, .06)));
      for (let k = 0; k < 8; k++) add(t0 + k * .25, at => this.tone(at, c[1 + k % 3], .24, .05, 'sawtooth', .012, 1500, k % 2 ? .4 : -.4));
      for (const k of [.5, 1, 1.5, 1.75]) add(t0 + k, at => this.timpani(at, k === 1 ? 38 : 45, .2, k - 1));
    });
    // 「間」：定音鼓滾奏與低頻長音
    add(42, at => { this.strings(at, [26, 33, 38], 6.2, .05, 320, 1.6); });
    for (let i = 0; i < 48; i++) { const t = 42 + i * .125, k = i / 48; add(t, at => this.tone(at, 33, .3, .03 + .16 * k * k, 'sine', .006, 0, i % 2 ? .15 : -.15, f(33) * .97)); }
    // 第四幕：一個長和弦，隨餘燼淡出
    add(48, at => { this.strings(at, [38, 45, 50, 57, 62, 66, 69], 8.6, .026, 1500, .5); });
    add(52, at => { this.strings(at, [38, 50, 57, 62, 66], 7, .018, 800, 2); });
    return this._score = e.sort((a, b) => a[0] - b[0]);
  }
}
