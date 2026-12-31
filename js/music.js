// 背景音樂：以 YouTube 官方嵌入播放器串流，不下載、不轉存音檔。
// 注意：YouTube 的 API 條款要求播放器可見且不小於 200 × 200 像素；目前畫面以 CSS 隱藏（見 style.css 的 .video）。
export const TRACK = {
  id: '-tKVN2mAKRI', start: 0, preview: 23.2, volume: 75, // start：節目第 0 秒對應到影片的第幾秒；preview：預告從第幾秒播（主歌，不含副歌）
  title: 'DAOKO × 米津玄師「打上花火」', channel: 'daoko_jp', url: 'https://www.youtube.com/watch?v=-tKVN2mAKRI',
};
let api;
const load = () => api ??= new Promise((ok, no) => {
  window.onYouTubeIframeAPIReady = () => ok(window.YT);
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = no;
  document.head.append(s); setTimeout(no, 9000);
});

export class Music {
  constructor(host) { this.host = host; this.state = 'off'; this.fixed = 0; } // off、loading、ready、failed
  async enable() {
    if (this.state !== 'off') return;
    this.state = 'loading';
    try {
      const YT = await load();
      await new Promise((ok, no) => {
        this.p = new YT.Player(this.host, {
          width: '100%', height: '100%', videoId: TRACK.id, host: 'https://www.youtube-nocookie.com',
          playerVars: { playsinline: 1, rel: 0, controls: 1, disablekb: 1, start: TRACK.start, origin: location.origin },
          events: { onReady: ok, onError: e => { this.state = 'failed'; no(e); } },
        });
        setTimeout(no, 9000);
      });
      this.state = 'ready';
    } catch { this.state = 'failed'; }
  }
  get ready() { return this.state === 'ready'; }
  // 每個畫格呼叫：讓影片時間跟著節目秒數走
  update(t, now) {
    if (!this.ready) return;
    const want = TRACK.start + t, st = this.p.getPlayerState();
    if (!this.live) { this.live = true; this.fixed = now; this.p.setVolume(TRACK.volume); this.p.seekTo(want, true); this.p.playVideo(); return; }
    if (st === 1 && now - this.fixed > 3000 && Math.abs(this.p.getCurrentTime() - want) > .6) { this.fixed = now; this.p.seekTo(want, true); }
    if (t > 278) this.p.setVolume(TRACK.volume * Math.max(0, (283 - t) / 5)); // 隨餘燼淡出
  }
  stop() { if (this.live) { this.live = false; this.p.pauseVideo(); } }
}
