import { Engine } from './engine.js';
import { Sound } from './audio.js';
import { Music, TRACK } from './music.js';
import { clock, sync } from './clock.js';
import { FESTIVALS, upcoming, taipei } from './festivals.js';
import { ACTS, DURATION, IDLE_LEN, PALETTES, ZERO, buildIdle, buildProgram, camera, css, fade, swatches } from './show.js';

const $ = id => document.getElementById(id), stage = $('stage'), H8 = 8 * 3600e3;
const query = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let engine;
try { engine = new Engine($('sky')); }
catch (e) { console.error(e); $('fail').hidden = false; $('fail').textContent = '這個瀏覽器沒有開啟 WebGL 2，煙火無法顯示。請改用最新版的 Chrome、Edge、Safari 或 Firefox，或在設定中開啟硬體加速。'; }

const sound = new Sound(), music = new Music($('yt')), programs = {};
function program(id) {
  if (!programs[id]) { const p = buildProgram(PALETTES[id]); programs[id] = { p, gpu: engine?.load(p) }; }
  return programs[id];
}
const idle = engine?.load(buildIdle(PALETTES.newyear));

/* ---------- 狀態：wait 倒數、live 準時施放、rehearse 預演 ---------- */
let mode = 'wait', next = upcoming(clock.now()), item = next[0], picked = null;
let pos = 0, playing = false, prev = performance.now(), wind = 2, smoke = 1, lastMove = 0, lastTen = null, soundAsked = false;

const pad = n => String(n).padStart(2, '0');
const parts = ms => { const d = new Date(ms + H8); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: '日一二三四五六'[d.getUTCDay()], h: d.getUTCHours(), i: d.getUTCMinutes(), s: d.getUTCSeconds() }; };
const stamp = ms => { const p = parts(ms); return `${p.y} 年 ${p.m} 月 ${p.d} 日（${p.w}）${pad(p.h)}:${pad(p.i)}`; };
const showing = () => mode === 'rehearse' ? picked : item;
const setText = (el, s) => { if (el.textContent !== s) el.textContent = s; };

const hush = () => { sound.reset(); music.stop(); };
function setMode(m) {
  mode = m; hush(); lastTen = null;
  stage.classList.toggle('playing', m !== 'wait');
  $('back').hidden = m !== 'rehearse';
  $('seek').disabled = m === 'live';
  $('play').hidden = m === 'live';
  if (m === 'wait') { setText($('play'), '預演這場煙火'); pos = 0; $('zero').classList.remove('show'); $('ten').classList.remove('beat', 'soft'); drawTrack(); }
}
function rehearse(it, at = 0, run = true) {
  picked = it; pos = at; playing = run; lastMove = performance.now(); setMode('rehearse'); setText($('play'), run ? '暫停' : '繼續'); drawTrack();
  if (!soundAsked && run) toggleSound(true);
}
async function toggleSound(on) {
  soundAsked = true;
  if (on) music.enable(); else music.stop();
  try { on ? await sound.enable() : sound.disable(); } catch { sound.on = false; }
  $('sound').setAttribute('aria-pressed', sound.on); setText($('sound'), sound.on ? '關閉聲音' : '開啟聲音');
}

/* ---------- 時間軸：斜線起點是點火、終點是爆點 ---------- */
const TH = 78, GROUND = 74, y = h => GROUND - 66 * Math.sqrt(h / 600);
function drawTrack() {
  const { cues } = program(showing().f.palette).p, svg = $('lifts'), X = 600 / DURATION;
  svg.setAttribute('viewBox', `0 0 600 ${TH}`);
  let s = `<path d="M0 ${GROUND}H600" stroke="#5b6480" vector-effect="non-scaling-stroke"/>`;
  for (const c of cues) {
    const col = css(c.color), line = (d, w, o) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
    if (c.peak) s += line(`M${c.cue * X} ${GROUND}Q${(c.cue + (c.peak - c.cue) * .4) * X} ${y(c.h)} ${c.peak * X} ${y(c.h)}`, 1.2, .7) + line(`M${c.peak * X} ${y(c.h)}h.01`, 3 + c.h / 60, 1);
    else if (c.h > 60) s += line(`M${c.cue * X} ${GROUND - 6}H${c.to * X}`, 5, .55);
    else for (let t = c.cue, d = c.qty === '10 發' ? 1 : c.cue < 20 ? 5 : 2.5; t <= c.to + .01; t += d) s += line(`M${t * X} ${GROUND}V${y(c.h)}`, 1.5, .7);
  }
  svg.innerHTML = s;
}
$('acts').innerHTML = ACTS.map(a => `<li${a.short ? ' class="short"' : ''} style="flex:0 0 ${(a.to - a.from) / DURATION * 100}%">${a.name}</li>`).join('');
$('seek').max = DURATION;

