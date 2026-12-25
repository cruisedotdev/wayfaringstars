// The van with the loudspeakers on it (docs/khan/HORROR13.md §2). On about half of the nights that she's out for milk it's standing in the parking lot, with its lights
// off. It doesn't go anywhere. When she's a bit past it the alarm goes off, and that's allowed to scare her. After a quarter of a minute the battery's empty. The next
// time that she looks one of its doors is open, and the light's on in there, and there's nobody on either of the seats. Then the windows come on, one after the other.
//
//   parked(B, { x, z, ry, door, homes }) → a generator     makes it in one of the places in town.js, a little at a time, and gives { step(E, dt, me) }
//      door: which of the front doors it is. 1: the driver's, on its right, and -1: the other one. homes: windows around there, that can come on. [[x, y, z], ry, w, h] each
//
// In here a goes forward, y is up, and c is to the right. 0 is the middle of it, on the ground.
import * as K from './street.js';
import { ring } from './models.js';
import { snd } from './snd.js';
import { clamp, ease, gentle, bearing, dist, panOf } from './view.js';

const PI = Math.PI; const TAU = PI * 2;
// Where its wheels are, how big they are, and how far it reaches.
export const CAR = { front: 1.17, back: -1.25, base: 2.42, track: 0.625, r: 0.272, hl: 1.735, hw: 0.755 };
const ARCH = 0.338;

// ───────────────────────── its shape ─────────────────────────
// How far it goes at each height: to the front, to the back, to the side, how round the front corners are (along it and across it), and the back ones, and
// how much the front bulges. Everything that's on it is put there by these, so it all fits.
const ROWS = [
  [0.19, 1.585, -1.62, 0.69, 0.2, 0.16, 0.07, 0.035], [0.24, 1.625, -1.655, 0.715, 0.21, 0.165, 0.07, 0.04], [0.32, 1.655, -1.68, 0.732, 0.22, 0.17, 0.07, 0.04], [0.46, 1.672, -1.695, 0.7375, 0.22, 0.17, 0.07, 0.04], [0.66, 1.676, -1.695, 0.7375, 0.22, 0.17, 0.07, 0.04],
  [0.8, 1.662, -1.692, 0.737, 0.22, 0.17, 0.07, 0.04], [0.87, 1.635, -1.69, 0.736, 0.215, 0.165, 0.07, 0.04], [0.9, 1.6, -1.689, 0.729, 0.21, 0.16, 0.07, 0.04], [0.935, 1.54, -1.688, 0.727, 0.2, 0.15, 0.07, 0.04], [0.97, 1.455, -1.687, 0.726, 0.19, 0.13, 0.07, 0.04],
  [1.0, 1.378, -1.686, 0.724, 0.17, 0.11, 0.07, 0.04], [1.06, 1.33, -1.682, 0.72, 0.16, 0.1, 0.07, 0.04], [1.38, 1.128, -1.662, 0.693, 0.16, 0.1, 0.07, 0.035], [1.66, 0.948, -1.637, 0.662, 0.16, 0.1, 0.07, 0.03], [1.72, 0.905, -1.63, 0.653, 0.16, 0.1, 0.07, 0.03],
  [1.765, 0.865, -1.615, 0.64, 0.16, 0.1, 0.07, 0.03], [1.8, 0.81, -1.585, 0.612, 0.16, 0.1, 0.08, 0.03], [1.83, 0.73, -1.53, 0.56, 0.16, 0.1, 0.1, 0.03], [1.85, 0.62, -1.44, 0.485, 0.16, 0.1, 0.1, 0.03], [1.866, 0.42, -1.24, 0.34, 0.14, 0.1, 0.1, 0.02],
];
// A smooth line through each column that never goes past the numbers in it.
const LINES = Array.from({ length: 7 }, (_, k) => { const x = ROWS.map((r) => r[0]); const v = ROWS.map((r) => r[k + 1]); const n = x.length; const d = v.slice(1).map((q, i) => (q - v[i]) / (x[i + 1] - x[i])); return { x, v, m: v.map((_q, i) => (!i ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]))) }; });
const along = ({ x, v, m }, y) => { let i = 0; while (i < x.length - 2 && y > x[i + 1]) i += 1; const h = x[i + 1] - x[i]; const t = clamp((y - x[i]) / h, 0, 1); const [a, b] = [t * t * (3 - 2 * t), t * (1 - t)]; return v[i] * (1 - a) + v[i + 1] * a + h * b * ((1 - t) * m[i] - t * m[i + 1]); };
const kept = new Map(); const at = (y) => { let o = kept.get(y); if (!o) { const [F, R, W, ra, rc, rr, bow] = LINES.map((l) => along(l, y)); o = { F, R, W, ra, rc, rr, bow, a0: R + 0.02 + rr, a1: F - bow - ra }; if (kept.size > 9000) kept.clear(); kept.set(y, o); } return o; };
const bend = (t) => 1 - Math.sqrt(Math.max(0, 1 - Math.min(1, t) ** 2));
const sideC = (a, y) => { const b = at(y); return a < b.a0 ? b.W - b.rr * bend((b.a0 - a) / b.rr) : a > b.a1 ? b.W - b.rc * bend((a - b.a1) / b.ra) : b.W; };
const frontA = (c, y) => { const b = at(y); const w = b.W - b.rc; const e = Math.abs(c); return e <= w ? b.F - b.bow * (e / w) ** 2 : b.a1 + b.ra * Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, (b.W - e) / b.rc)) ** 2)); };
const backA = (c, y) => { const b = at(y); const w = b.W - b.rr; const e = Math.abs(c); return e <= w ? b.R + 0.02 * (e / w) ** 2 : b.R + 0.02 + b.rr * bend((e - w) / b.rr); };
// Somewhere on it, and that far out from it: (u, y, off) → [a, y, c]. u is a along its sides, and c on its front and its back.
const E = 0.004; const out = (p, n, off) => { const k = off / Math.hypot(...n); return [p[0] + n[0] * k, p[1] + n[1] * k, p[2] + n[2] * k]; };
const side = (e) => (a, y, off = 0) => out([a, y, e * sideC(a, y)], [-(sideC(a + E, y) - sideC(a - E, y)) / (2 * E), -(sideC(a, y + E) - sideC(a, y - E)) / (2 * E), e], off);
const front = (c, y, off = 0) => out([frontA(c, y), y, c], [1, -(frontA(c, y + E) - frontA(c, y - E)) / (2 * E), -(frontA(c + E, y) - frontA(c - E, y)) / (2 * E)], off);
const back = (c, y, off = 0) => out([backA(c, y), y, c], [-1, (backA(c, y + E) - backA(c, y - E)) / (2 * E), (backA(c + E, y) - backA(c - E, y)) / (2 * E)], off);

// ───────────────────────── lines on it ─────────────────────────
// A shape with its corners rounded off, as a row of points that goes around it.
const round = (pts, r, n = 4) => pts.flatMap((p, i) => { const q = pts[(i + pts.length - 1) % pts.length]; const s = pts[(i + 1) % pts.length]; const to = (o) => { const l = Math.hypot(o[0] - p[0], o[1] - p[1]); const k = Math.min(r, l / 2) / l; return [p[0] + (o[0] - p[0]) * k, p[1] + (o[1] - p[1]) * k]; }; const [a, b] = [to(q), to(s)]; return Array.from({ length: n + 1 }, (_, j) => { const t = j / n; const [u, v, w] = [(1 - t) ** 2, 2 * t * (1 - t), t * t]; return [a[0] * u + p[0] * v + b[0] * w, a[1] * u + p[1] * v + b[1] * w]; }); });
const rect = (x, y, w, h, r = 0.02, n = 3) => round([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], r, n);
const shut = (l) => [...l, l[0]];
// No piece of it's longer than that, so it follows whatever it's on.
const fine = (l, step = 0.06) => l.flatMap((p, i) => { if (!i) return [p]; const q = l[i - 1]; const n = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / step)); return Array.from({ length: n }, (_, j) => { const t = (j + 1) / n; return [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t]; }); });
const areaOf = (l) => l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
// The same shape, that much bigger all around.
const grow = (l, d) => { const s = Math.sign(areaOf(l)) * d; return l.map((p, i) => { const [a, b] = [l[(i + l.length - 1) % l.length], l[(i + 1) % l.length]]; const [dx, dy] = [b[0] - a[0], b[1] - a[1]]; const k = s / (Math.hypot(dx, dy) || 1); return [p[0] + dy * k, p[1] - dx * k]; }); };
// How far a place is from the edge of a shape. It's less than nothing inside of it.
const hole = (l) => { const x = l.map((p) => p[0]); const y = l.map((p) => p[1]); const [x0, x1, y0, y1] = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; return (u, v) => { const far = Math.max(x0 - u, u - x1, y0 - v, v - y1); if (far > 0.12) return far; let d = 1e9; let s = 1; for (let i = 0, j = l.length - 1; i < l.length; j = i, i += 1) { const [ax, ay] = l[i]; const [ex, ey] = [l[j][0] - ax, l[j][1] - ay]; const [wx, wy] = [u - ax, v - ay]; const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1), 0, 1); d = Math.min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2); const [p, q, r] = [v >= ay, v < l[j][1], ex * wy > ey * wx]; if ((p && q && r) || (!p && !q && !r)) s = -s; } return s * Math.sqrt(d); }; };
// Flat on it (a gap between two panels, a stripe), round and on top of it (rubber), standing up from it (a lens, a handle), and going into it (the edge of a hole).
const line = (F, mat, U, l, w, o = {}) => { const p = o.whole ? l : fine(l, o.step); const n = p.length; const e = p.map((q, i) => { const [a, b] = [p[Math.max(0, i - 1)], p[Math.min(n - 1, i + 1)]]; const k = w / 2 / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1); const [dx, dy] = [(b[0] - a[0]) * k, (b[1] - a[1]) * k]; return [U(q[0] - dy, q[1] + dx, o.off ?? 0.0018), U(q[0] + dy, q[1] - dx, o.off ?? 0.0018)]; }); for (let i = 1; i < n; i++) F.quad(mat, e[i - 1][0], e[i - 1][1], e[i][1], e[i][0], { sh: o.sh ?? 0.5 }); };
const bead = (F, mat, U, l, r, o = {}) => F.cord(mat, fine(l, o.step).map((p) => U(p[0], p[1], o.off ?? 0)), r, { sh: o.sh ?? 1, n: o.n || 4 });
const plate = (F, mat, U, l, h, { inset = 0.006, sh = 1, edge = sh, from = -0.002, mid = h } = {}) => { const q = grow(l, -inset); const top = q.map((p) => U(p[0], p[1], h)); F.loft(mat, [l.map((p) => U(p[0], p[1], from)), l.map((p) => U(p[0], p[1], h * 0.6)), top], { sh: [edge, edge, sh] }); const c = [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length]; const m = U(c[0], c[1], mid); for (let i = 0; i < top.length; i++) F.tri(mat, m, top[i], top[(i + 1) % top.length], sh); };
const reveal = (F, mat, U, l, d, sh = 1) => { const p = shut(l); for (let i = 1; i < p.length; i++) F.quad(mat, U(...p[i - 1], 0), U(...p[i], 0), U(...p[i], -d), U(...p[i - 1], -d), { sh }); };
// Something that's been turned on a lathe, along a: [[how far along, how thick], ...]
const turned = (F, mat, a, y, c, l, { seg = 16, sh = 1, axis = 'a', ends = '' } = {}) => F.loft(mat, l.map(([x, r]) => ring(seg, (t) => (axis === 'a' ? [a + x, y + r * Math.sin(t), c + r * Math.cos(t)] : [a + r * Math.cos(t), y + r * Math.sin(t), c + x]))), { sh, ends });

