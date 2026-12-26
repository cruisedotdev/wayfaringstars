// What models are made out of, when a box or a tube wouldn't do (Agnes Khan's horror 3D; docs/khan/HORROR15.md).
// Everything goes into a mesh through P(a, b, c), which says where a point of the thing itself is in the room (at() in models.js). Lengths are meters.
//
//   skin(m, mat, P, f, nu, nv, o)      a surface: f(u, v) says where it is, and it's smooth. Everything that's soft or bent is one of these
//   both(m, mat, P, f, nu, nv, thick, o)   the same with a back to it and an edge all the way around, for leather, cardboard and tin
//   folds rumple tug                   how deep a crease is at x, y: ones that you draw · all over · pulled together at a point. Add them to a surface
//   cushion(m, P, o)                   anything that's been stuffed and sewn shut, with the creases that go with it
//   block(m, mat, P, w, h, d, o)       a box with its edges taken off, so there's light on them. Wood goes along the longest side of it
//   turned(m, mat, P, rows, o)         turned on a lathe: rows of [height, radius]
//   bar(m, mat, P, pts, w, t, o)       something flat along a line: a strap, a rail, a strip of tin
//   seam stitches                      along a line, on top of a surface
//   stamp(m, key, P, build, o)         works a thing out once and then only copies it. For whatever there's more than one of
import { Mesh } from './gl.js';
import { mesh } from './places.js';

const TAU = Math.PI * 2; const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const mix = (a, b, t) => a + (b - a) * t; const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const len = (v) => Math.hypot(v[0], v[1], v[2]);
// The same number every time for the same x, y and s, and something smooth in between them.
export const dice = (x, y = 0, s = 0) => { let n = (Math.round(x) * 374761393 + Math.round(y) * 668265263 + s * 974711) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, y, s = 0) => { const [i, j] = [Math.floor(x), Math.floor(y)]; const [a, b] = [x - i, y - j].map((t) => t * t * t * (t * (t * 6 - 15) + 10)); return mix(mix(dice(i, j, s), dice(i + 1, j, s), a), mix(dice(i, j + 1, s), dice(i + 1, j + 1, s), a), b); };

