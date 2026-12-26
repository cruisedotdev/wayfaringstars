// What the fire drill is made of (Agnes Khan's horror; docs/khan/HORROR17.md): the signs, the doors with a bar across them, the bells, the plans on the walls, and the paint on the ground where everybody has to stand.
//
//   signs(G)                 → sign({ x, y, z, ry, man, to, back }) → { items, lamp }     man: 0 to 5 (MEN), and 5's only the door. to: 'l' | 'r' | 'on' | 'down'
//   pair(G, port, at)        two steel doors with a bar on each. They're one item, for maze.js
//   gong(m, P)               a bell on a wall            plan(m, P, k)            where you are, and the way out
//   plane(m, mat, P, u, v, n, o)     a floor that's cut up for the light, with its picture put wherever uv says
import { textures, mesh } from '../places.js';
import { mat4 } from '../gl.js';
import { make, bake, once, EVEN, SKIN } from '../stands.js';
import { at as spot } from '../models.js';
import { block, turned, tubeOf } from '../shape.js';
import { fireDoor } from '../gear.js';
import { join } from '../maze.js';

export const GREEN = [0.22, 1, 0.42]; const TAU = Math.PI * 2; const fr = (x) => x - Math.floor(x);
export const dicer = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const h2 = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 974711) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
let F = null; const nz = (u, v) => { F ||= textures('fog'); const n = F.size; const [x, y] = [fr(u) * n, fr(v) * n]; const [i, j] = [Math.floor(x), Math.floor(y)]; const [a, b] = [x - i, y - j]; const q = (p, k) => F.data[((k % n) * n) + (p % n)] / 255; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
const draw = (w, hh, f) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; f(c.getContext('2d'), w, hh); return c; };

