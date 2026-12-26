// The parts under the stands that aren't straight (docs/khan/HORROR13.md). A racecourse is an oval, and so's the building that's on it. They're pieces for maze.js, the same as the
// ones in stands.js, and late.js puts them in between the others.
//
//   oval(G, o, E)      a corridor that goes along with the track. It never stops bending, so she never sees more than a few meters of it. o.len
//   spiral(G, o, E)    a wide ramp, three quarters of the way around a thick round pillar. o.up
//   rotunda(G, o, E)   a round hall with the same door all the way around. The first two that she tries are locked, whichever ones they are, and the one after that isn't
//   vault(G, o, E)     brick, and the ceiling's an arch. It's for the pipes. o.shape: 'arch' | 'pipe'
//   bow(G, o, E)       short, and it goes around a corner, and the walls roll over into the ceiling without an edge
//
// o: { mouth: 'door', end: 'door', skin, flip, seed, clock, glance }, the same as everywhere else. The way in's always a door.
//
//   bendy(l, y) → W    the way that something goes. l: [how long] for a straight bit, [how long, R] for one that turns, to the right when R's more than 0 and to the left when it's less.
//                      y(u): how high the floor is, u meters in. W.P(u, q, h) → [x, y, z]: q is how far to the right of the middle. W.at(u) → { x, z, a }. W.near(x, z) → { u, q }
//   sweep(m, mat, W, [u0, u1], line, o)   the same outline all the way along it. line: [q, h, nq, nh, shade] for each point, and nq, nh is where it faces
//
// Curves have got normals that are twice as long as they should be, and that's what tells gl.js not to put a line on them.
import { at as spot, cord, ring } from './models.js';
import { sub } from './indoors.js';
import { bracket, collar } from './gear.js';
import { holder, rest, rose, prop, stopcock } from './below.js';
import { block } from './shape.js';
import { extinguisher } from './fixtures.js';
import { DW, DH } from './halls.js';
import { clamp, bearing, dist, wrap } from './view.js';
import { make, bake, lampsOf, door, rnd, hazy, nook, SKIN, across, frame, lining, shutDoor, ends, strip, caged, clockAt, thing, put, shadow, piece, mat, materials } from './stands.js';

const TAU = Math.PI * 2; const Q = Math.PI / 2; const mix = (a, b, k) => a + (b - a) * k;

// One lamp that isn't in with the rest of the light, so that it can go out. It does that when she's a long way past it, and she isn't looking (glance.js). f(on)(q, l) draws it.
function fails(G, s, L, H, f) {
  const two = [true, false].map((on) => { const q = make(); const l = []; f(on)(q, l); return [G.mesh(bake(q, L), { on }), l[0]]; }); const l = two[0][1]; const light = { x: l.x, y: l.y, z: l.z, i: l.i, k: l.k, far: 40, tube: true, on: 1, pri: 30 }; s.items.push(two[0][0], two[1][0]); s.lights.push(light);
  const set = (k) => { two[0][0].on = !k; two[1][0].on = !!k; light.i = k ? 0 : l.i; }; (s.turns ||= []).push({ box: [l.x - 1.7, l.x + 1.7, 0, H, l.z - 1.7, l.z + 1.7], saw: 0.4, when: (E) => dist(E.cam, l.x, l.z) > 6.2, do() { set(1); }, back() { set(0); } });
}

// Where something on wheels could be standing, next to one of the walls (follows, in glance.js).
const stands = (W, q) => { const n = Math.floor((W.len - 3.4) / 0.9); const spots = Array.from({ length: n }, (_, i) => { const u = 1.7 + i * 0.9; return [...W.P(u, q, 0), -W.at(u).a + 0.07 * ((i * 5) % 3 - 1)]; }); return { spots, from: Math.floor(n * 0.36) }; };

