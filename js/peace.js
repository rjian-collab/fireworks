// 二二八和平紀念日：素白的追思煙火，配とた「オリーブ」。
// 只用白與銀白；不放型彩、鞭炮、爆裂音、點滅閃光與無人機文字。畫面另以單色呈現（main.js 的 memorial）。
// 段落起點（秒）是依一般抒情曲結構推估的，尚未對著音源聽校；聽過後只要改這裡，整段編排會跟著移動。
const AT = { intro: 0, verse1: 17, pre1: 47, chorus1: 63, verse2: 97, chorus2: 135, bridge: 171, chorus3: 205, outro: 241 };
// final 設在全長之後：鏡頭整場不動
export const PEACE = { zero: AT.chorus1, duration: 274, final: 1e4 };
// 預告：只取安靜的段落，避開各段副歌與尾聲
export const PEACE_TRAILER = [[7, 31, 4], [97, 121, 4], [171, 195, 4]];

const WHITE = [1, .98, .96], SILVER = [.84, .91, 1], PEARL = [.92, .95, 1];

function hands({ R, jitter, star, add, say, ball, flash, puffs, lift }) {
  // 升空的單顆白星
  const rise = (t, x, H, T, i = .4) => lift(x, x, H, t, T, { c: SILVER, i, trail: 1.2, w: .8, thump: .2 });
  // 白菊：t 是開花時刻
  const bloom = (t, x, H, r, o = {}) => {
    const p = [x, H, 0]; rise(t - 5, x, H, 5, o.rise);
    flash(p, t, PEARL, r * .25, .25);
    ball(p, t, { n: Math.round(r * 2.4), R: r, life: o.life ?? 5, c: WHITE, c2: SILVER, tc: 2, i: o.i ?? .75, trail: .7, N: 24, vt: 10, size: 2.1, ragged: .03 });
    ball(p, t, { n: Math.round(r * .7), R: r * .45, life: (o.life ?? 5) * .8, c: PEARL, i: .7, trail: .25, N: 8, vt: 9, size: 2 });
    puffs(p, t, 3, r * .45, 28, .16); say(t, 'boom', x, o.gain ?? .22);
  };
  // 銀柳：緩緩垂落
  const willow = (t, x, H, r, o = {}) => {
    const p = [x, H, 0]; rise(t - 6, x, H, 6, .35);
    ball(p, t, { n: Math.round(r * 1.7), R: r, life: o.life ?? 7, c: SILVER, c2: PEARL, tc: 3, i: .45, trail: 2.8, N: 56, k: 1.9, vt: 24, droop: .25, decay: 1.9, size: 2.2, ragged: .18, spread: .05 });
    puffs(p, t, 4, r * .45, 32, .16); say(t, 'boom', x, o.gain ?? .18);
  };
  return { rise, bloom, willow };
}

