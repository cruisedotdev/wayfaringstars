// The course that goes through the school (Agnes Khan's horror; docs/khan/HORROR17.md, turf). It's all built before she starts, in one piece, and turf.js runs along it.
//
//   course(G, { seed, wet }) → { items, at(s, lat), height(s), lim(s), see(s), step(s, dt), lamps, things, marks, doors, env(s) }
//
// s is how far along it something is, in meters, and lat is how far to the right of the middle. Every part of it (add) is made at 0, 0, 0 going toward -z, and then it's put where the last one ended. A part has got its light
// painted on (bake, stands.js), except for what's outside and her own room, where there are real lamps.
import { mat4 } from '../gl.js';
import { mesh, dorm, dormDoor, tree, seeded } from '../places.js';
import { make, bake, grid, lampsOf, materials, lit } from '../stands.js';
import { at as spot } from '../models.js';
import { block, stamp, dice } from '../shape.js';
import { battenAt, tubeLight, roundLight, deskAt, seatAt, teacherAt, slateAt, speakerAt, clockAt, corkAt, sheetAt, casing, satchel, pailAt, rails, handrail, extinguisherAt } from '../fittings.js';
import { sashAt, pianoAt, standAt, portraitAt, labBench, stoolAt, jarAt, shelfAt } from '../lessons.js';
import { lay, stuff } from '../cloth.js';

const PI = Math.PI; const TAU = PI * 2; const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const mix = (a, b, t) => a + (b - a) * t; const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const [CW, CH, CR] = [2.7, 3.0, 1.95]; // half as wide as a corridor is, how high it is, and where the rails are in it
const HOLE = [2.06, 2.55]; // half as wide as a double door is, and how high
const UP = 3.2; // one floor

// ───────────────────────── the way ─────────────────────────
// Out of straight pieces ({ len }) and pieces of a circle to the left ({ len, r }). → at(d, lat): { x, z, yaw }
function wayOf(segs) {
  let [x, z, yaw, d] = [0, 0, 0, 0]; const L = segs.map((s) => { const q = { ...s, x, z, yaw, d }; const e = one(q, s.len, 0); [x, z, yaw] = [e.x, e.z, e.yaw]; d += s.len; return q; });
  return { len: d, end: { x, z, yaw }, at(a, lat = 0) { let q = L[0]; for (const s of L) if (a >= s.d) q = s; return one(q, a - q.d, lat); } };
}
function one(q, d, lat) {
  const [c, s] = [Math.cos(q.yaw), Math.sin(q.yaw)]; if (!q.r) return { x: q.x + s * d + c * lat, z: q.z - c * d + s * lat, yaw: q.yaw };
  const y = q.yaw - d / q.r; const R = q.r + lat; return { x: q.x - c * q.r + Math.cos(y) * R, z: q.z - s * q.r + Math.sin(y) * R, yaw: y };
}