// ───────────────────────── the man on the signs ─────────────────────────
// Everything's in parts of the sign's height, from the top left corner of the door. He's one thick line for each arm and leg, and a round head.
// [head, neck, hips, [elbow, hand] ×2, [knee, foot] ×2]. He's going to the right.
const MEN = [
  { head: [0.36, 0.2], neck: [0.31, 0.335], hips: [0.2, 0.56], arms: [[[0.45, 0.43], [0.56, 0.36]], [[0.15, 0.36], [0.07, 0.47]]], legs: [[[0.39, 0.63], [0.36, 0.82], [0.43, 0.84]], [[0.12, 0.72], [-0.07, 0.73], [-0.09, 0.67]]] },
  { head: [0.27, 0.185], neck: [0.25, 0.32], hips: [0.24, 0.57], arms: [[[0.33, 0.44], [0.4, 0.53]], [[0.17, 0.44], [0.13, 0.56]]], legs: [[[0.32, 0.7], [0.35, 0.88], [0.41, 0.88]], [[0.2, 0.72], [0.1, 0.87], [0.15, 0.89]]] },
  { head: [0.245, 0.185], neck: [0.235, 0.32], hips: [0.235, 0.58], arms: [[[0.25, 0.46], [0.27, 0.59]]], legs: [[[0.24, 0.73], [0.235, 0.89], [0.3, 0.89]]] },
  { head: [0.24, 0.185], neck: [0.24, 0.33], hips: [0.24, 0.58], wide: 0.055, arms: [[[0.125, 0.46], [0.12, 0.6]], [[0.355, 0.46], [0.36, 0.6]]], legs: [[[0.19, 0.74], [0.185, 0.9]], [[0.29, 0.74], [0.295, 0.9]]] },
  { head: [0.17, 0.5], neck: [0.12, 0.615], hips: [0.09, 0.85], arms: [[[0.21, 0.72], [0.31, 0.7]]], legs: [[[0.3, 0.68], [0.36, 0.885], [0.42, 0.885]]] },
];
const DOOR = [0.0, 0.07, 0.48, 0.86]; // x, y, how wide and how high it is
function him(g, k, H, x0, flip) {
  if (!MEN[k]) return; const M = MEN[k]; const X = (p) => [x0 + (flip ? DOOR[2] - p[0] : p[0]) * H, p[1] * H]; g.lineCap = g.lineJoin = 'round'; const line = (pts, w) => { g.lineWidth = w * H; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...X(p)) : g.moveTo(...X(p)))); g.stroke(); };
  g.beginPath(); g.arc(...X(M.head), 0.083 * H, 0, TAU); g.fill(); if (M.wide) { line([[M.neck[0] - M.wide, M.neck[1] + 0.02], [M.hips[0] - M.wide * 0.6, M.hips[1]], [M.hips[0] + M.wide * 0.6, M.hips[1]], [M.neck[0] + M.wide, M.neck[1] + 0.02], [M.neck[0] - M.wide, M.neck[1] + 0.02]], 0.11); line([M.neck, M.hips], 0.12); } else line([M.neck, M.hips], 0.145);
  for (const a of M.arms) line([M.neck, ...a], 0.07); for (const l of M.legs) line([M.hips, ...l], 0.088);
}
// Two pictures for each: what's green, and what's white. The door's white, and he's what's left out of both of them.
export const SIGN = [1.36, 0.56]; const [CWD, CHT] = [512, 256];
function faces(k, to) {
  const names = [`dk-green-${k}-${to}`, `dk-white-${k}-${to}`]; if (textures(names[0]).own) return names; const flip = to === 'l'; const asp = SIGN[0] / SIGN[1]; const H = CHT; const alone = to === 'none';
  // The canvas is as wide as the sign once it's been stretched, so everything's drawn in parts of the height.
  const dx = alone ? asp / 2 - DOOR[2] / 2 : flip ? asp - 0.3 - DOOR[2] : 0.3; const ax = flip ? 0.62 : asp - 0.62;
  const both = (paint) => draw(CWD, CHT, (g) => { g.scale(CWD / (asp * H), 1); paint(g); });
  const doorway = (g, grow = 0) => g.fillRect((dx - grow) * H, (DOOR[1] - grow) * H, (DOOR[2] + 2 * grow) * H, (DOOR[3] + grow) * H);
  const arrow = (g) => { if (alone) return; g.save(); g.translate(ax * H, 0.5 * H); g.rotate({ r: 0, l: Math.PI, on: -Math.PI / 2, down: Math.PI / 2 }[to]); const s = H; g.beginPath(); g.moveTo(-0.33 * s, -0.075 * s); g.lineTo(0.03 * s, -0.075 * s); g.lineTo(-0.1 * s, -0.24 * s); g.lineTo(0.09 * s, -0.24 * s); g.lineTo(0.34 * s, 0); g.lineTo(0.09 * s, 0.24 * s); g.lineTo(-0.1 * s, 0.24 * s); g.lineTo(0.03 * s, 0.075 * s); g.lineTo(-0.33 * s, 0.075 * s); g.closePath(); g.fill(); g.restore(); };
  const green = both((g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, asp * H, H); g.fillStyle = g.strokeStyle = '#000'; him(g, k, H, dx * H, flip); });
  const white = both((g) => { g.fillStyle = '#fff'; doorway(g); arrow(g); g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.strokeStyle = '#000'; him(g, k, H, dx * H, flip); });
  for (const [i, c] of [green, white].entries()) { Object.assign(textures(names[i]), { canvas: c, data: undefined, mode: 1, gain: i ? 1.15 : 0.8, once: true, bump: 0, own: true }); mesh().scale[names[i]] = 1; }
  return names;
}
const face = (m, mat, P, z) => { const [w, hh] = [SIGN[0] / 2, SIGN[1] / 2]; m.quad(mat, P(-w, -hh, z), P(w, -hh, z), P(w, hh, z), P(-w, hh, z), { uv: [0, 0, 1, 1] }); };
// One of them hangs from the ceiling on two rods, H high, or it's on the wall. On the other side of a hanging one there's only the door.
export function signs(G) {
  const box = (hung) => once(G, `dk-box-${hung}`, () => { const m = make(); const I = spot(0, 0, 0); const [w, hh] = SIGN; const d = hung ? 0.07 : 0.045; block(m, 'enamel', I, w + 0.07, hh + 0.07, d, { r: 0.012, sh: 0.55, skip: hung ? '' : 'n' }); if (hung) for (const s of [-1, 1]) { tubeOf(m, 'iron', I, [[s * w * 0.36, hh / 2 + 0.03, 0], [s * w * 0.36, hh / 2 + 0.9, 0]], 0.009, { sh: 1.8, n: 6 }); turned(m, 'iron', spot(s * w * 0.36, hh / 2 + 0.035, 0, 0, -Math.PI / 2), [[0, 0.026], [0.012, 0.024], [0.02, 0.01]], { sh: 1.8, seg: 10 }); } return G.mesh(bake(m, EVEN())); });
  const lit = (k, to) => faces(k, to).map((mat, i) => once(G, mat, () => { const m = mesh(); face(m, mat, spot(0, 0, 0), i * 0.004); return G.mesh(m, i ? {} : { tint: GREEN }); }));
  return ({ x = 0, y, z, ry = 0, man = 0, to = 'on', hung = true, back = hung }) => {
    const d = hung ? 0.039 : 0.049; const M = (e, off) => { const q = join({ x, z, ry }, { x: 0, z: e * off, ry: e < 0 ? Math.PI : 0 }); return mat4.at(q.x, y, q.z, q.ry); }; const items = [{ ...box(hung), m: M(1, hung ? 0 : 0.023), tint: [1, 1, 1] }];
    for (const it of lit(man, to)) items.push({ ...it, m: M(1, d) }); if (back) for (const it of lit(5, 'none')) items.push({ ...it, m: M(-1, d) });
    const q = join({ x, z, ry }, { x: 0, z: 0.42, ry: 0 }); return { items, lamps: [{ x: q.x, y: y - 0.12, z: q.z, i: 0.85, k: 0.75, c: GREEN, on: 0.9, far: 13, pri: 2, cast: false, air: 1.3 }] };
  };
}

