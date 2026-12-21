import { toFix, toNum, parseFix } from './fixed.js';
import { evalPoint } from './height.js';
import { refOrbit } from './orbit.js';
import { Renderer } from './renderer.js';
import { Models } from './models.js';
import { Sound } from './audio.js';
import { PALETTES } from './palettes.js';
import * as Cockpit from './cockpit.js';

const $ = i => document.getElementById(i);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = (r, dt) => 1 - Math.exp(-r * dt);
const Q = new URLSearchParams(location.search), TEST = Q.has('test'), touch = matchMedia('(pointer:coarse)').matches;
const MIN = 1e-25, TAU = Math.PI * 2;          // MIN: smallest ship scale the float32 deltas can carry
const STARTS = [
  ['Seahorse Valley', '-0.7445398603559084', '0.1217237738944248', .05],
  ['Elephant Valley', '0.2925755', '0.0149977', .05],
  ['Spiral Gate', '-0.761574', '-0.0847596', .03],
  ['Triple Spiral', '-0.088', '0.654', .04],
  ['Needle', '-1.7490812', '0.0000284', .02],
];
let store = {}; try { store = JSON.parse(localStorage.mandeldive || '{}'); } catch {}
const set = Object.assign({ pal: 1, speed: .06, dens: .022, glow: 1, vol: .8, quality: touch ? 'low' : 'medium', cycle: true, best: 0, bestDepth: 0 }, store);
if (Q.has('q')) set.quality = Q.get('q');
const save = () => { try { localStorage.mandeldive = JSON.stringify(set); } catch {} };

// X/Y: position in the complex plane (BigInt fixed point). y: height. sigma: current ship scale.
const s = { X: 0n, Y: 0n, y: 1, sigma: 1, yaw: 0, pitch: -.3, roll: 0, thr: .55, boost: 0, vel: [0, 0, 0], h: 0, mu: 20, inside: false,
  mode: 'title', auto: true, view: 'chase', score: 0, mult: 1, depth: 0, maxDepth: 0, found: 0, shards: 0, target: null, flash: 0, flashC: [1, 1, 1], walls: 0, shake: 0, hover: 0 };
let R, M, W, ref = null, orbBusy = false, scanBusy = false, scanT = 0, time = 0, cyc = 0;
let pal0 = set.pal, pal1 = set.pal, palMix = 1, shards = [], seen = [], miss = 0, relic = null, cockpitA = 0, paused = false, hudHide = false;
const A = new Sound(), keys = {}, stick = { x: 0, y: 0 }, pt = { x: 0, y: 0, on: false, id: null };

// ---------- world sampling ----------
const at = (dx, dz) => evalPoint(ref.o, ref.dx + dx, ref.dy + dz, ref.maxIter);
const hAt = (dx, dz) => at(dx, dz).h;
const locate = () => { ref.dx = toNum(s.X - ref.x); ref.dy = toNum(s.Y - ref.y); };
const rel = t => [toNum(t.x - s.X), toNum(t.y - s.Y)];
const needIter = () => clamp(Math.round(Math.max(s.mu * 1.6, (s.target?.period || 0) * 1.5) + 500 + 70 * Math.log2(1 / s.sigma + 1)), 400, 60000);
const muCap = () => 1200 + 220 * Math.max(0, Math.log2(1 / s.sigma));   // keeps one stubborn point from slowing a whole region
function applyOrbit(m) { ref = { o: m.o, x: m.x, y: m.y, maxIter: m.maxIter, dx: 0, dy: 0 }; locate(); R.setOrbit(m.o, m.x, m.y, m.maxIter); }
function orbitNow() { const n = needIter(); applyOrbit({ o: refOrbit(s.X, s.Y, n), x: s.X, y: s.Y, maxIter: n }); }
function tendOrbit() {
  if (orbBusy) return;
  const n = needIter(), far = Math.hypot(ref.dx, ref.dy) > s.sigma * 60;
  if (far || n > ref.maxIter * 1.25 || n < ref.maxIter * .4) {
    orbBusy = true;
    W.postMessage({ t: 'orbit', x: s.X, y: s.Y, maxIter: Math.round(n * 1.1), bits: Math.min(192, 80 + 2 * Math.ceil(Math.log2(1 / s.sigma + 2) / 2)) });
  }
}
function place(x, y, sig, yaw = Math.random() * TAU) {
  s.X = typeof x === 'string' ? parseFix(x) : x; s.Y = typeof y === 'string' ? parseFix(y) : y;
  s.sigma = sig; s.mu = 200; orbitNow();
  for (let i = 0; i < 8 && at(0, 0).open && s.mu < muCap(); i++) { s.mu = Math.min(s.mu * 2, muCap()); orbitNow(); }
  const p = { ...at(0, 0) }; if (!p.inside) s.mu = Math.min(p.mu, muCap()); s.y = p.h + sig;
  s.yaw = yaw; s.pitch = -.35; s.roll = 0; s.target = null; s.hover = 0;
  shards.forEach(k => M.drop(k.m)); shards = []; R.reset = true; scanT = 0;
}

