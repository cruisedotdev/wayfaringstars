// Rooms that the corridor hasn't got (docs/khan/HORROR8.md). They're pieces for maze.js, the same as the ones in halls.js,
// and each of them's a different shape. Whatever happens in one happens where she isn't looking.
//
//   washroom(G)     sinks, a mirror, and four stalls with their doors shut. There are boots under one of them
//   low(G)          the ceiling comes down and the walls come in, and the door at the end's about as high as her waist
//   away(G)         the door at the end won't come any nearer while she's looking at it
//   flight(G, o)    half a floor of stairs. o: { up, mouth: 'door', end: 'turn' | 'door' }
//   twin(G)         windows onto a corridor that's the same as this one, with somebody in it who keeps up with her
//   sheets(G)       the drying room
//   vast(G)         pillars, and no walls that she can see, and one door with a light over it
//   chairs(G)       thirty of them, and they're all facing her whenever she looks
//   pool(G)         a swimming pool with no water in it. The way out's at the bottom of the deep end
//   rattle(G)       more doors than there's room for, and somebody's trying all of the handles
//   lamps(G)        a long corridor, and only the lamp over her is on. After a while there's another one, behind her
import { mat4 } from './gl.js';
import { mesh, person, dormDoor, doorway, chair } from './places.js';
import { pair, boot, at as spot } from './models.js';
import { basin, lever } from './fixtures.js';
import { hall, leaf, lining, DW, DH } from './halls.js';
import { snd } from './snd.js';
import { gentle, ease, bearing, dist, panOf, hush } from './view.js';

export const INDOORS = { amb: 0.022, fogK: 0.035, fogC: 0.03, fogS: 0.03, snow: 0 };
// How far to one side something has to be before none of it's in the picture.
export const behind = (E, x, z, more = 0.3) => { const a = E.V.cv.width / Math.max(1, E.V.cv.height); return Math.abs(bearing(E.cam, x, z)) > Math.atan(Math.tan(E.cam.fov / 2) * a) + more; };
// A wall straight across, with a way through the middle of it.
export function across(m, z, W, H, { w = 0, h = 0, mat = 'plaster', low = null, y = 0 } = {}) {
  const part = (a, b, y0, y1, t) => { if (b - a > 0.001 && y1 - y0 > 0.001) m.quad(t, [a, y + y0, z], [b, y + y0, z], [b, y + y1, z], [a, y + y1, z], { sh: [0.9, 0.9, 0.85, 0.85] }); }; const [l, D] = low || [mat, 0];
  for (const [a, b] of w ? [[-W, -w / 2], [w / 2, W]] : [[-W, W]]) { if (D) part(a, b, 0, D, l); part(a, b, D, H, mat); } if (w) part(-w / 2, w / 2, h, H, mat);
}
export const jambs = (z, W, w) => [-1, 1].map((s) => ({ x: s * (w / 2 + W) / 2 + s * 0.02, z, hw: (W - w / 2) / 2, hd: 0.04, ry: 0 }));
export const side = (x, z0, z1) => ({ x, z: (z0 + z1) / 2, hw: 0.1, hd: Math.abs(z1 - z0) / 2, ry: 0 });
// The door that she comes in by, and the one that she goes out by. din, dout: 'door' | 'slide'
export function ends(G, m, N, W, H, { w = DW, h = DH, k = 1, low = null, mat = 'plaster', secs = 0.8, reach, din = 'door', dout = 'door' } = {}) {
  across(m, -0.06, W, H, { w: DW, h: DH, low, mat }); doorway(m, 0, -0.06, Math.PI, { w: DW, h: DH }); lining(m); across(m, N, W, H, { w, h, low, mat }); doorway(m, 0, N, 0, { w, h });
  const ports = { in: { x: 0, z: 0, ry: Math.PI, w: DW, h: DH, slide: din === 'slide' }, out: { x: 0, z: N, ry: 0, w, h, slide: dout === 'slide', door: { k: 0, open: false, secs, reach, slide: dout === 'slide' } } };
  return { ports, leaves: [leaf(G, ports.in, { x: 0, z: 0, ry: 0 }), leaf(G, ports.out, { x: 0, z: N, ry: 0 }, { k })], walls: [...jambs(-0.03, W, DW), ...jambs(N - 0.03, W, w)] };
}
export const tube = (m, x, y, z, { on = true, axis = 'z' } = {}) => { m.box('iron', x, y + 0.045, z, axis === 'z' ? 0.2 : 1.3, 0.06, axis === 'z' ? 1.3 : 0.2, { sh: 1.5, faces: 'nsewb' }); m.tube(on ? 'glow' : 'gray', x, y, z, 0.022, 1.16, { axis, seg: 6 }); };

