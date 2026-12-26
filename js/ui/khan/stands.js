// Under the grandstand at Tokyo Racecourse on a race day, in the afternoon (docs/khan/HORROR10.md, "Under the stands"). They're pieces
// for maze.js, the same as the ones in odd.js and school.js, and late.js puts them in order. None of it's like the dormitory: it's
// concrete, painted block, steel and strip light, and it's daytime somewhere.
//
//   tunnel(G, o, E)      a service tunnel. o: { len, mouth: 'open' | 'door', end: 'left' | 'right' | 'door' | 'open', skin: 'raw' | 'block', lamp: 'strip' | 'cage', day }
//   ramp(G, o, E)        up or down, with a rail down the middle. o: { up, len, mouth, end: 'open' | 'door', day }
//   stair(G, o, E)       two flights and a landing, which is one floor. o: { up, turn: 1 | -1, mouth: 'door' | 'on', end: 'door' | 'on', day }. 'on': it goes on to another one
//   dressing(G, o, E)    a changing room. o: { mine: it's hers, bag: it's on the bench, flip }
//   concourse(G, o, E)   the hall where they sell the tickets. o: { flip, len }
//   kitchenway(G, o, E)  the back of a kitchen, with a pair of doors in the middle that swing both ways. o: { flip }
//   plant(G, o, E)       pipes and tanks. o: { flip }
//   mouth(G, o, E)       the runners' tunnel. Walking into the light ends it (E.end)
//   blank(G)             a wall, for a way that isn't there any more
//
// Every one of them takes seed, clock: [hours, minutes] (S.clocks: { x, z, set }), and odd: true, for the one thing that can be wrong in it. Where there's
// more than one, `what` says which: tunnel 'feet' | 'cup' | 'light' · dressing 'boots' | 'scale' · kitchenway 'swing' | 'tap'.
// trail: wet footprints go from the shower (dressing) or from the drain (kitchenway) out through the far door, and trail() makes the rest of them.
// gone: it can lose the door that she came in by, S.lose(E). dressing, kitchenway, plant, and the ones in officials.js.
// loud: how much of the crowd gets through to there (late.js), a number or (E) => number.
//
// The light's worked out once for each corner of everything, while it's being built (bake), from every lamp in the place and not only the five nearest, so a
// long tunnel's lit all the way down. S.lights is only for the haze around them.
import { mat4 } from './gl.js';
import { mesh, textures, seeded, shoes } from './places.js';
import { at as spot, limb, cord, ring, pair, boot, coat, at } from './models.js';
import { towel, folded, lay, curtain, stuff } from './cloth.js';
import { lever, keyplate, extinguisher } from './fixtures.js';
import { DW, DH } from './halls.js';
import { behind, side } from './odd.js';
import { join } from './maze.js';
import { snd } from './snd.js';
import { clamp, ease, bearing, dist, panOf } from './view.js';
import { block as solid } from './shape.js';
import { make, crateAt, carton, trolley, crates, cartons, cart, hose, fountain, folded as leaning, fences, bins, vend, rack, stool, pump, strip as lampStrip, caged as lampCaged, pipe as pipeRun, tray as cableTray, bracket, foot, jamb, fireDoor, deadDoor, doormat, slip, cup as paperCup, clockFace, clockHand, clockBody, cast, raceBoot, duffel, bottle, scale, tv, seats, gate, rolled, peg, stalls, bulb, tissues, dryer, longSeat, showerPipe, drain, pinned, cork, waste, along, rect, dish, linens, queue, panel, trays, napkins, sauce, guards, swing, plates, bowls, pan, apron, tap as faucet, basin, coldDoor, tank as bigTank, breaker, valve, clasp, joint, collar, lagged, gauge, bent, grating } from './gear.js';

const TAU = Math.PI * 2; const fr = (x) => x - Math.floor(x);
export const TW = 1.7; export const TH = 2.85; // half as wide as a tunnel is, and how high it is
const AIR = { amb: 0.05, fogK: 0.011, fogC: 0.05, fogS: 0.01, snow: 0 };
const rnd = (seed) => { const r = seeded(seed * 7919 + 13); for (let i = 0; i < 4; i++) r(); return r; };
const block = (x0, x1, z0, z1) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.abs(x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, ry: 0 });

// ───────────────────────── what it's made of ─────────────────────────
// places.js hasn't got any of these. textures() gives back the picture that it's keeping, and these are drawn into it. skin: how deep its grain is, how much it shines, how rough that is (the same as in places.js).
const h2 = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 974711) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
let F = null; // smooth noise that repeats, out of the fog
const nz = (u, v) => { const n = F.size; const x = fr(u) * n; const y = fr(v) * n; const i = Math.floor(x); const j = Math.floor(y); const [a, b] = [x - i, y - j]; const q = (p, k) => F.data[((k % n) * n) + (p % n)] / 255; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
const st = (a, b, v) => ease((v - a) / (b - a));
const MADE = {
  // Poured against boards of 90 by 180, with the holes left where the bolts went through.
  concrete: { m: 1.8, n: 512, skin: [0.012, 0, 1], f(u, v, x, y) {
    let a = 0.5 + (nz(u, v) - 0.5) * 0.42 + (nz(u * 4, v * 4 + 0.3) - 0.5) * 0.16 + (h2(x, y, 1) - 0.5) * 0.07 - 0.13 * st(0.56, 0.72, nz(u * 3 + 0.2, v)) + (h2(Math.floor(u * 2), Math.floor(v), 8) - 0.5) * 0.07;
    const e = Math.min(fr(u * 2), 1 - fr(u * 2)) * 0.9; const f = Math.min(v, 1 - v) * 1.8; const j = Math.min(e, f); if (j < 0.004) a *= 0.36; else if (j < 0.009) a *= 1.14;
    const [p, q] = [(fr(u * 4) - 0.5) * 0.45, (fr(v * 4) - 0.5) * 0.45]; const d = Math.hypot(p, q); if (d < 0.013) a = q > 0.004 ? 0.05 : 0.17; else if (d < 0.019) a *= q > 0 ? 0.85 : 1.2; if (h2(x, y, 3) > 0.9975) a *= 0.45; return a; } },
  // Blocks of 40 by 20 with a lot of coats of paint on them.
  block: { m: 1.6, n: 256, skin: [0.01, 0.06, 0.5], f(u, v, x, y) { const r = Math.floor(v * 8); const p = u * 4 + (r % 2) * 0.5; const [a, b] = [fr(p) * 0.4, fr(v * 8) * 0.2]; const e = Math.min(a, 0.4 - a); if (e < 0.005 || b < 0.005) return 0.33; if (b > 0.189 || a > 0.391) return 0.42; if (b < 0.012 || a < 0.01) return 0.72; return 0.57 + (h2(Math.floor(p) % 4, r, 5) - 0.5) * 0.05 + (nz(u * 5, v * 5) - 0.5) * 0.16 + (h2(x, y, 6) - 0.5) * 0.05; } },
  // A floor that's had wheels over it for thirty years.
  screed: { m: 3, n: 512, skin: [0.007, 0.05, 0.5], f(u, v, x, y) { let a = 0.42 + (nz(u, v) - 0.5) * 0.36 + (nz(u * 5, v * 5) - 0.5) * 0.14 + (h2(x, y, 11) - 0.5) * 0.12; const t = Math.abs(fr(u * 3 + (nz(0.1, v) - 0.5) * 0.12) - 0.5); if (t < 0.035) a *= 0.86; const c = nz(u + 0.37, v * 2); if (Math.abs(c - 0.5) < 0.0035 && nz(u * 2, v) > 0.5) a *= 0.4; if (nz(u * 2 + 0.6, v * 2 + 0.1) > 0.68) a *= 0.72; return a; } },
  vinyl: { m: 1.8, n: 256, skin: [0.0012, 0.2, 0.34], f(u, v, x, y) { const [i, j] = [Math.floor(u * 4), Math.floor(v * 4)]; const e = Math.min(fr(u * 4), fr(v * 4), 1 - fr(u * 4), 1 - fr(v * 4)); let a = 0.5 + (h2(i, j, 21) - 0.5) * 0.07 + (h2(x, y, 22) - 0.5) * 0.2 + (nz(u * 2, v * 2) - 0.5) * 0.18; if (h2(x >> 1, y >> 1, 23) > 0.95) a *= 0.6; if (e < 0.012) a *= 0.55; if (nz(u * 6, v * 1.0) > 0.69) a *= 1.25; return a; } },
  // A roller shutter: each slat's rounded, and it hooks into the one under it.
  slat: { m: 0.6, n: 128, skin: [0.016, 0.3, 0.4], f(u, v, x, y) { const f = fr(v * 8); const a = f < 0.1 ? 0.09 : f < 0.2 ? 0.3 : 0.4 + 0.24 * Math.sin((f - 0.2) / 0.8 * Math.PI); return a * (0.86 + 0.5 * (nz(u, v) - 0.4)) + (h2(x, y, 31) - 0.5) * 0.04; } },
  rib: { m: 0.8, n: 128, skin: [0.016, 0.25, 0.45], f(u, v, x, y) { const f = fr(v * 8); return (f < 0.26 ? 0.17 : f < 0.36 ? 0.62 : 0.44) + (nz(u * 2, v * 2) - 0.5) * 0.24 + (h2(x, y, 41) - 0.5) * 0.09; } },
  // Rubber with round studs on it.
  stud: { m: 0.24, n: 128, skin: [0.004, 0.12, 0.5], f(u, v, x, y) { const d = Math.hypot(fr(u * 6) - 0.5, fr(v * 6) - 0.5); return (d < 0.3 ? 0.34 : d < 0.37 ? 0.52 : 0.2) + (h2(x, y, 51) - 0.5) * 0.05; } },
  // Steel with nothing on it, brushed one way.
  steel: { m: 1, n: 128, skin: [0.0012, 0.8, 0.26], f: (u, v, x, y) => 0.5 + (nz(u * 7, v * 0.5) - 0.5) * 0.24 + (nz(u, v) - 0.5) * 0.24 + (h2(x, 1, 61) - 0.5) * 0.08 },
  // Glass blocks with the day behind them.
  daylit: { m: 0.4, n: 128, mode: 1, f(u, v) { const [a, b] = [fr(u * 2), fr(v * 2)]; const e = Math.min(a, b, 1 - a, 1 - b); if (e < 0.05) return 0.16; const w = 0.7 + 0.6 * (nz(u * 2 + b * 0.1, v * 2) - 0.5) + 0.12 * Math.sin(a * 19 + 3 * Math.sin(b * 7)); return e < 0.12 ? w * 0.72 : w; } },
  // What you can see in a mirror from the side: the light on it, and not much else.
  mirror: { m: 1, n: 64, skin: [0, 1.2, 0.1], once: true, f: (u, v) => 0.2 + 0.1 * v + (Math.abs(fr(u * 0.9 + v * 0.55) - 0.5) < 0.07 ? 0.15 : 0) + (Math.abs(fr(u * 0.9 + v * 0.55) - 0.68) < 0.02 ? 0.12 : 0) },
};
// Steel bars that you can see through.
function bars() { const N = 128; const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); const im = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = fr(x / N * 10); const b = fr(y / N * 3); const on = a < 0.24 || b < 0.055; const v = a < 0.24 ? (a < 0.08 ? 165 : 105) : 70; im.data.set([v, v, v, on ? 255 : 0], (y * N + x) * 4); } g.putImageData(im, 0, 0); return { canvas: c }; }
function materials() {
  if (F) return; F = textures('fog'); const scale = mesh().scale;
  for (const [name, R] of Object.entries(MADE)) { const { n } = R; const data = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) data[y * n + x] = Math.round(clamp(R.f(x / n, y / n, x, y), 0, 1) * 255); Object.assign(textures(name), { size: n, data, mode: R.mode || 0, gain: 1, once: !!R.once, skin: R.skin }); scale[name] = R.m; }
  Object.assign(textures('grate'), bars(), { skin: [0, 0.4, 0.34] }); scale.grate = 0.62;
}

// ───────────────────────── the light ─────────────────────────
// The same thing with its light already on it.
const lit = (name) => { const t = textures(`${name}~`); if (!t.lit) Object.assign(t, textures(name), { mode: 1, gain: 1, bump: 0, lit: true }); return `${name}~`; };
// How much gets to x, y, z from every lamp in L, if it faces a, b, c. A tube's a line and not a point. The sum's the same as the one in gl.js.
export function shine(L, x, y, z, a, b, c, both = false) {
  let s = L.amb * (0.7 + 0.3 * b); for (let i = 0; i < L.length; i++) { const l = L[i]; let dx = l.x - x; const dy = l.y - y; let dz = l.z - z; if (l.long) { const e = l.long / 2; if (l.across) dx = Math.abs(dx) < e ? 0 : dx - Math.sign(dx) * e; else dz = Math.abs(dz) < e ? 0 : dz - Math.sign(dz) * e; } const r2 = dx * dx + dy * dy + dz * dz; if (r2 > 400) continue; const d = (a * dx + b * dy + c * dz) / Math.sqrt(r2 + 1e-6); s += l.i * ((both ? Math.abs(d) : Math.max(0, d)) * 0.85 + 0.15) / (1 + l.k * r2); }
  return s;
}
// The same sum, out of one list of numbers, for when there are a hundred thousand corners.
const rays = (L) => { const R = new Float64Array(L.length * 7); L.forEach((l, i) => R.set([l.x, l.y, l.z, l.i, l.k, l.long ? l.long / 2 : 0, l.across ? 1 : 0], i * 7)); return R; };
function shone(R, amb, x, y, z, a, b, c, both) {
  let s = amb * (0.7 + 0.3 * b); for (let i = 0; i < R.length; i += 7) { let dx = R[i] - x; const dy = R[i + 1] - y; let dz = R[i + 2] - z; const e = R[i + 5]; if (e) { if (R[i + 6]) dx = Math.abs(dx) < e ? 0 : dx - Math.sign(dx) * e; else dz = Math.abs(dz) < e ? 0 : dz - Math.sign(dz) * e; } const r2 = dx * dx + dy * dy + dz * dz; if (r2 > 400) continue; const d = (a * dx + b * dy + c * dz) / Math.sqrt(r2 + 1e-6); s += R[i + 3] * ((both ? Math.abs(d) : Math.max(0, d)) * 0.85 + 0.15) / (1 + R[i + 4] * r2); }
  return s;
}
// Most corners belong to more than one triangle, so what's been worked out for one is kept for a while (kVal). It's only used again if it's exactly the same corner, in the same light (another).
// → where to put what's worked out now, or less than 0 if it's there already, and then it's at ~n.
const KEPT = 8192; const kKey = new Float64Array(KEPT * 6); const kOf = new Int32Array(KEPT); let bakes = 0; export const kVal = new Float64Array(KEPT * 2);
export const another = () => (bakes = (bakes + 1) % 1e9) * 2;
export function look6(l, i, id) {
  const [x, y, z, a, b, c] = [l[i], l[i + 1], l[i + 2], l[i + 3], l[i + 4], l[i + 5]]; let q = Math.imul(x * 65536 | 0, 0x5bd1e995); q = Math.imul(q ^ (q >>> 13) ^ (y * 65536 | 0), 0x5bd1e995); q = Math.imul(q ^ (q >>> 13) ^ (z * 65536 | 0), 0x5bd1e995); q = Math.imul(q ^ (q >>> 13) ^ (a * 512 | 0), 0x5bd1e995); q = Math.imul(q ^ (q >>> 13) ^ (b * 512 | 0), 0x5bd1e995); q = Math.imul(q ^ (q >>> 13) ^ (c * 512 | 0), 0x5bd1e995); q = (q ^ (q >>> 15)) & (KEPT - 1);
  const k = q * 6; if (kOf[q] === id && kKey[k] === x && kKey[k + 1] === y && kKey[k + 2] === z && kKey[k + 3] === a && kKey[k + 4] === b && kKey[k + 5] === c) return ~q; kOf[q] = id; kKey[k] = x; kKey[k + 1] = y; kKey[k + 2] = z; kKey[k + 3] = a; kKey[k + 4] = b; kKey[k + 5] = c; return q;
}
export const lampsOf = (amb = 0.05) => Object.assign([], { amb });
export function bake(m, L) {
  const two = new Map(); for (const [l, a, b] of m.two || []) { if (!two.has(l)) two.set(l, []); two.get(l).push([a, b]); }
  const R = rays(L); const { amb } = L; const id = another();
  for (const [mat, l] of [...m.parts]) {
    if (textures(mat).mode) continue; const t = two.get(l) || []; let k = 0;
    for (let i = 0; i < l.length; i += 9) { while (k < t.length && i >= t[k][1]) k += 1; const both = k < t.length && i >= t[k][0]; const n = look6(l, i, both ? id + 1 : id); if (n >= 0) { const [a, b, c] = [l[i + 3], l[i + 4], l[i + 5]]; const q = 1 / (Math.sqrt(a * a + b * b + c * c) || 1); kVal[n] = shone(R, amb, l[i], l[i + 1], l[i + 2], a * q, b * q, c * q, both); l[i + 8] *= kVal[n]; } else l[i + 8] *= kVal[~n]; }
    m.parts.delete(mat); m.parts.set(lit(mat), l);
  }
  if (m.pair) for (const q of m.pair.slice(0, 2)) bake(q, L);
  return m;
}
const hazy = (L, far = 24) => L.filter((l) => !l.ghost).map((l) => ({ x: l.x, y: l.y, z: l.z, i: l.i, k: l.k, far, tube: true, ...(l.long ? { long: l.long, across: !!l.across } : {}), ...l.as }));

