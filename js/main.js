import { Engine } from './engine.js';
import { Sound } from './audio.js';
import { clock, sync } from './clock.js';
import { FESTIVALS, upcoming, taipei } from './festivals.js';
import { ACTS, CUES, DURATION, IDLE_CUES, IDLE_LEN, PALETTES, ZERO, buildProgram, css } from './show.js';

const $ = id => document.getElementById(id), stage = $('stage'), H8 = 8 * 3600e3;
const query = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const first = p => Array.isArray(p[0]) ? p[0] : p;

let engine;
try { engine = new Engine($('sky')); }
catch (e) { console.error(e); $('fail').hidden = false; $('fail').textContent = '這個瀏覽器沒有開啟 WebGL 2，煙火無法顯示。請改用最新版的 Chrome、Edge、Safari 或 Firefox，或在設定中開啟硬體加速。'; }

const sound = new Sound(), programs = {};
function program(id) {
  if (!programs[id]) { const p = buildProgram(PALETTES[id]); programs[id] = { p, gpu: engine?.load(p) }; }
  return programs[id];
}
const idle = (() => { const p = buildProgram(PALETTES.newyear, IDLE_CUES, IDLE_LEN); return engine?.load(p); })();

/* ---------- 狀態：wait 倒數、live 準時施放、rehearse 預演 ---------- */
let mode = 'wait', next = upcoming(clock.now()), item = next[0], picked = null;
let pos = 0, playing = false, prev = performance.now(), wind = 2, smoke = 1, lastMove = 0, lastTen = null, soundAsked = false;

const pad = n => String(n).padStart(2, '0');
const parts = ms => { const d = new Date(ms + H8); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: '日一二三四五六'[d.getUTCDay()], h: d.getUTCHours(), i: d.getUTCMinutes(), s: d.getUTCSeconds() }; };
const stamp = ms => { const p = parts(ms); return `${p.y} 年 ${p.m} 月 ${p.d} 日（${p.w}）${pad(p.h)}:${pad(p.i)}`; };
const showing = () => mode === 'rehearse' ? picked : item;
const setText = (el, s) => { if (el.textContent !== s) el.textContent = s; };

function setMode(m) {
  mode = m; sound.reset(); lastTen = null;
  stage.classList.toggle('playing', m !== 'wait');
  $('back').hidden = m !== 'rehearse';
  $('seek').disabled = m === 'live';
  $('play').hidden = m === 'live';
  if (m === 'wait') { setText($('play'), '預演這場煙火'); pos = 0; $('zero').classList.remove('show'); $('ten').classList.remove('beat'); drawTrack(); }
}
function rehearse(it, at = 0, run = true) {
  picked = it; pos = at; playing = run; lastMove = performance.now(); setMode('rehearse'); setText($('play'), run ? '暫停' : '繼續'); drawTrack();
  if (!soundAsked && run) toggleSound(true);
}
async function toggleSound(on) {
  soundAsked = true;
  try { on ? await sound.enable() : sound.disable(); } catch { sound.on = false; }
  $('sound').setAttribute('aria-pressed', sound.on); setText($('sound'), sound.on ? '關閉聲音' : '開啟聲音');
}