// ───────────────────────── where its windows are, and its doors ─────────────────────────
const WINDOWS = [round([[0.115, 1.045], [1.085, 1.045], [0.745, 1.662], [0.115, 1.662]], 0.05), round([[-0.845, 1.045], [-0.045, 1.045], [-0.045, 1.662], [-0.845, 1.662]], 0.06), round([[-1.535, 1.045], [-0.99, 1.045], [-0.99, 1.662], [-1.49, 1.662]], 0.06)];
const SCREEN = round([[-0.59, 1.055], [0.59, 1.055], [0.522, 1.688], [-0.522, 1.688]], 0.06); const HATCH = round([[-0.575, 1.06], [0.575, 1.06], [0.53, 1.655], [-0.53, 1.655]], 0.07);
const LAMP = rect(0.512, 0.7, 0.262, 0.182, 0.045); const LEFT = LAMP.map(([c, y]) => [-c, y]); const GRILLE = rect(0, 0.7, 0.62, 0.092, 0.03); const MOUTH = rect(0, 0.285, 0.86, 0.075, 0.03);
const CUT = { side: WINDOWS.map(hole), front: [SCREEN, GRILLE].map(hole), lamp: hole(LAMP), back: [hole(HATCH)] };
// The front doors. One of them's a piece of its own, so it can be open.
const BOW = Array.from({ length: 7 }, (_, i) => { const t = 0.62 + i / 6 * 0.86; const r = ARCH + 0.05; return [CAR.front - r * Math.sin(t), CAR.r + r * Math.cos(t)]; }).filter(([a]) => a > 0.74).slice(1);
const DOOR = [[0.665, 1.735], [0.76, 1.7], [1.145, 1.03], [1.142, 0.74], [1.1, 0.655], ...BOW, [0.775, 0.262], [0.05, 0.262], [0.032, 0.29], [0.032, 1.735]]; const HINGE = [1.11, 0.69]; const within = hole(DOOR);
const arch = (a, y) => Math.min(...[CAR.front, CAR.back].map((q) => (y < CAR.r ? Math.abs(a - q) : Math.hypot(a - q, y - CAR.r)) - ARCH));
const grit = (a, b) => Math.sin(a * 9.1 + b * 4.3) * Math.sin(b * 7.7 - a * 3.1) + 0.5 * Math.sin(a * 23 + b * 17); const smooth = (a, b, v) => ease((v - a) / (b - a));
// It hasn't been washed for a while. The most of it's low down, and behind the wheels.
const dirt = (a, y, c) => { const low = 1 - smooth(0.2, 0.62, y + 0.05 * grit(a, c)); let k = 1 - 0.62 * low; for (const q of [CAR.front, CAR.back]) { const d = Math.hypot((a - q + 0.42) / 0.36, (y - 0.42) / 0.34); if (Math.abs(c) > 0.5) k *= 1 - 0.38 * (1 - smooth(0.4, 1.25, d + 0.1 * grit(a * 2, y))); } return k * (0.97 + 0.03 * grit(a * 0.7, y * 3)); };

// One skin over all of it, that's got holes where the windows and the wheels and the lamps are. Every piece that's got an edge going through it is cut along it.
function* skin(F, mat, { ys, n: [nr, nq, ns, nc, nf], off = 0, holes, shade, crown = null }) {
  const us = []; const half = (b, i) => { // the right half of it, from the middle of the back to the middle of the front
    if (i <= nr) { const c = (b.W - b.rr) * i / nr; return [b.R + 0.02 * (i / nr) ** 2, c, 'back']; } i -= nr; if (i <= nq) { const t = i / nq * PI / 2; return [b.R + 0.02 + b.rr * (1 - Math.cos(t)), b.W - b.rr + b.rr * Math.sin(t), 'turn']; } i -= nq;
    if (i <= ns) return [b.a0 + (b.a1 - b.a0) * i / ns, b.W, 'side']; i -= ns; if (i <= nc) { const t = i / nc * PI / 2; return [b.a1 + b.ra * Math.sin(t), b.W - b.rc * (1 - Math.cos(t)), 'nose']; } i -= nc; const c = (b.W - b.rc) * (1 - i / nf); return [b.F - b.bow * (c / (b.W - b.rc)) ** 2, c, 'front']; };
  const N = nr + nq + ns + nc + nf; for (let i = 0; i <= N; i++) us.push([i, 1]); for (let i = N - 1; i > 0; i--) us.push([i, -1]); const M = us.length;
  const G = ys.map((y) => { const b = at(y); return us.map(([i, e]) => { const [a, c, kind] = half(b, i); return { a, y, c: c * e, kind }; }); }); yield;
  const minus = (p, q) => [p.a - q.a, p.y - q.y, p.c - q.c]; for (let j = 0; j < ys.length; j++) { for (let i = 0; i < M; i++) { const v = G[j][i]; const u = minus(G[j][(i + 1) % M], G[j][(i + M - 1) % M]); const w = minus(G[Math.min(ys.length - 1, j + 1)][i], G[Math.max(0, j - 1)][i]); const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const k = Math.hypot(...n) || 1; v.n = n.map((q) => q / k); v.d = holes(v); v.sh = shade(v); } if (j % 12 === 11) yield; }
  // The way out is wherever it isn't toward the middle.
  const S = 1.2; const emit = (l) => { const V = l.map((v) => ({ p: F.P(v.a + v.n[0] * off, v.y + v.n[1] * off, v.c + v.n[2] * off), n: F.N(v.n), u: [(v.flat ? v.c : v.a) / S, v.y / S], s: v.sh })); for (let i = 1; i + 1 < V.length; i++) F.m.tri(mat, V[0].p, V[i].p, V[i + 1].p, V[0].u, V[i].u, V[i + 1].u, [V[0].s, V[i].s, V[i + 1].s], [V[0].n, V[i].n, V[i + 1].n]); };
  const mix = (p, q) => { const t = p.d / (p.d - q.d); const f = (x, y) => x + (y - x) * t; return { a: f(p.a, q.a), y: f(p.y, q.y), c: f(p.c, q.c), n: p.n.map((x, i) => f(x, q.n[i])), sh: f(p.sh, q.sh), d: 0 }; };
  for (let j = 0; j + 1 < ys.length; j++) { for (let i = 0; i < M; i++) { const k = (i + 1) % M; const l = [G[j][i], G[j][k], G[j + 1][k], G[j + 1][i]]; const flat = Math.abs(l[0].n[0]) > 0.7; for (const v of l) v.flat = flat; if (l.every((v) => v.d <= 0)) continue; if (l.every((v) => v.d >= 0)) { emit(l); continue; } const o = []; for (let q = 0; q < 4; q++) { const [p, r] = [l[q], l[(q + 1) % 4]]; if (p.d >= 0) o.push(p); if ((p.d > 0 && r.d < 0) || (p.d < 0 && r.d > 0)) o.push({ ...mix(p, r), flat }); } if (o.length > 2) emit(o); } if (j % 5 === 4) yield; }
  if (crown != null) { const top = G[ys.length - 1]; const c = { a: (top[0].a + top[N].a) / 2, y: crown, c: 0, n: [0, 1, 0], sh: shade({ a: 0, y: crown, c: 0 }) }; for (let i = 0; i < M; i++) emit([c, top[i], top[(i + 1) % M]]); }
}

