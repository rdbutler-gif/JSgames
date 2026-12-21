// Owns the GL context: streams Mandelbrot terrain into toroidal clipmaps and renders the frame.
import { FPn, toFix, toNum } from './fixed.js';
import { PALETTES, paletteRow, PW } from './palettes.js';
import * as S from './shaders.js';

const NL = 12, CH = 8;
export const QUALITY = {
  low: { N: 512, levels: 9, steps: 70, shadow: 10, budget: 6e6, max: 0.7, px: 1.0e6 },
  medium: { N: 1024, levels: 10, steps: 100, shadow: 18, budget: 1.6e7, max: 1, px: 2.1e6 },
  high: { N: 1024, levels: 11, steps: 130, shadow: 26, budget: 2.6e7, max: 1, px: 3.7e6 },
};

export class Renderer {
  constructor(canvas, quality) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
    if (!gl) throw new Error('This browser has no WebGL2.');
    if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('This GPU cannot render to float textures.');
    if (!gl.getExtension('OES_texture_float_linear')) throw new Error('This GPU cannot filter float textures.');
    this.gl = gl; this.canvas = canvas; this.vao = gl.createVertexArray(); this.tq = gl.getExtension('EXT_disjoint_timer_query_webgl2'); this.gpuMs = 0; this.qs = [];
    this.p = {};
    for (const k of ['TILE', 'VIEW', 'TAA', 'DOWN', 'UP', 'AMB', 'COMP']) this.p[k] = this.program(S[k + '_FS'], k);
    this.fb = gl.createFramebuffer(); this.tfb = gl.createFramebuffer();
    this.orbTex = this.tex(1024, 1, gl.RG32F, gl.NEAREST); this.orbH = 1;
    this.palTex = this.tex(PW, PALETTES.length, gl.RGBA8, gl.LINEAR, gl.REPEAT, gl.CLAMP_TO_EDGE);
    const all = new Uint8Array(PW * 4 * PALETTES.length); PALETTES.forEach((_, i) => all.set(paletteRow(i), i * PW * 4));
    gl.bindTexture(gl.TEXTURE_2D, this.palTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, PW, PALETTES.length, gl.RGBA, gl.UNSIGNED_BYTE, all);
    this.blank = this.tex(1, 1, gl.RGBA8, gl.NEAREST);
    this.sky = this.rock = this.cockpit = this.blank; this.hud = this.tex(1024, 1024, gl.RGBA8, gl.LINEAR);
    this.scale = 0.7; this.fi = 0; this.reset = true; this.ref = null; this.fade = 1; this.base = null; this.tileLoad = 0;
    this.setQuality(quality);
  }
  program(fs, name) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, S.VS], [gl.FRAGMENT_SHADER, fs]]) {
      const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(name + ': ' + gl.getShaderInfoLog(h));
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + ': ' + gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  tex(w, h, f, filt, ws, wt) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, ws || gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wt || ws || gl.CLAMP_TO_EDGE);
    return t;
  }
  async image(url, { mips = true, srgb = false } = {}) {
    const b = await createImageBitmap(await (await fetch(url)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, b);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    t.w = b.width; t.h = b.height; return t;
  }
  setQuality(q) {
    const gl = this.gl; this.q = QUALITY[q]; this.qn = q; this.scale = Math.min(this.scale, this.q.max);
    if (this.hTex) { gl.deleteTexture(this.hTex); gl.deleteTexture(this.mTex); }
    const N = this.N = this.q.N; this.slots = this.q.levels + 2;
    const mk = f => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, f, N, N, this.slots);
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, a, b); return t; };
    this.hTex = mk(gl.R32F); this.mTex = mk(gl.RG32F);
    this.lv = new Map(); this.base = null; this.Lmin = Math.log2(N) - 4; this.reset = true;
  }
  setOrbit(o, x, y, maxIter) {           // o: Float64Array from the worker
    const gl = this.gl, n = o.length / 2, h = Math.ceil(n / 1024), f = new Float32Array(h * 2048); f.set(o);
    if (h > this.orbH) { gl.deleteTexture(this.orbTex); this.orbH = Math.max(h, this.orbH * 2); this.orbTex = this.tex(1024, this.orbH, gl.RG32F, gl.NEAREST); }
    gl.bindTexture(gl.TEXTURE_2D, this.orbTex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 1024, h, gl.RG, gl.FLOAT, f);
    this.ref = { o, x, y, len: n, maxIter };
  }
  // ---------- terrain streaming ----------
  wantL(sigma) {
    const c = -Math.log2(sigma * 0.0045 * 1024 / this.N); let L = Math.round(c);
    if (this.want != null && Math.abs(c - this.want) < 0.62) L = this.want;
    this.want = Math.max(this.Lmin, L); return this.want;
  }
  stream(X, Y, sigma, muAvg, dt) {
    if (!this.ref) return;
    this.begin();                          // three.js leaves its own GL state behind
    const N = this.N, W = this.wantL(sigma), lo = Math.max(this.Lmin, W - this.q.levels + 1), H2 = BigInt(N / 2), CHn = BigInt(CH);
    const full = Math.min(this.ref.maxIter, muAvg + 40), k = this.budK ??= 1; let cost = full, probes = 2;
    let bud = this.q.budget * (this.boostLoad ? 8 : k);
    if (this.gpuMs) this.budK = Math.max(.5, Math.min(6, k * (this.gpuMs > 13 ? .97 : this.tileLoad && this.gpuMs < 11 ? 1.03 : 1)));
    for (const L of this.lv.keys()) if (L > W + 1 || L < lo - 1) this.lv.delete(L);
    let pend = 0;
    const target = L => { const u = FPn - BigInt(L); return [(((X >> u) - H2) / CHn) * CHn, (((Y >> u) - H2) / CHn) * CHn]; };
    const order = []; for (let L = W; L >= lo; L--) order.push(L);
    // visible levels first, then the ones still being built (coarse to fine on a cold start)
    const ready = order.filter(L => this.lv.get(L)?.ready), rest = order.filter(L => !this.lv.get(L)?.ready);
    rest.reverse();                        // always coarse to fine, so a fast dive never starves the next level
    for (const L of [...ready, ...rest]) {
      let v = this.lv.get(L); const [tx, ty] = target(L);
      if (!v) { v = { L, slot: ((L % this.slots) + this.slots) % this.slots, ox: tx, oy: ty, row: 0, ready: false, it: this.ref.maxIter }; 
        for (const [k, o] of this.lv) if (o.slot === v.slot) this.lv.delete(k); this.lv.set(L, v); }
      if (!v.cost && this.probe && probes-- > 0) {                 // sample the level's real iteration cost
        let c = 0; const w = N * 2 ** -L; for (let i = 0; i < 12; i++) c += this.probe((((i * .618) % 1) - .5) * w, (i / 12 - .46) * w); v.cost = c / 12 + 30;
      }
      cost = Math.max(60, (v.cost || full) - (v.sk?.n || 0)); const ddx = Number(tx - v.ox), ddy = Number(ty - v.oy);
      if (Math.abs(ddx) > N / 2 || Math.abs(ddy) > N / 2) { v.ox = tx; v.oy = ty; v.row = 0; v.ready = false; }
      else if (ddx || ddy) {
        if (bud <= 0) { pend++; continue; }
        // scroll: only the exposed strips are recomputed (rows already built are kept valid)
        v.ox += BigInt(ddx); v.oy += BigInt(ddy);
        if (v.ready) {
          if (ddx) { this.rect(v, ddx > 0 ? N - ddx : 0, 0, Math.abs(ddx), N); bud -= Math.abs(ddx) * N * cost; }
          if (ddy) { this.rect(v, 0, ddy > 0 ? N - ddy : 0, N, Math.abs(ddy)); bud -= Math.abs(ddy) * N * cost; }
        } else if (v.row) {
          if (ddy < 0) { this.rect(v, 0, 0, N, -ddy); bud += ddy * N * cost; }
          v.row = Math.max(0, Math.min(v.row - ddy, N));
          if (ddx && v.row) { this.rect(v, ddx > 0 ? N - ddx : 0, 0, Math.abs(ddx), v.row); bud -= Math.abs(ddx) * v.row * cost; }
        }
      }
      if (v.ready && this.ref.maxIter > v.it * 1.4) { v.it = this.ref.maxIter; v.redo = 0; }   // refresh in place with the higher limit
      if (v.ready && v.redo != null && bud > 0) {
        const n = Math.min(N - v.redo, Math.max(4, Math.ceil(bud / (N * cost)))); this.rect(v, 0, v.redo, N, n); v.redo += n; bud -= n * N * cost; if (v.redo >= N) v.redo = null;
      }
      if (!v.ready) {
        pend++; if (bud <= 0) continue;
        const rows = Math.min(N - v.row, Math.max(4, Math.ceil(bud / (N * cost))));
        this.rect(v, 0, v.row, N, rows); v.row += rows; bud -= rows * N * cost; if (v.row >= N) v.ready = true;
      }
    }
    this.tileLoad = pend;
    // choose the finest ready level; cross-fade rather than pop
    let f = null; for (let L = W; L >= lo; L--) if (this.lv.get(L)?.ready) { f = L; break; }
    if (f == null) { this.base = null; return; }
    if (this.base == null || !this.lv.get(this.base)?.ready) { this.base = f; this.fade = 1; }
    else if (f > this.base) { if (this.lv.get(this.base + 1)?.ready) { this.base++; this.fade = 0; } else { this.base = f; this.fade = 1; } }
    else if (f < this.base) { this.fade -= dt * 4; if (this.fade <= 0) { this.base--; this.fade = 1; } }
    if (f >= this.base) this.fade = Math.min(1, this.fade + dt * 2.5);
  }
  rect(v, x, y, w, h) {                  // world-aligned rect in level texels -> up to four toroidal pieces
    const gl = this.gl, N = this.N, Nn = BigInt(N), P = this.p.TILE, s = 2 ** -v.L, m = b => Number(((b % Nn) + Nn) % Nn);
    const omx = m(v.ox), omy = m(v.oy), u = FPn - BigInt(v.L);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.tfb);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.hTex, 0, v.slot); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, this.mTex, 0, v.slot);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.viewport(0, 0, N, N); gl.enable(gl.SCISSOR_TEST);
    gl.useProgram(P.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.orbTex); gl.uniform1i(P.u.uOrbit, 0);
    gl.uniform1i(P.u.uRefLen, this.ref.len); gl.uniform1i(P.u.uMaxIter, this.ref.maxIter); gl.uniform1i(P.u.uN, N);
    gl.uniform2f(P.u.uOff, toNum((v.ox << u) - this.ref.x), toNum((v.oy << u) - this.ref.y)); gl.uniform1f(P.u.uS, s); gl.uniform2i(P.u.uOm, omx, omy);
    const S = N * s, ox = toNum((v.ox << u) - this.ref.x) / S, oy = toNum((v.oy << u) - this.ref.y) / S, k = this.skip(v, S, Math.max(Math.hypot(ox, oy), Math.hypot(ox + 1, oy), Math.hypot(ox, oy + 1), Math.hypot(ox + 1, oy + 1)));
    gl.uniform1i(P.u.uSkip, k.n); gl.uniform4fv(P.u.uAB, k.ab); gl.uniform2fv(P.u.uPr, k.p); gl.uniform2f(P.u.uOffN, ox, oy);
    const sp = (a, l, o) => { const p = (a + o) % N; return p + l <= N ? [[p, l]] : [[p, N - p], [0, p + l - N]]; };
    for (const [px, pw] of sp(x, w, omx)) for (const [py, ph] of sp(y, h, omy)) { gl.scissor(px, py, pw, ph); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.disable(gl.SCISSOR_TEST);
  }
  // How many leading iterations every texel of a level shares, with series coefficients normalised to the window size S.
  skip(v, S, r) {
    if (v.sk && v.sk.ref === this.ref && r <= v.sk.r && r > v.sk.r * .3) return v.sk;
    r *= 1.5; const o = this.ref.o, len = this.ref.len; let ax = 0, ay = 0, bx = 0, by = 0, px = 1, py = 0, n = 0, best = { n: 0, ab: [0, 0, 0, 0], p: [1, 0] };
    for (; n < len - 2; n++) {
      const x = 2 * o[2 * n], y = 2 * o[2 * n + 1];
      const b = x * bx - y * by + ax * ax - ay * ay; by = x * by + y * bx + 2 * ax * ay; bx = b;
      const a = x * ax - y * ay + S; ay = x * ay + y * ax; ax = a;
      if (n > 0) { const p = x * px - y * py; py = x * py + y * px; px = p; }
      const A = Math.hypot(ax, ay), B = Math.hypot(bx, by), z = Math.hypot(o[2 * n + 2], o[2 * n + 3]);
      if (B * r > 2e-3 * A || A * r > .02 || z > 100 || Math.hypot(px, py) < 1e-3) break;
      if (A * r < .05 * z) best = { n: n + 1, ab: [ax, ay, bx, by], p: [px, py] };
    }
    return v.sk = { ...best, r, ref: this.ref };
  }
  // ---------- frame ----------
  resize(w, h) {
    const gl = this.gl, k = Math.min(1, Math.sqrt(this.q.px / (w * h))); w = Math.round(w * k); h = Math.round(h * k);
    if (this.W === w && this.H === h) return; this.W = w; this.H = h; this.canvas.width = w; this.canvas.height = h;
    for (const t of this.rts || []) gl.deleteTexture(t.t);
    const mk = (a, b) => ({ t: this.tex(a, b, gl.RGBA16F, gl.LINEAR), w: a, h: b });
    this.his = [mk(w, h), mk(w, h)]; this.bl = []; let a = w, b = h;
    for (let i = 0; i < 7; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.bl.push(mk(a, b)); }
    this.amb = mk(24, 14); this.rts = [...this.his, ...this.bl, this.amb]; this.cur = null; this.reset = true;
  }
  curRT() {
    const w = Math.max(16, Math.round(this.W * this.scale)), h = Math.max(16, Math.round(this.H * this.scale));
    if (this.cur && this.cur.w === w && this.cur.h === h) return this.cur;
    if (this.cur) this.gl.deleteTexture(this.cur.t); return this.cur = { t: this.tex(w, h, this.gl.RGBA16F, this.gl.LINEAR), w, h };
  }
  jitter() { const h = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }; const i = this.fi % 16 + 1; return [h(i, 2) - .5, h(i, 3) - .5]; }
  into(rt, P) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, rt ? this.fb : null); if (rt) { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt.t, 0); } gl.viewport(0, 0, rt ? rt.w : this.W, rt ? rt.h : this.H); gl.useProgram(P.p); this.unit = 0; }
  bind(P, name, t, arr) { const gl = this.gl; if (!P.u[name]) return; gl.activeTexture(gl.TEXTURE0 + this.unit); gl.bindTexture(arr ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, t); gl.uniform1i(P.u[name], this.unit++); }
  terrain(P, c) {
    const gl = this.gl, N = this.N, a = new Float32Array(NL * 4), o = new Float32Array(NL * 2), Nn = BigInt(N); let n = 0;
    for (let L = this.base; n < NL && this.lv.get(L)?.ready; L--, n++) {
      const v = this.lv.get(L), u = FPn - BigInt(L), s = 2 ** -L;
      a.set([toNum(c.X - (v.ox << u)) / s - N / 2, toNum(c.Y - (v.oy << u)) / s - N / 2, c.sigma / s, v.slot], n * 4);
      const m = b => Number((((b + Nn / 2n) % Nn) + Nn) % Nn); o.set([m(v.ox), m(v.oy)], n * 2);
    }
    this.bind(P, 'uH', this.hTex, 1); this.bind(P, 'uM', this.mTex, 1);
    gl.uniform4fv(P.u.uLv, a); gl.uniform2fv(P.u.uLo, o); gl.uniform1i(P.u.uNL, n); gl.uniform1f(P.u.uN, N); gl.uniform1f(P.u.uLim, N / 2 - 14); gl.uniform1f(P.u.uFade, this.fade);
    return 0.8 * (N / 2) * 2 ** -(this.base - n + 1) / c.sigma;
  }
  colors(P, c) { const gl = this.gl, n = PALETTES.length; this.bind(P, 'uPal', this.palTex); gl.uniform1f(P.u.uPalRow, (c.pal0 + .5) / n); gl.uniform1f(P.u.uPalRow2, (c.pal1 + .5) / n); gl.uniform1f(P.u.uPalMix, c.palMix); gl.uniform1f(P.u.uCycle, c.cycle); gl.uniform1f(P.u.uDens, c.dens); }
  tri() { this.gl.drawArrays(this.gl.TRIANGLES, 0, 3); }
  begin() { const gl = this.gl; gl.bindVertexArray(this.vao); for (const k of [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.STENCIL_TEST]) gl.disable(k); gl.colorMask(true, true, true, true); for (let i = 0; i < 12; i++) gl.bindSampler(i, null); }
  // c: camera/frame state. models(rt,jit) renders meshes with three.js and returns GL textures
  render(c, models) {
    const gl = this.gl; if (this.base == null) return false;
    const cur = this.curRT(), jit = this.jitter(), mdl = models && models(cur.w, cur.h, jit); this.begin();
    const px = 2 * c.fov[1] / cur.h, res = [cur.w, cur.h];
    let P = this.p.VIEW; this.into(cur, P); const far = this.far = Math.min(1500, this.terrain(P, c)); this.colors(P, c);
    this.bind(P, 'uSky', this.sky); this.bind(P, 'uRock', this.rock); this.bind(P, 'uMdl', mdl ? mdl.c : this.blank); this.bind(P, 'uMdlZ', mdl ? mdl.z : this.blank);
    gl.uniform2fv(P.u.uRes, res); gl.uniform2fv(P.u.uJit, jit); gl.uniformMatrix3fv(P.u.uCam, false, c.cam); gl.uniform2fv(P.u.uFov, c.fov); gl.uniform1f(P.u.uY, c.y / c.sigma);
    gl.uniform1f(P.u.uTime, c.time); gl.uniform1f(P.u.uFar, far); gl.uniform1f(P.u.uGlow, c.glow); gl.uniform1f(P.u.uPix, px); gl.uniform1i(P.u.uSteps, this.q.steps); gl.uniform1i(P.u.uShadow, this.q.shadow);
    gl.uniform3fv(P.u.uSun, c.sun); gl.uniform2f(P.u.uZ, .01, 2000); gl.uniform1f(P.u.uMdlOn, mdl ? 1 : 0); gl.uniform1f(P.u.uLogS, Math.log2(c.sigma)); this.tri();
    // temporal resolve at output resolution
    const pv = this.prev, hi = this.his[this.fi & 1], ho = this.his[1 - (this.fi & 1)]; P = this.p.TAA; this.into(ho, P); this.bind(P, 'uCur', cur.t); this.bind(P, 'uHis', hi.t);
    gl.uniform2fv(P.u.uRes, res); gl.uniform2f(P.u.uOut, this.W, this.H); gl.uniform2fv(P.u.uJit, jit); gl.uniform2fv(P.u.uFov, c.fov); gl.uniformMatrix3fv(P.u.uCam, false, c.cam);
    const rs = this.reset || !pv; gl.uniformMatrix3fv(P.u.uPCam, false, rs ? c.cam : pv.cam); gl.uniform1f(P.u.uReset, rs ? 1 : 0); gl.uniform1f(P.u.uRatio, rs ? 1 : c.sigma / pv.sigma);
    gl.uniform3f(P.u.uMove, rs ? 0 : toNum(c.X - pv.X) / pv.sigma, rs ? 0 : (c.y - pv.y) / pv.sigma, rs ? 0 : toNum(c.Y - pv.Y) / pv.sigma); this.tri();
    this.prev = { cam: c.cam.slice(), X: c.X, Y: c.Y, y: c.y, sigma: c.sigma }; this.reset = false; this.fi++;
    // bloom
    P = this.p.DOWN; let src = ho; this.bl.forEach((b, i) => { this.into(b, P); this.bind(P, 'uT', src.t); gl.uniform2f(P.u.uPx, 1 / src.w, 1 / src.h); gl.uniform2f(P.u.uOut, b.w, b.h); gl.uniform1f(P.u.uTh, i ? 0 : .9); this.tri(); src = b; });
    P = this.p.AMB; this.into(this.amb, P); this.bind(P, 'uT', this.bl[0].t0 || ho.t); gl.uniform2f(P.u.uOut, this.amb.w, this.amb.h); this.tri();
    P = this.p.UP; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = 5; i >= 0; i--) { const a = this.bl[i + 1], b = this.bl[i]; this.into(b, P); this.bind(P, 'uT', a.t); gl.uniform2f(P.u.uPx, .5 / a.w, .5 / a.h); gl.uniform2f(P.u.uOut, b.w, b.h); gl.uniform1f(P.u.uK, .85); this.tri(); }
    gl.disable(gl.BLEND);
    P = this.p.COMP; this.into(null, P); this.bind(P, 'uS', ho.t); this.bind(P, 'uB', this.bl[0].t); this.bind(P, 'uAmb', this.amb.t); this.bind(P, 'uCk', this.cockpit); this.bind(P, 'uHud', this.hud); this.terrain(P, c); this.colors(P, c);
    gl.uniform2f(P.u.uOut, this.W, this.H); gl.uniform4fv(P.u.uCkT, c.ckT); gl.uniformMatrix3fv(P.u.uQ, false, c.quads); gl.uniform1f(P.u.uTime, c.time); gl.uniform1f(P.u.uCockpit, c.cockpit); gl.uniform1f(P.u.uSpeed, c.blur);
    gl.uniform1f(P.u.uFlash, c.flash); gl.uniform3fv(P.u.uFlashC, c.flashC); gl.uniform1f(P.u.uYaw, c.yaw); gl.uniform1f(P.u.uExpo, c.expo); this.tri();
    return true;
  }
  // real GPU cost of a frame, so dynamic resolution is not fooled by capped refresh rates
  timeStart() {
    const gl = this.gl, e = this.tq; if (!e) return;
    if (this.base == null) return;         // skip the cold-start burst
    while (this.qs.length && gl.getQueryParameter(this.qs[0], gl.QUERY_RESULT_AVAILABLE)) {
      const q = this.qs.shift(), ns = gl.getQueryParameter(q, gl.QUERY_RESULT); gl.deleteQuery(q);
      if (!gl.getParameter(e.GPU_DISJOINT_EXT)) { const ms = ns / 1e6; this.gpuMs = this.gpuMs ? this.gpuMs + (ms - this.gpuMs) * .08 : ms; }
    }
    if (this.qs.length < 4) { const q = gl.createQuery(); gl.beginQuery(e.TIME_ELAPSED_EXT, q); this.qs.push(q); this.timing = true; }
  }
  timeEnd() { if (this.timing) { this.gl.endQuery(this.tq.TIME_ELAPSED_EXT); this.timing = false; } }
  uploadHud(cv) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.hud); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, cv); }
}
