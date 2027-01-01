// 七夕場編排，配 YOASOBI「あの夢をなぞって」。
// 180 BPM、4/4 拍，一小節 1.333 秒。主題是「先在夢裡描出來，再親眼看它實現」：
// 天上先用淡淡的光描出形狀，之後同一個形狀綻放成真；銀河兩側的織女與牛郎，靠鵲橋重逢。
export const BAR = 4 / 3;
const b = n => n * BAR;
// ZERO_BAR：第一段副歌落在第幾小節（目前是依曲速與段落推估，聽過對拍後只要改這個數字附近的段落）
const ZERO_BAR = 45;
export const QIXI = { zero: b(ZERO_BAR), duration: 252, final: b(171) };

// 預告：只看星空、描夢與鵲鳥飛來，避開零點、重逢與尾聲
export const QIXI_TRAILER = [[2, 22, 4], [24, 40, 4], [98, 118, 4]];

const ICE = [.50, .72, 1], SILVER = [.84, .91, 1], WHITE = [1, .96, .90], GOLD = [1, .52, .16], PALE = [1, .74, .42];
const PINK = [1, .22, .42], ROSE = [1, .10, .30], VIOLET = [.48, .18, .90];

const VEGA = [-250, 430], ALTAIR = [250, 215]; // 織女在銀河左上，牛郎在右下

// 平面圖形：回傳沿輪廓走一圈的點，範圍約 ±1
const heart = u => { const a = u * 6.2832; return [Math.sin(a) ** 3, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5) / 16]; };
const penta = u => { // 一筆畫五角星
  const i = Math.floor(u * 5) % 5, f = u * 5 % 1, at = k => { const a = 1.5708 - k * 2.5133; return [Math.cos(a), Math.sin(a)]; };
  const p = at(i), q = at(i + 1); return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
};

// 鵲橋：兩岸拱向中央
const HALF = 430, arch = x => 130 + 175 * (1 - (x / HALF) ** 2);

