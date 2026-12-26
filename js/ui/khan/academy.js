// The academy's dormitory and the garden in front of it, for the two ends of the walk for the milk (dorm() in ends.js has the street, the wall and the gate).
//
// It's five floors and forty-three meters, and from the gate she can't see both ends of it. On the right there's a tower with the stairs in it, then the brick part
// that the way in is under, then open corridors with a railing, more stairs, and at the far end a wing with two floors that comes forward.
//
//   AC                               where everything is: a goes along the building, c comes out toward the street, and 0, 0 is the middle of the gate
//   solids(R) · lamps(P) · walls(R)  for town.js. R(a0, a1, c0, c1, more) → { x0, x1, z0, z1, ...more } and P(a, c) → [x, z] turn it into the place's own meters
//   step(c)                          how high the ground is there: there are two steps up to the door
//   lay(B, m, o)                     paints a part of it with only the lamps and the shadows that matter to it
//   *academy(B, D)                   makes all of it. D: on() of street.js, standing in the gate with its back to the street
import { K } from './town.js';
import { textures, seeded } from './places.js';
import { clamp } from './view.js';
import * as O from './outdoor.js';

const TAU = Math.PI * 2; const mix = (a, b, t) => a + (b - a) * t;
const BAY = 3.6; const FL = [0.3, 3.7, 6.9, 10.1, 13.3]; const ROOF = 16.5; const PAR = 17.5; // FL: how high each floor is
export const AC = { C: -14.5, left: -34.2, right: 9, deep: 10, side: 9.42, end: -34.75, tower: 20.4, wing: { a0: -34.2, a1: -23.4, c: -5, h: 7.3 }, stairs: { a0: -23.4, a1: -19.8 }, brick: 5.4, path: 1.5, keep: 3, from: 8.1 };
const { C, wing: WG, stairs: ST, brick: BR } = AC; const HALL = { w: 4.2, d: 4.4, h: 3.35 }; const CAN = { w: 4.9, c0: 0.4, c1: 4.3, y: 3.5 };

export const step = (c) => 0.15 * clamp((C + 3.55 - c) / 0.3, 0, 1) + 0.15 * clamp((C + 3.05 - c) / 0.3, 0, 1);
export const solids = (R) => [
  R(AC.left, -BR, C - AC.deep, C - 1.52, { h: ROOF }), R(ST.a1, -BR, C - 1.52, C - 0.04, { h: FL[1] - 0.22 }), R(ST.a0, ST.a1, C - 1.52, C + 0.36, { h: PAR + 0.8 }),
  R(-BR, BR, C - AC.deep, C + 0.38, { h: PAR, y0: HALL.h + 0.08 }), R(-BR, -HALL.w, C - AC.deep, C + 0.38, { h: PAR }), R(HALL.w, BR, C - AC.deep, C + 0.38, { h: PAR }), R(-HALL.w, HALL.w, C - AC.deep, C - HALL.d, { h: PAR }), R(BR, AC.right, C - AC.deep, C - 3.5, { h: ROOF + 0.9 }), R(BR, AC.right, C - 3.6, C + 0.08, { h: AC.tower }),
  // The floors of the corridors. The light from one of them doesn't get to the next.
  ...FL.slice(1).map((y) => R(ST.a1, -BR, C - 1.52, C - 0.02, { y0: y - 0.18, h: y - 0.02 })), ...[2, 4].map((f) => R(ST.a1, -BR, C - 0.12, C - 0.02, { y0: FL[f] - 0.18, h: FL[f] + 1.0 })),
  R(-CAN.w, CAN.w, C + CAN.c0, C + CAN.c1 - 0.02, { y0: CAN.y + 0.02, h: CAN.y + 0.36 }), R(WG.a0, WG.a1, C - 0.1, WG.c, { h: WG.h }), R(AC.side - 0.06, AC.side + 0.06, C - AC.deep, -0.1, { h: 1.8 }), R(-16.4, -6.6, C + 0.75, C + 1.45, { h: 0.86 }),
];
export const lamps = (P) => Object.entries(LAMPS).map(([is, [a, y, c, i, k]]) => { const [x, z] = P(a, c); return { x, y, z, i, k, is }; });
const LAMPS = { door: [0, 3.2, C + 2.5, 2.1, 0.15], hall: [0, 3.05, C - 1.7, 1.25, 0.14], low: [-14.4, FL[2] + 2.62, C - 0.8, 1.4, 0.13], high: [-10.8, FL[4] + 2.62, C - 0.8, 1.1, 0.14], stair: [7.2, 9.6, C + 1.6, 0.6, 0.12], wing: [WG.a1 + 0.55, 2.7, -11.6, 1.0, 0.13], lawn: [-7.4, 3.55, -6.2, 1.8, 0.15] };
export const walls = (R) => { const k = AC.keep; return [R(-9, 9, C - 0.3, C + 0.12), R(-k - 0.4, -k, C, 0), R(k, k + 0.4, C, 0), ...[-1, 1].map((e) => R(e * 1.9 - 0.05, e * 1.9 + 0.05, C + 1.6, C + 3.7))]; };

