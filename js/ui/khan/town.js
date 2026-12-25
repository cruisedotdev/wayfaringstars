// The streets at night, for the walk to the konbini and back (docs/khan/HORROR12.md). It's one long piece for maze.js: a chain of places in the same
// world, one after the other, so nothing's ever drawn through a hole, and nothing has to turn up while she's looking.
//
//   town(G, { list, rand, look, on }, E)     list: what's in it, in order, each one made by a planner (street() here, the others in ends.js and spots*.js)
//
// First everything's only planned: where each place goes, and which ground is whose. A house gets its lot only if nobody else has got that ground, so
// nothing can be inside of anything else. Then it's built, a little in each frame, whatever's nearest first, and what's a long way off is thrown away.
// How far away it is decides that, and not how many places: the streets turn back on themselves. It's built before it's NEAR, and it's put there all at once at
// SEEN, where it's too dark for her to see it. Until then there's something rough in its place (far.js), and so is the rest of the town.
// The light's painted on when it's built, with the shadows (paint). Only what moves is a real light: the van, and a window when it comes on.
//
// ── what a place is ──
// It starts at 0, 0 and goes toward -z, W to each side. All of it's in its own meters, and town() knows where that is.
//   { name, seed,
//     in, out      { x, z, ry }: its two ends. `in` is { 0, 0, PI } if it isn't said. ry: the way out of it is toward (-sin ry, -cos ry)
//     path         [[x, z], ...] from the one to the other, down the middle
//     foot         [[x0, x1, z0, z1], ...] all of the ground that it needs, the street too
//     fronts       [{ x, z, ry, l, kinds }] where there can be houses along it: the middle of that edge, which way the street is from there (ry, as in on()), and how long it is
//     poles        [{ x, z, ry, lamp, can, horn }]      lamps [{ x, y, z, i, k }] that are always on      solids [{ x0, x1, z0, z1, h }] what throws a shadow
//     walls        what she can't walk through, { x, z, hw, hd, ry }. A place can change its own: B.wall(w) → { on }
//     has          what's standing around in it: 'vend' 'bike' 'trash' 'pots' 'truck' 'cones'
//     ground(x, z) how high it is there, if it isn't flat        van: whether a van gets through
//     *build(B)    makes it. See B below
//     step(E, dt, me)   every frame, when she's in it or in the one next to it. me: { x, z, yaw, here, s, t }: s is how many meters along it she is, and t how long she's been in it
//     enter(E, me) · leave(E) }
//
//   B: { G, r, look, mesh(), on(m, x, y, z, ry), *add(m, { x, z, ry, y, max, plain }) → item, wall(w), light(l), sound(name, x, z, { v, reach, muffle, rate }) → { on, v }, world(x, z), poster(F, a, y, c, o) }
//     add: paints it and puts it there. A thing that moves gets a mesh of its own, around its own 0, and x, z, ry says where it's when it's painted. item.set(x, y, z, ry, rx, rz) moves it
//     light: { x, y, z, i, k, far, on, c }: a real one. on: how much of it gets onto what's painted. i can change
import { mat4 } from './gl.js';
import { seeded } from './places.js';
import { textures } from './places.js';
import { make as careful } from './stands.js';
import * as K from './street.js';
import { LOTS, blank, poster } from './lots.js';
import { skyline, rough as plain } from './far.js';
import { join, back, against } from './maze.js';
import { snd } from './snd.js';
import { clamp, ease, bearing, dist, panOf } from './view.js';

export const W = K.W; export const SQ = 2 * W; export const FAR = 46; const SEEN = FAR + 3; const NEAR = 84; const LOST = 112; const AHEAD = 6; const PI = Math.PI;
const AMB = 0.03; const NIGHT = { amb: AMB, fogK: 0.012, fogC: 0, fogS: 0.012, snow: 0 }; export const BASE = 0.135; // how light the sky is behind what's far away
const LAMP = { i: 2.2, k: 0.058 };
export { K, seeded, poster };