export function washroom(G, o = {}) {
  const m = mesh(); const [W, H, N] = [2.5, 2.5, -8]; const E0 = ends(G, m, N, W, H, { low: ['tile', 1.5], ...o });
  m.quad('tile', [-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N], { sh: 0.8 }); m.quad('plaster', [-W, H, N], [W, H, N], [W, H, 0], [-W, H, 0], { sh: 0.7 }); for (const s of [-1, 1]) { m.quad('tile', [s * W, 0, 0], [s * W, 0, N], [s * W, 1.5, N], [s * W, 1.5, 0]); m.quad('plaster', [s * W, 1.5, 0], [s * W, 1.5, N], [s * W, H, N], [s * W, H, 0], { sh: 0.85 }); m.box('dark', s * (W - 0.01), 1.5, N / 2, 0.02, 0.03, -N, { sh: 5 }); }
  // A long mirror with nothing in it, and the sinks under it.
  m.box('dark', -W + 0.02, 1.62, -4, 0.03, 0.74, 5.7, { sh: 1.6, faces: 'e' }); for (const y of [1.24, 2.0]) m.box('iron', -W + 0.03, y, -4, 0.04, 0.03, 5.76, { sh: 2.4 }); for (const z of [-1.13, -6.87]) m.box('iron', -W + 0.03, 1.62, z, 0.04, 0.76, 0.03, { sh: 2.4 });
  for (let i = 0; i < 4; i++) basin(m, -W, -1.85 - i * 1.43, Math.PI / 2, { soap: i === 1 || i === 2 });
  // The stalls. Their doors stop a hand's width off the floor.
  const X = 1.0; const z0 = -1.15; const w = 1.4; const shut = mesh(); const wide = mesh(); for (let i = 0; i <= 4; i++) m.box('enamel', (X + W) / 2, 1.14, z0 - i * w, W - X, 1.7, 0.035, { sh: 1.1 });
  for (let i = 0; i < 4; i++) { const z = z0 - (i + 0.5) * w; for (const s of [-1, 1]) m.box('enamel', X, 1.14, z + s * 0.53, 0.035, 1.7, 0.34, { sh: 1.2 }); m.box('enamel', X, 1.96, z, 0.035, 0.06, w, { sh: 1.3 }); m.tube('white', W - 0.42, 0.21, z, 0.13, 0.42, { r2: 0.19, seg: 11, sh: 0.9 }); m.box('white', W - 0.13, 0.58, z, 0.2, 0.42, 0.42, { sh: 0.8 }); m.tube('iron', W - 0.13, 1.4, z, 0.012, 1.2, { seg: 5, sh: 2.4 });
    shut.box('enamel', X - 0.004, 1.12, z, 0.026, 1.56, 0.7, { sh: 1.4 }); shut.box('iron', X - 0.03, 1.08, z + 0.28, 0.03, 0.05, 0.07, { sh: 3 }); wide.box('enamel', X + 0.35, 1.12, z - 0.33, 0.7, 1.56, 0.026, { sh: 1.4 }); }
  const under = mesh(); pair(under, boot, X + 0.42, 0, z0 - 2.5 * w, -Math.PI / 2, { gap: 0.16, slump: 0.1 });
  tube(m, -0.7, H - 0.075, -2.3); tube(m, -0.7, H - 0.075, -5.9, { on: false }); const a = G.mesh(shut); const b = G.mesh(wide, { on: false }); const c = G.mesh(under); let drip = 2;
  return { items: [...E0.leaves, G.mesh(m), a, b, c], ports: E0.ports, walls: [...E0.walls, side(-W - 0.1, 0, N), side(W + 0.1, 0, N), { x: -W + 0.25, z: -4, hw: 0.27, hd: 2.7, ry: 0 }, { x: (X + W) / 2, z: z0 - 2 * w, hw: (W - X) / 2 + 0.03, hd: 2 * w, ry: 0 }], lights: [{ x: -0.7, y: H - 0.3, z: -2.3, i: 2.1, k: 0.26 }], env: { ...INDOORS }, sound: 'tile', hand: 0.25,
    // Once she's gone past, and she isn't looking, they're all open, and there's nobody in there.
    step(E, dt) { drip -= dt; if (drip <= 0) { drip = 2.2 + Math.random() * 2.6; const z = -1.85 - 1.43 * Math.floor(Math.random() * 4); snd.play('drip', { v: 0.4, rate: 0.8 + Math.random() * 0.3, pan: panOf(bearing(E.cam, -W + 0.27, z)) }); } if (a.on && E.cam.z < -5.6 && [0, 1, 2, 3].every((i) => behind(E, X, z0 - (i + 0.5) * w, 0.35))) { a.on = c.on = false; b.on = true; } } };
}

export function low(G) {
  const m = mesh(); const items = []; const N = -14.5; const k1 = 0.6; const at = (z) => ease((-z - 1.6) / 11); const H = (z) => 2.5 - 1.2 * at(z); const W = (z) => 1.05 - 0.56 * at(z);
  const walls = []; const n = 29; for (let i = 0; i < n; i++) { const [a, b] = [N * i / n, N * (i + 1) / n]; const [wa, wb, ha, hb] = [W(a), W(b), H(a), H(b)]; m.quad('lino', [-wa, 0, a], [wa, 0, a], [wb, 0, b], [-wb, 0, b], { uv: [0, -a / 2, wa, -b / 2] }); m.quad('plaster', [-wb, hb, b], [wb, hb, b], [wa, ha, a], [-wa, ha, a], { sh: 0.75, uv: [0, -b / 3, wa * 0.66, -a / 3] });
    for (const s of [-1, 1]) { const q = (mat, lo, hi, M, sh) => m.quad(mat, [s * wa, ha * lo, a], [s * wb, hb * lo, b], [s * wb, hb * hi, b], [s * wa, ha * hi, a], { uv: [-a / M, 0, -b / M, ha * (hi - lo) / M], sh }); q('wood', 0, 0.38, 0.9, 0.85); q('plaster', 0.38, 1, 3, 0.9); walls.push({ x: s * ((wa + wb) / 2 + 0.1), z: (a + b) / 2, hw: 0.1, hd: (a - b) / 2 + 0.02, ry: 0 }); } }
  across(m, -0.06, 1.05, 2.5, { w: DW, h: DH, low: ['wood', 0.95] }); doorway(m, 0, -0.06, Math.PI, { w: DW, h: DH }); lining(m); const [w, h] = [DW * k1, DH * k1]; across(m, N, W(N), H(N), { w, h }); const f = mesh(); doorway(f, 0, 0, 0, { w: DW * 0.98, h: DH }); items.push(G.mesh(f, { m: mat4.at(0, 0, N, 0, 0, 0, k1 * 0.99) }));
  // Everybody else's doors, and they're the size that the corridor is.
  const d = mesh(); dormDoor(d, 0, 0, 0); const one = G.mesh(d); for (const [s, z] of [[-1, -2.6], [1, -4.6], [-1, -6.9], [1, -9], [-1, -11.2], [1, -12.9]]) { const k = H(z) / 2.5; const lean = Math.atan2(W(z + 0.5) - W(z - 0.5), 1); items.push({ ...one, m: mat4.at(s * (W(z) - 0.004), 0, z, -s * (Math.PI / 2) - s * lean, 0, 0, k) }); }
  const lights = [-3, -7.6, -12].map((z) => { const y = H(z); m.tube('iron', 0, y - 0.02, z, 0.05, 0.04, { seg: 7, sh: 1.6 }); m.tube('glow', 0, y - 0.06, z, 0.03, 0.05, { seg: 8 }); return { x: 0, y: y - 0.2, z, i: 0.95 - 0.02 * -z, k: 0.4 }; });
  const ports = { in: { x: 0, z: 0, ry: Math.PI, w: DW, h: DH }, out: { x: 0, z: N, ry: 0, w, h, door: { k: 0, open: false, reach: 1.1 } } }; items.push(leaf(G, ports.in, { x: 0, z: 0, ry: 0 }), leaf(G, ports.out, { x: 0, z: N, ry: 0 }, { k: k1 }), G.mesh(m)); walls.push(...jambs(-0.03, 1.05, DW));
  return { items, ports, walls, lights, env: { ...INDOORS }, sound: 'floor', hand: 0.25, eye: (x, z) => Math.min(1.5, H(z) - 0.2) };
}