// ───────────────────────── what grows ─────────────────────────
// Blades of grass on a card, with gaps between them. It's worked out once, the same as the leaves in street.js. Along the bottom there's a strip without any gaps, for blades that aren't on a card.
const UP = [0, 2, 0]; // The light gets to all of it the way that it gets to the ground, and a normal that's twice as long means no ink around it (gl.js). Otherwise it's only noise
function* stock() {
  const t = textures('grass'); const u0 = textures('lawn'); if (t.canvas && u0.canvas) return; const N = 256; const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); const r = seeded(2203); const n = 105;
  for (let i = 0; i < n; i++) { const x = N * (0.03 + 0.94 * r()); const end = Math.min(1, Math.min(x, N - x) / (N * 0.16)); const h = N * (0.3 + 0.68 * r() ** 1.2) * (0.5 + 0.5 * end) * (1 - 0.4 * i / n); const lean = (r() - 0.5) * N * 0.24; const s = Math.round(26 + 215 * (0.2 + 0.8 * i / n) * (0.25 + 0.75 * r())); const w = 2.3 + 2.3 * r(); const k = g.createLinearGradient(0, N, 0, N - h); k.addColorStop(0, `rgb(${s >> 2},${s >> 2},${s >> 2})`); k.addColorStop(0.7, `rgb(${s},${s},${s})`); g.fillStyle = k; g.beginPath(); g.moveTo(x - w, N); g.quadraticCurveTo(x - w * 0.8 + lean * 0.3, N - h * 0.6, x + lean, N - h); g.quadraticCurveTo(x + w * 0.8 + lean * 0.3, N - h * 0.55, x + w, N); g.fill(); }
  g.fillStyle = '#969696'; g.fillRect(0, N - 4, N, 4);
  yield;
  // And the lawn from above: short blades that lie all over each other, the lightest ones on top. It goes on at every edge of itself.
  const M = 512; const d = document.createElement('canvas'); d.width = d.height = M; const l = d.getContext('2d'); l.fillStyle = '#141414'; l.fillRect(0, 0, M, M); l.lineCap = 'round'; const all = 5200;
  for (let i = 0; i < all; i++) { const [x, y] = [r() * M, r() * M]; const a = r() * TAU; const len = 16 + r() * 22; const bend = (r() - 0.5) * 12; const patch = 0.72 + 0.28 * Math.sin(x / M * TAU + 1) * Math.sin(y / M * TAU * 2); const s = Math.round((22 + 150 * (i / all) ** 1.6 * (0.3 + 0.7 * r())) * patch); l.strokeStyle = `rgb(${s},${s},${s})`; l.lineWidth = 1.7 + r() * 1.7; for (const ox of [-M, 0, M]) for (const oy of [-M, 0, M]) { const [u, v] = [x + ox, y + oy]; if (u < -50 || v < -50 || u > M + 50 || v > M + 50) continue; l.beginPath(); l.moveTo(u, v); l.quadraticCurveTo(u + Math.cos(a) * len * 0.5 - Math.sin(a) * bend, v + Math.sin(a) * len * 0.5 + Math.cos(a) * bend, u + Math.cos(a) * len, v + Math.sin(a) * len); l.stroke(); } if (i % 150 === 149) yield; }
  Object.assign(t, { canvas: c, once: true }); Object.assign(u0, { canvas: d });
}
// One card. It leans a little, and it's darker down where it comes out of the ground.
function tuft(F, a, c, w, h, r, sh = 1) {
  const t = r() * TAU; const [dx, dz] = [Math.cos(t) * w / 2, Math.sin(t) * w / 2]; const [lx, lz] = [(r() - 0.5) * h * 0.6, (r() - 0.5) * h * 0.6]; const k = sh * (0.85 + r() * 0.3); const [u0, u1] = r() < 0.5 ? [0.01, 0.99] : [0.99, 0.01];
  const p = [F.P(a - dx, -0.012, c - dz), F.P(a + dx, -0.012, c + dz), F.P(a + dx + lx, h, c + dz + lz), F.P(a - dx + lx, h, c - dz + lz)]; const q = [[u0, 0.02], [u1, 0.02], [u1, 0.99], [u0, 0.99]]; F.m.tri('grass', p[0], p[1], p[2], q[0], q[1], q[2], [k * 0.75, k * 0.75, k], UP); F.m.tri('grass', p[0], p[2], p[3], q[0], q[2], q[3], [k * 0.75, k, k], UP);
}
// Blades that come out of the same place and bend over, for where she's close enough to see them one at a time.
function clump(F, a, c, h, n, r, sh = 1) {
  const q = [0.5, 0.005]; for (let i = 0; i < n; i++) { const t = (i + r() * 0.8) / n * TAU; const l = h * (0.6 + r() * 0.7); const out = l * (0.25 + r() * 0.55); const w = 0.007 + r() * 0.005; const [x, z] = [Math.cos(t), Math.sin(t)]; const [o, y] = [out * 0.4, l * 0.62]; const k = sh * (0.6 + r() * 0.8);
    const [p0, p1, p2, p3] = [F.P(a + x * 0.015, -0.01, c + z * 0.015), F.P(a + x * o - z * w, y, c + z * o + x * w), F.P(a + x * o + z * w, y, c + z * o - x * w), F.P(a + x * out, l * 0.9, c + z * out)]; F.m.tri('grass', p0, p2, p1, q, q, q, [k * 0.3, k, k], UP); F.m.tri('grass', p1, p2, p3, q, q, q, [k, k, k * 1.5], UP); }
}
// A row of tall grass, where nobody gets to it with the mower: along an edge, or around a post.
function fringe(F, a0, c0, a1, c1, r, { n = 5, h = 0.2, w = 0.34, off = 0.07 } = {}) { const l = Math.hypot(a1 - a0, c1 - c0); const m = Math.round(l * n); const [px, pz] = [(c1 - c0) / l, -(a1 - a0) / l]; for (let i = 0; i < m; i++) { const t = (i + r()) / m; const o = (r() - 0.5) * 2 * off; tuft(F, mix(a0, a1, t) + px * o, mix(c0, c1, t) + pz * o, w * (0.7 + r() * 0.6), h * (0.55 + r() * 0.8), r, 1.1); } }
const around = (F, a, c, q, r, { n = 9, h = 0.24 } = {}) => { for (let i = 0; i < n; i++) { const t = (i + r() * 0.7) / n * TAU; tuft(F, a + Math.cos(t) * q, c + Math.sin(t) * q, 0.3 + r() * 0.12, h * (0.6 + r() * 0.7), r, 1.1); } };
// A tree that's been here longer than the building. h: how high it is, and k: how wide.
function tree(F, a, c, h, r, { k = 1 } = {}) {
  const bend = (r() - 0.5) * 0.5; const top = [a + bend, h * 0.46, c + (r() - 0.5) * 0.3]; const trunk = [[-0.05, 0.26, 0], [0.18, 0.19, 0.02], [h * 0.2, 0.15, 0.25], [h * 0.48, 0.1, 1]].map(([y, q, t]) => Array.from({ length: 8 }, (_, i) => { const u = i / 8 * TAU; const w = q * k * (y < 0.1 ? 1 + 0.3 * Math.cos(u * 3 + a) : 1); return [mix(a, top[0], t) + Math.cos(u) * w, y, mix(c, top[2], t) + Math.sin(u) * w]; })); F.loft('wood', trunk, { sh: 0.85 });
  const n = 7; for (let i = 0; i < n; i++) { const t = i / n * TAU + r() * 0.5; const up = i % 2; const o = k * (up ? 0.8 : 1.45) * (0.8 + r() * 0.35); const p = [top[0] + Math.cos(t) * o, h * (up ? 0.8 : 0.6) + r() * 0.35, top[2] + Math.sin(t) * o]; F.cord('wood', [top, [mix(top[0], p[0], 0.5), mix(top[1], p[1], 0.62), mix(top[2], p[2], 0.5)], p], 0.045 * k, { n: 4, sh: 0.75 }); K.bush(F, p[0], p[1] - 0.55 * k, p[2], 1.9 * k, 1.35 * k, r, { n: 4, sh: 0.95 }); K.bush(F, mix(top[0], p[0], 0.55), p[1] - 0.2 * k, mix(top[2], p[2], 0.55), 1.7 * k, 1.2 * k, r, { n: 3, sh: 0.8 }); }
}
// A hedge that somebody cuts, h high and d deep, with its front at c = 0. It hasn't got a wall under it.
function hedge(F, l, h, d, r) {
  const n = Math.max(2, Math.round(l / 0.45)); const g = Array.from({ length: n + 1 }, () => [r(), r(), r()]); const at = (i, j) => { const q = g[i]; const e = i === 0 || i === n ? 0 : 1; const a = -l / 2 + l * i / n; return [[a, -0.02, -0.03], [a, h * 0.55, -0.01 + e * 0.05 * (q[0] - 0.5)], [a, h * 0.95, -0.05 + e * 0.05 * (q[1] - 0.5)], [a, h + e * 0.04 * (q[2] - 0.5), -0.13], [a, h + e * 0.04 * (q[0] - 0.5), -d + 0.1], [a, h * 0.9, -d]][j]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) F.quad('hedge', at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), { sh: [0.7, 0.85, 1, 1.05, 0.8][j], off: g[i][1] }); for (const e of [-1, 1]) F.quad('hedge', [e * l / 2, 0, -0.03], [e * l / 2, 0, -d], [e * l / 2, h * 0.97, -d], [e * l / 2, h * 0.97, -0.06], { sh: 0.8 });
  for (let i = 0; i < l / 0.5; i++) K.bush(F, (r() - 0.5) * (l - 0.4), h - 0.14, -d * (0.25 + r() * 0.5), 0.5, 0.26, r, { n: 2, sh: 1.05 });
}

// Paints one part of it and puts it there. Every lamp and every shadow makes the painter cut things up smaller, so each part only gets the ones that matter to it.
// no: the names of the lamps that it doesn't get any light from. open: nothing throws a shadow on it.
export function* lay(B, m, { max = 1.4, no = '', open = false } = {}) { const { lamps: L, solids: S } = B; const [l, s] = [[...L], [...S]]; const set = (a, b) => { a.length = 0; a.push(...b); }; set(L, l.filter((q) => !q.is || !no.includes(q.is))); if (open) S.length = 0; yield* B.add(m, { max }); set(L, l); set(S, s); }
const INSIDE = 'door hall low high';

