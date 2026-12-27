// What everything in the fair is made of (fair.js): cardboard, the wood behind it, the tape on it, and what cardboard does when somebody lets go of it.
//
//   board(K, o)                 a sheet of it with a front, a back, and an edge where you can see the flutes. o: { x0, x1, y0, y1, holes, front, back, all }, facing +c
//   prop(h, deep) bag gaffer    what's behind it: a batten with a foot and a brace, what's lying on the foot, tape
//   about(o, d, a)              turned by a around the line through o that goes in the direction d. flatten(o, n, k): squashed to k along n
//   rig(parts)                  something that folds. Every part's an item of its own, built where it is while it's standing, and it turns on a crease of the part that it hangs on
//   loose(o)                    how something tall and light goes over. dust(G): what comes out from under it
//   strips(G, L, o)             paper on a wall that comes off in strips. grab(E): how much she's pulling, with F or with a hand
//   mark(name, lines, w, h)     somebody's pencil
import { mat4 } from '../gl.js';
import { level } from '../light.js';
import { textures } from '../places.js';
import { kit, piece } from '../curb.js';
import { bake } from '../stands.js';
import { make } from '../gear.js';
import { snd } from '../snd.js';
import { small, mix, clamp } from './fair_paint.js';

// Cut together by hand out of what's in the README: paper coming down, a sheet of cardboard being folded, dropped and put down flat, cloth, a draft, the school band, two buttons and a sandbag. (There's a crow in there too, and nothing uses it.)
const F = { file: 'fair18', v: 0.8 };
snd.add({
  fairrip: { ...F, takes: [[0.1, 2.8]], loop: [0.2, 2.8] }, fairtear: { ...F, takes: [[3.02, 0.45], [3.59, 0.8], [4.51, 0.45]] }, fairfold: { ...F, takes: [[5.08, 1.7], [6.9, 0.95], [7.97, 1.2], [9.29, 1.4]] }, fairfall: { ...F, takes: [[10.81, 1.367], [12.297, 1.417], [13.833, 1.033], [14.987, 1.3], [16.407, 1.283], [17.81, 1.75]] },
  fairwhump: { ...F, takes: [[19.68, 2.522], [22.322, 2.582]] }, fairflap: { ...F, takes: [[25.025, 0.65], [25.795, 1], [26.915, 0.8], [27.835, 0.7]] }, fairflutter: { ...F, takes: [[28.655, 7]], loop: [28.755, 35.555] }, fairband: { ...F, takes: [[35.775, 10.216]] }, fairbutton: { ...F, takes: [[46.111, 0.55], [46.781, 0.55]] }, fairbag: { ...F, takes: [[50.44, 0.9]] },
});

const PI = Math.PI; const I = (a, b, c) => [a, b, c]; const fr = (x) => x - Math.floor(x);
export const rich = () => level() > 1; export const poor = () => level() < 1;

// ───────────────────────── what it's made of ─────────────────────────
// The edge of a sheet: three layers of paper with a wave in between them. Crepe paper, and newspaper that's been wet.
const own = (name, m, n, f, o = {}) => { const t = textures(name); if (!t.fair) { const data = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) data[y * n + x] = Math.round(clamp(f(x / n, y / n)) * 255); Object.assign(t, { size: n, data, mode: 0, gain: 1, once: false, bump: 0, skin: [0.001, 0, 1], fair: true, ...o }); } return m; };
export const stuff = (m) => { m.scale['fair-edge'] = own('fair-edge', 0.05, 64, (u, v) => { const w = Math.abs(v - 0.5 - 0.36 * Math.sin(u * 4 * PI)); return v < 0.1 || v > 0.9 ? 0.62 : w < 0.1 ? 0.6 : 0.09; }); m.scale['fair-crepe'] = own('fair-crepe', 0.16, 64, (u, v) => 0.62 + 0.24 * Math.sin(u * 2 * PI * 11 + 1.4 * Math.sin(v * 2 * PI))); m.scale['fair-mache'] = own('fair-mache', 0.36, 128, (u, v) => { const [a, b] = [fr(u * 3 + 0.4 * Math.sin(v * 2 * PI)), fr(v * 4 + 0.3 * Math.sin(u * 4 * PI))]; const e = Math.min(a, b, 1 - a, 1 - b); return (e < 0.05 ? 0.42 : 0.72) - (fr(b * 9) < 0.42 && a > 0.14 && a < 0.86 ? 0.24 : 0); }); return m; };
export const makes = () => stuff(make());

