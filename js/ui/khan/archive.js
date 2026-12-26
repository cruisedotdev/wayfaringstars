// The archive (Agnes Khan's horror; docs/khan/HORROR16.md): race day, behind the room where they develop the photos. It's open once, and she doesn't have to go in.
//
//   files(G, o)      the bit of corridor behind that room. The way on's a door in the side wall, and straight ahead there's one that's standing open, and there's light in it.
//                    next.room: what's in there. o.been: she's gone on from here already, and it's shut
//   archive(G, o)    drawers for index cards, from the floor up, along an aisle that's as wide as a corridor. For the first five meters there's a ceiling. After that there isn't one, and
//                    the drawers go up on both sides until the light stops, and they go on ahead of her and off to both sides until it stops there, too.
//                    One of them's pulled out, a long way in, and there are photos in it. E.album: where they come from
//   album(E)         the photos. They're taken while she's walking, from about two and a half meters behind her, at places where she really was a moment ago, and there's one every so often:
//                    A.want(what) as soon as there's something to take one of, A.step(dt, n) in every frame, A.pics → [{ what, name }], and A.now() takes the last one
//
// Nothing in the archive's got a lamp of its own on it: the light's painted on (bake, stands.js). What it doesn't get to isn't there, except for one black box for each block of
// drawers, so that nobody sees through them. That's why it can be as big as it is.
import { mat4 } from './gl.js';
import { textures, mesh } from './places.js';
import { at as spot, cord } from './models.js';
import { block as solid } from './shape.js';
import { cast, on, screw } from './gear.js';
import { DW, DH } from './halls.js';
import { W as PW, H as PH } from './picture.js';
import { door, lampsOf, bake, make, AIR, rnd, block, hazy, grid, wall, across, frame, lining, ends, strip, caged, piece, mat, materials, shutDoor, carton, TW, TH } from './stands.js';
import { snd } from './snd.js';
import { clamp, bearing, dist } from './view.js';

const PI = Math.PI; const fr = (x) => x - Math.floor(x); const dice = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 974711) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

// ───────────────────────── the corridor behind the photo room ─────────────────────────
export function files(G, o = {}) {
  materials(); const { flip = false, seed = 1, skin = 'raw' } = o; const N = -7.2; const f = flip ? -1 : 1; const u0 = 3.7; const m = make(); const L = lampsOf(0.04); const r = rnd(seed + 700);
  const E0 = ends(G, m, N, -TW, TW, TH, { mouth: 'door', end: 'none', skin }); const { ports } = E0; const ry = -f * PI / 2; const items = [...E0.leaves];
  for (const s of [-1, 1]) wall(m, (u, h) => [s * TW, h, -u], [0, -N], TH, [-s, 0, 0], { skin, holes: s === f ? [[u0 - DW / 2, u0 + DW / 2, 0, DH]] : [] }); across(m, N, -TW, TW, TH, 1, { skin, holes: [[-DW / 2, DW / 2, 0, DH]] }); frame(m, 0, 0, N, 0); lining(m, 0, 0, N - 0.075, N + 0.012);
  grid(m, 'screed', (u, v) => [v, 0, -u], [0, -N], [-TW, TW], [0, 1, 0], { sh: 0.85 }); grid(m, 'concrete', (u, v) => [v, TH, -u], [0, -N], [-TW, TW], [0, -1, 0], { sh: 0.7 }); mat(m, 0, -0.62); frame(m, f * TW, 0, -u0, ry);
  caged(m, L, -f * TW, 2.16, -1.9, f * PI / 2, { i: 1.9, k: 0.24 }); L.push({ x: 0, y: 1.9, z: N - 0.5, i: 0.9, k: 0.4, ghost: true }); shutDoor(m, -f * TW, -4.3, f * PI / 2); for (const [a, y, w, h, d] of [[0.33, 0, 0.5, 0.34, 0.42], [0.31, 0.34, 0.46, 0.3, 0.4], [0.3, 0.64, 0.4, 0.26, 0.34]]) carton(m, f * (TW - a), y, N + 0.36, w, h, d, { ry: (r() - 0.5) * 0.16 });
  ports.out = { x: f * TW, z: -u0, ry, w: DW, h: DH, door: { k: 0, open: false } }; items.push(door(G, ports.out, { x: f * TW, z: -u0, ry })); ports.room = { x: 0, z: N, ry: 0, w: DW, h: DH };
  // It's open all the way, back against the wall. Once she's gone on from here it's shut, and there's nothing behind it any more.
  const leaf = door(G, {}, { x: 0, z: N, ry: 0 }); items.push(leaf, G.mesh(bake(m, L))); const room = o.room; let S = null; const set = (open) => { leaf.place(open ? -1.86 : 0); if (S) S.next.room = open ? room : null; };
  S = piece(o, { items, ports, lights: hazy(L), walls: [...E0.walls, block(-f * TW, -f * (TW + 0.3), 0.05, N), block(f * TW, f * (TW + 0.3), 0.05, -u0 + DW / 2 + 0.02), block(f * TW, f * (TW + 0.3), -u0 - DW / 2 - 0.02, N), block(-TW - 0.1, -DW / 2 - 0.02, N - 0.1, N + 0.05), block(DW / 2 + 0.02, TW + 0.1, N - 0.1, N + 0.05), block(f * TW, f * (TW - 0.6), N, N + 0.6)],
    next: { room }, loud: 0.3, way: () => (o.see ? [[0, N + 0.6], [0, N - 0.8]] : [[0, -u0], [f * (TW + 0.9), -u0]]), fresh() { set(!o.been); }, leave(E, p) { if (p === 'out') { o.been = true; set(false); E.seal(S, 'room'); } } });
  return S;
}

