// What's only on race day once (Agnes Khan's horror; docs/khan/HORROR16.md): the place where the way splits, both of the ways, and the long tunnel where she's told not to run.
// They're pieces for maze.js, like the ones in stands.js, and late.js says where they go.
//
//   fork(G, o)     the tunnel goes left and right. dark: 'left' | 'right', and the other one's the lit one
//   dim(G, o)      the dark way: 22 meters, straight on, and there's a door at the end with light under it. All there is to see by is what she can make out from right up close (near).
//                  Somebody else is in there. She hears one more step when she stops, and she walks into them, and they go away. soft: she only hears them go
//   lit(G, o)      the first part of the other one: a tunnel with all of its lamps on, up to where it goes around a corner. The rest of it's just another tunnel (stands.js)
//   hurry(G, o)    35 meters, and it's bright outside at the end. A steel door's sliding shut across that, and it's always shut just before she gets there. The way on is
//                  a door in the side wall, right next to it. E.rule: rule.js. o.said(E): she says something once it's shut
//
// The dark way and the long tunnel aren't painted (bake): what light there is comes from S.lights, so it can go out.
import { mat4 } from './gl.js';
import { textures, person } from './places.js';
import { at as spot, cord } from './models.js';
import { chairFlat, trolley, rack, crateAt, carton, strip as tubes, bracket } from './gear.js';
import { block as solid } from './shape.js';
import { DW, DH } from './halls.js';
import { snd } from './snd.js';
import { tunnel, door, lampsOf, bake, make, AIR, rnd, block, hazy, grid, wall, across, frame, ends, strip, piece, mat, materials, put, thing, TW, TH, EVEN } from './stands.js';
import { gentle, clamp, ease, bearing, dist, panOf } from './view.js';

const PI = Math.PI; const mix = (a, b, t) => a + (b - a) * t;
const floor = (m, len, k = 0.85, o = {}) => grid(m, 'screed', (u, v) => [v, 0, -u], [0, len], [-TW, TW], [0, 1, 0], { sh: (u, v) => k * (1 - 0.3 * Math.exp(-(TW - Math.abs(v)) / 0.14)), vs: [-TW + 0.12, TW - 0.12], ...o });
const roof = (m, len, k = 0.72) => grid(m, 'concrete', (u, v) => [v, TH, -u], [0, len], [-TW, TW], [0, -1, 0], { sh: (u, v) => k * (1 - 0.3 * Math.exp(-(TW - Math.abs(v)) / 0.2)) });

// ───────────────────────── where it splits ─────────────────────────
export function fork(G, o = {}) {
  materials(); const { dark = 'left', seed = 1, skin = 'raw' } = o; const N = -8.6; const near = N + 2 * TW; const d = dark === 'left' ? -1 : 1; const m = make(); const L = lampsOf(0.03);
  const E0 = ends(G, m, N, -TW, TW, TH, { mouth: 'door', end: 'none', skin }); const walls = [...E0.walls]; const ports = E0.ports;
  for (const s of [-1, 1]) { ports[s < 0 ? 'left' : 'right'] = { x: s * TW, z: N + TW, ry: -s * PI / 2, w: 2 * TW, h: TH }; }
  // One lamp by the door, and the one where it splits is out. The rest of the light comes in from the side where they're on.
  strip(m, L, 0, TH, -2.35, { i: 1.6 }); strip(m, L, 0, TH, N + TW, { on: false }); L.push({ x: -d * (TW + 1.7), y: TH - 0.3, z: N + TW, i: 1.5, k: 0.22, ghost: true }, { x: -d * (TW + 6.5), y: TH - 0.5, z: N + TW, i: 1.4, k: 0.12, ghost: true });
  for (const s of [-1, 1]) { wall(m, (u, h) => [s * TW, h, -u], [0, -near], TH, [-s, 0, 0], { skin }); walls.push(block(s * TW, s * (TW + 0.3), 0.05, near)); m.box('concrete', s * (TW - 0.09), 0.5, near + 0.02, 0.05, 1.0, 0.05, { sh: 1.5 }); for (let i = 0; i < 5; i++) m.box(i % 2 ? 'dark' : 'white', s * (TW - 0.012), 0.32 + i * 0.16, near + 0.045, 0.026, 0.16, 0.09, { sh: i % 2 ? 4 : 0.8 }); }
  across(m, N, -TW, TW, TH, 1, { skin }); walls.push(block(-TW - 0.1, TW + 0.1, N - 0.3, N)); floor(m, -N); roof(m, -N); mat(m, 0, -0.62); const r = rnd(seed + 610); if (r() < 0.6) crateAt(m, -d * (TW - 0.24), 0, -3.4 - r(), { ry: PI / 2 });
  // You can hear them better from the dark side: it isn't as far that way. No lamps for anybody else: the dark way isn't painted, and they'd light it up through the wall.
  const by = (E) => { const { x, z, yaw } = E.cam; const at = clamp(1 - dist(E.cam, d * TW, N + TW) / 5.5, 0, 1); const look = 0.5 + 0.5 * Math.cos(yaw - d * PI / 2); return E.cur === S ? at * (0.45 + 0.55 * look) + (x * d > 0 && z < near ? 0.1 : 0) : 0; };
  const S = piece(o, { items: [...E0.leaves, G.mesh(bake(m, L))], walls, ports, lights: [], loud: (E) => 0.42 + 0.85 * by(E), open: (E) => 0.16 * by(E), way: () => [[0, N + TW], [(o.go === 'dark' ? d : -d) * (TW + 0.9), N + TW]] }); return S;
}