// A sheet of cardboard. holes: [x0, x1, y0, y1]. front: { mat, sh, uv: true for a picture that goes over `all` of it once ([x0, x1, y0, y1]) }, back: the same. t: how thick it is. step: how small the pieces are, for the light.
export function board(K, { x0, x1, y0, y1, holes = [], front = { mat: 'card' }, back = { mat: 'card' }, all = [x0, x1, y0, y1], t = 0.014, step = 0.7, sh = 1, edge = true, sides = 'nsew' }) {
  const cuts = (a, b, more) => { const v = [a, b, ...more.filter((q) => q > a + 1e-4 && q < b - 1e-4)].sort((p, q) => p - q); const o = [a]; for (let i = 1; i < v.length; i++) { const c = Math.max(1, Math.ceil((v[i] - v[i - 1]) / step - 0.01)); for (let j = 1; j <= c; j++) o.push(mix(v[i - 1], v[i], j / c)); } return o; };
  const us = cuts(x0, x1, holes.flatMap((h) => [h[0], h[1]])); const vs = cuts(y0, y1, holes.flatMap((h) => [h[2], h[3]]));
  for (let i = 1; i < us.length; i++) for (let j = 1; j < vs.length; j++) {
    const [u, v] = [(us[i] + us[i - 1]) / 2, (vs[j] + vs[j - 1]) / 2]; if (holes.some((h) => u > h[0] && u < h[1] && v > h[2] && v < h[3])) continue; const q = [[us[i - 1], vs[j - 1]], [us[i], vs[j - 1]], [us[i], vs[j]], [us[i - 1], vs[j]]];
    for (const [f, c, n] of [[front, t / 2, 1], [back, -t / 2, -1]]) { if (!f) continue; const s = K.m.scale[f.mat] || 1; K.face(f.mat, q.map(([a, b]) => [a, b, c]), [0, 0, n], sh * (f.sh ?? 1), f.uv ? q.map(([a, b]) => { const p = (a - all[0]) / (all[1] - all[0]); return [f.flip ? 1 - p : p, (b - all[2]) / (all[3] - all[2])]; }) : q.map(([a, b]) => [f.turn ? b / s : a / s, f.turn ? a / s : b / s])); }
  }
  if (!edge) return; const rim = (a, b, n) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const c = Math.max(1, Math.ceil(l / 1.4)); for (let i = 0; i < c; i++) { const [p, q] = [i / c, (i + 1) / c]; const P = (k, z) => [mix(a[0], b[0], k), mix(a[1], b[1], k), z]; K.face('fair-edge', [P(p, -t / 2), P(q, -t / 2), P(q, t / 2), P(p, t / 2)], n, sh * 1.25, [[p * l, 0], [q * l, 0], [q * l, 0.05], [p * l, 0.05]]); } };
  if (sides.includes('w')) rim([x0, y0], [x0, y1], [-1, 0, 0]); if (sides.includes('e')) rim([x1, y0], [x1, y1], [1, 0, 0]); if (sides.includes('n')) rim([x0, y1], [x1, y1], [0, 1, 0]); if (sides.includes('s')) rim([x0, y0], [x1, y0], [0, -1, 0]);
  for (const [a, b, c, d] of holes) { const lo = c > y0 + 0.01; rim([a, c], [a, d], [1, 0, 0]); rim([b, c], [b, d], [-1, 0, 0]); rim([a, d], [b, d], [0, -1, 0]); if (lo) rim([a, c], [b, c], [0, 1, 0]); }
}

