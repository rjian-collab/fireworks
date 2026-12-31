// 無人機燈光：倒數點陣，以及跨年場最後一段的台灣與祝福字樣。距離單位為公尺，與煙火共用同一個鏡頭。
import { FINAL } from './show.js';

/* ---------- 點陣字：每列一個字串，# 為亮點；小寫字的下伸部放在第 8、9 列 ---------- */
const F = {
  0: '.###.|#...#|#...#|#...#|#...#|#...#|.###.', 1: '..#..|.##..|..#..|..#..|..#..|..#..|.###.', 2: '.###.|#...#|....#|...#.|..#..|.#...|#####',
  3: '#####|...#.|..#..|...#.|....#|#...#|.###.', 4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.', 5: '#####|#....|####.|....#|....#|#...#|.###.',
  6: '..##.|.#...|#....|####.|#...#|#...#|.###.', 7: '#####|....#|...#.|..#..|.#...|.#...|.#...', 8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.', 9: '.###.|#...#|#...#|.####|....#|...#.|.##..',
  ':': '.|.|#|.|#|.|.', '天': '#######|...#...|...#...|#######|..#.#..|.#...#.|#.....#', ' ': '...', '!': '#|#|#|#|#|.|#', '，': '.....|.....|.....|.....|.....|.#...|.#...|#....',
  H: '#...#|#...#|#...#|#####|#...#|#...#|#...#', W: '#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#',
  a: '.....|.....|.###.|....#|.####|#...#|.####', e: '.....|.....|.###.|#...#|#####|#....|.###.', g: '.....|.....|.####|#...#|#...#|#...#|.####|....#|.###.',
  h: '#....|#....|#.##.|##..#|#...#|#...#|#...#', i: '.#.|...|##.|.#.|.#.|.#.|###', l: '##.|.#.|.#.|.#.|.#.|.#.|###', n: '.....|.....|#.##.|##..#|#...#|#...#|#...#',
  o: '.....|.....|.###.|#...#|#...#|#...#|.###.', p: '.....|.....|####.|#...#|#...#|#...#|####.|#....|#....', r: '.....|.....|#.##.|##..#|#....|#....|#....',
  s: '.....|.....|.####|#....|.###.|....#|####.', t: '.#..|.#..|####|.#..|.#..|.#.#|..#.', v: '.....|.....|#...#|#...#|#...#|.#.#.|..#..', w: '.....|.....|#...#|#...#|#.#.#|#.#.#|.#.#.', y: '.....|.....|#...#|#...#|#...#|#...#|.####|....#|.###.',
};
const glyph = c => (F[c] ?? F[' ']).split('|');
const columns = s => [...s].reduce((n, c) => n + glyph(c)[0].length + 1, -1);
// 一行字 → 置中的點；y 為大寫字頂端
function line(s, y, pitch) {
  const out = []; let x = -(columns(s) - 1) / 2;
  for (const c of s) { const g = glyph(c); g.forEach((row, r) => [...row].forEach((v, k) => { if (v === '#') out.push([(x + k) * pitch, y - r * pitch, 0]); })); x += g[0].length + 1; }
  return out;
}

