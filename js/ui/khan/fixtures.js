// What's fixed to the walls of a school, and what stands around in one (Agnes Khan's horror, docs/khan/HORROR9.md).
// Each one goes into a mesh at x, y, z, turned by ry, with its back to the wall behind it: +z is out into the room.
// Lengths are meters, and they're the real ones.
//
//   lever(m, P, { back })              a door handle, around the pin that it turns on. keyplate(m, P)   what's behind it
//   payphone(m, x, z, ry, { off })     the green kind that takes a card. off: the handset's hanging down on its cord. callLamp: the light over it
//   basin(m, x, z, ry, { soap })       one sink on a wall, with a mirror's worth of space over it → (g) puts the water that's running into it in g
//   trough(m, x, z, ry, { n })         the long one in a school corridor, with a row of taps
//   tap(m, P, { up, lever })           one tap, in somebody else's own meters (P: at() of models.js)
//   desk seat                          a classroom's · teacher(m, …)    the big one at the front
//   slate(m, x, z, ry, { w })          a blackboard, with its tray and what's in it
//   cubby(m, …) locker(m, …) extinguisher(m, …) speaker(m, …) wallClock(m, …) radiator(m, …) stove(m, …)
import { at, ring, cord } from './models.js';
import { skin, turned, bar } from './shape.js';
import { deskAt, seatAt, teacherAt, slateAt, speakerAt, clockAt, cubbyAt, lockerAt, extinguisherAt, stoveAt, leverAt, plateAt, phoneAt, tapAt, soapAt, trapAt, panAt, scrubber, put } from './fittings.js';

const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
// A wire that's wound up: along these points, `turns` times around, r wide.
export function coil(m, mat, pts, turns, r, w, { sh = 1, n: sides = 4 } = {}) {
  const n = turns * 9; const P = (t) => { const f = t * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(f)); return pts[i].map((v, j) => mix(v, pts[i + 1][j], f - i)); };
  const out = []; for (let i = 0; i <= n; i++) { const t = i / n; const [a, b] = [P(Math.max(0, t - 0.01)), P(Math.min(1, t + 0.01))]; const d = b.map((v, j) => v - a[j]); const l = Math.hypot(...d) || 1; const u = d.map((v) => v / l); const s = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; const e = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]]; const k = Math.hypot(...e); const f = e.map((v) => v / k); const q = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]; const c = P(t); const g = t * turns * TAU; const z = r * Math.min(1, t * 14, (1 - t) * 14); out.push([0, 1, 2].map((j) => c[j] + (f[j] * Math.cos(g) + q[j] * Math.sin(g)) * z)); }
  cord(m, mat, out, w, { sh, n: sides });
}
// ───────────────────────── a door handle ─────────────────────────
// The pin's at 0, 0, 0 and the handle points along -x, toward the hinge. +z is out of the door. back: there's one on the other side as well.
// Both of them go around a mirror of themselves for the other side (fittings.js).
export function lever(m, P, { back = true, sh = 4.4 } = {}) { for (const s of back ? [1, -1] : [1]) leverAt(m, (a, b, c) => P(a, b, s * c), { sh: sh / 4.4 }); }
export function keyplate(m, P, { back = true, sh = 2.7 } = {}) { for (const s of back ? [1, -1] : [1]) plateAt(m, (a, b, c) => P(a * s, b, s * c), { sh: sh / 2.7 }); }
export function payphone(m, x, z, ry, { off = false } = {}) {
  const P = at(x, 1.34, z, ry); const from = [P(-0.098, -0.225, 0.112), P(-0.098, -0.262, 0.112)]; let end;
  // The handset's in its cup, or it's hanging down on the cord. That's been pulled a lot, and it isn't wound as close at the end.
  if (off) { const Q = at(...P(-0.092, -0.72, 0.12), ry + 0.8, 0, 0.16); phoneAt(m, P, Q); end = Q(0, 0.12, 0.013); const mid = [0.3, 0.62].map((t) => from[1].map((v, i) => mix(v, end[i], t))); coil(m, 'dark', [from[1], ...mid, end], 34, 0.0062, 0.0024, { sh: 6.5, n: 3 }); }
  else { const Q = at(...P(-0.098, 0.008, 0.182), ry + Math.PI); phoneAt(m, P, (a, b, c) => Q(a, -b, c)); end = Q(0, -0.12, 0.013); const pts = Array.from({ length: 12 }, (_, i) => { const t = i / 11; return P(-0.098 + 0.03 * Math.sin(Math.PI * t), -0.262 - 0.15 * Math.sin(Math.PI * t) ** 0.8 + 0.15 * t, 0.112 + 0.057 * t); }); pts[11] = end; coil(m, 'dark', pts, 30, 0.0062, 0.0024, { sh: 6.5, n: 3 }); }
  cord(m, 'dark', from, 0.0045, { sh: 6 });
}

