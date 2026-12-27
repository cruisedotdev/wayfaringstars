// The shelves in the lost and found (Agnes Khan's horror; docs/khan/HORROR18.md): ten aisles that go back and forth, with everything that isn't an umbrella, and somebody who's always one aisle ahead of her.
//
//   aisles(E, R) → seg for maze.js. She comes in at 0, 0, and the way out's at 0, -DEPTH. R: { seed, slip, tags, order }
//   plan(seed) → { F, walls, bays, ends, lamps }     where everything is, for tools/umbrella-check.mjs as well. F: -1 is the other way around
//
// Aisle i goes along x between X0 and X1, and its middle's at aisleZ(i). Rack j is between aisle j and the next one, and it's got a gap at one end, so there's only the one way to go.
//
// Whoever it is (`who`) is in aisle who.a, and she's never in there with them. They're heard, they turn on the light in there, and when she comes around the end of the rack they've gone on to the next one.
// What they've touched is still moving (STIR). It's always something low down, and it's always for somebody small. Nobody's ever drawn, because there's nobody there to see.
import { snd } from '../snd.js';
import { mat4 } from '../gl.js';
import { at as put, cord, shoe } from '../models.js';
import { turned, block, bar } from '../shape.js';
import { make, grid, wall, carton } from '../stands.js';
import { out as unseen } from '../glance.js';
import { level } from '../light.js';
import { clamp, ease, bearing, dist, panOf, gentle } from '../view.js';
import { recall } from '../recall.js';
import { ready, paint } from './stairs_kit.js';
import { dice, HEARD, LEFT, SAYS, SIGN } from './umbrella_words.js';
import { BW, DEEP, TALL, SHELF, LOOSE, bay, one, words, line, label, glasses, phone, teeth, form, move } from './umbrella_things.js';

