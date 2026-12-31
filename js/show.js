// 60 秒編排：時序表、和火配色、粒子資料。時間單位為秒，距離為公尺。
export const DURATION = 60;
export const ZERO = 10;            // 節目第 10 秒 = 節日零點

// 和火配色（線性 RGB）。以松炭、桐炭的暖橘金為底，彩色刻意壓低飽和。
const C = {
  gold: [1, .45, .125], pale: [1, .68, .34], ember: [1, .30, .06],
  red: [1, .085, .05], blue: [.13, .25, .92], wine: [.80, .10, .42], purple: [.50, .16, .82],
  green: [.16, .80, .30], silver: [.84, .91, 1], white: [1, .96, .90], mist: [.36, .58, 1],
  pink: [1, .30, .46], jade: [.28, .88, .56], orange: [1, .27, .05],
};
// ring：四重芯由外而內的 [起始色, 變化色]；peony：紅白牡丹；senrin：千輪；crown：冠菊內芯；core：大芯；heart：三尺玉八重芯
const pal = (ring, peony, senrin, crown, core, heart) => ({ ring, peony, senrin, crown, core, heart, gold: C.gold, white: C.white, silver: C.silver });
const G = C.gold, S = C.silver;
export const PALETTES = {
  newyear:  pal([[C.red, C.blue], [C.wine, G], [C.green, S], [C.green, S]], [C.red, C.white], [G, C.mist], C.purple, C.red, [C.red, S]),
  spring:   pal([[C.red, G], [G, C.red], [C.wine, S], [C.red, S]], [C.red, C.pale], [G, C.red], C.red, C.red, [C.red, S]),
  lantern:  pal([[C.orange, G], [C.pink, C.orange], [G, S], [C.red, S]], [C.orange, C.pale], [G, C.pink], C.orange, C.orange, [C.orange, S]),
  qixi:     pal([[C.pink, C.purple], [C.purple, C.pink], [C.mist, S], [C.pink, S]], [C.pink, C.white], [C.pink, C.mist], C.pink, C.wine, [C.wine, S]),
  moon:     pal([[S, G], [C.jade, S], [C.pale, S], [C.mist, S]], [C.pale, C.white], [C.pale, C.mist], C.jade, C.pale, [C.mist, S]),
  national: pal([[C.red, C.blue], [S, C.red], [C.blue, S], [C.red, S]], [C.red, C.white], [C.red, C.mist], C.blue, C.red, [C.red, S]),
  xmas:     pal([[C.green, C.red], [C.red, G], [C.green, S], [C.red, S]], [C.red, C.green], [G, C.green], C.green, C.red, [C.red, S]),
};
export const swatches = p => [p.ring[0][0], p.ring[1][0], p.crown];
export const css = c => `rgb(${c.map(v => Math.round(255 * Math.pow(v, 1 / 2.2))).join(' ')})`;

export const ACTS = [
  { name: '靜謐開門', from: 0, to: 10 },
  { name: '匠心顯影', from: 10, to: 26 },
  { name: '鳳凰展翼', from: 26, to: 46 },
  { name: '正三尺玉', from: 46, to: 60 },
];

