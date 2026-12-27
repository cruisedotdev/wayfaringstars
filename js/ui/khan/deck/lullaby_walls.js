// The inside of the walls (lullaby.js): Agnes Khan's horror, docs/khan/HORROR18.md. It's what a builder sees and nobody else does: the backs of the laths, with the plaster
// that's been squeezed through between them, the posts, wires on knobs, the backs of the sockets, pipes with cloth around them, and wool. Further in it isn't that building any more.
//
//   way(legs, bits)        where the voice goes along the wall, and what's lit there. P(u, out) · near(cam) · mid(u), dir(u): the middle of the way she walks · light(at, k, wide, o)
//   crack(G, pts, sgn, seed)      one of those in plaster, from the side that people live on
//   cavity(E, o) → seg     a stretch of it. o: { len, W, s (which side the voice is on), turn, inn, gap, kind: 'lath' | 'pipes' | 'wool' | 'ger', seed, peeps }
//   dressed                a bed, and slept: somebody's got out of it
//
// On High the laths are boards with edges and the plaster hangs out over them. On Low it's a picture of that on a flat wall.
import { mat4 } from '../gl.js';
import { mesh, textures, bedFrame } from '../places.js';
import { level } from '../light.js';
import { at as spot, pillow, mattress } from '../models.js';
import { cover, stuff } from '../cloth.js';
import { dice, noise, skin, block, turned, tubeOf } from '../shape.js';
import { side } from '../odd.js';
import * as I from '../indoors.js';
import { clamp, ease } from '../view.js';

const PI = Math.PI; export const mid = (a, b, t) => a + (b - a) * t; const hi = () => level() > 1; const HW = 0.35; // half of how wide a gap in a wall is
export const lampAt = (x, y, z, o = {}) => ({ x, y, z, i: 0, k: 0.55, far: 40, cast: false, r: 0.12, pri: 4, ...o });
export const GAPH = 2.15;

