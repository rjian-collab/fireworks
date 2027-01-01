// 整場編排，長度跟著背景音樂走。時間單位為秒（等於影片秒數），距離為公尺。
// 本檔是跨年場的編排，也是其他節日的預設；春節場在 spring.js。
import { BAR as QIXI_BAR, QIXI, arrange as qixi } from './qixi.js';
import { BAR as SPRING_BAR, SPRING, SPRING_TRAILER, arrange as spring } from './spring.js';
import { PEACE, arrange as peace, arrangeIdle as peaceIdle } from './peace.js';
import { BAR as LANTERN_BAR, LANTERN, arrange as lantern } from './lantern.js';
export const DURATION = 283;
export const ZERO = 63.2;          // 節日零點 = 第一段副歌的第一拍
export const FINAL = 270.6;               // 樂團收尾的一刻，正三尺玉綻放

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
  peace:    pal([[C.white, C.silver], [C.white, C.silver], [C.silver, C.white], [C.silver, C.white]], [C.white, C.silver], [C.white, C.silver], C.silver, C.white, [C.white, C.silver]),
};
export const swatches = p => [p.ring[0][0], p.ring[1][0], p.crown];
export const css = c => `rgb(${c.map(v => Math.round(255 * Math.pow(v, 1 / 2.2))).join(' ')})`;

// 預告：只快轉這幾段（[起, 迄, 倍速]），刻意避開零點主彈、千輪、三連尺玉、鳳凰與正三尺玉
export const TRAILER = [[22, 49, 4], [93, 117, 4], [133.5, 144.8, 3], [187, 203, 4]];
export function trailer(sec, parts = TRAILER) { // 預告播到第幾秒 → 節目秒數、倍速、段落前後的淡入淡出；播完回傳 null
  for (const [i, [a, b, rate]] of parts.entries()) {
    const len = (b - a) / rate;
    if (sec < len) return { i, pos: a + sec * rate, rate, dip: Math.min(1, sec / .35, (len - sec) / .35) };
    sec -= len;
  }
  return null;
}

export const ACTS = [
  { name: '河岸序曲', from: 0 }, { name: '倒數', from: 53.2, short: true }, { name: '零點綻放', from: 63.2 }, { name: '匠心顯影', from: 93 },
  { name: '鳳凰展翼', from: 140.7 }, { name: '間', from: 182, short: true }, { name: '千輪再起', from: 210.6 }, { name: '正三尺玉', from: 261 },
].map((a, i, l) => ({ ...a, to: l[i + 1]?.from ?? DURATION }));

// 鏡頭：跨年場尾聲由無人機壓軸，不必後退。其他節日：平時收 500 m 高的天空；留白時緩緩後退，容納 600 m 高、650 m 寬的三尺玉
export function camera(t, drones = false, FINAL = 270.6) {
  if (drones) { const x = Math.min(1, Math.max(0, (t - FINAL + 12) / 5)); return { sky: 535, half: 330 + 90 * x * x * (3 - 2 * x) }; }
  const x = Math.min(1, Math.max(0, (t - FINAL + 7) / 6.4)), k = x * x * x * (x * (6 * x - 15) + 10) * ([SPRING.final, QIXI.final, LANTERN.final].includes(FINAL) ? 1 - ease((t - FINAL - 11) / 7) : 1); // 春節與元宵場在三尺玉之後拉回來看字，七夕場拉回來看雙星
  return { sky: 535 + 435 * k, half: 330 + 90 * k };
}
const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export const fade = (t, DURATION = 283) => t < DURATION - 3 ? 1 : Math.max(0, 1 - (t - DURATION + 3) / 2.9) ** 1.4;