// ───────────────────────── doors ─────────────────────────
export const PW = 1.86; export const PH = 2.04;
const half = (G) => once(G, 'dk-leaf', () => {
  const m = make(); fireDoor(m); for (const s of [-1, 1]) { const P = spot(0.46, 1.0, s * 0.021, s > 0 ? 0 : Math.PI); tubeOf(m, 'iron', P, [[-0.36, 0, 0], [-0.36, 0, 0.06], [-0.34, 0, 0.075], [0.34, 0, 0.075], [0.36, 0, 0.06], [0.36, 0, 0]], 0.015, { sh: 2.6, n: 8 }); for (const x of [-0.36, 0.36]) block(m, 'enamel', P, 0.05, 0.11, 0.018, { a: x, c: 0.008, r: 0.004, sh: 1.3, skip: 'n' }); }
  return G.mesh(bake(m, EVEN()));
});
export function pair(G, port, at, tint = [1, 1, 1]) {
  const one = half(G); const it = { ...one, tint, leaf: port, hand: { ...one, tint } }; const w = (s, o) => { const q = join(at, { x: s * -0.925, z: -0.03, ry: s > 0 ? o * 1.5 : Math.PI - o * 1.5 }); return mat4.at(q.x, at.y || 0, q.z, q.ry); };
  it.where = (o) => w(1, o); it.place = (o) => { it.m = w(1, o); it.hand.m = w(-1, o); }; it.place(0); return it;
}