// ---------- flight ----------
function basis() {
  const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch), c = Math.cos(s.roll), d = Math.sin(s.roll);
  const f = [sy * cp, sp, cy * cp], r0 = [-cy, 0, sy], u0 = [-sy * sp, cp, -cy * sp];
  return { f, r: r0.map((v, i) => v * c - u0[i] * d), u: u0.map((v, i) => v * c + r0[i] * d) };   // +roll banks right
}
// Choose a heading that looks along the canyon: nearby walls, with low ground in front of the ship.
function faceCanyon() {
  let best = -1e9;
  for (let i = 0; i < 32; i++) {
    const a = i / 32 * TAU, q = (d, o = 0) => { const p = at(Math.sin(a + o) * d * s.sigma, Math.cos(a + o) * d * s.sigma); return p.inside ? -.25 : p.h / s.sigma; };
    const v = q(6) + q(9, .35) + q(9, -.35) + .6 * q(14) - 1.5 * Math.max(0, q(1.2)) - Math.max(0, q(2.5)); if (v > best) { best = v; s.yaw = a; }
  }
  s.pitch = -.12;
}
function nextDive() {
  if (s.sigma < 1e-20) { const p = STARTS[Math.floor(Math.random() * STARTS.length)]; place(p[1], p[2], p[3]); s.maxDepth = Math.floor(-Math.log10(s.sigma / 2.6)); }
  else { s.target = null; scanT = 0; }
}
// Autopilot: with a target, a spiral descent that keeps the minibrot in frame; otherwise a low cruise along the canyon.
const turn = (want, rate, dt) => { const e = ((want - s.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI, yr = clamp(e * 1.6, -rate, rate); s.yaw += yr * dt; s.roll += (clamp(-yr * .5, -.5, .5) - s.roll) * ease(2, dt); return e; };
function autopilot(dt) {
  const t = s.target, sg = s.sigma; s.boost -= s.boost * ease(2, dt);
  if (!t) {
    let wp = s.inside ? .12 : s.y - s.h > sg * 1.5 ? -.35 : -.05;
    for (const k of [.5, 1, 2]) { const d = k * sg, h = hAt(Math.sin(s.yaw) * d, Math.cos(s.yaw) * d); wp = Math.max(wp, Math.atan2(h + .25 * sg - s.y, d)); }
    turn(s.yaw + Math.sin(time * .2) * .3, .5, dt); s.pitch += (clamp(wp, -1, 1) - s.pitch) * ease(2, dt); s.thr += (.6 - s.thr) * ease(2, dt); return null;
  }
  const [dx, dz] = rel(t), D = Math.hypot(dx, dz) || 1e-300, ux = dx / D, uz = dz / D, there = s.y < t.size * 1.5 && D < t.size * 2.4;
  if (there && t.done) { s.hover += dt; if (s.hover > 8) { s.hover = 0; nextDive(); return null; } }
  const e = turn(Math.atan2(dx, dz), 1.1, dt); s.pitch += (clamp(Math.atan2(t.size * .2 - s.y, D) * .85, -.95, .3) - s.pitch) * ease(2, dt);
  const ring = Math.max(1.4 * s.y, t.size * 1.5), vr = clamp((D - ring) / sg, -.6, 1.5), vt = .22 * Math.min(1, D / sg);
  let vy = there ? 0 : clamp((Math.max(t.size * 1.2, D * .55) - s.y) / sg * 1.5, -1, 1);
  if (D < ring * 1.25 && !there) vy = -.75 * Math.min(1, s.y / sg);
  let h = s.h; for (const k of [.3, .8]) h = Math.max(h, hAt((ux * vr - uz * vt) * k * sg, (uz * vr + ux * vt) * k * sg));
  vy = Math.max(vy, (h + .38 * sg - s.y) / sg * 2.5); const g = Math.abs(e) > 1.2 ? .4 : 1;
  s.thr += (clamp(Math.hypot(vr, vt, vy) / 2.1, 0, 1) - s.thr) * ease(4, dt);
  return [(ux * vr - uz * vt) * g, vy, (uz * vr + ux * vt) * g];
}
function manual(dt) {
  let x = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0) + (pt.on ? pt.x : 0);
  let y = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0) + (pt.on ? pt.y : 0);
  let b = keys.ShiftLeft || keys.ShiftRight || keys.boost;
  const gp = [...(navigator.getGamepads?.() || [])].find(Boolean);
  if (gp) {
    const z = v => Math.abs(v) < .12 ? 0 : v; x += z(gp.axes[0]); y += z(gp.axes[1]);
    s.thr = clamp(s.thr + ((gp.buttons[7]?.value || 0) - (gp.buttons[6]?.value || 0)) * dt, 0, 1); b = b || gp.buttons[0]?.pressed;
  }
  stick.x += (clamp(x, -1, 1) - stick.x) * ease(7, dt); stick.y += (clamp(y, -1, 1) - stick.y) * ease(7, dt);
  s.thr = clamp(s.thr + ((keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0)) * dt * .8, 0, 1); if (keys.Space) s.thr -= s.thr * ease(5, dt);
  s.yaw -= stick.x * 1.35 * dt; s.pitch = clamp(s.pitch + stick.y * 1.1 * dt, -1.45, 1.45); s.roll += (stick.x * .8 - s.roll) * ease(4, dt);
  if (b && s.boost < .1) A.play('boost', .5, 1.5);
  s.boost += ((b ? 1 : 0) - s.boost) * ease(b ? 4 : 2, dt);
}
function fly(dt) {
  const course = s.auto ? autopilot(dt) : manual(dt);
  const { f } = basis(), sp = s.thr * 2.1 * (1 + s.boost * 1.5), v = s.vel;
  for (let i = 0; i < 3; i++) v[i] += ((course ? course[i] : f[i] * sp) - v[i]) * ease(3.5, dt);
  s.X += toFix(v[0] * s.sigma * dt); s.Y += toFix(v[2] * s.sigma * dt); s.y += v[1] * s.sigma * dt; locate();
  const p = { ...at(0, 0) }; s.h = p.h; s.inside = p.inside; if (p.open) s.mu = Math.min(muCap(), Math.max(s.mu, ref.maxIter)); else if (!p.inside) s.mu += (Math.min(p.mu, muCap()) - s.mu) * ease(3, dt);
  // Local feature size decides how far space may shrink: rivers are bottomless, bare rock and open lake are not.
  let feat = p.h, cl = s.y - p.h, walls = 0;
  if (p.inside) {
    let r = 2, shore = false;
    for (; r < 70 && !shore; r *= 3) for (let i = 0; i < 8 && !shore; i++) shore = !at(Math.cos(i * .785) * r * s.y, Math.sin(i * .785) * r * s.y).inside;
    feat = !shore ? s.y * 130 : r > 100 ? s.y * 40 : 0;
  }
  for (let i = 0; i < 8; i++) {
    const a = i * .785, r = (i & 1 ? 1.1 : .45) * s.sigma, h = hAt(Math.sin(a) * r, Math.cos(a) * r);
    cl = Math.min(cl, s.y - h + r * .55); walls += clamp((h - s.y) / s.sigma, -.3, 1);
  }
  for (const k of [.4, .9]) { const h = hAt(v[0] * k * s.sigma, v[2] * k * s.sigma); cl = Math.min(cl, s.y + v[1] * k * s.sigma - h + k * s.sigma * .5); }
  s.walls += (clamp(walls / 4, 0, 1) - s.walls) * ease(3, dt);
  const lo = Math.max(MIN, feat * .07), k = Math.log(clamp(cl * 1.15, lo, 2.6) / s.sigma);
  s.sigma = Math.max(MIN, s.sigma * Math.exp(clamp(k, -3, 3) * ease(k < 0 ? 5 : 1.6, dt)));
  const floor = p.h + .13 * s.sigma;
  if (s.y < floor) {
    const hit = v[1] < -.25; s.y = floor; v[1] = Math.max(v[1], 0); if (s.pitch < -.05) s.pitch += (-.02 - s.pitch) * ease(5, dt);
    if (hit && !s.auto) { A.play('scrape', .5, .6); A.say('shields', 25); s.shake = 1; flash(.25, [1, .45, .15]); s.mult = 1; }
  }
  s.y = Math.min(s.y, 5); s.shake *= Math.exp(-dt * 4);
}
const flash = (a, c) => { s.flash = Math.max(s.flash, a); s.flashC = c; };