/* ---------- 節日清單與時序表 ---------- */
function drawList() {
  const now = clock.now(), today = Math.floor((now + H8) / 864e5);
  $('list').innerHTML = next.map((n, i) => {
    const p = parts(n.at), days = Math.floor((n.at + H8) / 864e5) - today, pal = PALETTES[n.f.palette];
    const dots = swatches(pal).map(q => `<i style="background:${css(q)}"></i>`).join('');
    return `<li><b>${p.y}.${pad(p.m)}.${pad(p.d)}<small>${pad(p.h)}:${pad(p.i)}</small></b><span class="n">${n.f.name}</span><span class="d">${dots}${n.f.note(n.y)}，${days < 1 ? '今天' : `還有 ${days} 天`}</span><button type="button" data-i="${i}" aria-label="預演${n.f.name}煙火">預演</button></li>`;
  }).join('');
}
$('list').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || mode === 'live') return;
  rehearse(next[b.dataset.i]); scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
});
const sec = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
function drawRows() {
  let last;
  $('rows').innerHTML = program('newyear').p.cues.map(c => {
    const act = ACTS.findLast(a => (c.peak ?? c.cue) >= a.from - .01), head = act === last ? '' : act.name; last = act;
    return `<tr><td>${head}</td><td class="t">${sec(c.cue)}</td><td class="t">${c.peak ? sec(c.peak) : `至 ${sec(c.to)}`}</td><td><i style="background:${css(c.color)}"></i>${c.name}</td><td>${c.qty}</td><td>${c.where}</td><td>${c.h} m</td></tr>`;
  }).join('');
}

/* ---------- 操作 ---------- */
$('play').onclick = () => {
  if (mode === 'wait') return rehearse(item);
  if (pos >= DURATION) pos = 0;
  playing = !playing; hush(); setText($('play'), playing ? '暫停' : '繼續');
};
$('back').onclick = () => { setMode('wait'); };
$('sound').onclick = () => toggleSound(!sound.on);
$('full').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen?.().catch(() => {}); };
if (!stage.requestFullscreen) $('full').hidden = true;
$('seek').oninput = e => { if (mode === 'live') return; const v = +e.target.value; if (mode === 'wait') rehearse(item, v, false); pos = v; hush(); };
$('wind').oninput = e => { wind = +e.target.value; $('windOut').textContent = `${wind.toFixed(1)} m/s`; };
$('smoke').oninput = e => { smoke = +e.target.value; $('smokeOut').textContent = smoke === 0 ? '無' : smoke < .7 ? '薄' : smoke < 1.4 ? '中' : '濃'; };
for (const ev of ['pointermove', 'pointerdown', 'keydown']) addEventListener(ev, () => { lastMove = performance.now(); }, { passive: true });
addEventListener('resize', () => engine?.resize());

/* ---------- 倒數文字 ---------- */
function drawWait(now) {
  const left = Math.max(0, Math.ceil((item.at - now) / 1000)), d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), m = Math.floor(left % 3600 / 60), s = left % 60;
  const el = $('count'); el.classList.toggle('days', d > 0);
  const html = d ? `${d}<small>天</small>${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}:${pad(s)}`;
  if (el.dataset.v !== html) { el.dataset.v = html; el.innerHTML = html; document.title = `${d ? d + ' 天 ' : ''}${pad(h)}:${pad(m)}:${pad(s)}，${item.f.title(item.y)}`; }
  setText($('title'), `距離${/^\d/.test(item.f.title(item.y)) ? ' ' : ''}${item.f.title(item.y)}`);
  const o = parts(item.at - ZERO * 1000); setText($('when'), `${stamp(item.at)} 準時綻放，${pad(o.h)}:${pad(o.i)}:${pad(o.s)} 開演`);
}
function drawSync() {
  const o = clock.offset(), a = Math.abs(o) / 1000;
  $('sync').textContent = clock.simulated ? '測試模式：目前使用網址指定的模擬時間'
    : !clock.synced ? '無法連線校時，暫用這台裝置的時鐘'
    : a < .5 ? '已校正台灣標準時間，與這台裝置的時鐘一致' : `已校正台灣標準時間，這台裝置的時鐘${o < 0 ? '快' : '慢'}了 ${a.toFixed(1)} 秒`;
}

/* ---------- 主迴圈 ---------- */
let shown = 1, lamp = 1, visible = true, wake = null;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);