// ───────────────────────── walls, floors, ceilings ─────────────────────────
// A sheet of something, cut small enough for the light to fall off across it. P(u, v) → [x, y, z], in meters, and it faces n. holes: [u0, u1, v0, v1].
// g(z): it's a wall along a slope, and the blocks in it are still level.
function grid(m, mat, P, [u0, u1], [v0, v1], n, { step = 0.75, sh = 1, holes = [], du = 0, us = [], vs = [], g = null } = {}) {
  if (u1 - u0 < 1e-3 || v1 - v0 < 1e-3) return; const k = m.scale[mat] || 1; const S = typeof sh === 'function' ? sh : () => sh;
  const line = (a, b, more) => { const c = [a, b]; for (const v of more) if (v > a && v < b) c.push(v); const q = Math.max(1, Math.round((b - a) / step)); for (let i = 1; i < q; i++) c.push(a + (b - a) * i / q); c.sort((p, r) => p - r); return c.filter((v, i) => !i || v - c[i - 1] > 1e-3); };
  const U = line(u0, u1, [...us, ...holes.flatMap((h) => [h[0], h[1]])]); const V = line(v0, v1, [...vs, ...holes.flatMap((h) => [h[2], h[3]])]);
  for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < V.length - 1; j++) { const [a, b, c, d] = [U[i], U[i + 1], V[j], V[j + 1]]; const [x, y] = [(a + b) / 2, (c + d) / 2]; if (holes.some((h) => x > h[0] && x < h[1] && y > h[2] && y < h[3])) continue; const p = [P(a, c), P(b, c), P(b, d), P(a, d)]; const t = [[a, c], [b, c], [b, d], [a, d]].map(([q, r]) => [(q + du) / k, (r + (g ? g(-q) : 0)) / k]); const s = [S(a, c), S(b, c), S(b, d), S(a, d)]; m.tri(mat, p[0], p[1], p[2], t[0], t[1], t[2], [s[0], s[1], s[2]], n); m.tri(mat, p[0], p[2], p[3], t[0], t[2], t[3], [s[0], s[2], s[3]], n); }
}
// It's darker in a corner.
const nook = (h, H) => 1 - 0.36 * Math.exp(-h / 0.13) - 0.26 * Math.exp(-(H - h) / 0.17);
// What's on a wall, from the floor up: [material, from, to, how light the paint is].
const SKIN = {
  raw: [['concrete', 0, 1.08, 0.56], ['white', 1.08, 1.18, 0.78], ['concrete', 1.18, 99, 1.06]],
  block: [['block', 0, 1.08, 0.5], ['white', 1.08, 1.18, 0.78], ['block', 1.18, 99, 1.05]],
  plain: [['concrete', 0, 99, 1]], pale: [['block', 0, 99, 1.12]],
  tiled: [['tile', 0, 1.75, 1], ['dark', 1.75, 1.79, 4], ['block', 1.79, 99, 1.12]],
};
function wall(m, P, u, H, n, { skin = 'raw', holes = [], du = 0, sh = 1, from = 0, g = null } = {}) { for (const [mat, lo, hi, k] of SKIN[skin]) { const b = Math.min(hi, H); const a = Math.max(lo, from); if (b > a) grid(m, mat, P, u, [a, b], n, { holes, du, g, vs: [0.12, 0.35, H - 0.3, H - 0.1], sh: (x, h) => k * sh * nook(h, H) }); } }
// The same thing along x at z, from x0 to x1. face: 1, and it looks toward +z.
const across = (m, z, x0, x1, H, face, { y = 0, ...o } = {}) => wall(m, (u, h) => [u, y + h, z], [x0, x1], H, [0, 0, face], o);
const flat = (m, mat, x0, x1, z0, z1, y, up, o = {}) => grid(m, mat, (u, v) => [u, y, -v], [x0, x1], [-z0, -z1], [0, up, 0], o);

// ── doors ──
// A steel frame around a way through, standing out from the wall. ry: the way it faces.
function frame(m, x, y, z, ry, { w = DW, h = DH, sh = 0.62 } = {}) { jamb(m, spot(x, y, z, ry), w, h, sh); }
function lining(m, x, y, z0 = -0.075, z1 = 0.012, sh = 0.55) { for (const s of [-1, 1]) m.box('enamel', x + s * (DW / 2 + 0.02), y + DH / 2, (z0 + z1) / 2, 0.04, DH, z1 - z0, { sh, foot: 0.8 }); m.box('enamel', x, y + DH + 0.02, (z0 + z1) / 2, DW + 0.08, 0.04, z1 - z0, { sh, faces: 'nsb' }); m.box('iron', x, y + 0.004, (z0 + z1) / 2, DW, 0.008, z1 - z0, { sh: 2.2, faces: 't' }); }
const kept = new WeakMap(); // what's been made for this picture already, so that every piece can use it
const once = (G, name, f) => { let k = kept.get(G); if (!k) kept.set(G, k = {}); return k[name] ||= f(); };
// Something from fixtures.js or models.js that's only ever been on the floor, somewhere else.
function lifted(m, f, x, y, z) { const q = make(); f(q); for (const [k, l] of q.parts) { const to = m.list(k); const n = to.length; for (let i = 0; i < l.length; i += 9) to.push(l[i] + x, l[i + 1] + y, l[i + 2] + z, l[i + 3], l[i + 4], l[i + 5], l[i + 6], l[i + 7], l[i + 8]); for (const [o, a, b] of q.two) if (o === l) m.two.push([to, n + a, n + b]); } }
const EVEN = () => Object.assign([{ x: 0.8, y: 2.4, z: 1.8, i: 0.62, k: 0.12 }, { x: 0.8, y: 2.4, z: -1.8, i: 0.62, k: 0.12 }], { amb: 0.1 });
const PIN = [0.845, 1.0];
// A steel fire door: a narrow window with wires in it, a plate to kick, and a closer along the top.
export function door(G, port, at) {
  const [A, B] = once(G, 'door', () => {
    const m = make(); fireDoor(m); keyplate(m, spot(PIN[0], PIN[1], 0.0)); const q = make(); lever(q, spot(0, 0, 0), { sh: 8 }); return [G.mesh(bake(m, EVEN())), G.mesh(bake(q, EVEN()))];
  });
  const it = { ...A, leaf: port, hand: { ...B } }; const pin = mat4.at(PIN[0], PIN[1], 0); it.where = (o) => { const q = join(at, { x: -0.46, z: -0.03, ry: o * 1.62 }); return mat4.at(q.x, at.y || 0, q.z, q.ry); };
  it.place = (o, turn = 0) => { const w = it.where(o); it.m = w; it.hand.m = mat4.mul(mat4.mul(w, pin), mat4.at(0, 0, 0, 0, 0, turn * 0.68)); }; it.place(0); return it;
}
// One in a wall that doesn't go anywhere.
function shutDoor(m, x, z, ry, { sh = 0.7 } = {}) { const P = spot(x, 0, z, ry); deadDoor(m, P, sh); frame(m, x, 0, z, ry, { w: 0.9, h: 2.03 }); const Q = spot(...P(0.36, 1.0, 0.0), ry); keyplate(m, Q, { back: false }); lever(m, Q, { back: false, sh: 7 }); }
// The two ends of a room with straight sides, from x0 to x1. mouth and end: 'door' | 'open'. x, y: where the one at the far end is.
// gone: the way in's made twice, with a door in it and without one, and the light's worked out for both (bake). S.lose(E) is what changes them (piece).
function ends(G, m, N, x0, x1, H, { mouth = 'door', end = 'door', x = 0, y = 0, skin = 'raw', w = x1 - x0, gone = false } = {}) {
  const ports = {}; const leaves = []; const walls = []; const posts = (a, z) => { if (a - DW / 2 - x0 > 0.03) walls.push(block(x0, a - DW / 2 - 0.02, z - 0.06, z + 0.04)); if (x1 - a - DW / 2 > 0.03) walls.push(block(a + DW / 2 + 0.02, x1, z - 0.06, z + 0.04)); };
  if (mouth === 'door') { const a = gone ? make() : m; across(a, -0.06, x0, x1, H, -1, { skin, holes: [[-DW / 2, DW / 2, 0, DH]] }); frame(a, 0, 0, -0.06, Math.PI); lining(a, 0, 0); if (gone) { const b = make(); across(b, -0.06, x0, x1, H, -1, { skin }); m.pair = [a, b, G]; } ports.in = { x: 0, z: 0, ry: Math.PI, w: DW, h: DH }; leaves.push(door(G, ports.in, { x: 0, z: 0, ry: 0 })); posts(0, -0.03); } else ports.in = { x: 0, z: 0, ry: Math.PI, w, h: H };
  if (end === 'door') { across(m, N, x0, x1, H, 1, { skin, y, holes: [[x - DW / 2, x + DW / 2, 0, DH]] }); frame(m, x, y, N, 0); ports.out = { x, y, z: N, ry: 0, w: DW, h: DH, door: { k: 0, open: false } }; leaves.push(door(G, ports.out, { x, y, z: N, ry: 0 })); posts(x, N - 0.03); } else if (end === 'open') ports.out = { x: 0, y, z: N, ry: 0, w, h: H };
  return { ports, leaves, walls, pair: m.pair };
}

// ───────────────────────── lamps, pipes, clocks ─────────────────────────
// Two tubes in a tin tray, with a wire guard under them. y: what it's fixed to.
function strip(m, L, x, y, z, { on = true, across: ax = false, i = 1.75, k = 0.3, guard = true } = {}) {
  lampStrip(m, spot(x, y, z, ax ? Math.PI / 2 : 0), on, guard);
  if (on) L.push({ x, y: y - 0.13, z, i, k, long: 1.2, across: ax });
}
// An oval lamp on a wall, with a cage over it. ry: the way it faces.
function caged(m, L, x, y, z, ry, { on = true, i = 1.15, k = 0.34 } = {}) {
  const P = spot(x, y, z, ry); lampCaged(m, P, on);
  if (on) { const q = P(0, 0, 0.2); L.push({ x: q[0], y: q[1], z: q[2], i, k }); }
}
// A pipe along z that comes down out of the ceiling and goes back up into it. bend: false, and it goes through the wall at that end.
function pipe(m, x, z0, z1, r, { y, H, mat = 'iron', sh = 1.6, bands = 3.2, g = () => 0, bend = [true, true] } = {}) {
  const R = Math.max(0.12, r * 2.2); const pts = []; const bent = (z, d) => [0, 1, 2, 3, 4].map((i) => { const a = i / 4 * Math.PI / 2; return [x, g(z) + y + R * (1 - Math.sin(a)), z + d * R * (1 - Math.cos(a))]; });
  if (bend[0]) { pts.push([x, g(z0) + H + 0.02, z0]); pts.push(...bent(z0, -1).map((p) => p)); } else pts.push([x, g(z0) + y, z0]); const [a, b] = [z0 - (bend[0] ? R : 0), z1 + (bend[1] ? R : 0)]; const n = Math.max(1, Math.round((a - b) / 0.9)); for (let i = 1; i < n; i++) { const z = a + (b - a) * i / n; pts.push([x, g(z) + y, z]); } if (bend[1]) { pts.push(...bent(z1, 1).reverse()); pts.push([x, g(z1) + H + 0.02, z1]); } else pts.push([x, g(z1) + y, z1]);
  const zs = []; for (let z = a - 0.8, i = 0; z > b + 0.3; z -= bands / 2, i += 1) zs.push([z, i % 2]); pipeRun(m, x, pts, r, { mat, sh: sh * 1.25, zs, g, y, H });
}
// A steel ladder for cables, hanging from the ceiling, and what's lying in it.
function tray(m, x, z0, z1, { y, H, w = 0.36, g = () => 0, r = Math.random, n = 5 } = {}) {
  const cables = []; for (let i = 0; i < n; i++) { const q = 0.011 + r() * 0.012; const a = -w / 2 + 0.05 + (i + 0.3 + r() * 0.4) * (w - 0.1) / n; const p = r() * 6; cables.push([a, q, p, 4 + r() * 5]); } cableTray(m, x, z0, z1, { y, H, w, g, cables });
}
// A clock's face on something. The hands are separate, and set() puts them somewhere.
function dial(G, m, x, y, z, ry, { r = 0.19 } = {}) {
  const P = spot(x, y, z, ry); clockFace(m, P, r);
  const hand = (l, w) => once(G, `hand${l}`, () => { const q = mesh(); clockHand(q, l, w); return G.mesh(q); }); const [a, b] = [{ ...hand(0.52, 0.1) }, { ...hand(0.8, 0.062) }]; const [p, q] = [P(0, 0, 0.0295), P(0, 0, 0.032)];
  return { items: [a, b], set(h, mm) { a.m = mat4.at(...p, ry, 0, -((h % 12) + mm / 60) / 12 * TAU, r); b.m = mat4.at(...q, ry, 0, -mm / 60 * TAU, r); } };
}
// One on a wall, or one that hangs from the ceiling and can be read from both sides. → { x, z, items, set }
function clockAt(G, m, x, y, z, ry, { r = 0.19, hang = 0 } = {}) {
  if (!hang) { const d = dial(G, m, x, y, z, ry, { r }); return { x, y, z, ...d }; }
  clockBody(m, spot(x, y, z), r, hang); const [a, b] = [dial(G, m, x, y, z + 0.045, 0, { r }), dial(G, m, x, y, z - 0.045, Math.PI, { r })]; return { x, y, z, items: [...a.items, ...b.items], set(h, mm) { a.set(h, mm); b.set(h, mm); } };
}

// ───────────────────────── what's standing around ─────────────────────────
// Each of these is made once, at 0, 0, with its back to -z, and put wherever it's needed (put), as bright as it is there.
const THINGS = {
  trolley, crates, cartons, cart, hose, fountain, folded: leaning, fences, bins, vend, rack, stool, pump, // gear.js
};
const thing = (G, name) => once(G, name, () => { const m = make(); THINGS[name](m); return G.mesh(bake(m, EVEN())); });
// How bright a thing is, standing there: what falls on the top of it and on its front, against what it was made in.
const bright = (L, x, y, z, k = 1) => { const v = k * clamp((shine(L, x, y, z, 0, 1, 0) + shine(L, x, y, z, 0, 0, 1, true) + shine(L, x, y, z, 1, 0, 0, true)) / 1.25, 0.06, 2.4); return [v, v, v]; };
const put = (it, L, x, z, ry = 0, { y = 0, h = 0.8, k = 1, rx = 0, rz = 0, s = 1 } = {}) => ({ ...it, m: mat4.at(x, y, z, ry, rx, rz, s), tint: bright(L, x, y + h, z, k) });
// A soft shadow under something. They're all in one mesh, and it's a decal.
const shadow = (m, x, z, w, d, { ry = 0, y = 0.003, k = 0.75 } = {}) => { const P = spot(x, y, z, ry); m.quad('shade', P(-w / 2, 0, d / 2), P(w / 2, 0, d / 2), P(w / 2, 0, -d / 2), P(-w / 2, 0, -d / 2), { uv: [0, 0, 1, 1], sh: k }); };
// A sound that comes from somewhere in the room, for as long as she's in it.
const from = (name, x, z, v = 1) => { let l = null; let told = false; const S = { x, z, set(E, k = 1) { if (!l) { l = snd.loop(name, { v: 0.0001 }); if (!told) { told = true; E.V.onEnd(() => S.stop(0.1)); } } const d = dist(E.cam, S.x, S.z); l.set({ v: k * v * clamp(1.5 / (1 + d * 0.5), 0, 1.1), pan: panOf(bearing(E.cam, S.x, S.z)) }); }, stop(secs = 0.4) { l?.stop(secs); l = null; } }; return S; };
// What all of them have got. clocks are put to whatever time it is when she comes in (late.js), or o.clock.
// S.lose(E): the door that she came in by isn't there any more. It's a wall, with the same dirt on it as the rest of that wall, and the mat's still in front of it.
function piece(o, s) {
  const S = { people: [], env: { ...AIR }, sound: 'tile', loud: 0.5, clocks: [], ...s }; for (const c of S.clocks) S.items.push(...c.items); const f = S.fresh; let ways = null; S.fresh = (E) => { for (const c of S.clocks) c.set(...(o.clock || [2, 40])); if (ways) { ways[0].on = ways[2].on = true; ways[1].on = false; } f?.call(S, E); };
  if (s.pair) { const [a, b, G] = s.pair; ways = [G.mesh(a), G.mesh(b, { on: false }), S.items.find((it) => it.leaf === S.ports.in)]; S.items.push(ways[0], ways[1]); S.lose = (E) => { ways[0].on = ways[2].on = false; ways[1].on = true; E.seal(S, 'in'); S.ports.in.door = null; E.rewall(); }; }
  S.fresh(); return S;
}
// ── what's been left on the floor ──
// Somebody's gone through here with nothing on their feet, and they were wet. pts: the way that they went. stop: that's where they stopped, with one foot next to the other.
function trail(m, pts, { y = () => 0, stop = false } = {}) {
  const long = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0); const go = (d) => { let t = clamp(d, 0, long); for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (t <= l || i === pts.length - 1) { const k = l ? t / l : 0; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; } t -= l; } return pts[pts.length - 1]; };
  const n = Math.max(2, Math.round(long / 0.34)); const [W2, L2] = [0.062, 0.15]; const mark = (d, e) => { const [a, b, c] = [go(d), go(d + 0.3), go(d - 0.3)]; const yaw = Math.atan2(b[0] - c[0], -(b[1] - c[1])); const [x, z] = [a[0] + Math.cos(yaw) * e * 0.095, a[1] + Math.sin(yaw) * e * 0.095]; const P = spot(x, y(x, z) + 0.005, z, -yaw); m.quad('bare', P(-W2, 0, L2), P(W2, 0, L2), P(W2, 0, -L2), P(-W2, 0, -L2), { uv: e > 0 ? [0, 0, 1, 1] : [1, 0, 0, 1], sh: 1.6 }); for (let i = 0; i < 2; i++) { const q = 0.03 + 0.02 * ((i * 7 + Math.round(d * 10)) % 3); const s = [e * (0.1 + 0.05 * i), 0.12 - 0.26 * i + 0.03 * e]; m.quad('shade', P(s[0] - q, 0, s[1] + q), P(s[0] + q, 0, s[1] + q), P(s[0] + q, 0, s[1] - q), P(s[0] - q, 0, s[1] - q), { uv: [0, 0, 1, 1], sh: 1.3 }); } };
  for (let i = 0; i <= n; i++) mark(long * i / n, i % 2 ? 1 : -1); if (stop) mark(long, n % 2 ? -1 : 1);
}
// Betting slips. They're still coming down for a few seconds after the door's been opened, and then they lie there. w: how wide it is to each side. deep: how far in they are.
// Without the motion they've come down already. → it goes on the piece that it's in, with more() (late.js).
function slips(G, S, seed, { w = 2.6, deep = 6 } = {}) {
  const r = rnd(seed + 90); const L = Object.assign(S.lights.map((l) => ({ ...l })), { amb: S.env.amb }); 
 const one = [0, 1, 2].map((k) => once(G, `slip${k}`, () => { const m = make(); slip(m, spot(0, 0, 0), k); return G.mesh(bake(m, EVEN())); }));
  const way = [[0, 0], ...S.way({ cam: { x: 0, z: 0 } })]; const free = (x, z) => Math.abs(x) < w && !S.walls.some((q) => { const [dx, dz] = [x - q.x, z - q.z]; const [c2, n] = [Math.cos(q.ry), Math.sin(q.ry)]; return Math.abs(dx * c2 - dz * n) < q.hw + 0.09 && Math.abs(dx * n + dz * c2) < q.hd + 0.09; });
  // Most of them come down in between the door and the first thing that she walks around.
  const lies = []; for (let i = 0; i < 900 && lies.length < 80; i++) { const near = lies.length < 24; const z = near ? -1 - r() * 3 : -0.5 - r() * (deep - 0.5); let x = 0; for (let j = 1; j < way.length; j++) if (z <= way[j - 1][1] && z >= way[j][1]) { x = way[j - 1][0] + (way[j][0] - way[j - 1][0]) * (way[j - 1][1] - z) / Math.max(0.01, way[j - 1][1] - way[j][1]); break; } if (near) x *= 0.5; x += (r() + r() - 1) * 2.3; if (free(x, z)) lies.push([x, z, (S.ground?.(x, z) || 0) + 0.006 + r() * 0.006, r() * TAU]); }
  const m = make(); for (const [i, [x, z, y, a]] of lies.slice(24).entries()) slip(m, spot(x, y - 0.003, z, a), i % 7 === 3 ? 3 : i % 3, 1.5); S.items.push(G.mesh(bake(m, L)));
  const all = lies.slice(0, 24).map(([x, z, y, a], i) => ({ it: { ...one[i % 3], tint: bright(L, x, 0.5, z, 1.5) }, x, z, y, a, up: 0.8 + r() * 2.3, v: 0.28 + r() * 0.2, p: r() * TAU, w: 1.6 + r() * 1.4 })); S.items.push(...all.map((q) => q.it)); let t = -1; const down = (q) => { q.it.m = mat4.at(q.x, q.y, q.z, q.a, 0.06 * Math.sin(q.p), 0.05 * Math.cos(q.p)); };
  return { fresh() { t = -1; for (const q of all) { down(q); q.it.on = false; } }, live(E, dt) { if (t > 12) return; const D = this.ports.in.door; if (t < 0) { if (E.cur !== this && !(D?.k > 0.02)) return; t = E.calm ? 12 : 0; for (const q of all) q.it.on = true; } t += dt; for (const q of all) { const h = q.up - q.v * t; if (E.calm || h <= 0) { down(q); continue; } const u = Math.min(1, h * 3); const f = t * q.w + q.p; q.it.m = mat4.at(q.x + 0.13 * u * Math.sin(f), q.y + h, q.z + 0.1 * u * Math.cos(f * 0.8), q.a + t * 0.9 * u, u * 0.7 * Math.sin(f * 1.3), u * 0.8 * Math.cos(f)); } } };
}

