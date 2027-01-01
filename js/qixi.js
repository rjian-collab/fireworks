// 七夕場編排，配 YOASOBI「あの夢をなぞって」。
// 180 BPM、4/4 拍，一小節 1.333 秒。主題是「先在夢裡看見，再親手讓它成真」：
// 開頭是一場無聲的淡色夢境，零點時同一幅景象上色綻放；銀河兩側的織女與牛郎各自做著同一個夢，
// 靠許願、乞巧穿針與鵲橋走到彼此身邊。花形取五瓣星花。
export const BAR = 4 / 3;
const b = n => n * BAR;
// ZERO_BAR：第一段副歌落在第幾小節（目前是依曲速與段落推估，聽過對拍後只要改這個數字附近的段落）
const ZERO_BAR = 45;
export const QIXI = { zero: b(ZERO_BAR), duration: 252, final: b(171) };

// 本場不開放預演，所以沒有預告片段

const ICE = [.50, .72, 1], SILVER = [.84, .91, 1], WHITE = [1, .96, .90], GOLD = [1, .52, .16], PALE = [1, .74, .42];
const PINK = [1, .22, .42], ROSE = [1, .10, .30], VIOLET = [.48, .18, .90];

const VEGA = [-250, 430], ALTAIR = [250, 215]; // 織女在銀河左上，牛郎在右下

// 平面圖形：回傳沿輪廓走一圈的點，範圍約 ±1
const heart = u => { const a = u * 6.2832; return [Math.sin(a) ** 3, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.5) / 16]; };
const penta = u => { // 一筆畫五角星
  const i = Math.floor(u * 5) % 5, f = u * 5 % 1, at = k => { const a = 1.5708 - k * 2.5133; return [Math.cos(a), Math.sin(a)]; };
  const p = at(i), q = at(i + 1); return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
};

// 五瓣星花
const petal = u => { const a = u * 6.2832 + 1.5708, r = .42 + .58 * Math.abs(Math.cos((a - 1.5708) * 2.5)) ** .7; return [r * Math.cos(a), r * Math.sin(a)]; };

// 夢裡看見的那一幕：中央一顆心，四朵星花。[x, y, 半徑, 形狀]
const SCENE = [[0, 345, 185, heart], [-300, 320, 82, petal], [300, 320, 82, petal], [-205, 175, 58, petal], [205, 175, 58, petal]];

// 鵲橋：兩岸拱向中央
const HALF = 430, arch = x => 130 + 175 * (1 - (x / HALF) ** 2);

