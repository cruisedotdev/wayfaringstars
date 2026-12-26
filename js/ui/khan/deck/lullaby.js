// The humming (Agnes Khan's horror; docs/khan/HORROR17.md). Godolphin's.
//
// Somebody's humming inside the wall by her bed. There are cracks in the plaster, and there's some light behind them where the humming is, so it can be followed without any sound.
// It goes on ahead of her and waits for her. When it stops, the light stays where it is and burns low, and she's got to stand still until it starts again, and something happens that
// makes that hard. If she moves, then something in the wall comes back to where she is, and it starts again a bit further back. After the third time it doesn't stop there any more.
// The way goes along a corridor, around a corner into the old part, through a gap, and in between the walls to the other side of her own bed. Nothing ever comes out.
//
// spec: { seed, away }. Everything goes by the seed: which side of the corridor the cracks are on, where it stops, and what happens there.
import { h, win, clear, btn } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { mat4 } from '../gl.js';
import { leaf, doorway, lining, DW, DH } from '../halls.js';
import { across, jambs, side } from '../odd.js';
import { wall } from '../school.js';
import { mesh, bedFrame } from '../places.js';
import { at as spot, pillow, mattress } from '../models.js';
import { cover } from '../cloth.js';
import { dice } from '../shape.js';
import { payphone } from '../fixtures.js';
import * as I from '../indoors.js';
import { flatWhisper } from '../whisper.js';
import { gentle, clamp, ease, wrap, bearing, dist, panOf } from '../view.js';
import { mulberry } from './chairs.js';

const TAU = Math.PI * 2; const [HALL, TWO, SLOT] = [14, 19, 14.2]; const LOW = ['wood', 0.95]; const GAPW = 0.7; const GAPH = 2.15; const DEEP = 1.15; const GAPZ = -TWO + 1.5;
const HUSH = 6.4; const PIECE = 0.3; // how long it's quiet for, and how long the pieces of a crack are that can be lit by themselves
const mid = (a, b, t) => a + (b - a) * t;

// ───────────────────────── a crack ─────────────────────────
// Along pts ([x, z], …) on a wall, at about the height of her eyes. sgn: which side of the way it goes the room's on. It gives back { items, len, P(u), light(at, k, wide) }.
function crack(G, pts, sgn, seed, { fat = null } = {}) {
  const legs = []; let len = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; legs.push({ a, d, l, from: len, n: [-d[1] * sgn, d[0] * sgn] }); len += l; }
  const P = (u, out = 0) => { const g = legs.find((q) => u <= q.from + q.l) || legs.at(-1); const v = clamp(u, 0, len) - g.from; return { x: g.a[0] + g.d[0] * v + g.n[0] * out, z: g.a[1] + g.d[1] * v + g.n[1] * out, n: g.n }; };
  const ends = (u) => ease(Math.min(u, len - u) / 0.7); const y = (u) => 1.37 + ends(u) * (0.13 * Math.sin(u * 0.9 + seed) + 0.07 * Math.sin(u * 2.3 + seed * 2)) + 0.035 * (dice(Math.round(u / 0.075), seed) - 0.5) * 2; const w = (u) => 0.006 + 0.016 * dice(Math.round(u / 0.075), seed + 3) + (fat && Math.abs(u - fat) < 0.6 ? 0.05 * ease(1 - Math.abs(u - fat) / 0.6) : 0);
  const dark = mesh(); const items = []; const bits = []; const strip = (m, mat, u, v, more, o, sh) => { const [a, b] = [P(u, o), P(v, o)]; const [p, q] = [y(u), y(v)]; const [c, d] = [w(u) + more, w(v) + more]; m.quad(mat, [a.x, p - c, a.z], [b.x, q - d, b.z], [b.x, q + d, b.z], [a.x, p + c, a.z], { sh }); };
  // Little ones that go off to the side, and where the plaster's come off next to it.
  const twig = (m, mat, u, more, o, sh) => { const k = Math.round(u / 0.075); if (dice(k, seed + 5) > 0.13) return; const up = dice(k, seed + 6) < 0.5 ? -1 : 1; let [a, b] = [u, y(u)]; for (let i = 0; i < 4; i++) { const [c, e] = [a + 0.07 * (dice(k + i, seed + 7) - 0.3), b + up * (0.05 + 0.07 * dice(k + i, seed + 8))]; const [p, q] = [P(a, o), P(Math.min(c, len), o)]; const t = 0.005 * (1 - i / 4.4) + more; m.quad(mat, [p.x - t * p.n[1], b, p.z + t * p.n[0]], [p.x + t * p.n[1], b, p.z - t * p.n[0]], [q.x + t * 0.7 * q.n[1], e, q.z - t * 0.7 * q.n[0]], [q.x - t * 0.7 * q.n[1], e, q.z + t * 0.7 * q.n[0]], { sh }); [a, b] = [c, e]; } };
  const n = Math.ceil(len / PIECE); const cut = (u, v) => { const s = [u]; for (const g of legs) if (g.from > u + 1e-6 && g.from < v - 1e-6) s.push(g.from); return [...s, v]; };
  for (let i = 0; i < n; i++) { const m = mesh(); for (let j = 0; j < 4; j++) { const [u, v] = [i * PIECE + j * 0.075, Math.min(len, i * PIECE + (j + 1) * 0.075)]; if (u >= len) break; const s = cut(u, v); for (let q = 1; q < s.length; q++) { strip(dark, 'black', s[q - 1], s[q], 0.005, 0.004, 1); strip(m, 'glow', s[q - 1], s[q], 0, 0.007, 0.9); } twig(dark, 'black', u, 0.003, 0.005, 1); twig(m, 'glow', u, 0, 0.008, 0.6); } const it = G.mesh(m, { cast: false, gain: 0 }); it.on = false; bits.push({ u: (i + 0.5) * PIECE, it }); items.push(it); }
  items.push(G.mesh(dark, { cast: false }));
  return { items, len, P, bits, light(at, k, wide = 0.8) { for (const b of bits) { const g = k * Math.exp(-(((b.u - at) / wide) ** 2)); b.it.on = g > 0.015; b.it.gain = g; } }, near(c) { let best = [1e9, 0]; for (let u = 0; u <= len; u += 0.15) { const p = P(u, 0.5); const d = Math.hypot(p.x - c.x, p.z - c.z); if (d < best[0]) best = [d, u]; } return best[1]; } };
}