// ───────────────────────── the tunnels ─────────────────────────
const HI = TH - 0.26; // where the cables are
// Lamps down the middle of the ceiling, or on the walls, one side and then the other. The first one's always as far in as it was from the last one, so
// it's as light on one side of a joint as on the other. More of them are counted (ghost) past the ends that are open.
function row(m, L, len, { kind, gap = 4.8, r, dead = 0.14, g = () => 0, from: a = 0, to = len, ghosts = [true, true] }) {
  const n = Math.max(1, Math.round((to - a) / gap)); const d = (to - a) / n; const at = []; for (let i = 0; i < n; i++) at.push(a + (i + 0.5) * d); const spots = []; at.forEach((u, i) => { const on = r() > dead || i === 0 || i === n - 1; spots.push([u, on]); if (kind === 'strip') strip(m, L, 0, g(-u) + TH, -u, { on }); else caged(m, L, (i % 2 ? 1 : -1) * TW, g(-u) + 2.16, -u, i % 2 ? -Math.PI / 2 : Math.PI / 2, { on, i: 1.7, k: 0.24 }); });
  const [i, k] = kind === 'strip' ? [1.75, 0.3] : [1.7, 0.24]; const y = kind === 'strip' ? TH - 0.13 : 2.16; if (ghosts[0]) L.push({ x: 0, y, z: d / 2, i, k, long: 1.2, ghost: true }); if (ghosts[1]) L.push({ x: 0, y: y + g(-to), z: -to - d / 2, i, k, long: 1.2, ghost: true }); return spots;
}
// A gutter down the right side with a steel lid on it, and joints every so often where the concrete can move.
const GUT = [TW - 0.46, TW - 0.24];
function ground(m, len, mat, { g = null, gutter = true, z0 = 0, us = [], sh = 1 } = {}) {
  const y = g || (() => 0); const P = (h = 0) => (u, v) => [v, y(-u) + h, -u]; const s = (u, v) => sh * (1 - 0.3 * Math.exp(-(TW - Math.abs(v)) / 0.14)); const o = { us, sh: s, vs: [-TW + 0.12, -TW + 0.35] }; if (!gutter) { grid(m, mat, P(), [-z0, len], [-TW, TW], [0, 1, 0], { ...o, vs: [...o.vs, TW - 0.35, TW - 0.12] }); return; }
  const [a, b] = GUT; grid(m, mat, P(), [-z0, len], [-TW, a], [0, 1, 0], o); grid(m, mat, P(), [-z0, len], [b, TW], [0, 1, 0], { ...o, vs: [TW - 0.12] }); grid(m, 'concrete', P(-0.11), [-z0, len], [a, b], [0, 1, 0], { us, sh: 0.25 }); for (const [x, n] of [[a, 1], [b, -1]]) grid(m, 'concrete', (u, v) => [x, y(-u) + v, -u], [-z0, len], [-0.11, 0], [n, 0, 0], { us, sh: 0.3 });
  grid(m, 'grate', (u, v) => [a + v, y(-u) - 0.003, -u], [-z0, len], [0, b - a], [0, 1, 0], { us, sh: 1.5 }); for (const x of [a, b]) for (let u = 0; u < len; u += 1.2) { const l = Math.min(1.2, len - u); const [p, q] = [y(-u), y(-u - l)]; m.box('iron', x, (p + q) / 2 + 0.001, -u - l / 2, 0.03, 0.008, Math.hypot(l, p - q), { rx: Math.atan2(q - p, l), sh: 2.2, faces: 'nsewt' }); } for (let u = 1; u < len; u += 1) if (!g) m.box('iron', (a + b) / 2, 0.001, -u, b - a, 0.006, 0.022, { sh: 2.2, faces: 't' });
}
const joints = (m, len, { gap = 6, H = TH, W = TW, first = gap / 2 } = {}) => { for (let u = first; u < len - 0.5; u += gap) { m.box('dark', 0, 0.001, -u, 2 * W, 0.004, 0.022, { sh: 2.4, faces: 't' }); for (const s of [-1, 1]) m.box('dark', s * (W - 0.001), H / 2, -u, 0.006, H, 0.02, { sh: 2.4, faces: 'ew' }); m.box('dark', 0, H - 0.001, -u, 2 * W, 0.006, 0.02, { sh: 2.4, faces: 'b' }); } };
// A rubber mat in front of a door.
const mat = (m, x, z, { w = 1.2, d = 0.8, ry = 0 } = {}) => doormat(m, spot(x, 0, z, ry), w, d);
// The day, coming down through a hole in the ceiling with bars over it, and where it lands.
function skylight(m, L, x, z, { w = 1.3, d = 0.9, H = TH } = {}) {
  m.box('glow', x, H - 0.012, z, w, 0.004, d, { faces: 'b' }); grating(m, spot(x, H, z), w, d);
  const n = 11; for (let i = 0; i < n; i++) { const a = x - w / 2 + 0.42 + (i + 0.12) * w / n; const [z0, z1] = [z + d / 2 - 0.2, z - d / 2 - 0.2]; m.quad('screed', [a, 0.004, z0], [a + w / n * 0.72, 0.004, z0], [a + w / n * 0.72 + 0.03, 0.004, z1], [a + 0.03, 0.004, z1], { sh: 2.1 }); } L.push({ x, y: H - 0.1, z, i: 3.2, k: 0.42, long: d });
}
// Somebody's cup of water, on its side, and what was in it.
function cup(m, wet, x, z) { const P = spot(x, 0.031, z, 0.7, 0, Math.PI / 2 - 0.1); paperCup(m, P); const n = 30; const R = (t) => 0.2 * (0.8 + 0.2 * Math.sin(t * 3 + 1) + 0.12 * Math.sin(t * 5 + 2)); const Q = (t, k) => [x - 0.2 + Math.cos(t) * R(t) * k * 1.35, 0.0035, z - 0.05 + Math.sin(t) * R(t) * k]; for (let i = 0; i < n; i++) { const [a, b] = [i / n * TAU, (i + 1) / n * TAU]; wet.tri('shade', [x - 0.2, 0.0035, z - 0.05], Q(a, 1), Q(b, 1), [0.5, 0.5], [0.5, 0.3], [0.5, 0.3], 0.62); } }

export function tunnel(G, o = {}) {
  materials(); const { len = 26, mouth = 'open', end = 'door', seed = 1, odd = false, what = 'feet', clock = null, things = true } = o; const r = rnd(seed); const skin = o.skin || (r() < 0.5 ? 'raw' : 'block'); const kind = o.lamp || (r() < 0.55 ? 'strip' : 'cage'); const bright0 = odd && what === 'light'; const N = -len; const m = make(); const dim = make(); const L = lampsOf(0.055); const items = []; const walls = []; const turn = end === 'left' || end === 'right'; const s0 = end === 'left' ? -1 : 1; const near = turn ? N + 2 * TW : N; const day = !!o.day && !bright0 && len > 16;
  // The last bit of it can be on the other side of a beam, painted white, with every lamp on.
  const cut = bright0 ? near + 1.3 : N; row(m, L, len, { kind, r, to: -cut, ghosts: [mouth === 'open', turn || end === 'open'], gap: kind === 'strip' ? 4.8 : 4.2 }); if (bright0) { L.pop(); for (const x of [-1.05, 0, 1.05]) for (const z of [cut - 0.95, cut - 2.6, cut - 4]) strip(m, L, x, TH, z, { across: true, i: 2.6, k: 0.16, guard: false }); }
  const E0 = ends(G, m, N, -TW, TW, TH, { mouth, end: turn ? 'none' : end, skin }); const ports = E0.ports; walls.push(...E0.walls); if (turn) ports[end] = { x: s0 * TW, z: N + TW, ry: -s0 * Math.PI / 2, w: 2 * TW, h: TH };
  for (const s of [-1, 1]) { const to = turn && s === s0 ? -near : len; const cutAt = Math.min(to, -cut); wall(m, (u, h) => [s * TW, h, -u], [0, cutAt], TH, [-s, 0, 0], { skin }); if (to > cutAt) wall(m, (u, h) => [s * TW, h, -u], [cutAt, to], TH, [-s, 0, 0], { skin: 'pale' }); walls.push(side(s * (TW + 0.1), 0.05, -to)); }
  ground(m, -cut, 'screed'); if (bright0) grid(m, 'vinyl', (u, v) => [v, 0.001, -u], [-cut, len], [-TW, TW], [0, 1, 0], { sh: 1.5 }); grid(m, 'concrete', (u, v) => [v, TH, -u], [0, len], [-TW, TW], [0, -1, 0], { sh: (u, v) => (bright0 && u > -cut ? 1.3 : 0.72) * (1 - 0.3 * Math.exp(-(TW - Math.abs(v)) / 0.2)) }); joints(m, -cut);
  if (turn) { across(m, N, -TW, TW, TH, 1, { skin: bright0 ? 'pale' : skin, sh: bright0 ? 1.4 : 1 }); walls.push(block(-TW - 0.1, TW + 0.1, N - 0.2, N)); if (!bright0) { m.box('concrete', s0 * (TW - 0.09), 0.5, near + 0.02, 0.05, 1.0, 0.05, { sh: 1.5 }); for (let i = 0; i < 5; i++) m.box(i % 2 ? 'dark' : 'white', s0 * (TW - 0.012), 0.32 + i * 0.16, near + 0.045, 0.026, 0.16, 0.09, { sh: i % 2 ? 4 : 0.8 }); } }
  if (bright0) { const [w, h] = [1.12, 2.3]; across(m, cut, -TW, TW, TH, 1, { skin, holes: [[-w, w, 0, h]] }); for (const s of [-1, 1]) { m.box('concrete', s * w, h / 2, cut - 0.15, 0.02, h, 0.3, { sh: 1.4 }); walls.push(block(s * w, s * TW, cut - 0.3, cut)); } m.box('concrete', 0, h, cut - 0.15, 2 * w, 0.02, 0.3, { sh: 1.3, faces: 'nsb' }); across(m, cut - 0.3, -TW, TW, TH, -1, { skin: 'pale', sh: 1.3, holes: [[-w, w, 0, h]] }); L.push({ x: 0, y: 1.6, z: cut + 0.7, i: 0.9, k: 0.12 }); }
  // Cables on the left, pipes on the right.
  const back = cut + 0.3; tray(m, -TW + 0.42, -0.3, back, { y: HI, H: TH, r, n: 4 + (r() * 3 | 0) }); pipe(m, TW - 0.2, -0.28, back, 0.075, { y: HI - 0.02, H: TH, mat: r() < 0.5 ? 'cloth' : 'iron', sh: 1.5 }); pipe(m, TW - 0.4, -0.5, back + 0.25, 0.042, { y: HI + 0.02, H: TH, sh: 1.8, bands: 4 }); if (r() < 0.7) pipe(m, TW - 0.54, -0.36, back + 0.1, 0.026, { y: HI + 0.05, H: TH, sh: 2.2, bands: 5 }); if (day) skylight(m, L, -0.1, -len * (0.42 + r() * 0.2));
  // A steel rail along one of the walls, to hold on to.
  { const s = r() < 0.5 ? -1 : 1; const [a, b] = [1.1, -near - 1.1]; if (b - a > 4) { const pts = [[s * TW, 0.9, -a]]; const k = Math.ceil((b - a) / 0.9); for (let i = 0; i <= k; i++) pts.push([s * (TW - 0.075), 0.9, -a - (b - a) * i / k]); pts.push([s * TW, 0.9, -b]); if (!(things && s > 0) && o.glance !== 'side') { cord(m, 'iron', pts, 0.019, { sh: 2.6, n: 8 }); for (let u = a + 0.7; u < b - 0.3; u += 1.8) bracket(m, spot(s * TW, 0.9, -u, -s * Math.PI / 2), 0.075); for (const u of [a, b]) m.tube('iron', s * (TW - 0.004), 0.9, -u, 0.036, 0.008, { axis: 'x', seg: 12, sh: 2.2 }); } } }
  if (mouth === 'door') mat(m, 0, -0.62); if (end === 'door') mat(m, 0, N + 0.6);
  // What people have left down here. It's always against a wall, so there's a way past it. two: a door that's on the other wall when she looks at it again (glance.js).
  let two = null;
  if (things) { const bag = ['trolley', 'crates', 'cartons', 'cart', 'folded', 'fences', 'fountain', 'bins', 'door', 'door', 'hose']; const list = []; while (bag.length) list.push(bag.splice(Math.floor(r() * bag.length), 1)[0]); if (o.glance === 'side') list.splice(2, 0, 'side'); const far = -near - 2.6; for (let u = 3.4 + r() * 2, i = 0; u < far && i < list.length; u += 3.6 + r() * 3.4, i += 1) { if (day && Math.abs(u - len * 0.5) < 2) continue; if (odd && what === 'cup' && Math.abs(u - 9) < 2.4) continue; const s = r() < 0.5 ? -1 : 1; const n = list[i]; const ry = -s * Math.PI / 2; if (n === 'door') { shutDoor(m, s * TW, -u, ry); continue; } if (n === 'side') { two = [s, u]; continue; } const it = thing(G, n); const [off, w, d] = { trolley: [0.38, 0.4, 0.62], crates: [0.22, 0.62, 0.22], cartons: [0.44, 0.52, 0.42], cart: [0.3, 0.3, 0.6], folded: [0, 0.24, 0.24], fences: [0, 0.8, 0.26], fountain: [0, 0.21, 0.2], bins: [0.02, 0.98, 0.22], hose: [0, 0.4, 0.1] }[n]; const long = n === 'trolley' || n === 'cart'; const tw = long ? (r() < 0.5 ? 0 : Math.PI) + (r() - 0.5) * 0.12 : ry; const x = s * (TW - off - (long ? 0 : 0.01)); items.push(put(it, L, x, -u, tw, { h: 0.7 })); const c = long ? s * (TW - off) : s * (TW - off - (n === 'crates' ? 0 : n === 'cartons' ? 0 : d)); const [hw, hd] = long ? [w, d] : [d, w]; const cz = n === 'crates' ? -u + (s > 0 ? 0.25 : -0.25) * 1 : -u; walls.push({ x: c, z: cz, hw, hd, ry: 0 }); if (n !== 'hose') shadow(dim, c, cz, hw * 2 + 0.35, hd * 2 + 0.35); } if (!(odd && what === 'cup') && r() < 0.6) extinguisher(m, TW - 0.02, -1.5 - r(), -Math.PI / 2); }
  // The same extinguisher and the same cup, in two of them (late.js).
  if (odd && what === 'cup') { extinguisher(m, -TW, -8.6, Math.PI / 2); walls.push(block(-TW, -TW + 0.24, -8.75, -8.45)); cup(m, dim, -0.62, -9.5); }
  // Somebody's walked through here with wet feet. They go along the middle, and over to the wall, and that's where they stop.
  const marks = make(); if (odd && what === 'feet') { const S1 = (t) => { const u = 4 + t * 0.62; const q = ease((t - 9) / 6); return [0.35 - q * (TW + 0.24), -u + q * 1.1]; }; for (let i = 0; i < 18; i++) { const [a, b, c] = [S1(i), S1(i + 0.5), S1(i - 0.5)]; const yaw = Math.atan2(b[0] - c[0], -(b[1] - c[1])); const e = i % 2 ? 1 : -1; const [x, z] = [a[0] + Math.cos(yaw) * e * 0.075, a[1] + Math.sin(yaw) * e * 0.075]; if (x < -TW + 0.05) break; const P = spot(x, 0.004, z, -yaw); marks.quad('bare', P(-0.05, 0, 0.125), P(0.05, 0, 0.125), P(0.05, 0, -0.125), P(-0.05, 0, -0.125), { uv: e > 0 ? [0, 0, 1, 1] : [1, 0, 0, 1], sh: 1.5 }); } }
  const clocks = []; if (clock) { const u = clamp(len * (0.4 + r() * 0.2), 5, len - 6); const zc = day ? -u + 3.4 : -u; if (r() < 0.6 || turn) clocks.push(clockAt(G, m, 0.0, TH - 0.5, zc - (kind === 'strip' ? 0 : 0), 0, { r: 0.19, hang: 0.31 })); else clocks.push(clockAt(G, m, 0, DH + 0.36, N + 0.012, 0, { r: 0.17 })); }
  items.push(...E0.leaves, G.mesh(bake(m, L)), G.mesh(dim, { decal: true })); if (odd && what === 'feet') items.push(G.mesh(marks, { decal: true }));
  const pair = two && [1, -1].map((e, i) => { const q = make(); shutDoor(q, e * two[0] * TW, -two[1], -e * two[0] * Math.PI / 2); return G.mesh(bake(q, L), { on: !i }); }); if (pair) items.push(...pair);
  const turns = pair ? [{ boxes: [-1, 1].map((e) => [e * TW - 0.35, e * TW + 0.35, 0, 2.2, -two[1] - 0.65, -two[1] + 0.65]), saw: 0.4, do() { pair[0].on = false; pair[1].on = true; }, back() { pair[0].on = true; pair[1].on = false; } }] : null;
  return piece(o, { items, walls, ports, lights: hazy(L), clocks, len, turns, loud: 0.55, way: () => (turn ? [[0, near + 0.4], [0, N + TW], [s0 * (TW + 0.9), N + TW]] : [[0, N + 1], [0, N - 0.8]]) });
}

