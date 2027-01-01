// 節日排程。所有時刻一律為台灣標準時間（UTC+8，無夏令時間）。
import { showOf } from './show.js';
const H8 = 8 * 3600e3, DAY = 864e5;
export const taipei = (y, m, d, h = 0, mi = 0) => Date.UTC(y, m - 1, d, h, mi) - H8;

const STEMS = '甲乙丙丁戊己庚辛壬癸', BRANCHES = '子丑寅卯辰巳午未申酉戌亥', ZODIAC = '鼠牛虎兔龍蛇馬羊猴雞狗豬';
export const ganzhi = y => `${STEMS[(y - 4) % 10]}${BRANCHES[(y - 4) % 12]}${ZODIAC[(y - 4) % 12]}年`;

// 農曆日期用固定表：瀏覽器內建曆法在朔接近午夜時會差一天（例如 2027、2030 年初一）。
// 依序為 初一、七夕、中秋 的 [月, 日]，其中 2027、2028、2030、2033、2034 年已與香港天文台曆表核對。2036 年後請補上新年份。
const LUNAR = {
  2027: [[2, 6], [8, 8], [9, 15]], 2028: [[1, 26], [8, 26], [10, 3]], 2029: [[2, 13], [8, 16], [9, 22]],
  2030: [[2, 3], [8, 5], [9, 12]], 2031: [[1, 23], [8, 24], [10, 1]], 2032: [[2, 11], [8, 12], [9, 19]],
  2033: [[1, 31], [8, 1], [9, 8]], 2034: [[2, 19], [8, 20], [9, 27]], 2035: [[2, 8], [8, 10], [9, 16]],
  2036: [[1, 28], [8, 28], [10, 4]],
};
const lunar = (i, h, plus = 0) => y => LUNAR[y] ? taipei(y, ...LUNAR[y][i], h) + plus * DAY : null;

export const FESTIVALS = [
  { id: 'newyear', name: '跨年', palette: 'newyear', at: y => taipei(y, 1, 1), title: y => `${y} 跨年煙火`, big: y => String(y), sub: y => `${ganzhi(y)}，新年快樂`, note: y => `${ganzhi(y - 1)}告別，${ganzhi(y)}啟航` },
  { id: 'spring', name: '農曆新年', palette: 'spring', at: lunar(0, 0), title: y => `${ganzhi(y)}新春煙火`, big: () => '恭賀新禧', sub: y => ganzhi(y), note: () => '正月初一零時，朱紅與金' },
  { id: 'lantern', name: '元宵節', palette: 'lantern', at: lunar(0, 20, 14), title: () => '元宵節煙火', big: () => '元宵快樂', sub: () => '正月十五', note: () => '正月十五，燈火橙與桃紅' },
  { id: 'peace', name: '和平紀念日', palette: 'peace', memorial: true, at: y => taipei(y, 2, 28, 20), title: () => '二二八和平紀念日追思煙火', big: () => '和平紀念日', sub: () => '二月二十八日', note: () => '二月二十八日，素白追思' },
  { id: 'qixi', name: '七夕', palette: 'qixi', at: lunar(1, 20), title: () => '七夕煙火', big: () => '七夕快樂', sub: () => '七月初七', note: () => '七月初七，粉紫與冰藍' },
  { id: 'moon', name: '中秋節', palette: 'moon', at: lunar(2, 20), title: () => '中秋節煙火', big: () => '中秋快樂', sub: () => '八月十五', note: () => '八月十五，月白與金' },
  { id: 'national', name: '國慶日', palette: 'national', at: y => taipei(y, 10, 10, 20), title: () => '國慶煙火', big: () => '國慶快樂', sub: () => '十月十日', note: () => '紅、藍與銀白' },
  { id: 'xmas', name: '聖誕節', palette: 'xmas', at: y => taipei(y, 12, 25, 20), title: () => '聖誕煙火', big: () => '聖誕快樂', sub: () => '十二月二十五日', note: () => '翠綠、鍶紅與銀' },
];

const tail = f => { const s = showOf(f.id); return (s.duration - s.zero) * 1e3; }; // 零點之後還會演多久

// 追思日當天（台灣時間）整天維持素白，包含該場結束後的等待畫面
export const mourning = now => FESTIVALS.some(f => { if (!f.memorial) return false; const at = f.at(new Date(now + H8).getUTCFullYear()); return Math.floor((now + H8) / DAY) === Math.floor((at + H8) / DAY); });

// 開站以來已經播完的場次，新的在前，供回放選單使用
export function aired(now) {
  const list = [];
  for (let y = 2027; y <= new Date(now + H8).getUTCFullYear(); y++) for (const f of FESTIVALS) { const at = f.at(y); if (at !== null && at + tail(f) <= now) list.push({ f, y, at }); }
  return list.sort((a, b) => b.at - a.at);
}

// 從 now 起，每個節日最近的一場（節目進行中的也算）
export function upcoming(now) {
  const y0 = new Date(now + H8).getUTCFullYear(), list = [];
  for (const f of FESTIVALS) for (const y of [y0, y0 + 1]) {
    const at = f.at(y);
    if (at !== null && at + tail(f) > now) { list.push({ f, y, at }); break; }
  }
  return list.sort((a, b) => a.at - b.at);
}
