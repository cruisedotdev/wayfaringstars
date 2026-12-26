// What there is at the festival (Agnes Khan's horror; docs/khan/HORROR17.md §5): the stalls and what's on them, the lanterns, the gate, the trees, and the mountain. fest.js puts it together.
//
//   stall(F, kind, o)      one stall. Its front's at c = 0 and it faces +c, 2.6 m wide and 1.5 m deep. o: { a, c, ry, tone, seed, L } (L: the lamps, and its own bulb gets added to them)
//   KINDS                  what's sold at the ones where there's nothing to win
//   lantern, cord          a paper lantern, and what it hangs from       trunk     a cedar, only the bottom of it
//   gateLeaf(w, h)         half of the gate                              crown     black treetops, so that nobody sees what's behind them too early
//   mountain(G)            the lanterns that go up it. It's put around her, so it's always as far away as it was
//   prize(G, id)           → { items, hand, up }                         gun, ring, scoop, ball    what the games are played with
//   puffs(G, spots)        steam over the food → { items, step(cam, t, calm) }
import { mat4 } from '../gl.js';
import { mesh } from '../places.js';
import { piece, kit } from '../curb.js';
import { make } from '../stands.js';
import { dice, noise, turned, tubeOf } from '../shape.js';
import { boot, pillow, clockFace } from '../models.js';
import * as I from '../indoors.js';

const PI = Math.PI; const TAU = PI * 2; const mix = (a, b, t) => a + (b - a) * t; const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const P0 = (a, b, c) => [a, b, c];
export const small = (s) => { let a = (s >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ───────────────────────── lanterns ─────────────────────────
// Paper on rings of bamboo, with a candle's worth of light in the middle of it. mark: a band around it.
export const lantern = (mark = 0) => (k) => {
  const rows = [[-0.17, 0.062, 0.13], [-0.135, 0.12, 0.26], [-0.07, 0.15, 0.36], [0, 0.155, 0.42], [0.07, 0.15, 0.36], [0.135, 0.12, 0.26], [0.17, 0.062, 0.13]];
  k.lathe('glow', rows, { seg: 9 }); for (const y of [-0.08, 0, 0.08]) k.lathe('glow', [[y - 0.006, 0.155 - 1.9 * y * y, 0.16], [y + 0.006, 0.155 - 1.9 * y * y, 0.16]], { seg: 9 }); for (const [y, e] of [[0.17, 1], [-0.17, -1]]) k.lathe('dark', [[y - e * 0.004, 0.064], [y + e * 0.03, 0.05]].sort((p, q) => p[0] - q[0]), { seg: 6, sh: 3 });
  if (mark) for (const y of [-0.045, 0.045]) k.lathe('dark', [[y - 0.012, 0.1545], [y, 0.157], [y + 0.012, 0.1545]], { seg: 10, sh: 5 }); k.rod('dark', [[0, 0.2, 0], [0, 0.27, 0]], 0.003, { n: 3, sh: 3 });
};
// From one point to the other, and it hangs down by `sag` in the middle.
export const cord = (F, p, q, sag, n = 6) => { const pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [mix(p[0], q[0], t), mix(p[1], q[1], t) - sag * 4 * t * (1 - t), mix(p[2], q[2], t)]; }); const k = kit(F.m, F.P); k.rod('dark', pts, 0.006, { n: 3, sh: 4 }); return (t) => [mix(p[0], q[0], t), mix(p[1], q[1], t) - sag * 4 * t * (1 - t), mix(p[2], q[2], t)]; };

