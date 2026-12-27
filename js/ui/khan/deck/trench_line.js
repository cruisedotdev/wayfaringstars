// The bays of the trench, one after the other (Agnes Khan's horror; docs/khan/HORROR18.md §4). trench_kit.js digs them, and trench_props.js has whatever's in them.
//
//   bay(G, o)       an ordinary piece of it. o: { act: 1 to 4, seed, path or bend, kinds, holes, deco(K), lamps, name }     act: it's a racecourse in the first one, and it isn't any more in the last one
//   fork(G, o)      the same, with another way that goes off to one side       blind(G, o)   one that ends
//
// K, for whatever goes into one: { G, m, D, L, S, r, seed }. m is what's painted once, L is its lamps, S is the seg (maze.js), and S.items can have more in it.
import { make, dig, shine, ready, earth, bottom, brim, turf, bags, parapet, iron, stakes, stake, wattle, brush, planks, logs, bricks, rails, duck, bag, piece, at, dicer, noise, dice, mix, skin, fine, H, HW, LEAN, PORT } from './trench_kit.js';
import { board, cloth, plank, lampOn, wire, mug, tin } from './trench_props.js';
import { lampsOf } from '../stands.js';
import { doorFace } from '../fittings.js';

const PI = Math.PI; const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export const AIR = { amb: 0.05, fogK: 0.016, fogC: 0.018, fogS: 0.012, snow: 0, sky: true, curve: 0.8, lift: 0.85 };
// How light the sky is, act by act. There's a town somewhere behind the racecourse, and there isn't one later on.
const SKY = [0, 1.5, 1.25, 1.05, 0.95];
const SIDES = { 1: ['doors', 'planks', 'brush', 'doors', 'planks'], 2: ['wattle', 'brush', 'planks', 'wattle', 'doors', 'logs', 'bricks'], 3: ['iron', 'bags', 'wattle', 'logs', 'bags', 'planks', 'bricks'], 4: ['mud', 'mud', 'iron', 'bags', 'planks', 'logs'] };