// ---------- scoring, shards, minibrots ----------
function toast(big, small) {
  const d = document.createElement('div'); d.className = 'toast'; const b = document.createElement('b'), p = document.createElement('span');
  b.textContent = big; p.textContent = small; d.append(b, p); $('toasts').append(d); setTimeout(() => d.remove(), 3600);
  while ($('toasts').children.length > 2) $('toasts').firstChild.remove();
}
function play(dt) {
  s.depth = Math.max(0, -Math.log10(s.sigma / 2.6));
  const live = s.mode === 'play', cut = s.auto ? .25 : 1;      // autopilot earns a quarter
  scanT -= dt;
  if (scanT <= 0 && !scanBusy && s.sigma > MIN * 30) {
    const t = s.target; if (t) { const D = Math.hypot(...rel(t)); if ((t.done && !s.auto && D > t.size * 12) || D > s.sigma * 400) s.target = null; }
    if (!s.target) {                                          // look where the canyon floor is lowest ahead of the ship
      scanBusy = true; let b = null;
      for (let i = 0; i < 24; i++) { const a = s.yaw + (Math.random() - .5) * (1.8 + miss), r = (.5 + Math.random() * 4) * s.sigma * (1 + miss * 2), x = Math.sin(a) * r, z = Math.cos(a) * r, p = at(x, z); if (!p.inside && (!b || p.d < b.d)) b = { x, z, d: p.d }; }
      b ||= { x: 0, z: 0, d: s.sigma };
      W.postMessage({ t: 'scan', x: s.X + toFix(b.x), y: s.Y + toFix(b.z), r: clamp(b.d * 3, s.sigma * .04, s.sigma), maxSize: s.sigma * .12, dx: Math.sin(s.yaw), dy: Math.cos(s.yaw), maxIter: Math.min(20000, ref.maxIter * 2), minSize: MIN * 4 });
    }
    scanT = 1.2;
  }
  const t = s.target;
  if (t && !t.done && Math.hypot(...rel(t)) < t.size * 2.5 && s.y < t.size * 3) {
    t.done = true; seen.push(t);
    if (live) {
      const p = Math.round(1000 * (1 + s.depth) * cut); s.score += p; s.found++;
      toast(`MINIBROT P-${t.period}`, `found at 10${Cockpit.sup(Math.floor(s.depth))}× for ${p.toLocaleString()} points`);
      A.play('discover', .8); A.say('minibrot', 6); flash(.5, [.3, .9, 1]);
    }
  }
  const d = Math.floor(s.depth);
  if (d > s.maxDepth) {
    s.maxDepth = d;
    if (live) {
      const p = Math.round(d * 500 * cut); s.score += p; toast(`10${Cockpit.sup(d)}× DEEP`, `+${p.toLocaleString()}`); A.play('milestone', .5, 2);
      if (d === 11) A.say('deep'); else if (d > set.bestDepth) A.say('depth', 45);
      if (d > set.bestDepth) { set.bestDepth = d; save(); }
    }
  }
  const sp = Math.hypot(...s.vel);
  if (live && !s.auto) { s.mult += (1 + 4 * s.walls * clamp(sp / 2, 0, 1.3) - s.mult) * ease(1.2, dt); s.score += sp * 12 * s.mult * dt; } else s.mult = 1;
  for (const k of [...shards]) {
    const r = k.size / s.sigma, x = toNum(k.X - s.X) / s.sigma, z = toNum(k.Y - s.Y) / s.sigma, y = (k.y - s.y) / s.sigma, D = Math.hypot(x, y, z);
    k.m.position.set(x, y, z); k.m.scale.setScalar(r); k.m.children[0].rotation.y = time * 1.5 + k.ph;
    if (live && D < .24 + r * 1.2) { s.score += Math.round(100 * s.mult * cut); s.shards++; A.play('shard', .5, 0, .95 + Math.random() * .25); flash(.16, [.2, 1, .9]); }
    else if (r < .8 && r > .012 && D < 16) continue;
    M.drop(k.m); shards.splice(shards.indexOf(k), 1);
  }
  if (shards.length < 9 && Math.random() < dt * 4) {            // prefer the lowest of a few spots ahead: the river bed
    let b = null;
    for (let i = 0; i < 7; i++) { const a = s.yaw + (Math.random() - .5) * 1.5, r = (3 + Math.random() * 6) * s.sigma, x = Math.sin(a) * r, z = Math.cos(a) * r, h = hAt(x, z); if (!b || h < b.h) b = { x, z, h }; }
    shards.push({ m: M.make('shard', 0x2fd8d0), X: s.X + toFix(b.x), Y: s.Y + toFix(b.z), y: Math.max(b.h + .16 * s.sigma, Math.min(s.y - .1 * s.sigma, b.h + .5 * s.sigma)), size: .11 * s.sigma, ph: Math.random() * 6 });
  }
  relic.visible = false;
  if (t) {
    const sc = t.size * .35 / s.sigma, [x, z] = rel(t); relic.visible = sc > .004;
    relic.position.set(x / s.sigma, (t.size * .42 - s.y) / s.sigma, z / s.sigma); relic.scale.setScalar(Math.max(sc, 1e-6)); relic.children[0].rotation.y = time * .5;
  }
}

