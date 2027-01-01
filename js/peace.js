// 二二八和平紀念日：素白的追思煙火，配とた「オリーブ」。
// 只用白與銀白；不放慶祝型物、鞭炮、爆裂音、點滅閃光與任何文字。畫面另以單色呈現（main.js 的 memorial）。
// 編排依歌曲各段的意象與追思象徵（臺灣百合、橄欖枝）安排。
// 段落起點（秒）是依歌曲段落結構推估的，尚未對著音源聽校；聽過後只要改這裡，整段編排會跟著移動。
const AT = { intro: 0, verse1: 17, pre1: 47, chorus1: 63, verse2: 97, pre2: 119, chorus2: 135, bridge: 171, gather: 205, outro: 241 };
// final 設在全長之後：鏡頭整場不動
export const PEACE = { zero: AT.chorus1, duration: 274, final: 1e4 };
// 本場不開放預演，所以沒有預告片段

const WHITE = [1, .98, .96], SILVER = [.84, .91, 1], PEARL = [.92, .95, 1];
// 型物一律控制在 x ±320 m、y 0–480 m 內，直式手機畫面才裝得下

/* ---- 線稿：回傳一串 [x, y] ---- */
// 平滑曲線（Catmull-Rom），每隔約 gap 公尺取一點
function curve(pts, gap = 5) {
  const out = [], at = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / gap));
    for (let j = 0; j < n; j++) {
      const u = j / n, f = k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
      out.push([f(0), f(1)]);
    }
  }
  out.push(pts.at(-1)); return out;
}
const line = (a, b, gap = 5) => curve([a, b], gap);
const oval = (x, y, rx, ry, tilt = 0, gap = 4) => {
  const n = Math.max(8, Math.round(3.14 * (rx + ry) / gap)), c = Math.cos(tilt), s = Math.sin(tilt);
  return Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, u = rx * Math.cos(a), v = ry * Math.sin(a); return [x + u * c - v * s, y + u * s + v * c]; });
};
const place = (pts, [x, y], s, tilt = 0, flip = 1) => { const c = Math.cos(tilt), q = Math.sin(tilt); return pts.map(([u, v]) => [x + s * (u * flip * c - v * q), y + s * (u * flip * q + v * c)]); };

// 臺灣百合（側面）：喇叭狀花筒、向外翻捲的花瓣、伸出的花蕊、細長的葉。花筒底在原點，花高約 1
function lily(s, at, tilt = 0, stem = .72) {
  const g = 5 / s, petal = [
    [[-.05, 0], [-.08, .3], [-.15, .56], [-.28, .8], [-.45, .92], [-.6, .9], [-.66, .8]],
    [[.05, 0], [.08, .3], [.15, .56], [.28, .8], [.45, .92], [.6, .9], [.66, .8]],
    [[-.66, .8], [-.5, .81], [-.3, .78], [-.25, .92], [-.24, 1.08], [-.14, 1.0], [-.02, .84]],
    [[.66, .8], [.5, .81], [.3, .78], [.25, .92], [.24, 1.08], [.14, 1.0], [.02, .84]],
    [[-.24, 1.08], [-.06, 1.0], [0, .84], [.06, 1.0], [.24, 1.08]],
  ].map(p => curve(p, g)), rib = [[[-.01, .06], [-.07, .42], [-.17, .68], [-.33, .84]], [[.01, .06], [.07, .42], [.17, .68], [.33, .84]]].map(p => curve(p, g * 1.8));
  const stamen = [[-.13, 1.2], [.01, 1.3], [.14, 1.18]].map(e => curve([[0, .5], [e[0] * .5, .9], e], g * 1.6));
  const green = stem ? [
    curve([[0, 0], [.02, -.25], [0, -.5], [-.04, -stem]], g),
    curve([[.01, -.3], [.2, -.22], [.36, -.06], [.46, .12]], g), curve([[.01, -.3], [.22, -.3], [.38, -.14], [.46, .12]], g),
    curve([[-.01, -.48], [-.2, -.42], [-.38, -.3], [-.52, -.12]], g), curve([[-.01, -.48], [-.22, -.52], [-.4, -.36], [-.52, -.12]], g),
  ] : [];
  const put = p => place(p, at, s, tilt);
  return { petal: petal.map(put), rib: rib.map(put), stamen: stamen.map(put), tips: stamen.map(p => put(p).at(-1)), green: green.map(put), heart: put([[0, .55]])[0] };
}