// What's on one side of it, from s0 to s1. The earth's always there, behind all of it.
export function face(m, D, side, range, kind, seed, sh = 1) {
  const e = (under, o) => earth(m, D, side, range, [0, D.h], { seed, sh, under, ...o }); const [s0, s1] = range; const post = (step, o) => stakes(m, D, side, [s0 + 0.35, s1 - 0.25], step, { seed, sh, ...o });
  if (kind === 'course') e(0);
  else if (kind === 'brush') { e(1.24); brush(m, D, side, range, 1.3, { seed, sh }); }
  else if (kind === 'wattle') { e(1.3); wattle(m, D, side, range, [0, 1.36], { seed, sh }); post(1.05, { top: 1.62, out: 0.13 }); }
  else if (kind === 'iron') { e(D.h); iron(m, D, side, range, [0, 1.24], { seed, sh }); bags(m, D, side, range, [1.2, D.h], { seed, sh }); post(1.3, { top: 1.75, out: 0.17 }); }
  else if (kind === 'bags') { e(D.h); bags(m, D, side, range, [0, D.h], { seed, sh }); }
  else if (kind === 'planks') { e(1.44); planks(m, D, side, range, [0, 1.5], { seed, sh }); post(1.4, { top: 1.85, out: 0.13 }); }
  else if (kind === 'logs') { e(1.32); logs(m, D, side, range, [0, 1.44], { seed, sh }); post(1.7, { top: 1.8, out: 0.26, r: 0.05 }); }
  else if (kind === 'bricks') { e(0.4); bricks(m, D, side, range, 0.95, { seed, sh }); }
  else if (kind === 'doors') { e(0.8); doors(m, D, side, range, { seed, sh }); }
  else { e(0, { k: 0.13 }); post(2.3, { top: 1.1, out: 0.02 }); }
}
// Doors out of the corridor, lying on their sides one next to the other, with stakes in front of them. The handles are still on.
const DOOR = (k) => { doorFace(k.m, (a, b, w) => k.P(b - 1.015, 0.43 - a, 0.034 + w), 0.86, 2.03); k.box('wood', 0, 0.43, 0.017, 2.03, 0.86, 0.034, { sh: 0.8, skip: 'sn' }); k.lathe('brass', [[0.034, 0.028], [0.038, 0.026], [0.04, 0.011], [0.075, 0.011], [0.08, 0.024], [0.1, 0.027], [0.11, 0.016], [0.112, 0.001]], { a: -0.015, b: 0.1, axis: 'z', seg: 10, sh: 1.2 }); };
export function doors(m, D, side, [s0, s1], { seed = 1, sh = 1 } = {}) { const free = D.holes.filter((q) => q.side === side); for (let s = s0 + 0.14 + 0.1 * dice(seed, 1, 2), i = 0; s + 2.03 < s1 - 0.1; s += 2.1, i++) { if (free.some((q) => s < q.s1 + 0.1 && s + 2.03 > q.s0 - 0.1)) continue; const mid = s + 1.015; for (let j = 0; j < (dice(seed, i, 8) < 0.45 ? 1 : 2); j++) { const b = 0.02 + j * 0.87; const P = D.on(side, mid, { y: b, out: 0.075 + 0.03 * j }); piece({ m, P }, 'tr door', DOOR, { sh: sh * (0.7 + 0.35 * dice(i, j, seed)), rz: 0.02 * (dice(i, j, seed + 2) - 0.5) }); } for (const e of [-0.75, 0.75]) stake(m, D, side, mid + e, { top: 1.9, out: 0.24, r: 0.045, seed: seed + i * 3 + e, sh }); } }
// What's on top of it.
export function top(m, D, side, range, act, seed, sh = 1) {
  if (act === 1) { brim(m, D, side, range, { seed: seed + side, cover: 'lawn', up: 0.02, sh: sh * 0.9 }); turf(m, D, side, range, { seed, sh }); } else if (act === 2) { brim(m, D, side, range, { seed: seed + side, up: side < 0 ? 0.3 : 0.12, sh }); turf(m, D, side, range, { seed, sh: sh * 0.85, thick: 0.1 }); }
  else { brim(m, D, side, range, { seed: seed + side, up: act > 3 ? 0.28 : 0.34, sh }); if (act === 3 || dice(seed, side, 4) < 0.4) parapet(m, D, side, range, { seed: seed + 4, rows: act === 3 ? 2 : 1, sh }); }
}
// It has to be straight for a moment where it starts, so that it fits onto the one before it.
export const bends = {
  bay: (r, e) => { const [a, b, c] = [2.7 + r() * 1.5, 2.3 + r() * 0.8, 2.6 + r() * 1.3]; return [[0, 0], [0, -a], [e * b, -a], [e * b, -a - c]]; },
  zig: (r, e) => [[0, 0], [0, -0.7], [e * (1.5 + r() * 0.5), -3.7], [e * -0.5, -6.7 - r()], [e * (0.9 + r() * 0.6), -10 - r()]],
  hook: (r, e) => { const [a, b, c] = [3.2 + r(), 4 + r(), 3.3 + r()]; return [[0, 0], [0, -a], [e * b, -a], [e * b, -a - c], [e * (b - 2.6), -a - c]]; },
  short: (r, e) => [[0, 0], [0, -2.8 - r() * 0.7], [e * (2.4 + r()), -3.9 - r()]],
  // One that's been dug around somebody's idea of a curve, one that's nearly straight for a long way, and one that goes around a block of earth on both sides of it.
  wave: (r, e) => { const [w, l] = [0.9 + r() * 0.35, 9 + r() * 2]; return [[0, 0], ...Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [e * w * Math.sin(t * PI * 2) * Math.min(1, t * 5, (1 - t) * 5), -0.8 - l * t]; }), [0, -1.6 - l]]; },
  long: (r, e) => [[0, 0], [0, -5.6 - r()], [e * (0.7 + r() * 0.4), -8.6 - r()], [e * (0.7 + r() * 0.4), -13.2]],
  crank: (r, e) => { const [a, b] = [2.2 + r() * 0.7, 2.2 + r() * 0.4]; return [[0, 0], [0, -a], [e * b, -a], [e * b, -a - 3.6], [0, -a - 3.6], [0, -a - 6]]; },
};
// How far down it goes, or how wide it gets, between two places. It's nothing at both ends.
export const hump = (total, k, a = 1.6, b = 1.6) => (s) => k * ease((s - 0.5) / a) * (1 - ease((s - total + 0.5 + b) / b));
// Everything that they've all got.
// deep: how much further down it goes in the middle of it. wide: how much further apart the walls are there, on each side.
export function open(G, { act = 2, seed = 1, path, holes = [], h = H, amb = SKY[act], deep = 0, wide = 0, ...o }) {
  const long = path.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0), 0); if (deep) { const g = hump(long, -deep); Object.assign(o, { ground: g, rise: (s) => (h - g(s)) / h }); } if (wide) { const w = hump(long, wide); o.w = (s, y) => HW + LEAN * y + w(s); }
  ready(); const D = dig(path, { holes, h, ...o }); const m = make(); const L = lampsOf(amb); const S = { items: [], walls: D.walls, lights: [], people: [], env: { ...AIR }, ports: { in: { x: 0, z: 0, ry: PI, ...PORT } }, next: {}, sound: 'floor', steps: 0.9, D, act }; if (deep) S.ground = (x, z) => D.g(D.along(x, z));
  return { G, m, D, L, S, r: dicer(seed * 31 + 7), seed, act };
}
export function close(K, { haze = 0.42, far = 13 } = {}) {
  const { G, m, D, L, S } = K; shine(m, L, D); S.items.unshift(G.mesh(m)); if (S.outside) { S.outside = G.mesh(shine(S.outside, L, D)); S.outside.on = false; S.items.push(S.outside); } if (window.WFS?.test) { let n = 0; for (const [, l] of m.parts) n += l.length / 27; S.tris = n; } S.lights.push(...L.filter((l) => !l.ghost).map((l) => ({ x: l.x, y: l.y, z: l.z, i: l.i * haze, k: 0.9, far, r: 0.05, cast: false, tube: true }))); return S;
}
// Walls, a floor and boards, for every straight piece of it. kinds: [[left, right], …]
// rail: there's a white rail along both sides of it, and whether it comes out of the piece before and goes on in the next one.
export function lining(K, { kinds, tops = true, boards = [0, 99], wet = null, q = 0, rail = null } = {}) {
  const { m, D, act, seed, r } = K; const one = () => { const l = SIDES[act]; return l[Math.floor(r() * l.length)]; }; D.len.forEach((_, i) => { const at = [D.S[i], D.S[i + 1]]; const [a, b] = kinds?.[i] || [one(), one()]; face(m, D, -1, at, a, seed + i); face(m, D, 1, at, b, seed + i + 20); });
  if (rail) for (const side of [-1, 1]) rails(m, D, side, [0, D.total], [0.42, 1.12], { ends: rail });
  if (tops) for (const side of [-1, 1]) top(m, D, side, [0, D.total], act, seed); bottom(m, D, { seed, wet: wet ?? [0, 0.1, 0.25, 0.45, 0.8][act] }); if (boards) duck(m, D, [boards[0], Math.min(D.total, boards[1])], { seed, q, gone: act > 3 ? 0.3 : 0.05 });
}