export const callLamp = (m, x, z, ry) => m.tube('glow', ...at(x, 1.34, z, ry)(0, 0.37, 0.13), 0.011, 0.27, { axis: 'x', ry, seg: 7 });

// ───────────────────────── water ─────────────────────────
// A tap on a wall: a flange, a valve with a cross on it, and a spout that's bent over. up: it's been turned to point up.
export function tap(m, P, { up = false, reach = 0.115 } = {}) {
  const d = up ? -1 : 1; const bend = Array.from({ length: 9 }, (_, i) => { const t = i / 8 * Math.PI * 0.62; return [0, d * (0.02 * Math.sin(t) * 1.1 - 0.036 * (1 - Math.cos(t)) * 0.9) + d * 0.004, 0.064 + reach * 0.62 * Math.sin(t * 0.8)]; }); const [e0, e1] = [bend[7], bend[8]]; const k = 0.012 / Math.hypot(e1[1] - e0[1], e1[2] - e0[2]); const q = [0, e1[1] + (e1[1] - e0[1]) * k, e1[2] + (e1[2] - e0[2]) * k];
  tapAt(m, P, bend, q, { up, reach }); return { end: q, dir: [0, (e1[1] - e0[1]) * k / 0.012, (e1[2] - e0[2]) * k / 0.012] };
}
const soap = (m, P, x, y, z) => soapAt(m, (a, b, c) => P(x + a, y + b, z + c));
// One basin: thrown in one piece, with a rim, a shelf at the back for the tap, a bowl, and a hole to run out of.
export function basin(m, x, z, ry, { soap: bar2 = false, y = 0.8 } = {}) {
  const P = at(x, y, z, ry); const n = 30; const T = at(...P(0, 0.075, 0.0), ry); const shape = (rx, rz, c0, b, e = 0.62) => ring(n, (t) => { const [c, s] = [Math.cos(t), Math.sin(t)]; return P(rx * Math.sign(c) * Math.abs(c) ** e, b, Math.max(0.003, c0 + rz * Math.sign(s) * Math.abs(s) ** e)); });
  m.loft('glaze', [shape(0.05, 0.05, 0.2, -0.202, 0.95), shape(0.13, 0.12, 0.175, -0.19, 0.9), shape(0.178, 0.16, 0.188, -0.145, 0.8), shape(0.212, 0.19, 0.203, -0.085, 0.7), shape(0.233, 0.209, 0.212, -0.04), shape(0.2385, 0.2125, 0.216, -0.028), shape(0.2455, 0.2185, 0.219, -0.018), shape(0.2465, 0.2195, 0.219, 0.002), shape(0.241, 0.2145, 0.219, 0.014), shape(0.228, 0.202, 0.2195, 0.0165)], { sh: [0.4, 0.55, 0.68, 0.82, 0.95, 0.6, 1.08, 1.18, 1.22, 1.12], ends: '0' });
  // The bowl, with a lip that keeps the water in, and what's left of a stain under the tap.
  const bowl = (rx, rz, b, c0 = 0.252) => ring(n, (t) => P(rx * Math.cos(t), b, c0 + rz * Math.sin(t))); m.loft('glaze', [shape(0.228, 0.202, 0.2195, 0.0165), shape(0.215, 0.188, 0.2215, 0.009), bowl(0.2, 0.15, 0.0065, 0.25), bowl(0.192, 0.143, 0.0015), bowl(0.183, 0.135, -0.022), bowl(0.158, 0.115, -0.074), bowl(0.12, 0.088, -0.106), bowl(0.07, 0.053, -0.125), bowl(0.034, 0.03, -0.132)], { sh: [1.12, 0.96, 1.08, 1.0, 0.82, 0.7, 0.63, 0.55, 0.42] }); skin(m, 'glaze', P, (u, v) => { const t = Math.PI * 1.5 + (u - 0.5) * 0.32; const q = v; const [rx, rz, b] = [mix(0.184, 0.05, q), mix(0.1355, 0.042, q), mix(-0.02, -0.128, q ** 1.5) + 0.0016]; return [rx * Math.cos(t), b - 0.012 * Math.sin(q * Math.PI) - 0.002, 0.2535 + rz * Math.sin(t)]; }, 3, 5, { sh: (u, v) => 0.7 - 0.42 * Math.sin(u * Math.PI) * (0.5 + 0.5 * v) });
  turned(m, 'chrome', P, [[-0.1305, 0.036], [-0.1265, 0.034], [-0.1265, 0.026], [-0.1295, 0.024]], { c: 0.252, seg: 14, sh: 1.4 }); m.loft('black', [0.0245, 0.001].map((r) => ring(12, (t) => P(r * Math.cos(t), -0.1285, 0.252 + r * Math.sin(t)))), {}); for (const e of [0, 1]) bar(m, 'chrome', P, [[e ? 0 : -0.026, -0.1268, e ? 0.226 : 0.252], [e ? 0 : 0.026, -0.1268, e ? 0.278 : 0.252]], 0.004, 0.002, { sh: 1.4 });
  // The hole that it runs over into, before it runs over the edge.
  turned(m, 'chrome', (a, b, c) => P(a, -0.03 + b * 0.97 + c * 0.24, 0.119 + c * 0.97 - b * 0.24), [[0.0005, 0.0135], [0.004, 0.0125], [0.0045, 0.0085]], { axis: 'z', seg: 12, sh: 1.3 }); m.loft('black', [0.0086, 0.0005].map((r) => ring(9, (t) => { const [a, b, c] = [r * Math.cos(t), r * Math.sin(t), 0.0035]; return P(a, -0.03 + b * 0.97 + c * 0.24, 0.119 + c * 0.97 - b * 0.24); })), {});
  // The tap, and a rubber plug on a chain of beads that's hanging over the edge.
  const { end, dir } = tap(m, T, { reach: 0.15 }); const chain = Array.from({ length: 21 }, (_, i) => { const t = i / 20; return [0.085 + 0.055 * Math.sin(t * 1.7), 0.0165 + 0.012 * Math.sin(Math.PI * t) - 0.06 * t * t, 0.06 + 0.118 * t]; }); for (const p of chain) turned(m, 'chrome', P, [[-0.0026, 0.0009], [0, 0.0027], [0.0026, 0.0009]], { a: p[0], b: p[1], c: p[2], seg: 4, sh: 1.6 }); turned(m, 'rubber', put(P, 0.139, -0.052, 0.181), [[-0.011, 0.0185], [0.004, 0.0215], [0.009, 0.0215], [0.011, 0.017], [0.0095, 0.008]], { seg: 12, sh: 1.9, caps: '01' }); if (bar2) soap(m, T, 0.012, -0.004, 0.056);
  turned(m, 'chrome', P, [[0.0145, 0.0062], [0.018, 0.0058], [0.021, 0.0035]], { a: 0.085, c: 0.06, seg: 8, sh: 1.4, caps: '1' }); trapAt(m, P);
  // What comes out of it, into another mesh: it leaves the spout the way that the spout's pointing, it's a little thinner lower down, and it spreads out at the bottom of the bowl.
  return (g) => { const n = 7; const [y0, c0] = [end[1] + 0.075 + 0.004, end[2] - 0.001]; const y1 = -0.122; const pts = Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [0, y0 + (y1 - y0) * k, c0 + 0.055 * dir[2] * Math.sqrt(k)]; });
    g.loft('ice', pts.map(([a, b, c], i) => ring(9, (t) => P(a + 0.0078 * (1 - 0.32 * i / n) * Math.cos(t), b, c + 0.0078 * (1 - 0.32 * i / n) * Math.sin(t)))), { sh: 1, ends: '01' }); const [, , cz] = pts[n]; for (const [q0, q1, b] of [[0.012, 0.03, 0.002], [0.036, 0.042, -0.001]]) g.loft('ice', [ring(14, (t) => P(q0 * Math.cos(t), y1 + b, cz + q0 * 0.8 * Math.sin(t))), ring(14, (t) => P(q1 * Math.cos(t), y1 + b + 0.002, cz + q1 * 0.8 * Math.sin(t)))], { sh: 0.8 }); };
}
// The long sink in a school corridor: tiles on the front of it, a steel trough, and a tap for each of them. up: which ones point up.
export function trough(m, x, z, ry, { n = 5, up = [1], step = 0.56 } = {}) {
  const P = at(x, 0, z, ry); const w = n * step + 0.16; const h = w / 2; const Q = (mat, a, b, c, d, o) => m.quad(mat, P(...a), P(...b), P(...c), P(...d), o); const D = 0.5; const [top, deep] = [0.72, 0.53];
  Q('tile', [-h, 0.06, D], [h, 0.06, D], [h, top - 0.02, D], [-h, top - 0.02, D], { sh: [0.6, 0.6, 1, 1] }); for (const s of [-1, 1]) Q('tile', s < 0 ? [-h, 0, 0] : [h, 0, D], s < 0 ? [-h, 0, D] : [h, 0, 0], s < 0 ? [-h, top - 0.02, D] : [h, top - 0.02, 0], s < 0 ? [-h, top - 0.02, 0] : [h, top - 0.02, D], { sh: [0.55, 0.55, 0.9, 0.9] }); Q('tile', [-h, top, 0.004], [h, top, 0.004], [h, 1.42, 0.004], [-h, 1.42, 0.004], { sh: 0.95 });
  // There's room for her toes under it. The tiles stop at a strip of steel, and that's come away at one end.
  Q('dark', [-h, 0, D - 0.05], [h, 0, D - 0.05], [h, 0.06, D - 0.05], [-h, 0.06, D - 0.05], { sh: 3 }); Q('dark', [-h, 0.06, D - 0.05], [h, 0.06, D - 0.05], [h, 0.06, D], [-h, 0.06, D], { sh: 2 }); bar(m, 'chrome', P, [[-h, 1.424, 0.008], [0, 1.424, 0.008], [h - 0.3, 1.424, 0.008], [h, 1.432, 0.02]], 0.014, 0.016, { sh: 1.2 }); for (const s of [-1, 1]) bar(m, 'chrome', P, [[s * h, top, 0.006], [s * h, 1.42, 0.006]], 0.012, 0.01, { sh: 1.1, up: [0, 0, 1] });
  panAt(m, P, h, D, top, deep);
  // The pipe, held to the wall every so often, and it goes into the floor at one end.
  turned(m, 'chrome', P, [[-h + 0.03, 0.0125], [h - 0.03, 0.0125]], { axis: 'x', a: 0, b: 1.03, c: 0.022, seg: 9, sh: 1 }); for (const s of [-1, 1]) turned(m, 'chrome', P, [[-0.012, 0.0165], [0.012, 0.0165], [0.015, 0.009]], { axis: 'x', a: s * (h - 0.03), b: 1.03, c: 0.022, seg: 6, sh: 1.2, caps: '01' }); for (let i = 1; i < n; i += 2) { const X = -h + 0.08 + i * step; bar(m, 'chrome', P, [[X, 1.006, 0.007], [X, 1.013, 0.02], [X, 1.018, 0.032], [X, 1.03, 0.037], [X, 1.042, 0.032], [X, 1.047, 0.02], [X, 1.054, 0.007]], 0.016, 0.0025, { sh: 1.3, up: [0, 0, 1] }); }
  const spots = []; for (let i = 0; i < n; i++) { const X = -h + 0.08 + (i + 0.5) * step; const T = at(...P(X, 1.03, 0.022), ry); turned(m, 'chrome', P, [[-0.019, 0.0135], [-0.019, 0.0185], [-0.009, 0.0185], [-0.006, 0.0165], [0.006, 0.0165], [0.009, 0.0185], [0.019, 0.0185], [0.019, 0.0135]], { axis: 'x', a: X, b: 1.03, c: 0.022, seg: 8, sh: 1.15 }); tap(m, T, { up: up.includes(i), reach: 0.13 }); if (i % 2 === 0) soap(m, T, 0.004, -0.004, 0.056); spots.push(P(X, 0.98, 0.13)); }
  scrubber(m, put(P, h - 0.22, top + 0.021, 0.482, 0.5));
  return { spots, w, wall: { x: P(0, 0, D / 2)[0], z: P(0, 0, D / 2)[2], hw: h, hd: D / 2, ry } };
}

