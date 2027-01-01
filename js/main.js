import { Engine } from './engine.js';
import { Sound } from './audio.js';
import { Music, TRACKS } from './music.js';
import { clock, sync } from './clock.js';
import { FESTIVALS, aired, mourning, upcoming } from './festivals.js';
import { Drones } from './drones.js';
import { IDLE_LEN, PALETTES, buildIdle, buildProgram, camera, fade, showOf, trailer } from './show.js';

const $ = id => document.getElementById(id), stage = $('stage');
const query = new URLSearchParams(location.search), isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let engine;
try { engine = new Engine($('sky')); }
catch (e) { console.error(e); $('fail').hidden = false; $('fail').textContent = '這個瀏覽器沒有開啟 WebGL 2，煙火無法顯示。請改用最新版的 Chrome、Edge、Safari 或 Firefox，或在設定中開啟硬體加速。'; }

const drones = new Drones(), sound = new Sound(), music = new Music($('yt')), programs = {};
function program(id) {
  if (!programs[id]) { const p = buildProgram(PALETTES[id]); programs[id] = { p, gpu: engine?.load(p) }; }
  return programs[id];
}
const idle = engine?.load(buildIdle(PALETTES.newyear)), whiteIdle = engine?.load(buildIdle(PALETTES.peace));

/* ---------- 狀態：wait 倒數、live 準時施放、rehearse 加速預告、replay 完整回放選單裡選的一場 ---------- */
let mode = 'wait', next = upcoming(clock.now()), item = next[0], picked = null;
let pos = 0, clip = 0, cut = null, playing = false, prev = performance.now(), lastMove = 0;
const wind = 2, smoke = 1;

let run; // 目前場次的零點、全長、歌曲
function setRun(it) {
  const s = showOf(it.f.id); if (s === run) return; run = s;
  const T = TRACKS[s.track]; music.use(T); sound.show = s; $('seek').max = Math.floor(s.duration) - 1;
  for (const a of document.querySelectorAll('.song')) { a.href = T.url; a.textContent = T.title; }
}
const pad = n => String(n).padStart(2, '0');
const showing = () => mode === 'rehearse' || mode === 'replay' ? picked : item;
const setText = (el, s) => { if (el.textContent !== s) el.textContent = s; };

const hush = () => { sound.reset(); music.stop(); };
function setMode(m) {
  mode = m; hush(); setRun(showing());
  stage.classList.toggle('playing', m !== 'wait');
  showPlay();
  menu(false);
  $('replay').hidden = m === 'live' || m === 'rehearse';
  $('pause').hidden = $('seek').hidden = m !== 'replay';
  $('replay').classList.toggle('active', m === 'replay');
  $('replay').setAttribute('aria-label', m === 'replay' ? 'Stop replay' : 'Replay');
  $('play').classList.toggle('active', m === 'rehearse');
  $('play').setAttribute('aria-label', m === 'rehearse' ? 'Stop preview' : 'Preview');
  if (m !== 'rehearse') cut = null;
  if (m === 'wait') { pos = 0; playing = false; }
}
// 沒有預告片段的場次不開放預演：輪到它倒數時，收起預演按鈕
function showPlay() { $('play').hidden = mode === 'live' || mode === 'replay' || (mode === 'wait' && !showOf(item.f.id).trailer); }
function preview(it) { if (!showOf(it.f.id).trailer) return; picked = it; clip = 0; cut = trailer(0, showOf(it.f.id).trailer); pos = cut.pos; playing = true; lastMove = performance.now(); setMode('rehearse'); }
function replay(show) { picked = show; pos = 0; lastMove = performance.now(); setMode('replay'); setPlaying(true); }
const day = at => { const d = new Date(at + 288e5); return `${d.getUTCFullYear()}/${d.getUTCMonth() + 1}/${d.getUTCDate()}`; };
function menu(open) { // 回放選單：列出播過的每一場
  const el = $('shows'), had = el.contains(document.activeElement);
  if (open) el.replaceChildren(...aired(clock.now()).filter(s => showOf(s.f.id).trailer || clock.synced || clock.simulated).map(s => { // 不開放預演的場次，回放要等校時完成，避免裝置時鐘撥快就先看到
    const b = document.createElement('button'), name = document.createElement('span'), date = document.createElement('time');
    b.type = 'button';
    name.textContent = s.f.title(s.y); date.textContent = day(s.at); b.append(name, date);
    b.onclick = () => { replay(s); $('replay').focus({ preventScroll: true }); }; return b;
  }));
  el.classList.toggle('open', open); el.inert = !open; $('replay').setAttribute('aria-expanded', open);
  if (open) el.firstElementChild?.focus({ preventScroll: true }); else if (had) $('replay').focus({ preventScroll: true });
}
function setPlaying(on) {
  playing = on; if (!on) hush();
  $('pause').classList.toggle('active', on); $('pause').setAttribute('aria-label', on ? 'Pause' : 'Play');
}
function drawSeek() {
  const s = Math.floor(pos), el = $('seek'); if (+el.value === s && el.dataset.v) return;
  el.dataset.v = 1; el.value = s; el.style.setProperty('--at', `${pos / run.duration * 100}%`); el.setAttribute('aria-valuetext', `${Math.floor(s / 60)}:${pad(s % 60)}`);
}