// ───────────────────────── what it's made of ─────────────────────────
const tn = (u, v, p, q, s) => { const [x, y] = [u * p, v * q]; const [i, j] = [Math.floor(x), Math.floor(y)]; const [a, b] = [ease(x - i), ease(y - j)]; const d = (e, f) => dice(((e % p) + p) % p, ((f % q) + q) % q, s); return mid(mid(d(i, j), d(i + 1, j), a), mid(d(i, j + 1), d(i + 1, j + 1), a), b); };
const B = 1.6; const PITCH = 0.05; const LATH = 0.034; const H = 2.6; const CELL = 0.05; const N = Math.round(H / PITCH); // a stretch of it from one post to the next, how far apart the laths are, how high one is, and how high the wall is
// Is there any plaster between these two laths, here? v: which of the four kinds of wall it is. More of it's gone at the height of her eyes.
const HOLE = { v: 3, a: [0.46, 1.14], b: [1.12, 1.6] }; const inHole = (v, a, b) => v === HOLE.v && a > HOLE.a[0] - 0.05 * dice(b * 40, 3) && a < HOLE.a[1] + 0.05 * dice(b * 40, 4) && b > HOLE.b[0] && b < HOLE.b[1];
const open = (v, i, a) => { const y = i * PITCH; if (a < 0.06 || a > B - 0.06 || i < 3) return false; return noise(a * 3.1 + v * 17, i * 0.33 + 5, 40 + v) > 0.76 - 0.13 * Math.exp(-(((y - 1.4) / 0.5) ** 2)); };
const PICS = {
  // Sawn, and never planed. The marks of the saw go across it.
  lullabyLath: { n: 256, m: 0.6, skin: [0.004, 0, 1], f: (u, v) => 0.4 + 0.2 * (tn(u, v, 5, 60, 1) - 0.5) + 0.16 * (tn(u, v, 12, 128, 2) - 0.5) + 0.07 * Math.sin(u * 2 * PI * 46 + 2.4 * tn(u, v, 7, 5, 3)) - 0.16 * ease((tn(u, v, 6, 24, 4) - 0.8) * 9) },
  // The plaster, with hair in it so that it holds together.
  lullabyKey: { n: 256, m: 0.4, skin: [0.007, 0, 1], f: (u, v) => { const g = tn(u, v, 26, 26, 5); const hair = Math.abs(tn(u, v, 9, 9, 6) - 0.5); return 0.6 + 0.2 * (g - 0.5) + 0.22 * (tn(u, v, 70, 70, 7) - 0.5) - (hair < 0.012 ? 0.26 : 0) - (tn(u, v, 40, 40, 8) > 0.86 ? 0.2 : 0); } },
  lullabyWool: { n: 256, m: 0.7, skin: [0.016, 0, 1], f: (u, v) => { const a = tn(u, v, 6, 14, 9); return 0.5 + 0.34 * (a - 0.5) + 0.3 * (Math.abs(tn(u + 0.1 * a, v, 16, 40, 10) - 0.5) * 2 - 0.4) + 0.22 * (tn(u, v, 100, 60, 11) - 0.5); } },
  // Felt with a light behind it. It's as light as whatever it's told (mode 1).
  lullabyFelt: { n: 128, m: 0.5, mode: 1, gain: 1.5, f: (u, v) => 0.62 + 0.5 * (tn(u, v, 9, 9, 12) - 0.5) + 0.34 * (tn(u, v, 38, 38, 13) - 0.5) },
  // All of it at once, for Low: the laths, and the plaster hanging out between them.
  lullabyWall: { n: 256, m: B, skin: [0.03, 0, 1], f: (u, v) => { const q = (v * B / PITCH) % 1; const i = Math.floor(v * B / PITCH); if (q > LATH / PITCH) return open(0, i + 18, u * B) ? 0.02 : 0.62 + 0.2 * tn(u, v, 40, 64, 14); const e = Math.min(q, LATH / PITCH - q); const sag = q > LATH / PITCH - 0.16 - 0.26 * tn(u, v, 30, 32, 15) && !open(0, i + 18, u * B); return sag ? 0.6 : (0.3 + 0.12 * dice(i, 3) + 0.1 * (tn(u, v, 10, 128, 16) - 0.5)) * (e < 0.08 ? 0.5 : 1); } },
};
export function materials() {
  const { scale } = mesh(); if (scale.lullabyLath) return;
  for (const [name, R] of Object.entries(PICS)) { const { n } = R; const data = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) data[y * n + x] = Math.round(clamp(R.f(x / n, y / n), 0, 1) * 255); Object.assign(textures(name), { size: n, data, mode: R.mode || 0, gain: R.gain ?? 1, bump: 0, once: false, skin: R.skin }); scale[name] = R.m; }
}
// ───────────────────────── where the voice goes ─────────────────────────
// legs: [[x, z], …] along a wall, and sgn: which side of that the room's on. bits: [{ u, it, base }], everything on it that can be lit by itself. base: how light it is there when nobody's humming.
export function way(pts, sgn, bits, W = 0.5) {
  const legs = []; let len = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; legs.push({ a, d, l, from: len, n: [-d[1] * sgn, d[0] * sgn] }); len += l; }
  const leg = (u) => legs.find((q) => u <= q.from + q.l) || legs.at(-1); const P = (u, out = 0) => { const g = leg(u); const v = clamp(u, 0, len) - g.from; return { x: g.a[0] + g.d[0] * v + g.n[0] * out, z: g.a[1] + g.d[1] * v + g.n[1] * out, n: g.n }; };
  return { len, legs, P, bits, mid: (u) => P(u, W), dir: (u) => leg(u).d,
    // at: where it's humming, k: how bright. dim: what's left of the light in the rooms. hide: [u, how far], and it's dark everywhere past that.
    light(at, k, wide = 0.8, { dim = 1, hide = null } = {}) { for (const b of bits) { let g = (b.base || 0) * dim + k * Math.exp(-(((b.u - at) / wide) ** 2)); if (hide && Math.abs(b.u - hide[0]) > hide[1]) g = 0; b.it.on = g > 0.012; b.it.gain = g; } },
    near(c) { let best = [1e9, 0]; for (let u = 0; u <= len; u += 0.12) { const p = P(u, W); const d = Math.hypot(p.x - c.x, p.z - c.z); if (d < best[0]) best = [d, u]; } return best[1]; } };
}
// Along pts on a wall, at about the height of her eyes. fat: where it's come open, and something can be seen going by.
const PIECE = 0.3;
export function crack(G, pts, sgn, seed, { fat = null, W } = {}) {
  const C = way(pts, sgn, [], W); const { len, P, legs, bits } = C;
  const ends = (u) => ease(Math.min(u, len - u) / 0.7); const y = (u) => 1.37 + ends(u) * (0.13 * Math.sin(u * 0.9 + seed) + 0.07 * Math.sin(u * 2.3 + seed * 2)) + 0.035 * (dice(Math.round(u / 0.075), seed) - 0.5) * 2; const w = (u) => 0.007 + 0.017 * dice(Math.round(u / 0.075), seed + 3) + (fat && Math.abs(u - fat) < 0.6 ? 0.05 * ease(1 - Math.abs(u - fat) / 0.6) : 0);
  const dark = mesh(); const items = []; const strip = (m, mat, u, v, more, o, sh) => { const [a, b] = [P(u, o), P(v, o)]; const [p, q] = [y(u), y(v)]; const [c, d] = [w(u) + more, w(v) + more]; m.quad(mat, [a.x, p - c, a.z], [b.x, q - d, b.z], [b.x, q + d, b.z], [a.x, p + c, a.z], { sh }); };
  // Little ones that go off to the side.
  const twig = (m, mat, u, more, o, sh) => { const k = Math.round(u / 0.075); if (dice(k, seed + 5) > 0.13) return; const up = dice(k, seed + 6) < 0.5 ? -1 : 1; let [a, b] = [u, y(u)]; for (let i = 0; i < 4; i++) { const [c, e] = [a + 0.07 * (dice(k + i, seed + 7) - 0.3), b + up * (0.05 + 0.07 * dice(k + i, seed + 8))]; const [p, q] = [P(a, o), P(Math.min(c, len), o)]; const t = 0.005 * (1 - i / 4.4) + more; m.quad(mat, [p.x - t * p.n[1], b, p.z + t * p.n[0]], [p.x + t * p.n[1], b, p.z - t * p.n[0]], [q.x + t * 0.7 * q.n[1], e, q.z - t * 0.7 * q.n[0]], [q.x - t * 0.7 * q.n[1], e, q.z + t * 0.7 * q.n[0]], { sh }); [a, b] = [c, e]; } };
  // Next to it the plaster's come away from the wall, and that edge catches the light.
  const lip = (u, v) => { for (const s of [-1, 1]) { const f = (t, o) => { const p = P(t, o); return [p.x, y(t) + s * (w(t) + 0.004 + (o > 0.003 ? 0 : 0.012 + 0.01 * dice(Math.round(t / 0.075), seed + 12 + s))), p.z]; }; dark.quad('plaster', f(u, 0.0085), f(v, 0.0085), f(v, 0.002), f(u, 0.002), { sh: 1.5 }); } };
  const n = Math.ceil(len / PIECE); const cut = (u, v) => { const s = [u]; for (const g of legs) if (g.from > u + 1e-6 && g.from < v - 1e-6) s.push(g.from); return [...s, v]; };
  for (let i = 0; i < n; i++) { const m = mesh(); for (let j = 0; j < 4; j++) { const [u, v] = [i * PIECE + j * 0.075, Math.min(len, i * PIECE + (j + 1) * 0.075)]; if (u >= len) break; const s = cut(u, v); for (let q = 1; q < s.length; q++) { strip(dark, 'black', s[q - 1], s[q], 0.005, 0.004, 1); strip(m, 'glow', s[q - 1], s[q], 0, 0.007, 0.9); if (hi()) lip(s[q - 1], s[q]); } twig(dark, 'black', u, 0.003, 0.005, 1); twig(m, 'glow', u, 0, 0.008, 0.6); } const it = G.mesh(m, { cast: false, gain: 0 }); it.on = false; bits.push({ u: (i + 0.5) * PIECE, it }); items.push(it); }
  items.push(G.mesh(dark, { cast: false })); return Object.assign(C, { items });
}