// ───────────────────────── what's on the outside ─────────────────────────
const frame = (m) => { const F = K.on(m, 0, 0, 0, PI / 2); F.N = ([a, y, c]) => [c * 2, y * 2, -a * 2]; return F; }; // twice as long: it's smooth, so nothing gets drawn around it (gl.js)
const SIDES = [-1, 1]; const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const YS = [0.19, 0.225, 0.28, 0.35, 0.42, 0.49, 0.55, 0.6, 0.64, 0.69, 0.75, 0.8, 0.845, 0.87, 0.888, 0.905, 0.93, 0.96, 0.99, 1.025, 1.07, 1.15, 1.25, 1.35, 1.45, 1.55, 1.62, 1.665, 1.71, 1.745, 1.775, 1.8, 1.82, 1.838, 1.853, 1.866];
const onDoor = (v, e) => (v.kind === 'side' || v.kind === 'nose') && v.c * e > 0; const paintwork = (v) => 1.32 * dirt(v.a, v.y, v.c);
function* shell(F, e) {
  const holes = (v) => Math.min(onDoor(v, e) ? within(v.a, v.y) : 9, v.kind === 'side' ? Math.min(arch(v.a, v.y), ...CUT.side.map((f) => f(v.a, v.y))) : v.kind === 'front' || v.kind === 'nose' ? Math.min(CUT.lamp(Math.abs(v.c), v.y), ...CUT.front.map((f) => f(v.c, v.y)), v.kind === 'nose' ? arch(v.a, v.y) : 9) : v.kind === 'back' ? CUT.back[0](v.c, v.y) : 9);
  yield* skin(F, 'enamel', { ys: YS, n: [5, 3, 34, 5, 6], holes, shade: paintwork, crown: 1.872 }); reveal(F, 'dark', side(e), DOOR, 0.05, 0.9);
}
const gap = (F, U, l, o) => line(F, 'black', U, l, 0.0085, { sh: 1, ...o }); const pane = (F, U, w) => { bead(F, 'dark', U, shut(w), 0.0125, { sh: 1.5, step: 0.12 }); reveal(F, 'dark', U, w, 0.05, 1); };
const handle = (F, U, a) => { plate(F, 'black', U, rect(a, 0.885, 0.142, 0.062, 0.02), 0.0025, { inset: 0.001 }); plate(F, 'dark', U, rect(a, 0.892, 0.122, 0.03, 0.012), 0.02, { sh: 4.6, edge: 2.6 }); };
// What there is on a front door: the gap around it, its window, a handle, a lock, and a mirror on an arm.
function onFront(F, e) {
  const U = side(e); gap(F, U, shut(DOOR)); pane(F, U, WINDOWS[0]); handle(F, U, 0.16); turned(F, 'gray', 0.262, 0.885, e * (sideC(0.262, 0.885) - 0.002), [[0, 0.013], [0.005 * e, 0.012], [0.006 * e, 0.0]], { axis: 'c', seg: 10, sh: 1.6 });
  F.limb('dark', [1.03, 1.075, e * 0.715], [1.035, 1.09, e * 0.83], 0.014, 0.012, { n: 6, sh: 3 }); F.pad('dark', 1.045, 1.155, e * 0.835, 0.075, 0.215, 0.125, { r: 0.028, sh: 3.4 }); F.quad('gray', [1.0065, 1.06, e * 0.782], [1.0065, 1.06, e * 0.888], [1.0065, 1.25, e * 0.888], [1.0065, 1.25, e * 0.782], { sh: 0.35 });
}
// The door that's a piece of its own: the outside of it, and the panel on the inside, with a handle to pull it shut, a crank for the window, and a pocket with nothing in it.
function* leaf(F, e) { const U = side(e); yield* skin(F, 'enamel', { ys: YS, n: [5, 3, 34, 5, 6], holes: (v) => (onDoor(v, e) ? Math.min(-within(v.a, v.y), CUT.side[0](v.a, v.y), arch(v.a, v.y)) : -9), shade: paintwork }); reveal(F, 'enamel', U, DOOR, 0.05, 0.8); onFront(F, e); }
function* panel(F, e) {
  const big = hole(grow(WINDOWS[0], 0.012)); yield* skin(F, 'gray', { ys: [0.24, 0.3, 0.42, 0.56, 0.7, 0.84, 0.96, 1.03, 1.15, 1.4, 1.6, 1.68, 1.74], n: [3, 1, 17, 2, 4], off: -0.05, holes: (v) => (onDoor(v, e) ? Math.min(-within(v.a, v.y), big(v.a, v.y)) : -9), shade: (v) => (v.y < 0.52 ? 0.3 : 0.62) });
  const U = side(e); const at2 = (a, y, d) => U(a, y, -0.05 - d); F.limb('gray', at2(0.3, 0.86, 0.035), at2(0.62, 0.9, 0.035), 0.016, 0.016, { n: 6, sh: 0.4 }); for (const [a, y] of [[0.3, 0.86], [0.62, 0.9]]) F.limb('gray', at2(a, y, 0), at2(a, y, 0.035), 0.014, 0.016, { n: 6, sh: 0.4 }); F.limb('gray', at2(0.8, 0.72, 0.02), at2(0.7, 0.64, 0.03), 0.008, 0.007, { n: 5, sh: 0.9 }); F.limb('gray', at2(0.7, 0.64, 0.02), at2(0.7, 0.64, 0.06), 0.012, 0.012, { n: 6, sh: 0.3 }); const q = (a0, a1, y0, y1, d, sh) => F.quad('gray', at2(a0, y0, d), at2(a1, y0, d), at2(a1, y1, d), at2(a0, y1, d), { sh }); q(0.16, 0.72, 0.34, 0.47, 0.04, 0.55); q(0.16, 0.72, 0.47, 0.471, 0.04, 0.9); F.quad('gray', at2(0.16, 0.47, 0), at2(0.72, 0.47, 0), at2(0.72, 0.47, 0.04), at2(0.16, 0.47, 0.04), { sh: 0.05 });
}
// The rest of the sides. open: the side that has the door that's a piece of its own.
function* flanks(F, open) {
  for (const e of SIDES) {
    const U = side(e); if (e !== open) onFront(F, e); gap(F, U, [[0.032, 0.29], [0.012, 0.262], [-0.8, 0.262], [-0.88, 0.32], [-0.915, 0.43], [-0.915, 1.735]]); gap(F, U, [[-1.56, 1.735], [0.665, 1.735]], { step: 0.09 }); if (e === open) gap(F, U, [[0.026, 0.29], [0.026, 1.735]]);
    for (const w of WINDOWS.slice(1)) pane(F, U, w); handle(F, U, -0.115);
    line(F, 'black', U, [[-0.91, 0.917], [-1.585, 0.917]], 0.026, { sh: 1 }); bead(F, 'gray', U, [[-0.91, 0.9], [-1.585, 0.9]], 0.005, { sh: 1.5, step: 0.12 }); yield; // what the sliding one runs along
    if (e < 0) { gap(F, U, shut(rect(-1.4, 0.775, 0.175, 0.165, 0.03))); plate(F, 'dark', U, rect(-1.32, 0.775, 0.018, 0.04, 0.006), 0.004, { sh: 3 }); } // where the gas goes in
    plate(F, 'gray', U, rect(1.335, 0.8, 0.075, 0.036, 0.012), 0.013, { sh: 1.4, edge: 0.8 });
    for (const q of [CAR.front, CAR.back]) { const l = Array.from({ length: 19 }, (_, i) => { const t = -0.22 + i / 18 * (PI + 0.44); return [q + ARCH * Math.cos(t), CAR.r + ARCH * Math.sin(t)]; }); const ok = l.filter(([, y]) => y > 0.2); bead(F, 'enamel', U, ok, 0.011, { sh: 0.62, step: 1 }); for (let i = 1; i < ok.length; i++) { const [p, r] = [U(...ok[i - 1], -0.004), U(...ok[i], -0.004)]; F.quad('dark', p, r, [r[0], r[1], e * 0.44], [p[0], p[1], e * 0.44], { sh: [1.1, 1.1, 0.2, 0.2] }); } F.face('black', ok.map(([a, y]) => [a, y, e * 0.44]), 1); } yield;
    // The gutter, and the foot of the windshield's post.
    F.cord('gray', fine([[-1.5, 1.748], [0.72, 1.748]], 0.2).map(([a, y]) => U(a, y, 0.009)), 0.0085, { sh: 0.95 }); F.cord('dark', steps(1.02, 1.71, 8).map((y) => { const b = at(y); return U(b.a1 + b.ra * 0.42, y, 0.002); }), 0.007, { sh: 2 }); yield;
  }
}
function* ends(F) {
  // The front: rubber around the glass, what the rain runs into below it, and the wipers.
  bead(F, 'dark', front, shut(SCREEN), 0.014, { sh: 1.5, step: 0.1 }); reveal(F, 'dark', front, SCREEN, 0.045, 1); line(F, 'dark', front, [[-0.6, 1.012], [0.6, 1.012]], 0.045, { sh: 1.2, step: 0.12 }); for (const c of steps(-0.54, 0.54, 22)) line(F, 'black', front, [[c, 0.998], [c, 1.026]], 0.016, { sh: 1, off: 0.003, whole: true });
  for (const [c0, to] of [[0.42, -0.02], [-0.12, -0.55]]) { const p = front(c0, 1.02, 0.018); const q = front(to, 1.098, 0.018); turned(F, 'dark', p[0] - 0.02, p[1], p[2], [[0, 0.017], [0.024, 0.015], [0.028, 0]], { seg: 8, sh: 4 }); F.limb('dark', p, q, 0.007, 0.005, { n: 5, sh: 3 }); const l = steps(-0.27, 0.27, 8).map((d) => front(to + 0.05 + d * 0.98, 1.088 + d * -0.05 + 0.006, 0.0085)); F.cord('dark', l, 0.0055, { sh: 3 }); }
  line(F, 'black', front, [[-0.655, 0.835], [-0.64, 0.886], [-0.5, 0.9], [0.5, 0.9], [0.64, 0.886], [0.655, 0.835]], 0.008, { sh: 1 }); line(F, 'black', front, [[-0.7, 0.487], [0.7, 0.487]], 0.009, { sh: 1 }); yield;
  // The grille, with nothing on it that says who made it.
  { reveal(F, 'dark', front, GRILLE, 0.05, 1.2); const b = grow(GRILLE, 0.004); F.face('black', b.map(([c, y]) => front(c, y, -0.05)), 1); for (const y of [0.674, 0.7, 0.726]) { const l = fine([[-0.302, y], [0.302, y]], 0.1).map(([c, v]) => front(c, v, -0.012)); F.cord('gray', l, 0.0065, { sh: 1.15 }); } for (const c of [-0.2, 0.2]) line(F, 'gray', front, [[c, 0.657], [c, 0.743]], 0.008, { sh: 0.7, off: -0.02 }); bead(F, 'gray', front, shut(GRILLE), 0.007, { sh: 1.35, step: 0.1 }); plate(F, 'gray', front, ring(14, (t) => [0.034 * Math.cos(t), 0.7 + 0.034 * Math.sin(t)]), 0.012, { sh: 1.9, edge: 1 }); }
  // The headlamps: a hole, a bowl that throws the light forward, a bulb, and the blinker next to it.
  for (const e of SIDES) {
    const l = e > 0 ? LAMP : LEFT; const c = e * 0.478; reveal(F, 'gray', front, l, 0.075, 0.55); const b = grow(l, 0.004); F.face('gray', b.map(([q, y]) => { const p = front(q, y, 0); return [Math.min(p[0], 1.62) - 0.075, y, p[2]]; }), 0.3); bead(F, 'gray', front, shut(l), 0.0075, { sh: 1.5, step: 0.1 });
    turned(F, 'white', 1.548, 0.7, c, [[0, 0.014], [0.006, 0.034], [0.024, 0.058], [0.052, 0.075], [0.07, 0.08], [0.073, 0.084], [0.066, 0.087]], { seg: 20, sh: [0.35, 0.55, 0.4, 0.62, 0.8, 0.95, 0.5] }); turned(F, 'gray', 1.55, 0.7, c, [[0, 0.013], [0.03, 0.013], [0.036, 0.009], [0.038, 0]], { seg: 8, sh: 2.1 });
    const amber = rect(e * 0.606, 0.7, 0.05, 0.146, 0.016); plate(F, 'white', (u, y, o = 0) => { const p = front(u, y, 0); return [p[0] - 0.02 + o, p[1], p[2]]; }, amber, 0.008, { sh: 0.32, edge: 0.2 });
  } yield;
  // The bumpers. They're made of plastic that's gone gray. l: the outline that it's on, from one wheel around to the other.
  const band = (l, prof, sh) => F.loft('gray', l.map(([a, c], i) => { const [p, q] = [l[Math.max(0, i - 1)], l[Math.min(l.length - 1, i + 1)]]; const k = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const n = [(q[1] - p[1]) / k, -(q[0] - p[0]) / k]; const s = Math.sign(n[0] * a + n[1] * c) || 1; return prof.map(([y, o]) => [a + n[0] * o * s, y, c + n[1] * o * s]); }), { sh, ends: '01' });
  const nose = (() => { const b = at(0.4); const r = [[1.512, sideC(1.512, 0.4)], ...steps(0.35, 1, 5).map((t) => [b.a1 + b.ra * Math.sin(t * PI / 2), b.W - b.rc * (1 - Math.cos(t * PI / 2))]).filter(([a]) => a > 1.516), ...steps(0.44, 0, 4).map((c) => [frontA(c, 0.4), c])]; return [...r, ...r.slice(0, -1).reverse().map(([a, c]) => [a, -c])]; })(); const tail = (() => { const b = at(0.4); const r = [[-1.592, b.W], ...steps(0.15, 1, 4).map((t) => [b.a0 - b.rr * Math.sin(t * PI / 2), b.W - b.rr * (1 - Math.cos(t * PI / 2))]), ...steps(0.5, 0, 3).map((c) => [backA(c, 0.4), c])]; return [...r, ...r.slice(0, -1).reverse().map(([a, c]) => [a, -c])]; })();
  const bow = (o) => (u, y, off = 0) => { const p = front(u, 0.4, 0); return [p[0] + o + off, y, p[2]]; }; const stern = (o) => (u, y, off = 0) => { const p = back(u, 0.4, 0); return [p[0] - o - off, y, p[2]]; };
  band(nose, [[0.2, -0.03], [0.205, 0.016], [0.225, 0.034], [0.3, 0.043], [0.42, 0.045], [0.452, 0.036], [0.466, 0.012], [0.47, -0.03]], 0.72); band(tail, [[0.235, -0.03], [0.24, 0.02], [0.26, 0.036], [0.34, 0.043], [0.44, 0.045], [0.462, 0.036], [0.472, 0.01], [0.474, -0.03]], 0.72); yield;
  plate(F, 'black', bow(0.043), MOUTH, 0.0015, { inset: 0.001 }); for (const y of [0.273, 0.297]) F.cord('gray', steps(-0.4, 0.4, 8).map((c) => bow(0.045)(c, y)), 0.005, { sh: 0.8 }); for (const e of SIDES) { plate(F, 'dark', bow(0.042), rect(e * 0.53, 0.345, 0.115, 0.075, 0.02), 0.006, { sh: 2.2, edge: 1 }); turned(F, 'dark', 1.67, 0.345, e * 0.53, [[0.012, 0.028], [0.016, 0.02], [0.016, 0]], { seg: 10, sh: 4 }); }
  F.cord('gray', [[1.63, 0.235, -0.33], [1.7, 0.222, -0.33], [1.728, 0.2, -0.34], [1.7, 0.178, -0.35], [1.63, 0.172, -0.35]], 0.008, { sh: 0.9 }); // something to tow it by
  // The plates. There's a row of bars on them where the number would be.
  const plates = (U, y0) => { plate(F, 'white', U, rect(0, y0, 0.33, 0.165, 0.012, 2), 0.008, { sh: 0.62, edge: 0.4, inset: 0.003 }); const bar = (c, y, w, h) => F.quad('black', U(c - w / 2, y - h / 2, 0.0105), U(c + w / 2, y - h / 2, 0.0105), U(c + w / 2, y + h / 2, 0.0105), U(c - w / 2, y + h / 2, 0.0105), { sh: 1 }); for (const [c, w] of [[-0.058, 0.034], [-0.012, 0.034], [0.036, 0.026], [0.068, 0.014]]) bar(c, y0 + 0.052, w, 0.026); bar(-0.132, y0 - 0.022, 0.018, 0.03); for (const [c, w] of [[-0.082, 0.03], [-0.03, 0.03], [0.034, 0.03], [0.086, 0.03]]) bar(c, y0 - 0.02, w, 0.078); bar(0.003, y0 - 0.02, 0.016, 0.012); for (const c of [-0.105, 0.105]) turned(F, 'gray', U(c, y0 + 0.066, 0.008)[0], y0 + 0.066, U(c, y0)[2], [[-0.003, 0.007], [0.003, 0.006], [0.004, 0]], { seg: 6, sh: 0.8 }); };
  plates(bow(0.05), 0.385); plates((c, y, o = 0) => { const p = back(c, y, 0); return [p[0] - 0.008 - o, p[1], p[2]]; }, 0.61); yield;
  // The back: a door that goes up, with a window in it.
  line(F, 'black', back, shut(round([[-0.652, 0.495], [0.652, 0.495], [0.615, 1.722], [-0.615, 1.722]], 0.05)), 0.009, { sh: 1 }); bead(F, 'dark', back, shut(HATCH), 0.0135, { sh: 1.5, step: 0.1 }); reveal(F, 'dark', back, HATCH, 0.045, 1); plate(F, 'gray', back, rect(0, 0.735, 0.56, 0.055, 0.016), 0.026, { sh: 0.75, edge: 0.4 }); F.box('dark', -1.715, 0.735, 0.16, 0.012, 0.03, 0.12, { sh: 3, faces: 'nsewtb' });
  { const p = back(0, 0.985, 0.012); turned(F, 'dark', p[0], p[1], p[2], [[0.014, 0.024], [-0.008, 0.022], [-0.014, 0]], { seg: 10, sh: 3 }); F.limb('dark', back(0, 0.985, 0.024), back(0.2, 1.1, 0.024), 0.007, 0.005, { n: 5, sh: 3 }); F.cord('dark', steps(-0.17, 0.2, 5).map((d) => back(0.17 + d, 1.095 - d * 0.03, 0.013)), 0.0055, { sh: 3 }); }
  for (const e of SIDES) { const l = rect(e * 0.642, 0.745, 0.104, 0.4, 0.022); plate(F, 'dark', back, l, 0.012, { sh: 1.6, inset: 0.004 }); for (const [y, h] of [[0.866, 0.13], [0.735, 0.105], [0.618, 0.1]]) plate(F, 'white', back, rect(e * 0.642, y, 0.084, h, 0.014), 0.024, { sh: y > 0.8 ? 0.28 : 0.4, edge: 0.2, from: 0.008 }); for (const y of [0.835, 0.866, 0.897]) line(F, 'dark', back, [[e * 0.642 - 0.036, y], [e * 0.642 + 0.036, y]], 0.005, { sh: 2, off: 0.0255, whole: true }); F.box('dark', -1.725, 0.33, e * 0.5, 0.012, 0.045, 0.11, { sh: 2.6, faces: 'nsewtb' }); }
  { const p = [-1.63, 1.78, -0.5]; F.limb('dark', p, [-1.76, 1.8, -0.5], 0.008, 0.008, { n: 5, sh: 3 }); turned(F, 'dark', -1.775, 1.79, -0.5, [[-0.015, 0.05], [0, 0.066], [0.02, 0.06], [0.04, 0.02]], { seg: 12, sh: 3 }); turned(F, 'gray', -1.79, 1.79, -0.5, [[0, 0.048], [-0.003, 0]], { seg: 12, sh: 0.5 }); } yield; // a small round mirror, for backing up
  // Underneath: the floor, what the wheels hang on, the exhaust, and flaps so that it doesn't throw mud.
  F.box('dark', -0.2, 0.31, 0, 2.9, 0.05, 1.3, { sh: 0.8, faces: 'nsewb' }); for (const e of SIDES) { F.box('dark', -0.1, 0.265, e * 0.36, 2.7, 0.06, 0.05, { sh: 2, faces: 'nsb' }); for (const a of [CAR.front, CAR.back]) F.quad('dark', [a - ARCH - 0.02, 0.4, e * 0.55], [a - ARCH - 0.02, 0.4, e * 0.715], [a - ARCH - 0.035, 0.125, e * 0.715], [a - ARCH - 0.035, 0.125, e * 0.55], { sh: 2.4 }); F.cord('dark', steps(-1.7, -0.8, 4).map((a) => [a, 0.29 - 0.05 * Math.sin((a + 1.7) / 0.9 * PI), e * 0.46]), 0.018, { sh: 2 }); }
  F.limb('dark', [CAR.back, CAR.r, -0.55], [CAR.back, CAR.r, 0.55], 0.034, 0.034, { n: 7, sh: 2.4 }); F.pad('dark', CAR.back, CAR.r, 0.05, 0.2, 0.2, 0.18, { r: 0.08, sh: 2.4 }); F.limb('dark', [CAR.front, 0.21, -0.52], [CAR.front, 0.21, 0.52], 0.022, 0.022, { n: 6, sh: 2 }); F.box('dark', -0.25, 0.25, -0.24, 0.62, 0.15, 0.32, { sh: 2, faces: 'nsewb' }); turned(F, 'gray', -1.45, 0.235, -0.36, [[-0.18, 0.02], [-0.17, 0.06], [0.2, 0.06], [0.21, 0.02]], { seg: 10, sh: 0.6, ends: '01' }); turned(F, 'gray', -1.62, 0.232, -0.36, [[0.02, 0.018], [-0.125, 0.018], [-0.125, 0.0145], [-0.06, 0.0145]], { seg: 10, sh: [0.8, 1, 0.8, 0.05] });
  F.cord('gray', [[0.79, 1.765, -0.6], [0.77, 1.785, -0.605]], 0.011, { sh: 1 }); F.cord('gray', steps(0, 1, 5).map((t) => [0.77 - 0.34 * t, 1.785 + 0.74 * t, -0.605 - 0.01 * t * t]), 0.0035, { sh: 1.4, n: 4 }); // for the radio
}