// ───────────────────────── surfaces ─────────────────────────
// f(u, v) → [a, b, c] in its own meters, u and v from 0 to 1. Which side's the outside doesn't matter to the light. round, tall: u or v comes back to where it started.
// sh: how light it is, a number or (u, v) → a number: put what's down in a crease there, too. uv: (u, v) → meters, for a pattern that has to go a certain way.
// ink: true draws lines on its bends, like on a box. at: which us and vs, if they aren't all the same distance apart. skip: (i, j) → there's a hole here.
export function skin(m, mat, P, f, nu, nv, { sh = 1, round = false, tall = false, uv = null, ink = false, us = null, vs = null, skip = null, turn = false } = {}) {
  const U = (i) => (us ? us[i] : i / nu); const V = (j) => (vs ? vs[j] : j / nv); if (us) nu = us.length - 1; if (vs) nv = vs.length - 1; const w = nu + 1; const S = m.scale[mat] || 1; const Q = new Array(w * (nv + 1)); const D = new Float32Array(w * (nv + 1));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [u, v] = [U(i), V(j)]; Q[j * w + i] = P(...f(u, v)); D[j * w + i] = typeof sh === 'function' ? sh(u, v) : sh; }
  // Which way each point faces: across its neighbors, or at an edge from the one that it's got.
  const at = (i, j) => { if (round) i = ((i % nu) + nu) % nu; else i = clamp(i, 0, nu); if (tall) j = ((j % nv) + nv) % nv; else j = clamp(j, 0, nv); return Q[j * w + i]; }; const N = new Array(Q.length); const k0 = (ink ? 1 : 2) * (turn ? -1 : 1);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { let n = cross(sub(at(i + 1, j), at(i - 1, j)), sub(at(i, j + 1), at(i, j - 1))); let l = len(n); if (l < 1e-12) { const e = j < nv / 2 ? 1 : -1; const g = i < nu / 2 ? 1 : -1; n = cross(sub(at(i + 1, j + e), at(i - 1, j + e)), sub(at(i + g, j + e), at(i, j))); if (e * 1 < 0) n = n.map((q) => -q); l = len(n) || 1; } N[j * w + i] = [n[0] / l * k0, n[1] / l * k0, n[2] / l * k0]; }
  let T = null; if (!uv) { const mid = Math.floor(nv / 2); const half = Math.floor(nu / 2); let a = 0; const A = [0]; for (let i = 1; i <= nu; i++) A.push(a += len(sub(Q[mid * w + i], Q[mid * w + i - 1])) / S); let b = 0; const B = [0]; for (let j = 1; j <= nv; j++) B.push(b += len(sub(Q[j * w + half], Q[(j - 1) * w + half])) / S); T = (i, j) => [A[i], B[j]]; } else T = (i, j) => { const q = uv(U(i), V(j)); return [q[0] / S, q[1] / S]; };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    if (skip && skip(i, j)) continue; const [a, b, c, d] = [j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i]; const [ta, tb, tc, td] = [T(i, j), T(i + 1, j), T(i + 1, j + 1), T(i, j + 1)];
    // It's cut across the shorter way, so a crease doesn't turn into steps.
    if (len(sub(Q[a], Q[c])) <= len(sub(Q[b], Q[d]))) { m.tri(mat, Q[a], Q[b], Q[c], ta, tb, tc, [D[a], D[b], D[c]], [N[a], N[b], N[c]]); m.tri(mat, Q[a], Q[c], Q[d], ta, tc, td, [D[a], D[c], D[d]], [N[a], N[c], N[d]]); } else { m.tri(mat, Q[a], Q[b], Q[d], ta, tb, td, [D[a], D[b], D[d]], [N[a], N[b], N[d]]); m.tri(mat, Q[b], Q[c], Q[d], tb, tc, td, [D[b], D[c], D[d]], [N[b], N[c], N[d]]); }
  }
}
// With a back to it. in: what the back's made of, and dim: how light that is. rim: which of the edges can be seen, 'nsew': v at 0, v at 1, u at 1, u at 0.
export function both(m, mat, P, f, nu, nv, thick, { inside = mat, dim = 0.6, rim = 'nsew', sh = 1, ...o } = {}) {
  const e = 1e-3; const back = (u, v) => { const [a, b] = [f(Math.max(0, u - e), v), f(Math.min(1, u + e), v)]; const [c, d] = [f(u, Math.max(0, v - e)), f(u, Math.min(1, v + e))]; const n = cross(sub(b, a), sub(d, c)); const l = len(n) || 1; const p = f(u, v); return [p[0] - n[0] / l * thick, p[1] - n[1] / l * thick, p[2] - n[2] / l * thick]; };
  skin(m, mat, P, f, nu, nv, { sh, ...o }); skin(m, inside, P, back, nu, nv, { ...o, sh: typeof sh === 'function' ? (u, v) => sh(u, v) * dim : sh * dim, turn: !o.turn });
  const edge = (g, n) => skin(m, mat, P, (t, k) => { const [u, v] = g(t); const [a, b] = [f(u, v), back(u, v)]; return a.map((q, i) => mix(q, b[i], k)); }, n, 1, { sh: (t) => (typeof sh === 'function' ? sh(...g(t)) : sh) * 1.15, ink: true });
  if (rim.includes('n')) edge((t) => [t, 0], nu); if (rim.includes('s')) edge((t) => [t, 1], nu); if (rim.includes('e')) edge((t) => [1, t], nv); if (rim.includes('w')) edge((t) => [0, t], nv);
}

