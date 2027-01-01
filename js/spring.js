// 春節場編排，配 RADWIMPS「スパークル [original ver.]」。
// 62 BPM、4/4 拍，一小節 3.871 秒；第 31 小節是第一段副歌，對齊初一零點。
export const BAR = 240 / 62;
const b = n => n * BAR;
export const SPRING = { zero: b(31), duration: 411, final: b(92) };
export const GREET = [366, 407]; // 無人機「新春快樂」升空與熄燈

// 預告：避開彗星、零點、副歌與尾聲
export const SPRING_TRAILER = [[21, 49, 4], [66, 94, 4], [191, 218, 4]];

const RED = [1, .07, .04], ROSE = [1, .20, .30], GOLD = [1, .45, .125], PALE = [1, .68, .34], WHITE = [1, .96, .90], ICE = [.62, .80, 1];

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
    for (const x of xs) {
      const p = [x, H, 0], a0 = Math.PI / 2 + jitter(.16), yaw = jitter(.35), K = 2.2, stars = [];
      const put = (u, v, s) => stars.push(star({ p, t, v: [u * r * K * Math.cos(yaw), v * r * K, u * r * K * Math.sin(yaw)], k: K, vt: 8, trail: .3, size: 2.2, decay: 2.2, ...s, life: (s.life ?? 3.8) * (1 + jitter(.03)) }));
      for (let m = 0; m < 5; m++) {
        const a = a0 + m * 1.2566, cx = Math.cos(a) * .64, cy = Math.sin(a) * .64;
        for (const [q, n, i] of [[.36, 30, 1], [.24, 16, .7], [.11, 7, .55]]) for (let j = 0; j < n; j++) { const e = j / n * 6.283; put(cx + Math.cos(e) * q, cy + Math.sin(e) * q, { c, c2: q > .3 ? ROSE : c, tc: 1.7, i }); }
      }
      for (let j = 0; j < 26; j++) { const e = j * 2.399963, q = .05 + .2 * Math.sqrt(j / 26); put(Math.cos(e) * q, Math.sin(e) * q, { c: PALE, c2: GOLD, tc: 1.2, i: 1, strobe: 9, trail: .1, life: 3.4 }); }
      lift(x, x, H, t - 5, 5, { i: .35, trail: .9, thump: .4 }); flash(p, t, PALE, 30, .4);
      add(stars, 11, t, t + 4.8); puffs(p, t, 4, 50, 30, .26); say(t, 'boom', x, o.gain ?? .42);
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
  /* ---- 導歌（25–28）：金扇從水面揚起 ---- */
  starmine(b(25), b(28), 1); solo(b(25), [-320, 320], { c: 1 }); plum(b(26), [0], { H: 300, R: 112 }); wave(b(27)); peony(b(28));
  /* ---- 倒數十秒 ---- */
  for (let i = 0; i < 10; i++) tail(b(31) - 10 + i, 0);

  /* ---- 零點、副歌一（31–44）：主彈、鞭炮、滿天紅金 ---- */
  opening(b(31)); crackers(b(31), 10); plum(b(31), [-340, 340], { H: 265, R: 112 }); wave(b(31.5), 1);
  starmine(b(32), b(40)); wave(b(32)); wave(b(32.5), 1); peony(b(33)); senrin(b(34)); wave(b(35)); plum(b(35.5), [-360, 0, 360], { H: 290, R: 108 });
  wave(b(36), 1); phoenix(b(37)); wave(b(38)); triple(b(39));
  starmine(b(41), b(44)); wave(b(41), 1); peony(b(42)); senrin(b(43)); willow(b(44), [-300, 0, 300], { life: 6.5 });
  /* ---- 間奏（45–48）：雙彗星交會 ---- */
  comet(b(45), b(47), 1, { x: -40, y: 420, n: 5 }); comet(b(45.5), b(47), -1, { x: -40, y: 350, n: 5 });

  /* ---- 主歌三（49–56） ---- */
  plum(b(49), [-160]); plum(b(50), [160]); solo(b(51), [0], { c: 0, H: 260, R: 104 }); plum(b(52), [-300, 300], { R: 84 });
  solo(b(53), [-130, 130], { c: 1, H: 235 }); plum(b(54), [0], { H: 300, R: 116 }); willow(b(55), [-260, 260], { life: 5.5 }); solo(b(56), [0], { c: 3 });
  /* ---- 導歌二（57–62） ---- */
  starmine(b(57), b(61), 1); plum(b(57), [-320, 320]); peony(b(58)); wave(b(59)); plum(b(60), [-170, 170], { H: 295, R: 104 }); wave(b(61), 1);
  for (let i = 0; i < 6; i++) tail(b(61.5) + i * BAR / 4, (i % 2 ? 1 : -1) * 60 * (5 - i));

  /* ---- 副歌二（63–68） ---- */
  triple(b(63)); crackers(b(63), 5, .4); starmine(b(63), b(67)); wave(b(64)); wave(b(64.5), 1); plum(b(65), [-360, 0, 360], { H: 290, R: 108 }); senrin(b(66)); phoenix(b(67));
  /* ---- 橋段（69–77）：由靜到滿 ---- */
  senko(b(69), 0, { n: 150 }); plum(b(70), [0]); plum(b(71), [-250, 250]); solo(b(72), [-120, 120], { c: 1, H: 240 }); willow(b(73), [0], { life: 5.5 });
  starmine(b(73), b(77), 1); plum(b(74), [-330, 330], { R: 104 }); peony(b(75)); wave(b(76)); senrin(b(77));
  /* ---- 器樂高潮（78–82）：大彗星裂成星雨 ---- */
  comet(b(78), b(80), -1, { x: 0, y: 440, n: 15, spread: 120, w: 1.1 }); willow(b(81), [-330, 330], { life: 6 });
  for (let i = 0; i < 8; i++) tail(b(81.5) + i * BAR / 8, (i - 3.5) * 110);

  /* ---- 終段副歌（83–91）：全場最密 ---- */
  opening(b(83)); plum(b(83), [-340, 340], { H: 265, R: 116 }); wave(b(83.5), 1); crackers(b(83), 8); starmine(b(83), b(91));
  wave(b(84)); wave(b(84.5), 1); peony(b(85)); plum(b(85.5), [-360, 0, 360], { H: 295, R: 112 }); senrin(b(86)); wave(b(87)); wave(b(87.5), 1);
  phoenix(b(88)); peony(b(89)); triple(b(90)); wave(b(90.5)); plum(b(91), [-250, 250], { H: 290, R: 112 });
  finale(b(92)); // 正三尺玉與尼加拉瀑布

  /* ---- 尾奏（95–104）：新春快樂，最後回到線香花火 ---- */
  plum(b(97), [-400, 400], { H: 360, R: 84 }); plum(b(99), [-420, 420], { H: 350, R: 84 }); plum(b(101), [-400, 400], { H: 360, R: 84 });
  senko(b(96), -200); senko(b(98), 200); senko(b(100), 0, { n: 150 }); senko(b(102), -110); senko(b(103), 110); senko(b(104), 0, { T: 5, n: 130 });
}