// ───────────────────────── behind it ─────────────────────────
// Tape, l long and w wide, lying flat on something that's facing +c. It's been torn off by hand, so its ends aren't straight. dull: the black kind.
export const gaffer = (k, a, b, c, l, rz = 0, { w = 0.05, dull = false, sh = 0.95 } = {}) => { const q = k.at(a, b, c, 0, 0, rz); const n = poor() ? 1 : 4; const s = Math.round((a * 7 + b * 13) * 100); const z = (i, e) => (n > 1 ? 0.006 * Math.sin(i * 5.1 + s + e * 2) : 0); for (let i = 0; i < n; i++) { const [y0, y1] = [mix(-w / 2, w / 2, i / n), mix(-w / 2, w / 2, (i + 1) / n)]; q.face(dull ? 'gray' : 'white', [[-l / 2 + z(i, 0), y0, 0], [l / 2 + z(i, 1), y0, 0], [l / 2 + z(i + 1, 1), y1, 0], [-l / 2 + z(i + 1, 0), y1, 0]], [0, 0, 1], sh * (dull ? 0.45 : 1)); } };
const staple = (k, a, b, c, rz = 0) => { const q = k.at(a, b, c, 0, 0, rz); q.box('chrome', 0, 0, 0.0015, 0.014, 0.0022, 0.003, { sh: 3.4, skip: 'n' }); };
// A cable tie around two pieces of wood, with its end sticking out.
const tie = (k, a, b, c, r = 0.034) => { const q = k.at(a, b, c); q.rod('dark', Array.from({ length: 9 }, (_, i) => [r * Math.cos(i / 8 * 2 * PI), 0.01 * Math.sin(i / 8 * 4 * PI), r * 0.9 * Math.sin(i / 8 * 2 * PI)]), 0.0032, { n: 3, sh: 5 }); q.rod('dark', [[r, 0, 0.004], [r + 0.035, 0.012, 0.012], [r + 0.075, 0.004, 0.03]], 0.0022, { n: 3, sh: 5 }); };
// h: how high it goes. deep: how far out its foot is. It goes toward -c, away from whatever it's holding up.
export const prop = (h, deep = 0.55) => (k) => {
  if (poor()) { k.box('wood', 0, h / 2, -0.022, 0.045, h, 0.024, { sh: 1.5, skip: 's' }); k.box('wood', 0, 0.014, -0.03 - deep / 2, 0.045, 0.026, deep, { sh: 1.4 }); k.strap('wood', [[0, h * 0.72, -0.045], [0, 0.03, -0.02 - deep]], 0.04, 0.02, { sh: 1.3 }); return; }
  const r = rich(); const wood = (a, b, c, w, hh, d, sh, skip = '') => (r ? k.block('wood', a, b, c, w, hh, d, { sh, r: 0.003, skip }) : k.box('wood', a, b, c, w, hh, d, { sh, skip })); wood(0, h / 2, -0.03, 0.048, h, 0.04, 1.5, 's'); wood(0, 0.018, -0.05 - deep / 2, 0.048, 0.034, deep, 1.4); const [y1, y0] = [h * 0.7, 0.05]; k.strap('wood', [[0.034, y1, -0.036], [0.034, y0, -0.03 - deep]], 0.02, 0.045, { sh: 1.35, up: [1, 0, 0] });
  // A corner of plywood where the foot starts, a bolt at the top of the brace, and tape across it with the batten under it.
  k.face('wood', [[-0.025, 0.036, -0.05], [-0.025, 0.036, -0.24], [-0.025, 0.22, -0.05]], [-1, 0, 0], 1.7); k.rod('gray', [[-0.036, y1 - 0.02, -0.032], [0.058, y1 - 0.02, -0.032]], 0.006, { n: 5, sh: 2 });
  const Q = k.at(0, 0, 0, PI); for (const [y, l, z] of [[0.13, 0.3, 0.06], [0.42, 0.26, -0.08], [0.66, 0.28, 0.03], [0.93, 0.24, -0.05]]) { const n = 5; const c = (a) => (Math.abs(a) < 0.028 ? 0.0525 : Math.abs(a) < 0.045 ? 0.03 : 0.0115); const W = 0.024; const at = [-l / 2, -0.045, -0.027, 0.027, 0.045, l / 2]; for (let i = 0; i < n; i++) { const [p, q] = [at[i], at[i + 1]]; Q.face('white', [[p, h * y - W + z * p, c(p)], [q, h * y - W + z * q, c(q)], [q, h * y + W + z * q, c(q)], [p, h * y + W + z * p, c(p)]], [0, 0, 1], 0.72 + 0.1 * (i % 2)); } }
  if (r) { tie(k, 0.017, 0.075, -deep * 0.93, 0.04); for (let i = 0; i < 7; i++) staple(Q, 0.04 * (i % 2 ? 1 : -1), h * (0.08 + 0.135 * i), 0.0105, 0.4 * Math.sin(i * 3)); for (const y of [0.3, 0.56, 0.82]) { k.lathe('gray', [[0, 0.006], [-0.003, 0.0004]], { axis: 'z', b: h * y, c: -0.0505, seg: 6, sh: 2.4 }); } }
};
// What's on its foot: a sack with sand in it and its neck tied shut.
export const bag = (k) => {
  if (poor()) { k.lathe('cloth', [[0, 0.075, 0.6], [0.02, 0.1], [0.06, 0.098], [0.09, 0.07], [0.1, 0.03], [0.13, 0.035], [0.135, 0.0004]], { seg: 9, sh: 2.2 }); return; }
  const n = rich() ? 18 : 12; k.hull('linen', (u, v) => { const [t, y] = [u * 2 * PI, v]; const w = 0.125 * Math.sin(PI * clamp(0.1 + 0.9 * y, 0, 0.94)) ** 0.6 * (1 + 0.07 * Math.sin(t * 3 + y * 4) + 0.03 * Math.sin(t * 7)); return [w * 1.35 * Math.cos(t), 0.125 * (1 - (1 - y) ** 1.7) + 0.012 * Math.sin(t * 2) * y, w * Math.sin(t)]; }, n, 7, { round: true, sh: (u, v) => 0.5 + 0.22 * v + 0.07 * Math.sin(u * 40) }); k.lathe('rope', [[0.112, 0.024], [0.12, 0.03], [0.132, 0.024]], { seg: 9, sh: 0.8 }); k.hull('linen', (u, v) => { const t = u * 2 * PI; const w = 0.02 + 0.045 * v * (1 + 0.2 * Math.sin(t * 5)); return [w * Math.cos(t), 0.128 + 0.06 * v - 0.02 * v * v, w * Math.sin(t)]; }, 10, 2, { round: true, sh: 0.7 });
};
const weigh = (F, at, k = 1) => { if (poor()) piece(F, 'fair weight 0', bag, { ...at, k }); else { piece(F, `fair weight ${level()}`, bag, { ...at, k: 0.9 * k }); if (rich()) piece(F, `fair weight ${level()}`, bag, { ...at, a: at.a + 0.02, b: (at.b || 0) + 0.115, ry: (at.ry || 0) + 1.9, k: 0.8 * k }); } };
// A few of those along the bottom of something. at: where they stand along it. F: { m, P }, and it's facing +c in there.
export const shored = (F, at, h, deep = 0.55, ry = 0) => { for (const [a, c] of at) { const [s, q] = [Math.sin(ry), Math.cos(ry)]; piece(F, `fair prop ${level()} ${h.toFixed(2)} ${deep}`, prop(h, deep), { a, c, ry }); weigh(F, { a: a - s * deep * 0.8, b: poor() ? 0.026 : 0.034, c: c - q * deep * 0.8, ry: a * 7 }); } };