// ───────────────────────── the building ─────────────────────────
// The outside half of an air conditioner. There are a lot of them, and all of them are up high.
const unit = (F, a, y, c = 0.06) => { F.box('enamel', a, y + 0.29, c + 0.15, 0.78, 0.54, 0.28, { sh: 1.1, faces: 'sewtb' }); F.tube('dark', a - 0.12, y + 0.29, c + 0.293, 0.21, 0.004, { axis: 'z', seg: 12, sh: 3 }); for (const e of [-0.1, 0, 0.1]) F.box('gray', a - 0.12, y + 0.29 + e, c + 0.297, 0.42, 0.01, 0.004, { sh: 0.9, faces: 's' }); F.box('iron', a, y - 0.02, c + 0.14, 0.94, 0.05, 0.4, { sh: 2, faces: 'sewb' }); F.cord('gray', [[a + 0.36, y + 0.16, c + 0.12], [a + 0.48, y + 0.3, c + 0.02], [a + 0.48, y + 0.85, c]], 0.03, { sh: 1.1, n: 4 }); };
// The way up to the roof behind frosted glass, with a landing every half floor. on: how bright it is on each floor. Some of the lamps in there are out.
function flight(F, w, y0, y1, on) {
  const nx = 3; const ny = Math.round((y1 - y0) / 0.8); const dy = (y1 - y0) / ny; const lit = (a, y) => { let v = 0.022; for (let f = 0; f < on.length; f++) { const q = y - (f * 3.2 + 2.9); v += 0.52 * on[f] * Math.exp(-(q * q) / 1.3) * (1 - 0.25 * Math.abs(a - 0.2)); } const up = ((y - 0.4) / 3.2) % 1; const run = Math.abs(((a / w + 0.5) + (up < 0.5 ? up * 2 : 2 - up * 2)) - 1); return v * (run < 0.17 ? 0.42 : 1) * (up < 0.05 || Math.abs(up - 0.5) < 0.035 ? 0.35 : 1); };
  F.quad('lum', [-w / 2, y0, 0.01], [w / 2, y0, 0.01], [w / 2, y1, 0.01], [-w / 2, y1, 0.01], { sh: 0 }); const m = 2; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (let u = 0; u < m; u++) for (let v = 0; v < m; v++) { const [a0, a1, b0, b1] = [-w / 2 + w * (i + u / m) / nx, -w / 2 + w * (i + (u + 1) / m) / nx, y0 + dy * (j + v / m), y0 + dy * (j + (v + 1) / m)]; const s = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([a, y]) => lit(a, y)); if (Math.max(...s) < 0.02) continue; F.quad('lum', [a0, b0, 0.016], [a1, b0, 0.016], [a1, b1, 0.016], [a0, b1, 0.016], { sh: s }); }
  for (let i = 0; i <= nx; i++) F.box('gray', -w / 2 + w * i / nx, (y0 + y1) / 2, 0.05, i % nx ? 0.05 : 0.09, y1 - y0 + 0.08, 0.09, { sh: 1, faces: 'sew' }); for (let j = 0; j <= ny; j++) F.box('gray', 0, y0 + dy * j, 0.045, w, j % 4 ? 0.04 : 0.1, 0.07, { sh: 1, faces: 'stb' });
}
// Open corridors, one over the other, from a0 to a1: a floor, a wall that you can lean on with a rail over it, and everybody's door.
const DIM = [1, 0.95, 0.78, 0.6, 0.45]; // the light from the garden doesn't get all the way up
function* corridors(F, I, a0, a1, floors, r, lit = {}) {
  const w = a1 - a0; const m = (a0 + a1) / 2; const n = Math.round(w / BAY);
  for (const f of floors) {
    const y = FL[f]; const k = DIM[f]; const [up, top] = f < 4 ? [FL[f + 1], FL[f + 1] - 0.2] : [ROOF, ROOF]; I.box('plaster', m, (y + up) / 2, -1.6, w, up - y, 0.2, { faces: 's', sh: 0.95 }); I.quad('plaster', [a0, top, 0], [a1, top, 0], [a1, top, -1.5], [a0, top, -1.5], { sh: 0.95 }); for (let i = 0; i <= n; i++) F.box('plaster', a0 + i * BAY + (i ? (i === n ? -0.17 : 0) : 0.17), (y - 0.2 + top) / 2, -0.12, 0.34, top - y + 0.2, 0.31, { faces: 'sew', sh: k });
    F.box('plaster', m, y - 0.1, 0.005, w, 0.2, 0.03, { faces: 'stb', sh: k }); F.box('plaster', m, y + 0.5, -0.07, w, 0.86, 0.14, { faces: 'snt', sh: 1.05 * k }); F.box('gray', m, y + 0.945, -0.07, w, 0.03, 0.18, { sh: k }); F.tube('gray', m, y + 1.2, -0.07, 0.024, w, { axis: 'x', seg: 5, sh: 1.5 * k, cap: false }); for (let i = 0; i < n * 3; i++) F.box('gray', a0 + (i + 0.5) * BAY / 3, y + 1.07, -0.07, 0.025, 0.24, 0.025, { sh: 1.4 * k, faces: 'nsew' });
    for (let i = 0; i < n; i++) {
      const a = a0 + (i + 0.5) * BAY; const Q = I.sub(a, y, -1.5); Q.box('gray', -0.85, 1.05, 0.03, 0.98, 2.14, 0.06, { sh: 0.9, faces: 'sewt' }); Q.box('iron', -0.85, 1.03, 0.045, 0.86, 2.04, 0.06, { sh: 2.6, faces: 's' }); Q.box('gray', -0.52, 1.0, 0.1, 0.03, 0.16, 0.05, { sh: 1.8 }); Q.box('dark', -0.85, 1.5, 0.077, 0.2, 0.2, 0.003, { sh: 4, faces: 's' });
      Q.quad('dark', [0.1, 1.15, 0.012], [1.3, 1.15, 0.012], [1.3, 2.05, 0.012], [0.1, 2.05, 0.012], { sh: 2 }); for (const x of [0.1, 0.7, 1.3]) Q.box('gray', x, 1.6, 0.03, 0.05, 0.95, 0.06, { sh: 1.1, faces: 'sew' }); for (const e of [1.15, 2.05]) Q.box('gray', 0.7, e, 0.035, 1.25, 0.05, 0.07, { sh: 1.1, faces: 'stb' }); for (let j = 0; j < 4; j++) Q.box('gray', 0.26 + j * 0.29, 1.6, 0.09, 0.018, 0.9, 0.018, { sh: 1.5, faces: 'sew' });
      const on = lit[f] === i; Q.box('gray', 0, 2.95, 0.72, 0.3, 0.07, 0.3, { sh: 1.2, faces: 'nsewb' }); if (on) Q.box('glow', 0, 2.88, 0.72, 0.2, 0.06, 0.2, { faces: 'nsewb' }); if (r() < 0.4) Q.tube('gray', 1.62, 1.5, 0.05, 0.035, 3, { seg: 6, sh: 1 });
    }
    yield;
  }
  if (floors.includes(4)) { F.box('plaster', m, ROOF + 0.13, -0.66, w, 0.26, 1.9, { faces: 'sb', sh: 0.28 }); F.box('plaster', m, (ROOF + 0.26 + PAR) / 2, 0.1, w, PAR - ROOF - 0.26, 0.2, { faces: 's', sh: 0.26 }); F.box('gray', m, PAR, 0.08, w, 0.07, 0.34, { sh: 0.4 }); }
}
// The brick part, over the way in.
function* front(F, r) {
  const y0 = CAN.y; F.box('brick', 0, (y0 + PAR + 0.3) / 2, -0.7, 2 * BR, PAR + 0.3 - y0, 2.2, { faces: 'sew', sh: 0.28, foot: 3.6 }); for (const e of [-1, 1]) { F.box('brick', e * (HALL.w + BR) / 2, y0 / 2, -0.7, BR - HALL.w, y0, 2.2, { faces: e < 0 ? 'sw' : 'se', sh: 1.25, foot: 0.8 }); F.quad('brick', [e * HALL.w, 0, 0.4], [e * HALL.w, 0, 0], [e * HALL.w, y0, 0], [e * HALL.w, y0, 0.4], { sh: 1.2 }); } F.quad('white', [-HALL.w, y0, 0.4], [HALL.w, y0, 0.4], [HALL.w, y0, 0], [-HALL.w, y0, 0], { sh: 0.5 }); F.box('gray', 0, y0 - 0.08, 0.04, 2 * HALL.w, 0.16, 0.08, { sh: 1.2, faces: 's' }); const Q = F.sub(0, 0, 0.4); Q.box('gray', 0, PAR + 0.34, -0.12, 2 * BR + 0.2, 0.09, 0.5, { sh: 1.2 }); yield;
  for (const a of [-5.12, -1.75, 1.75, 5.12]) { const b = Math.abs(a) > 3 ? 0 : CAN.y + 0.36; Q.box('brick', a, (b + PAR - 0.5) / 2, 0.11, 0.5, PAR - 0.5 - b, 0.22, { faces: 'sewt', sh: 0.34, foot: 3.4 }); Q.box('gray', a, PAR - 0.45, 0.13, 0.58, 0.1, 0.3, { sh: 0.55 }); }
  for (let f = 1; f < 5; f++) { const y = FL[f]; const k = DIM[f]; Q.box('gray', 0, y + 0.78, 0.045, 2 * BR - 0.02, 0.12, 0.09, { sh: 1.05 * k, faces: 'stb' }); for (let i = -1; i < 2; i++) { const a = i * 3.43; K.pane(Q, a, y + 0.95, 2.3, 1.5, r, { split: 4 }); Q.box('gray', a, y + 2.62, 0.09, 2.6, 0.1, 0.18, { sh: 1.1 * k, faces: 'sewb' }); if ((f * 3 + i) % 4 === 1) { unit(Q, a + 0.5, y + 0.06, 0.09); } } yield; }
}
// A window on a side that nobody looks at much.
const plain = (F, a, y, w, h) => { F.quad('dark', [a - w / 2, y, 0.012], [a + w / 2, y, 0.012], [a + w / 2, y + h, 0.012], [a - w / 2, y + h, 0.012], { sh: 1.6 }); for (const e of [-1, 0, 1]) F.box('gray', a + e * w / 2, y + h / 2, 0.03, 0.05, h, 0.06, { sh: 1, faces: 'sew' }); for (const e of [0, 1]) F.box('gray', a, y + e * h, 0.045, w + 0.14, 0.06, e ? 0.07 : 0.14, { sh: 1.1, faces: 'sewtb' }); };
const pipe = (F, a, y0, y1) => { F.tube('gray', a, (y0 + y1) / 2, 0.08, 0.055, y1 - y0, { seg: 6, sh: 1.05, cap: false }); for (let y = y0 + 0.8; y < y1; y += 3.2) F.box('gray', a, y, 0.05, 0.16, 0.05, 0.1, { sh: 0.9, faces: 'sewtb' }); };
function* body(F, r) {
  const { left, right, deep, tower } = AC; const w = right - left; const m = (left + right) / 2; F.box('plaster', m, (ROOF + 0.9) / 2, -(1.7 + deep) / 2, w, ROOF + 0.9, deep - 1.7, { faces: 'new', sh: 0.85 });
  // The end of it, close to the next street: a window for each corridor, pipes, and what's left of the cables.
  { const E = F.sub(right, 0, -6.4, Math.PI / 2); for (let f = 0; f < 5; f++) { plain(E, 1.4, FL[f] + 1.0, 1.3, 1.25); if (f) unit(E, -1.2, FL[f] + 0.5); } pipe(E, 2.9, 0, ROOF); pipe(E, -2.3, 0, ROOF); E.box('gray', 0.4, ROOF + 0.93, 0, 6.6, 0.08, 0.2, { sh: 1 }); for (const y of FL.slice(1)) E.box('gray', 0.4, y - 0.1, 0.02, 6.4, 0.12, 0.05, { sh: 0.95, faces: 'stb' }); }
  yield;
  // The stairs next to the way in, all the way up, and the water's in a tank on top of them.
  const T = F.sub((BR + right) / 2, 0, 0.1); const tw = right - BR; T.box('plaster', 0.015, tower / 2, -1.85, tw + 0.03, tower, 3.7, { faces: 'sew', sh: 0.25, foot: 3.2 }); T.box('gray', 0.015, tower + 0.04, -1.85, tw + 0.2, 0.1, 3.9, { sh: 0.6 }); flight(T, 1.9, 1.3, 18.9, [0.9, 1, 0.25, 0.75, 0.95]); for (const y of [1.2, 19.02]) T.box('gray', 0, y, 0.08, 2.3, 0.12, 0.2, { sh: 1.15, faces: 'sewtb' }); for (const e of [-1, 1]) T.box('plaster', e * 1.3, tower / 2, 0.04, 0.3, tower, 0.08, { faces: 'sew', sh: 0.32, foot: 3 }); pipe(T, 1.62, 0, tower);
  { const y = tower + 0.1; for (const a of [-1.1, 1.1]) for (const c of [-0.5, -2.7]) T.box('iron', a, y + 0.45, c, 0.1, 0.9, 0.1, { sh: 2.4, faces: 'nsew' }); for (const c of [-0.5, -2.7]) T.box('iron', 0, y + 0.9, c, 2.5, 0.12, 0.12, { sh: 2.4 }); T.box('enamel', 0, y + 1.85, -1.6, 2.4, 1.8, 2.5, { sh: 1.2, faces: 'nsewtb' }); for (const a of [-0.6, 0, 0.6]) T.box('gray', a, y + 1.85, -0.34, 0.04, 1.8, 0.04, { sh: 1, faces: 'sew' }); for (const u of [1.25, 1.85, 2.45]) T.box('gray', 0, y + u, -0.34, 2.4, 0.04, 0.04, { sh: 1, faces: 'stb' }); for (const e of [-0.2, 0.2]) T.tube('gray', -1.36 + e * 0, y + 1.2, -1.6 + e, 0.018, 2.4, { seg: 5, sh: 1.6 }); for (let i = 0; i < 8; i++) T.box('gray', -1.36, y + 0.25 + i * 0.3, -1.6, 0.02, 0.02, 0.4, { sh: 1.6 }); T.tube('gray', 1.4, y + 2.2, -0.4, 0.03, 4.4, { seg: 6, sh: 1.4 }); }
  yield;
  // The other stairs, in the corner where the wing starts, and what's on the roof.
  { const S = F.sub((ST.a0 + ST.a1) / 2, 0, 0.38); const h = PAR + 0.8; S.box('plaster', 0, h / 2, -1, ST.a1 - ST.a0, h, 2, { faces: 'sew', sh: 0.3, foot: 3 }); S.box('gray', 0, h + 0.04, -1, 3.75, 0.1, 2.2, { sh: 1.1 }); flight(S.sub(0.5, 0, 0), 1.4, 1.3, 16.5, [0, 0.15, 0.8, 0.5, 0]); pipe(S, -1.3, 0, h); pipe(S, 1.6, 0, h); }
  for (const [a, c, h] of [[-8, -3, 1.1], [-11, -4.4, 0.8], [-15.5, -3.4, 1.2], [-27, -3.6, 1.1], [2.5, -3, 1.3]]) { F.tube('gray', a, ROOF + 0.9 + h / 2, c, 0.13, h, { seg: 9, sh: 1.2 }); F.tube('gray', a, ROOF + 0.95 + h, c, 0.24, 0.16, { r2: 0.08, seg: 9, sh: 1.3 }); }
  yield;
}
// Along the ground under the corridors: big windows, and they've all got their curtains shut.
function ground(F, r) {
  const [a0, a1] = [ST.a1, -BR]; const w = a1 - a0; const m = (a0 + a1) / 2; const h = FL[1] - 0.2; const n = Math.round(w / BAY); F.box('plaster', m, h / 2, -0.12, w, h, 0.2, { faces: 's', sh: 0.95 }); F.box('brick', m, 0.42, -0.08, w, 0.84, 0.2, { faces: 'st', sh: 1.1, foot: 0.8 }); F.box('gray', m, 0.87, -0.04, w, 0.07, 0.2, { sh: 1.1, faces: 'stb' });
  for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) * BAY; K.pane(F, a, 1.12, 2.5, 1.75, r, { split: 4 }); for (const e of [-0.42, 0.42]) F.quad('cloth', [a + e * 3 - 0.62, 1.14, 0.034], [a + e * 3 + 0.62, 1.14, 0.034], [a + e * 3 + 0.62, 2.85, 0.034], [a + e * 3 - 0.62, 2.85, 0.034], { sh: 0.16 }); if (i % 2) unit(F, a + 0.6, 0.2, 0.14); } for (const a of [a0 + BAY, a0 + 3 * BAY]) pipe(F, a, 0, h);
}
// The dining hall's in the wing, and there's a door in the side of it with a lamp over it.
function* wing(D, r) {
  const { a0, a1, c, h } = WG; const w = a1 - a0; const d = c - C; const F = D.sub((a0 + a1) / 2, 0, c); F.box('plaster', 0, h / 2, -d / 2 - 0.01, w, h, d, { faces: 'sew', sh: 0.95 }); F.box('brick', 0, 0.42, -d / 2, w + 0.08, 0.84, d + 0.1, { faces: 'sewt', sh: 1.1, foot: 0.8 }); F.box('gray', 0, 0.87, -d / 2, w + 0.12, 0.06, d + 0.14, { faces: 'sewtb', sh: 1.1 }); F.box('gray', 0, h + 0.05, -d / 2, w + 0.3, 0.12, d + 0.3, { sh: 1.1, faces: 'nsewtb' }); F.box('gray', 0, 3.55, -d / 2, w + 0.06, 0.14, d + 0.08, { sh: 1, faces: 'sewtb' });
  for (let i = -1; i < 2; i++) { K.pane(F, i * 3.4, 1.05, 2.6, 2.1, r, { split: 4 }); F.box('gray', i * 3.4, 2.5, 0.03, 2.6, 0.04, 0.05, { sh: 1, faces: 's' }); K.pane(F, i * 3.4, 4.5, 2.2, 1.5, r, { split: 4 }); } yield;
  const S = D.sub(a1, 0, (c + C) / 2, Math.PI / 2); for (const a of [-3.1, -0.1]) { K.pane(S, a, 1.05, 2.4, 2.1, r, { split: 4 }); S.box('gray', a, 2.5, 0.03, 2.4, 0.04, 0.05, { sh: 1, faces: 's' }); } for (const a of [-3.1, -0.1, 2.9]) K.pane(S, a, 4.5, 1.9, 1.5, r, { split: 2 });
  // The door: one step, a roof no bigger than a table, and some crates that the milk comes in.
  { const Q = S.sub(2.35, 0, 0.045); Q.box('gray', 0, 0.09, 0.5, 1.7, 0.18, 1.0, { sh: 0.95 }); Q.box('iron', 0, 1.22, 0.02, 1.0, 2.08, 0.05, { sh: 2.4, faces: 'sew' }); for (const e of [-1, 1]) Q.box('gray', e * 0.54, 1.25, 0.03, 0.08, 2.14, 0.09, { sh: 1 }); Q.box('gray', 0, 2.33, 0.03, 1.16, 0.08, 0.09, { sh: 1 }); Q.box('gray', 0, 2.95, 0.5, 1.9, 0.12, 1.1, { sh: 1, faces: 'nsewtb' }); Q.box('gray', 0.36, 1.2, 0.07, 0.03, 0.2, 0.05, { sh: 1.8 }); Q.pad('gray', 0, 2.72, 0.06, 0.34, 0.16, 0.12, { r: 0.03, sh: 1.2 }); Q.box('glow', 0, 2.67, 0.1, 0.24, 0.09, 0.1, { faces: 'sewb' }); for (const [a, y, k] of [[1.25, 0, 0], [1.27, 0.29, 0.05], [1.24, 0.58, -0.04]]) { Q.box('gray', a, y + 0.15, 0.36, 0.5, 0.26, 0.36, { sh: 1.1, ry: k, faces: 'nsewt' }); for (const u of [0.1, 0.2]) Q.box('dark', a, y + u, 0.36, 0.506, 0.05, 0.366, { sh: 3, ry: k, faces: 'sew' }); } }
  pipe(S, 4.35, 0, h); pipe(S, -4.5, 0, h); for (const [a, e] of [[-3, -3], [0.5, -4.2], [3, -2.6]]) { F.pad('gray', a, h + 0.5, e, 1.1, 0.8, 0.8, { r: 0.03, sh: 1 }); } yield;
}
// What she comes out of: a roof with two columns under it, two steps, glass doors, and the hall behind them with its lamps on. There's nobody in there.
function* entrance(F, T, r) {
  const { w, d, h } = HALL; const y = FL[0]; const { w: cw, c0, c1, y: cy } = CAN; const c = (c0 + c1) / 2;
  F.box('plaster', 0, cy + 0.18, c, 2 * cw, 0.36, c1 - c0, { faces: 'ewt', sh: 1 }); F.box('gray', 0, cy + 0.18, c1 + 0.02, 2 * cw + 0.08, 0.4, 0.05, { sh: 1.15 }); for (const e of [-1, 1]) F.box('gray', e * (cw + 0.02), cy + 0.18, c, 0.05, 0.4, c1 - c0, { sh: 1.1, faces: 'ewtb' }); F.quad('white', [-cw, cy, c1], [cw, cy, c1], [cw, cy, c0], [-cw, cy, c0], { sh: 0.5 }); for (const a of [-3.3, -1.65, 1.65, 3.3]) T.box('gray', a, cy - 0.005, c, 0.03, 0.02, c1 - c0 - 0.1, { sh: 0.7, faces: 'ewb' });
  for (const a of [-2.3, 0, 2.3]) { T.tube('gray', a, cy - 0.02, 2.5, 0.17, 0.05, { seg: 14, sh: 1.3 }); T.tube('glow', a, cy - 0.05, 2.5, 0.13, 0.03, { seg: 14, sh: a ? 0.55 : 1, rx: Math.PI }); }
  for (const e of [-1, 1]) { F.tube('plaster', e * 4.35, cy / 2, 3.75, 0.21, cy, { seg: 16, sh: 1.15, cap: false }); O.put(F, 'outdoor column', O.columnEnds(cy), { a: e * 4.35, c: 3.75 }); } yield;
  // The steps, and rails to hold on to.
  F.box('gray', 0, 0.075, 1.95, 7.6, 0.15, 3.3, { faces: 'sewt', sh: 1.1 }); F.box('tile', 0, 0.225, 1.7, 7.6, 0.15, 2.8, { faces: 'sewt', sh: 0.62 }); F.box('gray', 0, 0.3, 3.03, 7.6, 0.02, 0.12, { sh: 1.4, faces: 'st' }); F.box('gray', 0, 0.151, 3.53, 7.6, 0.02, 0.12, { sh: 1.4, faces: 'st' }); for (const [yy, z] of [[0.3103, 3.03], [0.1613, 3.53]]) for (const o of [-0.025, 0, 0.025]) T.quad('dark', [-3.78, yy, z + o + 0.005], [3.78, yy, z + o + 0.005], [3.78, yy, z + o - 0.005], [-3.78, yy, z + o - 0.005], { sh: 2 }); for (const e of [-1, 1]) O.put(T, 'outdoor step rail', O.stepRail, { a: e * 1.9 }); O.put(T, 'outdoor door mat', O.doorMat(2.6, 0.9), { b: y, c: 0.75 });
  // The glass is only its frame, and what's behind it.
  O.put(T, 'outdoor glass front', O.glassFront(w, h, y, 2.36)); O.put(T, 'outdoor intercom', O.intercom, { a: -4.75, b: 1.62, c: 0.4 }); yield;
  // The hall: tiles, a step up where you leave your shoes, lockers for them, and a board with paper on it.
  F.quad('tile', [-w, y, 0], [w, y, 0], [w, y, -d], [-w, y, -d], { sh: 0.55 }); F.quad('white', [-w, h, 0], [w, h, 0], [w, h, -d], [-w, h, -d], { sh: 0.6 }); F.quad('plaster', [-w, y, -d], [w, y, -d], [w, h, -d], [-w, h, -d], { sh: 1.1 }); for (const e of [-1, 1]) F.quad('plaster', [e * w, y, 0], [e * w, y, -d], [e * w, h, -d], [e * w, h, 0], { sh: 1.1 }); F.box('floor', 0, y + 0.08, -3.2, 2 * w, 0.16, 2.4, { faces: 'st', sh: 1.2 }); F.box('wood', 0, y + 0.1, -1.98, 2 * w, 0.14, 0.06, { sh: 1.8, faces: 'st' });
  { const x0 = -3.9; const [nx, ny, bw, bh] = [15, 5, 0.32, 0.31]; const q = T.sub(x0, y + 0.16, -d); q.box('gray', nx * bw / 2, ny * bh / 2 + 0.06, 0.2, nx * bw + 0.06, ny * bh + 0.12, 0.4, { sh: 0.75, faces: 'sewt' }); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { q.box('enamel', (i + 0.5) * bw, 0.06 + (j + 0.5) * bh, 0.405, bw - 0.03, bh - 0.03, 0.014, { sh: 1 + 0.25 * r(), faces: 'st' }); q.box('dark', (i + 0.5) * bw + 0.09, 0.06 + (j + 0.5) * bh, 0.415, 0.02, 0.06, 0.006, { sh: 4, faces: 's' }); } yield; }
  // Swinging doors to the rest of it. It's dark in there, but it's glass, and there are wires in it.
  { const Q = T.sub(2.55, y + 0.16, -d); Q.box('gray', 0, 1.15, 0.02, 2.1, 2.3, 0.04, { sh: 0.9, faces: 'sewt' }); for (const e of [-0.5, 0.5]) { Q.box('wood', e, 1.1, 0.045, 0.94, 2.14, 0.04, { sh: 1.7, faces: 'sewt' }); Q.quad('dark', [e - 0.26, 1.15, 0.07], [e + 0.26, 1.15, 0.07], [e + 0.26, 1.95, 0.07], [e - 0.26, 1.95, 0.07], { sh: 2.4 }); Q.quad('link', [e - 0.26, 1.15, 0.082], [e + 0.26, 1.15, 0.082], [e + 0.26, 1.95, 0.082], [e - 0.26, 1.95, 0.082], { sh: 0.8 }); Q.box('gray', e - Math.sign(e) * 0.36, 1.0, 0.075, 0.07, 0.32, 0.02, { sh: 1.6 }); } }
  { const Q = T.sub(w, y + 0.16, -3.1, -Math.PI / 2); Q.box('straw', 0, 1.45, 0.02, 1.9, 1.0, 0.03, { sh: 0.9 }); for (const [a, b, u, v] of [[-0.65, 1.6, 0.3, 0.42], [-0.25, 1.62, 0.3, 0.42], [0.2, 1.55, 0.42, 0.3], [0.66, 1.6, 0.3, 0.42], [-0.6, 1.17, 0.42, 0.24], [0.1, 1.17, 0.3, 0.24]]) Q.box('paper', a, b, 0.04, u, v, 0.004, { faces: 's', uv: [0, 0, 1, 1], rz: (r() - 0.5) * 0.05, sh: 0.95 }); }
  // Somewhere to put your umbrella, somewhere to sit, and a plant that nobody waters.
  { const Q = T.sub(-3.3, y, -0.9); O.put(Q, 'outdoor umbrella stand', O.umbrellaStand); for (const [a, e, t] of [[-0.35, 0.04, 0.05], [-0.12, -0.05, -0.07], [0.3, 0.02, 0.09]]) O.put(Q, 'outdoor rolled', O.rolled, { a, b: 0.077, c: e, ry: t * 30, rz: -Math.atan(t / 0.7), sh: 0.85 + e * 5 }); }
  { const Q = T.sub(2.9, y, -1.3); O.put(Q, 'outdoor hall bench', O.hallBench); K.pot(T.sub(-3.75, y + 0.16, -2.6), 0, 0, 0.2, r, { tall: 1.0 }); }
  for (const a of [-1.9, 1.9]) { T.box('gray', a, h - 0.03, -1.9, 1.3, 0.05, 0.3, { sh: 1.2, faces: 'nsewb' }); T.box('glow', a, h - 0.07, -1.9, 1.2, 0.04, 0.1, { faces: 'nsewb', sh: a < 0 ? 1 : 0.9 }); } yield;
}