// ───────────────────────── what's on the walls ─────────────────────────
// A bell with a hammer beside it, and the pipe that its wire comes down in. H: how far it is to the ceiling from the middle of it.
export function gong(m, P, H = 0.5) {
  block(m, 'enamel', P, 0.12, 0.12, 0.05, { r: 0.008, sh: 0.8, skip: 'n', c: 0.025 }); turned(m, 'chrome', (a, b, c) => P(a, b, c), [[0.05, 0.1], [0.062, 0.104], [0.075, 0.1], [0.092, 0.078], [0.102, 0.045], [0.105, 0.012], [0.113, 0.01], [0.114, 0.001]], { sh: 1.1, seg: 22 });
  tubeOf(m, 'iron', P, [[0, 0.06, 0.02], [0, H, 0.02]], 0.011, { sh: 1.6, n: 7 }); block(m, 'iron', P, 0.05, 0.03, 0.03, { a: 0.0, b: -0.085, c: 0.03, r: 0.005, sh: 1.5 }); tubeOf(m, 'iron', P, [[0.02, -0.085, 0.045], [0.07, -0.1, 0.06], [0.098, -0.06, 0.07]], 0.005, { sh: 2, n: 5 }); turned(m, 'iron', (a, b, c) => P(0.1 + a, -0.055 + b, 0.06 + c), [[0, 0.004], [0.004, 0.012], [0.02, 0.012], [0.024, 0.004]], { sh: 2.2, seg: 9 });
}
// A plan of the floor behind glass. k: how far down it is. There's less on every one of them, and the way out gets longer.
function planPic(k) {
  const name = `dk-plan-${k}`; const t = textures(name); if (t.own) return name; const c = draw(256, 128, (g) => {
    g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#222'; g.lineWidth = 3; g.lineJoin = 'round'; const R = (...a) => g.strokeRect(...a);
    if (k === 0) { R(16, 18, 224, 92); for (let i = 1; i < 7; i++) { R(16 + (i - 1) * 32, 18, 32, 34); R(16 + i * 32, 74, 32, 36); } } else if (k === 1) { R(16, 40, 160, 40); R(16, 12, 48, 28); R(120, 80, 56, 34); R(176, 52, 64, 16); } else if (k === 2) { R(14, 52, 188, 14); R(202, 34, 40, 52); } else { R(10, 58, 150, 8); g.strokeRect(160, 8, 92, 112); }
    g.fillStyle = '#111'; const dot = [[60, 63], [34, 60], [30, 59], [20, 62]][k]; g.beginPath(); g.arc(...dot, 6, 0, TAU); g.fill(); g.setLineDash([8, 6]); g.lineWidth = 4; g.beginPath(); g.moveTo(...dot); g.lineTo([236, 236, 196, 156][k], dot[1]); g.stroke(); g.setLineDash([]); for (let i = 0; i < 4; i++) { g.fillStyle = '#555'; if (k < 3) g.fillRect(18 + i * 34, 118, 24 - i * 3, 4); }
  }); Object.assign(t, { canvas: c, data: undefined, once: true, mode: 0, gain: 1, own: true }); mesh().scale[name] = 1; return name;
}
export function plan(m, P, k = 0) { const [w, hh] = [0.84, 0.46]; m.quad(planPic(k), P(-w / 2, -hh / 2, 0.012), P(w / 2, -hh / 2, 0.012), P(w / 2, hh / 2, 0.012), P(-w / 2, hh / 2, 0.012), { uv: [0, 0, 1, 1], sh: 1.1 }); for (const s of [-1, 1]) { block(m, 'iron', P, w + 0.05, 0.026, 0.024, { b: s * hh / 2, c: 0.012, r: 0.004, sh: 1.6, skip: 'n' }); block(m, 'iron', P, 0.026, hh, 0.024, { a: s * w / 2, c: 0.012, r: 0.004, sh: 1.6, skip: 'n' }); } }