// Somebody's pencil, on cardboard. lines: what it says, or (g, W, H) → draws it. It's got to be big, or nobody can read it in here.
export function mark(name, lines, w, h, { size = 0.16, v = 0.03, thick = 0.07 } = {}) {
  const n = `fair:mark ${name}`; const t = textures(n); if (t.said !== String(lines)) { const c = document.createElement('canvas'); const px = Math.min(512, 2 ** Math.ceil(Math.log2(w * 220))); c.width = px; c.height = 2 ** Math.round(Math.log2(Math.max(32, px * h / w))); const g = c.getContext('2d'); const ky = c.height / h; g.save(); g.scale(px / w / ky, 1); g.fillStyle = g.strokeStyle = `rgb(${[0, 0, 0].map(() => Math.round(v * 255))})`; g.lineJoin = g.lineCap = 'round';
    if (typeof lines === 'function') lines(g, w * ky, c.height, ky); else { g.font = `${size * ky * 1.25}px "Reenie Beanie", "Segoe Print", cursive`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = size * ky * thick; lines.forEach((s, i) => { const y = c.height * (i + 0.5) / lines.length; g.save(); g.translate(w * ky / 2, y); g.rotate(-0.015 + 0.02 * Math.sin(i * 4 + s.length)); const k = Math.min(1, w * ky * 0.96 / g.measureText(s).width); g.scale(k, 1); g.fillText(s, 0, 0); g.strokeText(s, 0, 0); g.restore(); }); }
    g.restore(); Object.assign(t, { canvas: c, once: true, mode: 0, gain: 1, bump: 0, said: String(lines) }); }
  return n;
}
// It goes on something that's facing +c in K.
export const write = (K, name, a, b, c, w, h, rz = 0, sh = 1) => { const q = K.at(a, b, c, 0, 0, rz); q.face(name, [[-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0]], [0, 0, 1], sh, [[0, 0], [1, 0], [1, 1], [0, 1]]); };