// ───────────────────────── the loudspeakers ─────────────────────────
// A horn that's folded up inside of itself: a bell, with the end of a second one in the middle of it, and the driver on the back.
function horn(F, a, y, c, yaw) {
  const Q = F.sub(a, y, c, yaw); turned(Q, 'gray', 0, 0, 0, [[-0.04, 0.036], [-0.02, 0.045], [0.04, 0.05], [0.11, 0.069], [0.17, 0.1], [0.215, 0.135], [0.246, 0.166], [0.255, 0.169], [0.256, 0.16]], { seg: 18, sh: [0.8, 0.9, 0.95, 1.05, 1.15, 1.25, 1.5, 1.8, 1.4] });
  turned(Q, 'gray', 0, 0, 0, [[0.256, 0.16], [0.22, 0.133], [0.18, 0.102], [0.13, 0.076], [0.085, 0.03]], { seg: 18, sh: [1.15, 0.8, 0.42, 0.14, 0.01] }); turned(Q, 'gray', 0, 0, 0, [[0.09, 0.05], [0.15, 0.052], [0.19, 0.056], [0.207, 0.046], [0.213, 0]], { seg: 12, sh: [0.05, 0.3, 0.85, 1.25, 1.4] });
  turned(Q, 'dark', 0, 0, 0, [[-0.036, 0.04], [-0.04, 0.058], [-0.066, 0.06], [-0.069, 0.054], [-0.078, 0.054], [-0.081, 0.06], [-0.108, 0.058], [-0.116, 0.05], [-0.142, 0.036], [-0.142, 0]], { seg: 12, sh: 4.2 }); Q.limb('dark', [-0.08, -0.055, 0], [-0.08, -0.085, 0], 0.011, 0.009, { n: 6, sh: 3 });
  // A piece of iron that's bent into a U, that it can be tilted in.
  for (const e of SIDES) { Q.box('gray', 0.035, -0.092, e * 0.078, 0.036, 0.186, 0.005, { sh: 0.95, faces: 'nsewtb' }); turned(Q, 'dark', 0.035, 0, e * 0.08, [[0, 0.017], [e * 0.018, 0.016], [e * 0.022, 0]], { axis: 'c', seg: 8, sh: 3.5 }); Q.limb('gray', [0.035, 0, e * 0.045], [0.035, 0, e * 0.078], 0.007, 0.007, { n: 5, sh: 0.9 }); } Q.box('gray', 0.035, -0.187, 0, 0.036, 0.006, 0.16, { sh: 1, faces: 'nsewtb' });
  return Q.P(-0.08, -0.085, 0);
}
function* rack(F) {
  const y = 1.94; const rail = (a, c) => [a, y, c]; for (const e of SIDES) { F.limb('gray', rail(0.6, e * 0.55), rail(-1.36, e * 0.55), 0.0145, 0.0145, { n: 7, sh: 1.15 }); for (const a of [0.42, -0.38, -1.18]) { F.limb('gray', [a, y, e * 0.55], [a, 1.775, e * 0.668], 0.01, 0.01, { n: 5, sh: 0.9 }); const p = side(e)(a, 1.748, 0.014); F.box('gray', a, 1.762, p[2], 0.06, 0.045, 0.024, { sh: 0.8, faces: 'nsewtb' }); turned(F, 'dark', a, 1.768, p[2] + e * 0.01, [[0, 0.01], [e * 0.01, 0.009], [e * 0.011, 0]], { axis: 'c', seg: 6, sh: 4 }); } }
  for (const a of [0.42, 0.02, -0.38, -0.78, -1.18]) F.limb('gray', [a, y + 0.024, -0.57], [a, y + 0.024, 0.57], 0.012, 0.012, { n: 6, sh: 1.05 }); yield;
  const top = y + 0.036; const Y = top + 0.19; const ends = []; for (const [a, c, r] of [[0.385, 0.29, -0.16], [0.385, -0.29, 0.16], [-1.145, 0.29, PI + 0.2], [-1.145, -0.29, PI - 0.2]]) { ends.push(horn(F, a, Y, c, r)); yield; }
  // Every one of them's got a cable. They all go into a box in the middle, and one goes from there down to the driver's door and in past the rubber.
  const box = [-0.38, top + 0.03, 0.12]; F.box('gray', box[0], box[1], box[2], 0.16, 0.07, 0.12, { sh: 0.8 }); F.box('gray', box[0], box[1] + 0.036, box[2], 0.13, 0.004, 0.09, { sh: 1.1 }); const inv = (p) => [-p[2], p[1], p[0]];
  ends.map(inv).forEach((p, i) => { const s = p[0] > box[0] ? 1 : -1; F.cord('dark', [p, [p[0] - s * 0.03, p[1] - 0.06, p[2]], [p[0] - s * 0.12, top - 0.004, p[2] * 0.9], [(p[0] + box[0]) / 2, top - 0.012 - 0.008 * (i % 2), p[2] * 0.55 + box[2] * 0.45], [box[0] + s * 0.1, top + 0.016, box[2] + (i % 2 ? -0.03 : 0.03)], [box[0] + s * 0.078, top + 0.02, box[2] + (i % 2 ? -0.03 : 0.03)]], 0.0055, { sh: 3, n: 4 }); });
  const U = side(1); F.cord('dark', [[box[0] + 0.02, box[1] - 0.02, box[2] + 0.06], [box[0] + 0.08, top - 0.006, 0.3], [-0.05, top - 0.004, 0.48], [0.1, y - 0.03, 0.585], U(0.2, 1.8, 0.012), U(0.235, 1.765, 0.02), U(0.245, 1.742, 0.02), U(0.25, 1.728, 0.004), U(0.252, 1.722, -0.02)], 0.007, { sh: 3.4 }); for (const a of [-0.2, 0.02]) F.box('black', a + 0.01, top - 0.006, 0.38 + (a + 0.2) * 0.45, 0.02, 0.026, 0.03);
}