// ───────────────────────── a classroom ─────────────────────────
// One desk, and there are three kinds of them (fittings.js). ry: which way whoever's sitting there looks (0: toward -z).
export const desk = (m, x, z, ry = 0, { sh = 1, y = 0, kind = 1 } = {}) => deskAt(m, at(x, y, z, ry), { sh, kind });
// And its chair. up: it's been put on the desk upside down, the way they are when somebody's going to sweep.
export const seat = (m, x, z, ry = 0, { sh = 1, y = 0, up = false, kind = 0 } = {}) => seatAt(m, up ? at(x, y + 1.155, z, ry, 0, Math.PI) : at(x, y, z, ry), { sh, kind });
// The one at the front: a step, and a tall desk with a sloping top on it.
export const teacher = (m, x, z, ry = 0, { sh = 1 } = {}) => teacherAt(m, at(x, 0, z, ry), { sh });
// A blackboard: three panels in a frame, with the dust where it's been wiped, a tray, chalk, and two felt wipers.
export function slate(m, x, y, z, ry, { w = 3.6, h = 1.2 } = {}) {
  const P = at(x, y, z, ry); m.quad('slate', P(-w / 2, 0, 0.022), P(w / 2, 0, 0.022), P(w / 2, h, 0.022), P(-w / 2, h, 0.022)); slateAt(m, P, w, h);
}
// A box on the wall over the blackboard, and there's a loudspeaker in it.
export const speaker = (m, x, y, z, ry) => speakerAt(m, at(x, y, z, ry));
export const wallClock = (m, x, y, z, ry, o) => clockAt(m, at(x, y, z, ry), o);
// Pigeonholes: `n` across and `k` down, open at the front. bags: which of them have still got something in them.
export function cubby(m, x, z, ry, { n = 8, k = 3, s = 0.36, d = 0.36, bags = [] } = {}) {
  const P = at(x, 0, z, ry); const w = n * s; cubbyAt(m, P, { n, k, s, d, bags }); return { x: P(0, 0, d / 2)[0], z: P(0, 0, d / 2)[2], hw: w / 2, hd: d / 2, ry };
}
// A steel cupboard that brooms are kept in.
export const locker = (m, x, z, ry, { w = 0.46, h = 1.78, d = 0.5, sh = 1 } = {}) => lockerAt(m, at(x, 0, z, ry), { w, h, d, sh, kind: Math.abs(Math.round((x + z) * 10)) });
export const extinguisher = (m, x, z, ry) => extinguisherAt(m, at(x, 0, z, ry));
// An oil heater in a guard, for a room that hasn't got anything better.
export const stove = (m, x, z, ry) => stoveAt(m, at(x, 0, z, ry));