// ---------- frame ----------
const SUN = (v => { const l = Math.hypot(...v); return v.map(q => q / l); })([.62, .46, .64]);
let last = 0, dashT = 0, msAvg = 16, scT = 0, frames = 0;
function frame(now) { requestAnimationFrame(frame); const raw = now - last; last = now; step(clamp(raw / 1000, .001, .05), raw); }
function step(dt, raw = 16) {
  if (!paused) { time += dt; if (set.cycle) cyc += dt * set.speed; fly(dt); play(dt); }
  tendOrbit();
  const dpr = Math.min(devicePixelRatio, 2); R.resize(Math.round(innerWidth * dpr), Math.round(innerHeight * dpr));
  R.timeStart(); R.boostLoad = R.base == null; R.stream(s.X, s.Y, s.sigma, s.mu, dt);
  if (raw < 200 && !Q.has('scale')) {                           // dynamic resolution
    msAvg = mix(msAvg, raw, .06); scT += R.tileLoad > 1 && R.gpuMs < 24 ? 0 : dt;       // loading bursts are not a reason to drop resolution
    if (scT > .7) { scT = 0; const g = R.gpuMs, hot = g ? g > 12.5 : msAvg > 19.5, cool = g ? g < 10 : msAvg < 17.4; if (hot) R.scale *= .92; else if (cool) R.scale *= 1.06; R.scale = Math.round(clamp(R.scale, .45, R.q.max) * 50) / 50; }
  }
  const chase = s.view === 'chase', sp = Math.hypot(...s.vel);
  cockpitA += ((!chase && s.mode === 'play' ? 1 : 0) - cockpitA) * ease(5, dt); palMix = Math.min(1, palMix + dt * 1.2); s.flash *= Math.exp(-dt * 3.5);
  const b = basis(), asp = R.W / R.H, vf = Math.tan((asp < 1 ? 78 : 62) / 2 * Math.PI / 180) * (1 + .12 * s.boost + .03 * s.thr);
  const j = () => (Math.random() - .5) * s.shake * .012, u = b.u.map(v => v + j()), f = b.f.map(v => v + j());
  const c = { X: s.X, Y: s.Y, y: s.y, sigma: s.sigma, cam: new Float32Array([...b.r, ...u, ...f.map(v => -v)]), fov: [vf * asp, vf], time, cycle: cyc, dens: set.dens, glow: set.glow, pal0, pal1, palMix,
    sun: SUN, cockpit: cockpitA, quads: Cockpit.quads, blur: clamp(s.boost * .8 * sp / 4, 0, 1), flash: s.flash, flashC: s.flashC, yaw: s.yaw, expo: 1.05 };
  // cockpit placement: cover the width, sit on the bottom edge, sway with the stick
  const z = 1.03 + s.boost * .015, hh = Math.max(1, asp / Cockpit.ASPECT) * z, ww = hh * Cockpit.ASPECT / asp, st = s.auto ? 0 : 1;
  c.ckT = [(1 - ww) / 2 - s.roll * .012 + st * stick.x * .012, 1 - hh + (1 - cockpitA) * .5 + (asp < 1 ? .015 : .06) + st * stick.y * .01 + Math.sin(time * .9) * .0016 + s.shake * (Math.random() - .5) * .01, ww, hh];
  if (M.ship) { M.ship.visible = chase; if (chase) poseShip(b); }
  M.moveDust(s.vel, paused ? 0 : dt, clamp(sp * .35, 0, 1) * .8);
  dashT -= dt; if (dashT <= 0 && cockpitA > .01) { dashT = .1; R.uploadHud(Cockpit.draw(s, set.best)); }
  const ok = R.render(c, (w, h, jit) => M.render(w, h, jit, c)); R.timeEnd(); frames++;
  A.update(sp / 2, s.boost, s.walls, s.depth); overlay(c, b); return ok;
}
function poseShip(b) {
  const o = M.ship, v = (a, e, g) => [0, 1, 2].map(i => b.f[i] * a + b.u[i] * e + b.r[i] * g), st = s.auto ? 0 : 1;
  o.position.set(...v(.36, -.085 - st * stick.y * .01, st * stick.x * .03)); o.scale.setScalar(.15);
  const V = o.position.constructor, X = new V(...b.r).negate(), Y = new V(...b.u), Z = new V(...b.f);
  o.matrix.makeBasis(X, Y, Z); o.quaternion.setFromRotationMatrix(o.matrix); o.rotateZ(st * stick.x * .5 + s.roll * .3);
  for (const k of M.jets) { k.position.set(k.userData.k * .2, .02, -.42); k.scale.setScalar(.13 + s.thr * .1 + s.boost * .16 + Math.random() * .02); }
}
function overlay(c, b) {
  const t = s.target, el = $('mark'), live = s.mode === 'play' && !hudHide && !paused;
  document.body.classList.toggle('live', live); el.style.display = 'none'; if (!live) return;
  if (t && !t.done) {
    const [x0, z0] = rel(t), d = [x0 / s.sigma, (t.size * .4 - s.y) / s.sigma, z0 / s.sigma], q = v => v[0] * d[0] + v[1] * d[1] + v[2] * d[2], z = q(b.f);
    let x = q(b.r) / Math.abs(z) / c.fov[0], y = q(b.u) / Math.abs(z) / c.fov[1]; const lowY = s.view === 'cockpit' ? -.3 : -.85;
    if (z < 0) x = Math.sign(x || 1) * 2;
    const off = z < 0 || Math.abs(x) > .92 || y > .8 || y < lowY; x = clamp(x, -.9, .9); y = clamp(y, lowY, .72);
    el.style.display = 'block'; el.classList.toggle('off', off); el.style.transform = `translate(${(x * .5 + .5) * innerWidth}px,${(.5 - y * .5) * innerHeight}px)`;
    const left = Math.log10(Math.max(1, Math.hypot(...d) * s.sigma / (t.size * 2)));
    $('markT').textContent = `Minibrot P-${t.period}`; $('markD').textContent = left > .05 ? `${Math.ceil(10 ** Math.min(left, 3)) >= 1000 ? '10' + Cockpit.sup(Math.round(left)) : Math.ceil(10 ** left)}× deeper` : 'arriving';
  }
  if (frames % 6 === 0) {
    $('sc').textContent = Math.floor(s.score).toLocaleString(); $('mu').textContent = s.auto ? 'Autopilot' : `×${s.mult.toFixed(1)}${s.walls > .35 ? ' canyon run' : ''}`;
    $('dp').textContent = `10${Cockpit.sup(Math.floor(s.depth))}×`; if (s.score > set.best) set.best = Math.floor(s.score);
  }
  $('ret').style.transform = `translate(${innerWidth / 2 + (s.auto ? 0 : stick.x * innerHeight * .16)}px,${innerHeight * .5 - (s.auto ? 0 : stick.y * innerHeight * .16)}px)`;
}