// 時序表（表格與時間軸共用）。arcs：[點火, 爆點, 爆高]；ticks：低空連發；span：持續燃放
export const CUES = [
  { act: 0, cue: '00:00.0–00:09.0', peak: '升至頂點自然熄滅', name: '和火金尾昇星', qty: '10 發', where: '中央', h: '60 m', color: p => p.gold, ticks: Array.from({ length: 10 }, (_, i) => i), th: 60 },
  { act: 0, cue: '00:04.0', peak: '00:10.0', name: '尺玉 昇曲導付四重芯變化菊', qty: '1 發', where: '中央', h: '320 m', color: p => p.ring[0][0], arcs: [[4, 10, 320]] },
  { act: 0, cue: '00:05.5', peak: '00:10.0', name: '5 號玉 純白號雷', qty: '2 發', where: '±180 m', h: '190 m', color: p => p.white, arcs: [[5.5, 10, 190]] },
  { act: 1, cue: '00:10.5–00:11.1', peak: '00:16.0–00:16.6', name: '7 號玉 時間差牡丹轉銀閃', qty: '5 發', where: '−400 至 +400 m', h: '250 m', color: p => p.peony[0], arcs: [0, 1, 2, 3, 4].map(i => [10.5 + i * .15, 16 + i * .15, 250]) },
  { act: 1, cue: '00:14.0', peak: '00:20.0，千輪 00:20.7', name: '尺玉 和火黃金千輪菊', qty: '3 發', where: '中央、±260 m', h: '320 m', color: p => p.gold, arcs: [[14, 20, 320]] },
  { act: 2, cue: '00:26.0–00:42.0', peak: '即時', name: '寬幅速射 銀冠虎尾與白金點滅', qty: '7 處連發', where: '全寬 1,000 m', h: '40–90 m', color: p => p.silver, ticks: Array.from({ length: 33 }, (_, i) => 26 + i * .5), th: 90 },
  { act: 2, cue: '00:26.5、30.0、33.5', peak: '00:31.0、35.0、39.0', name: '5／7 號玉 炭金錦冠與紫金冠', qty: '7 發 × 3 波', where: '7 處齊射', h: '190–250 m', color: p => p.gold, arcs: [[26.5, 31, 190], [30, 35, 250], [33.5, 39, 220]] },
  { act: 2, cue: '00:32.0', peak: '00:38.0', name: '尺玉 昇銀龍付大芯黃金錦冠', qty: '1 發', where: '中央', h: '330 m', color: p => p.core, arcs: [[32, 38, 330]] },
  { act: 2, cue: '00:33.0', peak: '00:38.0', name: '7 號玉 斜角純金垂柳', qty: '4 發', where: '±15°、±28°', h: '250 m', color: p => p.gold, arcs: [[33, 38, 250]] },
  { act: 3, cue: '00:38.5', peak: '00:48.0', name: '正三尺玉 昇曲導付八重芯超大黃金錦冠', qty: '1 發', where: '中央大筒', h: '600 m', color: p => p.heart[0], arcs: [[38.5, 48, 600]] },
  { act: 3, cue: '00:42.0', peak: '00:48.0', name: '尺玉 和火純金大垂柳', qty: '4 發', where: '±350、±480 m', h: '320 m', color: p => p.gold, arcs: [[42, 48, 320]] },
  { act: 3, cue: '00:50.0', peak: '燃至 00:53.0', name: '黃金尼加拉瀑布', qty: '500 m 寬', where: '中央', h: '35 m', color: p => p.gold, span: [50, 53, 35] },
  { act: 3, cue: '00:53.0–01:00.0', peak: '無', name: '全線停火，餘燼漸熄', qty: '', where: '', h: '', color: null },
];

// 鏡頭：平時收 500 m 高的天空；留白時緩緩後退，容納 600 m 高、650 m 寬的三尺玉
export function camera(t) {
  const x = Math.min(1, Math.max(0, (t - 41) / 6.4)), k = x * x * x * (x * (6 * x - 15) + 10);
  return { sky: 535 + 435 * k, half: 330 + 90 * k };
}
export const fade = t => t < 57 ? 1 : Math.max(0, 1 - (t - 57) / 2.9) ** 1.4;

