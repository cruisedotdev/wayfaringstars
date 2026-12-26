// The two ends of the walk for the milk, as places for town.js: the dormitory with its gate, and the konbini.
//
//   dorm(o)        o.home: she's coming back to it. o.ready(): the gate opens for her, and going in through it is the end. o.on('out' | 'home', E)
//   konbini(o)     o.start: she comes out of it, and it's at the end of its street. o.dead: the same one, on the way there. Otherwise she comes past it.
//                  o.paper: how much of the glass has got posters on the inside of it (0 to 1), and then the door opens and shuts by itself, for nobody
//                  P.glass is the glass front, once it's built, and P.port is where the shop itself fits on (konbini in street.js)
import { mat4 } from './gl.js';
import { mesh, K, W, SQ, turned, edges, road, seeded } from './town.js';
import { payphone } from './fixtures.js';
import { AC, academy, lay, solids, lamps, walls, step } from './academy.js';
import { snd } from './snd.js';
import { clamp, ease, bearing, dist, panOf } from './view.js';

const PI = Math.PI; const flat = (x0, x1, z0, z1) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.abs(x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, ry: 0 });

// ───────────────────────── the dormitory ─────────────────────────
// Its street comes to an end behind the gate, so there's only one way to go. The building and the garden are in academy.js.
const [GW, zg, Z0] = [1.75, -6.2, 2]; const N0 = -20.5; const far = N0 + SQ + 0.02; // far: where its ground ends on the side of the next street
export function dorm({ seed = 3, home = false, ready = () => home, on = null, turn = 'right' } = {}) {
  const N = N0; const x0 = -W + AC.C + AC.from; const path = [[x0, zg], [0, zg], [0, N + W], [turn === 'right' ? W : -W, N + W]]; const port = turned(N, turn); const s = turn === 'right' ? 1 : -1; let gate = null; let k = 0; let to = 0; let said = home; let bar = null;
  // From the building's meters to the ones of this place.
  const P = (a, c) => [-W + c, zg - a]; const R = (a0, a1, c0, c1, o) => ({ x0: -W + c0, x1: -W + c1, z0: zg - a1, z1: zg - a0, ...o }); const block = (...q) => { const b = R(...q); return flat(b.x0, b.x1, b.z0, b.z1); };
  return { name: 'dorm', seed, first: 2, turn, N, path: home ? path.reverse() : path, in: home ? port : { x: x0 - 3.1, z: zg, ry: PI / 2 }, out: home ? null : port, start: { x: x0, z: zg, yaw: PI / 2 }, glass: { x: -W - 1.15, z: zg + GW - 0.28, gain: 1 }, // glass: glass.js
    foot: [[-W, W, N, Z0], [-W + AC.C - AC.deep - 0.4, -W, far, zg - AC.end + 0.3]], fronts: [...edges(N, turn, Z0).map((f) => (f.x === -W ? { ...f, z: (far + (turn === 'left' ? N + SQ : N)) / 2, l: far - (turn === 'left' ? N + SQ : N) } : f)), { x: 0, z: Z0, ry: PI, l: SQ }].map((f) => ({ ...f, kinds: ['old', 'yard', 'grove', 'shrine', 'store'] })), // not the big lots, there's enough to build here
    poles: [{ x: -s * (W - 0.27), z: N + SQ - 0.5, ry: s * PI / 2, horn: true, can: true }], lamps: [...[1, -1].map((e) => ({ x: -W + 0.2, y: 2.6, z: zg + e * (GW + 0.4), i: 2.3, k: 0.5, is: 'gate' })), ...lamps(P)], solids: solids(R),
    walls: [flat(-W - 0.55, -W, zg + GW, zg + GW + 0.75), flat(-W - 0.55, -W, zg - GW - 0.75, zg - GW), flat(-W - 0.2, -W, zg + GW + 0.7, Z0), flat(-W - 0.2, -W, far, zg - GW - 0.7), ...walls(block)], has: ['pots'], ground: (x) => (x < -W ? step(x + W) : 0),
    * build(B) {
      const m = B.mesh(); const thin = B.mesh(); const r = B.r; const D = K.on(m, -W, 0, zg, PI / 2); const T = D.to(thin); const [a0, a1] = [zg - Z0, zg - far]; yield* road(B, m, N, turn, { z0: Z0 });
      // The wall around it: concrete up to your waist, and iron over that. It goes up to the posts of the gate, and they're brick.
      const wall = (x0, x1) => { const l = x1 - x0; if (l < 0.1) return; const q = (x0 + x1) / 2; D.box('plaster', q, 0.55, -0.1, l, 1.1, 0.2, { sh: 0.95, foot: 0.7 }); D.box('gray', q, 1.13, -0.1, l, 0.07, 0.28, { sh: 1 }); for (const y of [1.3, 1.86]) T.box('iron', q, y, -0.1, l, 0.04, 0.035, { sh: 2.6 }); const n = Math.round(l / 0.13); for (let i = 0; i <= n; i++) T.box('iron', x0 + l * i / n, 1.58, -0.1, 0.02, 0.86, 0.02, { sh: 2.6, faces: 'nsew' }); };
      wall(a0, -GW - 0.7); wall(GW + 0.7, a1); for (const e of [-1, 1]) { D.box('brick', e * (GW + 0.35), 1.1, -0.18, 0.7, 2.2, 0.7, { foot: 0.7, sh: 1.35 }); D.box('gray', e * (GW + 0.35), 2.25, -0.18, 0.84, 0.12, 0.84, { sh: 1.1 }); D.tube('dark', e * (GW + 0.35), 2.35, -0.18, 0.1, 0.09, { seg: 12, sh: 4 }); D.pad('glow', e * (GW + 0.35), 2.52, -0.18, 0.28, 0.28, 0.28, { r: 0.13 }); } D.pad('iron', GW + 0.35, 1.5, 0.185, 0.42, 0.62, 0.03, { r: 0.012, sh: 2.4 }); D.pad('iron', -GW - 0.35, 1.25, 0.18, 0.3, 0.2, 0.03, { r: 0.008, sh: 2.4 }); D.box('black', -GW - 0.35, 1.28, 0.197, 0.24, 0.022, 0.004, { faces: 's' }); D.box('iron', GW * 0.5, 0.012, -0.62, 2 * GW + 4, 0.02, 0.06, { sh: 3 });
      // The board with everybody's rules on it, behind glass, with a little roof and a tube.
      { const F = T.sub(-GW - 2.4, 0, 0.04); for (const e of [-0.78, 0.78]) F.box('gray', e, 1.05, 0, 0.07, 2.1, 0.07, { sh: 1.1 }); F.box('straw', 0, 1.42, 0.03, 1.5, 0.9, 0.03, { sh: 0.8 }); for (const [x, y, w, h] of [[-0.5, 1.5, 0.3, 0.42], [-0.12, 1.55, 0.3, 0.42], [0.27, 1.46, 0.3, 0.42], [0.58, 1.55, 0.21, 0.3], [-0.42, 1.13, 0.42, 0.24], [0.1, 1.12, 0.21, 0.3], [0.45, 1.12, 0.4, 0.24]]) F.box('paper', x, y, 0.05, w, h, 0.004, { faces: 's', uv: [0, 0, 1, 1], rz: (r() - 0.5) * 0.05, sh: 0.95 }); for (const y of [0.95, 1.89]) F.box('gray', 0, y, 0.06, 1.62, 0.05, 0.1, { sh: 1.2 }); F.box('gray', 0, 1.42, 0.075, 0.025, 0.9, 0.02, { sh: 1.2 }); F.face('slats', [[-0.95, 2.08, 0.34], [0.95, 2.08, 0.34], [0.95, 2.24, -0.1], [-0.95, 2.24, -0.1]], 1.2); F.box('gray', 0, 2.05, 0.34, 1.9, 0.05, 0.02, { sh: 1.2 }); } yield; yield* lay(B, m, { max: 1.3, no: 'hall high stair' }); yield* lay(B, thin, { max: 3, no: 'hall high stair', open: true });
      yield* academy(B, D);
      const g = B.mesh(); { const F = K.on(g, 0, 0, 0, 0); const w = 2 * GW + 0.24; for (const y of [0.14, 0.86, 1.62]) F.box('iron', 0, y, 0, w, 0.065, 0.05, { sh: 3 }); const n = 27; for (let i = 0; i <= n; i++) F.box('iron', -w / 2 + w * i / n, 0.88, 0, i % 9 ? 0.024 : 0.06, 1.5 + (i % 9 ? 0 : 0.06), i % 9 ? 0.024 : 0.05, { sh: 3, faces: 'nsewt' }); for (const e of [-1.2, 1.2]) F.tube('dark', e, 0.055, 0, 0.055, 0.05, { axis: 'z', seg: 10, sh: 6 }); F.box('iron', -w / 2 + 0.18, 1.0, 0.045, 0.2, 0.12, 0.04, { sh: 4 }); }
      gate = yield* B.add(g, { x: -W - 0.62, z: zg, ry: PI / 2 }); bar = B.wall(flat(-W - 0.7, -W - 0.54, zg - GW, zg + GW)); this.slide(k);
    },
    slide(v) { gate?.set(-W - 0.62, 0, zg - ease(v) * (2 * GW - 0.12), PI / 2); },
    // It's a gate on wheels, and it opens when she gets to it.
    step(E, dt, me) {
      const d = dist(me, -W - 0.4, zg); const inside = me.x < -W - 0.4; const may = home ? ready() : true; const want = may && d < (to ? 3.6 : 2.3) ? 1 : 0; const w = { x: me.x + W + 0.4, z: me.z - zg };
      if (want !== to) { to = want; snd.play('gate', { v: want ? 0.7 : 0.5 * clamp(1.6 / (1 + d * 0.15), 0.2, 1), pan: panOf(Math.atan2(-w.x, w.z) - me.yaw) }); }
      const was = k; k = clamp(k + (to ? dt : -dt) / 1.7, 0, 1); if (k !== was) this.slide(k); const solid = ease(k) < 0.62 && !(to && !inside && ease(k) > 0.5); if (bar && bar.on !== solid) { bar.on = solid; E.rewall(); }
      if (!inside && me.x > -W + 0.5 && !said) { said = true; on?.('out', E); } if (home && may && to && k > 0.8 && me.x < -W + 0.45 && Math.abs(me.z - zg) < GW) on?.('home', E);
    } };
}