// ───────────────────────── what it's made out of ─────────────────────────
// Drawers, 8 across by 8 up to each of these: a front with an edge around it, a card in a brass holder, and a pull.
const D = [0.16, 0.13]; const COLS = 8; const ROWS = 8;
function paint() {
  materials(); const scale = mesh().scale; if (scale.cards) return; const N = 512; const data = new Uint8Array(N * N); const wood = textures('wood');
  const grain = (x, y) => (wood.data ? wood.data[(Math.floor(y) % wood.size) * wood.size + (Math.floor(x) % wood.size)] / 255 : 0.3);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const [u, v] = [x / N * COLS, y / N * ROWS]; const [i, j] = [Math.floor(u), Math.floor(v)]; const [a, b] = [fr(u), fr(v)]; const e = Math.min(a * D[0], (1 - a) * D[0], b * D[1], (1 - b) * D[1]); const k = dice(i, j, 3);
    let c = (0.34 + 0.55 * (grain(x * 0.5 + i * 37, y * 0.9 + j * 91) - 0.28)) * (0.82 + 0.4 * k); if (e < 0.0045) c = 0.03; else if (e < 0.0085) c *= b > 0.5 ? 1.5 : 0.62;
    const [p, q] = [(a - 0.5) * D[0], (b - 0.5) * D[1]]; const [h, g] = [Math.abs(p), Math.abs(q - 0.02)]; if (h < 0.034 && g < 0.0165) { c = 0.62; if (h < 0.029 && g < 0.0115) c = 0.86 - (dice(x >> 2, j, i) > 0.45 && Math.abs(fr((q - 0.02) * 150) - 0.5) < 0.22 && h < 0.022 ? 0.45 : 0); }
    const t = Math.hypot(p, (q + 0.026) * 1.25); if (t < 0.0125) c = t < 0.0045 ? 0.95 : 0.66 - 22 * (p * 0.5 + (q + 0.026) * -0.9); if (t >= 0.0125 && t < 0.02 && q < -0.026) c *= 0.45; data[y * N + x] = Math.round(clamp(c, 0, 1) * 255);
  }
  Object.assign(textures('cards'), { size: N, data, mode: 0, gain: 1, bump: 0, skin: [0.012, 0.2, 0.4] }); scale.cards = 1;
}
// A steel gate that folds up, pulled shut. It's in the middle of P, w wide and h high.
const folding = (m, P, w, h) => { const n = Math.max(3, Math.round(w / 0.24)); for (const y of [0.05, h]) solid(m, 'iron', P, w, 0.035, 0.03, { b: y, r: 0.004, sh: 2 }); for (let i = 0; i <= n; i++) solid(m, 'iron', P, 0.02, h, 0.012, { a: -w / 2 + w * i / n, b: h / 2 + 0.02, r: 0.002, sh: 2.4, skip: 'tb' }); for (let i = 0; i < n; i++) for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const [x, y] = [-w / 2 + w * (i + 0.5) / n, 0.05 + (h - 0.05) * (j + 0.5) / 4]; const l = Math.hypot(w / n, (h - 0.05) / 4); const Q = on(P, x, y, 0.012 * s, 0, 0, s * Math.atan2((h - 0.05) / 4, w / n)); m.quad('iron', Q(-l / 2, -0.007, 0), Q(l / 2, -0.007, 0), Q(l / 2, 0.007, 0), Q(-l / 2, 0.007, 0), { sh: 2 }); } };

