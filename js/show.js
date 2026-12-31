// 60 秒煙火編排：時序表、色彩配方、粒子資料。所有時間單位為秒，距離為公尺。
export const DURATION = 60;
export const ZERO = 10;            // 節目第 10 秒 = 節日零點
export const BEAT = 60 / 128;

// 化學顯色（線性 RGB）
const C = {
  red: [1, .07, .045],        // Sr
  orange: [1, .30, .045],     // Sr + Na
  blue: [.10, .26, 1],        // Cu
  violet: [.56, .10, 1],      // Sr + Cu
  green: [.08, 1, .24],       // Ba
  gold: [1, .50, .15],        // Fe + C
  amber: [1, .38, .07],
  silver: [.86, .93, 1],      // Al
  white: [1, .97, .90],       // Ti + Mg
  magenta: [1, .07, .42],
  pink: [1, .30, .50],
  jade: [.25, 1, .62],
  ice: [.45, .72, 1],
};

export const PALETTES = {
  newyear:  { tail: C.amber, zero: [C.violet, C.blue], hero: [C.red, C.gold], fan: [C.violet, C.gold], crown: [C.blue, C.green], comet: [C.violet, C.gold], cross: [C.gold, C.red], pistil: [C.magenta, C.green], willow: C.gold, strobe: C.white },
  spring:   { tail: C.gold, zero: [C.red, C.gold], hero: [C.red, C.gold], fan: [C.red, C.gold], crown: [C.magenta, C.red], comet: [C.red, C.gold], cross: [C.gold, C.red], pistil: [C.red, C.pink], willow: C.gold, strobe: C.white },
  lantern:  { tail: C.amber, zero: [C.orange, C.amber], hero: [C.orange, C.gold], fan: [C.amber, C.magenta], crown: [C.red, C.orange], comet: [C.amber, C.pink], cross: [C.gold, C.orange], pistil: [C.orange, C.jade], willow: C.gold, strobe: C.white },
  qixi:     { tail: C.pink, zero: [C.magenta, C.violet], hero: [C.magenta, C.pink], fan: [C.pink, C.violet], crown: [C.violet, C.magenta], comet: [C.pink, C.ice], cross: [C.silver, C.magenta], pistil: [C.pink, C.ice], willow: C.gold, strobe: C.silver },
  moon:     { tail: C.gold, zero: [C.ice, C.silver], hero: [C.silver, C.gold], fan: [C.ice, C.gold], crown: [C.jade, C.ice], comet: [C.silver, C.gold], cross: [C.gold, C.silver], pistil: [C.ice, C.jade], willow: C.gold, strobe: C.silver },
  national: { tail: C.amber, zero: [C.red, C.blue], hero: [C.red, C.silver], fan: [C.blue, C.red], crown: [C.red, C.blue], comet: [C.red, C.ice], cross: [C.silver, C.red], pistil: [C.blue, C.red], willow: C.gold, strobe: C.white },
  xmas:     { tail: C.gold, zero: [C.green, C.red], hero: [C.red, C.gold], fan: [C.green, C.red], crown: [C.red, C.green], comet: [C.green, C.silver], cross: [C.gold, C.green], pistil: [C.red, C.green], willow: C.gold, strobe: C.silver },
};

export const css = c => `rgb(${c.map(v => Math.round(255 * Math.pow(v, 1 / 2.2))).join(' ')})`;

export const ACTS = [
  { name: '倒數歸零', from: 0, to: 10 },
  { name: '駿影交棒', from: 10, to: 25 },
  { name: '火羊騰輝', from: 25, to: 42 },
  { name: '赤金歸幕', from: 42, to: 60 },
];

const LIFT = { 3: 3, 4: 3.5, 5: 4, 6: 5, 8: 6 };
const HEIGHT = { 3: 120, 4: 150, 5: 180, 6: 210, 8: 270 };
const fan = (n, a) => Array.from({ length: n }, (_, i) => n === 1 ? 0 : -a + 2 * a * i / (n - 1));