// ───────────────────────── folding ─────────────────────────
export const about = ([a, b, c], [x, y, z], t) => { const [s, k] = [Math.sin(t), Math.cos(t)]; const u = 1 - k; const R = [[u * x * x + k, u * x * y - s * z, u * x * z + s * y], [u * x * y + s * z, u * y * y + k, u * y * z - s * x], [u * x * z - s * y, u * y * z + s * x, u * z * z + k]]; const p = R.map((r, i) => [a, b, c][i] - r[0] * a - r[1] * b - r[2] * c); return new Float32Array([R[0][0], R[1][0], R[2][0], 0, R[0][1], R[1][1], R[2][1], 0, R[0][2], R[1][2], R[2][2], 0, ...p, 1]); };
export const flatten = (o, n, k) => { const q = 1 - k; const M = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 1 : 0) - q * n[i] * n[j])); const p = M.map((r, i) => o[i] - r[0] * o[0] - r[1] * o[1] - r[2] * o[2]); return new Float32Array([M[0][0], M[1][0], M[2][0], 0, M[0][1], M[1][1], M[2][1], 0, M[0][2], M[1][2], M[2][2], 0, ...p, 1]); };
export const shift = (x, y, z) => mat4.at(x, y, z);
// parts: [{ it: an item or a few, o, d, on }]. on: the number of the one that it hangs on, and that one comes first. pose(l): for each of them how far it's turned, or a matrix.
export const rig = (parts) => ({ parts, items: parts.flatMap((p) => p.it), pose(l) { const M = []; parts.forEach((p, i) => { const q = l[i]; const mine = !q ? null : typeof q === 'number' ? about(p.o, p.d, q) : q; const up = p.on == null ? null : M[p.on]; M[i] = up && mine ? mat4.mul(up, mine) : up || mine; for (const it of [].concat(p.it)) it.m = M[i]; }); return M; } });