/* ---------- 粒子建構 ---------- */
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function kit() {
  const R = rng(20270101), effects = [], smoke = [], sounds = [], jitter = a => (R() - .5) * 2 * a;
  // 一顆星體 24 個浮點數。k：空氣阻力；vt：重力緩墜的終端速度；wind = -1 代表升空軌跡
  const star = o => [...o.p, o.wind ?? 1, ...o.v, o.decay ?? 3, o.t, o.life, o.k ?? 2.2, o.vt ?? 8, ...o.c, o.i ?? 1, ...(o.c2 ?? o.c), o.tc ?? 99, o.trail ?? .4, o.size ?? 1.8, o.strobe ?? 0, R()];
  const add = (stars, N, t0, t1) => effects.push({ data: new Float32Array(stars.flat()), n: stars.length, N, t0, t1 });
  const say = (t, type, x, gain) => sounds.push({ t, type, pan: Math.max(-.9, Math.min(.9, x / 520)), gain });
  const dirs = n => { // 費氏球面：均勻、零偏心
    const a0 = R() * 6.283, tilt = jitter(.5), ct = Math.cos(tilt), st = Math.sin(tilt);
    return Array.from({ length: n }, (_, i) => {
      const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = a0 + i * 2.399963, x = r * Math.cos(a);
      return [x * ct - y * st, x * st + y * ct, r * Math.sin(a)];
    });
  };
  const puffs = (p, t, n, spread, size, dens) => { for (let i = 0; i < n; i++) smoke.push(p[0] + jitter(spread), p[1] + jitter(spread * .8), p[2] + jitter(spread * .4), t + R() * .4, size * (.7 + R() * .6), 4 + R() * 4, 11 + R() * 8, dens * (.6 + R() * .7)); };
  const flash = (p, t, c, size, i, life = .25) => add([star({ p, v: [0, 0, 0], t, life, vt: 0, c, i, trail: 0, size, wind: 0 })], 1, t, t + life);
  const ball = (p, t, o) => {
    const k = o.k ?? 2.2, sp = o.spread ?? .018;
    add(dirs(o.n).map((d, i) => { const s = o.R * k * (1 + jitter(sp)); return star({ ...o, c: o.alt && i % 2 ? o.alt : o.c, k, p, t, v: d.map(x => x * s), life: o.life * (1 + jitter(o.ragged ?? .07)), vt: (o.vt ?? 8) * (1 + jitter(o.droop ?? .06)) }); }), o.N ?? 16, t, t + o.life * 1.12 + (o.trail ?? .4));
  };
  const riseAt = (x0, x1, H, s) => { const f = 1 - (1 - s) ** 1.7; return [x0 + (x1 - x0) * f, H * f, 0]; };
  const lift = (x0, x1, H, t, T, o = {}) => {
    const w = o.w ?? 1, n = o.n ?? 3;
    add(Array.from({ length: n }, (_, j) => star({ p: [x0 + jitter(.6 * w), 0, 0], v: [x1 - x0, H, 0], t: t + j * .012, life: T, c: o.c ?? C.gold, i: o.i ?? .5, trail: o.trail ?? 1, size: 1.7 * w, wind: -1, decay: o.decay ?? 3 })), o.N ?? 46, t, t + T + (o.trail ?? 1));
    puffs([x0, 6, 0], t, 2, 5, 9 * w, .3);
    say(t, 'lift', x0, o.thump ?? .5);
    for (const q of o.flowers ?? []) { // 昇曲導：沿途開小菊
      const p = riseAt(x0, x1, H, (q - t) / T);
      ball(p, q, { n: 34, R: 13 * w, life: 1.15, c: C.pale, i: .8, trail: .4, size: 1.3 * w, N: 14, vt: 5 });
      say(q, 'pop', x1, .18);
    }
  };
  const kamuro = (p, t, o) => ball(p, t, { c: C.gold, i: .5, trail: 1.9, N: 48, k: 2.1, vt: 21, droop: .22, decay: 2.3, size: 1.9, ragged: .13, ...o });
  return { R, jitter, star, add, say, ball, flash, puffs, lift, kamuro, done: d => ({ effects: effects.sort((a, b) => a.t0 - b.t0), smoke: new Float32Array(smoke), smokeN: smoke.length / 8, sounds: sounds.sort((a, b) => a.t - b.t), duration: d }) };
}