export function arrange(k) {
  const { R, jitter, star, add, say, flash, puffs, lift, tail, solo, willow, peony, senrin, starmine, wave, opening, triple } = k;
  // 定在夜空中的光點：不受風與重力影響，life 過半才開始淡出
  const dot = (x, y, t, life, o = {}) => star({ p: [x, y, o.z ?? 0], v: [0, 0, 0], t, life, vt: 0, wind: 0, trail: 0, c: o.c ?? SILVER, i: o.i ?? .6, size: o.size ?? 1.6, strobe: o.strobe ?? 0 });

  // 銀河：左下斜向右上的一道星帶，由左往右漸次亮起
  const galaxy = (t, hold, n = 1500, sweep = 6, gain = 1) => {
    const stars = [];
    for (let i = 0; i < n; i++) {
      const q = R(), x = -620 + 1240 * q, w = (R() + R() + R() - 1.5) * 85;
      const y = 315 + x * .36 + 28 * Math.sin(q * 7) + w;
      const near = Math.abs(w) < 28, c = near ? (R() < .5 ? SILVER : ICE) : R() < .5 ? ICE : VIOLET;
      stars.push(dot(x + jitter(8), y, t + q * sweep + R(), hold * (1.4 + R() * .4), { c, i: (near ? .42 : .26) * gain, size: R() < .03 ? 3 : 1.3, strobe: R() < .18 ? 3 + R() * 6 : 0, z: jitter(30) }));
    }
    add(stars, 1, t, t + sweep + hold * 1.9 + 1);
  };

  // 織女星與牛郎星：亮核加十字星芒
  const beacon = (t, [x, y], life, c, s = 1) => {
    const stars = [dot(x, y, t, life, { c: WHITE, i: .9, size: 9 * s }), dot(x, y, t, life, { c, i: .55, size: 17 * s })];
    for (let j = 1; j <= 11; j++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]])
      stars.push(dot(x + dx * j * 4.2 * s, y + dy * j * 4.2 * s, t + j * .02, life * (1 - j * .03), { c, i: .75 * (1 - j / 13), size: 2.2 * s }));
    add(stars, 1, t, t + life + .5);
  };

  // 描夢：一支看不見的筆，沿輪廓留下淡淡的光
  const trace = (t, T, [x, y], r, shape, o = {}) => {
    const n = o.n ?? 120, hold = o.hold ?? 3, stars = [], pen = [];
    for (let i = 0; i < n; i++) {
      const q = i / n, [u, v] = shape(q), s = t + q * T;
      stars.push(dot(x + u * r, y + v * r, s, T - q * T + hold, { c: o.c ?? ICE, i: o.i ?? .5, size: 2.1, strobe: i % 7 ? 0 : 5 }));
      pen.push(dot(x + u * r, y + v * r, s, .35, { c: WHITE, i: .9, size: 5 }));
      if (i % 12 === 0) say(s, 'pop', x, .04);
    }
    add(stars, 1, t, t + T + hold + .5); add(pen, 1, t, t + T + 1);
  };

  // 成真：同一個輪廓從中心綻放
  const bloom = (t, [x, y], r, shape, o = {}) => {
    const K = 2.4, n = o.n ?? 150, stars = [];
    for (const [s, m, c, c2] of [[1, n, o.c ?? PINK, o.c2 ?? ROSE], [.72, Math.round(n * .6), PALE, o.c ?? PINK], [.42, Math.round(n * .3), SILVER, VIOLET]])
      for (let i = 0; i < m; i++) {
        const [u, v] = shape(i / m);
        stars.push(star({ p: [x, y, 0], t, v: [u * r * s * K, v * r * s * K, jitter(5)], k: K, vt: 6, c, c2, tc: 1.8, i: 1.05, trail: .28, size: o.size ?? 2.4, decay: 2.2, life: (o.life ?? 4) * (1 + jitter(.03)) }));
      }
    if (o.launch ?? true) lift(x, x, y, t - 4, 4, { i: .35, trail: .9, thump: .45, c: PALE });
    add(stars, 10, t, t + (o.life ?? 4) * 1.1 + .5); flash([x, y, 0], t, PALE, r * .55, .45); puffs([x, y, 0], t, 5, r, 30, .24); say(t, 'boom', x, o.gain ?? .5);
  };

  // 鵲橋：喜鵲從兩岸振翅飛向中央，飛過的地方留下橋身
  const bridge = (t, T, hold) => {
    const span = [], end = t + T;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 150; i++) {
        const q = i / 149, x = side * HALF * (1 - q), s = t + q * T;
        for (const [dy, c, sz, br] of [[0, GOLD, 2.4, .65], [-13, VIOLET, 1.7, .5]]) span.push(dot(x + jitter(2), arch(x) + dy + jitter(2), s, (end - s + hold) * 1.5, { c, i: br, size: sz, strobe: R() < .12 ? 7 : 0 }));
        if (i % 10 === 5) for (let j = 1; j < 5; j++) span.push(dot(x, arch(x) - 13 - j * 9, s + j * .05, (end - s + hold) * 1.4, { c: PINK, i: .3, size: 1.4 }));
      }
    }
    add(span, 1, t, t + (T + hold) * 1.5 + 1);
    const F = .3, frames = [];
    for (let s = t, f = 0; s < end; s += F, f++) {
      const head = (s - t) / T, up = f % 2 ? 1 : -.35;
      for (const side of [-1, 1]) for (let m = 0; m < 5; m++) {
        const q = head - m * .075; if (q < 0) continue;
        const x = side * HALF * (1 - q), y = arch(x) + 30 + 14 * Math.sin(m * 2.1 + s * 3), flap = m % 2 ? up : .65 - up;
        for (let j = -5; j <= 5; j++) { const a = Math.abs(j) / 5; frames.push(dot(x + j * 3.4, y + flap * 15 * a - 5 * a * a, s, F * 1.7, { c: a < .5 ? SILVER : ICE, i: .75, size: 2.2 })); }
        frames.push(dot(x - side * 5, y + 3, s, F * 1.7, { c: WHITE, i: .9, size: 3.6 }));
      }
    }
    add(frames, 1, t, end + 1);
    for (let i = 0; i < T; i += 1.3) say(t + i, 'pop', (i % 2.6 < 1 ? -1 : 1) * HALF * (1 - i / T), .07);
  };

  // 鵲羽：橋上灑落的細碎星光
  const feathers = (t, n = 260) => {
    const stars = [];
    for (let i = 0; i < n; i++) { const x = jitter(HALF * .9); stars.push(star({ p: [x, arch(x) + jitter(20), jitter(20)], v: [jitter(12), 4 + R() * 14, 0], t: t + R() * 1.5, life: 2.4 + R() * 1.6, k: 1.2, vt: 13, c: R() < .5 ? PINK : SILVER, i: .8, trail: .25, size: 1.7, strobe: R() < .4 ? 8 : 0 })); }
    add(stars, 5, t, t + 6);
    say(t, 'crackle', 0, .18);
  };

  // 流星：從起點加速衝出、到終點放慢（wind = -1 的升空曲線），帶長尾
  const meteor = (t, hit, [x0, y0], [x1, y1], c) => {
    const T = hit - t, stars = [];
    for (let i = 0; i < 70; i++) stars.push(star({ p: [x0 + jitter(4), y0 + jitter(4), 0], v: [(x1 - x0) * (1 + jitter(.008)), (y1 - y0) * (1 + jitter(.008)), 0], t: t + R() * .06, life: T, c, i: .7, trail: .9, size: 2.8, wind: -1, decay: 2.4 }));
    add(stars, 60, t, hit + 1.1); say(t, 'comet', x0, .45);
  };
  const shooting = (t, dir = 1, y = 470) => meteor(t, t + 2.2, [-620 * dir, y + 90], [260 * dir, y - 120], ICE);

  /* ---- 前奏（清唱）：星星一顆顆醒來，銀河浮現 ---- */
  galaxy(1, 14, 1500, 8);
  shooting(b(3), 1); shooting(b(7), -1, 430);
  /* ---- 器樂前奏：織女與牛郎各自亮起，隔河相望 ---- */
  beacon(b(9), VEGA, 13, ICE); beacon(b(11), ALTAIR, 12, GOLD);
  solo(b(12), [-330], { c: 2, H: 200, R: 70 }); solo(b(14), [330], { c: 0, H: 200, R: 70 });
  for (let i = 0; i < 4; i++) tail(b(15) + i * BAR / 2, (i - 1.5) * 110);

  /* ---- 主歌：描一個夢，再看它成真 ---- */
  galaxy(b(17), 16, 700, 4, .7);
  trace(b(17), 4, [-190, 320], 85, penta); bloom(b(22), [-190, 320], 85, penta, { c: ICE, c2: VIOLET });
  trace(b(23), 4, [190, 320], 85, penta); bloom(b(28), [190, 320], 85, penta, { c: GOLD, c2: PINK });
  solo(b(25), [-360], { c: 1 }); solo(b(30), [360], { c: 1 });
  trace(b(29), 4.5, [0, 345], 125, heart, { hold: b(ZERO_BAR - 29) - 4.5, i: .36, n: 170 }); // 這顆心要到零點才實現
  /* ---- 導歌：喜鵲起飛，搭起鵲橋，零點前一刻在中央相接 ---- */
  bridge(b(33), b(ZERO_BAR - 1) - b(33), 22);
  solo(b(35), [-170, 170], { c: 3, H: 400, R: 60 });
  for (let i = 0; i < 10; i++) tail(b(ZERO_BAR) - 10 + i, 0);

  /* ---- 零點、副歌一：夢裡的那顆心成真 ---- */
  const z = b(ZERO_BAR);
  bloom(z, [0, 345], 190, heart, { n: 260, life: 5, size: 3, launch: false, gain: .9 }); opening(z); feathers(z);
  starmine(b(47), b(61)); wave(b(48)); peony(b(51)); bloom(b(53), [-280, 300], 80, heart); bloom(b(54), [280, 300], 80, heart);
  wave(b(56), 1); senrin(b(58)); feathers(b(60)); triple(b(62)); wave(b(65)); willow(b(67), [-220, 220], { life: 5 });

  /* ---- 間奏與第二段：銀河下的流星雨，再描兩個約定 ---- */
  galaxy(b(70), 20, 1200, 5);
  for (let i = 0; i < 7; i++) shooting(b(70 + i * 1.5), i % 2 ? -1 : 1, 500 - i * 22);
  solo(b(76), [-250, 250], { c: 0 });
  trace(b(80), 3.6, [-210, 300], 75, heart, { c: PINK }); bloom(b(85), [-210, 300], 75, heart);
  trace(b(86), 3.6, [210, 300], 75, heart, { c: PINK }); bloom(b(91), [210, 300], 75, heart, { c: VIOLET, c2: PINK });
  solo(b(88), [0], { c: 2, H: 250, R: 96 }); solo(b(94), [-130, 130], { c: 1, H: 235 });
  starmine(b(95), b(103), 1); wave(b(97)); peony(b(99)); bloom(b(101), [0, 360], 100, penta, { c: ICE, c2: VIOLET }); wave(b(103), 1);
  senrin(b(106)); willow(b(108), [-300, 0, 300], { life: 5.5 });
  bridge(b(110), b(10), 7);
  starmine(b(112), b(124)); wave(b(114)); peony(b(117)); wave(b(119), 1); triple(b(121)); feathers(b(121));

  /* ---- 落ちサビ：只剩星光，兩顆星慢慢靠近 ---- */
  galaxy(b(126), 13, 1500, 3, 1.1);
  for (let i = 0; i < 5; i++) {
    const q = i / 5, at = ([x, y]) => [x * (1 - q * .8), y + (335 - y) * q * .8];
    beacon(b(126 + i * 2.5), at(VEGA), 4.2, ICE, 1 + q * .4); beacon(b(126 + i * 2.5), at(ALTAIR), 4.2, GOLD, 1 + q * .4);
  }
  trace(b(130), b(9), [0, 335], 150, heart, { c: PALE, hold: 2, i: .42, n: 210 });

  /* ---- 最後副歌：重逢，全場最盛 ---- */
  const c = b(140);
  meteor(c - 3, c, VEGA, [0, 335], ICE); meteor(c - 3, c, ALTAIR, [0, 335], GOLD);
  bloom(c, [0, 335], 200, heart, { n: 280, life: 5, size: 3, launch: false, gain: 1 }); flash([0, 335, 0], c, WHITE, 120, 1, .4); say(c, 'giant', 0, .8);
  bridge(c - b(2), 3, b(30)); feathers(c);
  starmine(b(141), b(163)); wave(b(142)); wave(b(143.5), 1); peony(b(145)); triple(b(148)); bloom(b(150), [-300, 320], 90, heart); bloom(b(150), [300, 320], 90, heart);
  senrin(b(152)); wave(b(154), 1); willow(b(156), [-300, 0, 300], { life: 6 }); feathers(b(156)); peony(b(158)); wave(b(159.5)); triple(b(161)); wave(b(163), 1);

  /* ---- 收尾：一顆巨大的心，金柳垂落 ---- */
  const f = QIXI.final;
  lift(0, 0, 520, f - 8, 8, { w: 2.4, n: 6, i: .85, trail: 2, N: 80, decay: 2.4, flowers: [f - 4.8, f - 3.4, f - 2], c: PALE, thump: 1.4 });
  bloom(f, [0, 520], 300, heart, { n: 520, life: 8, size: 4, launch: false, gain: 1.2 });
  bloom(f + .35, [0, 520], 110, penta, { n: 170, life: 5.5, c: ICE, c2: VIOLET, launch: false, gain: .3 });
  flash([0, 520, 0], f, PALE, 130, .7, .35); say(f, 'giant', 0, 1.3);
  willow(f + 1.2, [-430, 430], { life: 8 }); feathers(f + 2, 420);

  /* ---- 尾奏：星河之下，兩顆星並肩 ---- */
  galaxy(f + 5, 12, 1600, 3);
  beacon(f + 8, [-34, 345], 14, ICE, 1.2); beacon(f + 8, [34, 325], 14, GOLD, 1.2);
  trace(f + 9, 5, [0, 335], 120, heart, { c: PINK, hold: 7, i: .5, n: 180 });
  shooting(f + 12, 1, 520); shooting(f + 16, -1, 480);
}
