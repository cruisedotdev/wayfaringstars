// The shelves in the lost and found (Agnes Khan's horror; docs/khan/HORROR18.md): sixteen aisles that go back and forth, with everything that isn't an umbrella, and now and then somebody one aisle ahead of her.
//
//   aisles(E, R) → seg for maze.js. She comes in at 0, 0, and the way out's at 0, -DEPTH. R: { seed, slip, tags, order }
//   plan(seed) → { F, walls, bays, ends, lamps }     where everything is, for tools/umbrella-check.mjs as well. F: -1 is the other way around
//
// Aisle i goes along x between X0 and X1, and its middle's at aisleZ(i). Rack j is between aisle j and the next one, and it's got a gap at one end, so there's only the one way to go.
//
// In most of them there's nothing except for what people have lost. When something happens, it's been quiet for a while before that (E.d.rest), and if she runs through here, it's skipped. What there is, and why, is in umbrella_words.js.
// Nobody's ever drawn, because there's nobody there to see.
import { snd } from '../snd.js';
import { mat4 } from '../gl.js';
import { at as put, cord } from '../models.js';
import { turned, block, bar } from '../shape.js';
import { make, grid, wall } from '../stands.js';
import { level } from '../light.js';
import { clamp, ease, bearing, dist, panOf, gentle } from '../view.js';
import { recall } from '../recall.js';
import { ready, paint } from './stairs_kit.js';
import { hung } from './umbrella_hall.js';
import { dice, HEARD, TOUCHED, DARK, HUSH, SAYS, BAGS, AHEAD, MID, LIGHT, GONE, LETTERS, WET, WARM, PHONE, CLOCKS, BEHIND } from './umbrella_words.js';
import { BW, TALL, SHELF, LOOSE, bay, one, label, form, phone, move } from './umbrella_things.js';

