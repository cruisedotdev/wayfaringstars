// What the course through the school is put together from (Agnes Khan's horror; docs/khan/HORROR18.md, turf): grass, rails, walls, doors, lockers, poles, and the numbers on the signs.
// turf_course.js makes the pieces out of it, and turf.js is what happens in them.
import { mesh, textures } from '../places.js';
import { grid, lit } from '../stands.js';
import { at as spot } from '../models.js';
import { block, stamp, dice } from '../shape.js';
import { battenAt, tubeLight } from '../fittings.js';

const PI = Math.PI; const TAU = PI * 2; export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); export const mix = (a, b, t) => a + (b - a) * t; export const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const [CW, CH, CR] = [2.7, 3.0, 1.95]; // half as wide as a corridor is, how high it is, and where the rails are in it
export const HOLE = [2.06, 2.55]; // half as wide as a double door is, and how high
export const UP = 3.2; // one floor

// ───────────────────────── the way ─────────────────────────
// Out of straight pieces ({ len }) and pieces of a circle to the left ({ len, r }). → at(d, lat): { x, z, yaw }
export function wayOf(segs) {
  let [x, z, yaw, d] = [0, 0, 0, 0]; const L = segs.map((s) => { const q = { ...s, x, z, yaw, d }; const e = one(q, s.len, 0); [x, z, yaw] = [e.x, e.z, e.yaw]; d += s.len; return q; });
  return { len: d, end: { x, z, yaw }, at(a, lat = 0) { let q = L[0]; for (const s of L) if (a >= s.d) q = s; return one(q, a - q.d, lat); } };
}
export function one(q, d, lat) {
  const [c, s] = [Math.cos(q.yaw), Math.sin(q.yaw)]; if (!q.r) return { x: q.x + s * d + c * lat, z: q.z - c * d + s * lat, yaw: q.yaw };
  const y = q.yaw - d / q.r; const R = q.r + lat; return { x: q.x - c * q.r + Math.cos(y) * R, z: q.z - s * q.r + Math.sin(y) * R, yaw: y };
}

