// High-precision reference orbits and minibrot (nucleus) finding. Pure math: runs in the worker and in tests.
import { FP, toFix, toNum } from './fixed.js';

export function refOrbit(cx, cy, maxIter, bits = FP) {
  const sh = BigInt(FP - bits), B = BigInt(bits), B1 = B - 1n;
  const a = cx >> sh, b = cy >> sh, k = 2 ** -(bits / 2);
  const out = new Float64Array((maxIter + 1) * 2);
  let x = 0n, y = 0n, n = 0;
  for (; n <= maxIter; n++) {
    const fx = Number(x) * k * k, fy = Number(y) * k * k;
    out[2 * n] = fx; out[2 * n + 1] = fy;
    if (fx * fx + fy * fy > 1e6) { n++; break; }
    const ny = ((x * y) >> B1) + b;
    x = (((x + y) * (x - y)) >> B) + a;
    y = ny;
  }
  return out.slice(0, n * 2);
}

// Smallest period of a nucleus inside the disc (c, r): first n where |z_n| < r |dz_n/dc|
export function findPeriod(cx, cy, r, maxIter) {
  const o = refOrbit(cx, cy, maxIter), len = o.length / 2;
  let dx = 0, dy = 0;
  for (let n = 1; n < len; n++) {
    const zx = o[2 * n - 2], zy = o[2 * n - 1];
    const t = 2 * (zx * dx - zy * dy) + 1; dy = 2 * (zx * dy + zy * dx); dx = t;
    const X = o[2 * n], Y = o[2 * n + 1];
    if (Math.hypot(X, Y) < r * Math.hypot(dx, dy)) return n;
    if (X * X + Y * Y > 1e4) return 0;
  }
  return 0;
}

export function newtonNucleus(cx, cy, p, steps = 40) {
  const B = BigInt(FP), B1 = B - 1n;
  for (let s = 0; s < steps; s++) {
    let x = 0n, y = 0n, dx = 0, dy = 0;
    for (let i = 0; i < p; i++) {
      const fx = toNum(x), fy = toNum(y);
      const t = 2 * (fx * dx - fy * dy) + 1; dy = 2 * (fx * dy + fy * dx); dx = t;
      const ny = ((x * y) >> B1) + cy; x = (((x + y) * (x - y)) >> B) + cx; y = ny;
      if (Math.abs(fx) > 1e3 || Math.abs(fy) > 1e3) return null;
    }
    const zx = toNum(x), zy = toNum(y), m = dx * dx + dy * dy;
    if (!(m > 0) || !isFinite(m)) return null;
    const sx = (zx * dx + zy * dy) / m, sy = (zy * dx - zx * dy) / m;
    cx -= toFix(sx); cy -= toFix(sy);
    if (Math.hypot(sx, sy) < 1e-50) return [cx, cy];
    if (Math.hypot(sx, sy) > 2) return null;
  }
  return [cx, cy];
}

// Size (and orientation) of the minibrot with this nucleus, relative to the main set.
export function nucleusSize(cx, cy, p) {
  const o = refOrbit(cx, cy, p);
  let lx = 1, ly = 0, bx = 1, by = 0;
  for (let i = 1; i < p; i++) {
    const zx = 2 * o[2 * i], zy = 2 * o[2 * i + 1];
    const t = lx * zx - ly * zy; ly = lx * zy + ly * zx; lx = t;
    const m = lx * lx + ly * ly; bx += lx / m; by -= ly / m;
  }
  const l2x = lx * lx - ly * ly, l2y = 2 * lx * ly;
  const qx = bx * l2x - by * l2y, qy = bx * l2y + by * l2x;
  return 1 / Math.hypot(qx, qy);
}

export function scanNucleus(cx, cy, r, dirx, diry, maxIter, minSize, maxSize = r * 4) {
  const tries = [[0, 0, 1], [0, 0, .35], [dirx, diry, .5], [0, 0, 3], [0, 0, .12], [2 * dirx, 2 * diry, 1.5], [0, 0, 8]];
  let best = null;
  for (const [ox, oy, k] of tries) {
    const x = cx + toFix(ox * r), y = cy + toFix(oy * r);
    const p = findPeriod(x, y, r * k, maxIter);
    if (p < 3) continue;
    const n = newtonNucleus(x, y, p); if (!n) continue;
    const dist = Math.hypot(toNum(n[0] - cx), toNum(n[1] - cy));
    if (dist > r * 60) continue;
    const size = nucleusSize(n[0], n[1], p);
    if (!(size > minSize) || size > maxSize) continue;
    const c = { x: n[0], y: n[1], period: p, size, dist };
    if (!best || dist < best.dist) best = c;
    if (best && best.dist < r * 4) break;
  }
  return best;
}