// It goes up, or down, and there's a rail down the middle of it.
export function ramp(G, o = {}) {
  materials(); const { len = 17, up = true, mouth = 'open', end = 'open', seed = 1, day = false, clock = null } = o; const r = rnd(seed + 40); const skin = o.skin || (r() < 0.6 ? 'raw' : 'block'); const N = -len; const m = make(); const L = lampsOf(0.055); const [a, b] = [1.3, len - 1.3]; const rise = (up ? 1 : -1) * (b - a) / 8; const g = (z) => rise * clamp((-z - a) / (b - a), 0, 1); const us = [a, b]; const E0 = ends(G, m, N, -TW, TW, TH, { mouth, end, y: rise, skin }); const walls = [...E0.walls, side(-TW - 0.1, 0.05, N), side(TW + 0.1, 0.05, N)];
  row(m, L, len, { kind: o.lamp || (r() < 0.5 ? 'strip' : 'cage'), r, g, dead: 0.1, ghosts: [mouth === 'open', end === 'open'], gap: 4.4 });
  // Glass blocks on one side, with the day on the other side of them.
  const panel = day ? [[len * 0.36, len * 0.36 + 2.4], [len * 0.36 + 3.2, len * 0.36 + 5.6]].filter((p) => p[1] < b) : []; const dayS = r() < 0.5 ? -1 : 1;
  for (const s of [-1, 1]) { const holes = s === dayS ? panel.map(([p, q]) => [p, q, 1.3, 2.3]) : []; const P = (u, h) => [s * TW, g(-u) + h, -u]; wall(m, P, [0, len], TH, [-s, 0, 0], { skin, holes, g }); for (const [p, q, y0, y1] of holes) { grid(m, 'daylit', (u, h) => [s * (TW + 0.1), g(-u) + h, -u], [p, q], [y0, y1], [-s, 0, 0], { sh: 0.95 }); for (const [u, w] of [[p, 1], [q, 1]]) m.box('concrete', s * (TW + 0.05), g(-u) + (y0 + y1) / 2, -u, 0.1, y1 - y0 + 0.02, 0.012 * w, { sh: 1.6 }); for (const h of [y0, y1]) { const [ya, yb] = [g(-p) + h, g(-q) + h]; m.box('concrete', s * (TW + 0.04), (ya + yb) / 2, -(p + q) / 2, 0.16, 0.025, Math.hypot(q - p, yb - ya), { rx: Math.atan2(yb - ya, q - p), sh: 1.7, faces: 'nsewtb' }); } L.push({ x: s * (TW - 0.12), y: g(-(p + q) / 2) + 1.8, z: -(p + q) / 2, i: 1.15, k: 0.3, long: 1.9 }); } }
  const y = (h) => (u, v) => [v, g(-u) + h, -u]; const s2 = (u, v) => 1 - 0.3 * Math.exp(-(TW - Math.abs(v)) / 0.14); grid(m, 'screed', y(0), [0, a], [-TW, TW], [0, 1, 0], { sh: s2 }); grid(m, 'screed', y(0), [b, len], [-TW, TW], [0, 1, 0], { sh: s2 }); { const q = Math.hypot(1, rise / (b - a)); const n = [0, 1 / q, (rise / (b - a)) / q]; for (const [mt, x0, x1, k] of [['concrete', -TW, -TW + 0.16, 0.9], ['rib', -TW + 0.16, TW - 0.16, 1.05], ['concrete', TW - 0.16, TW, 0.9]]) { const kk = m.scale[mt]; const st2 = Math.round((b - a) / 0.7); for (let i = 0; i < st2; i++) { const [u0, u1] = [a + (b - a) * i / st2, a + (b - a) * (i + 1) / st2]; const c = Math.max(1, Math.round((x1 - x0) / 0.7)); for (let j = 0; j < c; j++) { const [v0, v1] = [x0 + (x1 - x0) * j / c, x0 + (x1 - x0) * (j + 1) / c]; const p = [y(0)(u0, v0), y(0)(u0, v1), y(0)(u1, v1), y(0)(u1, v0)]; const t = [[v0, u0], [v1, u0], [v1, u1], [v0, u1]].map(([e, f]) => [e / kk, f / kk]); m.tri(mt, p[0], p[1], p[2], t[0], t[1], t[2], k, n); m.tri(mt, p[0], p[2], p[3], t[0], t[2], t[3], k, n); } } } }
  grid(m, 'concrete', y(TH), [0, len], [-TW, TW], [0, -1, 0], { us, sh: 0.72 }); for (const u of [a, b]) { m.box('iron', 0, g(-u) + 0.002, -u, 2 * TW, 0.006, 0.07, { sh: 2.4, faces: 't' }); for (const s of [-1, 1]) m.box('dark', s * (TW - 0.001), g(-u) + TH / 2, -u, 0.006, TH, 0.02, { sh: 2.4, faces: 'ew' }); }
  tray(m, -TW + 0.42, -0.4, N + 0.4, { y: HI, H: TH, r, g, n: 4 }); pipe(m, TW - 0.2, -0.36, N + 0.4, 0.075, { y: HI - 0.02, H: TH, g, sh: 1.5, mat: r() < 0.5 ? 'cloth' : 'iron' }); if (r() < 0.6) pipe(m, TW - 0.4, -0.5, N + 0.56, 0.036, { y: HI + 0.02, H: TH, g, sh: 1.8, bands: 4 });
  // Two bars on posts that are set into the floor.
  const [p0, p1] = [a + 0.35, b - 0.35]; const bar = (h, x, q) => cord(m, 'iron', [[x, g(-p0) + h - (h > 0.8 ? 0.42 : 0), -p0 + 0.02], [x, g(-p0) + h - 0.03, -p0 + 0.02], ...Array.from({ length: Math.ceil((p1 - p0) / 0.9) + 1 }, (_, i, l) => { const u = p0 + (p1 - p0) * i / Math.ceil((p1 - p0) / 0.9); return [x, g(-u) + h, -u]; }), [x, g(-p1) + h - 0.03, -p1 - 0.02], [x, g(-p1) + h - (h > 0.8 ? 0.42 : 0), -p1 - 0.02]], q, { sh: 2.8, n: 9 }); bar(0.92, 0, 0.023); bar(0.5, 0, 0.016); const n = Math.round((p1 - p0) / 1.5); for (let i = 0; i <= n; i++) { const u = p0 + (p1 - p0) * i / n; m.tube('iron', 0, g(-u) + 0.46, -u, 0.02, 0.92, { seg: 9, sh: 2.6 }); foot(m, spot(0, g(-u) - 0.002, -u, 0.3)); } walls.push(block(-0.05, 0.05, -p0 + 0.05, -p1 - 0.05));
  const clocks = clock ? [clockAt(G, m, 0, rise + TH - 0.42, N + 1.0, 0, { r: 0.17, hang: 0.25 })] : [];
  return piece(o, { items: [...E0.leaves, G.mesh(bake(m, L))], walls, ports: E0.ports, lights: hazy(L), clocks, len, loud: 0.6, ground: (x, z) => g(z), way: () => [[0.75, -1.2], [0.85, -b], [0.3, N + 0.5], [0, N - 0.8]] });
}

// ───────────────────────── the stairs ─────────────────────────
// Ten steps, a landing, and ten more coming back the other way. There's a wall between them.
// The two doors can't be any closer together than this: maze.js gives her the walls of the rooms on the other side of them, too, for a meter to each side.
// on: there isn't a door, and the landing goes straight on to the bottom of the next one.
export function stair(G, o = {}) {
  materials(); const { up = true, turn = 1, mouth = 'door', end = 'door', seed = 1, day = true, clock = null } = o; const r = rnd(seed + 80); const skin = o.skin || 'block'; const m = make(); const L = lampsOf(0.055); const [w, t, H, RISE, RUN, L0, n] = [0.88, 0.16, 2.6, 1.65, 2.9, 1.35, 10]; const d = up ? RISE : -RISE; const z1 = -L0 - RUN; const z2 = z1 - 1.45; const [xa, xb] = [w + t, 3 * w + t]; const mid = 2 * w + t; const X = (x) => turn * x;
  const ga = (z) => d * clamp((-z - L0) / RUN, 0, 1); const gb = (z) => 2 * d - d * clamp((-z - L0) / RUN, 0, 1); const nx = (v) => [turn * v, 0, 0];
  // The walls: the outside one of each flight, the one between them, and the end of the landing.
  const long = (x, f, g, u0, u1, nn, hs = {}) => wall(m, (u, h) => [X(x), g(-u) + h, -u], [u0, u1], H, nx(nn), { skin, g, ...hs }); const usA = [0, L0, L0 + RUN, -z2]; for (let i = 0; i < 3; i++) { long(-w, 0, ga, usA[i], usA[i + 1], 1); long(xb, 0, gb, usA[i], usA[i + 1], -1); } for (const [x, g, nn] of [[w, ga, -1], [xa, gb, 1]]) { long(x, 0, g, 0, L0, nn); long(x, 0, g, L0, L0 + RUN, nn); } m.box('concrete', X(w + t / 2), d + H / 2, z1 - 0.004, t, H, 0.01, { sh: 1.2, faces: 'n' });
  const win = day ? [[mid / 2 - 0.62, mid / 2 + 0.62, 1.15, 2.15]] : []; wall(m, (u, h) => [X(u), d + h, z2], [-w, xb], H, [0, 0, 1], { skin, holes: win }); for (const [p, q, y0, y1] of win) { grid(m, 'daylit', (u, h) => [X(u), d + h, z2 - 0.1], [p, q], [y0, y1], [0, 0, 1], { sh: 0.95 }); for (const x of [p, q]) m.box('concrete', X(x), d + (y0 + y1) / 2, z2 - 0.05, 0.012, y1 - y0, 0.1, { sh: 1.6 }); for (const y of [y0, y1]) m.box('concrete', X((p + q) / 2), d + y, z2 - 0.04, q - p, 0.012, 0.13, { sh: 1.7, faces: 'nstb' }); L.push({ x: X((p + q) / 2), y: d + 1.65, z: z2 + 0.14, i: 1.35, k: 0.34, long: 1, across: true }); }
  // The floors and the ceilings.
  const fl = (x0, x1, za, zb, y, up2, mt = 'screed', sh = 1) => grid(m, mt, (u, v) => [X(u), y, -v], [x0, x1], [-za, -zb], [0, up2, 0], { step: 0.5, sh }); fl(-w, w, 0, -L0, 0, 1); fl(xa, xb, 0, -L0, 2 * d, 1); fl(-w, xb, z1, z2, d, 1); fl(-w, w, 0, -L0, H, -1, 'concrete', 0.75); fl(xa, xb, 0, -L0, 2 * d + H, -1, 'concrete', 0.75); fl(-w, xb, z1, z2, d + H, -1, 'concrete', 0.75); for (const [x0, x1, g] of [[-w, w, ga], [xa, xb, gb]]) grid(m, 'concrete', (u, v) => [X(u), g(-v) + H, -v], [x0, x1], [L0, L0 + RUN], [0, -1, 0], { step: 0.5, sh: 0.72 });
  // The steps. Each one's got a steel edge with a strip of rubber in it.
  const step = (x0, x1, za, zb, ya, yb) => { const [y0, y1] = [Math.min(ya, yb), Math.max(ya, yb)]; const face = yb > ya ? za : zb; const top = yb > ya ? yb : ya; const nz2 = (yb > ya ? 1 : -1) * (za > zb ? 1 : -1); grid(m, 'screed', (u, v) => [X(u), top, za + (zb - za) * v], [x0, x1], [0, 1], [0, 1, 0], { sh: 1.05 }); if (Math.abs(ya - yb) > 0.01) grid(m, 'concrete', (u, v) => [X(u), y0 + v, face], [x0, x1], [0, y1 - y0], [0, 0, nz2], { sh: 0.62 }); const e = yb > ya ? Math.sign(zb - za) * 0.022 : -Math.sign(zb - za) * 0.022; const at = face + e; m.box('iron', X((x0 + x1) / 2), top - 0.008, at, x1 - x0, 0.022, 0.048, { sh: 3, faces: 'nst' }); m.box('dark', X((x0 + x1) / 2), top + 0.0035, at, x1 - x0, 0.002, 0.018, { sh: 5, faces: 't' }); };
  const h = RISE / n; const e = RUN / n; for (let i = 0; i < n; i++) { step(-w, w, -L0 - i * e, -L0 - (i + 1) * e, up ? i * h : -i * h, up ? (i + 1) * h : -(i + 1) * h); step(xa, xb, z1 + i * e, z1 + (i + 1) * e, d + (up ? i * h : -i * h), d + (up ? (i + 1) * h : -(i + 1) * h)); }
  // Something to hold on to, on both sides.
  const rail = (x, g, s) => { const pts = [[X(x), g(-L0 + 0.22) + 0.9, -L0 + 0.22]]; for (let i = 0; i <= 8; i++) { const z = -L0 + 0.12 - (RUN + 0.24) * i / 8; pts.push([X(x + s * 0.07), g(z) + 0.9, z]); } pts.push([X(x), g(z1 - 0.22) + 0.9, z1 - 0.22]); cord(m, 'iron', pts, 0.019, { sh: 2.8, n: 8 }); for (const k of [0.14, 0.5, 0.86]) { const z = -L0 - RUN * k; bracket(m, spot(X(x), g(z) + 0.9, z, turn * s * Math.PI / 2), 0.07); } for (const z of [-L0 + 0.22, z1 - 0.22]) m.tube('iron', X(x + s * 0.004), g(z) + 0.9, z, 0.034, 0.008, { axis: 'x', seg: 12, sh: 2.2 }); }; rail(-w, ga, 1); rail(w, ga, -1); rail(xa, gb, 1); rail(xb, gb, -1);
  caged(m, L, X(-w), H - 0.42, -0.72, turn * Math.PI / 2, { i: 1.0 }); caged(m, L, X(xb), 2 * d + H - 0.42, -0.72, -turn * Math.PI / 2, { i: 1.0 }); caged(m, L, X(-w), d + H - 0.42, (z1 + z2) / 2, turn * Math.PI / 2, { i: 1.0 }); if (r() < 0.6) lifted(m, (q) => extinguisher(q, 0, 0, 0), X(xb - 0.16), d, z2 + 0.02);
  // The way in and the way out.
  const ports = {}; const leaves = []; const walls = [side(X(-w - 0.1), 0.1, z2), side(X(xb + 0.1), 0.1, z2), block(X(-w), X(xb), z2 - 0.2, z2), block(X(w), X(xa), -L0 + 0.02, z1)];
  const front = (x, y, z) => { across(m, z, X(x) - w, X(x) + w, H, -1, { y, skin, holes: [[X(x) - DW / 2, X(x) + DW / 2, 0, DH]] }); frame(m, X(x), y, z, Math.PI); walls.push(...jambsAt(X(x), z, w)); }; const wide = { ry: Math.PI, w: 2 * w, h: H };
  if (mouth === 'on') ports.in = { x: 0, z: 0, ...wide }; else { front(0, 0, -0.06); lining(m, 0, 0); ports.in = { x: 0, z: 0, ry: Math.PI, w: DW, h: DH }; leaves.push(door(G, ports.in, { x: 0, z: 0, ry: 0 })); }
  if (end === 'on') ports.out = { x: X(mid), y: 2 * d, z: 0, ...wide }; else { front(mid, 2 * d, 0); ports.out = { x: X(mid), y: 2 * d, z: 0, ry: Math.PI, w: DW, h: DH, door: { k: 0, open: false } }; leaves.push(door(G, ports.out, { x: X(mid), y: 2 * d, z: 0, ry: Math.PI })); }
  const clocks = clock ? [clockAt(G, m, X(mid - 0.1), d + H - 0.42, z2 + 0.012, 0, { r: 0.17 })] : [];
  return piece(o, { items: [...leaves, G.mesh(bake(m, L))], walls, ports, lights: hazy(L, 12), clocks, loud: 0.45, ground: (x, z) => (z < z1 ? d : turn * x > w + t / 2 ? gb(z) : ga(z)), way: () => [[0, -L0], [0, z1 - 0.7], [X(mid), z1 - 0.7], [X(mid), -L0 * 0.55], [X(mid), 0.9]] });
}
const jambsAt = (x, z, w) => [block(x - w, x - DW / 2 - 0.02, z - 0.05, z + 0.05), block(x + DW / 2 + 0.02, x + w, z - 0.05, z + 0.05)];

// What's there when there isn't anything there any more.
export function blank(G) { materials(); const m = make(); wall(m, (u, h) => [u, h, -0.02], [-3, 3], 3.6, [0, 0, 1], { skin: 'raw' }); return { items: [G.mesh(bake(m, EVEN()))], walls: [block(-3, 3, -0.4, -0.05)], ports: { in: { x: 0, z: 0, ry: Math.PI, w: 2 * TW, h: TH } }, people: [], lights: [], env: { ...AIR }, sound: 'tile' }; }