/* ---------- 台灣：海岸線取自 Natural Earth（公眾領域），經緯度 ---------- */
const COAST = [121.91,24.95,121.82,24.85,121.81,24.78,121.81,24.64,121.88,24.6,121.84,24.59,121.86,24.55,121.83,24.52,121.84,24.48,121.78,24.43,121.76,24.33,121.77,24.31,121.66,24.19,121.61,24.08,121.63,24.01,121.52,23.66,121.46,23.34,121.41,23.25,121.4,23.15,121.35,23.08,121.3,22.96,121.19,22.84,121.18,22.78,121.03,22.66,120.95,22.53,120.88,22.35,120.88,22.06,120.84,21.99,120.84,21.9,120.77,21.96,120.74,21.97,120.73,21.93,120.7,21.95,120.68,22.02,120.7,22.11,120.62,22.3,120.51,22.42,120.38,22.48,120.29,22.58,120.25,22.64,120.25,22.71,120.2,22.79,120.2,22.84,120.14,22.98,120.11,23.05,120.06,23.08,120.06,23.15,120.09,23.18,120.12,23.29,120.13,23.36,120.13,23.45,120.13,23.54,120.14,23.64,120.19,23.77,120.29,23.91,120.35,24.04,120.41,24.1,120.42,24.15,120.49,24.23,120.56,24.39,120.65,24.48,120.7,24.61,120.78,24.67,120.82,24.69,120.91,24.82,120.93,24.88,121.03,25.03,121.18,25.1,121.33,25.13,121.38,25.16,121.44,25.14,121.4,25.19,121.46,25.26,121.54,25.29,121.6,25.27,121.68,25.2,121.7,25.16,121.91,25.11,121.92,25.02,122.01,25,121.91,24.95];
const ISLES = [119.57,23.57,119.62,23.57,119.65,23.6,119.57,23.53,119.49,23.61,119.48,23.58,119.57,23.65, 119.51,23.37, 120.37,22.34, 121.48,22.64,121.49,22.67, 121.52,22.07,121.56,22.03]; // 澎湖、七美、小琉球、綠島、蘭嶼
const RIDGE = [[121.6, 24.72, .55], [121.4, 24.45, .85], [121.23, 24.38, 1], [121.3, 24.1, .95], [121.1, 23.72, .9], [120.98, 23.47, 1], [121.05, 23.2, .9], [120.9, 22.95, .75], [120.78, 22.63, .7], [120.8, 22.3, .3]];
const KX = Math.cos(23.6 * Math.PI / 180), LAT = 23.6, LON = 120.98, SPAN = 3.4; // 台灣本島南北約 3.4 度
function height(x, y) { // 中央山脈的約略起伏，0 至 1
  let h = 0;
  for (let i = 1; i < RIDGE.length; i++) {
    const [ax, ay, ah] = RIDGE[i - 1], [bx, by, bh] = RIDGE[i], dx = (bx - ax) * KX, dy = by - ay;
    const k = Math.min(1, Math.max(0, ((x - ax) * KX * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    const d = Math.hypot((x - ax - (bx - ax) * k) * KX, y - ay - dy * k); h = Math.max(h, (ah + (bh - ah) * k) * Math.exp(-((d / .27) ** 2)));
  }
  return Math.max(h, .3 * Math.exp(-((((x - 121.33) * KX - (y - 23.3) * .36) / .05) ** 2)) * (y > 22.85 && y < 23.9 ? 1 : 0)); // 海岸山脈
}
const inside = (x, y) => { let c = false; for (let i = 0, n = COAST.length, j = n - 2; i < n; j = i, i += 2) { const yi = COAST[i + 1], yj = COAST[j + 1]; if ((yi > y) !== (yj > y) && x < (COAST[j] - COAST[i]) * (y - yi) / (yj - yi) + COAST[i]) c = !c; } return c; };
const ICE = [.62, .84, 1], GOLD = [1, .60, .20], JADE = [.10, .72, .38], SNOW = [1, .93, .80];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// 單位座標：本島高度 = 1、中心在原點
const TAIWAN = (() => {
  const pts = [], put = (x, y, h, c, i) => pts.push({ x: (x - LON) * KX / SPAN, y: (y - LAT) / SPAN, z: h * .13, c, i });
  const step = .052; let carry = 0;
  for (let i = 2; i < COAST.length; i += 2) {
    const [ax, ay, bx, by] = [COAST[i - 2], COAST[i - 1], COAST[i], COAST[i + 1]], L = Math.hypot((bx - ax) * KX, by - ay);
    for (; carry < L; carry += step) { const k = carry / L; put(ax + (bx - ax) * k, ay + (by - ay) * k, 0, GOLD, 1.25); } carry -= L;
  }
  const g = .068; let row = 0;
  for (let y = 21.95; y < 25.3; y += g * .866, row++) for (let x = 120 + (row % 2) * g / 2 / KX; x < 122.1; x += g / KX) if (inside(x, y)) { const h = height(x, y); put(x, y, h, h < .5 ? mix(JADE, ICE, h * .7) : mix(mix(JADE, ICE, .35), SNOW, Math.min(1, (h - .5) * 2.4)), .42 + h * .6); }
  for (let i = 0; i < ISLES.length; i += 2) put(ISLES[i], ISLES[i + 1], 0, GOLD, 1.25);
  return pts;
})();

const ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * k * (k * (6 * k - 15) + 10); };
const hash = n => { const s = Math.sin(n * 78.233) * 43758.5453; return s - Math.floor(s); };

/* ---------- 祝福字樣：寬螢幕一行，窄螢幕折行 ---------- */
const WISH = [['Happy 2027，Wish every thing going well in this year!'], ['Happy 2027，', 'Wish every thing going well in this year!'], ['Happy 2027，', 'Wish every thing', 'going well in', 'this year!']];
const START = FINAL - 11.4, WISH_AT = FINAL - 6.2, END = 283;

export class Drones {
  constructor() { this.buf = new Float32Array(8 * 4096); this.n = 0; this.units = []; this.text = null; }
  put(x, y, z, size, c, i) { if (i <= .002 || this.n >= 4096) return; this.buf.set([x, y, z, size, c[0], c[1], c[2], i], this.n++ * 8); }

  // 倒數。text 變更時，每架飛往最近的空位；多的熄燈，不足的由鄰近位置補上
  count(text, ts, v, o = {}) {
    this.n = 0;
    const big = text.length < 3, cols = columns(text), pitch = Math.min(big ? 22 : 15.5, v.half * 1.84 / cols), top = big ? 478 : 492, key = `${text}|${pitch.toFixed(2)}`;
    if (key !== this.text) {
      const goal = text ? line(text, top, pitch) : [], live = this.units.filter(u => !u.off), used = new Set();
      const at = u => { const k = ease((ts - u.t) / u.T); return u.a.map((s, i) => s + (u.b[i] - s) * k); };
      const now = live.map(at), fresh = !live.length && !this.text, left = [], next = [];
      goal.forEach(g => { const j = live.findIndex((u, i) => !used.has(i) && Math.hypot(u.b[0] - g[0], u.b[1] - g[1]) < .5); if (j < 0) left.push(g); else { used.add(j); next.push(live[j]); } });
      for (const g of left) {
        let j = -1, best = 1e9; now.forEach((p, i) => { const d = Math.hypot(p[0] - g[0], p[1] - g[1]); if (!used.has(i) && d < best) { best = d; j = i; } });
        if (j >= 0) { used.add(j); next.push({ a: now[j], b: g, t: ts, T: o.calm ? .01 : Math.min(.55, .24 + best / 900), i0: 1 }); }
        else if (fresh) next.push({ a: [g[0] * 1.5, 4, 0], b: g, t: ts + hash(g[0] + g[1]) * .7, T: o.calm ? .01 : 2.4, i0: 0 }); // 從河岸起飛
        else { let q = g, b2 = 1e9; for (const p of now) { const d = Math.hypot(p[0] - g[0], p[1] - g[1]); if (d < b2) { b2 = d; q = p; } } next.push({ a: b2 < 120 ? q : g, b: g, t: ts, T: o.calm ? .01 : .45, i0: 0 }); }
      }
      live.forEach((u, i) => { if (!used.has(i)) { // 零點：全數向外散開；平時：原地熄燈
        const p = now[i], out = text ? p : [p[0] * 3.2 + (hash(i) - .5) * 260, p[1] + 60 + hash(i + 9) * 130, 0]; next.push({ a: p, b: out, t: ts, T: text ? .3 : 1.5, i0: 1, off: true }); } });
      this.units = next; this.text = key;
    }
    this.units = this.units.filter(u => !u.off || ts - u.t < u.T);
    const c = big ? GOLD : ICE;
    this.units.forEach((u, i) => {
      const r = (ts - u.t) / u.T, k = ease(r), hover = Math.sin(ts * 1.3 + i * 2.4) * .5, lit = u.off ? 1 - Math.min(1, r) : u.i0 + (1 - u.i0) * Math.min(1, Math.max(0, r * 1.6));
      this.put(u.a[0] + (u.b[0] - u.a[0]) * k, u.a[1] + (u.b[1] - u.a[1]) * k + hover, 0, pitch * .92, c, (big ? .95 : .72) * lit);
    });
    return this;
  }

  // 跨年場尾聲，位置只由節目秒數決定
  final(t, v) {
    this.n = 0; this.units = []; this.text = null;
    if (t < START || t > END) return this;
    const css = innerWidth, mode = css >= 940 ? 0 : css >= 700 ? 1 : 2, rows = WISH[mode], portrait = mode === 2 && v.sky > 700;
    const cols = Math.max(...rows.map(columns)), front = 70, near = (v.dist - front) / v.dist; // 字在台灣前方 70 公尺
    const pitch = Math.min(portrait ? 9 : 5.4, v.half * near * 1.86 / cols), gap = 12.5 * pitch, block = gap * (rows.length - 1) + 9 * pitch;
    const H = portrait ? 400 : Math.min(395, v.sky * .93 - block - 60), base = portrait ? 90 : block + 52, cy = base + H * .5;
    const a = Math.sin((t - FINAL) * .42) * .5, ca = Math.cos(a), sa = Math.sin(a), dot = H / 370 * 7.4;
    TAIWAN.forEach((q, i) => {
      const r = (t - START - hash(i) * 1.6 - (q.y + .5) * 1.8) / 4.2, k = ease(r); if (r <= 0) return;
      const x = (q.x * ca + q.z * sa) * H, z = (q.z * ca - q.x * sa) * H, y = cy + q.y * H + Math.sin(t * 1.1 + i) * .35, gx = q.x * H * 3 + (hash(i + 5) - .5) * 60;
      const glow = 1 + .35 * Math.sin(t * 1.7 - q.y * 9);
      this.put(gx + (x - gx) * k, 5 + (y - 5) * k, z * k, dot, k < .8 ? mix(ICE, q.c, k / .8) : q.c, q.i * .62 * glow * (.25 + .75 * k) * Math.min(1, r * 6));
    });
    const top = portrait ? base + H + 60 + block : block + 14; let i = 0;
    rows.forEach((s, r) => { for (const [x, y] of line(s, top - r * gap, pitch)) {
      i++; const q = (t - WISH_AT - (x / (cols * pitch) + .5) * 1.8 - r * .5 - hash(i) * .5) / 2.6, k = ease(q); if (q <= 0) continue;
      this.put(x * (1.25 - .25 * k), 3 + (y - 3) * k, front, pitch * 1.25, SNOW, .85 * (.2 + .8 * k) * Math.min(1, q * 5));
    } });
    return this;
  }
}
