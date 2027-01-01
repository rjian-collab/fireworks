// 無人機燈光：倒數點陣，以及跨年場最後一段的祝福字樣。距離單位為公尺，與煙火共用同一個鏡頭。
import { FINAL } from './show.js';
import { GREET, ramHead } from './spring.js';
import { GREET_LANTERN } from './lantern.js';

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

const ICE = [.62, .84, 1], GOLD = [1, .60, .20], SNOW = [1, .93, .80];

const ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * k * (k * (6 * k - 15) + 10); };
const hash = n => { const s = Math.sin(n * 78.233) * 43758.5453; return s - Math.floor(s); };

/* ---------- 祝福字樣：寬螢幕一行，窄螢幕折行 ---------- */
const WISH = [['Happy 2027，Wish every thing going well in this year!'], ['Happy 2027，', 'Wish every thing going well in this year!'], ['Happy 2027，', 'Wish every thing', 'going well in', 'this year!']];
const WISH_AT = FINAL - 7.5, END = 283;

const LUCK = [1, .40, .10], LUCK2 = [1, .22, .06];
const HAPPY = [`
...#........##.
.#######..##...
..#...#...#....
...#.#....#....
########..#....
...#......#####
...#......#..#.
.#######..#..#.
...#......#..#.
..###.....#..#.
.#.#.#....#..#.
#..#..#..#...#.
...#.....#...#.
...#....#....#.`, `
.......#.......
.#############.
.......#.......
..###########..
.......#.......
###############
....#.....#....
...#.......#...
..###########..
##.#.......#.##
...#########...
...#.......#...
...#.......#...
...#########...`, `
...#.....#.....
...#.....#.....
...#..#######..
.#.##....#..#..
.#.#.#...#..#..
.#.#.#...#..#..
#..#.....#..#..
...#.##########
...#.....#.....
...#....#.#....
...#....#.#....
...#...#...#...
...#..#.....#..
...#.#.......##`, `
..#....#....#..
.#....#....#...
#.#.#####.#.#..
.#..#...#..#...
#.#.#####.#.#..
###.#...#.###..
..#.#####...#..
.......#.......
###############
......###......
.....#.#.#.....
....#..#..#....
..##...#...##..
##.....#.....##`].map(g => g.trim().split('\n'));