// ───────────────────────── creases ─────────────────────────
// All of these give back (x, y) → how far out it is there, in meters, and less than nothing is a crease. x and y are meters, too.
// Ones that are drawn: [x0, y0, x1, y1, how deep, how wide, how far it bends to the side]. They're sharp at the bottom and they run out at both ends.
export function folds(list) {
  const L = list.map(([x0, y0, x1, y1, h, w = 0.01, bend = 0]) => { const d = [x1 - x0, y1 - y0]; const l = Math.hypot(...d) || 1; return { x0, y0, u: d[0] / l, v: d[1] / l, l, h, w, bend }; });
  return (x, y) => { let r = 0; for (const f of L) { const a = ((x - f.x0) * f.u + (y - f.y0) * f.v) / f.l; if (a < -0.05 || a > 1.05) continue; const b = -(x - f.x0) * f.v + (y - f.y0) * f.u - f.bend * 4 * a * (1 - a); const q = Math.abs(b) / f.w; if (q > 4) continue; r += f.h * ease(Math.min(a, 1 - a) * 3.4) * (Math.exp(-q * 1.7) - 0.42 * Math.exp(-((q - 1.6) ** 2) * 1.5)); } return r; };
}
// All over, like something that's been slept on. size: how far apart they are. h: how deep. dir: which way they run, and long: how much longer they are than wide.
export function rumple(seed, { size = 0.08, h = 0.006, dir = 0, long = 2.2, fine = 0.35 } = {}) {
  const [c, s] = [Math.cos(dir), Math.sin(dir)]; const one = (x, y, k) => { const a = (x * c + y * s) / (size * long); const b = (-x * s + y * c) / size; const g = noise(a * 0.6 + 9, b * 0.6, k + 5) - 0.5; const r = 1 - Math.abs(noise(a + g * 1.6, b + g * 1.9, k) * 2 - 1); return r * r * r - 0.3; };
  return (x, y) => h * (one(x, y, seed) + fine * one(x * 2.3 + 3, y * 2.3 - 1, seed + 31));
}
// Pulled together at a point: little pleats that all go toward it. n: how many, r: how far they reach.
export const tug = (x0, y0, { n = 9, r = 0.09, h = 0.005, seed = 1 } = {}) => (x, y) => { const [a, b] = [x - x0, y - y0]; const q = Math.hypot(a, b); if (q > r * 2.4 || q < 1e-5) return 0; const t = Math.atan2(b, a); return h * Math.cos(t * n + 2.2 * noise(t * 1.3 + 5, 1, seed) * 2) * Math.exp(-((q / r) ** 2)) * ease(q / (r * 0.28)); };

// ───────────────────────── stuffed ─────────────────────────
// A pillow, a cushion, a sandbag. It's lying down with its bottom at b = 0, w wide (a), d deep (c) and h high in the middle. The corners stay out, and the sides between them get pulled in.
// dent: [a, c, how deep, how wide], where somebody's head was. flat: how flat it is underneath. n: how fine it is. seam: there's an edge sewn around it. out: more to add, (a, c) → meters.
export function cushion(m, P, { mat = 'linen', w = 0.6, d = 0.38, h = 0.13, sh = 1, seed = 1, dent = null, flat = 0.72, n = 26, seam = true, creases = 1, out = null, fat = 0.42 } = {}) {
  const nv = Math.max(8, Math.round(n * d / w)); const pull = (t) => 1 - 0.055 * (1 - t * t) ** 1.0; const spot = (s) => Math.sign(s) * (1 - (1 - Math.abs(s)) ** 1.35);
  const plan = (u, v) => { const [p, q] = [u * 2 - 1, v * 2 - 1]; const c = Math.max(0, Math.abs(p) + Math.abs(q) - 1.72) / 0.28; const e = 1 - 0.045 * c * c; return [p * w / 2 * pull(q) * e, q * d / 2 * pull(p) * e]; };
  const wild = rumple(seed, { size: 0.085, h: 0.0125 * creases, dir: 0.5 + dice(seed, 3) * 2, long: 2.6 }); const pleats = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], i) => tug(a * w * 0.47, b * d * 0.46, { n: 11 + i, r: Math.min(w, d) * 0.3, h: 0.0085 * creases, seed: seed + i }));
  // Between the corners it's gathered: short ripples that start at the seam.
  const gather = (a, c, p, q) => 0.0065 * creases * ((noise(a * 44, 2, seed + 9) - 0.5) * 2 * Math.exp(-(1 - Math.abs(q)) * 5) + (noise(c * 44, 7, seed + 11) - 0.5) * 2 * Math.exp(-(1 - Math.abs(p)) * 8));
  const puff = (p, q) => ((1 - p * p) * (1 - q * q)) ** fat; const crease = (a, c, p, q) => { const k = ease(puff(p, q) * 2.2); return (wild(a, c) + pleats.reduce((t, f) => t + f(a, c), 0) + (out ? out(a, c) : 0)) * k + gather(a, c, p, q) * ease(puff(p, q) * 5); };
  const press = (a, c) => (dent ? -dent[2] * Math.exp(-(((a - dent[0]) / dent[3]) ** 2 + ((c - dent[1]) / (dent[3] * 0.85)) ** 2)) * 1 + dent[2] * 0.22 * Math.exp(-((Math.hypot(a - dent[0], (c - dent[1]) * 1.15) / dent[3] - 1.55) ** 2) * 4) : 0);
  const line = h * (1 - flat) * 0.5 + 0.004; // how high up its seam is
  const top = (s, t) => { const [p, q] = [spot(s * 2 - 1), spot(t * 2 - 1)]; const [a, c] = plan(p / 2 + 0.5, q / 2 + 0.5); const f = puff(p, q); return [a, line + (h - line) * f + press(a, c) * ease(f * 1.4) + crease(a, c, p, q), c]; }; const under = (s, t) => { const [p, q] = [spot(s * 2 - 1), spot(t * 2 - 1)]; const [a, c] = plan(p / 2 + 0.5, q / 2 + 0.5); const k = Math.min(1, puff(p, q) * 2.4); return [a, Math.max(0.0005, line * (1 - k) + crease(a, c, p, q) * 0.4 * (1 - k)), c]; };
  const shade = (s, t) => { const [p, q] = [spot(s * 2 - 1), spot(t * 2 - 1)]; const [a, c] = plan(p / 2 + 0.5, q / 2 + 0.5); const g = crease(a, c, p, q); return sh * clamp(0.8 + 0.2 * ease(puff(p, q) * 1.6) + g * (g < 0 ? 68 : 26), 0.24, 1.12); };
  const uv = (s, t) => plan(spot(s * 2 - 1) / 2 + 0.5, spot(t * 2 - 1) / 2 + 0.5); skin(m, mat, P, top, n, nv, { sh: shade, uv }); skin(m, mat, P, under, Math.ceil(n * 0.6), Math.ceil(nv * 0.6), { sh: sh * 0.5, uv, turn: true });
  if (seam) { const pts = []; const K = 14; for (let e = 0; e < 4; e++) for (let i = 0; i < K; i++) { const t = i / K; const [u, v] = [[t, 0], [1, t], [1 - t, 1], [0, 1 - t]][e]; const [a, c] = plan(u, v); pts.push([a * 1.006, line + 0.001 * Math.sin(i * 2.4 + e), c * 1.008]); } pts.push(pts[0]); tubeOf(m, mat, P, pts, 0.0034, { sh: sh * 0.92, n: 5 }); }
}

