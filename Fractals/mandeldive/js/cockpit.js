// Cockpit instruments: one 1024x1024 canvas holding the three dashboard screens.
import { fmtFix } from './fixed.js';
const W = 2560, H = 1440;
const SCREENS = [ // corner pixels of each screen in assets/cockpit.webp (TL, TR, BR, BL)
  [[949, 943], [1609, 943], [1621, 1241], [938, 1241]],
  [[355, 1067], [783, 1048], [789, 1262], [354, 1293]],
  [[1775, 1049], [2204, 1068], [2205, 1293], [1770, 1262]],
];
export const ASPECT = W / H;
function homog(q) { // image quad -> unit square, column-major for GLSL
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q.map(([x, y]) => [x / W, y / H]);
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
  const D = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / D, h = (dx1 * sy - sx * dy1) / D;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
  return [e - f * h, f * g - d, d * h - e * g, c * h - b, a - c * g, b * g - a * h, b * f - c * e, c * d - a * f, a * e - b * d];
}
export const quads = new Float32Array(SCREENS.flatMap(homog));
export const sup = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] ?? (c === '-' ? '⁻' : c)).join('');

const cv = document.createElement('canvas'); cv.width = cv.height = 1024;
const x = cv.getContext('2d');
const F = (n, w = 500) => `${w} ${n}px Bahnschrift, "Segoe UI", sans-serif`;
const T = (t, a, b, c = '#9fe8f2', f = F(22), al = 'left') => { x.font = f; x.fillStyle = c; x.textAlign = al; x.fillText(t, a, b); };
const DIM = '#6fb9c6', HI = '#f2feff', AMB = '#ffc46b', clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function draw(s, best) {
  const h = 1024 * .45, o = h, w = 512;
  x.clearRect(0, 0, 1024, 1024);
  // center: overlays on the live terrain chart
  x.strokeStyle = '#8ff6ff'; x.lineWidth = 4; x.beginPath();
  x.moveTo(512, h * .62); x.lineTo(499, h * .73); x.lineTo(512, h * .70); x.lineTo(525, h * .73); x.closePath(); x.stroke();
  T('TERRAIN', 30, 44, DIM); T(s.inside ? 'LAKE' : 'CANYON', 30, 80, '#e7fbff', F(28, 700));
  T('ITERATIONS', 994, 44, DIM, F(22), 'right'); T(Math.round(s.mu).toLocaleString(), 994, 80, '#e7fbff', F(32, 700), 'right');
  T('RE  ' + fmtFix(s.X, 20), 30, h - 46, '#b7eef5', F(20)); T('IM  ' + fmtFix(s.Y, 20), 30, h - 20, '#b7eef5', F(20));
  if (s.target) { T('MINIBROT', 994, h - 52, AMB, F(20), 'right'); T('P-' + s.target.period, 994, h - 20, '#ffe1ac', F(30, 700), 'right'); }
  // left: depth and throttle
  const m = 2.6 / s.sigma, e = Math.max(0, Math.floor(Math.log10(m)));
  T('MAGNIFICATION', 34, o + 46, DIM, F(24));
  T(e < 4 ? m.toFixed(e < 2 ? 1 : 0) + '×' : (m / 10 ** e).toFixed(1) + ' × 10' + sup(e), 34, o + 104, HI, F(54, 700));
  T('DEPTH', 34, o + 156, DIM); x.fillStyle = '#12303a'; x.fillRect(34, o + 172, w - 68, 20);
  const g = x.createLinearGradient(34, 0, w - 34, 0); g.addColorStop(0, '#35e0ee'); g.addColorStop(.6, '#b667ff'); g.addColorStop(1, '#ffab4a');
  x.fillStyle = g; x.fillRect(34, o + 172, (w - 68) * clamp(s.depth / 25, 0, 1), 20);
  for (let i = 1; i < 5; i++) { x.fillStyle = '#02080b'; x.fillRect(34 + (w - 68) * i / 5, o + 172, 3, 20); }
  T('THROTTLE', 34, o + 238, DIM);
  for (let i = 0; i < 20; i++) { x.fillStyle = i < s.thr * 20 ? (s.boost > .3 ? '#ffab4a' : '#35e0ee') : '#12303a'; x.fillRect(34 + i * 22.3, o + 254, 16, 24); }
  // right: score
  T('SCORE', w + 30, o + 46, DIM, F(24)); T(Math.floor(s.score).toLocaleString(), w + 30, o + 104, HI, F(56, 700));
  T(s.auto ? 'AUTO' : '×' + s.mult.toFixed(1), w + 482, o + 104, AMB, F(44, 700), 'right');
  T('MINIBROTS', w + 30, o + 166, DIM); T(s.found, w + 30, o + 212, HI, F(42, 700));
  T('SHARDS', w + 220, o + 166, DIM); T(s.shards, w + 220, o + 212, HI, F(42, 700));
  T('BEST', w + 30, o + 270, DIM); T(Math.floor(best).toLocaleString(), w + 110, o + 270, '#b7eef5', F(24));
  return cv;
}