export function away(G, { k = 0.6 } = {}) {
  const U = 7; const m = mesh(); const [W, H] = [1.05, 2.5]; m.quad('lino', [-W, 0, 0], [W, 0, 0], [W, 0, -U], [-W, 0, -U]); m.quad('plaster', [-W, H, -U], [W, H, -U], [W, H, 0], [-W, H, 0], { sh: 0.75 });
  for (const s of [-1, 1]) { m.quad('wood', [s * W, 0, 0], [s * W, 0, -U], [s * W, 0.95, -U], [s * W, 0.95, 0], { sh: [0.7, 0.7, 1, 1] }); m.quad('plaster', [s * W, 0.95, 0], [s * W, 0.95, -U], [s * W, H, -U], [s * W, H, 0], { sh: [1, 1, 0.8, 0.8] }); m.box('wood', s * (W - 0.02), 0.97, -U / 2, 0.04, 0.07, U, { sh: 1.5 }); for (const z of [-1.75, -5.25]) dormDoor(m, s * W, z - (s > 0 ? 0.9 : 0), -s * Math.PI / 2); } tube(m, 0, H - 0.075, -U / 2);
  // As many of them as she could see before it gets too dark, in front of her and behind her.
  const unit = G.mesh(m); const [AHEAD, BACK] = [5, 9]; const row = Array.from({ length: AHEAD + BACK }, () => ({ ...unit })); const e = mesh(); across(e, 0, W, H, { w: DW, h: DH, low: ['wood', 0.95] }); doorway(e, 0, 0, 0, { w: DW, h: DH }); const wall = G.mesh(e); const fr = mesh(); const [w, h] = [DW * k, DH * k]; across(fr, -0.06, W, H, { w, h, low: ['wood', 0.95] }); doorway(fr, 0, -0.06, Math.PI, { w, h }); lining(fr, w, h);
  const at = { x: 0, z: -19, ry: 0 }; const ports = { in: { x: 0, z: 0, ry: Math.PI, w, h }, out: { x: 0, z: -19, ry: 0, w: DW, h: DH, door: { k: 0, open: false } } }; const post = jambs(0, W, DW);
  const lights = [0, 1, 2, 3, 4].map(() => ({ x: 0, y: H - 0.25, z: 0, i: 1.6, far: 13, tube: true })); const lamp = { x: 0, y: 2.2, z: 0, i: 0.8, k: 0.6 };
  const S = { items: [leaf(G, ports.in, { x: 0, z: 0, ry: 0 }, { k }), leaf(G, ports.out, at), G.mesh(fr), wall, ...row], ports, walls: [side(-W - 0.1, 0, -400), side(W + 0.1, 0, -400), ...jambs(-0.03, W, w), ...post], lights: [...lights, lamp], env: { ...INDOORS }, sound: 'floor', hand: 0.1, t0: 0,
    fresh() { S.end = -19; S.gap = 19; S.t0 = 0; }, eye: (x, z) => 1.1 + 0.4 * ease((-z - 0.3) / 1.1),
    put(cam) { at.z = ports.out.z = S.end; wall.m = mat4.at(0, 0, S.end); for (const p of post) p.z = S.end - 0.03; lamp.z = S.end + 0.9; const i0 = Math.max(0, Math.floor(-cam.z / U) - BACK); row.forEach((it, i) => { it.m = mat4.at(0, 0, -(i0 + i) * U); it.cut = S.end; it.on = -(i0 + i) * U > S.end; }); const c = Math.floor(-cam.z / U); lights.forEach((l, i) => { const n = c - 2 + i; l.z = -(n + 0.5) * U; l.i = n >= 0 && l.z > S.end + 0.4 ? 1.6 : 0; }); },
    // It keeps as far off as it was when she last looked at it.
    step(E, dt) {
      const { cam } = E; const was = S.end; const near = cam.z - S.end; const seen = !behind(E, 0, S.end, -0.12) && Math.abs(cam.pitch) < 0.85; if (near < 2.7 || E.cur.ports.out.door.open) return S.put(cam);
      if (seen) { if (near < S.gap) S.end = cam.z - S.gap; S.t0 += dt; } else S.gap = Math.min(S.gap, near); if (S.t0 > 26) E.W.say('It doesn’t come any closer when I’m looking at it.'); S.put(cam); if (S.end !== was) E.rewall();
    } }; S.fresh(); S.put({ z: 0 }); return S;
}