// ───────────────────────── wood, tin and whatever else is hard ─────────────────────────
// Along these points, in its own meters.
function frames(pts, up = [0, 1, 0]) { return pts.map((p, i) => { const d = sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]); const l = len(d) || 1; const u = d.map((v) => v / l); const s = Math.abs(u[0] * up[0] + u[1] * up[1] + u[2] * up[2]) < 0.95 ? up : [1, 0, 0]; const e = cross(u, s); const k = len(e) || 1; const f = e.map((v) => v / k); return { p, u, side: f, up: cross(f, u) }; }); }
export function tubeOf(m, mat, P, pts, r, { sh = 1, n = 6, taper = null } = {}) { const F = frames(pts); m.loft(mat, F.map(({ p, side, up }, i) => { const q = taper ? taper(i / (F.length - 1)) * r : r; return Array.from({ length: n }, (_, k) => { const [c, s] = [Math.cos(k / n * TAU) * q, Math.sin(k / n * TAU) * q]; return P(p[0] + side[0] * c + up[0] * s, p[1] + side[1] * c + up[1] * s, p[2] + side[2] * c + up[2] * s); }); }), { sh }); }
// A box from its middle, with r off of its edges. The light turns the corner with it. skip: 'nsewtb', sides that nobody can see. worn: how uneven the edges are. along: which way the grain goes, 'x' 'y' 'z'
// (the longest side, if it isn't said). ends: what the two ends of a board look like.
export function block(m, mat, P, w, h, d, { a = 0, b = 0, c = 0, r = 0.004, sh = 1, skip = '', worn = 0, seed = 1, along = null, foot = 1, off = null } = {}) {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4); const H = [w / 2, h / 2, d / 2]; const go = along ? 'xyz'.indexOf(along) : w >= h && w >= d ? 0 : h >= d ? 1 : 2; const S = m.scale[mat] || 1; const o = off ?? dice(Math.round((a + b * 3 + c * 7 + w * 11) * 997), 5, seed); const O = P(0, 0, 0);
  const wear = (i, s) => (worn ? r * worn * (dice(i, s[0] * 2 + s[1] * 5 + s[2] * 11, seed) - 0.5) : 0); const turnN = (n) => { const q = P(...n); return [q[0] - O[0], q[1] - O[1], q[2] - O[2]]; }; const K = 1 / (len(turnN([1, 0, 0])) || 1);
  // Each corner's got three points, one on each of the sides that meet there.
  const pt = (s, side) => { const q = [0, 1, 2].map((i) => s[i] * (H[i] - (i === side ? 0 : r + wear(i, s)))); return [q[0] + a, q[1] + b, q[2] + c]; }; const nr = (side, s) => { const n = [0, 0, 0]; n[side] = s * K; return turnN(n); };
  const uv = (p, side) => { const q = [p[0] - a, p[1] - b, p[2] - c]; const g = side === go ? (go + 1) % 3 : go; const t = [0, 1, 2].find((i) => i !== side && i !== g); return [(q[t] + o * 3.1 + side * 0.37) / S, (q[g] + o * 1.7) / S]; }; const dim = (p) => sh * (foot === 1 ? 1 : mix(foot, 1, clamp((p[1] - b + H[1]) / h, 0, 1)));
  const tri = (list, side) => { const L = list.map(([s, k]) => ({ p: pt(s, k), n: nr(k, s[k]) })); for (let i = 1; i < L.length - 1; i++) { const T = [L[0], L[i], L[i + 1]]; m.tri(mat, ...T.map((q) => P(...q.p)), ...T.map((q) => uv(q.p, side)), T.map((q) => dim(q.p)), T.map((q) => q.n)); } };
  const names = [['w', 'e'], ['b', 't'], ['n', 's']]; const gone = (k, s) => skip.includes(names[k][s > 0 ? 1 : 0]);
  for (let k = 0; k < 3; k++) { const [i, j] = [(k + 1) % 3, (k + 2) % 3]; for (const s of [-1, 1]) if (!gone(k, s)) tri([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => { const q = [0, 0, 0]; q[k] = s; q[i] = x; q[j] = y; return [q, k]; }), k);
    for (const x of [-1, 1]) for (const y of [-1, 1]) if (!gone(i, x) || !gone(j, y)) { const e = (z) => { const q = [0, 0, 0]; q[k] = z; q[i] = x; q[j] = y; return q; }; tri([[e(-1), i], [e(1), i], [e(1), j], [e(-1), j]], i); } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const s = [x, y, z]; if (!gone(0, x) || !gone(1, y) || !gone(2, z)) tri([[s, 0], [s, 1], [s, 2]], 1); }
}
// rows: [b, r] from one end to the other. Two rows in the same place make a sharp edge. caps: '0' and '1', which of its ends are closed. wob: how far from round it is.
export function turned(m, mat, P, rows, { seg = 16, sh = 1, caps = '', wob = 0, seed = 1, axis = 'y', a = 0, b = 0, c = 0 } = {}) {
  const put = (r, t, y, i) => { const q = r * (1 + (wob ? wob * (noise(Math.cos(t) * 1.7 + 4, Math.sin(t) * 1.7 + y * 6, seed) - 0.5) * 2 : 0)); const [x, z] = [Math.cos(t) * q, Math.sin(t) * q]; return axis === 'y' ? P(x + a, y + b, z + c) : axis === 'x' ? P(y + a, x + b, z + c) : P(x + a, z + b, y + c); };
  // Where it turns a corner that's sharper than this, it's cut in two, and each part keeps its own way of facing.
  const parts = [[rows[0]]]; for (let i = 1; i < rows.length; i++) { parts[parts.length - 1].push(rows[i]); if (i < rows.length - 1) { const [p, q, s] = [rows[i - 1], rows[i], rows[i + 1]]; const [u, v] = [[q[0] - p[0], q[1] - p[1]], [s[0] - q[0], s[1] - q[1]]]; const l = Math.hypot(...u) * Math.hypot(...v); if (l > 0 && (u[0] * v[0] + u[1] * v[1]) / l < 0.35) parts.push([rows[i]]); } }
  const shade = (r) => sh * (r[2] ?? 1); let first = true; parts.forEach((L, i) => { if (L.length < 2) return; m.loft(mat, L.map(([y, r]) => Array.from({ length: seg }, (_, k) => put(r, k / seg * TAU, y))), { sh: L.map(shade), ends: (first && caps.includes('0') ? '0' : '') + (i === parts.length - 1 && caps.includes('1') ? '1' : '') }); first = false; });
}
// A strap or a strip of tin: w wide and t thick along these points. up: which way its flat side faces. The edges are rounded a little.
export function bar(m, mat, P, pts, w, t, { sh = 1, up = [0, 1, 0], ends = true, taper = null } = {}) {
  const F = frames(pts, up); const e = Math.min(t * 0.45, w * 0.2); const cut = [[-w / 2, -t / 2 + e], [-w / 2 + e, -t / 2], [w / 2 - e, -t / 2], [w / 2, -t / 2 + e], [w / 2, t / 2 - e], [w / 2 - e, t / 2], [-w / 2 + e, t / 2], [-w / 2, t / 2 - e]];
  m.loft(mat, F.map(({ p, side, up: q }, i) => { const k = taper ? taper(i / (F.length - 1)) : 1; return cut.map(([x, y]) => P(...[0, 1, 2].map((j) => p[j] + side[j] * x * k + q[j] * y))); }), { sh, ends: ends ? '01' : '' });
}