// ───────────────────────── the changing rooms ─────────────────────────
// What they race in, on their feet: it laces up over the ankle, and there's a plate on the bottom.
function racer(m, x, y, z, ry, { side: sd = 1, sh = 1 } = {}) { cast(m, 'gear race boot', spot(x, y, z, ry), (q, P) => raceBoot(q, P), { sh, side: sd }); }
Object.assign(THINGS, {
  boots0(m) { pair(m, racer, 0, 0, 0.0, 0, { gap: 0.12, splay: 0.05, sh: 0.62 }); }, boots1(m) { pair(m, racer, 0, 0, 0.0, 0, { gap: 0.12, splay: 0.07, sh: 1.7 }); }, boots2(m) { pair(m, racer, 0, 0, 0.0, 0, { gap: 0.12, splay: 0.03, sh: 1.1 }); },
  hers(m) { pair(m, boot, 0, 0, 0, 0, { gap: 0.17, slump: 0.12 }); },
  duffel, bottle, // gear.js
  towel(m) { towel(m, 'peg', at(0, 0.036, 0.074), { hem: 0, parts: sparse('peg') }); },
  folds(m) { stuff('cotton', m); linens(m, spot(0, 0, 0), 4, 0.36, 0.26, 0.054); },
  folds1(m) { folded(m, at(0, 0, 0), { n: 1, w: 0.3, d: 0.4, h: 0.042, seed: 4 }); },
  scale, crt: tv, seats, gate, // gear.js
});
// A piece of cloth from cloth.js with only every second row in it, for where there are a lot of them. The folds go along it, so there's nothing in the ones that are left out. u and v: how far a row was.
export const sparse = (name) => { const all = []; lay(make(), name, spot(0, 0, 0), { how: (is, i, j, e, c) => { if (!all.includes(c)) all.push(c); return null; } }); const half = (n, yes) => Array.from({ length: n + 1 }, (_, i) => i).filter((i) => !yes || i % 2 === 0 || i === n || i === n - 1 && n % 2 === 0); return all.map((c) => { const arm = c.is.startsWith('arm'); const [I, J] = [half(c.nu, arm), half(c.nv, !arm && c.nv > 6)]; const pick = (l) => J.flatMap((j) => I.map((i) => l[j * (c.nu + 1) + i])); return { ...c, nu: I.length - 1, nv: J.length - 1, p: pick(c.p), n: pick(c.n), a: pick(c.a), z: pick(c.z), u: (i) => I[i] / c.nu, v: (j) => J[j] / c.nv }; }); };
// What they race in, on a hanger that's on a hook: outfit() in cloth.js, but there are five of them in here, so they've got fewer rows. i: which of the seven it is.
function outfit(m, P, i) {
  const [name, low, f] = [i % 2 ? 'silk2' : 'silk', 0.082, i % 4 > 1 ? -1 : 1]; const tip = f * (i % 2 ? 0.012 : 0.007);
  // All that's seen of the hanger is the hook, and the wood where the collar's open.
  m.loft('wood', [-1, -0.55, -0.15, 0.15, 0.55, 1].map((t) => ring(6, (k) => P(t * 0.205, -low - 0.0075 - 0.043 * Math.abs(t) ** 1.35 + t * tip * 0.96 + 0.0115 * Math.sin(k), 0.012 * t * t + 0.008 * Math.cos(k)))), { sh: 2.1 }); m.loft('iron', [[-0.071, 0.0062], [-0.066, 0.0036]].map(([y, q]) => ring(6, (k) => P(q * Math.cos(k), y, q * Math.sin(k)))), { sh: 3.2, ends: '1' });
  cord(m, 'iron', [[0, -low + 0.01], [0, -0.034], [0.0095, -0.019], [0.0128, -0.009], [0.0085, 0.0072], [0.001, 0.0102], [-0.0065, 0.0078], [-0.0112, 0.001], [-0.0125, -0.0055]].map(([x, y]) => P(x, y, 0)), 0.0022, { sh: 3.6, n: 4 });
  lay(m, name, (a, b, c) => P(a, b - low + 0.018, c), { mat: `silk${i}`, thick: 0.0026, flip: f < 0, deep: 0.24, parts: sparse(name), how: (is, a, b, e, c) => {
    const [u, v] = [c.u(a), c.v(b)]; const back = is === 'back'; if (back ? (e ? v > 0.24 : u > 0.22 && u < 0.78 && v < 1) : is === 'front' ? e : is !== 'collar' && e && u < 0.92) return null;
    return { uv: back || is === 'front' ? [(back ? 0.504 : 0.004) + 0.492 * (f > 0 ? u : 1 - u), v * 0.742 + 0.002] : is === 'collar' ? [u, 0.97] : u > 0.89 ? [v, 0.95] : [v, 0.8], sh: e ? 0.5 : 1 };
  } });
}
// There are seven of them, and they're cut for somebody who's a meter and a half tall.
const suitOf = (G, i) => once(G, `suit${i}`, () => { const m = make(); outfit(m, at(0, 0.014, 0.082, 0, 0, 0, 0.85), i % 7); return G.mesh(bake(m, EVEN())); });

export function dressing(G, o = {}) {
  materials(); const { mine = false, bag = mine, flip = false, seed = 1, odd = false, what = 'boots', clock = null, end = 'door', mouth = 'door' } = o; const r = rnd(seed + 120); const s = flip ? -1 : 1; const X = (x) => s * x; const [W, H, N, xo] = [2.9, 2.7, -8.6, -0.75]; const m = make(); const dim = make(); const L = lampsOf(0.06); const items = []; const skin = mine ? 'pale' : r() < 0.5 ? 'pale' : 'tiled'; const wash = mine ? [] : [[6.28, 7.14, 0, 2.06]];
  const E0 = ends(G, m, N, -W, W, H, { mouth, end, x: X(xo), skin, gone: o.gone }); const walls = [...E0.walls, side(-W - 0.1, 0.1, N), side(W + 0.1, 0.1, N)]; for (const q of [-1, 1]) wall(m, (u, h) => [q * W, h, -u], [0, -N], H, [-q, 0, 0], { skin, holes: q === s ? wash : [] }); flat(m, 'vinyl', -W, W, 0, N, 0, 1, { sh: 0.95 }); flat(m, 'concrete', -W, W, 0, N, H, -1, { sh: 0.95 });
  for (const [x, z] of [[-1.0, -2.3], [-1.0, -6.3]]) strip(m, L, X(x), H, z, { i: 1.45, k: 0.24, guard: false }); mat(m, 0, -0.62); mat(m, X(xo), N + 0.6); drain(m, spot(X(-0.5), 0, -4.4), 0.16, 0.16, 0.02);
  // A peg for each of them down one side, with a shelf over it, a bench under it, and her boots under that.
  const [z0, gap, n] = [-1.15, 0.46, 15]; const zAt = (i) => z0 - (i + 0.5) * gap; const mid = z0 - n * gap / 2; const long = n * gap; const wl = X(-W); const ry = s * Math.PI / 2; const P = (x, y, z) => [X(-W + x), y, z];
  stalls(m, (a, b, c) => P(a, b, z0 - c), long, 5); for (let i = 0; i <= 5; i++) solid(m, 'wood', spot(X(-W), 0, z0 - i * long / 5, ry), 0.024, 2.02, 0.32, { b: 1.02, c: 0.16, r: 0.006, sh: 1.6, skip: 'n', foot: 0.75, along: 'y', seed: i });
  const boots = []; for (let i = 0; i < n; i++) { const z = zAt(i); peg(m, spot(X(-W + 0.026), 1.71, z, ry)); m.box('iron', ...P(0.011, 1.84, z), 0.022, 0.07, 0.096, { sh: 2.6, faces: 'nsewtb' }); m.box('white', ...P(0.0232, 1.84, z), 0.002, 0.056, 0.082, { faces: 'ew', sh: 1.1 }); for (const e of [-0.016, 0.016]) if (e < 0 || i > 4) m.box('dark', ...P(0.0252, 1.84, z + e), 0.002, 0.036, 0.016, { faces: 'ew', sh: 3 });
    const k = (i * 5 + seed * 3) % 9; const hers = mine && i === 6; const mid = i % 3 === 1; // there's only room for a hanger in the middle of each of these, between the boards
    if (hers) coat(m, X(-W + 0.03), 1.71, z, ry, { sh: 0.62, k: 0.9, kind: 'loop2', fur: true }); else if (mid && k !== 6) items.push(put(suitOf(G, (i * 5 + seed) % 7), L, X(-W + 0.045), z, ry + (r() - 0.5) * 0.12, { y: 1.72, h: -0.3 })); else if (!mid && (k === 3 || k === 6)) items.push(put(thing(G, 'towel'), L, X(-W + 0.05), z, ry, { y: 1.7, h: -0.3 })); if ((i * 7 + seed) % 5 === 0) items.push(put(thing(G, 'folds'), L, X(-W + 0.15), z, ry, { y: 2.042, h: 0.1 })); if ((i + seed) % 6 === 2) items.push(put(thing(G, 'bottle'), L, X(-W + 0.2), z + 0.1, 0, { y: 0.455, h: 0.1 }));
    const b = put(thing(G, hers ? 'hers' : `boots${(i * 2 + seed) % 3}`), L, X(-W + 0.27), z, ry + (r() - 0.5) * 0.1, { y: 0.011, h: 0.15, k: 2.1 }); items.push(b); boots.push([b, X(-W + 0.27), z]); }
  walls.push(block(X(-W), X(-W + 0.44), z0 + 0.03, z0 - long - 0.03));
  // Mirrors down the other side, with bulbs around them.
  const wr = X(W); const Q = (x, y, z) => [X(W - x), y, z]; const f = s > 0 ? 'w' : 'e'; { const T = (a, b, c) => Q(a, b, -1.6 - c); along(m, 'enamel', T, rect(0.42, 0.036, 0.01, 0.21, 0.7595), 0, 4.3, { n: 8, sh: [1.5, 1.9, 1.5, 1, 0, 0, 0.7, 1.1], ends: '01' }); along(m, 'enamel', T, rect(0.016, 0.07, 0.005, 0.008, 0.812), 0, 4.3, { n: 8, sh: [1.3, 1.8, 1.6, 1, 0, 0, 0, 1], ends: '01' }); along(m, 'enamel', T, rect(0.02, 0.07, 0.004, 0.36, 0.707), 0.03, 4.27, { n: 8, sh: 0.9 }); } for (const z of [-1.65, -3.05, -4.45, -5.85]) solid(m, 'enamel', spot(...Q(0.19, 0.37, z)), 0.36, 0.74, 0.03, { r: 0.005, sh: 1.2, foot: 0.7, skip: 'b' });
  for (let i = 0; i < 4; i++) { const z = -2.15 - i * 1.07; const K = (a, y, c) => spot(wr, 0, z, -ry)(a, y, c); m.quad('mirror', K(-0.33, 0.98, 0.022), K(0.33, 0.98, 0.022), K(0.33, 1.78, 0.022), K(-0.33, 1.78, 0.022), { uv: [0, 0, 1, 1], sh: 1.5 }); for (const [a, y, w, h] of [[0, 0.95, 0.882, 0.054], [0, 1.81, 0.882, 0.054], [-0.385, 1.38, 0.112, 0.812], [0.385, 1.38, 0.112, 0.812]]) solid(m, 'wood', K, w, h, 0.0375, { a, b: y, c: 0.01875, r: 0.007, sh: 2.2, skip: 'n', seed: i }); const dead = (i * 5 + seed) % 7; for (const e of [-1, 1]) for (let j = 0; j < 4; j++) bulb(m, (a, b, c) => K(a + e * 0.385, b + 1.08 + j * 0.2, c + 0.037), (e > 0 ? j + 4 : j) !== dead); L.push({ x: X(W - 0.14), y: 1.38, z, i: 0.55, k: 0.7, long: 0.7 }); if (i !== 1 || !mine) items.push(put(thing(G, 'stool'), L, X(W - 0.62 - r() * 0.2), z + (r() - 0.5) * 0.3, r() * 3, { h: 0.4 })); }
  for (let i = 0; i < 7; i++) { const z = -1.9 - i * 0.62; const k = Math.floor(r() * 4); if (k === 0) items.push(put(thing(G, 'folds'), L, X(W - 0.2), z, ry + r() * 0.2, { y: 0.78, h: 0.1 })); else if (k === 1) items.push(put(thing(G, 'bottle'), L, X(W - 0.14 - r() * 0.15), z, 0, { y: 0.778, h: 0.1 })); else if (k === 2) tissues(m, spot(...Q(0.18, 0.7775, z), r() * 0.4)); else dryer(m, spot(...Q(0.22, 0.7775, z), s > 0 ? 0.5 : 2.6)); }
  walls.push(block(X(W - 0.42), X(W), -1.55, -5.95));
  // A bench down the middle of the room.
  const bx = 0.75; longSeat(m, spot(X(bx), 0, -4), 2.9); shadow(dim, X(bx), -4, 0.7, 3.2); walls.push(block(X(bx - 0.24), X(bx + 0.24), -2.5, -5.5));
  const B = bag ? put(thing(G, 'duffel'), L, X(bx), -4.4, Math.PI / 2 - 0.12, { y: 0.457, h: 0.2 }) : null; if (B) items.push(B); if (mine) { items.push(put(thing(G, 'bottle'), L, X(bx + 0.04), -3.55, 0, { y: 0.457, h: 0.1 })); items.push(put(thing(G, 'folds1'), L, X(bx), -3.0, 0.3, { y: 0.457, h: 0.1 })); } else { items.push(put(thing(G, 'folds'), L, X(bx - 0.02), -2.95, 0.3, { y: 0.457, h: 0.1 })); if (r() < 0.6) shoes(m, X(bx + 0.02), -5.75, 0.5, 0.7); }
  // A shower, in all of them that aren't hers. The curtain's half open.
  if (!mine) {
    const [a, b, d, h] = [-6.28, -7.14, 1.25, 2.3]; const K = (x, y, z) => [X(W + x), y, z]; const T = (P, u, v, n, sh = 0.8) => grid(m, 'tile', P, u, v, n, { sh, step: 0.6 }); T((u, y) => K(d, y, -u), [6.1, 7.32], [0, h], [-s, 0, 0], 0.95); for (const [z, n] of [[-6.1, -1], [-7.32, 1]]) T((u, y) => K(u, y, z), [0, d], [0, h], [0, 0, n]); T((u, v) => K(u, 0.0, -v), [0, d], [6.1, 7.32], [0, 1, 0], 0.6); T((u, v) => K(u, h, -v), [0, d], [6.1, 7.32], [0, -1, 0], 0.7); for (const [z, n] of [[a, -1], [b, 1]]) T((y, u) => K(0.0 + u, y, z), [0, 2.06], [0, 0.02], [0, 0, n]); L.push({ x: X(W + 0.45), y: 1.95, z: -6.7, i: 0.75, k: 0.7, ghost: true });
    for (const z of [a + 0.02, b - 0.02]) solid(m, 'enamel', spot(X(W - 0.012), 1.04, z), 0.034, 2.08, 0.05, { r: 0.007, sh: 1.5, skip: 'b' }); solid(m, 'enamel', spot(X(W - 0.012), 2.08, (a + b) / 2), 0.034, 0.05, a - b + 0.09, { r: 0.007, sh: 1.5 }); solid(m, 'tile', spot(X(W + 0.05), 0.045, (a + b) / 2), 0.13, 0.09, a - b, { r: 0.012, sh: 0.95, skip: 'b' });
    showerPipe(m, spot(X(W + d), 0, -6.71, -ry)); drain(m, spot(X(W + 0.6), 0, -6.71), 0.15, 0.15, 0.018); for (let i = 0; i < 8; i++) cord(m, 'iron', Array.from({ length: 7 }, (_, j) => [X(W + 0.07) + 0.019 * Math.sin(j / 6 * TAU), 1.973 + 0.019 * Math.cos(j / 6 * TAU), a - 0.04 - i * 0.05 + 0.004 * Math.sin(i * 3)]), 0.0022, { sh: 4, n: 3 });
    m.tube('iron', X(W + 0.07), 1.98, (a + b) / 2, 0.011, a - b, { axis: 'z', seg: 7, sh: 3.4 }); curtain(m, [X(W + 0.07), a - 0.02], [X(W + 0.07), a - 0.44], 0.2, 1.97, { waves: 6, deep: 0.034, sh: 1.25, seed });
    // wet: somebody's just been in it, and they've walked out of the room without drying their feet.
    if (o.trail) { shadow(dim, X(W + 0.6), -6.71, 1.2, 1.1, { k: 0.6 }); shadow(dim, X(W - 0.42), -6.85, 0.95, 0.75, { k: 0.95 }); trail(dim, [[X(W + 0.15), -6.86], [X(W - 0.5), -6.88], [X(1.0), -7.0], [X(-0.2), -7.35], [X(xo), N + 0.75], [X(xo), N - 0.06]]); }
  }
  const zs = N + 0.62; const xs = 2.3; const sc = put(thing(G, 'scale'), L, X(xs), zs, Math.PI + s * 0.12); items.push(sc); walls.push(block(X(xs - 0.3), X(xs + 0.3), zs - 0.4, zs + 0.4)); shadow(dim, X(xs), zs, 0.8, 1.0);
  { const z = N + 0.012; const x = X(1.15); cork(m, spot(x, 1.5, N + 0.001), 1.0, 0.72); for (let i = 0; i < 6; i++) pinned(m, spot(x - 0.33 + (i % 3) * 0.32 + (r() - 0.5) * 0.04, 1.66 - Math.floor(i / 3) * 0.33, z + 0.004, 0, 0, (r() - 0.5) * 0.08), 0.21, 0.28, i % 2); } waste(m, spot(X(1.35), 0, N + 0.3)); walls.push(block(X(1.15), X(1.55), N, N + 0.5));
  const clocks = clock ? [clockAt(G, m, X(xo), DH + 0.32, N + 0.012, 0, { r: 0.17 })] : []; items.push(...E0.leaves, G.mesh(bake(m, L)), G.mesh(dim, { decal: true })); const lost = boots[mine ? 9 : 8];
  const S = piece(o, { items, walls, ports: E0.ports, pair: E0.pair, lights: hazy(L, 18), clocks, sound: 'floor', loud: 0.35, way: () => [[X(-0.55), -1.5], [X(xo), N + 0.9], [X(xo), N - 0.8]], fresh() { this.n = 0; lost[0].on = true; sc.m = mat4.at(X(xs), 0, zs, Math.PI + s * 0.12); },
    // One of the pairs isn't there, or the scale's facing the room, the next time that she looks.
    step(E) { if (!odd || this.n) return; if (what === 'scale') { if (E.cam.z < -3 && behind(E, X(xs), zs, 0.25)) { this.n = 1; sc.m = mat4.at(X(xs), 0, zs, s * -0.35); } } else if (E.cam.z < lost[2] - 0.7 && behind(E, lost[1], lost[2], 0.2)) { this.n = 1; lost[0].on = false; } } }); return S;
}