/* ---------- 粒子建構 ---------- */
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function kit() {
  const R = rng(20270101), effects = [], smoke = [], sounds = [], jitter = a => (R() - .5) * 2 * a;
  // 一顆星體 24 個浮點數。k：空氣阻力；vt：重力緩墜的終端速度；wind = -1 代表升空軌跡
  const star = o => [...o.p, o.wind ?? 1, ...o.v, o.decay ?? 3, o.t, o.life, o.k ?? 2.2, o.vt ?? 8, ...o.c, o.i ?? 1, ...(o.c2 ?? o.c), o.tc ?? 99, o.trail ?? .4, o.size ?? 1.8, o.strobe ?? 0, R()];
  const add = (stars, N, t0, t1) => effects.push({ data: Float32Array.from(stars.flat()), n: stars.length, N, t0, t1 });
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
  const BAR = P === PALETTES.spring ? SPRING_BAR / 2 : P === PALETTES.qixi ? QIXI_BAR * 2 : P === PALETTES.lantern ? LANTERN_BAR * 2 : 2.5; // 速射的循環長度
  const K = kit(), { R, jitter, star, add, say, ball, flash, puffs, lift, kamuro } = K, SITES = [-3, -2, -1, 0, 1, 2, 3].map(i => i * 160);
  const cues = []; // 時序表與時間軸共用；h 為爆高（公尺）
  const log = (cue, peak, h, name, qty, where, color, to) => cues.push({ cue, peak, h, name, qty, where, color, to });

  /* 以下每個函式是一組彈，t 一律是爆點時間，點火時間自動往前推 */
  const tail = (t, x = 0, n = 0) => { lift(x, x, 60, t, 1.5, { i: .85, trail: .55, n: 4, w: .9, thump: .75, decay: 2.2 }); if (n) log(t, null, 60, '和火金尾昇星', n + ' 發', '中央', P.gold, t + n - 1); };

  const chrys = (p, t, k = 1) => { // 四重芯變化菊
    flash(p, t, C.pale, 60 * k, .8);
    [[430, 150], [250, 108], [120, 66], [48, 32]].forEach(([n, r], i) => ball(p, t, { n: Math.round(n * (k < 1 ? .65 : 1)), R: r * k, life: 4.3, c: P.ring[i][0], c2: P.ring[i][1], tc: 1.55, i: i ? 1.05 : .95, trail: i ? .3 : .75, N: i ? 12 : 30, vt: 9, size: 2.3, decay: 2.2, ragged: .03 }));
    puffs(p, t, Math.round(14 * k), 70, 40, .34); say(t, 'boom', p[0], k);
  };
  const opening = t => { // 零點主彈與開門號雷
    lift(0, 0, 320, t - 6, 6, { w: 1.5, i: .7, trail: 1.3, flowers: [t - 3.5, t - 2.2, t - 1], thump: 1 }); chrys([0, 320, 0], t);
    for (const x of [-180, 180]) {
      lift(x, x, 190, t - 4.5, 4.5, { i: .16, trail: .5 }); flash([x, 190, 0], t, P.white, 95, 1.5, .22);
      ball([x, 190, 0], t, { n: 60, R: 24, life: .8, c: P.white, i: 1, trail: .12, N: 6, k: 4 }); puffs([x, 190, 0], t, 6, 14, 24, .5); say(t, 'salute', x, .6);
    }
    log(t - 6, t, 320, '尺玉 昇曲導付四重芯變化菊', '1 發', '中央', P.ring[0][0]); log(t - 4.5, t, 190, '5 號玉 純白號雷', '2 發', '±180 m', P.white);
  };
  const triple = t => {
    for (const [x, H, k] of [[0, 320, 1], [-330, 270, .72], [330, 270, .72]]) { lift(x, x, H, t - 6, 6, { w: 1.3, i: .45, trail: 1.2 }); chrys([x, H, 0], t, k); }
    log(t - 6, t, 320, '尺玉 四重芯變化菊三連', '3 發', '中央、±330 m', P.ring[0][0]);
  };
  const solo = (t, xs, o = {}) => { // 單發或對稱成對的變化菊
    const H = o.H ?? 200, r = o.R ?? 82, a = P.ring[o.c ?? 0];
    for (const x of xs) {
      const p = [x, H, 0]; lift(x, x, H, t - 4.5, 4.5, { i: .35, trail: .8, thump: .45 }); flash(p, t, C.pale, 30, .4);
      kamuro(p, t, { n: 190, R: r, life: 3.8, c: C.gold, c2: a[0], tc: 1.3, i: .65, trail: .9, N: 28, vt: 13 });
      ball(p, t, { n: 70, R: r * .45, life: 3, c: a[0], c2: a[1], tc: 1.3, i: .9, trail: .2, N: 8, size: 2 }); puffs(p, t, 4, 45, 30, .28); say(t, 'boom', x, .45);
    }
    log(t - 4.5, t, H, '5 號玉 和火變化菊', xs.length + ' 發', xs.length > 1 ? `±${Math.abs(xs[0])} m` : xs[0] ? `${xs[0] > 0 ? '+' : '−'}${Math.abs(xs[0])} m` : '中央', a[0]);
  };
  const willow = (t, xs, o = {}) => {
    for (const x of xs) {
      const H = 290, p = [x, H, 0]; lift(x, x, H, t - 6, 6, { i: .4, w: 1.2, trail: 1.1, thump: .6 }); flash(p, t, C.gold, 34, .35);
      ball(p, t, { n: 270, R: 128, life: o.life ?? 6, c: C.gold, i: .52, trail: 2.8, N: 58, k: 1.9, vt: 27, droop: .28, decay: 1.9, size: 2.3, ragged: .2, spread: .05 }); puffs(p, t, 6, 70, 38, .26); say(t, 'boom', x, .55);
    }
    log(t - 6, t, 290, '尺玉 和火純金垂柳', xs.length + ' 發', xs.length > 1 ? `中央、±${Math.max(...xs)} m` : '中央', P.gold);
  };
  const peony = t => { // 五點橫向時間差
    for (let i = 0; i < 5; i++) {
      const x = -400 + i * 200, tt = t + i * .15, p = [x, 250, 0];
      lift(x, x, 250, tt - 5.5, 5.5, { i: .3 }); flash(p, tt, C.pale, 36, .5);
      ball(p, tt, { n: 250, R: 112, life: 3.5, c: P.peony[0], alt: P.peony[1], c2: P.silver, tc: 1.45, i: 1.05, trail: .22, N: 10, vt: 8, size: 2.2, strobe: 15, ragged: .03 });
      puffs(p, tt, 5, 50, 30, .28); say(tt, 'boom', x, .5); say(tt + 1.45, 'crackle', x, .3);
    }
    log(t - 5.5, t, 250, '7 號玉 時間差牡丹轉銀閃', '5 發', '−400 至 +400 m', P.peony[0]);
  };
  const senrin = t => { // 主彈破開，0.7 秒暗場後千輪齊放
    for (const x of [-260, 0, 260]) {
      const p = [x, 320, 0], n = 120, stars = [];
      lift(x, x, 320, t - 6, 6, { w: 1.3, i: .4 }); flash(p, t, C.ember, 26, .35, .18); say(t, 'boom', x, .4);
      for (let j = 0; j < n; j++) {
        const y = 1 - 2 * (j + .5) / n, r = Math.sqrt(1 - y * y), a = j * 2.399963, q = 142 * Math.cbrt(.12 + .88 * R());
        const o = [x + r * Math.cos(a) * q, 316 + y * q, r * Math.sin(a) * q], c = j % 3 === 0 ? P.senrin[1] : P.senrin[0], tt = t + .7 + R() * .28;
        for (let m = 0; m < 18; m++) { const yy = 1 - 2 * (m + .5) / 18, rr = Math.sqrt(1 - yy * yy), b = m * 2.399963 + j; stars.push(star({ p: o, v: [rr * Math.cos(b) * 34, yy * 34, rr * Math.sin(b) * 34], t: tt, life: 1.9 + R() * .7, k: 2.6, vt: 7, c, i: .8, trail: .4, size: 1.6, decay: 2.4 })); }
      }
      add(stars, 9, t + .7, t + 4.2); puffs(p, t + .8, 9, 90, 34, .24); say(t + .75, 'crackle', x, .8); say(t + .8, 'boom', x, .28);
    }
    log(t - 6, t, 320, '尺玉 和火黃金千輪菊', '3 發', '中央、±260 m', P.senrin[0]);
  };
  const starmine = (from, to, soft = 0) => { // 底層速射：中央向兩翼擴散，再由兩翼收攏
    for (let c = 0; from + c * BAR < to - .1; c++) for (const half of [0, 1]) {
      const t0 = from + (c + half / 2) * BAR, glitter = (c + half) % 2 === 1, stars = [], sp = [];
      if (t0 >= to) break;
      SITES.forEach((x, s) => {
        const d = Math.abs(s - 3), t = t0 + (half ? 3 - d : d) * BAR / 8;
        for (let j = 0; j < 7; j++) {
          const a = (-39 + 13 * j) * Math.PI / 180, v = (84 + 38 * Math.cos(a * 1.6)) * (soft ? .72 : 1);
          for (let m = 0; m < 3; m++) stars.push(star({ p: [x, 0, 0], v: [Math.sin(a) * v + jitter(1.5), Math.cos(a) * v + jitter(1.5), 0], t, life: 1.5, k: 1.15, vt: 10, c: glitter ? P.gold : P.silver, c2: P.gold, tc: .75, i: soft ? .3 : .42, trail: .7, size: 1.6, decay: 2.2 }));
        }
        if (glitter) for (let j = 0; j < 40; j++) sp.push(star({ p: [x + jitter(74), 34 + R() * 56, jitter(16)], v: [jitter(8), 6, 0], t: t + .55 + R() * .3, life: 1.2 + R() * .5, vt: 7, c: P.white, i: 1.1, trail: 0, size: 1.7, strobe: 11 }));
        if (c % 2 === half) puffs([x, 45, 0], t + .5, 1, 28, 20, .18);
        say(t, 'comet', x, soft ? .18 : .3);
      });
      add(stars, 26, t0, t0 + 3.5); if (sp.length) add(sp, 1, t0 + .5, t0 + 4);
    }
    log(from, null, 90, '寬幅速射 銀冠虎尾與白金點滅', '7 處連發', '全寬 1,000 m', P.silver, to);
  };
  const wave = (t, odd = 0) => { // 七處齊射錦冠光牆
    SITES.forEach((x, s) => {
      const big = (s + odd) % 2 === 0, H = big ? 246 + jitter(4) : 192 + jitter(4), r = big ? 108 : 82, p = [x, H, 0], violet = (s + odd) % 3 === 1;
      lift(x, x, H, t - 5, 5, { i: .22, N: 30, thump: .3 }); flash(p, t, C.gold, 26, .3);
      kamuro(p, t, { n: big ? 170 : 130, R: r, life: 4.5, i: .42, N: 38, trail: 1.5 });
      ball(p, t, { n: 56, R: r * .42, life: 2.2, c: violet ? P.crown : C.pale, i: .8, trail: .25, N: 8, size: 2 }); puffs(p, t, 3, 50, 32, .28); say(t, 'boom', x, .33);
    });
    log(t - 5, t, odd ? 192 : 246, '5／7 號玉 炭金錦冠與紫金冠', '7 發', '7 處齊射', P.crown);
  };
  const phoenix = t => { // 中央軀幹與四翼同拍
    const B = [0, 330, 0];
    lift(0, 0, 330, t - 6, 6, { w: 1.5, c: P.silver, i: .55, trail: 1.3, thump: .8 }); flash(B, t, C.gold, 50, .5);
    kamuro(B, t, { n: 400, R: 150, life: 5, i: .56, size: 2.3, trail: 1.9 });
    ball(B, t, { n: 210, R: 72, life: 2.9, c: P.core, i: 1.1, trail: .3, N: 12, size: 2.5, ragged: .03 }); puffs(B, t, 10, 80, 40, .28); say(t, 'boom', 0, .95);
    for (const [x0, deg] of [[-170, -28], [-100, -15], [100, 15], [170, 28]]) {
      const x1 = x0 + 250 * Math.tan(deg * Math.PI / 180), p = [x1, 250, 0];
      lift(x0, x1, 250, t - 5, 5, { i: .5, w: 1.2, thump: .5 });
      ball(p, t, { n: 230, R: 112, life: 5, c: C.gold, i: .56, trail: 2.3, N: 56, k: 1.9, vt: 26, droop: .25, decay: 2, size: 2.1, ragged: .12, spread: .08 }); puffs(p, t, 5, 60, 34, .28); say(t, 'boom', x1, .5);
    }
    log(t - 6, t, 330, '鳳凰 尺玉大芯黃金錦冠', '1 發', '中央', P.core); log(t - 5, t, 250, '鳳凰 7 號玉斜角純金垂柳', '4 發', '±15°、±28°', P.gold);
  };
  const finale = t => { // 正三尺玉、遠翼大垂柳、尼加拉
    const T = [0, 600, 0], f = t - 48;
    lift(0, 0, 600, t - 9.5, 9.5, { w: 2.7, n: 6, i: .9, trail: 2.3, N: 90, decay: 2.4, flowers: [41.6, 43, 44.4, 45.7, 46.9].map(q => q + f), thump: 1.5 });
    flash(T, t, C.pale, 110, .7, .3);
    ball(T, t, { n: 900, R: 322, life: 9, c: C.gold, i: .56, trail: 4.6, N: 110, k: 2.1, vt: 44, droop: .3, decay: 1.7, size: 3.3, ragged: .2, spread: .022 });
    ball(T, t, { n: 330, R: 150, life: 3.9, c: P.heart[0], i: 1.05, trail: .5, N: 16, vt: 12, size: 3.8, ragged: .04 });
    ball(T, t, { n: 170, R: 76, life: 4.2, c: P.heart[1], i: 1.1, trail: .15, N: 5, vt: 12, size: 3.6, strobe: 12, ragged: .05 });
    puffs(T, t, 22, 190, 80, .26); say(t, 'giant', 0, 1.3);
    for (const x of [-480, -350, 350, 480]) {
      const p = [x, 320, 0]; lift(x, x, 320, t - 6, 6, { i: .2, w: 1.2, thump: .35 });
      ball(p, t, { n: 270, R: 146, life: 7.8, c: C.gold, i: .48, trail: 3.6, N: 74, k: 1.9, vt: 32, droop: .3, decay: 1.9, size: 2.7, ragged: .2, spread: .06 }); puffs(p, t, 6, 80, 44, .26); say(t + .05, 'boom', x, .4);
    }
    const n0 = t + 2, fall = [], rope = [], lag = x => Math.abs(x) / 250 * .35;
    for (let i = 0; i < 2600; i++) { const x = jitter(250); fall.push(star({ p: [x, 35 + jitter(.7), jitter(3)], v: [jitter(2.5), -13 - R() * 4, 0], t: Math.max(n0 + R() * 2.9, n0 + lag(x)), life: 1.5 + R() * .6, k: .3, vt: 20, c: R() < .3 ? C.pale : C.gold, i: .5, trail: .4, size: 1.8, decay: 2 })); }
    for (let i = 0; i < 170; i++) { const x = -250 + 500 * i / 169; rope.push(star({ p: [x, 35, 0], v: [0, 0, 0], t: n0 + lag(x), life: 3.3, vt: 0, c: C.pale, i: .7, trail: 0, size: 2.4, wind: 0 })); }
    add(fall, 7, n0, n0 + 5.6); add(rope, 1, n0, n0 + 3.7);
    for (let x = -240; x <= 240; x += 60) puffs([x, 25, 0], n0 + .8, 1, 16, 22, .2);
    say(n0, 'niagara', 0, .5);
    log(t - 9.5, t, 600, '正三尺玉 昇曲導付八重芯超大黃金錦冠', '1 發', '中央大筒', P.heart[0]); log(t - 6, t, 320, '尺玉 和火純金大垂柳', '4 發', '±350、±480 m', P.gold);
    log(n0, null, 35, '黃金尼加拉瀑布', '500 m 寬', '中央', P.gold, n0 + 3);
  };

  const pair = t => { // 跨年場尾聲：祝福字樣上方的最後兩發
    for (const x of [-215, 215]) {
      const p = [x, 335, 0]; lift(x, x, 335, t - 6, 6, { w: 1.7, i: .7, trail: 1.5, n: 5, flowers: [t - 3.6, t - 2.4, t - 1.2], thump: .9 });
      flash(p, t, C.pale, 60, .55);
      kamuro(p, t, { n: 420, R: 165, life: 8.5, i: .55, trail: 2.6, N: 64, vt: 22, size: 2.5, decay: 2 });
      ball(p, t, { n: 230, R: 92, life: 5, c: P.heart[0], c2: P.ring[2][0], tc: 2, i: 1.05, trail: .4, N: 14, size: 2.7, ragged: .04 });
      ball(p, t, { n: 110, R: 48, life: 5.4, c: P.heart[1], i: 1.1, trail: .15, N: 5, size: 2.6, strobe: 12, ragged: .05 });
      puffs(p, t, 9, 90, 46, .26); say(t, 'giant', x, .8);
    }
    log(t - 6, t, 335, '尺玉 八重芯黃金錦冠', '2 發', '±215 m', P.heart[0]);
  };

  if (P === PALETTES.spring) {
    spring({ R, jitter, star, add, say, flash, puffs, lift, tail, solo, willow, peony, senrin, starmine, wave, phoenix, opening, triple, finale });
    return { ...K.done(SPRING.duration), cues };
  }

  if (P === PALETTES.lantern) {
    lantern({ R, jitter, star, add, say, ball, flash, puffs, lift, tail, solo, willow, peony, senrin, starmine, wave, phoenix, opening, triple, finale });
    return { ...K.done(LANTERN.duration), cues };
  }

  if (P === PALETTES.qixi) {
    qixi({ R, jitter, star, add, say, flash, puffs, lift, tail, solo, willow, peony, senrin, starmine, wave, opening, triple });
    return { ...K.done(QIXI.duration), cues };
  }

  if (P === PALETTES.peace) {
    peace({ R, jitter, star, add, say, ball, flash, puffs, lift });
    return { ...K.done(PEACE.duration), cues };
  }

  /* ---- 編排：爆點對齊樂句 ---- */
  // 河岸序曲：前奏只有昇星，主歌一句一發
  for (const [t, x] of [[3, 0], [8, -160], [13, 160], [18, 0]]) tail(t, x);
  log(3, null, 60, '和火金尾昇星', '4 發', '中央、±160 m', P.gold, 18);
  solo(23.2, [-200], { c: 0 }); solo(28, [200], { c: 1 }); solo(33.2, [-90], { c: 2, H: 230, R: 92 }); solo(38.1, [90], { c: 0, H: 230, R: 92 });
  solo(43.2, [-280, 280], { c: 1 }); willow(47, [0], { life: 5 });
  // 倒數十秒，零點落在副歌第一拍
  for (let i = 0; i < 10; i++) tail(ZERO - 10 + i, 0, i ? 0 : 10);
  opening(ZERO); solo(65.8, [-340, 340], { c: 1, H: 215 }); peony(68.3); senrin(73.3); starmine(75.8, 83.2); wave(78.3); wave(80.8, 1);
  // 匠心顯影：主歌二
  solo(93.6, [-240, 240], { c: 0 }); solo(98.3, [-110, 110], { c: 2, H: 240, R: 94 }); solo(103.5, [-360, 360], { c: 1 }); solo(108.2, [0], { c: 0, H: 260, R: 112 });
  solo(113.9, [-190], { c: 2 }); solo(115.8, [190], { c: 2 }); wave(118.4, 1); willow(123.9, [-300, 0, 300], { life: 6.5 }); starmine(132.9, 140.2, 1);
  // 鳳凰展翼：副歌二
  peony(140.7); starmine(140.7, 158); solo(143.1, [-300, 300], { c: 0, H: 210 }); senrin(145.5); wave(150.7); wave(153.2, 1); peony(155.8);
  starmine(161.5, 178.8); wave(161.5); wave(164.2, 1); senrin(166.8); wave(171.7); phoenix(174.2);
  // 間：回到單發
  tail(185.8, 0); tail(188.3, 0); log(185.8, null, 60, '和火金尾昇星', '2 發', '中央', P.gold, 188.3);
  solo(190.9, [0], { c: 0, H: 240, R: 96 }); solo(195.5, [-220], { c: 1 }); solo(200.7, [220], { c: 2 }); willow(205.8, [0], { life: 4.6 });
  // 千輪再起：最後副歌與尾奏
  triple(210.6); starmine(210.6, 230.2); wave(213.4); peony(215.8); wave(218.4, 1); senrin(220.9); wave(223.3); wave(225.8, 1); phoenix(230.7);
  starmine(233.1, 260.4); wave(235.6); peony(238.1); wave(240.6, 1); senrin(243.1); wave(248.1); triple(250.6); wave(253.1, 1); wave(255.6); phoenix(258.1);
  // 清場，巨彈獨自升空
  P === PALETTES.newyear ? pair(FINAL) : finale(FINAL);
  return { ...K.done(DURATION), cues: cues.sort((a, b) => a.cue - b.cue) };
}

