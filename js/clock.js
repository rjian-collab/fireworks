// 標準時間校正：網站伺服器回應的 Date 標頭只精確到秒，
// 但在不同相位取樣多次、取區間交集，就能把誤差縮到約 0.1 秒。
let offset = 0;
export const clock = { synced: false, error: null, simulated: false, now: () => Date.now() + offset };

const sim = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('now'); // 僅限本機測試
if (sim && !isNaN(Date.parse(sim))) { offset = Date.parse(sim) - Date.now(); clock.simulated = true; }

const wait = ms => new Promise(r => setTimeout(r, ms));
export async function sync() {
  if (clock.simulated) return;
  let lo = -Infinity, hi = Infinity, got = 0;
  for (let i = 0; i < 9; i++) {
    try {
      const s = Date.now();
      const r = await fetch(`${location.pathname}?clock=${s}${i}`, { method: 'HEAD', cache: 'no-store' });
      const e = Date.now(), d = Date.parse(r.headers.get('date'));
      if (!isNaN(d)) {
        const a = Math.max(lo, d - e), b = Math.min(hi, d + 1000 - s);
        if (a <= b) { lo = a; hi = b; } else { lo = d - e; hi = d + 1000 - s; }
        got++;
      }
    } catch { /* 離線時沿用上一次結果 */ }
    await wait(117);
  }
  if (got) { offset = (lo + hi) / 2; clock.synced = true; clock.error = (hi - lo) / 2; }
}
clock.offset = () => offset;