// ───────────────────────── the hall ─────────────────────────
// A roller shutter in a wall, w wide, from y0 up to y1, with its rails and the box that it rolls up into. P: on the wall, +z is out of it.
const shutter = (m, P, ry, w, y0, y1, o) => rolled(m, P, w, y0, y1, o);
export function concourse(G, o = {}) {
  materials(); const { flip = false, len = 42, seed = 1, odd = false, clock = null } = o; const r = rnd(seed + 160); const s = flip ? -1 : 1; const X = (x) => s * x; const [W, H, N, xo] = [6.6, 3.05, -len, 3.7]; const m = make(); const dim = make(); const L = lampsOf(0.045); const items = [];
  const E0 = ends(G, m, N, -W, W, H, { x: X(xo), skin: 'block' }); const walls = [...E0.walls, side(-W - 0.1, 0.1, N), side(W + 0.1, 0.1, N)]; flat(m, 'vinyl', -W, W, 0, N, 0, 1, { step: 0.95, sh: 0.6 }); flat(m, 'concrete', -W, W, 0, N, H, -1, { step: 1.2, sh: 0.8 }); mat(m, 0, -0.62); mat(m, X(xo), N + 0.6);
  // Tubes in two rows. Somebody's turned most of them off.
  for (let i = 0; i < Math.floor(len / 4.2); i++) for (const x of [-2.2, 2.2]) { const z = -2.1 - i * 4.2; const on = i === 0 ? x * s < 0 : z < N + 4 ? x * s > 0 : r() < 0.3; strip(m, L, x, H, z, { on, guard: false, i: 2.3, k: 0.27 }); }
  // Down one side it's all windows where they sell the tickets, and every one of them's got its shutter down.
  const lr = s * Math.PI / 2; const K = (u, y, c) => [X(-W + c), y, -u]; const n = Math.floor((len - 7) / 1.8); const u0 = 2.6; const u1 = u0 + n * 1.8; wall(m, (u, h) => [X(-W), h, -u], [0, u0], H, [s, 0, 0], { skin: 'block' }); wall(m, (u, h) => [X(-W), h, -u], [u1, len], H, [s, 0, 0], { skin: 'block' }); grid(m, 'tile', (u, h) => [X(-W + 0.35), h, -u], [u0, u1], [0, 0.98], [s, 0, 0], { sh: 0.62 }); grid(m, 'steel', (u, v) => [X(-W + v), 1.0, -u], [u0, u1], [0, 0.44], [0, 1, 0], { sh: 1.1 }); for (let i = 0; i < Math.ceil((u1 - u0) / 1.2); i++) { const a = u0 + i * 1.2; const l = Math.min(1.2, u1 - a); m.box('enamel', ...K(a + l / 2, 2.6, 0.17), 0.34, 0.5, l, { sh: 1.15, faces: 'ewb' }); }
  { const T = (a, b, c) => K(u0 + c, b, a); const l = u1 - u0; const k = Math.ceil(l / 0.9); along(m, 'steel', T, [[0.352, 0.943], [0.434, 0.943], [0.447, 0.95], [0.4525, 0.967], [0.4525, 0.982], [0.447, 0.996], [0.434, 1.002]], 0, l, { n: k, open: true, sh: [0.6, 0.8, 1, 1.2, 1.6, 1.7] }); along(m, 'steel', T, [[0.34, 2.352], [0.35, 2.352], [0.352, 2.372], [0.343, 2.376]], 0, l, { n: k, open: true, sh: [1, 1.5, 1.7] }); along(m, 'steel', T, [[0.343, 2.838], [0.352, 2.842], [0.352, 2.856], [0.34, 2.858]], 0, l, { n: k, open: true, sh: [0.9, 1.4, 1.8] }); along(m, 'rubber', T, [[0.353, 0], [0.362, 0.004], [0.36, 0.09], [0.352, 0.098]], 0, l, { n: k, open: true, sh: [2, 2.4, 3] }); } grid(m, 'block', (u, h) => [X(-W + 0.34), h, -u], [u0, u1], [2.85, H], [s, 0, 0], {});
  for (let i = 0; i <= n; i++) { const u = u0 + i * 1.8; solid(m, 'steel', spot(...K(u, 1.67, 0.17)), 0.35, 1.36, 0.16, { r: 0.012, sh: 0.9, skip: s > 0 ? 'wtb' : 'etb' }); solid(m, 'tile', spot(...K(u, 0.49, 0.36)), 0.03, 0.98, 0.1, { r: 0.006, sh: 0.8, skip: 'b' }); if (i === n) continue; const c = u + 0.9; shutter(m, spot(X(-W + 0.12), 0, -c, lr), lr, 1.58, 1.0, 2.34, { box: false, sh: 0.9 + 0.12 * ((i * 7) % 3) }); panel(m, spot(...K(c, 2.62, 0.34), lr), 0.5, 0.26, { sh: 0.85, d: 0.008, f: 0.012 }); m.box('dark', ...K(c, 2.62, 0.3465), 0.004, 0.15, 0.09 + ((i * 5) % 3) * 0.07, { faces: 'ew', sh: 4 }); m.box('dark', ...K(c + 0.55, 2.62, 0.343), 0.006, 0.1, 0.1, { faces: 'ew', sh: 6 });
    // A dish that the money goes in, and a rail to stand in line at.
    dish(m, spot(...K(c, 1.0, 0.31), lr)); if (i % 2 === 0) { const q = u; queue(m, spot(X(-W), 0, -q, lr)); walls.push(block(X(-W + 0.5), X(-W + 1.75), -q - 0.05, -q + 0.05)); } }
  walls.push(block(X(-W), X(-W + 0.46), -u0, -u1));
  // Down the other side there are the big shutters, and the day's getting in under them.
  const rr = -s * Math.PI / 2; const wide = [[1.6, 5.2], [5.9, 9.5]]; const last = [len - 8.4, len - 4.8]; const doorsUp = [...wide, last]; const C = [16.4, 22.4]; const J = (u, y, c) => [X(W - c), y, -u]; wall(m, (u, h) => [X(W), h, -u], [0, len], H, [-s, 0, 0], { skin: 'block', holes: [...doorsUp.map(([a, b]) => [a, b, 0, 2.45]), [...C, 0.94, 2.3]] });
  for (const [k, [a, b]] of doorsUp.entries()) { const c = (a + b) / 2; const gapY = [0.035, 0.022, 0.05][k]; const Q = spot(X(W + 0.1), 0, -c, rr); shutter(m, Q, rr, b - a - 0.12, gapY, 2.45, { sh: 0.85 }); for (const u of [a, b]) m.box('concrete', X(W + 0.05), 1.22, -u, 0.12, 2.45, 0.012, { sh: 1.2 }); m.box('concrete', X(W + 0.05), 2.45, -c, 0.12, 0.012, b - a, { sh: 1.1, faces: 'ewb' }); m.quad('glow', Q(-(b - a) / 2, 0, 0.0), Q((b - a) / 2, 0, 0.0), Q((b - a) / 2, gapY + 0.02, 0.0), Q(-(b - a) / 2, gapY + 0.02, 0.0));
    grid(m, 'vinyl', (u, v) => [X(W + 0.1 - v), 0.0025, -u], [a + 0.02, b - 0.02], [0, 1.5], [0, 1, 0], { step: 0.6, vs: [0.05, 0.12, 0.25, 0.45], sh: (u, v) => 0.6 + 7 * Math.exp(-v / 0.2) + 1.1 * Math.exp(-v / 0.6) }); L.push({ x: X(W - 0.12), y: 0.12, z: -c, i: 0.65, k: 0.9, long: b - a }); }
  // Somewhere to get something to eat. It's shut, too.
  const cc = (C[0] + C[1]) / 2; const cw = C[1] - C[0]; const Q = spot(X(W), 0, -cc, rr); grid(m, 'tile', (u, h) => [X(W - 0.3), h, -u], C, [0, 0.9], [-s, 0, 0], { sh: 0.8 }); for (const u of C) m.quad('tile', J(u, 0, 0), J(u, 0, 0.3), J(u, 0.9, 0.3), J(u, 0.9, 0), { sh: 0.7 }); along(m, 'wood', (a, b, c) => J(C[0] - 0.03 + c, b, a), rect(0.42, 0.05, 0.014, 0.13, 0.925), 0, cw + 0.06, { n: 8, sh: [1.9, 2.3, 2, 1.4, 0, 0, 1, 1.4], ends: '01' }); along(m, 'chrome', (a, b, c) => J(C[0] + c, b, a), rect(0.02, 0.03, 0.006, 0.314, 0.86), 0, cw, { n: 8, sh: 1.2 }); for (const u of C) solid(m, 'steel', spot(...J(u, 1.62, 0.0)), 0.14, 1.36, 0.1, { r: 0.01, sh: 0.9, skip: 'tb' });
  const down = make(); const lifts = make(); shutter(down, spot(X(W + 0.05), 0, -cc, rr), rr, cw - 0.12, 0.955, 2.28, { sh: 1 }); shutter(lifts, spot(X(W + 0.05), 0, -cc, rr), rr, cw - 0.12, 1.24, 2.28, { sh: 1 }); lifts.quad('glow', Q(-cw / 2, 0.95, -0.12), Q(cw / 2, 0.95, -0.12), Q(cw / 2, 1.3, -0.12), Q(-cw / 2, 1.3, -0.12), {}); for (let i = 0; i < 9; i++) sauce(lifts, spot(...Q(-cw / 2 + 0.5 + i * 0.61 + 0.1 * Math.sin(i * 4), 0.95, -0.06)), i % 3 ? 0 : 1);
  // What they sell, in squares, and nobody's changed the light in the middle one.
  for (let i = 0; i < 5; i++) { const a = -2.3 + i * 1.15; m.box('dark', ...Q(a, 2.78, 0.035), 1.06, 0.34, 0.07, { ry: rr, sh: 4 }); panel(m, spot(...Q(a, 2.78, 0.07), rr), 1.09, 0.37, { mat: i === 2 ? 'gray' : 'white', sh: i === 2 ? 0.7 : 1, d: 0.03, fs: 1.1 }); for (let j = 0; j < 3; j++) { m.box(j === i % 3 ? 'dark' : 'gray', ...Q(a - 0.33 + j * 0.33, 2.83, 0.102), 0.24, 0.17, 0.003, { ry: rr, faces: 's', sh: j === i % 3 ? 7 : 1 }); m.box('dark', ...Q(a - 0.33 + j * 0.33, 2.69, 0.102), 0.16 + 0.05 * ((i + j) % 2), 0.028, 0.003, { ry: rr, faces: 's', sh: 4 }); } } for (let i = 0; i < 3; i++) if (!i) trays(m, spot(...J(cc - 1.9, 0.95, 0.14), rr), 6); napkins(m, spot(...J(cc + 1.5, 0.95, 0.14), 0.1)); walls.push(block(X(W - 0.36), X(W), -C[0] + 0.04, -C[1] - 0.04));
  { const u = C[1] + 1.6; items.push(put(thing(G, 'vend'), L, X(W - 0.01), -u, rr, { h: 1.1 })); L.push({ x: X(W - 1.1), y: 1.45, z: -u, i: 0.9, k: 0.7 }); items.push(put(thing(G, 'bins'), L, X(W - 0.02), -u - 1.75, rr, { h: 0.6 })); walls.push(block(X(W - 0.72), X(W), -u + 0.52, -u - 0.52), block(X(W - 0.44), X(W), -u - 0.8, -u - 2.72)); shadow(dim, X(W - 0.4), -u, 1.0, 1.3); } const vend = from('vend', X(W - 0.4), -C[1] - 1.6, 0.8);
  // Two rows of pillars, with bins and seats against some of them.
  for (let i = 0; i < Math.floor((len - 5) / 6.2); i++) for (const e of [-1, 1]) { const [x, z] = [e * 2.95, -4.6 - i * 6.2]; for (const [mt, lo, hi, k] of SKIN.raw) for (const [a, b, nn] of [[[-1, 1], [1, 1], [0, 0, 1]], [[1, -1], [-1, -1], [0, 0, -1]], [[1, 1], [1, -1], [1, 0, 0]], [[-1, -1], [-1, 1], [-1, 0, 0]]]) grid(m, mt, (u, h) => [x + 0.34 * (a[0] + (b[0] - a[0]) * u / 0.68), h, z + 0.34 * (a[1] + (b[1] - a[1]) * u / 0.68)], [0, 0.68], [lo, Math.min(H, hi)], nn, { step: 0.7, sh: (u, h) => k * nook(h, H), vs: [0.12, 0.35] }); guards(m, spot(x, 0, z), 0.68); walls.push(block(x - 0.35, x + 0.35, z - 0.35, z + 0.35)); shadow(dim, x, z, 1.3, 1.3, { k: 0.5 }); if (i % 2 === (e > 0 ? 1 : 0) && z < -16) { items.push(put(thing(G, i % 3 ? 'seats' : 'bins'), L, x + e * 0.36, z, e * Math.PI / 2, { h: 0.6 })); walls.push(block(x + e * 0.34, x + e * (i % 3 ? 0.72 : 0.78), z - 1.08, z + 1.08)); } }
  // The way in for people with tickets. One of them's open, for prams.
  const zg = -13.6; const xg = 0.55; for (let i = 0; i < 4; i++) for (const e of [-1, 1]) { const x = xg + e * (0.95 + i * 0.9) - 0.0; if (Math.abs(x) > W - 1.9) continue; items.push(put(thing(G, 'gate'), L, X(x), zg, s > 0 ? 0 : Math.PI, { h: 0.7 })); shadow(dim, X(x), zg, 0.5, 1.4); } const gx = [xg - 0.95 - 2.7 - 0.3, xg - 0.75, xg + 0.75, xg + 0.95 + 2.7 + 0.75]; walls.push(block(X(-W), X(gx[1]), zg - 0.5, zg + 0.5), block(X(gx[2]), X(W), zg - 0.5, zg + 0.5));
  for (const [a, b] of [[-W + 0.5, gx[0]], [gx[3], W - 0.05]]) if (b - a > 0.2) { const k = Math.max(1, Math.round((b - a) / 0.12)); for (const y of [0.12, 0.98]) cord(m, 'chrome', Array.from({ length: 5 }, (_, i) => [X(a + (b - a) * i / 4), y, zg]), y > 0.5 ? 0.021 : 0.016, { sh: 1.5, n: 8 }); for (let i = 0; i <= k; i++) { const x = X(a + (b - a) * i / k); if (i % k) m.tube('iron', x, 0.55, zg, 0.0075, 0.86, { seg: 5, sh: 2.5, cap: false }); else { m.tube('chrome', x, 0.51, zg, 0.024, 1.0, { seg: 9, sh: 1.5 }); foot(m, spot(x, 0, zg), 0.024); } } }
  { const h = spot(X(xg + 0.78), 0, zg - 0.45, -s * 1.42); const T = (pts, q = 0.018) => cord(m, 'iron', pts.map((p) => h(...p)), q, { sh: 2.9, n: 7 }); T(bent([[0, 0.12, 0], [1.12, 0.12, 0], [1.12, 0.95, 0], [0, 0.95, 0]], 0.08, 4)); foot(m, spot(X(xg + 0.78), 0, zg - 0.45), 0.03); for (let i = 1; i < 6; i++) T([[i * 0.186, 0.12, 0], [i * 0.186, 0.95, 0]], 0.008); m.tube('iron', X(xg + 0.78), 0.52, zg - 0.45, 0.03, 1.04, { seg: 9, sh: 2.6 }); walls.push(block(X(xg + 0.74), X(xg + 0.98), zg - 0.5, zg - 1.6)); }
  // The strip that blind people follow, from the shutters to the gates and on to the windows.
  const strip2 = (x0, x1, z0, z1) => { const q = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)) / 0.9)); for (let i = 0; i < q; i++) { const [a, b, c, d] = [x0 + (x1 - x0) * i / q, x0 + (x1 - x0) * (i + 1) / q, z0 + (z1 - z0) * i / q, z0 + (z1 - z0) * (i + 1) / q]; const al = Math.abs(x1 - x0) > Math.abs(z1 - z0); m.quad('stud', al ? [a, 0.004, c + 0.15] : [a - 0.15, 0.004, c], al ? [b, 0.004, c + 0.15] : [a + 0.15, 0.004, c], al ? [b, 0.004, c - 0.15] : [a + 0.15, 0.004, d], al ? [a, 0.004, c - 0.15] : [a - 0.15, 0.004, d], { sh: 2.3 }); } }; strip2(X(W - 0.2), X(xg), -7.7, -7.7); strip2(X(xg), X(xg), -7.55, -11.85); strip2(X(xg), X(xg), -15.4, N + 8); strip2(X(xg), X(-W + 2.1), N + 8, N + 8);
  // Televisions, for watching it on. They're off.
  for (const [z, k] of [[-10.2, 4], [-24.5, 4], [N + 8.2, 3]]) { m.tube('iron', 0, H - 0.09, z, 0.022, k * 0.78 + 0.3, { axis: 'x', seg: 9, sh: 2.2 }); for (const x of [-1, 1]) m.tube('iron', x * k * 0.36, H - 0.045, z, 0.014, 0.09, { seg: 7, sh: 2.2 }); for (let i = 0; i < k; i++) items.push(put(thing(G, 'crt'), L, (i - (k - 1) / 2) * 0.78, z, (r() - 0.5) * 0.05, { y: H - 0.46, h: 0, rx: 0.16, k: 1.1 })); }
  // What everybody's dropped. Most of it's by the windows and the gates.
  const bits = make(); for (let i = 0; i < 2300; i++) { let x; let z; const q = r(); if (q < 0.42) { x = X(-W + 0.55 + r() ** 1.5 * 3.4); z = -u0 - r() * (u1 - u0); } else if (q < 0.62) { x = (r() + r() - 1) * W * 0.95; z = zg + (r() + r() + r() - 1.5) * 3; } else { x = (r() * 2 - 1) * (W - 0.4); z = -0.8 - r() * (len - 1.4); } const w = r() < 0.75 ? 0.028 : 0.05; const d = w * (1.5 + r() * 0.4); const a = r() * TAU; const [c, e] = [Math.cos(a), Math.sin(a)]; const y = 0.004 + r() * 0.004; const up = r() < 0.2 ? 0.02 + r() * 0.03 : 0.002; const V = (p, k, h) => [x + p * c + k * e, y + h, z - p * e + k * c]; const k = r() < 0.85 ? 0.95 + r() * 0.25 : 0.5; bits.quad('white', V(-w, d, 0), V(w, d, up * r()), V(w, -d, up), V(-w, -d, up * 0.4), { sh: k }); }
  const zc = -18.6; const clocks = clock ? [clockAt(G, m, X(0.1), H - 0.52, zc, 0, { r: 0.25, hang: 0.27 })] : []; const [A, B] = [G.mesh(bake(down, L)), G.mesh(bake(lifts, L), { on: false })]; items.push(A, B, ...E0.leaves, G.mesh(bake(m, L)), G.mesh(bake(bits, L)), G.mesh(dim, { decal: true }));
  return piece(o, { items, walls, ports: E0.ports, lights: hazy(L, 30), clocks, loud: 0.75, way: () => [[X(xg), zg + 2], [X(xg), zg - 2.2], [X(1.6), N + 7], [X(xo), N + 1.2], [X(xo), N - 0.8]], fresh() { this.n = 0; B.on = odd; A.on = !odd; }, step(E) { vend.set(E); if (odd && !this.n && E.cam.z < -C[1] - 1.2 && [C[0], cc, C[1]].every((u) => behind(E, X(W), -u, 0.08))) { this.n = 1; B.on = false; A.on = true; } }, leave() { vend.stop(); }, gone() { vend.stop(0.1); } });
}

