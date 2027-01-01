// 元宵節編排，配さユり「花の塔」。
// 約 170 BPM、4/4 拍。第一段副歌在第幾小節是依譜面段落與全曲長度（4 分 35 秒）推估，
// 對拍有偏差時只要調整 CHORUS，或用 music.js 的 start 平移歌曲。
export const BAR = 240 / 170;
const b = n => n * BAR;
const CHORUS = 35; // 第一段副歌第一拍，對齊 20:00
export const LANTERN = { zero: b(CHORUS), duration: 276, final: b(178) };
export const GREET_LANTERN = [256, 273]; // 無人機「元宵快樂」升空與熄燈

// 預告：避開零點、副歌、圓月與尾聲
export const LANTERN_TRAILER = [[3, 30, 4], [104, 126, 4], [188, 196, 3]];

const ORANGE = [1, .30, .04], ROSE = [1, .16, .24], RED = [1, .07, .04], GOLD = [1, .45, .125], PALE = [1, .68, .34], WHITE = [1, .96, .90], MOON = [1, .80, .46];

export function arrange(k) {
  const { R, jitter, star, add, say, ball, flash, puffs, lift, tail, solo, willow, peony, senrin, starmine, wave, phoenix, opening, triple, finale } = k;

  // 天燈：從河面緩緩升起，隨風飄遠。vt 為負值即是上升速度
  const sky = (t, n, spread, o = {}) => {
    const glow = [], fire = [], life = o.life ?? 18;
    for (let i = 0; i < n; i++) {
      const p = [jitter(o.w ?? 460), 8 + R() * 26, jitter(45)], s = t + R() * spread, L = life * (.8 + R() * .4), q = R();
      const m = { v: [jitter(3), 0, 0], t: s, life: L, k: 1, vt: -(o.up ?? 15) * (.65 + R() * .7), trail: 0, wind: .3 + R() * 1.6 };
      glow.push(star({ ...m, p, c: q < .6 ? ORANGE : q < .82 ? ROSE : GOLD, i: .62 * (o.i ?? 1), size: 8 + R() * 5 }));
      fire.push(star({ ...m, p: [p[0], p[1] - 3, p[2]], c: PALE, i: .9 * (o.i ?? 1), size: 2.6 }));
    }
    add(glow, 1, t, t + spread + life * 1.2); add(fire, 1, t, t + spread + life * 1.2);
  };

  // 燈籠型物：紅色燈身、金色上下蓋與流蘇
  const lamp = (t, xs, o = {}) => {
    const H = o.H ?? 265, r = o.R ?? 78, c = o.c ?? RED, K = 2.2;
    for (const x of xs) {
      const p = [x, H, 0], yaw = jitter(.25), stars = [];
      const put = (u, v, s) => stars.push(star({ p, t, v: [u * r * K * Math.cos(yaw), v * r * K, u * r * K * Math.sin(yaw)], k: K, vt: 7, trail: .22, size: 2.2, decay: 2.2, i: .95, ...s, life: 3.9 * (1 + jitter(.03)) }));
      for (const a of [-1, -.62, -.22, .22, .62, 1]) for (let j = 0; j <= 22; j++) { const y = -.72 + 1.44 * j / 22; put(a * .95 * Math.sqrt(1 - (y / .95) ** 2), y, { c, c2: ORANGE, tc: 1.9 }); }
      for (const y of [-.8, .8]) for (let j = 0; j <= 14; j++) for (const d of [0, .06]) put(-.46 + .92 * j / 14, y + d, { c: GOLD });
      for (const u of [-.16, 0, .16]) for (let j = 1; j <= 7; j++) put(u, -.84 - j * .065, { c: PALE, c2: GOLD, tc: 1, strobe: 10 });
      for (let j = 1; j <= 5; j++) put(0, .86 + j * .055, { c: GOLD });
      lift(x, x, H, t - 5, 5, { i: .35, trail: .9, thump: .4 }); flash(p, t, PALE, 34, .4);
      add(stars, 10, t, t + 4.9); puffs(p, t, 4, 50, 30, .24); say(t, 'boom', x, o.gain ?? .42);
    }
  };

  // 湯圓：一顆顆圓潤的白與桃紅小球
  const dumplings = (t, xs, o = {}) => {
    xs.forEach((x, i) => {
      const H = (o.H ?? 170) + (i % 2) * 36, tt = t + i * BAR / 4, p = [x, H, 0];
      lift(x, x, H, tt - 3.5, 3.5, { i: .25, trail: .5, thump: .25 });
      ball(p, tt, { n: 150, R: o.R ?? 30, life: 2.8, c: i % 2 ? ROSE : WHITE, i: .8, trail: .1, size: 3, N: 5, vt: 7, k: 3.2, ragged: .03 });
      ball(p, tt, { n: 40, R: (o.R ?? 30) * .45, life: 2.4, c: PALE, i: .7, trail: .1, size: 2.4, N: 4, vt: 7, k: 3.2 });
      say(tt, 'pop', x, .3);
    });
  };

  // 蜂炮：河岸兩側的炮城，成排火箭呼嘯齊發。dir 是朝內側的偏角
  const hive = (from, to, xs, o = {}) => {
    const rate = o.rate ?? 55;
    for (let s = from; s < to - .05; s += .5) for (const x of xs) {
      const span = Math.min(.5, to - s), rockets = [], bangs = [], lean = x ? -Math.sign(x) * .42 : 0;
      for (let i = 0; i < rate * span; i++) {
        const t0 = s + R() * span, a = lean + jitter(o.fan ?? .95), v = 260 + R() * 320, L = .6 + R() * .95, k2 = 1.5, q = (1 - Math.exp(-k2 * L)) / k2;
        const p = [x + jitter(34), 14 + R() * 24, jitter(20)], d = [Math.sin(a) * v, Math.cos(a) * v * .85, jitter(40)];
        rockets.push(star({ p, v: d, t: t0, life: L, k: k2, vt: 12, c: PALE, c2: ORANGE, tc: L * .6, i: .95, trail: .3, size: 2.3, decay: 2 }));
        if (i % 4 === 0) bangs.push(star({ p: [p[0] + d[0] * q, p[1] + d[1] * q - 12 * Math.max(0, L - 1.1), p[2] + d[2] * q], v: [0, 0, 0], t: t0 + L, life: .09 + R() * .08, vt: 0, c: R() < .5 ? WHITE : ROSE, i: 1.2, trail: 0, size: 6 + R() * 5, wind: 0 }));
      }
      add(rockets, 12, s, s + span + 1.8); add(bangs, 1, s, s + span + 1.8);
      say(s, 'crackle', x, o.gain ?? .45); puffs([x, 40, 0], s, 1, 50, 26, .2);
    }
  };

  // 元宵圓月：元宵是新年第一個月圓
  const moon = (t, H, r) => {
    const p = [0, H, 0], K = 2.4, disc = [], ring = [];
    const dark = [[-.3, .34, .26], [.24, .1, .2], [-.08, -.18, .17], [.34, -.4, .13], [-.46, -.06, .14]];
    for (let i = 0; i < 1500; i++) {
      const q = Math.sqrt((i + .5) / 1500), a = i * 2.399963, u = Math.cos(a) * q, v = Math.sin(a) * q;
      const shade = dark.some(([x, y, s]) => Math.hypot(u - x, v - y) < s) ? .5 : 1;
      disc.push(star({ p, t, v: [u * r * K, v * r * K, 0], k: K, vt: .35, life: 17, c: MOON, i: .3 * shade, trail: 0, size: 6.5, wind: .15 }));
    }
    for (let i = 0; i < 260; i++) { const a = i / 260 * 6.283; ring.push(star({ p, t, v: [Math.cos(a) * r * 1.42 * K, Math.sin(a) * r * 1.42 * K, 0], k: K, vt: .35, life: 13, c: PALE, c2: ROSE, tc: 4, i: .3, trail: .1, size: 2.4, strobe: 5, wind: .15 })); }
    lift(0, 0, H, t - 6, 6, { i: .4, w: 1.2, trail: 1.2, thump: .6 }); flash(p, t, MOON, 70, .45, .4);
    add(disc, 1, t, t + 20); add(ring, 4, t, t + 16); say(t, 'boom', 0, .35);
  };

  /* ---- 前奏（0–10）：第一批天燈離開水面 ---- */
  sky(.5, 34, b(9), { life: 20 }); tail(b(4), -170); tail(b(6), 170); tail(b(8), 0);

  /* ---- 主歌（10–26）：燈籠一盞一盞點亮 ---- */
  lamp(b(11), [0], { R: 90 }); dumplings(b(13), [-260, -200]); lamp(b(15), [-190]); dumplings(b(17), [200, 260]);
  lamp(b(19), [190], { c: ROSE }); dumplings(b(21), [-70, 0, 70], { H: 200 }); lamp(b(23), [-250, 250], { H: 250 }); solo(b(25), [0], { c: 1, H: 245, R: 94 });
  sky(b(12), 26, b(14), { life: 18 });

  /* ---- 導歌（26–35）：兩岸蜂炮試響，倒數十秒 ---- */
  hive(b(26), b(28), [-330, 330], { rate: 30, fan: .5 }); lamp(b(29), [-160, 160]); starmine(b(28), b(32), 1);
  for (let i = 0; i < 10; i++) tail(b(CHORUS) - 10 + i, 0);

  /* ---- 零點、副歌一（35–67）：天燈齊放 ---- */
  opening(b(35)); sky(b(35), 240, 9, { life: 22, up: 19 }); lamp(b(35), [-340, 340], { H: 255, R: 88 }); wave(b(36), 1);
  starmine(b(37), b(45)); peony(b(39)); lamp(b(42), [-300, 0, 300], { H: 290, R: 92 }); senrin(b(45)); wave(b(47)); wave(b(49), 1);
  hive(b(51), b(56), [-360, 360]); dumplings(b(52), [-120, -40, 40, 120], { H: 250 }); phoenix(b(57)); wave(b(59));
  starmine(b(59), b(65)); triple(b(62)); willow(b(65), [-280, 280], { life: 6 });

  /* ---- 間奏（67–75） ---- */
  hive(b(68), b(73), [0], { rate: 60, fan: 1.15, gain: .5 }); dumplings(b(70), [-330, -270, 270, 330]); sky(b(68), 50, 8, { life: 18 });

  /* ---- 主歌二（75–99） ---- */
  lamp(b(77), [-220, 220], { c: ROSE }); solo(b(80), [0], { c: 0, H: 255, R: 100 }); dumplings(b(83), [-210, -140, 140, 210]);
  lamp(b(86), [0], { H: 290, R: 104 }); solo(b(89), [-300, 300], { c: 1, H: 220 });
  starmine(b(91), b(97), 1); lamp(b(92), [-300, 300]); peony(b(94)); wave(b(97), 1);
  for (let i = 0; i < 4; i++) tail(b(97.5) + i * BAR / 4, (i % 2 ? 1 : -1) * 70 * (4 - i));

  /* ---- 副歌二（99–131）：蜂炮大作 ---- */
  triple(b(99)); sky(b(99), 110, 12, { life: 19, up: 17 }); starmine(b(99), b(111)); wave(b(101)); wave(b(103), 1); peony(b(105));
  lamp(b(108), [-340, -115, 115, 340], { H: 270, R: 72 }); senrin(b(111));
  hive(b(113), b(121), [-370, 370], { rate: 75 }); hive(b(117), b(121), [0], { rate: 60 }); wave(b(116)); wave(b(118.5), 1);
  phoenix(b(121)); willow(b(124), [-300, 0, 300], { life: 6 }); wave(b(127)); triple(b(129));

  /* ---- 間奏（131–139）：收聲，留一片天燈 ---- */
  sky(b(131), 90, 14, { life: 24, up: 13 }); tail(b(133), -110); tail(b(135), 110);

  /* ---- 橋段（139–158）：圓月升起 ---- */
  moon(b(141), 355, 82); dumplings(b(146), [-330, -265], { H: 160 }); dumplings(b(148), [265, 330], { H: 160 });
  solo(b(151), [-300, 300], { c: 1, H: 200, R: 74 }); hive(b(154), b(157), [-340, 340], { rate: 40, fan: .5 });
  for (let i = 0; i < 6; i++) tail(b(155) + i * BAR / 2, (i - 2.5) * 100);

  /* ---- 最後副歌（158–178） ---- */
  opening(b(158)); sky(b(158), 130, 14, { life: 20, up: 20 }); lamp(b(158), [-340, 340], { H: 265, R: 96 }); wave(b(159), 1);
  starmine(b(159), b(171)); peony(b(161)); senrin(b(163)); wave(b(164.5)); lamp(b(166), [-360, 0, 360], { H: 300, R: 96 });
  hive(b(166), b(171), [-370, 370], { rate: 70 }); phoenix(b(168)); wave(b(169.5), 1); triple(b(171));
  finale(LANTERN.final); // 正三尺玉與尼加拉瀑布

  /* ---- 尾奏（178–195）：天燈簇擁著「元宵快樂」 ---- */
  sky(b(179), 200, 8, { life: 17, up: 14, i: .85 });
}