// 高空彈：size = 口徑（吋），angles = 每發傾角。點火時間 = 爆點 − 升空延時。
export const CUES = [
  { act: 0, times: Array.from({ length: 10 }, (_, i) => i), kind: 'tail', name: '虎尾單發', angles: [0], h: 40, color: 'tail', where: '中央垂直 0°' },
  { act: 0, peak: 10, size: 4, kind: 'peony', name: '藍紫牡丹', angles: [-12, 12], color: 'zero', where: '左右 ±12°' },
  { act: 0, peak: 10, size: 3, kind: 'salute', name: '銀白雷鳴彈', angles: [-5, 5], color: 'strobe', where: '中央 ±5°' },
  { act: 1, peak: 15, size: 5, kind: 'hero', name: '紅芯轉金牡丹', angles: [0], color: 'hero', where: '中央 0°' },
  { act: 1, peak: 19, size: 4, kind: 'mum', name: '紫金雙色菊', angles: fan(6, 22), color: 'fan', where: '扇形 ±22°' },
  { act: 1, peak: 23, size: 6, kind: 'crown', name: '藍芯翠綠錦冠', angles: [0], color: 'crown', where: '中央 0°' },
  { act: 2, times: Array.from({ length: 33 }, (_, i) => 25 + i * BEAT), kind: 'comet', name: 'Z 字掃射彗星與頻閃', angles: fan(11, 30), h: 50, color: 'comet', where: '−30° 至 +30°' },
  { act: 2, peak: 33, size: 6, kind: 'cross', name: '金轉紅十字星', angles: [-14, 14], color: 'cross', where: '左右 ±14°' },
  { act: 2, peak: 39, size: 6, kind: 'double', name: '八重蕊錦冠', angles: [-16, 0, 16], color: 'pistil', where: '品字形 ±16°' },
  { act: 3, peak: 50, size: 8, kind: 'willow', name: '金色垂柳', angles: [-18, 0, 18], color: 'willow', where: '−18°、0°、+18°' },
  { act: 3, peak: 51.5, size: 6, kind: 'strobe', name: '白金爆閃菊', angles: fan(5, 24), color: 'strobe', where: '扇形 ±24°' },
  { act: 3, peak: 52, size: 3, kind: 'salute', name: '鈦金雷鳴彈齊射', angles: fan(12, 38), color: 'strobe', where: '全寬扇形' },
].map(c => c.size ? { ...c, h: HEIGHT[c.size], cue: c.peak - LIFT[c.size] } : { ...c, cue: c.times[0], peak: c.times[0] });

