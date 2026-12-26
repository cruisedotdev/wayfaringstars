// The swimming pool with no water in it (Agnes Khan's horror; docs/khan/HORROR16.md). It's one piece for maze.js, early on the eleventh night, and she only gets to it once.
//
//   pool(G, o)     o: { din, dout }. She comes in at a corner of the hall, and the way out's on the other side. She can go around the shallow end, or down the steps,
//                  through it, and up the ones on the right
//
// Its floor slopes, like it does in any of them, and then it doesn't stop. It goes on under the wall at the end of the hall, as wide as it is up here, with the lines still
// on it. 80 meters further there's another lamp with a ladder under it. A rope with floats on it keeps her out of the part that's too deep to climb out of.
//
// None of it's painted. There are five lamps, and it's a few big surfaces, so there's nothing here to wait for.
import { mesh } from './places.js';
import { at } from './models.js';
import { block, tubeOf, turned, dice } from './shape.js';
import { bulbAt, hoodAt, clockAt, drainAt } from './fittings.js';
import { leaf, lining, doorway, DW, DH } from './halls.js';
import { INDOORS } from './odd.js';
import { snd } from './snd.js';
import { bearing, panOf } from './view.js';

const PI = Math.PI; const [X0, X1, N, H] = [-3.2, 14.8, -38, 6.4]; const [A, B, Z, END] = [1.2, 12.2, -3.6, -150]; // the hall, and the pool in it: from A to B, and from Z on
const ROPE = -12; const EXIT = -10.4; const IN = [1.7, 4.5]; const UP = [-6.2, -8.5]; const [L0, L1] = [1.28, 2.38]; // the steps: where they are along the edge, and how far they stick out
const deep = (z) => (z > ROPE ? 0.8 + 0.15 * (Z - z) : 0.8 + 0.15 * (Z - ROPE) + 0.26 * (ROPE - z)); const LAST = -92;
// How high the floor is.
export function ground(x, z) {
  if (z > Z || x < A || x > B) return 0; const y = -deep(z);
  if (x > IN[0] && x < IN[1] && z > Z - L0) return y * (Z - z) / L0; if (z < UP[0] && z > UP[1] && x > B - L1) return y * (B - x) / L1; return y;
}