// ───────────────────────── its wheels ─────────────────────────
// It lies along c, with the outside of it toward +c. There are holes in the hubcap, so you can tell how fast it's turning.
function wheel(F) {
  const R = CAR.r; const seg = 26; const tire = [[-0.05, 0.172], [-0.066, 0.19], [-0.0725, 0.222], [-0.068, 0.25], [-0.054, 0.268], [-0.029, R], [-0.0275, R - 0.006], [-0.0215, R - 0.006], [-0.02, R], [0.02, R], [0.0215, R - 0.006], [0.0275, R - 0.006], [0.029, R], [0.054, 0.268], [0.068, 0.25], [0.0725, 0.222], [0.066, 0.19], [0.05, 0.172]]; turned(F, 'dark', 0, 0, 0, tire, { axis: 'c', seg, sh: tire.map(([, r], i) => (i > 5 && i < 12 && r < R ? 0.8 : r > 0.262 ? 3.2 : r > 0.24 ? 3.6 : 4.2)) });
  for (let i = 0; i < seg; i++) { const t = i / seg * TAU; for (const e of SIDES) { const p = (r, c, d) => [r * Math.cos(t + d), r * Math.sin(t + d), e * c]; F.quad('black', p(R + 0.0006, 0.032, -0.012), p(R + 0.0006, 0.032, 0.012), p(0.2555, 0.0672, 0.012), p(0.2555, 0.0672, -0.012), { sh: 1 }); } } // the tread, where it comes over the edge
  turned(F, 'dark', 0, 0, 0, [[0.0728, 0.2115], [0.0746, 0.2095], [0.0728, 0.2075]], { axis: 'c', seg, sh: 6 });
  turned(F, 'gray', 0, 0, 0, [[0.05, 0.172], [0.064, 0.175], [0.062, 0.164], [0.034, 0.158], [0.02, 0.15], [0.022, 0.138], [0.036, 0.118], [0.045, 0.094], [0.047, 0.066], [0.066, 0.054], [0.077, 0]], { axis: 'c', seg: 22, sh: [0.6, 1.5, 1.2, 0.55, 0.35, 0.45, 0.8, 1.05, 0.7, 1.25, 1.6] });
  for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8 * TAU; const l = ring(10, (q) => { const [u, v] = [0.021 * Math.cos(q), 0.0125 * Math.sin(q)]; const r = 0.129 + v; const c = 0.0262 + (0.142 - r) * 0.66 + 0.0035; return [r * Math.cos(t) - u * Math.sin(t), r * Math.sin(t) + u * Math.cos(t), c]; }); F.face('black', l, 1); }
  for (let i = 0; i < 4; i++) { const t = i / 4 * TAU + 0.3; turned(F, 'gray', 0.082 * Math.cos(t), 0.082 * Math.sin(t), 0.045, [[0, 0.0125], [0.012, 0.012], [0.015, 0.008], [0.016, 0]], { axis: 'c', seg: 6, sh: 1.5 }); } F.limb('dark', [0.146, 0.02, 0.03], [0.151, 0.02, 0.058], 0.005, 0.004, { n: 5, sh: 4 }); turned(F, 'dark', 0, 0, -0.03, [[0, 0.16], [0.001, 0]], { axis: 'c', seg: 14, sh: 1 });
}