/* ---------- 粒子建構 ---------- */
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function buildProgram(palette, cues = CUES, duration = DURATION) {
  const R = rng(20270101), effects = [], smoke = [], sounds = [];
  const jitter = a => (R() - .5) * 2 * a;

  // 一顆星體 24 個浮點數，對應 engine.js 的頂點屬性
  const star = o => [
    ...o.p, o.wind ?? 1,
    ...o.v, o.decay ?? 3,
    o.t, o.life, o.k, o.g ?? 9.8,
    ...o.c, o.i ?? 1,
    ...(o.c2 ?? o.c), o.tc ?? 99,
    o.trail ?? .4, o.size ?? .9, o.strobe ?? 0, R(),
  ];
  const add = (stars, N, t0, t1) => effects.push({ data: new Float32Array(stars.flat()), n: stars.length, N, t0, t1 });
  const boom = (t, type, x, gain) => sounds.push({ t, type, pan: Math.max(-1, Math.min(1, x / 140)), gain });

  const dirs = n => Array.from({ length: n }, (_, i) => {
    const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963 + jitter(.12);
    return [r * Math.cos(a), y, r * Math.sin(a)];
  });
  const puffs = (p, t, n, spread, size, dens) => {
    for (let i = 0; i < n; i++) smoke.push(p[0] + jitter(spread), p[1] + jitter(spread), p[2] + jitter(spread * .5), t + R() * .3, size * (.7 + R() * .6), 2.2 + R() * 2, 11 + R() * 7, dens * (.6 + R() * .7));
  };
  const flash = (p, t, c, size, i, life = .3) => add([star({ p, v: [0, 0, 0], t, life, k: 1, g: 0, c, i, trail: 0, size, wind: 0 })], 1, t, t + life);

  const burst = (p, t, o) => {
    const k = o.k ?? 1.7, stars = dirs(o.n).map(d => {
      const s = o.R * k * (1 + jitter(o.spread ?? .05));
      return star({ ...o, k, p, t, v: d.map(x => x * s), life: o.life * (1 + jitter(.12)), size: o.size ?? .9 });
    });
    add(stars, o.N ?? 20, t, t + o.life * 1.15 + (o.trail ?? .4));
  };
  // 升空：解出在 T 秒恰好到達頂點的初速與等效重力
  const lift = (x0, z, x1, H, t, T, c, i) => {
    const k = .2, e = Math.exp(-k * T), q = (1 - e) / k;
    const g = H / ((1 - e) ** 2 / (k * k * e) - (T - q) / k), V = g * (1 - e) / (k * e);
    add([0, 1].map(() => star({ p: [x0, 0, z], v: [(x1 - x0) / q, V, 0], t, life: T, k, g, c, i, trail: .8, size: .8, wind: 0, decay: 4 })), 40, t, t + T + .8);
    puffs([x0, 4, z], t, 3, 4, 6, .35);
    boom(t, 'lift', x0, .35);
  };

  for (const q of cues) {
    const pal = palette[q.color], A = Array.isArray(pal[0]) ? pal[0] : pal, B = Array.isArray(pal[0]) ? pal[1] : pal;
    if (q.kind === 'tail') {
      for (const t of q.times) {
        const T = 1.7, stars = [];
        for (let i = 0; i < 26; i++) stars.push(star({ p: [jitter(.5), 0, 0], v: [jitter(1.6), 42 + jitter(5), jitter(1.6)], t: t + .02 + R() * .08, life: T * (.75 + R() * .25), k: .75, g: 9, c: A, i: .55, trail: .75, size: .8, decay: 2.2 }));
        add(stars, 34, t, t + T + 1);
        puffs([0, 8, 0], t, 2, 4, 6, .3);
        boom(t, 'lift', 0, .5);
      }
      continue;
    }
    if (q.kind === 'comet') {
      q.times.forEach((t, i) => {
        const m = i % 20, idx = m <= 10 ? m : 20 - m, a = q.angles[idx] * Math.PI / 180, x0 = -60 + 12 * idx, c = i % 2 ? B : A;
        const sp = 66, v = [Math.sin(a) * sp, Math.cos(a) * sp, 0], stars = [];
        for (let j = 0; j < 7; j++) stars.push(star({ p: [x0, 0, 0], v: v.map(w => w + jitter(1.2)), t, life: 1.25, k: 1, g: 9.8, c, i: .8, trail: .55, size: 1.1 }));
        add(stars, 32, t, t + 2);
        const p = [x0 + Math.sin(a) * 40, Math.cos(a) * 42, 0], ts = t + .5;
        burst(p, ts, { n: 26, R: 13, life: 1.7, c: palette.strobe, i: 1.5, strobe: 13, trail: .03, N: 2, k: 2, size: .9 });
        puffs(p, ts, 2, 6, 8, .28);
        boom(t, 'comet', x0, .4);
      });
      continue;
    }
    const T = LIFT[q.size], n = q.angles.length;
    q.angles.forEach((deg, i) => {
      const x0 = q.size === 8 ? deg / 18 * 14 : deg / 24 * 26, z = q.size === 8 ? -40 : q.size === 3 ? 0 : -20;
      // 品字形：中央一發抬高
      const H = q.kind === 'double' ? q.h + (deg === 0 ? 22 : -10) : q.h + (n > 3 ? jitter(5) : 0);
      const x1 = x0 + H * Math.tan(deg * Math.PI / 180) * (q.kind === 'salute' && n > 2 ? .85 : 1), p = [x1, H, z], t = q.peak;
      lift(x0, z, x1, H, q.cue, T, palette.tail, q.size === 3 ? .2 : .42);
      const salvo = 1 / Math.sqrt(n);
      switch (q.kind) {
        case 'peony':
          flash(p, t, A, 26, 1.3);
          burst(p, t, { n: 190, R: 50, life: 2.7, c: A, c2: B, tc: 1.1, i: 1.5, trail: .3, size: 1.05 });
          burst(p, t, { n: 60, R: 22, life: 2.1, c: B, i: 1.5, trail: .2, size: 1 });
          break;
        case 'hero':
          flash(p, t, A, 34, 1.5);
          burst(p, t, { n: 300, R: 68, life: 3.6, c: A, c2: B, tc: 1.15, i: 1.5, trail: .5, size: 1.15, N: 26 });
          burst(p, t, { n: 90, R: 28, life: 2.4, c: A, i: 1.7, trail: .2, size: 1.1 });
          break;
        case 'mum':
          flash(p, t, A, 20, .7);
          burst(p, t, { n: 150, R: 42, life: 2.8, c: i % 2 ? A : B, c2: i % 2 ? B : A, tc: 1.2, i: .95, trail: .6, size: .95, N: 26 });
          break;
        case 'crown':
          flash(p, t, B, 34, 1.2);
          burst(p, t, { n: 230, R: 78, life: 5.4, c: palette.willow, i: .62, trail: 1.5, size: .9, k: 1.25, g: 11, N: 48, decay: 2.4 });
          burst(p, t, { n: 130, R: 46, life: 2.9, c: B, i: 1.4, trail: .25, size: 1.1 });
          burst(p, t, { n: 60, R: 22, life: 2.6, c: A, i: 2, trail: .2, size: 1.15 });
          break;
        case 'cross': {
          flash(p, t, A, 24, .9);
          const k = 1.1, sp = 74, t2 = .95, e = Math.exp(-k * t2), s1 = [], s2 = [];
          for (const d of dirs(34)) {
            const v = d.map(w => w * sp), f = (1 - e) / k;
            s1.push(star({ p, v, t, life: t2 * 1.02, k, c: A, i: 1.3, trail: .5, size: 1.2, decay: 2.5 }));
            const o = [p[0] + v[0] * f, p[1] + v[1] * f - 9.8 / k * (t2 - f), p[2] + v[2] * f], a0 = R() * 6.283;
            for (let m = 0; m < 4; m++) { // 每顆星裂成十字
              const a = a0 + m * Math.PI / 2;
              s2.push(star({ p: o, v: [Math.cos(a) * 34 + v[0] * e * .5, Math.sin(a) * 34 + v[1] * e * .5, jitter(8)], t: t + t2, life: 1.9, k: 1.5, c: A, c2: B, tc: .28, i: 1.5, trail: .42, size: 1.1, decay: 2.2 }));
            }
          }
          add(s1, 26, t, t + 1.6); add(s2, 26, t + t2, t + t2 + 2.6);
          boom(t + t2, 'crackle', x1, .7);
          break;
        }
        case 'double':
          flash(p, t, A, 26, .8);
          burst(p, t, { n: 210, R: 70, life: 5, c: palette.willow, i: .5, trail: 1.3, size: .9, k: 1.3, g: 11, N: 44, decay: 2.4 });
          burst(p, t, { n: 110, R: 42, life: 2.8, c: A, i: 1.2, trail: .25, size: 1.1 });
          burst(p, t, { n: 60, R: 22, life: 2.6, c: B, i: 1.3, trail: .2, size: 1.1 });
          break;
        case 'willow':
          flash(p, t, palette.willow, 34, .7);
          burst(p, t, { n: 250, R: 92, life: 8.6, c: palette.willow, i: .5, trail: 2.7, size: .95, k: .85, g: 15, N: 72, decay: 2, spread: .12 });
          break;
        case 'strobe':
          flash(p, t, A, 18, .4);
          burst(p, t, { n: 150, R: 50, life: 2.9, c: A, i: 1.5, trail: .04, size: 1, strobe: 12, N: 2, k: 1.9 });
          boom(t + .5, 'crackle', x1, .5);
          break;
        case 'salute':
          flash(p, t, A, n > 2 ? 20 : 34, n > 2 ? 1.1 : 2, .2);
          burst(p, t, { n: 46, R: 20, life: .9, c: A, i: 1.5 * Math.max(salvo, .5), trail: .12, size: .9, k: 3, N: 8 });
          break;
      }
      const big = q.size / 8;
      puffs(p, t, Math.round(5 + 7 * big), 12 + 30 * big, 14 + 16 * big, q.kind === 'willow' ? .3 : .42);
      boom(t, q.kind === 'salute' ? 'salute' : 'boom', x1, (.45 + big * .75) * Math.max(salvo, .4));
    });
  }
  effects.sort((a, b) => a.t0 - b.t0);
  sounds.sort((a, b) => a.t - b.t);
  return { effects, smoke: new Float32Array(smoke), smokeN: smoke.length / 8, sounds, duration };
}

// 等待期間偶爾升空的單發，24 秒循環
export const IDLE_LEN = 24;
export const IDLE_CUES = [
  { peak: 6, size: 6, kind: 'crown', angles: [9], color: 'crown' },
  { peak: 14, size: 4, kind: 'mum', angles: [16], color: 'fan' },
  { peak: 17, size: 5, kind: 'hero', angles: [2], color: 'hero' },
].map(c => ({ ...c, h: HEIGHT[c.size], cue: c.peak - LIFT[c.size] }));