// ---------- input and menus ----------
function setPal(i) {
  i = (i + PALETTES.length) % PALETTES.length; if (palMix > .5) pal0 = pal1; pal1 = i; palMix = 0; set.pal = i; save();
  $('pal').value = i; document.querySelectorAll('.sw').forEach((e, k) => e.classList.toggle('on', k === i));
}
function setAuto(v) {
  if (s.auto === v) return; s.auto = v; s.hover = 0; $('bAuto').classList.toggle('on', v);
  if (!v) { s.thr = Math.max(s.thr, .45); stick.x = stick.y = 0; }
  A.say(v ? 'auto' : 'manual', 1);
}
function launch(auto) {
  A.vol = set.vol; A.start().then(() => A.say('welcome', 0)).catch(e => console.warn(e));
  s.mode = 'play'; document.body.classList.add('playing'); s.view = 'cockpit';
  place(STARTS[0][1], STARTS[0][2], .05); faceCanyon(); s.score = s.found = s.shards = 0; s.maxDepth = Math.floor(-Math.log10(s.sigma / 2.6)); s.thr = .5; flash(1.2, [.6, .9, 1]);
  s.auto = auto; $('bAuto').classList.toggle('on', auto); document.activeElement?.blur();
}
function menu(v) { paused = v; $('panel').classList.toggle('open', v); for (const k in keys) keys[k] = 0; if (!v) save(); A.play('ui', .35); }
function view() { s.view = s.view === 'chase' ? 'cockpit' : 'chase'; A.play('ui', .35); }
function bindUI() {
  PALETTES.forEach(([n, f], i) => {
    $('pal').append(new Option(n, i)); const b = document.createElement('button'); b.className = 'sw'; b.title = n; b.setAttribute('aria-label', n);
    b.style.background = `linear-gradient(90deg,${[0, .2, .4, .6, .8, .99].map(t => `rgb(${f(t).map(v => Math.round(clamp(v, 0, 255)))})`)})`; b.onclick = () => setPal(i); $('sws').append(b);
  });
  setPal(set.pal); palMix = 1; $('pal').onchange = e => setPal(+e.target.value);
  for (const [i, k] of [['spd', 'speed'], ['den', 'dens'], ['glo', 'glow'], ['vol', 'vol']]) { $(i).value = set[k]; $(i).oninput = e => { set[k] = +e.target.value; if (k === 'vol') A.setVol(set.vol); }; }
  $('cyc').checked = set.cycle; $('cyc').onchange = e => set.cycle = e.target.checked;
  $('qual').value = set.quality; $('qual').onchange = e => { set.quality = e.target.value; R.setQuality(set.quality); R.W = 0; save(); };
  $('go').onclick = () => launch(false); $('tour').onclick = () => launch(true); $('bMenu').onclick = () => menu(!paused); $('resume').onclick = () => menu(false); $('bAuto').onclick = () => setAuto(!s.auto); $('bView').onclick = view;
  STARTS.forEach(p => { const b = document.createElement('button'); b.textContent = p[0]; b.onclick = () => { place(p[1], p[2], p[3]); faceCanyon(); s.maxDepth = Math.max(s.maxDepth, Math.floor(-Math.log10(s.sigma / 2.6))); flash(1.2, [.6, .9, 1]); menu(false); }; $('sites').append(b); });
  addEventListener('keydown', e => {
    const k = e.code; if (k === 'Escape' && s.mode === 'play' && !e.repeat) return menu(!paused);
    if (paused || e.target.matches('select,input') || s.mode !== 'play') return;
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(k)) e.preventDefault(); if (e.repeat) return; keys[k] = 1;
    if (k === 'BracketRight') setPal(pal1 + 1); else if (k === 'BracketLeft') setPal(pal1 - 1); else if (k === 'KeyP') { set.cycle = !set.cycle; $('cyc').checked = set.cycle; }
    else if (k === 'KeyC') view(); else if (k === 'KeyT') setAuto(!s.auto); else if (k === 'KeyH') hudHide = !hudHide; else if (k === 'KeyM') A.setVol(A.vol ? 0 : set.vol || .8);
    else if (k === 'KeyF') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    if (s.auto && /^(Arrow.*|Key[WASD])$/.test(k)) setAuto(false);
  });
  addEventListener('keyup', e => keys[e.code] = 0); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; pt.on = false; });
  const cv = R.canvas, dz = v => { const a = Math.abs(v); return a < .06 ? 0 : Math.sign(v) * Math.min(1, (a - .06) / .7) ** 1.35; };
  cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { const q = innerHeight * .5; pt.on = true; pt.x = dz((e.clientX - innerWidth / 2) / q); pt.y = dz(-(e.clientY - innerHeight / 2) / q); }
    else if (pt.id === e.pointerId) { pt.x = clamp((e.clientX - pt.sx) / 70, -1, 1); pt.y = clamp(-(e.clientY - pt.sy) / 70, -1, 1); }
  });
  cv.addEventListener('pointerdown', e => {
    if (s.mode !== 'play') return; if (s.auto) setAuto(false);
    if (e.pointerType === 'mouse') keys.boost = 1; else if (pt.id == null) Object.assign(pt, { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: 0, y: 0, on: true }); else keys.boost = 1;
  });
  const up = e => { if (e.pointerId === pt.id) { pt.id = null; pt.x = pt.y = 0; } else keys.boost = 0; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); document.addEventListener('mouseleave', () => { pt.x = pt.y = 0; });
}