// ───────────────────────── a way that bends ─────────────────────────
export function bendy(l, y = () => 0) {
  const bits = []; const go = (b, t) => { if (!b.R) return [b.x + Math.sin(b.a) * t, b.z - Math.cos(b.a) * t, b.a]; const a = b.a + t / b.R; return [b.cx - Math.cos(a) * b.R, b.cz - Math.sin(a) * b.R, a]; };
  let [x, z, a, s] = [0, 0, 0, 0]; for (const [n, R = 0] of l) { const b = { u: s, n, R, x, z, a, cx: x + Math.cos(a) * R, cz: z + Math.sin(a) * R }; bits.push(b); [x, z, a] = go(b, n); s += n; }
  const W = { len: s, y, bits, cuts: bits.slice(1).map((b) => b.u),
    at(u) { const b = [...bits].reverse().find((q) => u >= q.u) || bits[0]; const over = u < 0 ? u : u > s ? u - s : 0; const [px, pz, pa] = go(b, clamp(u, 0, s) - b.u); return { x: px + Math.sin(pa) * over, z: pz - Math.cos(pa) * over, a: pa }; },
    P(u, q, h) { const p = W.at(u); return [p.x + Math.cos(p.a) * q, y(u) + h, p.z + Math.sin(p.a) * q]; },
    // Which way something faces that's on the wall, on side s.
    ry(u, s0) { const p = W.at(u); return Math.atan2(-s0 * Math.cos(p.a), -s0 * Math.sin(p.a)); },
    near(px, pz) { let best = null; for (const b of bits) { let t; let q; if (!b.R) { const [dx, dz] = [px - b.x, pz - b.z]; t = dx * Math.sin(b.a) - dz * Math.cos(b.a); q = dx * Math.cos(b.a) + dz * Math.sin(b.a); } else { const g = Math.sign(b.R); const [dx, dz] = [px - b.cx, pz - b.cz]; const mid = b.n / 2 / b.R; t = (wrap(Math.atan2(-dz * g, -dx * g) - b.a - mid) + mid) * b.R; q = b.R - g * Math.hypot(dx, dz); } const c = clamp(t, 0, b.n); const d = Math.abs(t - c) * 3 + Math.abs(q); if (!best || d < best.d - 1e-6) best = { u: b.u + c, q, d }; } return best; } };
  return W;
}
// How far apart the joints in something are, so that nobody can see them.
const lines = (W, [u0, u1], step, more = []) => { const c = [u0, u1, ...W.cuts, ...more].filter((u) => u >= u0 && u <= u1).sort((a, b) => a - b); const out = [u0]; for (const u of c) { const p = out[out.length - 1]; if (u - p < 1e-4) continue; const R = Math.min(...W.bits.map((b) => (b.R && b.u < u - 1e-4 && b.u + b.n > p + 1e-4 ? Math.abs(b.R) : 99))); const n = Math.max(1, Math.ceil((u - p) / Math.min(step, R * 0.085))); for (let i = 1; i <= n; i++) out.push(p + (u - p) * i / n); } return out; };
// flat: the picture that's on it lies on the floor, and it doesn't bend along. long: the grain goes along it. soft: it's round the other way as well. holes: [u0, u1, v0, v1], and v's how far along the outline
export function sweep(m, mt, W, us, line, { step = 0.7, sh = 1, soft = false, flat = false, long = false, v0 = 0, holes = null, more = [], k: grain = 1 } = {}) {
  const k = (m.scale[mt] || 1) * grain; const U = lines(W, us, step, [...more, ...(holes || []).flatMap((h) => [h[0], h[1]])]); const S = typeof sh === 'function' ? sh : () => sh; const V = [v0]; for (let i = 1; i < line.length; i++) V.push(V[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const rows = U.map((u) => { const p = W.at(u); const [c, s] = [Math.cos(p.a), Math.sin(p.a)]; const y = W.y(u); const d = (W.y(u + 0.05) - W.y(u - 0.05)) / 0.1; const bent = W.bits.some((b) => b.R && u >= b.u - 1e-4 && u <= b.u + b.n + 1e-4); return line.map(([q, h, nq, nh, e = 1], i) => { const f = -d * nh; const l = (soft || (bent && Math.abs(nq) > 0.3) ? 2 : 1) / Math.hypot(nq, nh, f); const at = [p.x + c * q, y + h, p.z + s * q]; return [at, [(c * nq + s * f) * l, nh * l, (s * nq - c * f) * l], flat ? [at[0] / k, at[2] / k] : long ? [V[i] / k + v0, u / k] : [u / k, V[i] / k], e * S(u, q, h)]; }); });
  for (let j = 0; j < U.length - 1; j++) for (let i = 0; i < line.length - 1; i++) { const [mu, mv] = [(U[j] + U[j + 1]) / 2, (V[i] + V[i + 1]) / 2]; if (holes?.some((h) => mu > h[0] && mu < h[1] && mv > h[2] && mv < h[3])) continue; const [a, b, c, d] = [rows[j][i], rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1]]; m.tri(mt, a[0], b[0], c[0], a[2], b[2], c[2], [a[3], b[3], c[3]], [a[1], b[1], c[1]]); m.tri(mt, a[0], c[0], d[0], a[2], c[2], d[2], [a[3], c[3], d[3]], [a[1], c[1], d[1]]); }
}
const up = (q0, q1, h = 0, n = 1, k = null) => Array.from({ length: n + 1 }, (_, i) => { const q = mix(q0, q1, i / n); return [q, h, 0, 1, k ? k(q) : 1]; });
const down = (q0, q1, h, n = 1, k = null) => Array.from({ length: n + 1 }, (_, i) => { const q = mix(q0, q1, i / n); return [q, h, 0, -1, k ? k(q) : 1]; });

// What it looks like if it's cut through. on(v) → [q, h, nq, nh]: the right half of it, from the bottom of the wall to the middle of the ceiling, v meters along.
const SHAPE = {
  // Straight up, and then there's a corner.
  flat: (W, H) => ({ W, H, top: H, long: H + W, on: (v) => (v <= H ? [W, v, -1, 0] : [W - (v - H), H, 0, -1]) }),
  // The wall rolls over into the ceiling. r: how round that is
  roll: (W, H, r = 0.8) => { const a = r * Q; const h = H - r; return { W, H, top: h, long: h + a + W - r, on: (v) => { if (v <= h) return [W, v, -1, 0]; if (v < h + a) { const t = (v - h) / r; return [W - r + r * Math.cos(t), h + r * Math.sin(t), -Math.cos(t), -Math.sin(t)]; } return [W - r - (v - h - a), H, 0, -1]; } }; },
  // An arch, on top of a wall that's h high.
  arch: (W, H) => { const h = H - W; return { W, H, top: h, long: h + W * Q, on: (v) => { if (v <= h) return [W, v, -1, 0]; const t = (v - h) / W; return [W * Math.cos(t), h + W * Math.sin(t), -Math.cos(t), -Math.sin(t)]; } }; },
  // A pipe with a floor in it.
  pipe: (W, H) => { const R = (W * W + H * H) / (2 * H); const c = H - R; const t0 = Math.asin(-c / R); return { W: R * 0.93, floor: W, H, top: 0, long: R * (Q - t0), on: (v) => { const t = t0 + v / R; return [R * Math.cos(t), c + R * Math.sin(t), -Math.cos(t), -Math.sin(t)]; } }; },
};
// Both walls and the ceiling. skin: the same ones as in stands.js, and what it says there is how far up it goes. top: what the ceiling's made of
function around(m, W, us, S, { skin = 'block', top = null, sh = 1, holes = {}, step } = {}) {
  const vs = [0.12, 0.35, S.top - 0.25, S.top]; const round = S.top < S.H - 0.01; for (let v = 0.75; v < S.long; v += round ? 0.13 : 0.75) if (!round || v > S.top || v < 1.4) vs.push(v); const end = top ? S.top : S.long;
  const run = (mt, a, b, k, s, o = {}) => { const l = [a, b, ...vs.filter((v) => v > a + 1e-3 && v < b - 1e-3)].sort((p, q) => p - q).filter((v, i, q) => !i || v - q[i - 1] > 0.02 || v === b); const line = l.map((v) => { const [q, h, nq, nh] = S.on(v); return [s * q, h, s * nq, nh, k * (round ? 1 - 0.36 * Math.exp(-v / 0.13) : nook(Math.min(v, S.H), S.H))]; }); sweep(m, mt, W, us, line, { sh, v0: a, soft: round && b > S.top, holes: holes[s], step, ...o }); };
  for (const s of [-1, 1]) { for (const [mt, lo, hi, k] of SKIN[skin] || skin) if (Math.min(hi, end) > lo) run(mt, lo, Math.min(hi, end), k, s); if (top) run(top, S.top, S.long, 0.74, s, { holes: null }); }
}
// What stops her: a lot of short boxes, each of them turned the way that the wall is there. gaps: { [side]: [[u0, u1]] }
function rails(W, [u0, u1], w, { gaps = {}, step = 0.6 } = {}) { const out = []; const U = lines(W, [u0, u1], step); for (let i = 0; i < U.length - 1; i++) for (const s of [-1, 1]) { const u = (U[i] + U[i + 1]) / 2; if (gaps[s]?.some((g) => u > g[0] && u < g[1])) continue; const p = W.at(u); const b = W.bits.find((q) => u >= q.u && u <= q.u + q.n); const l = (U[i + 1] - U[i]) * (b?.R ? Math.abs(b.R - s * w) / Math.abs(b.R) : 1); out.push({ x: p.x + Math.cos(p.a) * s * (w + 0.1), z: p.z + Math.sin(p.a) * s * (w + 0.1), hw: 0.1, hd: l / 2 + 0.03, ry: -p.a }); } return out; }
// Something that's made straight, put somewhere and turned. f(q, l): it goes into q, and its lamps into l
export function turned(m, L, x, y, z, ry, f) {
  const q = make(); const l = []; f(q, l); const [c, s] = [Math.cos(ry), Math.sin(ry)]; for (const [k, a] of q.parts) { const to = m.list(k); const n = to.length; for (let i = 0; i < a.length; i += 9) to.push(x + a[i] * c + a[i + 2] * s, y + a[i + 1], z - a[i] * s + a[i + 2] * c, a[i + 3] * c + a[i + 5] * s, a[i + 4], -a[i + 3] * s + a[i + 5] * c, a[i + 6], a[i + 7], a[i + 8]); for (const [o, p, r] of q.two) if (o === a) m.two.push([to, n + p, n + r]); }
  for (const e of l) L.push({ ...e, x: x + e.x * c + e.z * s, y: y + e.y, z: z - e.x * s + e.z * c, ry: (e.ry || 0) + ry, across: e.long ? (Math.abs(s) > 0.7) !== !!e.across : e.across });
}
// The wall at the far end of it, with a door in it, wherever that is.
export function shutEnd(G, m, W, w, H, { skin, u = W.len } = {}) {
  const p = W.at(u); const y = W.y(u); const at = { x: p.x, y, z: p.z, ry: -p.a }; turned(m, [], p.x, y, p.z, at.ry, (q) => { across(q, 0, -w, w, H, 1, { skin, holes: [[-DW / 2, DW / 2, 0, DH]] }); frame(q, 0, 0, 0, 0); mat(q, 0, 0.6); }); const port = { ...at, w: DW, h: DH, door: { k: 0, open: false } };
  const post = (a, b) => { const c = (a + b) / 2; return { x: p.x + Math.cos(p.a) * c, z: p.z + Math.sin(p.a) * c, hw: (b - a) / 2, hd: 0.05, ry: -p.a }; }; return { port, leaf: door(G, port, at), walls: w > DW / 2 + 0.05 ? [post(-w, -DW / 2 - 0.02), post(DW / 2 + 0.02, w)] : [] };
}
// A wire, a pipe or a rail that goes along with it.
const along = (m, mt, W, [u0, u1], q, h, r, { sh = 1.6, n = r > 0.05 ? 10 : 7, wave = 0, seed = 0, a = [], b = [] } = {}) => cord(m, mt, [...a.map((p) => W.P(...p)), ...lines(W, [u0, u1], 0.45).map((u) => W.P(u, q + wave * Math.sin(u * 1.3 + seed), h + wave * 0.4 * Math.sin(u * 2 + seed))), ...b.map((p) => W.P(...p))], r, { sh, n });
const onto = (m, W, u, mt, q, h, w, hh, d, o = {}) => { const p = W.P(u, q, h); m.box(mt, ...p, w, hh, d, { ry: -W.at(u).a, ...o }); };
// The same for something that's made straight, and that goes along with it: a's the way that she walks, and c's toward the wall on side s.
const go = (W, u, q, h, s = 1) => spot(...W.P(u, q, h), Q - W.at(u).a + (s < 0 ? Math.PI : 0));
// A pipe that comes down out of the ceiling and goes back up into it.
function piped(m, W, [u0, u1], q, r, { h, H, mt = 'iron', sh = 1.6, gap = 1.6 } = {}) { const R = Math.max(0.12, r * 2.2); const turn = (u, s) => [0, 1, 2, 3].map((i) => { const t = i / 4 * Q; return [u + s * R * (1 - Math.cos(t)), q, h + R * (1 - Math.sin(t))]; }); along(m, mt, W, [u0 + R, u1 - R], q, h, r, { sh, a: [[u0, q, H + 0.02], ...turn(u0, 1)], b: [...turn(u1, -1).reverse(), [u1, q, H + 0.02]] }); for (let u = u0 + 0.8, i = 0; u < u1 - 0.5; u += gap, i += 1) { const P = go(W, u, q, h); if (i % 2) collar(m, sub(P, 0, 0, 0, 0, 0, Q), r); else holder(m, sub(P, 0, 0, 0, 0, Q), r, H - h); } }
// The ladder that the cables lie in.
function ladder(m, W, [u0, u1], q, { h, H, w = 0.36, r, n = 5 }) {
  for (const s of [-1, 1]) for (const e of [-1, 1]) sweep(m, 'iron', W, [u0, u1], [[q + s * w / 2 + e * 0.011, h - 0.042, e, 0], [q + s * w / 2 + e * 0.011, h + 0.042, e, 0]], { sh: 1.9 }); for (const s of [-1, 1]) sweep(m, 'iron', W, [u0, u1], down(q + s * w / 2 - 0.011, q + s * w / 2 + 0.011, h - 0.042), { sh: 1.9 });
  for (let u = u0 + 0.15; u < u1; u += 0.3) onto(m, W, u, 'iron', q, h - 0.025, w, 0.018, 0.03, { sh: 1.7, faces: 'nstb' }); for (let u = u0 + 0.6; u < u1 - 0.3; u += 2.4) { onto(m, W, u, 'iron', q, h - 0.055, w + 0.14, 0.03, 0.04, { sh: 2, faces: 'nsewtb' }); for (const s of [-1, 1]) onto(m, W, u, 'iron', q + s * (w / 2 + 0.045), (h + H) / 2 - 0.02, 0.012, H - h + 0.04, 0.012, { sh: 1.8 }); }
  for (let i = 0; i < n; i++) { const d = 0.011 + r() * 0.012; const c = q - w / 2 + 0.05 + (i + 0.3 + r() * 0.4) * (w - 0.1) / n; along(m, 'dark', W, [u0 - 0.2, u1 + 0.2], c, h + d - 0.014, d, { sh: 4 + r() * 5, n: 5, wave: 0.012, seed: r() * 6, a: [[u0 - 0.26, c, H + 0.02], [u0 - 0.24, c, h + 0.1]], b: [[u1 + 0.24, c, h + 0.1], [u1 + 0.26, c, H + 0.02]] }); }
}
// Something to hold on to. s: which wall it's on
function handrail(m, W, [u0, u1], s, w, h = 0.9) { const q = s * (w - 0.075); along(m, 'iron', W, [u0 + 0.1, u1 - 0.1], q, h, 0.019, { sh: 2.6, n: 8, a: [[u0, s * w, h], [u0 + 0.03, s * (w - 0.05), h]], b: [[u1 - 0.03, s * (w - 0.05), h], [u1, s * w, h]] }); const on = (u) => spot(...W.P(u, s * w, h), W.ry(u, s)); for (const u of [u0, u1]) rose(m, on(u), 0.019); for (let u = u0 + 0.7; u < u1 - 0.3; u += 1.6) bracket(m, on(u), 0.075); }
// Where the concrete can move.
const seams = (m, W, S, at) => { for (const u of at) { onto(m, W, u, 'dark', 0, 0.001, 2 * S.W, 0.004, 0.022, { sh: 2.4, faces: 't' }); if (S.top === S.H) { for (const s of [-1, 1]) onto(m, W, u, 'dark', s * (S.W - 0.001), S.H / 2, 0.006, S.H, 0.02, { sh: 2.4, faces: 'ew' }); onto(m, W, u, 'dark', 0, S.H - 0.001, 2 * S.W, 0.006, 0.02, { sh: 2.4, faces: 'b' }); } } };
// A floor with a stripe of something darker along both of the walls.
const floor = (m, W, us, w, { mt = 'vinyl', edge = 'dark', sh = 1, e = 0.14 } = {}) => { const k = (q) => 1 - 0.3 * Math.exp(-(w - Math.abs(q)) / 0.14); sweep(m, mt, W, us, up(-w + e, w - e, 0, 4, k), { sh, flat: true }); for (const s of [-1, 1]) sweep(m, edge, W, us, up(s * (w - e), s * w, 0, 1, k), { sh: edge === 'dark' ? 3 * sh : 0.75 * sh, flat: true }); };
const mouthOf = (G, m, w, H, o) => { mat(m, 0, -0.62); return ends(G, m, -1, -w, w, H, { mouth: 'door', end: 'none', skin: o.skin, gone: o.gone }); };

// ───────────────────────── along the track ─────────────────────────
// It's painted, and there's a line on the floor that they push the carts along, and the line bends as well. There are doors on the outside of it, and all of them are shut.
export function oval(G, o = {}) {
  materials(); const { len = 25, flip = false, seed = 1, clock = null } = o; const r = rnd(seed + 610); const s = flip ? -1 : 1; const skin = o.skin || 'block'; const R = s * (8.6 + r() * 1.8); const W = bendy([[1.1], [len - 2.2, R], [1.1]]); const w = 1.3; const S = SHAPE.flat(w, 2.6); const m = make(); const L = lampsOf(0.05); const N = W.len; const walls = []; const items = []; const dim = make();
  const E0 = mouthOf(G, m, w, S.H, { ...o, skin }); const E1 = shutEnd(G, m, W, w, S.H, { skin }); const { ports } = E0; ports.out = E1.port; walls.push(...E0.walls, ...E1.walls, ...rails(W, [0, N], w)); items.push(...E0.leaves, E1.leaf);
  // The outside's the side that the day's on. There's a band of glass blocks up there, for two stretches of it.
  const day = o.day ?? r() < 0.6; const out = -s; const [d0, d1] = [N * 0.3, N * 0.3 + 2.6]; const panes = day ? [[d0, d1], [N * 0.62, N * 0.62 + 2.6]] : []; const [y0, y1] = [1.42, 2.22];
  around(m, W, [0, N], S, { skin, top: 'concrete', holes: { [out]: panes.map(([a, b]) => [a, b, y0, y1]) } }); for (const [a, b] of panes) { sweep(m, 'daylit', W, [a, b], [[out * (w + 0.1), y0, -out, 0], [out * (w + 0.1), y1, -out, 0]], { sh: 0.95 }); for (const [h, n] of [[y0, 1], [y1, -1]]) sweep(m, 'concrete', W, [a, b], [[out * (w - 0.004), h, 0, n], [out * (w + 0.1), h, 0, n]], { sh: 1.7 }); for (const u of [a, b]) onto(m, W, u, 'concrete', out * (w + 0.05), (y0 + y1) / 2, 0.11, y1 - y0, 0.012, { sh: 1.6 }); for (const h of [y0 - 0.02, y1 + 0.02]) sweep(m, 'white', W, [a - 0.04, b + 0.04], [[out * (w - 0.012), h - 0.02, -out, 0], [out * (w - 0.012), h + 0.02, -out, 0]], { sh: 0.9 }); for (const k of [0.25, 0.75]) { const p = W.P(mix(a, b, k), out * (w - 0.12), 1.82); L.push({ x: p[0], y: p[1], z: p[2], i: 0.55, k: 0.4 }); } }
  floor(m, W, [0, N], w); { const q = -out * 0.34; sweep(m, 'white', W, [0.95, N - 0.95], up(q - 0.035, q + 0.035, 0.0025), { sh: 0.75, flat: true }); }
  const n = Math.max(3, Math.round(N / 5.4)); const goes = o.glance === 'lamp' ? 1 : -1; const lamp = (i, on) => (q0, l0) => { const p = W.at((i + 0.5) * N / n); turned(q0, l0, p.x, 0, p.z, -p.a, (q, l) => strip(q, l, out * -0.18, S.H, 0, { on, i: 1.2, k: 0.36 })); }; for (let i = 0; i < n; i++) { const on = i === 0 || i === n - 1 || r() > 0.28; if (i !== goes) lamp(i, on)(m, L); }
  ladder(m, W, [0.4, N - 0.4], out * (w - 0.36), { h: S.H - 0.24, H: S.H, r, n: 4 }); piped(m, W, [0.36, N - 0.36], -out * (w - 0.18), 0.07, { h: S.H - 0.24, H: S.H, mt: 'cloth', sh: 1.5 }); piped(m, W, [0.6, N - 0.6], -out * (w - 0.36), 0.036, { h: S.H - 0.2, H: S.H, sh: 1.9, gap: 2.1 }); seams(m, W, S, [N * 0.25, N * 0.5, N * 0.75]);
  // Doors, and what's in between them. side: when she looks away, one of the doors that she's gone past is on the other wall (glance.js).
  const at = (u, q = out) => { const p = W.P(u, q * (w - 0.02), 0); return [p[0], p[2], W.ry(u, q)]; }; const doors = panes.length ? [N * 0.18, N * 0.5, N * 0.83] : [N * 0.2, N * 0.42, N * 0.64, N * 0.85]; const swap = o.glance === 'side' ? doors[1] : null; for (const u of doors) if (u !== swap) shutDoor(m, ...at(u)); let turn = null; for (const c of swap ? [[1.4, swap - 0.75], [swap + 0.75, N - 1.4]] : [[1.4, N - 1.4]]) handrail(m, W, c, -out, w);
  if (swap) { const [a, b] = [make(), make()]; shutDoor(a, ...at(swap)); shutDoor(b, ...at(swap, -out)); const [A, B] = [G.mesh(bake(a, L)), G.mesh(bake(b, L), { on: false })]; items.push(A, B); const p = [W.P(swap, out * w, 0), W.P(swap, -out * w, 0)]; turn = { box: [Math.min(p[0][0], p[1][0]) - 0.6, Math.max(p[0][0], p[1][0]) + 0.6, 0, 2.2, Math.min(p[0][2], p[1][2]) - 0.6, Math.max(p[0][2], p[1][2]) + 0.6], saw: 0.4, do() { A.on = false; B.on = true; }, back() { A.on = true; B.on = false; } }; }
  const hose = N * (panes.length ? 0.72 : 0.53); { const p = W.P(hose, out * w, 0); items.push(put(thing(G, 'hose'), L, p[0], p[2], W.ry(hose, out), { h: 0.9, k: 1.1 })); walls.push({ x: p[0], z: p[2], hw: 0.4, hd: 0.2, ry: W.ry(hose, out) }); } { const u = N * 0.33; const p = W.P(u, out * (w - 0.3), 0); const ry = W.ry(u, out); if (!panes.length) { items.push(put(thing(G, 'folded'), L, ...[W.P(u, out * (w - 0.02), 0)].flatMap((q) => [q[0], q[2]]), ry, { h: 0.7 })); walls.push({ x: p[0], z: p[2], hw: 0.24, hd: 0.26, ry }); shadow(dim, p[0], p[2], 0.8, 0.8, { ry }); } }
  const top = W.P(N - 0.012, 0, DH + 0.3); const clocks = clock ? [clockAt(G, m, ...top, -W.at(N).a, { r: 0.15 })] : [];
  items.push(G.mesh(bake(m, L)), G.mesh(dim, { decal: true })); const S1 = piece(o, { items, walls, ports, pair: E0.pair, lights: hazy(L, 13), clocks, loud: 0.5, way: () => [...Array.from({ length: Math.ceil(N / 1.6) }, (_, i) => { const p = W.at((i + 1) * 1.6); return [p.x, p.z]; }).slice(0, -1), [ports.out.x, ports.out.z]] }); S1.W = W; S1.stands = stands(W, -out * (w - 0.36)); if (turn) S1.turns = [turn]; if (goes > 0) fails(G, S1, L, S.H, (on) => lamp(goes, on)); return S1;
}

// ───────────────────────── the ramp ─────────────────────────
// They've got these at every big stadium, so that a lot of people can get out of it at the same time. She's the only one on it.
export function spiral(G, o = {}) {
  materials(); const { flip = false, seed = 1, up: rises = true, clock = null } = o; const r = rnd(seed + 640); const s = flip ? -1 : 1; const skin = o.skin || 'raw'; const w = 1.45; const R = s * 3.75; const turn = Math.abs(R) * Math.PI * 1.5; const [a, b] = [1.3, 1.3 + turn]; const D = (rises ? 1 : -1) * 2.35; const W = bendy([[a], [turn, R], [0.7]], (u) => D * clamp((u - a - 0.3) / (turn - 0.6), 0, 1)); const S = SHAPE.flat(w, 2.7); const N = W.len; const m = make(); const L = lampsOf(0.05); const out = -s;
  const E0 = mouthOf(G, m, w, S.H, { ...o, skin }); const E1 = shutEnd(G, m, W, w, S.H, { skin }); const { ports } = E0; ports.out = E1.port; const walls = [...E0.walls, ...E1.walls, ...rails(W, [0, N], w, { step: 0.4 })];
  // Slots in the outside wall, taller than they're wide, and the day comes in through them.
  const day = o.day ?? r() < 0.7; const slots = []; if (day) for (let i = 0; i < 4; i++) { const u = a + turn * (0.2 + i * 0.17); slots.push([u - 0.16, u + 0.16, 0.95, 2.15]); } around(m, W, [0, N], S, { skin, top: 'concrete', holes: { [out]: slots }, step: 0.5 });
  for (const [p, q, y0, y1] of slots) { const mid = (p + q) / 2; sweep(m, 'daylit', W, [p, q], [[out * (w + 0.16), y0, -out, 0], [out * (w + 0.16), y1, -out, 0]], { sh: 0.95 }); for (const [h, n] of [[y0, 1], [y1, -1]]) sweep(m, 'concrete', W, [p, q], [[out * (w - 0.004), h, 0, n], [out * (w + 0.16), h, 0, n]], { sh: 1.7 }); for (const [u, e] of [[p, 1], [q, -1]]) { const [c0, c1] = [W.P(u, out * (w - 0.004), y0), W.P(u, out * (w + 0.16), y0)]; const h = y1 - y0; m.quad('concrete', c0, c1, [c1[0], c1[1] + h, c1[2]], [c0[0], c0[1] + h, c0[2]], { sh: 1.5 + e * 0.1 }); } const c = W.P(mid, out * (w - 0.1), 1.55); L.push({ x: c[0], y: c[1], z: c[2], i: 0.55, k: 0.42 }); }
  // Rubber on the floor where it's steep, and a curb along both sides so that nothing rolls into the wall.
  floor(m, W, [0, a], w, { mt: 'screed', edge: 'concrete' }); floor(m, W, [b, N], w, { mt: 'screed', edge: 'concrete' }); sweep(m, 'rib', W, [a, b], up(-w + 0.16, w - 0.16, 0, 4), { sh: 1.05, step: 0.4 }); for (const e of [-1, 1]) { sweep(m, 'concrete', W, [a, b], up(e * (w - 0.16), e * w, 0.09, 1), { sh: 1, step: 0.4 }); sweep(m, 'concrete', W, [a, b], [[e * (w - 0.16), 0, -e, 0], [e * (w - 0.16), 0.09, -e, 0]], { sh: 0.7, step: 0.4 }); for (const u of [a, b]) onto(m, W, u, 'concrete', e * (w - 0.08), 0.045, 0.16, 0.09, 0.01, { sh: 0.9 }); } for (const u of [a, b]) onto(m, W, u, 'iron', 0, 0.002, 2 * w - 0.32, 0.006, 0.07, { sh: 2.4, faces: 't' });
  handrail(m, W, [a - 0.2, b + 0.2], out, w, 0.92); handrail(m, W, [a - 0.2, b + 0.2], -out, w, 0.92); handrail(m, W, [a - 0.2, b + 0.2], out, w, 0.55); piped(m, W, [0.4, N - 0.4], out * (w - 0.17), 0.075, { h: S.H - 0.2, H: S.H, mt: 'cloth', sh: 1.5 }); piped(m, W, [0.55, N - 0.6], out * (w - 0.36), 0.03, { h: S.H - 0.13, H: S.H, sh: 2 });
  // The lamps are on the pillar, on the inside of the turn, so there's always one that she can see the light of and not the lamp.
  for (let i = 0; i < 5; i++) { const u = a + turn * (0.04 + i * 0.235); const p = W.P(u, -out * (w - 0.004), 1.95); caged(m, L, ...p, W.ry(u, -out), { on: i === 0 || i === 4 || r() > 0.3, i: 1.15, k: 0.38 }); }
  const top = W.P(N - 0.012, 0, DH + 0.32); const clocks = clock ? [clockAt(G, m, ...top, -W.at(N).a, { r: 0.16 })] : [];
  const S1 = piece(o, { items: [...E0.leaves, E1.leaf, G.mesh(bake(m, L))], walls, ports, pair: E0.pair, lights: hazy(L, 12), clocks, loud: 0.6, ground: (x, z) => W.y(W.near(x, z).u), way: () => [...Array.from({ length: Math.ceil(N / 0.9) }, (_, i) => { const p = W.at(Math.min(N, (i + 1) * 0.9)); return [p.x, p.z]; }).slice(0, -1), [ports.out.x, ports.out.z]] }); S1.W = W; return S1;
}

// ───────────────────────── the round hall ─────────────────────────
// Nine doors, one like the other, and a pillar in the middle that opens up into the ceiling. Once she's walked around it there's no telling which one she came in by.
// It doesn't matter which ones she tries: the first two are locked, and the next one's the way out. That works because they look the same, so the way out can always be
// the one that she's walking up to (trade). It's never more than two of them, and after half a minute it's the next one in any case.
const DOORS = 9; const RIM = 4.9;
export function rotunda(G, o = {}) {
  materials(); const { seed = 1, clock = null, gentle = false } = o; const r = rnd(seed + 670); const skin = o.skin || 'block'; const H = 3.05; const Rw = RIM - 0.07; const m = make(); const L = lampsOf(0.05); const walls = []; const items = []; const len = TAU * Rw;
  // Here it goes along the wall, all the way around, and q is how far in from it she is.
  const W = { len, y: () => 0, bits: [{ u: 0, n: len, R: Rw }], cuts: [], at(u) { const t = u / Rw; return { x: Rw * Math.sin(t), z: -RIM + Rw * Math.cos(t), a: Math.atan2(-Math.cos(t), -Math.sin(t)) }; }, P(u, q, h) { const t = u / Rw; return [(Rw - q) * Math.sin(t), h, -RIM + (Rw - q) * Math.cos(t)]; } }; const all = [0, len];
  const holes = Array.from({ length: DOORS + 1 }, (_, i) => { const u = i / DOORS * len; return [u - DW / 2, u + DW / 2, 0, DH]; }); const roll = 0.6; const top = H - roll; const bend = (n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * Q; return [roll * (1 - Math.cos(t)), top + roll * Math.sin(t), Math.cos(t), -Math.sin(t)]; });
  for (const [mt, lo, hi, k] of SKIN[skin]) { const e = Math.min(hi, top); if (e <= lo) continue; const l = [lo, 0.12, 0.35, 0.75, DH, e].filter((v) => v >= lo && v <= e).sort((a, b) => a - b); sweep(m, mt, W, all, l.map((v) => [0, v, 1, 0, k * (1 - 0.36 * Math.exp(-v / 0.13))]), { v0: lo, holes, step: 0.42 }); if (hi > top) sweep(m, mt, W, all, bend(7).map((q) => [...q, k]), { v0: top, soft: true, step: 0.42 }); }
  sweep(m, 'vinyl', W, all, up(0, Rw - 0.3, 0, 8, (q) => 0.72 - 0.2 * Math.exp(-q / 0.14)), { flat: true, step: 0.42 }); for (const [a, b, mt, k] of [[0.05, 0.19, 'dark', 3], [1.52, 1.58, 'dark', 3.4], [1.66, 1.78, 'white', 0.72], [1.86, 1.92, 'dark', 3.4]]) sweep(m, mt, W, all, up(a, b, 0.0022), { sh: k, flat: true, step: 0.42 });
  // The pillar. It's round, and it doesn't stop where the ceiling starts.
  const c0 = 0.43; const flare = 1.25; const from = H - flare; const trunk = [[Rw - c0 - 0.03, 0, -1, 0], [Rw - c0 - 0.03, 0.12, -1, 0]]; sweep(m, 'dark', W, all, trunk, { sh: 3, step: 1.4 }); sweep(m, 'concrete', W, all, [[Rw - c0, 0.12, -1, 0], [Rw - c0, 1, -1, 0], ...Array.from({ length: 10 }, (_, i) => { const t = i / 9 * Q; return [Rw - c0 - flare * (1 - Math.cos(t)), from + flare * Math.sin(t), -Math.cos(t), -Math.sin(t)]; })], { sh: 1, soft: true, step: 0.6, k: 1 }); sweep(m, 'concrete', W, all, down(roll, Rw - c0 - flare, H, 4), { sh: 0.8, soft: true, flat: true, step: 0.42 });
  // Somewhere to sit down, all the way around it, and it faces all of the doors at the same time.
  { const s = (d, h, a, b) => [Rw - d, h, -a, b]; const rim = [s(1.44, 0.34, 1, -0.3), s(1.47, 0.37, 1, 0), s(1.47, 0.42, 1, 0.2), s(1.435, 0.455, 0.5, 1), s(1.35, 0.465, 0, 1), s(1.02, 0.465, 0, 1), s(0.95, 0.45, -0.4, 1), s(0.93, 0.4, -1, 0)]; // It's in eighteen pieces, and it goes in where one's sewn onto the next.
    const seam = len / 18; const near = Array.from({ length: 19 }, (_, i) => [-0.11, -0.035, 0, 0.035, 0.11].map((e) => i * seam + e)).flat(); sweep(m, 'leather', W, all, rim, { soft: true, sh: (u) => { const d = Math.abs(((u + seam / 2) % seam) - seam / 2); return 1.6 * (1 - 0.62 * Math.exp(-((d / 0.045) ** 2))) * (0.93 + 0.12 * Math.exp(-((d / 0.13 - 1) ** 2) * 4)); }, step: 0.5, more: near }); along(m, 'leather', W, all, Rw - 1.462, 0.436, 0.0075, { sh: 2.6, n: 5 }); sweep(m, 'wood', W, all, [s(1.36, 0, 1, 0), s(1.36, 0.35, 1, 0)], { sh: 1.1, step: 0.5 }); sweep(m, 'dark', W, all, [s(1.375, 0, 1, 0), s(1.375, 0.07, 1, 0)], { sh: 3, step: 0.5 }); for (let i = 0; i < 18; i++) { const u = i / 18 * len; m.box('black', ...W.P(u, Rw - 1.2, 0.4655), 0.007, 0.003, 0.5, { ry: u / Rw, faces: 't' }); m.box('black', ...W.P(u, Rw - 1.4695, 0.395), 0.007, 0.05, 0.004, { ry: u / Rw, faces: 's' }); } }
  // A ring of tubes in the ceiling, with a gap after each of them, and one of them's gone out.
  const dead = 1 + Math.floor(r() * 7); for (let i = 0; i < 8; i++) { const [a, b] = [(i + 0.07) / 8 * len, (i + 0.93) / 8 * len]; const q = 1.72; const on = i !== dead; const tube = (d, w0, h, mt, k) => { const n = 14; const rings = Array.from({ length: n + 1 }, (_, j) => { const u = mix(a, b, j / n); return ring(7, (t) => W.P(u, d + w0 * Math.cos(t), h + w0 * Math.sin(t))); }); m.loft(mt, rings, { sh: k, ends: '01' }); }; sweep(m, 'enamel', W, [a, b], [[q - 0.09, H, -1, 0], [q - 0.09, H - 0.055, -1, 0], [q + 0.09, H - 0.055, 0, -1], [q + 0.09, H, 1, 0]], { sh: 1.4, step: 0.6 }); tube(q - 0.045, 0.014, H - 0.08, on ? 'glow' : 'gray', on ? 1 : 0.5); tube(q + 0.045, 0.014, H - 0.08, on ? 'glow' : 'gray', on ? 1 : 0.5); if (on) for (const k of [0.25, 0.75]) { const p = W.P(mix(a, b, k), q, H - 0.14); L.push({ x: p[0], y: p[1], z: p[2], i: k > 0.5 ? 0.3 : 0.7, k: 0.38, ghost: k > 0.5 }); } }
  // ── the doors ──
  const ports = {}; const leaves = []; const spots = Array.from({ length: DOORS }, (_, k) => { const t = k / DOORS * TAU; return { k, x: RIM * Math.sin(t), z: -RIM + RIM * Math.cos(t), ry: t + Math.PI }; }); const list = []; const start = 3 + Math.floor(r() * 4);
  for (const { k, x, z, ry } of spots) { const p = { k, x, z, ry, w: DW, h: DH, door: { k: 0, open: false, locked: k > 0 } }; if (!k) { ports.in = { ...p, ry: Math.PI }; delete ports.in.door; leaves.push(door(G, ports.in, { x: 0, z: 0, ry: 0 })); } else { ports[k === start ? 'out' : `d${k}`] = p; leaves.push(door(G, p, p)); list.push(p); }
    turned(m, [], x, 0, z, ry, (q) => { frame(q, 0, 0, 0.088, 0); lining(q, 0, 0, -0.03, 0.1); block(q, 'concrete', spot(0, DH + 0.24, 0.085), 0.2, 0.13, 0.02, { r: 0.006, sh: 1.2, skip: 'n' }); for (let i = 0; i < 3; i++) q.box('black', -0.05 + i * 0.05, DH + 0.24, 0.0965, 0.018, 0.07, 0.001, { faces: 's' }); mat(q, 0, 0.66); }); m.tube('concrete', ...W.P((k + 0.5) / DOORS * len, 0, top / 2), 0.085, top, { seg: 14, sh: 0.95, cap: false }); }
  for (let k = 0; k < DOORS; k++) { const a = k / DOORS * len + DW / 2 + 0.02; const b = (k + 1) / DOORS * len - DW / 2 - 0.02; const n = 5; for (let i = 0; i < n; i++) { const u = mix(a, b, (i + 0.5) / n); const t = u / Rw; const d = Rw + 0.1; walls.push({ x: d * Math.sin(t), z: -RIM + d * Math.cos(t), hw: (b - a) / n / 2 + 0.01, hd: 0.1, ry: t }); } }
  for (let i = 0; i < 16; i++) { const t = (i + 0.5) / 16 * TAU; walls.push({ x: 1.38 * Math.sin(t), z: -RIM + 1.38 * Math.cos(t), hw: 0.3, hd: 0.1, ry: t }); }
  // What time it is, on three sides of the pillar.
  const clocks = []; if (clock) { sweep(m, 'dark', W, all, [[Rw - c0, 1.5, 0, -1], [Rw - c0 - 0.05, 1.5, -1, 0], [Rw - c0 - 0.05, 1.86, -1, 0], [Rw - c0, 1.86, 0, 1]], { sh: 4, step: 1 }); const l = [0, 1, 2].map((i) => { const t = 0.35 + i / 3 * TAU; return clockAt(G, m, (c0 + 0.052) * Math.sin(t), 1.68, -RIM + (c0 + 0.052) * Math.cos(t), t, { r: 0.13 }); }); clocks.push({ x: l[0].x, z: l[0].z, items: l.flatMap((q) => q.items), set: (a, b) => l.forEach((q) => q.set(a, b)) }); }
  items.push(...leaves, G.mesh(bake(m, L))); const want = gentle ? 1 : 2; const still = (p) => !p.door.open && !p.door.k && !p.door.jig; const home = list.map((p) => ({ x: p.x, z: p.z, ry: p.ry, k: p.k }));
  const S = piece(o, { items, walls, ports, lights: hazy(L, 14), clocks, loud: 0.45, spots, stands: { spots: spots.map(({ k }) => { const t = (k + 0.5) / DOORS * TAU; const d = Rw - 0.45; return [d * Math.sin(t), 0, -RIM + d * Math.cos(t), t + Q]; }), from: Math.floor(DOORS / 2) },
    fresh() { list.forEach((p, i) => Object.assign(p, home[i])); this.tried = new Set(); this.shut = false; ports.out.door.locked = true; },
    // Which door is the way out, and which one isn't. She can't see any of it, because there's nothing to see.
    trade(E, a, b) { for (const n of ['x', 'z', 'ry', 'k']) [a[n], b[n]] = [b[n], a[n]]; E.rewall(); },
    step(E) {
      const { out } = ports; const D = ports.in.door; if (!this.shut && this.t > 1.6 && D && !D.open && !D.k && E.unseen('in', 2.4)) { this.shut = true; E.seal(this, 'in'); } for (const p of [...list, ports.in]) if (p.door?.jig) this.tried.add(p.k || 0);
      const ok = this.tried.size >= want || this.t > 30; const { cam } = E; const by = list.filter((p) => dist(cam, p.x, p.z) < 2.5 && Math.abs(bearing(cam, p.x, p.z)) < 1.2).sort((a, b) => dist(cam, a.x, a.z) - dist(cam, b.x, b.z))[0];
      if (by && by !== out && ok && !this.tried.has(by.k) && still(by) && still(out)) { this.trade(E, by, out); out.door.tried = false; } else if (by === out && !ok && still(out) && !this.tried.has(out.k)) { const other = list.filter((p) => p !== out && !this.tried.has(p.k) && still(p)).sort((a, b) => dist(cam, b.x, b.z) - dist(cam, a.x, a.z))[0]; if (other) this.trade(E, other, out); }
      out.door.locked = !(ok && !this.tried.has(out.k));
    },
    bot(E) { if (ports.out.door.open) return null; const at = (p) => Math.atan2(p.x, p.z + RIM); const me = at(E.cam); const l = list.filter((p) => !this.tried.has(p.k)).sort((a, b) => Math.abs(wrap(at(a) - me)) - Math.abs(wrap(at(b) - me))); const p = l[0]; if (!p) return null; const d = wrap(at(p) - me); if (Math.abs(d) > 0.22) { const t = me + Math.sign(d) * Math.min(0.5, Math.abs(d)); return [3.1 * Math.sin(t), -RIM + 3.1 * Math.cos(t)]; } return [(RIM - 0.05) * Math.sin(at(p)), -RIM + (RIM - 0.05) * Math.cos(at(p))]; },
    way: () => [[ports.out.x, ports.out.z]] }); return S;
}