// ───────────────────────── what it's made of ─────────────────────────
// Grass from a to b along the way and from l0 to l1 across it, mowed in stripes. Its light's painted on, so its normal's always up.
const NUP = [0, 1, 0];
export function blade(m, a, b, c, d, sh, mat = 'lawn') { const k = m.scale[mat]; const t = (p) => [p[0] / k, p[2] / k]; m.tri(mat, a, b, c, t(a), t(b), t(c), [sh[0], sh[1], sh[2]], NUP); m.tri(mat, a, c, d, t(a), t(c), t(d), [sh[0], sh[2], sh[3]], NUP); }
export const patchy = (x, z) => 0.9 + 0.2 * (0.5 + 0.5 * Math.sin(x * 1.7 + 1.3 * Math.sin(z * 0.9))) * (0.5 + 0.5 * Math.sin(z * 1.3 + Math.sin(x * 1.1)));
export function lawn(m, at, d0, d1, l0, l1, { step = 1, cells = 4, y = () => 0, sh = 1, mow = 4, from = 0, worn = 0 } = {}) {
  const n = Math.max(1, Math.round((d1 - d0) / step)); const P = (i, j) => { const d = d0 + (d1 - d0) * i / n; const lat = l0 + (l1 - l0) * j / cells; const p = at(d, lat); return [p.x, y(d), p.z, lat]; };
  for (let i = 0; i < n; i++) { const d = d0 + (d1 - d0) * (i + 0.5) / n; const k = sh * (mow ? (Math.floor((d + from) / mow) % 2 ? 1.14 : 0.86) : 1); const S = (p) => k * patchy(p[0], p[2]) * (1 - worn * Math.exp(-((p[3] / 1.1) ** 2)));
    for (let j = 0; j < cells; j++) { const [a, b, c, e] = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)]; blade(m, a, b, c, e, [a, b, c, e].map(S)); } }
}
// The same thing for a room, from corner to corner. near(x, z): how far it is to the middle of the course, where it's been run on.
export function green(m, x0, x1, z0, z1, { step = 0.9, sh = 1, near = null, y = 0 } = {}) {
  const [nx, nz] = [Math.max(1, Math.round((x1 - x0) / step)), Math.max(1, Math.round((z1 - z0) / step))]; const S = (p) => sh * patchy(p[0], p[2]) * (near ? 1 - 0.24 * Math.exp(-((near(p[0], p[2]) / 1.1) ** 2)) : 1); const P = (i, j) => [mix(x0, x1, i / nx), y, mix(z0, z1, j / nz)];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const q = [P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)]; blade(m, ...q, q.map(S)); }
}
// Longer grass, where the mower doesn't get to it: along a wall from a to b ([x, y, z]), and out is away from the wall.
export function tufts(m, a, b, out, n, seed = 1, { h = 0.1, sh = 1 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; const u = [(b[0] - a[0]) / L, (b[2] - a[2]) / L];
  for (let i = 0; i < n; i++) { const r = (k) => dice(i, k, seed); const t = r(1); const o = 0.012 + 0.07 * r(2) ** 2; const p = [mix(a[0], b[0], t) + out[0] * o, mix(a[1], b[1], t), mix(a[2], b[2], t) + out[1] * o]; const q = h * (0.45 + 0.75 * r(3)); const w = 0.006 + 0.007 * r(4); const lean = (r(5) - 0.5) * 0.07; const f = 0.05 * r(6); const c = r(7);
    const v = [c, c * 2.3 % 1]; m.tri('lawn', [p[0] - u[0] * w, p[1] - 0.004, p[2] - u[1] * w], [p[0] + u[0] * w, p[1] - 0.004, p[2] + u[1] * w], [p[0] + u[0] * lean + out[0] * f, p[1] + q, p[2] + u[1] * lean + out[1] * f], v, [v[0] + 0.01, v[1]], [v[0], v[1] + 0.03], [sh * 0.55, sh * 0.55, sh * 1.35], NUP); }
}
// Where somebody's shoe has come down hard: a hole with earth in it, and the clod lying behind it with its grass side under.
export function divot(m, x, y, z, ry, seed, sh = 1) {
  const n = 9; const P = spot(x, y, z, ry); const R = (k) => 0.75 + 0.5 * dice(k, 3, seed); const q = Array.from({ length: n }, (_, k) => { const a = k / n * TAU; return P(Math.cos(a) * 0.065 * R(k), 0.006, Math.sin(a) * 0.12 * R(k)); }); const c = P(0, 0.006, 0.02);
  for (let k = 0; k < n; k++) m.tri('felt', c, q[(k + 1) % n], q[k], [0, 0], [0.1, 0], [0.1, 0.1], [0.12 * sh, 0.34 * sh, 0.34 * sh], NUP);
  const s = 0.035 + 0.03 * dice(1, 4, seed); const O = P((dice(2, 4, seed) - 0.5) * 0.3, 0, 0.26 + 0.25 * dice(3, 4, seed)); const ring = (h, r) => Array.from({ length: 6 }, (_, k) => { const a = k / 6 * TAU; const w = r * (0.75 + 0.5 * dice(k, h * 90, seed)); return [O[0] + Math.cos(a) * w, O[1] + h, O[2] + Math.sin(a) * w]; }); m.loft('felt', [ring(0, s), ring(s * 0.55, s * 1.05), ring(s * 0.95, s * 0.45)], { sh: [0.35 * sh, 0.6 * sh, 0.8 * sh], ends: '1' });
}
export function divots(m, at, d0, d1, n, seed, { wide = 1.2, y = () => 0, sh = 1 } = {}) { for (let i = 0; i < n; i++) { const d = mix(d0, d1, (i + dice(i, 1, seed)) / n); const p = at(d, (dice(i, 2, seed) * 2 - 1) * wide); divot(m, p.x, y(d), p.z, -p.yaw + (dice(i, 5, seed) - 0.5) * 0.8, seed + i, sh); } }
// A round white rail on bent posts, from d0 to d1. s: which side of the course it's on, and lat(d): how far from the middle.
export function railing(m, at, d0, d1, s, lat, { y = () => 0, step = 2, gap = 2, big = false, sh = 1.1 } = {}) {
  const L = typeof lat === 'function' ? lat : () => lat; const n = Math.max(1, Math.round((d1 - d0) / step)); const top = big ? 1.08 : 0.98; const r = big ? 0.05 : 0.04; const P = (d, o = 0) => { const p = at(d, s * (L(d) + o)); return [p.x, y(d), p.z]; };
  for (let i = 0; i < n; i++) { const [a, b] = [P(mix(d0, d1, i / n)), P(mix(d0, d1, (i + 1) / n))]; const l = Math.hypot(b[0] - a[0], b[2] - a[2]); m.tube('white', (a[0] + b[0]) / 2, top + (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, r, Math.hypot(l, b[1] - a[1]) + 0.02, { axis: 'z', ry: Math.atan2(b[0] - a[0], b[2] - a[2]), rx: -Math.atan2(b[1] - a[1], l), seg: 7, sh, cap: false }); }
  for (const [d, q] of [[d0, -1], [d1, 1]]) { const p = P(d); const w = at(d, 0).yaw; stamp(m, `turf railend ${r}`, spot(p[0], p[1] + top, p[2], -w + (q > 0 ? 0 : PI)), (e, O) => e.loft('white', [[0, 1], [0.3, 0.95], [0.6, 0.78], [0.85, 0.5], [1, 0.05]].map(([k, w2]) => Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU; return O(Math.cos(a) * r * w2, Math.sin(a) * r * w2, -r * k); }))), { sh }); }
  const k = Math.max(1, Math.round((d1 - d0) / gap)); for (let i = 0; i <= k; i++) { const d = clamp(mix(d0, d1, i / k), d0 + 0.06, d1 - 0.06); const o = big ? 0.32 : 0.2; const [p, q] = [P(d, 0.01), P(d, o)]; const h = top - (big ? 0.24 : 0.17); m.tube('white', q[0], q[1] + h / 2, q[2], r * 0.62, h, { seg: 6, sh: sh * 0.85, foot: 0.5, cap: false }); const [mx, my, mz] = [(p[0] + q[0]) / 2, p[1] + (h + top) / 2 - 0.01, (p[2] + q[2]) / 2]; const l = Math.hypot(q[0] - p[0], q[2] - p[2]); m.tube('white', mx, my, mz, r * 0.62, Math.hypot(l, top - h) + 0.02, { axis: 'z', ry: Math.atan2(p[0] - q[0], p[2] - q[2]), rx: -Math.atan2(top - h, l), seg: 6, sh: sh * 0.9, cap: false }); }
}
// A wall from a to b ([x, z]) with its front to the left of the way there (k: -1, and it's to the right): wood up to the rail, and plaster over that.
export function wall(m, a, b, H, k = 1, { holes = [], y0 = 0, low = 0.95, step = 1.2, sh = 1, mat = 'plaster', trim = true } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; const n = [u[1] * -k, 0, u[0] * k]; const P = (d, h) => [a[0] + u[0] * d, h, a[1] + u[1] * d]; const dim = (h) => 1 - 0.34 * Math.exp(-(h - y0) / 0.16) - 0.24 * Math.exp(-(H - h) / 0.2);
  if (low) grid(m, 'wood', P, [0, L], [y0, y0 + low], n, { holes, step, sh: (d, h) => sh * 1.15 * dim(h), vs: [y0 + 0.15] }); grid(m, mat, P, [0, L], [y0 + low, H], n, { holes, step, sh: (d, h) => sh * dim(h), vs: [H - 0.3] });
  if (low && trim) { const cuts = holes.filter((h) => h[2] < y0 + low && h[3] > y0 + 0.2).sort((p, q) => p[0] - q[0]); let d = 0; const strip = (p, q) => { if (q - p < 0.05) return; for (const [h, t, o, s] of [[y0 + low + 0.02, 0.05, 0.03, 1.5], [y0 + 0.055, 0.11, 0.022, 0.62]]) { const c = P((p + q) / 2, h); block(m, 'wood', spot(c[0] + n[0] * o / 2, h, c[2] + n[2] * o / 2, Math.atan2(n[0], n[2])), q - p, t, o, { r: 0.006, sh: s, skip: 'n' }); } }; for (const h of cuts) { strip(d, h[0]); d = h[1]; } strip(d, L); }
}
export const ceil = (m, x0, x1, z0, z1, H, step = 1.5) => grid(m, 'plaster', (u, v) => [u, H, v], [x0, x1], [z0, z1], [0, -1, 0], { step, sh: (u, v) => 0.8 * (1 - 0.25 * Math.exp(-Math.min(u - x0, x1 - u) / 0.2)) });
// A tube on the ceiling, and the light from it.
export function tube(m, L, x, y, z, { across = false, i = 1.5, k = 0.16, on = true } = {}) { const P = spot(x, y - 0.075, z, across ? PI / 2 : 0); battenAt(m, P); tubeLight(m, P, on); if (on) L.push({ x, y: y - 0.12, z, i, k, long: 1.16, across }); }
// The wall at one end of a room, with the way through in it. It's at z, and its front looks along +z (k: 1) or -z.
export function gable(m, z, x0, x1, H, k, { y0 = 0, w = HOLE[0], h = HOLE[1], low = 0.95 } = {}) { const a = [k > 0 ? x0 : x1, z]; const b = [k > 0 ? x1 : x0, z]; const mid = k > 0 ? -x0 : x1; wall(m, a, b, H, k > 0 ? 1 : 1, { y0, low, holes: [[mid - w, mid + w, y0, y0 + h]] }); }
// What's around that: posts and a beam as deep as the wall is, from z0 down to z1.
export function posts(m, z0, z1, y0 = 0, w = HOLE[0], h = HOLE[1]) { const d = z0 - z1 + 0.06; const c = (z0 + z1) / 2; for (const s of [-1, 1]) block(m, 'wood', spot(s * (w + 0.045), y0 + h / 2 + 0.03, c), 0.1, h + 0.1, d, { r: 0.008, sh: 1.25, foot: 0.7, skip: 'b', along: 'y' }); block(m, 'wood', spot(0, y0 + h + 0.05, c), w * 2 + 0.19, 0.1, d, { r: 0.008, sh: 1.25 }); }
// One of the two halves of a door that swings both ways. Its hinge is at 0, 0, 0, and it goes along +x.
export function flap(m, w, h) {
  const P = spot(0, 0, 0); const t = 0.045; for (const [a, b, c, d] of [[0.02, 0.16, 0, h], [w - 0.14, w, 0, h], [0.16, w - 0.14, 0, 0.3], [0.16, w - 0.14, 0.92, 1.04], [0.16, w - 0.14, h - 0.14, h]]) block(m, 'wood', P, b - a, d - c, t, { a: (a + b) / 2, b: (c + d) / 2 + 0.035, r: 0.005, sh: 2.1, along: d - c > b - a ? 'y' : 'x' });
  for (const s of [-1, 1]) { const Q = spot(w / 2, 0.035, s * 0.009, s > 0 ? 0 : PI); const q = (mat, x0, x1, y0, y1, c, sh) => m.quad(mat, Q(x0, y0, c), Q(x1, y0, c), Q(x1, y1, c), Q(x0, y1, c), { sh }); q('wood', -w / 2 + 0.16, w / 2 - 0.14, 0.3, 0.92, 0, 1.6); q('frost', -w / 2 + 0.16, w / 2 - 0.14, 1.04, h - 0.14, 0, 0.95); }
  for (const s of [-1, 1]) { const Q = spot(w / 2, 0.035, s * 0.0235, s > 0 ? 0 : PI); block(m, 'steel', Q, w - 0.06, 0.24, 0.004, { a: s * 0.01, b: 0.15, c: 0.002, r: 0.0015, sh: 1, skip: 'n' }); block(m, 'steel', Q, 0.085, 0.3, 0.004, { a: s * (w / 2 - 0.07), b: 1.2, c: 0.002, r: 0.0015, sh: 1.3, skip: 'n' }); }
}
// A classroom's door, shut.
export function slider(m, P) { const q = (mat, a, b, c, d, z, sh) => m.quad(mat, P(a, c, z), P(b, c, z), P(b, d, z), P(a, d, z), { sh }); for (const [x, y, w, h] of [[-0.41, 1.01, 0.1, 2.02], [0.41, 1.01, 0.1, 2.02], [0, 0.1, 0.72, 0.2], [0, 0.98, 0.72, 0.12], [0, 1.96, 0.72, 0.12]]) block(m, 'wood', P, w, h, 0.032, { a: x, b: y, r: 0.004, sh: 1.7, skip: 'n', along: h > w ? 'y' : 'x' }); q('wood', -0.36, 0.36, 0.2, 0.92, 0.004, 1.25); q('frost', -0.36, 0.36, 1.04, 1.9, 0.004, 0.8); q('dark', 0.385, 0.43, 0.95, 1.11, 0.0168, 1); }
// The pole that says how far it still is: a band for each two hundred meters.
export function pole(m, n, k = 1) { const P = spot(0, 0, 0); const h = 2.15 * k; m.tube('white', 0, h / 2, 0, 0.055 * k, h, { seg: 10, sh: 1.05, foot: 0.7 }); for (let i = 0; i < n; i++) m.tube('dark', 0, h - (0.34 + i * 0.27) * k, 0, 0.0565 * k, 0.13 * k, { seg: 10, sh: 1.6, cap: false }); m.tube('white', 0, h + 0.13 * k, 0, 0.17 * k, 0.05, { axis: 'z', seg: 18, sh: 1.1 }); for (const s of [-1, 1]) m.tube('dark', 0, h + 0.13 * k, s * 0.0265, 0.1 * k, 0.002, { axis: 'z', seg: 16, sh: 1.8 }); return P; }
// Lockers: a tin bank of them with n doors, w wide each. Only their fronts are more than flat.
export function bank(m, P, n, seed) {
  const [w, h, d] = [0.42, 1.8, 0.45]; block(m, 'enamel', P, n * w, h, d - 0.02, { a: 0, b: h / 2 + 0.06, c: d / 2 - 0.01, r: 0.006, sh: 0.62, skip: 'nsb' }); block(m, 'enamel', P, n * w - 0.03, 0.08, d - 0.05, { b: 0.04, c: d / 2 - 0.02, r: 0.004, sh: 0.3, skip: 'ntb' }); m.quad('dark', P(-n * w / 2, 0.06, d - 0.021), P(n * w / 2, 0.06, d - 0.021), P(n * w / 2, h + 0.06, d - 0.021), P(-n * w / 2, h + 0.06, d - 0.021), { sh: 1 });
  for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * w; const sh = 0.88 + 0.26 * dice(i, 3, seed); block(m, 'enamel', P, w - 0.016, h - 0.02, 0.02, { a, b: h / 2 + 0.06, c: d - 0.01, r: 0.005, sh, skip: 'n' }); for (let j = 0; j < 4; j++) m.quad('dark', P(a - 0.1, 1.56 + j * 0.045, d + 0.0008), P(a + 0.1, 1.56 + j * 0.045, d + 0.0008), P(a + 0.1, 1.574 + j * 0.045, d + 0.0008), P(a - 0.1, 1.574 + j * 0.045, d + 0.0008), { sh: 0.8 }); block(m, 'chrome', P, 0.022, 0.1, 0.018, { a: a + 0.14, b: 1.02, c: d + 0.008, r: 0.004, sh: 1.3, skip: 'n' }); m.quad('white', P(a - 0.05, 1.4, d + 0.001), P(a + 0.05, 1.4, d + 0.001), P(a + 0.05, 1.44, d + 0.001), P(a - 0.05, 1.44, d + 0.001), { sh: 0.75 }); }
}
export const join = (m, q) => { for (const [k, l] of q.parts) { const to = m.list(k); for (let i = 0; i < l.length; i++) to.push(l[i]); } return m; };
// Everything in m as light as f(x, y, z, normal) says.
export function paint(m, f) { for (const [mat, l] of [...m.parts]) { if (mat === 'glow' || mat === 'black') continue; for (let i = 0; i < l.length; i += 9) l[i + 8] *= f(l[i], l[i + 1], l[i + 2], l[i + 3], l[i + 4], l[i + 5]); m.parts.delete(mat); m.parts.set(lit(mat), l); } return m; }

