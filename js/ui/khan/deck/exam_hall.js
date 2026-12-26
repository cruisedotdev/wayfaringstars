// The hall that the exam's in (Agnes Khan's horror; docs/khan/HORROR17.md). A piece for maze.js. She comes in at 0, 0, and there's one way through the desks, that goes to hers.
//
//   hall(G, { seed, rows }) → the piece, with { seat, others: [12 of { d, set(k, E) }], clock }
//
// others: the other people who are writing, the nearest one first. d: how far away they are, in meters. There's nothing further away than 130 m in here (gl.js), so whoever's further away than NEAR
// is made smaller, at that distance, right where she'd be if you were sitting on the chair. It's only right from there, and none of them is on until she's sitting on it.
import { mat4 } from '../gl.js';
import { mesh, textures, person } from '../places.js';
import { make, bake, once, lampsOf, materials, frame, clockAt, hazy } from '../stands.js';
import { at as spot } from '../models.js';
import { block as solid, tubeOf, dice } from '../shape.js';
import { deskAt, seatAt, speakerAt } from '../fittings.js';
import { deskLamp } from '../indoors.js';
import { pair, plane, PW, PH } from './drill_kit.js';

const PI = Math.PI; const [PX, PZ, X0] = [1.02, 1.72, 1.36]; const [COLS, ROWS, MINE] = [17, 32, 11]; const Z = (j) => -2.6 - j * PZ; const box = (x0, x1, z0, z1) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.abs(x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, ry: 0 });
export const EYE = 1.32; const NEAR = 112; const SIT = Z(MINE) + 0.5;
// How far away each of them is.
export const FAR = [8.6, 13.76, 20.64, 29.24, 44, 64, 95, 150, 240, 400, 700, 1300];
// The first four are on the flat. After that the floor goes up, like it does in a lecture hall. [how far to the right, how far up], for each meter that they're away.
const UP = [[0.36, 0.035], [0.1, 0.07], [0.55, 0.11], [0.24, 0.155], [0.02, 0.2], [0.3, 0.245], [-0.09, 0.29], [0.13, 0.335]];

// A lamp that's a long way off: the bulb, and the light that's around it.
function halo() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const d = g.createImageData(64, 64); for (let i = 0; i < 4096; i++) { const r = Math.hypot((i % 64) - 31.5, Math.floor(i / 64) - 31.5) / 31.5; const v = r < 0.2 ? 255 : 105 * Math.max(0, 1 - (r - 0.2) / 0.74) ** 2.2; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = r < 0.8 ? 255 : 0; }
  g.putImageData(d, 0, 0); Object.assign(textures('dx-halo'), { canvas: c, data: undefined, mode: 1, gain: 1, once: true, bump: 0, own: true }); mesh().scale['dx-halo'] = 1;
}

// A desk and a chair, for when nobody's close enough to see what they're made of. fine: with legs that are round.
function plain(m, P, fine) {
  if (fine) { solid(m, 'wood', P, 0.62, 0.024, 0.42, { b: 0.709, r: 0.006, sh: 1.75, skip: '' }); solid(m, 'enamel', P, 0.54, 0.09, 0.35, { b: 0.65, r: 0.004, sh: 0.8, skip: 't' }); for (const s of [-1, 1]) { tubeOf(m, 'enamel', P, [[s * 0.27, 0.64, -0.05], [s * 0.285, 0.03, -0.05]], 0.0125, { n: 5, sh: 0.92 }); solid(m, 'enamel', P, 0.022, 0.024, 0.4, { a: s * 0.285, b: 0.03, r: 0.004, sh: 0.86 }); } solid(m, 'wood', P, 0.38, 0.016, 0.36, { b: 0.427, c: 0.5, r: 0.005, sh: 1.6 }); solid(m, 'wood', P, 0.36, 0.17, 0.014, { b: 0.72, c: 0.7, r: 0.005, sh: 1.6 }); for (const s of [-1, 1]) { tubeOf(m, 'enamel', P, [[s * 0.17, 0.8, 0.71], [s * 0.17, 0.42, 0.66], [s * 0.18, 0.02, 0.68]], 0.011, { n: 4, sh: 0.9 }); tubeOf(m, 'enamel', P, [[s * 0.17, 0.42, 0.34], [s * 0.18, 0.02, 0.33]], 0.011, { n: 4, sh: 0.9 }); } return; }
  const Q = (mat, a, b, c, d, sh) => m.quad(mat, P(...a), P(...b), P(...c), P(...d), { sh }); const bx = (mat, w, h, d, b, c, sh) => { const [x, y0, y1, z0, z1] = [w / 2, b - h / 2, b + h / 2, c - d / 2, c + d / 2]; Q(mat, [-x, y1, z1], [x, y1, z1], [x, y1, z0], [-x, y1, z0], sh); Q(mat, [-x, y0, z1], [x, y0, z1], [x, y1, z1], [-x, y1, z1], sh * 0.8); for (const s of [-1, 1]) Q(mat, [s * x, y0, s * z1 + (1 - s) / 2 * 0 + (s < 0 ? z0 + z1 : 0)], [s * x, y0, s > 0 ? z0 : z1], [s * x, y1, s > 0 ? z0 : z1], [s * x, y1, s > 0 ? z1 : z0], sh * 0.75); };
  bx('wood', 0.62, 0.1, 0.42, 0.67, 0, 1.6); bx('wood', 0.38, 0.03, 0.36, 0.42, 0.5, 1.5); Q('wood', [-0.18, 0.63, 0.71], [0.18, 0.63, 0.71], [0.18, 0.8, 0.71], [-0.18, 0.8, 0.71], 1.5); for (const s of [-1, 1]) { Q('enamel', [s * 0.28, 0, -0.035], [s * 0.28, 0, -0.065], [s * 0.27, 0.64, -0.065], [s * 0.27, 0.64, -0.035], 0.9); Q('enamel', [s * 0.28 - 0.013, 0, -0.05], [s * 0.28 + 0.013, 0, -0.05], [s * 0.27 + 0.013, 0.64, -0.05], [s * 0.27 - 0.013, 0.64, -0.05], 0.9); Q('enamel', [s * 0.18 - 0.012, 0, 0.68], [s * 0.18 + 0.012, 0, 0.68], [s * 0.17 + 0.012, 0.7, 0.7], [s * 0.17 - 0.012, 0.7, 0.7], 0.9); }
}

