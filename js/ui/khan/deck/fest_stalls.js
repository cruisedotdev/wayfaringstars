// The stalls at the festival and what's on them (Agnes Khan's horror; docs/khan/HORROR18.md). fest_kit.js has everything else that stands there, and fest.js puts it together.
//
//   stall(F, kind, o)      one stall. Its front's at c = 0 and it faces +c, 2.6 m wide and 1.5 m deep. o: { a, c, ry, tone, seed }
//   goods(F, kind, o)      only what's on it, since on some of them it's something else later on (MINE)
//   FOOD                   what's sold at the ones where there's nothing to win        HOT      where it's steaming
//   masks, MASKS           what faces they've got, and where they hang        fishOf, POOL     goldfish
//   thing(G, id)           → { items, wide, tall, hand, hang }                         all of what's hers
//   puffs(G, spots)        steam over the food → { items, step(cam, t, calm) }
import { mat4 } from '../gl.js';
import { level } from '../light.js';
import { mesh } from '../places.js';
import { piece, kit } from '../curb.js';
import { put } from '../outdoor.js';
import { dice, noise, turned, tubeOf } from '../shape.js';
import { boot, pillow, clockFace } from '../models.js';
import { mix, clamp, ease, gateLeaf, drape, beerCrate } from './fest_kit.js';
import * as I from '../indoors.js';

const PI = Math.PI; const TAU = PI * 2; export const P0 = (a, b, c) => [a, b, c];