// ───────────────────────── the places ─────────────────────────
const dressed = (G, x, z, ry, slept) => { const m = mesh(); bedFrame(m, 0, 0, 0, 0, { w: 0.92, l: 2, mat: 'enamel' }); mattress(m, 0, 0.35, 0, 0.88, 0.18, 1.9, { plain: true }); pillow(m, 0, 0.532, -0.71, 0.05, { dent: 0.05 }); cover(m, spot(0, 0.533, 0), { slept, w: 0.93, sh: 0.95 }); const it = G.mesh(m); it.m = mat4.at(x, 0, z, ry); return it; };
const lampAt = (x, y, z, o = {}) => ({ x, y, z, i: 0, k: 0.55, far: 40, cast: false, r: 0.12, pri: 4, ...o });
// Her room, with the bed on the side that the cracks are on.
function bedroom(E, s) {
  const { G } = E; const [W, N, H] = [1.7, -4.4, 2.5]; const m = mesh(); m.quad('floor', [-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N], {}); m.quad('plaster', [-W, H, N], [W, H, N], [W, H, 0], [-W, H, 0], { sh: 0.75 }); for (const a of [-1, 1]) { wall(m, a > 0 ? [W, N] : [-W, 0], a > 0 ? [W, 0] : [-W, N], H); I.skirt(m, spot(a * W, 0, N / 2, -a * Math.PI / 2), -N - 0.01); } across(m, 0, W, H); across(m, N, W, H, { w: DW, h: DH }); doorway(m, 0, N, 0, { w: DW, h: DH });
  I.rug(m, spot(-s * 0.5, 0, -2.1), 1.1, 1.5); I.shelf(m, spot(-s * W, 1.5, -2.6, s * Math.PI / 2), 1.1, 0.2, 0.03, [-0.4, 0.4]); for (let i = 0; i < 9; i++) I.book(m, spot(-s * (W - 0.1), 1.515, -2.2 - i * 0.04, s * Math.PI / 2), 0.03, 0.17 + 0.05 * dice(i, 4), 0.13, { mat: ['cloth', 'leather', 'card'][i % 3], sh: 0.7 + 0.6 * dice(i, 5), kind: i }); I.stool(m, spot(-s * 1.2, 0, -0.7)); 
  const c = crack(G, [[s * W, -1.1], [s * W, N], [s * 0.54, N]], -s, 3, { fat: 1.2 }); const night = lampAt(-s * 1.1, 1.1, -0.6, { i: 0.16, k: 0.5, pri: 0 }); const lamp = lampAt(0, 1.4, 0); const ports = { out: { x: 0, z: N, ry: 0, w: DW, h: DH, door: { k: 0, open: false, secs: 1 } } };
  return { items: [G.mesh(m), dressed(G, s * (W - 0.5), -1.9, 0, true), leaf(G, ports.out, { x: 0, z: N, ry: 0 }), ...c.items], crack: c, lamp, lights: [lamp, night], ports, next: { out: 'one' }, people: [], sound: 'floor', walls: [side(-W - 0.1, 0, N), side(W + 0.1, 0, N), ...jambs(N - 0.03, W, DW), { x: s * (W - 0.5), z: -1.9, hw: 0.47, hd: 1.03, ry: 0 }, { x: -s * 1.2, z: -0.7, hw: 0.18, hd: 0.18, ry: 0 }], bounds: [-W + 0.25, W - 0.25, N - 1, -0.3], env: { amb: 0.022, fogK: 0.02, fogC: 0.015, fogS: 0.02, snow: 0 } };
}
// What's in front of her while it's quiet. x: the wall across from the cracks. Each of them builds what it needs at z, and it gives back go(E) and step(E, dt).
const THING = {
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
// A corridor. s: the side that the cracks are on. It turns away from them, or there's a gap at the end of it.
function corridor(E, s, { len, old, rests, seed, r }) {
  const { G } = E; const [W, H] = [1.05, old ? 2.62 : 2.5]; const m = mesh(); const t = -s; const N = -len; const low = old ? ['wood', 0.62] : LOW; const S = { items: [], walls: [], ports: {}, people: [], sound: 'floor', end: N }; const things = rests.map((q) => { const f = THING[q.what](E, S, m, t * W, -q.u - (q.what === 'plaster' ? -0.6 : 0.7), t); return f; }); S.things = things;
  m.quad(old ? 'plank' : 'lino', [-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N], { sh: old ? 0.85 : 1 }); m.quad('plaster', [-W, H, N], [W, H, N], [W, H, 0], [-W, H, 0], { sh: 0.75 }); const open = old ? N : N + 2 * W; const cuts = things.filter((f) => f.hole).map((f) => f.hole);
  const along = (a, z0, z1, holes) => { const [p, q] = a > 0 ? [[W, z1], [W, z0]] : [[-W, z0], [-W, z1]]; wall(m, p, q, H, { low, sh: old ? 0.8 : 1, holes: holes.map((o) => { const c = a > 0 ? o.z - z1 : z0 - o.z; return { from: c - o.w / 2, to: c + o.w / 2, lo: 0, hi: o.h }; }) }); };
  along(s, 0, N, old ? [{ z: GAPZ, w: GAPW, h: GAPH }] : []); along(t, 0, open, cuts); across(m, N, W, H, { low }); if (!old) { across(m, -0.06, W, H, { w: DW, h: DH, low }); doorway(m, 0, -0.06, Math.PI, { w: DW, h: DH }); lining(m); S.ports.in = { x: 0, z: 0, ry: Math.PI, w: DW, h: DH }; S.items.push(leaf(G, S.ports.in, { x: 0, z: 0, ry: 0 })); S.walls.push(...jambs(-0.03, W, DW)); } else S.ports.in = { x: 0, z: 0, ry: Math.PI, w: 2 * W, h: 2.5 };
  if (old) { m.quad('plaster', [-W, 2.5, 0], [W, 2.5, 0], [W, H, 0], [-W, H, 0], { sh: 0.6 }); for (let z = -2.2; z > N + 0.4; z -= 2.3) m.box('wood', 0, H - 0.07, z, 2 * W, 0.14, 0.16, { sh: 0.8 }); }
  // The boards at the bottom, the rail, some doors that have been shut for a long time, and what's been left out here.
  const boards = (a, z0, z1) => { if (z0 - z1 < 0.05) return; I.skirt(m, spot(a * W, 0, (z0 + z1) / 2, -a * Math.PI / 2), z0 - z1); I.picrail(m, spot(a * (W - 0.012), low[1], (z0 + z1) / 2, Math.PI / 2), z0 - z1, 0.022); }; const gapsAt = (a) => (a === s ? (old ? [{ z: GAPZ, w: GAPW + 0.1 }] : []) : cuts.map((o) => ({ z: o.z, w: o.w + 0.2 }))); for (const a of [-1, 1]) { let z = 0; for (const o of [...gapsAt(a)].sort((p, q) => q.z - p.z)) { boards(a, z, o.z + o.w / 2); z = o.z - o.w / 2; } boards(a, z, a === s ? N : open); }
  const busy = (z) => rests.some((q) => Math.abs(z + q.u + 0.7) < 1.25); for (let z = -1.6; z > open + 0.8; z -= 2.6) if (!busy(z)) { doorway(m, t * W, z, t > 0 ? -Math.PI / 2 : Math.PI / 2, { w: DW, h: DH }); m.box('door', t * (W + 0.0), 1.02, z, 0.03, 2.03, 0.92, { faces: t > 0 ? 'w' : 'e', sh: old ? 0.7 : 1 }); }
  if (old) { I.heater(m, spot(t * (W - 0.1), 0, -7.7, t > 0 ? -Math.PI / 2 : Math.PI / 2)); I.rolled(m, spot(t * (W - 0.12), 0, -16.6, Math.PI / 2), 1.9); }
  // It comes along the wall, around the corner, and on to where the next one begins, or up to the gap.
  const c = crack(G, old ? [[s * W, -0.02], [s * W, GAPZ + GAPW / 2 + 0.04]] : [[s * W, -0.12], [s * W, N], [t * W, N]], -s, seed); const lamp = lampAt(0, 1.4, 0); const dim = lampAt(0, H - 0.15, old ? -4.4 : -3, { i: 0.46, k: 0.17, pri: 0 }); const far = lampAt(0, H - 0.15, N + 2.4, { i: old ? 0.48 : 0.36, k: 0.18, pri: 0 });
  const more = [lampAt(0, H - 0.15, old ? -10.9 : -7.6, { i: 0.4, k: 0.18, pri: 0 })]; for (const l of [dim, far, ...more]) { const q = mesh(); q.tube('iron', 0, H - (old ? 0.09 : 0.02), l.z, 0.012, 0.05, { seg: 6 }); q.tube('glow', 0, H - (old ? 0.16 : 0.08), l.z, 0.032, 0.07, { r2: 0.02, seg: 10, sh: 0.55 }); S.items.push(G.mesh(q, { cast: false })); }
  S.walls.push({ x: 0, z: N - 0.1, hw: W, hd: 0.1, ry: 0 }, side(t * (W + 0.1), 0, open)); if (old) { S.walls.push(side(s * (W + 0.1), 0, GAPZ + GAPW / 2), side(s * (W + 0.1), GAPZ - GAPW / 2, N)); S.ports.out = { x: s * W, z: GAPZ, ry: s > 0 ? -Math.PI / 2 : Math.PI / 2, w: GAPW, h: GAPH }; gap(m, s, W); S.next = { out: 'between' }; } else { S.walls.push(side(s * (W + 0.1), 0, N)); S.ports.out = { x: t * W, z: N + W, ry: t > 0 ? -Math.PI / 2 : Math.PI / 2, w: 2 * W, h: H }; S.next = { out: 'two' }; }
  S.items.push(G.mesh(m), ...c.items); return Object.assign(S, { crack: c, lamp, lights: [lamp, dim, far, ...more], env: { amb: 0.035, fogK: 0.03, fogC: 0.014, fogS: 0.022, snow: 0 } });
}
// Where the wall's come open. It's as tall as a door, and it isn't much wider than she is. There are bits of lath sticking out of it on both sides.
function gap(m, s, W) {
  for (const e of [-1, 1]) for (let i = 0; i < 14; i++) { const [y0, y1] = [i * GAPH / 14, (i + 1) * GAPH / 14]; const d = (k) => (k <= 0 || k >= 14 ? 0.06 : 0.015 + 0.085 * dice(k, 40 + e)); const z = GAPZ + e * GAPW / 2; m.quad('plaster', [s * (W - 0.002), y0, z + e * 0.02], [s * (W - 0.002), y0, z - e * d(i)], [s * (W - 0.002), y1, z - e * d(i + 1)], [s * (W - 0.002), y1, z + e * 0.02], { sh: 0.95 }); m.quad('plaster', [s * (W - 0.002), y0, z - e * d(i)], [s * (W + 0.05), y0, z - e * d(i)], [s * (W + 0.05), y1, z - e * d(i + 1)], [s * (W - 0.002), y1, z - e * d(i + 1)], { sh: 1.5 }); if (i % 2) m.box('wood', s * (W + 0.07), y0 + 0.05, z - e * 0.03, 0.014, 0.035, 0.12 + 0.05 * dice(i, 44 + e), { sh: 1.3 }); }
  for (let i = 0; i < 9; i++) { const k = i / 9; m.quad('plaster', [s * (W - 0.002), GAPH + 0.02, GAPZ + GAPW * (k - 0.5)], [s * (W - 0.002), GAPH + 0.02, GAPZ + GAPW * (k + 1 / 9 - 0.5)], [s * (W - 0.002), GAPH - 0.02 - 0.08 * dice(i + 1, 47), GAPZ + GAPW * (k + 1 / 9 - 0.5)], [s * (W - 0.002), GAPH - 0.02 - 0.08 * dice(i, 47), GAPZ + GAPW * (k - 0.5)], { sh: 0.9 }); }
  for (let i = 0; i < 40; i++) { const a = 0.015 + 0.05 * dice(i, 51); m.box('plaster', s * (W - 0.05 - 0.55 * dice(i, 52) ** 2), a * 0.2, GAPZ + (dice(i, 53) - 0.5) * 1.5, a, a * 0.4, a * 1.2, { ry: 3 * dice(i, 54), sh: 1.1 }); }
}
// In between the walls. It's only as wide as she needs to begin with. Then the wall on the other side stops at her waist, and past it there's the back of every room in the building.
// Nobody says anything about that. d: which way she goes.
const FLOORS = 24; const DOWN = 5; const TALL = 2.75; const OPEN = 2.7; const LEDGE = 1.02; const ACROSS = 9.6;
function between(E, s) {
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
  const c = crack(G, [[X(0.1), Z1], [X(h0 - 0.05), Z1]], 1 * d, 11);
  // Her own room, through the hole. The bed's right up against the wall.
  const rm = mesh(); const bx = (h0 + h1) / 2; const [r0, r1, rz] = [bx - 2.1, bx + 2.1, Z1 - 3.4]; rm.quad('floor', [X(r0), 0, Z1 - 0.1], [X(r1), 0, Z1 - 0.1], [X(r1), 0, rz], [X(r0), 0, rz], {}); rm.quad('plaster', [X(r0), 2.5, rz], [X(r1), 2.5, rz], [X(r1), 2.5, Z1 - 0.1], [X(r0), 2.5, Z1 - 0.1], { sh: 0.75 }); for (const x of [r0, r1]) rm.quad('plaster', [X(x), 0, Z1 - 0.1], [X(x), 0, rz], [X(x), 2.5, rz], [X(x), 2.5, Z1 - 0.1], {}); rm.quad('plaster', [X(r0), 0, rz], [X(r1), 0, rz], [X(r1), 2.5, rz], [X(r0), 2.5, rz], {}); for (const x of [h0, h1]) rm.quad('plaster', [X(x), y0, Z1], [X(x), y0, Z1 - 0.1], [X(x), y1, Z1 - 0.1], [X(x), y1, Z1], { sh: 1.2 }); for (const y of [y0, y1]) rm.quad('plaster', [X(h0), y, Z1], [X(h1), y, Z1], [X(h1), y, Z1 - 0.1], [X(h0), y, Z1 - 0.1], { sh: 1.2 }); I.shelf(rm, spot(X(bx + 0.4), 1.5, rz, 0), 1.1, 0.2, 0.03, [-0.4, 0.4]); for (let i = 0; i < 9; i++) I.book(rm, spot(X(bx + 0.1) + i * 0.04, 1.515, rz + 0.1, 0), 0.03, 0.17 + 0.05 * dice(i, 4), 0.13, { mat: ['cloth', 'leather', 'card'][i % 3], sh: 0.7 + 0.6 * dice(i, 5), kind: i }); I.rug(rm, spot(X(bx), 0, Z1 - 1.9), 1.5, 1.1); I.stool(rm, spot(X(bx - 1.4), 0, Z1 - 2.8));
  // The edge of the hole, so that it's broken and not cut.
  for (let i = 0; i < 18; i++) for (const [y, k] of [[y0, 1], [y1, -1]]) { const w = (h1 - h0) / 18; const e = (n) => 0.05 * dice(n, y > 1.2 ? 71 : 72) + (n < 3 || n > 15 ? 0.045 * (3 - Math.min(n, 18 - n)) : 0); rm.quad('shed', [X(h0 + i * w), y, Z1 + 0.003], [X(h0 + (i + 1) * w), y, Z1 + 0.003], [X(h0 + (i + 1) * w), y + k * e(i + 1), Z1 + 0.003], [X(h0 + i * w), y + k * e(i), Z1 + 0.003], { sh: 0.9 }); }
  // What comes down while it's quiet: some dust, from a long way up.
  const f = mesh(); for (let i = 0; i < 40; i++) { const a = 0.004 + 0.012 * dice(i, 81) ** 3; f.box('plaster', 0.5 * (dice(i, 82) - 0.5), 2.6 * dice(i, 83), 0.5 * (dice(i, 84) - 0.5), a, a, a, { sh: 1.4 }); } const dust = G.mesh(f, { on: false, cast: false }); let on = 0; const falls = { go: () => { on = 0.001; dust.x = E.cam.x + d * 0.95; snd.play('plaster', { v: 0.35, take: 1, at: 1.5 }); snd.play('inwall', { v: 0.3, take: 3, far: 900 }); }, step: (dt) => { if (!on) return; on += dt; const y = 9 - 5.2 * (on - 0.2); dust.on = on > 0.2 && y > -2.6; dust.m = mat4.at(dust.x, y, (Z0 + Z1) / 2, 0); if (y < -2.6) on = 0; } };
  const lamp = lampAt(0, 1.4, 0); const night = lampAt(X(bx + 1.6), 1.1, Z1 - 1.4, { i: 0.85, k: 0.4 }); const fill = lampAt(X(16), 9, 3.4, { i: 0.3, k: 0.004, fill: true, pri: 2, far: 90 }); const walls = [{ x: X(-0.35 - 4), z: 0, hw: 4, hd: 0.1, ry: 0 }, { x: X(0.35 + 10), z: 0, hw: 10, hd: 0.1, ry: 0 }, { x: X(8), z: Z1 - 0.1, hw: 12, hd: 0.1, ry: 0 }, { x: X(-1), z: -0.6, hw: 0.1, hd: 0.6, ry: 0 }, { x: X(SLOT + 1.1), z: -0.6, hw: 0.1, hd: 0.6, ry: 0 }];
  return { things: [falls], items: [G.mesh(m), G.mesh(rm), dressed(G, X(bx + 0.1), Z1 - 0.62, d * Math.PI / 2, false), dust, ...floors, ...c.items], crack: c, lamp, lights: [lamp, night, fill], floors, walls, people: [], sound: 'floor', bed: { x: X(bx), z: Z1 }, d, ports: { in: { x: 0, z: 0, ry: Math.PI, w: GAPW, h: GAPH } }, env: { amb: 0.012, fogK: 0.005, fogC: 0.01, fogS: 0.014, snow: 0 } };
}

// ───────────────────────── following it ─────────────────────────
export function lullabyWidget(io, spec) {
  const r = mulberry((spec.seed ?? 1) >>> 0); const s = r() < 0.5 ? -1 : 1; const what = ['door', 'ball', 'phone', 'plaster'].map((w) => [r(), w]).sort((a, b) => a[0] - b[0]).map((v) => v[1]); const R = (u, w) => ({ u: u + 1.4 * r(), what: w, tries: 0 });
  const rests = { room: [], one: [R(4.2, what[0]), R(9, what[1])], two: [R(4.6, what[2]), R(11, what[3])], between: [R(6, 'dust')] }; const ORDER = ['room', 'one', 'two', 'between'];
  const T = { seg: 0, u: 0.9, mode: 'wait', t: 0, v: 0, k: 0.6, no: 0 }; const chip = h('div', { style: 'position:absolute;left:50%;top:12px;transform:translateX(-50%);background:#000;color:#fff;padding:2px 12px;font-size:19px;letter-spacing:.3em;pointer-events:none;z-index:3', 'aria-label': 'Somebody’s humming' }, '♪♪♪');
  const go = (m) => { T.mode = m; T.t = 0; };
  const segs = { room: (E) => bedroom(E, s), one: (E) => corridor(E, s, { len: HALL, old: false, rests: rests.one, seed: 5, r }), two: (E) => corridor(E, s, { len: TWO, old: true, rests: rests.two, seed: 8, r }), between: (E) => between(E, s) };
  return maze(io, spec, {
    label: 'A corridor at night. There are cracks in the wall, with a light going along behind them.', start: spec.start || 'room', speed: 1.55, barefoot: true, segs, all: ['two', 'between'], from: { x: -s * 0.35, z: -1.2, yaw: s * 0.9 },
    begin(E) { drone.set(null, 2); snd.ready('humming', 'inwall', 'plaster', 'ball', 'phone', 'creak'); const night = snd.loop('night', { v: 0.25 }); T.hum = snd.loop('humming', { v: 0.6 }); E.root.append(chip); E.V.onEnd(() => { T.hum?.stop(0.4); night.stop(0.4); }); if (window.WFS?.test) window.WFS.lull = { T, rests, E }; },
    step(E, dt) {
      if (E.over) return; const { cam } = E; T.t += dt; T.clock = (T.clock || 0) + dt; const id = ORDER[T.seg]; const there = (n) => (E.cur.id === n ? E.cur : Object.values(E.cur.links).find((l) => l.seg.id === n)?.seg); const S = there(id); const at = ORDER.indexOf(E.cur.id); if (!S || at < 0) return; const C = S.crack;
      const me = at === T.seg ? C.near(cam) : at < T.seg ? -(E.cur.crack.len - E.cur.crack.near(cam)) - 0.3 : C.len + 1; const lead = T.u - me; const rest = rests[id].find((q) => !q.done && !q.off); for (const f of E.cur.things || []) f.step(dt);
      let want = 1; // how bright it is, and how loud
      if (T.mode === 'wait') { if (T.t > 1.6) go('go'); }
      else if (T.mode === 'go') {
        const v = lead < 1.9 ? 1.9 : lead < 3.6 ? 1.15 : lead < 4.6 ? 0.5 : 0; T.v += (v - T.v) * (1 - Math.exp(-dt * 3)); if (E.calm || T.v > 0.02) T.u += T.v * dt; T.idle = v ? 0 : (T.idle || 0) + dt; if (T.idle > 11) { T.idle = -14; E.W.say(['It’s waiting for me.', 'It goes along behind the wall. I can see it in the cracks.', 'Where the light is. That’s where it is.'][T.no++ % 3]); }
        if (rest && T.u >= rest.u && lead < 4 && at === T.seg) { T.u = rest.u; go('hush'); T.rest = rest; T.held = null; T.fired = false; }
        else if (T.u >= C.len) { if (T.seg < 3) { if (there(ORDER[T.seg + 1]) && at === T.seg && lead < 4.2) { C.light(0, 0); S.lamp.i = 0; T.seg += 1; T.u = 0; } else T.u = C.len; } else { T.u = C.len; if (at === 3 && dist(cam, S.bed.x, S.bed.z) < 2.7) go('last'); } }
      } else if (T.mode === 'hush') {
        want = 0.4; const q = T.rest; const easy = q.tries > 1; if (!T.told && T.t > 0.5) { T.told = true; E.W.say('It’s stopped. I’m not moving until it starts again.'); } if (T.t > 0.9 && !T.held) T.held = { x: cam.x, z: cam.z }; if (T.t > 1.3 && !T.fired) { T.fired = true; if (!q.tries) S.things[rests[id].indexOf(q)].go(); }
        if (T.held && dist(cam, T.held.x, T.held.z) > (easy ? 0.8 : 0.3)) { q.tries += 1; if (q.tries > 2) q.off = true; T.from = T.u; T.to = clamp(me, 0.2, C.len); go('back'); snd.play('inwall', { v: 0.55, take: 1, pan: panOf(bearing(cam, C.P(T.to).x, C.P(T.to).z)) }); }
        else if (T.t > (easy ? 3.6 : gentle() ? HUSH - 1 : HUSH)) { q.done = true; go('go'); T.v = 0; }
      } else if (T.mode === 'back') { want = 0.5; const g = clamp(T.t / Math.max(0.5, Math.abs(T.from - T.to) / 4.2), 0, 1); T.u = mid(T.from, T.to, E.calm ? (g < 1 ? 0 : 1) : ease(g)); if (g >= 1) { go('stay'); E.W.say(['Shit. It heard me.', 'It’s right here. It’s on the other side of the wall.', 'I moved. I’m sorry. I’m sorry!'][T.said = ((T.said ?? -1) + 1) % 3]); snd.play('inwall', { v: 0.4, take: 0, at: 0.6 }); } }
      else if (T.mode === 'stay') { want = 0.42; if (T.t > 3) { T.u = clamp(T.to - 3.2, 0.2, C.len); go('go'); T.v = 0; } }
      else if (T.mode === 'last') {
        want = 0; if (T.t > 1.4 && !T.w1) { T.w1 = true; E.W.say('That’s my bed.'); } if (T.t > 4.5) E.offer('HUM', () => { E.offer(null); go('hum'); T.hum?.stop(0.2); T.hum = snd.loop('humming', { v: 0.75, rate: 1.03 }); }); if (T.t > 9 && !T.w2) { T.w2 = true; E.W.say('It’s waiting. It wants me to do it.'); } if (T.t > 24) E.W.say('I know how it goes. I’ve always known how it goes.');
      } else if (T.mode === 'hum') {
        want = 0; S.floors.forEach((it, f) => { const g = ease((T.t - 0.5 - f * 0.26) / 1.2); it.gain = 0.55 + 0.9 * g; }); S.lights[2].i = 0.3 + 0.2 * ease(T.t / 8); if (T.t > 5 && !T.w3) { T.w3 = true; const t = 'Thank you, dear. I can never remember how it ends.'; E.S.say(t, { ms: 4200, cls: 'whisper.by-godolphin' }); io.record?.({ s: 'whisper', t }); } if (T.t > 10) E.end({ back: Object.values(rests).flat().reduce((n, q) => n + q.tries, 0) }, 1800);
      }
      // What that looks like, and what it sounds like.
      T.k += (want - T.k) * (1 - Math.exp(-dt * (want < T.k ? 5 : 3))); const sing = T.mode === 'go' || T.mode === 'wait' || T.mode === 'hum'; const beat = sing && !E.calm ? 1 + 0.14 * Math.sin(T.clock * 3.7) + 0.07 * Math.sin(T.clock * 6.1) : 1; C.light(T.u, 1.15 * T.k * beat, 0.35 + 0.55 * T.k); const p = C.P(T.u, 0.2); S.lamp.x = p.x; S.lamp.z = p.z; S.lamp.y = 1.4; S.lamp.i = 1.15 * T.k * beat; chip.hidden = !sing || T.mode === 'last';
      const off = at === T.seg ? dist(cam, p.x, p.z) : Math.abs(lead); if (T.mode !== 'hum') T.hum?.set({ v: sing ? clamp(1.15 - off * 0.12, 0.35, 1) * 0.75 : 0, pan: at === T.seg ? clamp(panOf(bearing(cam, p.x, p.z)), -0.8, 0.8) : 0 });
      // The gap's hardly any wider than she is, so she's helped into the middle of it.
      if (E.cur.id === 'two' && Math.abs(cam.z - GAPZ) < 0.5 && Math.abs(cam.x) > 0.3 && s * cam.x > 0) cam.z += (GAPZ - cam.z) * Math.min(1, dt * 5); if (E.cur.id === 'between' && cam.z > -0.4 && Math.abs(cam.x) < 0.3) cam.x += -cam.x * Math.min(1, dt * 5);
    },
  });
}

// ───────────────────────── in words ─────────────────────────
export function lullabyText(io, spec) {
  return new Promise((resolve) => {
    const r = mulberry((spec.seed ?? 1) >>> 0); const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); const box = win('THE CORRIDOR', [say, acts]); root.append(box); const put = (lines, ...b) => { clear(say); clear(acts); say.append(...lines.map((l) => (typeof l === 'string' ? h('p', l) : l))); acts.append(...b.map(([t, f]) => btn(t, f, { cls: 'pixel' }))); };
    const WHAT = ['The door of the linen cupboard comes open next to you, very slowly. There are only blankets in there.', 'A ball rolls up out of the dark, and it stops when it gets to your foot.', 'The payphone rings. It’s right next to your ear.', 'Something leans on the wall from the inside, and some of the plaster falls on the floor.'].map((t) => [r(), t]).sort((a, b) => a[0] - b[0]).map((v) => v[1]); const WAY = ['You follow it down the corridor with your hand on the wall.', 'It goes around the corner with you, into the old part. The floor’s made of boards here, and nobody’s changed the light bulbs.']; let i = 0; let back = 0;
    const walk = () => put([WAY[i], 'Then it stops, and the light behind the crack burns down low.', WHAT[i]], ['STAND STILL', next], ['KEEP GOING', moved]);
    const moved = () => { back += 1; snd.play('inwall', { v: 0.5 }); put(['You take one step. Something in the wall comes back along it, all the way to where you are, and it stays there.', flatWhisper('Shit. It heard me.'), 'After a while the humming starts again. It’s further back than it was, so you have to go and get it. Then it stops in the same place again.'], ['STAND STILL', next]); };
    const next = () => { i += 1; put(['You count your own breaths. Then somebody breathes in on the other side of the plaster, and the humming goes on.'], ['FOLLOW IT', i < 2 ? walk : gapIn]); };
    const gapIn = () => put(['The crack ends at a gap in the wall. It’s as tall as a door, and you have to turn sideways to get in.', 'You’re in between the walls. You can see the backs of all the rooms from in here, and each of them has a crack in it with the light on behind it. They go up, one on top of the other, and you put your head back, and they still go up.'], ['FOLLOW IT', () => put(['You walk along behind other people’s beds, until it stops.', 'There’s a hole in the plaster here, and you look through it. You can see a shelf and a rug, and a bed that’s right up against the wall.', flatWhisper('That’s my bed.')], ['HUM', () => { snd.play('humming', { v: 0.5 }); put(['You know how it goes, so you do it. You hum it from the start.', 'The lights behind the cracks get brighter, one floor after the other, for as far up as you can see.', h('p.whisper.by-godolphin', 'Thank you, dear. I can never remember how it ends.')], ['GO ON', () => { clear(io.stage); resolve({ back }); }]); }])]);
    put(['There’s a crack in the plaster over your bed, and there’s some light going along behind it, where the humming is. It gets as far as the door, and it waits for you there.'], ['FOLLOW IT', walk]);
  });
}
