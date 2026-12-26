// Night 13, for outside_door.js: the house that she grew up in, the box by its door, and the way back over the lake (Agnes Khan's horror; docs/khan/HORROR16.md).
//
//   lake(spec) → N     what nightOut wants to know
//
// Her door looks out over the lake. The house is along the shore on the left, with a lamp on in the window. Once she's taken a picture of it her legs go in at the front
// door by themselves, and she gets into the box. When it's quiet and she pushes the lid up, she's on the other side of the lake, and her door's open over here.
// Nothing's cut: the lamp's gone out by then, so there's nothing to see through the gap while the box is moved.
//
// The house is one room (places.js boxRoom) with an outside around it, turned halfway. a, b and c are the room's own meters: P(a, b, c) puts them where the house is.
// There's something under the ice. It's as long as the walk is, wider than her light goes, and it's got a seam down the middle. Nobody says anything about it.
import { h, sleep, modalOpen } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { mat4 } from './gl.js';
import { mesh, seeded, person, tree, onGround, ruin, fence, boxRoom } from './places.js';
import { at as hang } from './models.js';
import { skin, turned, block, noise, dice } from './shape.js';
import * as I from './indoors.js';
import { snowfield } from './blizzard.js';
import { gentle, wrap, clamp, ease, bearing, dist } from './view.js';

const TAU = Math.PI * 2; const mix = (a, b, k) => a + (b - a) * k; const flat = (x, y, z) => [x, y, z];
const [HX, HZ] = [-41, -1.5]; const [RW, RD, RH] = [2.3, 2.8, 2.45]; // where the house is, and half of how wide and how deep the room is
const ICE = -0.32; const NEAR = -13.2; const FAR = -121; const BOX = -124.2; const SIDE = 14.5; // the lake: how high the ice is, where it starts, where it ends, where the box is, and the ridges on both sides
const DEEP = { z0: -112, z1: -34, y: ICE - 2.3 }; // what's under it: from where to where, and how far down
const over = (x, z) => { const t = z - DEEP.z0; const e = clamp(Math.min(t, DEEP.z1 - z) / 9, 0, 1); const s = ((z + Math.abs(x) * 0.42) / 5.2 % 1 + 1) % 1; const m = x - 0.7 * Math.sin(z * 0.06); return DEEP.y - 4.8 * (Math.abs(x) / 19) ** 2.1 - (1 - Math.sqrt(1 - (1 - e) ** 2)) * 6 - 0.34 * s ** 3 + 0.09 * Math.cos(x * 5.6) * clamp(Math.abs(m) - 0.7, 0, 1) + 0.24 * Math.exp(-(((Math.abs(m) - 0.34) / 0.17) ** 2)) - 0.4 * Math.exp(-((m / 0.09) ** 2)); };

