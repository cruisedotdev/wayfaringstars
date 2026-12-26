// Four places that she can walk home through (town.js has what a place is): a path along a canal, a playground with a phone booth, a parking lot
// with a car in it that's running, and an alley that gets narrower. There's nobody in any of them.
//
//   canal({ seed, turn, deep })    a path along a narrow canal, with frogs. They're quiet around her, and later there's another quiet spot behind her
//   park({ seed, turn })           a playground, and a phone booth by the street. One of the swings is moving, and the phone rings
//   lot({ seed, turn })            cars with sheets over them, and one that's running, with its doors open. With .parked it's the van instead
//   alley({ seed, turn })          between the backs of the houses, from 2.6 m down to 0.95 m. There's a light at the end of it
//
// All of them end in a corner (turn). deep: how far the rice field goes back.
//
// Nothing changes while she's looking at it. What's different when she turns around (S.…, in step()) waits until it's out of the picture. With less
// motion the swings only just move and the water keeps still. In the gentler horror nothing's different behind her.
import { mat4 } from './gl.js';
import { W, SQ, K, seeded, road, turned } from './town.js';
import { ring } from './models.js';
import { coil } from './fixtures.js';
import { snd } from './snd.js';
import { still } from './shimmer.js';
import { parked } from './van.js';
import { meter as electric } from './curb.js';
import * as O from './outdoor.js';
import { gentle, clamp, ease, bearing, panOf } from './view.js';

