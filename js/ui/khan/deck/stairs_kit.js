// What the staircase, the waiting room and lost and found have in common (Agnes Khan's horror; docs/khan/HORROR17.md): light that's painted on with the shadows in it, and numbers.
//
//   dice(seed)               → () => 0…1, the same ones every time       pick(r, list)   mix(r, list)
//   ready(G)                 the materials from under the stands (stands.js): concrete, screed, vinyl, block, steel. Before anything's made out of them
//   paint(m, L, clear)       the same as bake() in stands.js, and clear(l, x, y, z) says how much of lamp l gets there, 0 to 1. L.amb: how light it is without any lamps
//   light(L, x, y, z, clear) how bright something is that's standing there, for the tint of an item that was painted somewhere else
//   digits(m, P, n, o)       a number that's been painted on with a stencil. o: { h, sh, color }. It faces +c
//   seven(m, P, n, o)        one digit out of seven strips of light, h high, and -1 is none. off: true makes the ones that aren't lit
//   aside(W, S)              what's said over the picture, one after the other. A.tell(line): what there is to hear, for whoever can't. A.whisper(line): Khan. A.step() every frame
import { textures } from '../places.js';
import { blank, look6, another, kVal } from '../stands.js';
import { ease } from '../view.js';
import { LONG } from '../whisper.js';

export const dice = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const pick = (r, l) => l[Math.floor(r() * l.length)];
export const mix = (r, l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; };
export const ready = (G) => { blank(G); stencil(); };

// ───────────────────────── the light ─────────────────────────
const lit = (name) => { const t = textures(`${name}~`); if (!t.lit) Object.assign(t, textures(name), { mode: 1, gain: 1, bump: 0, lit: true }); return `${name}~`; };
// One lamp, on something at x, y, z that faces a, b, c. l.long: a tube, along z or across it.
function one(l, x, y, z, a, b, c, both, clear) {
  let dx = l.x - x; const dy = l.y - y; let dz = l.z - z; if (l.long) { const e = l.long / 2; if (l.across) dx = Math.abs(dx) < e ? 0 : dx - Math.sign(dx) * e; else dz = Math.abs(dz) < e ? 0 : dz - Math.sign(dz) * e; }
  const r2 = dx * dx + dy * dy + dz * dz; if (r2 > (l.far2 || 400)) return 0; let d = (a * dx + b * dy + c * dz) / Math.sqrt(r2 + 1e-6); if (both) d = Math.abs(d); const v = l.i * (Math.max(0, d) * 0.88 + 0.12) / (1 + l.k * r2); if (v < 0.004) return 0;
  return clear ? v * clear(l, x, y, z) : v;
}
export function paint(m, L, clear = null) {
  const two = new Map(); for (const [l, a, b] of m.two || []) { if (!two.has(l)) two.set(l, []); two.get(l).push([a, b]); } const id = another(); const amb = L.amb ?? 0.05;
  for (const [mat, l] of [...m.parts]) {
    if (textures(mat).mode) continue; const t = two.get(l) || []; let k = 0;
    for (let i = 0; i < l.length; i += 9) {
      while (k < t.length && i >= t[k][1]) k += 1; const both = k < t.length && i >= t[k][0]; const n = look6(l, i, both ? id + 1 : id); if (n < 0) { l[i + 8] *= kVal[~n]; continue; }
      let [a, b, c] = [l[i + 3], l[i + 4], l[i + 5]]; const q = 1 / (Math.sqrt(a * a + b * b + c * c) || 1); a *= q; b *= q; c *= q; const e = both ? 0 : 0.02; let s = amb * (0.7 + 0.3 * b); for (const p of L) s += one(p, l[i] + a * e, l[i + 1] + b * e, l[i + 2] + c * e, a, b, c, both, clear); kVal[n] = s; l[i + 8] *= s;
    }
    m.parts.delete(mat); m.parts.set(lit(mat), l);
  }
  return m;
}
export const light = (L, x, y, z, clear = null, k = 1) => { let s = (L.amb ?? 0.05) * 2.5; for (const l of L) s += one(l, x, y, z, 0, 1, 0, false, clear) + one(l, x, y, z, 0, 0, 1, true, clear) + one(l, x, y, z, 1, 0, 0, true, clear); const v = Math.max(0.05, Math.min(2.4, k * s / 1.25)); return [v, v, v]; };