// ───────────────────────── one length of wall ─────────────────────────
// It's all in the wall's own place: a along it, b up, and c out toward her. Each kind's only made once, and it's put wherever there's one like it.
const kept = new WeakMap(); const once = (G, k, f) => { let o = kept.get(G); if (!o) kept.set(G, o = {}); return o[k] ||= f(); };
const O = (a, b, c) => [a, b, c];
const nails = (m, a, c) => { for (const b of [0.31, 0.86, 1.42, 1.97, 2.4]) turned(m, 'iron', O, [[c, 0.006], [c + 0.0035, 0.005], [c + 0.004, 0.001]], { axis: 'z', a: a + 0.008 * dice(b * 9, 3), b, seg: 5, sh: 3 }); };
function post(m) { if (level()) block(m, 'lullabyLath', (a, b, c) => [c, b, a], 0.075, H, 0.046, { a: 0.04, b: H / 2, r: 0.004, sh: 1.35, worn: 0.6, skip: 'tb' }); else m.box('lullabyLath', 0, H / 2, 0.04, 0.046, H, 0.075, { sh: 1.35, faces: 'sew' }); if (hi()) nails(m, 0, 0.0785); }
function lathBay(v, L = B) {
  const m = mesh(); if (!level()) { m.quad('lullabyWall', [0, 0, 0], [L, 0, 0], [L, H, 0], [0, H, 0], { uv: [0, 0, L / B, H / B], sh: 0.95 }); if (v === HOLE.v) m.quad('black', [HOLE.a[0], HOLE.b[0], 0.004], [HOLE.a[1], HOLE.b[0], 0.004], [HOLE.a[1], HOLE.b[1], 0.004], [HOLE.a[0], HOLE.b[1], 0.004]); post(m); return m; }
  const h2 = hi(); const cells = Math.round(L / CELL / (h2 ? 1 : 2)); const wide = L / cells;
  for (let i = 0; i < N; i++) {
    const y = i * PITCH; const k = 0.4 + 0.42 * dice(i, v, 3); const bow = (a) => 0.0035 * (noise(a * 1.4, i * 3.1, v) - 0.5) * 2; const sag = (a) => 0.004 * (noise(a * 0.9 + 4, i * 2.3, v + 5) - 0.5);
    const cutAt = inHole(v, (HOLE.a[0] + HOLE.a[1]) / 2, y + LATH / 2); const parts = cutAt ? [[0, HOLE.a[0] - 0.07 * dice(i, 9, v)], [HOLE.a[1] + 0.07 * dice(i, 10, v), B]] : [[0, L]];
    for (const [a0, a1] of parts) { const prof = h2 ? [[0, -0.001, 0.4], [0.0025, 0.0085, 0.85], [0.006, 0.0095, 1.1], [LATH - 0.006, 0.0095, 1], [LATH - 0.0025, 0.0085, 1.25], [LATH, -0.001, 0.8]] : [[0, 0, 0.5], [0.003, 0.009, 1], [LATH - 0.003, 0.009, 1.1], [LATH, 0, 0.8]]; const nn = h2 ? 6 : 2; skin(m, 'lullabyLath', O, (u, t) => { const a = mid(a0, a1, u); const p = prof[Math.round(t * (prof.length - 1))]; return [a, y + p[0] + sag(a), p[1] + bow(a)]; }, nn, prof.length - 1, { ink: true, sh: (u, t) => k * prof[Math.round(t * (prof.length - 1))][2], uv: (u, t) => [mid(a0, a1, u) + i * 0.31, i * 0.07 + t * LATH] });
      if (cutAt) { const e = a0 ? a0 : a1; m.quad('lullabyLath', [e, y, 0], [e, y + LATH, 0], [e, y + LATH, 0.009], [e, y, 0.009], { sh: 1.7 }); } }
    // What's been squeezed through. It hangs down over the lath below, and it's broken off here and there.
    if (!i) continue; const sh = 1.35 + 0.45 * dice(i, v, 6); const gone = (j) => { const a = (j + 0.5) * wide; return open(v, i, a) || inHole(v, a, y - 0.01); };
    skin(m, 'lullabyKey', O, (u, t) => { const a = u * L; const j = Math.round(u * cells); const edge = gone(j) || gone(j - 1) ? 0.35 : 1; const big = noise(a * 9 + v * 5, i * 1.7, 21 + v); const out = 0.004 + (0.008 + 0.017 * big) * edge; const low = 0.007 + 0.017 * noise(a * 7, i * 2.9, 31 + v) * edge; const q = t * PI; return [a, mid(y + 0.002, y - (PITCH - LATH) - low, t), 0.002 + out * Math.sin(Math.min(q * 1.06, PI)) ** 0.7]; }, cells, h2 ? 3 : 2, { skip: gone, sh: (u, t) => sh * (1.25 - 0.55 * t), uv: (u, t) => [u * L, t * 0.05 + i * 0.05] });
  }
  // Behind that it's black, apart from where somebody's broken through.
  const back = (a0, a1, b0, b1) => m.quad('black', [a0, b0, -0.016], [a1, b0, -0.016], [a1, b1, -0.016], [a0, b1, -0.016]); if (v !== HOLE.v) back(0, L, 0, H); else { const [[a0, a1], [b0, b1]] = [HOLE.a, HOLE.b]; back(0, B, 0, b0); back(0, B, b1, H); back(0, a0, b0, b1); back(a1, B, b0, b1); broken(m, a0, a1, b0, b1); }
  post(m); return m;
}
// The edge of a hole: the plaster's as thick as a thumb, and it's come off in chunks.
function broken(m, a0, a1, b0, b1) {
  const n = 40; const p = (i, k, c) => { const t = ((i % n + n) % n) / n * 4; const s = Math.floor(t); const f = t - s; const [x, y] = [[mid(a0, a1, f), b0], [a1, mid(b0, b1, f)], [mid(a1, a0, f), b1], [a0, mid(b1, b0, f)]][s]; const e = k * (0.012 + 0.045 * dice(i % n, 7, 2)); const [mx, my] = [(a0 + a1) / 2, (b0 + b1) / 2]; const l = Math.hypot(mx - x, my - y); return [x + (mx - x) / l * e, y + (my - y) / l * e, c]; };
  for (let i = 0; i < n; i++) { m.quad('lullabyKey', p(i, 1, -0.015), p(i + 1, 1, -0.015), p(i + 1, 0.8, -0.045), p(i, 0.8, -0.045), { sh: 1.5 }); m.quad('lullabyKey', p(i, -0.4, -0.0145), p(i + 1, -0.4, -0.0145), p(i + 1, 1, -0.015), p(i, 1, -0.015), { sh: 0.9 }); }
}
// The gaps in one quarter of that, for the light to come through. On Low there are only a few of them.
function slits(v, q) {
  const m = mesh(); const z = level() ? -0.011 : 0.003; for (let i = level() ? 3 : 14; i < (level() ? N : 40); i++) { const [a0, a1] = [q * B / 4, (q + 1) * B / 4]; let from = null; const flush = (a) => { if (from != null) m.quad('glow', [from, i * PITCH - (PITCH - LATH), z], [a, i * PITCH - (PITCH - LATH), z], [a, i * PITCH + 0.001, z], [from, i * PITCH + 0.001, z], { sh: 0.32 + 0.6 * dice(i, q, v + 60) }); from = null; };
    for (let a = a0; a < a1 - 1e-6; a += CELL) { if (open(level() ? v : 0, i, a + CELL / 2) && !inHole(v, a + CELL / 2, i * PITCH - 0.01)) from ??= a; else flush(a); } flush(a1); } return m;
}
// Two wires on china knobs. They're older than she is.
function wires() { const m = mesh(); const n = hi() ? 7 : 3; for (const [b, r] of [[2.08, 0.0042], [2.2, 0.0042]]) { tubeOf(m, 'rubber', O, Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [u * B, b - 0.05 * 4 * u * (1 - u), 0.098]; }), r, { n: hi() ? 6 : 4, sh: 2.4 }); if (level()) turned(m, 'white', O, [[0.078, 0.013], [0.088, 0.016], [0.092, 0.011], [0.104, 0.011], [0.108, 0.016], [0.118, 0.014], [0.12, 0.004]], { axis: 'z', b, seg: hi() ? 12 : 7, sh: 1 }); } return m; }
// The back of somebody's socket: a tin box with a cable coming out of the top.
function box() { const m = mesh(); const [a, b] = [0.62, 0.32]; if (level()) block(m, 'iron', O, 0.082, 0.1, 0.05, { a, b, c: 0.03, r: 0.004, sh: 2.2 }); else m.box('iron', a, b, 0.03, 0.082, 0.1, 0.05, { sh: 2.2 }); if (hi()) for (const [x, y] of [[-0.026, 0.034], [0.026, -0.034]]) turned(m, 'chrome', O, [[0.055, 0.006], [0.058, 0.005], [0.0585, 0.001]], { axis: 'z', a: a + x, b: b + y, seg: 7, sh: 1.2 }); tubeOf(m, 'rubber', O, [[a, b + 0.045, 0.03], [a + 0.004, b + 0.2, 0.036], [a - 0.03, b + 0.7, 0.022], [a - 0.02, 1.5, 0.026], [a - 0.05, 2.05, 0.05], [a - 0.06, 2.12, 0.09]], 0.0065, { n: hi() ? 6 : 4, sh: 1.8 }); return m; }
// Wool, stuffed in between the posts and tied down with string.
function woolBay(v, L = B) {
  const m = mesh(); const nu = hi() ? 26 : level() ? 12 : 5; const nv = hi() ? 34 : level() ? 16 : 6; const out = (a, b) => { const e = Math.min(a, L - a); const seam = Math.min(Math.abs(b - 0.92 - 0.1 * v), Math.abs(b - 1.86 + 0.06 * v)); return ease(e / 0.16) * (0.055 + 0.06 * noise(a * 2.6 + v * 9, b * 2.1, 70) + 0.026 * noise(a * 9, b * 8 + v, 71)) * (0.42 + 0.58 * ease(seam / 0.12)); };
  skin(m, 'lullabyWool', O, (u, t) => { const [a, b] = [u * L, t * H]; return [a, b, out(a, b)]; }, nu, nv, { sh: (u, t) => { const [a, b] = [u * L, t * H]; return (0.62 + 3.6 * out(a, b)) * (0.9 + 0.2 * noise(a * 5, b * 5, 72)); }, uv: (u, t) => [u * L, t * H] });
  if (level()) for (const b of [0.92 + 0.1 * v, 1.86 - 0.06 * v]) tubeOf(m, 'rope', O, Array.from({ length: 13 }, (_, i) => { const a = i / 12 * L; return [a, b + 0.012 * Math.sin(i * 2.1), out(a, b) + 0.006]; }), 0.004, { n: 4, sh: 1.6 }); if (hi()) for (let i = 0; i < 46; i++) { const [a, b] = [0.1 + (L - 0.2) * dice(i, 1, v), 0.1 + 2.3 * dice(i, 2, v)]; const c = out(a, b); const t = dice(i, 3, v) * 6.3; tubeOf(m, 'lullabyWool', O, [[a, b, c - 0.004], [a + 0.02 * Math.cos(t), b + 0.02 * Math.sin(t), c + 0.012], [a + 0.05 * Math.cos(t + 0.6), b + 0.04 * Math.sin(t + 0.6) - 0.012, c + 0.01]], 0.0014, { n: 3, sh: 1.8 }); } post(m); return m;
}
// Home: willow rods that are tied together where they cross, and there's felt behind them.
function gerBay() {
  const m = mesh(); const top = 1.62; const step = 0.2; const n = hi() ? 6 : 4; m.quad('felt', [0, 0, -0.02], [B, 0, -0.02], [B, 0.1, -0.02], [0, 0.1, -0.02], { sh: 0.6 });
  for (const s of [-1, 1]) for (let a = -top; a < B + top; a += step) { const line = [[a, 0.04], [a + s * top, top]]; const pts = []; for (let i = 0; i <= 8; i++) { const [x, y] = [mid(line[0][0], line[1][0], i / 8), mid(line[0][1], line[1][1], i / 8)]; if (x >= -1e-6 && x <= B + 1e-6) pts.push([x, y, 0.014 + s * 0.008 + 0.004 * Math.sin(i * 1.7 + a * 9)]); } if (pts.length > 1) tubeOf(m, 'wood', O, pts, 0.0105, { n, sh: 1.5 + 0.5 * dice(a * 20, s + 2) }); }
  if (level()) for (let a = 0; a < B; a += step) for (let j = 0; j < 8; j++) { const b = 0.04 + j * 0.2; turned(m, 'leather', O, [[0.028, 0.013], [0.034, 0.011], [0.036, 0.002]], { axis: 'z', a, b, seg: 5, sh: 1.8 }); }
  // The edge of the wall, a woven band, and the poles of the roof that rest on it.
  block(m, 'wood', O, B, 0.05, 0.05, { a: B / 2, b: top + 0.02, c: 0.012, r: 0.01, sh: 1.8, skip: 'ew' }); m.quad('straw', [0, 1.1, 0.036], [B, 1.1, 0.036], [B, 1.17, 0.036], [0, 1.17, 0.036], { sh: 1.3 });
  for (let a = 0.2; a < B; a += 0.4) tubeOf(m, 'wood', O, [[a, top + 0.03, 0.0], [a, 2.0, 0.28], [a, 2.5, 0.66]], 0.018, { n: n + 1, sh: 1.7 }); return m;
}
const feltBit = (k) => { const m = mesh(); const w = 0.2; const n = 8; for (let i = 0; i < n; i++) { const f = (t) => Math.exp(-(((t * 1.62 - 1.02) / 0.5) ** 2)) * (0.75 + 0.25 * noise(k * 1.3, t * 6, 80)); const [p, q] = [i / n, (i + 1) / n]; m.quad('lullabyFelt', [0, p * 1.62, -0.012], [w, p * 1.62, -0.012], [w, q * 1.62, -0.012], [0, q * 1.62, -0.012], { uv: [k * 0.4, p * 3.2, k * 0.4 + 0.4, q * 3.2], sh: [f(p), f(p), f(q), f(q)] }); } return m; };