export function buildProgram(P) {
  const K = kit(), { R, jitter, star, add, say, ball, flash, puffs, lift, kamuro } = K, SITES = [-3, -2, -1, 0, 1, 2, 3].map(i => i * 160);

  // 第一幕
  for (let i = 0; i < 10; i++) lift(0, 0, 60, i, 1.5, { i: .85, trail: .55, n: 4, w: .9, thump: .75, decay: 2.2 });
  lift(0, 0, 320, 4, 6, { w: 1.5, i: .7, trail: 1.3, flowers: [6.5, 7.8, 9], thump: 1 });
  for (const x of [-180, 180]) {
    lift(x, x, 190, 5.5, 4.5, { i: .16, trail: .5 });
    flash([x, 190, 0], 10, P.white, 95, 1.5, .22);
    ball([x, 190, 0], 10, { n: 60, R: 24, life: .8, c: P.white, i: 1, trail: .12, N: 6, k: 4 });
    puffs([x, 190, 0], 10, 6, 14, 24, .5); say(10, 'salute', x, .6);
  }
  const Z = [0, 320, 0], ring = [[430, 150], [250, 108], [120, 66], [48, 32]];
  flash(Z, 10, C.pale, 60, .8);
  ring.forEach(([n, r], i) => ball(Z, 10, { n, R: r, life: 4.3, c: P.ring[i][0], c2: P.ring[i][1], tc: 1.55, i: i ? 1.05 : .95, trail: i ? .3 : .75, N: i ? 12 : 30, vt: 9, size: 2.3, decay: 2.2, ragged: .03 }));
  puffs(Z, 10, 14, 70, 40, .34); say(10, 'boom', 0, 1);

  // 第二幕
  for (let i = 0; i < 5; i++) {
    const x = -400 + i * 200, t = 16 + i * .15, p = [x, 250, 0];
    lift(x, x, 250, 10.5 + i * .15, 5.5, { i: .3 });
    flash(p, t, C.pale, 36, .5);
    ball(p, t, { n: 250, R: 112, life: 3.5, c: P.peony[0], alt: P.peony[1], c2: P.silver, tc: 1.45, i: 1.05, trail: .22, N: 10, vt: 8, size: 2.2, strobe: 15, ragged: .03 });
    puffs(p, t, 6, 50, 30, .3); say(t, 'boom', x, .5); say(t + 1.45, 'crackle', x, .3);
  }
  for (const x of [-260, 0, 260]) {
    const p = [x, 320, 0], n = 120;
    lift(x, x, 320, 14, 6, { w: 1.3, i: .4 });
    flash(p, 20, C.ember, 26, .35, .18); say(20, 'boom', x, .4);
    const stars = [];
    for (let j = 0; j < n; j++) { // 0.7 秒暗場後，數百朵小花同時迸開
      const y = 1 - 2 * (j + .5) / n, r = Math.sqrt(1 - y * y), a = j * 2.399963, q = 142 * Math.cbrt(.12 + .88 * R());
      const o = [x + r * Math.cos(a) * q, 316 + y * q, r * Math.sin(a) * q], c = j % 3 === 0 ? P.senrin[1] : P.senrin[0], t = 20.7 + R() * .28;
      for (let m = 0; m < 18; m++) { const yy = 1 - 2 * (m + .5) / 18, rr = Math.sqrt(1 - yy * yy), b = m * 2.399963 + j; stars.push(star({ p: o, v: [rr * Math.cos(b) * 34, yy * 34, rr * Math.sin(b) * 34], t, life: 1.9 + R() * .7, k: 2.6, vt: 7, c, i: .8, trail: .4, size: 1.6, decay: 2.4 })); }
    }
    add(stars, 9, 20.7, 24.2);
    puffs(p, 20.8, 11, 90, 34, .26); say(20.75, 'crackle', x, .8); say(20.8, 'boom', x, .28);
  }

  // 第三幕：底層速射，中央向兩翼擴散、再由兩翼收攏
  for (let c = 0; c < 8; c++) for (let s = 0; s < 7; s++) {
    const d = Math.abs(s - 3);
    for (const [half, t] of [[0, 26 + c * 2 + d * .25], [1, 27 + c * 2 + (3 - d) * .25]]) {
      const x = SITES[s], glitter = (c + half) % 2 === 1, stars = [];
      for (let j = 0; j < 7; j++) {
        const a = (-39 + 13 * j) * Math.PI / 180, v = 84 + 38 * Math.cos(a * 1.6);
        for (let m = 0; m < 3; m++) stars.push(star({ p: [x, 0, 0], v: [Math.sin(a) * v + jitter(1.5), Math.cos(a) * v + jitter(1.5), 0], t, life: 1.5, k: 1.15, vt: 10, c: glitter ? P.gold : P.silver, c2: P.gold, tc: .75, i: .42, trail: .7, size: 1.6, decay: 2.2 }));
      }
      add(stars, 26, t, t + 2.4);
      if (glitter) {
        const sp = [];
        for (let j = 0; j < 40; j++) sp.push(star({ p: [x + jitter(74), 34 + R() * 56, jitter(16)], v: [jitter(8), 6, 0], t: t + .55 + R() * .3, life: 1.2 + R() * .5, vt: 7, c: P.white, i: 1.2, trail: 0, size: 1.7, strobe: 11 }));
        add(sp, 1, t + .5, t + 2.8);
      }
      if (c % 2 === half) puffs([x, 45, 0], t + .5, 1, 28, 20, .2);
      say(t, 'comet', x, .3);
    }
  }
  [[26.5, 31, 0], [30, 35, 1], [33.5, 39, 0]].forEach(([cue, t, odd]) => SITES.forEach((x, s) => {
    const big = (s + odd) % 2 === 0, H = big ? 246 + jitter(4) : 192 + jitter(4), r = big ? 108 : 82, p = [x, H, 0], violet = (s + odd) % 3 === 1;
    lift(x, x, H, cue, t - cue, { i: .22, N: 30, thump: .3 });
    flash(p, t, C.gold, 26, .3);
    kamuro(p, t, { n: big ? 170 : 130, R: r, life: t === 39 ? 4.1 : 4.9, i: .42, N: 38, trail: 1.5 });
    ball(p, t, { n: 56, R: r * .42, life: 2.2, c: violet ? P.crown : C.pale, i: .8, trail: .25, N: 8, size: 2 });
    puffs(p, t, 4, 50, 32, .3); say(t, 'boom', x, .33);
  }));
  // 鳳凰：中央軀幹與四翼同拍
  const B = [0, 330, 0];
  lift(0, 0, 330, 32, 6, { w: 1.5, c: P.silver, i: .55, trail: 1.3, thump: .8 });
  flash(B, 38, C.gold, 50, .5);
  kamuro(B, 38, { n: 400, R: 150, life: 5, i: .56, size: 2.3, trail: 1.9 });
  ball(B, 38, { n: 210, R: 72, life: 2.9, c: P.core, i: 1.1, trail: .3, N: 12, size: 2.5, ragged: .03 });
  puffs(B, 38, 10, 80, 40, .28); say(38, 'boom', 0, .95);
  for (const [x0, deg] of [[-170, -28], [-100, -15], [100, 15], [170, 28]]) {
    const x1 = x0 + 250 * Math.tan(deg * Math.PI / 180), p = [x1, 250, 0];
    lift(x0, x1, 250, 33, 5, { i: .5, w: 1.2, thump: .5 });
    // 外翼星體向外傾斜展開
    ball(p, 38, { n: 230, R: 112, life: 5, c: C.gold, i: .56, trail: 2.3, N: 56, k: 1.9, vt: 26, droop: .25, decay: 2, size: 2.1, ragged: .12, spread: .08 });
    puffs(p, 38, 5, 60, 34, .28); say(38, 'boom', x1, .5);
  }

  // 第四幕
  lift(0, 0, 600, 38.5, 9.5, { w: 2.7, n: 6, i: .9, trail: 2.3, N: 90, decay: 2.4, flowers: [41.6, 43, 44.4, 45.7, 46.9], thump: 1.5 });
  const T = [0, 600, 0];
  flash(T, 48, C.pale, 110, .7, .3);
  ball(T, 48, { n: 900, R: 322, life: 9, c: C.gold, i: .56, trail: 4.6, N: 110, k: 2.1, vt: 44, droop: .3, decay: 1.7, size: 3.3, ragged: .2, spread: .022 });
  ball(T, 48, { n: 330, R: 150, life: 3.9, c: P.heart[0], i: 1.05, trail: .5, N: 16, vt: 12, size: 3.8, ragged: .04 });
  ball(T, 48, { n: 170, R: 76, life: 4.2, c: P.heart[1], i: 1.1, trail: .15, N: 5, vt: 12, size: 3.6, strobe: 12, ragged: .05 });
  puffs(T, 48, 22, 190, 80, .26); say(48, 'giant', 0, 1.3);
  for (const x of [-480, -350, 350, 480]) {
    const p = [x, 320, 0];
    lift(x, x, 320, 42, 6, { i: .2, w: 1.2, thump: .35 });
    ball(p, 48, { n: 270, R: 146, life: 7.8, c: C.gold, i: .48, trail: 3.6, N: 74, k: 1.9, vt: 32, droop: .3, decay: 1.9, size: 2.7, ragged: .2, spread: .06 });
    puffs(p, 48, 6, 80, 44, .26); say(48.05, 'boom', x, .4);
  }
  const fall = [], rope = [];
  for (let i = 0; i < 2600; i++) {
    const t = 50 + R() * 2.9, x = jitter(250), open = 50 + Math.abs(x) / 250 * .35;
    fall.push(star({ p: [x, 35 + jitter(.7), jitter(3)], v: [jitter(2.5), -13 - R() * 4, 0], t: Math.max(t, open), life: 1.5 + R() * .6, k: .3, vt: 20, c: R() < .3 ? C.pale : C.gold, i: .5, trail: .4, size: 1.8, decay: 2 }));
  }
  for (let i = 0; i < 170; i++) { const x = -250 + 500 * i / 169; rope.push(star({ p: [x, 35, 0], v: [0, 0, 0], t: 50 + Math.abs(x) / 250 * .35, life: 3.3, vt: 0, c: C.pale, i: .7, trail: 0, size: 2.4, wind: 0 })); }
  add(fall, 7, 50, 55.6); add(rope, 1, 50, 53.7);
  for (let x = -240; x <= 240; x += 60) puffs([x, 25, 0], 50.8, 1, 16, 22, .2);
  say(50, 'niagara', 0, .5);
  return K.done(DURATION);
}