// ───────────────────────── sewn ─────────────────────────
// line: t from 0 to 1 → a point, in its own meters. A ridge where two pieces come together.
export const seam = (m, mat, P, line, { n = 16, r = 0.0016, sh = 1 } = {}) => tubeOf(m, mat, P, Array.from({ length: n + 1 }, (_, i) => line(i / n)), r, { sh, n: 4 });
// One stitch after another, as long as `long` with as much between them. up: which way is off of the surface.
export function stitches(m, P, line, { count = 24, long = 0.6, r = 0.0011, sh = 1.4, mat = 'straw', up = null } = {}) {
  for (let i = 0; i < count; i++) { const [a, b] = [line((i + 0.5 - long / 2) / count), line((i + 0.5 + long / 2) / count)]; const d = sub(b, a); const l = len(d) || 1; const u = d.map((v) => v / l); const q = up ? up((i + 0.5) / count) : [0, 1, 0]; const s = cross(u, q); const k = len(s) || 1; const f = s.map((v) => v / k * r); const c = [0, 1, 2].map((j) => (a[j] + b[j]) / 2 + q[j] * r * 1.1); const o = [0, 1, 2]; const [a0, a1, b0, b1] = [o.map((j) => a[j] - f[j]), o.map((j) => a[j] + f[j]), o.map((j) => b[j] - f[j]), o.map((j) => b[j] + f[j])]; const [c0, c1] = [o.map((j) => c[j] - f[j] * 0.6), o.map((j) => c[j] + f[j] * 0.6)];
    for (const [x, y, z] of [[a0, a1, c1], [a0, c1, c0], [c0, c1, b1], [c0, b1, b0]]) m.tri(mat, P(...x), P(...y), P(...z), [0, 0], [0, 0.02], [0.02, 0.02], sh, null); }
}