const RISE = 1.36; const RUN = 2.24; const LAND = 1.25;
export function flight(G, { up = false, mouth = null, end = 'turn' } = {}) {
  const m = mesh(); const W = 0.55; const H = 2.3; const flat = mouth ? 0.7 : 0; const z1 = -flat - RUN; const z2 = z1 - LAND; const d = up ? RISE : -RISE; const g = (z) => (z > -flat ? 0 : z < z1 ? d : d * (-flat - z) / RUN); const X = end === 'turn' ? 3 * W : W; const items = []; const n = 8;
  const wall = (x, a, b, sh = 0.9) => { const p = [a, ...[-flat, z1].filter((z) => z < a - 0.01 && z > b + 0.01), b]; for (let i = 1; i < p.length; i++) { const [u, v] = [p[i - 1], p[i]]; m.quad('plaster', [x, g(u) - 0.2, u], [x, g(v) - 0.2, v], [x, g(v) + H, v], [x, g(u) + H, u], { uv: [-u / 3, g(u) / 3, -v / 3, (g(u) + H) / 3], sh }); } };
  const flatAt = (x0, x1, a, b, y) => { m.quad('lino', [x0, y, a], [x1, y, a], [x1, y, b], [x0, y, b]); }; if (flat) { flatAt(-W, W, 0, -flat, 0); m.quad('plaster', [-W, H, -flat], [W, H, -flat], [W, H, 0], [-W, H, 0], { sh: 0.7 }); }
  for (let i = 0; i < n; i++) { const a = -flat - RUN * i / n; const b = a - RUN / n; const y = up ? d * (i + 1) / n : d * i / n; const y0 = up ? d * i / n : d * (i + 1) / n; m.quad('lino', [-W, y, a], [W, y, a], [W, y, b], [-W, y, b], { sh: 1.05 }); const f = up ? a : b; m.quad('wood', [-W, Math.min(y, y0), f], [W, Math.min(y, y0), f], [W, Math.max(y, y0), f], [-W, Math.max(y, y0), f], { sh: 0.6 }); m.box('iron', 0, y - 0.012, up ? a - 0.02 : b + 0.02, 2 * W, 0.03, 0.045, { sh: 2.6, faces: 'nst' }); }
  m.quad('plaster', [-W, d + H, z1], [W, d + H, z1], [W, H, -flat], [-W, H, -flat], { sh: 0.7 }); flatAt(-W, X, z1, z2, d); m.quad('plaster', [-W, d + H, z2], [X, d + H, z2], [X, d + H, z1], [-W, d + H, z1], { sh: 0.7 });
  wall(-W, 0, z2); wall(W, 0, end === 'turn' ? z1 : z2); if (end === 'turn') wall(X, z1, z2); const walls = [side(-W - 0.1, 0.1, z2), { x: W, z: (0.1 + z1) / 2, hw: 0.04, hd: (0.1 - z1) / 2, ry: 0 }, { x: (X - W) / 2, z: z2 - 0.1, hw: (X + W) / 2 + 0.1, hd: 0.1, ry: 0 }]; const ports = {};
  // The handrail, and the light on the landing.
  { const y = 0.92; const L = Math.hypot(RUN, d); m.tube('wood', W - 0.07, d / 2 + y, -flat - RUN / 2, 0.025, L, { axis: 'z', rx: up ? Math.asin(d / L) : -Math.asin(-d / L), seg: 7, sh: 2 }); for (const t of [0.12, 0.88]) m.box('iron', W - 0.035, d * t + y - 0.05, -flat - RUN * t, 0.07, 0.03, 0.03, { sh: 2.4 }); }
  const lx = end === 'turn' ? W : -W + 0.05; m.tube('iron', lx, d + 1.98, z2 + 0.03, 0.12, 0.05, { axis: 'z', seg: 11, sh: 1.6 }); m.tube('glow', lx, d + 1.98, z2 + 0.075, 0.09, 0.04, { axis: 'z', seg: 11 });
  if (mouth) { across(m, -0.06, W, H, { w: DW, h: DH }); doorway(m, 0, -0.06, Math.PI, { w: DW, h: DH }); lining(m); ports.in = { x: 0, z: 0, ry: Math.PI, w: DW, h: DH }; items.push(leaf(G, ports.in, { x: 0, z: 0, ry: 0 })); } else ports.in = { x: 0, z: 0, ry: Math.PI, w: 2 * W, h: H };
  if (end === 'turn') { m.quad('plaster', [-W, d - 0.01, z2], [X, d - 0.01, z2], [X, d + H, z2], [-W, d + H, z2], { sh: 0.9 }); walls.push({ x: X + 0.1, z: (z1 + z2) / 2, hw: 0.1, hd: LAND / 2 + 0.1, ry: 0 }); ports.out = { x: 2 * W, y: d, z: z1, ry: Math.PI, w: 2 * W, h: H }; } else { walls.pop(); walls.push(...jambs(z2 - 0.03, W, DW)); across(m, z2, W, H, { w: DW, h: DH, y: d }); const f = mesh(); doorway(f, 0, z2, 0, { w: DW, h: DH }); items.push(G.mesh(f, { m: mat4.at(0, d, 0) })); ports.out = { x: 0, y: d, z: z2, ry: 0, w: DW, h: DH, door: { k: 0, open: false } }; items.push(leaf(G, ports.out, { x: 0, y: d, z: z2, ry: 0 })); walls.push({ x: W, z: (z1 + z2) / 2, hw: 0.04, hd: LAND / 2, ry: 0 }); }
  items.push(G.mesh(m)); return { items, ports, walls, lights: [{ x: lx, y: d + 1.9, z: z2 + 0.4, i: 1.25, k: 0.35 }], env: { ...INDOORS }, sound: 'tile', ground: (x, z) => g(z), hand: 0.12 };
}