// ───────────────────────── the light ─────────────────────────
const lit = (name) => { const t = textures(`${name}~`); if (!t.lit) Object.assign(t, textures(name), { mode: 1, gain: 1, bump: 0, lit: true }); return `${name}~`; };
export function mesh() {
  K.keep(mesh, 'stock', () => 1); const m = careful(); m.scale = K.raw().scale; let deep = 0; const tri = Object.getPrototypeOf(m).tri;
  for (const k of ['quad', 'box', 'tube', 'pad', 'loft']) { const f = m[k]; m[k] = (...a) => { deep += 1; try { return f(...a); } finally { deep -= 1; } }; }
  m.tri = function one(mat, ...a) { const l = m.list(mat); const n = l.length; tri.call(m, mat, ...a); if (!deep) m.two.push([l, n, l.length]); }; return m;
}
// Is there something between the two?
function hidden(S, px, py, pz, lx, ly, lz) {
  const [dx, dy, dz] = [lx - px, ly - py, lz - pz];
  for (const s of S) {
    let t0 = 0.002; let t1 = 0.998;
    if (Math.abs(dx) < 1e-6) { if (px < s.x0 || px > s.x1) continue; } else { let a = (s.x0 - px) / dx; let b = (s.x1 - px) / dx; if (a > b) { const c = a; a = b; b = c; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 >= t1) continue; }
    if (Math.abs(dz) < 1e-6) { if (pz < s.z0 || pz > s.z1) continue; } else { let a = (s.z0 - pz) / dz; let b = (s.z1 - pz) / dz; if (a > b) { const c = a; a = b; b = c; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 >= t1) continue; }
    { const y0 = s.y0 || -9; if (Math.abs(dy) < 1e-6) { if (py < y0 || py > s.h) continue; } else { let a = (y0 - py) / dy; let b = (s.h - py) / dy; if (a > b) { const c = a; a = b; b = c; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 >= t1) continue; } }
    return true;
  }
  return false;
}
// Cuts whatever's big into smaller pieces, and works out how much light gets to each corner of them. T: where the mesh is.
function* paint(m, L, S, { T = null, max = 1, plain = false, amb = AMB } = {}) {
  const two = new Map(); for (const [l, a, b] of m.two || []) { if (!two.has(l)) two.set(l, []); two.get(l).push([a, b]); }
  const [c, s, tx, ty, tz] = T ? [Math.cos(T.ry || 0), Math.sin(T.ry || 0), T.x || 0, T.y || 0, T.z || 0] : [1, 0, 0, 0, 0]; let work = 0; let dark = 0;
  const at = (v, i, both) => {
    const x = c * v[i] + s * v[i + 2] + tx; const y = v[i + 1] + ty; const z = -s * v[i] + c * v[i + 2] + tz; let [a, b, e] = [c * v[i + 3] + s * v[i + 5], v[i + 4], -s * v[i + 3] + c * v[i + 5]]; const q = 1 / (Math.sqrt(a * a + b * b + e * e) || 1); a *= q; b *= q; e *= q;
    let sum = amb * (0.7 + 0.3 * b); dark = 0; for (let j = 0; j < L.length; j++) { const l = L[j]; const [dx, dy, dz] = [l.x - x, l.y - y, l.z - z]; const r2 = dx * dx + dy * dy + dz * dz; if (r2 > 900) continue; const d = (a * dx + b * dy + e * dz) / Math.sqrt(r2 + 1e-6); const g = l.i * ((both ? Math.abs(d) : Math.max(0, d)) * 0.88 + 0.12) / (1 + l.k * r2); if (g < 0.004) continue; const o = both ? (d < 0 ? -0.05 : 0.05) : 0.05; if (!plain && hidden(S, x + a * o, y + b * o, z + e * o, l.x, l.y, l.z)) { const w = Math.min(1, Math.abs(d) / 0.3); sum += g * (0.05 + 0.4 * (1 - w)); if (g * w > 0.04) dark |= 1 << j; continue; } if (!plain && !both && d < 0.3) sum += g * (1 - 0.55 * (1 - Math.max(0, d) / 0.3)); else sum += g; }
    return sum;
  };
  const out = K.raw(); const stack = []; const V = 9; const FINE = 0.3 * 0.3;
  const split = (v, n) => { const [p, q, r] = [n * V, (n + 1) % 3 * V, (n + 2) % 3 * V]; const h = []; for (let j = 0; j < V; j++) h.push((v[p + j] + v[q + j]) / 2); stack.push([...v.slice(p, p + V), ...h, ...v.slice(r, r + V)], [...h, ...v.slice(q, q + V), ...v.slice(r, r + V)]); };
  for (const [mat, l] of m.parts) {
    if (textures(mat).mode) { out.parts.set(mat, l); continue; } const o = out.list(lit(mat)); const t = two.get(l) || []; let k = 0;
    for (let i = 0; i < l.length; i += 27) {
      while (k < t.length && i >= t[k][1]) k += 1; const both = k < t.length && i >= t[k][0];
      let near = 1e9; { const x = c * l[i] + s * l[i + 2] + tx; const z = -s * l[i] + c * l[i + 2] + tz; for (const q of L) { const d = Math.hypot(q.x - x, q.z - z) - (q.i < 2 ? -4 : 0); if (d < near) near = d; } } const most = max * (near < 9 ? 1 : near < 16 ? 1.8 : 4);
      stack.push(l.slice(i, i + 27));
      while (stack.length) {
        const v = stack.pop(); let far = 0; let n = 0; for (let e = 0; e < 3; e++) { const [p, q] = [e * V, (e + 1) % 3 * V]; const d = (v[p] - v[q]) ** 2 + (v[p + 1] - v[q + 1]) ** 2 + (v[p + 2] - v[q + 2]) ** 2; if (d > far) { far = d; n = e; } }
        if (far > most * most) { split(v, n); continue; }
        const g0 = at(v, 0, both); const d0 = dark; const g1 = at(v, V, both); const d1 = dark; const g2 = at(v, 2 * V, both); if ((work += L.length + 1) > 1500) { work = 0; yield; }
        // A shadow starts somewhere in the middle of this one, so it's cut up smaller there.
        if (far > FINE && (d0 !== d1 || d1 !== dark)) { split(v, n); continue; }
        const g = [g0, g1, g2]; for (let e = 0; e < 27; e += V) o.push(v[e], v[e + 1], v[e + 2], v[e + 3], v[e + 4], v[e + 5], v[e + 6], v[e + 7], v[e + 8] * g[e / V]);
      }
    }
  }
  return out;
}