// ---------- boot ----------
function onWorker({ data: m }) {
  if (m.t === 'orbit') { orbBusy = false; if (Math.hypot(toNum(m.x - s.X), toNum(m.y - s.Y)) < 1e4 * s.sigma) applyOrbit(m); return; }
  scanBusy = false; const r = m.r; miss = r ? 0 : Math.min(miss + 1, 14);
  if (r && !s.target && !seen.some(q => q.period === r.period && Math.abs(toNum(q.x - r.x)) < q.size) && Math.hypot(...rel(r)) < s.sigma * 400) { s.target = r; if (s.mode === 'play') { A.play('scan', .3, 4); A.say('target', 40); } }
}
(async () => {
  try {
    R = new Renderer($('c'), set.quality); if (Q.has('scale')) R.scale = +Q.get('scale');
    R.probe = (dx, dz) => at(dx, dz).n; M = new Models(R); W = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    W.onmessage = onWorker; W.onerror = e => { console.error('worker', e.message); orbBusy = scanBusy = false; };
    [R.sky, R.rock, R.cockpit] = await Promise.all(['sky', 'rock', 'cockpit'].map(n => R.image(`assets/${n}.webp`)));
    const gl = R.gl, rp = gl.REPEAT, ce = gl.CLAMP_TO_EDGE;
    for (const [t, u, v] of [[R.sky, rp, ce], [R.rock, rp, rp], [R.cockpit, ce, ce]]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, u); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, v); }
    await M.load(); relic = M.make('relic', 0xffb54a); place(STARTS[0][1], STARTS[0][2], STARTS[0][3]); faceCanyon(); bindUI();
    if (TEST) window.__md = { s, R, M, A, W, step, place, launch, set, setPal, at, hAt, setAuto, menu, view, STARTS, get ref() { return ref; }, get ms() { return msAvg; }, get shards() { return shards; } };
    document.body.classList.add('ready'); last = performance.now(); if (!Q.has('manual')) requestAnimationFrame(frame);
  } catch (e) { console.error(e); $('err').textContent = e.message; document.body.classList.add('failed'); }
})();