// ───────────────────────── a stall ─────────────────────────
// Cloth in stripes, over a frame of pipes: [from, to] along a, and f(a, t) → [y, c] for how it hangs.
const striped = (k, a0, a1, n, rows, f, light, dark) => { for (let i = 0; i < n; i++) { const [p, q] = [mix(a0, a1, i / n), mix(a0, a1, (i + 1) / n)]; const s = i % 2 ? dark : light; k.sheet('cloth', (u, v) => { const a = mix(p, q, u); const [y, c] = f(a, v); return [a, y, c]; }, 1, rows, { sh: s }); } };
const frame = (tone) => (k) => {
  const [w, d] = [1.25, 1.45]; const light = tone === 2 ? 0.95 : 1.15; const dark = [0.3, 0.42, 0.95, 0.2][tone];
  for (const e of [-1, 1]) for (const [c, h] of [[0, 2.32], [-d, 1.98]]) { k.rod('gray', [[e * w, 0.02, c], [e * w, h, c]], 0.017, { n: 6, sh: 1.5 }); k.lathe('dark', [[0, 0.034], [0.05, 0.018]], { a: e * w, c, seg: 6, sh: 3 }); }
  for (const e of [-1, 1]) k.rod('gray', [[e * w, 1.98, -d], [e * w, 2.32, 0], [e * w, 2.4, 0.34]], 0.014, { n: 5, sh: 1.5 }); for (const [y, c] of [[1.98, -d], [2.32, 0], [2.4, 0.34]]) k.rod('gray', [[-w - 0.02, y, c], [w + 0.02, y, c]], 0.014, { n: 5, sh: 1.5 });
  // The roof hangs down a little in between the pipes, and it's got a hem all along the front with a wave cut into it.
  const wave = (a) => 0.013 * Math.sin(a * 9 + tone); striped(k, -1.36, 1.36, 13, level() ? 4 : 3, (a, v) => { const c = mix(-d - 0.06, 0.36, v); const y = c < 0 ? mix(1.99, 2.335, (c + d) / d) : mix(2.335, 2.415, c / 0.34); return [y - 0.05 * Math.sin(clamp((c + d) / d, 0, 1) * PI) * (1 - (a / 1.4) ** 2) + 0.004, c]; }, light, dark);
  for (let i = 0; i < 13; i++) { const [p, q] = [mix(-1.36, 1.36, i / 13), mix(-1.36, 1.36, (i + 1) / 13)]; k.sheet('cloth', (u, v) => { const a = mix(p, q, u); return [a, 2.418 - v * (0.2 + 0.055 * Math.sin(u * PI)), 0.365 + v * (0.012 + wave(a))]; }, level() ? 4 : 2, level() ? 2 : 1, { sh: i % 2 ? dark : light }); }
  // The back and the sides are one long cloth, tied to the pipes. It doesn't get all the way to the ground.
  const fold = (t, v) => 0.022 * Math.sin(t * 17 + tone * 2) * (0.35 + 0.65 * v); k.sheet('cloth', (u, v) => [mix(-w, w, u), mix(1.97, 0.12, v), -d - 0.02 + fold(u * 2.6, v)], 14, level() ? 5 : 2, { sh: (u, v) => 0.5 - 0.22 * v + 0.07 * Math.sin(u * 44) });
  for (const e of [-1, 1]) k.sheet('cloth', (u, v) => { const c = mix(-d, -0.05, u); return [e * (w + 0.012 + fold(u * 1.5 + 4, v)), mix(mix(1.98, 2.3, u), 0.14 + 0.05 * u, v), c]; }, level() ? 8 : 6, level() ? 5 : 2, { sh: (u, v) => 0.52 - 0.2 * v });
  // The bulb that hangs in the middle, and its cord.
  k.rod('dark', [[0, 2.21, -0.5], [0, 2.0, -0.5]], 0.005, { n: 3, sh: 3 }); k.lathe('dark', [[1.965, 0.017], [2.005, 0.017], [2.012, 0.008]], { c: -0.5, seg: 7, sh: 3 }); k.lathe('glow', [[1.885, 0.0004], [1.89, 0.016], [1.91, 0.031], [1.935, 0.033], [1.955, 0.02], [1.966, 0.014]], { c: -0.5, seg: 9, sh: 0.95 });
};
// What everything stands on: a table with a cloth down to the ground in front of it. The ones that she can play at have a word on the cloth, or marks that could be one, and the rest of them don't (seed: -1).
const table = (tone, seed) => (k) => {
  const [w, y] = [1.21, 0.86]; k.block('plank', 0, y - 0.016, -0.36, 2 * w, 0.032, 0.66, { r: 0.005, sh: 0.95 }); const sh = [1.05, 0.34, 0.9, 0.5][tone]; const pleat = (u) => 0.011 * Math.sin(u * 61 + seed) + 0.008 * Math.sin(u * 23);
  k.hull('cloth', (u, v) => [mix(-w - 0.01, w + 0.01, u), mix(y - 0.003, 0.035 + 0.012 * Math.sin(u * 31), v), -0.012 + pleat(u) * (0.25 + v)], 48, 3, { out: [0, 0, 1], sh: (u, v) => sh * (1 - 0.3 * v) * (0.86 + 9 * pleat(u) * (0.3 + 0.7 * v)) });
  const n = seed < 0 ? 0 : 3 + seed % 3; const big = 0.3; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.42; const q = k.at(a, 0.5, 0.034); const ink = sh > 0.6 ? 0.1 : 1.3; for (let j = 0; j < 5; j++) { const flat = dice(i, j, seed) < 0.6; const [w2, h2] = flat ? [big * mix(0.5, 0.95, dice(i, j, 2 + seed)), 0.026] : [0.026, big * mix(0.4, 0.9, dice(i, j, 3 + seed))]; q.box('cloth', (dice(i, j, 5 + seed) - 0.5) * (flat ? 0.05 : 0.22), (j - 2) * 0.062 * (flat ? 1 : 0.3), 0, w2, h2, 0.002, { sh: ink, skip: 'newtb' }); } }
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
    k.block('iron', -0.3, Y + 0.045, -0.34, 0.92, 0.09, 0.5, { r: 0.008, sh: 1 }); for (let i = 0; i < 9; i++) for (let j = level() ? 0 : 2; j < 5; j++) { const [a, c] = [-0.66 + i * 0.09, -0.52 + j * 0.09]; if (dice(i, j, s) < 0.14) { k.lathe('black', [[0, 0.032], [0.0005, 0.0004]], { a, b: Y + 0.091, c, seg: 8, sh: 1 }); continue; } k.lathe('leather', [[0, 0.036], [0.02, 0.032], [0.032, 0.019], [0.036, 0.0004]], { a, b: Y + 0.088, c, seg: level() ? 7 : 5, sh: 1.6 + 1.5 * dice(i, j, s + 1) }); }
    for (let i = 0; i < 4; i++) { const q = k.at(0.42 + (i % 2) * 0.32, Y, -0.2 - Math.floor(i / 2) * 0.24, 0.1 * (dice(i, s) - 0.5)); q.sheet('straw', (u, v) => { const t = v * 2 - 1; return [mix(-0.13, 0.13, u), 0.012 + 0.03 * t * t + 0.018 * Math.abs(u * 2 - 1) ** 3, t * 0.062]; }, 5, 4, { sh: 1.3 }); for (let j = 0; j < 6; j++) q.lathe('leather', [[-0.01, 0.024], [0.012, 0.031], [0.032, 0.022], [0.04, 0.0004]], { a: -0.07 + (j % 3) * 0.066, b: 0.026, c: j < 3 ? -0.028 : 0.03, seg: level() ? 7 : 5, sh: 1.7 + dice(j, i) }); }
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
    const ear = (q, n) => { q.hull('straw', (u, v) => { const t = u * TAU; const r = 0.029 * Math.sin(clamp(v * 1.12 + 0.14, 0, 1) * PI) ** 0.42; return [r * Math.cos(t), 0.028 + r * Math.sin(t), mix(-0.11, 0.1, v)]; }, level() ? 9 : 6, level() ? 8 : 5, { round: true, sh: (u, v) => 1.05 + 1.15 * dice(Math.round(u * 9) % 9, Math.round(v * 8), n) - 0.6 * ease((noise(u * 3, v * 2, n) - 0.55) * 6) }); q.rod('straw', [[0, 0.028, 0.095], [0, 0.028, 0.2]], 0.006, { n: 4, sh: 1.4 }); };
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
    for (let i = 0; i < (level() ? 17 : 9); i++) { const t = i * 2.4; const r = 0.09 * Math.sqrt(i + 0.6); const q = k.at(-0.12 + r * Math.cos(t), Y + 0.16, -0.38 + r * Math.sin(t), i, 0.2 * (dice(i, 1, s) - 0.5), 0.2 * (dice(i, 2, s) - 0.5)); q.lathe('glaze', [[-0.02, 0.029, 0.5], [0.05, 0.029, 0.6], [0.075, 0.018, 0.75], [0.09, 0.02, 0.8], [0.14, 0.017, 1.1]], { seg: 7, sh: 0.9 }); q.lathe('white', [[0.138, 0.0185], [0.156, 0.018], [0.158, 0.0004]], { seg: 6, sh: 0.8 }); }
    for (let i = 0; i < (level() ? 16 : 7); i++) k.at(-0.12 + 0.42 * Math.sqrt(dice(i, 1)) * Math.cos(i * 2.1), Y + 0.205, -0.38 + 0.42 * Math.sqrt(dice(i, 1)) * Math.sin(i * 2.1), i, 0.4, 0.3).block('ice', 0, 0, 0, 0.055, 0.045, 0.05, { r: 0.007, sh: 1.3 }); for (const [a, c] of [[0.7, -0.2], [0.82, -0.4], [0.95, -0.24]]) k.at(a, Y, c).lathe('glaze', [[0, 0.029, 0.5], [0.12, 0.029, 0.7], [0.145, 0.018, 0.75], [0.16, 0.02, 0.8], [0.2, 0.0165, 0.9], [0.212, 0.017, 1.1]], { seg: 9, sh: 0.9 });
  },
  // Sugar that's been spun, in bags that are blown up and tied. They hang from a line, and there's the machine.
  floss(k, s) {
    k.lathe('enamel', [[0, 0.2], [0.2, 0.22], [0.21, 0.36], [0.3, 0.39], [0.302, 0.375], [0.24, 0.34], [0.22, 0.09], [0.26, 0.07], [0.262, 0.0004]], { a: 0.62, b: Y, c: -0.36, seg: 20, sh: 1 }); const bag = (a, y, c, n) => { k.hull('poly', (u, v) => { const [t, p] = [u * TAU, v * PI]; const q = 1 + 0.13 * (noise(Math.cos(t) * 2 + 4, Math.sin(t) * 2 + v * 5, n) - 0.5); const r = 0.115 * Math.sin(p) ** 0.7 * q; return [a + r * Math.cos(t), y - 0.17 + 0.17 * Math.cos(p), c + r * 0.8 * Math.sin(t)]; }, level() ? 9 : 7, level() ? 6 : 4, { round: true, sh: (u, v) => 1.0 + 0.5 * dice(Math.round(u * 9) % 9, Math.round(v * 6), n) }); k.lathe('poly', [[-0.004, 0.006], [0.02, 0.012], [0.05, 0.034]], { a, b: y, c, seg: 7, sh: 1.2 }); k.rod('dark', [[a, y, c], [a, y + 0.1, c]], 0.0025, { n: 3, sh: 3 }); };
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
export const FOOD = ['noodles', 'balls', 'skewers', 'corn', 'apples', 'drinks', 'floss', 'pinwheels', 'windbells', 'ice']; export const HOT = { noodles: [-0.36, 1.1], balls: [-0.3, 1.02], skewers: [-0.15, 1.05], corn: [-0.15, 1.05] };
// Four vanes, each of them folded over to the middle.
export const wheel = (k, n = 0) => { for (let i = 0; i < 4; i++) { const q = k.at(0, 0, 0, 0, 0, i * PI / 2); const s = [1.15, 0.5, 0.85][n] * (i % 2 ? 0.7 : 1.1); q.face('paper', [[0, 0, 0.004], [0.095, 0, 0.002], [0.095, 0.05, 0.012], [0.03, 0.045, 0.03]], [0, 0, 1], [s * 0.7, s, s, s * 1.1]); q.face('paper', [[0, 0, 0.004], [0.03, 0.045, 0.03], [0, 0.095, 0.004]], [0, 0, 1], [s * 0.5, s * 0.7, s * 0.5]); } k.lathe('white', [[0.02, 0.009], [0.028, 0.006], [0.03, 0.0004]], { axis: 'z', seg: 6, sh: 1 }); };
export const bell = (k, i = 0) => { k.lathe('ice', [[-0.045, 0.034], [-0.02, 0.043], [0.005, 0.036], [0.02, 0.018], [0.024, 0.0004]], { seg: 9, sh: 1.35 }); k.lathe('dark', [[-0.03, 0.0425], [-0.022, 0.0445], [-0.014, 0.0425]], { seg: 9, sh: 3 }); k.rod('dark', [[0, 0.09, 0], [0, 0.02, 0]], 0.002, { n: 3, sh: 3 }); k.rod('dark', [[0, 0, 0], [0, -0.1, 0]], 0.0018, { n: 3, sh: 3 }); k.two(() => k.at(0, -0.17, 0, 0.3).face('paper', [[-0.018, -0.085, 0], [0.018, -0.085, 0], [0.018, 0.085, 0], [-0.018, 0.085, 0]], [0, 0, 1], i % 2 ? 1.2 : 0.75)); };
// What makes it somebody's: bulbs on a wire along the front, a cooler at the back, and somewhere to sit. n: which of those.
const extras = (n) => (k) => {
  const at = (t) => [mix(-1.3, 1.3, t), 2.3 - 0.13 * 4 * t * (1 - t), 0.3]; k.rod('dark', Array.from({ length: 9 }, (_, i) => at(i / 8)), 0.006, { n: 3, sh: 6 }); for (let i = 0; i < 7; i++) { const [a, y, c] = at((i + 0.5) / 7); k.lathe('dark', [[-0.045, 0.014], [0, 0.012]], { a, b: y, c, seg: 5, sh: 5 }); k.lathe('glow', [[-0.115, 0.0004], [-0.105, 0.02], [-0.08, 0.03], [-0.055, 0.02], [-0.045, 0.012]], { a, b: y, c, seg: 7, sh: 0.9 }); }
  // The feet are held down, or the wind would have it.
  for (const e of [-1, 1]) { k.at(e * 1.25, 0, -1.45).block('linen', 0, 0.06, 0, 0.34, 0.12, 0.2, { r: 0.05, sh: 0.7 }); k.block('festStone', e * 1.25, 0.05, 0.01, 0.22, 0.1, 0.2, { r: 0.015, sh: 0.9 }); }
  if (n % 3 === 0) { k.block('enamel', 0.8, 0.2, -1.12, 0.62, 0.36, 0.4, { r: 0.03, sh: 1.3 }); k.block('white', 0.8, 0.41, -1.12, 0.66, 0.07, 0.44, { r: 0.02, sh: 0.9 }); }
  k.at(0.15, 0, -1.05, 0.4 * n).lathe('enamel', [[0.44, 0.0004], [0.44, 0.16], [0.42, 0.17], [0.4, 0.15]].reverse(), { seg: 12, sh: 1 }); for (let i = 0; i < 4; i++) { const t = i / 4 * TAU + n; k.rod('gray', [[0.15 + 0.13 * Math.cos(t), 0.42, -1.05 + 0.13 * Math.sin(t)], [0.15 + 0.17 * Math.cos(t), 0, -1.05 + 0.17 * Math.sin(t)]], 0.01, { n: 4, sh: 1.6 }); }
};

// ───────────────────────── masks ─────────────────────────
// Paper, painted. 0 a fox, 1 a round woman, 2 a man blowing, 3 somebody off the television, 4 one with a long nose. There's nothing behind the eyes.
export const mask = (n) => (k) => {
  const fine = level() > 1; const W = [0.092, 0.1, 0.098, 0.09, 0.1][n]; const H = [0.128, 0.122, 0.12, 0.14, 0.125][n]; const wide = (v) => (n === 0 ? Math.sin(clamp(0.12 + 0.88 * (1 - v), 0, 1) * PI * 0.56) ** 0.75 * (v < 0.12 ? 0.9 : 1) : Math.sqrt(Math.max(0.02, 1 - Math.abs(v * 2 - 1) ** 2.4)));
  const S = (u, v) => { const x = u * 2 - 1; const w = W * wide(v); const nose = n === 0 ? 0.05 * Math.exp(-((x / 0.32) ** 2) - ((v - 0.68) / 0.2) ** 2) : n === 4 ? 0 : 0.014 * Math.exp(-((x / 0.18) ** 2) - ((v - 0.55) / 0.12) ** 2); const cheek = n === 1 ? 0.012 * Math.exp(-(((Math.abs(x) - 0.55) / 0.25) ** 2) - ((v - 0.62) / 0.16) ** 2) : 0; return [x * w, H * (1 - 2 * v), 0.052 * Math.sqrt(Math.max(0, 1 - x * x * 0.92)) * (0.55 + 0.45 * Math.sin(v * PI)) + nose + cheek]; };
  k.shell('white', (u, v) => S(1 - u, v), fine ? 14 : 8, fine ? 12 : 7, 0.004, { sh: n === 4 ? 0.42 : 1.35, inside: 'card', dim: 0.5 });
  const spot = (pts, sh = 1, mat = 'black') => k.two(() => k.face(mat, pts.map(([u, v]) => { const [a, y, c] = S(u, v); return [a, y, c + 0.0025]; }), [0, 0, 1], sh)); const eye = (e, cu, cv, w, h, tilt) => spot([[-1, 0], [-0.5, -1], [0.5, -1], [1, 0], [0.5, 1], [-0.5, 1]].map(([x, y]) => [0.5 + e * (cu + x * w), cv + y * h - tilt * x * h]));
  if (n === 0) { for (const e of [-1, 1]) { eye(e, 0.2, 0.42, 0.11, 0.025, 1.6); k.two(() => { const [a, y, c] = S(0.5 + e * 0.27, 0.1); k.face('white', [[a - 0.032, y - 0.012, c], [a + 0.032, y - 0.012, c - 0.008], [a + e * 0.014, y + 0.085, c - 0.02]], [0, 0, 1], 1.4); k.face('dark', [[a - 0.014, y - 0.002, c + 0.003], [a + 0.014, y - 0.002, c - 0.004], [a + e * 0.012, y + 0.055, c - 0.014]], [0, 0, 1], 6); }); for (let i = 0; i < 3; i++) spot([[0.5 + e * 0.24, 0.66 + i * 0.05], [0.5 + e * 0.44, 0.62 + i * 0.07], [0.5 + e * 0.44, 0.632 + i * 0.07], [0.5 + e * 0.24, 0.672 + i * 0.05]], 4, 'dark'); } spot([[0.42, 0.7], [0.58, 0.7], [0.5, 0.77]], 1); }
  else if (n === 3) { for (const e of [-1, 1]) spot([[0.5 + e * 0.05, 0.4], [0.5 + e * 0.2, 0.28], [0.5 + e * 0.42, 0.34], [0.5 + e * 0.4, 0.5], [0.5 + e * 0.2, 0.55], [0.5 + e * 0.06, 0.5]], 1); for (let i = 0; i < 3; i++) spot([[0.34, 0.68 + i * 0.06], [0.66, 0.68 + i * 0.06], [0.66, 0.7 + i * 0.06], [0.34, 0.7 + i * 0.06]], 3, 'dark'); k.at(0, H * 0.75, 0.05, 0, -0.3).block('dark', 0, 0.04, 0, 0.022, 0.11, 0.03, { r: 0.008, sh: 8 }); }
  else { for (const e of [-1, 1]) { eye(e, 0.2, 0.42, n === 2 ? 0.1 : 0.1, n === 2 ? 0.045 : 0.018, n === 1 ? -1.2 : 0.5); spot([[0.5 + e * 0.1, n === 1 ? 0.2 : 0.3], [0.5 + e * 0.32, n === 1 ? 0.18 : 0.24], [0.5 + e * 0.32, n === 1 ? 0.215 : 0.29], [0.5 + e * 0.1, n === 1 ? 0.235 : 0.34]], n === 4 ? 1 : 2, n === 4 ? 'white' : 'dark'); } if (n === 1) { spot([[0.43, 0.76], [0.5, 0.735], [0.57, 0.76], [0.5, 0.8]], 2, 'dark'); spot([[0.05, 0.12], [0.2, 0.03], [0.5, 0.005], [0.5, 0.1], [0.25, 0.16]], 2, 'dark'); spot([[0.95, 0.12], [0.8, 0.03], [0.5, 0.005], [0.5, 0.1], [0.75, 0.16]], 2, 'dark'); }
    if (n === 2) { k.rod('white', [[0.012, -0.055, 0.045], [0.026, -0.062, 0.072], [0.036, -0.064, 0.085]], 0.02, { n: 8, sh: 1.2 }); k.lathe('black', [[0, 0.013], [0.001, 0.0004]], { axis: 'z', a: 0.037, b: -0.064, c: 0.09, seg: 8 }); } if (n === 4) { k.rod('white', [[0, -0.005, 0.045], [0, 0.0, 0.12], [0, 0.008, 0.19]], 0.018, { n: 8, sh: 0.45 }); spot([[0.36, 0.76], [0.64, 0.76], [0.6, 0.8], [0.4, 0.8]], 1); } }
  k.rod('rope', [[-W * 0.94, 0.02, 0.006], [0, H + 0.03, -0.01], [W * 0.94, 0.02, 0.006]], 0.0028, { n: 3, sh: 1.6 });
};
// Where they hang, on a lattice at the back of the stall: [a, y, c, which one].
export const MASKS = Array.from({ length: 24 }, (_, i) => [-1.02 + (i % 8) * 0.291, 1.8 - Math.floor(i / 8) * 0.33, -0.84 + 0.035 * Math.floor(i / 8), (i * 3 + Math.floor(i / 8)) % 5]);
const lattice = (k0) => { const k = k0.at(0, 0, -0.34); for (let j = 0; j < 4; j++) k.rod('straw', [[-1.2, 1.97 - j * 0.33, -0.56 + 0.035 * j], [1.2, 1.97 - j * 0.33, -0.56 + 0.035 * j]], 0.012, { n: 5, sh: 1.5 }); for (let i = 0; i < 9; i++) { const a = -1.166 + i * 0.2915; k.rod('straw', [[a, 2.02, -0.57], [a, 0.88, -0.45]], 0.009, { n: 4, sh: 1.3 }); } for (const e of [-1, 1]) k.rod('wood', [[e * 1.2, 0, -0.35], [e * 1.2, 2.06, -0.57]], 0.02, { n: 5, sh: 1.5 }); for (const [x, y, , ] of MASKS) k.lathe('iron', [[0, 0.008], [0.03, 0.006], [0.031, 0.0004]], { axis: 'z', a: x, b: y + 0.165, c: -0.55, seg: 4, sh: 3 }); };

// ───────────────────────── goldfish ─────────────────────────
// A long blue tub on two boxes, and there's water in it. Where they swim is POOL, and fest.js has them.
export const POOL = { w: 1.02, d: 0.4, y: 0.6, c: -0.55 };
const pool = (k) => { const { w, d, y, c } = POOL; for (const a of [-0.7, 0.7]) put({ m: k.m, P: k.P }, 'fest crate', beerCrate, { a, c }); k.block('plank', 0, 0.305, c, 2.3, 0.04, 0.8, { r: 0.006, sh: 1 }); for (const [a, z, l, e] of [[0, d + 0.03, 2 * w + 0.12, 0], [0, -d - 0.03, 2 * w + 0.12, 0], [w + 0.03, 0, 2 * d, 1], [-w - 0.03, 0, 2 * d, 1]]) k.block('enamel', a, 0.49, c + z, e ? 0.06 : l, 0.32, e ? l : 0.06, { r: 0.02, sh: 1.2 }); k.face('enamel', [[-w, 0.36, c + d], [w, 0.36, c + d], [w, 0.36, c - d], [-w, 0.36, c - d]], [0, 1, 0], 0.5); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const [x0, x1, z0, z1] = [mix(-w, w, i / 8), mix(-w, w, (i + 1) / 8), mix(-d, d, j / 3), mix(-d, d, (j + 1) / 3)]; k.face('glaze', [[x0, y - 0.05, c + z1], [x1, y - 0.05, c + z1], [x1, y - 0.05, c + z0], [x0, y - 0.05, c + z0]], [0, 1, 0], 0.05 + 0.04 * dice(i, j)); }
  // Bags with one of them in each, tied to the pipe over it.
  for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; k.rod('rope', [[a, 2.31, 0], [a, 1.9, 0.02]], 0.004, { n: 3, sh: 1.6 }); k.lathe('poly', [[-0.17, 0.0004], [-0.165, 0.05], [-0.12, 0.075], [-0.05, 0.062], [-0.005, 0.012], [0.02, 0.03]], { a, b: 1.9, c: 0.02, seg: 9, sh: 0.75 }); fishBody(k.at(a, 1.79, 0.07, 0.9 + i)); } k.lathe('white', [[0, 0.06], [0.12, 0.075]], { a: 1.12, b: 0.65, c: -0.2, seg: 9, sh: 1 }); };