const PI = Math.PI; const TAU = PI * 2; const mix = (a, b, k) => a + (b - a) * k; const pick = (r, l) => l[Math.floor(r() * l.length)];
const way = (turn) => (turn === 'right' ? 1 : -1);
// Everything's worked out as if it were on the right: x goes out from the middle of the street to that side. s puts it on the left.
const rect = (s, x0, x1, z0, z1) => ({ x: s * (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.abs(x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, ry: 0 });
const foot = (s, x0, x1, z0, z1) => [Math.min(s * x0, s * x1), Math.max(s * x0, s * x1), Math.min(z0, z1), Math.max(z0, z1)];
const solid = (s, x0, x1, z0, z1, h, y0 = 0) => { const [a, b, c, d] = foot(s, x0, x1, z0, z1); const e = (q) => Math.min(0.07, q * 0.25); return { x0: a + e(b - a), x1: b - e(b - a), z0: c + e(d - c), z1: d - e(d - c), h: h - 0.03, y0 }; };
const sided = (m, s) => ({
  m, s, to: (n) => sided(n, s), box: (mat, x, y, z, w, h, d, o) => m.box(mat, s * x, y, z, w, h, d, o), tube: (mat, x, y, z, r, h, o) => m.tube(mat, s * x, y, z, r, h, o), pad: (mat, x, y, z, w, h, d, o) => m.pad(mat, s * x, y, z, w, h, d, o),
  floor: (mat, x0, x1, z0, z1, y = 0, sh = 1) => m.quad(mat, [s * x0, y, z0], [s * x1, y, z0], [s * x1, y, z1], [s * x0, y, z1], { sh }),
  quad: (mat, a, b, c, d, o) => m.quad(mat, ...[a, b, c, d].map(([x, y, z]) => [s * x, y, z]), o), tri: (mat, a, b, c, sh) => m.tri(mat, ...[a, b, c].map(([x, y, z]) => [s * x, y, z]), [0, 0], [1, 0], [1, 1], sh),
  // Somewhere to build from. street: its front's toward the street.
  at: (x, y, z, ry = 0) => K.on(m, s * x, y, z, ry), street: (x, z, y = 0) => K.on(m, s * x, y, z, -s * PI / 2), out: (x, z, y = 0) => K.on(m, s * x, y, z, s * PI / 2),
  cord: (mat, pts, r, o) => K.on(m, 0, 0, 0, 0).cord(mat, pts.map(([x, y, z]) => [s * x, y, z]), r, o), limb: (mat, a, b, r0, r1, o) => K.on(m, 0, 0, 0, 0).limb(mat, [s * a[0], a[1], a[2]], [s * b[0], b[1], b[2]], r0, r1, o),
});
const away = (me, x, z, a = 1.35) => Math.abs(bearing(me, x, z)) > a;
const near = (me, x, z) => Math.hypot(me.x - x, me.z - z);
// A corner at the end of it, the same as the one that a street's got.
const corner = (N, turn, r) => { const q = way(turn); return { x: -q * (W - 0.27), z: N + SQ - 0.5, ry: q * PI / 2, lamp: true, can: r() < 0.4 }; };
const front = (s, x, z0, z1, kinds = null) => ({ x: s * x, z: (z0 + z1) / 2, ry: -s * PI / 2, l: Math.abs(z1 - z0), kinds });
const end = (N, kinds = null) => ({ x: 0, z: N, ry: 0, l: SQ, end: true, kinds });
// Gray lines where there'd be writing.
const bars = (F, a, y, c, rows, sh = 3) => { for (const [x, b, w, h] of rows) F.box('dark', a + x, y + b, c, w, h, 0.003, { sh, faces: 's' }); };
// Pipes: a rail along a line, with posts under it.
function rail(Q, pts, { h = 0.8, low = 0.42, step = 2, r = 0.028, mat = 'white', sh = 0.55 } = {}) {
  O.put(Q.at(0, 0, 0), null, O.railOf(pts.map(([x, z]) => [Q.s * x, z]), { h, low, step, r, mat, sh }));
}
// Trees that are somewhere behind a wall. A trunk, a few branches that are flat, and leaves. The ones that are far off, or in the dark (dim), have less of everything.
function tree(F, a, c, h, r, k = 1, dim = 0) {
  const top = [a + (r() - 0.5) * 0.3, h * 0.6, c]; F.limb('wood', [a, 0, c], top, 0.085 * k, 0.045 * k, { n: 5, sh: 0.8 }); const n = dim ? 4 : 6; const t0 = r() * TAU;
  for (let i = 0; i < n; i++) { const t = t0 + i / n * TAU + r() * 0.7; const [x, z] = [a + Math.cos(t) * 0.6 * k, c + Math.sin(t) * 0.55 * k]; const y = h * (0.52 + r() * 0.36); const [u, v] = [h * (0.34 + r() * 0.2), 0.03 * k]; F.quad('wood', [a, u, c - v], [a, u, c + v], [x, y, z + v * 0.4], [x, y, z - v * 0.4], { sh: 0.7 }); K.bush(F, x, y - 0.45 * k, z, 1.55 * k, 1.2 * k, r, { n: dim ? 2 : 3, sh: dim || 0.9 }); }
}
const trees = (F, l, c, r, { h = 4, n = null, k = 1, dim = 0 } = {}) => { const e = n ?? Math.max(1, Math.round(l / 2.6)); for (let i = 0; i < e; i++) tree(F, -l / 2 + (i + 0.5) * l / e + (r() - 0.5) * 0.7, c + (r() - 0.5) * 0.5, h + r() * 1.5, r, k * (0.9 + r() * 0.35), dim); };
// Thin things, and leaves: there's light on them, but nothing throws a shadow on them. You wouldn't see it, and it'd be cut up into thousands of pieces for it.
function* thin(B, m, q) { const all = B.solids.splice(0); try { return yield* B.add(m, q); } finally { B.solids.push(...all); } }
// The back of a house. It's got a skin, a roof and a few windows, and nothing that you'd have to go near it to see.
function rear(F, w, d, r, { h = 5.2 + r() * 0.5, skin = null, sh = 0.62 + r() * 0.25, roof = null, n = Math.max(1, Math.round(w / 3)), wins = null } = {}) {
  F.box(skin || (r() < 0.5 ? 'siding' : 'plaster'), 0, h / 2, -d / 2, w, h, d, { sh, faces: 'nsew' }); K.roofOn(F, w, d, h, 1.1 + r() * 0.5, { o: 0.4, kind: roof || pick(r, ['hip', 'gable', 'gable']), mat: r() < 0.6 ? 'tiles' : 'slats' });
  for (const y of [0.95, 3.7]) for (let i = 0; i < n; i++) { if (r() < 0.25) continue; const a = -w / 2 + (i + 0.5) * w / n + (r() - 0.5) * 0.3; const w1 = 0.8 + r() * 0.8; small(F, a, y, w1, 0.95, 0.006); if (y > 3) wins?.push([F.P(a, y, 0.012), F.ry, w1, 0.95]); } F.tube('gray', w / 2 - 0.18, h / 2, 0.05, 0.035, h, { seg: 5, sh: 0.9, cap: false });
}
const small = (F, a, y, w, h, c) => { const q = (mat, x0, x1, y0, y1, z, sh) => F.quad(mat, [a + x0, y + y0, c + z], [a + x1, y + y0, c + z], [a + x1, y + y1, c + z], [a + x0, y + y1, c + z], { sh }); q('gray', -w / 2 - 0.05, w / 2 + 0.05, -0.05, h + 0.05, 0, 1); q('dark', -w / 2, -0.02, 0, h, 0.006, 1.6); q('dark', 0.02, w / 2, 0, h, 0.006, 1.6); F.box('gray', a, y - 0.07, c + 0.05, w + 0.14, 0.035, 0.1, { sh: 1.1 }); };

// ───────────────────────── along the canal ─────────────────────────
// The water's a hole. What's in it is the far side of the canal once more, upside down, and it's black under that (S.under). So the lamp's
// where it ought to be in the water from wherever she's standing.
const CAN = { path: 0.72, a: 0.98, b: 2.98, y: -0.27, field: 4.4, low: -0.12 };
function reeds(F, a, c, r, { h = 1.1, n = 6, y = 0 } = {}) {
  for (let i = 0; i < n; i++) { const [t, k, w] = [r() * TAU, 0.12 + r() * 0.3, 0.011 + r() * 0.008]; const [x, z] = [a + (r() - 0.5) * 0.3, c + (r() - 0.5) * 0.16]; const q = h * (0.65 + r() * 0.5); const [dx, dz] = [Math.cos(t) * k, Math.sin(t) * k * 0.6]; const [ux, uz] = [Math.sin(t) * w + w * 0.6, Math.cos(t) * w]; const sh = 1 + r() * 0.9; const at = (u, e, g) => [x + dx * u * u + e * ux * g, y + q * (u - 0.12 * u ** 4), z + dz * u * u + e * uz * g];
    F.quad('felt', at(0, -1, 1), at(0, 1, 1), at(0.6, 1, 0.9), at(0.6, -1, 0.9), { sh }); F.tri('felt', at(0.6, -1, 0.9), at(0.6, 1, 0.9), at(1, 0, 0), sh * 1.1); }
  if (r() < 0.3) { const x = a + (r() - 0.5) * 0.2; F.tube('straw', x, y + h * 0.55, c, 0.006, h * 1.1, { seg: 3, sh: 1.6, cap: false }); F.tube('leather', x, y + h * 1.1 + 0.06, c, 0.02, 0.15, { seg: 6, sh: 1.8 }); }
}
// A gate for the water: a frame made of concrete, a steel plate in it, and a wheel on top that lets it up and down.
function sluice(Q, z) {
  const { a, b, y } = CAN; const F = K.on(Q.m, 0, 0, z, 0); O.put(F, `outdoor sluice ${Q.s}`, O.sluiceGate(Math.min(Q.s * a, Q.s * b), Math.max(Q.s * a, Q.s * b), y));
}
// A narrow bridge, for one person, with rails.
function bridge(Q, z) {
  const [x0, x1] = [CAN.path + 0.06, CAN.b + 0.3]; O.put(K.on(Q.m, 0, 0, z, 0), `outdoor bridge ${Q.s}`, O.footbridge(Math.min(Q.s * x0, Q.s * x1), Math.max(Q.s * x0, Q.s * x1)));
}
export function canal({ seed = 1, turn = 'left', deep = 21 } = {}) {
  const r = seeded(seed * 521 + 29); const s = r() < 0.5 ? -1 : 1; const q = way(turn); const over = q === s; const N = -(31 + r() * 3); const A = -2.6; const Z = N + SQ; const D = CAN.field + deep; const mid = -0.76;
  const zb = mix(A, Z, 0.4 + r() * 0.05); const zs = mix(zb, Z, 0.46 + r() * 0.12); const [g0, g1] = [-5.4 - r() * 1.4, Z + 0.1]; let S = null;
  const lamp = { x: s * (3.5 + K.LAMP.c), y: 4.9, z: zb + 1.2 };
  return {
    name: 'canal', seed, N, turn, blank: 'block', in: { x: 0, z: 0, ry: PI }, out: turned(N, turn), path: [[0, 0], [s * mid, -3], [s * mid, N + W], [q * W, N + W]],
    foot: [[-W, W, N, 0], foot(s, W, D, Z, A), foot(s, -W - 7.4, -W, g1, g0)],
    fronts: [front(-s, W, 0, g0, ['grove']), front(-s, W, g0, g1), ...(over ? [front(-s, W, g1, N, ['grove'])] : []), front(s, W, 0, A, ['grove']), ...(over ? [] : [front(s, W, Z, N, ['grove'])]), end(N, ['grove'])],
    poles: [{ x: s * 3.5, z: lamp.z, ry: s * PI / 2, lamp: true, can: false }, corner(N, turn, r)], lamps: [], has: [], solids: [solid(s, W, D, A - 0.12, A, 1.7)],
    walls: [rect(s, CAN.path - 0.02, CAN.a, A + 0.1, zb + 0.5), rect(s, CAN.path - 0.02, CAN.a, zb - 0.5, Z - 0.1), rect(s, CAN.path, W + 0.4, A, A + 0.12), rect(s, CAN.path, W + 0.5, Z, Z - 0.1), rect(s, CAN.path, 3.4, zb + 0.44, zb + 0.56), rect(s, CAN.path, 3.4, zb - 0.56, zb - 0.44), rect(s, 2.95, 3.2, zb - 0.5, zb + 0.5)],
    * build(B) {
      const { a, b, y, field, low } = CAN; const m = B.mesh(); const Q = sided(m, s); const wet = B.mesh(); const R = Q.to(wet); const dry = B.mesh(); const G = Q.to(dry); S = { t: 0, all: false, spot: null, half: false, turned: 0, chain: true, v: 0, was: null }; const T = B.C.T; const base = mat4.at(T.x, 0, T.z, T.ry);
      // The path, and the gutter on the side where the houses are.
      Q.floor('asphalt', -W, W, 0, A, 0, 1.15); Q.floor('asphalt', -W, CAN.path, A, Z, 0, 1.05); for (const e of [-1, 1]) K.edge(m, W, e, 0, A, { lids: true, line: true }); K.edge(m, W, -s, A, Z, { lids: true, line: false }); for (let z = A - 1.6; z > Z; z -= 3.2) Q.floor('dark', -W + 0.42, CAN.path, z, z - 0.02, 0.004, 2); for (let i = 0; i < 4; i++) { const [x, z] = [-1.4 + r() * 1.3, mix(A, Z, 0.1 + i * 0.24)]; Q.floor('asphalt', x, x + 0.8 + r() * 0.4, z, z - 1 - r() * 1.6, 0.003, r() < 0.5 ? 0.8 : 1.35); }
      yield* road(B, m, N, turn, { z0: Z, r }); const L = A - Z; const c = (A + Z) / 2;
      // This side of the canal: the edge, the rail, and what's growing under it.
      Q.box('plaster', (CAN.path + a) / 2, -0.12, c, a - CAN.path, 0.36, L, { sh: 1.05 }); Q.quad('plaster', [a + 0.008, y, A], [a + 0.008, y, Z], [a + 0.008, 0.05, Z], [a + 0.008, 0.05, A], { sh: 0.6 }); const x = CAN.path + 0.12; rail(G, [[W + 0.05, A + 0.06], [x, A + 0.06], [x, zb + 0.5]], { h: 0.86 }); rail(G, [[x, zb - 0.5], [x, Z - 0.02], [W + 0.05, Z - 0.02]], { h: 0.86 }); { const F = Q.at(0, 0, 0); for (let i = 0; i < 15; i++) { const z = mix(A - 0.5, Z + 0.5, r()); K.bush(F, s * (CAN.path - 0.03), -0.05, z, 0.3 + r() * 0.2, 0.2 + r() * 0.22, r, { n: 2, sh: 1.2 }); } }
      yield;
      // The other side of it, and there's grass on that.
      R.quad('plaster', [b, y, A], [b, y, Z], [b, 0.05, Z], [b, 0.05, A], { sh: 1.05 }); R.floor('plaster', b, b + 0.24, A, Z, 0.05, 1.15); for (let z = A - 1; z > Z; z -= 2) R.quad('dark', [b - 0.004, y, z], [b - 0.004, y, z - 0.03], [b - 0.004, 0.05, z - 0.03], [b - 0.004, 0.05, z], { sh: 1.5 }); R.quad('dark', [b - 0.005, y, A], [b - 0.005, y, Z], [b - 0.005, y + 0.09, Z], [b - 0.005, y + 0.09, A], { sh: 3 }); Q.floor('turf', b + 0.24, field, A, Z, 0.03, 1.25);
      { const F = R.at(0, 0, 0); for (let i = 0; i < 27; i++) { const z = mix(A - 0.4, Z + 0.4, (i + r() * 0.8) / 27); if (Math.abs(z - zb) < 0.8 || Math.abs(z - zs) < 0.7) continue; const wade = r() < 0.4; reeds(F, s * (wade ? b - 0.12 - r() * 0.25 : b + 0.3 + r() * 0.3), z, r, { h: 0.7 + r() * 0.7, y: wade ? y : 0, n: 5 + Math.floor(r() * 4) }); } }
      yield; bridge(R, zb); sluice(R, zs); O.put(R.street(CAN.b + 0.24, zb), 'outdoor yard gate', O.yardGate(0.85));
      // Where the water comes out from under the street, and where it goes in again.
      for (const [z, e] of [[A, 1], [Z, -1]]) { Q.quad('plaster', [a, y, z], [b, y, z], [b, 0.12, z], [a, 0.12, z], { sh: 0.9 }); Q.quad('lum', [a + 0.3, y, z - e * 0.012], [b - 0.3, y, z - e * 0.012], [b - 0.3, -0.16, z - e * 0.012], [a + 0.3, -0.16, z - e * 0.012], { sh: 0 }); Q.box('plaster', (a + b) / 2, 0.06, z + e * 0.05, b - a + 0.5, 0.12, 0.14, { sh: 1 }); }
      // The field: water with rice in it, a ridge around it, and then a wall with trees over it, where it's too dark to see them.
      { const F1 = D - 1.4; Q.floor('lum', field, F1, A, Z, low - 0.34, 0); for (const [x0, x1, z0, z1] of [[field, field + 0.36, A, Z], [F1 - 0.4, D - 0.1, A, Z], [field, F1, A, A - 0.5], [field, F1, Z + 0.7, Z], [field, F1, c + 0.18, c - 0.18]]) { G.floor('sand', x0, x1, z0, z1, 0.05, 0.75); for (const [p, u] of [[[x0, z0, z1], 0], [[x1, z0, z1], 0], [[z0, x0, x1], 1], [[z1, x0, x1], 1]]) { const g = (k, h) => (u ? [k, h, p[0]] : [p[0], h, k]); G.quad('sand', g(p[1], low * 2 - 0.05), g(p[2], low * 2 - 0.05), g(p[2], 0.05), g(p[1], 0.05), { sh: [0.2, 0.2, 0.7, 0.7] }); } }
      for (let z = A - 0.72; z > Z + 0.9; z -= 0.38) { if (Math.abs(z - c) < 0.36) continue; for (let u = field + 0.62; u < Math.min(F1 - 0.6, field + 7.6); u += u < field + 3.6 ? 0.34 : 0.64) { const [x0, z0, h] = [u + (r() - 0.5) * 0.07, z + (r() - 0.5) * 0.06, 0.17 + r() * 0.09]; for (let i = 0; i < (u < field + 3.6 ? 3 : 2); i++) { const t = r() * TAU; const [dx, dz] = [Math.cos(t) * 0.07, Math.sin(t) * 0.07]; const sh = 1.1 + r() * 0.8; G.tri('felt', [x0 - 0.013, low, z0 - 0.009], [x0 + 0.013, low, z0 + 0.009], [x0 + dx, low + h, z0 + dz], sh); if (i < 2 && u < field + 3.6) G.tri('felt', [x0 - 0.013, low, z0 - 0.009], [x0 + 0.013, low, z0 + 0.009], [x0 + dx, low - h, z0 + dz], sh * 0.4); } } }
      yield; for (const [x0, x1, z0, z1] of [[W + 0.02, D, A - 0.12, A - 0.005], [W + 0.5, D, Z + 0.3, Z + 0.42], [D - 0.12, D, A, Z + 0.3]]) { G.box('block', (x0 + x1) / 2, 0.86, (z0 + z1) / 2, x1 - x0, 1.72, Math.abs(z1 - z0), { sh: 0.2, foot: 0.6 }); G.box('gray', (x0 + x1) / 2, 1.755, (z0 + z1) / 2, x1 - x0 + 0.05, 0.07, Math.abs(z1 - z0) + 0.05, { sh: 0.2 }); } trees(G.street(D - 0.9, c), L - 2, 0, r, { h: 4.2, n: 11, k: 1.7, dim: 0.2 }); trees(G.at((D + field + 4) / 2, 0, Z + 1.05), D - field - 5, 0, r, { h: 3.6, n: 6, k: 1.6, dim: 0.3 }); }
      // Behind the long wall on this side.
      { const l = g0 - g1; const c = (g0 + g1) / 2; for (const e of [-1, 1]) rear(G.out(-W - 1.7 - r() * 0.9, c + e * l * 0.26), Math.min(l * 0.42, 5.2 + r() * 1.6), 4.4, r); trees(G.out(-W - 1.3, c), l * 0.2, 0, r, { h: 4.2, k: 1.1, n: 2 }); for (let i = 0; i < 5; i++) K.bush(G.at(0, 0, 0), s * (-W - 0.5), 1.1, g0 - l * (0.06 + 0.2 * i + r() * 0.1), 1.0, 0.75 + r() * 0.3, r, { n: 3, sh: 0.9 }); Q.floor('sand', -W - 2.6, -W - 0.2, g1, g0, 0, 0.5); } if (B.look.posters) { B.poster(Q.street(b + 0.14, zs), 0, 1.25, 0.004); }
      yield* B.add(m); yield* thin(B, dry, { max: 2.2 }); const real = yield* thin(B, wet, { max: 1.4 });
      // What's in the water.
      const twin = B.put({ ...real }); twin.gain = 0.62; const g = B.mesh(); { const F = sided(g, s).out(3.5, lamp.z); F.tube('plaster', 0, 4.9, 0, 0.165, 9.8, { r2: 0.105, seg: 10, sh: 0.9 }); F.pad('gray', 0, 5.03, K.LAMP.c, 0.2, 0.1, 0.62, { r: 0.04, sh: 1.2 }); F.box('gray', 0, 5.0, 0.6, 0.05, 0.05, 1.1, { sh: 1 }); K.bulbOf(F); } const post = yield* thin(B, g, { max: 3 }); post.gain = 0.7;
      S.under = (k) => { const n = mat4.mul(base, new Float32Array([1, 0, 0, 0, k, -1, k * 0.7, 0, 0, 0, 1, 0, -k * y, 2 * y, -k * 0.7 * y, 1])); twin.m = n; post.m = n; }; S.under(0);
      const k = B.mesh(); { const E = sided(k, s); const [x0, x1, y0, z0, z1] = [0.2, 10, -8, A + 2, Z - 2]; E.floor('lum', x0, x1, z0, z1, y0, 0); for (const e of [x0, x1]) E.quad('lum', [e, y0, z0], [e, y0, z1], [e, -0.5, z1], [e, -0.5, z0], { sh: 0 }); for (const e of [z0, z1]) E.quad('lum', [x0, y0, e], [x1, y0, e], [x1, -0.5, e], [x0, -0.5, e], { sh: 0 }); for (let i = 0; i < 14; i++) { const [u, z] = [a + 0.1 + r() * (b - a - 0.2), mix(A, Z, r())]; const w = 0.03 + r() * 0.04; E.quad('lum', [u, y + 0.003, z], [u + w, y + 0.003, z + w * 0.6], [u + w * 0.7, y + 0.003, z - w], [u - w * 0.4, y + 0.003, z - w * 0.7], { sh: 0.1 + r() * 0.12 }); } } yield* B.add(k);
      // Its light on the water comes toward her, in pieces.
      const glints = []; for (let i = 0; i < 16; i++) { const n = B.mesh(); const [w, d] = [0.14 + r() * 0.24, 0.05 + r() * 0.05]; n.quad('lum', [-w, 0, d], [w, 0, d], [w * 0.7, 0, -d], [-w * 0.7, 0, -d]); const it = yield* B.add(n, { y: -9 }); it.on = false; glints.push({ it, k: r() * 9 }); } S.glints = glints;
      // The chain across the bridge: hooked in, and hanging down from the one side of it.
      const hang = (open) => { const n = B.mesh(); const E = sided(n, s); const x2 = CAN.path + 0.08; const pts = open ? [[x2, 0.86, zb + 0.45], [x2 - 0.02, 0.6, zb + 0.43], [x2 - 0.03, 0.3, zb + 0.42], [x2 - 0.05, 0.1, zb + 0.4], [x2 - 0.03, 0.14, zb + 0.24], [x2 + 0.02, 0.14, zb + 0.1]] : Array.from({ length: 11 }, (_, i) => { const t = i / 10; return [x2, 0.86 - 0.16 * 4 * t * (1 - t), zb + 0.45 - t * 0.9]; }); O.put(E.at(0, 0, 0), null, O.chainAlong(pts.map(([x, y2, z]) => [s * x, y2, z]), open ? 19 : 18)); const F = E.street(x2 - 0.02, zb + (open ? 0.42 : 0), open ? 0.4 : 0.55); O.put(F, 'outdoor tag', O.tag(0.36, 0.24), { rz: open ? 1.35 : 0 }); if (!open) bars(F, 0, 0, 0.008, [[0, 0.06, 0.24, 0.04], [-0.02, -0.005, 0.26, 0.014], [-0.05, -0.045, 0.2, 0.014]]); return n; };
      S.shut = yield* thin(B, hang(false)); S.open = yield* thin(B, hang(true)); S.open.on = false; S.gate = B.wall(rect(s, CAN.path - 0.02, CAN.a, zb - 0.5, zb + 0.5));
      // The frogs, some of them in the canal and some of them in the field, and the rings that they leave when they jump in.
      S.frogs = Array.from({ length: 9 }, (_, i) => { const z = mix(A - 0.6, Z + 0.6, i / 8); const far = i % 3 === 1; const u = far ? field + 0.5 + r() * 0.9 : a + 0.5 + r() * 0.9; return { x: s * u, z, y: far ? low : y, k: 1, wait: 0, quiet: false, snd: B.sound('frogs', s * u, z, { v: 0, reach: 21, rate: 0.93 + ((i * 0.37) % 1) * 0.15 }) }; });
      S.rings = []; for (let i = 0; i < 3; i++) { const n = B.mesh(); const F = K.on(n, 0, 0, 0, 0); for (const [e, sh] of [[1, 0.55], [0.72, 0.4]]) for (let j = 0; j < 22; j++) { const [t0, t1] = [j / 22 * TAU, (j + 1) / 22 * TAU]; const p = (t, v) => [Math.cos(t) * v, 0, Math.sin(t) * v]; F.quad('lum', p(t0, e), p(t1, e), p(t1, e - 0.06), p(t0, e - 0.06), { sh }); } const it = yield* B.add(n); it.on = false; S.rings.push({ it, t: 9 }); }
      B.sound('canal', s * 2, zs, { v: 0.4, reach: 11 }); S.B = B; snd.ready('drip');
    },
    step(E, dt, me) {
      if (!S?.B) return; const calm = still(); S.t += dt; const { a, b, y } = CAN;
      // ── the water ──
      S.under(calm ? 0 : 0.012 * Math.sin(S.t * 0.8) + 0.007 * Math.sin(S.t * 2.1));
      S.glints.forEach((g, i) => { const f = 0.24 + i * 0.036 + (calm ? 0 : 0.012 * Math.sin(S.t * (1.1 + g.k * 0.1) + g.k)); const [dx, dz] = [lamp.x - me.x, lamp.z - me.z]; const [x, z] = [me.x + dx * f, me.z + dz * f]; const on = s * x > a + 0.12 && s * x < b - 0.12 && z < A - 0.1 && z > Z + 0.1 && Math.abs(z - zb) > 0.55 && Math.hypot(dx, dz) < 30; g.it.on = on; if (!on) return; const w = calm ? 0 : 0.05 * Math.sin(S.t * (1.7 + g.k * 0.2) + g.k * 3); const t = Math.atan2(dx, dz); g.it.set(x + Math.cos(t) * w, y + 0.006 + i * 0.0004, z - Math.sin(t) * w, t); g.it.gain = 1.05 * Math.exp(-(((f - 0.3) / 0.34) ** 2)) * (calm ? 0.8 : 0.72 + 0.28 * Math.sin(S.t * (0.9 + g.k * 0.13) + g.k * 5)); });
      for (const q2 of S.rings) { if (q2.t > 3) continue; q2.t += dt * (calm ? 0.6 : 1); q2.it.on = q2.t < 2.6; const w = S.B.world(q2.x, q2.z); q2.it.m = mat4.at(w.x, q2.y + 0.008, w.z, 0, 0, 0, 0.08 + q2.t * 0.36); q2.it.gain = 0.9 * (1 - q2.t / 2.6) ** 1.3; }
      // ── the frogs ──
      const plop = (x, z, h, v) => { const g = S.rings.reduce((p, c) => (c.t > p.t ? c : p)); Object.assign(g, { t: 0, x, z, y: h }); snd.play('drip', { v, rate: 0.5 + Math.random() * 0.1, pan: panOf(bearing(me, x, z)), far: 1500 }); };
      const v = me.here && S.was != null && dt ? Math.abs(me.s - S.was) / dt : 0; S.v += (Math.min(v, 3) - S.v) * (1 - Math.exp(-dt * 6)); S.was = me.s; const back = Math.cos(me.yaw) < -0.25;
      if (me.here) { S.left = S.all = false; S.in = true; } else if (S.in && !S.left) { S.left = true; S.all = true; S.spot = null; }
      if (me.here && !gentle()) {
        // It starts where she's been, and it comes after her a little faster than she walks. When she stops it takes it a moment to.
        if (!S.half && me.z < zb - 1.5 && !back) { S.half = true; S.spot = { s: Math.max(1, me.s - 13), v: 0 }; }
        if (S.spot) { S.spot.v += (S.v * 1.24 - S.spot.v) * (1 - Math.exp(-dt / 0.75)); S.spot.s = Math.min(me.s - 2.6, S.spot.s + Math.max(0, S.spot.v) * dt); if (back) { S.spot = null; S.turned = 0.001; } } else if (S.turned && S.turned < 9) { S.turned = back ? 0.001 : S.turned + dt * (S.v > 0.8 ? 1 : 0); if (S.turned > 2.6) { S.turned = 9; const z = me.z + 3.1; if (z < A - 0.4) plop(s * (a + 0.4), z, y, 0.34); } }
        // Somebody's been at the chain. She isn't let go by it: the gate at the other end's still shut.
        if (S.chain && me.z < zb - 5 && away(me, s * 0.8, zb) && near(me, s * 0.8, zb) > 4) { S.chain = false; S.shut.on = false; S.open.on = true; S.gate.on = false; E.rewall(); }
      }
      for (const f of S.frogs) {
        const d = near(me, f.x, f.z); const by = me.here && d < (f.quiet ? 7.8 : 7); const behind = f.z > me.z; const after = !!S.spot && Math.abs(f.z + S.spot.s) < 4.4; const gone = !!S.turned && behind && me.here; const hush = by || after || gone;
        if (hush && !f.quiet) { f.quiet = true; if (!gone && (after ? !by : d < 7.1 && Math.random() < 0.5)) plop(f.x, f.z, f.y, after && !by ? 0.26 : 0.16); f.wait = 0.7 + Math.random() * 1.6; f.was = after && !by; } else if (!hush && f.quiet) { if (S.all || (f.wait -= dt) <= 0) f.quiet = false; }
        f.k += ((f.quiet ? 0 : 1) - f.k) * (1 - Math.exp(-dt * (f.quiet ? 9 : S.all ? 9 : 0.9))); f.snd.v = 0.62 * f.k;
      }
    },
  };
}

// ───────────────────────── a playground ─────────────────────────
const SWING = { y: 2.15, l: 1.62, gap: 0.6 };
const swings = (F) => O.put(F, 'outdoor swings', O.swingFrame(SWING.y, SWING.gap));
// One seat and its chains, hanging from 0.
const hanging = (F) => O.put(F, 'outdoor seat', O.swingSeat(SWING.l));
// a: it goes down toward +a.
const slide = (F) => O.put(F, 'outdoor slide', O.slide);
// Things to sit on, on a big spring, that rock when you're small. One's got ears and the other one's got a tail, and that's all they've got.
function rider(m, kind) { const F = K.on(m, 0, 0, 0, 0); O.put(F, `outdoor rider ${kind}`, O.rider(kind)); coil(m, 'gray', [[0, 0.03, 0], [0, 0.4, 0]], 5, 0.078, 0.014, { sh: 1.8 }); }
// A clock on a pole, and you can see it from both sides. It hasn't got any hands.
function clock(F) {
  F.tube('gray', 0, 1.55, 0, 0.05, 3.1, { r2: 0.04, seg: 9, sh: 1.2 }); F.tube('gray', 0, 0.06, 0, 0.1, 0.12, { seg: 10, sh: 1 }); F.tube('gray', 0, 3.42, 0, 0.35, 0.17, { axis: 'z', seg: 24, sh: 1 }); F.loft('gray', [-0.09, 0.09].flatMap((c) => [[0.35, c], [0.31, c * 1.12]]).map(([k, c]) => ring(24, (t) => [k * Math.cos(t), 3.42 + k * Math.sin(t), c])), { sh: 1.3 });
  for (const e of [-1, 1]) { const D = F.sub(0, 3.42, e * 0.094, e > 0 ? 0 : PI); const n = 24; for (let i = 0; i < n; i++) { const [t0, t1] = [i / n * TAU, (i + 1) / n * TAU]; D.quad('lum', [0, 0, 0], [0.305 * Math.cos(t0), 0.305 * Math.sin(t0), 0], [0.305 * Math.cos(t1), 0.305 * Math.sin(t1), 0], [0, 0, 0], { sh: [0.62, 0.5, 0.5, 0.62] }); } for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; const [w, h] = i % 3 ? [0.012, 0.035] : [0.024, 0.06]; const at = (u, v) => [0.255 * Math.sin(t) + u * Math.cos(t) + v * Math.sin(t), 0.255 * Math.cos(t) - u * Math.sin(t) + v * Math.cos(t), 0.003]; D.quad('lum', at(-w / 2, -h / 2), at(w / 2, -h / 2), at(w / 2, h / 2), at(-w / 2, h / 2), { sh: 0.02 }); } D.tube('lum', 0, 0, 0.004, 0.016, 0.004, { axis: 'z', seg: 8, sh: 0.05 }); }
}
// A phone booth. Its door's at +c, and the phone's at the back.
const BOOTH = { h: 0.47, top: 2.18 };
function booth(F) {
  const { h, top } = BOOTH; O.put(F, 'outdoor booth', O.boothFrame(h, top));
  // The strip around the top's lit from inside, and there's a panel in the ceiling.
  F.box('lum', 0, top + 0.13, 0, 1.0, 0.2, 1.0, { sh: 0.85, faces: 'nsew' }); F.quad('glow', [-0.27, top - 0.004, -0.27], [0.27, top - 0.004, -0.27], [0.27, top - 0.004, 0.27], [-0.27, top - 0.004, 0.27], { sh: 0.8 });
  for (let i = 0; i < 4; i++) { const D = F.sub(0, top + 0.13, 0, i * PI / 2); for (const [x, y, w, t] of [[-0.3, 0, 0.1, 0.1], [-0.02, 0.03, 0.34, 0.03], [-0.06, -0.035, 0.26, 0.022]]) D.quad('lum', [x - w / 2, y - t / 2, 0.504], [x + w / 2, y - t / 2, 0.504], [x + w / 2, y + t / 2, 0.504], [x - w / 2, y + t / 2, 0.504], { sh: 0.12 }); }
  // What there is of the glass: a few lines where it's caught the light.
  for (let i = 0; i < 4; i++) { const D = F.sub(0, 0, 0, i * PI / 2); for (const [x, y, l, w] of i % 2 ? [[-0.3, 1.2, 0.55, 0.022], [-0.22, 1.16, 0.42, 0.01], [0.12, 0.4, 0.34, 0.016]] : [[0.1, 1.35, 0.42, 0.02], [0.17, 1.38, 0.3, 0.01], [-0.34, 0.45, 0.3, 0.014]]) D.quad('lum', [x, y, h + 0.004], [x + w, y, h + 0.004], [x + w + l * 0.42, y + l, h + 0.004], [x + l * 0.42, y + l, h + 0.004], { sh: 0.3 }); }
  // The phone, on its shelf: a slot for the card, a small window with nothing in it, twelve keys, and a telephone book under it.
  O.put(F, 'outdoor phone', O.payPhone(-h + 0.05));
}
// The part of it that you'd hold, on its hook, or hanging by its cord.
function receiver(m, F, off) {
  const c0 = -BOOTH.h + 0.05; const [x, y, z] = off ? [-0.2, 0.62, c0 + 0.36] : [-0.13, 1.27, c0 + 0.285]; const Q = F.sub(x, y, z, off ? 0.9 : 0); O.put(Q, 'outdoor handset', O.handset);
  const [a, b] = [F.P(-0.16, 1.03, c0 + 0.22), Q.P(0, off ? 0.13 : -0.13, 0)]; const low = off ? a.map((v, i) => mix(v, b[i], 0.5) + (i === 1 ? 0.06 : 0)) : a.map((v, i) => mix(v, b[i], 0.5) - (i === 1 ? 0.1 : 0)); coil(m, 'dark', [a, low, b], off ? 8 : 5, 0.009, 0.0032, { sh: 7 });
}
export function park({ seed = 1, turn = 'left' } = {}) {
  const r = seeded(seed * 433 + 11); const s = r() < 0.5 ? -1 : 1; const q = way(turn); const A = -5.1 - r() * 0.8; const E0 = A - 16.6; const Z = E0 - 4.7 - r() * 2.2; const N = Z - SQ; const D = W + 11.4; const [h0, h1] = [-7.4 - r() * 1.6, Z + 0.1]; let S = null;
  const sw = { x: W + 2.3, z: A - 4.6 }; const gz = A - 8.4; const box = { x: W + 0.68, z: E0 + 0.72 }; const lamp = { x: W + 6.1, z: A - 8.8 }; const total = -N; const toys = [{ x: W + 2.5, z: A - 11.6, ry: 0.5 + r() * 0.5 }, { x: W + 3.6, z: A - 13.1, ry: 0.1 + r() * 0.5 }];
  return {
    name: 'park', seed, N, turn, blank: 'block', in: { x: 0, z: 0, ry: PI }, out: turned(N, turn), path: [[0, 0], [0, N + W], [q * W, N + W]],
    foot: [[-W, W, N, 0], foot(s, W, D, E0, A), foot(s, W, W + 8.2, Z, E0), foot(s, -W - 7.4, -W, h1, h0)],
    fronts: [front(-s, W, 0, h0, ['grove', 'yard']), front(-s, W, h0, h1), ...(q === -s ? [] : [front(-s, W, h1, N, ['grove', 'yard'])]), front(s, W, 0, A, ['yard', 'grove']), front(s, W, E0, Z), ...(q === s ? [] : [front(s, W, Z, N, ['grove'])]), end(N, ['grove', 'yard', 'store'])],
    poles: [corner(N, turn, r)], has: r() < 0.5 ? ['bike'] : [], solids: [solid(s, W, D, A - 0.14, A, 1.7), solid(s, W, D, E0, E0 + 0.14, 1.7), solid(s, W + 1.1, W + 7.7, Z + 0.3, E0 - 0.7, 5.4)],
    lamps: [{ x: s * lamp.x, y: 3.75, z: lamp.z, i: 2.3, k: 0.062 }, { x: s * box.x, y: 1.98, z: box.z, i: 1.5, k: 0.3 }],
    walls: [rect(s, W + 0.1, W + 0.3, A, gz + 0.85), rect(s, W + 0.1, W + 0.3, gz - 0.85, E0), rect(s, box.x - 0.5, box.x + 0.5, box.z - 0.5, box.z + 0.5), rect(s, D - 0.2, D, E0, A), rect(s, W, D, A - 0.2, A), rect(s, W, D, E0, E0 + 0.2), rect(s, sw.x - 1.7, sw.x + 1.8, sw.z - 1.8, sw.z + 1.8), rect(s, W + 6.8, W + 7.5, A - 6.3, A - 2.4), rect(s, W + 6.0, W + 9.0, A - 14.6, A - 11.9), rect(s, W + 10.1, W + 10.7, A - 9.6, A - 7.9), rect(s, W + 0.75, W + 1.2, gz - 1.9, gz - 1.45), rect(s, lamp.x - 0.1, lamp.x + 0.1, lamp.z - 0.1, lamp.z + 0.1), rect(s, W + 1.2, W + 1.45, A - 14.1, A - 13.85), ...toys.map((t) => rect(s, t.x - 0.4, t.x + 0.4, t.z - 0.4, t.z + 0.4))],
    * build(B) {
      S = { t: 0, a: still() ? 0.05 : 0.15, b: 0, ph: 0, state: 'idle', next: 0, stop: null, both: false, wait: 0, drip: 3 }; const m = B.mesh(); const Q = sided(m, s); yield* road(B, m, N, turn, { r }); yield; const t = Q.to(B.mesh());
      Q.floor('sand', W, D, A, E0, 0.004, 0.85); for (const [z0, z1] of [[A, gz + 0.8], [gz - 0.8, E0]]) Q.box('plaster', W + 0.06, 0.05, (z0 + z1) / 2, 0.12, 0.13, z0 - z1, { sh: 1 }); Q.floor('plaster', W, W + 1.1, gz + 0.8, gz - 0.8, 0.006, 0.7); for (const e of [-0.36, 0.36]) O.put(t.at(W + 0.35, 0, gz + e), 'outdoor bollard', O.bollard(0.68));
      const low = { h: 0.62, low: 0.32, step: 1.8 }; rail(t, [[W + 0.2, A - 0.2], [W + 0.2, gz + 0.82]], low); rail(t, [[W + 0.2, gz - 0.82], [W + 0.2, box.z + 0.56]], low);
      swings(t.at(sw.x, 0, sw.z, PI / 2)); slide(t.at(W + 7.15, 0, A - 4.4, PI / 2)); yield;
      // The sandbox, and a bucket that somebody's left in it, and the spade.
      O.put(t.at(W + 7.5, 0, A - 13.25), null, O.sandbox(seed, s));
      // Somewhere to sit, somewhere to drink, the clock, and the lamp.
      O.put(t.street(W + 10.35, A - 8.75), 'outdoor bench', O.bench);
      O.put(t.street(W + 0.98, gz - 1.68), 'outdoor drinking', O.drinking);
      clock(t.at(W + 1.32, 0, A - 13.98)); { const F = t.street(lamp.x, lamp.z); F.tube('gray', 0, 1.8, 0, 0.055, 3.6, { r2: 0.04, seg: 9, sh: 1.2 }); O.put(F, 'outdoor foot 55', O.poleFoot(0.055)); F.box('gray', 0, 3.95, 0, 0.4, 0.05, 0.4, { sh: 1.1, faces: 'nsewtb' }); F.box('glow', 0, 3.79, 0, 0.26, 0.24, 0.26, { sh: 0.62 }); for (const e of [-1, 1]) for (const c of [-1, 1]) F.box('gray', e * 0.15, 3.78, c * 0.15, 0.025, 0.32, 0.025, { sh: 1 }); F.tube('gray', 0, 3.63, 0, 0.15, 0.05, { seg: 10, sh: 1.2 }); }
      yield;
      // What's around it.
      { const g = B.mesh(); const G = Q.to(g); const G2 = Q.to(B.mesh()); G.box('block', D - 0.06, 0.85, (A + E0) / 2, 0.12, 1.7, A - E0, { sh: 0.95, foot: 0.7, faces: s > 0 ? 'w' : 'e' }); G.box('gray', D - 0.06, 1.735, (A + E0) / 2, 0.17, 0.07, A - E0, { sh: 0.95 }); for (const [z, e] of [[A - 0.07, -1], [E0 + 0.07, 1]]) { G.box('block', (W + D) / 2, 0.85, z, D - W, 1.7, 0.12, { sh: 0.95, foot: 0.7, faces: e < 0 ? 'n' : 's' }); G.box('block', W + 0.004, 0.85, z, 0.01, 1.7, 0.116, { sh: 0.9, faces: s > 0 ? 'w' : 'e' }); G.box('gray', (W + D) / 2, 1.735, z, D - W, 0.07, 0.17, { sh: 0.95 }); if (B.look.posters > 1) B.poster(G.at(W + 3 + r() * 4, 0, z + e * 0.06, e > 0 ? 0 : PI), 0, 1.15, 0.006); } trees(G2.street(D - 1.0, (A + E0) / 2), A - E0 - 1.4, 0, r, { h: 4.6, k: 1.35, n: 6 }); for (let i = 0; i < 7; i++) K.bush(G2.at(0, 0, 0), s * (D - 0.5), 0, mix(A - 1, E0 + 1, (i + r() * 0.6) / 7), 1.1, 0.8 + r() * 0.4, r, { n: 3, sh: 0.9 }); { const l = h0 - h1; const c = (h0 + h1) / 2; for (const e of [-1, 1]) rear(G2.out(-W - 1.7 - r(), c + e * l * (0.24 + r() * 0.05)), 5.2 + r() * 1.4, 4.5, r); Q.floor('sand', -W - 2.8, -W - 0.2, h1, h0, 0, 0.5); trees(G2.out(-W - 1.4, c), l * 0.2, 0, r, { h: 4.4, k: 1.2, n: 2 }); }
      yield* B.add(g, { max: 1.7 }); yield* thin(B, G2.m, { max: 1.7 }); }
      { const l = E0 - Z; const F = t.street(W + 1.1, (E0 + Z) / 2 + 0.2); rear(F, l - 1, 6.6, r, { h: 5.5, skin: 'siding', sh: 0.8, roof: 'gable' }); K.cooler(F, -s * (l / 2 - 1.3), 2.9, 0.02, r, { up: 1.6 }); small(F.sub(s * (l / 2 - 0.5), 0, -3.4, s * PI / 2), 0.3, 3.7, 1.2, 0.95, 0.006); Q.floor('sand', W + 0.1, W + 8.2, E0, Z, 0, 0.5); }
      const F = t.street(box.x, box.z); booth(F); if (B.look.posters) B.poster(F.sub(0, 0, 0, s * PI / 2), -0.02, 1.42, BOOTH.h + 0.01); if (B.look.posters > 1) B.poster(Q.at(W + 1.32, 0, A - 13.98), 0, 1.3, 0.05); yield* B.add(m, { max: 1.6 }); yield* thin(B, t.m, { max: 1.5 });
      const one = (off) => { const n = B.mesh(); receiver(n, sided(n, s).street(box.x, box.z), off); return n; }; S.on = yield* thin(B, one(false)); S.off = yield* thin(B, one(true)); S.off.on = false;
      S.seats = []; for (const e of [-1, 1]) { const n = B.mesh(); hanging(K.on(n, 0, 0, 0, PI / 2)); const z = sw.z + e * SWING.gap; const it = yield* thin(B, n, { x: s * sw.x, y: SWING.y, z }); S.seats.push({ it, z }); }
      S.toys = []; for (const [i, t] of toys.entries()) { const n = B.mesh(); rider(n, i); const ry = s > 0 ? -t.ry : PI + t.ry; const it = yield* thin(B, n, { x: s * t.x, z: t.z, ry }); S.toys.push({ it, t, ry }); }
      S.moths = []; for (let i = 0; i < 6; i++) { const n = B.mesh(); const w = 0.012 + r() * 0.008; n.quad('lum', [-w, -w, 0], [w, -w, 0], [w, w, 0], [-w, w, 0], { sh: 0.95 }); const it = yield* B.add(n, { x: s * box.x, y: 2.1, z: box.z }); S.moths.push({ it, k: r() * 20, w: 0.8 + r() * 0.9 }); }
      snd.ready('phone', 'handset', 'swing', 'drip');
    },
    step(E, dt, me) {
      if (!S?.moths) return; const calm = still(); S.t += dt; const bx = s * box.x; const by = near(me, bx, box.z); const far = near(me, s * sw.x, sw.z);
      for (const { it, k, w } of S.moths) { const t = S.t * (calm ? 0.2 : 1) * w + k; const [a, b] = [Math.sin(t * 2.1) + 0.5 * Math.sin(t * 5.3 + k), Math.cos(t * 1.7 + k) + 0.5 * Math.cos(t * 4.1)]; const l = Math.max(0.62, Math.hypot(a, b) * 0.62) / (Math.hypot(a, b) || 1); it.set(bx + a * l, 2.12 + 0.3 * Math.sin(t * 1.3 + k * 2) + 0.07 * Math.sin(t * 7), box.z + b * l, t * 0.7); }
      // ── the swings ──
      const was = Math.sin(S.ph); S.ph += dt * TAU / (calm ? 5.4 : 2.56);
      if (!S.both && me.here && me.s > -sw.z - 6.5) { S.a *= Math.exp(-dt / 1.5); if (S.a < 0.004) S.a = 0; } if (S.both) { const to = calm ? 0.07 : 0.27; S.a += (to - S.a) * (1 - Math.exp(-dt * 2)); S.b = S.a; }
      S.seats.forEach(({ it, z }, i) => it.set(s * sw.x, SWING.y, z, 0, 0, (i ? S.a : S.b) * Math.sin(S.ph))); const am = Math.max(S.a, S.b); const now = Math.sin(S.ph); if (am > 0.02 && Math.sign(was) !== Math.sign(now) && now > 0) snd.play('swing', { v: Math.min(0.5, am * 3.2) * clamp(1.15 - far / 24, 0, 1) ** 1.6, pan: panOf(bearing(me, s * sw.x, sw.z)), rate: 0.86 + Math.random() * 0.05, far: far > 9 ? 2400 : false });
      if (!me.here) { if (S.state === 'ring') { S.state = 'done'; S.stop?.(0.3); } return; }
      if ((S.drip -= dt) < 0) { S.drip = 3.5 + Math.random() * 4; const [x, z] = [s * (W + 0.98), gz - 1.68]; const d = near(me, x, z); if (d < 8) snd.play('drip', { v: 0.2 * (1 - d / 8), pan: panOf(bearing(me, x, z)) }); }
      // ── the phone ──
      const ringing = () => { S.stop = snd.play('phone', { v: 0.75 / Math.sqrt(1 + (by / 4.5) ** 2), pan: panOf(bearing(me, bx, box.z)) * clamp(by / 2, 0, 1), far: by > 11 ? 2600 : false }); }; const unseen = away(me, bx, box.z, 1.1);
      if (S.state === 'idle' && me.s > -box.z - 1.3) { S.state = 'ring'; S.next = 0; }
      if (S.state === 'ring') { if ((S.next -= dt) <= 0) { S.next = 3; ringing(); } if (by < 0.5 + 1.2) { S.state = 'near'; S.stop?.(0.05); } else if (me.s > -Z + 1.5) { S.state = 'done'; S.stop?.(0.05); if (unseen) snd.play('handset', { v: 0.3, take: 0, far: 2600, pan: panOf(bearing(me, bx, box.z)) }); } }
      else if (S.state === 'near' && by > 5) { S.state = 'done'; S.next = 3; ringing(); }
      // What's different when she turns around: both of the swings are moving, and what's on the springs has turned toward the street.
      if (gentle()) return; if (!S.both) { S.wait = me.s > -E0 + 0.6 && away(me, s * sw.x, sw.z, 1.05) && S.toys.every(({ t }) => away(me, s * t.x, t.z, 1.05)) ? S.wait + dt : 0; if (S.wait > 0.7) { S.both = true; S.a = calm ? 0.05 : 0.2; S.ph = 0; for (const { it, t } of S.toys) { const [dx, dz] = [-s * t.x, Z - 1 - t.z]; it.set(s * t.x, 0, t.z, Math.atan2(-dz, dx)); } } }
      // And when it's stopped, somebody's picked it up, and there's nobody in there.
      if (S.state === 'done' && me.s > -Z + 1.2 && !S.off.on && unseen) { S.on.on = false; S.off.on = true; }
    },
    leave() { if (S?.state === 'ring') { S.state = 'done'; S.stop?.(0.3); } },
  };
}

// ───────────────────────── a parking lot ─────────────────────────
// A plain car, and its front's at +a. body: all of it but the doors, and what's in the windows. shut: those. open: the doors when they're open, and the inside of it.
const CAR = { w: 0.79, hub: 1.28, r: 0.3, door: [-0.93, -0.05, 0.86] };
const wide = (a) => CAR.w * (1 - 0.13 * clamp((Math.abs(a) - 1.45) / 0.65, 0, 1) ** 2); const arch = (a) => { const d = Math.min(Math.abs(a - CAR.hub), Math.abs(a + CAR.hub)); return d < 0.36 ? Math.max(0.23, 0.29 + Math.sqrt(0.36 ** 2 - d * d)) : 0.23; };
// The line where the windows begin, and the roof.
const cabin = (wagon) => ({ a: [0.98, 0.3], b: wagon ? [-1.98, -1.72] : [-1.52, -0.86], y: 0.96, top: 1.42, q: 0.56 });
const line = (a, wagon) => (a > 0.98 ? 0.96 - 0.2 * ((a - 0.98) / 1.1) ** 1.6 : !wagon && a < -1.52 ? 0.99 - 0.04 * (-1.52 - a) / 0.55 : 0.96 + 0.02 * clamp(-a, 0, 1));
// One side of it, from a0 to a1, with the wheel arches cut out of it.
function flank(F, e, a0, a1, wagon, sh) { const st = [a0, a1]; for (const h of [-1, 1]) for (let i = 0; i <= 8; i++) { const a = h * CAR.hub - 0.36 * Math.cos(i / 8 * PI); if (a > a0 + 0.01 && a < a1 - 0.01) st.push(a); } st.sort((p, q) => p - q); for (let i = 1; i < st.length; i++) { const [p, q] = [st[i - 1], st[i]]; const [m0, m1] = [Math.max(0.6, arch(p + 1e-4)), Math.max(0.6, arch(q - 1e-4))]; const at = (a, y, k) => [a, y, e * (wide(a) - k)]; F.quad('enamel', at(p, arch(p + 1e-4), 0.02), at(q, arch(q - 1e-4), 0.02), at(q, m1, 0), at(p, m0, 0), { sh: sh * 0.85 }); F.quad('enamel', at(p, m0, 0), at(q, m1, 0), at(q, line(q, wagon), 0.06), at(p, line(p, wagon), 0.06), { sh }); } }
function body(F, { wagon = false, sh = 1.5, plate = true } = {}) {
  const C = cabin(wagon); const [d0, , d1] = CAR.door; const { q, top } = C; for (const e of [-1, 1]) { flank(F, e, -2.06, d0, wagon, sh); flank(F, e, d1, 2.06, wagon, sh); F.box('dark', (d0 + d1) / 2, 0.25, e * (CAR.w - 0.05), d1 - d0, 0.08, 0.06, { sh: 3 }); for (const h of [-1, 1]) { const a = h * CAR.hub; O.put(F, `outdoor wheel ${wagon}`, O.carWheel(CAR.r, !wagon), { a, b: CAR.r, c: e * 0.738, ry: e > 0 ? 0 : PI, rz: a * 2 + e }); F.box('dark', a, 0.5, e * 0.52, 0.72, 0.5, 0.02, { sh: 2, faces: 'ns' }); F.box('dark', a, 0.66, e * 0.62, 0.74, 0.02, 0.24, { sh: 2 }); } }
  const strip = (l, o) => { for (let i = 1; i < l.length; i++) { const [[a, y, c], [b, z, k]] = [l[i - 1], l[i]]; F.quad('enamel', [a, y, c], [b, z, k], [b, z, -k], [a, y, -c], { sh: o }); } };
  strip([[C.a[0], line(C.a[0]), 0.73], [1.5, line(1.5), 0.72], [1.9, line(1.9), 0.68], [2.04, 0.7, 0.66], [2.09, 0.52, 0.67], [2.06, 0.23, 0.67]], sh * 1.05); const rear = wagon ? [[C.b[0], 0.96, 0.7], [-2.06, 0.72, 0.68]] : [[C.b[0], 0.99, 0.73], [-1.98, 0.955, 0.7], [-2.06, 0.72, 0.68]]; strip([...rear, [-2.1, 0.5, 0.68], [-2.06, 0.23, 0.67]], sh);
  strip([[C.a[1], top, q], [mix(C.a[1], C.b[1], 0.5), top + 0.035, q], [C.b[1], top, q]], sh * 1.1); for (const e of [-1, 1]) { const P = (a, y, k) => [a, y, e * k]; F.quad('enamel', P(C.a[1], top, q), P(C.b[1], top, q), P(C.b[1], top - 0.07, q + 0.035), P(C.a[1], top - 0.07, q + 0.035), { sh }); F.limb('enamel', P(C.a[0], 0.955, 0.71), P(C.a[1] + 0.02, top - 0.02, q), 0.034, 0.028, { n: 5, sh }); F.limb('enamel', P(C.b[0], 0.97, 0.71), P(C.b[1], top - 0.02, q), 0.045, 0.035, { n: 5, sh }); F.limb('dark', P(CAR.door[1], 0.95, 0.72), P(CAR.door[1] - 0.02, top - 0.04, q + 0.02), 0.03, 0.026, { n: 5, sh: 3 }); if (wagon) F.limb('enamel', P(-1.0, 0.95, 0.72), P(-1.02, top - 0.04, q + 0.02), 0.04, 0.036, { n: 5, sh }); }
  O.put(F, `outdoor car ${plate}`, O.carParts(CAR.w, plate)); F.quad('dark', [-2.0, 0.21, 0.6], [2.0, 0.21, 0.6], [2.0, 0.21, -0.6], [-2.0, 0.21, -0.6], { sh: 1 });
}
function shut(F, { wagon = false, sh = 1.5 } = {}) {
  const C = cabin(wagon); const [d0, dm, d1] = CAR.door; const { q, top } = C; const n = 0.012; F.quad('dark', [C.a[0] - 0.02, 0.98, 0.67], [C.a[0] - 0.02, 0.98, -0.67], [C.a[1] + 0.05, top - 0.03, -q + 0.02], [C.a[1] + 0.05, top - 0.03, q - 0.02], { sh: 2 }); F.quad('dark', [C.b[0] + 0.02, 1.0, -0.67], [C.b[0] + 0.02, 1.0, 0.67], [C.b[1] - 0.03, top - 0.05, q - 0.03], [C.b[1] - 0.03, top - 0.05, -q + 0.03], { sh: 2 });
  for (const e of [-1, 1]) { flank(F, e, d0, d1, wagon, sh); const P = (a, y) => [a, y, e * (mix(0.72, q + 0.035, (y - 0.96) / (top - 1.03)) + 0.003)]; F.face('dark', [P(dm + 0.04, 0.985), P(0.88, 0.985), P(0.36, top - 0.08), P(dm + 0.03, top - 0.08)], 2.2); const back = wagon ? -0.96 : -1.36; F.face('dark', [P(dm - 0.04, 0.985), P(back, 0.985), P(wagon ? -0.98 : -0.86, top - 0.08), P(dm - 0.05, top - 0.08)], 2.2); if (wagon) F.face('dark', [P(-1.06, 0.985), P(-1.86, 0.985), P(-1.7, top - 0.08), P(-1.07, top - 0.08)], 2.2); for (const a of [d0, dm, d1]) F.box('dark', a, 0.62, e * (CAR.w - 0.02 + n), 0.01, 0.62, 0.02, { sh: 2, faces: 'ns' }); for (const a of [dm + 0.14, d0 + 0.14]) O.put(F, 'outdoor handle', O.carHandle, { a, b: 0.8, c: e * (CAR.w + 0.001), ry: e > 0 ? 0 : PI }); }
}
function open(F, r) {
  const [d0, dm, d1] = CAR.door; F.quad('dark', [-1.35, 0.3, 0.72], [1.0, 0.3, 0.72], [1.0, 0.3, -0.72], [-1.35, 0.3, -0.72], { sh: 3 }); F.quad('cloth', [-0.88, 1.392, 0.52], [0.3, 1.392, 0.52], [0.3, 1.392, -0.52], [-0.88, 1.392, -0.52], { sh: 1.1 }); F.box('glow', -0.2, 1.375, 0, 0.2, 0.025, 0.14, { sh: 1 }); F.quad('dark', [-1.38, 0.3, -0.7], [-1.38, 0.3, 0.7], [-1.5, 0.99, 0.7], [-1.5, 0.99, -0.7], { sh: 3 }); F.quad('dark', [0.96, 0.98, 0.67], [0.96, 0.98, -0.67], [0.35, 1.39, -0.54], [0.35, 1.39, 0.54], { sh: 1 });
  for (const c of [-0.36, 0.36]) O.put(F, 'outdoor car seat', O.carSeat, { a: 0.12, b: 0.51, c }); O.put(F, 'outdoor back seat', O.backSeat, { a: -0.86, b: 0.51 }); F.box('cloth', -1.36, 0.99, 0, 0.3, 0.02, 1.2, { sh: 0.7 });
  O.put(F, 'outdoor dashboard', O.dashboard); F.box('dark', 0.34, 0.42, 0, 0.9, 0.22, 0.16, { sh: 4 }); F.limb('dark', [0.3, 0.52, 0], [0.33, 0.66, 0], 0.014, 0.02, { n: 5, sh: 5 }); { const Q = F.sub(0.56, 0.86, 0.36); const w = (t) => [-0.06 * Math.sin(t), 0.165 * Math.sin(t), 0.18 * Math.cos(t)]; Q.cord('dark', [...ring(18, w), w(0)], 0.014, { sh: 6, n: 5 }); Q.limb('dark', [0, 0, 0], [0.14, -0.04, 0], 0.045, 0.03, { n: 7, sh: 5 }); for (const t of [0, PI, -PI / 2]) Q.limb('dark', [0, 0, 0], w(t), 0.012, 0.012, { n: 4, sh: 5 }); }
  // The four doors, as far open as they go.
  for (const e of [-1, 1]) for (const [a, l, first] of [[d1, d1 - dm, 1], [dm, dm - d0, 0]]) { const Q = F.sub(a, 0, e * (CAR.w - 0.02), e * (1.05 + r() * 0.12)); O.put(Q, `outdoor door ${first}`, O.doorCard(l), e > 0 ? {} : { ry: PI, side: -1 }); const y = 1.35; const c = -e * 0.13; Q.cord('enamel', first ? [[-0.02, 0.95, 0], [-0.48, y, c], [-l + 0.04, y, c], [-l + 0.02, 0.95, 0]] : [[-0.02, 0.95, 0], [-0.03, y, c], [-l * 0.86, y, c], [-l + 0.02, 0.95, 0]], 0.02, { sh: 1.5, n: 5 }); }
}
// The belt. It's hanging out over the sill, and it's still there when the door's shut on it.
function belt(F, e) { const l = [[-0.06, 1.12, 0.6], [-0.03, 0.8, 0.66], [0.0, 0.5, 0.74], [0.02, 0.36, 0.8], [0.03, 0.3, 0.835], [0.04, 0.16, 0.85], [0.03, 0.05, 0.86], [0.02, 0.012, 0.93], [0.08, 0.012, 1.02]]; for (let i = 1; i < l.length; i++) { const [p, q] = [l[i - 1], l[i]]; F.quad('gray', [p[0] - 0.024, p[1], e * p[2]], [p[0] + 0.024, p[1], e * p[2]], [q[0] + 0.024, q[1], e * q[2]], [q[0] - 0.024, q[1], e * q[2]], { sh: 1.1 }); } F.box('iron', 0.1, 0.018, e * 1.05, 0.06, 0.012, 0.07, { sh: 5 }); F.box('dark', 0.085, 0.02, e * 1.02, 0.065, 0.018, 0.03, { sh: 4 }); }
// Bright, and nobody's written on it: a ring with a bar in it, an arrow, and some lines. It's the same from both sides.
function board(F) {
  F.tube('gray', 0, 1.6, 0, 0.055, 3.2, { seg: 9, sh: 1.2 }); O.put(F, 'outdoor foot 55', O.poleFoot(0.055)); F.box('gray', 0, 3.93, 0, 1.24, 1.56, 0.2, { sh: 1.1 }); for (const e of [-1, 1]) { const D = F.sub(0, 3.93, e * 0.104, e > 0 ? 0 : PI); const q = (x, y, w, h, z, sh) => D.quad('lum', [x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], { sh }); q(0, 0, 1.14, 1.46, 0, 0.82); q(0, 0.3, 0.98, 0.7, 0.004, 0); for (let i = 0; i < 24; i++) { const [t0, t1] = [i / 24 * TAU, (i + 1) / 24 * TAU]; const p = (t, k) => [Math.cos(t) * k, 0.3 + Math.sin(t) * k, 0.008]; D.quad('lum', p(t0, 0.27), p(t1, 0.27), p(t1, 0.205), p(t0, 0.205), { sh: 0.9 }); } q(0, 0.3, 0.24, 0.075, 0.008, 0.9); q(-0.12, -0.21, 0.62, 0.1, 0.004, 0); D.tri('lum', [0.19, -0.33, 0.004], [0.42, -0.21, 0.004], [0.19, -0.09, 0.004], 0); for (const [x, y, w] of [[-0.05, -0.42, 0.84], [-0.13, -0.52, 0.68], [-0.02, -0.62, 0.9]]) q(x, y, w, 0.045, 0.004, 0); }
}
export function lot({ seed = 1, turn = 'left' } = {}) {
  const r = seeded(seed * 617 + 5); const s = r() < 0.5 ? -1 : 1; const q = way(turn); const BAY = 2.45; const n = 8; const A = -5.4 - r() * 0.9; const E0 = A - 1.1 - n * BAY; const Z = E0 - 2.5 - r() * 2.5; const N = Z - SQ; const D = W + 9.6; const [h0, h1] = [-6.2 - r() * 1.6, E0 + 3 - r() * 1.4]; let S = null;
  const at = (i) => A - 0.55 - (i + 0.5) * BAY; const mine = r() < 0.5 ? 3 : 4; const car = { x: D - 0.75 - 2.1, z: at(mine) }; const sign = { x: W + 0.75, z: at(1) - BAY / 2 + 0.2 }; const pay = { x: W + 1.1, z: A - 1.0 }; const e0 = r() < 0.5 ? 1 : -1;
  const l0 = D + 5.4; const wins = [];
  const P = {
    name: 'lot', seed, N, turn, blank: 'block', in: { x: 0, z: 0, ry: PI }, out: turned(N, turn), path: [[0, 0], [0, N + W], [q * W, N + W]],
    foot: [[-W, W, N, 0], foot(s, W, l0, E0, A), foot(s, -W - 7.4, -W, h1, h0)],
    fronts: [front(-s, W, 0, h0, ['grove', 'yard']), front(-s, W, h0, h1), front(-s, W, h1, q === -s ? Z : N, ['grove', 'yard']), front(s, W, 0, A, ['grove']), front(s, W, E0, q === s ? Z : N, ['grove', 'yard']), end(N, ['grove', 'yard', 'store'])],
    poles: [corner(N, turn, r)], has: r() < 0.5 ? ['cones'] : [], solids: [solid(s, W, D, A - 0.14, A, 1.7), solid(s, W, D, E0, E0 + 0.14, 1.7)],
    lamps: [{ x: s * sign.x, y: 2.95, z: sign.z, i: 1.9, k: 0.12 }, { x: s * (pay.x + 0.1), y: 1.6, z: pay.z - 0.8, i: 0.9, k: 0.5 }],
    walls: [rect(s, W + 0.1, W + 0.35, E0, A), rect(s, W, D, A - 0.2, A), rect(s, W, D, E0, E0 + 0.2)],
    * build(B) {
      S = { t: 0, state: 'open', wait: 0, v: 1 }; const m = B.mesh(); const Q = sided(m, s); const t = Q.to(B.mesh()); yield* road(B, m, N, turn, { r }); yield;
      // The ground, its lines, and something at the end of each of them for the wheels.
      Q.floor('asphalt', W, D, A, E0, 0, 1.0); for (let i = 0; i <= n; i++) { const z = at(i) + BAY / 2; Q.floor('white', D - 5.1, D - 0.3, z + 0.05, z - 0.05, 0.005, 0.75); } Q.floor('white', D - 5.2, D - 5.1, A - 0.5, E0 + 0.5, 0.005, 0.75); for (let i = 0; i < n; i++) for (const e of [-0.42, 0.42]) O.put(t.at(D - 0.95, 0, at(i) + e), 'outdoor chock', O.chock(0.56)); m.puddle('asphalt', s * (D - 7.4), 0.004, at(5), 1.1, 0.5, { sh: 0.55, seed }); for (let i = 0; i < 3; i++) { const [x, z] = [W + 1.5 + r() * 3, mix(A - 2, E0 + 2, r())]; Q.floor('asphalt', x, x + 1 + r(), z, z - 1 - r() * 1.5, 0.004, r() < 0.5 ? 0.75 : 1.3); }
      // Around it: walls on three sides, with the backs of houses over the one that's farthest away, and a low rail to the street.
      for (const [x0, x1, z0, z1, f] of [[W, D, A, A - 0.12, 'n'], [W, D, E0 + 0.12, E0, 's'], [D, D + 0.12, A, E0, s > 0 ? 'w' : 'e']]) { Q.box('block', (x0 + x1) / 2, 0.92, (z0 + z1) / 2, x1 - x0, 1.84, z0 - z1, { sh: 1, foot: 0.7, faces: f }); if (f !== 'n' && f !== 's') continue; Q.box('block', W + 0.004, 0.92, (z0 + z1) / 2, 0.01, 1.84, z0 - z1 - 0.004, { sh: 0.9, faces: s > 0 ? 'w' : 'e' }); }
      for (const [x0, x1, z0, z1] of [[W, D, A, A - 0.12], [W, D, E0 + 0.12, E0], [D, D + 0.12, A, E0]]) t.box('gray', (x0 + x1) / 2, 1.875, (z0 + z1) / 2, x1 - x0 + 0.05, 0.07, z0 - z1 + 0.05, { sh: 0.95 });
      { const l = A - E0; const w = [6.4 + r() * 1.4, 5.8 + r() * 1.4]; const gap = l - w[0] - w[1] - 0.8; let z = A - 0.3; for (const [i, k] of w.entries()) { rear(t.street(D + 0.75 + r() * 0.4, z - k / 2), k, 3.7, r, { wins }); z -= k; if (!i) { trees(t.street(D + 1.6, z - gap / 2), gap - 0.4, 0, r, { h: 4.4, k: 1.1, n: 3 }); z -= gap; } } } yield;
      { const l = h0 - h1; const w = 5.4 + r() * 1.4; const e = r() < 0.5 ? -1 : 1; rear(t.out(-W - 2, (h0 + h1) / 2).sub(e * (l - w) / 2.5, 0, 0), w, 4.8, r, { wins }); Q.floor('sand', -W - 2.8, -W - 0.2, h1, h0, 0, 0.5); trees(t.out(-W - 1.3, (h0 + h1) / 2 + s * e * l * 0.24), l * 0.4, 0, r, { h: 4.4, k: 1.2, n: 2 }); }
      { const z0 = A - 5.0; const low = { h: 0.66, low: 0.34, step: 1.9 }; rail(t, [[W + 0.22, z0], [W + 0.22, E0 + 0.2]], low); Q.box('plaster', W + 0.22, 0.04, (z0 + E0) / 2, 0.16, 0.11, z0 - E0, { sh: 1 }); O.put(t.street(W + 0.24, A - 1.55), `outdoor barrier ${s}`, O.barrier(-s)); }
      // Where you'd pay.
      { const F = t.at(pay.x, 0, pay.z, PI); O.put(F, 'outdoor pay', O.payBox); }
      board(t.at(sign.x, 0, sign.z)); if (B.look.posters) { B.poster(t.at(sign.x, 0, sign.z), 0, 1.35, 0.06); if (B.look.posters > 1) B.poster(t.at(pay.x, 0, pay.z, PI), 0, 0.42, 0.254, {}); if (B.look.posters > 2) for (let i = 0; i < 4; i++) B.poster(t.at(W + 2.2 + i * 0.55, 0, E0 + 0.125), 0, 1.2, 0.004); }
      yield* B.add(m, { max: 2.4 }); yield* thin(B, t.m, { max: 2.2 });
      // The cars. There's nothing next to the one that's running, so there's room for its doors.
      const flip = s > 0 ? 0 : PI; { const c = B.mesh(); const all = [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => Math.abs(i - mine) > 1); const none = r() < 0.4 ? all[Math.floor(r() * all.length)] : -1; let last = r() < 0.5; for (const i of all) { if (i === none) continue; const F = K.on(c, s * (car.x + (r() - 0.5) * 0.3), 0, at(i) + (r() - 0.5) * 0.2, flip + (r() < 0.25 ? PI : 0) + (r() - 0.5) * 0.04); last = r() < 0.75 ? !last : last; if (last) K.covered(F); else { const o = { wagon: r() < 0.5, sh: 0.9 + r() * 0.8 }; body(F, o); shut(F, o); } yield; } yield* thin(B, c, { max: 1.5 }); }
      // On some nights it's the van with the loudspeakers that's standing there (van.js). It's been backed in, and its door's on the side that she'll see it from.
      if (P.parked) { const q = seeded(seed + 77); S.van = yield* parked(B, { x: s * (D - 2.49), z: car.z, ry: s * PI / 2, door: s, homes: wins.map((w) => [q(), w]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((w) => w[1]) }); B.sound('ballast', s * sign.x, sign.z, { v: 0.32, reach: 11 }); return; }
      const one = function* one(f) { const c = B.mesh(); f(K.on(c, s * car.x, 0, car.z, flip)); return yield* thin(B, c, { max: 1.2 }); }; yield* one((F) => { body(F); belt(F, e0); }); S.open = yield* one((F) => open(F, r)); S.shut = yield* one((F) => shut(F)); S.shut.on = false; S.lamps = yield* one((F) => { for (const e of [-1, 1]) { F.quad('lum', [-2.084, 0.625, e * 0.4], [-2.084, 0.625, e * 0.64], [-2.084, 0.735, e * 0.64], [-2.084, 0.735, e * 0.4], { sh: 0.85 }); F.quad('glow', [2.068, 0.575, e * 0.5 - 0.11], [2.068, 0.575, e * 0.5 + 0.11], [2.068, 0.665, e * 0.5 + 0.11], [2.068, 0.665, e * 0.5 - 0.11], { sh: 0.9 }); } F.quad('lum', [-2.112, 0.5, -0.14], [-2.112, 0.5, 0.14], [-2.112, 0.62, 0.14], [-2.112, 0.62, -0.14], { sh: 0.4 }); F.quad('lum', [-2.114, 0.53, -0.1], [-2.114, 0.53, 0.1], [-2.114, 0.565, 0.1], [-2.114, 0.565, -0.1], { sh: 0.08 }); });
      S.in = B.light({ x: s * (car.x - 0.2), y: 1.22, z: car.z, i: 2.6, k: 0.6, far: 30, on: 1 }); S.beam = B.light({ x: s * (car.x + 2.2), y: 0.75, z: car.z, i: 1.5, k: 0.4, far: 30, on: 1 });
      S.idle = B.sound('idle', s * car.x, car.z, { v: 0.6, reach: 24 }); B.sound('ballast', s * sign.x, sign.z, { v: 0.32, reach: 11 }); snd.ready('shut', 'clunk');
    },
    step(E, dt, me) {
      if (S?.van) { S.van.step(E, dt, me); return; } if (!S?.idle) return; S.t += dt; S.lamps.gain = still() ? 1 : 0.97 + 0.03 * Math.sin(S.t * 7); if (gentle() || !me.here) return; const x = s * car.x; const past = me.z < car.z - 1.6; const unseen = away(me, x, car.z, 1.25);
      // The doors go shut when she isn't looking. She hears one of them.
      if (S.state === 'open') { S.wait = past && unseen ? S.wait + dt : 0; if (S.wait > 1.1) { S.state = 'shut'; S.open.on = false; S.shut.on = true; S.in.i = 0; snd.play('shut', { v: 0.4, far: 1500, rate: 0.8, pan: panOf(bearing(me, x, car.z)) }); } }
      // And at the end of the lot the engine stops. Its lights stay on.
      else if (S.state === 'shut' && me.z < E0 + 0.4) { S.state = 'off'; S.idle.on = false; snd.play('clunk', { v: 0.16, far: 1200, pan: panOf(bearing(me, x, car.z)) }); }
    },
  };
  return P;
}

// ───────────────────────── between the backs of the houses ─────────────────────────
// How wide it is, from one end to the other: [how far along (0 to 1), where the left wall is, where the right wall is]. They're a step apart, never
// more than half a meter, and there's a strip down the middle that's clear from the one end to the other, so the light at the end's always there.
const WALLS = { l: [[0, -1.3], [0.2, -0.95], [0.43, -1.05], [0.6, -0.5], [0.78, -0.4]], r: [[0, 1.3], [0.27, 0.8], [0.36, 0.55], [0.52, 1.0], [0.7, 0.55]] };
// Gas bottles, a meter, a window with bars in front of it, a door, crates, a mop. c = 0 is the wall.
const bottles = (F, a) => O.put(F, 'outdoor bottles', O.gasBottles, { a });
const meter = (F, a, y, k = 0) => (k ? O.put(F, 'curb meter', electric, { a, b: y }) : O.put(F, 'outdoor gas', O.gasMeter, { a, b: y }));
const drain = (F, a, h) => O.put(F, `outdoor drain ${h.toFixed(2)}`, O.downpipe(h), { a });
const FROST = { w: 0.92, h: 0.62, y: 1.24 };
function frosted(F, a, { hood = true, grille = true } = {}) {
  const { w, h, y } = FROST; O.put(F, `outdoor frosted ${hood} ${grille}`, O.bathWindow(w, h, { hood, grille }), { a, b: y });
}
function backdoor(F, a, ajar, e) { O.put(F, 'outdoor door frame', O.doorFrame, { a }); if (ajar) F.quad('lum', [a - 0.385, 0.16, 0.008], [a + 0.385, 0.16, 0.008], [a + 0.385, 2.1, 0.008], [a - 0.385, 2.1, 0.008], { sh: 0 }); const Q = F.sub(a - e * 0.385, 0.16, 0.03, ajar ? -e * 0.34 : 0); O.put(Q, `outdoor leaf ${e}`, O.doorLeaf(e)); }
function crates(F, a, r) { for (const k of [0, 1]) O.put(F, 'outdoor crate', O.beerCrate, { a: a + k * 0.05, b: k * 0.31, c: 0.2, ry: k ? 0.05 : 0 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { if (r() < 0.25) continue; const [x, c] = [a + 0.05 - 0.15 + i * 0.1, 0.1 + j * 0.1]; O.put(F, 'outdoor bottle', O.beerBottle, { a: x, b: 0.34, c: c + 0.0, ry: i + j }); } }
const mop = (F, a) => O.put(F, 'outdoor mop', O.mopping, { a });
export function alley({ seed = 1, turn = 'left' } = {}) {
  const r = seeded(seed * 271 + 19); const s = r() < 0.5 ? -1 : 1; const q = way(turn); const A = -4.6 - r() * 0.5; const L = 26 + r() * 2.4; const Z = A - L; const N = Z - SQ - 0.6; const X = W + 2.6; let S = null; let fine = false;
  const z = (u) => A - u * L; const wall = (k, u) => { let x = WALLS[k][0][1]; for (const [v, w] of WALLS[k]) if (u >= v - 1e-6) x = w; return x; }; const mid = (u) => (wall('l', u) + wall('r', u)) / 2;
  // The houses: where each one starts and ends, and where its wall is.
  const rows = ['l', 'r'].flatMap((k) => WALLS[k].map(([u, x], i) => ({ k, e: k === 'l' ? -1 : 1, x, u0: u, u1: WALLS[k][i + 1]?.[0] ?? 1, i, h: 5.0 + ((i * 0.37 + (k === 'l' ? 0.2 : 0.55) + r() * 0.2) % 1) * 1.1 })));
  const path = [[0, 0], [0, A]]; const cuts = [...new Set([...WALLS.l, ...WALLS.r].map(([u]) => u))].sort((a, b) => a - b); cuts.forEach((u, i) => { const v = cuts[i + 1] ?? 1; const l = Math.min(0.6, (v - u) * L * 0.3); path.push([s * mid(u + 0.001), z(u) - (i ? l : 0.3)], [s * mid(u + 0.001), z(v) + (v < 1 ? l : 0)]); }); path.push([s * mid(0.99), Z - 0.5], [0, N + W], [q * W, N + W]);
  const some = [r() < 0.6, r() < 0.6]; const low = [['l', 0.03, 0.155, 0.38], ['r', 0.155, 0.195, 0.4], ['l', 0.215, 0.25, 0.3], ...(some[0] ? [['l', 0.435, 0.475, 0.38]] : []), ['r', 0.62, 0.66, 0.38]];
  const tv = { k: 'r', x: WALLS.r[2][1], z: z(0.44) }; tv.at = -tv.z; const lamp = { x: s * 0.02, y: 2.74, z: A - 0.066 * L };
  return {
    name: 'alley', seed, sound: 'tile', N, turn, in: { x: 0, z: 0, ry: PI }, out: turned(N, turn), path,
    foot: [[-W, W, N, 0], [-X, X, Z, A]], fronts: [front(-1, W, 0, A, ['grove', 'yard']), front(1, W, 0, A, ['grove', 'yard']), front(-q, W, Z, N), front(q, W, Z, N + SQ), end(N, ['yard', 'grove', 'store'])],
    poles: [{ x: -q * 0.55, z: N + 0.27, ry: 0, lamp: true, can: r() < 0.5 }], has: [], lamps: [], solids: rows.map((w) => solid(s, w.x, w.e * X, z(w.u0), z(w.u1), w.h)),
    walls: [...rows.map((w) => rect(s, w.x, w.e * X, z(w.u0), z(w.u1))), ...low.map(([k, a, b, d]) => { const x = wall(k, a); return rect(s, x, x + (k === 'l' ? d : -d), z(a), z(b)); })],
    * build(B) {
      fine = B.G.fine > 0; S = { t: 0, tv: true, out: false, lit: false, next: 0, v: 0.6, to: 0.6, rub: 1 }; const m = B.mesh(); const Q = sided(m, s); const t = Q.to(B.mesh()); const deep = B.mesh();
      Q.floor('asphalt', -W, W, 0, A, 0, 1.1); for (const e of [-1, 1]) K.edge(m, W, e, 0, A, { lids: true, line: true }); yield* road(B, m, N, turn, { z0: Z, r }); yield;
      Q.floor('plaster', -1.32, 1.32, A, Z, 0.002, 0.62); for (let i = 1; i < L / 1.8; i++) Q.floor('dark', -1.32, 1.32, A - i * 1.8, A - i * 1.8 - 0.018, 0.005, 1.8); Q.floor('plaster', -0.12, 0.14, A, Z, 0.008, 0.8); for (let i = 0; i < L / 0.6; i++) Q.floor('dark', -0.12, 0.14, A - i * 0.6 - 0.3, A - i * 0.6 - 0.312, 0.011, 2.2);
      // The houses. The ground floor's got a base, and a roof comes out a little way over each side.
      const skins = ['plaster', 'siding', 'shed', 'slats', 'plaster', 'siding']; for (const [n, w] of rows.entries()) {
        const [z0, z1] = [z(w.u0), z(w.u1)]; const d = X - Math.abs(w.x); const F = K.on(w.i === 1 || w.i === 2 || w.i === 3 ? deep : m, s * w.x, 0, (z0 + z1) / 2, w.e * s * -PI / 2); const l = z0 - z1; const old = skins[(n * 2 + w.i + (seed % 3)) % 6]; const sh = 0.6 + ((n * 0.37 + r() * 0.3) % 1) * 0.35; F.box(old, 0, w.h / 2, -d / 2, l, w.h, d, { sh, faces: 'sew' }); F.box('plaster', 0, 0.16, -d / 2 + 0.008, l + 0.012, 0.32, d, { sh: 0.55, faces: 'sew' });
        const o = 0.2; const top = w.h + 0.9; F.face('tiles', [[-l / 2, w.h - 0.02, o], [l / 2, w.h - 0.02, o], [l / 2, top, -d], [-l / 2, top, -d]], 0.9); F.quad('wood', [-l / 2, w.h - 0.05, o], [l / 2, w.h - 0.05, o], [l / 2, w.h - 0.05, 0], [-l / 2, w.h - 0.05, 0], { sh: 0.7 }); F.tube('gray', 0, w.h - 0.05, o + 0.05, 0.05, l - 0.02, { axis: 'x', seg: 6, sh: 0.9 }); for (const e of [-1, 1]) F.tri(old, [e * (l / 2 - 0.015), w.h, 0], [e * (l / 2 - 0.015), w.h, -d], [e * (l / 2 - 0.015), top - 0.02, -d], sh); w.F = F; w.l = l; yield;
      }
      // A little light comes down between the roofs, just enough to see how close the walls are. It's painted on, and there's no lamp for it.
      const sky = [0.12, 0.34, 0.56, 0.78].map((u) => ({ x: s * mid(u), y: 7.6, z: z(u), i: 0.8, k: 0.045 })); const street = B.lamps.splice(0); B.lamps.push(...sky); yield* thin(B, deep, { max: 1.6, amb: 0.06, odd: true }); B.lamps.push(...street); yield* B.add(m, { max: 1.6, amb: 0.06, odd: true });
      // What's on them, wherever there's enough room left for her to go past.
      const put = (w, p) => { const T = w.F.to(t.m); const at = (u) => s * w.e * ((z(u) - (z(w.u0) + z(w.u1)) / 2)); return [T, at, p]; }; const by = (k, i) => rows.find((w) => w.k === k && w.i === i); const all = [];
      { const [F, at] = put(by('l', 0)); K.cooler(F, at(0.05), 0.02, 0.03, r, { up: 2.4 }); bottles(F, at(0.13)); meter(F, at(0.17), 1.75, 1); drain(F, at(0.19), by('l', 0).h); small(F, at(0.09), 3.4, 1.3, 0.95, 0.006); all.push([F, at(0.085)]); }
      { const [F, at] = put(by('r', 0)); backdoor(F, at(0.075), B.look.open > r(), 1); meter(F, at(0.135), 1.1); crates(F, at(0.175), r); frosted(F, at(0.225), { hood: true }); drain(F, at(0.262), by('r', 0).h); small(F, at(0.15), 3.6, 1.5, 0.9, 0.006); }
      { const [F, at] = put(by('l', 1)); mop(F, at(0.235)); frosted(F, at(0.3), { hood: true }); K.cooler(F, at(0.36), 2.5, 0.02, r, { up: 1.4 }); drain(F, at(0.415), by('l', 1).h); meter(F, at(0.395), 1.75, 1); }
      { const [F, at] = put(by('r', 1)); meter(F, at(0.3), 1.8, 1); drain(F, at(0.345), by('r', 1).h); small(F, at(0.315), 3.5, 1.2, 0.9, 0.006); }
      { const [F, at] = put(by('r', 2)); frosted(F, at(0.44), { hood: true, grille: false }); drain(F, at(0.505), by('r', 2).h); K.cooler(F, at(0.4), 2.75, 0.02, r, { up: 1 }); }
      { const [F, at] = put(by('l', 2)); drain(F, at(0.585), by('l', 2).h); meter(F, at(0.565), 1.75, 1); small(F, at(0.51), 1.15, 0.9, 0.75, 0.006); small(F, at(0.5), 3.5, 1.4, 1, 0.006); if (some[0]) bottles(F, at(0.455)); all.push([F, at(0.54)]); }
      { const [F, at] = put(by('r', 3)); backdoor(F, at(0.58), false, -1); drain(F, at(0.685), by('r', 3).h); if (some[1]) crates(F, at(0.64), r); else mop(F, at(0.64)); small(F, at(0.6), 3.4, 1.3, 1, 0.006); }
      for (const [k, i, us] of [['l', 3, [0.67]], ['l', 4, [0.84, 0.93]], ['r', 4, [0.76, 0.9]]]) { const w = by(k, i); const [F, at] = put(w); for (const u of us) { small(F, at(u), 3.3 + r() * 0.4, 1.0, 0.85, 0.006); F.box('dark', at(u) + 0.4, 1.2, 0.002, 0.012, 2.4, 0.006, { sh: 2.5, faces: 's' }); } F.tube('gray', at(mix(w.u0, w.u1, 0.5)), 2.35, 0.03, 0.018, w.l - 0.1, { axis: 'x', seg: 5, sh: 1.1 }); K.cooler(F, at(us[0]) + 0.3, 2.62, 0.02, r, { up: 0.9 }); }
      yield; for (let i = 0; i < 16; i++) { const u = r() * 0.96; const e = r() < 0.5 ? 'l' : 'r'; K.bush(t.at(0, 0, 0), s * (wall(e, u) + (e === 'l' ? 0.05 : -0.05)), -0.03, z(u), 0.2 + r() * 0.12, 0.14 + r() * 0.16, r, { n: 2, sh: 1.1 }); } for (const [u, y, v] of [[0.1, 4.3, 0.17], [0.3, 4.0, 0.37], [0.33, 4.6, 0.5], [0.62, 4.2, 0.66], [0.8, 4.4, 0.83]]) K.wire(t.m, [s * wall('l', u), y, z(u)], [s * wall('r', v), y + 0.2, z(v)], 0.16, 0.012, 1);
      // The lamp over the way in. It's off when she comes. And the pole with the shirt.
      t.cord('dark', [[wall('l', 0.02), 3.05, lamp.z], [s * lamp.x, 2.92, lamp.z], [wall('r', 0.02), 3.08, lamp.z]], 0.012, { sh: 4, n: 4 }); { const F = K.on(t.m, lamp.x, lamp.y, lamp.z, 0); F.tube('dark', 0, 0.14, 0, 0.02, 0.16, { seg: 7, sh: 5 }); F.tube('gray', 0, 0.045, 0, 0.07, 0.07, { r2: 0.03, seg: 10, sh: 0.9 }); O.put(F, 'outdoor globe', O.globe('white', 0.144, 0.3), { b: -0.1 }); }
      const sx = wall('l', 0.3); const sz = z(0.265); t.tube('gray', sx + 0.36, 2.36, sz, 0.014, 0.72, { axis: 'x', seg: 7, sh: 1.6 }); t.limb('iron', [sx, 2.1, sz], [sx + 0.3, 2.35, sz], 0.012, 0.012, { n: 5, sh: 2 });
      if (B.look.posters) { for (const e of [-1, 1]) if (e === -s || B.look.posters > 1) B.poster(t.at(e * 1.78, 0, A), 0, 1.32, 0.02); if (B.look.posters > 1) for (const [F, a] of all) B.poster(F, a, 1.2, 0.012); if (B.look.posters > 2) { const [F, at] = put(by('l', 3)); for (const u of [0.63, 0.65, 0.71, 0.73]) B.poster(F, at(u), 1.25, 0.012); } }
      yield* thin(B, t.m, { max: 1.6, amb: 0.06, odd: true }); B.lamps.splice(0, sky.length); { const n = B.mesh(); O.put(K.on(n, 0, 0, 0, 0), 'outdoor shirt', O.shirtOn); S.shirt = yield* thin(B, n, { x: s * (sx + 0.42), y: 2.33, z: sz }); S.at = { x: s * (sx + 0.42), z: sz }; }
      // The television. There's only its light, on the glass.
      { const n = B.mesh(); const F = K.on(n, s * tv.x, 0, tv.z, -s * PI / 2); const { w, h, y } = FROST; const k = 5; const g = (i, j) => { const [u, v] = [i / k, j / k]; return 0.025 + 0.3 * Math.exp(-(((u - 0.62) / 0.34) ** 2 + ((v - 0.3) / 0.45) ** 2)); }; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const p = (a, b) => [-w / 2 + 0.02 + a / k * (w - 0.04), y + 0.02 + b / k * (h - 0.04), 0.0125]; F.quad('lum', p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), { sh: [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)] }); } S.glass = yield* B.add(n); }
      S.tl = B.light({ x: s * (tv.x - 0.3), y: 1.6, z: tv.z, i: 1, k: 0.5, far: 24, on: 1 }); S.radio = B.sound('radio', s * tv.x, tv.z, { v: 0.42, reach: 13, muffle: 900 });
      { const n = B.mesh(); const F = K.on(n, 0, 0, 0, 0); O.put(F, 'outdoor globe on', O.globe('glow', 0.153, 1)); S.bulb = yield* B.add(n, { x: lamp.x, y: lamp.y - 0.1, z: lamp.z }); S.bulb.on = false; } S.light = B.light({ x: lamp.x, y: lamp.y - 0.2, z: lamp.z, i: 0, k: 0.3, far: 60, pri: 40, on: 1 }); snd.ready('switch', 'curtain', 'drip');
    },
    step(E, dt, me) {
      if (!S?.light) return; const calm = still(); S.t += dt; const d = Math.abs(me.z - tv.z);
      { const k = calm ? 0.012 : 0.05; S.shirt.set(S.at.x, 2.33, S.at.z, k * Math.sin(S.t * 0.7) + 0.06, 0, k * 0.6 * Math.sin(S.t * 0.9 + 1)); }
      // Whatever's on, it's only ever a bit lighter or a bit darker, and it takes a moment.
      if ((S.next -= dt) < 0) { S.next = 1.3 + Math.random() * 2.6; S.to = calm ? 0.6 : 0.36 + Math.random() * 0.55; } S.v += (S.to - S.v) * (1 - Math.exp(-dt * 3.2)); S.glass.on = S.tv; S.glass.gain = 0.35 + S.v * 0.65; S.tl.i = S.tv ? 0.35 + S.v * 0.8 : 0;
      if (S.tv && me.here && !gentle() && me.s > 3 && d < 0.35) { S.tv = false; S.radio.on = false; snd.play('switch', { v: 0.3, far: 1100, pan: panOf(bearing(me, s * tv.x, tv.z)) }); }
      const u = (A - me.z) / L; const inside = me.here && u > 0 && u < 1; const w = inside ? wall('r', u) - wall('l', u) : 9; const tight = w < 1.1;
      // It's so narrow here that she goes sideways, and you can hear her coat on the wall.
      if (tight !== S.tight) { S.tight = tight; E.C.slow = tight ? 0.7 : 1; } if (tight && !S.was) S.was = { x: me.x, z: me.z }; if (tight) { S.rub -= Math.hypot(me.x - S.was.x, me.z - S.was.z); S.was = { x: me.x, z: me.z }; if (S.rub < 0) { S.rub = 1.1 + Math.random() * 0.9; snd.play('curtain', { v: 0.07, rate: 1.25 + Math.random() * 0.2, pan: Math.random() < 0.5 ? -0.5 : 0.5 }); } } else S.was = null;
      // She's out, and there's a light where she came in.
      if (me.here && me.z < Z - 0.5 && !S.lit && !gentle() && away(me, lamp.x, lamp.z, 1.15)) { S.lit = S.bulb.on = true; }
      // From far away in the dark it glares more than it does from close up.
      if (S.lit) { const k = ease((near(me, lamp.x, lamp.z) - 9) / 14); S.light.i = (fine ? 1.3 : 1.9) + 8 * k; S.bulb.set(lamp.x, lamp.y - 0.1, lamp.z); for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10]) S.bulb.m[i] *= 1 + 0.9 * k; }
    },
    leave(E) { if (S) S.tight = false; E.C.slow = 1; },
  };
}
export { sided, rect, front, trees, thin, rear, rail, small }; // for astray.js and bends.js
