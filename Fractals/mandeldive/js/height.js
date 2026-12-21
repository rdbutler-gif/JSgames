// CPU twin of the GPU terrain function (shaders.js TILE_FS). Keep the two in step.
export const LNR = 6, R2 = Math.exp(12), K = 1.5, CAP = 0.6;
const TAU = Math.PI * 2;
const G = a => 0.55 * Math.cos(a) + 0.3 * Math.cos(2 * a + 1) + 0.15 * Math.cos(5 * a + 2);
const hs = n => { let h = Math.imul(n, 2654435761 | 0) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519 | 0) >>> 0; h ^= h >>> 13; return (h & 65535) / 65535; };
export const out = { open: false, n: 0, h: 0, d: 0, mu: 0, inside: false };

// orbit: Float64Array, dcx/dcy: offset from the reference point
export function evalPoint(orbit, dcx, dcy, maxIter) {
  const len = orbit.length / 2;
  let ex = 0, ey = 0, m = 0, dx = 0, dy = 0, px = 1, py = 0, zx = 0, zy = 0, r2 = 0, n = 0;
  out.open = false; out.inside = true; out.h = out.d = 0; out.mu = maxIter;
  for (; n < maxIter; n++) {
    const Zx = orbit[2 * m], Zy = orbit[2 * m + 1];
    zx = Zx + ex; zy = Zy + ey; r2 = zx * zx + zy * zy;
    if (r2 > R2) { out.inside = false; break; }
    let t = 2 * (zx * dx - zy * dy) + 1; dy = 2 * (zx * dy + zy * dx); dx = t;
    if (n > 0) {
      t = 2 * (zx * px - zy * py); py = 2 * (zx * py + zy * px); px = t;
      if (px * px + py * py < 1e-8) { out.n = n; return out; }
    }
    t = 2 * (Zx * ex - Zy * ey) + ex * ex - ey * ey + dcx;
    ey = 2 * (Zx * ey + Zy * ex) + 2 * ex * ey + dcy; ex = t; m++;
    if (m >= len) { ex += 0; m = len - 1; }
    const wx = orbit[2 * m] + ex, wy = orbit[2 * m + 1] + ey;
    if (m === len - 1 || wx * wx + wy * wy < ex * ex + ey * ey) { ex = wx; ey = wy; m = 0; }
  }
  out.n = n;
  if (out.inside) { out.open = true; return out; }   // ran out of iterations: undecided, not proven interior
  const r = Math.sqrt(r2), lr = Math.log(r), f = 1 - Math.log2(lr / LNR), a = Math.atan2(zy, zx);
  const d = r * lr / Math.hypot(dx, dy), g = G(a) * (1 - f) + G(2 * a) * f;
  const q = hs(n) * (1 - f) + hs(n + 1) * f, q2 = hs(n + 7919) * (1 - f) + hs(n + 7920) * f;
  const mod = 1 + (0.03 + 0.11 * q2) * Math.sin(TAU * f) + 0.05 * q * Math.sin(2 * TAU * f + 1) + (0.008 + 0.085 * q * q) * g;
  out.d = d; out.mu = n + f; out.h = K * d * mod / (1 + d / CAP);
  return out;
}
