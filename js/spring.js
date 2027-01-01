// 春節場編排，配 RADWIMPS「スパークル [original ver.]」。
// 62 BPM、4/4 拍，一小節 3.871 秒；第 31 小節是第一段副歌，對齊初一零點。
export const BAR = 240 / 62;
const b = n => n * BAR;
export const SPRING = { zero: b(31), duration: 411, final: b(92) };
export const GREET = [366, 407]; // 無人機「新春快樂」升空與熄燈

// 預告：避開彗星、零點、副歌與尾聲
export const SPRING_TRAILER = [[21, 49, 4], [66, 94, 4], [191, 218, 4]];

const RED = [1, .07, .04], ROSE = [1, .20, .30], GOLD = [1, .45, .125], PALE = [1, .68, .34], WHITE = [1, .96, .90], ICE = [.62, .80, 1];

// 公羊頭（丁未羊年）：兩支內捲的大角、臉、眼與鼻。回傳 [-1, 1] 範圍內的點，煙火型物與尾奏無人機共用
export function ramHead(step = .045) {
  const out = [], path = f => { let last = f(0); out.push(last); for (let i = 1; i <= 600; i++) { const q = f(i / 600); if (Math.hypot(q[0] - last[0], q[1] - last[1]) >= step) out.push(last = q); } };
  const line = (a, b) => path(u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
  for (const s of [-1, 1]) {
    for (const w of [1, .76]) path(u => { const a = (150 - 400 * u) * Math.PI / 180, r = .44 * w * (1 - .6 * u); return [s * (.53 + r * Math.cos(a)), .22 + r * Math.sin(a)]; });
    line([s * .17, .43], [s * .24, .02]); line([s * .24, .02], [s * .13, -.56]); line([s * .13, -.56], [0, -.68]);
    line([s * .08, .1], [s * .14, .06]); line([s * .07, -.42], [0, -.5]);
  }
  line([-.17, .43], [.17, .43]); line([0, -.5], [0, -.6]);
  return out;
}

export function arrange(k) {
  const { R, jitter, star, add, say, flash, puffs, lift, tail, solo, willow, peony, senrin, starmine, wave, phoenix, opening, triple, finale } = k;

  // 線香花火：水邊一小叢松葉般的金色火花，開場與終場各一段
  const senko = (t, x, o = {}) => {
    const T = o.T ?? 4.4, n = o.n ?? 110, y = 44, stars = [];
    for (let i = 0; i < n; i++) {
      const q = R(), a = R() * 6.283, v = 44 + 84 * Math.sin(Math.PI * q) * R(), s = t + .5 + q * (T - 1.2);
      stars.push(star({ p: [x, y, 0], v: [Math.cos(a) * v, Math.sin(a) * v, jitter(10)], t: s, life: .45 + R() * .4, k: 2.4, vt: 9, c: PALE, c2: GOLD, tc: .2, i: .95, trail: .24, size: 1.8, decay: 1.6 }));
    }
    add(stars, 10, t, t + T + 1);
    add([star({ p: [x, y, 0], v: [0, 0, 0], t, life: T, vt: 0, c: [1, .22, .05], i: 1, trail: 0, size: 5.5, wind: 0 })], 1, t, t + T);
    for (let q = .5; q < T - .8; q += 1.1) say(t + q, 'pop', x, .05);
  };

  // 紅梅：五片花瓣的型物，花心撒金
  const plum = (t, xs, o = {}) => {
    const H = o.H ?? 255, r = o.R ?? 92, c = o.c ?? RED;
    const dim = o.dim ?? 1; // 回憶裡的梅：同樣的形，只剩淡影
    for (const x of xs) {
      const p = [x, H, 0], a0 = Math.PI / 2 + jitter(.16), yaw = jitter(.35), K = 2.2, stars = [];
      const put = (u, v, s) => stars.push(star({ p, t, v: [u * r * K * Math.cos(yaw), v * r * K, u * r * K * Math.sin(yaw)], k: K, vt: 8, trail: .3, size: 2.2, decay: 2.2, ...s, i: (s.i ?? 1) * dim, life: (s.life ?? 3.8) * (1 + jitter(.03)) }));
      for (let m = 0; m < 5; m++) {
        const a = a0 + m * 1.2566, cx = Math.cos(a) * .64, cy = Math.sin(a) * .64;
        for (const [q, n, i] of [[.36, 30, 1], [.24, 16, .7], [.11, 7, .55]]) for (let j = 0; j < n; j++) { const e = j / n * 6.283; put(cx + Math.cos(e) * q, cy + Math.sin(e) * q, { c, c2: q > .3 ? ROSE : c, tc: 1.7, i }); }
      }
      for (let j = 0; j < 26; j++) { const e = j * 2.399963, q = .05 + .2 * Math.sqrt(j / 26); put(Math.cos(e) * q, Math.sin(e) * q, { c: PALE, c2: GOLD, tc: 1.2, i: 1, strobe: 9, trail: .1, life: 3.4 }); }
      lift(x, x, H, t - 5, 5, { i: .35 * dim, trail: .9, thump: .4 * dim }); flash(p, t, PALE, 30, .4 * dim);
      add(stars, 11, t, t + 4.8); puffs(p, t, 4, 50, 30, .26); say(t, 'boom', x, o.gain ?? .42 * dim);
    }
  };

  // 彗星：橫越天際，在樂句的第一拍分裂
  const comet = (t, hit, dir = 1, o = {}) => {
    const from = [-900 * dir, 505, 0], to = [(o.x ?? 60) * dir, o.y ?? 395, 0], T = hit - t;
    const body = (p, v, t0, life, n, w, c, tr) => add(Array.from({ length: n }, () => star({ p: [p[0] + jitter(2 * w), p[1] + jitter(2 * w), 0], v: [v[0] * (1 + jitter(.006)), v[1] + jitter(.8), 0], t: t0 + R() * .05, life: life * (1 + jitter(.05)), k: .02, vt: .6, c, c2: GOLD, tc: life * .55, i: .6, trail: tr, size: 3 * w, decay: 2.2, wind: 0 })), 130, t0, t0 + life * 1.1 + tr);
    const v = [(to[0] - from[0]) / T, (to[1] - from[1]) / T];
    body(from, v, t, T * 1.35, 9, 1.25, ICE, 3.2); // 主體的光在分裂後才淡去
    flash(to, hit, WHITE, 60, .7, .35); say(t + .4, 'comet', -300 * dir, .5); say(hit, 'boom', to[0], .7);
    const n = o.n ?? 7;
    for (let i = 0; i < n; i++) {
      const q = n > 1 ? i / (n - 1) - .5 : 0, s = .62 + .5 * R();
      body(to, [v[0] * s, v[1] - 6 + q * (o.spread ?? 52) + jitter(5), 0], hit, 5.2 + R() * 1.6, 3, o.w ?? .8, i % 2 ? RED : PALE, 2);
    }
  };

  // 鞭炮：沿岸炸響的白光與飛散的紅紙屑
  const crackers = (t, T, gain = .5) => {
    for (let s = 0; s < T; s++) {
      const pops = [], bits = [];
      for (let i = 0; i < 46; i++) pops.push(star({ p: [jitter(460), 6 + R() * 42, jitter(6)], v: [0, 0, 0], t: t + s + R(), life: .09 + R() * .07, vt: 0, c: R() < .5 ? WHITE : PALE, i: 1.3, trail: 0, size: 5 + R() * 5, wind: 0 }));
      for (let i = 0; i < 90; i++) bits.push(star({ p: [jitter(460), 10 + R() * 40, jitter(6)], v: [jitter(46), 20 + R() * 60, 0], t: t + s + R(), life: .8 + R() * .7, k: 2, vt: 14, c: RED, i: .7, trail: .12, size: 1.8 }));
      add(pops, 1, t + s, t + s + 1.3); add(bits, 5, t + s, t + s + 2.8);
      for (const x of [-300, 0, 300]) say(t + s + R() * .4, 'crackle', x, gain);
      for (const x of [-380, -130, 130, 380]) puffs([x, 20, 0], t + s, 1, 40, 20, .3);
    }
  };

  // 定點光：用升空軌跡的著色（位移為零），可長時間維持亮度
  const pin = (x, y, t, life, c, i = .8, size = 3.4) => star({ p: [x, y, 0], v: [0, 0, 0], t, life, vt: 0, c, i, trail: 0, size, wind: -1 });
  const stroke = (a, b, gap, put) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap)); for (let i = 0; i <= n; i++) put(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); };

  // 兩人的沙漏：舊年的最後幾小節，沙落盡時正好零點
  const hourglass = (x, t, end) => {
    const D = end - t, y = 228, H = 112, W = 72, frame = [], sand = [], fall = [];
    const edge = (a, b) => stroke(a, b, 7, (u, v) => frame.push(pin(x + u, y + v, t + R() * .8, D - .8, GOLD, .75)));
    for (const s of [-1, 1]) { edge([-W - 10, s * (H + 6)], [W + 10, s * (H + 6)]); for (const m of [-1, 1]) edge([m * W, s * H], [m * 7, 0]); }
    for (let i = 0; i < 420; i++) {
      const h = Math.sqrt(R()), w = jitter(1) * (7 + (W - 7) * h) * .9; // 上半：由上緣往下漏
      sand.push(pin(x + w, y + h * H * .94, t + .4, Math.max(.6, D * (1 - h * h) - .4), PALE, .5, 3));
      const g = 1 - Math.sqrt(R()), v = jitter(1) * (7 + (W - 7) * (1 - g)) * .9, at = D * (1 - (1 - g) ** 2); // 下半：由底部堆起
      sand.push(pin(x + v, y - H + 5 + g * H * .94, t + at, Math.max(.3, D - at), PALE, .5, 3));
    }
    for (let i = 0; i < D * 26; i++) { const q = t + i / 26; fall.push(star({ p: [x + jitter(1.5), y, 0], v: [0, -70 - R() * 20, 0], t: q, life: Math.min(1.25, end - q), k: .05, vt: 14, c: PALE, i: .8, trail: .08, size: 2.4, wind: 0 })); }
    add(frame, 1, t, end); add(sand, 1, t, end); add(fall, 3, t, end);
    flash([x, y, 0], t, GOLD, 40, .4); say(t, 'pop', x, .2);
  };

  // 三陽（羊）開泰：金色公羊頭型物
  const rams = (t, xs, o = {}) => {
    const H = o.H ?? 270, r = o.R ?? 96, K = 2.2;
    for (const x of xs) {
      const p = [x, H, 0], stars = ramHead(.04).map(([u, v]) => star({ p, t, v: [u * r * K, v * r * K, 0], k: K, vt: 7, life: 4.6 * (1 + jitter(.02)), c: Math.abs(u) > .25 ? GOLD : PALE, c2: Math.abs(u) > .25 ? RED : GOLD, tc: 2.6, i: 1, trail: .16, size: 2.6, decay: 2.2 }));
      lift(x, x, H, t - 5, 5, { i: .35, trail: .9, thump: .45 }); flash(p, t, GOLD, 36, .45);
      add(stars, 8, t, t + 5.2); puffs(p, t, 4, 60, 30, .22); say(t, 'boom', x, .45);
    }
  };

  // 時針在零點之後走著：鐘面、指向十二的兩根針，外圈一點光走一圈
  const clock = (t, T) => {
    const y = 285, r = 142, face = [], dot = [], at = (a, q) => [Math.sin(a) * r * q, y + Math.cos(a) * r * q];
    const edge = (a, b, c, size) => stroke(a, b, 8, (u, v) => face.push(pin(u, v, t + R() * .25, T, c, .85, size)));
    for (let i = 0; i < 96; i++) face.push(pin(...at(i / 96 * 6.283, 1), t + i / 96 * .8, T - .8, GOLD, .75, 3.2));
    for (let i = 0; i < 12; i++) edge(at(i * .5236, i % 3 ? .88 : .82), at(i * .5236, .95), PALE, 3);
    edge([0, y], at(0, .52), WHITE, 5); edge([0, y], at(.21, .78), ROSE, 4);
    for (let i = 0; i < 150; i++) dot.push(pin(...at(i / 150 * 6.283, 1.09), t + i / 150 * (T - .5), .6, WHITE, 1, 4.5));
    add(face, 1, t, t + T); add(dot, 1, t, t + T + .5); flash([0, y, 0], t, PALE, 45, .5); say(t, 'boom', 0, .3);
    for (let q = .5; q < T; q += BAR / 4) say(t + q, 'pop', 0, .14);
  };

  // 伸出的兩隻手：兩側的光弧向中央靠近。gap 是指尖相距幾公尺，0 = 終於碰到
  const reach = (hit, gap) => {
    const t = hit - BAR, tips = [];
    for (const s of [-1, 1]) {
      const to = [s * gap / 2, 315];
      for (let f = -2; f <= 2; f++) {
        const from = [s * (470 - Math.abs(f) * 12), 120 + f * 34], end = [to[0] + s * Math.abs(f) * 9, to[1] + f * 7];
        add([star({ p: [...from, 0], v: [end[0] - from[0], end[1] - from[1], 0], t: t + Math.abs(f) * .06, life: BAR - Math.abs(f) * .06 + .25, c: f ? GOLD : PALE, i: f ? .9 : 1.4, trail: 2.6, size: f ? 3.4 : 5, wind: -1, decay: 1.2 })], 160, t, hit + 3);
        tips.push(pin(end[0], end[1], hit, 2.4 - Math.abs(f) * .25, f ? ROSE : WHITE, .9, f ? 3 : 6));
      }
      say(t, 'comet', s * 300, .25);
    }
    add(tips, 1, hit, hit + 2.8); flash([0, 315, 0], hit, gap ? ROSE : WHITE, gap ? 22 : 80, gap ? .25 : 1, .5); say(hit, gap ? 'pop' : 'salute', 0, gap ? .3 : .6);
  };

  // 晨間列車（也是返鄉的春運列車）：一排車窗燈橫越河岸上空
  const train = (t, T) => {
    const y = 78, v = 1900 / T, lights = [];
    for (let car = 0; car < 7; car++) {
      const x0 = -720 - car * 82;
      const put = (dx, dy, c, i, size) => lights.push(star({ p: [x0 + dx, y + dy, 0], v: [v, 0, 0], t, life: T * 2, k: .001, vt: 0, c, i, trail: 0, size, wind: 0 }));
      for (let w = 0; w < 5; w++) for (const dy of [0, 6]) put(-w * 13, dy, PALE, .75, 6);
      for (let q = 0; q < 14; q++) { put(8 - q * 5.4, 17, RED, .6, 3); put(8 - q * 5.4, -11, GOLD, .45, 2.6); }
      if (!car) put(20, 2, WHITE, 1.4, 11);
    }
    add(lights, 1, t, t + T);
  };

  /* ---- 前奏（0–4）：鋼琴獨奏，只有水邊的線香花火 ---- */
  senko(b(1), 0); senko(b(2), -130); senko(b(3), 130); senko(b(4), 0, { n: 150 });

  /* ---- 主歌一（5–12）：紅梅一朵一朵開 ---- */
  plum(b(5), [0]); plum(b(7), [-200]); plum(b(9), [200]); plum(b(11), [0], { H: 290, R: 112 });
  senko(b(6), 230); senko(b(8), -230); senko(b(10), 0);
  /* ---- 過門（13–16）：彗星劃過，第 15 小節分裂 ---- */
  comet(b(13), b(15));

  /* ---- 主歌二（17–24）：成對的梅與金菊 ---- */
  plum(b(17), [-230, 230]); solo(b(18), [0], { c: 0, H: 240, R: 92 }); plum(b(19), [-90], { H: 285 }); solo(b(20), [150], { c: 1 });
  plum(b(21), [-280, 280], { R: 84 }); solo(b(22), [-110, 110], { c: 3, H: 235 }); willow(b(23), [0], { life: 5 }); plum(b(24), [-250, 250]);
  /* ---- 導歌（25–30）：兩只沙漏，沙落盡即除夕盡 ---- */
  starmine(b(25), b(28), 1); hourglass(-150, b(25), b(31)); hourglass(150, b(25), b(31)); solo(b(26), [-390, 390], { c: 1 }); plum(b(28), [-390, 390], { R: 84 });
  /* ---- 倒數十秒 ---- */
  for (let i = 0; i < 10; i++) tail(b(31) - 10 + i, 0);

  /* ---- 零點、副歌一（31–44）：主彈、鞭炮、滿天紅金 ---- */
  opening(b(31)); crackers(b(31), 10); plum(b(31), [-340, 340], { H: 265, R: 112 }); wave(b(31.5), 1);
  starmine(b(32), b(40)); wave(b(32)); wave(b(32.5), 1); peony(b(33)); rams(b(34.25), [-235, 0, 235]);
  wave(b(36), 1); phoenix(b(37)); wave(b(38)); triple(b(39));
  starmine(b(41), b(44)); clock(b(40.5), BAR * 2.4); reach(b(44), 80); // 時針走過零點；兩隻手還差一點
  /* ---- 間奏（45–48）：雙彗星交會 ---- */
  comet(b(45), b(47), 1, { x: -40, y: 420, n: 5 }); comet(b(45.5), b(47), -1, { x: -40, y: 350, n: 5 });

  /* ---- 主歌三（49–56）：列車駛過，花開在日常之上 ---- */
  train(b(48.5), BAR * 7.5);
  plum(b(49), [-160]); plum(b(50), [160]); solo(b(51), [0], { c: 0, H: 260, R: 104 }); plum(b(52), [-300, 300], { R: 84 });
  solo(b(53), [-130, 130], { c: 1, H: 235 }); plum(b(54), [0], { H: 300, R: 116 }); willow(b(55), [-260, 260], { life: 5.5 }); solo(b(56), [0], { c: 3 });
  /* ---- 導歌二（57–62） ---- */
  starmine(b(57), b(61), 1); plum(b(57), [-320, 320]); peony(b(58)); wave(b(59)); plum(b(60), [-170, 170], { H: 295, R: 104 }); wave(b(61), 1);
  for (let i = 0; i < 6; i++) tail(b(61.5) + i * BAR / 4, (i % 2 ? 1 : -1) * 60 * (5 - i));

  /* ---- 副歌二（63–68） ---- */
  triple(b(63)); crackers(b(63), 5, .4); starmine(b(63), b(67)); wave(b(64)); wave(b(64.5), 1); plum(b(65), [-360, 0, 360], { H: 290, R: 108 }); senrin(b(65.75)); reach(b(68), 34);
  /* ---- 橋段（69–77）：由靜到滿 ---- */
  senko(b(69), 0, { n: 150 }); plum(b(70), [0]); plum(b(71), [-250, 250]); plum(b(71.6), [-130, 340], { dim: .3, H: 300, R: 70 }); plum(b(72.3), [-330, 110], { dim: .3, H: 220, R: 78 }); willow(b(73), [0], { life: 5.5 });
  starmine(b(73), b(77), 1); plum(b(74), [-330, 330], { R: 104 }); peony(b(75)); wave(b(76)); senrin(b(77));
  /* ---- 器樂高潮（78–82）：大彗星裂成星雨 ---- */
  comet(b(78), b(80), -1, { x: 0, y: 440, n: 15, spread: 120, w: 1.1 }); willow(b(81), [-330, 330], { life: 6 });
  for (let i = 0; i < 8; i++) tail(b(81.5) + i * BAR / 8, (i - 3.5) * 110);

  /* ---- 終段副歌（83–91）：全場最密 ---- */
  opening(b(83)); plum(b(83), [-340, 340], { H: 265, R: 116 }); wave(b(83.5), 1); crackers(b(83), 8); starmine(b(83), b(91));
  wave(b(84)); wave(b(84.5), 1); peony(b(85)); plum(b(85.5), [-360, 0, 360], { H: 295, R: 112 }); senrin(b(86)); wave(b(87)); wave(b(87.5), 1);
  phoenix(b(88)); rams(b(89), [0], { H: 300, R: 120 }); triple(b(89.75)); reach(b(91), 0); plum(b(91), [0], { H: 315, R: 130 }); // 終於碰到手
  finale(b(92)); // 正三尺玉與尼加拉瀑布

  /* ---- 尾奏（95–104）：新春快樂，最後回到線香花火 ---- */
  plum(b(97), [-400, 400], { H: 360, R: 84 }); plum(b(99), [-420, 420], { H: 350, R: 84 }); plum(b(101), [-400, 400], { H: 360, R: 84 });
  senko(b(96), -200); senko(b(98), 200); senko(b(100), 0, { n: 150 }); senko(b(102), -110); senko(b(103), 110); senko(b(104), 0, { T: 5, n: 130 });
}