// ───────────────────────── the garden ─────────────────────────
// A bicycle that's never seen from close by. The one in street.js has got ten times as much in it.
function bike(F, r) {
  const T = (p, q, sh = 1.6, mat = 'gray') => F.cord(mat, p, q, { sh, n: 3 }); for (const a of [-0.54, 0.56]) { T(Array.from({ length: 13 }, (_, i) => [a + 0.31 * Math.cos(i / 12 * TAU), 0.33 + 0.31 * Math.sin(i / 12 * TAU), 0]), 0.02, 1.5); for (let i = 0; i < 3; i++) { const t = i / 3 * Math.PI + r(); T([[a - 0.3 * Math.cos(t), 0.33 - 0.3 * Math.sin(t), 0], [a + 0.3 * Math.cos(t), 0.33 + 0.3 * Math.sin(t), 0]], 0.004); } }
  T([[0.42, 0.8, 0], [0.12, 0.38, 0], [-0.08, 0.28, 0]], 0.02, 0.9, 'white'); T([[-0.08, 0.27, 0], [-0.21, 0.82, 0]], 0.017, 0.9, 'white'); T([[-0.08, 0.27, 0.03], [-0.54, 0.33, 0.04], [-0.18, 0.68, 0.02]], 0.01); T([[0.4, 1.0, 0], [0.45, 0.68, 0.02], [0.56, 0.33, 0.04]], 0.014); T([[0.24, 1.03, -0.27], [0.4, 1.0, -0.1], [0.4, 1.0, 0.1], [0.24, 1.03, 0.27]], 0.012, 2); F.box('dark', -0.23, 0.87, 0, 0.26, 0.06, 0.16, { sh: 6 }); F.box('gray', -0.6, 0.71, 0, 0.36, 0.015, 0.13, { sh: 1.5 });
  for (const e of [-0.16, 0.16]) F.quad('link', [0.52, 0.76, e * 0.8], [0.76, 0.76, e * 0.8], [0.82, 1.0, e], [0.5, 1.0, e], { sh: 4 }); for (const x of [0.51, 0.79]) F.quad('link', [x, 0.76, -0.13], [x, 0.76, 0.13], [x, 1.0, 0.16], [x, 1.0, -0.16], { sh: 4 });
}
function* garden(D, T, G, r) {
  const { path, side, end } = AC; const front = C + 1.6; // how far out the bed along the building comes
  // What it's all lying on, and the way up to the door: slabs, with stones along both sides of it.
  D.m.scale = { ...D.m.scale, lawn: 1.7 }; const flat = (F, mat, a0, a1, c0, c1, y, sh) => F.quad(mat, [a0, y, c1], [a1, y, c1], [a1, y, c0], [a0, y, c0], { sh }); flat(D, 'lawn', WG.a1, -path, C, -0.2, -0.004, 1.25); flat(D, 'lawn', end, WG.a1, WG.c, -0.2, -0.004, 1.25); flat(D, 'lawn', path, side, C, -0.2, -0.004, 1.25); flat(D, 'plaster', -path, path, C + 3.6, -0.75, 0.004, 0.85); flat(D, 'asphalt', -GAP, GAP, -0.75, 0, 0, 1.5); yield;
  for (let c = -1.35; c > C + 4.4; c -= 0.6) for (const e of [-1, 0, 1]) T.box('dark', e * 1.0, 0.006, c, 1.0, 0.002, 0.02, { sh: 3, faces: 't' }); for (const e of [-0.5, 0.5]) T.box('dark', e, 0.006, (C + 3.6 - 0.75) / 2, 0.02, 0.002, -C - 4.4, { sh: 3, faces: 't' }); { const n = 19; const l = -C - 3.6 - 0.8; for (const e of [-1, 1]) for (let i = 0; i < n; i++) O.put(T, 'outdoor kerb', O.kerb(l / n - 0.02), { a: e * (path + 0.075) + (r() - 0.5) * 0.012, b: 0.035 + r() * 0.012, c: -0.8 - (i + 0.5) * l / n, sh: 0.85 + r() * 0.3, ry: (r() - 0.5) * 0.02 }); }
  // A narrower one, to the side door. It's stones that somebody's laid into the grass.
  for (let i = 0; i < 27; i++) { const a = -2.35 - i * 0.74; if (a < WG.a1 + 1.4) break; const [x, z, w, d, sh, ry] = [a + (r() - 0.5) * 0.07, C + 3.2 + Math.sin(i * 0.5) * 0.12 + (r() - 0.5) * 0.08, 0.52 + r() * 0.08, 0.46 + r() * 0.08, 0.85 + r() * 0.25, (r() - 0.5) * 0.3]; O.put(T, `outdoor flagstone ${i % 5}`, O.flagstone(i % 5), { a: x, b: 0.016, c: z, k: d / 0.5, long: w * 0.5 / d / 0.55, sh, ry: ry + Math.PI * (i % 2) }); }
  // Concrete along the foot of the building, a gutter, and a bed with a hedge in it.
  for (const [a0, a1] of [[ST.a0 + 0.1, -BR], [BR, side - 0.08]]) { D.box('plaster', (a0 + a1) / 2, 0.03, C + 0.32, a1 - a0, 0.07, 0.62, { faces: 'st', sh: 0.8 }); D.box('dark', (a0 + a1) / 2, 0.068, C + 0.52, a1 - a0 - 0.2, 0.002, 0.07, { faces: 't', sh: 2 }); }
  hedge(D.sub(-11.5, 0, front - 0.1), 9.8, 0.88, 0.75, r); hedge(D.sub(-18.6, 0, front - 0.1), 2.2, 0.88, 0.75, r); hedge(D.sub(7.4, 0, front - 0.1), 3.4, 0.88, 0.75, r); yield;
  // Posts with a chain between them, so that nobody walks on the grass.
  for (const e of [-1, 1]) { const n = 6; const at = (i) => -1.3 - i * 1.72; for (let i = 0; i <= n; i++) { const F = T.sub(e * 3.2, 0, at(i)); O.put(F, 'outdoor chain post', O.chainPost); if (i) O.put(F, 'outdoor garden chain', O.gardenChain(1.72)); } }
  // A lamp on a post, a bench by it, and another lamp that doesn't work.
  for (const [a, c, on] of [[-7.4, -6.2, true], [-16.6, -5.4, false], [5.6, -3.0, false]]) { O.put(T, `outdoor garden lamp ${on}`, O.gardenLamp(on), { a, c, ry: a * 0.37 }); }
  O.put(T, 'outdoor garden bench', O.gardenBench, { a: -9.2, c: -7.0 }); yield;
  // Three flagpoles, and the flags are taken in at night.
  for (let i = 0; i < 3; i++) O.put(T, 'outdoor flagpole', O.flagpole, { a: -4.7 - i * 1.5, c: -9.3, ry: -0.9 });
  // A stone that's got nothing on it.
  { const F = T.sub(5.2, 0, -6.4, -0.35); O.put(F, 'outdoor stone', O.standingStone); for (const e of [-1, 1]) K.bush(F, e * 0.95, -0.05, 0.05, 0.75, 0.6, r, { n: 4, sh: 0.9 }); }
  // Bicycles, under a roof, against the wall at the side.
  { const F = T.sub(side - 1.25, 0, -9.6, -Math.PI / 2); const l = 5; flat(D.sub(side - 1.25, 0, -9.6, -Math.PI / 2), 'asphalt', -l / 2, l / 2, -1.15, 1.0, 0.005, 1.3); for (const a of [-l / 2 + 0.1, l / 2 - 0.1]) { F.box('gray', a, 1.1, -1.0, 0.07, 2.2, 0.07, { sh: 1.1 }); F.limb('gray', [a, 1.7, -1.0], [a, 2.22, 0.4], 0.025, 0.025, { n: 5, sh: 1.1 }); } F.face('slats', [[-l / 2 - 0.1, 2.32, 0.95], [l / 2 + 0.1, 2.32, 0.95], [l / 2 + 0.1, 2.1, -1.1], [-l / 2 - 0.1, 2.1, -1.1]], 1); F.box('gray', 0, 2.3, 0.95, l + 0.2, 0.08, 0.04, { sh: 1.2 }); for (let i = 0; i < 9; i++) O.put(F, 'outdoor wheel stand', O.wheelStand, { a: -2.2 + i * 0.55 }); for (const i of [0, 1, 3, 6]) bike(F.sub(-1.92 + i * 0.55, 0, -0.1, Math.PI / 2 + (r() - 0.5) * 0.1), r); } yield;
  // The rest of the wall, past the end of the street, and the ones at the sides. You can't see through these.
  const wall = (F, l) => { F.box('block', 0, 0.95, 0, l, 1.9, 0.12, { foot: 0.7, sh: 0.95, faces: 'nsew' }); F.box('gray', 0, 1.93, 0, l, 0.07, 0.18, { sh: 1 }); }; wall(T.sub((end - 8.2) / 2, 0, -0.12), -8.2 - end); wall(T.sub(side, 0, (C - 6) / 2 - 0.03, Math.PI / 2), 6 - C - 0.12); wall(T.sub(end, 0, (WG.c - 0.2) / 2, Math.PI / 2), -WG.c - 0.1); yield;
  // Trees, and what grows along the walls.
  const trees = [[-11.6, -3.2, 5.6, 1.15], [-19.4, -2.6, 6.2, 1.3], [-27.5, -2.2, 5.4, 1.1], [-14.6, -9.4, 5.2, 1.05], [7.1, -2.4, 4.9, 0.9], [-32.6, -2.4, 5.8, 1.1]]; for (const [a, c, h, k] of trees) { tree(G, a, c, h, r, { k }); yield; } for (let i = 0; i < 13; i++) { const a = mix(-9, end + 1, (i + r() * 0.6) / 13); K.bush(G, a, -0.05, -0.75 - r() * 0.3, 1.3 + r() * 0.5, 1.2 + r() * 0.9, r, { n: 4, sh: 0.85 }); }
  hedge(G.sub(side - 0.78, 0, -3.65, -Math.PI / 2), 6.1, 1.25, 0.66, r); return trees;
}
const GAP = 2.45; // half as wide as the asphalt in the gate
// Grass, all over what isn't something else. It's thick next to where she walks, and there's less of it the further away it is.
function* grass(D, r, trees) {
  const { path, side, end } = AC; const bare = (a, c) => Math.abs(a) < path + 0.14 || (Math.abs(a) < GAP + 0.05 && c > -0.8) || (Math.abs(a) < 3.95 && c < C + 3.75) || (c < C + 1.7 && a > ST.a0) || (a < WG.a1 + 0.1 && c < WG.c + 0.1) || (a > side - 2.4 && c < -7.0 && c > -12.2) || (a > side - 0.8 && c > -7) || (a < WG.a1 + 1.4 && c < -10.4 && c > -12.6) || Math.hypot(a - 5.2, c + 6.4) < 0.6 || trees.some((t) => Math.hypot(a - t[0], c - t[1]) < 0.26);
  const zones = [[-3.6, -path, 14, 0.15], [path, 3.6, 14, 0.15], [-7.5, -3.6, 7, 0.15], [3.6, side - 0.1, 7, 0.15], [-14, -7.5, 3.6, 0.16], [WG.a1, -14, 2, 0.19], [end + 0.1, WG.a1, 1.4, 0.2]];
  for (const [a0, a1, n, h] of zones) { const c0 = a1 <= WG.a1 ? WG.c : C + 1.7; const m = Math.round((a1 - a0) * (-0.25 - c0) * n); for (let i = 0; i < m; i++) { const [a, c] = [mix(a0, a1, r()), mix(c0, -0.25, r())]; if (bare(a, c)) continue; const lump = 0.7 + 0.5 * Math.sin(a * 1.9 + c * 0.7) * Math.sin(c * 1.6 - a * 0.4); tuft(D, a, c, 0.32 + r() * 0.16, h * (0.55 + lump * 0.7), r, 0.62 + lump * 0.24); } yield; }
  for (const e of [-1, 1]) for (let i = 0; i < 210; i++) { const [a, c] = [e * mix(path + 0.17, 4.2, r() ** 1.7), mix(C + 3.7, -0.6, r())]; if (!bare(a, c)) clump(D, a, c, 0.1 + r() * 0.13, 5 + Math.floor(r() * 3), r, 1.4); if (i % 70 === 69) yield; }
  // Longer where the mower doesn't get to.
  for (const e of [-1, 1]) { fringe(D, e * (path + 0.2), -0.85, e * (path + 0.2), C + 4, r, { n: 7, h: 0.17, w: 0.3, off: 0.05 }); for (let i = 0; i < 7; i++) around(D, e * 3.2, -1.3 - i * 1.72, 0.08, r, { n: 4, h: 0.3 }); } for (const [a0, a1] of [[-8.2, -GAP - 0.1], [GAP + 0.1, side - 0.1]]) fringe(D, a0, -0.3, a1, -0.3, r, { n: 6, h: 0.32, off: 0.08 }); fringe(D, end, -0.35, -8.2, -0.35, r, { n: 2.5, h: 0.4, off: 0.12 }); yield;
  fringe(D, -16.4, C + 1.62, -6.6, C + 1.62, r, { n: 4, h: 0.22 }); fringe(D, -19.7, C + 1.62, -17.5, C + 1.62, r, { n: 4, h: 0.22 }); fringe(D, 5.7, C + 1.62, 9.1, C + 1.62, r, { n: 5, h: 0.22 }); fringe(D, side - 0.82, -0.6, side - 0.82, -6.8, r, { n: 5, h: 0.22 }); fringe(D, WG.a1 + 0.12, WG.c, WG.a1 + 0.12, -10.6, r, { n: 4, h: 0.3 }); fringe(D, end + 0.5, WG.c + 0.12, WG.a1, WG.c + 0.12, r, { n: 3, h: 0.3 });
  for (const [a, c, , k] of trees) around(D, a, c, 0.38 * k, r, { n: 12, h: 0.3 }); for (const [a, c] of [[-7.4, -6.2], [-16.6, -5.4], [5.6, -3.0]]) around(D, a, c, 0.16, r, { n: 8, h: 0.34 }); for (let i = 0; i < 3; i++) around(D, -4.7 - i * 1.5, -9.3, 0.4, r, { n: 10, h: 0.26 }); around(D, 5.2, -6.4, 0.85, r, { n: 18, h: 0.34 }); for (const [a, c] of [[-9.85, -6.9], [-8.55, -6.9], [-9.85, -7.3], [-8.55, -7.3]]) around(D, a, c, 0.06, r, { n: 4, h: 0.4 }); for (let i = 0; i < 20; i++) { const a = -2.35 - i * 0.74; if (a < WG.a1 + 1.4) break; around(D, a, C + 3.2, 0.36, r, { n: 5, h: 0.13 }); } yield;
}

