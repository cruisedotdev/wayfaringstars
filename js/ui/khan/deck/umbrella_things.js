// What people have left on the train (Agnes Khan's horror; docs/khan/HORROR18.md), and what it's kept on. umbrella_aisles.js and umbrella_hall.js put it where it goes.
//
// Each thing's made at 0, 0, 0 through P (at() in models.js), with its front toward +c. What hangs hangs from 0, 0, 0, and the rest stands on it. Lengths are meters.
//   label glasses phone teeth ringOn cane leg straw form plainCoat hanger
//   bay(kind, v, L)     → a mesh: 1.74 meters of shelf with things on it, its back at c = 0. v: which one of them it is. LOOSE says what isn't in it, because it moves
//   words(name, list)   a picture with one line of writing for each of these. line(m, P, name, i, n, w, h) puts one of them on a board
// level() decides how much there is of everything: 2 is the good ones.

import { textures, mesh } from '../places.js';
import { at as put, cord, limb, shoe, coat, pillow } from '../models.js';
import { block, turned, tubeOf, bar, stamp } from '../shape.js';
import { ushanka, satchel } from '../wear.js';
import { make, carton } from '../stands.js';
import { level } from '../light.js';
import { paint } from './stairs_kit.js';
import { dice } from './umbrella_words.js';

const TAU = Math.PI * 2; export const BW = 1.74; export const DEEP = 0.42; export const TALL = 2.25;
export const move = (P, x, y, z, ...o) => { const Q = put(x, y, z, ...o); return (a, b, c) => P(...Q(a, b, c)); };

