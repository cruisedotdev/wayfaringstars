// Where the humming starts and where it ends up (lullaby.js): Agnes Khan's horror, docs/khan/HORROR18.md. Her own room, the old part of the corridor with the gap at the end of it, and the space behind everybody's rooms.
// What's inside the walls on the way there is in lullaby_walls.js.
//
//   bedroom(E, s) · hall(E, s, { len, rests }) · between(E, s) → seg, with `way`, where the voice goes     s: the side that the cracks are on     THING: what's in front of her while it's quiet
import { level } from '../light.js';
import { snd } from '../snd.js';
import { mat4 } from '../gl.js';
import { leaf, doorway, lining, DW, DH } from '../halls.js';
import { across, jambs, side } from '../odd.js';
import { wall } from '../school.js';
import { mesh } from '../places.js';
import { at as spot } from '../models.js';
import { dice } from '../shape.js';
import { payphone } from '../fixtures.js';
import * as I from '../indoors.js';
import { gentle, clamp, bearing, panOf } from '../view.js';
import { crack, dressed, lampAt, mid, GAPH } from './lullaby_walls.js';

const TAU = Math.PI * 2; const GAPW = 0.7; const DEEP = 1.15; const SLOT = 14.2;

// More wall, for behind her. at(p, d): where, and [x, z], the way that she's going.
export function shutter(E, S, W, H, mat = 'plaster') {
  const m = mesh(); m.quad(mat, [-W, 0, 0], [W, 0, 0], [W, H, 0], [-W, H, 0], { sh: 0.85 }); for (const a of [-0.62, 0.05, 0.6]) m.box('wood', a * W, H / 2, 0.02, 0.09, H, 0.04, { sh: 1.3, faces: 'sew' }); const it = E.G.mesh(m, { on: false }); const slab = { x: 0, z: 99, hw: W + 0.1, hd: 0.1, ry: 0 }; S.items.push(it); S.walls.push(slab); const was = S.fresh;
  S.fresh = (e) => { was?.(e); it.on = false; slab.z = 99; }; S.close = (p, d) => { const ry = Math.atan2(d[0], d[1]); it.on = true; it.m = mat4.at(p.x, 0, p.z, ry); Object.assign(slab, { x: p.x - d[0] * 0.08, z: p.z - d[1] * 0.08, ry }); };
}

