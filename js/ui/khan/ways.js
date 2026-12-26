// Two places on the eleventh night that are about light (Agnes Khan's horror; docs/khan/HORROR16.md). All of these are pieces for maze.js, and route.js has where they go.
//
//   split(G, o)      a corridor that ends in two others. o.dark: 'left' or 'right'. There's nothing to read: one of them's black, there's a line of light under a door at the
//                    end of it, not far off, and something's asleep in there. The other one's lit, and it goes the wrong way
//   dim(G, o, E)     the dark one, 15 meters. She only sees what's right in front of her. o.din, o.dout as in halls.js
//   around(G, o, E)  the lit one, three times: o.n 0 to 2. 32 meters, and nothing happens in it
//   mess(G, o, E)    a canteen at night, with a few lamps on, and that's where the rule is (rule.js, 'light'). The door that she needs is straight ahead of her, on the other side of the
//                    dark. The lamps go around the outside, and each of them goes out after she's left it. If she breaks it, she's in `o.lost` when they're back on
//   lost(G, o)       the corridors that she's in after that. They come out at the same door
import { mesh, chair } from './places.js';
import { mat4 } from './gl.js';
import { at } from './models.js';
import * as I from './indoors.js';
import { block, skin, tubeOf, dice, noise } from './shape.js';
import { bulbAt, hoodAt, trim, RAIL, SKIRT } from './fittings.js';
import { hall, leaf, lining, doorway, DW, DH } from './halls.js';
import { INDOORS } from './odd.js';
import { snd } from './snd.js';
import { clamp, bearing, dist, panOf, gentle } from './view.js';

const PI = Math.PI; const BLACK = { amb: 0, fogK: 0.035, fogC: 0, fogS: 0 };
const wallAt = (x0, x1, z0, z1) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.abs(x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, ry: 0 });

// ───────────────────────── a dark way, or a lit one ─────────────────────────
// It breathes about four times slower than she does. There's one for all of the pieces that it can be heard from.
function asleep(E) { const d = E.d; return d.asleep ||= { bed: null, set(v, pan = 0) { if (v > 0.004 && !this.bed && !gentle()) { this.bed = snd.loop('breath', { v: 0.0001, rate: 0.46 }); E.V.onEnd(() => this.bed?.stop(0.1)); } this.bed?.set({ v, pan }); }, stop(secs = 2) { this.bed?.stop(secs); this.bed = null; } }; }

export function split(G, o = {}) {
  const s = hall(G, { len: 8, end: 't', mouth: o.mouth || 'door', shoes: 'in', lit: [1, 0], seed: o.seed || 3, din: o.din, env: { ...BLACK, amb: 0.006 }, hand: 0.06 }); const dark = s.ports[o.dark];
  return Object.assign(s, { busy: true, step(E) { const d = dist(E.cam, dark.x, dark.z); asleep(E).set(clamp(1.5 / (1 + d * 0.5), 0, 0.9), panOf(bearing(E.cam, dark.x + (o.dark === 'left' ? -7 : 7), dark.z))); }, leave(E, p) { if (p !== o.dark) asleep(E).stop(5); } });
}