const fishBody = (k, s = 1) => { k.hull('leather', (u, v) => { const t = u * TAU; const r = 0.017 * s * Math.sin(clamp(v * 0.95 + 0.05, 0, 1) * PI) ** 0.7; return [r * 0.72 * Math.cos(t), r * Math.sin(t), (0.038 - 0.076 * v) * s]; }, 7, 5, { round: true, sh: 4.4 }); k.two(() => { for (const e of [-1, 1]) k.face('leather', [[0, 0, -0.03 * s], [e * 0.018 * s, 0.006 * s, -0.066 * s], [e * 0.004 * s, 0, -0.056 * s]], [0, 1, 0], 4); k.face('leather', [[0, 0.012 * s, 0.012 * s], [0, 0.027 * s, -0.004 * s], [0, 0.01 * s, -0.02 * s]], [1, 0, 0], 3.4); }); for (const e of [-1, 1]) k.box('black', e * 0.011 * s, 0.003 * s, 0.024 * s, 0.003, 0.006 * s, 0.006 * s); };
export const fishOf = (n) => (k) => { fishBody(k, 2 + 0.6 * dice(n, 3)); };

// ───────────────────────── what they sell later on ─────────────────────────
// All of it's hers, and there's a lot of it. The clocks aren't in here, because their hands are pieces of their own (fest.js, clocks).
export const CLOCKS = Array.from({ length: 13 }, (_, i) => [-0.95 + (i % 7) * 0.31 + (i > 6 ? 0.155 : 0), i > 6 ? 1.0 : 0.865, i > 6 ? -0.52 : -0.24]);
const MINE = {
  clocks(k) { k.block('plank', 0, 0.93, -0.55, 2.3, 0.13, 0.24, { r: 0.006, sh: 1.2 }); },
  pillows(k) { [[-0.78, 0, 0.1], [-0.76, 1, -0.06], [-0.8, 2, 0.05], [-0.12, 0, -0.05], [-0.1, 1, 0.12], [-0.13, 2, 0], [-0.08, 3, -0.1], [0.56, 0, 0.04], [0.58, 1, -0.08]].filter((_, i) => level() || [0, 3, 7].includes(i)).forEach(([a, j, ry]) => pillow(k.m, ...pack(k, a, 0.905 + j * 0.105, -0.36, ry), { w: 0.56, d: 0.36 })); },
  boots(k) { for (let i = 0; i < 9; i++) boot(k.m, ...pack(k, -1.0 + i * 0.245, 0.862, i % 2 ? -0.44 : -0.22, 0.12 * (dice(i) - 0.5)), { side: 1 }); },
  bowls(k) { for (let i = 0; i < 12; i++) { const n = 1 + Math.floor(3 * dice(i, 7)); const [x, z] = [-0.98 + (i % 6) * 0.39, -0.2 - 0.27 * Math.floor(i / 6)]; for (let j = 0; j < n; j++) if (j === n - 1 && level()) I.bowlOf(k.m, (a, b, c) => k.P(a + x, b + 0.862 + j * 0.022, c + z)); else k.lathe('glaze', [[0, 0.022, 0.5], [0.0055, 0.0265, 0.5], [0.014, 0.0472, 0.92], [0.0402, 0.0622, 1.08], [0.0415, 0.0612, 1.15], [0.034, 0.0546, 0.92], [0.013, 0.0412, 0.66], [0.006, 0.001, 0.62]], { a: x, b: 0.862 + j * 0.022, c: z, seg: 16, sh: 1 }); } }, // only the one on top's got a pattern
};
// models.js wants a place and an angle, and k knows where it's standing.
const pack = (k, a, b, c, ry) => { const [x, y, z] = k.P(a, b, c); const [o, f] = [k.P(0, 0, 0), k.P(0, 0, 1)]; return [x, y, z, ry + Math.atan2(f[0] - o[0], f[2] - o[2])]; };