// ───────────────────────── what it's made of ─────────────────────────
// Grass from a to b along the way and from l0 to l1 across it, mowed in stripes. Its light's painted on, so its normal's always up.
const NUP = [0, 1, 0];
function blade(m, a, b, c, d, sh, mat = 'lawn') { const k = m.scale[mat]; const t = (p) => [p[0] / k, p[2] / k]; m.tri(mat, a, b, c, t(a), t(b), t(c), [sh[0], sh[1], sh[2]], NUP); m.tri(mat, a, c, d, t(a), t(c), t(d), [sh[0], sh[2], sh[3]], NUP); }
const patchy = (x, z) => 0.9 + 0.2 * (0.5 + 0.5 * Math.sin(x * 1.7 + 1.3 * Math.sin(z * 0.9))) * (0.5 + 0.5 * Math.sin(z * 1.3 + Math.sin(x * 1.1)));
function lawn(m, at, d0, d1, l0, l1, { step = 1, cells = 4, y = () => 0, sh = 1, mow = 4, from = 0, worn = 0 } = {}) {
  const n = Math.max(1, Math.round((d1 - d0) / step)); const P = (i, j) => { const d = d0 + (d1 - d0) * i / n; const lat = l0 + (l1 - l0) * j / cells; const p = at(d, lat); return [p.x, y(d), p.z, lat]; };
  for (let i = 0; i < n; i++) { const d = d0 + (d1 - d0) * (i + 0.5) / n; const k = sh * (mow ? (Math.floor((d + from) / mow) % 2 ? 1.14 : 0.86) : 1); const S = (p) => k * patchy(p[0], p[2]) * (1 - worn * Math.exp(-((p[3] / 1.1) ** 2)));
    for (let j = 0; j < cells; j++) { const [a, b, c, e] = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)]; blade(m, a, b, c, e, [a, b, c, e].map(S)); } }
}
// The same thing for a room, from corner to corner. near(x, z): how far it is to the middle of the course, where it's been run on.
function green(m, x0, x1, z0, z1, { step = 0.9, sh = 1, near = null, y = 0 } = {}) {
  const [nx, nz] = [Math.max(1, Math.round((x1 - x0) / step)), Math.max(1, Math.round((z1 - z0) / step))]; const S = (p) => sh * patchy(p[0], p[2]) * (near ? 1 - 0.24 * Math.exp(-((near(p[0], p[2]) / 1.1) ** 2)) : 1); const P = (i, j) => [mix(x0, x1, i / nx), y, mix(z0, z1, j / nz)];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const q = [P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)]; blade(m, ...q, q.map(S)); }
}
// Longer grass, where the mower doesn't get to it: along a wall from a to b ([x, y, z]), and out is away from the wall.
function tufts(m, a, b, out, n, seed = 1, { h = 0.1, sh = 1 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; const u = [(b[0] - a[0]) / L, (b[2] - a[2]) / L];
  for (let i = 0; i < n; i++) { const r = (k) => dice(i, k, seed); const t = r(1); const o = 0.012 + 0.07 * r(2) ** 2; const p = [mix(a[0], b[0], t) + out[0] * o, mix(a[1], b[1], t), mix(a[2], b[2], t) + out[1] * o]; const q = h * (0.45 + 0.75 * r(3)); const w = 0.006 + 0.007 * r(4); const lean = (r(5) - 0.5) * 0.07; const f = 0.05 * r(6); const c = r(7);
    const v = [c, c * 2.3 % 1]; m.tri('lawn', [p[0] - u[0] * w, p[1] - 0.004, p[2] - u[1] * w], [p[0] + u[0] * w, p[1] - 0.004, p[2] + u[1] * w], [p[0] + u[0] * lean + out[0] * f, p[1] + q, p[2] + u[1] * lean + out[1] * f], v, [v[0] + 0.01, v[1]], [v[0], v[1] + 0.03], [sh * 0.55, sh * 0.55, sh * 1.35], NUP); }
}
// Where somebody's shoe has come down hard: a hole with earth in it, and the clod lying behind it with its grass side under.
function divot(m, x, y, z, ry, seed, sh = 1) {
  const n = 9; const P = spot(x, y, z, ry); const R = (k) => 0.75 + 0.5 * dice(k, 3, seed); const q = Array.from({ length: n }, (_, k) => { const a = k / n * TAU; return P(Math.cos(a) * 0.065 * R(k), 0.006, Math.sin(a) * 0.12 * R(k)); }); const c = P(0, 0.006, 0.02);
  for (let k = 0; k < n; k++) m.tri('felt', c, q[(k + 1) % n], q[k], [0, 0], [0.1, 0], [0.1, 0.1], [0.12 * sh, 0.34 * sh, 0.34 * sh], NUP);
  const s = 0.035 + 0.03 * dice(1, 4, seed); const O = P((dice(2, 4, seed) - 0.5) * 0.3, 0, 0.26 + 0.25 * dice(3, 4, seed)); const ring = (h, r) => Array.from({ length: 6 }, (_, k) => { const a = k / 6 * TAU; const w = r * (0.75 + 0.5 * dice(k, h * 90, seed)); return [O[0] + Math.cos(a) * w, O[1] + h, O[2] + Math.sin(a) * w]; }); m.loft('felt', [ring(0, s), ring(s * 0.55, s * 1.05), ring(s * 0.95, s * 0.45)], { sh: [0.35 * sh, 0.6 * sh, 0.8 * sh], ends: '1' });
}
function divots(m, at, d0, d1, n, seed, { wide = 1.2, y = () => 0, sh = 1 } = {}) { for (let i = 0; i < n; i++) { const d = mix(d0, d1, (i + dice(i, 1, seed)) / n); const p = at(d, (dice(i, 2, seed) * 2 - 1) * wide); divot(m, p.x, y(d), p.z, -p.yaw + (dice(i, 5, seed) - 0.5) * 0.8, seed + i, sh); } }
// A round white rail on bent posts, from d0 to d1. s: which side of the course it's on, and lat(d): how far from the middle.
function railing(m, at, d0, d1, s, lat, { y = () => 0, step = 2, gap = 2, big = false, sh = 1.1 } = {}) {
  const L = typeof lat === 'function' ? lat : () => lat; const n = Math.max(1, Math.round((d1 - d0) / step)); const top = big ? 1.08 : 0.98; const r = big ? 0.05 : 0.04; const P = (d, o = 0) => { const p = at(d, s * (L(d) + o)); return [p.x, y(d), p.z]; };
  for (let i = 0; i < n; i++) { const [a, b] = [P(mix(d0, d1, i / n)), P(mix(d0, d1, (i + 1) / n))]; const l = Math.hypot(b[0] - a[0], b[2] - a[2]); m.tube('white', (a[0] + b[0]) / 2, top + (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, Math.hypot(l, b[1] - a[1]) + 0.02, { axis: 'z', ry: Math.atan2(b[0] - a[0], b[2] - a[2]), rx: -Math.atan2(b[1] - a[1], l), seg: 7, sh, cap: false }); }
  for (const [d, q] of [[d0, -1], [d1, 1]]) { const p = P(d); const w = at(d, 0).yaw; stamp(m, `turf railend ${r}`, spot(p[0], p[1] + top, p[2], -w + (q > 0 ? 0 : PI)), (e, O) => e.loft('white', [[0, 1], [0.3, 0.95], [0.6, 0.78], [0.85, 0.5], [1, 0.05]].map(([k, w2]) => Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU; return O(Math.cos(a) * r * w2, Math.sin(a) * r * w2, -r * k); }))), { sh }); }
  const k = Math.max(1, Math.round((d1 - d0) / gap)); for (let i = 0; i <= k; i++) { const d = clamp(mix(d0, d1, i / k), d0 + 0.06, d1 - 0.06); const o = big ? 0.32 : 0.2; const [p, q] = [P(d, 0.01), P(d, o)]; const h = top - (big ? 0.24 : 0.17); m.tube('white', q[0], q[1] + h / 2, q[2], r * 0.62, h, { seg: 6, sh: sh * 0.85, foot: 0.5, cap: false }); const [mx, my, mz] = [(p[0] + q[0]) / 2, p[1] + (h + top) / 2 - 0.01, (p[2] + q[2]) / 2]; const l = Math.hypot(q[0] - p[0], q[2] - p[2]); m.tube('white', mx, my, mz, r * 0.62, Math.hypot(l, top - h) + 0.02, { axis: 'z', ry: Math.atan2(p[0] - q[0], p[2] - q[2]), rx: -Math.atan2(top - h, l), seg: 6, sh: sh * 0.9, cap: false }); }
}
// A wall from a to b ([x, z]) with its front to the left of the way there (k: -1, and it's to the right): wood up to the rail, and plaster over that.
function wall(m, a, b, H, k = 1, { holes = [], y0 = 0, low = 0.95, step = 1.2, sh = 1, mat = 'plaster', trim = true } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; const n = [u[1] * -k, 0, u[0] * k]; const P = (d, h) => [a[0] + u[0] * d, h, a[1] + u[1] * d]; const dim = (h) => 1 - 0.34 * Math.exp(-(h - y0) / 0.16) - 0.24 * Math.exp(-(H - h) / 0.2);
  if (low) grid(m, 'wood', P, [0, L], [y0, y0 + low], n, { holes, step, sh: (d, h) => sh * 1.15 * dim(h), vs: [y0 + 0.15] }); grid(m, mat, P, [0, L], [y0 + low, H], n, { holes, step, sh: (d, h) => sh * dim(h), vs: [H - 0.3] });
  if (low && trim) { const cuts = holes.filter((h) => h[2] < y0 + low && h[3] > y0 + 0.2).sort((p, q) => p[0] - q[0]); let d = 0; const strip = (p, q) => { if (q - p < 0.05) return; for (const [h, t, o, s] of [[y0 + low + 0.02, 0.05, 0.03, 1.5], [y0 + 0.055, 0.11, 0.022, 0.62]]) { const c = P((p + q) / 2, h); block(m, 'wood', spot(c[0] + n[0] * o / 2, h, c[2] + n[2] * o / 2, Math.atan2(n[0], n[2])), q - p, t, o, { r: 0.006, sh: s, skip: 'n' }); } }; for (const h of cuts) { strip(d, h[0]); d = h[1]; } strip(d, L); }
}
const ceil = (m, x0, x1, z0, z1, H, step = 1.5) => grid(m, 'plaster', (u, v) => [u, H, v], [x0, x1], [z0, z1], [0, -1, 0], { step, sh: (u, v) => 0.8 * (1 - 0.25 * Math.exp(-Math.min(u - x0, x1 - u) / 0.2)) });
// A tube on the ceiling, and the light from it.
function tube(m, L, x, y, z, { across = false, i = 1.5, k = 0.16, on = true } = {}) { const P = spot(x, y - 0.075, z, across ? PI / 2 : 0); battenAt(m, P); tubeLight(m, P, on); if (on) L.push({ x, y: y - 0.12, z, i, k, long: 1.16, across }); }
// The wall at one end of a room, with the way through in it. It's at z, and its front looks along +z (k: 1) or -z.
function gable(m, z, x0, x1, H, k, { y0 = 0, w = HOLE[0], h = HOLE[1], low = 0.95 } = {}) { const a = [k > 0 ? x0 : x1, z]; const b = [k > 0 ? x1 : x0, z]; const mid = k > 0 ? -x0 : x1; wall(m, a, b, H, k > 0 ? 1 : 1, { y0, low, holes: [[mid - w, mid + w, y0, y0 + h]] }); }
// What's around that: posts and a beam as deep as the wall is, from z0 down to z1.
function posts(m, z0, z1, y0 = 0, w = HOLE[0], h = HOLE[1]) { const d = z0 - z1 + 0.06; const c = (z0 + z1) / 2; for (const s of [-1, 1]) block(m, 'wood', spot(s * (w + 0.045), y0 + h / 2 + 0.03, c), 0.1, h + 0.1, d, { r: 0.008, sh: 1.25, foot: 0.7, skip: 'b', along: 'y' }); block(m, 'wood', spot(0, y0 + h + 0.05, c), w * 2 + 0.19, 0.1, d, { r: 0.008, sh: 1.25 }); }
// One of the two halves of a door that swings both ways. Its hinge is at 0, 0, 0, and it goes along +x.
function flap(m, w, h) {
  const P = spot(0, 0, 0); const t = 0.045; for (const [a, b, c, d] of [[0.02, 0.16, 0, h], [w - 0.14, w, 0, h], [0.16, w - 0.14, 0, 0.3], [0.16, w - 0.14, 0.92, 1.04], [0.16, w - 0.14, h - 0.14, h]]) block(m, 'wood', P, b - a, d - c, t, { a: (a + b) / 2, b: (c + d) / 2 + 0.035, r: 0.005, sh: 2.1, along: d - c > b - a ? 'y' : 'x' });
  for (const s of [-1, 1]) { const Q = spot(w / 2, 0.035, s * 0.009, s > 0 ? 0 : PI); const q = (mat, x0, x1, y0, y1, c, sh) => m.quad(mat, Q(x0, y0, c), Q(x1, y0, c), Q(x1, y1, c), Q(x0, y1, c), { sh }); q('wood', -w / 2 + 0.16, w / 2 - 0.14, 0.3, 0.92, 0, 1.6); q('frost', -w / 2 + 0.16, w / 2 - 0.14, 1.04, h - 0.14, 0, 0.95); }
  for (const s of [-1, 1]) { const Q = spot(w / 2, 0.035, s * 0.0235, s > 0 ? 0 : PI); block(m, 'steel', Q, w - 0.06, 0.24, 0.004, { a: s * 0.01, b: 0.15, c: 0.002, r: 0.0015, sh: 1, skip: 'n' }); block(m, 'steel', Q, 0.085, 0.3, 0.004, { a: s * (w / 2 - 0.07), b: 1.2, c: 0.002, r: 0.0015, sh: 1.3, skip: 'n' }); }
}
// A classroom's door, shut.
function slider(m, P) { const q = (mat, a, b, c, d, z, sh) => m.quad(mat, P(a, c, z), P(b, c, z), P(b, d, z), P(a, d, z), { sh }); for (const [x, y, w, h] of [[-0.41, 1.01, 0.1, 2.02], [0.41, 1.01, 0.1, 2.02], [0, 0.1, 0.72, 0.2], [0, 0.98, 0.72, 0.12], [0, 1.96, 0.72, 0.12]]) block(m, 'wood', P, w, h, 0.032, { a: x, b: y, r: 0.004, sh: 1.7, skip: 'n', along: h > w ? 'y' : 'x' }); q('wood', -0.36, 0.36, 0.2, 0.92, 0.004, 1.25); q('frost', -0.36, 0.36, 1.04, 1.9, 0.004, 0.8); q('dark', 0.385, 0.43, 0.95, 1.11, 0.0168, 1); }
// The pole that says how far it still is: a band for each two hundred meters.
function pole(m, n, k = 1) { const P = spot(0, 0, 0); const h = 2.15 * k; m.tube('white', 0, h / 2, 0, 0.055 * k, h, { seg: 10, sh: 1.05, foot: 0.7 }); for (let i = 0; i < n; i++) m.tube('dark', 0, h - (0.34 + i * 0.27) * k, 0, 0.0565 * k, 0.13 * k, { seg: 10, sh: 1.6, cap: false }); m.tube('white', 0, h + 0.13 * k, 0, 0.17 * k, 0.05, { axis: 'z', seg: 18, sh: 1.1 }); for (const s of [-1, 1]) m.tube('dark', 0, h + 0.13 * k, s * 0.0265, 0.1 * k, 0.002, { axis: 'z', seg: 16, sh: 1.8 }); return P; }
// Lockers: a tin bank of them with n doors, w wide each. Only their fronts are more than flat.
function bank(m, P, n, seed) {
  const [w, h, d] = [0.42, 1.8, 0.45]; block(m, 'enamel', P, n * w, h, d - 0.02, { a: 0, b: h / 2 + 0.06, c: d / 2 - 0.01, r: 0.006, sh: 0.62, skip: 'nsb' }); block(m, 'enamel', P, n * w - 0.03, 0.08, d - 0.05, { b: 0.04, c: d / 2 - 0.02, r: 0.004, sh: 0.3, skip: 'ntb' }); m.quad('dark', P(-n * w / 2, 0.06, d - 0.021), P(n * w / 2, 0.06, d - 0.021), P(n * w / 2, h + 0.06, d - 0.021), P(-n * w / 2, h + 0.06, d - 0.021), { sh: 1 });
  for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * w; const sh = 0.88 + 0.26 * dice(i, 3, seed); const lift = 0; const Q = spot(0, 0, 0); block(m, 'enamel', P, w - 0.016, h - 0.02, 0.02, { a, b: h / 2 + 0.06 + lift, c: d - 0.01, r: 0.005, sh, skip: 'n' }); for (let j = 0; j < 4; j++) m.quad('dark', P(a - 0.1, 1.56 + j * 0.045, d + 0.0008), P(a + 0.1, 1.56 + j * 0.045, d + 0.0008), P(a + 0.1, 1.574 + j * 0.045, d + 0.0008), P(a - 0.1, 1.574 + j * 0.045, d + 0.0008), { sh: 0.8 }); block(m, 'chrome', P, 0.022, 0.1, 0.018, { a: a + 0.14, b: 1.02, c: d + 0.008, r: 0.004, sh: 1.3, skip: 'n' }); m.quad('white', P(a - 0.05, 1.4, d + 0.001), P(a + 0.05, 1.4, d + 0.001), P(a + 0.05, 1.44, d + 0.001), P(a - 0.05, 1.44, d + 0.001), { sh: 0.75 }); void Q; }
}
const join = (m, q) => { for (const [k, l] of q.parts) { const to = m.list(k); for (let i = 0; i < l.length; i++) to.push(l[i]); } return m; };