// ───────────────────────── a stall ─────────────────────────
// Cloth in stripes, over a frame of pipes: [from, to] along a, and f(a, t) → [y, c] for how it hangs.
const striped = (k, a0, a1, n, rows, f, light, dark) => { for (let i = 0; i < n; i++) { const [p, q] = [mix(a0, a1, i / n), mix(a0, a1, (i + 1) / n)]; const s = i % 2 ? dark : light; k.sheet('cloth', (u, v) => { const a = mix(p, q, u); const [y, c] = f(a, v); return [a, y, c]; }, 1, rows, { sh: s }); } };
const frame = (tone) => (k) => {
  const [w, d] = [1.25, 1.45]; const light = tone === 2 ? 0.95 : 1.15; const dark = [0.3, 0.42, 0.95, 0.2][tone];
  for (const e of [-1, 1]) for (const [c, h] of [[0, 2.32], [-d, 1.98]]) { k.rod('gray', [[e * w, 0.02, c], [e * w, h, c]], 0.017, { n: 6, sh: 1.5 }); k.lathe('dark', [[0, 0.034], [0.05, 0.018]], { a: e * w, c, seg: 6, sh: 3 }); }
  for (const e of [-1, 1]) k.rod('gray', [[e * w, 1.98, -d], [e * w, 2.32, 0], [e * w, 2.4, 0.34]], 0.014, { n: 5, sh: 1.5 }); for (const [y, c] of [[1.98, -d], [2.32, 0], [2.4, 0.34]]) k.rod('gray', [[-w - 0.02, y, c], [w + 0.02, y, c]], 0.014, { n: 5, sh: 1.5 });
  // The roof hangs down a little in between the pipes, and it's got a hem all along the front with a wave cut into it.
  const wave = (a) => 0.013 * Math.sin(a * 9 + tone); striped(k, -1.36, 1.36, 13, 4, (a, v) => { const c = mix(-d - 0.06, 0.36, v); const y = c < 0 ? mix(1.99, 2.335, (c + d) / d) : mix(2.335, 2.415, c / 0.34); return [y - 0.05 * Math.sin(clamp((c + d) / d, 0, 1) * PI) * (1 - (a / 1.4) ** 2) + 0.004, c]; }, light, dark);
  for (let i = 0; i < 13; i++) { const [p, q] = [mix(-1.36, 1.36, i / 13), mix(-1.36, 1.36, (i + 1) / 13)]; k.sheet('cloth', (u, v) => { const a = mix(p, q, u); return [a, 2.418 - v * (0.2 + 0.055 * Math.sin(u * PI)), 0.365 + v * (0.012 + wave(a))]; }, 4, 2, { sh: i % 2 ? dark : light }); }
  // The back and the sides are one long cloth, tied to the pipes. It doesn't get all the way to the ground.
  const fold = (t, v) => 0.022 * Math.sin(t * 17 + tone * 2) * (0.35 + 0.65 * v); k.sheet('cloth', (u, v) => [mix(-w, w, u), mix(1.97, 0.12, v), -d - 0.02 + fold(u * 2.6, v)], 14, 5, { sh: (u, v) => 0.5 - 0.22 * v + 0.07 * Math.sin(u * 44) });
  for (const e of [-1, 1]) k.sheet('cloth', (u, v) => { const c = mix(-d, -0.05, u); return [e * (w + 0.012 + fold(u * 1.5 + 4, v)), mix(mix(1.98, 2.3, u), 0.14 + 0.05 * u, v), c]; }, 8, 5, { sh: (u, v) => 0.52 - 0.2 * v });
  // The bulb that hangs in the middle, and its cord.
  k.rod('dark', [[0, 2.21, -0.5], [0, 2.0, -0.5]], 0.005, { n: 3, sh: 3 }); k.lathe('dark', [[1.965, 0.017], [2.005, 0.017], [2.012, 0.008]], { c: -0.5, seg: 7, sh: 3 }); k.lathe('glow', [[1.885, 0.0004], [1.89, 0.016], [1.91, 0.031], [1.935, 0.033], [1.955, 0.02], [1.966, 0.014]], { c: -0.5, seg: 9, sh: 0.95 });
};
// What everything stands on: a table with a cloth down to the ground in front of it, and marks on the cloth that could be writing from further away.
const table = (tone, seed) => (k) => {
  const [w, y] = [1.21, 0.86]; k.block('plank', 0, y - 0.016, -0.36, 2 * w, 0.032, 0.66, { r: 0.005, sh: 0.95 }); const sh = [1.05, 0.34, 0.9, 0.5][tone]; const pleat = (u) => 0.011 * Math.sin(u * 61 + seed) + 0.008 * Math.sin(u * 23);
  k.hull('cloth', (u, v) => [mix(-w - 0.01, w + 0.01, u), mix(y - 0.003, 0.035 + 0.012 * Math.sin(u * 31), v), -0.012 + pleat(u) * (0.25 + v)], 48, 3, { out: [0, 0, 1], sh: (u, v) => sh * (1 - 0.3 * v) * (0.86 + 9 * pleat(u) * (0.3 + 0.7 * v)) });
  const n = 3 + seed % 3; const big = 0.3; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.42; const q = k.at(a, 0.5, 0.034); const ink = sh > 0.6 ? 0.1 : 1.3; for (let j = 0; j < 5; j++) { const flat = dice(i, j, seed) < 0.6; const [w2, h2] = flat ? [big * mix(0.5, 0.95, dice(i, j, 2 + seed)), 0.026] : [0.026, big * mix(0.4, 0.9, dice(i, j, 3 + seed))]; q.box('cloth', (dice(i, j, 5 + seed) - 0.5) * (flat ? 0.05 : 0.22), (j - 2) * 0.062 * (flat ? 1 : 0.3), 0, w2, h2, 0.002, { sh: ink, skip: 'newtb' }); } }
};
const Y = 0.86; // how high the table is
const tray = (k, a, c, w, d, sh = 1) => { k.block('iron', a, Y + 0.012, c, w, 0.022, d, { r: 0.006, sh }); };
const box3 = (k, a, y, c, ry, sh = 1) => k.at(a, y, c, ry).block('paper', 0, 0.028, 0, 0.16, 0.056, 0.11, { r: 0.008, sh });
const DO = {
  // Fried noodles, on a hot plate, with two scrapers stuck into them, and boxes to put them in.
  noodles(k, s) {
    k.block('iron', -0.2, Y + 0.05, -0.34, 1.25, 0.1, 0.5, { r: 0.01, sh: 1.3 }); k.block('iron', -0.2, Y + 0.106, -0.34, 1.17, 0.012, 0.43, { r: 0.004, sh: 0.8 });
    const hill = (x, z) => 0.075 * ease(1.25 - Math.hypot(x / 0.36, z / 0.17)) * (0.7 + 0.6 * noise(x * 14, z * 14, 3 + s)); k.hull('rope', (u, v) => { const t = u * TAU; const r = v; const [x, z] = [0.4 * r * Math.cos(t), 0.19 * r * Math.sin(t)]; return [-0.36 + x, Y + 0.112 + hill(x, z), -0.34 + z]; }, 22, 7, { round: true, out: [0, 1, 0], sh: (u, v) => 0.75 + 0.9 * dice(Math.round(u * 22) % 22, Math.round(v * 7), s) });
    for (let i = 0; i < 26; i++) { const [x, z, g] = [(dice(i, 1, s) - 0.5) * 0.62, (dice(i, 2, s) - 0.5) * 0.26, dice(i, 3, s) * PI]; const l = 0.06 + 0.05 * dice(i, 4, s); const pts = [-1, -0.3, 0.4, 1].map((t) => { const [p, q] = [x + Math.cos(g) * l * t, z + Math.sin(g) * l * t + 0.02 * Math.sin(t * 3 + i)]; return [-0.36 + p, Y + 0.121 + hill(p, q), -0.34 + q]; }); k.rod('rope', pts, 0.0042, { n: 3, sh: 1.5 }); }
    for (const [a, g] of [[0.02, 0.35], [0.19, 0.1]]) { const q = k.at(a, Y + 0.113, -0.3, g); q.box('chrome', 0, 0.003, 0, 0.1, 0.004, 0.13, { sh: 1.6, skip: 'b' }); q.rod('wood', [[0, 0.01, 0.06], [0, 0.05, 0.22]], 0.012, { n: 6, sh: 1.4 }); }
    for (let i = 0; i < 7; i++) box3(k, 0.72 + (i % 2) * 0.2, Y + Math.floor(i / 2) * 0.058, -0.34 + 0.01 * dice(i, 7), 0.06 * (dice(i, 6) - 0.5), 1.05);
  },
  // Balls of dough with something in them, in an iron plate that's full of round holes, and the ones that are done are in little boats.
  balls(k, s) {
    k.block('iron', -0.3, Y + 0.045, -0.34, 0.92, 0.09, 0.5, { r: 0.008, sh: 1 }); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const [a, c] = [-0.66 + i * 0.09, -0.52 + j * 0.09]; if (dice(i, j, s) < 0.14) { k.lathe('black', [[0, 0.032], [0.0005, 0.0004]], { a, b: Y + 0.091, c, seg: 8, sh: 1 }); continue; } k.lathe('leather', [[0, 0.036], [0.02, 0.032], [0.032, 0.019], [0.036, 0.0004]], { a, b: Y + 0.088, c, seg: 7, sh: 1.6 + 1.5 * dice(i, j, s + 1) }); }
    for (let i = 0; i < 4; i++) { const q = k.at(0.42 + (i % 2) * 0.32, Y, -0.2 - Math.floor(i / 2) * 0.24, 0.1 * (dice(i, s) - 0.5)); q.sheet('straw', (u, v) => { const t = v * 2 - 1; return [mix(-0.13, 0.13, u), 0.012 + 0.03 * t * t + 0.018 * Math.abs(u * 2 - 1) ** 3, t * 0.062]; }, 5, 4, { sh: 1.3 }); for (let j = 0; j < 6; j++) q.lathe('leather', [[-0.01, 0.024], [0.012, 0.031], [0.032, 0.022], [0.04, 0.0004]], { a: -0.07 + (j % 3) * 0.066, b: 0.026, c: j < 3 ? -0.028 : 0.03, seg: 7, sh: 1.7 + dice(j, i) }); }
    k.rod('chrome', [[0.2, Y + 0.09, -0.2], [0.05, Y + 0.17, 0.02]], 0.003, { n: 4, sh: 2.4 });
  },
  // Things on sticks over charcoal.
  skewers(k, s) {
    k.block('iron', -0.15, Y + 0.075, -0.35, 1.5, 0.15, 0.32, { r: 0.008, sh: 1.1, skip: 't' }); k.face('dark', [[-0.88, Y + 0.13, -0.21], [0.58, Y + 0.13, -0.21], [0.58, Y + 0.13, -0.49], [-0.88, Y + 0.13, -0.49]], [0, 1, 0], 1.4); for (let i = 0; i < 30; i++) k.at(-0.84 + 1.4 * dice(i, 1, s), Y + 0.135, -0.47 + 0.24 * dice(i, 2, s), i).box(i % 4 ? 'dark' : 'glow', 0, 0, 0, 0.05, 0.03, 0.035, { sh: i % 4 ? 4 : 0.12, skip: 'b' });
    for (let i = 0; i < 11; i++) { const a = -0.8 + i * 0.128; const q = k.at(a, Y + 0.166, -0.35, 0, 0.03 * (dice(i, s) - 0.5)); q.rod('straw', [[0, 0, -0.18], [0, 0, 0.26]], 0.0035, { n: 3, sh: 1.2 }); for (let j = 0; j < 4; j++) q.at(0, 0.002, -0.12 + j * 0.062, 0, -PI / 2, 0).slab('leather', 0, 0, 0, 0.044 + 0.01 * dice(i, j, 1), 0.05, 0.03, { r: 0.012, sh: 1.5 + 1.6 * dice(i, j, 4) }); }
    k.block('white', 0.86, Y + 0.03, -0.34, 0.38, 0.05, 0.4, { r: 0.012, sh: 0.8 }); for (let i = 0; i < 5; i++) { const q = k.at(0.74 + i * 0.06, Y + 0.068, -0.36, 0.05); q.rod('straw', [[0, 0, -0.16], [0, 0, 0.24]], 0.0035, { n: 3, sh: 1.2 }); for (let j = 0; j < 4; j++) q.at(0, 0, -0.1 + j * 0.06, 0, -PI / 2).slab('leather', 0, 0, 0, 0.044, 0.05, 0.028, { r: 0.012, sh: 2 + dice(i, j) }); }
  },
  // Corn. The rows go around it, and it's been turned over a few times.
  corn(k, s) {
    k.block('iron', -0.15, Y + 0.075, -0.35, 1.5, 0.15, 0.36, { r: 0.008, sh: 1.1, skip: 't' }); k.face('dark', [[-0.88, Y + 0.12, -0.19], [0.58, Y + 0.12, -0.19], [0.58, Y + 0.12, -0.51], [-0.88, Y + 0.12, -0.51]], [0, 1, 0], 1.2); for (let i = 0; i < 26; i++) k.wire('gray', [-0.88 + i * 0.0585, Y + 0.158, -0.19], [-0.88 + i * 0.0585, Y + 0.158, -0.51], 0.005, [0, 1, 0], 1.4);
    const ear = (q, n) => { q.hull('straw', (u, v) => { const t = u * TAU; const r = 0.029 * Math.sin(clamp(v * 1.12 + 0.14, 0, 1) * PI) ** 0.42; return [r * Math.cos(t), 0.028 + r * Math.sin(t), mix(-0.11, 0.1, v)]; }, 9, 8, { round: true, sh: (u, v) => 1.05 + 1.15 * dice(Math.round(u * 9) % 9, Math.round(v * 8), n) - 0.6 * ease((noise(u * 3, v * 2, n) - 0.55) * 6) }); q.rod('straw', [[0, 0.028, 0.095], [0, 0.028, 0.2]], 0.006, { n: 4, sh: 1.4 }); };
    for (let i = 0; i < 10; i++) ear(k.at(-0.78 + i * 0.145, Y + 0.16, -0.36 + 0.02 * (dice(i, s) - 0.5), 0.12 * (dice(i, 2, s) - 0.5)), i); for (let i = 0; i < 3; i++) ear(k.at(0.8 + i * 0.09, Y + (i === 1 ? 0.0 : 0), -0.33, 0.2), i + 20);
  },
  // Apples on sticks, in sugar, so there's a light in each of them.
  apples(k, s) {
    k.block('white', 0, Y + 0.07, -0.4, 1.5, 0.14, 0.34, { r: 0.012, sh: 0.85 }); for (let i = 0; i < 15; i++) { const [a, c] = [-0.66 + (i % 8) * 0.18 + (i > 7 ? 0.09 : 0), i > 7 ? -0.29 : -0.5]; const y = Y + (i > 7 ? 0.24 : 0.32); if (dice(i, s) < 0.12) continue; k.rod('straw', [[a, Y + 0.13, c], [a, y, c]], 0.0045, { n: 4, sh: 1.3 }); k.hull('varnish', (u, v) => { const [t, p] = [u * TAU, v * PI]; const r = 0.048 * Math.sin(p) * (1 + 0.05 * Math.cos(p)); return [a + r * Math.cos(t), y + 0.04 - 0.046 * Math.cos(p) * (1 - 0.25 * Math.exp(-((Math.sin(p) / 0.35) ** 2))), c + r * Math.sin(t)]; }, 9, 5, { round: true, sh: 1.2 }); const q = k.at(a - 0.018, y + 0.062, c + 0.036); q.face('glow', [[-0.008, -0.012, 0], [0.004, -0.01, 0.002], [0.007, 0.01, -0.001], [-0.004, 0.012, -0.004]], [0, 0.4, 1], 0.42); }
    for (let i = 0; i < 4; i++) box3(k, 0.95, Y + i * 0.057, -0.3, 0.05 * i, 1);
  },
  // Bottles in a tub, and the ice hasn't melted.
  drinks(k, s) {
    k.lathe('enamel', [[0.02, 0.36], [0.03, 0.44], [0.27, 0.5], [0.3, 0.52], [0.305, 0.5], [0.27, 0.485], [0.2, 0.47]], { b: Y - 0.02, c: -0.38, a: -0.12, seg: 26, sh: 1 }); k.lathe('ice', [[0.2, 0.476], [0.201, 0.0004]], { b: Y - 0.0, c: -0.38, a: -0.12, seg: 26, sh: 0.7 });
    for (let i = 0; i < 17; i++) { const t = i * 2.4; const r = 0.09 * Math.sqrt(i + 0.6); const q = k.at(-0.12 + r * Math.cos(t), Y + 0.16, -0.38 + r * Math.sin(t), i, 0.2 * (dice(i, 1, s) - 0.5), 0.2 * (dice(i, 2, s) - 0.5)); q.lathe('glaze', [[-0.02, 0.029, 0.5], [0.05, 0.029, 0.6], [0.075, 0.018, 0.75], [0.09, 0.02, 0.8], [0.14, 0.017, 1.1]], { seg: 7, sh: 0.9 }); q.lathe('white', [[0.138, 0.0185], [0.156, 0.018], [0.158, 0.0004]], { seg: 6, sh: 0.8 }); }
    for (let i = 0; i < 16; i++) k.at(-0.12 + 0.42 * Math.sqrt(dice(i, 1)) * Math.cos(i * 2.1), Y + 0.205, -0.38 + 0.42 * Math.sqrt(dice(i, 1)) * Math.sin(i * 2.1), i, 0.4, 0.3).block('ice', 0, 0, 0, 0.055, 0.045, 0.05, { r: 0.007, sh: 1.3 }); for (const [a, c] of [[0.7, -0.2], [0.82, -0.4], [0.95, -0.24]]) k.at(a, Y, c).lathe('glaze', [[0, 0.029, 0.5], [0.12, 0.029, 0.7], [0.145, 0.018, 0.75], [0.16, 0.02, 0.8], [0.2, 0.0165, 0.9], [0.212, 0.017, 1.1]], { seg: 9, sh: 0.9 });
  },
  // Sugar that's been spun, in bags that are blown up and tied. They hang from a line, and there's the machine.
  floss(k, s) {
    k.lathe('enamel', [[0, 0.2], [0.2, 0.22], [0.21, 0.36], [0.3, 0.39], [0.302, 0.375], [0.24, 0.34], [0.22, 0.09], [0.26, 0.07], [0.262, 0.0004]], { a: 0.62, b: Y, c: -0.36, seg: 20, sh: 1 }); const bag = (a, y, c, n) => { k.hull('poly', (u, v) => { const [t, p] = [u * TAU, v * PI]; const q = 1 + 0.13 * (noise(Math.cos(t) * 2 + 4, Math.sin(t) * 2 + v * 5, n) - 0.5); const r = 0.115 * Math.sin(p) ** 0.7 * q; return [a + r * Math.cos(t), y - 0.17 + 0.17 * Math.cos(p), c + r * 0.8 * Math.sin(t)]; }, 9, 6, { round: true, sh: (u, v) => 1.0 + 0.5 * dice(Math.round(u * 9) % 9, Math.round(v * 6), n) }); k.lathe('poly', [[-0.004, 0.006], [0.02, 0.012], [0.05, 0.034]], { a, b: y, c, seg: 7, sh: 1.2 }); k.rod('dark', [[a, y, c], [a, y + 0.1, c]], 0.0025, { n: 3, sh: 3 }); };
    k.rod('dark', [[-1.23, 1.92, -0.12], [0, 1.88, -0.12], [1.23, 1.92, -0.12]], 0.005, { n: 3, sh: 3 }); for (let i = 0; i < 9; i++) if (dice(i, 9, s) > 0.1) bag(-1.06 + i * 0.265, 1.78 + 0.02 * dice(i, s), -0.12, i + s); for (let i = 0; i < 4; i++) bag(-0.95 + i * 0.26, Y + 0.3, -0.36, i + 30);
  },
  // Pinwheels, stuck into a board, in rows. fest.js turns some of them.
  pinwheels(k, s) { k.at(0, 1.2, -0.62, 0, -0.16).block('straw', 0, 0, -0.03, 2.1, 0.92, 0.05, { r: 0.012, sh: 0.8 }); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) if (!((i + j * 9) % 4 === 1)) wheel(k.at(-0.92 + i * 0.23, 0.92 + j * 0.3, -0.53 - (0.92 + j * 0.3 - 1.2) * 0.16, 0, -0.1, dice(i, j, s) * PI), (i + j) % 3); },
  // Bells made of glass, with a strip of paper under each of them.
  windbells(k, s) { for (const [y, c] of [[1.96, -0.16], [1.9, -0.5]]) { k.rod('straw', [[-1.23, y, c], [1.23, y, c]], 0.016, { n: 6, sh: 1.1 }); for (let i = 0; i < 9; i++) if (c < -0.3 || i % 3 !== 1) bell(k.at(-1.04 + i * 0.26, y - 0.07 - 0.05 * dice(i, c * 10, s), c, dice(i, s) * PI), i); } for (let i = 0; i < 6; i++) box3(k, -0.9 + i * 0.36, Y, -0.36, 0.1 * dice(i, 2), 0.95); },
  // Ice, a machine with a wheel to shave it, cups, and what's poured over it.
  ice(k, s) {
    k.block('iron', -0.55, Y + 0.02, -0.36, 0.42, 0.04, 0.36, { r: 0.008, sh: 2 }); k.block('iron', -0.55, Y + 0.33, -0.5, 0.08, 0.62, 0.09, { r: 0.02, sh: 1.8 }); k.lathe('iron', [[0.4, 0.15], [0.44, 0.155], [0.46, 0.13]], { a: -0.55, b: Y, c: -0.36, seg: 16, sh: 2 }); k.block('ice', -0.55, Y + 0.54, -0.36, 0.19, 0.16, 0.19, { r: 0.015, sh: 1.35 }); k.lathe('iron', [[0.63, 0.05], [0.66, 0.11], [0.68, 0.02], [0.8, 0.018]], { a: -0.55, b: Y, c: -0.36, seg: 12, sh: 2 });
    { const q = k.at(-0.3, Y + 0.7, -0.5, PI / 2); q.lathe('iron', [[-0.012, 0.17], [0.012, 0.17], [0.012, 0.15], [-0.012, 0.15]], { axis: 'z', seg: 20, sh: 2 }); for (let i = 0; i < 4; i++) q.rod('iron', [[0, 0, 0], [0.16 * Math.cos(i * PI / 2), 0.16 * Math.sin(i * PI / 2), 0]], 0.009, { n: 5, sh: 2 }); q.rod('wood', [[0.15, 0, 0], [0.15, 0, 0.1]], 0.014, { n: 6, sh: 1.2 }); }
    k.hull('snow', (u, v) => { const t = u * TAU; const r = 0.075 * v; return [-0.55 + r * Math.cos(t), Y + 0.13 - 0.075 * v * v, -0.36 + r * Math.sin(t)]; }, 12, 4, { round: true, out: [0, 1, 0], sh: 1.1 }); k.lathe('paper', [[0.04, 0.045], [0.095, 0.068]], { a: -0.55, b: Y, c: -0.36, seg: 13, sh: 1 });
    for (let i = 0; i < 6; i++) { const a = 0.05 + i * 0.15; k.lathe('glaze', [[0, 0.043, 0.4], [0.16, 0.043, 0.5], [0.2, 0.018, 0.6], [0.25, 0.015, 0.7]], { a, b: Y, c: -0.5, seg: 10, sh: [0.35, 0.9, 0.55, 0.75, 0.25, 0.6][i] }); k.lathe('white', [[0.25, 0.017], [0.27, 0.014], [0.31, 0.005]], { a, b: Y, c: -0.5, seg: 7, sh: 0.8 }); } for (let i = 0; i < 3; i++) { const a = 0.12 + i * 0.27; for (let j = 0; j < 5 - i; j++) k.lathe('paper', [[j * 0.014, 0.046], [0.06 + j * 0.014, 0.068]], { a, b: Y, c: -0.22, seg: 11, sh: 1.05 }); }
  },
};
export const KINDS = ['noodles', 'balls', 'skewers', 'corn', 'apples', 'drinks', 'floss', 'pinwheels', 'windbells', 'ice']; export const HOT = { noodles: [-0.36, 1.1], balls: [-0.3, 1.02], skewers: [-0.15, 1.05], corn: [-0.15, 1.05] };
// Four vanes, each of them folded over to the middle.
export const wheel = (k, n = 0) => { for (let i = 0; i < 4; i++) { const q = k.at(0, 0, 0, 0, 0, i * PI / 2); const s = [1.15, 0.5, 0.85][n] * (i % 2 ? 0.7 : 1.1); q.face('paper', [[0, 0, 0.004], [0.095, 0, 0.002], [0.095, 0.05, 0.012], [0.03, 0.045, 0.03]], [0, 0, 1], [s * 0.7, s, s, s * 1.1]); q.face('paper', [[0, 0, 0.004], [0.03, 0.045, 0.03], [0, 0.095, 0.004]], [0, 0, 1], [s * 0.5, s * 0.7, s * 0.5]); } k.lathe('white', [[0.02, 0.009], [0.028, 0.006], [0.03, 0.0004]], { axis: 'z', seg: 6, sh: 1 }); };
export const bell = (k, i = 0) => { k.lathe('ice', [[-0.045, 0.034], [-0.02, 0.043], [0.005, 0.036], [0.02, 0.018], [0.024, 0.0004]], { seg: 9, sh: 1.35 }); k.lathe('dark', [[-0.03, 0.0425], [-0.022, 0.0445], [-0.014, 0.0425]], { seg: 9, sh: 3 }); k.rod('dark', [[0, 0.09, 0], [0, 0.02, 0]], 0.002, { n: 3, sh: 3 }); k.rod('dark', [[0, 0, 0], [0, -0.1, 0]], 0.0018, { n: 3, sh: 3 }); k.two(() => k.at(0, -0.17, 0, 0.3).face('paper', [[-0.018, -0.085, 0], [0.018, -0.085, 0], [0.018, 0.085, 0], [-0.018, 0.085, 0]], [0, 0, 1], i % 2 ? 1.2 : 0.75)); };
// A stall with nothing on its table yet, or with everything on it. o.game: it's one of those with something to win, so there's no food on it.
export function stall(F, kind, { a, c, ry, tone = 0, seed = 1 }) {
  const o = { a, c, ry }; const s = seed % 3; piece(F, `fest frame ${tone}`, frame(tone), o); if (kind !== 'scoop') piece(F, `fest table ${tone} ${seed % 5}`, table(tone, seed % 5), o); if (DO[kind]) piece(F, `fest ${kind} ${s}`, (k) => DO[kind](k, s + 1), o);
  if (kind === 'rings' || kind === 'cork') piece(F, `fest shelf ${kind}`, shelf(kind), o); if (kind === 'scoop') piece(F, 'fest tub', tub, o);
  // Boxes, behind the table.
  piece(F, `fest back ${s}`, (k) => { k.at(0.85, 0, -1.2, 0.3 * s).block('card', 0, 0.16, 0, 0.42, 0.32, 0.3, { r: 0.006, sh: 0.9 }); }, o);
}
// ───────────────────────── the games ─────────────────────────
const shelf = (kind) => (k) => {
  if (kind === 'rings') { k.at(0, 0.74, -1.08, 0, 0.0).block('plank', 0, 0, 0, 2.2, 0.03, 0.42, { r: 0.004, sh: 1 }); k.sheet('cloth', (u, v) => [mix(-1.1, 1.1, u), mix(0.73, 0.06, v), -0.87 + 0.012 * Math.sin(u * 47)], 26, 2, { sh: (u) => 0.6 + 0.12 * Math.sin(u * 47) }); }
  else for (const y of [1.02, 1.42]) { k.block('plank', 0, y - 0.014, -1.24, 2.3, 0.028, 0.3, { r: 0.004, sh: 1 }); for (const a of [-1.05, 1.05]) k.rod('iron', [[a, y - 0.03, -1.12], [a, y - 0.2, -1.38]], 0.008, { n: 4, sh: 2 }); }
};
export const TUB = { y: 0.8, r: 0.62, c: -0.66 };
const tub = (k) => {
  const { r, c, y } = TUB; k.lathe('enamel', [[y - 0.32, r - 0.1], [y - 0.31, r - 0.06], [y + 0.04, r], [y + 0.08, r + 0.022], [y + 0.086, r + 0.012], [y + 0.08, r - 0.004], [y + 0.04, r - 0.014], [y - 0.02, r - 0.02]], { c, seg: 34, sh: 1.05 }); k.lathe('glaze', [[y - 0.004, r - 0.018, 0.16], [y - 0.003, r * 0.72, 0.3], [y - 0.001, r * 0.35, 0.24], [y, 0.0004, 0.34]], { c, seg: 34, sh: 1 });
  for (const e of [-1, 1]) for (const f of [-1, 1]) k.box('wood', e * 0.4, 0.235, c + f * 0.4, 0.07, 0.47, 0.07, { sh: 1 }); k.block('plank', 0, 0.465, c, 0.95, 0.03, 0.95, { r: 0.004, sh: 0.8 });
};
const own = (f) => { const m = mesh(); f(m); return m; };
export const ring = (G) => G.mesh(own((m) => { for (let i = 0; i < 1; i++) m.loft('rope', Array.from({ length: 17 }, (_, q) => { const t = q / 16 * TAU; return Array.from({ length: 6 }, (_2, j) => { const g = j / 6 * TAU; const R = 0.088 + 0.011 * Math.cos(g); return [R * Math.cos(t), 0.011 * Math.sin(g), R * Math.sin(t)]; }); }), { sh: Array.from({ length: 17 }, (_, q) => (q % 2 ? 1.5 : 1.1)) }); }));
export const gun = (G) => G.mesh(own((m) => { const k = kit(m); k.rod('iron', [[0, 0.02, -0.52], [0, 0.02, 0.02]], 0.0135, { n: 8, sh: 2.4 }); k.lathe('iron', [[-0.53, 0.0175], [-0.5, 0.0175]], { axis: 'z', b: 0.02, seg: 9, sh: 3 }); k.block('varnish', 0, -0.004, -0.13, 0.036, 0.036, 0.36, { r: 0.012, sh: 1.6 }); k.block('iron', 0, 0.012, 0.06, 0.034, 0.05, 0.13, { r: 0.008, sh: 2.2 }); k.strap('varnish', [[0, 0.0, 0.1], [0, -0.04, 0.22], [0, -0.075, 0.42]], 0.036, 0.075, { sh: 1.6 }); k.rod('iron', [[0.018, 0.03, 0.07], [0.055, 0.045, 0.085]], 0.006, { n: 5, sh: 3 }); k.box('iron', 0, 0.04, -0.5, 0.004, 0.012, 0.012, { sh: 3 }); k.rod('iron', [[0, -0.02, 0.04], [0, -0.05, 0.06], [0, -0.045, 0.1]], 0.004, { n: 4, sh: 3 }); }));
export const corkOf = (G) => G.mesh(own((m) => { kit(m).lathe('straw', [[-0.016, 0.0004], [-0.016, 0.012], [0.016, 0.015], [0.016, 0.0004]], { seg: 8, sh: 1.4 }); }));
// A round hoop with paper across it, and a handle.
export const scoop = (G, torn) => G.mesh(own((m) => { const k = kit(m); k.lathe('white', [[-0.006, 0.076], [0.006, 0.08], [0.007, 0.072]], { seg: 18, sh: 1.2 }); k.rod('white', [[0, 0, 0.076], [0, 0.03, 0.27]], 0.008, { n: 6, sh: 1.2 }); const n = 18; for (let i = 0; i < n; i++) { if (torn && i > 2 && i < 12) continue; const [t0, t1] = [i / n * TAU, (i + 1) / n * TAU]; k.two(() => k.face('paper', [[0, 0, 0], [0.074 * Math.cos(t0), 0, 0.074 * Math.sin(t0)], [0.074 * Math.cos(t1), 0, 0.074 * Math.sin(t1)]], [0, 1, 0], 0.95)); } }));
export const ball = (G, n) => G.mesh(own((m) => { const s = [1.2, 0.5, 0.85, 0.32][n % 4]; const k = kit(m); k.lathe('enamel', Array.from({ length: 8 }, (_, i) => { const p = i / 7 * PI; return [-0.036 * Math.cos(p), Math.max(0.0004, 0.036 * Math.sin(p)), s * (i === 3 || i === 4 ? 1.35 : 1)]; }), { seg: 11, sh: 1 }); }));
// Things of hers. hand: how she carries it. up: how high its middle is when it's standing on something. wide: how much of it there is to hit.
export function prize(G, id) {
  const one = (f) => [G.mesh(own(f))];
  if (id === 'clock') { const C = clockFace(G, mesh, 0, 0.087, 0, 0, { r: 0.068 }); C.set(2, 14); return { items: C.items, wide: 0.1, tall: 0.18, hand: { at: [0.24, -0.3, -0.6], ry: -0.35, rx: 0.15, k: 1 } }; }
  if (id === 'pillow') return { items: one((m) => pillow(m, 0, 0, 0, 0, { w: 0.5, d: 0.32 })), wide: 0.24, tall: 0.12, hand: { at: [0.22, -0.4, -0.78], ry: 0.4, rx: 0.5, k: 0.9 } };
  if (id === 'boot') return { items: one((m) => boot(m, 0, 0, 0, 0.5, { side: 1 })), wide: 0.12, tall: 0.3, hand: { at: [0.27, -0.46, -0.72], ry: 0.6, rx: 0.2, k: 0.9 } };
  if (id === 'bowl') return { items: one((m) => I.bowlOf(m, P0)), wide: 0.1, tall: 0.05, hand: { at: [0.22, -0.25, -0.5], ry: 0.3, rx: 0.5, k: 1.2 } };
  return { items: one(rosary), wide: 0.1, tall: 0.03, hand: { at: [0.21, -0.24, -0.5], ry: 0.6, rx: 0.8, k: 1.35 } };
}
// The same beads as the ones on her wall (given.js).
function rosary(m) {
  const n = 34; const line = (t) => { const a = t * TAU; const r = 0.052 * (1 + 0.16 * Math.sin(a * 2 + 0.7) + 0.05 * Math.sin(a * 3)); return [r * Math.cos(a) * 1.18, 0.0056, r * Math.sin(a)]; };
  for (let i = 0; i < n; i++) { const [a, b, c] = line(i / n); const r = i ? 0.0051 : 0.0078; turned(m, 'varnish', P0, [[-r, r * 0.3], [-r * 0.6, r * 0.82], [0, r], [r * 0.6, r * 0.82], [r, r * 0.3]], { a, b: b + r - 0.0051, c, seg: 7, sh: 2 + 0.5 * dice(i, 3), caps: '01' }); }
  const [x, , z] = line(0); for (let i = 0; i < 9; i++) { const s = (i - 4) / 4; tubeOf(m, 'rope', P0, [[x + 0.012, 0.006, z + s * 0.002], [x + 0.038, 0.004 + 0.002 * dice(i, 1), z + s * 0.007], [x + 0.058, 0.002, z + s * 0.012 + 0.003 * dice(i, 2)]], 0.0011, { n: 3, sh: 0.8 }); }
}