export function arrange(k) {
  const { R, jitter, star, add } = k, { rise, bloom, willow } = hands(k);

  // 橄欖枝：一道微彎的枝，兩側的葉，停在夜空中緩緩淡去
  const branch = (t, y) => {
    const stars = [], K = 2.2, o = [0, y, 0];
    const put = (x, yy, s) => stars.push(star({ p: o, t, v: [x * K, (yy - y) * K, 0], k: K, vt: 3.5, c: WHITE, c2: SILVER, tc: 3, i: .8, trail: .15, size: 2.3, decay: 1.6, life: 8 * (1 + jitter(.05)), ...s }));
    const stem = u => [-210 + 420 * u, y - 50 + 100 * u + 34 * Math.sin(Math.PI * u)];
    for (let i = 0; i <= 90; i++) put(...stem(i / 90), { i: .6, size: 1.9 });
    for (let n = 0; n < 12; n++) {
      const u = .08 + n * .078, [x0, y0] = stem(u), side = n % 2 ? 1 : -1, a = .24 + side * .78, len = 66 - 16 * u;
      for (let j = 0; j < 22; j++) { const e = j / 22 * 6.283, q = .5 - .5 * Math.cos(e), w = .2 * Math.sin(e); put(x0 + len * (q * Math.cos(a) - w * Math.sin(a)), y0 + len * (q * Math.sin(a) + w * Math.cos(a))); }
    }
    add(stars, 7, t, t + 9);
  };
  // 水面升起的微光
  const seeds = (t, T, n) => {
    const stars = [];
    for (let i = 0; i < n; i++) stars.push(star({ p: [jitter(380), 4 + R() * 12, jitter(30)], v: [jitter(4), 12 + R() * 22, 0], t: t + R() * T, life: 5 + R() * 4, k: .18, vt: 0, c: R() < .5 ? WHITE : SILVER, i: .55, trail: .5, size: 1.7, decay: 1.5 }));
    add(stars, 6, t, t + T + 10);
  };

  /* 前奏：一點一點升起的光 */
  rise(AT.intro + 3, 0, 150, 6, .45); bloom(AT.intro + 12, -30, 170, 38, { life: 4 });

  /* 主歌一：兩朵並肩，之後只剩一朵開；另一道光升上去，沒有再開 */
  const v1 = AT.verse1;
  for (const dt of [3, 12]) { bloom(v1 + dt, -95, 240, 66); bloom(v1 + dt, 95, 240, 66); }
  bloom(v1 + 21, -95, 240, 66); rise(v1 + 17, 95, 240, 5, .3);
  rise(v1 + 23.5, 95, 240, 5, .22);

  /* 導歌：光沿著河面慢慢聚集 */
  for (let i = 0; i < 6; i++) rise(AT.pre1 + i * 2.2, (i % 2 ? 1 : -1) * (330 - i * 45), 130 + i * 12, 4.5, .35);

  /* 副歌一：大朵白菊在兩側展開，中央一直空著 */
  const c1 = AT.chorus1;
  bloom(c1, -190, 300, 120, { life: 6 }); bloom(c1 + .4, 190, 300, 120, { life: 6 });
  willow(c1 + 8, -300, 320, 105); willow(c1 + 9, 300, 320, 105);
  bloom(c1 + 16, -140, 260, 80); bloom(c1 + 18, 140, 260, 80);
  willow(c1 + 25, -230, 340, 125); willow(c1 + 26.5, 230, 340, 125);

  /* 主歌二：一朵接一朵，從一岸走到另一岸 */
  for (let i = 0; i < 7; i++) bloom(AT.verse2 + 4 + i * 4.8, -330 + i * 110, 210 + 30 * Math.sin(i * 1.1), 58, { life: 5.8 });

  /* 副歌二：銀柳垂落，光久久不散 */
  const c2 = AT.chorus2;
  willow(c2, -210, 340, 130, { life: 8 }); willow(c2 + .5, 210, 340, 130, { life: 8 });
  bloom(c2 + 7, -330, 250, 84); bloom(c2 + 10, 330, 250, 84); bloom(c2 + 13, -110, 300, 92);
  willow(c2 + 19, 130, 360, 125, { life: 8 }); willow(c2 + 25, -260, 320, 105); willow(c2 + 28, 260, 320, 105);

  /* 橋段：幾乎靜下來，只有一朵小花與水面的微光 */
  const br = AT.bridge;
  seeds(br + 2, 20, 90); bloom(br + 10, 0, 180, 44, { life: 5, gain: .12 }); rise(br + 22, 0, 260, 5, .3);

  /* 副歌三：空著的中央亮起來 */
  const c3 = AT.chorus3;
  bloom(c3, 0, 320, 150, { life: 7, gain: .3 });
  willow(c3 + 7, -300, 310, 110); willow(c3 + 7.5, 300, 310, 110);
  bloom(c3 + 13, -170, 270, 88); bloom(c3 + 14.5, 170, 270, 88);
  willow(c3 + 21, 0, 360, 150, { life: 8.5 });
  bloom(c3 + 28, -260, 250, 78); bloom(c3 + 29.5, 260, 250, 78);

  /* 尾奏：橄欖枝，水面升起新的光，最後一顆小星 */
  const o = AT.outro;
  seeds(o, 18, 220); rise(o + 4, 0, 290, 5, .3); branch(o + 9, 290);
  bloom(o + 24, 0, 190, 34, { life: 5, gain: .1 });
}

// 等待期間偶爾升空的白色單發，30 秒循環
export function arrangeIdle(k) {
  const { bloom } = hands(k);
  bloom(8, 170, 270, 78, { life: 5.5 }); bloom(22, 330, 210, 54, { life: 4.5 });
}