export function twin(G, o = {}) {
  const m = mesh(); const [W, H, N] = [1.05, 2.5, -17]; const E0 = ends(G, m, N, W, H, { low: ['wood', 0.95], ...o }); const X = W + 0.14; const X2 = X + 2.1; const mid = (X + X2) / 2; const win = [0, 1, 2, 3, 4].map((i) => -2.7 - i * 2.75); const hw = 0.9; const [y0, y1] = [0.98, 2.12];
  const floor = (a, b, u, v) => { m.quad('lino', [a, 0, u], [b, 0, u], [b, 0, v], [a, 0, v]); m.quad('plaster', [a, H, v], [b, H, v], [b, H, u], [a, H, u], { sh: 0.75 }); }; floor(-W, W, 0, N); floor(X, X2, 3, N - 3);
  const strip = (x, u, v, a, b, mat = 'plaster') => m.quad(mat, [x, a, u], [x, a, v], [x, b, v], [x, b, u], { sh: mat === 'wood' ? [0.7, 0.7, 1, 1] : 0.95 }); strip(-W, 0, N, 0, 0.95, 'wood'); strip(-W, 0, N, 0.95, H); strip(X2, 3, N - 3, 0, 0.95, 'wood'); strip(X2, 3, N - 3, 0.95, H);
  // The wall with the windows in it, from both sides.
  for (const [x, u, v] of [[W, 0, N], [X, 3, N - 3]]) { strip(x, u, v, 0, 0.95, 'wood'); strip(x, u, v, 0.95, y0); strip(x, u, v, y1, H); let a = u; for (const z of win) { strip(x, a, z + hw, y0, y1); a = z - hw; } strip(x, a, v, y0, y1); }
  for (const z of win) { for (const y of [y0, y1]) m.box('wood', (W + X) / 2, y, z, 0.2, 0.05, 2 * hw + 0.06, { sh: 1.6, faces: 'nsewtb' }); for (const o of [-hw, 0, hw]) m.box('wood', (W + X) / 2, (y0 + y1) / 2, z + o, o ? 0.2 : 0.05, y1 - y0, 0.05, { sh: 1.6 }); }
  for (const z of [-2.4, -6, -9.6, -13.2]) { dormDoor(m, -W, z, Math.PI / 2); dormDoor(m, X2, z, -Math.PI / 2); } const lights = []; for (const [x, z, on] of [[0, -3.2, 1], [0, -13.4, 1], [mid, -4.6, 1], [mid, -11.4, 1], [0, -8.4, 0]]) { tube(m, x, H - 0.075, z, { on: !!on }); if (on) lights.push({ x, y: H - 0.25, z, i: 1.5, tube: true }); }
  const them = { x: mid + 0.2, z: -3, it: person(G, { w: 0.58, h: 1.66 }) }; const S = { items: [...E0.leaves, G.mesh(m)], ports: E0.ports, walls: [...E0.walls, side(-W - 0.1, 0, N), side(W + 0.1, 0, N)], lights, env: { ...INDOORS }, sound: 'floor', people: [them], hand: 0.12, fresh() { S.on = 0; them.x = mid + 0.2; them.z = -3; them.it.on = true; },
    // They walk when she walks, a little way ahead, and they stop when she does.
    step(E) {
      const { cam } = E; if (S.on === 0) { them.z = Math.min(1, cam.z - 2.5); hush(cam.z < -1.2 && cam.z > -14 ? 4.2 : 99, 9, 2.6); if (cam.z < -14.6 && behind(E, X, win[4], 0.1)) { S.on = 1; if (gentle()) them.it.on = false; else { them.x = -0.02; them.z = -4.4; } } return; }
      // Then there's only one corridor, and they're in it.
      const d = them.it.on ? dist(cam, them.x, them.z) : 99; hush(d, 11, 3); if (d < 7.5) { S.on = 2; E.d.dark = 0.7; them.it.on = false; snd.play('clunk', { v: 0.8 }); }
    } }; S.fresh(); return S;
}

export function sheets(G, o = {}) {
  const m = mesh(); const [W, H, N] = [3.1, 2.7, -9.8]; const E0 = ends(G, m, N, W, H, o); m.quad('floor', [-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N]); m.quad('plaster', [-W, H, N], [W, H, N], [W, H, 0], [-W, H, 0], { sh: 0.6 }); for (const s of [-1, 1]) m.quad('plaster', [s * W, 0, 0], [s * W, 0, N], [s * W, H, N], [s * W, H, 0], { sh: 0.85 });
  const walls = [...E0.walls, side(-W - 0.1, 0, N), side(W + 0.1, 0, N)]; const rows = [-1.75, -3.35, -4.95, -6.55, -8.15]; rows.forEach((z, r) => {
    const right = r % 2 === 0; const [a, b] = right ? [-W, W - 1.35] : [-W + 1.35, W]; m.tube('white', 0, 2.06, z, 0.006, 2 * W, { axis: 'x', seg: 4, sh: 0.7 }); const n = 3; const w = (b - a) / n;
    // Three on each line, and they don't hang straight.
    for (let i = 0; i < n; i++) { const c = 14; const x0 = a + i * w + 0.05; const lo = 0.46 + ((r * 3 + i * 5) % 4) * 0.045; const P = (u, v) => { const q = (1 - v) * 0.055; return [x0 + u * (w - 0.1), lo + v * (2.06 - lo) - (v > 0.5 ? 0.02 * Math.sin(u * Math.PI) : 0), z + q * Math.sin(u * 11 + r * 2 + i) + 0.02 * Math.sin(u * 23)]; }; const nr = (u, v) => { const [p, q] = [P(u - 0.01, v), P(u + 0.01, v)]; const [x, z2] = [q[0] - p[0], q[2] - p[2]]; const l = Math.hypot(x, z2); return [-z2 / l, 0, x / l]; }; const uv = (u, v) => [i * 0.37 + u * 1.4, r * 0.21 + v * 1.5]; const sh = (u, v) => (1.0 + 0.16 * Math.sin(u * 11 + r * 2 + i)) * (0.92 + 0.2 * v); for (let j = 0; j < c; j++) for (let k = 0; k < 2; k++) { const e = [[j / c, k / 2], [(j + 1) / c, k / 2], [(j + 1) / c, (k + 1) / 2], [j / c, (k + 1) / 2]]; for (const [a1, b1, c1] of [[0, 1, 2], [0, 2, 3]]) { const t = [e[a1], e[b1], e[c1]]; m.tri('cloth', ...t.map((g) => P(...g)), ...t.map((g) => uv(...g)), t.map((g) => sh(...g)), t.map((g) => nr(...g))); } } for (const u of [0.08, 0.92]) m.box('wood', x0 + u * (w - 0.1), 2.05, z, 0.02, 0.09, 0.03, { sh: 1.8 }); }
    walls.push({ x: (a + b) / 2, z, hw: (b - a) / 2, hd: 0.07, ry: 0 });
  });
  const lights = [[0.9, -2.6], [-0.9, -7.3]].map(([x, z]) => { m.tube('iron', x, H - 0.12, z, 0.01, 0.24, { seg: 5, sh: 2 }); m.tube('glow', x, H - 0.27, z, 0.04, 0.09, { seg: 8 }); return { x, y: H - 0.45, z, i: 1.7, k: 0.2 }; });
  const b = mesh(); pair(b, boot, 0, 0, 0, 0, { gap: 0.17, slump: 0.15 }); const boots = G.mesh(b); const [bx, bz] = [-0.35, -5.35];
  const S = { items: [...E0.leaves, G.mesh(m), boots], ports: E0.ports, walls, lights, env: { ...INDOORS, amb: 0.03 }, sound: 'floor', hand: 0.25, fresh() { boots.m = mat4.at(bx, 0, bz, 0); S.turned = false; },
    // Somebody's boots, on the other side of the third line. They're the other way around once she's gone by.
    step(E) { if (!S.turned && E.cam.z < -6.9 && behind(E, bx, bz, 0.2)) { S.turned = true; boots.m = mat4.at(bx, 0, bz, Math.PI); } } }; S.fresh(); return S;
}