// ───────────────────────── a stall, all of it ─────────────────────────
const DARK = ['rings', 'cork', 'masks', 'noodles', 'balls', 'skewers', 'corn'];
const shelf = (kind) => (k) => {
  if (kind === 'rings') { k.at(0, 0.74, -1.08, 0, 0).block('plank', 0, 0, 0, 2.3, 0.03, 0.62, { r: 0.004, sh: 1.2 }); k.sheet('cloth', (u, v) => [mix(-1.15, 1.15, u), mix(0.73, 0.06, v), -0.77 + 0.012 * Math.sin(u * 47)], 26, 2, { sh: (u) => 0.75 + 0.15 * Math.sin(u * 47) }); }
  else for (const y of [1.02, 1.42]) { k.block('plank', 0, y - 0.014, -1.24, 2.3, 0.028, 0.3, { r: 0.004, sh: 1.2 }); for (const a of [-1.05, 0, 1.05]) { k.rod('iron', [[a, y - 0.03, -1.12], [a, y - 0.2, -1.38]], 0.008, { n: 4, sh: 2.4 }); k.box('iron', a, y - 0.11, -1.385, 0.03, 0.2, 0.008, { sh: 2.4, skip: 'n' }); } }
};
export function goods(F, kind, o) { const s = o.seed % 3; const w = { a: o.a, c: o.c, ry: o.ry }; if (DO[kind]) piece(F, `fest ${kind} ${s}`, (k) => DO[kind](k, s + 1), w); if (MINE[kind]) piece(F, `fest mine ${kind}`, (k) => MINE[kind](k), w); }
export function stall(F, kind, { a, c, ry, tone = 0, seed = 1, bare = false }) {
  const o = { a, c, ry }; const rich = level();
  // Shut for the night, with the front let down, or there's no stall there at all, only a fence with some crates.
  if (kind === 'fence') { piece(F, 'fest wing', (k) => { gateLeaf(1.5, 1.9)(k.at(-1.5, 0, -0.5)); gateLeaf(1.5, 1.9)(k.at(0, 0, -0.5)); }, o); for (const [x, y, z, r] of [[-0.8, 0, -0.1, 0.1], [-0.79, 0.29, -0.11, 0.3], [-0.3, 0, -0.14, -0.1], [0.75, 0, -0.12, 0.06]].slice(0, rich ? 4 : 2)) { const [p, q] = [Math.cos(ry), Math.sin(ry)]; put(F, 'fest crate', beerCrate, { a: a + x * p + z * q, b: y, c: c - x * q + z * p, ry: ry + r }); } return; }
  piece(F, `fest frame ${tone}`, frame(tone), o); if (kind === 'closed') { piece(F, `fest down ${tone}`, (k) => { drape(k, 1.24, 0.12, 2.3, { n: 7, c: 0.02, fold: 0.03 }); }, o); return; }
  if (!['scoop', 'fish'].includes(kind)) { const word = kind === 'rings' || kind === 'cork' ? seed % 5 : -1; piece(F, `fest table ${tone} ${word}`, table(tone, word), o); } if (!bare) goods(F, kind, { ...o, seed }); if (kind === 'rings' || kind === 'cork') piece(F, `fest shelf ${kind}`, shelf(kind), o); if (kind === 'scoop') piece(F, 'fest tub', tub, o); if (kind === 'masks') piece(F, 'fest lattice', lattice, o); if (kind === 'fish') piece(F, 'fest pool', pool, o);
  // What's lit in there needs something dark behind it, or nobody could see it from the lane.
  if (DARK.includes(kind)) piece(F, 'fest dark', (k) => k.sheet('felt', (u, v) => [mix(-1.22, 1.22, u), mix(1.94, 0.13, v), -1.415 + 0.014 * Math.sin(u * 40)], 20, 2, { sh: 0.16 }), o); if (kind === 'rings') piece(F, 'fest fans', (k) => { for (let i = 0; i < 5; i++) { const q = k.at(-0.84 + i * 0.42, i % 2 ? 1.36 : 1.56, -1.37, 0, 0, 0.16 * (i - 2)); q.lathe('paper', [[0, 0.0004], [0.001, 0.125], [0.006, 0.128], [0.007, 0.0004]], { axis: 'z', seg: 18, sh: 1.5 }); q.rod('straw', [[0, -0.02, 0.012], [0, -0.27, 0.01]], 0.009, { n: 5, sh: 1.8 }); } }, o);
  piece(F, `fest back ${seed % 3}`, (k) => { k.at(0.35, 0, -1.25, 0.3 * (seed % 3)).block('card', 0, 0.16, 0, 0.42, 0.32, 0.3, { r: 0.006, sh: 0.9 }); }, o); if (rich) piece(F, `fest extras ${seed % 3}`, extras(seed % 3), o);
}