// ───────────────────────── all of it ─────────────────────────
export function course(G, { seed = 1, wet = false } = {}) {
  materials(); const rnd = seeded(seed * 7 + 31); for (let i = 0; i < 5; i++) rnd(); const parts = []; const doors = []; const things = []; const lamps = []; const poles = []; const EVEN = Object.assign([{ x: 1.2, y: 2.6, z: 2, i: 1.25, k: 0.1 }, { x: -1.2, y: 2.6, z: 0.6, i: 0.9, k: 0.1 }, { x: 0, y: 2.6, z: -2, i: 0.7, k: 0.1 }], { amb: 0.2 });
  const soak = wet ? 0.66 : 1; const kept = {}; const thing = (name, f) => (kept[name] ||= (() => { const m = make(); f(m, spot(0, 0, 0)); return G.mesh(bake(m, EVEN)); })());
  let [X, Y, Z, W, S] = [0, 0, 0, 0, 0]; // where the next one starts
  // build(p): p.put(item, x, y, z, ry, o) places something, p.item(mesh) hands one in, and p.L is what's lit in there.
  const add = (kind, segs, o, build) => {
    const way = wayOf(segs); const p = { kind, s0: S, len: way.len, s1: S + way.len, way, x: X, y: Y, z: Z, yaw: W, M: mat4.at(X, Y, Z, -W), items: [], L: lampsOf(o.amb ?? 0.05), rise: 0, slope: null, lim: o.lim ?? 1.45, ...o };
    p.item = (m, x = 0, y = 0, z = 0, ry = 0, extra = {}) => { const it = { ...(m.parts ? G.mesh(m) : m), ...extra }; it.m = mat4.mul(p.M, mat4.mul(mat4.at(x, y, z, ry, extra.rx || 0, extra.rz || 0, extra.s || 1), it.own || mat4.at())); p.items.push(it); return it; };
    p.put = (name, x, z, ry = 0, { y = 0, k = 1, ...e } = {}) => p.item(kept[name], x, y, z, ry, { tint: [k, k, k], ...e });
    p.world = (x, y, z) => { const m = p.M; return [m[0] * x + m[8] * z + m[12], y + p.y, m[2] * x + m[10] * z + m[14]]; };
    build(p); parts.push(p); const c = Math.cos(W); const s = Math.sin(W); const e = way.end; [X, Z] = [X + c * e.x - s * e.z, Z + s * e.x + c * e.z]; W += e.yaw; Y += p.rise; S = p.s1;
    for (const l of p.L) if (!l.ghost && !l.far0) { const q = p.world(l.x, l.y, l.z); const a = p.yaw + (l.across ? PI / 2 : 0); lamps.push({ x: q[0], y: q[1], z: q[2], i: l.i * 0.9, k: l.k, tube: !!l.long, ...(l.long ? { long: l.long, axis: [Math.sin(a), 0, -Math.cos(a)] } : {}), cast: false, air: 0.8, reach0: 19, s: p.s0, part: p }); } return p;
  };
  // A door that swings both ways, where s is d meters into p. w: how wide a half of it is.
  const swingAt = (p, d, x, z, ry = 0, w = HOLE[0], k = 0.75) => { const name = `flap${w}`; thing(name, (m) => flap(m, w - 0.025, HOLE[1] - 0.05)); const q = p.world(x, 0, z); const dir = p.yaw - ry; const its = [-1, 1].map((s) => { const it = p.put(name, 0, 0, 0, { k }); return { it, s, x: q[0] + Math.cos(dir) * s * w, z: q[2] + Math.sin(dir) * s * w }; }); const D = { s: p.s0 + d, y: p.y + (p.slope ? p.slope(d) : 0), dir, its, a: 1.35, v: 0, live: false, pushed: false }; D.set = () => { for (const i of its) i.it.m = mat4.at(i.x, D.y, i.z, -dir + (i.s < 0 ? D.a : PI - D.a)); }; D.set(); doors.push(D); };
  const straight = (len) => [{ len }]; const zz = (d) => -d; const flat = (d, lat) => ({ x: lat, z: -d, yaw: 0 });

  // ── corridors ──
  // Eight meters of one: the same light every eight meters, so any of them fits onto any other.
  const MOD = 8; const bounce = (L, x, z, i = 0.5, y = 0.2) => L.push({ x, y, z, i, k: 0.07, ghost: true }); const LAMP = () => { const L = lampsOf(0.045); for (const z of [-12, -4, 4]) { L.push({ x: 0, y: CH - 0.12, z, i: 1.55, k: 0.15, long: 1.16 }); bounce(L, 0, z); } return L; };
  const module = (kind) => (kept[`mod ${kind}`] ||= (() => {
    const m = make(); const L = LAMP(); const sd = kind.length * 7 + kind.charCodeAt(0); lawn(m, flat, 0, MOD, -CW, CW, { cells: 6, sh: soak, worn: 0.26 }); ceil(m, -CW, CW, -MOD, 0, CH); tube(m, [], 0, CH, -4);
    for (const s of [-1, 1]) tufts(m, [s * CW, 0, 0], [s * CW, 0, -MOD], [-s, 0], 95, sd + s, { sh: soak }); divots(m, flat, 0.4, MOD - 0.4, 7, sd * 3, { sh: soak });
    // The left side has the windows, and it's night out there.
    const wins = kind === 'plain' ? [] : [-2.15, -5.85]; wall(m, [-CW, 0], [-CW, -MOD], CH, 1, { holes: wins.map((z) => [-z - 1.15, -z + 1.15, 0.98, 2.4]) }); for (const z of wins) { const P = spot(-CW - 0.04, 0.98, z, PI / 2); sashAt(m, 'wood', P, 2.3, 1.42, { cols: 3, rows: 2 }); m.quad('black', [-CW - 0.1, 0.9, z + 1.2], [-CW - 0.1, 0.9, z - 1.2], [-CW - 0.1, 2.5, z - 1.2], [-CW - 0.1, 2.5, z + 1.2]); }
    if (!wins.length) { const P = spot(-CW, 1.62, -4, PI / 2); corkAt(m, P, 2.6, 1.05); for (let i = 0; i < 11; i++) sheetAt(m, spot(-CW + 0.0145, 1.86 - Math.floor(i / 6) * 0.46 + (dice(i, 1, sd) - 0.5) * 0.08, -2.95 - (i % 6) * 0.42 - 0.03 * dice(i, 2), PI / 2, 0, (dice(i, 3, sd) - 0.5) * 0.12), 0.21, 0.29, { kind: i }); }
    // The right side has the classrooms, or lockers.
    if (kind === 'lockers') { wall(m, [CW, 0], [CW, -MOD], CH, -1, { trim: false }); for (const z of [-1.95, -6.05]) bank(m, spot(CW, 0, z, -PI / 2), 8, sd + z); for (const z of [-0.12, -3.79, -4.21, -7.88]) block(m, 'wood', spot(CW - 0.012, 0.055, z), 0.024, 0.11, 0.2, { sh: 0.62 }); for (const z of [-1.95, -6.05]) tufts(m, [CW - 0.44, 0, z + 1.68], [CW - 0.44, 0, z - 1.68], [-1, 0], 60, sd + 9, { sh: soak }); }
    else { const D = [-1.5, -6.5]; wall(m, [CW, 0], [CW, -MOD], CH, -1, { holes: [...D.map((z) => [-z - 0.47, -z + 0.47, 0, 2.05]), [2.35, 5.65, 1.12, 2.1]] }); for (const z of D) { casing(m, spot(CW, 0, z, -PI / 2), 0.92, 2.04); slider(m, spot(CW + 0.035, 0, z, -PI / 2)); { const P = spot(CW - 0.13, 2.36, z + 0.62); block(m, 'white', P, 0.24, 0.13, 0.012, { r: 0.003, sh: 0.95 }); for (const c of [-1, 1]) m.quad('dark', P(-0.07 * c, -0.012, c * 0.007), P(0.07 * c, -0.012, c * 0.007), P(0.07 * c, 0.014, c * 0.007), P(-0.07 * c, 0.014, c * 0.007), { sh: 1 }); block(m, 'iron', spot(CW - 0.13, 2.435, z + 0.62), 0.26, 0.012, 0.018, { r: 0.002, sh: 2 }); } } { const P = spot(CW + 0.03, 1.61, -4, -PI / 2); m.quad('frost', P(-1.65, -0.49, 0), P(1.65, -0.49, 0), P(1.65, 0.49, 0), P(-1.65, 0.49, 0), { sh: 0.75 }); for (let i = 0; i <= 4; i++) block(m, 'wood', P, 0.05, 0.98, 0.05, { a: -1.65 + i * 0.825, c: 0.02, r: 0.006, sh: 1.5, skip: 'n', along: 'y' }); for (const b of [-0.49, 0.49]) block(m, 'wood', P, 3.34, 0.05, 0.07, { b, c: 0.03, r: 0.006, sh: 1.5, skip: 'n' }); } }
    return G.mesh(bake(m, L));
  })());
  // The rails of it: whole, or with an end where the doors swing.
  const railMod = (n, a, b) => (kept[`rail ${n} ${a} ${b}`] ||= (() => { const m = make(); const L = lampsOf(0.05); for (let z = -4; z > -n * MOD; z -= 8) L.push({ x: 0, y: CH - 0.12, z, i: 1.55, k: 0.15, long: 1.16 }); for (const s of [-1, 1]) railing(m, flat, a ? 2.35 : 0, n * MOD - (b ? 0.4 : 0), s, CR); return G.mesh(bake(m, L)); })());
  const corridor = (kinds) => add('corridor', straight(kinds.length * MOD), {}, (p) => { kinds.forEach((k, i) => p.item(module(k), 0, 0, -i * MOD)); p.item(railMod(kinds.length, 1, 1)); for (let i = 0; i < kinds.length; i++) p.L.push({ x: 0, y: CH - 0.12, z: -4 - i * MOD, i: 1.55, k: 0.15, long: 1.16 }); if (kinds.length > 2) { const m = make(); speakerAt(m, spot(CW, 2.62, -kinds.length * 4, -PI / 2)); p.item(bake(m, LAMP())); } });
  const some = (n) => { const all = ['lockers', 'rooms', 'plain', 'rooms', 'lockers', 'rooms']; const at = Math.floor(rnd() * all.length); return Array.from({ length: n }, (_, i) => all[(at + i) % all.length]); };
  // What a room looks like from a corridor, at both of its ends. It's lit by the corridor and not by the room. ry, x, z: where the way out is.
  const face = (p, x = 0, z = 0, ry = 0, { back = false, y = 0, w = CW, h = CH, hole = HOLE[0] } = {}) => { const m = make(); gable(m, 0, -w, w, h, 1, { w: hole }); const L = lampsOf(0.045); L.push({ x: 0, y: h - 0.12, z: 4, i: 1.55, k: 0.15, long: 1.16 }); bake(m, L); p.item(m, x, y, z, ry + (back ? PI : 0)); };

  // ── rooms that the course bends in ──
  // She comes in at 0, 0 and leaves through the wall on the left. There's a wall's thickness at each end.
  const [T, A, R] = [0.26, 3.2, 7]; const bend = (what, sd) => add('room', [{ len: T + A }, { len: R * PI / 2, r: R }, { len: A + T }], { lim: 1.75, what }, (p) => {
    const m = make(); const L = p.L; const [x0, x1, z0, z1] = [-(R + A), 4.9, -(T + A + R + 4.6), -T]; const H = 3.3; const ez = -(T + A + R); const at = p.way.at; const mid = []; for (let d = 0; d <= p.len; d += 0.6) mid.push(at(d)); const near = (x, z) => mid.reduce((b, q) => Math.min(b, Math.hypot(q.x - x, q.z - z)), 9);
    green(m, x0, x1, z0, z1, { sh: soak, near }); ceil(m, x0, x1, z0, z1, H); green(m, -HOLE[0], HOLE[0], -T, 0, { sh: soak * 0.75, step: 0.6 }); green(m, x0 - T, x0, ez - HOLE[0], ez + HOLE[0], { sh: soak * 0.75, step: 0.6 });
    for (const [x, z] of [[-6.6, -4.4], [-6.6, -8.6], [-6.6, -12.8], [-1.0, -4.4], [-1.0, -8.6], [-1.0, -12.8], [3.2, -4.4], [3.2, -8.6], [3.2, -12.8]]) tube(m, L, x, H, z, { i: 0.95, k: 0.14, on: !(what === 'music' && x > 2) }); for (const [x, z] of [[-6.5, -6], [-6.5, -11], [0, -4], [0, -11]]) bounce(L, x, z, 0.34);
    gable(m, z1, x0, x1, H, -1); wall(m, [x0, z1], [x0, z0], H, 1, { holes: [[z1 - ez - HOLE[0], z1 - ez + HOLE[0], 0, HOLE[1]]] }); const wins = [-3.6, -7.0, -10.4]; wall(m, [x1, z1], [x1, z0], H, -1, { holes: wins.map((z) => [z1 - z - 1.2, z1 - z + 1.2, 0.98, 2.55]) }); wall(m, [x0, z0], [x1, z0], H, 1, {});
    for (const z of wins) { sashAt(m, 'wood', spot(x1 + 0.04, 0.98, z, -PI / 2), 2.4, 1.57, { cols: 3, rows: 2 }); m.quad('black', [x1 + 0.1, 0.9, z - 1.3], [x1 + 0.1, 0.9, z + 1.3], [x1 + 0.1, 2.65, z + 1.3], [x1 + 0.1, 2.65, z - 1.3]); }
    posts(m, 0, -T); { const q = make(); posts(q, 0, -T); for (const [k, l] of q.parts) for (let i = 0; i < l.length; i += 9) { const [x, z, a, c] = [l[i], l[i + 2], l[i + 3], l[i + 5]]; l[i] = x0 + z; l[i + 2] = ez - x; l[i + 3] = c; l[i + 5] = -a; } join(m, q); }
    for (const [a, b, o, n] of [[[x1, 0, z1], [x1, 0, z0], [-1, 0], 130], [[x0, 0, z0], [x1, 0, z0], [0, 1], 150], [[x0, 0, z1], [x0, 0, ez + HOLE[0] + 0.1], [1, 0], 70], [[x0, 0, z1], [-HOLE[0] - 0.1, 0, z1], [0, -1], 80]]) tufts(m, a, b, o, n, sd, { sh: soak });
    railing(m, at, 2.7, p.len - 0.7, 1, 2.2, { step: 0.9 }); railing(m, at, 2.7, p.len - 0.7, -1, 2.1, { step: 0.7, gap: 1.6 }); divots(m, at, 1, p.len - 1, 13, sd * 5, { sh: soak });
    FILL[what](p, m, { L, x0, x1, z0, z1, H, sd, r: (a, b = 0) => dice(a, b, sd) }); p.item(bake(m, L)); face(p); face(p, x0 - T, ez, PI / 2, { back: true });
    swingAt(p, T / 2, 0, -T / 2); swingAt(p, p.len - T / 2, x0 - T / 2, ez, PI / 2);
  });
  const stool = (m, P) => seatAt(m, P); thing('desk', (m, P) => deskAt(m, P)); thing('seat', stool); thing('seat1', (m, P) => seatAt(m, P, { kind: 1 })); thing('bag', (m, P) => satchel(m, P, { sh: 1.1 })); thing('pail', (m, P) => pailAt(m, P));
  const FILL = {
    // The desks have been pushed up against the walls, some of them on top of each other.
    classroom(p, m, { x0, x1, z0, H, r }) {
      slateAt(m, spot(-0.6, 1.62, z0, 0), 4.4, 1.25); clockAt(m, spot(2.6, 2.72, z0), { h: 3, min: 10 }); speakerAt(m, spot(-3.8, 2.8, z0)); teacherAt(m, spot(-6.0, 0, z0 + 0.75, 0.12));
      let n = 0; const desk = (x, z, ry, y = 0, chair = 0) => { n += 1; const w = (r(n, 1) - 0.5) * 0.1; p.put('desk', x, z, ry + w, { y, k: 0.8 + 0.2 * r(n, 2) }); if (chair === 1) p.put('seat', x, z, ry + w, { y: y + 0.74 + 0.44, rx: PI, k: 0.85 }); };
      for (let i = 0; i < 5; i++) desk(x1 - 0.42, -2.2 - i * 1.28, -PI / 2, 0, i % 3 === 1 ? 1 : 0); for (let i = 0; i < 4; i++) desk(0.6 + i * 0.95, z0 + 0.45, 0, 0, i % 2); desk(x1 - 0.42, -3.5, -PI / 2, 0.735); for (let i = 0; i < 4; i++) desk(x0 + 0.45, -1.4 - i * 0.92, PI / 2, 0, (i + 1) % 2); for (let i = 0; i < 3; i++) p.put('seat', -4.4 + i * 0.7, -0.75, PI + 0.2 * (r(i, 9) - 0.5));
    },
    music(p, m, { x0, x1, z0, r }) {
      thing('piano', (q, P) => pianoAt(q, P)); thing('stand', (q, P) => standAt(q, P)); p.put('piano', x1 - 1.35, z0 + 1.5, -0.5, { k: 0.9 }); for (let i = 0; i < 6; i++) portraitAt(m, spot(-7 + i * 1.5, 2.35, z0)); slateAt(m, spot(-3.4, 1.42, z0, 0), 4.2, 1.1);
      for (let i = 0; i < 5; i++) p.put('stand', x0 + 0.55 + (i % 2) * 0.25, -1.3 - i * 0.72, PI / 2 + (r(i, 1) - 0.5) * 0.8, { k: 0.85 }); for (let i = 0; i < 6; i++) p.put(i % 2 ? 'seat' : 'seat1', x1 - 0.5, -1.7 - i * 0.62, -PI / 2 + (r(i, 2) - 0.5) * 0.2, { k: 0.8 }); for (let i = 0; i < 4; i++) p.put('seat', -5.2 + i * 0.66, -0.75, PI, { k: 0.8 });
    },
    science(p, m, { x0, x1, z0, r }) {
      thing('lab', (q, P) => labBench(q, P)); thing('stool', (q, P) => stoolAt(q, P)); slateAt(m, spot(-1, 1.62, z0, 0), 4.4, 1.25); p.put('lab', x1 - 0.55, -5.0, PI / 2, { k: 0.85 }); p.put('lab', x1 - 0.55, -8.6, PI / 2, { k: 0.85 }); p.put('lab', -5.4, -1.0, 0, { k: 0.85 });
      for (let i = 0; i < 6; i++) p.put('stool', 0.4 + (i % 3) * 0.46 + r(i, 1) * 0.06, z0 + 0.4 + Math.floor(i / 3) * 0.47, r(i, 2) * 3, { k: 0.85 }); const P = spot(x0 + 0.17, 1.62, -3.2, PI / 2); for (const b of [0, 0.42]) { block(m, 'wood', P, 3.2, 0.03, 0.26, { b, r: 0.004, sh: 1.5 }); for (let i = 0; i < 11; i++) jarAt(m, (x, y, z) => P(x - 1.42 + i * 0.285 + 0.04 * r(i, b * 9), y + b + 0.016, z), 0.05 + 0.025 * r(i, 4), 0.15 + 0.12 * r(i, 5 + b), i % 3); }
    },
    library(p, m, { x0, x1, z0, r }) {
      thing('case', (q) => shelfAt(q, 3, 0.34, 2.15, { seed: 3 })); for (const z of [-4.7, -8.5]) p.put('case', x1 - 0.28, z + 1.5, PI / 2, { k: 0.85 }); for (let i = 0; i < 3; i++) p.put('case', -8.4 + i * 3.4, z0 + 0.28, 0, { k: 0.85 }); p.put('case', -9.4, -0.62, 0, { k: 0.85 });
      for (let i = 0; i < 4; i++) p.put('seat', -5.4 + i * 0.7, -0.75, PI + (r(i, 1) - 0.5) * 0.3, { k: 0.8 });
    },
  };
  // ── where everybody changes their shoes ──
  const foyer = () => add('foyer', straight(13), { lim: 1.5 }, (p) => {
    const m = make(); const L = p.L; const [x0, x1, N, H] = [-6.5, 6.5, -13, 3.2]; green(m, x0, x1, N, -0.3, { sh: soak, near: (x) => Math.abs(x) }); green(m, -HOLE[0], HOLE[0], -0.3, 0, { sh: soak * 0.8, step: 0.7 }); ceil(m, x0, x1, N, -0.3, H); for (const x of [-4.3, 0, 4.3]) for (const z of [-3.2, -9.4]) tube(m, L, x, H, z, { i: 1.1, k: 0.14 }); for (const z of [-3, -9.5]) for (const x of [-3.5, 3.5]) bounce(L, x, z, 0.32);
    gable(m, -0.3, x0, x1, H, -1, { low: 0.95 }); posts(m, 0, -0.3); wall(m, [x0, -0.3], [x0, N], H, 1); wall(m, [x1, -0.3], [x1, N], H, -1); gable(m, N, x0, x1, H, 1); posts(m, N + 0.03, N - 0.0);
    // Shelves with shoes in them, five high, and both sides of the way through are lined with them.
    const shelf = (q) => { const [l, h, d] = [3.6, 1.72, 0.4]; for (const s of [-1, 1]) block(q, 'wood', spot(s * l / 2, h / 2, 0), 0.04, h, d, { sh: 2.4, r: 0.005, along: 'y' }); block(q, 'wood', spot(0, h, 0), l + 0.08, 0.035, d + 0.03, { sh: 2.8, r: 0.006 }); q.box('wood', 0, h / 2, 0, l, h, 0.012, { sh: 1.1, faces: 'ns' }); for (let i = 0; i <= 5; i++) q.box('wood', 0, 0.05 + i * 0.32, 0, l, 0.022, d - 0.01, { sh: 2.3, faces: 'nst' }); for (let i = 1; i < 10; i++) q.box('wood', -l / 2 + i * 0.36, h / 2, 0, 0.02, h, d - 0.01, { sh: 2.2, faces: 'nsew' });
      for (let i = 0; i < 10; i++) for (let j = 0; j < 5; j++) { const v = dice(i, j, 6); if (v < 0.24) continue; for (const e of [-1, 1]) { const P = spot(-l / 2 + i * 0.36 + 0.18 + e * 0.055, 0.061 + j * 0.32, 0.09, (dice(i, j, 9) - 0.5) * 0.2); const ring = (y, k, c) => Array.from({ length: 6 }, (_, n) => { const a = (n + 0.5) / 6 * TAU; return P(Math.cos(a) * 0.046 * k, y, c + Math.sin(a) * 0.105 * k); }); q.loft(v > 0.6 ? 'linen' : 'leather', [ring(0, 0.95, 0), ring(0.05, 0.9, -0.01), ring(0.085, 0.45, -0.05)], { sh: v > 0.6 ? [0.8, 1, 0.3] : [1.4, 2.4, 0.5], ends: '1' }); } } }; thing('shoes', shelf);
    for (const s of [-1, 1]) for (const z of [-3.1, -7.4]) p.put('shoes', s * 3.0, z, -s * PI / 2, { k: 0.95 }); for (const s of [-1, 1]) tufts(m, [s * x1, 0, -0.3], [s * x1, 0, N], [-s, 0], 120, 5, { sh: soak }); for (const s of [-1, 1]) railing(m, flat, 2.7, 12.6, s, 2.1); divots(m, flat, 0.6, 12.5, 14, 77, { sh: soak }); clockAt(m, spot(0, 2.86, N), { h: 3, min: 10 }); p.item(bake(m, L)); face(p, 0, N, 0, { back: true }); swingAt(p, 13, 0, N + 0.02);
  });
  // ── stairs ──
  const stairs = (up, { w = HOLE[0], next = CW } = {}) => add('stairs', straight(12.5), { lim: 1.35, rise: up ? UP : -UP, stairs: up ? 1 : -1 }, (p) => {
    const m = make(); const L = p.L; const N = -12.5; const [a0, a1] = [3.2, 9.2]; const n = 20; const y = (d) => (up ? UP : -UP) * clamp((d - a0) / (a1 - a0), 0, 1); p.slope = (d) => (up ? UP : -UP) * ease2((d - a0 + 0.15) / (a1 - a0)); const H = up ? UP + CH : CH; const low = up ? 0 : -UP; const g = up ? 1 : -1;
    green(m, -CW, CW, -a0, 0, { sh: soak, near: (x) => Math.abs(x) }); lawn(m, flat, a1, 12.5, -CW, CW, { sh: soak, cells: 6, y: () => g * UP, mow: 0, worn: 0.24 });
    for (let i = 0; i < n; i++) { const d0 = a0 + (a1 - a0) * i / n; const d1 = a0 + (a1 - a0) * (i + 1) / n; const [h0, h1] = [g * UP * i / n, g * UP * (i + 1) / n]; const t = up ? h1 : h0 + (g > 0 ? 0 : -UP / n); const riser = up ? d0 : d0; lawn(m, flat, d0, d1, -CW, CW, { sh: soak * (0.92 + 0.16 * dice(i, 1)), cells: 6, y: () => t, mow: 0, step: 0.4, worn: 0.2 });
      const [b0, b1] = up ? [h0, h1] : [t, h0]; const k = m.scale.lawn; for (let j = 0; j < 6; j++) { const [xa, xb] = [-CW + j * 0.9, -CW + (j + 1) * 0.9]; m.tri('lawn', [xa, b0, -riser], [xb, b0, -riser], [xb, b1, -riser], [xa / k, b0 / k], [xb / k, b0 / k], [xb / k, b1 / k], [0.5, 0.5, 0.95].map((v) => v * soak), [0, 0.5, g]); m.tri('lawn', [xa, b0, -riser], [xb, b1, -riser], [xa, b1, -riser], [xa / k, b0 / k], [xb / k, b1 / k], [xa / k, b1 / k], [0.5, 0.95, 0.95].map((v) => v * soak), [0, 0.5, g]); }
      tufts(m, [-CW, up ? h1 : h0, -riser], [CW, up ? h1 : h0, -riser], [0, up ? 1 : -1], 34, i * 3 + 2, { h: 0.075, sh: soak }); }
    // Walls that go all the way up, and the wood on them follows the steps.
    for (const s of [-1, 1]) { const P = (d, h) => [s * CW, h, -d]; grid(m, 'plaster', P, [0, 12.5], [low, H], [-s, 0, 0], { step: 1, sh: (d, h) => 1 - 0.3 * Math.exp(-Math.max(0, h - y(d)) / 0.2) - 0.24 * Math.exp(-(H - h) / 0.2) }); const k = m.scale.wood; for (let i = 0; i < 25; i++) { const [p0, p1] = [i / 2, (i + 1) / 2]; const [q0, q1] = [y(p0), y(p1)]; const x = s * (CW - 0.012); const Q = [[x, q0, -p0], [x, q1, -p1], [x, q1 + 0.95, -p1], [x, q0 + 0.95, -p0]]; const t = Q.map((v) => [-v[2] / k, v[1] / k]); m.tri('wood', Q[0], Q[1], Q[2], t[0], t[1], t[2], [0.75, 0.75, 1.1], [-s, 0, 0]); m.tri('wood', Q[0], Q[2], Q[3], t[0], t[2], t[3], [0.75, 1.1, 1.1], [-s, 0, 0]); }
      for (const [e0, e1] of [[0, a0], [a0, a1], [a1, 12.5]]) { const [h0, h1] = [y(e0), y(e1)]; m.tube('wood', s * (CW - 0.02), (h0 + h1) / 2 + 0.965, -(e0 + e1) / 2, 0.028, Math.hypot(e1 - e0, h1 - h0) + 0.02, { axis: 'z', rx: Math.atan2(h1 - h0, e1 - e0), seg: 8, sh: 1.5, cap: false }); } handrail(m, [s * (CW - 0.12), 0.82, -a0 + 0.2], [s * (CW - 0.12), 0.82 + g * UP, -a1 - 0.2], { wall: 0.12 }); railing(m, flat, 2.55, 12.0, s, (d) => mix(CR, w - 0.14, ease((d - 9) / 3)), { y: (d) => (up ? UP : -UP) * clamp((d - a0 + (up ? 0.1 : -0.1)) / (a1 - a0), 0, 1), step: 0.6, gap: 1.35 }); }
    ceil(m, -CW, CW, N, 0, H); for (const z of [-2.2, -6.2, -10.4]) tube(m, L, 0, H, z, { i: up ? 1.15 : 1.05, k: 0.11 }); bounce(L, 0, -2, 0.4); bounce(L, 0, -10.5, 0.45, (up ? UP : -UP) + 0.2); if (up) L.push({ x: 0, y: 2.9, z: -0.5, i: 0.5, k: 0.2, ghost: true });
    // The end that she comes in by, and the one that she leaves by.
    const q = (z, k2, y0, h) => { const hole = k2 < 0 ? HOLE[0] : w; const a = k2 > 0 ? [-CW, z] : [CW, z]; const b = k2 > 0 ? [CW, z] : [-CW, z]; wall(m, a, b, h, 1, { y0, holes: [[CW - hole, CW + hole, y0, y0 + HOLE[1]]] }); }; q(-0.02, -1, 0, H); q(N, 1, g * UP, H); if (!up) { /* the bottom of it has the whole height over the door */ } posts(m, 0.0, -0.05); posts(m, N + 0.05, N, g * UP, w); if (up) for (let i = 0; i < 3; i++) portraitAt(m, spot(CW, 2.9 + i * 0.95, -4.4 - i * 1.7, -PI / 2)); divots(m, flat, 0.4, 3, 4, 41, { sh: soak }); divots(m, flat, 9.6, 12.3, 4, 43, { y: () => g * UP, sh: soak }); void next;
    p.item(bake(m, L)); face(p); face(p, 0, N, 0, { back: true, y: g * UP, w: next, h: next === CW ? CH : DH, hole: w }); swingAt(p, 0.02, 0, -0.02); if (w === HOLE[0]) swingAt(p, 12.48, 0, N + 0.02);
  });
  const ease2 = (t) => { t = clamp(t, 0, 1); return t < 0.08 ? t * t / 0.16 * (1 / 0.92) : t > 0.92 ? 1 - (1 - t) * (1 - t) / 0.16 * (1 / 0.92) : (t - 0.04) / 0.92; };

  // ── the last bend ──
  // As big as it is outside, in one room, and it's still the school: the same wood on the walls and the same tubes on the ceiling.
  const [HR, HB, HT, HH] = [45, 9, 11, 33]; const HLAT = 7.4; const BRICK = { step: 3, mat: 'block', sh: 1.15 }; const bends = () => add('hall', [{ len: HT }, { len: HR * PI, r: HR }, { len: HT }], { ahead: 170, big: true, lim: 6.6 }, (p) => {
    const m = make(); const at = p.way.at; const [x0, x1, z0, z1] = [-2 * HR - 16, 16, -(HT + HR + 16), -0.3]; const lat = (d) => mix(2.1, HLAT, ease(Math.min(d - 1.5, p.len - 1.5 - d) / HB)); p.lat = (d) => mix(1.4, 6.5, ease(Math.min(d - 1.2, p.len - 1.2 - d) / HB));
    // The grass around the course, and the course itself, a bit lighter and mowed in stripes.
    green(m, x0, x1, z0, z1, { step: 4, sh: 0.62 * soak }); const n = 56; for (let i = 0; i < n; i++) { const [d0, d1] = [0.3 + (p.len - 0.6) * i / n, 0.3 + (p.len - 0.6) * (i + 1) / n]; const c = 6; const k = (i % 2 ? 1.16 : 0.9) * soak; const P = (d, j) => { const q = at(d, (j / c * 2 - 1) * lat(d)); return [q.x, 0.012, q.z]; }; for (let j = 0; j < c; j++) blade(m, P(d0, j), P(d0, j + 1), P(d1, j + 1), P(d1, j), [k, k, k, k]); }
    railing(m, at, 2.7, p.len - 2.7, 1, lat, { step: 2.4, gap: 2.4, big: true }); railing(m, at, 2.7, p.len - 2.7, -1, lat, { step: 2.2, gap: 2.2, big: true }); divots(m, at, 2, 60, 46, 91, { wide: 3, sh: soak }); divots(m, at, 60, p.len - 2, 40, 92, { wide: 3, sh: soak });
    const hx = -2 * HR; const wide = [[-HOLE[0], HOLE[0]], [hx - HOLE[0], hx + HOLE[0]]]; wall(m, [x1, z1], [x0, z1], HH, 1, { ...BRICK, holes: wide.map(([a, b]) => [x1 - b, x1 - a, 0, HOLE[1]]) }); wall(m, [x0, z1], [x0, z0], HH, 1, BRICK); wall(m, [x0, z0], [x1, z0], HH, 1, BRICK); wall(m, [x1, z0], [x1, z1], HH, 1, BRICK);
    for (const [x, z, k] of [[0, 0, 0], [hx, 0, 0]]) posts2(m, x, z, k); green(m, -HOLE[0], HOLE[0], -0.3, 0, { sh: 0.8 * soak, step: 0.7 }); green(m, hx - HOLE[0], hx + HOLE[0], -0.3, 0, { sh: 0.8 * soak, step: 0.7 });
    // What's on the walls is as big as it always is.
    slateAt(m, spot(-HR, 1.62, z0, 0), 4.4, 1.25); clockAt(m, spot(-HR + 4, 2.72, z0), { h: 3, min: 10 }); speakerAt(m, spot(-HR - 4, 2.8, z0)); for (let i = 0; i < 7; i++) { corkAt(m, spot(-12 - i * 11, 1.62, z1, PI), 2.6, 1.05); } for (const [x, ry] of [[x0, PI / 2], [x1, -PI / 2]]) for (let i = 0; i < 5; i++) { const z = z1 - 8 - i * 12; casing(m, spot(x, 0, z, ry), 0.92, 2.04); m.quad('wood', ...((s) => [spot(x, 0, z, ry)(-0.46, 0, 0.012), spot(x, 0, z, ry)(0.46, 0, 0.012), spot(x, 0, z, ry)(0.46, 2.04, 0.012), spot(x, 0, z, ry)(-0.46, 2.04, 0.012)])(), { sh: 0.9 }); }
    // The ceiling: beams, and a tube every nine meters.
    grid(m, 'plaster', (u, v) => [u, HH, v], [x0, x1], [z0, z1], [0, -1, 0], { step: 7, sh: 0.8 }); for (let i = 1; i < 12; i++) { const x = mix(x0, x1, i / 12); m.box('plaster', x, HH - 0.45, (z0 + z1) / 2, 0.5, 0.9, z1 - z0, { sh: 0.62, faces: 'ewb' }); } const tubes = make(); for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) { const [x, z] = [mix(x0, x1, (i + 0.5) / 12), mix(z0, z1, (j + 0.5) / 9)]; tubes.box('glow', x, HH - 1.4, z, 1.0, 0.08, 1.5, { faces: 'nsewb' }); for (const e of [-0.5, 0.5]) tubes.box('iron', x, HH - 0.7, z + e, 0.02, 1.4, 0.02, { sh: 0.8, faces: 'nsew' }); }
    // It's bright under the ceiling, and it isn't by the time it gets down to her. In the doors there's a bit of the corridor's.
    const door = (x, z) => Math.max(...[0, hx].map((q) => Math.exp(-((x - q) ** 2 + z * z) / 26))); paint(m, (x, y, z, a, b) => { const h = y / HH; const up = 0.42 + 1.0 * h ** 1.7; const e = b < -0.5 ? 0.36 : b > 0.5 ? 0.86 + 0.16 * Math.sin(x * 0.27) * Math.sin(z * 0.31) : up; return Math.max(e, door(x, z) * 1.1 * clamp(1.4 - y / 4, 0, 1)); }); paint(tubes, () => 0.8); p.item(join(m, tubes)); face(p); face(p, hx, 0, 0, {}); swingAt(p, 0.15, 0, -0.15); swingAt(p, p.len - 0.15, hx, -0.15, PI);
  });
  function posts2(m, x, z) { const q = make(); posts(q, z, z - 0.3); for (const [, l] of q.parts) for (let i = 0; i < l.length; i += 9) l[i] += x; for (const [o, a, b] of q.two) { let k = null; for (const [n, l] of q.parts) if (l === o) k = n; const to = m.list(k); m.two.push([to, to.length + a, to.length + b]); } join(m, q); }
  // ── her own corridor, and her room ──
  const [DW, DH, DR] = [1.55, 2.6, 1.02]; const home = () => { add('dorm', straight(34), { lim: 0.62, amb: 0.04 }, (p) => {
    const m = make(); const L = p.L; const N = -34; lawn(m, flat, 0, 34, -DW, DW, { cells: 4, sh: soak, mow: 0, worn: 0.2 }); ceil(m, -DW, DW, N, 0, DH); for (let z = -3; z > N; z -= 7) { roundLight(m, (a, b, c) => [a, DH - c, z + b]); L.push({ x: 0, y: DH - 0.14, z, i: 1.0, k: 0.2 }); bounce(L, 0, z, 0.3); }
    const D = []; for (let i = 0; i < 8; i++) D.push(-3.2 - i * 3.9); for (const s of [-1, 1]) { wall(m, [s * DW, 0], [s * DW, N], DH, s < 0 ? 1 : -1, { holes: D.map((z) => [-z - 0.45, -z + 0.45, 0, 2.04]) }); let a = 0; for (const z of [...D, null]) { const e = z === null ? N : z + 0.54; tufts(m, [s * DW, 0, a], [s * DW, 0, e], [-s, 0], Math.round((a - e) * 11), 3 + s, { sh: soak }); if (z !== null) a = z - 0.54; } for (const z of D) dormDoor(m, s * DW, z, -s * PI / 2, { w: 0.86 }); railing(m, flat, 0.7, 33.6, s, DR); }
    divots(m, flat, 0.5, 33.4, 26, 61, { wide: 0.7, sh: soak }); wall(m, [-DW, N], [DW, N], DH, 1, { holes: [[DW - 0.85, DW + 0.85, 0, 2.2]] }); posts(m, N + 0.05, N - 0.0, 0, 0.85, 2.2); p.item(bake(m, L));
  }); add('room214', straight(5.1), { lim: 0.42, live: true }, (p) => {
    const exit = [1.7, 2.2]; exit.cloth = true; const D = dorm(G, { otherBed: 'made', gap: false, clock: true, exit }); const M = mat4.at(0, 0, -2.5); for (const it of D.items) { it.own = mat4.mul(M, it.m || mat4.at()); p.item(it); }
    const m = mesh(); m.quad('lawn', [-2.13, 0.016, 0], [2.13, 0.016, 0], [2.13, 0.016, -5.18], [-2.13, 0.016, -5.18], { sh: 0.85 * soak }); for (const s of [-1, 1]) { tufts(m, [s * 2.13, 0.016, -0.05], [s * 2.13, 0.016, -5.1], [-s, 0], 70, 8 + s); railing(m, flat, 0.25, 1.55, s, 0.86, { step: 0.65, gap: 1.2 }); } tufts(m, [-1.1, 0.016, -4.95], [1.1, 0.016, -4.95], [0, 1], 40, 6); divots(m, flat, 0.4, 3.6, 7, 63, { wide: 0.6, y: () => 0.016 });
    // The post is next to her bed, on the side where she gets out of it.
    const px = 0.9; const pz = -3.05; m.tube('white', px, 1.1, pz, 0.05, 2.2, { seg: 12, sh: 1.1, foot: 0.7 }); m.tube('white', px, 1.98, pz + 0.01, 0.27, 0.05, { axis: 'z', seg: 26, sh: 1.1 }); for (const s of [-1, 1]) { m.tube('dark', px, 1.98, pz + 0.01 + s * 0.026, 0.185, 0.003, { axis: 'z', seg: 24, sh: 2.4 }); m.tube('white', px, 1.98, pz + 0.01 + s * 0.028, 0.09, 0.004, { axis: 'z', seg: 18, sh: 1.1 }); } m.quad('white', [-1.05, 0.02, pz + 0.04], [px, 0.02, pz + 0.04], [px, 0.02, pz - 0.04], [-1.05, 0.02, pz - 0.04], { sh: 0.95 }); p.item(m); p.post = 3.05;
    for (const l of D.lights || []) { const q = p.world(l.x, l.y, l.z - 2.5); lamps.push({ ...l, x: q[0], y: q[1], z: q[2], reach0: 12, s: p.s0, part: p }); } const q = p.world(0.2, 2.25, -2.4); lamps.push({ x: q[0], y: q[1], z: q[2], i: 0.62, k: 0.22, reach0: 14, r: 0.12, s: p.s0, part: p });
  }); };
  // ── outside ──
  outside(add, { G, rnd, lamps, poles, thing });
  foyer(); const kinds = ['classroom', 'music', 'science', 'library']; for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; } const early = rnd() < 0.5; const add2 = (k, n, i) => { bend(k, i); corridor(some(n)); };
  corridor(some(6)); add2(kinds[0], 5, 3); if (early) { stairs(true); corridor(some(4)); add2(kinds[1], 6, 5); stairs(false); corridor(some(2)); } else { add2(kinds[1], 4, 5); stairs(true); corridor(some(5)); stairs(false); corridor(some(2)); }
  bends(); corridor(some(early ? 4 : 6)); add2(kinds[2], early ? 5 : 4, 9); add2(kinds[3], 3, 11); stairs(true, { w: 0.98, next: DW }); home();

  // ───────────────────────── finding things in it ─────────────────────────
  const last = parts[parts.length - 1]; const post = last.s0 + last.post; const find = (s) => { let q = parts[0]; for (const p of parts) if (s >= p.s0) q = p; return q; };
  const at = (s, lat = 0) => { const p = find(s); const q = p.way.at(s - p.s0, lat); const w = p.world(q.x, 0, q.z); return { x: w[0], z: w[2], yaw: p.yaw + q.yaw }; }; const height = (s) => { const p = find(s); return p.y + (p.slope ? p.slope(s - p.s0) : 0); };
  const lim0 = (s) => { const p = find(s); let v = p.lat ? p.lat(s - p.s0) : p.lim; for (const d of doors) if (Math.abs(d.s - s) < 1.6) v = Math.min(v, 1.25); return v; }; const lim = (s) => { let v = 9; for (let i = -4; i <= 4; i++) v = Math.min(v, lim0(s + i * 0.6)); return v; };
  // How far it still is, on a pole, between two lockers or next to the rail.
  for (let n = 1; post - n * 200 > 40; n++) { const s = post - n * 200; const p = find(s); const o = p.lat ? p.lat(s - p.s0) + 1.6 : ['out', 'yard'].includes(p.kind) ? -8.2 : (p.what ? 2.42 : 2.34); const q = p.way.at(s - p.s0, o); const m = make(); const k = p.big || p.live ? 1.35 : 1; pole(m, n, k); if (!p.live) bake(m, EVEN); p.item(m, q.x, p.slope ? p.slope(s - p.s0) : 0, q.z, -q.yaw); poles.push({ s, n }); }
  // What somebody's left lying on the course, never two in the same place, and never next to a door.
  { const kindsOf = ['seat', 'bag', 'pail', 'seat', 'bag']; const free = parts.filter((p) => p.kind === 'corridor' && p.len > 20 || p.kind === 'room'); let n = 0; for (const p of free) { const d = p.kind === 'room' ? p.len * 0.52 : p.len * (0.35 + 0.35 * rnd()); const lat = (rnd() < 0.5 ? -1 : 1) * (0.45 + 0.7 * rnd()); const what = kindsOf[n++ % 5]; const q = p.way.at(d, lat); const ry = rnd() * 6; const it = what === 'seat' ? p.put('seat', q.x, q.z, ry, { y: 0.2, rx: -PI / 2, k: 0.9 }) : what === 'pail' ? p.put('pail', q.x, q.z, ry, { y: 0.15, rx: PI / 2, k: 1 }) : p.put('bag', q.x, q.z, ry, { y: 0.05, rx: -PI / 2 + 0.05, k: 1 }); const w = p.world(q.x, 0, q.z); things.push({ s: p.s0 + d, lat, it, r: what === 'seat' ? 0.42 : 0.32, x: w[0], z: w[2], y0: it.m[13], vx: 0, vz: 0, hit: false }); } }
  // Rain that's come in: water standing on the grass.
  const pools = []; if (wet) { const own = make(); { const n = 22; const q = Array.from({ length: n }, (_, k) => { const a = k / n * TAU; const r = 0.72 + 0.16 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 5 + 2); return [Math.cos(a) * r * 0.75, 0.009, Math.sin(a) * r * 1.15]; }); for (let k = 0; k < n; k++) { const [a, b] = [q[(k + 1) % n], q[k]]; const h = (p) => [p[0] * 0.8, 0.0095, p[2] * 0.8]; own.tri('glaze', [0, 0.0095, 0], h(a), h(b), [0, 0], [0.1, 0], [0.1, 0.1], [0.6, 0.32, 0.32], NUP); own.tri('glaze', h(a), a, b, [0, 0], [0.1, 0], [0.1, 0.1], [0.32, 0.1, 0.1], NUP); own.tri('glaze', h(a), b, h(b), [0, 0], [0.1, 0], [0.1, 0.1], [0.32, 0.1, 0.32], NUP); } bake(own, Object.assign([], { amb: 1 })); } const pool = G.mesh(own); for (const p of parts.filter((q) => ['corridor', 'room', 'foyer'].includes(q.kind))) for (let d = 3.5 + rnd() * 3; d < p.len - 3; d += 4 + rnd() * 4) { const lat = (rnd() * 2 - 1) * 1.1; const q = p.way.at(d, lat); const k = 0.7 + rnd() * 0.5; p.item(pool, q.x, 0, q.z, -q.yaw, { s: k }); pools.push({ s: p.s0 + d, lat, r: 0.6 * k }); } }
  const items = parts.flatMap((p) => { for (const it of p.items) it.part = p; return p.items; });
  return { items, parts, lamps, doors, things, pools, poles, post, len: S, at, height, lim, find, wet, kinds,
    // Only what could be seen from there is drawn. Every part's hidden behind at least one corner before that.
    // Nobody can see around two corners, and only around one of them from right next to it (8 meters).
    see(s) { const n = parts.indexOf(find(s)); for (const p of parts) p.on = false; parts[n].on = true; const bent = (p) => ['room', 'hall', 'yard'].includes(p.kind); for (const way of [1, -1]) for (let i = n + way, seen = false; parts[i]; i += way) { const p = parts[i]; if (seen) { const b = parts[i - way]; if (b.kind === 'corridor' ? false : way > 0 ? s > b.s0 - 8 : s < b.s1 + 8) p.on = true; break; } p.on = way > 0 ? p.s0 - s < 78 || p.kind === 'yard' : s - p.s1 < 62; seen = bent(p) || (p.kind === 'corridor' && way > 0 && parts[n].kind === 'yard'); } for (const it of items) it.on = it.part.on; },
    // The doors: the last girl through here has only just let go of them, and then it's her turn to push.
    swing(s, dt) { for (const d of doors) { const k = d.s - s; if (k > 60 || k < -40) continue; if (!d.live) { if (k > 15) continue; d.live = true; } const push = k < 3.4 && k > -2.6; if (push && !d.pushed) d.pushed = 1; const to = push ? 1.44 : 0; const w = push ? 90 : 5.4; const c = push ? 17 : 0.85; for (let i = 0; i < 3; i++) { d.v += ((to - d.a) * w - d.v * c) * dt / 3; d.a += d.v * dt / 3; } if (d.a > 1.5) { d.a = 1.5; d.v = Math.min(0, d.v); } d.set(); } },
    air(s) { const p = find(s); const k = p.big ? ease(Math.min(s - p.s0 + 3, p.s1 - s + 3) / 5) : 0; return mix(0.011, 0.0042, k); }, env: { amb: 0.1, fogK: 0.011, fogC: 0.02, fogS: 0.0045, snow: 0, sky: true, curve: 0.8, lift: 0.85 } };
}
// Everything in m as light as f(x, y, z, normal) says.
function paint(m, f) { for (const _ of m.two || []) break; for (const [mat, l] of [...m.parts]) { if (mat === 'glow' || mat === 'black') continue; for (let i = 0; i < l.length; i += 9) l[i + 8] *= f(l[i], l[i + 1], l[i + 2], l[i + 3], l[i + 4], l[i + 5]); m.parts.delete(mat); m.parts.set(lit(mat), l); } return m; }

