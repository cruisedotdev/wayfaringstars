// Small pure helpers shared by the engine and UI. No DOM access here.

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sum = (arr, f = (x) => x) => arr.reduce((a, x) => a + f(x), 0);
export const deepClone = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));

export function hashStr(str) {
  // FNV-1a 32-bit
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function slug(s) {
  return String(s)
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

export function fmtMoney(n) {
  const sign = n < 0 ? '-' : '';
  return `${sign}¥${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
}

export function signed(n) {
  return n > 0 ? `+${n}` : `${n}`;
}

// Horse-racing margin notation, from a gap in metres (1 length ~ 2.4 m).
export function marginText(metres) {
  const L = metres / 2.4;
  if (L < 0.05) return 'dead heat';
  if (L < 0.1) return 'nose';
  if (L < 0.2) return 'short head';
  if (L < 0.3) return 'head';
  if (L < 0.45) return 'neck';
  if (L >= 10) return 'distance';
  const quarters = Math.round(L * 4);
  const whole = Math.floor(quarters / 4);
  const frac = ['', '¼', '½', '¾'][quarters % 4];
  if (whole === 0) return `${frac} length`;
  return `${whole}${frac} length${whole === 1 && !frac ? '' : 's'}`;
}

export function lengthsShort(metres) {
  const L = metres / 2.4;
  if (L < 0.1) return '—';
  if (L < 1) return ['', '¼', '½', '¾'][Math.max(1, Math.round(L * 4))] || '¾';
  return L >= 20 ? '20+' : (Math.round(L * 4) / 4).toString().replace('.25', '¼').replace('.5', '½').replace('.75', '¾');
}

export function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export function titleCase(s) {
  return String(s).replace(/\b\w/g, (c) => c.toUpperCase());
}

export function pickWeighted(rng, items, weightFn) {
  const weights = items.map(weightFn);
  const total = weights.reduce((a, b) => a + Math.max(0, b), 0);
  if (total <= 0) return null;
  let r = rng.next() * total;
  for (let i = 0; i < items.length; i++) {
    r -= Math.max(0, weights[i]);
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}
