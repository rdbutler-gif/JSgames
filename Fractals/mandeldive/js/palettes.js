// The 12 palettes from fractal_viewer.html, baked to a 256-wide lookup so cycling is a texture offset.
function hsl(h, s, l) {
  h %= 360; s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
export const PALETTES = [
  ['Hue Rainbow', t => hsl(t * 360, 100, 50)],
  ['Fire', t => t < .25 ? [0, 0, t * 4 * 255] : t < .5 ? [0, (t - .25) * 4 * 255, 255] : t < .75 ? [(t - .5) * 4 * 255, 255, (1 - (t - .5) * 4) * 255] : [255, 255, 0]],
  ['Cool Blues', t => [50 + t * 150, 150 + t * 100, 255]],
  ['Grayscale', t => [t * 255, t * 255, t * 255]],
  ['Purple Haze', t => [100 + t * 155, 50 + t * 100, 200 + t * 55]],
  ['Sunset', t => t < .5 ? [255, 100 + t * 200, 50 + t * 100] : [255 - (t - .5) * 200, 200 - (t - .5) * 300, 100 + (t - .5) * 100]],
  ['Ocean', t => [t * 100, 50 + t * 200, 100 + t * 155]],
  ['Hot Lava', t => t < .3 ? [t * 3.33 * 255, 0, 0] : t < .6 ? [255, (t - .3) * 3.33 * 255, 0] : [255, 255, (t - .6) * 2.5 * 255]],
  ['Aurora', t => t < .33 ? [0, t * 600, t * 450] : t < .66 ? [(t - .33) * 300, 200 - (t - .33) * 300, 150] : [100, (t - .66) * 150, 150 + (t - .66) * 315]],
  ['Neon', t => hsl(t * 360, 100, 50 + t * 10)],
  ['Twilight', t => t < .5 ? [20 + t * 120, 20 + t * 80, 80 + t * 200] : [80 + (t - .5) * 300, 60 - (t - .5) * 60, 180 - (t - .5) * 200]],
  ['Candy Pastel', t => t < .25 ? [255, t * 800, t * 600] : t < .5 ? [255 - (t - .25) * 600, 200, 150] : t < .75 ? [100, 200 - (t - .5) * 600, 150 + (t - .5) * 400] : [100, 50, 250 - (t - .75) * 400]],
];
export const PW = 256;
const c8 = v => Math.max(0, Math.min(255, Math.round(v)));
export function paletteRow(i) {
  const f = PALETTES[i][1], o = new Uint8Array(PW * 4), e = 0.1;
  for (let x = 0; x < PW; x++) {
    const t = x / PW; let c = f(t);
    if (t > 1 - e) {                       // ease the wrap so cycling has no hard seam in 3D
      const k = (t - 1 + e) / e, s = k * k * (3 - 2 * k), z = f(0); c = c.map((v, j) => v + (z[j] - v) * s);
    }
    o.set([c8(c[0]), c8(c[1]), c8(c[2]), 255], x * 4);
  }
  return o;
}