// ───────────────────────── where the pipes go ─────────────────────────
// It's older than the rest of it. Nobody's painted it, and it's got water in the bottom.
const highOn = (S, h) => { let [a, b] = [0, S.long]; for (let i = 0; i < 24; i++) { const v = (a + b) / 2; if (S.on(v)[1] < h) a = v; else b = v; } return a; };
// A band that goes all the way over, and stands out from it by d.
function hoop(m, mt, W, S, u, half, d, sh) { const n = 30; const o = Array.from({ length: n + 1 }, (_, i) => S.on(i / n * S.long)); for (const s of [-1, 1]) { const line = o.map(([q, h, a, b]) => [s * (q + a * d), h + b * d, s * a, b]); sweep(m, mt, W, [u - half, u + half], line, { sh, soft: true }); for (const e of [-1, 1]) for (let i = 0; i < n; i++) { const [a, b, c, f] = [o[i], o[i + 1], line[i + 1], line[i]]; const g = u + e * half; m.quad(mt, W.P(g, s * a[0], a[1]), W.P(g, s * b[0], b[1]), W.P(g, c[0], c[1]), W.P(g, f[0], f[1]), { sh: sh * 0.8 }); } } }
export function vault(G, o = {}) {
  materials(); const { flip = false, seed = 1, clock = null } = o; const r = rnd(seed + 700); const s = flip ? -1 : 1; const shape = o.shape || (r() < 0.6 ? 'arch' : 'pipe'); const S = shape === 'arch' ? SHAPE.arch(1.25, 2.72) : SHAPE.pipe(0.95, 2.62); const w = shape === 'arch' ? 1.25 : 1.12; const f = S.floor || 1.25;
  const W = bendy(r() < 0.55 ? [[1.7], [3.4, s * 3.9], [1.8 + r()], [3.4, -s * 3.9], [1.6]] : [[1.6], [6.6, s * 4.2], [2.6 + r()]]); const N = W.len; const m = make(); const wet = make(); const L = lampsOf(0.045); const dim = make();
  const E0 = mouthOf(G, m, S.H > 2.7 ? w : 1.5, S.H, { ...o, skin: 'plain' }); const E1 = shutEnd(G, m, W, S.H > 2.7 ? w : 1.5, S.H, { skin: 'plain' }); const { ports } = E0; ports.out = E1.port; const walls = [...E0.walls, ...E1.walls, ...rails(W, [0, N], w, { step: 0.45 })];
  around(m, W, [0, N], S, { skin: shape === 'arch' ? [['brick', 0, 99, 2.3]] : [['concrete', 0, 99, 0.95]], step: 0.5 }); const gap = shape === 'arch' ? 2.35 : 1.75; const n = Math.round((N - 1.4) / gap); const at = Array.from({ length: n + 1 }, (_, i) => 0.7 + i * (N - 1.4) / n); for (const u of at) hoop(m, shape === 'arch' ? 'concrete' : 'iron', W, S, u, shape === 'arch' ? 0.13 : 0.035, shape === 'arch' ? 0.06 : 0.045, shape === 'arch' ? 1.05 : 1.7);
  // The floor, with a channel in the middle of it that's got a lid on.
  const c = 0.13; const k = (q) => 1 - 0.32 * Math.exp(-(f - Math.abs(q)) / 0.16); for (const e of [-1, 1]) { sweep(m, 'screed', W, [0, N], up(e * c, e * f, 0, 3, k), { flat: true, sh: 0.95 }); sweep(m, 'iron', W, [0, N], up(e * c, e * (c + 0.03), 0.004), { sh: 2.2 }); sweep(m, 'concrete', W, [0, N], [[e * c, -0.14, -e, 0], [e * c, 0, -e, 0]], { sh: 0.35 }); } sweep(m, 'dark', W, [0, N], up(-c, c, -0.12), { sh: 0.8 }); sweep(m, 'grate', W, [0, N], up(-c, c, -0.004), { sh: 1.5 });
  for (let i = 0; i < 5; i++) { const u = 1.4 + r() * (N - 2.8); const q = (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.4); const a = 0.35 + r() * 0.5; const b = 0.2 + r() * 0.2; const l = 26; const O = W.P(u, q, 0.0035); const edge = (t) => { const g = 0.8 + 0.2 * Math.sin(t * 3 + i) + 0.1 * Math.sin(t * 5 + i * 2); return W.P(u + Math.sin(t) * a * g, clamp(q + Math.cos(t) * b * g, -f + 0.02, f - 0.02), 0.0035); }; for (let j = 0; j < l; j++) wet.tri('shade', O, edge(j / l * TAU), edge((j + 1) / l * TAU), [0.5, 0.5], [0.5, 0.26], [0.5, 0.26], 0.55); }
  // Two pipes down the side, on feet, and a wire along the top.
  const side = r() < 0.5 ? -1 : 1; const low = shape === 'arch' ? [[0.42, 0.1, 'cloth', 1.4], [0.72, 0.045, 'iron', 1.8]] : [[0.62, 0.07, 'cloth', 1.4], [0.86, 0.035, 'iron', 1.8]]; for (const [h, q, mt, sh] of low) { const lat = side * (S.on(highOn(S, h))[0] - q - 0.07); along(m, mt, W, [0.02, N - 0.02], lat, h, q, { sh }); for (const u of at) rest(m, go(W, u, lat, h, -side), q, q + 0.07); }
  walls.push(...rails(W, [0.3, N - 0.3], w - 0.3, { step: 0.45 }).filter((_, i) => (i % 2 ? 1 : -1) === side)); { const u = at[Math.floor(at.length / 2)] + gap / 2; const lat = side * (S.on(highOn(S, low[0][0]))[0] - low[0][1] - 0.07); stopcock(m, sub(go(W, u, lat, low[0][0], -side), 0, 0, 0, 0, Q), low[0][1], 0.13, 0.25); }
  along(m, 'dark', W, [0.02, N - 0.02], -side * 0.1, S.H - 0.075, 0.014, { sh: 5 }); // the wire
  // A lamp on every other one of them, on the side where there aren't any pipes.
  const lamps = at.filter((_, i) => i % 2 === 0 || at.length < 5); const goes = o.glance === 'lamp' ? 1 : -1; const lit = shape === 'arch' ? { i: 1.5, k: 0.25 } : { i: 1.15, k: 0.42 }; const lamp = (i, on) => (q, l) => caged(q, l, ...W.P(lamps[i], -side * (S.on(highOn(S, 1.98))[0] - 0.14), 1.98), W.ry(lamps[i], -side), { on, ...lit }); lamps.forEach((u, i) => { const v = S.on(highOn(S, 1.98)); const on = i === 0 || i === lamps.length - 1 || r() > 0.25; onto(m, W, u, 'iron', -side * (v[0] - 0.06), 1.98, 0.17, 0.1, 0.16, { sh: 1.7, faces: 'nsewtb' }); if (i !== goes) lamp(i, on)(m, L); along(m, 'dark', W, [u - 0.02, u + 0.02], -side * 0.1, S.H - 0.06, 0.03, { sh: 5 }); });
  const top = W.P(N - 0.012, 0, DH + 0.27); const clocks = clock ? [clockAt(G, m, ...top, -W.at(N).a, { r: 0.13 })] : [];
  const S1 = piece(o, { items: [...E0.leaves, E1.leaf, G.mesh(bake(m, L)), G.mesh(wet, { decal: true }), G.mesh(dim, { decal: true })], walls, ports, pair: E0.pair, lights: hazy(L, 12), clocks, loud: 0.3, way: () => [...Array.from({ length: Math.ceil(N / 1.2) }, (_, i) => { const p = W.P(Math.min(N, (i + 1) * 1.2), -side * 0.22, 0); return [p[0], p[2]]; }).slice(0, -1), [ports.out.x, ports.out.z]] }); S1.W = W; S1.stands = stands(W, -side * (w - 0.48)); if (goes > 0) fails(G, S1, L, S.H, (on) => lamp(goes, on)); return S1;
}