/* ---------- 操作 ---------- */
// 瀏覽器要等使用者點過頁面才准播放聲音：第一次點擊或按鍵就開啟
async function unlock() {
  if (sound.on) return;
  music.enable();
  try { await sound.enable(); } catch { sound.on = false; }
}
addEventListener('click', unlock); addEventListener('keydown', unlock);
$('play').onclick = () => { mode === 'wait' ? preview(item) : setMode('wait'); };
$('replay').onclick = () => { mode === 'replay' ? setMode('wait') : menu(!$('shows').classList.contains('open')); };
addEventListener('pointerdown', e => { if (!e.target.closest('#shows, #replay')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
$('pause').onclick = () => setPlaying(!playing);
$('seek').oninput = e => { pos = +e.target.value; hush(); delete e.target.dataset.v; drawSeek(); }; // hush 之後，下一個畫格會讓歌曲從新位置接上
$('full').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen?.().catch(() => {}); };
if (!stage.requestFullscreen) $('full').hidden = true;
document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; $('full').classList.toggle('active', on); $('full').setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen'); });
for (const ev of ['pointermove', 'pointerdown', 'keydown']) addEventListener(ev, () => { lastMove = performance.now(); }, { passive: true });
addEventListener('resize', () => engine?.resize());

/* ---------- 倒數：天上是無人機點陣，#count 留給螢幕報讀軟體；沒有 WebGL 時才顯示 ---------- */
$('count').classList.toggle('sr', !!engine);
let label = '';
function drawWait(now) {
  const left = Math.max(0, Math.ceil((item.at - now) / 1000)), d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), m = Math.floor(left % 3600 / 60), s = left % 60;
  const el = $('count'); el.classList.toggle('days', d > 0);
  const html = d ? `${d}<small>天</small>${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}:${pad(s)}`;
  label = `${d ? d + '天 ' : ''}${pad(h)}:${pad(m)}:${pad(s)}`;
  if (el.dataset.v !== html) { el.dataset.v = html; el.innerHTML = html; document.title = `${d ? d + ' 天 ' : ''}${pad(h)}:${pad(m)}:${pad(s)}，${item.f.title(item.y)}`; }
}

/* ---------- 主迴圈 ---------- */
let shown = 1, lamp = 1, visible = true, wake = null;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);