export function vast(G) {
  const m = mesh(); const [W, N] = [21, -38]; const ox = -6.2; const H = 7.5; const items = []; m.quad('lino', [-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N], { sh: 0.85 }); for (const s of [-1, 1]) m.quad('plaster', [s * W, 0, 0], [s * W, 0, N], [s * W, H, N], [s * W, H, 0], { sh: 0.5 });
  across(m, -0.06, W, H, { w: DW, h: DH }); doorway(m, 0, -0.06, Math.PI, { w: DW, h: DH }); lining(m); const f = mesh(); across(f, 0, 2 * W, H, { w: DW, h: DH }); doorway(f, 0, 0, 0, { w: DW, h: DH }); f.tube('iron', 0, 2.62, 0.16, 0.13, 0.07, { r2: 0.07, seg: 9, sh: 2 }); f.tube('glow', 0, 2.55, 0.16, 0.06, 0.07, { seg: 8 }); items.push(G.mesh(f, { m: mat4.at(ox, 0, N) }));
  const p = mesh(); p.box('plaster', 0, H / 2, 0, 0.85, H, 0.85, { sh: 0.95, foot: 0.8 }); p.box('plaster', 0, 0.12, 0, 1.0, 0.24, 1.0, { sh: 0.8 }); const post = G.mesh(p); const walls = [side(-W, 0, N), side(W, 0, N), { x: -W / 2 - 0.25, z: -0.03, hw: W / 2 - 0.22, hd: 0.05, ry: 0 }, { x: W / 2 + 0.25, z: -0.03, hw: W / 2 - 0.22, hd: 0.05, ry: 0 }, { x: ox - W - DW / 2 - 0.02, z: N - 0.03, hw: W, hd: 0.05, ry: 0 }, { x: ox + W + DW / 2 + 0.02, z: N - 0.03, hw: W, hd: 0.05, ry: 0 }];
  for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) { const [x, z] = [-16.5 + i * 5.5 + (j % 2) * 0.4, -5.2 - j * 5.6]; items.push({ ...post, m: mat4.at(x, 0, z) }); walls.push({ x, z, hw: 0.45, hd: 0.45, ry: 0 }); }
  const ports = { in: { x: 0, z: 0, ry: Math.PI, w: DW, h: DH }, out: { x: ox, z: N, ry: 0, w: DW, h: DH, door: { k: 0, open: false, secs: 1.1 } } }; items.push(leaf(G, ports.in, { x: 0, z: 0, ry: 0 }), leaf(G, ports.out, { x: ox, z: N, ry: 0 }), G.mesh(m));
  return { items, ports, walls, lights: [{ x: ox, y: 2.4, z: N + 0.9, i: 5.5, k: 0.1, far: 90 }], env: { amb: 0.028, fogK: 0.022, fogC: 0.022, fogS: 0.02, snow: 0 }, sound: 'tile', hand: 0.5 };
}

export function chairs(G, o = {}) {
  const m = mesh(); const [W, H, N] = [3.7, 2.7, -9.4]; const E0 = ends(G, m, N, W, H, { low: ['wood', 0.95], ...o }); m.quad('floor', [-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N]); m.quad('plaster', [-W, H, N], [W, H, N], [W, H, 0], [-W, H, 0], { sh: 0.7 });
  for (const s of [-1, 1]) { m.quad('wood', [s * W, 0, 0], [s * W, 0, N], [s * W, 0.95, N], [s * W, 0.95, 0], { sh: [0.7, 0.7, 1, 1] }); m.quad('plaster', [s * W, 0.95, 0], [s * W, 0.95, N], [s * W, H, N], [s * W, H, 0], { sh: 0.9 }); m.box('wood', s * (W - 0.02), 0.97, N / 2, 0.04, 0.07, -N, { sh: 1.5 }); }
  const c = mesh(); chair(c, 0, 0, 0, 0, 1, 'wood', 1.3); const one = G.mesh(c); const all = []; for (let r = 0; r < 5; r++) for (const x of [-3, -2.15, -1.3, 1.3, 2.15, 3]) all.push({ x, z: -1.9 - r * 1.25, ry: 0, it: { ...one } });
  const put = (q) => { q.it.m = mat4.at(q.x, 0, q.z, q.ry); }; const lights = [[0, -2.4], [0, -7]].map(([x, z]) => { tube(m, x, H - 0.075, z); return { x, y: H - 0.3, z, i: 1.7, tube: true }; });
  const S = { items: [...E0.leaves, G.mesh(m), ...all.map((q) => q.it)], ports: E0.ports, walls: [...E0.walls, side(-W - 0.1, 0, N), side(W + 0.1, 0, N), ...[-1, 1].map((s) => ({ x: s * 2.15, z: -4.4, hw: 1.1, hd: 2.75, ry: 0 }))], lights, env: { ...INDOORS }, sound: 'floor', hand: 0.15,
    // They've got their backs to her when she comes in. None of them moves while she can see it.
    fresh() { for (const q of all) { q.ry = Math.PI; put(q); } }, step(E) { const { cam } = E; if (cam.z > -1.6) return; for (const q of all) if (behind(E, q.x, q.z, 0.25)) { q.ry = Math.atan2(cam.x - q.x, cam.z - q.z); put(q); } } }; S.fresh(); return S;
}