// ───────────────────────── numbers, and what keeps her on the course ─────────────────────────
// Words or a number on something: a picture that's drawn once. ink: what color they are, and paper's what's behind them.
// w and h have to be powers of two, or the card won't take it.
export function printed(text, { w = 128, h = 64, size = 62, ink = '#0b0b0b', paper = '#f2f2f2', font = 'bold' } = {}) {
  const name = `tf-${text}-${w}`; const t = textures(name); if (t.own) return name;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = paper; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; const l = String(text).split('\n'); g.font = `${font} ${size}px sans-serif`; l.forEach((q, i) => g.fillText(q, w / 2, h / 2 + (i - (l.length - 1) / 2) * size * 1.06 + size * 0.04, w * 0.94));
  Object.assign(t, { canvas: c, data: undefined, mode: 0, gain: 1, once: true, bump: 0, skin: [0.002, 0.15, 0.4], own: true }); mesh().scale[name] = 1; return name;
}
export const label = (m, mat, P, w, h, { z = 0, sh = 1 } = {}) => m.quad(mat, P(-w / 2, -h / 2, z), P(w / 2, -h / 2, z), P(w / 2, h / 2, z), P(-w / 2, h / 2, z), { uv: [0, 0, 1, 1], sh });
// How far it still is: a board on a white pole, and it says the same thing on both sides.
export function board(m, text) { const P = spot(0, 0, 0); m.tube('white', 0, 0.93, 0, 0.035, 1.86, { seg: 10, sh: 1.05, foot: 0.7 }); block(m, 'dark', P, 0.92, 0.48, 0.03, { b: 2.08, r: 0.004, sh: 1.2 }); const t = printed(text); for (const s of [0, PI]) label(m, t, spot(0, 2.08, 0, s), 0.86, 0.43, { z: 0.0165, sh: 1.1 }); }
// The finishing post: white, with a red disc on it that's got a white one in the middle (they're gray here).
export function finish(m, x = 0, z = 0) { m.tube('white', x, 1.1, z, 0.05, 2.2, { seg: 12, sh: 1.1, foot: 0.7 }); m.tube('white', x, 1.98, z + 0.01, 0.27, 0.05, { axis: 'z', seg: 26, sh: 1.1 }); for (const s of [-1, 1]) { m.tube('dark', x, 1.98, z + 0.01 + s * 0.026, 0.185, 0.003, { axis: 'z', seg: 24, sh: 2.4 }); m.tube('white', x, 1.98, z + 0.01 + s * 0.028, 0.09, 0.004, { axis: 'z', seg: 18, sh: 1.1 }); } }
// Something that she can't walk through, from one corner to another.
export const line = (x0, z0, x1, z1, t = 0.06) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.hypot(x1 - x0, z1 - z0) / 2 + t, hd: t, ry: -Math.atan2(z1 - z0, x1 - x0) });
// The same thing for a rail, along the way that it goes.
export function fence(walls, at, d0, d1, s, lat, step = 0.8) { const L = typeof lat === 'function' ? lat : () => lat; const n = Math.max(1, Math.round((d1 - d0) / step)); const P = (i) => { const d = mix(d0, d1, i / n); return at(d, s * L(d)); }; for (let i = 0; i < n; i++) { const [a, b] = [P(i), P(i + 1)]; walls.push(line(a.x, a.z, b.x, b.z, 0.05)); } }