// ───────────────────────── the inside ─────────────────────────
// All the light that there is in there comes from the dials and from the thing that the microphone's plugged into, so it's painted on, and none of the lamps outside get to it.
const REF = { enamel: 0.42, gray: 0.45, dark: 0.03, white: 1, cloth: 0.6, black: 0 };
// With the door open there's a lamp on in the ceiling. Without it there's next to nothing to see through the glass.
// On `low` the lamp also shines on what's painted, and on the others it doesn't (gl.js), so there it's got to be brighter from the start.
const DOME = (b) => [{ a: 0.28, y: 1.74, c: 0, i: 0.5 * b, k: 1.5 }];
function painted(m, L = [], amb = 0.02, dials = 0.02) {
  const o = K.raw(); const to = o.list('lum'); for (const [mat, l] of m.parts) { if (mat === 'lum') { for (let i = 0; i < l.length; i++) to.push(i % 9 === 8 ? l[i] * dials : l[i]); continue; } const q = REF[mat] ?? 0.4; for (let i = 0; i < l.length; i += 9) { const [x, y, z] = [l[i], l[i + 1], l[i + 2]]; const k = 1 / (Math.hypot(l[i + 3], l[i + 4], l[i + 5]) || 1); let s = amb * (0.65 + 0.35 * l[i + 4] * k); for (const g of L) { const [dx, dy, dz] = [g.c - x, g.y - y, -g.a - z]; const r2 = dx * dx + dy * dy + dz * dz; s += g.i * (0.2 + 0.8 * Math.abs(dx * l[i + 3] + dy * l[i + 4] + dz * l[i + 5]) * k / Math.sqrt(r2 + 1e-6)) / (1 + g.k * r2); } to.push(x, y, z, l[i + 3], l[i + 4], l[i + 5], 0, 0, Math.min(1, l[i + 8] * q * s)); } } return o;
}