// ───────────────────────── the games ─────────────────────────
export const TUB = { y: 0.8, r: 0.62, c: -0.66 };
const tub = (k) => {
  const { r, c, y } = TUB; k.lathe('enamel', [[y - 0.32, r - 0.1], [y - 0.31, r - 0.06], [y + 0.04, r], [y + 0.08, r + 0.022], [y + 0.086, r + 0.012], [y + 0.08, r - 0.004], [y + 0.04, r - 0.014], [y - 0.02, r - 0.02]], { c, seg: 34, sh: 1.8 }); k.lathe('glaze', [[y - 0.004, r - 0.018, 0.07], [y - 0.003, r * 0.72, 0.13], [y - 0.001, r * 0.35, 0.09], [y, 0.0004, 0.14]], { c, seg: 34, sh: 1 });
  for (const e of [-1, 1]) for (const f of [-1, 1]) k.box('wood', e * 0.4, 0.235, c + f * 0.4, 0.07, 0.47, 0.07, { sh: 1 }); k.block('plank', 0, 0.465, c, 0.95, 0.03, 0.95, { r: 0.004, sh: 0.8 });
};
const own = (f) => { const m = mesh(); f(m); return m; };
export const ring = (G) => G.mesh(own((m) => { for (let i = 0; i < 1; i++) m.loft('rope', Array.from({ length: 17 }, (_, q) => { const t = q / 16 * TAU; return Array.from({ length: 6 }, (_2, j) => { const g = j / 6 * TAU; const R = 0.088 + 0.011 * Math.cos(g); return [R * Math.cos(t), 0.011 * Math.sin(g), R * Math.sin(t)]; }); }), { sh: Array.from({ length: 17 }, (_, q) => (q % 2 ? 1.5 : 1.1)) }); }));
export const gun = (G) => G.mesh(own((m) => { const k = kit(m); k.rod('iron', [[0, 0.02, -0.52], [0, 0.02, 0.02]], 0.0135, { n: 8, sh: 2.4 }); k.lathe('iron', [[-0.53, 0.0175], [-0.5, 0.0175]], { axis: 'z', b: 0.02, seg: 9, sh: 3 }); k.block('varnish', 0, -0.004, -0.13, 0.036, 0.036, 0.36, { r: 0.012, sh: 1.6 }); k.block('iron', 0, 0.012, 0.06, 0.034, 0.05, 0.13, { r: 0.008, sh: 2.2 }); k.strap('varnish', [[0, 0.0, 0.1], [0, -0.04, 0.22], [0, -0.075, 0.42]], 0.036, 0.075, { sh: 1.6 }); k.rod('iron', [[0.018, 0.03, 0.07], [0.055, 0.045, 0.085]], 0.006, { n: 5, sh: 3 }); k.box('iron', 0, 0.04, -0.5, 0.004, 0.012, 0.012, { sh: 3 }); k.rod('iron', [[0, -0.02, 0.04], [0, -0.05, 0.06], [0, -0.045, 0.1]], 0.004, { n: 4, sh: 3 }); }));
export const corkOf = (G) => G.mesh(own((m) => { kit(m).lathe('straw', [[-0.016, 0.0004], [-0.016, 0.012], [0.016, 0.015], [0.016, 0.0004]], { seg: 8, sh: 1.4 }); }));
// A round hoop with paper across it, and a handle.
export const scoop = (G, torn) => G.mesh(own((m) => { const k = kit(m); k.lathe('white', [[-0.006, 0.076], [0.006, 0.08], [0.007, 0.072]], { seg: 18, sh: 1.2 }); k.rod('white', [[0, 0, 0.076], [0, 0.03, 0.27]], 0.008, { n: 6, sh: 1.2 }); const n = 18; for (let i = 0; i < n; i++) { if (torn && i > 2 && i < 12) continue; const [t0, t1] = [i / n * TAU, (i + 1) / n * TAU]; k.two(() => k.face('paper', [[0, 0, 0], [0.074 * Math.cos(t0), 0, 0.074 * Math.sin(t0)], [0.074 * Math.cos(t1), 0, 0.074 * Math.sin(t1)]], [0, 1, 0], 0.95)); } }));
export const ball = (G, n) => G.mesh(own((m) => { const s = [2, 1.2, 1.6, 0.8][n % 4]; const k = kit(m); k.lathe('enamel', Array.from({ length: 8 }, (_, i) => { const p = i / 7 * PI; return [-0.036 * Math.cos(p), Math.max(0.0004, 0.036 * Math.sin(p)), s * (i === 3 || i === 4 ? 1.35 : 1)]; }), { seg: 11, sh: 1 }); }));
// ───────────────────────── hers ─────────────────────────
// hand: how she carries it · wide, tall: how much of it there is to hit · hang: [how far under the hook it is, which way it's turned (rx, ry), how far apart the two cords are that it hangs by, how far down those go]. No cords: it's got something of its own to hang by.
const HERS = {
  pillow: { make: (m) => pillow(m, 0, 0, 0, 0, { w: 0.5, d: 0.32 }), wide: 0.24, tall: 0.12, hand: { at: [0.22, -0.4, -0.78], ry: 0.4, rx: 0.5, k: 0.9 }, hang: [-0.3, PI / 2, 0, 0.17, 0.16] },
  boot: { make: (m) => boot(m, 0, 0, 0, 0, { side: 1 }), wide: 0.12, tall: 0.3, hand: { at: [0.27, -0.46, -0.72], ry: 0.9, rx: 0.2, k: 0.9 }, hang: [-0.44, 0, 0.6, 0.045, 0.16] },
  bowl: { make: (m) => I.bowlOf(m, P0), wide: 0.1, tall: 0.05, hand: { at: [0.22, -0.25, -0.5], ry: 0.3, rx: 0.5, k: 1.2 }, hang: [-0.3, 0.5, 0, 0.055, 0.27], k: 1.25 },
  rosary: { make: (m) => rosary(m), wide: 0.1, tall: 0.03, hand: { at: [0.21, -0.24, -0.5], ry: 0.6, rx: 0.8, k: 1.35 }, hang: [-0.075, PI / 2, 0, 0, 0], k: 1.4 },
  drum: { make: (m) => I.drum(m, P0), wide: 0.3, tall: 0.1, hand: { at: [0.27, -0.36, -0.74], ry: 0.4, rx: 0.75, k: 0.9 }, hang: [-0.29, PI / 2, 0, 0.05, 0.125] },
  letters: { make: (m) => I.letters(m, P0), wide: 0.13, tall: 0.09, hand: { at: [0.25, -0.31, -0.6], ry: 0.5, rx: 0.55, k: 1.15 }, hang: [-0.27, PI / 2, 0, 0.045, 0.18], k: 1.2 },
  photo: { make: (m) => framed(m, 0.34, 0.27, 0.035), wide: 0.34, tall: 0.27, hand: { at: [0.24, -0.27, -0.66], ry: -0.3, rx: -0.45, k: 0.95 }, hang: [-0.31, 0, 0, 0.12, 0.18] },
  labels: { make: (m) => I.labeler(m, P0), wide: 0.1, tall: 0.07, hand: { at: [0.24, -0.28, -0.56], ry: 2.5, rx: 0.4, k: 1.3 }, hang: [-0.25, PI / 2, 0, 0.02, 0.16], k: 1.25 },
  statue: { make: (m) => I.post(m, P0, 0.72, 2), float: [PI / 2, 0.02], wide: 0.1, tall: 0.25, hand: { at: [0.24, -0.4, -0.66], ry: 0.3, rx: 0.1, k: 1 }, hang: [-0.42, 0, 0, 0.03, 0.2] },
  medal: { make: (m) => I.medal(m, P0, 1), wide: 0.07, tall: 0.3, hand: { at: [0.22, -0.13, -0.58], ry: -0.25, k: 1.05 }, hang: [-0.005, 0, 0, 0, 0], k: 1.3 },
};
export function thing(G, id) {
  const T = HERS[id]; if (id === 'clock') { const C = clockFace(G, mesh, 0, 0.087, 0, 0, { r: 0.068 }); C.set(2, 14); return { id, items: C.items, wide: 0.1, tall: 0.18, hand: { at: [0.24, -0.3, -0.6], ry: -0.35, rx: 0.15, k: 1 }, hang: [-0.34, 0, 0, 0.03, 0.15], k: 1.15 }; }
  return { id, items: [G.mesh(own(T.make))], ...T, k: T.k || 1 };
}
// The cords that it hangs by, from the hook down to both sides of it.
export const strings = (G, [, , , w, d]) => (w ? G.mesh(own((m) => { const k = kit(m); for (const e of [-1, 1]) k.rod('rope', [[0, 0, 0], [e * w * 0.7, -d * 0.55, 0.004], [e * w, -d, 0]], 0.0045, { n: 4, sh: 1.6 }); k.lathe('rope', [[-0.012, 0.004], [0, 0.009], [0.012, 0.004]], { b: -0.012, seg: 5, sh: 1.6 }); })) : null);
// The one over her bed. It's got a back.
function framed(m, w, h, c) { I.photo(m, P0, w, h, c); const l = w - 0.06; const t = h - 0.06; m.box('paper', 0, 0, c - 0.005, l, t, 0.01, { faces: 's', sh: 0.8, uv: [0, 0, 0.1, 0.06] }); m.box('dark', -0.03, -0.03, c + 0.001, 0.05, 0.14, 0.002, { faces: 's', sh: 3 }); m.box('dark', 0.05, -0.02, c + 0.001, 0.06, 0.16, 0.002, { faces: 's', sh: 5 }); kit(m).block('card', 0, 0, 0.003, w - 0.008, h - 0.008, 0.006, { r: 0.001, sh: 0.9 }); }
// The same beads as the ones on her wall (given.js).
function rosary(m) {
  const n = 34; const line = (t) => { const a = t * TAU; const r = 0.052 * (1 + 0.16 * Math.sin(a * 2 + 0.7) + 0.05 * Math.sin(a * 3)); return [r * Math.cos(a) * 1.18, 0.0056, r * Math.sin(a)]; };
  for (let i = 0; i < n; i++) { const [a, b, c] = line(i / n); const r = i ? 0.0051 : 0.0078; turned(m, 'varnish', P0, [[-r, r * 0.3], [-r * 0.6, r * 0.82], [0, r], [r * 0.6, r * 0.82], [r, r * 0.3]], { a, b: b + r - 0.0051, c, seg: 7, sh: 2 + 0.5 * dice(i, 3), caps: '01' }); }
  const [x, , z] = line(0); for (let i = 0; i < 9; i++) { const s = (i - 4) / 4; tubeOf(m, 'rope', P0, [[x + 0.012, 0.006, z + s * 0.002], [x + 0.038, 0.004 + 0.002 * dice(i, 1), z + s * 0.007], [x + 0.058, 0.002, z + s * 0.012 + 0.003 * dice(i, 2)]], 0.0011, { n: 3, sh: 0.8 }); }
}

