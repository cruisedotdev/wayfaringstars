// What the fire drill is made of (Agnes Khan's horror; docs/khan/HORROR18.md): the signs, the doors with a bar across them, the bells, the plans and the rules on the walls, and the paint on the ground where everybody has to stand.
//
//   signs(G)                 → sign({ x, y, z, ry, man, to, how, drop, back }) → { items, lamps, set(man, to), at }     man: 0 to 7 (MEN), and 5's only the door. to: 'l' | 'r' | 'on' | 'down' | 'up' | 'none'
//                              how: 'stem' and 'chain' hang from a ceiling that's `drop` meters over the middle of it, 'wall' is flat on one, and 'flag' sticks out of one (side: which side the wall's on)
//   pair(G, port, at)        two steel doors with a bar on each. They're one item, for maze.js
//   gong(m, P)               a bell on a wall            plan(m, P, k)            where she is, and the way out. dot(G, S, P, spots) is where she is on it, and go(i) moves it
//   rules(m, P, k)           what to do if there's a fire          board(m, P)     how many of them are still inside, and count(n) says it on every one of them
//   spare(G, L, o)           the lamps that come on when the others are out     lock(G, o)     the light over a door that says whether it'll open
//   feet(m, P, num)          a place to stand. under(x, z) is a P that's lying on the floor          cardboard(G)          a door that somebody's painted for the fair
//   plane(m, mat, P, u, v, n, o)     a floor that's cut up for the light, with its picture put wherever uv says
import { textures, mesh } from '../places.js';
import { mat4 } from '../gl.js';
import { level } from '../light.js';
import { make, bake, once, EVEN, SKIN } from '../stands.js';
import { at as spot } from '../models.js';
import { block, turned, tubeOf } from '../shape.js';
import { fireDoor, chain, closer } from '../gear.js';
import { join } from '../maze.js';