// ───────────────────────── the dark one ─────────────────────────
const EYE = { i: 1.0, k: 2.5 }; const near = (d) => { const v = clamp(EYE.i / (1 + EYE.k * d * d) * 0.95 - 0.045, 0, 1); return [v, v, v]; };
export function dim(G, o = {}) {
  materials(); const { seed = 1, flip = false, soft = gentle() } = o; const N = -22; const f = flip ? -1 : 1; const X = (x) => f * x; const m = make(); const r = rnd(seed + 620); const walls = [];
  const E0 = ends(G, m, N, -TW, TW, TH, { mouth: 'open', end: 'door', skin: 'raw' }); walls.push(...E0.walls, block(-TW - 0.3, -TW, 0.05, N), block(TW, TW + 0.3, 0.05, N)); for (const s of [-1, 1]) wall(m, (u, h) => [s * TW, h, -u], [0, -N], TH, [-s, 0, 0], { skin: 'raw', sh: 0.8 }); floor(m, -N, 0.7); roof(m, -N, 0.5);
  // What's been left in the way. She has to go around all of it, and she's right in front of it by the time that she can tell what it is.
  for (let i = 0; i < 4; i++) crateAt(m, X(-0.55) + 0.02 * (i % 2), i * 0.26, -4.7, { ry: (r() - 0.5) * 0.2 }); for (let i = 0; i < 3; i++) crateAt(m, X(-1.2), i * 0.26, -4.6, { ry: 0.06 * i }); walls.push(block(X(-TW), X(-0.2), -4.42, -4.98));
  for (let i = 0; i < 9; i++) chairFlat(m, spot(X(1.02 + 0.07 * (i % 3)), 0, -7.6 - i * 0.055, X(1) * (0.5 + 0.03 * i), -0.13), i % 3, 1); walls.push(block(X(0.55), X(TW), -7.35, -8.35));
  trolley(m, spot(X(-0.62), 0, -10.9, PI / 2 + X(0.16))); walls.push(block(X(-TW), X(0.1), -10.5, -11.3)); for (const [x, y, w, h, d, a] of [[-0.9, 0.3, 0.5, 0.36, 0.4, 0.1], [-0.35, 0.3, 0.42, 0.3, 0.36, -0.2]]) carton(m, X(x), y, -10.9, w, h, d, { ry: a });
  for (const s of [-1, 1]) { rack(m, spot(s * 1.17, 0, -14.5, s * 0.06)); walls.push(block(s * 0.52, s * TW, -14.1, -14.95)); }
  carton(m, X(-1.2), 0, -18.4, 0.6, 0.44, 0.5, { ry: 0.3 }); carton(m, X(-1.15), 0.44, -18.42, 0.46, 0.34, 0.4, { ry: -0.1 }); walls.push(block(X(-TW), X(-0.84), -18.1, -18.8));
  // What there is under the door, and what that does to the floor. There's nothing else in here that gives any light.
  const g = make(); g.quad('glow', [-0.45, 0.004, N + 0.014], [0.45, 0.004, N + 0.014], [0.45, 0.05, N + 0.014], [-0.45, 0.05, N + 0.014], {}); grid(g, 'glow', (u, v) => [u, 0.004, N + 0.02 + v], [-0.62, 0.62], [0, 1.3], [0, 1, 0], { step: 0.16, sh: (u, v) => 0.34 * Math.exp(-v / 0.32) * clamp((0.5 + v * 0.1 - Math.abs(u)) / 0.12, 0, 1) }); const line = G.mesh(g);
  const who = person(G, { w: 0.62, h: 1.74, on: false }); const leaf = E0.leaves[0];
  // Somebody's taped some cardboard over its window, on both sides. It moves with the door.
  const lid = make(); for (const s of [-1, 1]) { const q = [[0.6, 1.13], [0.853, 1.142], [0.846, 1.82], [0.594, 1.806]].map(([x, y]) => [x, y, s * 0.037]); if (s < 0) q.reverse(); lid.quad('card', ...q, { sh: 0.8 }); for (const [x, y] of [[0.61, 1.8], [0.835, 1.815], [0.612, 1.14], [0.84, 1.15]]) { const t = [[x - 0.045, y - 0.022], [x + 0.045, y - 0.014], [x + 0.045, y + 0.02], [x - 0.045, y + 0.012]].map(([a, b]) => [a, b, s * 0.0385]); if (s < 0) t.reverse(); lid.quad('white', ...t, { sh: 0.62 }); } } const cover = G.mesh(bake(lid, EVEN())); { const { place } = leaf; leaf.place = (o, turn) => { place(o, turn); cover.m = leaf.where(o); }; leaf.place(0); } const eye = { x: 0, y: 1.25, z: 0, ...EYE, far: 40, pri: 9 }; const spill = { x: 0, y: 2.1, z: 0.5, i: 0.34, k: 0.8, far: 16 };
  const gate = block(-0.55, 0.55, -14.42, -14.62); const TO = [X(1.1), N + 0.7]; let S = null; let [walked, still, n, stage, t, foot, told] = [0, 0, 0, 0, 0, 0, 0]; const free = (E) => { if (!S) return; const i = S.walls.indexOf(gate); if (i >= 0) { S.walls.splice(i, 1); E?.rewall?.(); } };
  const step = (E, x, z, v) => { const d = dist(E.cam, x, z); snd.play('tile', { v: v * clamp(1.6 / (1 + d * 0.32), 0.12, 1), rate: 0.9 + 0.04 * (foot ^= 1), pan: panOf(bearing(E.cam, x, z)) }); };
  S = piece(o, { items: [G.mesh(m), leaf, cover, line, who], walls, ports: E0.ports, lights: [eye, spill], env: { ...AIR, amb: 0, fogK: 0.012, fogC: 0, fogS: 0 }, loud: (E) => (E.cur === S ? mix(0.95, 1.6, clamp(E.cam.z / N, 0, 1)) : 0.95), open: (E) => (E.cur === S ? 0.1 + 0.3 * clamp(E.cam.z / N, 0, 1) ** 2 : 0),
    way: () => [[0, -2.2], [X(0.62), -4.2], [X(0.62), -5.4], [X(-0.55), -6.9], [X(-0.55), -8.9], [X(0.85), -10.2], [X(0.85), -11.6], [0, -13], [0, -16], [0, N + 1], [0, N - 0.8]],
    fresh() { free(); walked = still = n = stage = t = told = 0; who.on = false; line.on = true; }, enter(E, from) { if (from === 'out') { stage = 9; who.on = false; free(E); } }, leave() { who.on = false; },
    // Where she is, the light is: about as far as she could reach, and it's hers. It isn't on when she's only looking in.
    live(E) { const on = E.cur === S; eye.i = on ? EYE.i : 0; eye.x = E.cam.x + Math.sin(E.cam.yaw) * 0.25; eye.z = Math.max(E.cam.z - Math.cos(E.cam.yaw) * 0.25, N + 1.25); leaf.tint = leaf.hand.tint = cover.tint = near(on ? dist(E.cam, 0, N) : 99); line.on = !(S.ports.out.door?.k > 0.01); },
    step(E, dt) {
      const { cam, C } = E; const go = !!(C.f || C.s); walked = go ? walked + dt : walked; still = go ? 0 : still + dt;
      // She stops, and there's one more.
      if (go && walked > 1.1) told = 0; if (!go && walked > 1.1 && !told && still > 0.3 && n < 3 && cam.z < -2.6 && (stage === 0 || stage > 4)) { told = 1; walked = 0; n += 1; step(E, cam.x - Math.sin(cam.yaw) * 2.2, Math.min(-0.5, cam.z + Math.cos(cam.yaw) * 2.2), 0.62); }
      // They're in the gap between the shelves by the time she's there, so there isn't any light under the door. She walks into them, and they let her past.
      if (stage === 0 && cam.z < -11.4) { stage = soft ? 3 : 1; t = 0; if (!soft) { who.face = [0, 0, -14.6]; who.on = true; if (!S.walls.includes(gate)) { S.walls.push(gate); E.rewall(); } } }
      if (stage === 1 && cam.z < -13.98 && C.f > 0) { stage = 2; t = 0; E.V.body.kick({ f: -0.22, pitch: 0.1, y: -0.02 }); snd.play('curtain', { v: 0.5, rate: 0.72, take: 1 }); snd.play('thump', { v: 0.22, rate: 1.3 }); snd.play('breath', { v: 0.75, at: 0.55, rate: 0.92 }); }
      if (stage === 2 && (t += dt) > 1.5) { stage = 3; t = 0; free(E); }
      // And they go on up to the door, and they're not there when she gets to it.
      if (stage === 3) { const was = Math.floor(t / 0.52); t += dt; const k = clamp(t / 4.1, 0, 1); const [x, z] = [TO[0] * ease((k - 0.45) / 0.5), mix(-14.6, TO[1], k)]; if (!soft) { who.face = [x, 0, z]; who.on = k < 1; } if (Math.floor(t / 0.52) !== was && k < 1) step(E, x, z, 0.7); if (k >= 1) { stage = 5; who.on = false; walked = 0; } }
    } }); S.dark = true; return S;
}