function step(ts) {
  const dt = Math.min(.25, (ts - prev) / 1000); prev = ts;
  const now = clock.now(); let t = (now - item.at) / 1000 + ZERO; // 本場節目的秒數
  if (t >= DURATION) { next = upcoming(now); item = next[0]; drawList(); t = (now - item.at) / 1000 + ZERO; if (mode === 'live') setMode('wait'); else if (mode === 'wait') drawTrack(); }
  if (t >= 0 && mode !== 'live') { setMode('live'); drawTrack(); scrollTo({ top: 0 }); }
  if (mode === 'live') pos = t;
  else if (mode === 'rehearse' && playing) { pos += dt; if (pos >= DURATION) { pos = DURATION; playing = false; setText($('play'), '再放一次'); } }
  if (mode === 'wait') drawWait(now);
  else {
    const it = showing(), k = Math.ceil(ZERO - pos - .001), ten = pos < ZERO && k >= 1 ? k : null;
    if (ten !== lastTen) { lastTen = ten; const el = $('ten'); el.classList.remove('beat'); el.classList.toggle('soft', ten > 10); if (ten > 10) el.textContent = `0${Math.floor(ten / 60)}:${pad(ten % 60)}`; else if (ten) { el.textContent = ten; void el.offsetWidth; el.classList.add('beat'); } if (mode === 'live') document.title = ten ? el.textContent : it.f.title(it.y); }
    const big = it.f.big(it.y);
    setText($('zeroBig'), big); $('zeroBig').className = /^\d+$/.test(big) ? '' : 'word'; setText($('zeroSub'), it.f.sub(it.y));
    $('zero').classList.toggle('show', pos >= ZERO && pos < ZERO + 4.2);
  }
  stage.classList.toggle('quiet', mode !== 'wait' && (mode === 'live' || playing) && ts - lastMove > 2600);
  $('head').style.left = `${pos / DURATION * 100}%`; $('head').hidden = mode === 'wait';
  if (document.activeElement !== $('seek') || playing) $('seek').value = pos;
  [...$('acts').children].forEach((li, i) => li.classList.toggle('on', mode !== 'wait' && pos >= ACTS[i].from && pos < ACTS[i].to));
  const c = parts(now); setText($('clock'), `${pad(c.h)}:${pad(c.i)}:${pad(c.s)}`);

  const running = mode === 'live' || (mode === 'rehearse' && playing);
  stage.classList.toggle('music', sound.on && music.ready && mode !== 'wait');
  sound.withScore = !music.ready && music.state !== 'loading'; // YouTube 載不到時才用合成配樂
  if (running) { sound.update(program(showing().f.palette).p, pos); if (sound.on) music.update(pos, ts); } else music.stop();
  if (engine && visible) {
    const o = { wind, smoke, calm: calm.matches, time: ts / 1000 };
    shown = Math.min(1, shown + dt / 2); lamp += ((mode === 'wait' ? 1 : .3) - lamp) * Math.min(1, dt * 1.5);
    if (mode === 'wait') engine.render(calm.matches ? null : idle, (now / 1000) % IDLE_LEN, { ...o, cam: camera(0), lamp, fade: shown, gain: Math.min(1, Math.max(0, (-t - 1) / 6)) * .8 });
    else { const f = fade(pos); engine.render(program(showing().f.palette).gpu, pos, { ...o, cam: camera(pos), lamp, fade: f }); shown = f; }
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
setInterval(async () => { // 開演前後 10 分鐘內避免螢幕休眠
  const near = Math.abs(item.at - clock.now()) < 6e5;
  try { if (near && !wake && !document.hidden && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.onrelease = () => { wake = null; }; } else if (!near && wake) wake.release(); } catch { wake = null; }
}, 5000);

async function resync() { await sync(); drawSync(); if (mode !== 'rehearse') { const n = upcoming(clock.now()); if (n[0].at !== item.at) { next = n; item = n[0]; drawTrack(); } } drawList(); }
for (const a of document.querySelectorAll('.song')) { a.href = TRACK.url; a.textContent = TRACK.title; }
drawTrack(); drawList(); drawRows(); if (clock.simulated) drawSync();
requestAnimationFrame(loop); resync(); setInterval(resync, 6e5);
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else if (Date.now() - hiddenAt > 6e4) resync(); });

// 直接連到某場預演的某一秒：?show=newyear&t=50
const want = FESTIVALS.find(f => f.id === query.get('show'));
if (want) { soundAsked = true; rehearse(next.find(n => n.f === want), Math.min(DURATION, Math.max(0, +query.get('t') || 0)), !query.has('t')); soundAsked = false; }