// ───────────────────────── the ground that everybody stands on ─────────────────────────
export const GX = 0.9; export const GZ = 1.1; // how much room there is for each of them
const dirt = (x, z, i, j) => 0.17 + (nz(x / 5.4, z / 6.6) - 0.5) * 0.18 + (nz(x / 1.8 + 0.3, z / 2.2) - 0.5) * 0.09 + (h2(i, j, 71) - 0.5) * 0.08;
// The outline of a shoe, from above. It's been painted a third bigger than anybody's feet are. → how far away x, z is from the line, in meters. It's the left one, and its toes are toward -z.
const SHOE = Array.from({ length: 40 }, (_, i) => { const t = i / 40 * TAU; const s = Math.sin(t); const w = s < 0 ? 0.05 : 0.038; return [Math.cos(t) * (w * (1 - 0.14 * Math.cos(t) * Math.max(0, s * 0.8 + 0.2))) - (s < 0 ? 0.006 * s : 0), s * 0.142 - 0.004]; });
const edge = (x, z) => { let d = 9; for (let i = 0; i < 40; i++) { const [a, b] = [SHOE[i], SHOE[(i + 1) % 40]]; const [ux, uz] = [b[0] - a[0], b[1] - a[1]]; const t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); d = Math.min(d, Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t)); } return d; };
const within = (x, z) => { let c = false; for (let i = 0, j = 39; i < 40; j = i++) { const [a, b] = [SHOE[i], SHOE[j]]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const chalk = (i, j, k) => 0.62 + 0.38 * h2(i, j, k) - 0.35 * (nz(i / 97, j / 83) > 0.62 ? 1 : 0);
function stuff(name, n, f, o = {}) { const t = textures(name); if (t.own) return name; const data = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) data[y * n + x] = Math.round(Math.max(0, Math.min(1, f(x / n, y / n, x, y))) * 255); Object.assign(t, { size: n, data, mode: 0, gain: 1, once: false, bump: 0, skin: [0.004, 0, 1], own: true, ...o }); mesh().scale[name] = 1; return name; }
// v goes up and z comes toward her, so it's the other way around.
export function paints(num) {
  const feet = (full) => (u, v, x, y) => { const [px, pz] = [(u - 0.5) * GX, (0.5 - v) * GZ]; const base = dirt(px * 6 + 9, pz * 6 + 9, x, y); let a = 0; for (const s of [-1, 1]) { const [qx, qz] = [(px - s * 0.14) * -s / 1.35, pz / 1.35]; if (Math.abs(qx) > 0.09 || Math.abs(qz) > 0.18) continue; const d = edge(qx, qz); if (d < 0.0125 || (full && within(qx, qz))) a = Math.max(a, chalk(x, y, 5)); } return base + (0.98 - base) * a; };
  stuff('dk-feet', 256, feet(false), { skin: [0.004, 0, 1] }); stuff('dk-mine', 256, feet(true)); stuff('dk-dirt', 256, (u, v, x, y) => dirt(u * 5.4, v * 6.6, x, y)); mesh().scale['dk-dirt'] = 5.4;
  stuff('dk-chalk', 128, (u, v, x, y) => 0.92 * chalk(x, y, 9) + 0.05); mesh().scale['dk-chalk'] = 0.9;
  // Her number.
  const c = draw(128, 64, (g) => { g.fillStyle = '#fff'; g.font = 'bold 74px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 64, 35); }); Object.assign(textures('dk-num'), { canvas: c, data: undefined, mode: 0, gain: 1, once: true, own: true }); mesh().scale['dk-num'] = 1;
}
export function plane(m, mat, P, [u0, u1], [v0, v1], n, { step = 1.5, sh = 1, uv = null, holes = [] } = {}) {
  if (u1 - u0 < 1e-3 || v1 - v0 < 1e-3) return; const k = m.scale[mat] || 1; const line = (a, b, more) => { const c = [a, b, ...more.filter((v) => v > a && v < b)]; const q = Math.max(1, Math.round((b - a) / step)); for (let i = 1; i < q; i++) c.push(a + (b - a) * i / q); c.sort((p, r) => p - r); return c.filter((v, i) => !i || v - c[i - 1] > 1e-3); };
  const [U, V] = [line(u0, u1, holes.flatMap((h) => h.slice(0, 2))), line(v0, v1, holes.flatMap((h) => h.slice(2)))]; const S = typeof sh === 'function' ? sh : () => sh; const at = U.map((u) => V.map((v) => [P(u, v), uv ? uv(u, v) : [u / k, v / k], S(u, v)]));
  for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < V.length - 1; j++) { const [x, y] = [(U[i] + U[i + 1]) / 2, (V[j] + V[j + 1]) / 2]; if (holes.some((h) => x > h[0] && x < h[1] && y > h[2] && y < h[3])) continue; const [a, b, c, d] = [at[i][j], at[i + 1][j], at[i + 1][j + 1], at[i][j + 1]]; m.tri(mat, a[0], b[0], c[0], a[1], b[1], c[1], [a[2], b[2], c[2]], n); m.tri(mat, a[0], c[0], d[0], a[1], c[1], d[1], [a[2], c[2], d[2]], n); }
}
// A school corridor, and what it turns into. They go in with the ones that stands.js has got.
Object.assign(SKIN, {
  'dk-dorm': [['wood', 0, 0.95, 0.95], ['plaster', 0.95, 99, 0.98]], 'dk-school': [['wood', 0, 0.95, 1.05], ['plaster', 0.95, 99, 1.05]],
  'dk-paint': [['block', 0, 1.3, 0.6], ['dark', 1.3, 1.335, 3], ['block', 1.335, 99, 0.84]], 'dk-tile': [['tile', 0, 1.8, 1], ['dark', 1.8, 1.83, 3], ['plaster', 1.83, 99, 0.95]], 'dk-low': [['concrete', 0, 99, 0.95]],
});