// ───────────────────────── numbers ─────────────────────────
// Ten of them next to each other in one picture, drawn as strokes with the gaps that a stencil leaves, and worn off a little.
const [CW, CH] = [128, 256];
const STROKES = { 0: [[[36, 70], [64, 44], [92, 70], [92, 186], [64, 212], [36, 186], [36, 70]]], 1: [[[44, 74], [70, 46], [70, 212]]], 2: [[[36, 82], [48, 52], [80, 50], [92, 82], [86, 116], [38, 210], [94, 210]]], 3: [[[36, 60], [66, 44], [92, 72], [86, 108], [60, 122], [92, 142], [92, 184], [66, 212], [36, 196]]], 4: [[[78, 212], [78, 46], [32, 156], [100, 156]]], 5: [[[90, 48], [42, 48], [38, 118], [70, 108], [94, 136], [90, 188], [64, 212], [36, 196]]], 6: [[[88, 60], [62, 46], [38, 90], [36, 176], [64, 212], [92, 180], [88, 134], [62, 120], [38, 142]]], 7: [[[34, 48], [94, 48], [56, 212]]], 8: [[[64, 122], [38, 96], [42, 58], [64, 44], [86, 58], [90, 96], [64, 122], [34, 156], [40, 198], [64, 212], [88, 198], [94, 156], [64, 122]]], 9: [[[40, 196], [66, 212], [90, 168], [92, 82], [64, 44], [36, 78], [40, 122], [66, 136], [90, 114]]] };
function stencil() {
  const T = textures('dkdigits'); if (T.canvas) return; const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d', { willReadFrequently: true }); g.lineWidth = 21; g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = '#fff';
  for (let n = 0; n < 10; n++) { const [ox, oy] = [(n % 8) * CW, Math.floor(n / 8) * CH]; for (const s of STROKES[n]) { g.beginPath(); s.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](ox + x, oy + y)); g.stroke(); } if (n !== 1 && n !== 7 && n !== 4) { g.clearRect(ox + 60, oy + 24, 7, 46); g.clearRect(ox + 60, oy + 190, 7, 46); } else g.clearRect(ox, oy + 126, CW, 7); }
  const im = g.getImageData(0, 0, 1024, 512); const F = textures('fog'); const nz = (x, y) => F.data[((y & (F.size - 1)) * F.size) + (x & (F.size - 1))] / 255;
  for (let y = 0; y < 512; y++) for (let x = 0; x < 1024; x++) { const i = (y * 1024 + x) * 4; const worn = nz(x * 3, y * 3) * 0.6 + nz(x + 40, y + 9) * 0.6; const v = 34 + 24 * nz(x * 5, y * 5); im.data[i] = im.data[i + 1] = im.data[i + 2] = v; if (worn > 0.86) im.data[i + 3] = 0; }
  g.putImageData(im, 0, 0); delete T.data; Object.assign(T, { canvas: cv, once: true, mode: 0, gain: 1, bump: 0, skin: [0, 0, 1] });
}
export function digits(m, P, n, { h = 0.7, sh = 1 } = {}) {
  const s = String(n); const w = h * CW / CH; const W = s.length * w * 0.86; [...s].forEach((d, i) => { const x0 = -W / 2 + i * w * 0.86 - w * 0.07; const [cx, cy] = [d % 8, Math.floor(d / 8)]; m.quad('dkdigits', P(x0, -h / 2, 0), P(x0 + w, -h / 2, 0), P(x0 + w, h / 2, 0), P(x0, h / 2, 0), { uv: [cx / 8, 1 - (cy + 1) / 2, (cx + 1) / 8, 1 - cy / 2], sh }); });
}
// Which of the strips are on: across the top, right, right, across the bottom, left, left, and across the middle.
const SEG = [0b0111111, 0b0000110, 0b1011011, 0b1001111, 0b1100110, 0b1101101, 0b1111101, 0b0000111, 0b1111111, 0b1101111];
export function seven(m, P, n, { h = 0.2, t = 0.13, lean = 0.07, off = false, sh = 1, mat = 'glow' } = {}) {
  const [w, H, T] = [h * 0.5, h, h * t]; const S = (x, y) => P(x + y * lean, y, 0); const bar = (x0, y0, x1, y1) => { const up = Math.abs(y1 - y0) > Math.abs(x1 - x0); const g = T * 0.62; const [a, b] = up ? [[x0, y0 + g], [x1, y1 - g]] : [[x0 + g, y0], [x1 - g, y1]]; const e = T / 2; const L = up ? [[a[0], a[1] - e], [a[0] + e, a[1]], [b[0] + e, b[1]], [b[0], b[1] + e], [b[0] - e, b[1]], [a[0] - e, a[1]]] : [[a[0] - e, a[1]], [a[0], a[1] - e], [b[0], b[1] - e], [b[0] + e, b[1]], [b[0], b[1] + e], [a[0], a[1] + e]]; const q = L.map(([x, y]) => S(x, y)); for (let i = 1; i < 5; i++) m.tri(off ? 'dark' : mat, q[0], q[i], q[i + 1], [0, 0], [0.01, 0], [0, 0.01], off ? 2.2 : sh); };
  const [x, y] = [w / 2, H / 2]; const B = [[-x, y, x, y], [x, 0, x, y], [x, -y, x, 0], [-x, -y, x, -y], [-x, -y, -x, 0], [-x, 0, -x, y], [-x, 0, x, 0]]; B.forEach((b, i) => { if (off || (n >= 0 && (SEG[n] >> i) & 1)) bar(...b); });
}

// ───────────────────────── what's said ─────────────────────────
export function aside(W, S) {
  const next = []; const said = new Set(); let until = 0; const add = (t, own, again) => { if (!again && said.has(t)) return false; said.add(t); next.push([t, own]); return true; };
  return { tell: (t, again = false) => add(t, false, again), whisper: (t) => add(t, true, false), has: (t) => said.has(t), get busy() { return next.length > 0 || performance.now() < until; }, drop() { next.length = 0; },
    step() { const now = performance.now(); if (!next.length || now < until + 350) return; const [t, own] = next.shift(); const ms = own ? LONG(t) + 500 : Math.min(6200, Math.max(2700, t.length * 74)); until = now + ms; if (own) W.say(t); else S.say(t, { ms: ms + 400 }); } };
}
export { ease };