// ───────────────────────── around it ─────────────────────────
// Half of a gate: a frame with a plank across it, and bamboo in between, tied on. It turns around its own edge.
export const gateLeaf = (w, h) => (k) => { for (const a of [0.045, w - 0.045]) k.block('plank', a, h / 2 + 0.03, 0, 0.09, h - 0.06, 0.07, { r: 0.008, sh: 0.95 }); for (const y of [0.16, h * 0.52, h - 0.1]) k.block('plank', w / 2, y, 0.0, w - 0.1, 0.09, 0.06, { r: 0.006, sh: 1 }); for (let i = 0; i < 9; i++) { const a = 0.14 + i * (w - 0.28) / 8; k.rod('straw', [[a, 0.07, 0.035], [a, h + 0.05 + 0.04 * dice(i, 3), 0.035]], 0.019, { n: 6, sh: 0.9 + 0.3 * dice(i, 5) }); for (const y of [0.16, h * 0.52, h - 0.1]) k.lathe('rope', [[-0.012, 0.024], [0.012, 0.024]], { a, b: y + 0.05, c: 0.035, seg: 6, sh: 1 }); } };
export const gatePost = (h) => (k) => { k.lathe('plank', [[0, 0.1, 0.6], [0.3, 0.095, 0.95], [h, 0.085, 1], [h + 0.02, 0.06, 1], [h + 0.022, 0.0004, 1]], { seg: 10, sh: 0.95, wob: 0.04 }); };
export const gateBeam = (w) => (k) => { k.block('plank', 0, 0, 0, w, 0.17, 0.15, { r: 0.012, sh: 0.95 }); k.block('plank', 0, 0.12, 0, w + 0.35, 0.06, 0.26, { r: 0.008, sh: 0.85 }); };
// The bottom of a cedar: strips of bark, and it's wider where it comes out of the ground.
export const trunk = (h, r, s) => (k) => k.hull('wood', (u, v) => { const t = u * TAU; const y = v * v * h; const q = r * (1 + 0.55 * Math.exp(-y / 0.35) - 0.03 * y) * (1 + 0.09 * Math.sin(t * 7 + s + y * 0.8) + 0.05 * Math.sin(t * 13 + s * 2)); return [q * Math.cos(t), y - 0.03, q * Math.sin(t)]; }, 11, 4, { round: true, sh: (u, v) => (0.42 + 0.3 * dice(Math.round(u * 11) % 11, 1, s)) * (1 - 0.35 * v) });
// Along a line on the ground, and it's black: what's behind it can't be seen, and neither can it.
export const crown = (m, [x0, z0], [x1, z1], h, s = 1, step = 0.45) => { const l = Math.hypot(x1 - x0, z1 - z0); const n = Math.max(1, Math.round(l / step)); const at = (i) => { const t = i / n; const q = 0.72 + 0.28 * Math.abs(Math.sin(i * 0.37 * step / 0.45 + s) * Math.sin(i * 0.11 + s * 2)) - (i % 2) * 0.05; return [mix(x0, x1, t), h * q, mix(z0, z1, t)]; }; for (let i = 0; i < n; i++) { const [a, b] = [at(i), at(i + 1)]; for (const f of [0, 1]) { const q = [[a[0], -0.4, a[2]], [b[0], -0.4, b[2]], b, a]; if (f) q.reverse(); m.quad('black', ...q); } } };
// A short fence of bamboo along the path past the stalls.
export const rail = (l) => (k) => { for (const a of [0, l / 2]) k.rod('straw', [[a, 0, 0], [a, 0.52, 0]], 0.022, { n: 6, sh: 0.9 }); for (const y of [0.2, 0.42]) k.rod('straw', [[0, y, 0.02], [l, y, 0.02]], 0.015, { n: 5, sh: 0.95 }); for (const a of [0, l / 2]) for (const y of [0.2, 0.42]) k.lathe('rope', [[-0.014, 0.028], [0.014, 0.028]], { a, b: y, c: 0.008, seg: 6, sh: 0.9 }); };
// What a lantern stands on, or hangs from, next to the path.
export const lampPole = (k) => { k.rod('straw', [[0, 0, 0], [0, 2.3, 0]], 0.024, { n: 6, sh: 0.9 }); k.rod('straw', [[-0.05, 2.2, 0], [0.42, 2.26, 0]], 0.014, { n: 5, sh: 0.95 }); k.lathe('rope', [[-0.03, 0.03], [0.03, 0.03]], { b: 2.21, seg: 6, sh: 0.9 }); };