// 元宵場的「元宵快樂」：「快樂」沿用上面的字形
const LANTERN_WISH = [...[`
...............
..###########..
...............
...............
###############
....#...#......
....#...#......
....#...#......
....#...#......
...#....#.....#
...#....#.....#
..#.....#.....#
.#......#....#.
#........####..`, `
.......#.......
.......#.......
###############
#.............#
#..#...#...#..#
....#..#..#....
.......#.......
...#########...
...#.......#...
...#########...
...#.......#...
...#########...
...#.......#...
...#.....###...`].map(g => g.trim().split('\n')), ...HAPPY.slice(2)];
// 第二行「有你燈月才圓」
const LANTERN_LINE = [`
......#.......
......#.......
##############
.....#........
....#.........
...########...
..#.#.....#...
.#..#######...
#...#.....#...
....#.....#...
....#######...
....#.....#...
....#...#.#...
....#....#....`, `
...#...#......
...#...#......
...#..#.......
..#...########
..#..#.......#
.##..#...#..#.
#.#.#....#....
..#...#..#.#..
..#...#..#..#.
..#..#...#..#.
..#..#...#...#
..#.#....#...#
..#....#.#....
..#.....#.....`, `
..#..#####..#.
..#.....#.##..
..#..##.#.#..#
..#.#..#...##.
#.##...#...#..
#.#...#####.#.
#.#..#.......#
..#.#.######..
..#...#....#..
..#...######..
.#.#..........
.#..#..#...#..
#...#...#.#...
#....#########`, `
...#######
...#.....#
...#.....#
...#######
...#.....#
...#.....#
...#.....#
...#######
...#.....#
..#......#
..#......#
.#.....#.#
#.......#.`, `
.......#....
.......#....
.......#....
############
......##....
.....#.#....
.....#.#....
....#..#....
...#...#....
..#....#....
##.....#....
.......#....
.....#.#....
......#.....`, `
############
#..#....#..#
#..######..#
#..........#
#.########.#
#.#......#.#
#.########.#
#.#......#.#
#.########.#
#.#......#.#
#.########.#
#..#....#..#
#.#......#.#
############`].map(g => g.trim().split('\n'));
const RAM = ramHead(.075);
// 每一行：[字形, 高度, 字距倍率]
const GREETINGS = {
  spring: { lines: [[HAPPY, 305, 1]], at: GREET, upper: LUCK, lower: LUCK2 },
  lantern: { lines: [[LANTERN_WISH, 360, 1], [LANTERN_LINE, 238, .62]], at: GREET_LANTERN, upper: [1, .48, .14], lower: [1, .20, .24] },
};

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

  // 春節與元宵場尾奏：夜空正中的祝福
  greet(t, v, id = 'spring') {
    this.n = 0; this.units = []; this.text = null;
    const { lines, at: [from, to], upper, lower } = GREETINGS[id]; if (t < from || t > to) return this;
    const base = Math.min(8.6, v.half * 1.8 / 66), dim = Math.min(1, (to - t) / 3);
    let i = 0;
    lines.forEach(([glyphs, height, scale], l) => {
      const pitch = base * scale, mid = ((glyphs.length - 1) * 17 + 14) / 2;
      glyphs.forEach((g, n) => g.forEach((row, y) => [...row].forEach((ch, x) => {
        if (ch !== '#') return; i++;
        const q = (t - from - l * 2.6 - n * .9 * scale - hash(i) * 1.6) / 3.2, k = ease(q); if (q <= 0) return;
        const X = (n * 17 + x - mid) * pitch, Y = height + (7 - y) * pitch, s = Math.sin(t * 1.1 + i * 2.4) * .5;
        const glow = .8 + .2 * Math.sin(t * 1.6 - (n * 17 + x) * .12); // 光從左往右緩緩流過
        this.put(X * (1.3 - .3 * k), 3 + (Y - 3) * k + s, 0, pitch * 1.02, y < 14 * glow - 4 ? upper : lower, .95 * glow * (.2 + .8 * k) * Math.min(1, q * 5) * dim);
      })));
    });
    if (id === 'spring') RAM.forEach(([u, v], j) => { // 字的上方：羊年的公羊頭
      const q = (t - from - 3.4 - hash(j) * 1.6) / 3.2, k = ease(q); if (q <= 0) return;
      const R = 7.6 * base, X = u * R, Y = 305 + 14.2 * base + v * R;
      this.put(X * (1.3 - .3 * k), 3 + (Y - 3) * k, 0, base * .74, LUCK, .85 * (.2 + .8 * k) * Math.min(1, q * 5) * dim);
    });
    return this;
  }

  // 跨年場尾聲，位置只由節目秒數決定
  final(t, v) {
    this.n = 0; this.units = []; this.text = null;
    if (t < WISH_AT || t > END) return this;
    const css = innerWidth, mode = css >= 940 ? 0 : css >= 700 ? 1 : 2, rows = WISH[mode], portrait = mode === 2 && v.sky > 700;
    const cols = Math.max(...rows.map(columns)), front = 70, near = (v.dist - front) / v.dist; // 字在煙火前方 70 公尺
    const pitch = Math.min(portrait ? 9 : 5.4, v.half * near * 1.86 / cols), gap = 12.5 * pitch, block = gap * (rows.length - 1) + 9 * pitch;
    const top = portrait ? 570 + block : block + 14; let i = 0;
    rows.forEach((s, r) => { for (const [x, y] of line(s, top - r * gap, pitch)) {
      i++; const q = (t - WISH_AT - (x / (cols * pitch) + .5) * 1.8 - r * .5 - hash(i) * .5) / 2.6, k = ease(q); if (q <= 0) continue;
      this.put(x * (1.25 - .25 * k), 3 + (y - 3) * k, front, pitch * 1.25, SNOW, .85 * (.2 + .8 * k) * Math.min(1, q * 5));
    } });
    return this;
  }
}