export function pool(G) {
  const m = mesh(); const [W, H, N, P, Z0, Z1, D0, D1] = [4.6, 3.4, -17, 3.3, -1.7, -3.4, -1.0, -2.35]; const items = []; const g = (z) => (z > Z0 ? 0 : z > Z1 ? D0 * (Z0 - z) / (Z0 - Z1) : D0 + (D1 - D0) * (Z1 - z) / (Z1 - N)); const walls = []; const q = (mat, a, b, c, d, o) => m.quad(mat, a, b, c, d, o);
  across(m, -0.06, W, H, { w: DW, h: DH, mat: 'tile' }); doorway(m, 0, -0.06, Math.PI, { w: DW, h: DH }); lining(m); q('tile', [-W, 0, 0], [W, 0, 0], [W, 0, Z0], [-W, 0, Z0], { sh: 0.8 }); q('plaster', [-W, H, N], [W, H, N], [W, H, 0], [-W, H, 0], { sh: 0.55 });
  for (const s of [-1, 1]) { q('tile', [s * W, 0, 0], [s * W, 0, N], [s * W, 2, N], [s * W, 2, 0], { sh: 0.9 }); q('plaster', [s * W, 2, 0], [s * W, 2, N], [s * W, H, N], [s * W, H, 0], { sh: 0.75 }); q('tile', [s * P, 0, Z0], [s * W, 0, Z0], [s * W, 0, N], [s * P, 0, N], { sh: 0.8 }); q('tile', [s * P, D1 - 0.1, Z0], [s * P, D1 - 0.1, N], [s * P, 0, N], [s * P, 0, Z0], { sh: 1.0 }); m.box('gray', s * (P + 0.06), 0.02, (Z0 + N) / 2, 0.24, 0.05, Z0 - N, { sh: 1.5 }); for (const z of [-7.4, -13]) { for (const o of [-0.2, 0.2]) { m.tube('iron', s * (P - 0.06), -0.35, z + o, 0.02, 1.9, { seg: 6, sh: 3 }); } for (let i = 0; i < 4; i++) m.tube('iron', s * (P - 0.06), -1.1 + i * 0.32, z, 0.014, 0.4, { axis: 'z', seg: 5, sh: 3 }); } }
  const n = 6; for (let i = 0; i < n; i++) { const [a, b] = [Z0 + (Z1 - Z0) * i / n, Z0 + (Z1 - Z0) * (i + 1) / n]; const [y, y2] = [D0 * i / n, D0 * (i + 1) / n]; q('tile', [-P, y2, a], [P, y2, a], [P, y2, b], [-P, y2, b], { sh: 0.95 }); q('tile', [-P, y2, a], [P, y2, a], [P, y, a], [-P, y, a], { sh: 0.65 }); }
  q('tile', [-P, D0, Z1], [P, D0, Z1], [P, D1, N], [-P, D1, N], { sh: 0.95 }); for (const x of [-1.65, 0, 1.65]) q('dark', [x - 0.09, D0 + 0.006, Z1 - 0.8], [x + 0.09, D0 + 0.006, Z1 - 0.8], [x + 0.09, D1 + 0.09, N + 0.9], [x - 0.09, D1 + 0.09, N + 0.9], { sh: 4 });
  // The end of it, with a door at the bottom.
  across(m, N, P, H - D1, { w: DW, h: DH, mat: 'tile', y: D1 }); for (const s of [-1, 1]) q('tile', [s < 0 ? -W : P, 0, N], [s < 0 ? -P : W, 0, N], [s < 0 ? -P : W, H, N], [s < 0 ? -W : P, H, N], { sh: 0.85 }); const f = mesh(); doorway(f, 0, N, 0, { w: DW, h: DH }); items.push(G.mesh(f, { m: mat4.at(0, D1, 0) }));
  const ports = { in: { x: 0, z: 0, ry: Math.PI, w: DW, h: DH }, out: { x: 0, y: D1, z: N, ry: 0, w: DW, h: DH, door: { k: 0, open: false, secs: 1.1 } } }; items.push(leaf(G, ports.in, { x: 0, z: 0, ry: 0 }), leaf(G, ports.out, { x: 0, y: D1, z: N, ry: 0 }));
  const lights = []; for (const [x, z, on] of [[-2, -3, 1], [2, -8.5, 0], [-2, -14, 1]]) { tube(m, x, H - 0.1, z, { on: !!on, axis: 'x' }); if (on) lights.push({ x, y: H - 0.5, z, i: 2.8, k: 0.15 }); } items.push(G.mesh(m));
  walls.push(side(-P - 0.1, Z0, N), side(P + 0.1, Z0, N), side(-W - 0.1, 0, Z0), side(W + 0.1, 0, Z0), ...[-1, 1].map((s) => ({ x: s * (P + W) / 2, z: Z0 - 0.02, hw: (W - P) / 2 + 0.05, hd: 0.08, ry: 0 })), ...jambs(-0.03, W, DW), ...jambs(N - 0.03, P + 0.1, DW)); let drip = 1;
  // Somebody's up on the side, where she can see them once she's down in it.
  const them = { x: 3.95, z: -10.4, it: person(G, { w: 0.56, h: 1.7 }) }; const S = { items, ports, walls, lights, env: { ...INDOORS, amb: 0.03, fogK: 0.028 }, people: [them], sound: 'tile', ground: (x, z) => g(z), hand: 0.12, fresh() { S.seen = 0; }, step(E, dt) {
    drip -= dt; if (drip <= 0) { drip = 1.6 + Math.random() * 3; snd.play('drip', { v: 0.45, rate: 0.7 + Math.random() * 0.4, pan: Math.random() * 1.4 - 0.7, far: true }); }
    if (!them.it.on) { hush(99); return; } hush(dist(E.cam, them.x, them.z), 9, 3); const out = behind(E, them.x, them.z, 0.1); if (!out && E.cam.z < -3) S.seen += dt; if (S.seen > 0.8 && out) them.it.on = false; } }; S.fresh(); return S;
}