// ───────────────────────── the places ─────────────────────────
// Her room, with the bed on the side that the cracks are on.
export function bedroom(E, s) {
  const { G } = E; const [W, N, H] = [1.7, -4.4, 2.5]; const m = mesh(); m.quad('floor', [-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N], {}); m.quad('plaster', [-W, H, N], [W, H, N], [W, H, 0], [-W, H, 0], { sh: 0.75 }); for (const a of [-1, 1]) { wall(m, a > 0 ? [W, N] : [-W, 0], a > 0 ? [W, 0] : [-W, N], H); I.skirt(m, spot(a * W, 0, N / 2, -a * Math.PI / 2), -N - 0.01); } across(m, 0, W, H); across(m, N, W, H, { w: DW, h: DH }); doorway(m, 0, N, 0, { w: DW, h: DH });
  I.rug(m, spot(-s * 0.5, 0, -2.1), 1.1, 1.5); I.shelf(m, spot(-s * W, 1.5, -2.6, s * Math.PI / 2), 1.1, 0.2, 0.03, [-0.4, 0.4]); for (let i = 0; i < 9; i++) I.book(m, spot(-s * (W - 0.1), 1.515, -2.2 - i * 0.04, s * Math.PI / 2), 0.03, 0.17 + 0.05 * dice(i, 4), 0.13, { mat: ['cloth', 'leather', 'card'][i % 3], sh: 0.7 + 0.6 * dice(i, 5), kind: i }); I.stool(m, spot(-s * 1.2, 0, -0.7)); 
  const c = crack(G, [[s * W, -1.1], [s * W, N], [s * 0.54, N]], -s, 3, { fat: 1.2, W: 1.5 }); const night = lampAt(-s * 1.1, 1.1, -0.6, { i: 1.5, k: 0.35, pri: 3 }); const lamp = lampAt(0, 1.4, 0); const ports = { out: { x: 0, z: N, ry: 0, w: DW, h: DH, door: { k: 0, open: false, secs: 1 } } };
  return { items: [G.mesh(m), dressed(G, s * (W - 0.5), -1.9, 0, true), leaf(G, ports.out, { x: 0, z: N, ry: 0 }), ...c.items], way: c, lamp, lights: [lamp, night], ports, next: { out: 'hall' }, people: [], sound: 'floor', walls: [side(-W - 0.1, 0, N), side(W + 0.1, 0, N), ...jambs(N - 0.03, W, DW), { x: s * (W - 0.5), z: -1.9, hw: 0.47, hd: 1.03, ry: 0 }, { x: -s * 1.2, z: -0.7, hw: 0.18, hd: 0.18, ry: 0 }], bounds: [-W + 0.25, W - 0.25, N - 1, -0.3], env: { amb: 0.022, fogK: 0.02, fogC: 0.015, fogS: 0.02, snow: 0 } };
}
// What's in front of her while it's quiet. x: the wall across from the cracks. Each of them builds what it needs at z, and it gives back go(E) and step(E, dt).
export const THING = {
  // A linen cupboard comes open, and there are blankets in it.
  door(E, S, m, x, z, t) {
    const ry = t > 0 ? -Math.PI / 2 : Math.PI / 2; const o = (a, y, b) => [x + t * b, y, z + a]; const box = (mat, a0, a1, y0, y1, b0, b1, sh = 1) => m.box(mat, x + t * (b0 + b1) / 2, (y0 + y1) / 2, z + (a0 + a1) / 2, Math.abs(b1 - b0), y1 - y0, a1 - a0, { sh }); const [w, d] = [DW / 2 + 0.05, 0.62];
    for (const [a, b] of [[-w, -w], [w, w]]) m.quad('wood', o(a, 0, 0), o(b, 0, d), o(b, DH, d), o(a, DH, 0), { sh: 0.6 }); m.quad('wood', o(-w, 0, d), o(w, 0, d), o(w, DH + 0.05, d), o(-w, DH + 0.05, d), { sh: 0.5 }); m.quad('wood', o(-w, DH, 0), o(w, DH, 0), o(w, DH, d), o(-w, DH, d), { sh: 0.5 });
    for (let i = 0; i < 4; i++) { const y = 0.16 + i * 0.5; box('wood', -w, w, y, y + 0.03, 0.06, d, 1.2); for (const s of [-0.23, 0.23]) { const n = 2 + Math.floor(3 * dice(i, s * 10 + 4)); for (let k = 0; k < n; k++) box(k % 2 ? 'linen' : 'cloth', s - 0.19 + 0.01 * dice(k, i), s + 0.19, y + 0.03 + k * 0.085, y + 0.11 + k * 0.085, 0.1 + 0.03 * dice(k, i + 3), d - 0.05, 0.9 + 0.2 * dice(k, i + 7)); } }
    doorway(m, x, z, ry, { w: DW, h: DH }); S.ports.cup = { x, z, ry, w: DW, h: DH, door: { k: 0, open: false, locked: true, shy: true, secs: 1 } }; S.items.push(leaf(E.G, S.ports.cup, { x, z, ry })); S.walls.push({ x: x + t * 0.1, z, hw: 0.1, hd: 0.5, ry: 0 });
    let on = 0; return { hole: { z, w: DW, h: DH }, go() { const D = S.ports.cup.door; D.tried = true; snd.play('handle', { v: 0.3, take: 1, pan: panOf(bearing(E.cam, x, z)) }); snd.play('creak', { v: 0.22, at: 0.5, pan: panOf(bearing(E.cam, x, z)) }); on = 0.001; }, step(dt) { if (!on) return; on += dt; if (on > 0.5) { on = 0; Object.assign(S.ports.cup.door, { open: true, stay: true, q: 1, t: 0, jig: 0, ask: 0, secs: E.calm ? 0.1 : 5.2 }); } } };
  },
  // A ball comes rolling up out of the dark, and it stops at her foot.
  ball(E, S) {
    const q = mesh(); const R = 0.11; for (let i = 0; i < 8; i++) for (let j = 0; j < 12; j++) { const p = (a, b) => { const [s, c] = [Math.sin(a / 8 * Math.PI), Math.cos(a / 8 * Math.PI)]; return [R * s * Math.cos(b / 12 * TAU), R * c, R * s * Math.sin(b / 12 * TAU)]; }; q.quad('white', p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), { sh: i > 2 && i < 5 ? 0.3 : 1.7 }); }
    const it = E.G.mesh(q, { on: false }); S.items.push(it); let T = null; return { go() { const c = E.cam; const stop = c.z - (gentle() ? 0.95 : 0.42); T = { t: 0, z1: stop, z0: Math.max(stop - 7.5, S.end + 0.3), x: clamp(c.x + 0.1, -0.7, 0.7) }; it.on = true; snd.play('ball', { v: 0.42, take: 0 }); }, step(dt) { if (!T || T.t > 6) return; T.t += dt; const u = 1 - (1 - clamp(T.t / (gentle() ? 5.6 : 4.4), 0, 1)) ** 2; const z = mid(T.z0, T.z1, u); it.m = mat4.at(T.x + 0.12 * Math.sin((z - T.z1) * 0.7), R, z, 0.4, (z - T.z0) / R); } };
  },
  // The payphone rings, and it rings until it doesn't.
  phone(E, S, m, x, z, t) { payphone(m, x, z, t > 0 ? -Math.PI / 2 : Math.PI / 2); let on = 0; let n = 0; return { go() { on = 0.001; n = 0; }, step(dt) { if (!on) return; on += dt; if (n < 3 && on > n * 2) { snd.play('phone', { v: [0.22, 0.4, 0.4][n] * (gentle() ? 0.6 : 1), take: n % 2, pan: panOf(bearing(E.cam, x, z)) }); n += 1; if (n === 3) on = 0; } } }; },
  // Something leans on the wall from the inside, and some of the plaster comes off.
  plaster(E, S, m, x, z, t) {
    const q = mesh(); for (let i = 0; i < 26; i++) { const [a, b] = [0.012 + 0.03 * dice(i, 1), 0.01 + 0.02 * dice(i, 2)]; const X = -x + t * (0.02 + 0.3 * dice(i, 3) ** 2); const Z = z + (dice(i, 4) - 0.5) * 0.9; q.box('plaster', X, 0.006 + b / 3, Z, a, b * 0.7, a * 1.3, { ry: dice(i, 5) * 3, sh: 1.1 }); } const pile = E.G.mesh(q, { on: false }); const f = mesh(); for (let i = 0; i < 14; i++) { const a = 0.012 + 0.02 * dice(i, 11); f.box('plaster', t * 0.1 * dice(i, 12), 0.25 * dice(i, 13), (dice(i, 14) - 0.5) * 0.5, a, a, a, { sh: 1.3 }); } const fall = E.G.mesh(f, { on: false }); S.items.push(pile, fall); let on = 0;
    return { go() { on = 0.001; snd.play('inwall', { v: 0.5, take: 2, pan: panOf(bearing(E.cam, -x, z)) }); snd.play('plaster', { v: 0.5, take: 0, at: 0.9 }); }, step(dt) { if (!on || on > 3) return; on += dt; const k = on - 1; fall.on = k > 0 && k < 0.55; if (fall.on) fall.m = mat4.at(-x + t * (0.03 + 0.2 * k), 1.35 - 4.9 * k * k, z, 0); if (k >= 0.5) pile.on = true; } };
  },
};
// The old part of the corridor. She's in it for as long as it takes to get to the gap. rests: [{ u, what }, …], what's out here, and how far along.
export function hall(E, s, { len, rests, seed }) {
  const { G } = E; const [W, H] = [1.05, 2.62]; const m = mesh(); const t = -s; const N = -len; const GAPZ = N + 1.5; const low = ['wood', 0.62]; const S = { items: [], walls: [], ports: {}, people: [], sound: 'floor', end: N }; S.things = rests.map((q) => ({ u: q.u, ...THING[q.what](E, S, m, t * W, -q.u - (q.what === 'plaster' ? -0.6 : 0.7), t) }));
  m.quad('plank', [-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N], { sh: 0.85 }); m.quad('plaster', [-W, H, N], [W, H, N], [W, H, 0], [-W, H, 0], { sh: 0.75 }); const cuts = S.things.filter((f) => f.hole).map((f) => f.hole);
  const along = (a, holes) => { const [p, q] = a > 0 ? [[W, N], [W, 0]] : [[-W, 0], [-W, N]]; wall(m, p, q, H, { low, sh: 0.8, holes: holes.map((o) => { const c = a > 0 ? o.z - N : -o.z; return { from: c - o.w / 2, to: c + o.w / 2, lo: 0, hi: o.h }; }) }); };
  along(s, [{ z: GAPZ, w: GAPW, h: GAPH }]); along(t, cuts); across(m, N, W, H, { low }); across(m, -0.06, W, H, { w: DW, h: DH, low }); doorway(m, 0, -0.06, Math.PI, { w: DW, h: DH }); lining(m); S.ports.in = { x: 0, z: 0, ry: Math.PI, w: DW, h: DH }; S.items.push(leaf(G, S.ports.in, { x: 0, z: 0, ry: 0 })); S.walls.push(...jambs(-0.03, W, DW)); for (let z = -2.2; z > N + 0.4; z -= 2.3) m.box('wood', 0, H - 0.07, z, 2 * W, 0.14, 0.16, { sh: 0.8, faces: 'nsb' });
  // The boards at the bottom, the rail, some doors that have been shut for a long time, and what's been left out here.
  const boards = (a, z0, z1) => { if (z0 - z1 < 0.05) return; I.skirt(m, spot(a * W, 0, (z0 + z1) / 2, -a * Math.PI / 2), z0 - z1); I.picrail(m, spot(a * (W - 0.012), low[1], (z0 + z1) / 2, Math.PI / 2), z0 - z1, 0.022); }; const gaps = (a) => (a === s ? [{ z: GAPZ, w: GAPW + 0.1 }] : cuts.map((o) => ({ z: o.z, w: o.w + 0.2 }))); for (const a of [-1, 1]) { let z = -0.08; for (const o of gaps(a).sort((p, q) => q.z - p.z)) { boards(a, z, o.z + o.w / 2); z = o.z - o.w / 2; } boards(a, z, N); }
  const busy = (z) => rests.some((q) => Math.abs(z + q.u + 0.7) < 1.25); for (let z = -1.6; z > N + 2.6; z -= 2.6) if (!busy(z)) { doorway(m, t * W, z, t > 0 ? -Math.PI / 2 : Math.PI / 2, { w: DW, h: DH }); m.box('door', t * W, 1.02, z, 0.03, 2.03, 0.92, { faces: t > 0 ? 'w' : 'e', sh: 0.7 }); } I.rolled(m, spot(t * (W - 0.12), 0, N + 1.3, Math.PI / 2), 1.9);
  // It goes along the wall, and in at the gap.
  const c = crack(G, [[s * W, -0.12], [s * W, GAPZ + GAPW / 2 + 0.04]], -s, seed, { W }); const lamp = lampAt(0, 1.4, 0); const bulbs = [-3, -7.4, N + 2].map((z, i) => { const q = mesh(); q.tube('iron', 0, H - 0.09, z, 0.012, 0.05, { seg: 6 }); q.tube('glow', 0, H - 0.16, z, 0.032, 0.07, { r2: 0.02, seg: 10, sh: 0.55 }); S.items.push(G.mesh(q, { cast: false })); return lampAt(0, H - 0.15, z, { i: [0.44, 0.4, 0.48][i], k: 0.18, pri: 0 }); });
  S.walls.push({ x: 0, z: N - 0.1, hw: W, hd: 0.1, ry: 0 }, side(t * (W + 0.1), 0, N), side(s * (W + 0.1), 0, GAPZ + GAPW / 2), side(s * (W + 0.1), GAPZ - GAPW / 2, N)); S.ports.out = { x: s * W, z: GAPZ, ry: s > 0 ? -Math.PI / 2 : Math.PI / 2, w: GAPW, h: GAPH }; gap(m, s, W, GAPZ); S.gap = GAPZ;
  S.items.push(G.mesh(m), ...c.items); shutter(E, S, W, H); return Object.assign(S, { way: c, lamp, lights: [lamp, ...bulbs], env: { amb: 0.035, fogK: 0.03, fogC: 0.014, fogS: 0.022, snow: 0 } });
}
// Where the wall's come open. It's as tall as a door, and it isn't much wider than she is. There are bits of lath sticking out of it on both sides.
function gap(m, s, W, GAPZ) {
  for (const e of [-1, 1]) for (let i = 0; i < 14; i++) { const [y0, y1] = [i * GAPH / 14, (i + 1) * GAPH / 14]; const d = (k) => (k <= 0 || k >= 14 ? 0.06 : 0.015 + 0.085 * dice(k, 40 + e)); const z = GAPZ + e * GAPW / 2; m.quad('plaster', [s * (W - 0.002), y0, z + e * 0.02], [s * (W - 0.002), y0, z - e * d(i)], [s * (W - 0.002), y1, z - e * d(i + 1)], [s * (W - 0.002), y1, z + e * 0.02], { sh: 0.95 }); m.quad('plaster', [s * (W - 0.002), y0, z - e * d(i)], [s * (W + 0.05), y0, z - e * d(i)], [s * (W + 0.05), y1, z - e * d(i + 1)], [s * (W - 0.002), y1, z - e * d(i + 1)], { sh: 1.5 }); if (i % 2) m.box('wood', s * (W + 0.07), y0 + 0.05, z - e * 0.03, 0.014, 0.035, 0.12 + 0.05 * dice(i, 44 + e), { sh: 1.3 }); }
  for (let i = 0; i < 9; i++) { const k = i / 9; m.quad('plaster', [s * (W - 0.002), GAPH + 0.02, GAPZ + GAPW * (k - 0.5)], [s * (W - 0.002), GAPH + 0.02, GAPZ + GAPW * (k + 1 / 9 - 0.5)], [s * (W - 0.002), GAPH - 0.02 - 0.08 * dice(i + 1, 47), GAPZ + GAPW * (k + 1 / 9 - 0.5)], [s * (W - 0.002), GAPH - 0.02 - 0.08 * dice(i, 47), GAPZ + GAPW * (k - 0.5)], { sh: 0.9 }); }
  for (let i = 0; i < 40; i++) { const a = 0.015 + 0.05 * dice(i, 51); m.box('plaster', s * (W - 0.05 - 0.55 * dice(i, 52) ** 2), a * 0.2, GAPZ + (dice(i, 53) - 0.5) * 1.5, a, a * 0.4, a * 1.2, { ry: 3 * dice(i, 54), sh: 1.1 }); }
}
// In between the walls. It's only as wide as she needs to begin with. Then the wall on the other side stops at her waist, and past it there's the back of every room in the building.
// Nobody says anything about that. d: which way she goes.
const FLOORS = 24; const DOWN = 5; const TALL = 2.75; const OPEN = 2.7; const LEDGE = 1.02; const ACROSS = 9.6;
export function between(E, s) {
  const { G } = E; const d = -s; const [Z0, Z1] = [-0.1, -DEEP]; const [A, B] = [-3, 46]; const [top, low] = [FLOORS * TALL, -DOWN * TALL]; const m = mesh(); const X = (v) => d * v; const box = (mat, x, y, z, w, hh, l, o) => m.box(mat, X(x), y, z, w, hh, l, o);
  // The backs of the walls: boards, and the posts they're nailed to. Her own wall has got a hole in it.
  const back = (z, a, b, y0, y1, sh = 1) => m.quad('shed', [X(a), y0, z], [X(b), y0, z], [X(b), y1, z], [X(a), y1, z], { sh }); const [h0, h1, y0, y1] = [SLOT - 1.35, SLOT - 0.45, 1.02, 1.36];
  for (let f = 0; f < FLOORS; f++) for (let x = A; x < B; x += 5) { const [a, b, e] = [f * TALL, (f + 1) * TALL, Math.min(B, x + 5)]; if (f || e <= h0 || x >= h1) back(Z1, x, e, a, b); else { back(Z1, x, h0, a, b); back(Z1, h1, e, a, b); back(Z1, h0, h1, a, y0); back(Z1, h0, h1, y1, b); } }
  back(Z0, A, -0.35, 0, top); back(Z0, 0.35, OPEN, 0, top); back(Z0, -0.35, 0.35, GAPH, top); back(Z0, OPEN, B, 0, LEDGE, 0.8); back(Z0 + 0.1, OPEN, B, low, LEDGE, 0.5); box('wood', (OPEN + B) / 2, LEDGE + 0.02, Z0 + 0.05, B - OPEN, 0.05, 0.17, { sh: 1.3 }); box('wood', OPEN, top / 2, Z0 + 0.02, 0.1, top, 0.16, { sh: 1.2, faces: 'nsew' });
  for (let f = -DOWN; f < FLOORS; f++) for (let x = OPEN; x < B; x += 5.5) back(ACROSS, x, Math.min(B, x + 5.5), f * TALL, (f + 1) * TALL); for (const [x, z] of [[OPEN, Z0], [B, Z1]]) for (let f = -DOWN; f < FLOORS; f++) m.quad('shed', [X(x), f * TALL, z], [X(x), f * TALL, ACROSS], [X(x), (f + 1) * TALL, ACROSS], [X(x), (f + 1) * TALL, z], { sh: 0.8 }); m.quad('shed', [X(A), 0, Z0], [X(A), 0, Z1], [X(A), top, Z1], [X(A), top, Z0], {});
  for (const e of [-1, 1]) m.quad('wood', [X(e * 0.35), 0, 0], [X(e * 0.35), 0, Z0], [X(e * 0.35), GAPH, Z0], [X(e * 0.35), GAPH, 0], { sh: 0.9 }); m.quad('wood', [X(-0.35), GAPH, 0], [X(0.35), GAPH, 0], [X(0.35), GAPH, Z0], [X(-0.35), GAPH, Z0], { sh: 0.7 }); m.quad('plank', [X(-0.35), 0, 0], [X(0.35), 0, 0], [X(0.35), 0, Z0], [X(-0.35), 0, Z0], {});
  for (let x = A + 0.9; x < B; x += 1.45) { if (!(x > h0 - 0.06 && x < h1 + 0.06)) box('wood', x, top / 2, Z1 + 0.03, 0.07, top, 0.06, { sh: 1.1, faces: 'nsew' }); if (Math.abs(x) > 0.5 && x < OPEN) box('wood', x, top / 2, Z0 - 0.03, 0.07, top, 0.06, { sh: 1.1, faces: 'nsew' }); } for (let f = 1; f < FLOORS; f++) box('wood', (A + B) / 2, f * TALL, Z1 + 0.035, B - A, 0.16, 0.07, { sh: 0.9, faces: 'nstb' });
  for (let x = OPEN + 1.6; x < B; x += 3.4) box('wood', x, (top + low) / 2, ACROSS - 0.1, 0.2, top - low, 0.2, { sh: 1.5, faces: 'nsew' }); for (let f = 1 - DOWN; f < FLOORS; f++) box('wood', (OPEN + B) / 2, f * TALL, ACROSS - 0.08, B - OPEN, 0.24, 0.16, { sh: 1.3, faces: 'nstb' });
  m.quad('plank', [X(A), 0, Z0], [X(B), 0, Z0], [X(B), 0, Z1], [X(A), 0, Z1], { sh: 0.8 }); m.tube('iron', X(-1.7), top / 2, Z1 + 0.11, 0.035, top, { seg: 7, cap: false, sh: 1.6 }); for (const x of [-0.95, SLOT + 1.1]) for (const y of [0.5, 1.12]) m.box('wood', X(x), y, (Z0 + Z1) / 2, 0.05, 0.11, DEEP - 0.1, { ry: 0, sh: 1.1 }); // two boards across, so she can't go on any further
  for (let i = 0; i < 60; i++) { const a = 0.015 + 0.04 * dice(i, 61); m.box('plaster', X(-1 + 16 * dice(i, 62)), a * 0.2, dice(i, 63) < 0.5 ? Z0 - 0.02 - 0.16 * dice(i, 64) : Z1 + 0.02 + 0.16 * dice(i, 64), a, a * 0.4, a, { ry: 3 * dice(i, 65), sh: 1 }); }
  // There's a light on in all of the rooms, and every room's got a crack in it. The higher up they are, the wider, or there wouldn't be enough of them left to see from down here.
  const floors = Array.from({ length: FLOORS + DOWN }, (_, q0) => {
    const f = q0 - DOWN; const q = mesh(); const one = (z, x0, n, w0, long) => { let [a, b] = [x0, f * TALL + 0.8 + 1.2 * dice(n, 2)]; const l = 5 + Math.floor(7 * dice(n, 3)); const sh = 0.35 + 0.65 * dice(n, 4); for (let j = 0; j < l; j++) { const [c, e] = [a + (0.1 + 0.09 * dice(n + j, 5)) * long, clamp(b + 0.42 * (dice(n + j, 6) - 0.5), f * TALL + 0.3, f * TALL + 2.4)]; const w = w0 * (0.4 + dice(n + j, 7)) * Math.sin((j + 1) / (l + 1) * Math.PI) + w0 * 0.2; q.quad('glow', [X(a), b - w, z], [X(c), e - w, z], [X(c), e + w, z], [X(a), b + w, z], { sh }); [a, b] = [c, e]; } };
    for (let i = 0; i < 12; i++) one(ACROSS - 0.02, OPEN + 1.9 + i * 3.4 + 0.9 * dice(q0 * 40 + i, 1), q0 * 40 + i, 0.045 * (1 + 0.07 * Math.abs(f)), 1.35); if (f > 0) for (let i = 0; i < 13; i++) one(Z1 + 0.02, A + 1 + i * 3.6 + 1.4 * dice(q0 * 40 + i + 900, 1), q0 * 40 + i + 900, 0.016 * (1 + 0.1 * f), 1.2);
    return G.mesh(q, { cast: false, gain: 0.55, air: { fogK: 0.004, dark: 0 } });
  });
  const c = crack(G, [[X(0.1), Z1], [X(h0 - 0.05), Z1]], 1 * d, 11, { W: 0.52 });
  // Her own room, through the hole. The bed's right up against the wall.
  const rm = mesh(); const bx = (h0 + h1) / 2; const [r0, r1, rz] = [bx - 2.1, bx + 2.1, Z1 - 3.4]; rm.quad('floor', [X(r0), 0, Z1 - 0.1], [X(r1), 0, Z1 - 0.1], [X(r1), 0, rz], [X(r0), 0, rz], {}); rm.quad('plaster', [X(r0), 2.5, rz], [X(r1), 2.5, rz], [X(r1), 2.5, Z1 - 0.1], [X(r0), 2.5, Z1 - 0.1], { sh: 0.75 }); for (const x of [r0, r1]) rm.quad('plaster', [X(x), 0, Z1 - 0.1], [X(x), 0, rz], [X(x), 2.5, rz], [X(x), 2.5, Z1 - 0.1], {}); rm.quad('plaster', [X(r0), 0, rz], [X(r1), 0, rz], [X(r1), 2.5, rz], [X(r0), 2.5, rz], {}); for (const x of [h0, h1]) rm.quad('plaster', [X(x), y0, Z1], [X(x), y0, Z1 - 0.1], [X(x), y1, Z1 - 0.1], [X(x), y1, Z1], { sh: 1.2 }); for (const y of [y0, y1]) rm.quad('plaster', [X(h0), y, Z1], [X(h1), y, Z1], [X(h1), y, Z1 - 0.1], [X(h0), y, Z1 - 0.1], { sh: 1.2 }); I.shelf(rm, spot(X(bx + 0.4), 1.5, rz, 0), 1.1, 0.2, 0.03, [-0.4, 0.4]); for (let i = 0; i < 9; i++) I.book(rm, spot(X(bx + 0.1) + i * 0.04, 1.515, rz + 0.1, 0), 0.03, 0.17 + 0.05 * dice(i, 4), 0.13, { mat: ['cloth', 'leather', 'card'][i % 3], sh: 0.7 + 0.6 * dice(i, 5), kind: i }); I.rug(rm, spot(X(bx), 0, Z1 - 1.9), 1.5, 1.1); I.stool(rm, spot(X(bx - 1.4), 0, Z1 - 2.8));
  // The edge of the hole, so that it's broken and not cut.
  for (let i = 0; i < 18; i++) for (const [y, k] of [[y0, 1], [y1, -1]]) { const w = (h1 - h0) / 18; const e = (n) => 0.05 * dice(n, y > 1.2 ? 71 : 72) + (n < 3 || n > 15 ? 0.045 * (3 - Math.min(n, 18 - n)) : 0); rm.quad('shed', [X(h0 + i * w), y, Z1 + 0.003], [X(h0 + (i + 1) * w), y, Z1 + 0.003], [X(h0 + (i + 1) * w), y + k * e(i + 1), Z1 + 0.003], [X(h0 + i * w), y + k * e(i), Z1 + 0.003], { sh: 0.9 }); }
  const lamp = lampAt(0, 1.4, 0); const night = lampAt(X(bx + 1.6), 1.1, Z1 - 1.4, { i: 0.85, k: 0.4 }); const fill = lampAt(X(16), 9, 3.4, { i: level() ? 0.75 : 0.3, k: 0.004, fill: true, pri: 2, far: 90 }); const walls = [{ x: X(-0.35 - 4), z: 0, hw: 4, hd: 0.1, ry: 0 }, { x: X(0.35 + 10), z: 0, hw: 10, hd: 0.1, ry: 0 }, { x: X(8), z: Z1 - 0.1, hw: 12, hd: 0.1, ry: 0 }, { x: X(-1), z: -0.6, hw: 0.1, hd: 0.6, ry: 0 }, { x: X(SLOT + 1.1), z: -0.6, hw: 0.1, hd: 0.6, ry: 0 }];
  const S = { items: [G.mesh(m), G.mesh(rm), dressed(G, X(bx + 0.1), Z1 - 0.62, d * Math.PI / 2, true), ...floors, ...c.items], way: c, lamp, lights: [lamp, night, fill], floors, walls, people: [], sound: 'floor', bed: { x: X(bx), z: Z1 }, d, ports: { in: { x: 0, z: 0, ry: Math.PI, w: GAPW, h: GAPH } }, env: { amb: 0.012, fogK: 0.005, fogC: 0.01, fogS: 0.014, snow: 0 } }; shutter(E, S, DEEP / 2 - 0.05, TALL, 'shed'); return S;
}
