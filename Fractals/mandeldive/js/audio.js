const V = ['welcome', 'minibrot', 'target', 'depth', 'shields', 'auto', 'manual', 'deep'];
export class Sound {
  constructor() { this.vol = .8; this.buf = {}; this.last = {}; }
  async start() {
    if (this.ctx) { this.ctx.resume(); return; }
    const c = this.ctx = new AudioContext(); this.master = c.createGain(); this.master.gain.value = this.vol;
    const k = c.createDynamicsCompressor(); this.master.connect(k).connect(c.destination);
    this.mus = c.createGain(); this.mus.gain.value = .5; this.mus.connect(this.master);
    for (const [i, n] of ['music_dive', 'music_deep'].entries()) {
      const e = new Audio(`assets/${n}.mp3`); e.loop = true;
      const g = c.createGain(); g.gain.value = i ? 0 : 1;
      c.createMediaElementSource(e).connect(g).connect(this.mus); e.play().catch(() => {}); this[n] = g;
    }
    const load = async n => {
      try { this.buf[n] = await c.decodeAudioData(await (await fetch(`assets/${n}.mp3`)).arrayBuffer()); } catch (e) { console.warn('audio', n, e); }
    };
    await Promise.all(['engine', 'wind', 'boost', 'scrape', 'shard', 'milestone', 'discover', 'ui', 'scan', ...V.map(v => 'vo_' + v)].map(load));
    for (const n of ['engine', 'wind']) if (this.buf[n]) {
      const s = c.createBufferSource(); s.buffer = this.buf[n]; s.loop = true; s.loopStart = .3; s.loopEnd = s.buffer.duration - .3;
      const g = c.createGain(); g.gain.value = 0; s.connect(g).connect(this.master); s.start(); this[n] = { s, g };
    }
  }
  play(n, v = .7, gap = 0, rate = 1) {
    const c = this.ctx, b = this.buf[n];
    if (!c || !b || c.currentTime - (this.last[n] ?? -99) < gap) return;
    this.last[n] = c.currentTime;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(this.master); s.start();
  }
  say(n, gap = 20) {
    if (!this.ctx || this.ctx.currentTime < (this.busy || 0)) return;
    this.play('vo_' + n, 1, gap); this.busy = this.ctx.currentTime + 3;
  }
  setVol(v) { this.vol = v; if (this.master) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, .05); }
  update(speed, boost, low, depth) {
    const c = this.ctx; if (!c) return; const t = c.currentTime;
    if (this.engine) { this.engine.g.gain.setTargetAtTime(.10 + .10 * speed + boost * .12, t, .15); this.engine.s.playbackRate.setTargetAtTime(.8 + speed * .25 + boost * .35, t, .2); }
    if (this.wind) { this.wind.g.gain.setTargetAtTime(.03 + speed * .07 + low * .10, t, .2); this.wind.s.playbackRate.setTargetAtTime(.8 + speed * .2 + low * .3, t, .2); }
    const d = Math.max(0, Math.min(1, (depth - 6) / 4));
    this.music_dive.gain.setTargetAtTime(1 - d, t, 2); this.music_deep.gain.setTargetAtTime(d, t, 2);
  }
}