// ───────────────────────── the back of the kitchen ─────────────────────────
Object.assign(THINGS, {
  leaf: swing, plates, bowls, pan, apron, // gear.js
});
export function kitchenway(G, o = {}) {
  materials(); const { flip = false, seed = 1, odd = false, what = 'tap', clock = null } = o; const r = rnd(seed + 200); const s = flip ? -1 : 1; const X = (x) => s * x; const [W, H, N, ZD, OW] = [1.4, 2.65, -17.6, -8.6, 1.74]; const m = make(); const dim = make(); const L = lampsOf(0.06); const items = [];
  const E0 = ends(G, m, N, -W, W, H, { skin: 'tiled', gone: o.gone }); const walls = [...E0.walls, side(-W - 0.1, 0.1, N), side(W + 0.1, 0.1, N)]; const fridge = [2.3, 5.5]; for (const q of [-1, 1]) wall(m, (u, h) => [q * W, h, -u], [0, -N], H, [-q, 0, 0], { skin: 'tiled' }); flat(m, 'tile', -W, W, 0, N, 0, 1, { sh: 0.42 }); flat(m, 'concrete', -W, W, 0, N, H, -1, { sh: 0.95 }); for (const z of [-2.2, -6.3, -10.8, -15.2]) strip(m, L, 0, H, z, { across: true, i: 1.7, k: 0.26, guard: false }); mat(m, 0, -0.62); mat(m, 0, N + 0.6);
  // The wall in the middle, and what's hanging in it.
  for (const f of [-1, 1]) across(m, ZD + f * 0.06, -W, W, H, f, { skin: 'tiled', holes: [[-OW / 2, OW / 2, 0, 2.12]] }); for (const q of [-1, 1]) { solid(m, 'steel', spot(q * (OW / 2 + 0.005), 1.06, ZD), 0.05, 2.12, 0.17, { r: 0.009, sh: 0.75, skip: 'b' }); solid(m, 'steel', spot(q * (OW / 2 + 0.027), 1.06, ZD), 0.1, 2.12, 0.135, { r: 0.005, sh: 0.7, skip: 'b' }); } solid(m, 'steel', spot(0, 2.13, ZD), OW + 0.06, 0.05, 0.17, { r: 0.009, sh: 0.75 }); m.box('iron', 0, 0.003, ZD, OW, 0.006, 0.14, { faces: 't', sh: 2.2 }); walls.push(block(-W, -OW / 2 + 0.02, ZD - 0.07, ZD + 0.07), block(OW / 2 - 0.02, W, ZD - 0.07, ZD + 0.07)); const leaves = [-1, 1].map((q) => { const it = put(thing(G, 'leaf'), L, 0, ZD + 0.5, 0, { h: 1.2, k: 1.1 }); items.push(it); return [it, q]; });
  const hang = (a) => { for (const [it, q] of leaves) it.m = mat4.at(q * (OW / 2 - 0.012), 0.012, ZD, q < 0 ? a : Math.PI - a); };
  // A cold room, with its own door: it's as thick as a wall, and there's a lever on it.
  const fx = (c) => X(W - c); const rf = s > 0 ? 'w' : 'e'; { const [a, b] = fridge; const c = (a + b) / 2; for (let i = 0; i < 4; i++) { const l = (b - a) / 4; solid(m, 'steel', spot(fx(0.06), 1.13, -(a + l * (i + 0.5))), 0.12, 2.26, l - 0.003, { r: 0.007, skip: 'b', sh: 0.9 }); } coldDoor(m, spot(fx(0.12), 1.08, -c, -s * Math.PI / 2)); gauge(m, spot(fx(0.12), 1.72, -a - 0.32, -s * Math.PI / 2), 0.08, 0.3); solid(m, 'iron', spot(fx(0.121), 1.72, -a - 0.52), 0.008, 0.055, 0.055, { r: 0.002, sh: 2.4 }); m.box('glow', fx(0.125), 1.72, -a - 0.52, 0.01, 0.03, 0.03, { faces: rf }); walls.push(block(fx(0.25), fx(0), -a, -b)); shadow(dim, fx(0.3), -c, 0.5, b - a); }
  // Racks, crates, and aprons on hooks.
  const rk = (x, z, ry = 0) => { items.push(put(thing(G, 'rack'), L, X(x), z, ry, { h: 0.9 })); walls.push(block(X(x) - 0.27, X(x) + 0.27, z - 0.34, z + 0.34)); shadow(dim, X(x), z, 0.8, 0.95); }; rk(-W + 0.31, -1.9); rk(-W + 0.31, -2.65, Math.PI); const cr = (x, z, a, n = 'crates') => { items.push(put(thing(G, n), L, X(x), z, a, { h: 0.6 })); }; cr(-W + 0.21, -4.35, s * Math.PI / 2); walls.push(block(X(-W), X(-W + 0.42), -3.55 - 0.2, -4.7)); walls.push(block(X(-W), X(-W + 0.42), -4.1, -5.15)); shadow(dim, X(-W + 0.22), -4.6, 0.7, 1.3); for (let i = 0; i < 4; i++) { const z = -6.1 - i * 0.42; peg(m, spot(X(-W + 0.016), 1.715, z, s * Math.PI / 2)); if (i !== (seed % 4)) items.push(put(thing(G, 'apron'), L, X(-W + 0.02), z, s * Math.PI / 2, { y: 1.7, h: -0.4 })); } solid(m, 'steel', spot(X(-W + 0.008), 1.715, -6.73), 0.016, 0.13, 1.6, { r: 0.004, sh: 1.1 }); cr(W - 0.45, -7.35, -s * Math.PI / 2, 'cartons'); walls.push(block(fx(0.9), fx(0), -6.83, -7.87)); shadow(dim, fx(0.45), -7.35, 1.1, 1.3);
  // The sinks. One of the taps has been left on.
  const [k0, k1] = [10.2, 14.6]; const lx = (c) => X(-W + c); const bowl = [[10.7, 11.5], [11.7, 12.5]]; grid(m, 'steel', (u, v) => [lx(v), 0.88, -u], [k0, k1], [0, 0.64], [0, 1, 0], { sh: 1.1, step: 0.5, holes: bowl.map(([a, b]) => [a, b, 0.1, 0.54]) }); { const T = (a, b, c) => [lx(a), b, -k0 - c]; along(m, 'steel', T, [[0.634, 0.822], [0.65, 0.824], [0.658, 0.834], [0.658, 0.87], [0.655, 0.879], [0.648, 0.883], [0.64, 0.88]], 0, k1 - k0, { n: 9, open: true, ends: '', sh: [0.6, 0.9, 1.15, 1.5, 1.9, 1.7] }); along(m, 'steel', T, [[0.0, 0.88], [0.012, 0.88], [0.022, 0.892], [0.022, 1.118], [0.018, 1.126], [0, 1.128]], 0, k1 - k0, { n: 9, open: true, ends: '01', sh: [1, 1.2, 1.05, 1.7, 1.6] }); } for (const u of [k0, k1]) solid(m, 'steel', spot(lx(0.327), 0.852, -u), 0.654, 0.056, 0.012, { r: 0.003, sh: 1.1 }); for (const [a, b] of bowl) { const c = -(a + b) / 2; basin(m, spot(lx(0.32), 0.88, c), 0.44, b - a, 0.26); solid(m, 'steel', spot(lx(0.54), 0.72, c), 0.008, 0.3, b - a, { r: 0.003, sh: 0.5 }); m.tube('gray', lx(0.32), 0.5, c, 0.024, 0.24, { seg: 9, sh: 0.8, cap: false });
    faucet(m, spot(lx(0), 0, c, s * Math.PI / 2)); }
  for (const u of [k0 + 0.05, (k0 + k1) / 2, k1 - 0.05]) for (const v of [0.06, 0.58]) { m.tube('steel', lx(v), 0.45, -u, 0.0185, 0.78, { seg: 9, sh: 0.9, cap: false }); footOf(m, lx(v), -u); } grid(m, 'steel', (u, v) => [lx(v), 0.24, -u], [k0 + 0.05, k1 - 0.05], [0.05, 0.6], [0, 1, 0], { sh: 0.85 }); along(m, 'steel', (a, b, c) => [lx(a), b, -k0 - 0.05 - c], [[0.592, 0.206], [0.606, 0.208], [0.609, 0.214], [0.609, 0.236], [0.605, 0.242], [0.597, 0.2415]], 0, k1 - k0 - 0.1, { n: 8, open: true, sh: [0.6, 0.8, 1, 1.4, 1.6] }); for (const [u, y, k] of [[10.75, 0.245, 'pan'], [11.35, 0.245, 'pan'], [12.6, 0.245, 'pan'], [13.3, 0.885, 'plates'], [13.55, 0.885, 'plates'], [13.32, 0.885, 'bowls'], [14.1, 0.885, 'pan'], [13.35, 0.245, 'plates'], [13.62, 0.245, 'plates']]) items.push(put(thing(G, k), L, lx(k === 'bowls' ? 0.16 : k === 'pan' ? 0.32 : 0.42 - ((u * 10) % 3) * 0.02), -u, 0, { y, h: 0.12, k: 1.1 })); shadow(dim, lx(0.35), -(k0 + k1) / 2, 0.9, k1 - k0 + 0.2, { k: 0.6 }); walls.push(block(lx(0.66), lx(0), -k0, -k1));
  // A shelf over them.
  grid(m, 'steel', (u, v) => [lx(v), 1.62, -u], [k0 + 0.3, k1 - 0.3], [0, 0.3], [0, 1, 0], { sh: 1.1 }); grid(m, 'steel', (u, v) => [lx(v), 1.595, -u], [k0 + 0.3, k1 - 0.3], [0, 0.3], [0, -1, 0], { sh: 0.5 }); along(m, 'steel', (a, b, c) => [lx(a), b, -k0 - 0.3 - c], [[0.29, 1.592], [0.304, 1.592], [0.309, 1.598], [0.309, 1.628], [0.304, 1.634], [0.297, 1.6325], [0.294, 1.6215]], 0, k1 - k0 - 0.6, { n: 8, open: true, ends: '', sh: [0.6, 0.9, 1.2, 1.6, 1.6, 1.2] }); for (const u of [k0 + 0.6, (k0 + k1) / 2, k1 - 0.6]) { cord(m, 'steel', bent([[lx(0.012), 1.36, -u], [lx(0.012), 1.585, -u], [lx(0.275), 1.585, -u]], 0.02, 2), 0.0095, { n: 6, sh: 1.2 }); cord(m, 'steel', [[lx(0.014), 1.4, -u], [lx(0.24), 1.583, -u]], 0.0075, { n: 6, sh: 1.3 }); } for (let i = 0; i < 10; i++) { const k = ['bowls', 'plates', 'bowls', 'pan'][Math.floor(r() * 4)]; if (k === 'pan' && i % 3) continue; items.push(put(thing(G, k), L, lx(0.15), -(k0 + 0.55 + i * 0.37), 0, { y: 1.622, h: 0.1, s: k === 'pan' ? 0.62 : 1, k: 1.1 })); }
  rk(W - 0.31, -10.6); if (r() < 0.6) rk(W - 0.31, -11.4, Math.PI); { const it = put(thing(G, 'cart'), L, fx(0.32), -13.6, s > 0 ? 0 : Math.PI, { h: 0.8 }); items.push(it); walls.push(block(fx(0.62), fx(0), -13.0, -14.2)); shadow(dim, fx(0.32), -13.6, 0.9, 1.5); } drain(m, spot(0, 0, -13.0), 0.3, 1.34, 0.048); extinguisher(m, X(W), -16.4, -s * Math.PI / 2);
  // Whoever it was came up out of the drain, going by where they start.
  if (o.trail) { shadow(dim, 0.05, -13.0, 1.0, 1.7, { k: 1.1 }); trail(dim, [[0.02, -13.5], [0.12, -14.6], [0.1, -16.2], [0, N - 0.06]]); }
  // The water.
  const cz = -(bowl[0][0] + bowl[0][1]) / 2; const wx = lx(0.275); const w2 = make(); limb(w2, 'white', [0, 1.13, 0], [0, 0.625, 0], 0.0085, 0.006, { n: 7, sh: 1.5 }); for (const [q, y] of [[0.03, 0.628], [0.055, 0.626]]) w2.loft('white', [ring(18, (t) => [q * Math.cos(t), y, q * Math.sin(t)]), ring(18, (t) => [(q + 0.006) * Math.cos(t), y, (q + 0.006) * Math.sin(t)])], { sh: 1.2 }); const water = { ...G.mesh(bake(w2, L)), m: mat4.at(wx, 0, cz) }; items.push(water); const tap = from('tap', wx, cz, 0.85); const cold = from('fridge', fx(0.2), -3.9, 0.8);
  const clocks = clock ? [clockAt(G, m, 0, DH + 0.28, N + 0.012, 0, { r: 0.16 })] : []; items.push(...E0.leaves, G.mesh(bake(m, L)), G.mesh(dim, { decal: true })); let hit = 0;
  const S = piece(o, { items, walls, ports: E0.ports, pair: E0.pair, lights: hazy(L), clocks, loud: 0.3, way: () => [[0, ZD + 1.2], [0, ZD - 1.2], [0.1, N + 1.4], [0, N - 0.8]], fresh() { this.a = this.v = this.n = 0; this.dir = 1; this.off = false; water.on = true; hang(0); },
    // They swing for a while after anybody's been through them. Nobody's been through them before she has.
    live(E, dt) {
      if (odd && what === 'swing' && !this.n && (E.cur === this || this.ports.in.door.k > 0.15)) { this.n = 1; this.a = E.calm ? 0.16 : 0.62; }
      const k = Math.min(dt, 0.05); const was = this.a; this.v += (-this.a * 15 - this.v * (this.n === 1 ? 0.55 : 1.5)) * k; this.a += this.v * k;
      if (E.cur === this) { const u = E.cam.z - ZD; if (Math.abs(u) > 1.05) this.dir = Math.sign(u); const q = u * this.dir; if (q < 0.5 && q > -1.05 && Math.abs(E.cam.x) < 1) { const to = Math.min(1.5, Math.atan2(0.5 - q, 0.42)); if (this.a * this.dir < to) { if (this.n !== 2) snd.play('lean', { v: 0.32, rate: 1.1 }); this.n = 2; const b = this.a + (this.dir * to - this.a) * (1 - Math.exp(-k * 14)); this.v = clamp((b - this.a) / Math.max(k, 0.001), -5, 5); this.a = b; } } else if (this.n === 2 && Math.abs(this.a) < 0.4) this.n = 3; }
      if (this.a * was < 0 && Math.abs(this.v) > 0.7 && this.n !== 2 && E.t - hit > 0.3) { hit = E.t; const d = dist(E.cam, 0, ZD); if (E.cur === this) snd.play('thump', { v: clamp(Math.abs(this.v) * 0.09, 0, 0.3) * clamp(2.4 / (1 + d * 0.4), 0, 1), rate: 1.35, pan: panOf(bearing(E.cam, 0, ZD)) }); } hang(this.a);
      if (!E.calm && !this.off) water.m = mat4.at(wx + 0.0012 * Math.sin(E.t * 31), 0, cz + 0.0012 * Math.sin(E.t * 23), Math.sin(E.t * 13) * 0.4);
    },
    // Somebody turns it off, once she's past it.
    step(E) { cold.set(E); tap.set(E, this.off ? 0 : 1); if (odd && what === 'tap' && !this.off && E.cam.z < cz - 2.2 && behind(E, wx, cz, 0.3)) { this.off = true; water.on = false; tap.stop(0.12); snd.play('tapoff', { v: 0.4, pan: panOf(bearing(E.cam, wx, cz)) }); } }, leave() { tap.stop(); cold.stop(); }, gone() { tap.stop(0.1); cold.stop(0.1); } }); return S;
}