export const N = 16; /* it has to be an even number, or the way out's at the wrong end */ const AP = 2.5; export const DEPTH = N * AP; const BAYS = 7; const X0 = -1.3; const GAP = 1.5; const LONG = BW * BAYS + 0.2; const X1 = X0 + LONG + GAP; const H = 3.1; const TAU = Math.PI * 2;
export const aisleZ = (i) => -AP * (i + 0.5); const rackZ = (j) => -AP * (j + 1); const MIDDLE = (X0 + X1) / 2;
export function plan(seed) {
  const r = dice(seed + 41); r(); const F = r() < 0.5 ? 1 : -1; const bays = []; const ends = []; const box = (x0, x1, z0, z1) => ({ x: F * (x0 + x1) / 2, z: (z0 + z1) / 2, hw: (x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, ry: 0 }); const T = 0.2;
  const walls = [box(X0 - T, X0, 0, -DEPTH), box(X1, X1 + T, 0, -DEPTH), box(X0, -1.1, 0, 0.12), box(1.1, X1, 0, 0.12), box(X0, -1.1, -DEPTH - 0.12, -DEPTH), box(1.1, X1, -DEPTH - 0.12, -DEPTH)];
  const put1 = (a, x, z, ry) => bays.push({ a, x: F * x, z, ry });
  for (let b = 0; b < BAYS - 1; b++) { const x = 1.36 + BW * (b + 0.5); put1(0, x, -0.01, Math.PI); put1(N - 1, x, -DEPTH + 0.01, 0); } const e = 1.4 + BW * (BAYS - 1); walls.push(box(1.3, e, -0.45, 0), box(1.3, e, -DEPTH, -DEPTH + 0.45));
  for (let j = 0; j < N - 1; j++) { const from = j % 2 ? X0 + GAP : X0; const z = rackZ(j); for (let b = 0; b < BAYS; b++) { const x = from + 0.1 + BW * (b + 0.5); put1(j, x, z + 0.004, 0); put1(j + 1, x, z - 0.004, Math.PI); } walls.push(box(from, from + LONG, z - 0.44, z + 0.44)); ends.push({ j, x: F * (from + 0.03), z }, { j, x: F * (from + LONG - 0.03), z, far: true }); }
  return { F, walls, bays, ends, box };
}

// What they're going through in the next aisle. Each of them's heard twice.
const NOISE = { shoes: 'umbShoe', boxes: 'umbSlide', bags: 'umbBuckle' };

export function aisles(E0, R) {
  const { G } = E0; ready(G); const { F, walls, bays, ends, box } = plan(R.seed); const K = R.order; const Q = level(); const r = dice(R.seed + 51); r(); const calm = E0.calm; const soft = gentle(); const items = []; const todo = [];
  // Whatever's in an aisle gets as much light as that aisle's got (lv), and that can change, so it's only ever its tint.
  const lv = Array(N).fill(1); const to = Array(N).fill(1); const group = Array.from({ length: N }, () => []); const always = Array.from({ length: N }, () => []);
  const glow = (a) => { const near = (lv[a - 1] || 0) + (lv[a + 1] || 0); const k = lv[a] + 0.045 * near; for (const g of group[a]) g.it.tint = [g.v * k, g.v * k, g.v * k]; const c = lv[a] + 0.09 * near; for (const g of always[a]) g.it.tint = [g.v * c, g.v * c, g.v * c]; };
  const add = (a, it, v = 1, l = group) => { items.push(it); l[a].push({ it, v }); return it; };
  // How bright it is along an aisle: there are two lamps in it.
  const LX = [MIDDLE - 3.4, MIDDLE + 3.4]; const bright = (x) => 0.8 + 0.4 * Math.max(...LX.map((l) => Math.exp(-(((F * x - l) / 1.5) ** 2))));
  const entry = (a) => (a % 2 ? X1 : X0); const way = (a) => (a % 2 ? -1 : 1); const along = (a, d) => F * (entry(a) + way(a) * d); // d meters in from where she comes into it

  // ── the room ──
  const strip = () => { const m = make(); const L = Object.assign(LX.map((x) => ({ x: F * x, y: 2.5, z: 0, i: 1.7, k: 0.3 })), { amb: 0.06 }); const h = AP / 2; const [a, b] = F > 0 ? [X0, X1] : [-X1, -X0]; const st = Q > 1 ? 0.45 : 0.9;
    grid(m, 'screed', (u, v) => [u, 0, -v], [a, b], [-h, h], [0, 1, 0], { step: st }); grid(m, 'concrete', (u, v) => [u, H, v], [a, b], [-h, h], [0, -1, 0], { step: st, sh: 1.4 }); for (const s of [-1, 1]) grid(m, 'block', (u, y) => [s > 0 ? b : a, y, -u], [-h, h], [0, H], [-s, 0, 0], { step: st, sh: 1 });
    for (const z of [-0.42, 0.36]) m.tube('iron', (a + b) / 2, H - 0.06, z, 0.021, b - a, { axis: 'x', seg: 6, sh: 2, cap: false }); for (let x = a + 0.8; x < b; x += 1.6) for (const z of [-0.42, 0.36]) m.box('iron', x, H - 0.03, z, 0.03, 0.06, 0.05, { sh: 2.6 }); return paint(m, L); };
  todo.push(() => { const g = G.mesh(strip(), { cast: false }); for (let a = 0; a < N; a++) add(a, { ...g, m: mat4.at(0, 0, aisleZ(a)) }, 1, always); });
  todo.push(() => { for (const [z, s, a] of [[0, -1, 0], [-DEPTH, 1, N - 1]]) { const m = make(); const [p, q] = F > 0 ? [X0, X1] : [-X1, -X0]; wall(m, (u, y) => [u, y, z], [p, q], H, [0, 0, s], { skin: 'block', holes: [[-1.1, 1.1, 0, 2.4]] }); for (const e of [-1, 1]) m.box('iron', e * 1.13, 1.2, z + s * 0.03, 0.07, 2.4, 0.08, { sh: 1.6 }); m.box('iron', 0, 2.43, z + s * 0.03, 2.34, 0.07, 0.08, { sh: 1.6 }); add(a, G.mesh(paint(m, Object.assign(LX.map((x) => ({ x: F * x, y: 2.5, z: aisleZ(a), i: 1.7, k: 0.3 })), { amb: 0.06 })), { cast: false }), 1, always); } });
  // The end of a rack, and the piece of shelf on one of them, with the bag from somewhere else on it.
  const maskAt = BAGS - 1; const maskEnd = ends.find((e) => e.j === maskAt && !!e.far === (maskAt % 2 === 0)); const out1 = Math.sign(maskEnd.x - F * MIDDLE) || 1;
  todo.push(() => { const m = make(); const P = put(0, 0, 0); m.box('steel', 0, TALL / 2, 0, 0.05, TALL, 0.87, { sh: 0.9, faces: 'nsewt' }); if (Q > 1) for (const y of [0.3, 1.1, 1.95]) for (const e of [-1, 1]) for (const s of [-1, 1]) turned(m, 'iron', put(s * 0.025, y, e * 0.38, 0, 0, -s * Math.PI / 2), [[0, 0.011], [0.005, 0.009]], { seg: 6, sh: 3, caps: '1' });
    const g = G.mesh(paint(m, Object.assign([{ x: 1.4, y: 2.5, z: 1.2, i: 1.2, k: 0.25 }, { x: -1.4, y: 2.5, z: -1.2, i: 1.2, k: 0.25 }], { amb: 0.16 })), { cast: false }); for (const e of ends) add(e.j, { ...g, m: mat4.at(e.x, 0, e.z) }, 0.95, always); });
  todo.push(() => { const m = make(); const P = put(0, 0, 0); m.box('gray', 0, 1.06, 0.125, 0.5, 0.012, 0.25, { sh: 1.5, faces: 'nsewtb' }); m.box('iron', 0, 1.05, 0.25, 0.5, 0.034, 0.005, { sh: 2.4 }); for (const e of [-1, 1]) bar(m, 'iron', P, [[e * 0.2, 0.88, 0.006], [e * 0.2, 0.9, 0.03], [e * 0.2, 1.04, 0.2]], 0.02, 0.005, { up: [1, 0, 0], sh: 2.4 }); maskBag(m, put(-0.02, 1.066, 0.135, 0.12)); add(maskAt + 1, G.mesh(paint(m, Object.assign([{ x: 0.5, y: 2.5, z: 1.3, i: 1.1, k: 0.25 }], { amb: 0.14 })), { cast: false, m: mat4.at(maskEnd.x + out1 * 0.025, 0, maskEnd.z, out1 * Math.PI / 2) }), 1); });
  walls.push({ x: maskEnd.x + out1 * 0.14, z: maskEnd.z, hw: 0.13, hd: 0.25, ry: 0 });
  // ── the lamps, with a cord on the first one ──
  const bulbs = []; const cords = []; const lampX = (a) => [0, 1].map((n) => F * LX[(a % 2) ^ n]);
  todo.push(() => { const s = Q > 1 ? 18 : 9; const m = make(); const P = put(0, 0, 0); turned(m, 'enamel', P, [[0.2, 0.03], [0.17, 0.06], [0.08, 0.17], [0.01, 0.21], [0, 0.214]], { seg: s, sh: 0.7 }); turned(m, 'enamel', P, [[0, 0.212], [0.02, 0.2], [0.09, 0.15], [0.16, 0.05]], { seg: s, sh: 2.4 }); m.tube('dark', 0, 0.2 + (H - 2.92) / 2, 0, 0.007, H - 2.9, { seg: 4, sh: 4, cap: false }); const shade = G.mesh(paint(m, Object.assign([{ x: 0, y: -0.4, z: 0, i: 1, k: 0.6 }], { amb: 0.3 })), { cast: false }); const b = make(); turned(b, 'glow', P, [[0.1, 0.018], [0.07, 0.032], [0.035, 0.036], [0.01, 0.022], [0.002, 0.001]], { seg: 9 }); const bulb = G.mesh(b, { cast: false });
    const c = make(); cord(c, 'white', [[0, 0, 0], [0.002, -0.4, 0.001], [0, -0.78, 0]], 0.0028, { sh: 1.2, n: 4 }); turned(c, 'white', put(0, -0.82, 0), [[0, 0.006], [0.006, 0.012], [0.03, 0.009], [0.044, 0.004]], { seg: 9, sh: 1.5, caps: '0' }); const string = G.mesh(paint(c, Object.assign([{ x: 0.3, y: 0, z: 0.8, i: 1, k: 0.2 }], { amb: 0.4 })), { cast: false });
    for (let a = 0; a < N; a++) lampX(a).forEach((x, n) => { add(a, { ...shade, m: mat4.at(x, 2.72, aisleZ(a)) }, 1.1, always); const q = { ...bulb, m: mat4.at(x, 2.72, aisleZ(a)) }; items.push(q); (bulbs[a] ||= []).push(q); if (!n) { const it = { ...string, tint: [0.7, 0.7, 0.7] }; items.push(it); cords[a] = { it, x: x + 0.17 * way(a) * F, z: aisleZ(a) + 0.02, k: 0, t: -9 }; } }); });

  // ── the shelves ──
  const mine = K.map((_, a) => bays.filter((b) => b.a === a).sort((p, q) => way(a) * F * (p.x - q.x))); const meshes = {}; const stock = (k, v) => (meshes[`${k}${v}`] ||= G.mesh(bay(k, v, { hole: v === 2 ? [SHELF.places[0], -1, 1] : null }), { cast: false })); // the third one of the beds has room for the one that somebody's been in
  // Where there's something to read, or something that's been touched: in the first or the second bay on the left or on the right, so that she sees it as soon as she's around the corner.
  const spot = K.map((k, a) => { const l = mine[a].filter((b) => { const d = Math.abs(b.x - F * entry(a)); return d > 1.6 && d < 4.4; }); return l[Math.floor(r() * l.length)]; });
  const last = mine[N - 1].filter((b) => Math.abs(b.z + DEPTH) < 0.1).at(-1); // the bed that's as long as she is, right before the way out
  K.forEach((k, a) => todo.push(() => { mine[a].forEach((b, i) => { const v = b === spot[a] && k === 'places' ? 2 : i % 2; add(a, { ...(b === last ? stock('hers', 0) : stock(k, v)), m: mat4.at(b.x, 0, b.z, b.ry) }, bright(b.x)); }); }));
  const inBay = (b, x, y, c) => { const s = Math.cos(b.ry); return [b.x + s * x, y, b.z + s * c]; };
  // What hangs, one at a time.
  const bags = []; const ones = {}; const single = (k, v, big) => (ones[`${k}${v}${big}`] ||= G.mesh(one(k, v, big), { cast: false }));
  K.forEach((k, a) => { if (LOOSE[k]) todo.push(() => { for (const b of mine[a]) for (const [n0, y, c, big] of LOOSE[k]) { const n = k === 'bags' ? n0 : Math.max(3, Math.round(n0 * [0.55, 0.75, k === 'coats' ? 0.8 : 1][Q])); const low = y < 1.2; for (let i = 0; i < n; i++) { const w = BW / 2 - 0.05; const gapped = b === spot[a] && low && k === 'coats' && Math.abs(i - n / 2) < 1.2; const x = -w + (i + 0.5) * 2 * w / n + (gapped ? (i < n / 2 ? -0.1 : 0.1) : 0); if (r() < (k === 'bags' ? 0.12 : 0.07) && !(b === spot[a])) continue; const p = inBay(b, x, y, c); const v = Math.floor(r() * 4); const q = { p, ry: b.ry + (k === 'coats' ? (r() < 0.5 ? -1 : 1) * (Math.PI / 2 + (r() - 0.5) * 0.3) : (r() - 0.5) * 0.12), near: b === spot[a], d: Math.abs(p[0] - F * entry(a)), ph: r() * TAU }; q.it = add(a, { ...single(k, v, big) }, bright(b.x) * (0.85 + 0.3 * r())); if (k === 'bags' && low) bags.push(q); hang(q, 0); } } }); });
  const hang = (q, s) => { q.it.m = mat4.at(...q.p, q.ry, 0, s); };

  // ── what there is to read ──
  const S0 = {}; const solo = (a, build, amb = 0.2, v = 1) => { const m = make(); build(m); return add(a, G.mesh(paint(m, Object.assign([{ x: 0.2, y: 1.6, z: 1.2, i: 1.7, k: 0.25 }], { amb })), { cast: false }), v * bright(spot[a].x)); }; const pts = []; const point = (a, p, id, more = {}) => pts.push({ a, x: p[0], z: p[2], y: p[1], id, ...more });
  const aOf = (k) => K.indexOf(k); const P0 = put(0, 0, 0);
  { const a = aOf('coats'); point(a, inBay(spot[a], 0, 0.7, 0.4), 'raincoat'); point(BAGS, inBay(spot[BAGS], 0.2, 0.6, 0.35), 'mine', { find: 'bag' }); }
  { const a = LETTERS; const b = spot[a]; todo.push(() => { solo(a, (m) => { m.box('gray', 0, 0.112, 0.47, BW - 0.02, 0.012, 0.18, { sh: 1.3, faces: 'nsewtb' }); m.box('gray', 0, 0.112, 0.557, BW - 0.02, 0.03, 0.005, { sh: 1.6 }); form(m, put(0.2, 0.12, 0.47, 0.3), 3); form(m, put(-0.3, 0.12, 0.47, -0.2), 2); const Q = put(0.02, 0.1225, 0.5, 0.9); m.tube('varnish', ...Q(0, 0, 0), 0.004, 0.13, { axis: 'z', seg: 6, sh: 2.4, ry: 0.9 }); }, 0.35, 1.1).m = mat4.at(b.x, 0, b.z, b.ry); }); point(a, inBay(b, 0.2, 0.2, 0.44), 'form'); }
  // One of the beds. The blanket's been pushed back, and there's a caramel on it.
  { const a = aOf('places'); const b = spot[a]; const at = mat4.at(...inBay(b, 0, SHELF.places[0], 0.21), b.ry); todo.push(() => { solo(a, (m) => bedOf(m, P0), 0.3).m = at; S0.caramel = solo(a, (m) => caramel(m, P0), 0.3); S0.caramel.m = at; }); point(a, inBay(b, -0.3, 0.4, 0.5), 'caramel'); }
  point(N - 1, inBay(last, -0.3, 0.5, 0.45), 'me'); point(GONE, inBay(spot[GONE], 0, 0.9, 0.42), 'gone');
  point(maskAt + 1, [maskEnd.x + out1 * 0.15, 1.1, maskEnd.z], 'mask', { find: 'mask', end: true });

  // The one that somebody's put down at the end of the aisle, on a hook. There's a hook and a puddle at each of the ends that it's going to be at.
  const hooks = AHEAD.map((j) => { const e = ends.find((q) => q.j === j && !!q.far === (j % 2 === 0)); const s = Math.sign(e.x - F * MIDDLE); return { j, x: e.x + s * 0.15, z: e.z, s }; }); let wet = null;
  todo.push(() => { const L = Object.assign([{ x: 1.2, y: 1.4, z: 0.8, i: 1.5, k: 0.25 }, { x: -1.2, y: 1.4, z: -0.8, i: 1.5, k: 0.25 }], { amb: 0.2 }); const q = make(); q.tube('iron', 0, 0, 0, 0.0085, 0.18, { axis: 'x', seg: 7, sh: 2.6 }); const peg = G.mesh(paint(q, L), { cast: false }); for (const o of hooks) add(o.j, { ...peg, m: mat4.at(o.x - o.s * 0.055, 1.62, o.z) }, 1, always); const m = make(); hung(m, 0, 0, 0, 'paper', { tag: false, turn: 0.3 }); wet = G.mesh(paint(m, L), { cast: false, on: false }); items.push(wet); });
  // The telephone that rings. Its screen's on whenever it does.
  const calling = K[MID] === 'phones' ? mine[MID].filter((b) => { const d = Math.abs(b.x - F * entry(MID)); return d > 6.5 && d < 9.5; })[Math.floor(r() * 2)] : null; const ring = { st: 0, n: 0, t: 0, x: 0, z: 0 };
  if (calling) { const o = inBay(calling, 0.1, SHELF.phones[3], 0.37); [ring.x, , ring.z] = o; todo.push(() => { const at = mat4.at(...o, calling.ry); solo(MID, (m) => phone(m, P0), 0.3).m = at; const m = make(); const Q = move(P0, 0, 0, -0.03, 0, -0.32); m.quad('glow', Q(-0.017, 0.085, 0.0124), Q(0.017, 0.085, 0.0124), Q(0.017, 0.115, 0.0124), Q(-0.017, 0.115, 0.0124), {}); S0.screen = G.mesh(m, { cast: false, on: false, m: at }); items.push(S0.screen); }); }

  const drops = [];
  // The water that goes ahead of her. Somebody carried it through here before anybody thought of putting it on a rail.
  todo.push(() => { for (let a = 0; a < N; a++) { const m = make(); const h = X1 - X0; let d = a ? 0.8 : 1.4; while (d < h - 0.6) { const w = 0.012 + r() ** 3 * 0.05; const x = along(a, d); const z = aisleZ(a) + (r() - 0.5) * 0.3 + (d < 1.4 && a ? AP / 2 * (1.4 - d) : 0) - (d > h - 1.5 ? AP / 2 * (d - h + 1.5) : 0); drop(m, x, 0.003, z, w); if (w > 0.03) for (let i = 0; i < 3; i++) drop(m, x + (r() - 0.5) * w * 4, 0.003, z + (r() - 0.5) * w * 4, 0.009); d += 0.22 + r() * 0.5; } for (const o of hooks) if (o.j === a) { drop(m, o.x, 0.003, o.z, 0.15); for (let i = 0; i < 7; i++) drop(m, o.x + (r() - 0.5) * 0.5, 0.003, o.z + (r() - 0.5) * 0.6, 0.012 + r() * 0.03); } const it = G.mesh(m, { decal: true }); items.push(it); drops[a] = it; } });

  // ── what happens in here ──
  let at = -1; let end = 0; let most = -1; let t = 0; let dark = 0; let swung = -99; let calls = 0; let hush = 0; let asked = false; let heard = false; let ahead = 0; let drip = 1; let behind = false; let ticks = null; let ticking = K[MID] === 'clocks';
  const where = (a, d) => [along(a, d), aisleZ(a)]; const hear = (E, x, z, v) => ({ v: v * (soft ? 0.6 : 1) * clamp(2.4 / (1 + dist(E.cam, x, z) * 0.6), 0.12, 1), pan: panOf(bearing(E.cam, x, z)), far: 2600 });
  // Only the aisle that she's in, and the next one or the last one when she's close enough to that end to see around the corner (e: 1 or -1). The shelves have backs, so there's nothing to see through them.
  const show = (i, e) => { group.forEach((g, a) => { const on = a === i || a === i + e; for (const q of g) q.it.on = on; drops[a].on = on; for (const b of bulbs[a]) b.on = on && to[a] > 0.5; }); if (S0.took) S0.caramel.on = false; };
  const lamp = (E, a, on) => { to[a] = on ? 1 : 0.06; cords[a].t = t; for (const b of bulbs[a]) b.on = on; snd.play('umbCord', hear(E, cords[a].x, cords[a].z, 0.55)); };
  const bell = (E) => { E.d.again = true; snd.play('deskbell', { v: soft ? 0.2 : 0.34, take: 1, far: 1600, pan: panOf(bearing(E.cam, 0, 5)), at: 0.2 }); }; const hush1 = () => { ticks?.forEach((q) => q.stop(0.03)); ticks = null; ticking = false; };
  const S = {
    items, walls, people: [], sound: 'tile', env: { amb: 0.05, fogK: 0.014, fogC: 0.03, fogS: 0.01, snow: 0 }, lights: [0, 1].map(() => ({ x: 0, y: 2.6, z: 0, i: 0.9, k: 0.4, far: 9, cast: false })),
    ports: { in: { x: 0, z: 0, ry: Math.PI, w: 2.2, h: 2.4 }, out: { x: 0, z: -DEPTH, ry: 0, w: 2.2, h: 2.4 } }, next: { out: 'hall' }, K, plan: { F, walls, bays, ends, box }, pts, spot, along, state: () => ({ at, lv: [...lv], dark, heard, t, ahead, behind, ticking, ring }),
    more: null, fresh() { at = -1; },
  };
  // It's all built a bit at a time, and whatever's new belongs to this place from then on.
  { let known = 0; S.more = (ms) => { const s = performance.now(); while (todo.length && performance.now() - s < ms) { todo.shift()(); const l = S.items.splice(known); for (const it of l) E0.add(S, it); known = S.items.length; } if (!todo.length && !S.done) { S.done = true; for (let a = 0; a < N; a++) { cords[a].it.m = mat4.at(cords[a].x, 2.76, cords[a].z); glow(a); } show(-1, 1); } return !todo.length; }; }

  S.leave = (E) => { E.offer(null); ticks?.forEach((q) => q.stop(0.3)); ticks = null; if (behind && !E.d.has && E.cam.z < -DEPTH / 2) { lamp(E, N - 1, false); lv[N - 1] = to[N - 1]; glow(N - 1); } };
  S.step = (E, dt) => {
    const { cam } = E; const A = E.d.A; A.step(); E.d.tick(dt); t += dt; const x = F * cam.x; const i = clamp(Math.floor(-cam.z / AP), 0, N - 1); const d = way(i) > 0 ? x - X0 : X1 - x; const p = d / (X1 - X0); const rest = !E.d.has && E.d.rest(20);
    const e = d > X1 - X0 - 3.5 ? 1 : d < 3.5 ? -1 : 0; if (i !== at || e !== end) show(i, end = e);
    if (i !== at) { at = i; S.links?.out?.seg.far(i < N - 2); /* the hall's behind all of these shelves, and it's 400 things to draw */ lampX(i).forEach((lx, n) => Object.assign(S.lights[n], { x: lx, z: aisleZ(i) })); if (i > most) { most = i; E.d.goal.got(); } }
    // ── what happens, one thing at a time ──
    const next = K[i + 1];
    if (i < BAGS && !heard && d > 2 && p < 0.8 && rest) { heard = true; const o = hear(E, ...where(i + 1, 5), 0.62); snd.play(NOISE[next], o); snd.play(NOISE[next], { ...o, at: 3.4 }); A.tell(HEARD[next]); calls = 14; }
    else if (i === BAGS && swung < 0 && d < 3.5 && rest) { swung = t; snd.play('umbBuckle', { v: 0.25 * (soft ? 0.6 : 1), pan: panOf(bearing(cam, spot[i].x, spot[i].z)), take: 1 }); A.tell(TOUCHED); }
    else if (i === LIGHT - 1 && !dark && p > 0.72 && rest) { dark = 1; lamp(E, LIGHT, false); A.tell(DARK); }
    if (calls > 0) calls -= dt; if (hush > 0 && (hush -= dt) <= 0) A.tell(HUSH); if (swung > 0 && t - swung < 24) for (const q of bags) if (q.near || q.d < 5) hang(q, calm ? 0 : (q.near ? 0.22 : 0.09) * Math.exp((swung - t) / 3.6) * Math.sin((t - swung) * 3.9 + q.ph * 0.3));
    // ── the umbrella that's ahead of her ──
    // It's only ever moved once she's far enough into the next aisle that she can't see the end of this rack any more.
    if (E.d.has) wet.on = false; else { let o = hooks[ahead]; if (o && (i > o.j + 1 || (i === o.j + 1 && d > 4.5))) o = hooks[++ahead]; wet.on = !!o && (i === o.j || i === o.j + 1); if (wet.on) { const k = 2.6 * Math.max(lv[o.j], lv[o.j + 1]); wet.tint = [k, k, k]; wet.m = mat4.at(o.x, 1.62, o.z); drip -= dt; if (drip <= 0 && dist(cam, o.x, o.z) < 7) { drip = 2.8; snd.play('drip', hear(E, o.x, o.z, 0.55)); } if (i === o.j && X1 - X0 - d < 3.4 && ahead < 2 && E.d.rest(8)) A.tell(WET[ahead]); } }
    // ── the telephone, or the clocks ──
    const wait = !E.d.has && E.d.rest(12); if (calling) { const at1 = { ...hear(E, ring.x, ring.z, 0.7), far: i === MID ? false : 2200 }; ring.t += dt; if (!ring.st && i === MID && d > 1 && d < 6 && wait) { ring.st = 1; ring.t = 9; A.tell(PHONE.ring); }
      if (ring.st === 1 && ring.t > 3.2) { ring.t = 0; ring.n += 1; if (ring.n > 7) ring.st = 3; else snd.play('phone', { ...at1, take: 0, rate: 1.4 }); } else if (ring.st === 2 && ring.t > 3.6) { ring.st = 4; ring.t = 0; snd.play('deskbell', { v: 0.12, take: 1, far: 1200 }); bell(E); A.tell(PHONE.on); } else if (ring.st === 3 && ring.t > 4) { ring.st = 5; bell(E); A.tell(PHONE.off); } else if (ring.st === 4 && ring.t > 4.5) { ring.st = 5; snd.play('handset', { ...at1, take: 1, v: 0.4 }); }
      S0.screen.on = i === MID && ((ring.st === 1 && ring.t < 1.7) || ring.st === 2 || ring.st === 4); }
    if (ticking && i > MID + 1) hush1(); else if (ticking) { const k = i === MID ? ease((d + 3) / 5) : i === MID - 1 ? 0.6 * ease((d - 8) / 6) : i === MID + 1 ? 0.6 * ease((7 - d) / 6) : 0; if (k && !ticks) ticks = [1, 1.13].map(() => snd.loop('tick', { v: 0 })); ticks?.forEach((q, n) => q.set({ v: (soft ? 0.4 : 0.6) * k, rate: n ? 1.13 : 1 })); if (i === MID && p > 0.45 && wait) { hush1(); A.tell(CLOCKS.stop); } }
    // ── the light ──
    // From GONE on, somebody's doing the lamps behind her. It never gets to the one that she's in. Once she's got what she came for, they're all back on.
    if (!E.d.has && i >= GONE && d > 4.5 && to[i - 1] > 0.5 && (behind || E.d.rest(5))) { behind = true; lamp(E, i - 1, false); A.tell(BEHIND); } if (behind && E.d.has) { behind = false; to.fill(1); show(i, end); }
    for (let a = 0; a < N; a++) if (Math.abs(lv[a] - to[a]) > 0.004) { lv[a] = calm ? to[a] : lv[a] + (to[a] - lv[a]) * Math.min(1, dt * 14); if (Math.abs(lv[a] - to[a]) <= 0.004) lv[a] = to[a]; for (const b of [a - 1, a, a + 1]) if (b >= 0 && b < N) glow(b); }
    S.lights.forEach((l) => { l.i = 0.9 * lv[i]; }); for (const a of [i, i + 1]) if (a < N) { const c = cords[a]; const u = t - c.t; const s = calm ? 0 : 0.2 * Math.exp(-u / 3) * Math.sin(u * 4.2); if (s || c.k) { c.k = Math.abs(s) < 0.001 ? 0 : s; c.it.m = mat4.at(c.x, 2.76, c.z, 0, c.k, c.k * 0.7); } }
    // ── what she can do ──
    const cd = cords[i]; if (to[i] < 0.5 && dist(cam, cd.x, cd.z) < 1.5) { E.offer('PULL THE CORD', () => lamp(E, i, true)); return; }
    if (ring.st === 1 && i === MID && dist(cam, ring.x, ring.z) < 1.5 && Math.abs(bearing(cam, ring.x, ring.z)) < 0.7) { E.offer('ANSWER IT', () => { ring.st = 2; ring.t = 0; snd.play('press', { v: 0.6 }); E.d.say(SAYS.phone); }); return; }
    { const o = hooks[ahead]; if (wet.on && !A.has(WARM) && (cam.x - o.x) * o.s > -0.1 && dist(cam, o.x, o.z) < 1.3 && Math.abs(bearing(cam, o.x, o.z)) < 0.6) { E.offer('TOUCH IT', () => A.tell(WARM)); return; } }
    let b = null; for (const q of pts) { if (q.a !== i && !(q.end && (q.a - 1 === i))) continue; if (q.id === 'caramel' && S0.took) continue; const l = dist(cam, q.x, q.z); if (l > 1.55 || Math.abs(bearing(cam, q.x, q.z)) > 0.62) continue; const low = q.y < 0.6 ? 0.25 : 0; if (!b || l + low < b.l) b = { q, l: l + low }; }
    if (b?.q.id === 'caramel') { E.offer('TAKE THE CARAMEL', () => { S0.took = true; S0.caramel.on = false; snd.play('pageturn', { v: 0.12, take: 1, rate: 1.7 }); E.d.say(SAYS.caramel); }); return; }
    if (b) { const { q } = b; E.offer(q.id === 'form' ? 'READ IT' : 'READ THE TAG', () => { snd.play('pageturn', { v: 0.2, take: 2 }); E.d.card(q.id); if (q.find) recall.find('umbrella', q.find); }); return; }
    if (calls > 0 && calls < 11 && !asked) { E.offer('CALL OUT', () => { asked = true; calls = 0; hush = 2.6; E.d.say(SAYS.hello); }); return; }
    E.offer('READ THE SLIP', () => E.d.slipCard());
  };
  return S;
}

// Square, made of canvas, with a flap that's got two studs on it, and a strap that's been wound around it.
function maskBag(m, P) { const B = move(P, 0, 0.13, 0); m.pad('cloth', ...B(0, 0, 0), 0.27, 0.25, 0.1, { r: 0.028, sh: 1.35 }); const flap = [[0.262, -0.056], [0.268, 0], [0.262, 0.054], [0.21, 0.064], [0.12, 0.066]]; bar(m, 'cloth', move(P, 0, 0, 0), flap.map(([y, c]) => [0, y, c]), 0.275, 0.007, { up: [0, 0.7, 0.7], sh: 1.6 }); for (const e of [-1, 1]) turned(m, 'brass', move(P, e * 0.075, 0.14, 0.069, 0, Math.PI / 2), [[0, 0.0085], [0.003, 0.007]], { seg: 8, sh: 2.2, caps: '1' }); bar(m, 'cloth', P, [[-0.135, 0.22, 0], [-0.17, 0.12, 0.03], [-0.15, 0.03, 0.07], [-0.05, 0.012, 0.09], [0.08, 0.012, 0.088], [0.16, 0.04, 0.05], [0.165, 0.13, 0.02], [0.135, 0.22, 0]], 0.03, 0.004, { up: [0, 0, 1], sh: 1.1 }); label(m, move(P, 0.06, 0.2, 0.072), { long: 0.05, k: 1.2 }); }
// The bed on the bottom, with its blanket pushed back.
function bedOf(m, P) { m.pad('ticking', 0.06, 0.045, 0, 1.3, 0.085, 0.38, { r: 0.03, sh: 1.1 }); m.pad('linen', -0.42, 0.115, 0, 0.24, 0.07, 0.32, { r: 0.034, sh: 1.2 }); m.pad('wool', 0.38, 0.125, 0.01, 0.5, 0.07, 0.35, { r: 0.034, sh: 1.2, ry: 0.12 }); m.pad('wool', 0.12, 0.105, 0.03, 0.2, 0.036, 0.36, { r: 0.017, sh: 1, ry: -0.25 }); }
// In its paper, on the edge of the pillow.
function caramel(m, P) { const C = move(P, -0.42, 0.152, 0.06, 0.5, 0, 0, 1.6); m.pad('straw', ...C(0, 0.008, 0), 0.042, 0.022, 0.032, { r: 0.008, sh: 2.6, ry: 0.5 }); for (const e of [-1, 1]) m.tri('straw', C(e * 0.013, 0.008, 0), C(e * 0.03, 0.014, 0.01), C(e * 0.03, 0.004, -0.01), [0, 0], [0.02, 0], [0, 0.02], 2.2); }
function drop(m, x, y, z, w) { const n = w > 0.03 ? 12 : 7; for (let i = 0; i < n; i++) { const [a, b] = [i / n * TAU, (i + 1) / n * TAU]; const q = (t) => [x + Math.cos(t) * w * (1 + 0.15 * Math.sin(t * 3 + x * 9)), y, z + Math.sin(t) * w]; m.tri('shade', [x, y, z], q(a), q(b), [0.5, 0.5], [0.5, 0.42], [0.5, 0.42], 1.5); } }