// Where it's lying, and how big it is.
const IT = { x: -0.42, z: -8.3, w: 0.62, l: 1.5, h: 0.92 };
export function dim(G, o = {}, E = null) {
  const s = hall(G, { len: 15, end: 'door', mouth: 'open', shoes: null, lit: [0], seed: 77, dout: o.dout, env: BLACK, hand: 0, things: false }); const { items, walls, ports } = s; const N = -15; const m = mesh(); const soft = gentle();
  // What's been put out here: chairs, a wardrobe, and boxes. They're in the way, and she has to feel her way past.
  for (const [z, ry] of [[-3.5, 1.35], [-4.02, 1.75]]) { chair(m, 0.7, 0, z, ry); chair(m, 0.7, 0.42, z + 0.02, ry + 0.06); } walls.push(wallAt(0.42, 1.05, -4.32, -3.2));
  block(m, 'card', at(-0.72, 0, -5.7, 0.12), 0.56, 0.42, 0.7, { b: 0.21, r: 0.01, sh: 1 }); block(m, 'card', at(-0.74, 0.42, -5.62, -0.1), 0.46, 0.34, 0.5, { b: 0.17, r: 0.01, sh: 1.1 }); walls.push(wallAt(-1.05, -0.4, -6.1, -5.3));
  I.wardrobe(m, at(0.76, 0, -11.15, -PI / 2)); walls.push(wallAt(0.46, 1.05, -11.65, -10.65)); for (let i = 0; i < 3; i++) block(m, 'wood', at(-0.78, i * 0.3, -12.7 + 0.05 * i, 0.05 - i * 0.06), 0.5, 0.29, 0.62, { b: 0.145, r: 0.006, sh: 1.2 }); walls.push(wallAt(-1.05, -0.5, -13.05, -12.35));
  // Nothing falls on it, however close she gets. All that she can tell is that the floor isn't there.
  if (!soft) { skin(m, 'black', at(IT.x, 0, IT.z), (u, v) => { const t = u * PI * 2; const k = Math.sqrt(1 - (1 - v) ** 2); return [IT.w * k * Math.sin(t) * (1 + 0.1 * Math.sin(t * 3)), IT.h * (1 - v * v * (0.9 + 0.1 * v)), IT.l * k * Math.cos(t) * (1 + 0.06 * Math.sin(t * 2))]; }, 18, 7); walls.push(wallAt(-1.05, IT.x + IT.w - 0.22, IT.z - IT.l + 0.15, IT.z + IT.l - 0.15)); }
  items.push(G.mesh(m));
  // There's a light on behind the door, and it doesn't fit.
  const g = mesh(); g.quad('glow', [-0.43, 0.004, N + 0.008], [0.43, 0.004, N + 0.008], [0.43, 0.05, N + 0.008], [-0.43, 0.05, N + 0.008], { sh: 1 }); const w = 0.22; g.quad('glow', [-0.43 - w, 0.003, N + 1.9], [0.43 + w, 0.003, N + 1.9], [0.43, 0.003, N + 0.01], [-0.43, 0.003, N + 0.01], { sh: [0, 0, 0.75, 0.75] }); const line = G.mesh(g, { cast: false }); items.push(line);
  // How far she can see: this comes along with her, and after a meter there's nothing left of it.
  const near = { x: 0, y: 0.95, z: 0, i: 0, k: 5, far: 40, fill: true }; s.lights = [near];
  return Object.assign(s, { busy: true, way: () => [[0, -2.6], [-0.42, -3.7], [0.4, -5.6], [0.62, -7.2], [0.62, -9.6], [-0.2, -11.1], [0.35, -12.7], [0, N + 0.6]], fresh() { near.i = 0; this.was = 0; this.held = 0; this.brushed = false; this.past = false; line.on = true; }, enter(E2) { near.i = 0.5; near.x = E2.cam.x; near.z = E2.cam.z; E2.V.body.scare(0.5); }, leave(E2) { near.i = 0; E2.C.slow = 1; asleep(E2).stop(3); },
    step(E2, dt) {
      const { cam, C } = E2; near.x = cam.x + Math.sin(cam.yaw) * 0.3; near.z = cam.z - Math.cos(cam.yaw) * 0.3; line.on = ports.out.door.k < 0.02; if (soft) return; const dx = Math.max(0, cam.x - (IT.x + IT.w - 0.22)); const dz = Math.max(0, Math.abs(cam.z - IT.z) - IT.l + 0.15); const d = Math.hypot(dx, dz); this.held = Math.max(0, this.held - dt);
      // It's softer than the wall is, and it gives a little. While she's got her leg against it, it isn't breathing.
      if (d < 0.27) { if (!this.brushed) { this.brushed = true; E2.V.body.kick({ roll: 0.06, f: -0.05, pitch: 0.03 }); E2.V.body.scare(0.9); snd.play('curtain', { v: 0.2, rate: 0.55, take: 1, far: 700, pan: panOf(bearing(cam, IT.x, IT.z)) }); } this.held = 2.6; }
      // Once she's gone by, it turns over.
      if (!this.past && cam.z < IT.z - IT.l - 1.1) { this.past = true; this.held = Math.max(this.held, 3.4); snd.play('lean', { v: 0.4, rate: 0.5, far: 420, pan: panOf(bearing(cam, IT.x, IT.z)) }); snd.play('thump', { v: 0.3, rate: 0.6, far: 240, at: 0.9, pan: panOf(bearing(cam, IT.x, IT.z)) }); }
      const v = this.held > 0 ? 0 : clamp(1.7 / (0.9 + d * 0.55), 0, 1.5); this.was += (v - this.was) * (1 - Math.exp(-dt * (v ? 1.2 : 9))); asleep(E2).set(Math.max(0.0001, this.was), panOf(bearing(cam, IT.x, IT.z)));
    } });
}