// ───────────────────────── an ordinary street ─────────────────────────
// len: up to the far side of the corner that it ends in. turn: 'left' | 'right' | null (it goes straight on)
export const turned = (N, turn) => (turn ? { x: (turn === 'left' ? -1 : 1) * W, z: N + W, ry: (turn === 'left' ? 1 : -1) * PI / 2 } : { x: 0, z: N, ry: 0 });
// Both of its edges, and the end of it.
export const edges = (N, turn, z0 = 0) => { const open = N + (turn ? SQ : 0); const f = (s, z1) => ({ x: s * W, z: (z0 + z1) / 2, ry: -s * PI / 2, l: z0 - z1 }); return [f(-1, turn === 'left' ? open : N), f(1, turn === 'right' ? open : N), ...(turn ? [{ x: 0, z: N, ry: 0, l: SQ, end: true }] : [])]; };
export function* road(B, m, N, turn, { z0 = 0, r = B.r } = {}) {
  m.quad('asphalt', [-W, 0, z0], [W, 0, z0], [W, 0, N], [-W, 0, N], { sh: 1.15 }); for (let i = 0; i < 3; i++) { const [a, z1, w, l] = [(r() - 0.5) * 2, z0 + (N - z0) * (0.12 + r() * 0.76), 0.7 + r() * 0.8, 1.2 + r() * 2.4]; const z = clamp(z1, N + l / 2 + 0.02, z0 - l / 2 - 0.02); const y = 0.002 + i * 0.0015; m.quad('asphalt', [a - w / 2, y, z + l / 2], [a + w / 2, y, z + l / 2], [a + w / 2, y, z - l / 2], [a - w / 2, y, z - l / 2], { sh: r() < 0.5 ? 0.85 : 1.4, off: 0.3 }); }
  for (const s of [-1, 1]) K.edge(m, W, s, z0, turn && (s < 0) === (turn === 'left') ? N + SQ : N, { lids: true, line: true }); if (turn) K.stopBar(m, -W + 0.8, -0.1, N + SQ + 0.9); K.lid(m, 0.6 - r() * 1.2, z0 + (N - z0) * (0.35 + r() * 0.3)); yield;
}
// The same place, walked through from the other end.
export const flip = (P) => ({ ...P, in: P.out, out: P.in, path: [...P.path].reverse() });
export function street({ seed = 1, len = 19, turn = 'left', has = [], kinds = null, mirror = null, lamp = true, mid = null, horn = false, first = 0 } = {}) {
  const r = seeded(seed * 389 + 17); const N = -len; const s = turn === 'right' ? 1 : -1; const poles = turn ? [{ x: -s * (W - 0.27), z: N + SQ - 0.5, ry: s * PI / 2, lamp, horn, can: r() < 0.4 }] : [{ x: (r() < 0.5 ? -1 : 1) * (W - 0.27), z: N * 0.5, lamp, horn, can: r() < 0.4 }]; for (const p of poles) p.ry ??= -Math.sign(p.x) * PI / 2;
  if (mid ?? len > 22) poles.unshift({ x: s * (W - 0.27), z: N * 0.36, ry: -s * PI / 2, lamp: true, can: r() < 0.5 });
  return { name: 'street', seed, first, van: true, in: { x: 0, z: 0, ry: PI }, out: turned(N, turn), path: turn ? [[0, 0], [0, N + W], [s * W, N + W]] : [[0, 0], [0, N]], foot: [[-W, W, N, 0]], fronts: edges(N, turn).map((f) => ({ ...f, kinds })), poles, lamps: [], solids: [], walls: [], has, turn, N,
    * build(B) {
      const m = B.mesh(); yield* road(B, m, N, turn); if (turn && (mirror ?? r() < 0.4)) { const F = B.on(m, -s * (W - 0.42), 0, N + 0.45, 0); K.mirrorPole(F); const g = B.mesh(); K.roundMirror(B.on(g, 0, 0, 0, 0)); const it = yield* B.add(g, { x: -s * (W - 0.42), y: 2.5, z: N + 0.45, ry: s * 0.78 }); it.set(-s * (W - 0.42), 2.5, N + 0.45, s * 0.78, 0.1); B.wall({ x: -s * (W - 0.42), z: N + 0.45, hw: 0.08, hd: 0.08, ry: 0 }); }
      yield* B.add(m);
    } };
}

// ───────────────────────── all of it ─────────────────────────
const box4 = (T, [x0, x1, z0, z1]) => { const a = join(T, { x: x0, z: z0, ry: 0 }); const b = join(T, { x: x1, z: z1, ry: 0 }); return [Math.min(a.x, b.x), Math.max(a.x, b.x), Math.min(a.z, b.z), Math.max(a.z, b.z)]; };
const cross = (a, b, k = 0.04) => a[0] < b[1] - k && a[1] > b[0] + k && a[2] < b[3] - k && a[3] > b[2] + k;
const moved = (T, w) => { const q = join(T, { x: w.x, z: w.z, ry: 0 }); return { ...w, x: q.x, z: q.z, ry: (w.ry || 0) + T.ry }; };