/* ---------- 時間軸：斜線起點是點火、終點是爆點 ---------- */
const TH = 78, GROUND = 74, y = h => GROUND - h / 270 * 66;
function drawTrack() {
  const pal = PALETTES[showing().f.palette], svg = $('lifts');
  svg.setAttribute('viewBox', `0 0 600 ${TH}`);
  let s = `<path d="M0 ${GROUND}H600" stroke="#7d659f" vector-effect="non-scaling-stroke"/>`;
  for (const c of CUES) {
    const col = css(first(pal[c.color]));
    if (c.times) for (const t of c.times) s += `<path d="M${t * 10} ${GROUND}V${y(c.h)}" stroke="${col}" stroke-width="2" opacity=".85" vector-effect="non-scaling-stroke"/>`;
    else {
      s += `<path d="M${c.cue * 10} ${GROUND}Q${(c.cue + (c.peak - c.cue) * .45) * 10} ${y(c.h)} ${c.peak * 10} ${y(c.h)}" fill="none" stroke="${col}" stroke-width="1.5" opacity=".8" vector-effect="non-scaling-stroke"/>`;
      s += `<path d="M${c.peak * 10} ${y(c.h)}h.01" stroke="${col}" stroke-width="${3 + c.size}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
    }
  }
  svg.innerHTML = s;
}
$('acts').innerHTML = ACTS.map(a => `<li style="flex:0 0 ${(a.to - a.from) / .6}%">${a.name}</li>`).join('');

/* ---------- 節日清單與時序表 ---------- */
function drawList() {
  const now = clock.now(), today = Math.floor((now + H8) / 864e5);
  $('list').innerHTML = next.map((n, i) => {
    const p = parts(n.at), days = Math.floor((n.at + H8) / 864e5) - today, pal = PALETTES[n.f.palette];
    const dots = [pal.zero, pal.hero, pal.crown].map(q => `<i style="background:${css(first(q))}"></i>`).join('');
    return `<li><b>${p.y}.${pad(p.m)}.${pad(p.d)}<small>${pad(p.h)}:${pad(p.i)}</small></b><span class="n">${n.f.name}</span><span class="d">${dots}${n.f.note(n.y)}，${days < 1 ? '今天' : `還有 ${days} 天`}</span><button type="button" data-i="${i}" aria-label="預演${n.f.name}煙火">預演</button></li>`;
  }).join('');
}
$('list').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || mode === 'live') return;
  rehearse(next[b.dataset.i]); scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
});
const sec = t => `00:${t.toFixed(1).padStart(4, '0')}`;
$('rows').innerHTML = CUES.map((c, i) => {
  const last = c.times?.at(-1), n = c.times ? c.times.length : c.angles.length;
  return `<tr><td>${CUES[i - 1]?.act === c.act ? '' : ACTS[c.act].name}</td><td class="t">${sec(c.cue)}${last ? `–${sec(last)}` : ''}</td><td class="t">${last ? '即時' : sec(c.peak)}</td><td><i style="background:${css(first(PALETTES.newyear[c.color]))}"></i>${c.size ? c.size + ' 吋' : ''}${c.name}</td><td>${n} 發</td><td>${c.where}</td><td>${c.h} m</td></tr>`;
}).join('');

/* ---------- 操作 ---------- */
$('play').onclick = () => {
  if (mode === 'wait') return rehearse(item);
  if (pos >= DURATION) pos = 0;
  playing = !playing; sound.reset(); setText($('play'), playing ? '暫停' : '繼續');
};
$('back').onclick = () => { setMode('wait'); };
$('sound').onclick = () => toggleSound(!sound.on);
$('full').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen?.().catch(() => {}); };
if (!stage.requestFullscreen) $('full').hidden = true;
$('seek').oninput = e => { if (mode === 'live') return; const v = +e.target.value; if (mode === 'wait') rehearse(item, v, false); pos = v; sound.reset(); };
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
  setText($('when'), `${stamp(item.at)} 準時施放`);
}
function drawSync() {
  const o = clock.offset(), a = Math.abs(o) / 1000;
  $('sync').textContent = clock.simulated ? '測試模式：目前使用網址指定的模擬時間'
    : !clock.synced ? '無法連線校時，暫用這台裝置的時鐘'
    : a < .5 ? '已校正台灣標準時間，與這台裝置的時鐘一致' : `已校正台灣標準時間，這台裝置的時鐘${o < 0 ? '快' : '慢'}了 ${a.toFixed(1)} 秒`;
}

/* ---------- 主迴圈 ---------- */
let visible = true, wake = null;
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
    const it = showing(), k = Math.ceil(ZERO - pos), ten = pos < ZERO && k >= 1 && k <= 10 ? k : null;
    if (ten !== lastTen) { lastTen = ten; const el = $('ten'); el.classList.remove('beat'); if (ten) { el.textContent = ten; void el.offsetWidth; el.classList.add('beat'); } if (mode === 'live') document.title = ten ? String(ten) : it.f.title(it.y); }
    const big = it.f.big(it.y);
    setText($('zeroBig'), big); $('zeroBig').className = /^\d+$/.test(big) ? '' : 'word'; setText($('zeroSub'), it.f.sub(it.y));
    $('zero').classList.toggle('show', pos >= ZERO && pos < ZERO + 3.4);
  }
  stage.classList.toggle('quiet', mode !== 'wait' && (mode === 'live' || playing) && ts - lastMove > 2600);
  $('head').style.left = `${pos / DURATION * 100}%`; $('head').hidden = mode === 'wait';
  if (document.activeElement !== $('seek') || playing) $('seek').value = pos;
  [...$('acts').children].forEach((li, i) => li.classList.toggle('on', mode !== 'wait' && pos >= ACTS[i].from && pos < ACTS[i].to));
  const c = parts(now); setText($('clock'), `${pad(c.h)}:${pad(c.i)}:${pad(c.s)}`);

  const running = mode === 'live' || (mode === 'rehearse' && playing);
  if (running) sound.update(program(showing().f.palette).p, pos);
  if (engine && visible) {
    const o = { wind, smoke, calm: calm.matches, time: ts / 1000 };
    if (mode === 'wait') engine.render(calm.matches ? null : idle, (now / 1000) % IDLE_LEN, { ...o, gain: Math.min(1, Math.max(0, (-t - 1) / 6)) * .8 });
    else engine.render(program(showing().f.palette).gpu, pos, o);
  }
}
function loop(ts) { step(ts); requestAnimationFrame(loop); }
// 分頁在背景時 rAF 會停；用計時器維持狀態、標題與聲音
setInterval(() => { if (document.hidden) step(performance.now()); }, 500);
setInterval(async () => { // 開演前後 10 分鐘內避免螢幕休眠
  const near = Math.abs(item.at - clock.now()) < 6e5;
  try { if (near && !wake && !document.hidden && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.onrelease = () => { wake = null; }; } else if (!near && wake) wake.release(); } catch { wake = null; }
}, 5000);

async function resync() { await sync(); drawSync(); if (mode !== 'rehearse') { const n = upcoming(clock.now()); if (n[0].at !== item.at) { next = n; item = n[0]; drawTrack(); } } drawList(); }
drawTrack(); drawList(); if (clock.simulated) drawSync();
requestAnimationFrame(loop); resync(); setInterval(resync, 6e5);
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else if (Date.now() - hiddenAt > 6e4) resync(); });
setTimeout(() => program(item.f.palette), 1200); // 預先建好粒子，開演時不卡頓

// 直接連到某場預演的某一秒：?show=newyear&t=50
const want = FESTIVALS.find(f => f.id === query.get('show'));
if (want) { soundAsked = true; rehearse(next.find(n => n.f === want), Math.min(DURATION, Math.max(0, +query.get('t') || 0)), !query.has('t')); soundAsked = false; }