// ───────────────────────── beds ─────────────────────────
export const dressed = (G, x, z, ry, slept) => { const m = mesh(); bedFrame(m, 0, 0, 0, 0, { w: 0.92, l: 2, mat: 'enamel' }); mattress(m, 0, 0.35, 0, 0.88, 0.18, 1.9, { plain: true }); pillow(m, 0, 0.532, -0.71, 0.05, { dent: 0.05 }); cover(m, spot(0, 0.533, 0), { slept, w: 0.93, sh: 0.95 }); const it = G.mesh(m); it.m = mat4.at(x, 0, z, ry); return it; };
// What's on the other side of a hole: somebody's room, with the lamp on, and the bed's made. a along the wall, c away from it. kind decides how it's been furnished. light: how bright the lamp by the bed is.
function roomBehind(E, S, M, kind, lampI) {
  const { G } = E; const m = mesh(); const P = (a, b, c) => [a, b, -c]; const [w, d, h] = [3.1, 2.9, 2.45]; const q = (mat, a, b, c, e, sh) => m.quad(mat, P(...a), P(...b), P(...c), P(...e), { sh }); const c0 = 0.05; q('floor', [-w / 2, 0, c0], [w / 2, 0, c0], [w / 2, 0, d], [-w / 2, 0, d], 1); q('plaster', [-w / 2, h, d], [w / 2, h, d], [w / 2, h, c0], [-w / 2, h, c0], 0.7); q('plaster', [-w / 2, 0, d], [w / 2, 0, d], [w / 2, h, d], [-w / 2, h, d], 0.95); for (const s of [-1, 1]) q('plaster', [s * w / 2, 0, c0], [s * w / 2, 0, d], [s * w / 2, h, d], [s * w / 2, h, c0], 0.85);
  const at = (a, b, c, ry = 0) => { const p = spot(a, b, -c, ry); return p; }; I.skirt(m, at(0, 0, d, 0), w); I.nightstand(m, at(-1.24, 0, 1.9)); if (level()) { if (kind % 2) I.wardrobe(m, at(-1.1, 0, d - 0.32, PI / 2 * 0)); else { I.shelf(m, at(-0.6, 1.5, d - 0.01), 1.1, 0.2, 0.03, [-0.4, 0.4]); for (let i = 0; i < 8; i++) I.book(m, at(-1 + i * 0.045, 1.515, d - 0.11), 0.032, 0.17 + 0.05 * dice(i, kind), 0.13, { mat: ['cloth', 'leather', 'card'][i % 3], sh: 0.7 + 0.6 * dice(i, 5), kind: i }); } } I.rug(m, at(-0.7, 0, 1.4), 0.9, 1.2);
  const lamp = lampAt(0, 0, 0, { i: lampI, k: 0.75, pri: -2, far: 9, cast: false, r: 0.05 }); const bed = dressed(G, 0, 0, 0, false); bed.m = mat4.mul(M, mat4.at(0.12, 0, -1.86, PI / 2 + 0.02)); const shell = G.mesh(m); shell.m = M; const g = mesh(); I.oilLamp(g, spot(0, 0, 0)); const lit = { ...once(G, 'nightlamp', () => G.mesh(g)) }; lit.m = mat4.mul(M, mat4.at(-1.24, 0.56, -1.9)); const p = mat4.mul(M, mat4.at(-1.12, 0.92, -1.75)); lamp.x = p[12]; lamp.y = p[13]; lamp.z = p[14];
  S.items.push(shell, bed, lit); S.lights.push(lamp); return { lamp };
}