// ───────────────────────── outside ─────────────────────────
// The academy's own course, with its lights on, and the back of the school.
const HALF = 7; const [O1, OR, O2, OQ, O3] = [120, 46, 140, 24, 24];
function outside(add, { G, rnd, lamps }) {
  const NEAR = 44; for (const yard of [false, true]) add(yard ? 'yard' : 'out', yard ? [{ len: NEAR }, { len: OQ * PI / 2, r: OQ }, { len: O3 }] : [{ len: O1 }, { len: OR * PI / 2, r: OR }, { len: O2 - NEAR }], { live: true, lim: 6.3, base: yard ? O1 + OR * PI / 2 + O2 - NEAR : 0 }, (p) => {
    const m = mesh(); const at = p.way.at; const N = p.len; const D0 = p.base; const end = yard ? N : N + 999; const lat = (d) => mix(HALF, 2.0, ease((d - (end - 20)) / 17)); p.lat = (d) => mix(6.3, 1.4, ease((d - (end - 21)) / 17));
    const lo = yard ? 0 : -8; const n = Math.round((N - lo) / 5); for (let i = 0; i < n; i++) { const [d0, d1] = [lo + (N - lo) * i / n, lo + (N - lo) * (i + 1) / n]; const sh = Math.floor(i / 2) % 2 ? 1.12 : 0.8; const q = (l0, l1, s) => { const [a, b, c, e] = [at(d0, l0), at(d0, l1), at(d1, l1), at(d1, l0)].map((v) => [v.x, 0, v.z]); blade(m, a, b, c, e, [s, s, s, s], 'turf'); }; const w = (HALF) / 2; for (let k = -2; k < 2; k++) q(k * w, (k + 1) * w, sh * (k % 2 ? 1 : 0.94)); q(HALF, HALF + 11, 0.5); q(-HALF - 13, -HALF, 0.5); }
    railing(m, at, yard ? 0 : -6, yard ? N - 0.6 : N, 1, lat, { step: 4, gap: 4, big: true }); railing(m, at, yard ? 0 : -6, yard ? N - 0.6 : N, -1, lat, { step: 3.2, gap: 3.2, big: true }); divots(m, at, yard ? 1 : 12, N - 4, yard ? 30 : 62, yard ? 18 : 17, { wide: 3.4, sh: 1.4 });
    // A hedge along the outside, trees behind it, and it stops where the school begins.
    for (let d = yard ? 2 : 8; d < end - 26 && d < N; d += 4) { const q = at(d, HALF + 9.5); m.pad('dark', q.x, 0, q.z, 1.5, 1.5 + 0.25 * Math.sin(d), 4.4, { ry: -q.yaw, r: 0.35, sh: 2.2 + 0.5 * Math.sin(d * 3.1), foot: 0.4 }); } for (let i = 0; i < (yard ? 5 : 18); i++) { const q = at(yard ? 4 + i * 11 : 10 + i * (N - 12) / 18, HALF + 15 + (i * 7) % 6); const H = 6 + (i * 5) % 4; m.tube('wood', q.x, H * 0.25, q.z, 0.2, H * 0.5, { r2: 0.13, seg: 6, sh: 0.5, cap: false }); m.tube('dark', q.x, H * 0.72, q.z, 1.6 + (i % 3) * 0.4, H * 0.8, { r2: 0.12, seg: 7, sh: 1.5, foot: 0.7 }); }
    // Floodlights on the inside.
    for (let i = 0; i < 14; i++) { const d = 8 + i * 28.5 - D0; if (d < 0) continue; if (d > (yard ? N - 14 : N)) break; const q = at(d, -HALF - 3.2); const yaw = -q.yaw; const H = 9.5; m.tube('iron', q.x, H / 2, q.z, 0.14, H, { r2: 0.08, seg: 8, sh: 1.3, foot: 0.5 }); const a = at(d, -HALF - 2.5); m.box('iron', a.x, H, a.z, 1.9, 0.62, 0.16, { ry: yaw + PI / 2, sh: 1.2 }); for (const o of [-0.6, 0, 0.6]) { const e = at(d + o, -HALF - 2.36); m.box('glow', e.x, H, e.z, 0.44, 0.44, 0.1, { ry: yaw + PI / 2, faces: 'nsewtb' }); } const l = p.world(at(d, -HALF - 2.2).x, 9.4, at(d, -HALF - 2.2).z); const c = p.world(at(d, 1).x, 0, at(d, 1).z); const k = Math.hypot(c[0] - l[0], 9.4, c[2] - l[2]); lamps.push({ x: l[0], y: 9.4, z: l[2], i: 8, k: 0.022, r: 0.4, dir: [(c[0] - l[0]) / k, -9.4 / k, (c[2] - l[2]) / k, 0.08], soft: 0.75, air: 0.9, reach0: 92, soft0: 30, s: p.s0 + d, part: p }); }
    p.item(m); if (yard) { school(p, add, { G, lamps, at, N, rnd }); return; }
    // The gate. Hers is the first one, on the rail, and it's the only one with somebody in it.
    const g = mesh(); const stall = HALF * 2 / 12; const gz = -1.2; for (let i = 0; i <= 12; i++) { const x = -HALF + i * stall; g.box('enamel', x, 1.25, gz + 0.9, 0.07, 2.3, 2.3, { sh: 1.7, foot: 0.6 }); g.pad('leather', x, 1.2, gz + 0.9, 0.13, 1.5, 1.9, { r: 0.04, sh: 1.5 }); if (i < 12) g.box('enamel', x + stall / 2, 2.5, gz + 0.9, stall, 0.22, 2.3, { sh: 1.9, faces: 'nsewtb' }); } p.item(g);
    const dm = mesh(); for (const y of [-0.36, 0, 0.36]) dm.box('iron', stall / 4, y, 0.035, stall / 2 - 0.05, 0.05, 0.03, { sh: 2.6 }); dm.box('enamel', stall / 4, 0, 0, stall / 2 - 0.03, 0.95, 0.05, { sh: 1.5 }); const D = G.mesh(dm); for (let i = 0; i < 12; i++) for (const s of [-1, 1]) p.item(D, -HALF + (i + (s < 0 ? 0 : 1)) * stall, 0.86, gz - 0.26, s < 0 ? 1.65 : PI - 1.65);
    p.lane = -HALF + stall / 2; { const q = p.world(p.lane, 1.75, gz + 0.9); lamps.push({ x: q[0], y: q[1], z: q[2], i: 0.3, k: 0.5, fill: true, low: false, reach0: 14, s: 0, part: p }); }
  });
}
// The back of the school, with the doors open. It's built where the course goes in.
function school(p, add, { G, lamps, N }) {
  const e = p.way.at(N, 0); const M = spot(e.x, 0, e.z, -e.yaw); const m = mesh(); const [X, H] = [34, 11.4]; const hole = HOLE[0]; const q = (mat, x0, x1, y0, y1, z = 0, sh = 1) => m.quad(mat, M(x0, y0, z), M(x1, y0, z), M(x1, y1, z), M(x0, y1, z), { sh });
  // Three floors with a row of windows in each, as wide as it is.
  const rows = [[0.95, 2.6], [4.6, 6.3], [8.2, 9.9]]; const cols = []; for (let x = -X + 2; x < X - 1; x += 4) cols.push(x); const bays = (y0, y1, i) => { let a = -X; for (const c of cols) { if (i === 0 && Math.abs(c) < 4.4) continue; q('concrete', a, c - 1.3, y0, y1, 0, 1); a = c + 1.3; } if (i === 0) { /* the way in is in the middle of this one */ } q('concrete', a, X, y0, y1, 0, 1); };
  const band = (y0, y1) => { if (y0 < HOLE[1]) { q('concrete', -X, -hole, y0, Math.min(y1, HOLE[1])); q('concrete', hole, X, y0, Math.min(y1, HOLE[1])); if (y1 > HOLE[1]) q('concrete', -X, X, HOLE[1], y1); } else q('concrete', -X, X, y0, y1); };
  band(0, 0.95); { const [y0, y1] = rows[0]; let a = -X; for (const c of cols) { if (Math.abs(c) < 4.4) continue; if (a < -hole && c > hole) { q('concrete', a, -hole, y0, y1); a = hole; } q('concrete', a, c - 1.3, y0, y1); a = c + 1.3; } q('concrete', a, X, y0, y1); } band(2.6, 4.6); bays(4.6, 6.3, 1); band(6.3, 8.2); bays(8.2, 9.9, 2); band(9.9, H); m.box('concrete', ...M(0, H + 0.1, 0), X * 2 + 0.6, 0.3, 0.8, { ry: -e.yaw, sh: 1.2, faces: 'nsewtb' });
  rows.forEach(([y0, y1], i) => { for (const c of cols) { if (i === 0 && Math.abs(c) < 4.4) continue; q('black', c - 1.3, c + 1.3, y0, y1, -0.12); sashAt(m, 'enamel', (x, y, z) => M(x + c, y + y0, z - 0.06), 2.6, y1 - y0, { cols: 3, rows: 1 }); m.box('concrete', ...M(c, y0 - 0.05, 0.08), 2.8, 0.09, 0.2, { ry: -e.yaw, sh: 1.5 }); } });
  for (const x of [-X, X]) { const s = Math.sign(x); m.quad('concrete', ...(s < 0 ? [M(x, 0, -12), M(x, 0, 0), M(x, H, 0), M(x, H, -12)] : [M(x, 0, 0), M(x, 0, -12), M(x, H, -12), M(x, H, 0)]), { sh: 0.8 }); }
  // A roof over the doors, and a lamp under it.
  m.box('concrete', ...M(0, 3.35, 1.3), 7, 0.24, 2.6, { ry: -e.yaw, sh: 1.3, faces: 'nsewtb' }); for (const s of [-1, 1]) m.tube('concrete', ...M(s * 3.1, 1.62, 2.3), 0.16, 3.24, { seg: 12, sh: 1.1, foot: 0.6 }); for (const s of [-1, 1]) { const c = M(s * 1.4, 3.19, 1.3); m.box('glow', c[0], c[1], c[2], 1.1, 0.05, 0.12, { ry: -e.yaw, faces: 'nsewb' }); } { const w = p.world(...M(0, 3.05, 1.4)); lamps.push({ x: w[0], y: w[1], z: w[2], i: 2.2, k: 0.09, r: 0.4, reach0: 70, soft0: 25, s: p.s1, part: p }); const v = p.world(...M(0, 2.2, -0.6)); lamps.push({ x: v[0], y: v[1], z: v[2], i: 0.9, k: 0.12, fill: true, reach0: 40, soft0: 12, s: p.s1, part: p }); }
  // Both halves of the door are open as far as they go.
  for (const s of [-1, 1]) { const d = mesh(); flap(d, HOLE[0] - 0.03, HOLE[1] - 0.05); const c = M(s * HOLE[0], 0, 0.12); p.item(d, c[0], 0, c[2], -e.yaw + (s < 0 ? -PI + 0.12 : -0.12)); } { const f = make(); posts(f, 0.06, -0.02); const z = mesh(); for (const [k, l] of f.parts) z.parts.set(k, l); p.item(z, e.x, 0, e.z, -e.yaw); } p.item(m);
}