// ───────────────────────── the lake ─────────────────────────
// It's black, and she can see down into it. What tells her that there's a surface is what's on it and what's frozen into it: some snow, cracks that go down, and air.
function frozen(G, r) {
  const items = []; const ridge = mesh(); const run = FAR - NEAR; const deep = mesh(); deep.quad('black', [-95, -11, NEAR + 1.5], [95, -11, NEAR + 1.5], [95, -11, FAR - 1], [-95, -11, FAR - 1]); items.push(G.mesh(deep, { flat: true }));
  for (let k = 0; k < 8; k++) {
    const [z0, z1] = [NEAR + run * k / 8, NEAR + run * (k + 1) / 8]; const m = mesh();
    for (let i = 0; i < 9; i++) { let [x, z] = [(r() - 0.5) * 27, mix(z0, z1, r())]; let a = r() * TAU; const n = 8 + Math.floor(r() * 12); const pts = [[x, z]]; for (let j = 0; j < n; j++) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * 0.55; z += Math.sin(a) * 0.55; pts.push([x, z]); } const d = 0.1 + r() * 0.22; const lean = (r() - 0.5) * 0.8; const w = 0.012 + r() * 0.014;
      const at = (u) => { const q = Math.min(n - 1e-6, u * n); const f = Math.floor(q); return [mix(pts[f][0], pts[f + 1][0], q - f), mix(pts[f][1], pts[f + 1][1], q - f)]; }; const thin = (u) => Math.min(1, u * 5, (1 - u) * 5);
      skin(m, 'ice', flat, (u, v) => { const [p, q] = at(u); return [p + lean * v * d, ICE - 0.004 - v * d * thin(u) * (0.6 + 0.6 * noise(u * n * 0.8, i, 3)), q + lean * 0.6 * v * d]; }, n, 2, { sh: (u, v) => 0.17 * (1 - v) ** 1.5 + 0.02 }); skin(m, 'white', flat, (u, v) => { const [p, q] = at(u); const o = (v - 0.5) * w * thin(u); return [p + o, ICE + 0.002, q + o]; }, n, 1, { sh: 0.7 }); }
    // Air, on its way up, one winter after another.
    for (let i = 0; i < 5; i++) { const [x, z] = [(r() - 0.5) * 24, mix(z0, z1, r())]; const n = 4 + Math.floor(r() * 6); for (let j = 0; j < n; j++) turned(m, 'ice', flat, [[0, 0.004], [0.004, 0.05 + 0.1 * r()]], { a: x + (r() - 0.5) * 0.25, b: ICE - 0.06 - j * 0.1 - r() * 0.03, c: z + (r() - 0.5) * 0.25, seg: 9, sh: 0.8 - j * 0.07 }); }
    // Snow that's been blown over it.
    for (let i = 0; i < 13; i++) { const x = (r() - 0.5) * 27; const z = mix(z0, z1, r()); const [a, b] = [0.5 + r() * 1.7, 0.25 + r() * 0.6]; const t = 0.5 + (r() - 0.5) * 0.5; const s = r() * 50; skin(m, 'snow', flat, (u, v) => { const q = u * TAU; const e = v * (0.45 + 0.85 * noise(Math.cos(q) * 1.7 + s, Math.sin(q) * 1.7 + 9, 5)); const [p, o] = [Math.cos(q) * a * e, Math.sin(q) * b * e]; return [x + p * Math.cos(t) + o * Math.sin(t), ICE + 0.003 + 0.028 * (1 - v * v), z - p * Math.sin(t) + o * Math.cos(t)]; }, 15, 3, { round: true, sh: 0.85 }); }
    // The ice has been pushed up along both sides.
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z = mix(z0, z1, (i + r() * 0.8) / 9); const w = 0.7 + r() * 1.1; block(ridge, 'ice', hang(s * (SIDE + (r() - 0.35) * 1.1), ICE + 0.1 + r() * 0.22, z, r() * TAU, (r() - 0.5) * 1.3, (r() - 0.5) * 1.1), w, 0.13 + r() * 0.12, 0.5 + r() * 0.8, { sh: 0.5 + r() * 0.3, r: 0.01, worn: 1, seed: i }); }
    const it = G.mesh(m); it.z = (z0 + z1) / 2; items.push(it);
  }
  items.push(G.mesh(ridge)); return items;
}
// What's under it, in six parts. Only what the light could get to is drawn.
function under(G) {
  const items = []; const us = [-1, -0.82, -0.66, -0.52, -0.4, -0.31, -0.24, -0.18, -0.135, -0.1, -0.072, -0.05, -0.034, -0.02, -0.009, 0, 0.009, 0.02, 0.034, 0.05, 0.072, 0.1, 0.135, 0.18, 0.24, 0.31, 0.4, 0.52, 0.66, 0.82, 1].map((v) => (v + 1) / 2); const { z0, z1 } = DEEP; const l = (z1 - z0) / 6;
  for (let k = 0; k < 6; k++) { const m = mesh(); const a = z0 + l * k;
    skin(m, 'slate', flat, (u, v) => { const z = a + v * l; const x = (u - 0.5) * 44 + 0.7 * Math.sin(z * 0.06) * (1 - Math.abs(u - 0.5) * 2); return [x, over(x, z), z]; }, 0, 22, { us, sh: (u, v) => { const z = a + v * l; const x = (u - 0.5) * 44; return 2.3 + 0.9 * noise(x * 0.5, z * 0.35, 2) - 1.5 * Math.exp(-(((u - 0.5) * 44 / 0.16) ** 2)); } });
    for (let i = 0; i < 4; i++) for (const x0 of [-9.4, -4.6, 4.6, 9.4]) { const z = a + (i + 0.5) * l / 4 + (Math.abs(x0) > 6 ? 1.3 : 0); if (z < z0 + 7 || z > z1 - 7) continue; const x = x0 + 0.5 * (dice(i, k, 3) - 0.5); turned(m, 'slate', hang(x, over(x, z), z, 0, 0, -x * 0.03), [[-0.15, 0.78], [0.05, 0.74], [0.17, 0.56], [0.235, 0.3], [0.25, 0.02]], { seg: 12, sh: 2.8 + dice(i, x0, 5), wob: 0.08, seed: i + k * 9 }); }
    const it = G.mesh(m); it.z = a + l / 2; items.push(it); }
  return items;
}
// The light from her door, lying on the ice. In eight parts, because what's close to her isn't there: it's always between her and the door.
function shining(G, r) {
  const items = []; for (let k = 0; k < 8; k++) { const [z0, z1] = [mix(-14.6, -112, k / 8), mix(-14.6, -112, (k + 1) / 8)]; const m = mesh(); const n = 16 + k * 2; for (let i = 0; i < n; i++) { const z = mix(z0, z1, (i + r()) / n); const x = (r() + r() + r() - 1.5) * (0.8 + k * 0.1); const [a, b] = [(0.3 + 0.55 * r()) * Math.max(0.3, 1 - Math.abs(x) * 0.4), k < 4 ? 2 + r() * 2 : 0.7 + r() * 1.1]; skin(m, 'glow', flat, (u, v) => { const q = u * TAU; return [x + Math.cos(q) * a * v, ICE + 0.04, z - Math.sin(q) * b * v]; }, 10, 1, { round: true, sh: 0.55 + 0.45 * r() }); } const it = G.mesh(m, { on: false, cast: false }); it.z = (z0 + z1) / 2; items.push(it); }
  return items;
}
// The seam, when it's open. It's put where she is.
function mouth(G) {
  const m = mesh(); const [L, W] = [7.5, 1.7]; const e = (t) => { const c = Math.cos(t); return [Math.sin(t) * W * Math.abs(Math.sin(t)) ** 0.5, c * L]; };
  skin(m, 'black', flat, (u, v) => { const [x, z] = e(u * TAU); return [x * v, 0.3, z * v]; }, 40, 1, { round: true }); skin(m, 'slate', flat, (u, v) => { const [x, z] = e(u * TAU); const q = v * Math.PI; const o = 0.42 * (1 - Math.cos(q)) - 0.05; const n = Math.hypot(x / W, z / L) || 1; return [x + Math.sign(x) * o * Math.min(1, Math.abs(x) * 2) * n, 0.28 + 0.3 * Math.sin(q), z + z / L * o]; }, 56, 7, { round: true, sh: (u, v) => 3 - 1.2 * v });
  return G.mesh(m, { on: false });
}