// ───────────────────────── the mountain ─────────────────────────
// It's only lanterns. Each of them's two triangles, and they're smaller the higher up they are. They're all in directions from where she's standing: g is how far to the side (toward +z), and e is how high up, both in radians. It's toward -x.
// Its top's off to one side, and there's a shoulder on the other.
const TOP = (g) => Math.max(0.6 * Math.exp(-(((g - 0.13) / 0.5) ** 2)), 0.37 * Math.exp(-(((g + 0.42) / 0.36) ** 2)), 0.21 * Math.exp(-(((g - 0.8) / 0.3) ** 2))) + 0.02 + 0.014 * Math.sin(g * 15) + 0.007 * Math.sin(g * 43 + 1);
export function mountain(G, seed = 1) {
  const m = mesh(); const r = small(seed * 7 + 3); let n = 0; const seen = new Set();
  const put = (g, e) => { const top = TOP(g); if (e > top || e < 0.002) return; const k = e / 0.6; const cell = mix(150, 230, clamp(k, 0, 1)); const key = Math.round(g * cell) * 4096 + Math.round(e * cell); if (seen.has(key)) return; seen.add(key); const d = 83; const s = mix(0.0072, 0.0042, Math.sqrt(clamp(k, 0, 1))) * d * mix(0.88, 1.12, r()); const [cx, cy, cz] = [-Math.cos(e) * Math.cos(g) * d, 1.5 + Math.sin(e) * d, Math.cos(e) * Math.sin(g) * d]; const [ax, az] = [-Math.sin(g), -Math.cos(g)]; const sh = 2 + mix(1.8, 1.1, clamp(k, 0, 1)) * mix(0.5, 1.1, r()); m.quad('glow', [cx - ax * s * 0.46, cy - s * 0.5, cz - az * s * 0.42], [cx + ax * s * 0.46, cy - s * 0.5, cz + az * s * 0.42], [cx + ax * s * 0.46, cy + s * 0.5, cz + az * s * 0.42], [cx - ax * s * 0.46, cy + s * 0.5, cz - az * s * 0.42], { sh }); n += 1; };
  // A path is a list of corners, and there's a lantern every so often on both sides of it. They're closer together where it's further away.
  const path = (pts, gap = 0.0125, two = true) => { let left = 0; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; const l = Math.hypot(b[0] - a[0], (b[1] - a[1]) * 1.4); let t = left; for (; t < l; ) { const q = t / l; const [g, e] = [mix(a[0], b[0], q), mix(a[1], b[1], q) + 0.0025 * Math.sin(q * 9 + i)]; const f = 1 - 0.62 * clamp(e / 0.6, 0, 1); put(g, e); if (two) put(g + 0.003 * f, e - 0.0105 * f); t += gap * f; } left = t - l; } };
  // How far it is from the middle to the edge of the mountain, at that height: s is the side.
  const mid = (e) => 0.13 * clamp((e - 0.12) / 0.4, 0, 1); const edge = (e, s) => { let g = mid(e); while (Math.abs(g) < 0.9 && TOP(g) > e + 0.012) g += s * 0.01; return g; };
  // The road. It goes straight up to the bottom of it, and then all the way across to one side, and back to the other, and it's shorter each time.
  const road = (e0, share, steps, first) => { const pts = [[0, e0]]; let [e, s] = [e0, first]; for (let i = 0; i < steps; i++) { const up = 0.07 * (1 - 0.86 * (e / 0.75)) * mix(0.75, 1.25, r()); const g = mix(mid(e + up), edge(e + up, s), share * mix(0.62, 1, r())); if (e + up > TOP(mid(e + up))) break; const q = pts[pts.length - 1]; for (let k = 1; k <= 6; k++) { const t = k / 6; pts.push([mix(q[0], g, t), e + up * (0.35 * t + 0.65 * t * t * t) + 0.006 * Math.sin(t * 7 + i * 2)]); } e += up; s = -s; } return pts; };
  const side = r() < 0.5 ? 1 : -1; path([[0, 0.003], [0, 0.03]], 0.008); path(road(0.03, 0.88, 22, side), 0.0098);
  // Small ones that leave it and end somewhere, and single lanterns a long way from any of them.
  for (let i = 0; i < 9; i++) { const g = mix(-0.8, 0.8, (i + r()) / 9); let e = TOP(g) * mix(0.15, 0.5, r()); const pts = [[g, e]]; let q = g; for (let k = 0; k < 9; k++) { q += (r() - 0.5) * 0.05; e += 0.012 + 0.012 * r(); pts.push([q, e]); } path(pts, 0.0125, false); }
  for (let i = 0; i < 90; i++) { const g = mix(-0.9, 0.9, r()); put(g, TOP(g) * r()); }
  const it = G.mesh(m, { cast: false, lone: true }); it.lamps = n; return it;
}