function hands({ jitter, star, add, say, flash, puffs, lift }) {
  // 升空的單顆白星
  const rise = (t, x, H, T, i = .4) => lift(x, x, H, t, T, { c: SILVER, i, trail: 1.2, w: .8, thump: .2 });
  // 定在夜空中的光點；vx, vy 讓整個型物一起緩緩移動
  const dot = (x, y, t, life, o = {}) => star({ p: [x, y, 0], v: [o.vx ?? 0, o.vy ?? 0, 0], t, life, k: .001, vt: 0, wind: 0, trail: 0, c: o.c ?? SILVER, i: o.i ?? .6, size: o.size ?? 2.1 });
  // 一筆一筆畫出線稿：sweep 秒畫完，停到 t + hold 後淡去
  const draw = (t, strokes, hold, o = {}) => {
    const all = strokes.flat(), sweep = o.sweep ?? 2, stars = all.map(([x, y], i) => { const s = t + i / all.length * sweep; return dot(x + (o.vx ?? 0) * (s - t), y + (o.vy ?? 0) * (s - t), s, (t + hold - s) * 1.3, o); });
    add(stars, 1, t, t + hold * 1.35 + 1);
  };
  // 型物花火：從中心打開成形，之後幾乎停住，緩緩淡去
  const open = (t, strokes, [cx, cy], life, o = {}) => {
    const K = 2.4, stars = strokes.flat().map(([x, y]) => star({ p: [cx, cy, 0], t, v: [(x - cx) * K, (y - cy) * K, 0], k: K, vt: o.vt ?? 2, wind: 0, c: o.c ?? WHITE, c2: SILVER, tc: 3, i: o.i ?? .8, trail: o.trail ?? .12, size: o.size ?? 2.3, decay: 1.8, life: life * (1 + jitter(.03)) }));
    add(stars, 7, t, t + life * 1.05 + .5);
  };
  // 一朵百合：升空、打開
  const flower = (t, at, s, o = {}) => {
    const L = lily(s, at, o.tilt ?? 0, o.stem ?? .72), life = o.life ?? 9, c = L.heart, i = o.i ?? .85;
    if (o.launch ?? true) rise(t - 4, c[0], c[1], 4, .3);
    flash([...c, 0], t, PEARL, s * .18, .25);
    open(t, L.petal, c, life, { i, size: 2.4 }); open(t, L.rib, c, life, { c: SILVER, i: i * .4, size: 1.7 });
    open(t + .15, L.stamen, c, life, { c: SILVER, i: i * .6, size: 1.8 }); open(t + .15, [L.tips], c, life, { i: 1.1, size: 5 });
    if (L.green.length) open(t, L.green, c, life, { c: SILVER, i: i * .45, size: 1.9 });
    puffs([...c, 0], t, 2, s * .4, 24, .1); say(t, 'boom', c[0], o.gain ?? .2);
  };
  return { rise, dot, draw, open, flower };
}