function* inside(F, e0) {
  const ys = [0.42, 0.7, 0.96, 1.03, 1.15, 1.4, 1.6, 1.66, 1.72, 1.78, 1.82, 1.85]; const big = { side: WINDOWS.map((w) => hole(grow(w, 0.01))), front: hole(grow(SCREEN, 0.012)), back: hole(grow(HATCH, 0.012)) };
  yield* skin(F, 'gray', { ys, n: [3, 1, 17, 2, 4], off: -0.045, holes: (v) => (onDoor(v, e0) && within(v.a, v.y) < 0.02 ? within(v.a, v.y) - 0.02 : v.kind === 'side' ? Math.min(...big.side.map((f) => f(v.a, v.y))) : v.kind === 'front' || v.kind === 'nose' ? big.front(v.c, v.y) : v.kind === 'back' ? big.back(v.c, v.y) : 9), shade: (v) => (v.y > 1.7 ? 0.32 : 0.2), crown: 1.85 });
  F.box('gray', -0.8, 0.6, 0, 1.62, 0.04, 1.36, { sh: 0.4 }); F.box('gray', 0.55, 0.45, 0, 1.1, 0.04, 1.36, { sh: 0.3 }); F.box('gray', 0.02, 0.52, 0, 0.04, 0.2, 1.36, { sh: 0.4 });
  // The dashboard, with a hood over the dials, and vents, and a radio.
  F.loft('gray', [-0.67, -0.2, 0.2, 0.67].map((c) => [[1.36, 0.99], [1.2, 1.022], [1.05, 1.032], [0.985, 1.022], [0.962, 0.99], [0.97, 0.9], [1.0, 0.8], [1.035, 0.7], [1.05, 0.55], [1.36, 0.55]].map(([a, y]) => [a - (Math.abs(c) < 0.3 ? 0.012 : 0), y, c])), { sh: 0.62, ends: '01' }); F.pad('gray', 1.03, 1.065, 0.35, 0.2, 0.1, 0.35, { r: 0.035, sh: 0.55 }); yield;
  const w = (y, c, ww, h, sh, a = 0.946) => F.box('lum', a, y, c, 0.003, h, ww, { sh, faces: 'w' }); w(1.062, 0.35, 0.29, 0.066, 0.015, 0.928); for (const c of [0.285, 0.415]) { F.cord('lum', ring(14, (t) => [0.925, 1.06 + 0.028 * Math.sin(t), c + 0.028 * Math.cos(t)]).concat([[0.925, 1.06, c + 0.028]]), 0.0022, { sh: 0.8, n: 3 }); for (let i = 0; i < 9; i++) { const t = -0.6 + i / 8 * (PI + 1.2); const p = (r, d) => [0.925, 1.06 + r * Math.sin(t + d), c + r * Math.cos(t + d)]; F.quad('lum', p(0.017, 0.06), p(0.017, -0.06), p(0.024, -0.05), p(0.024, 0.05), { sh: 0.7 }); } F.limb('lum', [0.924, 1.06, c], [0.924, 1.049, c - 0.02], 0.0016, 0.001, { n: 3, sh: 0.95 }); } w(1.06, 0.35, 0.014, 0.03, 0.4, 0.925);
  w(0.955, -0.02, 0.18, 0.05, 0.02); w(0.965, -0.045, 0.075, 0.018, 0.5, 0.942); for (const c of [-0.6, -0.44, 0.12, 0.61]) { w(0.965, c, 0.11, 0.055, 0.004); for (const y of [0.95, 0.965, 0.98]) w(y, c, 0.1, 0.004, 0.06, 0.942); } w(0.86, -0.4, 0.4, 0.004, 0.006, 0.958); for (const c of [-0.08, 0.0, 0.08]) turned(F, 'gray', 0.968, 0.87, c, [[0, 0.018], [-0.018, 0.016], [-0.02, 0]], { seg: 10, sh: 0.5 });
  // What the microphone's plugged into. It's on top of the dashboard, in the middle, and it's on.
  F.box('gray', 1.03, 1.062, -0.02, 0.17, 0.056, 0.19, { sh: 0.5 }); w(1.062, -0.02, 0.17, 0.042, 0.02, 0.943); w(1.07, 0.02, 0.07, 0.014, 0.75, 0.94); w(1.05, -0.075, 0.008, 0.008, 1, 0.94); for (const c of [0.0, 0.03, 0.055]) w(1.048, c, 0.012, 0.012, 0.2, 0.94); yield;
  // Two seats. There's nobody on either of them.
  for (const e of SIDES) { const S = F.sub(0, 0, e * 0.345); S.box('gray', 0.32, 0.56, 0, 0.44, 0.2, 0.42, { sh: 0.3 }); S.pad('gray', 0.33, 0.735, 0, 0.48, 0.15, 0.47, { r: 0.05, sh: 0.9, puff: 0.015 }); S.pad('gray', 0.045, 1.07, 0, 0.13, 0.62, 0.45, { r: 0.055, rz: 0.17, sh: 0.95 }); for (const c of [-0.175, 0.175]) S.pad('gray', 0.095, 1.04, c, 0.07, 0.46, 0.09, { r: 0.03, rz: 0.17, sh: 0.8 }); for (const c of [-0.05, 0.05]) S.limb('gray', [-0.005, 1.36, c], [-0.015, 1.43, c], 0.006, 0.006, { n: 5, sh: 1.2 }); S.pad('gray', -0.012, 1.48, 0, 0.085, 0.15, 0.25, { r: 0.035, rz: 0.12, sh: 0.95 }); F.cord('gray', [[-0.02, 1.5, e * 0.638], [0.0, 1.2, e * 0.655], [0.02, 0.85, e * 0.655]], 0.012, { sh: 0.7, n: 4 }); F.box('gray', 0.72, 1.652, e * 0.34, 0.16, 0.016, 0.38, { rz: 0.12, sh: 0.8, faces: 'nsewtb' }); }
  // On the one next to the driver's there's a stack of the same sheet of paper.
  { const S = F.sub(0.35, 0.818, -0.345, 0.12); S.box('white', 0, 0.018, 0, 0.3, 0.04, 0.21, { sh: 0.5 }); const T = S.sub(0.012, 0.041, 0.004, -0.09); T.quad('white', [-0.15, 0, 0.105], [0.15, 0, 0.105], [0.15, 0, -0.105], [-0.15, 0, -0.105], { sh: 0.75 }); T.quad('black', [-0.03, 0.001, 0.062], [0.115, 0.001, 0.062], [0.115, 0.001, -0.062], [-0.03, 0.001, -0.062], { sh: 0 }); for (const [a, l] of [[-0.06, 0.15], [-0.085, 0.12], [-0.11, 0.14]]) T.quad('gray', [a - 0.005, 0.001, l / 2], [a + 0.005, 0.001, l / 2], [a + 0.005, 0.001, -l / 2], [a - 0.005, 0.001, -l / 2], { sh: 0.2 }); }
  F.limb('gray', [0.62, 0.5, 0.06], [0.6, 0.83, 0.06], 0.008, 0.007, { n: 5, sh: 0.8 }); F.box('gray', 0.6, 0.85, 0.06, 0.035, 0.05, 0.035, { sh: 0.8 }); F.limb('gray', [0.1, 0.66, 0.0], [0.34, 0.76, 0.0], 0.012, 0.014, { n: 6, sh: 0.7 }); F.limb('gray', [1.0, 0.99, 0.35], [0.88, 1.06, 0.35], 0.03, 0.024, { n: 8, sh: 0.4 }); F.limb('gray', [0.93, 1.03, 0.36], [0.92, 1.05, 0.5], 0.006, 0.005, { n: 5, sh: 0.6 }); F.limb('gray', [0.93, 1.03, 0.34], [0.92, 1.05, 0.2], 0.006, 0.005, { n: 5, sh: 0.6 }); yield;
  F.limb('gray', [0.86, 1.72, 0], [0.84, 1.63, 0], 0.007, 0.007, { n: 5, sh: 0.8 }); F.box('gray', 0.835, 1.615, 0, 0.03, 0.062, 0.22, { sh: 0.5, faces: 'nsewtb' }); F.box('lum', 0.819, 1.615, 0, 0.002, 0.046, 0.2, { sh: 0.05, faces: 'w' });
  // In the back there's an amplifier, a battery, and a seat that's folded up.
  F.box('gray', -0.72, 0.72, 0.2, 0.3, 0.2, 0.42, { sh: 0.5 }); for (const c of [0.08, 0.16, 0.24]) F.box('lum', -0.569, 0.76, c, 0.002, 0.014, 0.03, { sh: 0.4, faces: 'e' }); F.box('gray', -0.74, 0.69, -0.28, 0.26, 0.16, 0.2, { sh: 0.4 }); F.cord('gray', [[-0.72, 0.82, 0.25], [-0.8, 0.9, 0.4], [-0.86, 1.2, 0.62], [-0.86, 1.5, 0.6], [-0.86, 1.78, 0.5]], 0.007, { sh: 0.4 }); F.pad('gray', -1.42, 0.86, 0, 0.16, 0.46, 1.16, { r: 0.04, sh: 0.7 });
}
// The microphone, by the end of its cord that's plugged in. It swings.
function microphone(F) { const n = 66; F.cord('lum', Array.from({ length: n + 1 }, (_, i) => { const t = i / n; const k = Math.min(1, t * 9, (1 - t) * 9); return [0.0105 * k * Math.cos(t * TAU * 11) - 0.012 * ease(t * 4), -t * 0.17, 0.0105 * k * Math.sin(t * TAU * 11)]; }), 0.0036, { sh: 0.42, n: 3 }); F.pad('lum', -0.012, -0.225, 0, 0.034, 0.1, 0.058, { r: 0.014, sh: 0.3 }); F.box('lum', -0.03, -0.212, 0, 0.004, 0.046, 0.044, { sh: 0.1 }); F.box('lum', -0.012, -0.21, 0.033, 0.014, 0.05, 0.008, { sh: 0.5 }); }
// It's flat in here, and it's turned toward the seat when it's put where it goes.
function steering(F) { const l = ring(24, (t) => [0.185 * Math.cos(t), 0.185 * Math.sin(t), 0]); F.cord('lum', [...l, l[0]], 0.0125, { sh: 0.2, n: 5 }); for (const t of [-PI / 2, 0.12, PI - 0.12]) F.limb('lum', [0.03 * Math.cos(t), 0.03 * Math.sin(t), -0.02], [0.18 * Math.cos(t), 0.18 * Math.sin(t), 0], 0.012, 0.01, { n: 5, sh: 0.15 }); F.loft('lum', [[-0.05, 0.03], [-0.03, 0.05], [0, 0.052], [0.008, 0.04]].map(([z, r]) => ring(14, (t) => [r * Math.cos(t), r * Math.sin(t), z])), { sh: [0.05, 0.1, 0.17, 0.22], ends: '1' }); }

// ───────────────────────── its lights ─────────────────────────
// Two for when the headlamps are on, one for the rear, one for when it's braking, and the blinkers of each side. All of it's white.
const lens = (F, U, l, off, mid, edge = mid * 0.55) => { const p = l.map((q) => U(q[0], q[1], off)); const c = U(l.reduce((s, q) => s + q[0], 0) / l.length, l.reduce((s, q) => s + q[1], 0) / l.length, off); for (let i = 0; i < p.length; i++) F.tri('lum', c, p[i], p[(i + 1) % p.length], [mid, edge, edge]); };
const lit = {
  head(F) { for (const e of SIDES) { const c = e * 0.478; for (const [r0, r1, s0, s1] of [[0, 0.045, 1, 0.7], [0.045, 0.082, 0.7, 0.16]]) for (let i = 0; i < 20; i++) { const [t, u] = [i / 20 * TAU, (i + 1) / 20 * TAU]; const p = (r, q) => [1.617 + 0.01 * (1 - (r / 0.08) ** 2), 0.7 + r * Math.sin(q), c + r * Math.cos(q)]; F.quad('glow', p(r0, t), p(r1, t), p(r1, u), p(r0, u), { sh: [s0, s1, s1, s0] }); } const m = rect(e * 0.606, 0.655, 0.03, 0.03, 0.01); lens(F, (u, y, o = 0) => { const p = front(u, y, 0); return [p[0] - 0.02 + o, p[1], p[2]]; }, m, 0.011, 0.5); } },
  tail(F) { for (const e of SIDES) lens(F, back, rect(e * 0.642, 0.866, 0.074, 0.12, 0.012), 0.0262, 0.42, 0.26); F.box('lum', -1.718, 0.703, 0, 0.004, 0.006, 0.05, { sh: 0.8, faces: 'nsewtb' }); const p = (c, y) => [back(c, y)[0] - 0.0174, y, c]; F.quad('lum', p(-0.158, 0.688), p(0.158, 0.688), p(0.158, 0.532), p(-0.158, 0.532), { sh: [0.62, 0.62, 0.2, 0.2] }); },
  brake(F) { for (const e of SIDES) lens(F, back, rect(e * 0.642, 0.866, 0.078, 0.124, 0.012), 0.0275, 1, 0.75); lens(F, (c, y, o = 0) => { const p = back(c, y, 0); return [p[0] + 0.03 - o, p[1], p[2]]; }, rect(0, 1.625, 0.2, 0.022, 0.006, 2), 0, 0.9, 0.7); },
  blink: (e) => (F) => { lens(F, (u, y, o = 0) => { const p = front(u, y, 0); return [p[0] - 0.004 + o, p[1], p[2]]; }, rect(e * 0.606, 0.7, 0.046, 0.136, 0.012), 0.0105, 1, 0.7); lens(F, side(e), rect(1.335, 0.8, 0.062, 0.026, 0.008), 0.0145, 1, 0.7); lens(F, back, rect(e * 0.642, 0.735, 0.076, 0.096, 0.012), 0.026, 1, 0.7); },
};