// ───────────────────────── the lit one ─────────────────────────
// It goes on for as long as the dark one does before there's so much as a corner. The first two lamps don't get to shine on anything that isn't painted (fork).
export function lit(G, o = {}) { const s = tunnel(G, { len: 25, mouth: 'open', end: 'left', lamp: 'strip', ...o }); s.lights = s.lights.filter((l) => l.z < -9); s.loud = 0.26; return s; }

// ───────────────────────── the long one ─────────────────────────
// What a shoe with a plate under it leaves, when there's mud on it.
const sole = () => { const T = textures('plate'); if (T.canvas) return 'plate'; const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#151515'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.ellipse(32, 44, 20, 32, 0, 0.62 * PI, 2.38 * PI); g.stroke(); g.globalAlpha = 0.55; for (const [x, y, a, b] of [[32, 46, 9, 20], [32, 104, 12, 15], [22, 18, 5, 4]]) { g.beginPath(); g.ellipse(x, y, a, b, 0.1, 0, 2 * PI); g.fill(); } Object.assign(T, { canvas: c, once: true, gain: 1, bump: 0 }); return 'plate'; };
export function hurry(G, o = {}) {
  materials(); const { flip = false, seed = 1, skin = 'block' } = o; const LEN = 35; const N = -LEN; const f = flip ? -1 : 1; const [W, H] = [1.34, 2.34]; const u0 = LEN - 2.3; const m = make(); const r = rnd(seed + 630);
  const E0 = ends(G, m, N, -TW, TW, TH, { mouth: 'door', end: 'none', skin }); const { ports, leaves } = E0; const walls = [...E0.walls, block(-f * TW, -f * (TW + 0.3), 0.05, N), block(f * TW, f * (TW + 0.3), 0.05, -u0 + DW / 2 + 0.02), block(f * TW, f * (TW + 0.3), -u0 - DW / 2 - 0.02, N), block(-TW - 0.1, TW + 0.1, N - 0.4, N + 0.02)];
  for (const s of [-1, 1]) wall(m, (u, h) => [s * TW, h, -u], [0, LEN], TH, [-s, 0, 0], { skin, holes: s === f ? [[u0 - DW / 2, u0 + DW / 2, 0, DH]] : [] }); floor(m, LEN + 0.4); roof(m, LEN); mat(m, 0, -0.62);
  const ry = -f * PI / 2; frame(m, f * TW, 0, -u0, ry); ports.out = { x: f * TW, z: -u0, ry, w: DW, h: DH, door: { k: 0, open: false } }; const leaf = door(G, ports.out, { x: f * TW, z: -u0, ry }); leaves.push(leaf);
  // The way out for whatever's on wheels: a hole in the end wall, and the day behind it.
  across(m, N, -TW, TW, TH, 1, { skin, holes: [[-W, W, 0, H]] }); for (const s of [-1, 1]) grid(m, 'concrete', (u, v) => [s * W, v, N - u], [0, 0.4], [0, H], [-s, 0, 0], { sh: 1.2 }); grid(m, 'concrete', (u, v) => [v, H, N - u], [0, 0.4], [-W, W], [0, -1, 0], { sh: 1 }); m.box('iron', 0, 0.006, N - 0.12, 2 * W, 0.012, 0.03, { sh: 1.6, faces: 'nst' });
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) m.box(i % 2 ? 'dark' : 'white', s * (W + 0.07), 0.15 + i * 0.3, N + 0.004, 0.12, 0.3, 0.008, { sh: i % 2 ? 4 : 0.9, faces: 'nsewt' });
  // A steel door on wheels. It goes across from the left, behind the wall.
  const q = make(); solid(q, 'enamel', (a, b, c) => [a, b, c], 2 * W + 0.12, H + 0.1, 0.05, { b: H / 2 + 0.02, r: 0.004, sh: 1 }); for (const [a, b, w, h] of [[0, 0.1, 2.7, 0.12], [0, H - 0.06, 2.7, 0.12], [W - 0.05, H / 2, 0.12, H], [-W + 0.05, H / 2, 0.12, H], [0, 1.18, 2.7, 0.1]]) solid(q, 'enamel', (x, y, z) => [x, y, z], w, h, 0.03, { a, b, c: 0.036, r: 0.004, sh: 1.5 }); solid(q, 'iron', (x, y, z) => [x, y, z], 0.05, 0.3, 0.05, { a: W - 0.2, b: 1.02, c: 0.07, r: 0.01, sh: 2 }); const slab = G.mesh(q);
  const day = make(); day.quad('glow', [-W - 0.3, -0.02, N - 0.38], [W + 0.3, -0.02, N - 0.38], [W + 0.3, H + 0.1, N - 0.38], [-W - 0.3, H + 0.1, N - 0.38], {}); const out = G.mesh(day);
  // Lamps that can go out, so every one of them's there twice. It's got a rail down one side, and nothing else: it's for getting somewhere.
  const L = lampsOf(0.02); const on = make(); const off = make(); for (const z of [-3.2, -10.6, -18, -25.4, -32.6]) { tubes(on, spot(0, TH, z), true, true); tubes(off, spot(0, TH, z), false, true); L.push({ x: 0, y: TH - 0.13, z, i: 1.75, k: 0.24, long: 1.2 }); } const [A, B] = [G.mesh(on), G.mesh(off, { on: false })]; const lights = hazy(L, 34); const sun = { x: 0, y: 1.35, z: N + 0.35, i: 5, k: 0.075, far: 90, long: 2.2, across: true, tube: true, pri: 6 }; lights.push(sun);
  { const s = -f; const pts = [[s * TW, 0.9, -1.4]]; for (let u = 1.4; u <= LEN - 1.5; u += 0.95) pts.push([s * (TW - 0.075), 0.9, -u]); cord(m, 'iron', pts, 0.019, { sh: 2.6, n: 7 }); for (let u = 2; u < LEN - 1.6; u += 1.9) bracket(m, spot(s * TW, 0.9, -u, -s * PI / 2), 0.075); }
  // Everybody else went this way.
  const mud = make(); { const T = sole(); for (let k = 0; k < 17; k++) { const x0 = (k - 8) * 0.145 + (r() - 0.5) * 0.1; let e = r() < 0.5 ? 1 : -1; for (let u = 2.2 + r() * 2; u < LEN + 0.3; u += 1.45 + r() * 0.35, e = -e) { const u2 = clamp((u - 26) / 9, 0, 1); const x = x0 * (1 - 0.16 * u2) + e * 0.09; const P = spot(x, 0.006, -u, (r() - 0.5) * 0.16); const [w, l] = [0.052, 0.13]; const y = 0; mud.quad(T, P(-w, y, l), P(w, y, l), P(w, y, -l), P(-w, y, -l), { uv: e > 0 ? [0, 0, 1, 1] : [1, 0, 0, 1], sh: 0.55 + 0.4 * r() }); } } }
  const prints = G.mesh(mud, { decal: true, on: false }); const all = [...leaves]; let S = null; let [k, state, t, d0, broke, bang, said, roll] = [1, 0, 0, 0, 0, 0, 0, null]; const put0 = () => { slab.m = mat4.at(-(2 * W + 0.14) * k, 0, N - 0.12); out.on = k > 0.004; sun.i = 5 * ease(k * 1.4) * k ** 0.35; sun.x = W * (1 - k) * 0.9; };
  // All of them come up behind her in the dark, and they go past on both sides of her, and nobody touches her.
  const field = (E) => { for (let i = 0; i < 46; i++) { const at = 0.15 + i * 0.048 + Math.random() * 0.05; const u = (at - 1.25) / 1.15; const v = 0.62 * Math.exp(-(u * u) * 1.9); snd.play(i % 3 ? 'hoof' : 'tile', { v: v * (0.7 + 0.5 * Math.random()), rate: 0.92 + Math.random() * 0.3, at, pan: (i % 2 ? 1 : -1) * clamp(1 - Math.abs(u) * 0.8, 0.12, 1), far: Math.abs(u) > 0.75 ? 700 : false }); } snd.play('curtain', { v: 0.3, at: 1.0, rate: 1.5, take: 2, pan: -0.8 }); snd.play('curtain', { v: 0.3, at: 1.3, rate: 1.4, take: 1, pan: 0.8 }); };
  const shut = (v = 0.8) => { k = 0; roll?.(0.12); roll = null; put0(); snd.play('thump', { v, rate: 0.8 }); snd.play('clunk', { v: v * 0.6, rate: 0.9, at: 0.05 }); };
  S = piece(o, { items: [G.mesh(m), slab, out, A, B, ...leaves, prints], walls, ports, lights, env: { ...AIR, amb: 0.02 }, len: LEN, loud: (E) => (E.cur === S && k > 0 ? 0.55 + 0.9 * clamp(-E.cam.z / LEN, 0, 1) * k : 0.3), open: (E) => (E.cur === S ? k * clamp(0.25 - E.cam.z / LEN * 0.7, 0, 1) : 0),
    way: () => [[0, -6], [0, -u0 + 0.3], [f * 0.5, -u0], [f * (TW + 0.9), -u0]],
    fresh() { const been = !!o.been; k = been ? 0 : 1; state = been ? 3 : 0; t = d0 = bang = 0; said = been ? 1 : 0; broke = 0; roll = null; prints.on = !!o.ran; A.on = true; B.on = false; put0(); },
    leave() { if (state && state < 3) { state = 3; shut(0.5); } }, gone() { roll?.(0.1); roll = null; },
    // The painted things in here go dark with the lamps.
    live(E) { const v = E.mood.lamp; A.on = v > 0.55; B.on = !A.on; for (const l of all) { l.tint = [v, v, v]; l.hand.tint = [v, v, v]; } },
    step(E, dt) {
      const R = E.rule; const u = -E.cam.z; t += dt; const A0 = E.sounds;
      if (state === 0 && u > 3.4 && R && !R.busy) { state = 1; t = 0; broke = R.broke; o.been = true; R.give('run', { secs: 60, until: () => k <= 0, broken: () => { if (!gentle()) { prints.on = o.ran = true; } } }); if (A0) { A0.call = E.t + 80; A0.next = E.t + 70; A0.horn = snd.play('fanfare', { v: 0.42, far: 900, at: 0.4 }); } }
      if (state === 1 && t > 1.7) { state = 2; d0 = Math.max(6, LEN - 1.5 - u); t = 0; if (A0) { A0.at = E.t; A0.swell = snd.play('swell', { v: 0.5, far: 900 }); } roll = snd.play('cart', { v: 0.34, rate: 0.62, far: 1400 }); }
      // It's slow, and she could still make it. When she's nearly there it's shut.
      if (state === 2) { k = Math.min(k - dt * (bang ? 0.7 : 1 / 26), clamp((LEN - 1.7 - u) / d0, 0, 1) ** 0.8); if (k <= 0.012) { state = 3; t = 0; shut(); } else put0(); if (k < 0.5) E.album?.want('hurry'); }
      if (R && R.broke > broke && !bang) { bang = 1; if (state < 3 && !gentle()) { state = 3; t = -3.4; shut(0.55); field(E); } if (A0) { A0.hush = E.t + 13; A0.swell?.(0.08); A0.horn?.(0.08); } }
      if (state === 3 && !said && t > 1.6 && !R?.busy) { said = 1; o.said?.(E); }
    } }); return S;
}
