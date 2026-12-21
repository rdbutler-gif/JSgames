// Fixed-point helpers: positions are BigInts with FP fractional bits.
export const FP = 192;
export const FPn = 192n;
const TWO = 2 ** 96;
export function toFix(v) {            // double -> fixed, exact for any |v| >= 2^-192
  if (!v) return 0n;
  return BigInt(Math.trunc(v * TWO * TWO));
}
export function toNum(b) {            // fixed -> double
  return Number(b) / TWO / TWO;
}
export function parseFix(s) {         // decimal string -> fixed
  let neg = false; s = String(s).trim();
  if (s[0] === '-') { neg = true; s = s.slice(1); }
  const [i, f = ''] = s.split('.');
  const v = (BigInt(i + f) << FPn) / 10n ** BigInt(f.length);
  return neg ? -v : v;
}
export function fmtFix(b, digits) {   // fixed -> decimal string
  const neg = b < 0n; if (neg) b = -b;
  const q = (b * 10n ** BigInt(digits)) >> FPn;
  const s = q.toString().padStart(digits + 1, '0');
  return (neg ? '-' : '+') + s.slice(0, -digits) + '.' + s.slice(-digits);
}