// ───────────────────────── a stretch of it ─────────────────────────
// She comes in at 0, 0 and goes toward -z. s: which side the voice is on. It ends in a corner that turns away from it (turn), at a gap in the wall that's as wide as a door in a dream (gap), or not at all (dead).
export function cavity(E, { len, W = 0.6, s, end = 'turn', wideIn = false, kind = 'lath', seed = 1, peeps = [] }) {
  materials(); const { G } = E; const NN = Math.round(len / B); const Z = -NN * B; const S = { items: [], walls: [], ports: {}, people: [], sound: 'floor', lights: [], rooms: [], things: [], steps: 0.8 }; const m = mesh(); const t = -s;
  const kinds = { lath: 'lath', pipes: 'lath', wool: 'wool', ger: 'ger' }[kind]; const wallOf = (v) => once(G, `${kinds}${v}`, () => G.mesh(kinds === 'lath' ? lathBay(v) : kinds === 'wool' ? woolBay(v % 3) : gerBay())); const put = (it, M, o = {}) => { const c = { ...it, m: M, ...o }; S.items.push(c); return c; };
  // Bay number i of the wall on side e: where it is, and which way it's turned.
  const spotOf = (e, i) => (e > 0 ? mat4.at(W, 0, -(i + 1) * B, -PI / 2) : mat4.at(-W, 0, -i * B, PI / 2)); const uOf = (e, i, a) => (e > 0 ? (i + 1) * B - a : i * B + a);
  const bitsOn = { [s]: [], [t]: [] }; const lightUp = (e, i, v, M, u0 = null) => { if (kinds === 'lath') for (let q = 0; q < 4; q++) { const it = put(once(G, `slit${v} ${q}`, () => G.mesh(slits(v, q), { cast: false, gain: 0 })), M, { on: false, gain: 0 }); const a = (q + 0.5) * B / 4; bitsOn[e].push({ u: u0 == null ? uOf(e, i, a) : u0 + a, it, base: dice(i, e + 2, seed) < 0.42 ? 0.1 + 0.2 * dice(i, e + 3, seed) : 0.012 }); } else if (kinds === 'ger') for (let q = 0; q < 8; q++) { const it = put(once(G, `felt${q}`, () => G.mesh(feltBit(q), { cast: false, gain: 0 })), mat4.mul(M, mat4.at(q * 0.2, 0, 0)), { gain: 0 }); bitsOn[e].push({ u: u0 == null ? uOf(e, i, (q + 0.5) * 0.2) : u0 + (q + 0.5) * 0.2, it, base: 0.05 }); } };
  const outGap = end === 'gap'; for (const e of [-1, 1]) for (let i = 0; i < NN; i++) {
    const last = end === 'turn' && e === t; if (last && -(i + 1) * B < Z + 2 * W - 0.02) { const from = -i * B; const left = from - (Z + 2 * W); if (left > 0.03) S.items.push({ ...once(G, `${kinds}part${left.toFixed(2)}`, () => G.mesh(kinds === 'wool' ? woolBay(1, left) : lathBay(1, left))), m: e > 0 ? mat4.at(W, 0, from - left, -PI / 2) : mat4.at(-W, 0, from, PI / 2) }); continue; }
    const pe = peeps.find((p) => p.e === e && p.i === i); const v = pe ? HOLE.v : Math.floor(3 * dice(i, e + 1, seed)); const M = spotOf(e, i); put(wallOf(v), M); lightUp(e, i, v, M);
    if (pe) { const R = roomBehind(E, S, mat4.mul(M, mat4.at((HOLE.a[0] + HOLE.a[1]) / 2, 0, -0.05)), pe.kind ?? i, pe.light ?? 0.5); R.u = uOf(e, i, 0.8); R.e = e; R.id = pe.id; R.M = M; S.rooms.push(R); }
    if (kinds === 'lath' && e === s) put(once(G, 'wires', () => G.mesh(wires())), M); if (kinds === 'lath' && dice(i, e + 5, seed) < 0.34 && !pe) put(once(G, 'box', () => G.mesh(box())), M);
  }
  // The end of it. When it turns, the voice goes around the corner along this one, too.
  if (!outGap) { m.quad('black', [-W, 0, Z - 0.05], [W, 0, Z - 0.05], [W, H, Z - 0.05], [-W, H, Z - 0.05]); put(once(G, `${kinds}end`, () => G.mesh(kinds === 'wool' ? woolBay(1, 2 * W) : lathBay(1, 2 * W))), mat4.at(-W, 0, Z, 0)); }
  // The floor: boards that nobody was ever going to see, and what's fallen down on them in forty years.
  m.quad(kind === 'ger' ? 'felt' : 'plank', [-W, 0, 0], [W, 0, 0], [W, 0, Z], [-W, 0, Z], { sh: kind === 'ger' ? 0.5 : 0.7 }); const rubble = level() ? Math.round(len * (hi() ? 11 : 5)) : 12; if (kind !== 'ger') for (let i = 0; i < rubble; i++) { const a = 0.01 + 0.05 * dice(i, 1, seed) ** 2; const e = dice(i, 2, seed) < 0.5 ? -1 : 1; const x = e * (W - 0.03 - 0.24 * dice(i, 3, seed) ** 2); m.box(kind === 'wool' ? 'lullabyWool' : 'lullabyKey', x, a * 0.25, Z * dice(i, 4, seed), a * 1.2, a * 0.5, a, { ry: 3 * dice(i, 5, seed), sh: 1.1 }); }
  // Over her head: the undersides of somebody else's floor.
  if (kind !== 'ger') { m.quad('shed', [-W, H + 0.16, Z], [W, H + 0.16, Z], [W, H + 0.16, 0], [-W, H + 0.16, 0], { sh: 0.5 }); for (let z = -0.4; z > Z; z -= 0.8) if (level()) block(m, 'lullabyLath', (a, b, c) => [a, b, c], 2 * W + 0.02, 0.17, 0.055, { b: H + 0.07, c: z, r: 0.004, sh: 0.9, skip: 'ewt' }); else m.box('lullabyLath', 0, H + 0.07, z, 2 * W, 0.17, 0.055, { sh: 0.9, faces: 'nsb' }); for (const e of [-1, 1]) m.quad('shed', [e * W, H, 0], [e * W, H, Z], [e * W, H + 0.16, Z], [e * W, H + 0.16, 0], { sh: 0.4 }); } else { m.quad('felt', [-W, 2.62, Z], [W, 2.62, Z], [W, 2.62, 0], [-W, 2.62, 0], { sh: 0.35 }); for (const e of [-1, 1]) m.quad('felt', [e * (W + 0.03), 1.62, 0], [e * (W + 0.03), 1.62, Z], [0, 2.6, Z], [0, 2.6, 0], { sh: 0.45 }); }
  // How she gets in, and how she gets out.
  const holeIn = wideIn ? 2 * W : 2 * HW; S.ports.in = { x: 0, z: 0, ry: PI, w: holeIn, h: wideIn ? H : GAPH }; if (!wideIn) front(m, W, 0, 1); if (outGap) { front(m, W, Z, -1); S.ports.out = { x: 0, z: Z, ry: 0, w: 2 * HW, h: GAPH }; S.walls.push(...[-1, 1].map((e) => ({ x: e * (HW + W) / 2 + e * 0.02, z: Z - 0.05, hw: (W - HW) / 2 + 0.02, hd: 0.05, ry: 0 }))); }
  if (end === 'turn') S.ports.out = { x: t * W, z: Z + W, ry: t > 0 ? -PI / 2 : PI / 2, w: 2 * W, h: H }; if (!outGap) S.walls.push({ x: 0, z: Z - 0.1, hw: W + 0.1, hd: 0.1, ry: 0 }); S.walls.push(side(s * (W + 0.1), 0, Z), side(t * (W + 0.1), 0, end === 'turn' ? Z + 2 * W : Z)); if (!wideIn) S.walls.push(...[-1, 1].map((e) => ({ x: e * (HW + W) / 2 + e * 0.02, z: 0.05, hw: (W - HW) / 2 + 0.02, hd: 0.05, ry: 0 })));
  const pts = [[s * W, -0.02], [s * W, Z]]; if (end === 'turn') { pts.push([t * W, Z]); const M = mat4.at(-W, 0, Z, 0); const list = []; if (kinds === 'lath') for (let q = 0; q < 3; q++) { const a = (q + 0.5) * B / 4; const along = s > 0 ? 2 * W - a : a; const it = put(once(G, `slit1 ${q}`, () => G.mesh(slits(1, q), { cast: false, gain: 0 })), M, { on: false, gain: 0 }); list.push({ u: NN * B + along, it, base: 0.02 }); } bitsOn[s].push(...list); }
  S.way = way(pts, -s, bitsOn[s], W); S.other = way([[t * W, -0.02], [t * W, end === 'turn' ? Z + 2 * W : Z]], s, bitsOn[t], W); S.back = way([[t * W, Z], [t * W, -0.02]], -s, bitsOn[t].map((b) => ({ ...b, u: NN * B - b.u })), W);
  S.items.push(G.mesh(m)); S.lamp = lampAt(0, 1.4, 0, { cast: hi(), r: 0.05, k: 0.6, glow: 0.35 }); S.lamp2 = lampAt(0, 1.4, 0, { r: 0.05, k: 0.7, glow: 0.35 }); S.fill = lampAt(0, 2.05, 0, { i: 0.3, k: 0.3, fill: true, pri: 5 }); S.lights.unshift(S.lamp, S.lamp2, S.fill); S.Z = Z; S.W = W; S.s = s;
  // What closes behind her, if she's moved three times. It's more of the same wall.
  const shut = put(wallOf(0), mat4.at(0, -9, 0), { on: false }); const slab = { x: 0, z: 99, hw: W + 0.1, hd: 0.1, ry: 0 }; S.walls.push(slab); S.close = (p, d) => { const ry = Math.atan2(d[0], d[1]); shut.on = true; shut.m = mat4.mul(mat4.at(p.x, 0, p.z, ry), mat4.at(-B / 2, 0, 0)); Object.assign(slab, { x: p.x - d[0] * 0.1, z: p.z - d[1] * 0.1, ry }); }; S.fresh = () => { shut.on = false; slab.z = 99; };
  return Object.assign(S, { env: { amb: 0.016, fogK: 0.05, fogC: 0.012, fogS: 0.018, snow: 0 } });
}
// The end of a stretch with a gap in it, h high, and what's left of the wall on both sides and over it.
function front(m, W, z, f) {
  const mat = level() ? 'lullabyLath' : 'lullabyWall'; const y = GAPH; for (const e of [-1, 1]) { m.quad(mat, [e * HW, 0, z - f * 0.02], [e * W, 0, z - f * 0.02], [e * W, H, z - f * 0.02], [e * HW, H, z - f * 0.02], { sh: 0.7 }); for (let i = 0; i < 12; i++) { const [y0, y1] = [i * y / 12, (i + 1) * y / 12]; const d = (k) => 0.01 + 0.05 * dice(k, e + 7, 3); m.quad('lullabyKey', [e * (HW - d(i)), y0, z - f * 0.021], [e * (HW + 0.01), y0, z - f * 0.021], [e * (HW + 0.01), y1, z - f * 0.021], [e * (HW - d(i + 1)), y1, z - f * 0.021], { sh: 1.2 }); } }
  m.quad(mat, [-HW, y, z - f * 0.02], [HW, y, z - f * 0.02], [HW, H, z - f * 0.02], [-HW, H, z - f * 0.02], { sh: 0.6 });
}
export { B as BAY, H as TALL, HW };