// ───────────────────────── the archive ─────────────────────────
const PIT = 7.4; const LONG = 8.2; const STEP = 10.4; // how far apart the aisles are, how long a block of drawers is, and how far it is from one to the next
export function archive(G, o = {}) {
  paint(); const { flip = false, seed = 1 } = o; const f = flip ? -1 : 1; const X = (x) => f * x; const r = rnd(seed + 710); const LOW = 2.6; const DEEP = 5; const m = make(); const L = lampsOf(0); const W = TW; const zd = -15.1; const END = -19.4;
  const lamp = (x, y, z, i, k, l = y > 6 ? 1.4 : 0.9) => { L.push({ x, y, z, i, k }); if (y > 60) return; m.tube('dark', x, y + 0.13 + l / 2, z, 0.006, l, { seg: 4, sh: 4, cap: false }); cast(m, 'archive lamp', spot(x, y, z), (q, Q) => { q.loft('enamel', [[0.13, 0.03], [0.1, 0.05], [0.055, 0.13], [0.05, 0.135]].map(([b, w]) => Array.from({ length: 10 }, (_, i) => Q(w * Math.cos(i / 10 * 2 * PI), b, w * Math.sin(i / 10 * 2 * PI)))), { sh: 1.1 }); }); m.tube('glow', x, y + 0.045, z, 0.036, 0.07, { seg: 8, r2: 0.02, sh: 1 }); };
  // Where there's light. The first ones are the ones that she'd need, and then there's one every so often, further on and further up than anybody could have a use for it.
  strip(m, L, 0, LOW, -2.2, { i: 1.25, k: 0.42 }); lamp(X(0.95), 2.35, zd + 0.05, 1.9, 0.42, 16); lamp(0, 3.6, -9.3, 0.8, 0.3, 22); for (const [x, y, z, i, k] of [[0.3, 4.2, -29.8, 1.6, 0.12], [-0.4, 6.4, -50.6, 2.2, 0.08], [0, 9, -81, 3, 0.05], [0.35, 10.6, -13.2, 1.3, 0.13], [-0.4, 19.2, -16.6, 1.7, 0.09], [0.3, 30.5, -25, 2.6, 0.06], [-0.6, 44, -34, 4.4, 0.035], [PIT, 3.4, -9.3, 1.1, 0.2], [-PIT * 2, 4.4, -9.4, 1.5, 0.14], [PIT * 3 + 0.4, 5.6, -9.2, 2.2, 0.09], [-PIT * 4, 7.6, -9.4, 3, 0.05], [-PIT, 12.5, -9.6, 1.6, 0.12], [PIT * 2, 17, -30, 2.4, 0.07]]) lamp(X(x), y, z, i, k);
  // The drawers: blocks of them, 4 meters by 8, and there isn't any top to them. Only what has some light on it gets made (skip), and the rest is one black box.
  const lum = (x, y, z, a, b, c) => { let s = 0; for (const l of L) { const [p, q, w] = [l.x - x, l.y - y, l.z - z]; const d2 = p * p + q * q + w * w; if (d2 > 400) continue; const t = (a * p + b * q + c * w) / Math.sqrt(d2 + 1e-6); s += l.i * (Math.max(0, t) * 0.85 + 0.15) / (1 + l.k * d2); } return s; };
  const face = (P, [u0, u1], top, n, du, fine = 0, from = 0) => { for (let v0 = from; v0 < top;) { const H = v0 < fine ? 1.04 : 2.08; const v1 = v0 + H; const a = Math.max(1, Math.round((u1 - u0) / (H - 0.02))); const y0 = v0; v0 = v1; for (let i = 0; i < a; i++) { const c = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([p, q]) => { const [u, v] = [u0 + (u1 - u0) * (i + p) / a, q ? v1 : y0]; const w = P(u, v); return [u, v, w, lum(...w, ...n)]; }); if (Math.max(...c.map((q) => q[3])) < 0.026) continue; const low = (v) => (v < 0.02 ? 0.55 : 1); const t = c.map(([u, v]) => [(u + du) / (D[0] * COLS), v / (D[1] * ROWS)]); const s = c.map((q) => low(q[1]) * 1.05); m.tri('cards', c[0][2], c[1][2], c[2][2], t[0], t[1], t[2], [s[0], s[1], s[2]], n); m.tri('cards', c[0][2], c[2][2], c[3][2], t[0], t[2], t[3], [s[0], s[2], s[3]], n); } } };
  const dark = make(); const TOP = 62; const hide = (x0, x1, z0, z1, y0 = 0) => { const [a, b, c, d] = [Math.min(x0, x1) + 0.02, Math.max(x0, x1) - 0.02, Math.max(z0, z1) - 0.02, Math.min(z0, z1) + 0.02]; for (const [p, q] of [[[a, c], [b, c]], [[b, c], [b, d]], [[b, d], [a, d]], [[a, d], [a, c]]]) dark.quad('black', [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], TOP, q[1]], [p[0], TOP, p[1]]); };
  for (let c = -5; c <= 4; c++) { const x0 = c * PIT + W; const x1 = x0 + PIT - 2 * W; for (let j = 0; j < 9; j++) { const z0 = -j * STEP; const z1 = z0 - LONG; if (Math.abs(c + 0.5) > 3 && j > 3) continue; hide(x0, x1, z0, z1); const main = c === 0 || c === -1; const top = main ? 52 : 22; const fine = main && j < 3 ? 14 : 0; face((u, v) => [x0, v, -u], [-z0, -z1], top, [-1, 0, 0], j * 0.32, c === 0 ? fine : 0); face((u, v) => [x1, v, -u], [-z0, -z1], top, [1, 0, 0], j * 0.48, c === -1 ? fine : 0); face((u, v) => [u, v, z1], [x0, x1], top, [0, 0, -1], 0.16); if (j) face((u, v) => [u, v, z0], [x0, x1], top, [0, 0, 1], 0.32); } }
  // The wall that she came in through, up over the ceiling, and it's more of the same. The ceiling's only a floor for somebody else.
  const E0 = { ports: { in: { x: 0, z: 0, ry: PI, w: DW, h: DH } } }; across(m, -0.06, -W, W, LOW, -1, { skin: 'raw', holes: [[-DW / 2, DW / 2, 0, DH]] }); frame(m, 0, 0, -0.06, PI); face((u, v) => [u, v, -0.06], [-W, W], 40, [0, 0, -1], 0, 0, LOW); grid(m, 'steel', (u, v) => [v, LOW, -u], [0.06, DEEP], [-W, W], [0, -1, 0], { sh: 0.55 }); m.box('iron', 0, LOW + 0.06, -DEEP - 0.02, 2 * W, 0.16, 0.05, { sh: 2, faces: 'nb' }); grid(m, 'steel', (u, v) => [v, LOW + 0.12, -u], [0.06, DEEP], [-W, W], [0, 1, 0], { sh: 0.4 });
  // Rails, and floors to stand on every seven meters, with somebody's ladder on one of them.
  const rail = (P, l) => { for (const [y, q] of [[1.0, 0.02], [0.55, 0.013]]) cord(m, 'iron', [P(0, y, 0), P(l / 2, y, 0), P(l, y, 0)], q, { sh: 2.4, n: 5 }); for (let i = 0; i <= Math.round(l / 1.6); i++) { const p = P(l * i / Math.round(l / 1.6), 0.5, 0); m.tube('iron', ...p, 0.014, 1.0, { seg: 5, sh: 2.2, cap: false }); } }; rail(spot(-W, LOW + 0.14, -DEEP), 2 * W);
  for (const y of [7.02, 13.52, 20.02, 27.04]) for (const s of [-1, 1]) for (let j = 0; j < 5; j++) { const [z0, z1] = [-j * STEP - 0.01, -j * STEP - LONG]; if (lum(s * (W - 0.3), y, (z0 + z1) / 2, 0, 1, 0) < 0.012) continue; m.box('iron', s * (W - 0.3), y - 0.03, (z0 + z1) / 2, 0.6, 0.06, LONG, { sh: 0.7, faces: 'nsewtb' }); for (let i = 0; i < 5; i++) m.box('iron', s * (W - 0.3), y - 0.09, z0 - 0.4 - i * 1.85, 0.6, 0.07, 0.03, { sh: 0.9, faces: 'nswe' }); rail(spot(s * (W - 0.58), y, z0, PI / 2), LONG); }
  const climb = (x, z, y0, y1, s) => { for (const e of [-0.19, 0.19]) solid(m, 'iron', spot(x, 0, z), 0.03, y1 - y0 + 0.9, 0.045, { b: (y0 + y1 + 0.9) / 2, c: e, r: 0.005, sh: 2, skip: 'tb' }); for (let y = y0 + 0.28; y < y1 + 0.6; y += 0.29) m.tube('iron', x, y, z, 0.011, 0.38, { axis: 'z', seg: 6, sh: 2.4, cap: false }); }; climb(X(-(W - 0.36)), -12.6, 0, 7.02); climb(X(W - 0.36), -7.1, 7.02, 13.52);
  // It's as far as she can go. A gate's been pulled across, and it goes on behind it the way that it does in front of it.
  for (const s of [-1, 1]) folding(m, spot(s * (W - 0.02), 0, -(LONG + (STEP - LONG) / 2), s * PI / 2), STEP - LONG, 2.24); folding(m, spot(0, 0, END), 2 * W, 2.24); grid(m, 'vinyl', (u, v) => [v, 0, -u], [0, 92], [-W, W], [0, 1, 0], { step: 1.1, sh: (u, v) => 0.75 * (1 - 0.35 * Math.exp(-(W - Math.abs(v)) / 0.16)) }); for (let j = 0; j < 4; j++) for (const s of [-1, 1]) grid(m, 'vinyl', (u, v) => [s * v, 0, -u], [j * STEP + LONG, (j + 1) * STEP], [W, 34], [0, 1, 0], { step: 1.4, sh: 0.6 });
  // The one that's pulled out. You can see that there's somebody's lamp on over it from the door.
  const y0 = 8 * D[1]; const zc = -Math.round((-zd - STEP) / D[0]) * D[0] - STEP + D[0] / 2; const P = spot(X(W), y0, zc, -f * PI / 2); const [w, h, l] = [D[0], D[1], 0.6]; m.quad('black', P(-w / 2 + 0.004, 0.004, 0.003), P(w / 2 - 0.004, 0.004, 0.003), P(w / 2 - 0.004, h - 0.004, 0.003), P(-w / 2 + 0.004, h - 0.004, 0.003));
  for (const s of [-1, 1]) solid(m, 'wood', P, 0.009, h - 0.035, l, { a: s * (w / 2 - 0.007), b: (h - 0.035) / 2 + 0.006, c: l / 2, r: 0.002, sh: 1.5 }); solid(m, 'wood', P, w - 0.018, 0.007, l, { b: 0.008, c: l / 2, r: 0.001, sh: 1.1, skip: 'b' }); solid(m, 'wood', P, w - 0.005, h - 0.004, 0.018, { b: h / 2, c: l + 0.006, r: 0.004, sh: 1.35 }); solid(m, 'brass', P, 0.07, 0.034, 0.003, { b: h / 2 + 0.02, c: l + 0.0165, r: 0.001, sh: 1.6 }); m.quad('white', P(-0.029, h / 2 + 0.008, l + 0.0185), P(0.029, h / 2 + 0.008, l + 0.0185), P(0.029, h / 2 + 0.032, l + 0.0185), P(-0.029, h / 2 + 0.032, l + 0.0185), { sh: 1.2 }); for (const e of [-0.031, 0.031]) screw(m, P, e, h / 2 + 0.02, l + 0.018, 0.0024, 2); solid(m, 'brass', P, 0.03, 0.012, 0.016, { b: h / 2 - 0.026, c: l + 0.022, r: 0.005, sh: 2 });
  for (let i = 0; i < 34; i++) { const lean = 0.1 + 0.05 * dice(i, 1, 5) + (i > 25 ? 0.12 : 0); const q = on(P, (dice(i, 2, 5) - 0.5) * 0.008, 0.012, 0.03 + i * 0.0158, 0, -lean); const [a, b] = [0.066, 0.088 + 0.004 * dice(i, 3, 5)]; m.quad('white', q(-a, 0, 0), q(a, 0, 0), q(a, b, 0), q(-a, b, 0), { sh: 0.75 + 0.5 * dice(i, 4, 5) }); m.quad('white', q(-a, b, 0), q(a, b, 0), q(a, b, -0.0012), q(-a, b, -0.0012), { sh: 1.7 }); }
  const items = [G.mesh(bake(m, L)), G.mesh(dark)]; let S = null; let i = -1; let n = 0; const close = (E) => { if (i < 0) return; i = -1; E.carry(null); E.offer(null); snd.play('book', { v: 0.18, rate: 1.7 }); }; const [dx, dz] = [X(W - 0.42), zc];
  const show = (E, k) => { const { pics } = E.album; if (k === 0) E.album.now(); i = k; const p = k < pics.length ? pics[k].name : 'took:now'; const c = mesh(); c.quad(p, [-0.16, -0.12, 0], [0.16, -0.12, 0], [0.16, 0.12, 0], [-0.16, 0.12, 0], { uv: [0, 0, 1, 1] }); const it = G.mesh(c); cards.push(it); E.carry([it], { at: [0, -0.012, -0.34], k: 1 }); snd.play('book', { v: 0.24, rate: 1.5 + 0.1 * (k % 3) }); offer(E); }; const cards = [];
  const offer = (E) => { if (i < 0) E.offer('TAKE ONE OUT', () => show(E, 0)); else if (i < E.album.pics.length) E.offer('THE NEXT ONE', () => show(E, i + 1), 'PUT IT BACK', () => close(E)); else E.offer('PUT IT BACK', () => close(E)); };
  const walls = [block(-W, -DW / 2 - 0.02, -0.1, 0.04), block(DW / 2 + 0.02, W, -0.1, 0.04), block(-W - 0.3, -W, 0.05, END - 0.3), block(W, W + 0.3, 0.05, END - 0.3), block(-W, W, END - 0.2, END + 0.05), block(X(W), X(W - l - 0.03), zc - w / 2, zc + w / 2), block(X(-W), X(-W + 0.42), -12.35, -12.85)];
  S = piece(o, { items, walls, ports: E0.ports, lights: hazy(L.filter((q) => q.i < 2), 26), env: { ...AIR, fogK: 0.008 }, sound: 'floor', loud: 0.06, way: () => [[0, -9], [X(0.35), zc]], back: () => [[0, -9], [0, 0.8]], drawer: { x: dx, z: dz, at: P(0, h / 2, l * 0.7) }, fresh() { i = -1; }, leave(E) { if (i >= 0) { i = -1; E.carry(null); } E.offer(null); for (const c of cards.splice(0)) G.free(c); }, gone() {},
    step(E) { E.scene.env.sky = false; const near = E.album && dist(E.cam, dx, dz) < (i < 0 ? 1.25 : 1.9) && (i >= 0 || Math.abs(bearing(E.cam, dx, dz)) < 1); if (near) { n = 1; offer(E); } else { if (i >= 0) close(E); if (n) E.offer(null); n = 0; } } }); return S;
}