// ───────────────────────── steam ─────────────────────────
// Strands of it that go up, turn, and thin out. One comes when another's gone.
export function puffs(G, spots) {
  const strand = (n) => { const m = mesh(); const at = (t) => [0.05 * Math.sin(t * 7 + n * 2) * (0.3 + t), 0.52 * t, 0.045 * Math.cos(t * 6 + n) * (0.3 + t)]; const w = (t) => 0.008 + 0.04 * Math.sin(Math.min(1, t * 1.15) * PI) ** 1.2; for (let i = 0; i < 13; i++) { const [a, b] = [i / 13, (i + 1) / 13]; const [p, q] = [at(a), at(b)]; const [u, v] = [w(a), w(b)]; for (const s of [1, -1]) { const l = [[p[0] - s * u, p[1], p[2]], [p[0] + s * u, p[1], p[2]], [q[0] + s * v, q[1], q[2]], [q[0] - s * v, q[1], q[2]]]; m.quad('white', ...l, { sh: 2.85 }); } } return G.mesh(m, { cast: false, lone: true }); };
  const L = [0, 1, 2].map(strand); const items = []; const list = spots.map((at, q) => ({ at, q, its: L.map((it) => { const o = { ...it }; items.push(o); return o; }) }));
  return { items, step(cam, t, calm) { for (const s of list) { const [x, y, z] = s.at; const near = Math.hypot(cam.x - x, cam.z - z) < 9; const ry = Math.atan2(cam.x - x, cam.z - z); s.its.forEach((it, i) => { const k = (t / 4.2 + i / 3 + s.q * 0.37) % 1; it.on = near; it.gone = 1 - 0.5 * Math.min(1, k * 4) * Math.min(1, (1 - k) * 1.7); it.m = mat4.at(x + (i - 1) * 0.16 * Math.cos(ry), y - 0.02 + k * 0.32, z - (i - 1) * 0.16 * Math.sin(ry), ry + (calm ? 0 : 0.35 * Math.sin(t * 0.7 + i * 2)), 0, 0, 0.8 + 0.35 * k); }); } } };
}