// ───────────────────────── pipes ─────────────────────────
// Along the wall on side e, from z0 to z1: one with cloth around it, one that's bare, and what they hang on. There's a wheel on the bare one. It gives back the wheel, so that it can turn.
export function plumbing(E, S, e, z0, z1) {
  const { G } = E; const m = mesh(); stuff('cotton', m); const X = e * (S.W - 0.13); const n = hi() ? 12 : level() ? 8 : 5; const L = z0 - z1; const k = Math.max(2, Math.round(L / (hi() ? 0.12 : 0.5)));
  tubeOf(m, 'cotton', O, Array.from({ length: k + 1 }, (_, i) => [X, 0.76 + 0.006 * Math.sin(i * 1.3), z0 - i / k * L]), 0.062, { n, sh: 0.7, taper: (t) => 1 + 0.07 * (noise(t * k * 0.7, 3, 5) - 0.5) - (hi() && Math.round(t * k) % 5 === 0 ? 0.09 : 0) }); tubeOf(m, 'iron', O, [[X + e * 0.045, 1.02, z0], [X + e * 0.045, 1.02, z1]], 0.024, { n, sh: 1.8 }); tubeOf(m, 'iron', O, [[X + e * 0.04, 2.36, z0], [X + e * 0.04, 2.36, z1]], 0.034, { n, sh: 1.4 });
  for (let z = z0 - 0.06; z > z1; z -= 1.6) { m.box('iron', X + e * 0.075, 0.9, z, 0.11, 0.022, 0.03, { sh: 2 }); m.box('iron', X + e * 0.075, 0.683, z, 0.12, 0.018, 0.03, { sh: 2 }); if (level()) { turned(m, 'iron', spot(X, 0.76, z), [[-0.012, 0.068], [0.012, 0.068]], { axis: 'z', seg: n, sh: 2.2 }); turned(m, 'iron', spot(X + e * 0.045, 1.02, z), [[-0.02, 0.03], [0.02, 0.03]], { axis: 'z', seg: n, sh: 2.2 }); m.box('iron', X + e * 0.075, 0.985, z, 0.09, 0.012, 0.025, { sh: 2 }); m.box('iron', X + e * 0.07, 2.32, z, 0.12, 0.014, 0.03, { sh: 2 }); } }
  // One that goes up, with a bend at the bottom.
  const zv = mid(z0, z1, 0.55); tubeOf(m, 'iron', O, [[X + e * 0.045, 1.02, zv], [X + e * 0.03, 1.06, zv - 0.03], [X + e * 0.03, 1.3, zv - 0.03], [X + e * 0.03, 2.6, zv - 0.03]], 0.02, { n, sh: 1.8 }); turned(m, 'brass', spot(X + e * 0.03, 1.4, zv - 0.03), [[-0.05, 0.024], [-0.045, 0.031], [-0.02, 0.031], [-0.012, 0.027], [0.012, 0.027], [0.02, 0.031], [0.045, 0.031], [0.05, 0.024]], { seg: 6, sh: 1.3 }); tubeOf(m, 'brass', O, [[X + e * 0.03, 1.4, zv - 0.03], [X - e * 0.055, 1.4, zv - 0.03]], 0.011, { n: 6, sh: 1.3 });
  const w = mesh(); const R = 0.062; tubeOf(w, 'iron', O, Array.from({ length: 19 }, (_, i) => [0, R * Math.cos(i / 18 * 2 * PI), R * Math.sin(i / 18 * 2 * PI)]), 0.0075, { n: hi() ? 6 : 4, sh: 3 }); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; tubeOf(w, 'iron', O, [[0, 0, 0], [0, R * Math.cos(a), R * Math.sin(a)]], 0.005, { n: 4, sh: 2.6 }); } turned(w, 'iron', O, [[-0.008, 0.014], [0.008, 0.014], [0.012, 0.007]], { axis: 'x', seg: 8, sh: 3 });
  S.items.push(G.mesh(m)); const wheel = G.mesh(w); const at = (rx) => { wheel.m = mat4.at(X - e * 0.06, 1.4, zv - 0.03, 0, rx); }; at(0); S.items.push(wheel); return { z: zv, turn: at };
}