// ───────────────────────── what's in them ─────────────────────────
// A place on a wall for something that's nailed up, and what it's nailed to.
export const spot = (K, side, s, y, { out = 0.22, posts = true, w = 0.5, flat = false } = {}) => { const { m, D, seed } = K; if (posts) for (const e of w > 0.7 ? [-0.28, 0.28] : [0]) stake(m, D, side, s + e, { top: y + 0.2, out: out - 0.055, r: 0.034, seed: seed + Math.round(s * 9), sh: 0.9 }); return { m, P: D.on(side, s, { y, out, flat }) }; };
export const put = {
  board: (K, side, s, text, o = {}) => board(spot(K, side, s, o.y ?? 1.55, { w: o.w ?? 0.78 }), text, { rz: (K.r() - 0.5) * 0.12, ...o }),
  // A number cloth, over a few bags.
  cloth: (K, side, s, n, o = {}) => { const { m, D } = K; const F = { m, P: D.on(side, s, { y: 0, out: 0.12 }) }; for (let i = 0; i < 2; i++) bag(F, (i - 0.5) * 0.42, 1.42, 0.06, (K.r() - 0.5) * 0.2, { seed: i, sh: 1 }); piece(F, null, (k) => { for (const e of [-0.36, 0.36]) k.rod('wood', [[e, -0.05, 0.06], [e, 1.42, 0.06]], 0.036, { sh: 0.9, n: 6 }); k.box('plank', 0, 1.4, 0.07, 0.95, 0.03, 0.26, { sh: 1 }); }); cloth(F, n, { b: 1.5, c: 0.2, ...o }); },
  names: (K, side, s, list, o = {}) => plank(spot(K, side, s, o.y ?? 1.4, { w: 1 }), list, { rz: (K.r() - 0.5) * 0.06, ...o }),
  lamp: (K, side, s, o = {}) => { K.L.push(lampOn(K.m, K.D, side, s, o)); },
  // A shelf on two pegs, and what somebody's left on it.
  shelf: (K, side, s, what = [mug, tin], o = {}) => { const F = { m: K.m, P: K.D.on(side, s, { y: o.y ?? 1.25, out: 0.1, flat: true }) }; piece(F, null, (k) => { k.box('plank', 0, 0, 0.09, 0.62, 0.022, 0.18, { sh: 1.1 }); for (const e of [-0.22, 0.22]) k.rod('wood', [[e, -0.02, -0.2], [e, -0.025, 0.16]], 0.015, { sh: 0.8, n: 5 }); }); what.forEach((w, i) => piece(F, `tr ${w.name}`, w, { a: -0.2 + i * 0.4 / Math.max(1, what.length - 1) + (K.r() - 0.5) * 0.04, b: 0.012, c: 0.1, ry: K.r() * 6 })); },
  // Cards and letters, on nails. They've been out in the rain.
  letters: (K, side, s, n = 5, o = {}) => { const F = spot(K, side, s, o.y ?? 1.45, { w: 0.9 }); piece(F, null, (k) => { k.slab('plank', 0, 0, 0.01, 0.8, 0.42, 0.02, { sh: 0.75 }); for (let i = 0; i < n; i++) { const [a, b, z] = [-0.3 + (i % 3) * 0.29 + (K.r() - 0.5) * 0.06, 0.1 - Math.floor(i / 3) * 0.2, (K.r() - 0.5) * 0.35]; const q = k.at(a, b, 0.024 + i * 0.001, 0, 0, z); q.sheet('paper', (u, v) => [(u - 0.5) * 0.14, (v - 0.5) * 0.11, 0.012 * (1 - v) * (0.5 + Math.sin(u * 4))], 5, 3, { sh: 1, uv: (u, v) => [u, v] }); q.lathe('gray', [[0.003, 0.004], [0.006, 0.0005]], { b: 0.045, axis: 'z', seg: 5, sh: 0.3 }); } }); },
  // A bandage that's caught on a nail, and it's come undone.
  bandage: (K, side, s, o = {}) => { const F = { m: K.m, P: K.D.on(side, s, { y: o.y ?? 1.5, out: 0.17 }) }; const l = 0.5 + K.r() * 0.5; piece(F, null, (k) => { k.rod('wood', [[0, 0.02, -0.16], [0, 0.03, 0.06]], 0.013, { sh: 1, n: 5 }); for (const [e, h] of [[-0.03, l], [0.04, l * 0.55]]) k.sheet('linen', (u, v) => [e + (u - 0.5) * 0.065 + 0.03 * Math.sin(v * 5 + e * 40), 0.045 - h * v, 0.02 + 0.03 * Math.sin(v * 7 + e * 9) + 0.02 * u], 2, 12, { sh: (u, v) => (noise(u * 2 + 5, v * 7, 3) > 0.62 ? 0.35 : 0.95) }); }); },
  ladder: (K, side, s) => { const F = { m: K.m, P: K.D.on(side, s, { flat: true }) }; piece(F, null, (k) => { const top1 = 2.45; const lean = (y) => 0.42 - (0.42 + LEAN * H - 0.1) * y / top1; for (const e of [-0.2, 0.2]) k.rod('wood', [[e, 0, lean(0)], [e, top1, lean(top1)]], 0.026, { sh: 1.05, n: 6 }); for (let y = 0.3; y < top1 - 0.1; y += 0.32) k.rod('wood', [[-0.25, y, lean(y) + 0.015], [0.25, y, lean(y) + 0.015]], 0.018, { sh: 1.1, n: 5 }); }); },
  // Boards from one edge to the other, for whoever walks around up there. She can see the undersides of them.
  bridge: (K, s, o = {}) => { const e = K.D.w(s, H); piece({ m: K.m, P: K.D.floor(s, 0, o.ry ?? 0.12) }, null, (k) => { for (let i = 0; i < 4; i++) k.at((dice(i, 1, K.seed) - 0.5) * 0.3, H + 0.27, (i - 1.5) * 0.2, 0.05 * (dice(i, 2, K.seed) - 0.5), 0, 0.02 * (i % 2)).box('plank', 0, 0, 0, 2 * e + 1.5, 0.035, 0.18, { sh: 0.75 + 0.3 * dice(i, 3, K.seed) }); for (const a of [-0.5, 0.5]) k.box('wood', a, H + 0.235, 0, 0.09, 0.04, 0.72, { sh: 0.6 }); }); },
  // A stretch with a roof on it: iron on trunks, and earth and bags on top of that. It's got to be on one straight piece.
  roof: (K, s0, s1) => { const { m, D, seed } = K; const y = H - 0.2; const mid = (s0 + s1) / 2; const i = D.seg(mid); const [dx, dz] = D.dir[i]; const c = D.pos(mid); const l = (s1 - s0) / 2; const w = D.w(mid, y) + 0.12; const f = fine(); D.dark.push({ x: c[0], z: c[2], c: -dz, s: dx, a: 2, d: l + 0.05, k: 0.3 }); const F = { m, P: D.floor(mid) };
    skin(m, 'gray', F.P, (u, v) => [(u * 2 - 1) * w, y + 0.012 * Math.sin(v * 2 * l / 0.076 * PI * 2), (v * 2 - 1) * (l + 0.1)], 3, Math.round(2 * l / 0.076) * (f > 1 ? 5 : f ? 3 : 1), { sh: (u, v) => 0.55 + 0.4 * noise(u * 3, v * 5, seed) }); skin(m, 'tr-clay', F.P, (u, v) => [(u * 2 - 1) * (w + 0.35), y + 0.03 + 0.36 * Math.sin(v * PI) ** 0.4 * (0.75 + 0.5 * noise(u * 4, v * 4, seed + 2)), (v * 2 - 1) * (l + 0.02)], 6, 7, { sh: 0.8 });
    const n = Math.max(2, Math.round(2 * l / 1.15) + 1); piece(F, null, (k) => { for (let j = 0; j < n; j++) { const z = mix(-l + 0.06, l - 0.06, j / (n - 1)); k.rod('wood', [[-w - 0.05, y - 0.07, z], [0, y - 0.085, z], [w + 0.05, y - 0.07, z]], 0.06, { sh: 0.85, n: f > 1 ? 8 : 5 }); for (const e of [-1, 1]) k.rod('wood', [[e * (D.w(mid, 0) - 0.13), -0.1, z], [e * (D.w(mid, y) - 0.17), y - 0.1, z]], 0.05, { sh: 0.95, n: f > 1 ? 7 : 5 }); } }); for (const e of [-1, 1]) for (let j = 0; j < 5; j++) bag(F, (j - 2) * 0.46, y + 0.02, e * (l + 0.02), 0.12 * (dice(j, e + 1, seed) - 0.5), { seed: j, sh: 0.85 }); },
  // Bags that have come down, and boards that broke when they did.
  spill: (K, side, s, n = 5) => { const { m, D, r } = K; for (let i = 0; i < n; i++) { const F = { m, P: D.floor(s + (r() - 0.5) * 1.2, side * (D.hw - 0.12 - 0.1 * r())) }; bag(F, 0, 0.02 + (i > n - 3 ? 0.13 : 0), 0, r() * 3, { seed: i, sh: 0.8 + r() * 0.3, rz: (r() - 0.5) * 0.4, rx: (r() - 0.5) * 0.3 }); } },
};
// A stretcher: two poles and a sheet of canvas between them. It lies along c, with its middle at 0.
export const stretcher = (k) => { for (const e of [-0.27, 0.27]) { k.rod('wood', [[e, 0, -1.14], [e, 0, 1.14]], 0.027, { sh: 1.7, n: 7 }); for (const z of [-0.6, 0.6]) k.rod('gray', [[e, -0.01, z], [e, -0.13, z], [e * 0.96, -0.13, z + 0.06]], 0.009, { sh: 0.9, n: 5 }); } k.sheet('linen', (u, v) => [(u - 0.5) * 0.55, 0.004 - 0.09 * Math.sin(u * PI) * (0.7 + 0.3 * Math.sin(v * PI)), (v - 0.5) * 1.68], 7, 14, { sh: (u, v) => 0.62 * (noise(u * 3 + 3, v * 7, 5) > 0.66 ? 0.5 : 1) * (0.55 + 0.45 * Math.abs(2 * u - 1)) }); };