export const GREEN = [0.16, 1, 0.4]; export const RED = [1, 0.16, 0.1]; const TAU = Math.PI * 2; const PI = Math.PI; const fr = (x) => x - Math.floor(x);
export const dicer = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const h2 = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 974711) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
let F = null; const nz = (u, v) => { F ||= textures('fog'); const n = F.size; const [x, y] = [fr(u) * n, fr(v) * n]; const [i, j] = [Math.floor(x), Math.floor(y)]; const [a, b] = [x - i, y - j]; const q = (p, k) => F.data[((k % n) * n) + (p % n)] / 255; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
// Drawn in as many dots as it says, and kept in the next power of two: gl.js makes smaller ones of every picture, and that doesn't work with any other size (they come out black).
const two = (n) => 2 ** Math.ceil(Math.log2(n)); const draw = (w, hh, f) => { const c = document.createElement('canvas'); c.width = two(w); c.height = two(hh); const g = c.getContext('2d'); g.scale(c.width / w, c.height / hh); f(g, w, hh); return c; };
// Something that's been drawn: its name, how many dots, and what draws it. What isn't drawn on isn't there.
const pic = (name, w, hh, f, o = {}) => { const t = textures(name); if (!t.own) { Object.assign(t, { canvas: draw(w, hh, f), data: undefined, mode: 0, gain: 1, once: true, bump: 0, own: true, ...o }); mesh().scale[name] = 1; } return name; };
const put = (m, mat, P, a, b, c, w, hh, sh = 1) => m.quad(mat, P(a - w / 2, b - hh / 2, c), P(a + w / 2, b - hh / 2, c), P(a + w / 2, b + hh / 2, c), P(a - w / 2, b + hh / 2, c), { uv: [0, 0, 1, 1], sh });

// ───────────────────────── the man on the signs ─────────────────────────
// Everything's in parts of the sign's height, from the top left corner of the door. He's one thick line for each arm and leg, and a round head, the way he's been drawn since 1982.
// [head, neck, hips, [elbow, hand] ×2, [knee, foot] ×2]. He's going to the right.
const RUN = { head: [0.385, 0.165], neck: [0.29, 0.325], hips: [0.255, 0.5], arms: [[[0.425, 0.42], [0.58, 0.43]], [[0.135, 0.31], [0.055, 0.43]]], legs: [[[0.385, 0.66], [0.455, 0.84], [0.525, 0.845]], [[0.215, 0.69], [-0.02, 0.7], [-0.07, 0.665]]] };
const MEN = [
  RUN,
  { head: [0.32, 0.175], neck: [0.305, 0.325], hips: [0.295, 0.56], arms: [[[0.38, 0.44], [0.45, 0.53]], [[0.225, 0.44], [0.185, 0.56]]], legs: [[[0.375, 0.7], [0.405, 0.875], [0.465, 0.88]], [[0.25, 0.71], [0.155, 0.865], [0.205, 0.89]]] },
  { head: [0.305, 0.175], neck: [0.3, 0.325], hips: [0.3, 0.57], arms: [[[0.315, 0.46], [0.335, 0.59]]], legs: [[[0.305, 0.73], [0.3, 0.885], [0.375, 0.885]]] },
  { head: [0.3, 0.175], neck: [0.3, 0.335], hips: [0.3, 0.58], wide: 0.062, arms: [[[0.17, 0.46], [0.165, 0.6]], [[0.43, 0.46], [0.435, 0.6]]], legs: [[[0.245, 0.74], [0.24, 0.9]], [[0.355, 0.74], [0.36, 0.9]]] },
  { head: [0.2, 0.49], neck: [0.15, 0.61], hips: [0.115, 0.845], arms: [[[0.25, 0.71], [0.36, 0.69]]], legs: [[[0.35, 0.67], [0.42, 0.885], [0.49, 0.885]]] },
  null,
  // His legs are too far apart. It was one of the first ones that they drew, and nobody took it.
  { ...RUN, head: [0.36, 0.215], neck: [0.285, 0.37], hips: [0.25, 0.56], arms: [[[0.42, 0.45], [0.6, 0.4]], [[0.13, 0.36], [0.02, 0.45]]], legs: [[[0.46, 0.64], [0.74, 0.815], [0.82, 0.78]], [[0.05, 0.665], [-0.26, 0.8], [-0.33, 0.745]]] },
  // He's turned around, and he's coming out of it.
  { back: true, head: [0.165, 0.165], neck: [0.26, 0.325], hips: [0.295, 0.5], arms: [[[0.125, 0.42], [-0.03, 0.43]], [[0.415, 0.31], [0.495, 0.43]]], legs: [[[0.165, 0.66], [0.095, 0.84], [0.025, 0.845]], [[0.335, 0.69], [0.57, 0.7], [0.62, 0.665]]] },
];
const DOOR = [0, 0.07, 0.6, 0.86]; // x, y, how wide and how high it is
function him(g, k, H, x0, flip) {
  if (!MEN[k]) return; const M = MEN[k]; const X = (p) => [x0 + (flip ? DOOR[2] - p[0] : p[0]) * H, p[1] * H]; g.lineCap = g.lineJoin = 'round'; const line = (pts, w) => { g.lineWidth = w * H; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...X(p)) : g.moveTo(...X(p)))); g.stroke(); };
  g.beginPath(); g.arc(...X(M.head), 0.08 * H, 0, TAU); g.fill(); if (M.wide) { line([[M.neck[0] - M.wide, M.neck[1] + 0.02], [M.hips[0] - M.wide * 0.6, M.hips[1]], [M.hips[0] + M.wide * 0.6, M.hips[1]], [M.neck[0] + M.wide, M.neck[1] + 0.02], [M.neck[0] - M.wide, M.neck[1] + 0.02]], 0.11); line([M.neck, M.hips], 0.12); } else line([M.neck, M.hips], 0.15);
  for (const a of M.arms) line([M.neck, ...a], 0.074); for (const l of M.legs) line([M.hips, ...l], 0.092);
}
// Two layers: the panel's green all over, and what's white lies on top of it. The door's white, and he's what's been left out of it. A sign with an arrow's the other way around, white with a green arrow, and it's
// got the door on a green field at one end. They're brightest in the middle, where the lamp's behind them.
export const SIGN = [0.42, 0.21]; const [CWD, CHT] = [512, 256]; const ASP = 2;
const fall = (g, k) => { const q = g.createRadialGradient(ASP * CHT / 2, CHT / 2, CHT * 0.2, ASP * CHT / 2, CHT / 2, CHT * 1.12); q.addColorStop(0, `rgba(0,0,0,0)`); q.addColorStop(1, `rgba(0,0,0,${k})`); g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(0, 0, CWD, CHT); };
const behind = () => pic('dk-lit', CWD, CHT, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, CWD, CHT); fall(g, 0.5); }, { mode: 1, gain: 0.5 });
function over(k, to) {
  return pic(`dk-white-${k}-${to}`, CWD, CHT, (g) => {
    const H = CHT; const flip = to === 'l'; const arrow = { l: PI, r: 0, on: null, none: null, down: PI / 2, up: -PI / 2 }[to]; const own = arrow != null; const dx = !own ? 0.7 : flip ? 1.14 : 0.26; const ax = flip ? 0.44 : 1.56; g.fillStyle = g.strokeStyle = '#fff';
    const point = () => { const s = H * 0.9; g.save(); g.translate(ax * H, 0.5 * H); g.rotate(arrow); g.beginPath(); for (const [i, [x, y]] of [[-0.36, -0.085], [0.0, -0.085], [-0.13, -0.27], [0.08, -0.27], [0.37, 0], [0.08, 0.27], [-0.13, 0.27], [0.0, 0.085], [-0.36, 0.085]].entries()) g[i ? 'lineTo' : 'moveTo'](x * s, y * s); g.closePath(); g.fill(); g.restore(); };
    if (own) { g.fillRect(0, 0, CWD, CHT); g.globalCompositeOperation = 'destination-out'; point(); if (!MEN[k]) { g.lineWidth = 0.055 * H; g.lineCap = 'butt'; g.beginPath(); const [a, b] = [(dx - 0.03) * H, (dx + DOOR[2] + 0.03) * H]; g.moveTo(a, 0.95 * H); g.lineTo(a, 0.05 * H); g.lineTo(b, 0.05 * H); g.lineTo(b, 0.95 * H); g.stroke(); } } else { g.fillRect(dx * H, DOOR[1] * H, DOOR[2] * H, DOOR[3] * H); g.globalCompositeOperation = 'destination-out'; } him(g, k, H, dx * H, flip); fall(g, 0.28);
  }, { mode: 1, gain: 0.98 });
}
// A steel box with a panel sunk into the front of it, and its cord to try it out with. How it's held up depends on where it is.
export function signs(G) {
  const fine = level() > 1; const [w, hh] = SIGN; const Z = { wall: 0.056, flag: 0.036, stem: 0.036, chain: 0.036 };
  const box = (how, drop, side) => once(G, `dk-box-${how}-${drop}-${side}-${fine}`, () => {
    const m = make(); const I = spot(0, 0, 0); const flat = how === 'wall'; const d = flat ? 0.052 : 0.066; const c = flat ? 0.026 : 0; block(m, 'enamel', I, w + 0.036, hh + 0.036, d, { c, r: 0.008, sh: 0.62, skip: flat ? 'n' : '' });
    for (const e of flat ? [1] : [-1, 1]) { const q = c + e * (d / 2 + 0.003); for (const s of [-1, 1]) { block(m, 'enamel', I, w + 0.036, 0.016, 0.012, { b: s * (hh / 2 + 0.01), c: q, r: 0.003, sh: 0.8 }); block(m, 'enamel', I, 0.016, hh + 0.006, 0.012, { a: s * (w / 2 + 0.01), c: q, r: 0.003, sh: 0.8 }); } if (fine) for (const s of [-1, 1]) turned(m, 'iron', spot(s * (w / 2 + 0.01), hh / 2 + 0.01, q + e * 0.006, e < 0 ? PI : 0), [[0, 0.0045], [0.002, 0.004]], { axis: 'z', seg: 6, sh: 3, caps: '1' }); }
    if (fine) { tubeOf(m, 'cloth', I, [[w * 0.34, -hh / 2 - 0.018, c], [w * 0.34, -hh / 2 - 0.085, c]], 0.0016, { sh: 1.5, n: 4 }); turned(m, 'white', spot(w * 0.34, -hh / 2 - 0.098, c), [[0, 0.003], [0.004, 0.0065], [0.012, 0.005], [0.015, 0.001]], { seg: 7, sh: 0.9 }); }
    if (how === 'stem') for (const s of [-1, 1]) { tubeOf(m, 'enamel', I, [[s * w * 0.3, hh / 2 + 0.014, 0], [s * w * 0.3, drop, 0]], 0.0085, { sh: 0.8, n: fine ? 8 : 5 }); turned(m, 'enamel', spot(s * w * 0.3, drop, 0), [[-0.03, 0.01], [-0.026, 0.026], [-0.001, 0.034]], { sh: 0.75, seg: fine ? 12 : 7 }); turned(m, 'enamel', spot(s * w * 0.3, hh / 2 + 0.018, 0), [[0, 0.02], [0.008, 0.018], [0.012, 0.009]], { sh: 0.75, seg: fine ? 10 : 6 }); }
    if (how === 'chain') for (const s of [-1, 1]) { const l = drop - hh / 2 - 0.045; if (fine) chain(m, spot(s * w * 0.4, drop - 0.02, 0), l); else tubeOf(m, 'iron', I, [[s * w * 0.4, hh / 2 + 0.03, 0], [s * w * 0.4, drop, 0]], 0.004, { sh: 2, n: 4 }); tubeOf(m, 'iron', I, [[s * w * 0.4, hh / 2 + 0.014, 0], [s * w * 0.4, hh / 2 + 0.034, 0]], 0.006, { sh: 2.2, n: 6 }); turned(m, 'iron', spot(s * w * 0.4, drop, 0), [[-0.026, 0.006], [-0.02, 0.009], [-0.008, 0.012], [-0.001, 0.026]], { sh: 2, seg: 8 }); }
    if (how === 'flag') { const x = side * (w / 2 + 0.075); block(m, 'iron', I, 0.008, hh * 0.9, 0.1, { a: side * (w / 2 + 0.116), r: 0.002, sh: 2 }); for (const b of [-0.055, 0.055]) block(m, 'iron', I, 0.1, 0.02, 0.02, { a: x, b, r: 0.003, sh: 2.2 }); if (fine) for (const b of [-0.08, 0.08]) for (const e of [-1, 1]) turned(m, 'iron', spot(side * (w / 2 + 0.112), b, e * 0.036, -side * PI / 2), [[0, 0.007], [0.005, 0.006]], { axis: 'z', seg: 6, sh: 3, caps: '1' }); }
    return G.mesh(bake(m, EVEN()));
  });
  const face = (mat, z, tint) => once(G, `${mat} face`, () => { const m = mesh(); put(m, mat, spot(0, 0, 0), 0, 0, z, w, hh); return G.mesh(m, tint ? { tint } : {}); }); const base = () => face(behind(), 0, GREEN); const top = (k, to) => face(over(k, to), 0.0015);
  return ({ x = 0, y, z, ry = 0, man = 0, to = 'on', how = 'wall', drop = 0.3, side = 1, back = how !== 'wall', dim = 1, tone = 1 }) => {
    drop = Math.round(drop * 100) / 100; const M = (e, off) => { const q = join({ x, z, ry }, { x: 0, z: e * off, ry: e < 0 ? PI : 0 }); return mat4.at(q.x, y, q.z, q.ry); }; const d = Z[how]; const items = [{ ...box(how, drop, side), m: M(1, 0), tint: [tone, tone, tone] }]; const tops = []; const swap = { l: 'r', r: 'l' };
    for (const e of back ? [1, -1] : [1]) { items.push({ ...base(), m: M(e, d) }); const t = { ...top(man, e < 0 ? swap[to] || to : to), m: M(e, d), e }; tops.push(t); items.push(t); }
    // What's on it can be something else the next time she looks. Nothing's built for that, it's only another picture.
    const set = (k, way) => { for (const t of tops) { const { m, on, tint, seg, ...g } = top(k, t.e < 0 ? swap[way] || way : way); Object.assign(t, g); } S.man = k; S.to = way; };
    const q = join({ x, z, ry }, { x: 0, z: how === 'wall' ? 0.2 : 0.12, ry: 0 }); const lamp = { x: q.x, y: y - 0.02, z: q.z, i: 0.26 * dim, k: 2.4, c: GREEN, on: 1, far: 11, pri: 1.5, cast: false, air: 0.8, glow: 0.7, bounce: 0.15 }; const lamps = [lamp];
    const S = { items, lamps, set, man, to, x, y, z, ry, lamp, power(k) { for (const it of items.slice(1)) it.gain = k; lamp.i = 0.26 * dim * k; } }; return S;
  };
}