export function lamps(G, { n = 10, gap = 4.6 } = {}) {
  const base = hall(G, { len: n * gap, end: 'door', mouth: 'door', tubes: 0, seed: 31, shoes: 'in', things: false }); const { items, walls, ports, env, sound } = base; const box = mesh(); box.box('iron', 0, 2.47, 0, 0.2, 0.06, 1.3, { sh: 1.5, faces: 'nsewb' }); const b0 = G.mesh(box); const on = mesh(); on.tube('glow', 0, 2.425, 0, 0.022, 1.16, { axis: 'z', seg: 6 }); const o0 = G.mesh(on);
  const at = Array.from({ length: n }, (_, i) => -(i + 0.5) * gap); const glow = at.map((z) => ({ ...o0, m: mat4.at(0, 0, z), on: false })); items.push(...at.map((z) => ({ ...b0, m: mat4.at(0, 0, z) })), ...glow); const lights = at.map((z) => ({ x: 0, y: 2.25, z, i: 0, tube: true, far: 30 }));
  const S = { items, walls, ports, env: { ...env }, sound, lights, hand: 0.08, fresh() { S.back = 0; lights.forEach((l, i) => { l.i = i ? 0 : 1.7; glow[i].on = !i; }); }, step(E) {
    const { cam } = E; const mine = Math.min(n - 1, Math.max(0, Math.round(-cam.z / gap - 0.5 + 0.12))); S.back = Math.max(S.back, -cam.z); const theirs = S.back > gap * 4.4 && !gentle() ? Math.min(mine - 3, Math.round(S.back / gap - 0.5) - 3) : -1;
    lights.forEach((l, i) => { const want = i === mine || i === theirs || i === n - 1; if (want === glow[i].on) return; glow[i].on = want; l.i = want ? 1.7 : 0; snd.play('clunk', { v: i === mine ? 0.5 : 0.35, rate: 1.15, pan: panOf(bearing(cam, 0, l.z)), far: i !== mine }); }); } }; S.fresh(); return S;
}

export function rattle(G, o = {}) {
  const m = mesh(); const [W, H, N] = [1.05, 2.5, -15.6]; const E0 = ends(G, m, N, W, H, { low: ['wood', 0.95], ...o }); const items = [...E0.leaves]; m.quad('lino', [-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N]); m.quad('plaster', [-W, H, N], [W, H, N], [W, H, 0], [-W, H, 0], { sh: 0.75 }); for (const s of [-1, 1]) { m.quad('wood', [s * W, 0, 0], [s * W, 0, N], [s * W, 0.95, N], [s * W, 0.95, 0], { sh: [0.7, 0.7, 1, 1] }); m.quad('plaster', [s * W, 0.95, 0], [s * W, 0.95, N], [s * W, H, N], [s * W, H, 0], { sh: [1, 1, 0.8, 0.8] }); }
  // They're side by side the whole way, with no wall in between.
  const q = mesh(); lever(q, spot(0, 0, 0), { back: false }); const one = G.mesh(q); const all = []; for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const z = -0.72 - i * 1.07 - (s > 0 ? 0.05 : 0); const ry = -s * Math.PI / 2; dormDoor(m, s * W, z, ry, { handle: false }); const p = spot(s * W, 0, z, ry)(0.86 / 2 - 0.085, 1.0, 0.0215); const it = { ...one }; items.push(it); all.push({ it, s, z: p[2], pin: mat4.at(p[0], p[1], p[2], ry), t: -1, last: 9 }); }
  const lights = [-2.6, -7.8, -13].map((z, i) => { tube(m, 0, H - 0.075, z, { on: i !== 1 }); return { x: 0, y: H - 0.25, z, i: i === 1 ? 0 : 1.5, tube: true }; }); items.push(G.mesh(m)); const put = (h, k) => { h.it.m = mat4.mul(h.pin, mat4.at(0, 0, 0, 0, 0, k * 0.68)); };
  const S = { items, ports: E0.ports, walls: [...E0.walls, side(-W - 0.1, 0, N), side(W + 0.1, 0, N)], lights, env: { ...INDOORS }, sound: 'floor', hand: 0.18, fresh() { S.deep = 0; S.say = 0; for (const h of all) { h.t = -1; h.last = 9; put(h, 0); } },
    // One behind her, and then the ones that she's next to, and then every one of them. It stops when she's got to the end.
    step(E, dt) { const { cam } = E; S.deep = Math.max(S.deep, -cam.z); S.say -= dt; const far = S.deep / -N; const done = S.deep > -N - 1.7;
      for (const h of all) { h.last += dt; const d = h.z - cam.z; if (h.t < 0 && !done && h.last > 0.5) { const go = far < 0.3 ? S.deep > 2.6 && h.s < 0 && d > 1.6 && d < 2.6 && h.last > 8 : far < 0.62 ? Math.abs(d) < 0.55 && h.last > 2.4 : Math.random() < dt * 2.1; if (go) { h.t = 0; if (S.say <= 0) { S.say = far < 0.62 ? 0.25 : 0.42; snd.play('rattle', { v: clampV(gentle() ? 0.3 : 0.85, Math.abs(d)), take: 1 + (Math.random() * 2 | 0), rate: 0.92 + Math.random() * 0.16, pan: panOf(bearing(cam, h.s * 1.05, h.z)) }); } } }
        if (h.t >= 0) { h.t += dt; const t = h.t; if (t > 0.86 || done) { h.t = -1; h.last = 0; put(h, 0); } else put(h, 0.8 * Math.abs(Math.sin(t * 11))); } } } }; S.fresh(); return S;
}
const clampV = (v, d) => v / (1 + d * 0.16);