export function pool(G, o = {}) {
  const m = mesh(); const b = mesh(); const q = (mat, p, sh = 1, k = m) => k.quad(mat, ...p, { sh }); const box = (mat, x, y, z, w, h, d, sh = 1, faces = 'nsewtb', k = m) => k.box(mat, x, y, z, w, h, d, { sh, faces }); const O = (x, y, z) => [x, y, z];
  // ── the hall ──
  const T = 2.1; const wall = (P, u0, u1, y0, y1, hole = null, k = 1) => { const f = (mat, a, c, d, e, s) => q(mat, [P(a, d), P(c, d), P(c, e), P(a, e)], s * k); for (const [mat, d, e, s] of [['tile', y0, T, 0.9], ['plaster', T, y1, 0.72]]) { if (e <= d) continue; if (!hole || e <= 0) { f(mat, u0, u1, d, e, s); continue; } f(mat, u0, hole - DW / 2, d, e, s); f(mat, hole + DW / 2, u1, d, e, s); if (e > DH) f(mat, hole - DW / 2, hole + DW / 2, Math.max(d, DH), e, s); } };
  wall((u, y) => [-u, y, -0.06], -X1, -X0, 0, H, 0.0001); wall((u, y) => [X0, y, -u], 0, -N, 0, H); wall((u, y) => [X1, y, u], N, 0, 0, H, EXIT); wall((u, y) => [u, y, N], X0, X1, 0, H, null, 1.1); q('plaster', [[X0, H, N], [X1, H, N], [X1, H, 0], [X0, H, 0]], 0.5);
  for (const [x0, x1, z0, z1] of [[X0, X1, 0, Z], [X0, A, Z, N], [B, X1, Z, N]]) q('tile', [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], 0.78);
  for (let z = -2.6; z > N; z -= 5.2) { box('plaster', (X0 + X1) / 2, H - 0.24, z, X1 - X0, 0.48, 0.3, 0.7, 'nsb'); for (const s of [X0 + 0.14, X1 - 0.14]) if (Math.abs(z - EXIT) > 1.2) box('plaster', s, H / 2, z, 0.28, H, 0.34, 0.85, 'nsew'); }
  // High up on the left there are windows, and it's as dark out there as it is anywhere tonight.
  for (let z = -5.2; z > N + 2; z -= 5.2) { box('black', X0 + 0.012, 4.35, z, 0.01, 2.0, 3.9, 1, 'e'); for (let i = 0; i < 5; i++) box('gray', X0 + 0.03, 4.35, z - 1.95 + i * 0.975, 0.05, 2.06, i % 4 ? 0.04 : 0.09, 1.2, 'nse'); for (const y of [3.33, 4.6, 5.37]) box('gray', X0 + 0.035, y, z, 0.06, y === 4.6 ? 0.04 : 0.09, 3.98, 1.2, 'etb'); }
  // What's always there: a bench, floats that nobody's put away, a pole with a hook on it, hoses, and the high chair.
  for (const x of [5.0, 8.4]) { for (let i = 0; i < 3; i++) box('wood', x, 0.44, -0.3 - i * 0.13, 2.4, 0.035, 0.11, 1.3 + 0.1 * i, 'sewt'); for (const s of [-1, 1]) { box('gray', x + s * 0.95, 0.21, -0.43, 0.05, 0.42, 0.36, 1.1, 'sew'); } }
  for (let i = 0; i < 9; i++) { const k = dice(i, 3); block(m, i % 3 ? 'white' : 'gray', at(X0 + 0.42 + 0.03 * k, 0.035 + i * 0.042, -4.6 + 0.04 * k, 0.2 * (k - 0.5)), 0.46, 0.04, 0.3, { r: 0.012, sh: 0.8 + 0.3 * k }); }
  for (const s of [-1, 1]) box('iron', X0 + 0.06, 1.5, -9 + s * 1.3, 0.1, 0.05, 0.03, 2); tubeOf(m, 'chrome', O, [[X0 + 0.09, 1.54, -6.6], [X0 + 0.09, 1.54, -11.4]], 0.017, { n: 6, sh: 1.1 }); tubeOf(m, 'chrome', O, [[X0 + 0.09, 1.54, -11.4], [X0 + 0.09, 1.52, -11.62], [X0 + 0.2, 1.42, -11.74], [X0 + 0.32, 1.44, -11.62], [X0 + 0.33, 1.5, -11.5]], 0.013, { n: 5, sh: 1.1 });
  { const [x, z] = [13.75, -14.2]; for (const a of [-1, 1]) for (const c of [-1, 1]) tubeOf(m, 'enamel', O, [[x + a * 0.42, 0, z + c * 0.42], [x + a * 0.27, 1.75, z + c * 0.27]], 0.026, { n: 6, sh: 1.2 }); for (let i = 0; i < 5; i++) { const y = 0.3 + i * 0.32; const w = 0.42 - 0.15 * y / 1.75; box('enamel', x - w, y, z, 0.035, 0.035, w * 2, 1.3, 'nsewtb'); } box('wood', x, 1.77, z, 0.62, 0.045, 0.6, 1.4); box('wood', x + 0.27, 2.12, z, 0.035, 0.42, 0.56, 1.3); for (const c of [-1, 1]) box('wood', x, 1.99, z + c * 0.29, 0.5, 0.035, 0.05, 1.3); }
  // ── the edge, and the gutter behind it ──
  const rim = (x0, x1, z0, z1, along) => { const n = Math.max(1, Math.round(Math.abs(along === 'x' ? x1 - x0 : z1 - z0) / 1.5)); for (let i = 0; i < n; i++) { const [a, c] = along === 'x' ? [x0 + (x1 - x0) * (i + 0.5) / n, (z0 + z1) / 2] : [(x0 + x1) / 2, z0 + (z1 - z0) * (i + 0.5) / n]; const l = Math.abs(along === 'x' ? x1 - x0 : z1 - z0) / n - 0.008; const near = c > -16; const s = 1.35 + 0.16 * dice(i, Math.round(c), 7); if (near) block(m, 'gray', at(a, 0, c), along === 'x' ? l : 0.3, 0.09, along === 'x' ? 0.3 : l, { r: 0.018, sh: s, skip: 'b' }); else box('gray', a, 0.022, c, 0.3, 0.046, l, s, 'nsewt'); } };
  const lip = 0.12; rim(A - 0.3 + lip, A + lip, Z, N, 'z'); rim(B - lip, B + 0.3 - lip, Z, UP[0], 'z'); rim(B - lip, B + 0.3 - lip, UP[1], N, 'z'); rim(A - 0.3 + lip, IN[0], Z + 0.3 - lip, Z - lip, 'x'); rim(IN[1], B + 0.3 - lip, Z + 0.3 - lip, Z - lip, 'x'); for (const x of [A - 0.32, B + 0.32]) box('black', x, 0.004, (Z + N) / 2, 0.13, 0.008, Z - N, 1, 't');
  // ── the pool ──
  // Each line on the floor is a part of the floor, so nothing's lying on top of anything. The tiles at the sides go down along with it.
  const zs = [Z, ROPE, N, -60, -90, -120, END]; const lines = [2.6, 4.67, 6.73, 8.8, 10.8]; const cut = [[A, null]]; for (const x of lines) cut.push([x - 0.13, 1], [x + 0.13, null]); cut.push([B, null]);
  for (let i = 0; i < zs.length - 1; i++) { const [z0, z1] = [zs[i], zs[i + 1]]; const [y0, y1] = [-deep(z0), -deep(z1)]; for (let j = 0; j < cut.length - 1; j++) { const [x0, dark] = cut[j]; const x1 = cut[j + 1][0]; const p = (a, c) => [[x0, -deep(a), a], [x1, -deep(a), a], [x1, -deep(c), c], [x0, -deep(c), c]]; if (dark && !i) { q('tile', p(Z, Z - 1.6), 1, b); q('dark', p(Z - 1.6, z1), 2.4, b); } else q(dark ? 'dark' : 'tile', p(z0, z1), dark ? 2.4 : 1, b); }
    for (const [x, s] of [[A, 1], [B, -1]]) { const l = [[x, y0, z0], [x, y1, z1], [x, 0, z1], [x, 0, z0]]; q('tile', s > 0 ? l : [l[1], l[0], l[3], l[2]], 0.95, b); } }
  q('tile', [[A, -deep(Z), Z], [B, -deep(Z), Z], [B, 0, Z], [A, 0, Z]], 0.9, b); q('plaster', [[A, -0.5, END], [B, -0.5, END], [B, -0.5, N], [A, -0.5, N]], 0.4, b); q('plaster', [[A, -0.5, N], [B, -0.5, N], [B, 0.02, N], [A, 0.02, N]], 0.9, b);
  // The steps at both of them, with a rail on each side.
  for (let i = 0; i < 4; i++) { const d = L0 / 4; const y = -deep(Z) * (i + 0.6) / 4; box('tile', (IN[0] + IN[1]) / 2, (y - 1.3) / 2, Z - (i + 0.5) * d, IN[1] - IN[0], y + 1.3, d, 1 - i * 0.05, 'sewt', b); box('dark', (IN[0] + IN[1]) / 2, y + 0.002, Z - (i + 1) * d + 0.03, IN[1] - IN[0], 0.005, 0.05, 2.4, 't', b); }
  const D = deep((UP[0] + UP[1]) / 2); for (let i = 0; i < 7; i++) { const d = L1 / 7; const y = -D * (i + 0.6) / 7; box('tile', B - (i + 0.5) * d, (y - 1.9) / 2, (UP[0] + UP[1]) / 2, d, y + 1.9, UP[0] - UP[1], 1 - i * 0.04, 'nswt', b); box('dark', B - (i + 1) * d + 0.03, y + 0.002, (UP[0] + UP[1]) / 2, 0.05, 0.005, UP[0] - UP[1], 2.4, 't', b); }
  const rail = (p, n) => tubeOf(b, 'chrome', O, p, 0.021, { n, sh: 1.6 }); for (const x of [IN[0] + 0.05, IN[1] - 0.05]) rail([[x, 0, Z + 0.34], [x, 0.78, Z + 0.34], [x, 0.9, Z + 0.24], [x, 0.9, Z + 0.1], [x, 0.9 - deep(Z) - 0.1, Z - L0], [x, 0.02 - deep(Z), Z - L0 - 0.08]], 8); for (const z of [UP[0] - 0.05, UP[1] + 0.05]) rail([[B + 0.34, 0, z], [B + 0.34, 0.78, z], [B + 0.24, 0.9, z], [B + 0.1, 0.9, z], [B - L1, 0.9 - deep(z) - 0.06, z], [B - L1 - 0.08, 0.02 - deep(z), z]], 8);
  // The rope across it.
  { const y = (x) => -0.2 - 0.82 * Math.sin(PI * (x - A) / (B - A)) ** 0.7; const pts = Array.from({ length: 23 }, (_, i) => { const x = A + 0.02 + (B - A - 0.04) * i / 22; return [x, y(x), ROPE]; }); tubeOf(b, 'white', O, pts, 0.011, { n: 5, sh: 1.1 }); for (let i = 1; i < 28; i++) { const x = A + (B - A) * i / 28; const a = Math.atan((y(x + 0.1) - y(x - 0.1)) / 0.2); turned(b, i % 2 ? 'white' : 'gray', at(x, y(x), ROPE, 0, 0, a), [[-0.075, 0.02], [-0.055, 0.045], [0, 0.055], [0.055, 0.045], [0.075, 0.02]], { axis: 'x', seg: 8, sh: i % 2 ? 1.15 : 0.7 }); } for (const x of [A, B]) turned(b, 'chrome', at(x, -0.2, ROPE), [[-0.03, 0.05], [0.03, 0.05]], { axis: 'x', seg: 10, sh: 1.2, caps: '01' }); }
  drainAt(b, at(7.7, -deep(-9.3) + 0.001, -9.3, 0, -Math.atan(0.15)), 0.14);
  // The ladder at the deep end, all the way down. The other one's just like it.
  const ladder = (z, top, down) => { const x = B - 0.11; for (const s of [-1, 1]) tubeOf(b, 'chrome', O, [...(top ? [[x + 0.42, 0, z + s * 0.23], [x + 0.42, 0.62, z + s * 0.23], [x + 0.32, 0.8, z + s * 0.23], [x + 0.12, 0.8, z + s * 0.23], [x, 0.66, z + s * 0.23]] : [[x, down + 11, z + s * 0.23]]), [x, down + 0.1, z + s * 0.23]], 0.021, { n: 7, sh: 1.7 }); for (let y = (top ? -0.25 : down + 10.7); y > down + 0.15; y -= 0.3) box('chrome', x, y, z, 0.07, 0.022, 0.44, 1.5, 'wtb', b); };
  ladder(-33.5, true, -deep(-33.5)); ladder(LAST, false, -deep(LAST));
  // ── lamps ──
  const lights = []; const hang = (x, y, z, l) => { hoodAt(m, at(x, y, z), { r: 0.27, h: 0.2 }); bulbAt(m, at(x, y - 0.02, z), { l: 0, r: 0.06, rose: false, on: !!l }); tubeOf(m, 'iron', O, [[x, y + 0.18, z], [x, H - 0.4, z]], 0.012, { n: 5, sh: 2 }); if (l) lights.push({ x, y: y - 0.12, z, far: 200, dir: [0, -1, 0, 0.12], soft: 0.5, bounce: 0.08, glow: 0.5, ...l }); };
  hang(3.0, 4.9, -2.6, { i: 2.0, k: 0.12 }); hang(11.0, 4.9, -2.6); hang(3.0, 4.9, -13); hang(11.0, 4.9, -13, { i: 1.9, k: 0.12 }); for (const x of [3.0, 11.0]) hang(x, 4.9, -23.4); hang(3.0, 4.9, -33.8); hang(11.3, 4.4, -33.8, { i: 2.6, k: 0.13 });
  { const y = -deep(LAST) + 5.5; hoodAt(b, at(B - 0.42, y, LAST, -PI / 2), { r: 0.2, h: 0.14, back: 0.4 }); bulbAt(b, at(B - 0.42, y - 0.02, LAST), { l: 0, r: 0.07, rose: false }); lights.push({ x: B - 0.5, y: y - 0.12, z: LAST, i: 6, k: 0.3, far: 200 }); } lights.push({ x: 5, y: 3.5, z: -8, i: 0.16, k: 0.04, fill: true, far: 200 });
  clockAt(m, at(6.7, 4.1, N), { r: 0.42, h: 3, min: 10 });
  // ── the doors, and what she can't go through ──
  doorway(m, 0, -0.06, PI, { w: DW, h: DH }); lining(m); doorway(m, X1, EXIT, -PI / 2, { w: DW, h: DH }); const ports = { in: { x: 0, z: 0, ry: PI, w: DW, h: DH, slide: o.din === 'slide' }, out: { x: X1, z: EXIT, ry: -PI / 2, w: DW, h: DH, slide: o.dout === 'slide', door: { k: 0, open: false, slide: o.dout === 'slide' } } };
  const items = [G.mesh(m), G.mesh(b), leaf(G, ports.in, { x: 0, z: 0, ry: 0 }), leaf(G, ports.out, { x: X1, z: EXIT, ry: -PI / 2 })]; const walls = []; const W = (x0, x1, z0, z1) => walls.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.abs(x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, ry: 0 }); const h = DW / 2 + 0.02;
  W(X0, -h, -0.08, 0.2); W(h, X1, -0.08, 0.2); W(X0 - 0.2, X0, N, 0); W(X1, X1 + 0.2, N, EXIT - h); W(X1, X1 + 0.2, EXIT + h, 0); W(X0, X1, N - 0.2, N); W(A - 0.16, A + 0.02, N, Z); W(B - 0.02, B + 0.16, N, UP[1]); W(B - 0.02, B + 0.16, UP[0], Z); W(A - 0.1, IN[0], Z - 0.02, Z + 0.16); W(IN[1], B + 0.1, Z - 0.02, Z + 0.16); for (const x of [IN[0], IN[1]]) W(x - 0.03, x + 0.03, Z - L0 - 0.1, Z + 0.3); for (const z of UP) W(B - L1 - 0.1, B + 0.3, z - 0.03, z + 0.03); W(A, B, ROPE - 0.06, ROPE + 0.06); for (const x of [5.0, 8.4]) W(x - 1.2, x + 1.2, -0.62, 0); W(13.3, 14.2, -14.65, -13.75); W(X0, X0 + 0.68, -4.85, -4.35);
  const S = { items, walls, ports, lights, people: [], sound: 'tile', hand: 0.1, ground, env: { ...INDOORS, amb: 0.022, fogK: 0.011, fogS: 0.02 }, way: () => [[0, -1.8], [13.6, -1.9], [13.6, EXIT], [X1 - 0.6, EXIT]],
    fresh() { S.t0 = 0; S.drip = 1.5; S.said = false; },
    step(E, dt) {
      const { cam } = E; S.t0 += dt; S.drip -= dt; if (S.drip < 0) { S.drip = 3 + Math.random() * 4; snd.play('drip', { v: 0.32, rate: 0.7 + Math.random() * 0.3, take: Math.floor(Math.random() * 7), pan: Math.random() * 1.2 - 0.6, far: 1400 }); }
      // Something shuts, or something's fallen over. It's a lot further away than the wall over there is, and then it's still going.
      if (!S.said && S.t0 > 7 && (cam.x > 4 || cam.z < -4)) { S.said = true; const pan = panOf(bearing(cam, 7, LAST)); snd.play('thump', { v: 0.75, rate: 0.55, take: 0, far: 380, pan }); snd.play('thump', { v: 0.26, rate: 0.52, take: 1, far: 260, at: 0.95, pan: pan * 0.5 }); snd.play('thump', { v: 0.12, rate: 0.5, take: 0, far: 190, at: 2.1, pan: 0 }); }
    } }; S.fresh(); return S;
}