// ───────────────────────── the photos ─────────────────────────
// What the renderer sees from there, in a square that the graphics card can keep. The light on it's turned back into what it was before it was turned into dots, because that's going to happen to it again.
// Developing one of them takes a few frames, so that none of them gets long: it does a quarter of it every time it's asked.
function* print(name, lum) {
  // The darkest bit of it is black and the brightest is white, or as close to it as it gets without any grain.
  const im = new ImageData(PW, PH); const d = im.data; const N = PW * PH; const many = new Int32Array(64); const flat = (v) => -Math.log(1 - Math.min(0.96, v)) / 3; for (let i = 0; i < N; i += 3) many[Math.min(63, Math.floor(flat(lum[i]) * 64))] += 1; let [lo, hi, a, b] = [0, 63, 0, 0]; while (lo < 60 && (a += many[lo]) < N / 3 * 0.02) lo += 1; while (hi > 0 && (b += many[hi]) < N / 3 * 0.02) hi -= 1; lo /= 64; hi = Math.max(lo + 0.2, (hi + 1) / 64); yield;
  for (let i = 0; i < N; i++) { const v = (0.04 + 0.88 * clamp((flat(lum[i]) - lo) / (hi - lo), 0, 1) ** 1.15) * 255; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; if (i % (N >> 2) === (N >> 2) - 1) yield; }
  const pic = document.createElement('canvas'); pic.width = PW; pic.height = PH; pic.getContext('2d').putImageData(im, 0, 0); yield;
  const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#8c8c8c'; q.fillRect(0, 0, 256, 256); q.drawImage(pic, 11, 14, 234, 228); Object.assign(textures(name), { canvas: c, once: true, gain: 1, bump: 0, mode: 1 });
}
const MOST = 6; const GAP = 9; // how many there are, and the fewest seconds from one to the next
export function album(E) {
  const trail = []; let cur = null; let last = -99; let walked = 0; let since = 0; let todo = null; let raw = null; const had = {}; const A = { pics: [], ms: [] };
  // From a place that she's been at, toward where she is now. to: or toward that
  const from = (p, to = null, fov = 1.02, up = 1.62) => { const { cam, scene, G } = E; const was = { x: cam.x, y: cam.y, z: cam.z, yaw: cam.yaw, pitch: cam.pitch, roll: cam.roll, fov: cam.fov }; const [dx, dz] = to ? [to[0] - p[0], to[2] - p[1]] : [cam.x - p[0], cam.z - p[1]]; const y = p[2] + up; const d = Math.hypot(dx, dz) || 1;
    Object.assign(cam, { x: p[0], y, z: p[1], yaw: Math.atan2(dx, -dz), pitch: to ? Math.atan2(to[1] - y, d) : Math.atan2(was.y - 0.32 - y, d + 1.4), roll: 0, fov }); E.t += 1e-5; E.look(); let lum = null; try { lum = G.shot({ ...scene, cam: { ...cam } }, PW, PH, { flash: 0 }); } finally { Object.assign(cam, was); E.t += 1e-5; E.look(); } return lum; };
  const back = (far) => { const { cam } = E; for (let i = trail.length - 1; i >= 0; i--) { const d = Math.hypot(trail[i][0] - cam.x, trail[i][1] - cam.z); if (d >= far) return trail[i]; } return null; };
  A.want = (what) => { if (!todo && !had[what] && E.t - last > GAP && A.pics.length < MOST && !raw) todo = what; };
  A.step = (dt, n) => {
    const { cam } = E; if (E.cur !== cur) { cur = E.cur; trail.length = 0; } const p = trail[trail.length - 1]; const d = p ? Math.hypot(cam.x - p[0], cam.z - p[1]) : 9; if (d > 0.2) { trail.push([cam.x, cam.z, E.cur.ground?.(cam.x, cam.z) || 0]); if (trail.length > 60) trail.shift(); walked += Math.min(d, 0.4); }
    // It's taken in one frame, and it's developed in the next ones.
    if (raw) { const t = performance.now(); raw.job ||= print(`took:${A.pics.length}`, raw.lum); if (raw.job.next().done) { A.pics.push({ what: raw.what, name: `took:${A.pics.length}` }); raw = null; } A.ms.push(+(performance.now() - t).toFixed(1)); return; }
    // A door that's just opening in front of her will always do, if there's been nothing else for a while.
    const D2 = E.cur.ports.out?.door; const doors = A.pics.filter((q) => q.what.startsWith('door')).length; if (n && n.p > 2 && D2?.open && D2.k > 0.3 && D2.k < 0.95 && walked - since > 30 && (!doors || (doors < 2 && had.hurry && A.pics.length < 4))) A.want(`door${n.id}`);
    if (!todo || E.held || E.slow) return; const q = back(2.5) || back(1.9); if (!q) { if (E.t - last > GAP + 4) todo = null; return; } const t = performance.now(); raw = { what: todo, lum: from(q) }; E.G.busy = performance.now(); had[todo] = 1; todo = null; last = E.t; since = walked; A.ms.push(+(performance.now() - t).toFixed(1));
  };
  // She's got the drawer open, and it's from right behind where she's standing.
  A.now = () => { const { cam } = E; const q = [cam.x - Math.sin(cam.yaw) * 1.9, cam.z + Math.cos(cam.yaw) * 1.9]; const x = clamp(q[0], -TW + 0.35, TW - 0.35); const z = q[1]; const p = [x, Math.abs(q[0] - x) > 0.2 ? z + (z > cam.z ? 1 : -1) * Math.min(1.2, Math.abs(q[0] - x)) : z, 0]; for (const _ of print('took:now', from(p, E.cur.drawer?.at, 0.56, 1.98))); };
  return A;
}