// ───────────────────────── the house, from outside ─────────────────────────
// The same meters as boxRoom: the door and the window are in the wall at a = -RW.
const [W0, W1, S0, S1] = [-1.5, 0.15, 0.95, 2.0]; const [D0, D1] = [1.0, 1.95];
function shell(m, P, r) {
  const T = 0.1; const o = RW + 0.05 + T / 2; const wall = (z0, z1, y0, y1) => block(m, 'plank', P, T, y1 - y0, z1 - z0, { a: -o, b: (y0 + y1) / 2, c: (z0 + z1) / 2, along: 'z', sh: 1.1, foot: y0 <= 0 ? 0.55 : 1, r: 0.001, off: 0.3 });
  wall(-RD - 0.15, W0, -0.1, RH); wall(W0, W1, -0.1, S0); wall(W0, W1, S1, RH); wall(W1, D0, -0.1, RH); wall(D0, D1, 2, RH); wall(D1, RD + 0.15, -0.1, RH);
  block(m, 'plank', P, T, RH + 0.1, RD * 2 + 0.3, { a: o, b: RH / 2 - 0.05, along: 'z', sh: 1.05, foot: 0.55, r: 0.001 }); for (const s of [-1, 1]) block(m, 'plank', P, RW * 2 + 0.3, RH + 0.1, T, { c: s * (RD + 0.05 + T / 2), b: RH / 2 - 0.05, along: 'x', sh: 1, foot: 0.55, r: 0.001 });
  const rise = 1.35; const [ea, ec] = [RW + 0.62, RD + 0.55]; const slope = rise / RW; for (const s of [-1, 1]) skin(m, 'shed', P, (u, v) => [(u - 0.5) * 2 * (RW + 0.15) * (1 - v), RH + v * (rise + 0.09), s * (RD + 0.14)], 4, 3, { sh: 1.05 });
  for (const s of [-1, 1]) { skin(m, 'shed', P, (u, v) => [s * ea * v, RH + rise - slope * ea * v + 0.02, (u - 0.5) * 2 * ec], 6, 4, { sh: 0.7 }); skin(m, 'snow', P, (u, v) => { const e = Math.min(1, u * 14, (1 - u) * 14); const f = Math.min(1, (1 - v) * 9); return [s * (ea + 0.05) * v, RH + rise - slope * ea * v + 0.04 + (0.17 + 0.05 * noise(u * 7, v * 4 + s, 6)) * Math.sqrt(Math.min(e, f)), (u - 0.5) * 2 * (ec + 0.04)]; }, 18, 10); skin(m, 'shed', P, (u, v) => [s * (ea + 0.01), RH + rise - slope * ea + 0.05 - 0.13 * v, (u - 0.5) * 2 * ec], 2, 1, { sh: 0.9 }); }
  for (let i = 0; i < 16; i++) { const l = 0.08 + 0.32 * r() ** 2; turned(m, 'ice', P, [[-l, 0.002], [-l * 0.5, 0.012], [0, 0.023]], { a: -ea - 0.02, b: RH + rise - slope * ea - 0.07, c: -RD - 0.3 + i * 0.38 + r() * 0.2, seg: 6, sh: 1.1 }); }
  // Trim around the window and the door, a sill with snow on it, and a pipe.
  const x = -RW - 0.16; const c0 = (W0 + W1) / 2; for (const z of [W0 - 0.045, W1 + 0.045]) block(m, 'wood', P, 0.05, S1 - S0 + 0.2, 0.1, { a: x - 0.01, b: (S0 + S1) / 2, c: z, sh: 1.5, worn: 1, seed: z }); block(m, 'wood', P, 0.055, 0.1, W1 - W0 + 0.28, { a: x - 0.01, b: S1 + 0.045, c: c0, sh: 1.5, worn: 1 }); block(m, 'wood', P, 0.2, 0.07, W1 - W0 + 0.3, { a: x - 0.05, b: S0 - 0.04, c: c0, sh: 1.5, worn: 1 });
  skin(m, 'snow', P, (u, v) => [x + 0.04 - 0.18 * v, S0 - 0.005 + 0.075 * Math.sin(Math.min(1, v * 1.06) * Math.PI) ** 0.6 * Math.min(1, u * 9, (1 - u) * 9), c0 + (u - 0.5) * (W1 - W0 + 0.24)], 14, 6);
  for (const z of [D0 - 0.05, D1 + 0.05]) block(m, 'wood', P, 0.24, 2.1, 0.09, { a: x + 0.07, b: 1.05, c: z, sh: 1.3, foot: 0.6, worn: 1, seed: z }); block(m, 'wood', P, 0.24, 0.1, D1 - D0 + 0.2, { a: x + 0.07, b: 2.05, c: (D0 + D1) / 2, sh: 1.3, worn: 1 }); block(m, 'wood', P, 0.3, 0.06, D1 - D0, { a: -RW - 0.05, b: -0.026, c: (D0 + D1) / 2, sh: 1.1, worn: 1 });
  turned(m, 'iron', P, [[RH + 0.6, 0.085], [RH + rise + 0.75, 0.085], [RH + rise + 0.76, 0.17], [RH + rise + 0.86, 0.05]], { a: 0.75, c: 1.4, seg: 12, sh: 2 });
}

// ───────────────────────── in the box ─────────────────────────
const VISITS = [[21, 6], [42, 7]]; const LENGTH = 59;
const HEARD = [[1.2, 'He says to stay in here until he comes back for you.'], [5.4], [7.6, 'He says good evening to somebody.'], [11, 'That was a gun.'], [29, 'The church bell’s ringing.'], [36, 'There are women screaming. It’s a long way off.'], [52, 'It isn’t a long way off.']];