// ───────────────────────── writing ─────────────────────────
export function words(name, list, { h = 64, w = 1024, ink = '#111', paper = '#eee' } = {}) {
  const T = textures(name); if (T.own) return; const c = document.createElement('canvas'); c.width = w; c.height = 2 ** Math.ceil(Math.log2(h * list.length)); h = c.height / list.length; /* a picture that isn't a power of two is black in WebGL 1 */ const g = c.getContext('2d'); g.fillStyle = paper; g.fillRect(0, 0, w, c.height); g.fillStyle = ink; g.font = `bold ${Math.round(h * 0.86)}px "Arial Narrow", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; list.forEach((t, i) => g.fillText(t, w / 2, (i + 0.54) * h, w - 24));
  Object.assign(T, { canvas: c, data: undefined, mode: 0, gain: 1, once: true, bump: 0, own: true }); mesh().scale[name] = 1;
}
export const line = (m, P, name, i, n, w, h, sh = 1) => m.quad(name, P(-w / 2, -h / 2, 0), P(w / 2, -h / 2, 0), P(w / 2, h / 2, 0), P(-w / 2, h / 2, 0), { uv: [0, 1 - (i + 1) / n, 1, 1 - i / n], sh });

// ───────────────────────── the things ─────────────────────────
// A paper tag on a piece of string. It's two sided, and it's got lines on it.
export function label(m, P, { turn = 0, long = 0.06, k = 1 } = {}) {
  const Q = move(P, 0, 0, 0, turn, 0, 0, k); if (level()) cord(m, 'rope', [[0, 0, 0], [0.003, -long * 0.5, 0.002], [0, -long, 0]].map((p) => Q(...p)), 0.0012, { sh: 1.2, n: 3 }); const [w, h] = [0.026, 0.09]; const y = -long;
  for (const s of [-1, 1]) { const f = (a, b, c = 0) => Q(a * s, y + b, c * s); m.quad('white', f(-w, -h), f(w, -h), f(w, 0.004), f(-w, 0.004), { sh: 1.15 }); if (level() < 1) continue; for (let i = 0; i < 4; i++) { const l = [0.036, 0.04, 0.022, 0.032][i]; m.quad('dark', f(-0.02, -0.028 - i * 0.015, 0.0008), f(-0.02 + l, -0.028 - i * 0.015, 0.0008), f(-0.02 + l, -0.022 - i * 0.015, 0.0008), f(-0.02, -0.022 - i * 0.015, 0.0008), { sh: 3 }); } m.quad('dark', f(-0.004, -0.01, 0.0008), f(0.004, -0.01, 0.0008), f(0.004, -0.003, 0.0008), f(-0.004, -0.003, 0.0008), { sh: 2 }); }
}
// They're standing on their own arms, open. The lenses catch the light, and that's what there is to see of them from far away.
export function glasses(m, P, { r = 0.024, sh = 1, mat = 'black' } = {}) {
  const n = [6, 8, 14][level()]; const e = level() ? 4 : 3; const y = r + 0.004; for (const s of [-1, 1]) {
    const x = s * (r + 0.009); const rim = Array.from({ length: n + 1 }, (_, i) => { const t = i / n * TAU; return [x + Math.cos(t) * r * 1.12, y + Math.sin(t) * r * 0.86, 0.004 * Math.cos(t) * s]; }); cord(m, mat, rim.map((p) => P(...p)), 0.0024, { sh: 2.6 * sh, n: e });
    for (let i = 0; i < n; i++) m.tri('white', P(x, y, 0.0015), P(...rim[i]), P(...rim[i + 1]), [0, 0], [0.1, 0], [0, 0.1], [1.7, 1.05, 1.05]);
    const o = s * (2 * r + 0.012); cord(m, mat, [[o, y + 0.008, 0], [o + s * 0.004, y + 0.008, -0.012], [o + s * 0.002, y + 0.006, -0.085], [o, y - 0.002, -0.105], [o - s * 0.002, y - 0.024, -0.125]].map((p) => P(...p)), 0.002, { sh: 2.4 * sh, n: e }); if (level() > 1) cord(m, 'chrome', [[s * 0.012, y + 0.004, 0], [s * 0.008, y - 0.006, -0.006], [s * 0.009, y - 0.012, -0.006]].map((p) => P(...p)), 0.0011, { sh: 1.4, n: 3 });
  }
  cord(m, mat, [[-0.011, y + 0.004, 0.001], [0, y + 0.009, 0.004], [0.011, y + 0.004, 0.001]].map((p) => P(...p)), 0.0024, { sh: 2.6 * sh, n: 4 });
}
// The old kind, leaning on a stand. kind: 0 is one piece with an antenna, 1 folds, and it's open.
export function phone(m, P, { kind = 0, sh = 1, lit = false } = {}) {
  const B = (Q, w, h, d, mat, k, y = h / 2) => block(m, mat, Q, w, h, d, { b: y, r: 0.006, sh: k, skip: level() > 1 ? '' : 'nb' }); const face = (Q, x, y, w, h, mat, k, d) => m.quad(mat, Q(x - w / 2, y - h / 2, d), Q(x + w / 2, y - h / 2, d), Q(x + w / 2, y + h / 2, d), Q(x - w / 2, y + h / 2, d), { sh: k });
  const Q = move(P, 0, 0, -0.03, 0, -0.32); const keys = (q, y0, d) => { if (level() < 1) { face(q, 0, y0, 0.032, 0.034, 'white', 0.4, d); return; } for (let i = 0; i < 4; i++) for (let j = -1; j < 2; j++) face(q, j * 0.0125, y0 + 0.017 - i * 0.0115, 0.0095, 0.0075, 'white', 0.75, d); };
  if (kind) { B(Q, 0.046, 0.075, 0.013, 'chrome', 0.8 * sh); keys(Q, 0.04, 0.0072); const U = move(Q, 0, 0.078, 0.002, 0, 0.3); B(U, 0.046, 0.078, 0.01, 'chrome', 0.85 * sh); face(U, 0, 0.042, 0.034, 0.045, lit ? 'glow' : 'dark', lit ? 0.9 : 2.4, 0.0056); limb(m, 'chrome', Q(-0.02, 0.077, 0.004), Q(0.02, 0.077, 0.004), 0.005, 0.005, { n: 6, sh: 1.2 }); } else { B(Q, 0.048, 0.135, 0.022, 'black', 3.2 * sh); face(Q, 0, 0.1, 0.034, 0.03, lit ? 'glow' : 'white', lit ? 0.9 : 0.42, 0.0116); keys(Q, 0.048, 0.0116); limb(m, 'black', Q(0.017, 0.134, -0.004), Q(0.017, 0.185, -0.004), 0.0036, 0.0028, { n: 5, sh: 3 }); }
  block(m, 'wood', P, 0.066, 0.01, 0.07, { b: 0.005, c: -0.012, r: 0.002, sh: 1.1, skip: 'b' }); block(m, 'wood', P, 0.06, 0.05, 0.008, { b: 0.03, c: -0.05, r: 0.002, sh: 0.9 });
}
// Both rows of them, in a cup with water. The top row leans back, so it's open.
export function teeth(m, P, { open = 0.4, cup = true, only = false, less = level() < 2 } = {}) {
  const n = less ? 7 : 11; if (cup && !only) { turned(m, 'enamel', P, [[0.004, 0.022], [0, 0.028], [0.012, 0.037], [0.042, 0.042], [0.045, 0.0425], [0.045, 0.039], [0.034, 0.037]], { seg: level() > 1 ? 16 : 9, sh: 2.7 }); turned(m, 'glaze', P, [[0.034, 0.0372], [0.0345, 0.0002]], { seg: 10, sh: 0.55 }); }
  if (cup === 'empty') return; const arc = (t, k = 1) => [Math.sin(t) * 0.0245 * k, Math.cos(t) * 0.03 * k - 0.008];
  for (const s of [-1, 1]) { const Q = move(P, 0, 0.041, -0.018, 0, s > 0 ? -open : 0.05); const q = (x, y, z) => Q(x, s * y + (s > 0 ? 0.004 : 0), z + 0.018); tubeOf(m, 'leather', q, Array.from({ length: 9 }, (_, i) => { const [x, z] = arc(-1.75 + i / 8 * 3.5); return [x, 0.0125, z]; }), 0.0062, { sh: 2.6, n: 5 });
    for (let i = 0; i < n; i++) { const t = -1.62 + (i + 0.5) / n * 3.24; const [x, z] = arc(t); const w = Math.abs(t) > 1 ? 0.0074 : 0.0062; const T = move(q, x, 0.0045, z, t); if (!less) block(m, 'white', T, w, 0.0115, 0.0052, { r: 0.0016, sh: 2.6, skip: 'n' }); else m.quad('white', T(-w / 2, -0.005, 0.0026), T(w / 2, -0.005, 0.0026), T(w / 2, 0.006, 0.0026), T(-w / 2, 0.006, 0.0026), { sh: 1.7 }); } }
}
// A wedding ring on a hook, with its tag next to it.
export function ringOn(m, P, r = 0.0105) { cord(m, 'brass', [[0, 0.004, 0], [0, 0.002, 0.016], [0, -0.004, 0.022], [0, 0.004, 0.026]].map((p) => P(...p)), 0.0016, { sh: 1.2, n: 3 }); const n = [5, 7, 12][level()]; cord(m, 'brass', Array.from({ length: n + 1 }, (_, i) => { const t = i / n * TAU; return P(Math.sin(t) * r, -0.003 - r + Math.cos(t) * r, 0.018 + Math.sin(t) * 0.002); }), 0.0022, { sh: 5, n: level() ? 4 : 3 }); label(m, move(P, 0.002, -0.006, 0.024), { long: 0.03, k: 0.62 }); }
// It hangs by its crook. long: how far down it goes.
export function cane(m, P, { long = 0.86, mat = 'varnish', sh = 1, tag = true } = {}) {
  const n = [4, 5, 8][level()]; const R = 0.043; const hook = []; const e = level() ? 9 : 5; for (let i = 0; i <= e; i++) { const t = Math.PI * (1 - i / e * 1.12); hook.push([0, -R * 0.42 + Math.sin(t) * R * 1.18, -Math.cos(t) * R - R]); } const P2 = (a, b, c) => P(a, b - 0.014, c + R);
  cord(m, mat, [[0, -long, -2 * R + 0.004], [0, -0.3, -2 * R + 0.002], ...hook.reverse().map(([a, b, c]) => [a, b, c]).reverse().map(([a, b, c]) => [a, b, -2 * R - c])].map((p) => P2(...p)), 0.0105, { sh, n }); turned(m, 'rubber', move(P2, 0, -long - 0.018, -2 * R + 0.004), [[0, 0.0145], [0.012, 0.0165], [0.034, 0.012]], { seg: n, sh: 3, caps: '0' }); if (level()) turned(m, 'brass', move(P2, 0, -0.115, -2 * R + 0.002), [[0, 0.0112], [0.002, 0.0128], [0.022, 0.0128], [0.024, 0.0112]], { seg: n, sh: 1.6 }); if (tag) label(m, move(P2, 0, -0.1, -2 * R + 0.015), { long: 0.05 });
}
// Somebody's left leg, from below the knee, with the shoe on it.
export function leg(m, P) {
  if (level()) shoe(m, ...P(0, 0, 0.01), 0.14, { side: -1, k: 1.08, sh: 1 }); else plain.shoe(m, move(P, 0, 0, 0.01, 0.14, 0, 0, 1.08), 1.8); const s = [7, 10, 18][level()]; turned(m, 'cloth', P, [[0.06, 0.036], [0.085, 0.038], [0.12, 0.037], [0.15, 0.039]], { seg: s, sh: 1.1, c: -0.045 }); turned(m, 'enamel', P, [[0.145, 0.034], [0.2, 0.038], [0.28, 0.054], [0.33, 0.056], [0.39, 0.052], [0.43, 0.056], [0.47, 0.066], [0.478, 0.066], [0.478, 0.06], [0.44, 0.05]], { seg: s, sh: 1.55, c: -0.045 }); turned(m, 'dark', P, [[0.44, 0.05], [0.441, 0.0005]], { seg: s, sh: 1, c: -0.045 });
  for (const y of [0.375, 0.445]) turned(m, 'leather', P, [[y - 0.012, 0.0572 + (y > 0.4 ? 0.006 : 0)], [y - 0.011, 0.06 + (y > 0.4 ? 0.006 : 0)], [y + 0.011, 0.06 + (y > 0.4 ? 0.006 : 0)], [y + 0.012, 0.0572 + (y > 0.4 ? 0.006 : 0)]], { seg: s, sh: 1.5, c: -0.045 }); for (const e of [-1, 1]) { bar(m, 'chrome', P, [[e * 0.058, 0.36, -0.045], [e * 0.07, 0.47, -0.045], [e * 0.074, 0.6, -0.052]], 0.016, 0.004, { up: [1, 0, 0], sh: 1.2 }); turned(m, 'chrome', move(P, e * 0.0755, 0.47, -0.047, 0, 0, e * Math.PI / 2), [[0, 0.011], [0.004, 0.009]], { seg: 9, sh: 1.6, caps: '1' }); }
  bar(m, 'leather', P, [[-0.076, 0.59, -0.052], [-0.05, 0.602, -0.112], [0, 0.606, -0.13], [0.05, 0.602, -0.112], [0.076, 0.59, -0.052], [0.052, 0.584, 0.012], [0, 0.58, 0.03], [-0.052, 0.584, 0.012], [-0.076, 0.59, -0.052]], 0.034, 0.005, { up: [0, 0, 1], sh: 1.3, ends: false }); label(m, move(P, 0.02, 0.578, 0.034), { long: 0.07 });
}
// A straw hat for somebody small, with a ribbon and the elastic that goes under her chin. It hangs by that, with its brim to the front.
export function straw(m, P, { sh = 1 } = {}) {
  const Q = move(P, 0, -0.2, 0.012, 0, Math.PI / 2 - 0.12); const n = level() > 1 ? 26 : 12; const braid = [[0.004, 0.15], [0, 0.152], [0.004, 0.144], [0.007, 0.134], [0.009, 0.123], [0.011, 0.112], [0.012, 0.1], [0.014, 0.088], [0.028, 0.087], [0.044, 0.085], [0.058, 0.082], [0.072, 0.078], [0.084, 0.071], [0.093, 0.056], [0.098, 0.036], [0.1, 0.0004]]; turned(m, 'linen', Q, braid.map(([y, r], i) => [y, r, i % 2 ? 0.72 : 1.15]), { seg: n, sh: 1.05 * sh, wob: 0.02 }); turned(m, 'linen', Q, [[-0.006, 0.147], [0.002, 0.084], [0.05, 0.076], [0.082, 0.0004]], { seg: n, sh: 1.1 * sh }); turned(m, 'dark', Q, [[0.013, 0.0885], [0.014, 0.0905], [0.036, 0.0885], [0.037, 0.086]], { seg: n, sh: 3.6 });
  cord(m, 'white', [[-0.085, -0.19, 0.012], [-0.06, -0.08, 0.018], [-0.012, 0.004, 0.006], [0.012, 0.004, 0.006], [0.06, -0.08, 0.018], [0.085, -0.19, 0.012]].map((p) => P(...p)), 0.0016, { sh: 1.1, n: 3 }); label(m, move(P, 0.03, -0.05, 0.03), { long: 0.09, k: 1.35 });
}
// The sheet that somebody's filled in, lying flat. n: how many of them are on top of each other.
export function form(m, P, n = 1) { for (let i = 0; i < n; i++) { const Q = move(P, (i * 7 % 5 - 2) * 0.002, i * 0.0011, 0, (i * 5 % 7 - 3) * 0.02); m.quad('white', Q(-0.06, 0, 0.085), Q(0.06, 0, 0.085), Q(0.06, 0, -0.085), Q(-0.06, 0, -0.085), { sh: 1.25 }); if (i === n - 1) for (let j = 0; j < 7; j++) { const l = [0.08, 0.098, 0.07, 0.1, 0.055, 0.09, 0.04][j]; m.quad('dark', Q(-0.05, 0.0008, -0.055 + j * 0.02), Q(-0.05 + l, 0.0008, -0.055 + j * 0.02), Q(-0.05 + l, 0.0008, -0.062 + j * 0.02), Q(-0.05, 0.0008, -0.062 + j * 0.02), { sh: 3 }); } } }
// A coat for when there isn't time for a real one: what's left of it is its shape.
export function plainCoat(m, P, { sh = 1 } = {}) { const rows = [[-0.02, 0.05, 0.05], [-0.06, 0.15, 0.07], [-0.2, 0.17, 0.09], [-0.5, 0.16, 0.1], [-0.8, 0.19, 0.12]]; m.loft('wool', rows.map(([y, w, d]) => Array.from({ length: 8 }, (_, i) => { const t = i / 8 * TAU; return P(Math.cos(t) * w, y, Math.sin(t) * d + 0.05); })), { sh: 0.9 * sh, ends: '0' }); for (const e of [-1, 1]) limb(m, 'wool', P(e * 0.14, -0.1, 0.05), P(e * 0.19, -0.52, 0.07), 0.045, 0.035, { n: 5, sh: 0.8 * sh }); }
// Wood, with a wire hook on it. Its shoulders are along a.
export function hanger(m, P, w = 0.36) { cord(m, 'chrome', [[0, -0.05, 0], [0, -0.022, 0], [0, 0.004, -0.014], [0, 0.017, 0], [0, 0.004, 0.014]].map((p) => P(...p)), 0.0022, { sh: 1.6, n: 4 }); if (level()) bar(m, 'varnish', P, [[-w / 2, -0.095, 0.01], [-w * 0.3, -0.062, 0.004], [0, -0.05, 0], [w * 0.3, -0.062, 0.004], [w / 2, -0.095, 0.01]], 0.022, 0.012, { up: [0, 1, 0], sh: 1.4 }); }

// ───────────────────────── what they're on ─────────────────────────
// Four posts made of angle iron with slots in them, boards with a lip that sit on clips, and a sheet at the back that nobody can see through.
const IRON = { sh: 2.2 };
function posts(m, P) {
  for (const e of [-1, 1]) for (const c of [0.02, DEEP - 0.02]) { const x = e * (BW / 2 - 0.004); m.box('iron', ...P(x - e * 0.018, TALL / 2, c + (c > 0.2 ? 0.018 : -0.012)), 0.036, TALL, 0.004, { ...IRON, faces: 'nsew' }); m.box('iron', ...P(x, TALL / 2, c), 0.004, TALL, 0.036, { sh: 1.7, faces: 'nsew' }); if (level() > 1 && c > 0.2) for (let y = 0.09; y < TALL; y += 0.12) m.box('black', ...P(x - e * 0.02, y, c + 0.0204), 0.009, 0.026, 0.0008, { sh: 1, faces: 's' }); m.box('dark', ...P(x - e * 0.016, 0.004, c), 0.05, 0.008, 0.05, { sh: 1.6 }); }
  m.quad('gray', P(-BW / 2, 0, 0.004), P(BW / 2, 0, 0.004), P(BW / 2, TALL, 0.004), P(-BW / 2, TALL, 0.004), { sh: 0.13 }); m.box('iron', ...P(0, TALL - 0.012, DEEP - 0.008), BW, 0.03, 0.006, { ...IRON, faces: 'nst' });
}
function board(m, P, y, { slots = 0, r = null } = {}) {
  const w = BW - 0.012; m.box('gray', ...P(0, y - 0.004, DEEP / 2), w, 0.008, DEEP - 0.012, { sh: 0.5, faces: 'tb' }); m.box('gray', ...P(0, y - 0.014, DEEP - 0.006), w, 0.034, 0.005, { sh: 1.3, faces: 'nstb' });
  if (level() > 1) for (const e of [-1, 1]) for (const c of [0.03, DEEP - 0.03]) m.box('iron', ...P(e * (BW / 2 - 0.024), y - 0.03, c), 0.026, 0.026, 0.012, { sh: 3 }); // the clip that it's sitting on
  if (slots) for (let i = 0; i < slots; i++) { const x = -w / 2 + (i + 0.5) * w / slots; const F = (a, b, d) => P(x + a, y - 0.014 + b, DEEP - 0.0032 + d); m.quad('white', F(-0.034, -0.012, 0), F(0.034, -0.012, 0), F(0.034, 0.012, 0), F(-0.034, 0.012, 0), { sh: 1 }); const l = 0.02 + 0.03 * (r ? r() : 0.5); m.quad('dark', F(-0.027, -0.003, 0.0006), F(-0.027 + l, -0.003, 0.0006), F(-0.027 + l, 0.004, 0.0006), F(-0.027, 0.004, 0.0006), { sh: 3 }); }
}
function rail(m, P, y, c = 0.22) { const n = level() > 1 ? 9 : 5; m.tube('chrome', ...P(0, y, c), 0.0125, BW - 0.01, { axis: 'x', seg: n, sh: 1.2, cap: false }); for (const e of [-1, 1]) { m.box('iron', ...P(e * (BW / 2 - 0.012), y, c), 0.008, 0.05, 0.06, { sh: 2.4 }); m.box('iron', ...P(e * (BW / 2 - 0.012), y, c / 2), 0.006, 0.03, c, { sh: 2 }); } }
// The heights of the boards, and what hangs lower than that is on a rail. LOOSE: what's put there one at a time, because it can swing: [how many, y, c, how big].
export const SHELF = { coats: [2.02], shoes: [0.1, 0.45, 0.8, 1.14, 1.46, 1.76, 2.04], boxes: [0.08, 0.62, 1.16, 1.7], phones: [0.3, 0.64, 0.97, 1.28, 1.58, 1.88], glasses: [0.36, 0.72, 1.06, 1.36, 1.64, 1.92], bags: [0.06], teeth: [0.3, 0.62, 0.93, 1.22, 1.48], canes: [0.06, 1.62], letters: [0.12], places: [0.3, 0.98, 1.66] };
export const LOOSE = { coats: [[7, 1.93, 0.22, 1], [9, 0.93, 0.22, 0.62]], bags: [[4, 1.92, 0.012, 1], [4, 0.96, 0.012, 0.8]], canes: [[11, 1.4, 0.22, 1]] };
const NEAR = Object.assign([{ x: 0, y: 2.66, z: 1.25, i: 1.55, k: 0.24, long: 3.4, across: true }, { x: 0, y: 1.0, z: 1.9, i: 0.5, k: 0.3, long: 3, across: true }], { amb: 0.12 });
// hole: [y, from, to], and nothing's put on that shelf there.
export function bay(kind, v, { hole = null } = {}) {
  const m = make(); const P = put(0, 0, 0); const q = level(); const r = dice(v * 97 + kind.length * 13 + kind.charCodeAt(0)); const W2 = BW / 2 - 0.05; const Y = SHELF[kind]; posts(m, P); const free = (y, x) => !hole || Math.abs(y - hole[0]) > 0.02 || x < hole[1] || x > hole[2]; const n = (a) => Math.max(2, Math.round(a * [0.6, 0.8, 1][q]));
  const row = (count, f) => { for (let i = 0; i < count; i++) f(-W2 + (i + 0.5) * 2 * W2 / count, i); }; for (const y of Y) board(m, P, y, { slots: { shoes: 6, phones: 7, glasses: 5, teeth: 8, boxes: 3 }[kind] || 0, r });
  for (const [, y, c] of LOOSE[kind] || []) if (kind === 'bags') { block(m, 'wood', P, BW - 0.06, 0.09, 0.022, { b: y + 0.012, c: 0.016, sh: 1.1 }); for (let i = 0; i < 4; i++) { const x = -W2 + (i + 0.5) * W2 / 2; cord(m, 'brass', [[x, y + 0.02, 0.026], [x, y - 0.004, 0.05], [x, y + 0.006, 0.066], [x, y + 0.024, 0.07]].map((p) => P(...p)), 0.004, { sh: 1.5, n: 5 }); } } else rail(m, P, y, c);
  if (kind === 'coats') row(n(5), (x) => { const w = r(); if (w < 0.5 && q) ushanka(m, put(x, 2.02, 0.22, (r() - 0.5) * 1.2), { seed: 1 + Math.floor(r() * 3) }); else turned(m, w < 0.75 ? 'felt' : 'straw', put(x, 2.022, 0.22, 0, 0, 0, 0.95), [[0, 0.15], [0.004, 0.152], [0.012, 0.1], [0.05, 0.088], [0.1, 0.08], [0.112, 0.05], [0.106, 0.0004]], { seg: q ? 18 : 9, sh: w < 0.75 ? 1.5 : 2.4 }); });
  // The biggest ones are at the top, and it goes down to the ones that are for a baby. There's only ever one of each.
  if (kind === 'shoes') Y.forEach((y, j) => row(n(8), (x) => { if (!free(y, x) || r() < 0.06) return; const k = 0.5 + j * 0.105 + r() * 0.02; const [c, ry, side, sh, kind] = [0.2 + (r() - 0.5) * 0.02, (r() - 0.5) * 0.12, r() < 0.5 ? -1 : 1, [1.2, 2.2, 3.6, 5.5][Math.floor(r() * 4)], Math.floor(r() * 3)]; if (!q) plain.shoe(m, move(P, x, y, c, ry, 0, 0, k), 1.8 * sh); else shoe(m, ...P(x, y, c), ry, { side, k, sh, kind, less: q < 2 || Math.abs(y - 1.1) > 0.25 }); label(m, move(P, x + 0.045 * k, y + 0.075 * k, 0.24, r() * 0.8), { long: 0.02, k: 0.6 }); }));
  if (kind === 'boxes') Y.forEach((y) => { let x = -W2; while (x < W2 - 0.24) { const w = Math.min(W2 - x, 0.28 + r() * 0.3); const h = Math.min(0.46, 0.18 + r() * 0.28); const d = 0.27 + r() * 0.09; const c = x + w / 2; if (free(y, c)) { const [sh, ry] = [0.9 + r() * 0.3, (r() - 0.5) * 0.06]; if (!q) plain.box(m, move(P, c, y, 0.05 + d / 2, ry), w - 0.02, h, d, sh); else carton(m, ...P(c, y, 0.05 + d / 2), w - 0.02, h, d, { sh, ry, open: r() < 0.12 && y < 1.2 }); if (q && r() < 0.8) label(m, move(P, c + (r() - 0.5) * w * 0.5, y + h * 0.86, 0.054 + d), { long: 0.04 }); } x += w + 0.015; } });
  if (kind === 'phones') Y.forEach((y) => row(n(8), (x) => { if (!free(y, x) || r() < 0.08) return; const [Q, kind, sh] = [move(P, x, y, 0.27, (r() - 0.5) * 0.16), r() < 0.45 ? 1 : 0, 0.7 + r() * 0.7]; if (!q) plain.phone(m, Q, kind, sh); else phone(m, Q, { kind, sh }); if (q) label(m, move(P, x + 0.03, y + 0.06, 0.29), { long: 0.02, k: 0.6 }); }));
  if (kind === 'teeth') { Y.forEach((y) => row(n(8), (x) => { if (!free(y, x)) return; const [Q, open, empty] = [move(P, x, y, 0.27, (r() - 0.5) * 0.3), 0.15 + r() * 0.5, r() < 0.08]; if (!q) plain.teeth(m, Q, open, empty); else teeth(m, Q, { less: q < 2 || Math.abs(y - 1.1) > 0.15, open, cup: empty ? 'empty' : true }); })); block(m, 'felt', P, BW - 0.06, 0.62, 0.02, { b: 1.9, c: 0.03, sh: 0.4 }); for (let j = 0; j < 4; j++) row(n(11), (x) => { if (r() < 0.9) ringOn(m, move(P, x, 2.14 - j * 0.145, 0.042)); }); }
  if (kind === 'canes') { row(n(3), (x, i) => { if (free(0.06, x)) { if (r() < 0.55 || i === 1) leg(m, move(P, x, 0.06, 0.2, (r() - 0.5) * 0.4)); else for (const e of [-1, 1]) { limb(m, 'varnish', P(x + e * 0.05, 0.07, 0.3), P(x + e * 0.09, 1.18, 0.05), 0.011, 0.011, { n: 6, sh: 1.2 }); limb(m, 'leather', P(x + e * 0.09 - 0.05, 1.19, 0.05), P(x + e * 0.09 + 0.05, 1.19, 0.05), 0.02, 0.02, { n: 6, sh: 1.6 }); } } }); row(n(2), (x) => { const w = 0.5; carton(m, ...P(x, 1.62, 0.2), w, 0.24, 0.3, { sh: 1 }); }); }
  if (kind === 'letters') { const [cols, rows] = [9, 11]; const [cw, ch] = [(BW - 0.03) / cols, 0.185]; for (let i = 0; i <= cols; i++) m.box('wood', ...P(-BW / 2 + 0.015 + i * cw, 0.12 + rows * ch / 2, 0.2), 0.012, rows * ch, 0.36, { sh: i % 1 ? 1 : 1.15, faces: 'nsew' }); for (let j = 1; j <= rows; j++) m.box('wood', ...P(0, 0.12 + j * ch, 0.2), BW - 0.03, 0.011, 0.36, { sh: 1.15, faces: 'nstb' });
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = -BW / 2 + 0.015 + (i + 0.5) * cw; const y = 0.126 + j * ch; if (!j) { form(m, move(P, x, y, 0.27, 0, 0, 0, 0.98), q ? 5 : 2); continue; } if (r() < 0.14) continue; const k = 1 + Math.floor(r() * (q > 1 ? 9 : 5)); let up = 0; for (let e = 0; e < k; e++) { const th = 0.004 + r() * 0.009; const l = 0.2 + r() * 0.06; m.box(r() < 0.3 ? 'card' : 'paper', ...P(x + (r() - 0.5) * 0.014, y + up + th / 2, 0.375 - l / 2 - r() * 0.03), cw - 0.045 - r() * 0.02, th, l, { sh: 0.95 + r() * 0.5, ry: (r() - 0.5) * 0.07, faces: 'sewt' }); up += th + 0.0015; } } }
  if (kind === 'places') Y.forEach((y) => { const at0 = move(P, 0, y, 0.21); if (!free(y, 0)) return; if (!q) { plain.bed(m, at0); mug(m, at0, -0.74); return; } m.pad('ticking', ...at0(0.06, 0.045, 0), 1.3, 0.085, 0.38, { r: 0.03, sh: 1.1 }); pillow(m, ...at0(-0.42, 0.085, 0), Math.PI / 2, { w: 0.34, d: 0.24, h: 0.085, sh: 1.5, dent: 0.02 }); [0, 1, 2].forEach((i) => m.pad(i % 2 ? 'cloth' : 'wool', ...at0(0.36 + i * 0.004, 0.108 + i * 0.038, 0.004 * i), 0.44, 0.036, 0.33, { r: 0.017, sh: 1.05 + i * 0.12 })); mug(m, at0, -0.74); label(m, move(P, -0.12, y - 0.012, DEEP + 0.004), { long: 0.05, k: 1.3 }); });
  return paint(m, NEAR);
}
export function mug(m, P, x = 0, sh = 1.5) { const Q = move(P, x, 0, 0.1); const s = level() > 1 ? 16 : 9; turned(m, 'enamel', Q, [[0, 0.03], [0.004, 0.034], [0.07, 0.037], [0.072, 0.0375], [0.072, 0.034], [0.055, 0.033]], { seg: s, sh }); turned(m, 'dark', Q, [[0.055, 0.0332], [0.0552, 0.0004]], { seg: s, sh: 2.4 }); cord(m, 'enamel', [[0.034, 0.058, 0], [0.056, 0.055, 0], [0.058, 0.03, 0], [0.036, 0.018, 0]].map((p) => Q(...p)), 0.0045, { sh, n: 5 }); }
// ── on Low ──
// There are hundreds of these on the shelves. On Low they're only what can be seen of them from the aisle, so that it's no heavier there than the night was before it had any shelves.
// A box without its back and its bottom.
const slab = (m, mat, P, w, h, d, sh) => { const [x, z] = [w / 2, d / 2]; const f = (...l) => m.quad(mat, ...l.map((p) => P(...p)), { sh }); f([-x, 0, z], [x, 0, z], [x, h, z], [-x, h, z]); f([x, 0, z], [x, 0, -z], [x, h, -z], [x, h, z]); f([-x, 0, -z], [-x, 0, z], [-x, h, z], [-x, h, -z]); f([-x, h, z], [x, h, z], [x, h, -z], [-x, h, -z]); };
const plain = {
  shoe(m, P, sh) { m.loft('leather', [[-0.125, 0.026, 0.066], [-0.05, 0.031, 0.072], [0.03, 0.036, 0.052], [0.148, 0.024, 0.022]].map(([z, w, h]) => [[-w, 0], [-w * 0.85, h * 0.75], [0, h], [w * 0.85, h * 0.75], [w, 0]].map(([x, y]) => P(x, y, z))), { sh, ends: '01' }); m.quad('black', P(-0.017, 0.0725, -0.045), P(0.017, 0.0725, -0.045), P(0.014, 0.069, -0.113), P(-0.014, 0.069, -0.113), { sh: 1 }); },
  bag(m, P, sh) { slab(m, 'leather', move(P, 0, -0.62, 0.068), 0.3, 0.24, 0.11, 0.8 * sh); slab(m, 'leather', move(P, 0, -0.51, 0.072), 0.306, 0.135, 0.114, 1.15 * sh); m.quad('chrome', P(-0.02, -0.53, 0.131), P(0.02, -0.53, 0.131), P(0.02, -0.495, 0.131), P(-0.02, -0.495, 0.131), { sh: 1.5 }); for (const e of [-1, 1]) m.quad('leather', P(e * 0.12 - 0.012, -0.375, 0.07), P(e * 0.12 + 0.012, -0.375, 0.07), P(e * 0.012 + 0.012, 0.004, 0.03), P(e * 0.012 - 0.012, 0.004, 0.03), { sh }); },
  box(m, P, w, h, d, sh) { slab(m, 'card', P, w, h, d, sh); m.quad('varnish', P(-0.025, h - 0.07, d / 2 + 0.001), P(0.025, h - 0.07, d / 2 + 0.001), P(0.025, h, d / 2 + 0.001), P(-0.025, h, d / 2 + 0.001), { sh: 1.4 }); },
  phone(m, P, kind, sh) { slab(m, 'wood', move(P, 0, 0, -0.02), 0.066, 0.012, 0.07, 1.1); const Q = move(P, 0, 0.01, -0.03, 0, -0.32); slab(m, kind ? 'chrome' : 'black', Q, 0.047, kind ? 0.15 : 0.135, 0.018, (kind ? 0.8 : 3.2) * sh); m.quad(kind ? 'dark' : 'white', Q(-0.017, 0.088, 0.0095), Q(0.017, 0.088, 0.0095), Q(0.017, 0.122, 0.0095), Q(-0.017, 0.122, 0.0095), { sh: kind ? 2.4 : 0.42 }); m.quad('white', Q(-0.016, 0.02, 0.0095), Q(0.016, 0.02, 0.0095), Q(0.016, 0.062, 0.0095), Q(-0.016, 0.062, 0.0095), { sh: 0.4 }); },
  teeth(m, P, open, empty) { turned(m, 'enamel', P, [[0.002, 0.03], [0.045, 0.0425]], { seg: 7, sh: 2.7 }); turned(m, 'glaze', P, [[0.034, 0.0372], [0.0345, 0.0002]], { seg: 7, sh: 0.55 }); if (empty) return; for (const s of [-1, 1]) { const Q = move(P, 0, 0.041 + s * 0.004, -0.018, 0, s > 0 ? -open : 0.05); const at = (i) => { const t = -1.5 + i * 0.75; return [Math.sin(t) * 0.0275, Math.cos(t) * 0.033 + 0.01]; }; for (let i = 0; i < 4; i++) { const [[a, b], [c, d]] = [at(i), at(i + 1)]; for (const [mat, lo, hi, sh] of [['leather', 0.0085, 0.02, 2.6], ['white', 0, 0.0085, 1.7]]) m.quad(mat, Q(a, s * lo, b), Q(c, s * lo, d), Q(c, s * hi, d), Q(a, s * hi, b), { sh }); } } },
  bed(m, P) { slab(m, 'ticking', move(P, 0.06, 0, 0), 1.3, 0.085, 0.38, 1.1); slab(m, 'linen', move(P, -0.42, 0.085, 0), 0.24, 0.06, 0.34, 1.1); slab(m, 'wool', move(P, 0.36, 0.085, 0), 0.44, 0.11, 0.33, 1.1); },
};
// One of what hangs, by itself. k: how big.
export function one(kind, v, k = 1) {
  const m = make(); const r = dice(v * 31 + 5); const P = put(0, 0, 0, 0, 0, 0, k);
  if (kind === 'coats') { if (level() > 1) coat(m, 0, 0, -0.09 * k, 0, { sh: [0.5, 0.8, 0.35, 1.05][v % 4], k, kind: v % 2 ? 'open' : 'shut', mat: v % 3 ? 'wool' : 'cloth' }); else { hanger(m, P, 0.34); plainCoat(m, move(P, 0, -0.045, -0.05), { sh: [0.7, 1.1, 0.5, 1.4][v % 4] }); } label(m, move(P, 0.15, -0.16, 0.12), { long: 0.05 }); }
  if (kind === 'bags') { if (level()) bagOn(m, k, v); else plain.bag(m, P, [1, 1.5, 0.7][v % 3]); label(m, move(P, 0.08, -0.36, 0.13), { long: 0.07, turn: 0.2 }); }
  if (kind === 'canes') cane(m, P, { long: 0.8 + 0.1 * r(), mat: ['varnish', 'wood', 'dark', 'chrome'][v % 4], sh: [2, 2, 5, 1.6][v % 4] });
  return paint(m, Object.assign(NEAR.map((l) => ({ ...l, y: l.y - 1.4, z: l.z - 0.22 })), { amb: 0.12 }));
}


const bagOn = (m, k, v) => stamp(m, 'wear bag', put(0, 0, 0, 0, 0, 0, k), (q, P) => satchel(q, P), { sh: [1, 1.5, 0.7][v % 3] });
export { NEAR };