// ───────────────────────── around a corner ─────────────────────────
// It goes in between two rooms, the same as the ones with corners do (crooked, under.js), and it hasn't got one. what: 'bench' | 'rail'
export function bow(G, o = {}) {
  materials(); const { flip = false, seed = 1, clock = null } = o; const r = rnd(seed + 730); const s = flip ? -1 : 1; const what = o.what || (r() < 0.6 ? 'bench' : 'rail'); const skin = o.skin || 'block'; const w = 1.2; const S = SHAPE.roll(w, 2.62, 0.82); const R = 2.35 + r() * 0.35; const W = bendy([[1.0 + r() * 0.4], [R * Q, s * R], [1.0 + r() * 0.5]]); const N = W.len; const m = make(); const L = lampsOf(0.05); const out = -s; const a = W.bits[1].u; const b = W.bits[2].u;
  const E0 = mouthOf(G, m, w, S.H, { ...o, skin }); const E1 = shutEnd(G, m, W, w, S.H, { skin }); const { ports } = E0; ports.out = E1.port; const walls = [...E0.walls, ...E1.walls, ...rails(W, [0, N], w, { step: 0.4 })]; around(m, W, [0, N], S, { skin, step: 0.3 }); floor(m, W, [0, N], w, { e: 0.1 });
  if (what === 'bench') { const L0 = [a + 0.1, b - 0.1]; // Three boards with a gap in between, and their edges have been sat round.
    for (let j = 0; j < 3; j++) { const [p, q] = [0.028 + j * 0.142, 0.028 + j * 0.142 + 0.12]; const e = (d, h, x, y, k = 1) => [out * (w - d), h, -out * x, y, k]; const board = [e(p, 0.414, -1, 0, 0.35), e(p, 0.449, -1, 0, 0.5), e(p + 0.009, 0.46, 0, 1, 1.1), e(q - 0.011, 0.46, 0, 1, 1.1), e(q, 0.447, 1, 0, 1.25), e(q, 0.414, 1, 0, 0.7)]; sweep(m, 'wood', W, L0, board, { long: true, v0: j * 0.37, sh: 1.3 + 0.12 * (j % 2), step: 0.3 }); for (const u of L0) { const l = board.map(([x, h]) => W.P(u, x, h)); for (let i = 1; i < l.length - 1; i++) m.tri('wood', l[0], l[i], l[i + 1], [0, 0], [0.1, 0], [0.1, 0.1], 1.5); } }
    for (let i = 0; i <= 4; i++) { const u = mix(L0[0] + 0.12, L0[1] - 0.12, i / 4); prop(m, spot(...W.P(u, out * w, 0), W.ry(u, out)), 0.38, 0.414); } walls.push(...rails(W, L0, w - 0.44, { step: 0.4 }).filter((_, i) => (i % 2 ? 1 : -1) === out)); }
  else { handrail(m, W, [a - 0.3, b + 0.3], out, w); } handrail(m, W, [a - 0.5, b + 0.5], -out, w);
  // It's a row of slats along the wall that keeps the carts off it, and a lamp in the middle, where the ceiling's flat.
  const spots = [[N * 0.5, 1.3, 0.36], [0.62, 0.42, 0.5], [N - 0.62, 0.42, 0.5]]; for (const [u, i, k] of spots) { const p = W.at(u); if (u === spots[0][0]) turned(m, L, p.x, 0, p.z, -p.a, (q, l) => strip(q, l, 0, S.H, 0, { i, k })); else { const g = W.P(u, 0, S.H); m.tube('iron', g[0], g[1] - 0.02, g[2], 0.16, 0.04, { seg: 24, sh: 1.8 }); m.loft('glow', [[0.04, 0.13], [0.075, 0.12], [0.095, 0.07], [0.1, 0.01]].map(([d, q]) => ring(20, (t) => [g[0] + q * Math.cos(t), g[1] - d, g[2] + q * Math.sin(t)])), { ends: '1', sh: 0.9 }); L.push({ x: g[0], y: g[1] - 0.16, z: g[2], i, k }); } }
  if (r() < 0.5) { const u = b + 0.35; const p = W.P(u, -out * (w - 0.01), 0); turned(m, [], p[0], 0, p[2], W.ry(u, -out), (q) => extinguisher(q, 0, 0, 0)); }
  const top = W.P(N - 0.012, 0, DH + 0.28); const clocks = clock ? [clockAt(G, m, ...top, -W.at(N).a, { r: 0.13 })] : []; const lane = what === 'bench' ? -out * 0.3 : 0;
  const S1 = piece(o, { items: [...E0.leaves, E1.leaf, G.mesh(bake(m, L))], walls, ports, pair: E0.pair, lights: hazy(L, 11), clocks, loud: 0.45, way: () => [...Array.from({ length: Math.ceil(N / 0.8) }, (_, i) => { const u = Math.min(N, (i + 1) * 0.8); const p = W.P(u, u > 1.2 && u < N - 1 ? lane : 0, 0); return [p[0], p[2]]; }).slice(0, -1), [ports.out.x, ports.out.z]] }); S1.W = W; return S1;
}