// 等待期間偶爾升空的單發，30 秒循環
export const IDLE_LEN = 30;
export function buildIdle(P) {
  const K = kit(), { ball, flash, puffs, lift, kamuro } = K;
  if (P === PALETTES.peace) { peaceIdle(K); return K.done(IDLE_LEN); }
  lift(170, 170, 300, 1, 6, { i: .5, w: 1.3 }); flash([170, 300, 0], 7, C.gold, 34, .3);
  kamuro([170, 300, 0], 7, { n: 330, R: 125, life: 6, size: 2.2 }); ball([170, 300, 0], 7, { n: 110, R: 52, life: 2.6, c: P.crown, i: .9, trail: .25, N: 8, size: 2.2 }); puffs([170, 300, 0], 7, 6, 60, 34, .25);
  lift(330, 330, 230, 14, 5, { i: .35 });
  ball([330, 230, 0], 19, { n: 240, R: 95, life: 3.8, c: P.ring[0][0], c2: P.ring[0][1], tc: 1.5, i: .9, trail: .6, N: 24, size: 2.1, ragged: .04 }); ball([330, 230, 0], 19, { n: 80, R: 42, life: 3.2, c: P.ring[2][0], c2: P.ring[2][1], tc: 1.5, i: .9, trail: .2, N: 8, size: 2.1 }); puffs([330, 230, 0], 19, 4, 50, 30, .25);
  return K.done(IDLE_LEN);
}

// 每個節日播哪一場：零點在第幾秒、全長、尾聲、預告片段（沒有就不開放預演）與歌曲（music.js 的 TRACKS）
const MAIN = { zero: ZERO, duration: DURATION, final: FINAL, trailer: TRAILER, track: 'uchiage' };
const SHOWS = { spring: { ...SPRING, trailer: SPRING_TRAILER, track: 'sparkle' }, qixi: { ...QIXI, track: 'yume' }, lantern: { ...LANTERN, track: 'hananotou' }, peace: { ...PEACE, track: 'olive', noScore: true } };
export const showOf = id => SHOWS[id] ?? MAIN;