// 等待期間偶爾升空的單發，30 秒循環
export const IDLE_LEN = 30;
export function buildIdle(P) {
  const K = kit(), { ball, flash, puffs, lift, kamuro } = K;
  lift(170, 170, 300, 1, 6, { i: .5, w: 1.3 }); flash([170, 300, 0], 7, C.gold, 34, .3);
  kamuro([170, 300, 0], 7, { n: 330, R: 125, life: 6, size: 2.2 }); ball([170, 300, 0], 7, { n: 110, R: 52, life: 2.6, c: P.crown, i: .9, trail: .25, N: 8, size: 2.2 }); puffs([170, 300, 0], 7, 6, 60, 34, .25);
  lift(330, 330, 230, 14, 5, { i: .35 });
  ball([330, 230, 0], 19, { n: 240, R: 95, life: 3.8, c: P.ring[0][0], c2: P.ring[0][1], tc: 1.5, i: .9, trail: .6, N: 24, size: 2.1, ragged: .04 }); ball([330, 230, 0], 19, { n: 80, R: 42, life: 3.2, c: P.ring[2][0], c2: P.ring[2][1], tc: 1.5, i: .9, trail: .2, N: 8, size: 2.1 }); puffs([330, 230, 0], 19, 4, 50, 30, .25);
  return K.done(IDLE_LEN);
}