// ───────────────────────── the pipes ─────────────────────────
export function plant(G, o = {}) {
  materials(); const { flip = false, seed = 1, odd = false, clock = null } = o; const r = rnd(seed + 240); const s = flip ? -1 : 1; const X = (x) => s * x; const [W, H, N, xo] = [2.9, 3.5, -14, -1.2]; const m = make(); const dim = make(); const L = lampsOf(0.05); const items = [];
  const E0 = ends(G, m, N, -W, W, H, { x: X(xo), skin: 'plain', gone: o.gone }); const walls = [...E0.walls, side(-W - 0.1, 0.1, N), side(W + 0.1, 0.1, N)]; const [g0, g1, gx, D] = [3.0, 11.2, 1.05, 1.15]; for (const q of [-1, 1]) wall(m, (u, h) => [q * W, h, -u], [0, -N], H, [-q, 0, 0], { skin: 'plain' }); flat(m, 'concrete', -W, W, 0, N, H, -1, { sh: 0.7 }); grid(m, 'screed', (u, v) => [v, 0, -u], [0, -N], [-W, W], [0, 1, 0], { sh: 0.9, holes: [[g0, g1, -gx, gx]] });
  strip(m, L, X(0.55), H, -2.5, { i: 2.1, k: 0.2, guard: false }); strip(m, L, X(0.2), H, -7.8, { i: 2.1, k: 0.2, guard: false }); caged(m, L, X(-W), 2.3, -1.4, s * Math.PI / 2, { i: 1.4 }); caged(m, L, X(-W), 2.75, -9.6, s * Math.PI / 2, { i: 1.5, on: r() < 0.75 }); caged(m, L, X(W), 2.3, -12.6, -s * Math.PI / 2, { i: 1.5 }); L.push({ x: X(0.5), y: -0.45, z: -8.6, i: 1.0, k: 0.6 });
  // The floor's steel bars down the middle, and there are more pipes under it.
  flat(m, 'concrete', -gx, gx, -g0, -g1, -D, 1, { sh: 0.6 }); for (const q of [-1, 1]) grid(m, 'concrete', (u, h) => [q * gx, h, -u], [g0, g1], [-D, 0], [-q, 0, 0], { sh: 0.6 }); for (const [z, n] of [[-g0, -1], [-g1, 1]]) grid(m, 'concrete', (u, h) => [u, h, z], [-gx, gx], [-D, 0], [0, 0, n], { sh: 0.6 }); for (const [x, y, q, mt] of [[-0.62, -0.75, 0.14, 'white'], [-0.2, -0.85, 0.09, 'steel'], [0.12, -0.85, 0.09, 'steel'], [0.68, -0.7, 0.16, 'white']]) { const n = 10; cord(m, mt, Array.from({ length: n + 1 }, (_, i) => [X(x), y, -g0 - (g1 - g0) * i / n]), q, { sh: 1, n: 10 }); for (let i = 0; i < 4; i++) collar(m, spot(X(x), y, -g0 - 1 - i * 2.05, 0, Math.PI / 2), q); } grid(m, 'grate', (u, v) => [v, 0, -u], [g0, g1], [-gx, gx], [0, 1, 0], { sh: 1.5, step: 0.6 }); for (const q of [-1, 1]) along(m, 'iron', spot(q * gx, 0, 0), [[0.035, 0], [0.032, 0.007], [0.0, 0.009], [-0.032, 0.007], [-0.035, 0]], -g1, -g0, { n: 12, open: true, sh: [1.6, 2.2, 2.2, 1.6] }); for (let i = 0; i <= 4; i++) m.box('iron', 0, -0.03, -g0 - (g1 - g0) * i / 4, 2 * gx, 0.06, 0.05, { sh: 1.6, faces: 'nst' });
  // Two tanks as high as the ceiling lets them be, with a skirt of bolts around each, and a gauge.
  const tank = (x, z, q, h) => { bigTank(m, spot(X(x), 0, z, s * 0.99), q, h); m.tube('steel', X(x), (h + H) / 2 + 0.03, z, 0.075, H - h - 0.03, { seg: 12, sh: 0.9, cap: false }); shadow(dim, X(x), z, q * 2.7, q * 2.7); walls.push(block(X(x) - q * 0.92, X(x) + q * 0.92, z - q * 0.92, z + q * 0.92), { x: X(x), z, hw: q * 0.98, hd: q * 0.5, ry: 0 }); }; tank(-1.98, -4.2, 0.78, 2.9); tank(-1.98, -6.3, 0.78, 2.9);
  for (const [z0, z1] of [[-4.2, -6.3]]) cord(m, 'iron', [[X(-1.98), 0.55, z0 - 0.7], [X(-1.98), 0.55, z1 + 0.7]], 0.06, { sh: 1.8, n: 10 });
  // Switches behind steel doors, and a row of little lamps to say that they're on.
  const bx = W - 0.26; const wires = make(); const rf = s > 0 ? 'w' : 'e'; const face = X(bx - 0.262); for (let i = 0; i < 5; i++) { const z = -1.15 - i * 0.74; breaker(m, spot(X(bx), 0, z, -s * Math.PI / 2), i % 2 ? 0 : 1 + i / 2 % 2); for (let j = 0; j < 3; j++) { wires.tube(j === (i + 1) % 3 ? 'gray' : 'glow', X(bx - 0.274), 1.47, z - 0.12 + j * 0.12, 0.015, 0.012, { axis: 'x', seg: 10, sh: j === (i + 1) % 3 ? 0.5 : 1 }); } } walls.push(block(X(bx - 0.29), X(W), -0.76, -4.5)); shadow(dim, X(bx - 0.2), -2.63, 0.8, 4.0); along(m, 'rib', (a, b, c) => [X(bx - 0.68 + a), b, -0.78 - c], [[0.35, 0], [0.335, 0.012], [0.33, 0.015], [-0.33, 0.015], [-0.335, 0.012], [-0.35, 0]], 0, 3.7, { n: 6, open: true, ends: '01', sh: [1, 1.6, 1.2, 1.6, 1] }); tray(m, X(bx), -0.3, -5.2, { y: 2.75, H, r, n: 6, w: 0.42 });
  const lit2 = [G.mesh(wires), null]; const out = make(); for (const [k, l] of wires.parts) out.parts.set(k === 'glow' ? 'gray' : k, l.map((v, i) => (i % 9 === 8 && k === 'glow' ? 0.45 : v))); lit2[1] = G.mesh(out, { on: false }); items.push(...lit2);
  // Two pumps, and the pipes that they push it up.
  for (const z of [-6.6, -8.5]) { items.push(put(thing(G, 'pump'), L, X(W - 0.62), z, 0, { h: 0.5 })); shadow(dim, X(W - 0.62), z, 0.9, 1.5); walls.push(block(X(W - 0.92), X(W), z - 0.58, z + 0.58)); const px = X(W - 0.62) + 0.1; cord(m, 'steel', [[px, 0.78, z - 0.26], [px, 1.3, z - 0.26], [px, 1.9, z - 0.26], [px, 2.45, z - 0.26], [px, 2.68, z - 0.27], [px, 2.81, z - 0.33], [px, 2.85, z - 0.46], ...Array.from({ length: 4 }, (_, i) => [px, 2.85, z - 0.46 + (-11.6 - z + 0.46) * (i + 1) / 4])], 0.062, { sh: 1.0, n: 10 }); joint(m, spot(px, 2.2, z - 0.26), 0.062); joint(m, spot(px, 2.85, z - 0.9, 0, Math.PI / 2), 0.062); wheel(m, px, 1.35, z - 0.26, -s * Math.PI / 2, 0.06); }
  // They come down to the floor in front of the way out, and there's one place where she fits through.
  const zp = -10.6; const pipes = [[-2.68, 0.08], [-2.42, 0.11], [-2.12, 0.08], [-1.86, 0.09], [-1.58, 0.12], [-1.26, 0.09], [-0.96, 0.12], [-0.64, 0.08], [-0.36, 0.11], [-0.06, 0.09], [0.9, 0.13], [1.24, 0.09], [1.52, 0.12], [1.86, 0.08], [2.12, 0.11], [2.42, 0.08], [2.68, 0.09]]; for (const [i, [x, q]] of pipes.entries()) { const mt = i % 3 === 1 ? 'white' : 'steel'; const z = zp + (i % 2 ? 0.07 : -0.05); if (mt === 'white') pipeRun(m, X(x), [[X(x), 0, z], [X(x), H, z]], q, { mat: 'cloth', sh: 1.25 }); else cord(m, mt, Array.from({ length: 7 }, (_, j) => [X(x), H * j / 6, z]), q, { n: 12, sh: [0.7, 0.95, 0.5][i % 3 === 0 ? i % 2 : 2] }); joint(m, spot(X(x), 0, z), q, true); for (const y of [0.77 + (i * 7 % 5) * 0.11, 2.27 + (i * 3 % 4) * 0.13]) if (i % 4 !== 2 || y > 2) (mt === 'white' ? collar : joint)(m, spot(X(x), y, z), q); clasp(m, spot(X(x), 1.75, z), q); if (i % 4 === 2) wheel(m, X(x), 1.28 + (i % 3) * 0.12, z, 0, q); } for (const y of [0.55, 1.75, 2.7]) for (const [a, b] of [[-W, 0.05], [0.78, W]]) along(m, 'iron', (c, y2, t) => [X(a + t), y + y2, zp - 0.13 - c], [[0.015, 0.025], [0.015, 0.02], [-0.011, 0.02], [-0.011, -0.02], [0.015, -0.02], [0.015, -0.025], [-0.015, -0.025], [-0.015, 0.025]], 0, b - a, { n: 5, sh: [1.6, 0.7, 0.8, 1.4, 2, 1.4, 2.1, 2.6], ends: '01' }); walls.push(block(X(-W), X(0.06), zp - 0.16, zp + 0.18), block(X(0.74), X(W), zp - 0.16, zp + 0.18)); lagged(m, spot(0, 2.62, zp + 0.42), 2 * W, 0.17, 1.2); for (const x of [-1.8, 0.4, 2]) { m.tube('iron', x, (H + 2.8) / 2, zp + 0.42, 0.007, H - 2.8, { seg: 5, sh: 2, cap: false }); m.tube('iron', x, 2.62, zp + 0.42, 0.184, 0.04, { axis: 'x', seg: 16, sh: 2 }); }
  items.push(put(thing(G, r() < 0.5 ? 'trolley' : 'cartons'), L, X(1.9), -12.75, 0.5, { h: 0.4 })); walls.push({ x: X(1.9), z: -12.75, hw: 0.55, hd: 0.55, ry: 0.5 }); shadow(dim, X(1.9), -12.75, 1.3, 1.4);
  const hum = from('hum', X(bx - 0.1), -2.6, 1.1); const run = from('washer', X(W - 0.6), -7.5, 0.35); const clocks = clock ? [clockAt(G, m, X(xo), DH + 0.4, N + 0.012, 0, { r: 0.17 })] : []; items.push(...E0.leaves, G.mesh(bake(m, L)), G.mesh(dim, { decal: true }));
  return piece(o, { items, walls, ports: E0.ports, pair: E0.pair, lights: hazy(L.filter((l) => l.y > 0)), clocks, loud: 0.4, way: () => [[0, -1.2], [X(0.4), zp + 1.3], [X(0.4), zp - 0.8], [X(xo), N + 1.1], [X(xo), N - 0.8]], fresh() { this.n = 0; lit2[0].on = true; lit2[1].on = false; },
    // All of the little lamps are out, and the humming's stopped.
    step(E) { hum.set(E, this.n ? 0 : 1); run.set(E); if (odd && !this.n && E.cam.z < -6.4 && behind(E, X(bx), -1.5, 0.15) && behind(E, X(bx), -4.2, 0.15)) { this.n = 1; lit2[0].on = false; lit2[1].on = true; hum.stop(0.05); snd.play('clunk', { v: 0.3, pan: panOf(bearing(E.cam, X(bx), -2.6)) }); } }, leave() { hum.stop(); run.stop(); }, gone() { hum.stop(0.1); run.stop(0.1); } });
}
// A round foot that can be screwed up and down.
function footOf(m, x, z) { for (const [y, r, h, k] of [[0.006, 0.026, 0.012, 2.4], [0.035, 0.012, 0.05, 1.8]]) m.tube('iron', x, y, z, r, h, { seg: 9, sh: k }); }
// The kind of handle that you turn, on a pipe that's q wide. ry: the way it faces.
function wheel(m, x, y, z, ry, q) { valve(m, spot(x, y, z, ry), q); }

// ───────────────────────── the way out ─────────────────────────
// Up to the track. It's so bright at the end of it that she can't see anything, and she walks into that.
export function mouth(G, o = {}) {
  materials(); const { len = 36, seed = 1, mouth: from0 = 'open', through = false } = o; const r = rnd(seed + 280); const N = -len; const m = make(); const dim = make(); const L = lampsOf(0.05); const [a, b] = [5, len - 4]; const rise = (b - a) / 13; const g = (z) => rise * clamp((-z - a) / (b - a), 0, 1); const us = [a, b]; const E0 = ends(G, m, N, -TW, TW, TH, { mouth: from0, end: 'none', skin: 'raw' }); const items = [...E0.leaves]; const walls = [...E0.walls, side(-TW - 0.1, 0.1, N - 1), side(TW + 0.1, 0.1, N - 1), ...(through ? [] : [block(-TW, TW, N - 0.5, N + 0.25)])];
  // The day comes a long way down it.
  for (const [d, i, k] of [[0.25, 5.5, 0.09], [3.2, 2.4, 0.05], [7, 1.3, 0.035]]) L.push({ x: 0, y: g(N + d) + 1.45, z: N + d, i, k, across: true, long: 2.4, sun: true }); row(m, L, len, { kind: 'strip', r, g, dead: 0, to: len * 0.45, gap: 5.2, ghosts: [from0 === 'open', false] });
  for (const s of [-1, 1]) wall(m, (u, h) => [s * TW, g(-u) + h, -u], [0, len], TH, [-s, 0, 0], { skin: 'raw', g }); const y = (h) => (u, v) => [v, g(-u) + h, -u]; const sh = (k) => (u, v) => k * (1 - 0.3 * Math.exp(-(TW - Math.abs(v)) / 0.14)); grid(m, 'screed', y(0), [0, len], [-TW, TW], [0, 1, 0], { us, sh: sh(0.9) }); grid(m, 'stud', y(0.012), [1.2, len], [-1.05, 1.05], [0, 1, 0], { us, sh: 1.35, step: 0.7 }); m.box('dark', 0, 0.006, -1.2, 2.1, 0.012, 0.02, { sh: 4 }); for (const s of [-1, 1]) for (const [p, q] of [[1.2, a], [a, b], [b, len]]) { const [ya, yb] = [g(-p), g(-q)]; m.box('dark', s * 1.055, (ya + yb) / 2 + 0.007, -(p + q) / 2, 0.02, 0.014, Math.hypot(q - p, yb - ya), { rx: Math.atan2(yb - ya, q - p), sh: 4, faces: 'ewt' }); } grid(m, 'concrete', y(TH), [0, len], [-TW, TW], [0, -1, 0], { us, sh: 0.85 });
  for (let u = 6; u < len - 1; u += 6) { m.box('dark', 0, g(-u) + TH - 0.001, -u, 2 * TW, 0.004, 0.02, { sh: 2.4, faces: 'b' }); for (const s of [-1, 1]) m.box('dark', s * (TW - 0.001), g(-u) + TH / 2, -u, 0.006, TH, 0.02, { sh: 2.4, faces: 'ew' }); } tray(m, -TW + 0.42, -0.4, N + 9, { y: HI, H: TH, r, g, n: 4 }); pipe(m, TW - 0.2, -0.36, N + 8, 0.075, { y: HI - 0.02, H: TH, g, sh: 1.5 });
  // White rails down both sides of it, the same as the ones around the track.
  for (const s of [-1, 1]) { const x = s * 1.36; const n = Math.round((len - 3.2) / 1.6); const z = (i) => -2.4 - (len - 2.7) * i / n; for (const [h, q] of [[0.98, 0.034], [0.56, 0.024]]) cord(m, 'white', [...(h > 0.9 ? [[x, g(z(0)) + 0.6, z(0) + 0.02]] : []), ...Array.from({ length: n + 1 }, (_, i) => [x, g(z(i)) + h, z(i)])], q, { sh: 1.0, n: 10 }); for (let i = 0; i <= n; i++) { m.tube('white', x, g(z(i)) + 0.48, z(i), 0.024, 0.96, { seg: 9, sh: 0.92 }); foot(m, spot(x, g(z(i)), z(i), 0, i ? Math.atan2(g(z(i) - 0.1) - g(z(i)), 0.1) : 0), 0.024); } walls.push(block(x - s * 0.05, s * TW, -2.3, N)); }
  // Mud, and dirt off the track, the whole way up.
  for (let i = 0; i < 90; i++) { const u = 3 + (1 - r() ** 1.7) * (len - 4); const x = (r() + r() - 1) * 0.95; const q = 0.015 + r() * 0.035; const n = 5; const P = Array.from({ length: n }, (_, j) => { const t = j / n * TAU + r() * 0.7; const k = q * (0.6 + r() * 0.6); return [x + k * Math.cos(t), g(-u) + 0.0165, -u + k * 1.5 * Math.sin(t)]; }); for (let j = 1; j < n - 1; j++) m.tri('dark', P[0], P[j], P[j + 1], [0, 0], [0, 0], [0, 0], 2.2, [0, 1, 0]); }
  { const e = g(N); m.quad('glow', [-TW, e, N + 0.02], [TW, e, N + 0.02], [TW, e + TH, N + 0.02], [-TW, e + TH, N + 0.02], {}); } items.push(G.mesh(bake(m, L)), G.mesh(dim, { decal: true })); const near = (E) => (E.cur === S ? clamp((E.cam.z - N - 0.8) / (len - 0.8), 0, 1) : 1); let white = null;
  const S = piece(o, { items, walls, ports: { in: E0.ports.in, ...(through ? { out: { x: 0, y: g(N), z: N, ry: 0, w: 2 * TW, h: TH } } : {}) }, lights: hazy(L, 40), len, ground: (x, z) => g(z), loud: (E) => 0.6 + 1.5 * (1 - near(E)) ** 1.6, open: (E) => (1 - near(E)) ** 2.2, way: () => [[0, -3], [0, N + (through ? -0.8 : 0.4)]], fresh() { this.k = this.over = 0; white = null; },
    // It fades to white, and never to black. through: there's something on the other side of it, and the white goes with her and fades there (E.white). calm: three seconds, and it's even the whole way.
    step(E, dt) {
      const d = E.cam.z - N; E.G.fx.lift = E.calm ? 1 : 1 + 5 * clamp((14 - d) / 13, 0, 1) ** 2.2; if (this.over) return;
      const to = E.calm ? (this.k > 0 || d < 6 ? 1 : 0) : clamp((5.2 - d) / 3.9, 0, 1); this.k += E.calm ? (to ? dt / 3 : 0) : (to - this.k) * (1 - Math.exp(-dt * 7)); if (this.k < 0.002) return;
      if (!white) { white = document.createElement('div'); white.setAttribute('aria-hidden', 'true'); white.style.cssText = 'position:absolute;inset:0;z-index:14;background:#fff;opacity:0;pointer-events:none'; E.root.append(white); } white.style.opacity = String(clamp(this.k, 0, 1)); if (this.k > 0.985) { this.over = 1; white.style.opacity = '1'; E.G.fx.lift = 1; if (!through) E.end(null, 1200); }
    }, leave(E, p) { E.G.fx.lift = 1; if (through && p === 'out') E.white = white; else white?.remove(); white = null; this.k = this.over = 0; } }); return S;
}
// What the other two files with places under the stands are made out of (officials.js, under.js).
export { make, AIR, rnd, block, hazy, grid, nook, SKIN, wall, across, flat, frame, lining, once, lifted, shutDoor, ends, strip, caged, pipe, tray, clockAt, crateAt, carton, thing, bright, put, shadow, from, piece, trail, slips, mat, skylight, cup, jambsAt, suitOf, racer, shutter, materials, EVEN, lit, KEPT };