export function arrange(k) {
  const { R, jitter, star, add, say, flash } = k, { rise, dot, draw, open, flower } = hands(k);
  // 一顆亮著的星，可移動
  const lamp = (t, [x, y], life, [vx, vy] = [0, 0], i = .9) => add([dot(x, y, t, life, { c: WHITE, i, size: 8, vx, vy }), dot(x, y, t, life, { i: i * .35, size: 20, vx, vy })], 1, t, t + life + .5);
  // 聲波：一圈圈向外擴散的弧
  const voice = (t, [x, y], n = 3, gap = 1.6) => {
    for (let m = 0; m < n; m++) {
      const s = t + m * gap, stars = [];
      for (let i = 0; i < 90; i++) { const a = i / 90 * 6.2832; stars.push(dot(x, y, s, 4.2, { vx: Math.cos(a) * 26, vy: Math.sin(a) * 26, i: .55 - m * .09, size: 1.9 })); }
      add(stars, 1, s, s + 4.6); say(s, 'pop', x, .05);
    }
  };
  // 水流：許多光點朝同一個方向漂
  const current = (t, T, n, y0, y1) => {
    const stars = [];
    for (let i = 0; i < n; i++) {
      const y = y0 + R() * (y1 - y0), x = -420 + R() * 640, s = t + R() * T;
      stars.push(star({ p: [x, y + 9 * Math.sin(x / 55), jitter(30)], v: [18 + R() * 22, jitter(4), 0], t: s, life: 4 + R() * 3, k: .001, vt: 0, wind: 0, c: SILVER, i: .4, trail: .9, size: 1.7, decay: 1.8 }));
    }
    add(stars, 10, t, t + T + 8);
  };
  // 水面升起的微光
  const seeds = (t, T, n) => {
    const stars = [];
    for (let i = 0; i < n; i++) stars.push(star({ p: [jitter(320), 4 + R() * 12, jitter(30)], v: [jitter(4), 12 + R() * 22, 0], t: t + R() * T, life: 5 + R() * 4, k: .18, vt: 0, c: R() < .5 ? WHITE : SILVER, i: .55, trail: .5, size: 1.7, decay: 1.5 }));
    add(stars, 6, t, t + T + 10);
  };

  // 斷了帆的小船
  const boat = (t, x, y, hold, vx) => draw(t, [
    curve([[-78, 20], [-52, -6], [0, -14], [52, -6], [80, 22]]), line([-78, 20], [80, 22]),
    curve([[-2, 22], [4, 96], [6, 128]]), curve([[6, 128], [30, 150], [58, 146]]),
    curve([[10, 116], [40, 84], [66, 40]]), curve([[66, 40], [40, 42], [12, 36]]),
    curve([[12, 36], [24, 56], [13, 66], [34, 82], [10, 94], [10, 116]], 4),
  ].map(p => p.map(([u, v]) => [x + u, y + v])), hold, { sweep: 3, vx, i: .7 });

  // 腳踏車：沿著地面前進（slope 為上坡的斜率）
  const bicycle = (t, x, y, hold, vx, slope = 0) => {
    const a = Math.atan(slope), s = 1, w = 38, rear = [-58, w], front = [58, w], crank = [-6, w], seat = [-24, 92], head = [40, 90];
    const strokes = [rear, front].flatMap(([u, v]) => [oval(u, v, w, w, 0, 5), ...[0, 1, 2, 3, 4, 5].map(j => line([u, v], [u + (w - 4) * Math.cos(j * 1.047 + .3), v + (w - 4) * Math.sin(j * 1.047 + .3)], 9))]);
    strokes.push(line(rear, crank), line(crank, seat), line(seat, rear), line(seat, head), line(crank, head), line(head, front),
      line(seat, [-27, 103]), line([-42, 104], [-14, 104], 4), curve([head, [36, 108], [48, 112], [56, 104]], 4), oval(crank[0], crank[1], 9, 9, 0, 4), line([-16, 27], [4, 49], 4));
    draw(t, strokes.map(p => place(p, [x, y], s, a)), hold, { sweep: 1.2, vx, vy: vx * slope, i: .68, size: 2 });
  };

  // 白鴿：展翅滑翔
  const dove = (t, x, y, s, hold, vx, vy, dir = 1) => {
    const strokes = [
      [[.62, .1], [.5, .22], [.36, .2], [.22, .06], [.02, .06], [-.3, .02], [-.62, .14], [-.98, .18]],
      [[-.98, .18], [-.8, 0], [-.98, -.16], [-.6, -.1], [-.3, -.2], [.08, -.24], [.38, -.1], [.5, .08], [.62, .1], [.74, .06], [.6, .02]],
      [[.2, .04], [.16, .46], [-.08, .82], [-.46, 1.02]],
      [[-.46, 1.02], [-.34, .74], [-.52, .72], [-.36, .52], [-.54, .46], [-.3, .3], [-.44, .22], [-.2, .04]],
    ].map(p => place(curve(p, 5 / s), [x, y], s, 0, dir));
    draw(t, [...strokes, place([[.42, .14]], [x, y], s, 0, dir)], hold, { sweep: .6, vx, vy, i: .75, c: WHITE });
  };

  // 嫩芽：一莖兩葉，從水邊冒出來
  const sprout = (t, x, s) => {
    const leaf = d => [curve([[0, .62], [d * .2, .92], [d * .52, 1], [d * .66, 1.14]], 5 / s), curve([[0, .62], [d * .3, .68], [d * .54, .86], [d * .66, 1.14]], 5 / s)];
    draw(t, [curve([[0, 0], [.04, .34], [0, .62]], 5 / s), ...leaf(1), ...leaf(-1)].map(p => place(p, [x, 45], s)), 12, { sweep: 2.5, i: .7 });
  };

  // 橄欖枝：一道微彎的枝，兩側的葉，停在夜空中緩緩淡去
  const branch = (t, y) => {
    const stars = [], K = 2.2, o = [0, y, 0];
    const put = (x, yy, s) => stars.push(star({ p: o, t, v: [x * K, (yy - y) * K, 0], k: K, vt: 3.5, wind: 0, c: WHITE, c2: SILVER, tc: 3, i: .8, trail: .15, size: 2.3, decay: 1.6, life: 10 * (1 + jitter(.05)), ...s }));
    const stem = u => [-210 + 420 * u, y - 50 + 100 * u + 34 * Math.sin(Math.PI * u)];
    for (let i = 0; i <= 90; i++) put(...stem(i / 90), { i: .6, size: 1.9 });
    for (let n = 0; n < 12; n++) {
      const u = .08 + n * .078, [x0, y0] = stem(u), side = n % 2 ? 1 : -1, a = .24 + side * .78, len = 66 - 16 * u;
      for (let j = 0; j < 22; j++) { const e = j / 22 * 6.283, q = .5 - .5 * Math.cos(e), w = .2 * Math.sin(e); put(x0 + len * (q * Math.cos(a) - w * Math.sin(a)), y0 + len * (q * Math.sin(a) + w * Math.cos(a))); }
      if (n % 4 === 2) for (const [u2, v2] of oval(x0 + 16, y0 - side * 18, 7, 10, .5, 4)) put(u2, v2, { i: .9 });
    }
    add(stars, 7, t, t + 11);
  };

  // 沙灘與赤足腳印，一步一步往前
  const footprints = (t, hold) => {
    const grains = [];
    for (let i = 0; i < 520; i++) { const x = jitter(310); grains.push(dot(x, 42 + 10 * Math.sin(x / 90) + jitter(9), t + R() * 2, hold * 1.3, { i: .3, size: 1.6 })); }
    add(grains, 1, t, t + hold * 1.4 + 3);
    // 右腳輪廓（足弓內凹）與五趾；左腳左右對調
    const sole = curve([[0, -.6], [.2, -.5], [.24, -.2], [.28, .12], [.3, .38], [.12, .48], [-.16, .44], [-.23, .22], [-.06, -.02], [-.1, -.26], [-.2, -.46], [0, -.6]], .07);
    const toes = [[-.16, .68, .095], [.01, .69, .065], [.13, .66, .058], [.23, .61, .052], [.32, .54, .047]].map(([u, v, r]) => oval(u, v, r, r * 1.2, 0, .06));
    for (let n = 0; n < 6; n++) {
      const x = -245 + n * 96, y = 105 + n * 11 + (n % 2 ? 40 : 0), foot = [sole, ...toes].map(p => place(p, [0, 0], 1, 0, n % 2 ? -1 : 1));
      draw(t + 1 + n * 1.2, foot.map(p => place(p, [x, y], 58, -1.45)), hold - 1 - n * 1.2, { sweep: .6, i: .75, size: 2 });
    }
  };

  /* 前奏：默哀。一道光升起，之後只剩水面的微光 */
  rise(AT.intro + 3, 0, 170, 6, .45); lamp(AT.intro + 9, [0, 170], 7, [0, 0], .6); seeds(AT.intro + 4, 10, 40);

  /* 主歌一：抓住一個聲音，在人潮般的水流裡學著游；一艘斷了帆的船；兩道光相望 */
  const v1 = AT.verse1;
  voice(v1, [-150, 250]); current(v1 + 1, 24, 420, 50, 190);
  lamp(v1 + 2, [-150, 250], 9, [5, -8]); lamp(v1 + 4, [-210, 180], 8, [13, 0], .7);
  boat(v1 + 12, -60, 130, 16, 5);
  lamp(v1 + 19, [-170, 345], 10, [6, 0]); lamp(v1 + 20, [170, 345], 9, [-6, 0]);

  /* 導歌：朝那道光奔去，終究遲了一步，話停在半途 */
  const p1 = AT.pre1;
  lamp(p1, [210, 300], 14, [0, 1.5]);
  for (let i = 0; i < 6; i++) { const x = -300 + i * 72, y = 110 + i * 26; lamp(p1 + i * 1.5, [x, y], 2.6, [30, 14], .75); say(p1 + i * 1.5, 'pop', x, .05); }
  voice(p1 + 10, [120, 260], 1);

  /* 副歌一（20:00）：向逝者獻上臺灣百合；之後化為白色樂譜上的永恆 */
  const c1 = AT.chorus1;
  flower(c1, [0, 235], 160, { life: 11, gain: .3 });
  flower(c1 + 2.5, [-220, 170], 100, { life: 9, tilt: .2 }); flower(c1 + 4, [220, 170], 100, { life: 9, tilt: -.2 });
  const st = c1 + 14, LY = i => 235 + i * 30;
  draw(st, [0, 1, 2, 3, 4].map(i => line([-310, LY(i)], [310, LY(i)], 5)), 18, { sweep: 2.5, i: .42, size: 1.8 });
  // 高音譜號
  draw(st + 1, [curve([[-262, 262], [-248, 278], [-268, 292], [-290, 274], [-282, 246], [-252, 236], [-232, 258], [-246, 300], [-276, 332], [-268, 380], [-250, 392], [-242, 360], [-254, 318], [-262, 260], [-256, 210], [-270, 190], [-288, 204]], 4)], 17, { sweep: 2, i: .85, c: WHITE });
  [1, 2, 4, 3, 5, 6, 4, 2].forEach((step, i) => {
    const x = -175 + i * 66, y = 235 + step * 15, t = st + 2.5 + i * 1.5, up = step < 5 ? 1 : -1;
    draw(t, [oval(x, y, 13, 9, .45, 3.5), oval(x, y, 7, 4.5, .45, 3.5), line([x + up * 12, y + up * 3], [x + up * 12, y + up * 74], 4)], st + 18 - t, { sweep: .3, i: .95, c: WHITE, size: 2.4 });
    flash([x, y, 0], t, PEARL, 14, .3); say(t, 'pop', x, .06);
  });

  /* 主歌二：踩著踏板往前，喘息之間，寂寞又追上來 */
  const v2 = AT.verse2;
  bicycle(v2 + 2, -250, 120, 18, 27);
  current(v2 + 2, 16, 150, 60, 105);
  lamp(v2 + 4, [240, 380], 15, [0, 0], .55);

  /* 導歌二：沒能握住的手。兩道光靠近，一道向上離去 */
  const p2 = AT.pre2;
  lamp(p2, [-200, 210], 7, [24, 2]); lamp(p2, [120, 225], 7, [-10, 2]);
  lamp(p2 + 7, [-32, 224], 8, [0, -2], .75); lamp(p2 + 7, [50, 239], 8, [2, 17]);

  /* 副歌二：長長的坡道，盡頭是要找的那道光 */
  const c2 = AT.chorus2;
  const ground = x => 60 + (x + 320) * .38;
  draw(c2, [line([-320, ground(-320)], [250, ground(250)], 5)], 22, { sweep: 3, i: .6 });
  lamp(c2 + 1, [260, 390], 23, [0, 0], 1.1);
  for (let j = 0; j < 12; j++) { const a = j * .5236; draw(c2 + 2, [line([260 + 22 * Math.cos(a), 390 + 22 * Math.sin(a)], [260 + 52 * Math.cos(a), 390 + 52 * Math.sin(a)], 5)], 19, { sweep: .8, i: .5, size: 1.8 }); }
  bicycle(c2 + 3, -245, ground(-245), 18, 22, .38);
  flower(c2 + 24, [-170, 175], 125, { life: 10, tilt: .18 }); flower(c2 + 26, [170, 175], 125, { life: 10, tilt: -.18 });

  /* 橋段：噩夢後沉睡；嫩葉抽芽、飛鳥離巢、螢火微光，是重新開始 */
  const br = AT.bridge;
  seeds(br + 1, 10, 50);
  [-260, -130, 0, 130, 260].forEach((x, i) => sprout(br + 7 + i * 1.1 - (i % 2) * .4, x, i % 2 ? 62 : 82));
  for (let i = 0; i < 9; i++) lamp(br + 12 + i * .7, [jitter(300), 190 + R() * 260], 9, [jitter(3), 1], .45);
  dove(br + 18, -200, 190, 72, 13, 17, 6); dove(br + 19.5, -60, 300, 52, 12, 14, 7); dove(br + 21, 190, 210, 60, 11, -13, 7, -1);
  seeds(br + 20, 12, 170);

  /* 間奏後段：黑白明信片隨風而來；把說不出口的心意一一收攏 */
  const g = AT.gather;
  const card = [line([-190, -120], [190, -120]), line([190, -120], [190, 120]), line([190, 120], [-190, 120]), line([-190, 120], [-190, -120]),
    ...[0, 1, 2].map(i => line([36, -18 - i * 30], [164, -18 - i * 30], 6)), line([12, 92], [12, -96], 6),
    line([112, 38], [168, 38], 4), line([168, 38], [168, 102], 4), line([168, 102], [112, 102], 4), line([112, 102], [112, 38], 4), oval(106, 58, 22, 22, 0, 4)];
  const mini = lily(112, [-92, -12], .1, .62);
  draw(g, [...card, ...mini.petal, ...mini.stamen, mini.tips, ...mini.green].map(p => p.map(([u, v]) => [u - 78 + 0, v + 270])), 17, { sweep: 2.5, vx: 5, i: .68 });
  // 四面八方的光點聚向中央
  const motes = [], gt = g + 18;
  for (let i = 0; i < 700; i++) {
    const a = R() * 6.2832, r = 170 + R() * 170, x = Math.cos(a) * r, y = 300 + Math.sin(a) * r * .72, s = gt + R() * 3, T = gt + 6 - s;
    motes.push(star({ p: [x, y, 0], v: [-x / T * .92, (300 - y) / T * .92, 0], t: s, life: T + .4, k: .001, vt: 0, wind: 0, c: R() < .5 ? WHITE : SILVER, i: .65, trail: .7, size: 1.8, decay: 2 }));
  }
  add(motes, 10, gt, gt + 8);
  flower(gt + 6, [0, 250], 185, { life: 11, launch: false, gain: .35 });
  flower(gt + 9, [-235, 170], 95, { life: 8, tilt: .2, gain: .15 }); flower(gt + 10.5, [235, 170], 95, { life: 8, tilt: -.2, gain: .15 });

  /* 尾奏：重新站在沙灘上，往前走；橄欖枝（和平與重生），最後那個聲音仍在 */
  const o = AT.outro;
  footprints(o, 15);
  branch(o + 12, 300); seeds(o + 10, 12, 120);
  voice(o + 23, [0, 240], 2, 1.8); lamp(o + 23, [0, 240], 8, [0, 1]);
}

// 等待期間偶爾升空的百合，30 秒循環
export function arrangeIdle(k) {
  const { flower } = hands(k);
  flower(8, [170, 215], 125, { life: 7.5, tilt: -.12, gain: .15 }); flower(21, [-170, 190], 105, { life: 7.5, tilt: .15, gain: .15 });
}