// ───────────────────────── doors ─────────────────────────
export const PW = 1.86; export const PH = 2.04;
const half = (G) => once(G, `dk-leaf-${level() > 1}`, () => {
  const m = make(); fireDoor(m); for (const s of [-1, 1]) { const P = spot(0.46, 1.0, s * 0.021, s > 0 ? 0 : PI); tubeOf(m, 'iron', P, [[-0.36, 0, 0], [-0.36, 0, 0.06], [-0.34, 0, 0.075], [0.34, 0, 0.075], [0.36, 0, 0.06], [0.36, 0, 0]], 0.015, { sh: 2.6, n: 8 }); for (const x of [-0.36, 0.36]) block(m, 'enamel', P, 0.05, 0.11, 0.018, { a: x, c: 0.008, r: 0.004, sh: 1.3, skip: 'n' }); }
  return G.mesh(bake(m, EVEN()));
});
export function pair(G, port, at, tint = [1, 1, 1]) {
  const one = half(G); const it = { ...one, tint, leaf: port, hand: { ...one, tint } }; const w = (s, o) => { const q = join(at, { x: s * -0.925, z: -0.03, ry: s > 0 ? o * 1.5 : PI - o * 1.5 }); return mat4.at(q.x, at.y || 0, q.z, q.ry); };
  it.where = (o) => w(1, o); it.place = (o) => { it.m = w(1, o); it.hand.m = w(-1, o); }; it.place(0); return it;
}
// The box over a door that's got a lock in it. It's red until everybody who has to stand still has stood still.
export function lock(G, { x = 0, y = PH + 0.17, z, ry = 0 }) {
  const m = make(); const P = spot(x, y, z, ry); block(m, 'enamel', P, 0.3, 0.13, 0.07, { c: 0.035, r: 0.008, sh: 0.55, skip: 'n' }); for (const s of [-1, 1]) turned(m, 'iron', (a, b, c) => P(s * 0.07 + a, b, c), [[0.066, 0.05], [0.082, 0.05], [0.084, 0.043], [0.074, 0.042]], { axis: 'z', seg: 16, sh: 1.8 });
  const eye = (s, tint) => { const q = mesh(); turned(q, 'glow', (a, b, c) => P(s * 0.07 + a, b, c), [[0.073, 0.042], [0.083, 0.03], [0.088, 0.001]], { axis: 'z', seg: 14 }); return G.mesh(q, { tint, gain: 0.8 }); }; const box = G.mesh(bake(m, EVEN())); const [r, g] = [eye(-1, RED), eye(1, GREEN)];
  const q = join({ x, z, ry }, { x: 0, z: 0.22, ry: 0 }); const lamp = { x: q.x, y, z: q.z, i: 0.42, k: 1.1, c: RED, on: 1, far: 11, pri: 2, cast: false }; const S = { items: [box, r, g], lamps: [lamp], open: false, set(on) { S.open = on; r.on = r.was0 = !on; g.on = g.was0 = on; r.gain = on ? 0.05 : 0.8; lamp.c = on ? GREEN : RED; } }; S.set(false); return S;
}

