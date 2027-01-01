// 背景音樂：以 YouTube 官方嵌入播放器串流，不下載、不轉存音檔。
// 注意：YouTube 的 API 條款要求播放器可見且不小於 200 × 200 像素；目前畫面以 CSS 隱藏（見 style.css 的 .video）。
// start：節目第 0 秒對應到影片的第幾秒；preview：預告從第幾秒播（主歌，不含副歌）；end：全長，最後 5 秒淡出
export const TRACKS = {
  uchiage: { id: '-tKVN2mAKRI', start: 0, preview: 23.2, end: 283, volume: 75, title: 'DAOKO × 米津玄師「打上花火」', url: 'https://www.youtube.com/watch?v=-tKVN2mAKRI' },
  sparkle: { id: 'ng203_KW-6s', start: 0, preview: 19.4, end: 410, volume: 80, title: 'RADWIMPS「スパークル」', url: 'https://www.youtube.com/watch?v=ng203_KW-6s' },
  yume: { id: 'iAOTwdlEdVg', start: 0, end: 242, volume: 80, title: 'YOASOBI「あの夢をなぞって」', url: 'https://www.youtube.com/watch?v=iAOTwdlEdVg' },
  olive: { id: 'ZCJSI4RNvMA', start: 0, end: 274, volume: 75, title: 'とた「オリーブ」', url: 'https://www.youtube.com/watch?v=ZCJSI4RNvMA' },
  hananotou: { id: 'Rwzy6Qt8gq8', start: 0, end: 275.6, volume: 80, title: 'さユり「花の塔」', url: 'https://www.youtube.com/watch?v=Rwzy6Qt8gq8' },
};
let api;
const load = () => api ??= new Promise((ok, no) => {
  window.onYouTubeIframeAPIReady = () => ok(window.YT);
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = no;
  document.head.append(s); setTimeout(no, 9000);
});

export class Music {
  constructor(host) { this.host = host; this.state = 'off'; this.fixed = 0; this.track = TRACKS.uchiage; this.bad = new Set(); } // off、loading、ready、failed
  // 換歌：先備妥下一場要用的影片，開演時才不會等
  use(track) {
    if (track === this.track) return;
    this.stop(); this.track = track;
    if (this.ready) this.cue();
  }
  cue() { this.loaded = this.track.id; this.p.cueVideoById({ videoId: this.track.id, startSeconds: this.track.start }); }
  async enable() {
    if (this.state !== 'off') return;
    this.state = 'loading';
    try {
      const YT = await load();
      await new Promise((ok, no) => {
        this.p = new YT.Player(this.host, {
          width: '100%', height: '100%', videoId: (this.loaded = this.track.id), host: 'https://www.youtube-nocookie.com',
          playerVars: { playsinline: 1, rel: 0, controls: 1, disablekb: 1, origin: location.origin },
          events: { onReady: ok, onError: () => { this.bad.add(this.loaded); } },
        });
        setTimeout(no, 9000);
      });
      this.state = 'ready'; if (this.loaded !== this.track.id) this.cue();
    } catch { this.state = 'failed'; }
  }
  get ready() { return this.state === 'ready' && !this.bad.has(this.track.id); } // 某支影片不能播時，只有用到它的場次改用替代配樂
  // 每個畫格呼叫：讓影片時間跟著節目秒數走
  update(t, now) {
    if (!this.ready) return;
    const T = this.track, want = T.start + t, st = this.p.getPlayerState();
    if (!this.live) { this.live = true; this.fixed = now; this.p.setVolume(T.volume); this.p.seekTo(want, true); this.p.playVideo(); return; }
    // 剛換歌時，播放指令可能被影片的載入蓋掉：沒在播、沒在緩衝、也沒播完，就每秒補送一次
    if (st !== 1 && st !== 3 && st !== 0 && now - this.fixed > 1000) { this.fixed = now; this.p.seekTo(want, true); this.p.playVideo(); return; }
    if (st === 1 && now - this.fixed > 3000 && Math.abs(this.p.getCurrentTime() - want) > .6) { this.fixed = now; this.p.seekTo(want, true); }
    if (t > T.end - 5) this.p.setVolume(T.volume * Math.max(0, (T.end - t) / 5)); // 隨餘燼淡出
  }
  stop() { if (this.live) { this.live = false; this.p.pauseVideo(); } }
}