// ───────────────────────── more than one of them ─────────────────────────
// build(m, P) makes it once, standing at 0, 0, 0, and after that it's only copied to where P says. key: everything that it depends on, in a string. sh: how light this one is. side: -1 is the other one of a pair.
const made = new Map();
export function stamp(m, key, P, build, { sh = 1, side = 1 } = {}) {
  let L = made.get(key); if (!L) { const q = mesh(); q.scale = m.scale; build(q, (a, b, c) => [a, b, c]); L = [...q.parts].map(([mat, l]) => [mat, new Float32Array(l)]); made.set(key, L); if (made.size > 160) made.delete(made.keys().next().value); }
  const o = P(0, 0, 0); const [x, y, z] = [P(side, 0, 0), P(0, 1, 0), P(0, 0, 1)].map((v) => sub(v, o)); const s = 1 / (len(y) || 1);
  for (const [mat, v] of L) { const l = m.list(mat); for (let i = 0; i < v.length; i += 9) { const [a, b, c, e, f, g] = [v[i], v[i + 1], v[i + 2], v[i + 3], v[i + 4], v[i + 5]]; l.push(o[0] + x[0] * a + y[0] * b + z[0] * c, o[1] + x[1] * a + y[1] * b + z[1] * c, o[2] + x[2] * a + y[2] * b + z[2] * c, (x[0] * e + y[0] * f + z[0] * g) * s, (x[1] * e + y[1] * f + z[1] * g) * s, (x[2] * e + y[2] * f + z[2] * g) * s, v[i + 6], v[i + 7], v[i + 8] * sh); } }
}
export { Mesh };