// ───────────────────────── what's on the walls ─────────────────────────
// A bell with a hammer beside it, and the pipe that its wire comes down in. H: how far it is to the ceiling from the middle of it.
export function gong(m, P, H = 0.5) {
  block(m, 'enamel', P, 0.12, 0.12, 0.05, { r: 0.008, sh: 0.8, skip: 'n', c: 0.025 }); turned(m, 'chrome', (a, b, c) => P(a, b, c), [[0.05, 0.1], [0.062, 0.104], [0.075, 0.1], [0.092, 0.078], [0.102, 0.045], [0.105, 0.012], [0.113, 0.01], [0.114, 0.001]], { sh: 1.1, seg: 22 });
  tubeOf(m, 'iron', P, [[0, 0.06, 0.02], [0, H, 0.02]], 0.011, { sh: 1.6, n: 7 }); block(m, 'iron', P, 0.05, 0.03, 0.03, { a: 0.0, b: -0.085, c: 0.03, r: 0.005, sh: 1.5 }); tubeOf(m, 'iron', P, [[0.02, -0.085, 0.045], [0.07, -0.1, 0.06], [0.098, -0.06, 0.07]], 0.005, { sh: 2, n: 5 }); turned(m, 'iron', (a, b, c) => P(0.1 + a, -0.055 + b, 0.06 + c), [[0, 0.004], [0.004, 0.012], [0.02, 0.012], [0.024, 0.004]], { sh: 2.2, seg: 9 });
}
// Something printed behind glass, in a steel frame with a screw in each corner.
const framed = (m, P, w, hh, mat, sh = 1.05) => { put(m, mat, P, 0, 0, 0.012, w, hh, sh); for (const s of [-1, 1]) { block(m, 'iron', P, w + 0.05, 0.026, 0.024, { b: s * hh / 2, c: 0.012, r: 0.004, sh: 1.6, skip: 'n' }); block(m, 'iron', P, 0.026, hh, 0.024, { a: s * w / 2, c: 0.012, r: 0.004, sh: 1.6, skip: 'n' }); } if (level() > 1) for (const s of [-1, 1]) for (const e of [-1, 1]) turned(m, 'chrome', (a, b, c) => P(s * w / 2 + a, e * hh / 2 + b, 0.024 + c), [[0, 0.006], [0.003, 0.005]], { axis: 'z', seg: 6, sh: 1.4, caps: '1' }); };
const type = (g, t, x, y, px, { align = 'left', max } = {}) => { g.font = `bold ${px}px monospace`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(t, x, y, max); };
// A plan of the floor. k: how far along she is. There's less on every one of them, and the way out gets longer.
const PLANS = [
  { rooms: [[24, 40, 464, 130], ...Array.from({ length: 6 }, (_, i) => [24 + i * 66, 40, 66, 48]), ...Array.from({ length: 6 }, (_, i) => [90 + i * 66, 118, 66, 52])], way: [[56, 103], [470, 103], [470, 62]] },
  { rooms: [[24, 80, 340, 40], [24, 28, 96, 52], [250, 120, 114, 58], [364, 92, 124, 28]], way: [[70, 100], [400, 100], [400, 106], [476, 106]] },
  { rooms: [[24, 88, 210, 22], [234, 40, 24, 118], [258, 40, 160, 20], [258, 138, 90, 20], [258, 88, 230, 22]], way: [[60, 99], [246, 99], [246, 50], [410, 50]] },
  { rooms: [[18, 94, 330, 12], [348, 20, 150, 160]], way: [[30, 100], [420, 100]] },
  { rooms: [[18, 20, 480, 160]], way: [] },
];
export const plan = (m, P, k = 0) => framed(m, P, 0.84, 0.46, pic(`dk-plan-${k}`, 512, 280, (g) => {
  const { rooms, way } = PLANS[k]; g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, 512, 280); g.strokeStyle = '#1c1c1c'; g.lineWidth = 5; g.lineJoin = 'round'; for (const r of rooms) g.strokeRect(...r); g.strokeStyle = '#4a4a4a'; g.setLineDash([12, 9]); g.lineWidth = 6; g.beginPath(); way.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); g.setLineDash([]);
  if (way.length) { const [x, y] = way[way.length - 1]; g.fillStyle = '#222'; g.beginPath(); g.moveTo(x + 14, y); g.lineTo(x - 8, y - 14); g.lineTo(x - 8, y + 14); g.fill(); } g.fillStyle = '#151515'; g.beginPath(); g.arc(44, 228, 15, 0, TAU); g.fill(); type(g, k > 3 ? 'YOU WERE HERE' : 'YOU ARE HERE', 74, 230, 50, { max: 420 });
}));
// The dot. spots: where on the plan it can be, in the plan's own dots.
export function dot(G, P, spots) { const one = once(G, 'dk-dot', () => { const m = mesh(); turned(m, 'glow', spot(0, 0, 0), [[0, 0.021], [0.003, 0.019], [0.004, 0.001]], { axis: 'z', seg: 16 }); return G.mesh(m, { tint: RED, gain: 0.55 }); }); const it = { ...one }; const o = P(0, 0, 0); const n = P(0, 0, 1); const ry = Math.atan2(n[0] - o[0], n[2] - o[2]); it.go = (i) => { const [u, v] = spots[i]; it.i = i; const q = P((u / 512 - 0.5) * 0.84, (0.5 - v / 280) * 0.46, 0.0135); it.m = mat4.at(...q, ry); }; it.go(0); return it; }
// What to do. The first one's the way it was printed. Somebody's been at the second one, and nobody can have printed the third one.
export const rules = (m, P, k = 0) => framed(m, P, 0.6, 0.72, rulesPic(k)); const LINES = [['1 STAY CALM', '2 DON’T RUN', '3 LEAVE YOUR', '  THINGS', '4 FOLLOW', '  THE SIGNS'], ['1 STAY CALM', '2 DON’T RUN', '3 LEAVE YOUR', '  THINGS', '4 FOLLOW', '  THE SIGNS'], ['1 RUN', '2 RUN', '3 RUN', '4 RUN', '5 RUN', '6 RUN']];
export const rulesPic = (k) => pic(`dk-rules-${k}`, 384, 460, (g) => { g.fillStyle = '#d2d2d2'; g.fillRect(0, 0, 384, 460); g.fillStyle = '#161616'; g.fillRect(14, 14, 356, 74); g.fillStyle = '#e8e8e8'; type(g, 'IN A FIRE', 192, 53, 56, { align: 'center' }); g.fillStyle = '#161616'; LINES[k].forEach((t, i) => type(g, t, 24, 124 + i * 58, 46, { max: 340 })); if (k === 1) { g.strokeStyle = '#111'; g.lineWidth = 9; g.beginPath(); g.moveTo(66, 178); g.lineTo(200, 186); g.moveTo(64, 188); g.lineTo(204, 176); g.stroke(); } });
// The list, when it's too late. There aren't any names on it, only numbers.
export const listPic = (num) => pic(`dk-list-${num}`, 300, 420, (g) => { g.fillStyle = '#d6d6d6'; g.fillRect(0, 0, 300, 420); g.fillStyle = '#161616'; type(g, 'ROLL CALL', 150, 34, 44, { align: 'center', max: 270 }); for (let i = 0; i < 7; i++) { const n = num - 4 + i; const y = 88 + i * 50; g.strokeStyle = '#666'; g.lineWidth = 2; g.beginPath(); g.moveTo(16, y + 24); g.lineTo(284, y + 24); g.stroke(); type(g, String(Math.max(1, n)), 22, y, 42); if (n === num) { type(g, 'MISSING', 96, y, 46, { max: 190 }); g.lineWidth = 5; g.strokeStyle = '#111'; g.strokeRect(10, y - 25, 280, 48); } else { g.strokeStyle = '#111'; g.lineWidth = 7; g.beginPath(); g.moveTo(140, y); g.lineTo(154, y + 14); g.lineTo(184, y - 16); g.stroke(); } } });
// How many of them haven't come out yet. They're all counting the same thing, so there's only one picture of the number.
const showing = { n: null }; export function count(n) { n = Math.max(0, Math.round(n)); if (showing.n === n) return; showing.n = n; const t = textures('dk-count'); const c = draw(256, 128, (g) => { g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#fff'; const s = String(n).padStart(3, ' '); for (let i = 0; i < 3; i++) { g.fillStyle = '#1b1b1b'; g.fillRect(6 + i * 83, 6, 78, 116); g.fillStyle = '#fff'; g.font = 'bold 122px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s[i], 45 + i * 83, 70); g.fillStyle = '#0a0a0a'; g.fillRect(6 + i * 83, 62, 78, 4); } }); Object.assign(t, { canvas: c, data: undefined, mode: 1, gain: 0.85, once: true, bump: 0, own: true }); mesh().scale['dk-count'] = 1; }
export function board(G, x, y, z, ry) {
  count(showing.n ?? 312); const it = once(G, `dk-board-${level() > 1}`, () => { const m = make(); const P = spot(0, 0, 0); block(m, 'enamel', P, 0.72, 0.6, 0.06, { c: 0.03, r: 0.01, sh: 0.5, skip: 'n' }); put(m, pic('dk-inside', 384, 160, (g) => { g.fillStyle = '#d6d6d6'; g.fillRect(0, 0, 384, 160); g.fillStyle = '#141414'; type(g, 'STILL', 192, 44, 80, { align: 'center' }); type(g, 'INSIDE', 192, 116, 80, { align: 'center' }); }), P, 0, 0.145, 0.0625, 0.64, 0.25, 1.05);
    for (const s of [-1, 1]) { block(m, 'iron', P, 0.66, 0.014, 0.014, { b: -0.125 + s * 0.135, c: 0.064, r: 0.003, sh: 1.9 }); block(m, 'iron', P, 0.014, 0.27, 0.014, { a: s * 0.33, b: -0.125, c: 0.064, r: 0.003, sh: 1.9 }); if (level() > 1) for (const e of [-1, 1]) turned(m, 'iron', (a, b, c) => P(s * 0.34 + a, e * 0.28 + b, 0.06 + c), [[0, 0.007], [0.003, 0.006]], { axis: 'z', seg: 6, sh: 3, caps: '1' }); } tubeOf(m, 'iron', P, [[0.2, 0.3, 0.02], [0.2, 0.9, 0.02]], 0.011, { sh: 1.6, n: 7 }); return G.mesh(bake(m, EVEN())); });
  const f = once(G, 'dk-count face', () => { const m = mesh(); put(m, 'dk-count', spot(0, 0, 0), 0, -0.125, 0.0625, 0.64, 0.25); return G.mesh(m, { tint: [1, 0.86, 0.6] }); }); const M = mat4.at(x, y, z, ry); return [{ ...it, m: M }, { ...f, m: M }];
}
// The lamps that come on when the others go out: a box with a battery in it, and two of them on top that somebody's turned the right way.
export function spare(G, { x, y, z, ry = 0 }) {
  const heads = (f) => { for (const s of [-1, 1]) { const P = spot(s * 0.085, 0.1, 0.05, s * 0.42, 0.34); f(P); } };
  const box = once(G, `dk-spare-${level() > 1}`, () => { const m = make(); const I = spot(0, 0, 0); block(m, 'enamel', I, 0.3, 0.15, 0.085, { c: 0.043, r: 0.01, sh: 0.62, skip: 'n' }); block(m, 'iron', I, 0.04, 0.012, 0.004, { a: -0.09, b: -0.04, c: 0.087, sh: 2.2 }); heads((P) => { turned(m, 'enamel', P, [[-0.05, 0.02], [-0.045, 0.034], [0.0, 0.05], [0.028, 0.055], [0.034, 0.055], [0.03, 0.05]], { axis: 'z', seg: 16, sh: 0.6, caps: '0' }); }); for (const s of [-1, 1]) tubeOf(m, 'iron', I, [[s * 0.085, 0.07, 0.043], [s * 0.085, 0.09, 0.04]], 0.01, { sh: 2, n: 6 }); return G.mesh(bake(m, EVEN())); });
  const lit = once(G, 'dk-spare lit', () => { const m = mesh(); heads((P) => turned(m, 'glow', P, [[0.024, 0.05], [0.026, 0.03], [0.027, 0.001]], { axis: 'z', seg: 14 })); return G.mesh(m, { tint: [1, 0.93, 0.8] }); });
  const M = mat4.at(x, y, z, ry); const eye = { ...lit, m: M, gain: 0.03 }; const lamps = [-1, 1].map((s) => { const q = join({ x, z, ry }, { x: s * 0.1, z: 0.12, ry: s * 0.42 }); return { x: q.x, y: y + 0.09, z: q.z, i: 0, k: 0.2, c: [1, 0.9, 0.72], on: 1, far: 15, dir: [Math.sin(q.ry) * 0.9, -0.42, Math.cos(q.ry) * 0.9, 0.55], soft: 0.4, r: 0.05 }; });
  return { items: [{ ...box, m: M }, eye], lamps, set(k) { eye.gain = 0.03 + 0.95 * k; for (const l of lamps) l.i = 1.5 * k; } };
}

// ───────────────────────── a door from the fair ─────────────────────────
// Somebody's painted it on cardboard, with a handle and all, and there's a brace on the back of it. It's leaning on a wall. ry: which way the front of it's facing, and lean: how far.
export function cardboard(G) {
  return once(G, `dk-card-${level() > 1}`, () => {
    const m = make(); const [W, H] = [0.92, 2.0]; const P = spot(0, 0, 0); const front = pic('dk-painted', 368, 800, (g) => {
      const r = dicer(7); g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, 368, 800); for (let i = 0; i < 900; i++) { const v = 128 + r() * 60 | 0; g.strokeStyle = `rgba(${v},${v},${v},.5)`; g.lineWidth = 5 + r() * 9; const [x, y] = [r() * 368, r() * 800]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 12, y + 40 + r() * 60); g.stroke(); }
      const wob = (x, y, w, h, l = 8, c = '#262626') => { g.strokeStyle = c; g.lineWidth = l; g.lineJoin = 'round'; g.beginPath(); const q = (n) => (r() - 0.5) * n; g.moveTo(x + q(5), y + q(5)); g.lineTo(x + w / 2 + q(4), y + q(6)); g.lineTo(x + w + q(5), y + q(5)); g.lineTo(x + w + q(5), y + h / 2 + q(3)); g.lineTo(x + w + q(5), y + h + q(5)); g.lineTo(x + q(5), y + h + q(5)); g.closePath(); g.stroke(); };
      wob(12, 12, 344, 776, 13); for (const [y, h] of [[60, 250], [350, 120], [510, 240]]) { wob(58, y, 252, h, 9); wob(66, y + 9, 252, h, 4, '#e2e2e2'); } g.fillStyle = '#e8e8e8'; g.beginPath(); g.ellipse(318, 420, 17, 19, 0, 0, TAU); g.fill(); g.strokeStyle = '#1a1a1a'; g.lineWidth = 6; g.stroke(); g.beginPath(); g.moveTo(320, 422); g.lineTo(262, 424); g.stroke(); g.lineWidth = 14; g.stroke(); g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(318, 462, 7, 0, TAU); g.fill();
      // It ran, where there was too much of it on the brush.
      for (const [x, y, l] of [[90, 312, 60], [214, 472, 34], [300, 754, 28]]) { g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + l); g.stroke(); }
    });
    m.quad(front, P(-W / 2, 0, 0.007), P(W / 2, 0, 0.007), P(W / 2, H, 0.007), P(-W / 2, H, 0.007), { uv: [0, 0, 1, 1], sh: 1 }); m.quad('card', P(W / 2, 0, -0.007), P(-W / 2, 0, -0.007), P(-W / 2, H, -0.007), P(W / 2, H, -0.007), { sh: 0.8 }); for (const s of [-1, 1]) block(m, 'card', P, 0.004, H, 0.014, { a: s * W / 2, b: H / 2, r: 0.001, sh: 0.7 }); block(m, 'card', P, W, 0.004, 0.014, { b: H, r: 0.001, sh: 0.8 });
    // The wood behind it: two uprights, one across, and the brace that used to stand on the floor. It's been folded in.
    for (const s of [-1, 1]) block(m, 'plank', P, 0.045, H * 0.96, 0.022, { a: s * W * 0.36, b: H / 2, c: -0.019, r: 0.003, sh: 0.9, along: 'y' }); for (const y of [0.42, 1.5]) block(m, 'plank', P, W * 0.86, 0.045, 0.02, { b: y, c: -0.04, r: 0.003, sh: 0.95 }); { const [a, b] = [[-0.3, 0.44], [0.3, 1.48]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); block(m, 'plank', spot(0, 0.96, -0.06, 0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])), l, 0.045, 0.02, { r: 0.003, sh: 1.05 }); }
    for (const [x, y, a] of [[-0.3, 0.44, 0.7], [0.3, 1.48, 0.7], [0.33, 0.42, 0], [-0.33, 1.5, 0]]) block(m, 'white', spot(x, y, -0.072, 0, 0, a), 0.16, 0.05, 0.002, { r: 0.0005, sh: 0.7 }); stencil(m, (a, b, c) => P(-a, 1.72 + b, -0.009 - c), '2-B FAIR', 0.5, 0.16, 0.9, true); return G.mesh(bake(m, EVEN()));
  });
}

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
// The same outlines on a floor indoors, with a number in front of them. They've been walked on. They go on anything that P's flat against: under(x, z) is the floor.
export const under = (x, z, ry = 0) => { const q = spot(x, 0, z, ry); return (a, b, c) => q(a, c, -b); };
export const feet = (m, P, num = '', { sh = 1.15 } = {}) => {
  const name = pic(`dk-stand-${num}`, 256, 320, (g) => {
    const r = dicer(31 + String(num).length); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 9; g.lineJoin = 'round'; for (const s of [-1, 1]) { g.beginPath(); SHOE.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](128 + s * 52 + s * -a * 1.35 * 330, 214 + b * 1.35 * 330)); g.closePath(); g.stroke(); }
    if (num !== '') { g.font = 'bold 96px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, 128, 62); } g.lineWidth = 8; for (const [a, b, c, d] of [[10, 10, 1, 1], [246, 10, -1, 1], [10, 310, 1, -1], [246, 310, -1, -1]]) { g.beginPath(); g.moveTo(a, b + d * 44); g.lineTo(a, b); g.lineTo(a + c * 44, b); g.stroke(); }
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 70; i++) { g.beginPath(); g.ellipse(r() * 256, r() * 320, 1 + r() * 5, 1 + r() * 3, r() * 3, 0, TAU); g.fill(); }
  }); put(m, name, P, 0, 0, 0.004, 0.78, 0.975, sh);
};
// A word on a wall or on the ground, as big as it has to be: w by h meters, facing the way that P does.
export const stencil = (m, P, text, w, hh, sh = 1, dark = false) => put(m, pic(`dk-w-${text}-${dark}`, Math.round(256 * w / hh), 256, (g, W, H) => { g.fillStyle = dark ? '#111' : '#fff'; g.font = `bold ${text.length > 3 ? 190 : 250}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H * 0.54, W * 0.98); }), P, 0, 0, 0.004, w, hh, sh);
export function plane(m, mat, P, [u0, u1], [v0, v1], n, { step = 1.5, sh = 1, uv = null, holes = [] } = {}) {
  if (u1 - u0 < 1e-3 || v1 - v0 < 1e-3) return; const k = m.scale[mat] || 1; const line = (a, b, more) => { const c = [a, b, ...more.filter((v) => v > a && v < b)]; const q = Math.max(1, Math.round((b - a) / step)); for (let i = 1; i < q; i++) c.push(a + (b - a) * i / q); c.sort((p, r) => p - r); return c.filter((v, i) => !i || v - c[i - 1] > 1e-3); };
  const [U, V] = [line(u0, u1, holes.flatMap((h) => h.slice(0, 2))), line(v0, v1, holes.flatMap((h) => h.slice(2)))]; const S = typeof sh === 'function' ? sh : () => sh; const at = U.map((u) => V.map((v) => [P(u, v), uv ? uv(u, v) : [u / k, v / k], S(u, v)]));
  for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < V.length - 1; j++) { const [x, y] = [(U[i] + U[i + 1]) / 2, (V[j] + V[j + 1]) / 2]; if (holes.some((h) => x > h[0] && x < h[1] && y > h[2] && y < h[3])) continue; const [a, b, c, d] = [at[i][j], at[i + 1][j], at[i + 1][j + 1], at[i][j + 1]]; m.tri(mat, a[0], b[0], c[0], a[1], b[1], c[1], [a[2], b[2], c[2]], n); m.tri(mat, a[0], c[0], d[0], a[1], c[1], d[1], [a[2], c[2], d[2]], n); }
}
// A school corridor, and what it turns into. They go in with the ones that stands.js has got.
Object.assign(SKIN, {
  'dk-dorm': [['wood', 0, 0.95, 0.95], ['plaster', 0.95, 99, 0.98]], 'dk-school': [['wood', 0, 0.95, 1.05], ['plaster', 0.95, 99, 1.05]],
  'dk-paint': [['block', 0, 1.3, 0.6], ['dark', 1.3, 1.335, 3], ['block', 1.335, 99, 0.84]], 'dk-tile': [['tile', 0, 1.8, 1], ['dark', 1.8, 1.83, 3], ['plaster', 1.83, 99, 0.95]], 'dk-low': [['concrete', 0, 99, 0.95]], 'dk-gym': [['wood', 0, 2.2, 0.95], ['plaster', 2.2, 99, 0.8]],
});