export function arrange(k) {
  const { R, jitter, star, add, say, flash, puffs, lift, tail, willow, senrin, starmine } = k;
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
  const bridge = (t, T, hold, leave) => { // leave：橋已在，鵲鳥從中央飛回兩岸
    const span = [], end = t + T;
    for (const side of leave ? [] : [-1, 1]) {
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
        const q = leave ? 1 - head - m * .075 : head - m * .075; if (q < 0) continue;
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
  // 夢境：無聲、淡色的預影，浮現後散去
  const vision = (t, life) => SCENE.forEach(([x, y, r, shape], j) => {
    const stars = [], n = Math.round(r * 1.1);
    for (const [m, br] of [[1, .42], [.6, .22]]) for (let i = 0; i < n; i++) { const [u, v] = shape(i / n); stars.push(dot(x + u * r * m + jitter(3), y + v * r * m + jitter(3), t + j * 1.1 + R() * .8, life - j * .8, { c: j ? ICE : VIOLET, i: br, size: 2.6, strobe: R() < .1 ? 4 : 0 })); }
    add(stars, 1, t, t + life + j * 1.1 + 1);
  });
  // 夢成真：同一幅景象上色綻放
  const realize = (t, gain = 1) => SCENE.forEach(([x, y, r, shape], j) => {
    bloom(t + (j ? .25 + .2 * (j > 2) : 0), [x, y], r, shape, { n: j ? 110 : 260, life: j ? 4.2 : 5, size: j ? 2.5 : 3, launch: false, gain: (j ? .35 : .9) * gain, c: j % 2 ? ICE : j ? GOLD : PINK, c2: j % 2 ? VIOLET : j ? PINK : ROSE });
  });
  // 星花：五瓣花與金色花心
  const flower = (t, x, y, r = 80, c = PINK, c2 = VIOLET) => {
    bloom(t, [x, y], r, petal, { c, c2, n: 110, gain: .4 });
    add(Array.from({ length: 24 }, (_, i) => star({ p: [x, y, 0], v: [Math.cos(i * .2618) * r * .4, Math.sin(i * .2618) * r * .4, 0], t, life: 2.6, vt: 6, c: GOLD, i: .9, trail: .2, size: 2, strobe: 9 })), 6, t, t + 3.4);
  };
  // 夢之雫：一滴光落向河面，盪開漣漪
  const drop = (t, x, y = 420, c = ICE) => {
    const stars = [], T = 1.8;
    for (let i = 0; i < 60; i++) { const q = i / 59; stars.push(dot(x, y - (y - 12) * q * q, t + q * T, .45, { c, i: .8, size: 3.4 })); }
    for (let w = 0; w < 4; w++) for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, r = 20 + w * 30; stars.push(dot(x + Math.cos(a) * r, 12 + Math.sin(a) * r * .14, t + T + w * .28, 1.3, { c, i: .6 - w * .11, size: 2 })); }
    add(stars, 1, t, t + T + 3); say(t + T, 'pop', x, .12);
  };
  // 許願的燈：從岸邊緩緩升向星空
  const wishes = (t, n, span = 9) => {
    const stars = [];
    for (let i = 0; i < n; i++) { const x = jitter(470); stars.push(star({ p: [x, 8 + R() * 14, jitter(25)], v: [-x * .08 + jitter(14), 16 + R() * 16, 0], t: t + R() * span, life: 10 + R() * 5, k: .12, vt: -13 - R() * 9, c: R() < .25 ? PINK : GOLD, i: .85, trail: 0, size: 4 + R() * 2, wind: .4 })); }
    add(stars, 1, t, t + span + 16);
  };
  // 乞巧：七支針排開，一條紅線依序穿過針眼
  const needles = (t, hold) => {
    const xs = [-3, -2, -1, 0, 1, 2, 3].map(i => i * 95), eye = x => 345 - x * x / 2600, stars = [];
    xs.forEach((x, n) => {
      const s = t + n * .35, y = eye(x);
      for (let i = 0; i < 26; i++) stars.push(dot(x, y - 14 - i * 4.4, s + i * .012, hold + 5, { c: SILVER, i: .7 * (1 - i / 60), size: 2.2 }));
      for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832; stars.push(dot(x + Math.cos(a) * 7, y + Math.sin(a) * 15, s, hold + 5, { c: SILVER, i: .65, size: 1.8 })); }
    });
    for (let i = 0; i <= 320; i++) { const q = i / 320, x = -360 + 720 * q, s = t + 2.6 + q * 5; stars.push(dot(x, eye(x) + 20 * Math.sin((x / 95 + .5) * 3.1416) * Math.min(1, Math.abs(((x / 95 % 1) + 1) % 1) * 3), s, hold, { c: ROSE, i: .85, size: 2.4 })); if (i % 40 === 0) say(s, 'pop', x, .05); }
    add(stars, 1, t, t + hold * 1.5 + 12);
  };
  const shooting = (t, dir = 1, y = 470) => meteor(t, t + 2.2, [-620 * dir, y + 90], [260 * dir, y - 120], ICE);

  /* ---- 前奏（清唱）：先看見夢裡的那一幕，四下安靜 ---- */
  galaxy(.5, 14, 1500, 8);
  vision(1, 6.5);
  /* ---- 器樂前奏：織女與牛郎隔河相望 ---- */
  beacon(b(9), VEGA, 13, ICE); beacon(b(11), ALTAIR, 12, GOLD);
  drop(b(11.5), -250); drop(b(13.5), 250, 420, GOLD);
  for (let i = 0; i < 4; i++) tail(b(15) + i * BAR / 2, (i - 1.5) * 110);

  /* ---- 主歌：兩個人做著同一個夢，左右對映地描出同一朵花 ---- */
  galaxy(b(17), 16, 700, 4, .7);
  trace(b(17), 4, [-190, 320], 95, petal); bloom(b(22), [-190, 320], 95, petal, { c: ICE, c2: VIOLET });
  trace(b(23), 4, [190, 320], 95, petal, { c: PALE }); bloom(b(28), [190, 320], 95, petal, { c: GOLD, c2: PINK });
  drop(b(25), 0); drop(b(30), -330);
  trace(b(29), 4.5, [0, 345], 125, heart, { hold: b(ZERO_BAR - 29) - 4.5, i: .36, n: 170 }); // 這顆心要到零點才實現
  /* ---- 導歌：忐忑中許願；喜鵲起飛，零點前一刻鵲橋相接 ---- */
  wishes(b(32), 46, 8);
  bridge(b(33), b(ZERO_BAR - 1) - b(33), 22);
  for (let i = 0; i < 10; i++) tail(b(ZERO_BAR) - 10 + i, 0);

  /* ---- 零點、副歌一：夢裡的那一幕，原原本本地成真 ---- */
  const z = b(ZERO_BAR);
  realize(z); say(z, 'giant', 0, .8); feathers(z);
  starmine(b(47), b(61));
  flower(b(49), -150, 270, 90); flower(b(50.5), 150, 270, 90, GOLD, PINK); flower(b(52), 0, 390, 110, ICE);
  for (let i = 0; i < 7; i++) flower(b(54 + i * .75), -360 + i * 120, i % 2 ? 340 : 240, 62, i % 2 ? PINK : ICE);
  senrin(b(61)); feathers(b(62));
  realize(b(65), .8); willow(b(68), [-220, 220], { life: 5 });

  /* ---- 間奏：漫長的等待，銀河依舊，只有流星與落下的雫 ---- */
  galaxy(b(70), 20, 1200, 5);
  for (let i = 0; i < 4; i++) shooting(b(71 + i * 2), i % 2 ? -1 : 1, 500 - i * 30);
  beacon(b(72), VEGA, 9, ICE); beacon(b(72), ALTAIR, 9, GOLD);
  drop(b(74), -120); drop(b(77), 180, 420, GOLD);
  /* ---- 第二段導歌：七夕乞巧，穿針引線，把心意接起來 ---- */
  needles(b(79), 9);
  wishes(b(83), 60, 10);
  trace(b(90), 3.6, [-210, 320], 85, heart, { c: PINK }); trace(b(90), 3.6, [210, 320], 85, heart, { c: PALE });
  bloom(b(95), [-210, 320], 85, heart); bloom(b(95), [210, 320], 85, heart, { c: GOLD, c2: PINK });
  starmine(b(96), b(103), 1); flower(b(98), 0, 380, 110, ICE); flower(b(101), -320, 260, 75); flower(b(101), 320, 260, 75);
  senrin(b(106)); willow(b(108), [-300, 0, 300], { life: 5.5 });
  bridge(b(110), b(10), 7);
  starmine(b(112), b(124));
  for (let i = 0; i < 8; i++) flower(b(113 + i * 1.4), (i % 2 ? 1 : -1) * (360 - i * 45), 230 + i * 18, 66, i % 2 ? GOLD : PINK);
  feathers(b(121));

  /* ---- 落ちサビ：喧囂退去，只剩星光，兩顆星慢慢靠近 ---- */
  galaxy(b(126), 13, 1500, 3, 1.1);
  for (let i = 0; i < 5; i++) {
    const q = i / 5, at = ([x, y]) => [x * (1 - q * .8), y + (335 - y) * q * .8];
    beacon(b(126 + i * 2.5), at(VEGA), 4.2, ICE, 1 + q * .4); beacon(b(126 + i * 2.5), at(ALTAIR), 4.2, GOLD, 1 + q * .4);
  }
  trace(b(130), b(9), [0, 335], 150, heart, { c: PALE, hold: 2, i: .42, n: 210 });

  /* ---- 最後副歌：重逢，夢再一次成真，而且更盛大 ---- */
  const c = b(140);
  meteor(c - 3, c, VEGA, [0, 335], ICE); meteor(c - 3, c, ALTAIR, [0, 335], GOLD);
  realize(c); flash([0, 335, 0], c, WHITE, 120, 1, .4); say(c, 'giant', 0, .8);
  bridge(c - b(2), 3, b(30)); feathers(c); wishes(c, 70, 20);
  starmine(b(141), b(163));
  for (let i = 0; i < 9; i++) flower(b(143 + i), -360 + (i * 4 % 9) * 90, i % 2 ? 360 : 250, 74, i % 3 ? PINK : ICE);
  senrin(b(153)); willow(b(155), [-300, 0, 300], { life: 6 }); feathers(b(156)); realize(b(159), .7);
  flower(b(163), -180, 300, 100, GOLD, PINK); flower(b(163), 180, 300, 100, ICE);

  /* ---- 收尾：最後一發，一顆巨大的心裡開著星花 ---- */
  const f = QIXI.final;
  lift(0, 0, 520, f - 8, 8, { w: 2.4, n: 6, i: .85, trail: 2, N: 80, decay: 2.4, flowers: [f - 4.8, f - 3.4, f - 2], c: PALE, thump: 1.4 });
  bloom(f, [0, 520], 300, heart, { n: 520, life: 8, size: 4, launch: false, gain: 1.2 });
  bloom(f + .35, [0, 520], 120, petal, { n: 190, life: 5.5, c: ICE, c2: VIOLET, launch: false, gain: .3 });
  flash([0, 520, 0], f, PALE, 130, .7, .35); say(f, 'giant', 0, 1.3);
  willow(f + 1.2, [-430, 430], { life: 8 }); feathers(f + 2, 420);

  /* ---- 尾奏：鵲鳥散去，明年再會；願這一刻停在無聲的星河下 ---- */
  galaxy(f + 5, 12, 1600, 3);
  bridge(f + 5, 7, 2, true);
  beacon(f + 8, [-34, 345], 14, ICE, 1.2); beacon(f + 8, [34, 325], 14, GOLD, 1.2);
  trace(f + 9, 5, [0, 335], 120, heart, { c: PINK, hold: 7, i: .5, n: 180 });
  drop(f + 15, 0, 290, PINK); shooting(f + 16, -1, 480);
}