export function plan(list, { first = null } = {}) {
  let T = first || { x: 0, z: 0, ry: 0 }; const secs = []; let s0 = 0; const taken = [];
  for (const P of list) {
    P.in ||= { x: 0, z: 0, ry: PI }; if (secs.length) T = against(secs[secs.length - 1].end, P.in); T = { x: Math.round(T.x * 1000) / 1000, z: Math.round(T.z * 1000) / 1000, ry: Math.round(T.ry / (PI / 2)) * PI / 2 };
    const path = P.path.map(([x, z]) => { const q = join(T, { x, z, ry: 0 }); return [q.x, q.z]; }); const len = path.reduce((t, p, i) => t + (i ? Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0), 0);
    const S = { P, T, i: secs.length, path, len, s0, end: P.out ? join(T, P.out) : null, foot: P.foot.map((b) => box4(T, b)), land: P.foot.map((b) => box4(T, b)), lots: [], items: [], walls: [], own: [], lights: [], halos: [], sounds: [], homes: [], state: 0 }; s0 += len; secs.push(S); for (const b of S.foot) taken.push(b);
  }
  // Two places in the same place: this list won't do.
  for (const a of secs) for (const b of secs) if (b.i > a.i + 1) for (const p of a.foot) for (const q of b.foot) if (cross(p, q, -0.6)) return null;
  // Who gets which ground. The ones that have to be the same every time come first.
  for (const S of [...secs].sort((a, b) => (b.P.first || 0) - (a.P.first || 0))) for (const f of S.P.fronts || []) fill(S, f, taken);
  for (const S of secs) { for (const p of S.P.poles || []) { const F = K.on(null, p.x, 0, p.z, p.ry); if (p.lamp !== false) { const [x, y, z] = F.P(0, 4.72, K.LAMP.c); S.halos.push({ x, y, z, ...LAMP }); } } for (const l of S.P.lamps || []) S.halos.push(l); S.box = S.land.reduce((q, b) => [Math.min(q[0], b[0]), Math.max(q[1], b[1]), Math.min(q[2], b[2]), Math.max(q[3], b[3])]); }
  return { secs, len: s0 };
}
// One edge of a street, from one end of it to the other.
function fill(S, f, taken) {
  const r = seeded(S.P.seed * 977 + Math.round(f.x * 31 + f.z * 7) + 5); const at = (a0, a1, d0, d1) => { const F = { x: f.x, z: f.z, ry: f.ry }; const p = join(F, { x: a0, z: -d0, ry: 0 }); const q = join(F, { x: a1, z: -d1, ry: 0 }); return box4(S.T, [Math.min(p.x, q.x), Math.max(p.x, q.x), Math.min(p.z, q.z), Math.max(p.z, q.z)]); };
  const free = (a0, a1, d) => { const b = at(a0, a1, 0.02, d); return !taken.some((t) => cross(b, t)); }; const end = f.l / 2; let a = -f.l / 2; let last = null; const had = new Set();
  while (end - a > 0.05) {
    const left = end - a; let best = null; const all = (f.kinds || Object.keys(LOTS)).filter((k) => k !== last && !(LOTS[k].one && (had.has(k) || S.P.noOne)));
    for (let n = 0; n < 14 && !best; n++) {
      let t = all.reduce((q, k) => q + LOTS[k].k, 0) * r(); const kind = all.find((k) => (t -= LOTS[k].k) <= 0) || all[0]; if (!kind) break; const L = LOTS[kind]; let w = L.w[0] + r() * (L.w[1] - L.w[0]); if (left < L.w[0]) continue; if (left - w < 2.6) w = left <= L.w[1] ? left : Math.max(L.w[0], left - 3 - r()); if (w > left) w = left; let d = L.d[0] + r() * (L.d[1] - L.d[0]); while (d >= L.d[0] - 0.01 && !free(a, a + w, d)) d -= 0.4; if (d < L.d[0] - 0.01) continue; best = { kind, w, d };
    }
    if (!best) { // there's no room here for a house, so it's a wall for as long as that's so
      let w = Math.min(left, 0.6); while (w < left - 0.3 && !free(a + w, Math.min(end, a + w + 4), 3)) w += 0.3; if (left - w < 2.6 && !(free(a + w, end, 1.8) && left - w > 1.5)) w = left; best = { kind: 'blank', w: Math.min(w, left), d: 0.2 };
    }
    S.lots.push({ ...best, f, a: a + best.w / 2, seed: Math.floor(r() * 1e6) }); if (best.kind !== 'blank') { const b = at(a, a + best.w, 0, best.d); taken.push(b); S.land.push(b); } last = best.kind; had.add(best.kind); a += best.w;
  }
}
// Roughly what's on a lot, for the shadows that it throws on somebody else's.
const rough = (S) => (S.rough ||= S.lots.filter((l) => l.kind !== 'blank' && l.kind !== 'grove' && l.kind !== 'yard' && l.kind !== 'shrine').map((l) => { const F = { x: l.f.x, z: l.f.z, ry: l.f.ry }; const c = { walled: 3.15, flats: 2, old: 0.5, store: 0.35 }[l.kind] ?? 1.15; const p = join(F, { x: l.a - l.w / 2 + 0.65, z: -c, ry: 0 }); const q = join(F, { x: l.a + l.w / 2 - 0.65, z: -l.d + 0.6, ry: 0 }); return { b: box4(S.T, [Math.min(p.x, q.x), Math.max(p.x, q.x), Math.min(p.z, q.z), Math.max(p.z, q.z)]), h: l.kind === 'flats' ? 8 : 5.2 }; }));

// From somewhere to the nearest corner of it.
const gap = (C, x, z) => Math.hypot(Math.max(C.box[0] - x, 0, x - C.box[1]), Math.max(C.box[2] - z, 0, z - C.box[3]));