// ───────────────────────── all of it together ─────────────────────────
// When each of its honks starts, how long it is, and how much of the battery's left for the lights (assets/horror/horn.mp3). It's slower than one and a half a second.
const HONKS = [...Array.from({ length: 13 }, (_, i) => [0.03 + i * 0.742, 0.42, 1]), [9.676, 0.423, 0.95], [10.436, 0.433, 0.88], [11.236, 0.454, 0.76], [12.116, 0.494, 0.59], [13.116, 0.571, 0.4], [14.276, 0.771, 0.23]]; const DEAD = 15.6;
const flash = (t) => { for (const [at0, l, k] of HONKS) if (t > at0 && t < at0 + l + 0.12) return k * clamp((t - at0) / 0.04, 0, 1) * (1 - clamp((t - at0 - l) / 0.12, 0, 1)); return 0; };
// A window with a light on behind the curtains.
const glow = (F, w, h) => { F.quad('lum', [-w / 2, 0, 0.012], [w / 2, 0, 0.012], [w / 2, h, 0.012], [-w / 2, h, 0.012], { sh: [0.6, 0.6, 0.85, 0.85] }); for (const e of [-1, 1]) F.quad('lum', [e * w / 2, 0, 0.015], [e * w * 0.12, 0, 0.015], [e * w * 0.12, h, 0.015], [e * w / 2, h, 0.015], { sh: 0.42 }); F.box('dark', 0, h / 2, 0.02, 0.05, h, 0.01, { sh: 2, faces: 's' }); };

export function* parked(B, { x, z, ry, door: e = 1, homes = [] }) {
  const T = { x, z, ry }; const [cs, sn] = [Math.cos(ry), Math.sin(ry)]; const P = (a, c) => ({ x: x + cs * c - sn * a, z: z - sn * c - cs * a }); const all = B.solids; const on = (m, q = T, o = {}) => (function* add() { const keep = all.splice(0); try { return yield* B.add(m, { ...q, max: 3, ...o }); } finally { all.push(...keep); } }()); const raw = (m, q = T) => B.put(B.G.mesh(m), q);
  const make = function* make1(fill, q = T) { const m = B.mesh(); yield* fill(frame(m)); yield; return yield* on(m, q); };
  yield* make((F) => shell(F, e)); yield* make((F) => flanks(F, e)); yield* make(ends); yield* make(rack);
  for (const a of [CAR.front, CAR.back]) for (const s of SIDES) { const m = B.mesh(); wheel(frame(m)); yield; const q = P(a, s * CAR.track); const it = yield* on(m, { x: q.x, y: CAR.r, z: q.z, ry: ry + (s > 0 ? 0 : PI) }); it.set(q.x, CAR.r, q.z, ry + (s > 0 ? 0 : PI), a * 2.3 + s); }
  // What's in it, twice: with the light off and with the light on.
  const more = B.G.fine ? 2.6 : 1; const top = DOME(more); const hot = []; const cold = []; { const m = K.raw(); yield* inside(frame(m), e); yield; const st = K.raw(); steering(K.on(st, 0, 0, 0, 0)); const mic = K.raw(); microphone(frame(mic)); cold.push(raw(painted(m))); yield; hot.push(raw(painted(m, top, 0.05 * more, 0.12))); yield; const w = P(0.86, 0.35); const k = P(0.94, -0.085); for (const [l, L, amb, d] of [[cold, [], 0.02, 0.06], [hot, top, 0.1 * more, 1.6]]) { const s1 = raw(painted(st, L, amb, d)); s1.set(w.x, 1.075, w.z, ry, -0.62, 0.3); const s2 = raw(painted(mic, L, amb, d)); s2.set(k.x, 1.055, k.z, ry); l.push(s1, s2); } hot.push(raw(((n) => { frame(n).box('lum', 0.28, 1.795, 0, 0.11, 0.022, 0.17, { sh: 1, faces: 'nsewtb' }); return n; })(K.raw()))); }
  // The door, shut and open. It turns around the front edge of itself.
  const [ha, hc] = [HINGE[0], e * HINGE[1]]; const pin = P(ha, hc); const own = (m) => { const F = K.on(m, -hc, 0, ha, PI / 2); F.N = ([a, y, c]) => [c * 2, y * 2, -a * 2]; return F; }; const at0 = { x: pin.x, z: pin.z, ry }; const at1 = { ...at0, ry: ry + e * 1.08 };
  { const m = B.mesh(); yield* leaf(own(m), e); yield; const it = yield* on(m, at0); cold.push(it); const n = B.mesh(); yield* leaf(own(n), e); yield; hot.push(yield* on(n, at1)); const q = K.raw(); yield* panel(own(q), e); const lampAt = { a: 0.3 - ha, y: 1.5, c: -hc * 0.2, i: 1.5 * (more > 1 ? 1.7 : 1), k: 0.7 }; hot.push(raw(painted(q, [lampAt], 0.05 * more), at1)); yield; }
  for (const it of hot) it.on = false;
  // Its lamps, the shadow under it, and what the lamps do to the ground around it.
  const lamp = (f) => { const m = K.raw(); f(frame(m)); const it = raw(m); it.on = false; return it; }; const lamps = [lit.blink(-1), lit.blink(1), lit.head, lit.tail].map(lamp); yield;
  { const m = K.raw(); const F = frame(m); const q = (a, c, l, w, sh) => F.quad('shade', [a - l / 2, 0.012, c - w / 2], [a - l / 2, 0.012, c + w / 2], [a + l / 2, 0.012, c + w / 2], [a + l / 2, 0.012, c - w / 2], { uv: [0, 0, 1, 1], sh }); q(-0.02, 0, 4.3, 2.1, 1); q(-0.02, 0, 3.9, 1.8, 0.9); for (const a of [CAR.front, CAR.back]) for (const s of SIDES) q(a, s * CAR.track, 0.5, 0.26, 1); B.put(B.G.mesh(m, { decal: true }), T); }
  const f1 = P(2.35, 0); const b1 = P(-2.3, 0); const in1 = P(0.3, e * 0.5); const beams = [B.light({ x: f1.x, y: 0.75, z: f1.z, i: 0, k: 0.16, far: 40, on: 1, pri: 40 }), B.light({ x: b1.x, y: 0.8, z: b1.z, i: 0, k: 0.3, far: 34, on: 1, pri: 30 })]; const dome = B.light({ x: in1.x, y: 1.5, z: in1.z, i: 0, k: 0.75, far: 30, on: 1, pri: 20 });
  B.wall({ x, z, hw: CAR.hw + 0.03, hd: CAR.hl + 0.03, ry }); { const q = P(ha - 0.45 * Math.cos(1.08) - 0.05, hc + e * 0.45 * Math.sin(1.08)); const w = B.wall({ x: q.x, z: q.z, hw: 0.06, hd: 0.5, ry: ry + e * 1.08 }); w.on = false; hot.wall = w; }
  // The backs of the houses around there have got windows, too.
  for (const [p, r2, w, h] of homes) { const m = K.raw(); glow(K.on(m, ...p, r2), w, h); const it = raw(m, {}); it.on = false; const o = K.on(m, ...p, r2).P(0, h * 0.4, 0.5); B.C.homes.push({ it, l: B.light({ x: o[0], y: o[1], z: o[2], i: 0, k: 0.34, far: 17, on: 1, want: 1.5 }), x: p[0], z: p[2], on: false }); yield; }
  snd.ready('horn'); const S = { state: 'still', t: 0, wait: 0 }; let horn = null; let since = 0; const at = B.world(x, z); const loudest = () => (gentle() ? 0.5 : 2.3);
  const open = (E) => { S.state = 'open'; for (const it of cold) it.on = false; for (const it of hot) it.on = true; hot.wall.on = true; dome.i = B.G.fine ? 3 : 1.1; E.rewall(); };
  // It goes on without her, too: she can keep walking, and be two streets away by the time it's over.
  const alarm = (E) => { const home = E.cur; home.alarm = true; E.alarm = E.t; since = performance.now(); horn = snd.loop('horn', { v: loudest(), pan: 0, once: true }); E.V.onEnd(() => horn?.stop(0.2));
    E.V.first.push(() => { if (S.state !== 'alarm') return; const d = dist(E.cam, at.x, at.z); horn?.set({ v: loudest() * clamp(1.25 - d * 0.021, 0.16, 1), pan: panOf(bearing(E.cam, at.x, at.z)) * clamp(d / 3, 0, 1) }); if ((performance.now() - since) / 1000 < DEAD) return;
      S.state = 'dead'; S.t = 0; horn?.stop(0.4); horn = null; home.alarm = false; if (E.cur === home) home.wake = { x: E.cam.x, z: E.cam.z, t: 1.4 }; if (d > 30) open(E); }); };
  S.step = (E, dt, me) => {
    const seen = Math.abs(bearing(me, x, z)) < 1.25; const soft = gentle(); S.t += dt;
    if (S.state === 'still') {
      // She's a bit past it. If she's still looking at it, it can wait until she isn't, but not for long.
      const past = z - me.z; if (!me.here || past < 2.2 || past > 14) return; if (seen && past < 5.5) return; if (E.t - (E.fright ?? -999) < 100) return; S.state = 'alarm'; S.t = 0; alarm(E);
      if (!soft) { E.V.body.kick({ y: 0.2, f: -0.16, pitch: 0.42, roll: (bearing(me, x, z) > 0 ? -1 : 1) * 0.16 }); E.V.body.scare(1); }
    } else if (S.state === 'alarm') {
      const t = (performance.now() - since) / 1000; const k = flash(t) * (soft ? 0.5 : 1); lamps.forEach((it, i) => { it.on = k > 0.02; it.gain = k * (i > 1 ? 0.8 : 1); }); beams[0].i = 3.4 * k; beams[1].i = 1.5 * k;
    } else if (S.state === 'dead') {
      if (beams[0].i) { for (const it of lamps) it.on = false; beams[0].i = beams[1].i = 0; }
      S.wait = seen ? 0 : S.wait + dt; if (S.wait < 0.5 || S.t < 0.8) return; open(E); if (!soft) E.V.body.scare(0.4);
    }
  };
  return S;
}