// Something that's l high and light, standing on its edge, that nobody's holding any more. a: how far over it's gone (0 is upright). It hardly moves, and then it goes, and right at the end there's air under it that has to get out.
// bend: how far behind the top of it is, and it shakes after it's down. step(dt) → true once, when it hits. to: where it stops. slow: under 1, and it takes its time.
export const loose = ({ l, to = PI / 2, air = 0.5, push = 0.16, e = 0.17, slow = 1, calm = false, wob = 1 }) => ({
  l, to, a: 0, v: 0, bend: 0, w: 0, on: false, down: false, go(p = push) { if (!this.on) { this.on = true; this.v = p; } return this; },
  step(dt) {
    let hit = false; for (let n = Math.ceil(dt / 0.008), i = 0; i < n; i++) { const h = dt / n * slow; let g = 0; if (this.on && !(this.down && Math.abs(this.v) < 0.01 && this.to - this.a < 0.002)) { const left = Math.max(0, this.to - this.a); g = 14.7 / l * Math.sin(Math.max(0.02, this.a)) - this.v * Math.abs(this.v) * air * (1 + 0.5 / (0.12 + left)); const was = this.v; this.v += g * h; this.a += this.v * h; if (this.a >= this.to) { this.a = this.to; if (!this.down) { this.down = hit = true; } this.v = calm || this.v < 0.12 ? 0 : -this.v * e; g = (this.v - was) / h; } }
      if (calm) { this.bend = 0; continue; } const f = 2 * PI * clamp(4.2 / Math.sqrt(l), 1.3, 4); this.w += (-f * f * this.bend - 2 * 0.11 * f * this.w - clamp(g * 0.6, -26, 26) * wob) * h; this.bend = clamp(this.bend + this.w * h, -0.3, 0.3); }
    return hit;
  }, fresh() { Object.assign(this, { a: 0, v: 0, bend: 0, w: 0, on: false, down: false }); return this; },
});
// A few clouds of it, that go out along the floor from an edge, with bits of paper in them. puff(x, y, z, w, d, k): how wide it is, how far it goes, how much of it there is.
export function dust(G, n = 5) {
  const r = small(91); const m = make(); const K = kit(m); const grains = poor() ? 26 : 90; for (let i = 0; i < grains; i++) { const [a, q, y, s] = [r() * 2 * PI, 0.35 + 0.65 * r(), 0.02 + 0.5 * r() ** 2, 0.008 + 0.018 * r()]; const b = K.at(0.5 * q * Math.cos(a), y, 0.5 * q * Math.sin(a), r() * 6, r() * 6, r() * 6); b.face('glow', [[-s, -s, 0], [s, -s * 0.7, 0], [s * 0.8, s, 0]], [0, 0, 1], 0.24 + 0.3 * r()); }
  if (!poor()) for (let i = 0; i < 9; i++) { const [a, s] = [i / 9 * 2 * PI, 0.16 + 0.07 * r()]; K.lathe('glow', [[0, s], [s * 0.45, s * 0.86], [s * 0.8, s * 0.4], [s * 0.88, 0.0004]], { a: 0.36 * Math.cos(a), c: 0.36 * Math.sin(a), seg: 8, sh: 0.13 }); }
  const items = Array.from({ length: n }, () => ({ ...G.mesh(m), on: false, cast: false, gone: 1 })); const live = []; let at = 0;
  return { items, puff(x, y, z, w = 1, d = 1, k = 1, ry = 0) { if (this.off) return; const it = items[at]; at = (at + 1) % n; const old = live.findIndex((q) => q.it === it); if (old >= 0) live.splice(old, 1); live.push({ it, t: 0, x, y, z, w, d, k, ry }); }, step(dt) { for (const q of [...live]) { q.t += dt; const u = 1 - Math.exp(-q.t * 2.6); q.it.on = true; q.it.gone = clamp(1 - 0.62 * q.k * Math.exp(-q.t * 1.25)); const [c, s] = [Math.cos(q.ry), Math.sin(q.ry)]; const [sx, sy, sz] = [q.w * (0.8 + 0.45 * u), 0.25 + 0.75 * u * Math.min(1, q.d), q.d * (0.25 + 1.1 * u)]; q.it.m = new Float32Array([c * sx, 0, -s * sx, 0, 0, sy, 0, 0, s * sz, 0, c * sz, 0, q.x, q.y + 0.004, q.z, 1]); if (q.t > 3) { q.it.on = false; live.splice(live.indexOf(q), 1); } } }, fresh() { live.length = 0; for (const it of items) it.on = false; } };
}