export function town(G, o, E) {
  const { chain, look = () => ({}), ports = {} } = o; const { secs } = chain; const S = { items: [], people: [], env: { ...NIGHT }, sound: () => secs[S.i]?.P.sound || 'floor', hand: 0, secs, chain, ports, next: o.next || {}, i: o.at || 0, s: 0, t: 0, even: true, loops: [], extra: [], lamps: [], solid: [] };
  const local = (T, x, z) => join(back(T), { x, z, ry: 0 }); const own = (it) => { if (S.id != null) E.add(S, it); else S.items.push(it); };
  // ── building one of them ──
  function* build(C) {
    const { P, T } = C; const r = seeded(P.seed * 7919 + 3); const near = secs.slice(Math.max(0, C.i - 1), C.i + 2); const L = []; const solids = []; C.items = []; C.walls = []; C.own = []; C.lights = []; C.sounds = []; C.homes = []; C.homeLamps = [];
    const LK = { porch: 0.25, open: 0, posters: 0, hide: false, ...look(C) }; const pose = (q) => { const w = join(T, { x: q.x || 0, z: q.z || 0, ry: q.ry || 0 }); return mat4.at(w.x, q.y || 0, w.z, w.ry, q.rx || 0, q.rz || 0); };
    for (const N of near) { const to = (x, z) => local(T, join(N.T, { x, z, ry: 0 }).x, join(N.T, { x, z, ry: 0 }).z); for (const l of N === C ? C.halos : N.halos) { const q = to(l.x, l.z); L.push({ ...l, x: q.x, z: q.z }); } if (N !== C) for (const { b, h } of rough(N)) { const p = local(T, b[0], b[2]); const q = local(T, b[1], b[3]); solids.push({ x0: Math.min(p.x, q.x), x1: Math.max(p.x, q.x), z0: Math.min(p.z, q.z), z1: Math.max(p.z, q.z), h }); } }
    solids.push(...(P.solids || []));
    const put = (it, q = {}) => { it.m = pose(q); it.set = (x, y, z, ry = 0, rx = 0, rz = 0) => { it.m = pose({ x, y, z, ry, rx, rz }); }; it.away = !C.shown; C.items.push(it); own(it); return it; };
    const wall = (w) => { const v = { ...moved(T, w), on: true }; C.own.push(v); return v; };
    const B = { G, r, look: LK, W, SQ, C, mesh, on: K.on, poster, solids, lamps: L, wall, world: (x, z) => join(T, { x, z, ry: 0 }), light(l) { C.lights.push(l); return l; }, sound(name, x, z, q = {}) { const v = { name, x, z, v: 0.5, reach: 14, on: true, ...q }; C.sounds.push(v); return v; },
      raw(it) { it.away = !C.shown; C.items.push(it); own(it); return it; },
      * add(m, q = {}) { const p = yield* paint(m, q.plain ? [] : L, solids, { T: q, max: q.max, plain: q.plain, amb: q.amb }); yield; const it = put(G.mesh(p), q); yield; return it; }, put };
    // Its lots first, all of them, so that what's on one is in the light of the next.
    const jobs = []; const walls2 = []; const posts = []; const slots = [];
    for (const l of C.lots) {
      const m = mesh(); const F = K.on(m, l.f.x, 0, l.f.z, l.f.ry).sub(l.a, 0, 0); const rr = seeded(l.seed); const wins = []; const dim = mesh(); let dims = 0; const flip = (a0, a1, c0, c1) => { const p = F.P(a0, 0, c0); const q = F.P(a1, 0, c1); return [Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[2], q[2]), Math.max(p[2], q[2])]; };
      const X = { m, none: mesh(), wins, look: LK, part: (n, { on = true } = {}) => { X.porch = on; if (on) return m; dims += 1; return dim; }, run(a0, a1, kind, out = 0) { if (a1 - a0 < 0.08) return; K.run(F.sub((a0 + a1) / 2, 0, out), a1 - a0, kind, rr); X.wall(a0, a1, -0.2, 0); X.solid(a0, a1, -0.12, 0, kind === 'rails' ? 0.85 : 1.64); if (a1 - a0 > 1.7) slots.push({ F, a0, a1, kind, end: !!l.f.end }); }, solid(a0, a1, c0, c1, h) { const [x0, x1, z0, z1] = flip(a0, a1, c0, c1); const e = (q) => Math.min(0.08, q * 0.25); solids.push({ x0: x0 + e(x1 - x0), x1: x1 - e(x1 - x0), z0: z0 + e(z1 - z0), z1: z1 - e(z1 - z0), h: h - 0.03 }); }, wall(a0, a1, c0, c1) { const [x0, x1, z0, z1] = flip(a0, a1, c0, c1); walls2.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, ry: 0 }); }, post: (a, y, c) => posts.push([F, a, y, c]), gap(a0, a1, d) { const p = F.P((a0 + a1) / 2, 0, -0.9); (C.hides ||= []).push({ x: p[0], z: p[2], d }); }, lampAt(a, y, c, i, k, part) { if (part && !X.porch) return; const p = F.P(a, y, c); L.push({ x: p[0], y: p[1], z: p[2], i, k }); C.homeLamps.push({ x: p[0], y: p[1], z: p[2], i: i * 0.8, k }); } };
      if (l.kind === 'blank') blank(F, l.w, rr, X, P.blank); else LOTS[l.kind].build(F, l.w, l.d, rr, X); jobs.push({ m, dim: dims ? dim : null, wins, F, l }); yield;
    }
    // What's been left standing in the street, along the walls.
    const things = mesh(); let some = 0; for (const n of P.has || []) { const w = { vend: 1.9, bike: 2, trash: 2.3, pots: 1.7, truck: 3.7, cones: 1.2 }[n]; const c = slots.filter((q) => q.a1 - q.a0 > w && !(n === 'trash' && q.kind === 'hedge') && !(n === 'truck' && q.end)); if (!c.length) continue; const q = c[Math.floor(r() * c.length)]; slots.splice(slots.indexOf(q), 1); const a = q.a0 + w / 2 + r() * (q.a1 - q.a0 - w); some += stand(n, q.F.to(things).sub(a, 0, 0), r, { L, solids, walls2, B, C, side: q.F }); q.used = [a - w / 2, a + w / 2]; }
    for (const p of P.poles || []) { const F = K.on(things, p.x, 0, p.z, p.ry); K.pole(F, r, { lamp: p.lamp !== false, can: !!p.can }); if (p.lamp !== false) K.bulbOf(F); if (p.horn) horns(F); walls2.push({ x: p.x, z: p.z, hw: 0.17, hd: 0.17, ry: 0 }); posts.push([F, 0, 1.45, 0.17]); some += 1; }
    wires(C, things); yield; C.walls = [...(P.walls || []), ...walls2].map((w) => moved(T, w));
    // The paper with the black rectangle on it.
    if (LK.posters) { const m = mesh(); let n = 0; const some2 = LK.posters; for (const [F, a, y, c] of posts) if (r() < some2 * 0.55 && n < 3 + some2 * 4) { poster(F.to(m), a + (r() - 0.5) * 0.12, y + (r() - 0.5) * 0.08, c + 0.004, { rz: (r() - 0.5) * 0.09 }); n += 1; } if (some2 >= 2) for (const q of slots) if (!q.used && q.kind !== 'hedge' && q.kind !== 'rails' && r() < (some2 - 1.4) * 0.6) { const k = Math.min(some2 > 2.5 ? 9 : 5, Math.floor((q.a1 - q.a0 - 0.6) / 0.5)); const a0 = (q.a0 + q.a1) / 2 - (k - 1) * 0.25; for (let i = 0; i < k; i++) { poster(q.F.to(m), a0 + i * 0.5, 1.2, 0.008, { rz: (r() - 0.5) * 0.05 }); n += 1; } } if (n) yield* B.add(m, { max: 2 }); }
    if (P.build) yield* P.build(B);
    if (some) yield* B.add(things); for (const j of jobs) {
      yield* B.add(j.m); if (j.dim) { const it = yield* B.add(j.dim, { plain: true }); it.gain = 0.05; }
      // One or two of its windows, for when they come on.
      if (j.wins.length) { const rr = seeded(j.l.seed + 9); const n = 1 + (j.wins.length > 1 && rr() < 0.45 ? 1 : 0); const from = Math.floor(rr() * j.wins.length); const g = mesh(); let p0 = null; for (let i = 0; i < n; i++) { const [q, ry, w, h] = j.wins[(from + i) % j.wins.length]; glow(K.on(g, ...q, ry), w, h, rr); p0 ||= [K.on(g, ...q, ry).P(0, h * 0.4, 0.5), q]; } const it = put(G.mesh(g)); it.on = false; const [x, y, z] = p0[0]; const l = B.light({ x, y, z, i: 0, k: 0.34, far: 17, on: 1, want: 1.5 }); C.homes.push({ it, l, x, z, on: false }); } yield;
    }
    C.state = 2; S.fit = true;
  }
  // A window with a light on behind it: curtains, most of the way shut.
  const glow = (F, w, h, r) => { const k = 0.7 + r() * 0.3; F.quad('lum', [-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], { sh: [0.72 * k, 0.72 * k, 0.95 * k, 0.95 * k] }); const g = 0.1 + r() * 0.3; for (const e of [-1, 1]) F.quad('lum', [e * w / 2, 0, 0.003], [e * w * g / 2, 0, 0.003], [e * w * g / 2, h, 0.003], [e * w / 2, h, 0.003], { sh: 0.5 * k }); };
  // The wires, from the last pole to this one, and on to the houses.
  const wires = (C, m) => { const all = (Q) => (Q.P.poles || []).map((p) => join(Q.T, { x: p.x, z: p.z, ry: 0 })); const here = all(C); let was = C.i ? all(secs[C.i - 1]).pop() : null; for (const p of here) { const a = was && local(C.T, was.x, was.z); const b = local(C.T, p.x, p.z); was = p; if (!a || Math.hypot(a.x - b.x, a.z - b.z) > 42) continue; for (const e of [-0.6, 0, 0.6]) K.wire(m, [a.x + e * 0.7, 9.08, a.z + e * 0.7], [b.x + e * 0.7, 9.08, b.z + e * 0.7], 0.32); K.wire(m, [a.x, 5.78, a.z], [b.x, 5.78, b.z], 0.42, 0.034, 1); K.wire(m, [a.x, 5.5, a.z], [b.x, 5.5, b.z], 0.36, 0.02); } };
  // Two loudspeakers, back to back, up on the pole.
  const horns = (F) => { for (const e of [-1, 1]) { F.limb('iron', [0, 6.5, 0], [e * 0.3, 6.55, 0.1], 0.02, 0.02, { n: 5, sh: 2 }); F.loft('gray', [[0.16, 0.07], [0.34, 0.09], [0.52, 0.15], [0.68, 0.25], [0.7, 0.26]].map(([a, q]) => Array.from({ length: 14 }, (_, i) => { const t = i / 14 * PI * 2; return [e * (0.15 + a), 6.55 + q * Math.sin(t), 0.1 + q * Math.cos(t)]; })), { sh: 1.6 }); F.tube('black', e * 0.8, 6.55, 0.1, 0.2, 0.004, { axis: 'x', seg: 14 }); F.tube('gray', e * 0.26, 6.55, 0.1, 0.09, 0.16, { axis: 'x', seg: 10, sh: 1.3 }); } };
  function stand(n, F, r, { L, solids, walls2, B, C }) {
    const p = (a, y, c) => F.P(a, y, c); const box = (a0, a1, c0, c1, h) => { const [q, s] = [p(a0, 0, c0), p(a1, 0, c1)]; const b = { x0: Math.min(q[0], s[0]), x1: Math.max(q[0], s[0]), z0: Math.min(q[2], s[2]), z1: Math.max(q[2], s[2]) }; walls2.push({ x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, hw: (b.x1 - b.x0) / 2, hd: (b.z1 - b.z0) / 2, ry: 0 }); if (h) solids.push({ x0: b.x0 + 0.06, x1: b.x1 - 0.06, z0: b.z0 + 0.06, z1: b.z1 - 0.06, h: h - 0.05 }); };
    if (n === 'vend') { const V = F.sub(0, 0, 0.02); K.vending(V, V, r); const q = p(0, 1.35, 1.0); L.push({ x: q[0], y: q[1], z: q[2], i: 1.7, k: 0.5 }); C.homeLamps.push({ x: q[0], y: q[1], z: q[2], i: 1, k: 0.55 }); const b = p(0, 0, 0.8); B.sound('vend', b[0], b[2], { v: 0.4, reach: 11 }); box(-0.55, 0.55, 0, 0.76, 1.85); box(0.55, 1.0, 0, 0.62); }
    else if (n === 'bike') { K.bicycle(F.sub(0, 0, 0.34)); box(-0.95, 0.95, 0, 0.62); } else if (n === 'trash') { K.trash(F, r); box(-1, 1, 0, 0.8); } else if (n === 'truck') { K.truck(F.sub(0, 0, 0.86, r() < 0.5 ? 0 : PI)); box(-1.78, 1.78, 0, 1.6, 1.3); (C.hides ||= []).push({ x: p(0, 0, 1)[0], z: p(0, 0, 1)[2], truck: true }); C.shift = p(0, 0, 1)[0] < 0 ? 0.72 : -0.72; }
    else if (n === 'pots') { for (let i = 0; i < 4; i++) K.pot(F, -0.6 + i * 0.4 + r() * 0.08, 0.17, 0.1 + r() * 0.06, r, { tall: 0.35 + r() * 0.5 }); box(-0.8, 0.8, 0, 0.34); }
    else if (n === 'cones') { for (const a of [-0.35, 0.3]) cone(F, a, 0.3 + r() * 0.1); box(-0.6, 0.6, 0, 0.5); }
    return 1;
  }

  // ── which of them there are, and which of them are on ──
  const active = (i, a, b) => secs.slice(Math.max(0, i - a), i + b + 1); const jobs = new Map(); const drop = (C) => { for (const it of C.items) { const n = S.items.indexOf(it); if (n >= 0) S.items.splice(n, 1); G.free(it); } C.items = []; C.state = 0; };
  const cam0 = S.at = { x: secs[S.i].path[0][0], z: secs[S.i].path[0][1] };
  // What's next: whatever's been started, and then the nearest one. What's ahead of her counts as nearer than it is. When all of that's done it goes on with the next few.
  const due = () => { let best = null; let least = 1e9; for (const C of secs) { if (C.state === 2) continue; const d = C.state === 1 ? -1 : C.d < NEAR ? C.d - (C.i >= S.i && C.i < S.i + 4 ? 30 : 0) : C.i > S.i - 2 && C.i <= S.i + AHEAD ? 100 + 10 * Math.abs(C.i - S.i) : 1e9; if (d < least) { least = d; best = C; } } return best; };
  const work = (ms) => { const t = performance.now(); while (performance.now() - t < ms) { const C = due(); if (!C) return true; if (!C.state) { C.state = 1; C.ms = 0; jobs.set(C, build(C)); } const t1 = performance.now(); const j = jobs.get(C); while (performance.now() - t < ms) if (j.next().done) { jobs.delete(C); break; } C.ms += performance.now() - t1; } return false; };
  // Where she is decides which of them are there, all of one at the same time. Out at SEEN there's no telling the real one from the rough one.
  const see = (x, z) => { cam0.x = x; cam0.z = z; for (const C of secs) { C.d = gap(C, x, z); if (C.state === 2 && C.d > LOST && (C.i < S.i - 2 || C.i > S.i + AHEAD)) drop(C); const on = C.state === 2 && C.d < SEEN + (C.shown ? 4 : 0); if (on !== C.shown) { C.shown = on; for (const it of C.items) it.away = !on; if (C.lod) C.lod.away = on; } } };
  const fit = () => { S.fit = false; if (S.id != null && E.cur === S) E.rewall(); };
  Object.defineProperty(S, 'walls', { get: () => [...active(S.i, 1, 1).flatMap((C) => [...C.walls, ...C.own.filter((w) => w.on), ...(C.state === 2 && C.shut ? C.shut.walls : [])]), ...S.extra.flatMap((x) => x.walls || [])] });
  Object.defineProperty(S, 'lights', { get: () => { const l = []; for (const C of secs) { if (!(C.d < 42)) continue; if (!C.world) C.world = [...C.halos, ...(C.homeLamps || [])].map((h) => ({ ...h, ...((q) => ({ x: q.x, z: q.z }))(join(C.T, { x: h.x, z: h.z, ry: 0 })), far: 40 })); if (C.state === 2 && C.homeLamps && !C.full) { C.world = null; C.full = true; } if (C.world) l.push(...C.world); for (const q of C.lights) if (q.i > 0 || S.t - (q.was ?? -99) < 5) { if (q.i > 0) q.was = S.t; const p = join(C.T, { x: q.x, z: q.z, ry: 0 }); l.push({ ...q, key: q, x: p.x, z: p.z, pri: q.pri ?? 6 }); } } return [...l, ...S.extra.flatMap((x) => x.lights || [])]; } });
  S.ground = (x, z) => { for (const C of [secs[S.i], secs[S.i + 1], secs[S.i - 1]]) if (C?.P.ground && C.foot.some((b) => x > b[0] - 0.4 && x < b[1] + 0.4 && z > b[2] - 0.4 && z < b[3] + 0.4)) { const q = local(C.T, x, z); const g = C.P.ground(q.x, q.z); if (g) return g; } return 0; };
  // Where she is: which one of them, and how far along all of it.
  const within = (C, x, z, k = 0) => C?.foot.some((b) => x > b[0] - k && x < b[1] + k && z > b[2] - k && z < b[3] + k);
  S.along = (x, z, i = S.i) => { let best = null; for (const C of active(i, 1, 1)) { let s = C.s0; for (let n = 1; n < C.path.length; n++) { const [a, b] = [C.path[n - 1], C.path[n]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const t = clamp(((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l / l, 0, 1); const d = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z) + (C.i === i ? 0 : 0.2); if (!best || d < best.d) best = { d, s: s + t * l, i: C.i }; s += l; } } return best; };
  // A place that's that far along: { x, z, yaw, C }.
  S.point = (s) => { const C = secs.find((q) => s <= q.s0 + q.len) || secs[secs.length - 1]; let left = clamp(s - C.s0, 0, C.len); for (let n = 1; n < C.path.length; n++) { const [a, b] = [C.path[n - 1], C.path[n]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (left <= l || n === C.path.length - 1) { const t = left / l; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, yaw: Math.atan2(b[0] - a[0], -(b[1] - a[1])), C }; } left -= l; } return null; };
  S.find = (n) => secs.find((C) => C.P.name === n); S.local = (C, x, z) => local(C.T, x, z); S.world = (C, x, z) => join(C.T, { x, z, ry: 0 });
  const me = (C, cam) => { const q = local(C.T, cam.x, cam.z); return { x: q.x, z: q.z, yaw: cam.yaw + C.T.ry, here: C.i === S.i, s: S.s - C.s0, t: S.t - (C.since ?? S.t) }; };

  // ── what can be heard from here ──
  const hear = (E2, dt) => { const near = new Set(); for (const C of active(S.i, 1, 1)) for (const q of C.sounds) { const w = q.wx != null && !q.moves ? q : Object.assign(q, ((p) => ({ wx: p.x, wz: p.z }))(join(C.T, { x: q.x, z: q.z, ry: 0 }))); const d = dist(E2.cam, w.wx, w.wz); const v = q.on && !S.hushed ? q.v * clamp(1 - d / q.reach, 0, 1) ** 1.6 : 0; if (v > 0.002) { near.add(q); q.loop ||= snd.loop(q.name, { v: 0.0001, far: q.muffle }); q.now = (q.now || 0) + (v - (q.now || 0)) * (1 - Math.exp(-dt * 5)); q.loop?.set({ v: Math.max(0.0001, q.now), pan: panOf(bearing(E2.cam, w.wx, w.wz)) * clamp(d / 2.5, 0, 1), ...(q.rate ? { rate: q.rate } : {}) }); } } S.loops = S.loops.filter((q) => { if (near.has(q)) return true; q.now *= Math.exp(-dt * 6); if (q.now > 0.004) { q.loop?.set({ v: q.now }); return true; } q.loop?.stop(0.2); q.loop = null; q.now = 0; return false; }); for (const q of near) if (!S.loops.includes(q)) S.loops.push(q); };
  S.quiet = () => { for (const q of S.loops) { q.loop?.stop(0.3); q.loop = null; q.now = 0; } S.loops = []; };

  // Everything that she could see from the start is done before she can see any of it. S.pre: some more of it, while she's somewhere else.
  for (const C of secs) { const l = [...rough(C).map((q) => ({ b: q.b, h: q.h })), ...(C.P.solids || []).filter((q) => q.h - (q.y0 || 0) > 3.5).map((q) => ({ b: box4(C.T, [q.x0, q.x1, q.z0, q.z1]), h: q.h }))]; C.lod = plain(G, l); if (C.lod) own(C.lod); C.shown = false; }
  see(cam0.x, cam0.z); for (const C of secs) if (C.d < SEEN + 6) { C.state = 1; const j = build(C); while (!j.next().done); } see(cam0.x, cam0.z); fit(); S.pre = work;
  { const q = o.around?.(chain); if (q) S.sky = skyline(G, chain, q, (it) => { own(it); return it; }); }
  S.fresh = () => { S.i = o.at || 0; S.t = 0; };
  S.live = (E2, dt) => { E2.scene.env.dark = FAR; E2.scene.env.base = BASE; if (S.fit) fit(); if (E2.cur !== S) { o.tend?.(S, E2, dt); return; } };
  S.enter = (E2, from) => { S.i = S.along(E2.cam.x, E2.cam.z).i; see(E2.cam.x, E2.cam.z); E2.rewall(); o.enter?.(S, E2, from); if (!S.ended) { S.ended = true; E2.V.onEnd(S.quiet); } };
  S.leave = () => { S.quiet(); };
  S.step = (E2, dt) => {
    const { cam } = E2; S.t += dt; work(secs.some((C) => C.state !== 2 && C.d < SEEN + 14) ? 9 : 5); see(cam.x, cam.z);
    { const was = S.i; const here = [secs[S.i], secs[S.i + 1], secs[S.i - 1]].find((C) => within(C, cam.x, cam.z)); if (here && here.i !== was) { S.i = here.i; here.since = S.t; secs[was].P.leave?.(E2); here.P.enter?.(E2, me(here, cam)); fit(); o.moved?.(S, E2, here, was); } const q = S.along(cam.x, cam.z); S.s = q.s; }
    for (const C of active(S.i, 1, 1)) if (C.state === 2) C.P.step?.(E2, dt, me(C, cam)); hear(E2, dt); o.step?.(S, E2, dt);
  };
  return S;
}
export function cone(F, a, c, { k = 1, down = false } = {}) { const Q = down ? null : F; if (!Q) { const R = F.sub(a, 0.17 * k, c, 0.7); R.tube('gray', 0, 0, 0, 0.17 * k, 0.62 * k, { r2: 0.03, seg: 12, axis: 'x', sh: 1.7 }); return; } Q.box('dark', a, 0.015, c, 0.38 * k, 0.03, 0.38 * k, { sh: 4 }); Q.tube('gray', a, 0.34 * k, c, 0.14 * k, 0.64 * k, { r2: 0.028, seg: 14, sh: 1.5 }); Q.tube('white', a, 0.34 * k, c, 0.101 * k, 0.13 * k, { r2: 0.079 * k, seg: 14, sh: 0.95, cap: false }); Q.tube('white', a, 0.52 * k, c, 0.068 * k, 0.08 * k, { r2: 0.055 * k, seg: 14, sh: 0.95, cap: false }); }
export { ease };