export function around(G, o = {}) {
  const n = o.n || 0; return Object.assign(hall(G, { len: [11, 12, 9][n], end: n < 2 ? o.turn : 'door', mouth: 'open', shoes: 'in', lit: [1], seed: 80 + n, dout: o.dout, hand: 0.1 }), { busy: true });
}

// ───────────────────────── the canteen ─────────────────────────
const [X0, X1, N, H] = [-6.4, 9.4, -20, 3.6]; const OUT = -1.6; const UP = 2.75; const WIDE = 2.75; // how far from the middle of a lamp still counts, and it's further than what she can see of it
export const LAMPS = [[0.2, -2.3], [4.5, -4.4], [6.9, -8.8], [6.2, -13.7], [2.9, -17.0], [OUT, -18.5]];
export function mess(G, o = {}, E = null) {
  const m = mesh(); const q = (mat, p, sh = 1) => m.quad(mat, ...p, { sh }); const items = []; const walls = []; const box = (mat, x, y, z, w, h, d, sh = 1, faces = 'nsewtb') => m.box(mat, x, y, z, w, h, d, { sh, faces });
  q('floor', [[X0, 0, 0], [X1, 0, 0], [X1, 0, N], [X0, 0, N]], 0.95); q('plaster', [[X0, H, N], [X1, H, N], [X1, H, 0], [X0, H, 0]], 0.5);
  const wall = (P, a, b, hole = null) => { const f = (mat, t0, t1, y0, y1, s) => q(mat, [P(t0, y0), P(t1, y0), P(t1, y1), P(t0, y1)], s); const D = 0.95; for (const [t0, t1] of hole == null ? [[a, b]] : [[a, hole - DW / 2], [hole + DW / 2, b]]) { f('wood', t0, t1, 0, D, [0.7, 0.7, 1, 1]); f('plaster', t0, t1, D, H, [0.9, 0.9, 0.6, 0.6]); } if (hole != null) f('plaster', hole - DW / 2, hole + DW / 2, DH, H, 0.8); };
  wall((t, y) => [-t, y, -0.06], -X1, -X0, 0); wall((t, y) => [t, y, N], X0, X1, OUT); wall((t, y) => [X0, y, -t], 0, -N); wall((t, y) => [X1, y, t], N, 0);
  for (const [p, r] of [[[X1, -0.06], [DW / 2 + 0.09, -0.06]], [[-DW / 2 - 0.09, -0.06], [X0, -0.06]], [[X0, N], [OUT - DW / 2 - 0.09, N]], [[OUT + DW / 2 + 0.09, N], [X1, N]], [[X0, 0], [X0, N]], [[X1, N], [X1, 0]]]) { trim(m, 'wood', p, r, RAIL, { sh: 1.5 }); trim(m, 'wood', p, r, SKIRT, { sh: 0.72 }); }
  for (let z = -3.4; z > N; z -= 4.2) box('wood', (X0 + X1) / 2, H - 0.14, z, X1 - X0, 0.28, 0.2, 0.7, 'nsb');
  // Long tables, with the benches put up on them for the night. There's a way through the middle, and it's as wide as three of her.
  const t0 = mesh(); block(t0, 'wood', at(0, 0, 0), 0.8, 0.045, 2.5, { b: 0.73, r: 0.008, sh: 1.35 }); for (const e of [-1, 1]) { for (const s of [-1, 1]) block(t0, 'wood', at(0, 0, 0), 0.07, 0.71, 0.07, { a: s * 0.32, b: 0.355, c: e * 1.1, r: 0.006, sh: 1, skip: 'tb' }); block(t0, 'wood', at(0, 0, 0), 0.58, 0.09, 0.035, { b: 0.62, c: e * 1.1, r: 0.004, sh: 0.9 }); block(t0, 'wood', at(0, 0, 0), 0.035, 0.05, 2.14, { a: e * 0.3, b: 0.655, r: 0.004, sh: 0.85 }); }
  for (const s of [-1, 1]) { block(t0, 'wood', at(0, 0, 0), 0.27, 0.035, 2.3, { a: s * 0.19, b: 0.772, r: 0.006, sh: 1.2 }); for (const e of [-1, 1]) block(t0, 'wood', at(0, 0, 0), 0.24, 0.4, 0.04, { a: s * 0.19, b: 0.99, c: e * 0.85, r: 0.005, sh: 1.25 }); }
  const one = G.mesh(t0); for (const x of [-4.6, -2.7, 2.35]) for (let i = 0; i < 4; i++) { const z = -5.6 - i * 2.75 + 0.05 * (dice(x * 3, i) - 0.5); if (x < -4 && i === 3) continue; items.push({ ...one, m: mat4.at(x + 0.05 * (dice(i, x * 5) - 0.5), 0, z, 0.03 * (dice(x, i, 4) - 0.5)) }); walls.push(wallAt(x - 0.42, x + 0.42, z - 1.27, z + 1.27)); }
  // Where the food comes out, and it's shut. Trays, and a cart.
  box('wood', X0 + 0.28, 0.93, -8.6, 0.56, 0.05, 5.2, 1.5); box('enamel', X0 + 0.24, 0.45, -8.6, 0.48, 0.9, 5.1, 0.7, 'nse'); for (let i = 0; i < 14; i++) box('enamel', X0 + 0.04, 1.06 + i * 0.09, -8.6, 0.02 + 0.012 * (i % 2), 0.082, 4.9, 0.8 + 0.3 * (i % 2), 'etb'); box('wood', X0 + 0.05, 1.7, -8.6, 0.1, 1.5, 5.12, 1, 'ns'); box('wood', X0 + 0.06, 2.42, -8.6, 0.12, 0.14, 5.2, 1.2); for (let i = 0; i < 11; i++) block(m, 'white', at(X0 + 0.3 + 0.02 * dice(i), 0.957 + i * 0.017, -10.4, 0.06 * (dice(i, 2) - 0.5)), 0.34, 0.015, 0.46, { r: 0.005, sh: 0.7 + 0.25 * dice(i, 4) }); walls.push(wallAt(X0, X0 + 0.6, -11.25, -5.95));
  const shelf = X1 - 0.24; for (const y of [0.3, 0.85, 1.4]) box('iron', shelf, y, -11.4, 0.4, 0.03, 1.5, 2); for (const z of [-12.12, -10.68]) for (const s of [-1, 1]) box('iron', shelf + s * 0.18, 0.75, z, 0.03, 1.5, 0.03, 2, 'nsew'); for (let i = 0; i < 9; i++) block(m, 'glaze', at(shelf, (i % 3) * 0.55 + 0.32, -11.95 + Math.floor(i / 3) * 0.5), 0.24, 0.14 + 0.08 * dice(i), 0.3, { b: 0.08, r: 0.03, sh: 1 }); walls.push(wallAt(X1 - 0.5, X1, -12.2, -10.6));
  // The lamps: a shade on a rod, and there's enough light under it for one table.
  const lamp = mesh(); hoodAt(lamp, at(0, UP, 0), { r: 0.24, h: 0.17 }); tubeOf(lamp, 'iron', (x, y, z) => [x, y, z], [[0, UP + 0.16, 0], [0, H, 0]], 0.009, { n: 5, sh: 2 }); const l0 = G.mesh(lamp); const [on, off] = [true, false].map((k) => { const b = mesh(); bulbAt(b, at(0, UP - 0.015, 0), { l: 0, r: 0.05, rose: false, on: k }); return G.mesh(b); });
  const lights = []; const lamps = LAMPS.map(([x, z]) => { const M = mat4.at(x, 0, z); const [a, b] = [{ ...on, m: M }, { ...off, m: M }]; items.push({ ...l0, m: M }, a, b); const l = { x, y: UP - 0.09, z, i: 0, k: 0.1, far: 60, dir: [0, -1, 0, 0.735], soft: 0.13, bounce: 0.05, glow: 0.3, air: 0.5 }; lights.push(l); return { x, z, l, set(v) { a.on = v; b.on = !v; l.i = v ? 2.5 : 0; } }; });
  doorway(m, 0, -0.06, PI, { w: DW, h: DH }); lining(m); doorway(m, OUT, N, 0, { w: DW, h: DH }); items.push(G.mesh(m)); const ports = { in: { x: 0, z: 0, ry: PI, w: DW, h: DH, slide: o.din === 'slide' }, out: { x: OUT, z: N, ry: 0, w: DW, h: DH, slide: o.dout === 'slide', door: { k: 0, open: false, slide: o.dout === 'slide' } } }; items.push(leaf(G, ports.in, { x: 0, z: 0, ry: 0 }), leaf(G, ports.out, { x: OUT, z: N, ry: 0 }));
  const h = DW / 2 + 0.02; walls.push(wallAt(X0, -h, -0.08, 0.2), wallAt(h, X1, -0.08, 0.2), wallAt(X0, OUT - h, N - 0.2, N + 0.01), wallAt(OUT + h, X1, N - 0.2, N + 0.01), wallAt(X0 - 0.2, X0, N, 0), wallAt(X1, X1 + 0.2, N, 0));
  // How far it is to the nearest one that's on, from its middle.
  const S = { items, walls, ports, lights, people: [], busy: true, sound: 'floor', hand: 0.05, env: { ...INDOORS, amb: 0.007, fogC: 0.012, fogS: 0.03 }, lamps, way: () => [...LAMPS, [OUT, N + 0.6]],
    lit: (x, z) => lamps.some((q) => q.l.i > 0 && Math.hypot(x - q.x, z - q.z) < WIDE),
    fresh() { S.given = S.sealed = S.dark = S.told = false; S.at = S.broke = null; lamps.forEach((q, i) => q.set(i !== 4)); }, leave(E2) { E2.C.slow = 1; },
    step(E2) {
      const { cam, C, rule: R } = E2; if (!S.sealed && cam.z < -1.9 && E2.unseen('in', 1.7)) { S.sealed = true; E2.seal(S, 'in'); } if (!R) return;
      if (!S.given && cam.z < -1.0) S.given = R.give('light', { secs: 60, until: () => E2.cur !== S || dist(cam, OUT, N) < 2, lit: () => E2.cur !== S || S.lit(cam.x, cam.z), broken: () => { if (o.lost && !gentle()) out(E2); } });
      const told = S.given && R.on === 'light'; C.slow = told && !S.told ? 0.35 : 1; if (told && !S.told && E2.t - (S.at ??= E2.t) > 3.9) S.told = true;
      if (S.dark) return; if (S.given && !gentle() && R.broke > (S.broke ??= R.broke)) { S.dark = true; for (const q of lamps) q.set(false); return; }
      // The one that she's come from goes out, once she's under the next one. The last one but one comes on then, since there are never more than five.
      for (let i = 0; i < 4; i++) { const [a, b] = [lamps[i], lamps[i + 1]]; if (a.l.i > 0 && Math.hypot(cam.x - b.x, cam.z - b.z) < 1.9 && Math.hypot(cam.x - a.x, cam.z - a.z) > 2.9) { a.set(false); snd.play('clunk', { v: 0.35, pan: panOf(bearing(cam, a.x, a.z)) }); if (!i) lamps[4].set(true); } }
    } };
  // The lamps are out, and she's standing somewhere else. It's black for a moment, on top of that, so nothing can be seen going away.
  const out = (E2) => { const { cam } = E2; const s = E2.make(o.lost); E2.root.classList.add('k3-black', 'k3-now'); S.leave(E2); Object.assign(cam, { x: 0.1, z: -4.6, yaw: 0, y: 1.5 }); E2.enter(s); setTimeout(() => { if (!E2.over) E2.root.classList.remove('k3-black', 'k3-now'); }, 700); };
  S.fresh(); return S;
}
export function lost(G, o = {}) {
  const n = o.n || 0; const s = hall(G, { len: n ? 10 : 14, end: n ? 'door' : o.turn, mouth: n ? 'open' : 'door', shoes: 'out', lit: n ? [1] : [1, 0, 1], seed: 90 + n, dout: o.dout, hand: 0.15 }); if (!n) s.ports.in.door = { k: 0, open: false, locked: true }; return s;
}
