// 元宵節編排，配さユり「花の塔」。
// 故事線：一盞獨自漂著的燈，遇見另一盞燈；牽起手就回不到不懂寂寞的日子，光也帶來影子；
// 一個在高塔上、聲音傳不到；最後大聲呼喊、相連世界兩端，光與影都一起去看。
// 節慶元素：提燈籠、天燈、花燈塔、蜂炮、過橋走百病、元宵圓月、湯圓團圓。
// 約 170 BPM、4/4 拍。第一段副歌在第幾小節是依譜面段落與全曲長度（4 分 35 秒）推估，
// 對拍有偏差時只要調整 CHORUS，或用 music.js 的 start 平移歌曲。
export const BAR = 240 / 170;
const b = n => n * BAR;
const CHORUS = 35; // 第一段副歌第一拍，對齊 20:00
export const LANTERN = { zero: b(CHORUS), duration: 276, final: b(178) };
export const GREET_LANTERN = [256, 273]; // 無人機「元宵快樂」升空與熄燈

const ORANGE = [1, .30, .04], ROSE = [1, .16, .24], RED = [1, .07, .04], GOLD = [1, .45, .125], PALE = [1, .68, .34], WHITE = [1, .96, .90], MOON = [1, .80, .46];
// 影子的靛藍、倒地鈴（風船葛）的嫩綠、兩盞主角燈：暖金與桃紅
const SHADE = [.24, .22, 1], VINE = [.34, .80, .28], ICE = [.58, .74, 1], MINE = [1, .50, .10], YOURS = [1, .14, .30];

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

  // 定點光點：停留約 hold 秒後淡出
  const dot = (x, y, t, hold, c, o = {}) => star({ p: [x, y, o.z ?? 0], v: [0, 0, 0], t, life: hold * 1.6, vt: 0, c, i: o.i ?? .7, trail: 0, size: o.size ?? 3.2, strobe: o.strobe ?? 0, wind: 0, decay: 2 });
  // 依出現時間分批上傳，畫面外的批次不必繪製
  const batch = (stars, from, to) => { if (stars.length) add(stars, 1, from, to); };

  // 主角燈：沿著 [時刻, x, 高度] 的路徑緩緩移動
  const hero = (path, c) => {
    const step = .12;
    for (let n = 0; n < path.length - 1; n++) {
      const [t0, x0, y0] = path[n], [t1, x1, y1] = path[n + 1];
      for (let from = t0; from < t1; from += 8) {
        const to = Math.min(t1, from + 8), stars = [];
        for (let t = from; t < to; t += step) {
          const q = (t - t0) / (t1 - t0), e = q * q * (3 - 2 * q), x = x0 + (x1 - x0) * e + Math.sin(t * .9) * 3, y = y0 + (y1 - y0) * e + Math.sin(t * 1.7 + x0) * 3;
          const p = (dx, dy, col, i, size) => stars.push(star({ p: [x + dx, y + dy, 4], v: [0, 0, 0], t, life: .5, vt: 0, c: col, i, trail: 0, size, wind: 0 }));
          p(0, 0, c, .3, 19); p(0, -2, PALE, .22, 7); p(-4, 11, GOLD, .14, 3.4); p(4, 11, GOLD, .14, 3.4); p(0, -12, c, .16, 3.4);
        }
        batch(stars, from, to + 1);
      }
    }
  };

  // 花：朋友帶來的那朵叫不出名字的花
  const blossom = (t, x, H, r = 55, c = ROSE, o = {}) => {
    const p = [x, H, 0], K = 2.4, stars = [], turn = R() * 6.283;
    for (let j = 0; j < 150; j++) {
      const a = j / 150 * 6.283, q = .34 + .66 * Math.abs(Math.cos(a * 2.5)) ** .6;
      stars.push(star({ p, t, v: [Math.cos(a + turn) * q * r * K, Math.sin(a + turn) * q * r * K, 0], k: K, vt: o.vt ?? 5, life: (o.life ?? 3.6) * (1 + jitter(.04)), c, c2: o.c2 ?? c, tc: 1.6, i: o.i ?? .85, trail: .12, size: 2.6 }));
    }
    for (let j = 0; j < 26; j++) { const a = j * 2.399963, q = .2 * Math.sqrt(j / 26); stars.push(star({ p, t, v: [Math.cos(a) * q * r * K, Math.sin(a) * q * r * K, 0], k: K, vt: o.vt ?? 5, life: o.life ?? 3.6, c: PALE, i: 1, trail: .08, size: 2.6, strobe: 8 })); }
    lift(x, x, H, t - 4, 4, { i: .25, trail: .6, thump: .25 }); add(stars, 5, t, t + (o.life ?? 3.6) * 1.2 + .3); say(t, 'pop', x, .35);
  };

  // 窗上的畫：一筆一筆描出窗框與花
  const painting = (from, draw, hold, H = 300) => {
    const stars = [], pts = [], W = 150, h = 105;
    const seg = (x0, y0, x1, y1, n, c) => { for (let i = 0; i < n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c]); };
    seg(-W, -h, -W, h, 40, ICE); seg(-W, h, W, h, 58, ICE); seg(W, h, W, -h, 40, ICE); seg(W, -h, -W, -h, 58, ICE);
    for (let i = 0; i < 150; i++) { const a = i / 150 * 6.283, q = 22 + 42 * Math.abs(Math.cos(a * 2.5)); pts.push([Math.cos(a) * q, 12 + Math.sin(a) * q, ROSE]); }
    for (let i = 0; i < 34; i++) pts.push([Math.sin(i / 11) * 12, -30 - i * 2, VINE]);
    pts.forEach(([x, y, c], i) => { const t = from + draw * i / pts.length; stars.push(dot(x, H + y, t, from + hold - t, c, { i: .55, size: 3 })); });
    batch(stars, from, from + hold * 1.6 + 1); say(from, 'pop', 0, .2);
  };

  // 沒看過的星星
  const unseen = (t, n, hold = 7) => {
    const stars = [];
    for (let i = 0; i < n; i++) stars.push(dot(jitter(520), 230 + R() * 270, t + R() * 2, hold, R() < .5 ? ICE : WHITE, { i: .85, size: 2.4 + R() * 2.4, strobe: 2 + R() * 4 }));
    batch(stars, t, t + hold * 1.6 + 2.5);
  };

  // 光與影：暖色在一側，靛藍的影子在另一側
  const duo = (t, x, H, r = 84) => {
    for (const [sx, c, c2] of [[-x, ORANGE, GOLD], [x, SHADE, ICE]]) {
      const p = [sx, H, 0]; lift(sx, sx, H, t - 4.5, 4.5, { i: .3, trail: .8, thump: .4 }); flash(p, t, c2, 34, .4);
      ball(p, t, { n: 200, R: r, life: 3.8, c, c2, tc: 2.2, i: 1, trail: .5, N: 18, size: 2.4 }); puffs(p, t, 4, 45, 30, .26); say(t, 'boom', sx, .4);
    }
  };

  // 花燈塔：花朵一層一層往上疊，每層一道燈簷
  const tower = (t, gap, hold) => {
    const floors = [[80, 150, 4], [160, 128, 3], [240, 106, 3], [315, 84, 2], [385, 62, 2], [452, 40, 1]];
    floors.forEach(([y, w, n], f) => {
      const tt = t + f * gap, eave = [];
      for (let i = 0; i <= 44; i++) { const u = i / 22 - 1; eave.push(dot(u * w, y - 30 + 20 * u ** 4, tt + Math.abs(u) * .4, hold - f * gap, GOLD, { i: .6, size: 3.6 })); }
      for (const u of [-1, 1]) for (let j = 1; j <= 3; j++) eave.push(dot(u * w, y - 12 - j * 9, tt + .5, hold - f * gap, RED, { i: .7, size: 4.2 - j * .4 }));
      batch(eave, tt, tt + hold * 1.6 + 1);
      for (let i = 0; i < n; i++) blossom(tt, (n > 1 ? i / (n - 1) * 2 - 1 : 0) * w * .62, y, 30, (f + i) % 2 ? ORANGE : ROSE, { life: 3.4, c2: GOLD, i: .7 });
    });
    for (let y = 60; y < 480; y += 14) batch([dot(0, y, t + (y - 60) / 470 * gap * 5, hold - (y - 60) / 470 * gap * 5, PALE, { i: .3, size: 2.4 })], t, t + hold * 1.6 + gap * 5);
    batch([dot(0, 500, t + gap * 6, hold - gap * 6, WHITE, { i: 1, size: 9, strobe: 3 })], t + gap * 6, t + hold * 1.6 + 1);
  };

  // 倒地鈴（風船葛）：藤蔓帶著一顆顆小燈籠似的果實，從塔上放向夜空
  const vines = (t, x0, y0, n = 22) => {
    const vine = [], pods = [], heart = [];
    for (let i = 0; i < n; i++) {
      const s = t + R() * 1.6, dir = i % 2 ? 1 : -1, vx = dir * (10 + R() * 30), m = { v: [vx, 12 + R() * 34, 0], t: s, k: .5, vt: 9 + R() * 7, life: 9 + R() * 4, wind: .4 };
      const p = [x0 + jitter(20), y0 + jitter(20), 0];
      pods.push(star({ ...m, p, c: VINE, i: .7, trail: 0, size: 8 + R() * 3 })); heart.push(star({ ...m, p, c: WHITE, i: .55, trail: 0, size: 2.4 }));
      if (i % 2) vine.push(star({ ...m, p, c: VINE, i: .35, trail: 2.4, size: 1.8 }));
    }
    add(pods, 1, t, t + 18); add(heart, 1, t, t + 18); add(vine, 40, t, t + 18); say(t, 'pop', x0, .4);
  };

  // 空心的圈：用閒話和姿勢填不滿的心
  const hollow = (t, x, H, r = 70) => {
    const p = [x, H, 0], K = 2.4, stars = [];
    for (let j = 0; j < 96; j++) { const a = j / 96 * 6.283; stars.push(star({ p, t, v: [Math.cos(a) * r * K, Math.sin(a) * r * K, 0], k: K, vt: 4, life: 3.2, c: ICE, c2: SHADE, tc: 1.6, i: .75, trail: .1, size: 2.4 })); }
    lift(x, x, H, t - 4, 4, { i: .2, trail: .5, thump: .3 }); add(stars, 4, t, t + 4); say(t, 'pop', x, .4);
  };

  // 呼喊：聲音一圈一圈往外傳，終於傳到另一盞燈
  const voice = (t, x, H) => {
    [0, .35, .7].forEach((d, n) => {
      const p = [x, H, 0], K = 1.6, r = 150 + n * 60, stars = [];
      for (let j = 0; j < 150; j++) { const a = j / 150 * 6.283; stars.push(star({ p, t: t + d, v: [Math.cos(a) * r * K, Math.sin(a) * r * K * (.94 + .1 * R()), 0], k: K, vt: 3, life: 2.6, c: n === 1 ? PALE : YOURS, i: .7 - n * .12, trail: .16, size: 2.4 })); }
      add(stars, 5, t + d, t + d + 3.2); say(t + d, 'salute', x, .45);
    });
  };

  // 過橋：燈從世界兩端亮起，在中間相連（元宵走百病要過橋）
  const bridge = (t, draw, hold) => {
    const deck = [];
    for (let i = 0; i <= 120; i++) {
      const u = i / 60 - 1, x = u * 450, y = 60 + 280 * (1 - u * u), tt = t + (1 - Math.abs(u)) * draw;
      deck.push(dot(x, y, tt, t + hold - tt, u < 0 ? MINE : YOURS, { i: .85, size: 5 }));
      if (i % 4 === 0) deck.push(dot(x, y - 16, tt + .2, t + hold - tt, GOLD, { i: .5, size: 2.6 }));
    }
    batch(deck, t, t + hold * 1.6 + 1); flash([0, 340, 0], t + draw, WHITE, 90, .8, .6); say(t + draw, 'salute', 0, .7);
    blossom(t + draw, 0, 340, 80, ROSE, { c2: GOLD, life: 4.2 });
  };

  // 改寫安穩的迴圈：光點繞圈兩回，然後掙脫飛出
  const loop = (from, to, H = 270, r = 95) => {
    const ring = [], turn = (to - from) / 2;
    for (let n = 0; n < 2; n++) for (let i = 0; i < 48; i++) { const a = Math.PI / 2 - i / 48 * 6.283; ring.push(dot(Math.cos(a) * r, H + Math.sin(a) * r, from + (n + i / 48) * turn, .5, ICE, { i: .85, size: 5 })); }
    batch(ring, from, to + 1);
    const out = [];
    for (let i = 0; i < 130; i++) { const a = i / 130 * 6.283, v = 150 + R() * 90; out.push(star({ p: [Math.cos(a) * r, H + Math.sin(a) * r, 0], v: [Math.cos(a - .9) * v, Math.sin(a - .9) * v, jitter(30)], t: to, life: 2 + R() * 1.2, k: 1.5, vt: 8, c: PALE, c2: ROSE, tc: 1, i: .9, trail: .5, size: 2.2 })); }
    add(out, 14, to, to + 4.5); say(to, 'crackle', 0, .6);
  };

  // 心跳
  const heartbeat = (t, H = 250) => {
    [[0, 44], [.32, 70]].forEach(([d, r]) => { const p = [0, H, 0]; ball(p, t + d, { n: 110, R: r, life: 1.2, c: YOURS, i: .75, trail: .1, N: 5, size: 2.6, k: 3.6, ragged: .02 }); say(t + d, 'pop', 0, .45); });
  };

  /* ---- 兩盞燈的旅程 ---- */
  hero([[b(1), -40, 20], [b(8), -70, 130], [b(18), -75, 150], [b(26), -110, 150], [b(31), -150, 215], [b(35), -20, 150], [b(50), -40, 200], [b(67), -55, 170],
    [b(75), -40, 150], [b(87), 0, 475], [b(96), 0, 480], [b(99), -22, 240], [b(107), -260, 110], [b(115), 140, 200], [b(123), -22, 130], [b(131), -30, 140],
    [b(141), -190, 170], [b(150), -210, 240], [b(158), -22, 140], [b(164), -250, 120], [b(170), 150, 130], [b(178), -20, 80], [b(188), -22, 120], [b(195), -12, 500]], MINE);
  hero([[b(13), 470, 120], [b(18), 120, 150], [b(26), 150, 140], [b(31), 210, 110], [b(35), 20, 150], [b(50), 40, 200], [b(67), 55, 170],
    [b(75), 90, 100], [b(87), 170, 60], [b(91), 160, 80], [b(99), 22, 240], [b(107), -216, 110], [b(115), 184, 200], [b(123), 22, 130], [b(131), 30, 140],
    [b(141), 190, 170], [b(150), 210, 240], [b(158), 22, 140], [b(164), -206, 120], [b(170), 194, 130], [b(178), 20, 80], [b(188), 22, 120], [b(195), 12, 500]], YOURS);

  /* ---- 前奏（0–10）：水面上只有一盞燈 ---- */
  tail(b(4), -260); unseen(b(4), 18, 6); tail(b(8), 250); sky(b(5), 10, b(4), { life: 16, i: .6 });

  /* ---- 主歌（10–26）：等待中的人，帶著一朵沒見過的花來了 ---- */
  lamp(b(12), [-250], { R: 70, H: 250 }); blossom(b(18), 120, 255, 78, ROSE, { c2: PALE, life: 4.4 }); lamp(b(20), [250], { R: 64, H: 220, c: ROSE });
  blossom(b(22), -140, 240, 58, ORANGE, { c2: ROSE }); blossom(b(24), 40, 300, 62); sky(b(18), 16, b(8), { life: 16, i: .7 });

  /* ---- 導歌（26–35）：窗上的畫，獨自在星空漂流；倒數十秒 ---- */
  painting(b(26), b(5), b(8) - .5); unseen(b(26), 40, 6);
  for (let i = 0; i < 10; i++) tail(b(CHORUS) - 10 + i, 0);

  /* ---- 零點、副歌一（35–67）：牽起手，光與影一起出現 ---- */
  opening(b(35)); sky(b(35), 220, 9, { life: 22, up: 19 }); lamp(b(35), [-340, 340], { H: 255, R: 88 });
  duo(b(38), 230, 260, 92); blossom(b(40), 0, 330, 90, ROSE, { c2: GOLD, life: 4 }); duo(b(42), 120, 290); unseen(b(43), 90);
  starmine(b(45), b(51), 1); duo(b(46), 330, 240); peony(b(48)); senrin(b(50)); wave(b(52)); duo(b(54), 200, 300, 100);
  phoenix(b(57)); hive(b(58), b(61), [-360, 360], { rate: 40 }); triple(b(62)); unseen(b(63), 70); willow(b(65), [-280, 280], { life: 6 });

  /* ---- 間奏（67–75）：鬧元宵，蜂炮 ---- */
  hive(b(68), b(73), [-330, 330], { rate: 55, gain: .5 }); sky(b(68), 40, 8, { life: 18 }); lamp(b(72), [0], { H: 300, R: 96 });

  /* ---- 主歌二（75–91）：高塔上聽不見聲音，把風船葛放向天空 ---- */
  tower(b(76), b(1.5), b(19));
  [110, 165, 220, 280].forEach((h, i) => lift(220 - i * 25, 150 - i * 40, h, b(82 + i * 1.5), 2.6, { i: .5, trail: .8, thump: .4 })); // 傳不上去的呼喚
  vines(b(87), 0, 450, 30); vines(b(89), 0, 380, 18);

  /* ---- 導歌二（91–99）：閒話與姿勢填不滿空洞 ---- */
  hollow(b(92), -220, 260); hollow(b(93.5), 220, 270); hollow(b(95), 0, 320, 90); hollow(b(96.5), -130, 220, 55); hollow(b(97), 130, 220, 55);
  for (let i = 0; i < 4; i++) tail(b(97.5) + i * BAR / 4, 150 - i * 45);

  /* ---- 副歌二（99–131）：大聲喊出來，一起游過整座城，連起兩端 ---- */
  voice(b(99), 22, 240); triple(b(100)); sky(b(101), 150, 20, { life: 19, up: 14 }); starmine(b(101), b(113), 1);
  duo(b(103), 300, 250); wave(b(106)); lamp(b(108), [-340, -115, 115, 340], { H: 300, R: 66 });
  // 有點歪斜的煙火，剛剛好
  blossom(b(110), -200, 290, 80, ORANGE, { c2: ROSE, vt: 12 }); blossom(b(111), 210, 320, 70, SHADE, { c2: ICE, vt: 12 }); senrin(b(112));
  hive(b(113), b(118), [-370, 370], { rate: 60 }); wave(b(116)); peony(b(119)); duo(b(121), 160, 300, 96);
  bridge(b(123), b(4), 11); hive(b(127), b(130), [-400, 400], { rate: 50 }); triple(b(130));

  /* ---- 間奏（131–139） ---- */
  sky(b(131), 80, 14, { life: 24, up: 13 }); unseen(b(134), 40);

  /* ---- 橋段（139–158）：滿月與謎一樣的天空，心跳加速，改寫迴圈 ---- */
  unseen(b(139), 120, 16); moon(b(141), 355, 82);
  heartbeat(b(147), 170); heartbeat(b(148.5), 170); heartbeat(b(149.5), 170);
  loop(b(150), b(156), 355, 130);
  for (let i = 0; i < 6; i++) tail(b(155) + i * BAR / 2, (i - 2.5) * 100);

  /* ---- 最後副歌（158–178）：再牽一次手，去看光，也去看影 ---- */
  opening(b(158)); sky(b(158), 130, 14, { life: 20, up: 20 }); duo(b(159), 330, 260, 96);
  tower(b(160), b(.75), b(8)); duo(b(163), 300, 280, 100); starmine(b(164), b(170), 1); duo(b(166), 240, 300, 104); hive(b(166), b(170), [-400, 400], { rate: 55 });
  unseen(b(168), 60); bridge(b(168), b(2.5), 6.5); phoenix(b(172));
  finale(LANTERN.final); // 正三尺玉與尼加拉瀑布

  /* ---- 尾奏（178–195）：天燈、湯圓團圓、祝福，兩盞燈一起飛向沒看過的星星 ---- */
  sky(b(179), 190, 8, { life: 17, up: 14, i: .8 }); dumplings(b(180), [-390, -320, 320, 390], { H: 150 }); unseen(b(187), 90, 5);
}