export function* academy(B, D) {
  yield* stock(); const r = seeded(911); const at = (m) => D.to(m).sub(0, 0, C); const make = (n) => Array.from({ length: n }, () => B.mesh());
  { const [m, t] = make(2); yield* entrance(at(m), at(t), r); yield* lay(B, m, { max: 1.6, no: 'low high stair wing' }); yield* lay(B, t, { max: 2.4, no: 'low high stair wing', open: true }); }
  { const [m, t, g, h] = make(4); const trees = yield* garden(D.to(m), D.to(t), D.to(g), r); yield* lay(B, m, { max: 1.5, no: 'hall high stair' }); yield* lay(B, t, { max: 4, no: 'hall high stair', open: true }); yield* lay(B, g, { max: 3, no: 'door hall low high stair', open: true }); yield* grass(D.to(h), r, trees); yield* lay(B, h, { max: 3, no: 'hall high stair' }); }
  { const [m, n, t] = make(3); yield* front(at(m), r); yield* lay(B, m, { max: 4, no: INSIDE + ' wing', open: true }); yield* corridors(at(t), at(n), ST.a1, -BR, [2, 4], r, { 2: 1, 4: 2 }); yield* lay(B, n, { max: 1.7, no: 'door hall stair wing lawn gate' }); yield* corridors(at(t), at(t), ST.a1, -BR, [1, 3], r); yield* corridors(at(t), at(t), WG.a0, WG.a1, [2, 3, 4], r); yield* lay(B, t, { max: 5, no: INSIDE + ' stair wing', open: true }); }
  { const [m, n, t] = make(3); ground(at(m), r); yield* lay(B, m, { max: 2.4, no: 'hall low high stair wing', open: true }); yield* body(at(n), r); yield* lay(B, n, { max: 4.5, no: INSIDE + ' wing', open: true }); yield* wing(D.to(t), r); yield* lay(B, t, { max: 2.4, no: INSIDE + ' stair', open: true }); }
}