export const N = 10; const AP = 2.5; export const DEPTH = N * AP; const X0 = -1.3; const X1 = 9.1; const GAP = 1.5; const H = 3.1; const TAU = Math.PI * 2;
export const aisleZ = (i) => -AP * (i + 0.5); const rackZ = (j) => -AP * (j + 1); const MIDDLE = (X0 + X1) / 2;
export function plan(seed) {
  const r = dice(seed + 41); r(); const F = r() < 0.5 ? 1 : -1; const bays = []; const ends = []; const box = (x0, x1, z0, z1) => ({ x: F * (x0 + x1) / 2, z: (z0 + z1) / 2, hw: (x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, ry: 0 }); const T = 0.2;
  const walls = [box(X0 - T, X0, 0, -DEPTH), box(X1, X1 + T, 0, -DEPTH), box(X0, -1.1, 0, 0.12), box(1.1, X1, 0, 0.12), box(X0, -1.1, -DEPTH - 0.12, -DEPTH), box(1.1, X1, -DEPTH - 0.12, -DEPTH)];
  const put1 = (a, x, z, ry) => bays.push({ a, x: F * x, z, ry });
  for (let b = 0; b < 4; b++) { const x = 1.36 + BW * (b + 0.5); put1(0, x, -0.01, Math.PI); put1(N - 1, x, -DEPTH + 0.01, 0); } walls.push(box(1.3, 8.36, -0.45, 0), box(1.3, 8.36, -DEPTH, -DEPTH + 0.45));
  for (let j = 0; j < N - 1; j++) { const from = j % 2 ? X0 + GAP : X0; const z = rackZ(j); for (let b = 0; b < 5; b++) { const x = from + 0.1 + BW * (b + 0.5); put1(j, x, z + 0.004, 0); put1(j + 1, x, z - 0.004, Math.PI); } walls.push(box(from, from + 8.9, z - 0.44, z + 0.44)); ends.push({ j, x: F * (from + 0.03), z }, { j, x: F * (from + 8.87), z, far: true }); }
  return { F, walls, bays, ends, box };
}

// The one that's in the next aisle, by what they're going through.
const NOISE = {
  coats: (o) => snd.play('umbHang', o), shoes: (o) => snd.play('umbShoe', o), boxes: (o) => snd.play(Math.random() < 0.5 ? 'umbSlide' : 'umbBox', o), phones: (o) => { for (let i = 0; i < 4; i++) snd.play('key', { ...o, v: o.v * 0.7, at: i * 0.27 }); }, glasses: (o) => snd.play('umbShoe', { ...o, v: o.v * 0.5, rate: 1.7 }),
  bags: (o) => snd.play('umbBuckle', o), teeth: (o) => snd.play('umbGlass', o), canes: (o) => { for (let i = 0; i < 3; i++) snd.play('umbBox', { ...o, v: o.v * 0.6, rate: 1.7, at: i * 0.21 }); }, letters: (o) => snd.play('writing', { ...o, v: o.v * 1.3 }), places: (o) => snd.play('umbSigh', o),
};

export function aisles(E0, R) {
  const { G } = E0; ready(G); const { F, walls, bays, ends, box } = plan(R.seed); const K = R.order; const Q = level(); const r = dice(R.seed + 51); r(); const calm = E0.calm; const soft = gentle(); const items = []; const todo = [];
  words('umbsigns', Object.values(SIGN)); const nameAt = Object.keys(SIGN);
  // Whatever's in an aisle gets as much light as that aisle's got (lv), and that can change, so it's only ever its tint.
  const lv = Array(N).fill(0.06); const to = Array(N).fill(0.06); const group = Array.from({ length: N }, () => []); const always = Array.from({ length: N }, () => []);
  const glow = (a) => { const near = (lv[a - 1] || 0) + (lv[a + 1] || 0); const k = lv[a] + 0.045 * near; for (const g of group[a]) g.it.tint = [g.v * k, g.v * k, g.v * k]; const c = lv[a] + 0.09 * near; for (const g of always[a]) g.it.tint = [g.v * c, g.v * c, g.v * c]; };
  const add = (a, it, v = 1, l = group) => { items.push(it); l[a].push({ it, v }); return it; };
  // How bright it is along an aisle: there are two lamps in it.
  const LX = [MIDDLE - 2.6, MIDDLE + 2.6]; const bright = (x) => 0.8 + 0.4 * Math.max(...LX.map((l) => Math.exp(-(((F * x - l) / 1.5) ** 2))));
  const entry = (a) => (a % 2 ? X1 : X0); const way = (a) => (a % 2 ? -1 : 1); const along = (a, d) => F * (entry(a) + way(a) * d); // d meters in from where she comes into it

  // ── the room ──
  const strip = () => { const m = make(); const L = Object.assign(LX.map((x) => ({ x: F * x, y: 2.5, z: 0, i: 1.7, k: 0.3 })), { amb: 0.06 }); const h = AP / 2; const [a, b] = F > 0 ? [X0, X1] : [-X1, -X0]; const st = Q > 1 ? 0.45 : 0.9;
    grid(m, 'screed', (u, v) => [u, 0, -v], [a, b], [-h, h], [0, 1, 0], { step: st }); grid(m, 'concrete', (u, v) => [u, H, v], [a, b], [-h, h], [0, -1, 0], { step: st, sh: 1.4 }); for (const s of [-1, 1]) grid(m, 'block', (u, y) => [s > 0 ? b : a, y, -u], [-h, h], [0, H], [-s, 0, 0], { step: st, sh: 1 });
    for (const z of [-0.42, 0.36]) m.tube('iron', (a + b) / 2, H - 0.06, z, 0.021, b - a, { axis: 'x', seg: 6, sh: 2, cap: false }); for (let x = a + 0.8; x < b; x += 1.6) for (const z of [-0.42, 0.36]) m.box('iron', x, H - 0.03, z, 0.03, 0.06, 0.05, { sh: 2.6 }); return paint(m, L); };
  todo.push(() => { const g = G.mesh(strip(), { cast: false }); for (let a = 0; a < N; a++) add(a, { ...g, m: mat4.at(0, 0, aisleZ(a)) }, 1, always); });
  todo.push(() => { for (const [z, s, a] of [[0, -1, 0], [-DEPTH, 1, N - 1]]) { const m = make(); const [p, q] = F > 0 ? [X0, X1] : [-X1, -X0]; wall(m, (u, y) => [u, y, z], [p, q], H, [0, 0, s], { skin: 'block', holes: [[-1.1, 1.1, 0, 2.4]] }); for (const e of [-1, 1]) m.box('iron', e * 1.13, 1.2, z + s * 0.03, 0.07, 2.4, 0.08, { sh: 1.6 }); m.box('iron', 0, 2.43, z + s * 0.03, 2.34, 0.07, 0.08, { sh: 1.6 }); add(a, G.mesh(paint(m, Object.assign(LX.map((x) => ({ x: F * x, y: 2.5, z: aisleZ(a), i: 1.7, k: 0.3 })), { amb: 0.06 })), { cast: false }), 1, always); } });
  // The end of a rack, and the piece of shelf on one of them, with the bag from somewhere else on it.
  const maskAt = 3 + Math.floor(r() * 4); const maskEnd = ends.find((e) => e.j === maskAt && !!e.far === (maskAt % 2 === 0)); const out1 = Math.sign(maskEnd.x - F * MIDDLE) || 1;
  todo.push(() => { const m = make(); const P = put(0, 0, 0); m.box('steel', 0, TALL / 2, 0, 0.05, TALL, 0.87, { sh: 0.9, faces: 'nsewt' }); if (Q > 1) for (const y of [0.3, 1.1, 1.95]) for (const e of [-1, 1]) for (const s of [-1, 1]) turned(m, 'iron', put(s * 0.025, y, e * 0.38, 0, 0, -s * Math.PI / 2), [[0, 0.011], [0.005, 0.009]], { seg: 6, sh: 3, caps: '1' });
    const g = G.mesh(paint(m, Object.assign([{ x: 1.4, y: 2.5, z: 1.2, i: 1.2, k: 0.25 }, { x: -1.4, y: 2.5, z: -1.2, i: 1.2, k: 0.25 }], { amb: 0.16 })), { cast: false }); for (const e of ends) add(e.j, { ...g, m: mat4.at(e.x, 0, e.z) }, 0.95, always); });
  todo.push(() => { const m = make(); const P = put(0, 0, 0); m.box('gray', 0, 1.06, 0.125, 0.5, 0.012, 0.25, { sh: 1.5, faces: 'nsewtb' }); m.box('iron', 0, 1.05, 0.25, 0.5, 0.034, 0.005, { sh: 2.4 }); for (const e of [-1, 1]) bar(m, 'iron', P, [[e * 0.2, 0.88, 0.006], [e * 0.2, 0.9, 0.03], [e * 0.2, 1.04, 0.2]], 0.02, 0.005, { up: [1, 0, 0], sh: 2.4 }); maskBag(m, put(-0.02, 1.066, 0.135, 0.12)); add(maskAt + 1, G.mesh(paint(m, Object.assign([{ x: 0.5, y: 2.5, z: 1.3, i: 2, k: 0.25 }], { amb: 0.2 })), { cast: false, m: mat4.at(maskEnd.x + out1 * 0.025, 0, maskEnd.z, out1 * Math.PI / 2) }), 1); });
  walls.push({ x: maskEnd.x + out1 * 0.14, z: maskEnd.z, hw: 0.13, hd: 0.25, ry: 0 });
  // ── the lamps, with a cord on the first one, and what's written over it ──
  const bulbs = []; const cords = []; const lampX = (a) => [0, 1].map((n) => F * LX[(a % 2) ^ n]);
  todo.push(() => { const s = Q > 1 ? 18 : 9; const m = make(); const P = put(0, 0, 0); turned(m, 'enamel', P, [[0.2, 0.03], [0.17, 0.06], [0.08, 0.17], [0.01, 0.21], [0, 0.214]], { seg: s, sh: 0.7 }); turned(m, 'enamel', P, [[0, 0.212], [0.02, 0.2], [0.09, 0.15], [0.16, 0.05]], { seg: s, sh: 2.4 }); m.tube('dark', 0, 0.2 + (H - 2.92) / 2, 0, 0.007, H - 2.9, { seg: 4, sh: 4, cap: false }); const shade = G.mesh(paint(m, Object.assign([{ x: 0, y: -0.4, z: 0, i: 1, k: 0.6 }], { amb: 0.3 })), { cast: false }); const b = make(); turned(b, 'glow', P, [[0.1, 0.018], [0.07, 0.032], [0.035, 0.036], [0.01, 0.022], [0.002, 0.001]], { seg: 9 }); const bulb = G.mesh(b, { cast: false });
    const c = make(); cord(c, 'white', [[0, 0, 0], [0.002, -0.4, 0.001], [0, -0.78, 0]], 0.0028, { sh: 1.2, n: 4 }); turned(c, 'white', put(0, -0.82, 0), [[0, 0.006], [0.006, 0.012], [0.03, 0.009], [0.044, 0.004]], { seg: 9, sh: 1.5, caps: '0' }); const string = G.mesh(paint(c, Object.assign([{ x: 0.3, y: 0, z: 0.8, i: 1, k: 0.2 }], { amb: 0.4 })), { cast: false });
    for (let a = 0; a < N; a++) lampX(a).forEach((x, n) => { add(a, { ...shade, m: mat4.at(x, 2.72, aisleZ(a)) }, 1.1, always); const q = { ...bulb, m: mat4.at(x, 2.72, aisleZ(a)) }; items.push(q); (bulbs[a] ||= []).push(q); if (!n) { const it = { ...string, tint: [0.7, 0.7, 0.7] }; items.push(it); cords[a] = { it, x: x + 0.17 * way(a) * F, z: aisleZ(a) + 0.02, k: 0, t: -9 }; } }); });
  todo.push(() => { for (let a = 0; a < N; a++) { const m = make(); const ry = -way(a) * F * Math.PI / 2; const P = put(0, 0, 0); block(m, 'steel', P, 1.44, 0.24, 0.02, { sh: 0.8 }); line(m, move(P, 0, 0, 0.011), 'umbsigns', nameAt.indexOf(K[a]), nameAt.length, 1.4, 0.2, 1); for (const e of [-1, 1]) cord(m, 'chrome', [[e * 0.6, 0.11, 0], [e * 0.6, H - 2.42, 0]], 0.0025, { sh: 1, n: 3 }); const it = G.mesh(paint(m, Object.assign([{ x: 0, y: 0.3, z: 1.4, i: 1, k: 0.2 }], { amb: 0.3 })), { cast: false, m: mat4.at(along(a, 3.5), 2.46, aisleZ(a), ry) }); add(a, it, 0.9, always); } });

  // ── the shelves ──
  // Three kinds of each one, and it's only the third that's got room on it for something that moves.
  const mine = K.map((_, a) => bays.filter((b) => b.a === a).sort((p, q) => way(a) * F * (p.x - q.x))); const HOLE = { shoes: [0.1, -0.3, 0.1], boxes: [0.08, -0.86, -0.2], phones: [0.3, -0.24, 0.24], teeth: [0.3, -0.2, 0.2], places: [0.3, -1, 1], canes: null }; const meshes = {}; const stock = (k, v) => (meshes[`${k}${v}`] ||= G.mesh(bay(k, v, { hole: v === 2 ? HOLE[k] : null }), { cast: false }));
  // Where the thing is that's been touched: in the first or the second bay on the left or on the right, so that she sees it as soon as she's around the corner.
  const spot = K.map((k, a) => { const l = mine[a].filter((b) => { const d = Math.abs(b.x - F * entry(a)); return d > 1.6 && d < 4.4; }); return l[Math.floor(r() * l.length)]; });
  K.forEach((k, a) => todo.push(() => { mine[a].forEach((b, i) => { const v = b === spot[a] && HOLE[k] ? 2 : i % 2; add(a, { ...stock(k, v), m: mat4.at(b.x, 0, b.z, b.ry) }, bright(b.x)); }); }));
  const inBay = (b, x, y, c) => { const s = Math.cos(b.ry); return [b.x + s * x, y, b.z + s * c]; };
  // What hangs, one at a time.
  const loose = K.map(() => []); const ones = {}; const single = (k, v, big) => (ones[`${k}${v}${big}`] ||= G.mesh(one(k, v, big), { cast: false }));
  K.forEach((k, a) => { if (LOOSE[k]) todo.push(() => { for (const b of mine[a]) for (const [n0, y, c, big] of LOOSE[k]) { const n = k === 'bags' ? n0 : Math.max(3, Math.round(n0 * [0.55, 0.75, 1][Q])); const low = y < 1.2; for (let i = 0; i < n; i++) { const w = BW / 2 - 0.05; const gapped = b === spot[a] && low && k === 'coats' && Math.abs(i - n / 2) < 1.2; const x = -w + (i + 0.5) * 2 * w / n + (gapped ? (i < n / 2 ? -0.1 : 0.1) : 0); if (r() < (k === 'bags' ? 0.12 : 0.07) && !(b === spot[a])) continue; const p = inBay(b, x, y, c); const v = Math.floor(r() * 4); const q = { p, ry: b.ry + (k === 'coats' ? (r() < 0.5 ? -1 : 1) * (Math.PI / 2 + (r() - 0.5) * 0.3) : (r() - 0.5) * 0.12), k, low, near: b === spot[a], d: Math.abs(p[0] - F * entry(a)), ph: r() * TAU, was: 1 }; q.it = add(a, { ...single(k, v, big) }, bright(b.x) * (0.85 + 0.3 * r())); loose[a].push(q); hang(q, 0); } } }); });
  const hang = (q, s) => { if (!s && q.was === 0) return; q.was = s; q.it.m = q.k === 'coats' ? mat4.at(...q.p, q.ry, s * Math.sign(Math.sin(q.ry)), 0) : mat4.at(...q.p, q.ry, 0, s); };
  // The glasses are one at a time, too. They turn.
  const eyes = []; { const a = K.indexOf('glasses'); todo.push(() => { const g = [0, 1].map((v) => { const m = make(); const P = put(0, 0, 0, 0, 0, 0, 1.25); glasses(m, P, { mat: v ? 'varnish' : 'black', r: v ? 0.027 : 0.023 }); return G.mesh(paint(m, Object.assign([{ x: 0, y: 1, z: 1.2, i: 1.5, k: 0.25 }], { amb: 0.2 })), { cast: false }); }); const n = [3, 4, 5][Q]; for (const b of mine[a]) { const set = { b, l: [], box: [b.x - BW / 2, b.x + BW / 2, 0.3, 2.05, b.z - (b.ry ? DEEP + 0.1 : 0), b.z + (b.ry ? 0 : DEEP + 0.1)] }; for (const y of SHELF.glasses) for (let i = 0; i < n; i++) { if (r() < 0.06) continue; const p = inBay(b, -0.82 + (i + 0.5) * 1.64 / n + (r() - 0.5) * 0.06, y + 0.001, 0.31); const e = { p, ry: b.ry, it: add(a, { ...g[r() < 0.6 ? 0 : 1] }, bright(b.x)) }; e.it.m = mat4.at(...p, b.ry + (r() - 0.5) * 0.2); set.l.push(e); } eyes.push(set); } }); }

  // ── what's been touched ──
  const S0 = {}; const solo = (a, build, amb = 0.2, v = 1) => { const m = make(); build(m); return add(a, G.mesh(paint(m, Object.assign([{ x: 0.2, y: 1.6, z: 1.2, i: 1.7, k: 0.25 }], { amb })), { cast: false }), v * bright(spot[a].x)); }; const pts = []; const point = (a, p, id, more = {}) => pts.push({ a, x: p[0], z: p[2], y: p[1], id, ...more });
  const aOf = (k) => K.indexOf(k); const P0 = put(0, 0, 0); const other = (a, i) => { const l = mine[a].filter((b) => b !== spot[a] && Math.abs(b.x - spot[a].x) > 1); return l[(i + Math.floor(r() * 97)) % l.length]; };
  { const a = aOf('coats'); const b = spot[a]; point(a, inBay(b, 0, 0.7, 0.4), 'raincoat'); point(a, inBay(other(a, 0), 0, 1.5, 0.4), 'coat'); }
  { const a = aOf('shoes'); const b = spot[a]; const p = inBay(b, -0.1, 0, 0.74); todo.push(() => { S0.shoe = { it: solo(a, (m) => { shoe(m, 0, 0, 0, 0, { k: 0.62, sh: 1.5 }); label(m, put(0.03, 0.04, -0.03), { long: 0.03, k: 0.7, turn: 0.6 }); }, 0.35, 1.2), p, ry: b.ry + 2.2 }; }); point(a, p, 'small'); point(a, inBay(other(a, 1), 0, 1.4, 0.4), 'heel'); }
  { const a = aOf('boxes'); const b = spot[a]; todo.push(() => { S0.box = { it: solo(a, (m) => { carton(m, 0, 0, 0, 0.5, 0.32, 0.34, { open: true, kind: 1, sh: 1.1 }); label(m, put(0.1, 0.26, 0.176), { long: 0.04 }); }, 0.3), b }; }); point(a, inBay(b, -0.5, 0.3, 0.5), 'box'); }
  { const a = aOf('phones'); const [b, c] = [spot[a], other(a, 2)]; const [p, q] = [inBay(b, 0, SHELF.phones[0], 0.29), inBay(c, 0.1, SHELF.phones[3], 0.3)]; todo.push(() => { const f = (kind) => solo(a, (m) => { phone(m, P0, { kind, sh: 1.2, lit: true }); label(m, put(0.03, 0.05, 0.02), { long: 0.02, k: 0.6 }); }, 0.4); S0.phone = { it: f(1), p, ry: b.ry }; S0.other = { it: f(0), p: q, ry: c.ry }; }); point(a, p, 'phone', { ring: true }); }
  { const a = aOf('glasses'); point(a, inBay(other(a, 3), 0, 1.4, 0.4), 'frames'); }
  { const a = aOf('bags'); point(a, inBay(spot[a], 0.2, 0.6, 0.35), 'mine', { find: 'bag' }); }
  { const a = aOf('teeth'); const b = spot[a]; const p = inBay(b, 0, SHELF.teeth[0], 0.3); todo.push(() => { S0.cup = { it: solo(a, (m) => teeth(m, P0, { open: 0.55 }), 0.4, 1.2), p, ry: b.ry }; }); point(a, p, 'teeth'); point(a, inBay(other(a, 4), 0, 1.8, 0.2), 'ring'); }
  { const a = aOf('canes'); const l = mine[a].filter((b) => b !== spot[a]); point(a, inBay(l[Math.floor(l.length / 2)], 0, 0.5, 0.4), 'leg'); }
  { const a = aOf('letters'); const b = spot[a]; const p = inBay(b, 0.2, 0.2, 0.44); todo.push(() => { S0.pencil = { it: solo(a, (m) => { m.tube('varnish', 0, 0, 0, 0.004, 0.13, { axis: 'z', seg: 6, sh: 2.4 }); m.tube('dark', 0, 0, 0.069, 0.004, 0.012, { axis: 'z', seg: 6, r2: 0.0006, sh: 3 }); }, 0.4), b }; S0.sheet = solo(a, (m) => { m.box('gray', 0, 0.112, 0.47, BW - 0.02, 0.012, 0.18, { sh: 1.3, faces: 'nsewtb' }); m.box('gray', 0, 0.112, 0.557, BW - 0.02, 0.03, 0.005, { sh: 1.6 }); form(m, put(0.2, 0.12, 0.47, 0.3), 3); form(m, put(-0.3, 0.12, 0.47, -0.2), 2); }, 0.35, 1.1); S0.sheet.m = mat4.at(b.x, 0, b.z, b.ry); }); point(a, p, 'form'); }
  { const a = aOf('places'); const b = spot[a]; todo.push(() => { S0.empty = { it: solo(a, (m) => { label(m, P0, { long: 0.09, k: 1.4 }); }, 0.4, 1.2), p: inBay(b, -0.12, 0.288, DEEP + 0.012), ry: b.ry }; solo(a, (m) => bedOf(m, P0), 0.3).m = mat4.at(...inBay(b, 0, SHELF.places[0], 0.21), b.ry); }); point(a, inBay(b, 0, 0.4, 0.5), 'empty', { sweet: true }); point(a, inBay(other(a, 5), 0, 1.0, 0.45), 'boy'); }
  point(maskAt + 1, [maskEnd.x + out1 * 0.15, 1.1, maskEnd.z], 'mask', { find: 'mask', end: true });

  const drops = [];
  // The water that goes ahead of her. Somebody carried it through here before anybody thought of putting it on a rail.
  todo.push(() => { for (let a = 0; a < N; a++) { const m = make(); const h = X1 - X0; let d = a ? 0.8 : 1.4; while (d < h - 0.6) { const w = 0.012 + r() ** 3 * 0.05; const x = along(a, d); const z = aisleZ(a) + (r() - 0.5) * 0.3 + (d < 1.4 && a ? AP / 2 * (1.4 - d) : 0) - (d > h - 1.5 ? AP / 2 * (d - h + 1.5) : 0); drop(m, x, 0.003, z, w); if (w > 0.03) for (let i = 0; i < 3; i++) drop(m, x + (r() - 0.5) * w * 4, 0.003, z + (r() - 0.5) * w * 4, 0.009); d += 0.22 + r() * 0.5; } const it = G.mesh(m, { decal: true }); items.push(it); drops[a] = it; } });

  // ── what happens in here ──
  let at = -1; let most = -1; let t = 0; let gap = 3; let who = null; let hush = 0; let asked = 0; let ring = null; let call = 0; let dark = 0; let steps = null; const stir = Array(N).fill(-99); const read = new Set(); let turned2 = 0; const D = 4 + Math.floor(r() * 2);
  const where = (a, d) => [along(a, d), aisleZ(a)]; const hear = (E, x, z, v) => ({ v: v * (soft ? 0.6 : 1) * clamp(2.4 / (1 + dist(E.cam, x, z) * 0.6), 0.12, 1), pan: panOf(bearing(E.cam, x, z)), far: 2600 });
  const show = (i) => { group.forEach((g, a) => { const on = Math.abs(a - i) < 2; for (const q of g) q.it.on = on; drops[a].on = on; }); };
  const lamp = (E, a, on, quiet) => { if (a >= N) return; to[a] = on ? 1 : 0.06; cords[a].t = t; for (const b of bulbs[a]) b.on = on; if (!quiet) snd.play('umbCord', hear(E, cords[a].x, cords[a].z, 0.55)); };
  const S = {
    items, walls, people: [], sound: 'tile', env: { amb: 0.05, fogK: 0.014, fogC: 0.03, fogS: 0.01, snow: 0 }, lights: [0, 1].map(() => ({ x: 0, y: 2.6, z: 0, i: 0.9, k: 0.4, far: 9, cast: false })),
    ports: { in: { x: 0, z: 0, ry: Math.PI, w: 2.2, h: 2.4 }, out: { x: 0, z: -DEPTH, ry: 0, w: 2.2, h: 2.4 } }, next: { out: 'hall' }, K, plan: { F, walls, bays, ends, box }, pts, spot, state: () => ({ at, most, who: who && { ...who }, lv: [...lv], dark, t, read: [...read] }), along, D, lit: (a) => { to[a] = 1; for (const b of bulbs[a]) b.on = true; },
    fresh(E) { at = most = -1; t = 0; gap = 3; who = { a: 1, d: 4 }; hush = 0; asked = 0; call = 0; dark = 0; steps = null; read.clear(); stir.fill(-99); lv.fill(0.06); to.fill(0.06); },
    more: null,
  };
  // It's all built a bit at a time, and whatever's new belongs to this place from then on.
  { let known = 0; S.more = (ms) => { const s = performance.now(); while (todo.length && performance.now() - s < ms) { todo.shift()(); const l = S.items.splice(known); for (const it of l) E0.add(S, it); known = S.items.length; } if (!todo.length && !S.done) { S.done = true; for (let a = 0; a < N; a++) { for (const b of bulbs[a]) b.on = a < 2; cords[a].it.m = mat4.at(cords[a].x, 2.76, cords[a].z); lv[a] = to[a] = a < 2 ? 1 : 0.06; } for (let a = 0; a < N; a++) glow(a); show(-1); rest(); } return !todo.length; }; }
  const rest = () => { for (let a = 0; a < N; a++) if (stir[a] < 0) moves[K[a]]?.(a, 99); };
  // s: how many seconds it's been since she came around the corner.
  const fade = (s, k = 2.8) => (calm ? 0 : Math.exp(-s / k));
  const moves = {
    coats(a, s) { for (const q of loose[a]) if (q.low && (q.near || q.d < 4.5)) hang(q, (q.near ? 0.3 : 0.12) * fade(s) * Math.sin(s * 5.2 + q.ph * 0.4)); },
    shoes(a, s) { const q = S0.shoe; const u = 0.42 * fade(s, 1.9); q.it.m = mat4.at(q.p[0], 0.002 + 0.02 * u, q.p[2], q.ry, 0, u * Math.sin(s * 9)); },
    boxes(a, s) { const { it, b } = S0.box; const p = inBay(b, -0.52, 0.081, 0.36 + (calm ? 0 : 0.09 * (1 - ease(s / 1.1)))); it.m = mat4.at(p[0], p[1], p[2], b.ry + 0.13 + 0.05 * fade(s, 1) * Math.sin(s * 10)); },
    phones(a, s, E) { for (const q of [S0.phone, S0.other]) { const on = ring === q; const j = on && !calm ? 0.004 * Math.sin(t * 70) * (Math.sin(t * 3.1) > -0.2 ? 1 : 0) : 0; q.it.m = mat4.at(q.p[0] + j, q.p[1] + 0.001, q.p[2], q.ry + j * 3); } },
    bags(a, s) { for (const q of loose[a]) if (q.low && (q.near || q.d < 5)) hang(q, (q.near ? 0.22 : 0.09) * fade(s, 3.6) * Math.sin(s * 3.9 + q.ph * 0.3)); },
    teeth(a, s) { const q = S0.cup; q.it.m = mat4.at(q.p[0], q.p[1] + 0.001, q.p[2], q.ry + 0.4 * fade(s, 2) * Math.sin(s * 11), 0.06 * fade(s, 2) * Math.sin(s * 14)); },
    canes(a, s) { for (const q of loose[a]) { const u = s - 0.3 - q.d / 2.5; hang(q, u > 0 && !calm ? 0.2 * Math.exp(-u / 1.7) * Math.sin(u * 7.5) : 0); } },
    letters(a, s) { const { it, b } = S0.pencil; const u = calm ? 1 : 1 - (1 - clamp(s / 2.1, 0, 1)) ** 2; const p = inBay(b, -0.75 + u * 0.62, 0.1225, 0.5); it.m = mat4.at(...p, b.ry, 0, -u * 0.62 / 0.004 % TAU); },
    places(a, s) { const q = S0.empty; q.it.m = mat4.at(...q.p, q.ry, 0, 0.35 * fade(s, 4) * Math.sin(s * 4.2)); },
  };
  const arrive = (E, i) => {
    const A = E.d.A; const k = K[i]; most = i; stir[i] = t; E.d.goal.got(); A.tell(LEFT[k]); const v = hear(E, spot[i].x, spot[i].z, 0.5); if (!i) A.tell('There are drops of water on the floor, and they go down the aisle.'); if (i === 3) A.whisper(SAYS.low);
    if (k === 'coats') snd.play('umbHang', { ...v, far: false, take: 1, v: v.v * 0.5 }); if (k === 'shoes') for (const n of [0, 0.34, 0.6]) snd.play('umbShoe', { ...v, far: false, v: v.v * (0.5 - n * 0.5), rate: 1.3, at: n }); if (k === 'boxes') snd.play('umbSlide', { ...v, far: false, take: 1 }); if (k === 'teeth') snd.play('umbGlass', { ...v, far: false, take: 4, v: v.v * 0.6 }); if (k === 'letters') snd.play('umbPencil', { ...v, far: false }); if (k === 'bags') snd.play('umbBuckle', { ...v, far: false, v: v.v * 0.5, take: 1 });
    if (k === 'canes') for (let n = 0; n < 15; n++) { const p = where(i, 0.8 + n * 0.62); snd.play('umbBox', { v: 0.22 * (soft ? 0.6 : 1), pan: panOf(bearing(E.cam, ...p)), rate: 1.6 + (n % 3) * 0.14, at: 0.3 + n * 0.25 }); } if (k === 'phones') { ring = S0.other; E.d.buzz = snd.loop('umbBuzz', { v: 0.3 }); }
    if (i === D) dark = 1; if (i === N - 1) { who = null; A.whisper(SAYS.places, true); }
  };

  S.leave = (E) => { E.offer(null); E.d.buzz?.stop(0.2); E.d.buzz = null; ring = null; };
  S.step = (E, dt) => {
    const { cam } = E; const A = E.d.A; A.step(); E.d.tick(dt); t += dt; const x = F * cam.x; const i = clamp(Math.floor(-cam.z / AP), 0, N - 1); const d = way(i) > 0 ? x - X0 : X1 - x; const p = d / (X1 - X0);
    if (i !== at) { at = i; show(i); S.links?.out?.seg.far(i < N - 2); /* the hall's behind all of these shelves, and it's 400 things to draw */ lampX(i).forEach((lx, n) => Object.assign(S.lights[n], { x: lx, z: aisleZ(i) })); while (most < i) arrive(E, most + 1); }
    // ── whoever it is ──
    // They go on when she's most of the way down her aisle, or right away if she's run after them and she's already in theirs.
    if (who && who.a < N && (who.a <= i || (who.a === i + 1 && p > 0.68 && hush <= 0))) {
      if (steps) lamp(E, steps.a, true, true);
      const from = where(who.a, who.d); for (let n = 0; n < 5; n++) snd.play('umbStep', { ...hear(E, from[0], from[1] - n * 0.3, 0.42), at: n * 0.44 }); if (who.a === D) lamp(E, D, false); else to[who.a] = 1; const next = who.a + 1; steps = { t: 2.3, a: next }; who = { a: next, d: 4 }; gap = 5 + Math.random() * 1.5; stir[Math.min(N - 1, next)] = -99;
    }
    if (steps && (steps.t -= dt) <= 0) { if (steps.a < N) lamp(E, steps.a, true); steps = null; }
    if (hush > 0) { hush -= dt; if (hush <= 0) { snd.play('umbSigh', hear(E, ...where(Math.min(N - 1, i + 1), 4), 0.8)); A.tell('Somebody sighs, and then they go on looking.'); gap = 3.4; } } else if (who && who.a === i + 1 && who.a < N && (gap -= dt) <= 0) { who.d = clamp(who.d + (Math.random() - 0.5) * 3.5, 2, 8); NOISE[K[who.a]](hear(E, ...where(who.a, who.d), 0.62)); A.tell(HEARD[K[who.a]]); gap = 3.6 + Math.random() * 3.6; asked ||= 1; }
    // ── the light ──
    for (let a = 0; a < N; a++) if (Math.abs(lv[a] - to[a]) > 0.004) { lv[a] = calm ? to[a] : lv[a] + (to[a] - lv[a]) * Math.min(1, dt * 14); if (Math.abs(lv[a] - to[a]) <= 0.004) lv[a] = to[a]; for (const b of [a - 1, a, a + 1]) if (b >= 0 && b < N) glow(b); }
    S.lights.forEach((l) => { l.i = 0.9 * lv[i]; }); for (const a of [i, i + 1]) if (a < N) { const c = cords[a]; const u = t - c.t; const s = calm ? 0 : 0.2 * Math.exp(-u / 3) * Math.sin(u * 4.2); if (s || c.k) { c.k = Math.abs(s) < 0.001 ? 0 : s; c.it.m = mat4.at(c.x, 2.76, c.z, 0, c.k, c.k * 0.7); } }
    if (dark === 2 && t > S.pulled + 2.4) { dark = 3; lamp(E, D - 1, false); A.tell('The light goes off in the aisle that you just came out of.'); A.whisper(SAYS.cord); }
    // ── what they've touched ──
    for (const a of [i - 1, i]) if (a >= 0 && stir[a] > -90 && t - stir[a] < 24) moves[K[a]]?.(a, t - stir[a], E);
    if (K[i] === 'phones' && ring) { moves.phones(i, 0, E); const near = dist(cam, ring.p[0], ring.p[2]); E.d.buzz?.set({ v: 0.5 * clamp(1.8 / (0.6 + near), 0.1, 1) * (soft ? 0.6 : 1), pan: panOf(bearing(cam, ring.p[0], ring.p[2])) }); if (ring === S0.other && near < 1.5) { ring = null; E.d.buzz?.stop(0.03); E.d.buzz = null; S.again = t + 2.2; } } else if (ring && K[i] !== 'phones') { E.d.buzz?.stop(0.4); E.d.buzz = null; ring = null; }
    if (S.again && t > S.again && K[i] === 'phones' && !call) { S.again = 0; ring = S0.phone; E.d.buzz = snd.loop('umbBuzz', { v: 0.3 }); A.tell('Another one starts, on the bottom shelf.'); }
    if (call > 0) { const c = t - call; if (c > 1.4 && !S.said) { S.said = 1; snd.play('umbSigh', { v: 0.5, far: 1100, take: 1 }); snd.play('umbSigh', { ...hear(E, ...where(Math.min(N - 1, i + 1), d > 4 ? 6 : 4), 0.6), take: 1, at: 0.12 }); A.tell('Somebody’s breathing. It’s coming out of the phone, and it’s coming from the next aisle.'); } if (c > 6.5) { call = -1; snd.play('handset', { v: 0.4, take: 1 }); A.tell('They’ve hung up.'); } }
    // The glasses turn when they can't be seen, and so it's never seen that they do.
    if (K[i] === 'glasses' && (turned2 -= dt) <= 0) { turned2 = 0.25; let n = 0; for (const s of eyes) { const c = { x: cam.x, z: cam.z }; if (unseen(E, [s.box])) { for (const e of s.l) { const w = Math.atan2(c.x - e.p[0], c.z - e.p[2]) - s.b.ry; const y = clamp(Math.atan2(Math.sin(w), Math.cos(w)), -1.25, 1.25); e.it.m = mat4.at(...e.p, s.b.ry + y); } s.did = true; } else if (s.did && d > 3) n += 1; } if (n) { A.tell('The glasses are all facing you now.'); A.whisper(SAYS.glasses); } }
    // ── what she can do ──
    const cd = cords[i]; if (dark === 1 && i === D && lv[D] < 0.5 && dist(cam, cd.x, cd.z) < 1.5) { E.offer('PULL THE CORD', () => { dark = 2; S.pulled = t; lamp(E, D, true); }); return; }
    let b = null; for (const q of pts) { if (q.a !== i && !(q.end && (q.a - 1 === i))) continue; const l = dist(cam, q.x, q.z); if (l > 1.55 || Math.abs(bearing(cam, q.x, q.z)) > 0.62) continue; const low = q.y < 0.6 ? 0.25 : 0; if (!b || l + low < b.l) b = { q, l: l + low }; }
    if (b?.q.ring) { if (ring === S0.phone) { E.offer('ANSWER IT', () => { ring = null; E.d.buzz?.stop(0.02); E.d.buzz = null; call = t; S.said = 0; snd.play('handset', { v: 0.5, take: 0 }); snd.play('line', { v: 0.12 })?.(5); E.W.say(SAYS.phone); }); return; } }
    if (b?.q.sweet) { if (!read.has('empty')) { read.add('empty'); A.tell('The blanket on this one’s been pushed back. There’s a caramel next to the cup, and somebody’s taken the tag off the string.'); A.whisper(SAYS.places); } b = null; }
    if (b) { const { q } = b; const go = () => { read.add(q.id); snd.play('pageturn', { v: 0.2, take: 2 }); E.d.card(q.id); if (q.find) recall.find('umbrella', q.find); }; E.offer(q.id === 'form' ? 'READ IT' : 'READ THE TAG', go); return; }
    if (asked === 1 && who && who.a === i + 1 && i > 0 && hush <= 0) { E.offer('CALL OUT', () => { asked = 2; hush = 4.2; E.W.say(SAYS.hello); A.tell('It goes quiet in the next aisle.'); }); return; }
    E.offer('READ THE SLIP', () => E.d.slipCard());
  };
  return S;
}

// Square, made of canvas, with a flap that's got two studs on it, and a strap that's been wound around it.
function maskBag(m, P) { const B = move(P, 0, 0.13, 0); m.pad('cloth', ...B(0, 0, 0), 0.27, 0.25, 0.1, { r: 0.028, sh: 1.35 }); const flap = [[0.262, -0.056], [0.268, 0], [0.262, 0.054], [0.21, 0.064], [0.12, 0.066]]; bar(m, 'cloth', move(P, 0, 0, 0), flap.map(([y, c]) => [0, y, c]), 0.275, 0.007, { up: [0, 0.7, 0.7], sh: 1.6 }); for (const e of [-1, 1]) turned(m, 'brass', move(P, e * 0.075, 0.14, 0.069, 0, Math.PI / 2), [[0, 0.0085], [0.003, 0.007]], { seg: 8, sh: 2.2, caps: '1' }); bar(m, 'cloth', P, [[-0.135, 0.22, 0], [-0.17, 0.12, 0.03], [-0.15, 0.03, 0.07], [-0.05, 0.012, 0.09], [0.08, 0.012, 0.088], [0.16, 0.04, 0.05], [0.165, 0.13, 0.02], [0.135, 0.22, 0]], 0.03, 0.004, { up: [0, 0, 1], sh: 1.1 }); label(m, move(P, 0.06, 0.2, 0.072), { long: 0.05, k: 1.2 }); }
// The place on the bottom that somebody's been in: the blanket's pushed back, and there's a caramel.
function bedOf(m, P) { m.pad('ticking', 0.06, 0.045, 0, 1.3, 0.085, 0.38, { r: 0.03, sh: 1.1 }); m.pad('linen', -0.42, 0.115, 0, 0.24, 0.07, 0.32, { r: 0.034, sh: 1.2 }); m.pad('wool', 0.38, 0.125, 0.01, 0.5, 0.07, 0.35, { r: 0.034, sh: 1.2, ry: 0.12 }); m.pad('wool', 0.12, 0.105, 0.03, 0.2, 0.036, 0.36, { r: 0.017, sh: 1, ry: -0.25 }); const C = move(P, -0.68, 0.006, 0.17, 0.5); m.pad('straw', ...C(0, 0.008, 0), 0.026, 0.014, 0.02, { r: 0.005, sh: 2.4, ry: 0.5 }); for (const e of [-1, 1]) m.tri('straw', C(e * 0.013, 0.008, 0), C(e * 0.027, 0.012, 0.008), C(e * 0.027, 0.006, -0.008), [0, 0], [0.02, 0], [0, 0.02], 2.2); }
function drop(m, x, y, z, w) { const n = w > 0.03 ? 12 : 7; for (let i = 0; i < n; i++) { const [a, b] = [i / n * TAU, (i + 1) / n * TAU]; const q = (t) => [x + Math.cos(t) * w * (1 + 0.15 * Math.sin(t * 3 + x * 9)), y, z + Math.sin(t) * w]; m.tri('shade', [x, y, z], q(a), q(b), [0.5, 0.5], [0.5, 0.42], [0.5, 0.42], 1.5); } }