// ───────────────────────── tearing ─────────────────────────
// A sheet of paper on something that's facing +c in at (a matrix), w by h, with its middle at the bottom at 0. tex: what's on it. n: how many strips. It comes away at the top, curls over, and hangs down in front until it's all off, and then it's lying on the floor.
// p: how much of each strip's off, from 0 to 1. corner: how far the loose one's come away already.
export function strips(G, L, { at = mat4.at(), w, h, n = 5, tex, uv = null, seg = 0, seed = 1, corner = 0.09, first = 0, sh = 1, back = 'white', bk = 0.75 }) {
  const N = seg || (poor() ? 6 : level() < 2 ? 10 : 14); const r = small(seed * 31 + 7); const P = (a, b, c) => [at[0] * a + at[4] * b + at[8] * c + at[12], at[1] * a + at[5] * b + at[9] * c + at[13], at[2] * a + at[6] * b + at[10] * c + at[14]]; const T = uv || ((a, b) => [a / w + 0.5, b / h]);
  // Where one ends and the next one starts. It isn't straight, and both of them have the same line.
  const rows = poor() ? N : N * 3; const cut = Array.from({ length: n + 1 }, (_, i) => { const x = -w / 2 + w * i / n; let o = 0; return Array.from({ length: rows + 1 }, () => { if (!i || i === n) return x; o = clamp(o + (r() - 0.5) * 0.045, -w / n * 0.24, w / n * 0.24); return x + o + (r() - 0.5) * 0.012; }); }); const all = [];
  for (let s = 0; s < n; s++) {
    const parts = []; for (let j = 0; j < N; j++) { const m = make(); const K = kit(m, P); for (let e = 0; e < rows / N; e++) { const i = j * rows / N + e; const [y0, y1] = [h * i / rows, h * (i + 1) / rows]; const [a, b, c, d] = [cut[s][i], cut[s + 1][i], cut[s + 1][i + 1], cut[s][i + 1]]; const q = [[a, y0], [b, y0], [c, y1], [d, y1]]; const two = Math.max(1, Math.round((b - a) / 0.3)); for (let g = 0; g < two; g++) { const [f0, f1] = [g / two, (g + 1) / two]; const z = [[mix(a, b, f0), y0], [mix(a, b, f1), y0], [mix(d, c, f1), y1], [mix(d, c, f0), y1]]; K.face(tex, z.map(([u, v]) => [u, v, 0.0016]), [0, 0, 1], sh, z.map(([u, v]) => T(u, v))); K.face(back, z.map(([u, v]) => [u, v, -0.0016]), [0, 0, -1], bk); }
      // The paper's white where it's torn.
      if (rows > N) for (const [u, x0, x1, g] of [[s, a, d, 1], [s + 1, b, c, -1]]) if (u && u < n) K.face('white', [[x0, y0, 0.0022], [x0 + g * (0.006 + 0.008 * r()), y0, 0.0022], [x1 + g * (0.006 + 0.008 * r()), y1, 0.0022], [x1, y1, 0.0022]], [0, 0, 1], 1.15); void q; }
      parts.push({ it: G.mesh(bake(m, L)), y0: h * j / N, y1: h * (j + 1) / N }); }
    all.push({ parts, p: 0, off: 0, x: -w / 2 + w * (s + 0.5) / n, lag: 0, pile: 0.35 + 0.3 * r(), turn: (r() - 0.5) * 0.7, side: (r() - 0.5) * 0.3 });
  }
  const inv = mat4.mul(mat4.at(), at); { const R = [0, 1, 2].map((i) => [0, 1, 2].map((j) => at[i * 4 + j])); const t = R.map((q) => -(q[0] * at[12] + q[1] * at[13] + q[2] * at[14])); inv.set([R[0][0], R[1][0], R[2][0], 0, R[0][1], R[1][1], R[2][1], 0, R[0][2], R[1][2], R[2][2], 0, ...t, 1]); }
  // How far along it a point is, counted from the top → where that is now. q: how much of it's off, in meters. off: 0 it's still hanging, 1 it's on the floor.
  const curl = 0.075; const lie = (d, q, off, S) => { const e = q - d; let y; let z; const Y = h - q; if (e <= 0) [y, z] = [h - d, 0]; else if (e < PI * curl) { const f = e / curl; [y, z] = [Y + curl * Math.sin(f), curl * (1 - Math.cos(f))]; } else [y, z] = [Y - (e - PI * curl), 2 * curl]; if (y < 0.012) { const m = 0.012 - y; y = 0.012 + 0.03 * Math.abs(Math.sin(m * 5 + S.pile * 9)) * Math.min(1, m * 4); z += m * 0.8; } if (off) { const f = off * off; const [y2, z2] = [0.014 + 0.05 * Math.abs(Math.sin(d * 5.3 + S.pile * 20)), 0.16 + S.pile + (h - d) * 0.42]; y = mix(y, y2, f); z = mix(z, z2, Math.min(1, off * 1.3)); } return [y, z]; };
  const S = { w, h, n, all, first, items: all.flatMap((q) => q.parts.map((p) => p.it)),
    pose() { all.forEach((q) => { const d = q.p * (h + PI * curl); if (d <= 0 && !q.off) { for (const p of q.parts) p.it.m = null; return; } for (const p of q.parts) { const [y0, z0] = lie(h - p.y0, d, q.off, q); const [y1, z1] = lie(h - p.y1, d, q.off, q); const a = Math.atan2(z1 - z0, y1 - y0); const sway = q.off ? q.turn * q.off : 0; const M = mat4.mul(mat4.at(q.x + (q.off ? q.side * q.off : 0), (y0 + y1) / 2, (z0 + z1) / 2, sway, a, 0), mat4.at(-q.x, -(p.y0 + p.y1) / 2, 0)); p.it.m = mat4.mul(mat4.mul(at, M), inv); } }); },
    get left() { return all.filter((q) => q.p < 1).length; }, next: () => { const i = [...all.keys()].map((k) => (first + k) % n).find((k) => all[k].p < 1); return i == null ? null : all[i]; },
    // pull: 0 to 1 and more. It doesn't come evenly. → 'off' when a strip's all the way down
    step(dt, pull, still) { let did = null; const q = this.next(); if (q) { const rest = q === all[first] && !this.begun ? corner : 0; const go = pull > 0; if (go) this.begun = true; q.lag += dt * 9; const snag = go ? clamp(0.35 + 0.9 * Math.sin(q.lag) + 0.7 * Math.sin(q.lag * 2.3 + 1), 0.05, 1.7) : 0; q.p = go ? Math.min(1, q.p + dt * pull * snag) : Math.max(q.p, rest + (still || !rest ? 0 : 0.012 * Math.sin(q.lag * 0.7))); if (q.p >= 1) did = 'off'; } for (const k of all) if (k.p >= 1 && k.off < 1) k.off = Math.min(1, k.off + dt * 1.9); this.pose(); return did; },
    fresh() { this.begun = false; for (const q of all) q.p = q.off = q.lag = 0; const f = all[first]; f.p = corner; this.pose(); } }; S.fresh(); return S;
}
// How hard she's pulling: 0 when she isn't, 1 for holding it down, and more when the mouse or a finger goes down with it.
export function grab(E) {
  if (E.d.grab) return E.d.grab; const g = { d: 0, at: null, touch: false }; const V = E.V; const hear = (t, n, f) => { t.addEventListener(n, f); V.onEnd(() => t.removeEventListener(n, f)); };
  hear(document, 'pointermove', (e) => { if (e.pointerType === 'mouse' ? e.buttons & 1 : true) { const y = e.pointerType === 'mouse' && document.pointerLockElement ? e.movementY : g.at == null ? 0 : e.clientY - g.at; g.d += Math.max(0, y); } g.at = e.clientY; }); hear(document, 'pointerup', () => { g.at = null; });
  g.pull = (dt) => { const drag = g.d / Math.max(200, V.cv.clientHeight || 600); g.d = 0; return E.holding ? 1 + drag / dt * 1.6 : 0; }; E.d.grab = g; return g;
}