export function lake(spec = {}) {
  const T = { phase: 'walk', t: 0, trail: [], kid: 0, kidAt: 0, kidSeen: { on: 0, wait: 0, n: 0 }, door: 0, doorTo: 0, lamp: 1, dark: 0, high: null, bed: 0 }; const words = spec.lines || {}; let R = null;
  const place = (E) => {
    const { G } = E; const r = seeded(1313); const T1 = mat4.at(HX, 0, HZ, Math.PI); const P = hang(HX, 0, HZ, Math.PI); const w = (a, c, y = 0) => [HX - a, y, HZ - c]; const items = [];
    const shore = (x) => NEAR + 0.9 * Math.sin(x * 0.23) + 0.5 * Math.sin(x * 0.61 + 1); const shore2 = (x) => FAR + 0.8 * Math.sin(x * 0.27 + 2); const hill = (x, z) => 0.1 * Math.sin(x * 0.31) * Math.cos(z * 0.27) + 0.05 * Math.sin(x * 0.9 + z * 0.7) + 0.02;
    const pad = (x, z) => Math.max(Math.abs(x - HX) - RW, Math.abs(z - HZ) - RD); const indoors = (x, z) => pad(x, z) < 0.12;
    const land = (x, z) => { let y = hill(x, z); if (z > -60) { const q = pad(x, z); if (q < 2) y = mix(-0.05, y, ease((q - 0.5) / 1.5)); return mix(ICE - 0.3, y, ease((z - shore(x) + 1.3) / 2.8)); } return mix(ICE - 0.3, y, ease((shore2(x) + 1.3 - z) / 2.8)); };
    const ground = (x, z) => (indoors(x, z) ? 0 : z < NEAR + 4 && z > FAR - 4 ? Math.max(ICE, land(x, z)) : land(x, z));
    items.push(...snowfield(G, land, [-58, 38, -16.4, 15.6], { step: 1.6, size: 32, skip: (x, z) => pad(x, z) < -0.9 }), ...snowfield(G, land, [-32, 32, -148, -118.4], { step: 1.85, size: 32 }));
    const walls = []; const one = (fn, o) => { const m = mesh(); fn(m); const it = G.mesh(m, o); items.push(it); walls.push(...m.walls); return it; };
    onGround(land, () => { for (const [x, z, ry, a, b] of [[-13, 7.4, 0.1, 6, 4.4], [-19, -7.6, -0.12, 5, 3.6], [-28, 7.2, -0.14, 6, 4.6], [17, 4.5, 0.3, 6, 5]]) one((m) => ruin(m, r, x, z, ry, a, b)); one((m) => { fence(m, -54, 12, 36, 12, r, { broken: 0.12, ends: false }); fence(m, -54, -11, -54, 12, r, { broken: 0.12 }); fence(m, 36, -11, 36, 12, r, { broken: 0.12 }); }); one((m) => fence(m, -30, -133, 30, -133, r, { broken: 0.2 })); });
    for (const [x, z, k] of [[-8.5, -9, 1.3], [-32.5, -7.8, 1.5], [8, 8, 1.4], [-9, -129, 1.5], [7.5, -131, 1.3], [-20, -128, 1.4]]) one((m) => { tree(m, x, land(x, z) - 0.1, z, k, r); m.walls.push({ x, z, hw: 0.16, hd: 0.16, ry: 0 }); });
    const ice = frozen(G, r); const deep = under(G); items.push(...ice); const open = mouth(G); const shine = shining(G, seeded(77)); items.push(...deep, open, ...shine); for (const s of [-1, 1]) walls.push({ x: s * (SIDE + 0.9), z: (NEAR + FAR) / 2, hw: 0.9, hd: (NEAR - FAR) / 2 + 1, ry: 0 });
    // The house. What's in it is there as soon as she can see it through the window.
    one((m) => { shell(m, P, r); for (const [a, c, l, d, y, ry] of [[-RW - 0.16, 2.55, 0.9, 0.8, 0.35, -Math.PI / 2], [-RW - 0.16, -2.2, 1.4, 1.1, 0.5, -Math.PI / 2], [0, RD + 0.15, 4.4, 1.5, 0.7, 0], [0, -RD - 0.15, 4.4, 1.4, 0.8, Math.PI]]) { const [x, , z] = w(a, c); m.drift('snow', x, z, l, d, y, { ry: ry + Math.PI, y: -0.06 }); } });
    const B = boxRoom(G); const [room, fire, shut, opened, black, lid] = B.items; for (const it of [room, fire, black]) it.m = T1; fire.gain = 0; fire.on = false; shut.on = opened.on = black.on = lid.on = false; items.push(room, fire, black, lid);
    // A door that's in one piece and moves, a cover for the lamp when it's out, and the box when she's not in it.
    const dm = mesh(); I.plankDoor(dm, hang((D1 - D0) / 2, 0, 0, 0), D1 - D0, 2, 0.036, { back: true }); const door = G.mesh(dm); const swing = (k) => { door.m = mat4.mul(T1, mat4.at(-RW - 0.02, 0, D1, Math.PI / 2 + k * 1.9)); }; const sm = mesh(); turned(sm, 'black', P, [[0.885 + 0.126, 0.03], [0.885 + 0.16, 0.043], [0.885 + 0.24, 0.036], [0.885 + 0.302, 0.028]], { a: -0.83, c: -0.85, seg: 14, caps: '01' }); const sleeve = G.mesh(sm, { flat: true, on: false });
    const cm = mesh(); I.crate(cm, hang(0, 0, 0, Math.PI)); const crate = G.mesh(cm); crate.m = mat4.at(...w(0.2, 2.34), 0); const lb = land(0, BOX); const cm2 = mesh(); I.crate(cm2, hang(0, 0, 0, Math.PI)); const crate2 = G.mesh(cm2, { on: false }); crate2.m = mat4.at(-0.0, lb - 0.02, BOX, 0); items.push(door, sleeve, crate, crate2); swing(0);
    // Wet feet, a lot smaller than hers, from the door to the box.
    const wet = G.prints(24, 'bare'); { let side = 1; const way = [[-1.95, 1.48], [-1.2, 1.35], [-0.5, 1.2], [0.05, 1.45], [0.2, 1.85]]; let left = 0; for (let i = 0; i < 4; i++) { const [a, b] = [way[i], way[i + 1]]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; left < d; left += 0.34) { const k = left / d; const [x, , z] = w(mix(a[0], b[0], k), mix(a[1], b[1], k)); const yaw = Math.atan2(-(b[0] - a[0]), b[1] - a[1]); wet.add(x + Math.cos(yaw) * 0.05 * side, 0.012, z + Math.sin(yaw) * 0.05 * side, yaw, 0.085, 0.185, side < 0, 1); side = -side; } left -= d; } }
    const small = G.prints(500, 'bare'); const kid = person(G, { w: 0.36, h: 1.08, on: false }); const him = person(G, { w: 0.7, h: 1.9, on: false }); const dad = person(G, { w: 0.7, h: 1.85, on: false }); items.push(wet, small, kid, him, dad);
    // What she can't walk through in there. The house's own walls have a gap where the door is.
    const solid = (a, c, hw, hd) => { const [x, , z] = w(a, c); walls.push({ x, z, hw, hd, ry: 0 }); }; solid(-RW - 0.05, (-RD + D0) / 2, 0.14, (D0 + RD) / 2); solid(-RW - 0.05, (D1 + RD) / 2, 0.14, (RD - D1) / 2); solid(RW + 0.05, 0, 0.12, RD); solid(0, -RD - 0.05, RW, 0.12); solid(0, RD + 0.05, RW, 0.12); solid(-0.95, -0.65, 0.6, 0.42); solid(-0.05, -0.65, 0.24, 0.24); solid(1.3, -1.6, 0.5, 1.0); solid(0.2, 2.34, 0.4, 0.24);
    const gate = { x: w(-RW - 0.05, 0)[0], z: w(0, (D0 + D1) / 2)[2], hw: 0.1, hd: 0.48, ry: 0 }; walls.push(gate); const lights = [{ x: w(-0.6, 0)[0], y: 1.3, z: w(0, -0.6)[2], i: 1.5, k: 0.4, far: 70 }, { x: w(-RW + 0.2, 0)[0], y: 1.5, z: w(0, -0.7)[2], i: 0, k: 0.35, c: [1, 0.9, 0.82] }];
    const [ax, , az] = w(-RW, -0.675); const bounds = [-50, 33, -11.2, 9.5];
    R = { w, deep, open, ice, shine, room: [room, fire, door, sleeve, crate, wet], fire, black, lid, sleeve, swing, crate, crate2, small, kid, him, dad, lights, gate, bounds, lb, floor: (a, c) => w(a, c, 0), step: w(-RW - 0.36, (D0 + D1) / 2), set(m) { R.at = m; black.m = m; }, lift(k) { lid.m = mat4.mul(R.at, mat4.at(0.2, 0.555 + k * 0.06, 2.6, 0, k * 0.9)); } }; R.set(T1); R.lift(0);
    return { items, walls, ground, lights, bounds, env: { amb: 0.075, fogK: 0.024, fogC: 0.11, fogS: 0.03, snow: 150, sky: true, curve: 0.75, lift: 0.7 }, out: { x: 0, z: 0, ry: 0 }, table: { x: 1.75, z: -2.35, ry: -0.42 }, aim: [ax, az], stand: [ax + 5, az], sound: (x, z) => (indoors(x, z) || (z < NEAR + 1 && z > FAR) ? 'bare' : 'snow'), bare: (x, z) => indoors(x, z) || land(x, z) < ICE + 0.02, then(fn) { swing(1); try { return fn(); } finally { swing(0); } }, stay() { T.doorTo = T.door = 1; swing(1); R.gate.hd = 0.001; R.gate.hw = 0.001; } };
  };

  // ── somebody small ──
  const kid = (W, dt) => {
    const { cam } = W.E; const { kid: K, small } = R; const G = W.P.ground; if (T.kidAt > 0) { T.kidAt -= dt; if (T.kidAt <= 0) { const b = T.trail[T.trail.length - 4]; if (b) { T.kid += 1; const s = T.kid % 2 ? 1 : -1; const x = b.x + Math.cos(b.yaw) * (0.42 + s * 0.07); const z = b.z + Math.sin(b.yaw) * (0.42 + s * 0.07); if (Math.abs(bearing(cam, x, z)) > 0.9 || dist(cam, x, z) > 9) small.add(x, G(x, z) + 0.03, z, b.yaw, 0.11, 0.23, s < 0, 0.9); } } }
    // If she looks around at the right moment there's somebody on the path, and then the light dips.
    const q = T.kidSeen; q.wait -= dt; if (T.phase !== 'walk') { K.on = false; return; }
    if (!K.on) { const p = T.trail[T.trail.length - 14]; if (q.wait <= 0 && q.n < 2 && p && T.trail.length > 24 && Math.abs(bearing(cam, p.x, p.z)) > 1.3 && dist(cam, p.x, p.z) > 5.5) { K.face = [p.x, G(p.x, p.z) - 0.02, p.z]; K.on = true; q.on = 0; } return; }
    const [x, , z] = K.face; const b = Math.abs(bearing(cam, x, z)); const d = dist(cam, x, z); if (b < 0.6) q.on += dt; else if (d > 11) { K.on = false; return; } if (q.on > 2.2 || (q.on && d < 4.5)) { W.blink(); K.on = false; q.n += 1; q.wait = 22; }
  };

  // ── in at the front door ──
  // She stops at the step and holds on to the frame, and then she can't hold on to it. One foot goes over the sill and comes down too hard, and there are two more steps before
  // she's got her balance, and then she turns around to look at the door. Seconds, and then: how far in, to the side, up, turned, down, tipped.
  const IN = [[0.75, -0.04, 0.05, -0.015, 0, 0.03, 0.012], [1.35, 0.03, 0.09, -0.03, 0.05, 0.05, 0.02], [1.62, 0.2, 0.06, 0.02, 0.02, -0.06, 0.03], [1.95, 0.72, 0, 0.045, -0.05, -0.24, -0.02], [2.22, 1.08, -0.05, -0.13, -0.04, -0.34, -0.055], [2.62, 1.44, 0.03, -0.045, 0.08, -0.22, 0.03], [3.05, 1.68, 0.04, -0.07, 0.62, -0.13, 0.014], [3.55, 1.76, 0, -0.015, 1.9, -0.05, -0.012], [3.95, 1.78, 0, -0.01, 2.75, -0.03, 0], [4.6, 1.78, 0, -0.01, 3.02, -0.03, 0]];
  const STEPS = [[0.12, 'snow', 0.45], [1.98, 'bare', 1.15], [2.36, 'bare', 0.95], [2.74, 'bare', 0.75], [3.2, 'bare', 0.5], [3.62, 'bare', 0.4]]; const SHUTS = 4.02; const WEST = -Math.PI / 2;
  const goIn = (W) => { const { E } = W; const { cam } = E; W.legs(null); E.stop(); E.C.look = false; const [x, , z] = R.step; T.phase = 'in'; T.t = 0; T.done = new Set(); T.keys = [[0, -(cam.x - x), -(cam.z - z), 0, wrap(cam.yaw - WEST), cam.pitch, 0], ...IN]; T.v0 = 0.6; };
  const going = (W, dt) => {
    const { cam, calm } = W.E; const K = T.keys; const t = T.t; const [x, , z] = R.step; const at = (n) => { let i = 1; while (i < K.length - 1 && K[i][0] < t) i += 1; const [a, b] = [K[i - 1], K[i]]; const l = b[0] - a[0]; const s = (k) => (!k ? (n === 1 ? T.v0 : 0) : k === K.length - 1 ? 0 : (K[k + 1][n] - K[k - 1][n]) / (K[k + 1][0] - K[k - 1][0])); const u = clamp((t - a[0]) / l, 0, 1); const [u2, u3] = [u * u, u * u * u]; return (2 * u3 - 3 * u2 + 1) * a[n] + (u3 - 2 * u2 + u) * l * s(i - 1) + (3 * u2 - 2 * u3) * b[n] + (u3 - u2) * l * s(i); };
    const live = calm ? 0 : 1; cam.x = x - at(1); cam.z = z - at(2); T.high = 1.5 + at(3) * live; cam.yaw = wrap(WEST + at(4)); cam.pitch = at(5) * (calm ? 0.3 : 1); cam.roll = at(6) * live; STEPS.forEach(([s, n, v], i) => { if (t >= s && !T.done.has(i)) { T.done.add(i); snd.play(n, { v, pan: i % 2 ? 0.12 : -0.12, rate: 0.94 + 0.05 * (i % 3) }); } });
    if (t > SHUTS - 0.62 && !T.done.has('creak')) { T.done.add('creak'); snd.play('creak', { v: 0.35, rate: 1.25 }); } T.door = T.doorTo = 1 - ease((t - SHUTS + 0.42) / 0.42) ** 1.6; if (t > SHUTS && !T.done.has('shut')) { T.done.add('shut'); snd.play('shut', { v: 0.75, take: 1 }); R.gate.hw = 0.1; R.gate.hd = 0.48; }
    if (t > 4.7) { T.phase = 'house'; T.t = 0; T.high = null; cam.roll = 0; cam.pitch = -0.03; W.E.go(); W.E.C.look = true; }
  };

  // ── her house ──
  const inHouse = (W, dt) => {
    const { E } = W; const { cam } = E; const t = T.t; if (t > 1.1 && !T.lit) { T.lit = true; snd.play('switch', { v: 0.6, rate: 0.7 }); } if (t > 1.9) W.once('house', 'It’s your house. It was the last one in the row, and they ran out of gasoline.', { ms: 5600 });
    const [tx, , tz] = R.w(-1.05, -0.55); const [cx, , cz] = R.w(0.2, 2.34); { const d = dist(cam, tx, tz); if (t > 7.6 && !T.plate && d < 4.6 && Math.abs(bearing(cam, tx, tz)) < 0.42 && Math.abs(Math.atan2(0.8 - cam.y, d) - cam.pitch) < 0.5) { T.plate = t; W.once('plate', 'There’s a plate on the table with a bowl turned over on it. She always left you the last dumpling.', { ms: 6000 }); } } const ate = T.plate ?? 8.2;
    if (t > 7 && t < Math.max(21, ate + 9)) W.lamp.to = [tx, 1.25, tz]; else W.lamp.to = null; if (t > ate + 6.8) W.once('eat', '..?', { ms: 2200 }); if (t > ate + 9.4) W.once('ate', '“I’m not hungry!”', { ms: 2800 }); if (t > 20.6) { T.engine ||= snd.loop('engine', { v: 0.001 }); T.engine.set({ v: 0.3 * ease((t - 20.6) / 7), pan: -0.4 }); if (t > 22 && t > ate + 12.6) W.once('engines', 'You can hear engines. You know what you’re supposed to do.', { ms: 6000 }); }
    if (t > 40 && t % 16 < dt) W.say('The box is by the door.'); const near = dist(cam, cx, cz) < 1.5 && Math.abs(bearing(cam, cx, cz)) < 0.9; if (near && t > 6) W.act = ['GET IN', () => climb(W)];
  };
  const climb = (W) => { const { E } = W; const { cam } = E; if (T.phase !== 'house') return; E.offer(null); E.stop(); E.C.look = false; E.S.clear(); T.phase = 'climb'; T.t = 0; T.from = { ...cam }; T.lit = true; W.lamp.to = null; W.lamp.i = 0; T.engine ||= snd.loop('engine', { v: 0.2, pan: -0.4 }); snd.play('lid', { v: 0.6, rate: 1.2 }); T.walls = E.cur.walls; E.cur.walls = []; E.rewall(); };
  const climbing = (W) => {
    const { E } = W; const { cam } = E; const f = T.from; const [x, , z] = R.w(0.2, 2.3); const t = T.t; const k = E.calm ? (t > 0.2 ? 1 : 0) : ease(t / 1.1); const k2 = E.calm ? (t > 0.2 ? 1 : 0) : ease((t - 1.0) / 1.1); cam.x = mix(f.x, x, k); cam.z = mix(f.z, z, k); cam.yaw = wrap(f.yaw + wrap(Math.PI - 0.32 - f.yaw) * k); cam.pitch = mix(f.pitch, 0, k); T.high = mix(1.5, 0.52, k2);
    if (k > 0.97 && !R.black.on) { R.black.on = R.lid.on = true; R.crate.on = false; } R.lift(1 - ease((t - 1.5) / 0.9)); if (t > 2.3 && !T.lidded) { T.lidded = true; snd.play('lid', { v: 0.7 }); } if (t > 2.7) box(W);
  };

  // ── the box ──
  // She's six. What it takes: listening makes her want to cry out, and not listening means that she doesn't hear when it goes quiet. Being found starts it again, twice at the most.
  const B = { t: 0, said: 0, fear: 0, covered: false, found: 0, gap: 0, grace: 0, beat: 0, busy: false };
  const box = (W) => {
    const { E } = W; const { root, V } = E; T.phase = 'box'; T.t = 0; R.dad.on = true; E.C.look = true; E.C.walk = false; for (const n of ['blaze', 'gust']) T[n] = snd.loop(n === 'gust' ? 'wind' : n, { v: 0.001 }); snd.ready('lid', 'bell', 'shot', 'frozen');
    const ears = h('button.btn.pixel.kb-ears-b', { type: 'button', 'aria-pressed': 'false', 'data-dwell': 'no' }, 'HOLD YOUR EARS'); const bar = h('i'); const meter = h('div.kb-fear', { role: 'meter', 'aria-label': 'How close you are to making a noise', 'aria-valuemin': '0', 'aria-valuemax': '100' }, bar); const note = h('p.village-still', 'Don’t move when somebody’s there'); const foot = h('div.kb-foot', note, meter, ears); root.append(foot); setTimeout(() => note.remove(), 9000);
    const set = (v) => { if (B.busy || B.over || v === B.covered) return; B.covered = v; ears.classList.toggle('on', v); ears.setAttribute('aria-pressed', String(v)); root.classList.toggle('kb-ears', v); if (B.gap && B.t > B.grace) heard(W); }; const offs = []; const on = (el, n, f) => { el.addEventListener(n, f); offs.push(() => el.removeEventListener(n, f)); };
    on(ears, 'pointerdown', (e) => { e.preventDefault(); set(true); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) on(ears, n, () => set(false)); on(ears, 'contextmenu', (e) => e.preventDefault()); on(document, 'keydown', (e) => { if (modalOpen() || e.code !== 'Space') return; e.preventDefault(); if (!e.repeat) set(true); }); on(document, 'keyup', (e) => { if (e.code === 'Space') { e.preventDefault(); set(false); } }); on(window, 'blur', () => set(false));
    // With the mouse locked she can't press a button, so it's the mouse's own as well.
    on(document, 'mousedown', (e) => { if (!e.button && document.pointerLockElement === V.cv) set(true); }); on(document, 'mouseup', () => { if (document.pointerLockElement === V.cv) set(false); });
    Object.assign(B, { set, bar, meter, shut() { for (const f of offs.splice(0)) f(); foot.remove(); root.classList.remove('kb-ears'); } }); V.onEnd(() => { B.shut(); for (const n of ['engine', 'blaze', 'gust']) T[n]?.stop(0.4); });
  };
  const heard = async (W) => {
    const { E } = W; const { cam, root } = E; if (B.busy || B.over || gentle() || B.found >= 2) return; B.busy = true; B.found += 1; W.res.found = B.found; E.S.clear(); snd.play('lid', { v: 1, rate: 0.9 }); T.lift = 0; await sleep(1250); root.classList.add('k3-black'); await sleep(1100); if (E.over || !root.isConnected) return;
    T.lift = null; R.lift(0); cam.pitch = 0; R.him.on = false; Object.assign(B, { t: 12.5, said: 4, fear: 0, gap: 0, covered: false, busy: false }); root.classList.remove('kb-ears', 'k3-black'); W.say('You’re in the box.');
  };
  const slide = (a, b, k) => [mix(a[0], b[0], k), 0, mix(a[1], b[1], k)]; const [DOOR, GAP, TABLE] = [[-RW + 0.55, 1.475], [0.12, 1.55], [-0.35, 0.2]]; const put = (p, q) => { p.face = R.w(q[0], q[2]); };
  const inBox = (W, dt, now) => {
    const { E } = W; const { cam, calm } = E; const [x, , z] = R.w(0.2, 2.3); cam.yaw = Math.PI + clamp(wrap(cam.yaw - Math.PI), -0.85, 0.4); cam.pitch = clamp(cam.pitch, -0.2, 0.2);
    if (T.lift != null) { T.lift += dt; const k = ease(T.lift / 0.7); R.lift(k); const { him } = R; him.on = true; const d = 1.1 - 0.4 * k; him.face = [x + Math.sin(cam.yaw) * d, 0, z - Math.cos(cam.yaw) * d]; cam.pitch = 0.62 * k; return; } if (B.busy) return;
    const t = B.t += dt; while (B.said < HEARD.length && t > HEARD[B.said][0]) { const [at, line] = HEARD[B.said++]; const v = B.covered; if (at === 5.4) { snd.play('switch', { v: 0.6, rate: 0.6, pan: -0.5 }); snd.play('lid', { v: 0.6, rate: 1.3, pan: -0.5, at: 0.7 }); } if (at === 11) { snd.play('shot', { v: v ? 0.2 : 1, pan: -0.4, far: true }); B.fear = Math.min(0.75, B.fear + 0.25); } if (at === 29) for (let i = 0; i < 4; i++) snd.play('bell', { v: v ? 0.05 : 0.5, pan: -0.5, far: true, at: i * 1.7 }); if (line && !(v && at > 12)) W.say(line, { ms: 5000 }); }
    // Who's in the room. They come in by the door, they stop at the box, and they go out again.
    B.gap = 0; let quiet = 1; const v = VISITS.find(([a, b]) => t > a - 3 && t < a + b + 2.4); const { him, dad } = R; him.on = false;
    if (v) { const [a, b] = v; const q = t - a; quiet = clamp(q < 0 ? -q / 3 : q > b ? (q - b) / 2.4 : 0, 0, 1); if (q > -1.6 && q < b + 1.8) { him.on = true; put(him, q < 0 ? slide(DOOR, GAP, ease((q + 1.6) / 1.6)) : q < b ? [GAP[0] + (calm ? 0 : Math.sin(q * 0.6) * 0.12), 0, GAP[1]] : slide(GAP, DOOR, ease((q - b) / 1.8))); if (q > 0 && q < b) B.gap = 1; } if (q < 0 && q > -0.8) B.grace = a + 0.35; }
    T.doorTo = (t > 5.2 && t < 6.8) || v ? 1 : 0; if (dad.on) { put(dad, t < 4.4 ? [TABLE[0], 0, TABLE[1]] : slide(TABLE, [DOOR[0] - 0.9, DOOR[1]], ease((t - 4.4) / 1.6))); if (t > 6.2) dad.on = false; }
    const o = B.covered ? 0.1 : 1; const end = clamp((LENGTH - t) / 5, 0, 1); const big = clamp((t - 18) / 22, 0, 1) * end; T.blaze.set({ v: 0.5 * big * o * quiet + 0.001, pan: -0.35 }); T.engine.set({ v: 0.28 * end * o * quiet + 0.001, pan: -0.5 }); T.gust.set({ v: 0.14 * o * quiet, pan: 0 }); drone.duck(B.covered ? 0.3 : quiet, 0.4); R.lights[1].i = big * 1.9 * (0.9 + 0.1 * Math.sin(now * 0.009)); R.fire.on = big > 0.01; R.fire.gain = big; T.big = big;
    B.beat -= dt; if (B.covered && B.beat <= 0) { B.beat = 0.95 - B.fear * 0.35; drone.thump(0.42 + B.fear * 0.25); }
    if (t < LENGTH) { B.fear = clamp(B.fear + (B.covered ? -dt / 7 : dt / (gentle() ? 60 : 21) * (0.7 + big * 0.6)), 0, 1); B.bar.style.width = `${(B.fear * 100).toFixed(1)}%`; B.meter.setAttribute('aria-valuenow', String(Math.round(B.fear * 100))); B.meter.classList.toggle('near', B.fear > 0.72); if (B.fear >= 1 && !gentle()) { if (B.found >= 2) B.fear = 0.9; else { heard(W); return; } } }
    if (!calm) { cam.x = x + Math.sin(now * 0.037) * B.fear * 0.003; T.high = 0.52 + Math.sin(now * 0.0021) * 0.004 + Math.sin(now * 0.041) * B.fear * 0.003; }
    // It's gone quiet. The lamp goes out after a while, and there isn't any light left out there.
    if (t > LENGTH - 6) T.dark = ease((t - LENGTH + 6) / 5); if (t < LENGTH) return; if (!B.over) { B.over = true; B.shut(); drone.duck(1, 2); W.say('It’s quiet. He said to stay in here until he came back for you.', { ms: 7000 }); W.door.open(); }
    if (t > LENGTH + 4) W.act = ['PUSH THE LID UP', () => out(W)];
  };
  // It's completely dark. The box is on the other side of the lake when the lid goes up.
  const out = (W) => { const { E } = W; const { cam } = E; if (T.phase !== 'box') return; E.offer(null); E.S.clear(); E.stop(); E.C.look = false; for (const n of ['engine', 'blaze', 'gust']) { T[n]?.stop(0.3); T[n] = null; } const [x, , z] = R.w(0.2, 2.3); cam.x -= x; cam.z += BOX - z; T.phase = 'up'; T.t = 0; T.from = { ...cam }; for (const it of R.room) it.on = false; for (const l of R.lights) l.i = 0; R.fire.on = R.him.on = R.dad.on = R.kid.on = false; R.small.on = false; R.set(mat4.at(0.2, R.lb, BOX + 2.3, Math.PI)); R.lift(0); T.off = false; T.lamp = 0; snd.play('lid', { v: 0.8 }); E.cur.bounds[2] = -131.5; E.cur.walls = T.walls; E.rewall(); };
  const up = (W) => {
    const { E } = W; const { cam } = E; const t = T.t; const f = T.from; T.dark = 1 - ease(t / 1.6); if (t < 2) R.lift(E.calm ? 1 : ease((t - 0.1) / 1.2)); const k = ease((t - 1.0) / 1.5); const k2 = ease((t - 1.9) / 1.4); T.high = mix(0.52, 1.5, k); cam.yaw = wrap(f.yaw + wrap(Math.PI - f.yaw) * k); cam.pitch = mix(f.pitch, -0.04, k); cam.z = f.z + 1.15 * k2; if (k2 > 0.55 && R.black.on) { R.black.on = R.lid.on = false; R.crate2.on = true; }
    W.lamp.i = 1.4 * ease((t - 1.6) / 1.6); if (t > 3.5) { snd.play('lid', { v: 0.5, rate: 0.95 }); T.phase = 'lake'; T.t = 0; T.high = null; E.C.look = true; E.go(); snd.ready('frozen', 'knock'); }
  };

  // ── the lake ──
  const cross = (W, dt) => {
    const { E } = W; const { cam, C } = E; const { z } = cam; const on = z > FAR + 2.5 && z < NEAR - 1.5; W.pace = on ? (C.run ? 0.46 : 0.68) : 1; const S = W.S; if (on || z < NEAR) S.hint = 0;
    // Eejee's light goes down into it, and it stays a few steps ahead of her until she's nearly over.
    if (z > FAR + 5 && z < NEAR - 7) { W.lamp.to = [cam.x * 0.75, ICE - 1.2, z + 2.4]; W.lamp.k = 1.1; W.lamp.i = mix(W.lamp.i, 2.7, 1 - Math.exp(-dt * 0.8)); } else { W.lamp.to = null; W.lamp.i = mix(W.lamp.i, 1.4, 1 - Math.exp(-dt * 0.8)); }
    if (on) { T.crack = (T.crack ?? 6) - dt * (C.f || C.s ? 1 : 0.4); if (T.crack <= 0) { T.crack = 7 + Math.random() * 6; const low = !!W.R?.on; snd.play('frozen', { v: low ? 0.55 : 0.4, rate: 0.62 + Math.random() * 0.2, pan: (Math.random() - 0.5) * 1.2, far: !low }); } }
    if (z > -94 && !T.rule) { T.rule = true; T.knock = 7; W.ask('down', { secs: 34, until: () => cam.z > -39, broken: () => { const at = clamp(cam.z + 1.5, DEEP.z0 + 12, DEEP.z1 - 12); R.open.m = mat4.at(0.7 * Math.sin(at * 0.06), DEEP.y + 0.02, at, 0.04); R.open.on = true; snd.play('frozen', { v: 0.8, rate: 0.5 }); } }); }
    // There's something that she could look down for.
    if (W.R?.on) { T.knock -= dt; if (T.knock <= 0) { T.knock = 9; T.knocks = (T.knocks || 0) + 1; snd.play('knock', { v: 0.5, rate: 0.5, take: T.knocks % 3, far: true }); if (T.knocks === 1) W.say('Something’s knocking, right under your feet.', { ms: 3600 }); } }
    if (Math.abs(bearing(cam, 0, 0)) > 1.4 && on) { T.lost = (T.lost || 0) + dt; if (T.lost > 14) { T.lost = 0; W.say('Your door’s behind you.'); } } else T.lost = 0;
  };

  return {
    label: 'a village next to a frozen lake.', place,
    camera: { near: 9.5, flash: 0.75, alt: 'A picture of a house with a lamp on in the window. The front door’s open.', long: 2600, wrong: (W) => { const { cam } = W.E; const b = Math.abs(bearing(cam, ...W.P.aim)); if (b < 0.6 && dist(cam, ...W.P.aim) < 60) return cam.x < W.P.aim[0] ? 'It’s the wrong side. You can’t see the window from here.' : 'It’s too far away. You can’t make it out.'; return Math.cos(cam.yaw) > 0.5 ? 'It’s the lake.' : 'It’s snow.'; } },
    begin(W) { const E0 = W.E; Object.assign(W.weather, { snow: 150, blow: [-0.25, 0, 0.1], fog: 0.024, haze: 0.11, dark: 0, wind: 0.09, glim: 0.16, high: 0 }); snd.ready('creak', 'shut', 'bare', 'frozen', 'lid'); W.foot((q) => { T.trail.push(q); if (T.trail.length > 60) T.trail.shift(); if (T.phase === 'walk' && W.at !== 'home' && T.trail.length > 5) T.kidAt = 0.3; }); W.S.out.eye = () => T.high ?? 1.5; if (window.WFS?.test) Object.assign(T, { R, B, W, up: () => { const [x, , z] = R.w(0.2, 2.3); Object.assign(E0.cam, { x, z, yaw: Math.PI, pitch: 0 }); T.phase = 'box'; T.walls = E0.cur.walls; W.door.open(); out(W); } }); },
    out(W) { if (words.out) W.say(words.out); W.people([R.kid]); },
    laid(W) { W.camera(true); T.laid = W.E.t; },
    took(W) { W.once('open', 'The front door’s open.', { ms: 5000 }); T.phase = 'legs'; T.t = 0; R.kid.on = false; W.camera(false); },
    step(W, dt, now) {
      const { E } = W; const { cam } = E; T.t += dt; if (W.at === 'out' && cam.z < R.bounds[2] + 0.4) W.once('ice', 'That’s the lake. It’s frozen.'); if (W.at === 'laid') { const t = E.t - T.laid; if (t > 3.2) W.once('look', words.look || 'They want you to go home and look in.', { ms: 6000 }); if (t > 9.5) W.once('where', 'There’s a light on in one of the houses.'); if (cam.z < R.bounds[2] + 0.4) W.once('ice', 'That’s the lake. It’s frozen.'); if (t > 40 && t % 25 < dt && !W.held) { const b = bearing(cam, ...W.P.aim); const a = Math.abs(b); W.say(`The house with the light on is ${a < 0.6 ? 'straight ahead' : a > 2.4 ? 'behind you' : b < 0 ? 'to your left' : 'to your right'}.`); } }
      kid(W, dt); for (const it of R.ice) if (it.z) it.on = Math.abs(it.z - cam.z) < 40; { const far = W.door.lit && (T.phase === 'lake' || T.phase === 'up'); W.door.glow = far ? 0.36 : 0; for (const it of R.shine) { const d = it.z - cam.z; it.on = far && d > 15; if (it.on) { const k = 0.9 * Math.exp(0.006 * d); it.gone = 1 - ease((d - 15) / 14); it.tint = [k, k, k]; } } } for (const it of R.deep) it.on = T.phase === 'lake' && Math.abs(it.z - cam.z) < 27;
      if (T.phase === 'legs') { const [x, , z] = R.step; const d = dist(cam, x, z); if (T.t > 2.4 && !T.legs) { T.legs = true; W.legs(x, z); W.say('Your legs have started walking.', { ms: 4200 }); } if (T.legs && (d < 0.62 || T.t > 45)) goIn(W); }
      else if (T.phase === 'in') going(W, dt); else if (T.phase === 'house') inHouse(W, dt); else if (T.phase === 'climb') climbing(W); else if (T.phase === 'box') inBox(W, dt, now); else if (T.phase === 'up') up(W); else if (T.phase === 'lake') cross(W, dt);
      // The lamp in the house, its door, and how dark it is.
      const lit = T.phase === 'walk' || (T.lit && (T.phase === 'house' || T.phase === 'climb' || T.phase === 'box')); if (['up', 'lake'].includes(T.phase)) T.lamp = 0; else T.lamp += ((lit ? 1 - (T.phase === 'box' ? T.dark : 0) : 0) - T.lamp) * (1 - Math.exp(-dt * 6)); if (T.phase === 'house' || T.phase === 'in') W.lamp.i = mix(W.lamp.i, 0.7, 1 - Math.exp(-dt)); R.lights[0].i = 1.25 * T.lamp * (E.calm ? 1 : 0.96 + 0.04 * Math.sin(now * 0.011)); R.sleeve.on = T.lamp < 0.4 && R.crate.on !== undefined && T.phase !== 'up' && T.phase !== 'lake';
      if (T.phase !== 'up' && T.phase !== 'lake') { const s = 1 - Math.exp(-dt * 7); T.door += (T.doorTo - T.door) * (T.phase === 'in' ? 1 : s); R.swing(T.door); }
      const indoors = ['house', 'climb', 'box'].includes(T.phase) || (T.phase === 'in' && T.t > 1.9); W.keep = T.phase === 'up' || T.phase === 'lake' ? null : { x: HX, z: HZ, ry: 0, hw: RW + 0.1, hd: RD + 0.1 }; E.mood.amb = T.phase === 'box' || T.phase === 'up' ? (T.phase === 'box' ? 0.4 : 1) * (1 - T.dark) : indoors ? 0.45 : 1; const far = T.phase === 'up' || T.phase === 'lake'; W.weather.fog = far ? 0.0085 : 0.024; W.weather.wind = indoors ? 0.03 : 0.09; W.weather.haze = (far ? 0.13 : 0.11) * (T.phase === 'box' || T.phase === 'up' ? 1 - T.dark : indoors ? 0.3 : 1);
      if (T.phase === 'box' && T.dark > 0.98 || T.phase === 'up') { const e = E.scene.env; e.amb = Math.min(e.amb, 0.075 * (1 - T.dark)); e.fogC = Math.min(e.fogC, 0.11 * (1 - T.dark)); }
    },
    test: T,
  };
}