// ───────────────────────── steam ─────────────────────────
// Strands of it that go up, turn, and thin out. One comes when another's gone.
export function puffs(G, spots) {
  const strand = (n) => { const m = mesh(); const at = (t) => [0.05 * Math.sin(t * 7 + n * 2) * (0.3 + t), 0.52 * t, 0.045 * Math.cos(t * 6 + n) * (0.3 + t)]; const w = (t) => 0.004 + 0.021 * Math.sin(Math.min(1, t * 1.15) * PI) ** 1.2; for (let i = 0; i < 13; i++) { const [a, b] = [i / 13, (i + 1) / 13]; const [p, q] = [at(a), at(b)]; const [u, v] = [w(a), w(b)]; for (const s of [1, -1]) { const l = [[p[0] - s * u, p[1], p[2]], [p[0] + s * u, p[1], p[2]], [q[0] + s * v, q[1], q[2]], [q[0] - s * v, q[1], q[2]]]; m.quad('white', ...l, { sh: 2.85 }); } } return G.mesh(m, { cast: false, lone: true }); };
  const L = [0, 1, 2].map(strand); const items = []; const list = spots.map(([x, y, z], q) => ({ x, y, z, q, its: L.map((it) => { const o = { ...it }; items.push(o); return o; }) }));
  return { items, step(cam, t, calm) { for (const s of list) { const near = Math.hypot(cam.x - s.x, cam.z - s.z) < 9; const ry = Math.atan2(cam.x - s.x, cam.z - s.z); s.its.forEach((it, i) => { const k = (t / 4.2 + i / 3 + s.q * 0.37) % 1; it.on = near; it.gone = 1 - 0.93 * Math.min(1, k * 4) * Math.min(1, (1 - k) * 1.7); it.m = mat4.at(s.x + (i - 1) * 0.16 * Math.cos(ry), s.y - 0.02 + k * 0.32, s.z - (i - 1) * 0.16 * Math.sin(ry), ry + (calm ? 0 : 0.35 * Math.sin(t * 0.7 + i * 2)), 0, 0, 0.8 + 0.35 * k); }); } } };
}
export { make, mix, clamp, ease };