export function hall(G, { seed = 1 } = {}) {
  materials(); halo(); const L = lampsOf(0.05); const mz = Z(MINE); const items = []; const walls = []; L.push({ x: -0.2, y: 1.06, z: mz - 0.02, i: 1.7, k: 1.25 }, { x: 0, y: 2.2, z: -0.7, i: 0.8, k: 0.35 }); for (const z of [-3.5, -7.5, -11.5, -15.5]) L.push({ x: 0, y: 1.9, z, i: 0.42, k: 0.9, ghost: true }); L.push({ x: -0.1, y: 1.3, z: mz, i: 1.3, k: 1.7, ghost: true }); const dim = (j) => Object.assign([...L], { amb: 0.05 + 0.2 * Math.exp(-j / 7) }); const H = 7; const W = X0 + COLS * PX + 6; const T = spot(0, 0, mz); const clockX = 4.6; const clockZ = mz - 8.5; L.push({ x: clockX - 0.3, y: 3.1, z: clockZ + 1.3, i: 1.9, k: 0.9 });
  // The floor, and the wall that she came in through. There aren't any others that she could see.
  { const m = make(); plane(m, 'lino', (u, v) => [u, 0, -v], [-W, W], [0, 74], [0, 1, 0], { step: 1.9 }); plane(m, 'plaster', (u, v) => [u, v, 0], [-W, W], [0.95, H], [0, 0, -1], { step: 1.6, sh: 0.8, holes: [[-PW / 2, PW / 2, 0.95, PH]] }); plane(m, 'wood', (u, v) => [u, v, 0], [-W, W], [0, 0.95], [0, 0, -1], { step: 1.6, sh: 0.8, holes: [[-PW / 2, PW / 2, 0, 0.95]] }); frame(m, 0, 0, 0, PI, { w: PW, h: PH }); speakerAt(m, spot(1.9, 2.5, 0, PI)); items.push(G.mesh(bake(m, L))); }
  // The desks, a row at a time. The ones that she walks past, and the ones around hers, are better than the rest.
  for (let j = 0; j < ROWS; j++) {
    const z = Z(j); const near = j <= MINE + 5; for (const s of [-1, 1]) { const m = make(); for (let i = 0; i < COLS; i++) { const x = s * (X0 + i * PX); const P = spot(x + (dice(i, j, 3 + s) - 0.5) * 0.03, 0, z + (dice(i, j, 6 + s) - 0.5) * 0.03, (dice(i, j, 9 + s) - 0.5) * 0.03); if (i === 0 && Math.abs(j - MINE) < 2) { deskAt(m, P); seatAt(m, (a, b, c) => P(a, b, c + 0.5)); } else plain(m, P, near && i < 3); } items.push(G.mesh(bake(m, dim(j)))); }
  }
  for (const s of [-1, 1]) walls.push(box(s * (X0 - 0.33), s * (W + 2), -2.2, Z(ROWS)), box(s * (PW / 2 + 0.02), s * (W + 2), -0.05, 0.3), box(s * (W - 1), s * (W + 2), 0, -3)); walls.push(box(-X0, X0, mz + 0.28, mz - 1.2));
  // Hers is in the middle of the way through. There's a lamp on it, and a pencil, and the paper's lying face down.
  { const m = make(); deskAt(m, T); seatAt(m, spot(0, 0, mz + 0.62)); deskLamp(m, spot(-0.24, 0.72, mz - 0.13, 0.5 + PI / 2)); items.push(G.mesh(bake(m, L))); const q = make(); solid(q, 'white', spot(0.06, 0.7225, mz + 0.02, 0.03), 0.21, 0.002, 0.297, { r: 0.0005, sh: 1.25, skip: 'b' }); items.push(G.mesh(bake(q, L))); const p = make(); tubeOf(p, 'straw', spot(0, 0, 0), [[0.205, 0.726, mz + 0.1], [0.225, 0.726, mz - 0.07]], 0.0036, { n: 6, sh: 1.6 }); items.push(G.mesh(bake(p, L))); }
  // The clock hangs from something that's too far up to see.
  const cm = make(); const clock = clockAt(G, cm, clockX, 3.55, clockZ, 0, { r: 0.62, hang: 3.6 }); items.push(...clock.items, G.mesh(bake(cm, L)));
  const lights = hazy(L, 60).map((l, i) => ({ ...l, tube: false, on: 0, air: i ? 0.35 : 0.5, cast: false, far: i ? 16 : 40 }));

  // ── the other ones ──
  // Four of them are on desks that are there anyway. Whoever's further away than those brings a bit of the floor with her, and the desks that are around her.
  const lamp = once(G, 'dx-lamp', () => { const m = make(); deskLamp(m, spot(0.27, 0.722, -0.14, -0.3)); return G.mesh(bake(m, Object.assign([{ x: 0, y: 1, z: 0.5, i: 0.9, k: 0.2 }], { amb: 0.3 }))); }); const glow = once(G, 'dx-glow', () => { const m = mesh(); m.quad('dx-halo', [-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, 0.5, 0], [-0.5, 0.5, 0], { uv: [0, 0, 1, 1] }); return G.mesh(m, { flat: false }); });
  const isle = once(G, 'dx-isle', () => { const m = make(); const l = Object.assign([{ x: 0.1, y: 1.08, z: -0.05, i: 2.6, k: 0.32 }], { amb: 0 }); plane(m, 'lino', (u, v) => [u, 0, -v], [-4.6, 4.6], [-4.6, 4.6], [0, 1, 0], { step: 0.92, sh: (u, v) => Math.max(0, 1 - Math.hypot(u, v) / 4.5) ** 0.7 }); for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) plain(m, spot(i * PX, 0, j * PZ), false); return G.mesh(bake(m, l), { air: { fogK: 0, dark: 0 } }); });
  // What's around her own lamp. It's for seeing it from the door, and there's less and less of it the closer she gets.
  const hers = { ...glow, air: { fogK: 0, dark: 0 }, on: true }; const walk = (d) => { const s = 0.95 * Math.min(1, Math.max(0, (d - 2.5) / 9)); hers.on = s > 0.01; hers.m = mat4.at(-0.16, 1.07, mz + 0.1, 0, 0, 0, Math.max(s, 0.01)); }; walk(20); items.push(hers);
  const people = []; const others = FAR.map((d, i) => {
    const x = i < 4 ? X0 + [4, 1, 9, 5][i] * PX : d * UP[i - 4][0]; const up = i < 4 ? 0 : d * UP[i - 4][1]; const real = i < 4; const k = Math.min(1, NEAR / d); const z = SIT - d * k; const M = (dx, dy, dz, s = 1, tilt = 0) => mat4.at(x * k + dx * k, y + dy * k, z + dz * k, 0, tilt, 0, k * s); const y = EYE * (1 - k) + up * k; const mine = [];
    if (real) { mine.push({ ...lamp, m: mat4.at(x, 0, z) }); const l = { x: x + 0.3, y: 1.06, z: z + 0.02, i: 0, k: 0.5, on: 1, far: 90, air: 0.35, cast: false, pri: 30 }; lights.push(l); mine.light = l; } else mine.push({ ...isle, m: M(0, 0, 0, 1, 0.3) });
    // What's left of a lamp from that far away is a dot.
    const s = 0.33 + 0.036 * d; mine.push({ ...glow, m: M(real ? 0.33 : 0.4, 1.08, -0.1, s), air: { fogK: 0, dark: 0 } });
    if (d < 420) { const it = person(G, { w: 0.42 * k, h: 1.24 * k }); const p = { it, x: x * k, y, z: z + 0.52 * k }; mine.push(it); people.push(p); }
    for (const it of mine) it.on = false; items.push(...mine); return { d, x, set(v) { for (const it of mine) it.on = v > 0; if (mine.light) mine.light.i = 1.25 * v; } };
  });
  const S = { items, walls, lights, people, ports: { in: { x: 0, z: 0, ry: PI, w: PW, h: PH } }, env: { amb: 0.03, fogK: 0.022, fogC: 0, fogS: 0.014, snow: 0 }, sound: 'floor', others, clock, walk, seat: { x: 0, z: SIT }, eye: null, fresh() { for (const o of others) o.set(0); clock.set(4, 10); } }; items.push(pair(G, S.ports.in, { x: 0, z: 0.03, ry: 0 })); S.fresh(); return S;
}