// ───────────────────────── the ordinary ones ─────────────────────────
export function bay(G, { act = 2, seed = 1, bend = 'bay', path = null, kinds = null, holes = [], deco = null, lamps = null, flip = null, wires = true, boards = [0, 99], rail = null, wet = null, ...o } = {}) {
  const r = dicer(seed * 13 + 5); const e = flip ?? (r() < 0.5 ? -1 : 1); const K = open(G, { act, seed, path: path || bends[bend](r, e), holes, ...o }); const { m, D, S } = K; lining(K, { kinds, boards, rail, wet }); if (wires) wire(m, D, 0, D.total, { seed });
  for (const [side, s, q] of lamps ?? [[r() < 0.5 ? -1 : 1, D.total * (0.4 + 0.2 * r()), {}]]) put.lamp(K, side, s, { i: act > 3 ? 1.5 : 2.1, ...q }); S.ports.out = D.port(); deco?.(K); return close(K);
}
// side: which side the other way's on, and at: how far along. The wire's always on the left wall. So if it's on the left, the wire goes in there, and if it's on the right it goes past. S.good says which one that is. to: what its own first bit looks like.
export function fork(G, { act = 2, seed = 1, side = 1, at: s = 2.6, len = 3.1, on = 3.2, deco = null, kinds = null, bend = 0, lamp = null, rail = null, ...o } = {}) {
  const w = HW; const hole = { side, s0: s - w, s1: s + w, h: 99, deep: 0 }; const K = open(G, { act, seed, path: [[0, 0], [0, -s - on * 0.5], [bend, -s - on - Math.abs(bend) * 0.5]], holes: [hole], ...o }); const { m, D, S } = K;
  const p = D.pos(s, side * HW); const B = dig([[p[0], p[2]], [p[0] + side * len, p[2]]], { skew: true, also: [D] }); D.also.push(B); lining(K, { kinds, rail }); const K2 = { ...K, D: B, seed: seed + 50 }; lining(K2, { kinds: kinds ? [kinds[2] || kinds[0]] : null, rail: rail && [false, rail[1]] }); if (side < 0) { wire(m, D, 0, hole.s0 - LEAN * 0.9 - 0.12, { seed }); wire(m, B, LEAN * 0.9 + 0.12, B.total, { seed }); } else wire(m, D, 0, D.total, { seed }); S.good = side < 0 ? 'side' : 'out'; D.walls.push(...B.walls); D.lines.push(...B.lines); S.ports.out = D.port(); S.ports.side = B.port(); S.B = K.B = B; S.at = s; K.K2 = K2;
  if (act > 1) for (const q of [hole.s0 - 0.05, hole.s1 + 0.05]) stake(m, D, side, q, { top: H - 0.35, out: 0.09, r: 0.1, seed: seed + q, sh: 0.85 }); // a post on each side of the way in
  put.lamp(K, lamp?.[0] ?? -side, lamp?.[1] ?? s + 0.5, { i: 2.2 }); deco?.(K); return close(K);
}
// how: what it ends with.
export function blind(G, { act = 2, seed = 1, len = 5, end = 'bags', deco = null, kinds = null, flip = 1, lamps = [], rail = null, ...o } = {}) {
  const K = open(G, { act, seed, path: [[0, 0], [0, -2.4], [flip * 0.7, -2.4 - len + 2.4]], ...o }); const { m, D, S } = K; lining(K, { kinds, rail }); D.shut(); if (end === 'bags') { D.cap(m, 'tr-clay', [0, H + 0.03], { sh: 0.5 }); const F = { m, P: D.floor(D.total - 0.05) }; const r = dicer(seed + 5); for (let j = 0; j < 12; j++) for (let i = 0; i < 4; i++) bag(F, -0.72 - j * 0.02 + i * (0.48 + j * 0.013) + (j % 2) * 0.12, j * 0.165, -0.02 - j * 0.02 + r() * 0.05, (r() - 0.5) * 0.14, { seed: i + j, sh: (0.6 + j * 0.035) * (0.8 + r() * 0.4), k: 1.12 }); } else D.cap(m, 'tr-clay', [0, H + 0.03], { out: (u, y) => 0.12 * (noise(u * 2, y * 2, seed) - 0.5), sh: (u, y) => 0.7 + 0.5 * noise(u * 2, y * 3, seed + 1), du: 0.2, dv: 0.2 }); for (const l of lamps) put.lamp(K, ...l); deco?.(K); return close(K);
}