// ───────────────────────── the konbini ─────────────────────────
// The lot takes up some of the right side. Everything that's to do with the shop's in F: a is the same as x is inside, and c is out toward the street.
const DEEP = 5; const LOT = 5.4; const zc = -9.9; const X = W + DEEP; const { FRONT } = K; // DEEP: how far back the front of it is. LOT: half as wide as the lot is
export function konbini({ seed = 4, turn = 'left', start = false, dead = false, paper = 0, nobody = false, has = [] } = {}) {
  const end = start || dead; const N = end ? -20.5 : -24; const t = end ? null : turn; const s = turn === 'right' ? 1 : -1; const all = edges(N, t); const right = t === 'right' ? N + SQ : N; const door = zc + FRONT.door; const bright = 1 - 0.62 * paper; let D = null; let next = 1.5 + Math.random() * 3; let times = nobody ? 2 + Math.round(Math.random()) : 0; let stuck = null;
  const P = { name: 'konbini', seed, first: 3, turn: t, N, port: { x: X, z: zc, ry: -PI / 2, w: FRONT.w, h: FRONT.h }, in: { x: 0, z: 0, ry: PI }, out: start ? { x: 0, z: 0, ry: PI } : dead ? null : turned(N, t), path: start ? [[X - 1.6, door], [0, door], [0, 0]] : dead ? [[0, 0], [0, door], [X - 1.6, door]] : [[0, 0], [0, N + W], [s * W, N + W]],
    foot: [[-W, W, N, 0], [W, X + 9.3, zc - LOT - 0.1, zc + LOT + 0.1]], fronts: [all[0], { x: W, z: (zc + LOT + 0.1) / 2, ry: -PI / 2, l: -(zc + LOT + 0.1) }, { x: W, z: (zc - LOT - 0.1 + right) / 2, ry: -PI / 2, l: zc - LOT - 0.1 - right }, end ? { x: 0, z: N, ry: 0, l: SQ, kinds: ['grove', 'store'] } : all[2]], has, noOne: true,
    poles: [end ? { x: -(W - 0.27), z: -1.6, ry: PI / 2, horn: true } : { x: -s * (W - 0.27), z: N + SQ - 0.5, ry: s * PI / 2, can: true, horn: true }], solids: [{ x0: X + 0.1, x1: X + 9, z0: zc - 5, z1: zc + 5, h: 3.8 }],
    lamps: [...[-3.3, -1.1, 1.1, 3.3].map((a) => ({ x: X - 0.75, y: 2.35, z: zc + a, i: 1.75 * bright, k: 0.075 })), { x: W + 0.62, y: 4.4, z: zc + 4.72, i: 1.1, k: 0.12 }],
    walls: [], glass: null,
    * build(B) {
      const m = B.mesh(); const r = B.r; const T = { x: X, z: zc, ry: -PI / 2 }; const F = K.on(m, T.x, 0, T.z, T.ry); yield* road(B, m, N, t);
      m.quad('asphalt', [W, 0.001, zc + LOT], [X, 0.001, zc + LOT], [X, 0.001, zc - LOT], [W, 0.001, zc - LOT], { sh: 1.1 }); F.box('gray', 0, 0.02, 0.62, 2 * LOT, 0.04, 1.24, { sh: 0.85, faces: 'nsewt' }); for (const a of [-4.9, -2.3, 0.3]) F.quad('plaster', [a - 0.06, 0.006, DEEP - 0.5], [a + 0.06, 0.006, DEEP - 0.5], [a + 0.06, 0.006, 1.26], [a - 0.06, 0.006, 1.26], { sh: 1.7 }); for (const a of [-3.6, -1.0]) for (const e of [-0.6, 0.6]) F.pad('plaster', a + e, 0.055, 1.85, 0.62, 0.11, 0.15, { r: 0.03, sh: 1.5 });
      // The building's one floor high, and all of the front of it's lit up. There are two stripes along the top, and that's all. Nothing on it's thinner than a dot is from across the street, or it'd flicker.
      F.box('plaster', 0, 1.95, -4.6, 10.2, 3.9, 9.1, { sh: 0.9, faces: 'new' }); for (const e of [-1, 1]) F.box('plaster', e * (FRONT.w / 2 + 0.5), 1.95, 0, 1.0, 3.9, 0.12, { sh: 1.0 }); F.box('gray', 0, 3.96, -4.6, 10.4, 0.1, 9.3, { sh: 0.8 }); F.box('gray', 0, 3.74, 0.3, 10.3, 0.1, 0.9, { sh: 1 }); F.box('gray', 0, 3.85, 0, 10.2, 0.14, 0.08, { sh: 0.8, faces: 's' }); { const q = (y0, y1, c, sh) => { const w = 5.1 + c - 0.7; F.quad('lum', [-w, y0, c], [w, y0, c], [w, y1, c], [-w, y1, c], { sh }); for (const e of [-1, 1]) { const x = e * (5.1 + c - 0.7); F.quad('lum', [x, y0, c], [x, y0, 0.06], [x, y1, 0.06], [x, y1, c], { sh: sh * 0.9 }); } }; const c = 0.7; q(2.72, 3.69, c, 0.92); q(2.87, 3.07, c + 0.014, 0.09); q(3.36, 3.56, c + 0.014, 0.27); for (const e of [-3.06, -1.02, 1.02, 3.06]) F.box('dark', e, 3.2, c + 0.026, 0.026, 0.96, 0.004, { sh: 2, faces: 's' }); } F.quad('lum', [-5.1, 2.72, 0.06], [5.1, 2.72, 0.06], [5.1, 2.72, 0.7], [-5.1, 2.72, 0.7], { sh: 0.42 }); for (const a of [-3.6, -1.2, 1.3, 3.6]) F.quad('lum', [a - 0.55, 2.715, 0.3], [a + 0.55, 2.715, 0.3], [a + 0.55, 2.715, 0.46], [a - 0.55, 2.715, 0.46], { sh: 1 }); yield;
      // Bins with a different hole in each of them, something to put your cigarette out in, and the machinery on the roof.
      for (const [i, a] of [2.52, 3.06, 3.6].entries()) { F.box('gray', a, 0.5, 0.36, 0.5, 0.92, 0.46, { sh: 1.15 }); F.box('dark', a, 0.98, 0.36, 0.51, 0.06, 0.47, { sh: 4 }); F.box('dark', a, 0.055, 0.36, 0.48, 0.04, 0.44, { sh: 2 }); if (i === 1) F.box('black', a, 0.8, 0.595, 0.34, 0.12, 0.004, { faces: 's' }); else for (const e of [-0.09, 0.09]) F.tube('black', a + e, 0.8, 0.594, 0.062, 0.004, { axis: 'z', seg: 14 }); F.box('white', a, 0.6, 0.595, 0.3, 0.1, 0.004, { sh: 0.7, faces: 's' }); F.box('dark', a, 0.4, 0.594, 0.44, 0.008, 0.004, { sh: 2, faces: 's' }); }
      F.tube('gray', 4.42, 0.4, 0.5, 0.13, 0.72, { seg: 14, sh: 1.3 }); F.tube('dark', 4.42, 0.77, 0.5, 0.15, 0.05, { seg: 14, sh: 4 }); F.tube('sand', 4.42, 0.79, 0.5, 0.12, 0.02, { seg: 12, sh: 1 }); for (const a of [-3, -1.4]) { F.box('gray', a, 4.45, -3.4, 1.2, 0.9, 0.8, { sh: 0.8 }); F.tube('dark', a, 4.91, -3.4, 0.32, 0.03, { seg: 14, sh: 3 }); }
      // A sign on a pole that you can see from the end of the street. It's got the same stripes on it.
      { const P = F.sub(4.72, 0, DEEP - 0.62, Math.PI / 2); P.tube('gray', 0, 2.2, 0, 0.075, 4.4, { seg: 10, sh: 1.2 }); P.box('gray', 0, 4.95, 0, 1.3, 1.36, 0.26, { sh: 1.1 }); for (const e of [-1, 1]) { const q = (y0, y1, sh, c = 0) => P.quad('lum', [-0.6, y0, e * (0.134 + c)], [0.6, y0, e * (0.134 + c)], [0.6, y1, e * (0.134 + c)], [-0.6, y1, e * (0.134 + c)], { sh }); q(4.32, 5.58, 0.92); q(4.52, 4.78, 0.09, 0.014); q(5.12, 5.38, 0.27, 0.014); } }
      // A phone box that nobody uses.
      { const P = F.sub(-4.72, 0, DEEP - 0.95, -Math.PI / 2 + Math.PI); const s = 0.46; P.box('gray', 0, 0.05, 0, 2 * s, 0.1, 2 * s, { sh: 1 }); P.box('gray', 0, 2.24, 0, 2 * s + 0.06, 0.16, 2 * s + 0.06, { sh: 1.3 }); P.quad('lum', [-s, 2.155, s], [s, 2.155, s], [s, 2.155, -s], [-s, 2.155, -s], { sh: 0.95 }); for (const [x, z] of [[-s, -s], [s, -s], [s, s], [-s, s]]) P.box('gray', x, 1.12, z, 0.05, 2.1, 0.05, { sh: 1.5 }); for (const y of [0.14, 0.72, 2.1]) { P.box('gray', 0, y, -s, 2 * s, 0.04, 0.03, { sh: 1.4 }); for (const e of [-s, s]) P.box('gray', e, y, 0, 0.03, 0.04, 2 * s, { sh: 1.4 }); } for (const x of [-s + 0.04, 0, s - 0.04]) P.box('gray', x, 1.12, s, 0.035, 2.0, 0.03, { sh: 1.4 }); P.box('gray', 0, 0.86, -s + 0.18, 0.72, 0.03, 0.32, { sh: 1.4 }); P.box('gray', 0, 1.35, -s + 0.02, 0.62, 0.95, 0.03, { sh: 1.0 }); const [x, , z] = P.P(0, 0, -s + 0.05); payphone(m, x, z, P.ry); }
      for (const e of [-1, 1]) K.run(K.on(m, (W + X) / 2, 0, zc + e * (LOT + 0.02), e > 0 ? PI : 0), DEEP, 'block', r); yield; yield* B.add(m);
      // The glass, and the door in it.
      const w = B.world(T.x, T.z); const G0 = { items: [], walls: [] }; D = P.glass = K.glass(B.G, G0, { x: w.x, z: w.z, ry: T.ry + B.C.T.ry }); for (const it of G0.items) B.raw(Object.assign(it, { kept: true })); B.C.shut = G0; const dw = B.world(X, door); D.bear = (E) => bearing(E.cam, dw.x, dw.z);
      // The same sheet of paper on the inside of it, over and over, with the light coming through.
      if (paper) { const g = B.mesh(); const Q = K.on(g, T.x, 0, T.z, T.ry); for (const [p0, p1] of [[-4.0, -2.49], [-2.41, -0.84], [-0.76, 0.42], [2.18, 4.04]]) sheets(Q, p0, p1, r, paper); yield* B.add(g); stuck = [mesh(), mesh()].map((l) => { sheets(K.on(l, 0, 0, 0, 0), 0.04, 0.76, r, paper, 0.02); return B.raw(B.G.mesh(l)); }); D.also = stuck; D.reset(); }
      const f = (p0, p1, c0, c1) => { const [x0, x1, z0, z1] = [X - c1, X - c0, zc + p0, zc + p1]; return flat(x0, x1, z0, z1); }; for (const w1 of [flat(W, X, zc + LOT, zc + LOT + 0.2), flat(W, X, zc - LOT - 0.2, zc - LOT), f(-LOT, -FRONT.w / 2, -0.1, 0.1), f(FRONT.w / 2, LOT, -0.1, 0.1), f(2.24, 3.88, 0, 0.62), f(4.26, 4.6, 0.3, 0.68), f(4.6, 4.84, DEEP - 0.76, DEEP - 0.5), f(-5.22, -4.22, DEEP - 1.46, DEEP - 0.44)]) B.wall(w1);
    },
    step(E, dt, me) {
      if (!D) return; const [a, c] = [me.z - zc, X - me.x]; const d = Math.hypot(a - FRONT.door, c); D.tend(E, dt, a, c); if (!times || D.open || d > 15) return;
      // It opens for nobody, and it plays its jingle, and then it shuts. A while later it does that again.
      if ((next -= dt) <= 0 && D.k <= 0) { times -= 1; next = 6 + Math.random() * 6; D.set(E, true, d, panOf(D.bear(E)), 'nobody'); D.wait = 1.3 + Math.random() * 1.2; }
    } };
  return P;
}
function sheets(Q, a0, a1, r, k, c = 0.018) {
  const n = Math.max(1, Math.round((a1 - a0) / 0.41)); const step = (a1 - a0) / n; for (let i = 0; i < n; i++) for (const y of [0.44, 1.03, 1.62]) { if (r() > 0.45 + k * 0.5) continue; const [a, b, z] = [a0 + (i + 0.5) * step + (r() - 0.5) * 0.03, y + (r() - 0.5) * 0.06, c + r() * 0.006]; const t = (r() - 0.5) * 0.09; const [cs, sn] = [Math.cos(t), Math.sin(t)]; const [w, h] = [0.4, 0.57]; const v = 0.3 + r() * 0.12;
    const q = (x0, x1, y0, y1, e, sh, mat = 'lum') => { const p = (u, v2) => [a + (u * cs - v2 * sn) , b + u * sn + v2 * cs, z + e]; Q.quad(mat, p(x0 * w, y0 * h), p(x1 * w, y0 * h), p(x1 * w, y1 * h), p(x0 * w, y1 * h), { sh }); };
    q(-0.5, 0.5, -0.5, 0.5, 0, v); q(-0.4, 0.4, 0.36, 0.45, 0.003, 1, 'ink'); q(-0.27, 0.27, -0.14, 0.3, 0.003, 1, 'ink'); for (const [x, u] of [[0.38, -0.2], [0.3, -0.265], [0.36, -0.33], [0.2, -0.395]]) q(-0.38, x, u - 0.018, u + 0.012, 0.003, 0.06); }
}