function step(ts) {
  const real = (ts - prev) / 1000, dt = Math.min(.25, real); prev = ts;
  const now = clock.now(); let R = showOf(item.f.id), t = (now - item.at) / 1000 + R.zero; // 本場節目的秒數
  if (t >= R.duration) { next = upcoming(now); item = next[0]; R = showOf(item.f.id); t = (now - item.at) / 1000 + R.zero; if (mode === 'live') setMode('wait'); }
  setRun(showing()); showPlay();
  const solemn = mode === 'wait' ? mourning(now) : !!showing().f.memorial; // 素白：追思日當天的等待畫面，以及追思場本身
  stage.classList.toggle('memorial', solemn);
  if (t >= 0 && mode !== 'live') setMode('live');
  if (mode === 'live') pos = t;
  else if (mode === 'rehearse' && playing) { clip += dt; const c = trailer(clip, run.trailer); if (!c) setMode('wait'); else { if (c.i !== cut.i) sound.reset(); cut = c; pos = c.pos; } }
  else if (mode === 'replay') { if (playing) pos += real; if (pos >= run.duration) setMode('wait'); else drawSeek(); } // 用實際經過時間，分頁在背景時才不會落後歌曲
  if (mode === 'wait') drawWait(now);
  else {
    const k = Math.ceil(run.zero - pos - .001); label = mode !== 'rehearse' && !showing().f.memorial && k >= 1 ? k > 10 ? `00:${pad(Math.floor(k / 60))}:${pad(k % 60)}` : String(k) : '';
    if (mode !== 'rehearse') { const title = label || showing().f.title(showing().y); if (document.title !== title) document.title = title; }
  }
  stage.classList.toggle('quiet', mode !== 'wait' && (mode === 'live' || playing) && ts - lastMove > 2600);
  const running = mode === 'live' || playing;
  stage.classList.toggle('music', sound.on && music.ready && running);
  sound.withScore = mode !== 'rehearse' && !run.noScore && !music.ready && music.state !== 'loading'; // YouTube 載不到時才用合成配樂
  if (running) { sound.update(program(showing().f.palette).p, pos, cut?.rate); if (sound.on) music.update(cut ? music.track.preview + clip : pos, ts); } else music.stop();
  if (engine && visible) {
    const o = { wind, smoke, calm: calm.matches, time: ts / 1000, mono: solemn };
    shown = Math.min(1, shown + dt / 2); lamp += ((mode === 'wait' ? 1 : .3) - lamp) * Math.min(1, dt * 1.5);
    const fest = mode !== 'wait' && showing().f.id, last = fest === 'newyear', cam = camera(mode === 'wait' ? 0 : pos, last, run.final), view = engine.view(cam);
    o.drones = last && pos > run.zero + 5 ? drones.final(pos, view) : (fest === 'spring' || fest === 'lantern') && pos > run.zero + 5 ? drones.greet(pos, view, fest) : drones.count(label, ts / 1000, view, o);
    if (mode === 'wait') engine.render(calm.matches ? null : solemn ? whiteIdle : idle, (now / 1000) % IDLE_LEN, { ...o, cam, lamp, fade: shown, gain: Math.min(1, Math.max(0, (-t - 1) / 6)) * .8 });
    else { const f = fade(pos, run.duration) * (cut?.dip ?? 1); engine.render(program(showing().f.palette).gpu, pos, { ...o, cam, lamp, fade: f }); shown = f; }
  }
}
// 裝置跟不上時逐級降低繪圖解析度，維持流暢
let slow = 0, seen = 0, lastTs = 0;
function pace(ts) {
  const d = ts - lastTs; lastTs = ts;
  if (!engine || !visible || d > 250) { slow = seen = 0; return; }
  seen++; if (d > 26) slow++;
  if (seen < 90) return;
  if (slow > 45 && (engine.quality ?? 1) > .5) { engine.quality = (engine.quality ?? 1) * .82; engine.resize(); }
  slow = seen = 0;
}
function loop(ts) { pace(ts); step(ts); requestAnimationFrame(loop); }
// 分頁在背景時 rAF 會停；用計時器維持狀態、標題與聲音
setInterval(() => { if (document.hidden) step(performance.now()); }, 500);
setInterval(async () => { // 開演前後 10 分鐘內與回放時避免螢幕休眠
  const near = Math.abs(item.at - clock.now()) < 6e5 || (mode === 'replay' && playing);
  try { if (near && !wake && !document.hidden && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.onrelease = () => { wake = null; }; } else if (!near && wake) wake.release(); } catch { wake = null; }
}, 5000);

async function resync() { await sync(); if (mode !== 'rehearse') { const n = upcoming(clock.now()); if (n[0].at !== item.at) { next = n; item = n[0]; } } }
setRun(item);
requestAnimationFrame(loop); resync(); setInterval(resync, 6e5);
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else if (Date.now() - hiddenAt > 6e4) resync(); });

// 僅限本機開發：?show=newyear&t=50 停在某一秒
const want = isLocal && FESTIVALS.find(f => f.id === query.get('show'));
if (want) { picked = next.find(n => n.f === want); pos = Math.min(showOf(want.id).duration, Math.max(0, +query.get('t') || 0)); setMode('rehearse'); }
