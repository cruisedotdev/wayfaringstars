// The sea upstairs (Agnes Khan's horror; docs/khan/HORROR17.md §5). It's raining on her bed, so she goes up to see what's leaking.
//
//   seaWidget(io, spec)   spec: { seed, bot, fallback } → { way: 'plug' | 'ladder' | null }
//   seaText(io, spec)     the same in words
//
// Pieces for maze.js: her room, the corridor, two flights of stairs with water coming down them, and the beach. The beach has a ceiling, and the ceiling's level, so
// it gets higher over her the further down the sand goes. There are only a few triangles in all of that. What makes it look wet is gleam(): a sheet that goes along
// with her, and every point on it shows what a mirror lying there would show her of the ceiling. The tide's always FAR in front of her, and it doesn't come back.
import { h, clear, btn, win } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { mat4 } from '../gl.js';
import { mesh, textures } from '../places.js';
import { ROOMS } from '../rooms.js';
import { at, mattress, pillow } from '../models.js';
import { block, noise, tubeOf } from '../shape.js';
import { make, longSeat, on, bent } from '../gear.js';
import { bake, blank, lampsOf } from '../stands.js';
import { lockerAt, doorFace, ladderAt } from '../fittings.js';
import { deskLamp } from '../indoors.js';
import { ironBed, spread } from '../beds.js';
import { hall, leaf, doorway, DW, DH } from '../halls.js';
import { flight } from '../odd.js';
import { flatWhisper } from '../whisper.js';
import { still } from '../shimmer.js';
import { clamp, ease, bearing, dist } from '../view.js';
import { TAU, fr, mix, st, dicer, shuffled, sheet, solid, stuff, nz, h2 } from './tank_kit.js';
import { lifeStuff } from './tank_life.js';
import { star } from './tank.js';

// ── how the beach lies ──
const CEIL = 2.75; const WIDE = 24; const END = 172; const FLAT = 118; const FAR = 17; const [GX, GZ] = [5.5, 6]; // GX and GZ: how far the lamps are from each other
const slope = (d) => { const e = clamp(d - 5, 0, FLAT - 5); return -0.07 * e * e / (e + 4); };
const YD = slope(FLAT); const sandY = (x, d) => slope(d) + 0.14 * (noise(x * 0.17 + 9, d * 0.14, 3) - 0.5) * st(3, 14, d);
const DRAIN = { x: 0, d: 137, r: 12.6, in: 2.3, deep: 8.4 }; const PLUG = { x: 3, d: 102, r: 13.2, h: 1.9 }; const GRAB = { x: -15.6, d: 131 };

function materials(G) {
  if (mesh().scale['sea-sand']) return; blank(G); lifeStuff();
  const ridge = (u, v) => { const q = fr(v * 14 + 0.5 * Math.sin(u * TAU) + 1.7 * (nz(u, v) - 0.5) + 0.5 * (nz(u * 3, v * 3) - 0.5)); return q < 0.7 ? q / 0.7 : 1 - (q - 0.7) / 0.3; };
  stuff('sea-sand', { m: 2.2, n: 256, mode: 1, f: (u, v, x, y) => 0.4 + 0.5 * ridge(u, v) + 0.16 * (h2(x, y, 3) - 0.5) - (h2(x >> 1, y >> 1, 8) > 0.985 ? 0.3 : 0) }); stuff('sea-dry', { m: 1.4, n: 256, mode: 1, f: (u, v, x, y) => 0.66 + 0.4 * (nz(u, v) - 0.5) + 0.25 * (h2(x, y, 5) - 0.5) });
  stuff('sea-water', { m: 9, n: 128, mode: 1, f: (u, v) => 0.72 + 0.25 * (nz(u, v) - 0.5) }); stuff('sea-roof', { m: 1.2, n: 128, mode: 1, f: (u, v) => { const e = Math.min(fr(u * 2), 1 - fr(u * 2), fr(v * 2), 1 - fr(v * 2)); return e < 0.012 ? 0.45 : 0.85 + 0.25 * (nz(u, v) - 0.5) - (h2(Math.floor(u * 64), Math.floor(v * 64), 2) > 0.93 ? 0.16 : 0); } });
  stuff('sea-wall', { m: 5, n: 256, mode: 1, f: (u, v) => 0.6 + 0.5 * (nz(u * 3, v * 0.6) - 0.5) + 0.3 * (nz(u * 11, v * 3) - 0.5) });
  // One lamp for each tile of it: a streak with a glow around it, and hardly anything in between.
  stuff('sea-gleam', { m: 1, n: 128, f: (u, v) => { const [a, b] = [Math.abs(u - 0.5) * GX, Math.abs(v - 0.5) * GZ]; const l = Math.max(0, b - 0.62); return 0.1 + 0.9 * Math.exp(-((a / 0.13) ** 2) - (l / 0.42) ** 2) + 0.34 * Math.exp(-((a / 0.7) ** 2) - (l / 1.3) ** 2) + 0.03 * nz(u, v); } });
  stuff('sea-swirl', { m: 1, n: 256, mode: 1, f: (u, v) => { const s = u * 7 + v * 5; const a = nz(s, v * 0.5); const b = nz(s * 2.3 + 0.4, v * 1.2); return 0.28 + 0.75 * st(0.45, 0.78, a) + 0.45 * st(0.56, 0.8, b); } });
  stuff('sea-rubber', { m: 3, n: 128, mode: 1, f: (u, v, x, y) => 0.6 + 0.3 * (nz(u, v) - 0.5) + 0.15 * (h2(x, y, 4) - 0.5) }); stuff('sea-steel', { m: 4, n: 128, mode: 1, f: (u, v) => 0.7 + 0.35 * (nz(u * 6, v * 0.5) - 0.5) });
  stuff('sea-wet', { n: 128, once: true, f: (u, v) => 0.36 + 0.64 * st(0.33, 0.49, Math.hypot(u - 0.5, v - 0.5) + 0.12 * (nz(u, v) - 0.5)) });
}
// Water that's running over something. It comes down the way v goes, and it's made again thirty times a second.
const FLOW = 'sea-flow'; const FN = 64; const flows = [null, null]; let turn = 0; let src = null;
const pour = (t) => { if (!src) { src = new Float32Array(FN * FN); for (let y = 0; y < FN; y++) for (let x = 0; x < FN; x++) src[y * FN + x] = nz(x / FN, y / FN * 0.35) * 0.55 + nz(x / FN * 2 + 0.3, y / FN * 0.6) * 0.45; } const o = flows[turn] ||= new Uint8Array(FN * FN); turn ^= 1; const [a, b] = [Math.floor(t * 46), Math.floor(t * 71)]; for (let y = 0; y < FN; y++) { const [p, q] = [((y - a) & (FN - 1)) * FN, ((y - b) & (FN - 1)) * FN]; for (let x = 0; x < FN; x++) { const v = st(0.42, 0.7, src[p + x] * 0.55 + src[q + ((x + 23) & (FN - 1))] * 0.5); o[y * FN + x] = 255 * (0.08 + 0.62 * v * v); } } Object.assign(textures(FLOW), { size: FN, data: o, mode: 0, gain: 1, bump: 0, once: false, skin: [0.002, 0.6, 0.2] }); mesh().scale[FLOW] = 1; };
let poured = -1; const run = (t) => { if (t < poured) poured = -1; if (t - poured < 0.033) return; poured = t; pour(still() ? t * 0.25 : t); };

// ── her room ──
const BED = { x: 1.6, z: -1.45 };
function room(G) {
  materials(G); const P = ROOMS.dorm(G, { exit: [DW, DH] }); const [x0, x1, z0, z1] = P.bounds; const Z1 = z1 + 0.3; const D = P.door.x; const port = { x: D, z: Z1, ry: Math.PI, w: DW, h: DH, door: { k: 0, open: false } };
  const [a, b, c] = [x0 - 0.24, x1 + 0.24, z0 - 0.24]; const T = 0.3; const side = (l, r) => ({ x: (l + r) / 2, z: Z1 - 0.03, hw: (r - l) / 2, hd: 0.03, ry: 0 });
  const walls = [...P.walls, { x: a - T, z: (c + Z1) / 2, hw: T, hd: (Z1 - c) / 2, ry: 0 }, { x: b + T, z: (c + Z1) / 2, hw: T, hd: (Z1 - c) / 2, ry: 0 }, { x: (a + b) / 2, z: c - T, hw: (b - a) / 2, hd: T, ry: 0 }, side(a - T, D - DW / 2 - 0.02), side(D + DW / 2 + 0.02, b + T)]; const items = [...P.items, leaf(G, port, { x: D, z: Z1, ry: Math.PI })];
  // It comes through the ceiling, but only over the bed. There's a washbowl standing in it, and that's been full for a while.
  const r = dicer(7); const fall = [0, 1].map((k) => { const m = mesh(); for (let i = 0; i < 80; i++) { const [x, z, y, l, t] = [BED.x + (r() - 0.5) * 0.84, BED.z + (r() - 0.5) * 1.75, r() * 2, 0.16 + r() * 0.16, r() * Math.PI]; const [p, q] = [Math.cos(t) * 0.0055, Math.sin(t) * 0.0055]; for (const o of [-2, 0, 2]) m.quad('tk-plain', [x - p, y + o, z - q], [x + p, y + o, z + q], [x + p, y + o + l, z + q], [x - p, y + o + l, z - q], { sh: 1.1 + 0.4 * k }); } return G.mesh(m); });
  const b2 = make(); const R = (rows, sh, more) => b2.loft('enamel', rows.map(([y, q]) => Array.from({ length: 26 }, (_, i) => [BED.x + Math.cos(i / 26 * TAU) * q, 0.66 + y, BED.z + 0.15 + Math.sin(i / 26 * TAU) * q])), { sh, ...more }); R([[0, 0.09], [0.01, 0.12], [0.07, 0.17], [0.1, 0.19], [0.106, 0.2], [0.104, 0.186]], 1.25); const w = mesh(); for (let i = 0; i < 26; i++) w.tri(FLOW, [BED.x, 0.76, BED.z + 0.15], [BED.x + Math.cos((i + 1) / 26 * TAU) * 0.186, 0.76, BED.z + 0.15 + Math.sin((i + 1) / 26 * TAU) * 0.186], [BED.x + Math.cos(i / 26 * TAU) * 0.186, 0.76, BED.z + 0.15 + Math.sin(i / 26 * TAU) * 0.186], [0.5, 0.5], [0.5 + 0.4 * Math.cos((i + 1) / 26 * TAU), 0.5 + 0.4 * Math.sin((i + 1) / 26 * TAU)], [0.5 + 0.4 * Math.cos(i / 26 * TAU), 0.5 + 0.4 * Math.sin(i / 26 * TAU)], 1.1, [0, 1, 0]);
  const wet = mesh(); wet.quad('sea-wet', [BED.x - 0.8, 2.494, BED.z + 1.25], [BED.x + 0.55, 2.494, BED.z + 1.25], [BED.x + 0.55, 2.494, BED.z - 1.2], [BED.x - 0.8, 2.494, BED.z - 1.2], { uv: [0, 0, 1, 1] }); wet.quad('sea-wet', [BED.x - 0.6, 0.662, BED.z + 1.1], [BED.x + 0.6, 0.662, BED.z + 1.1], [BED.x + 0.6, 0.662, BED.z - 1.0], [BED.x - 0.6, 0.662, BED.z - 1.0], { uv: [0, 0, 1, 1], sh: 0.9 }); wet.quad('sea-wet', [BED.x - 1.5, 0.004, BED.z + 1.5], [BED.x + 0.5, 0.004, BED.z + 1.5], [BED.x + 0.5, 0.004, BED.z - 1.3], [BED.x - 1.5, 0.004, BED.z - 1.3], { uv: [0, 0, 1, 1], sh: 0.75 });
  items.push(...fall, G.mesh(b2), G.mesh(w), G.mesh(wet, { decal: true })); let t = 0; const live = (E, dt) => { t += dt; fall.forEach((it, k) => { it.m = mat4.at(0, -((t * (5.4 + k * 1.1)) % 2), 0); }); run(t); };
  return { items, walls, lights: P.lights, env: P.env, ports: { in: port }, sound: 'floor', live };
}
// Water on the steps of a flight (odd.js: 0.55 to each side, eight steps, 1.36 high and 2.24 long, a landing of 1.25), and the sand that it's left in the corners.
function soaked(G, s, { flat: f0, turned: t0, sand = 1, seed = 1 }) {
  const [W, RISE, RUN, LAND, n] = [0.55, 1.36, 2.24, 1.25, 8]; const m = mesh(); const g = make(); const r = dicer(seed); const z1 = -f0 - RUN; const q = (p) => 0.36 + 0.13 * Math.sin(p * 1.9 + seed); let v = 0; const e = 0.007;
  const flow = (a, b, c, d, l) => { m.quad(FLOW, a, b, c, d, { uv: [0.1, v, 0.9, v + l], sh: 1.25 }); v += l; }; const X = t0 ? 3 * W : W; const strip = (za, zb, y) => { const [w0, w1] = [q(za), q(zb)]; flow([-w0, y + e, zb], [w0, y + e, zb], [w1, y + e, za], [-w1, y + e, za], Math.abs(zb - za)); };
  // From the top down to the bottom, so that it runs that way.
  { const y = RISE; if (t0) { m.quad(FLOW, [X - 0.03, y + e, z1 - 0.18], [X - 0.03, y + e, z1 - LAND + 0.12], [-W + 0.08, y + e, z1 - LAND + 0.2], [-W + 0.06, y + e, z1 - 0.02], { uv: [0, 0, 1, 2], sh: 1.2 }); } else strip(z1 - LAND, z1, y); }
  for (let i = n - 1; i >= 0; i--) { const a = -f0 - RUN * i / n; const b = a - RUN / n; const y = RISE * (i + 1) / n; const y0 = RISE * i / n; strip(b, a, y); const w = q(a); flow([-w, y + e, a + e], [w, y + e, a + e], [w, y0 + e, a + e], [-w, y0 + e, a + e], y - y0);
    for (const o of [-1, 1]) if (r() < 0.55 + sand * 0.4) { const [l, hh] = [0.1 + r() * 0.17 * sand, 0.03 + r() * 0.055 * sand]; const x = o * W; g.tri('sea-dry', [x, y + hh, b], [x, y + 0.002, b + 0.2 + r() * 0.06], [x - o * l, y + 0.002, b], [0, 0], [0.15, 0], [0, 0.15], 0.5); } }
  if (f0) strip(-f0, 0, 0); s.items.push(G.mesh(m), G.mesh(g)); const { live } = s; s.live = (E, dt, now) => { live?.(E, dt, now); run(E.t); }; return s;
}
const wade = (m, z0, z1, k = 1) => { let v = 0; for (let z = z0; z > z1; z -= 0.6) { const w = (p) => k * (0.34 + 0.16 * Math.sin(p * 1.3) + 0.12 * Math.sin(p * 3.1 + 1)); const c = (p) => 0.22 * Math.sin(p * 0.9); const y = 0.005; m.quad(FLOW, [c(z) - w(z), y, z], [c(z) + w(z), y, z], [c(z - 0.6) + w(z - 0.6), y, z - 0.6], [c(z - 0.6) - w(z - 0.6), y, z - 0.6], { uv: [0, -v, 0.8, -v - 0.6], sh: 1.1 }); v += 0.6; } };

// ───────────────────────── the beach ─────────────────────────
function beach(G, seed) {
  materials(G); const r = dicer(seed + 9); const S = { items: [], ports: { in: { x: 0, z: 0, ry: Math.PI, w: DW, h: DH } }, lights: [], people: [], env: { amb: 0.03, fogK: 0.0135, fogC: 0.006, fogS: 0.008, snow: 0 }, sound: 'sand', walls: [solid(-WIDE - 0.4, -WIDE + 0.5, -END, 0), solid(WIDE - 0.5, WIDE + 0.4, -END, 0), solid(-WIDE, WIDE, -END, -END + 12), solid(-WIDE, -DW / 2, -0.08, 0.2), solid(DW / 2, WIDE, -0.08, 0.2)], ground: (x, z) => sandY(x, -z), bounds: null }; const todo = [];
  const all = []; for (let z = -GZ / 2; z > -END; z -= GZ) for (let x = -3.5 * GX; x < WIDE; x += GX) all.push([x, z]); const lampsNear = (x, z, i = 0.75) => { const L = lampsOf(0.07); for (const [a, b] of all) if (Math.hypot(a - x, b - z) < 15) L.push({ x: a, y: CEIL - 0.12, z: b, i, k: 0.05, long: 1.2 }); return L; };
  // The sand, in five pieces.
  const rows = 5; for (let i = 0; i < rows; i++) todo.push(() => { const m = mesh(); const [a, b] = [i * END / rows, (i + 1) * END / rows]; sheet(m, 'sea-sand', (x, d) => [x, sandY(x, d), -d], [-WIDE, WIDE], [a, b], [0, 1, 0], { step: 1.25, sh: shade, holes: [[DRAIN.x - HOLE, DRAIN.x + HOLE, DRAIN.d - HOLE, DRAIN.d + HOLE]] }); S.items.push(G.mesh(m)); });
  // Around the drain it goes from a square to a circle.
  todo.push(() => { const m = mesh(); const n = 96; const P = (i, k) => { const a = i / n * TAU; const [c, q] = [Math.cos(a), Math.sin(a)]; const e = mix(DRAIN.r + 0.5, HOLE / Math.max(Math.abs(c), Math.abs(q)), k); const [x, d] = [DRAIN.x + c * e, DRAIN.d + q * e]; return { p: [x, k ? sandY(x, d) : YD + 0.02, -d], t: [x / 2.2, d / 2.2], s: shade(x, d) }; }; for (let i = 0; i < n; i++) for (const [k0, k1] of [[0, 0.4], [0.4, 1]]) { const [a, b, c, e] = [P(i, k0), P(i + 1, k0), P(i + 1, k1), P(i, k1)]; m.tri('sea-sand', a.p, b.p, c.p, a.t, b.t, c.t, [a.s, b.s, c.s], [0, 1, 0]); m.tri('sea-sand', a.p, c.p, e.p, a.t, c.t, e.t, [a.s, c.s, e.s], [0, 1, 0]); } S.items.push(G.mesh(m)); });
  // The ceiling, and the lamps in it.
  todo.push(() => { const m = mesh(); const near = (x, z) => { const [a, b] = [fr((x + 3.5 * GX) / GX + 0.5) - 0.5, fr((-z - GZ / 2) / GZ + 0.5) - 0.5]; return Math.exp(-((a * GX / 1.5) ** 2) - (Math.max(0, Math.abs(b * GZ) - 0.6) / 1.4) ** 2); }; sheet(m, 'sea-roof', (x, d) => [x, CEIL, -d], [-WIDE, WIDE], [0, END], [0, -1, 0], { step: 1.375, sh: (x, d) => (0.055 + 0.4 * near(x, -d)) * st(WIDE + 6, WIDE - 8, Math.abs(x)) }); S.items.push(G.mesh(m)); });
  todo.push(() => { for (let k = 0; k < 4; k++) { const m = mesh(); const g = mesh(); for (const [x, z] of all) if (Math.floor(-z / (END / 4)) === k) { const near = -z < 40; if (near) m.box('steel~', x, CEIL - 0.03, z, 0.24, 0.06, 1.34, { sh: 0.55, faces: 'nsew' }); const y = CEIL - (near ? 0.062 : 0.01); const w = near ? 0.1 : 0.14; g.quad('tk-plain', [x - w, y, z + 0.64], [x - w, y, z - 0.64], [x + w, y, z - 0.64], [x + w, y, z + 0.64], { sh: 1.9 }); } if (m.parts.size) S.items.push(G.mesh(m)); S.items.push(G.mesh(g, { air: { fogK: 0.005 } })); } });
  // The walls. The doors along them are where they'd be if there were a floor.
  todo.push(() => { const m = mesh(); const f = make(); const L = lampsOf(0.1); for (const s of [-1, 1]) { const x = s * WIDE; const far = (d) => st(END - 10, 40, d); sheet(m, 'sea-wall', (d, y) => [x, y, -d], [0, END], [YD - 1, -0.02], [-s, 0, 0], { step: 3.2, sh: (d, y) => (0.26 + 0.02 * y) * far(d) }); sheet(m, 'plaster~', (d, y) => [x, y, -d], [0, END], [0.95, CEIL], [-s, 0, 0], { step: 3, sh: (d, y) => 0.3 * far(d) }); sheet(m, 'wood~', (d, y) => [x, y, -d], [0, END], [-0.02, 0.95], [-s, 0, 0], { step: 3, sh: (d) => 0.34 * far(d) }); for (let d = 4; d < 128; d += 7) { const Q = at(x, 0, -d, -s * Math.PI / 2); const k = 0.55 * far(d); m.quad('door~', Q(-0.44, 0.02, 0.012), Q(0.44, 0.02, 0.012), Q(0.44, 2.02, 0.012), Q(-0.44, 2.02, 0.012), { uv: [0, 0, 1, 1], sh: k * 1.3 }); for (const [a, w, y, hh] of [[-0.49, 0.1, 1.03, 2.06], [0.49, 0.1, 1.03, 2.06], [0, 1.08, 2.09, 0.1]]) m.box('wood~', ...Q(a, y, 0.02), 0.05, hh, w, { sh: k * 1.7, faces: 'nsewtb' }); } }
    sheet(m, 'plaster~', (x, y) => [x, y, -0.06], [-WIDE, WIDE], [0.95, CEIL], [0, 0, -1], { step: 1.4, holes: [[-DW / 2, DW / 2, 0, DH]], sh: 0.36 }); sheet(m, 'wood~', (x, y) => [x, y, -0.06], [-WIDE, WIDE], [-0.2, 0.95], [0, 0, -1], { step: 1.4, holes: [[-DW / 2, DW / 2, -0.2, DH]], sh: 0.36 }); sheet(m, 'sea-wall', (x, y) => [x, y, -END + 0.5], [-WIDE, WIDE], [YD - 1, CEIL], [0, 0, 1], { step: 6, sh: 0.03 }); doorway(f, 0, -0.06, Math.PI, { w: DW, h: DH }); S.items.push(G.mesh(m), G.mesh(bake(f, lampsNear(0, -2)))); });
  todo.push(() => litter(G, S, seed, lampsNear)); todo.push(() => drainAt(G, S)); todo.push(() => plugAt(G, S));
  // The sea itself is a flat sheet that sinks.
  const sea = mesh(); sheet(sea, 'sea-water', (x, d) => [x, 0, -d], [-WIDE, WIDE], [4, END], [0, 1, 0], { step: 6, sh: (x, d) => 0.62 * st(END, END - 60, d) * st(WIDE + 4, WIDE - 7, Math.abs(x)) }); const water = G.mesh(sea); S.items.push(water);
  const edge = foam(G); S.items.push(edge.it); const shine = gleam(G); S.items.push(shine.it); const start = 27 + r() * 15; S.tide = start; S.fresh = () => { S.tide = start; };
  S.level = (t) => (S.tide < FLAT ? slope(S.tide) : YD - 0.06 * (S.tide - FLAT)) + (still() ? 0 : 0.016 * Math.sin(t * 0.8)); let k = 0;
  S.more = (ms) => { const t = performance.now(); while (k < todo.length) { todo[k++](); if (performance.now() - t > ms) return k >= todo.length; } return true; };
  S.live = (E, dt) => {
    const mine = E.cur === S; const d = mine ? -E.cam.z : 0; if (mine) { const away = Math.abs(Math.atan2(Math.sin(E.cam.yaw), Math.cos(E.cam.yaw))) > 1.75; if (away) S.tide = Math.max(S.tide, Math.min(S.tide + dt * 9, d + 44)); const to = d + FAR; S.tide += dt * (0.22 + clamp((to - S.tide) * 1.4, 0, 5)); S.tide = Math.min(S.tide, FLAT + 60); }
    const y = S.level(E.t); water.m = mat4.at(0, y, 0); water.on = y > YD - 0.5; edge.step(S.tide, y, water.on && y > YD - 0.02, E.t); shine.step(mine ? E.cam : { x: 0, y: 1.5, z: 1.2, yaw: 0 }, water.on ? y : -99, E.t); S.whirl?.(E.t);
  };
  return S;
}
const HOLE = 15; const shade = (x, d) => (0.62 + 0.4 * (noise(x * 0.2, d * 0.2, 8) - 0.5)) * mix(0.5, 1.45, wetness(x, d)) * st(END, END - 45, d) * st(WIDE + 4, WIDE - 7, Math.abs(x));
const wetness = (x, d) => st(7, 15, d + 3 * (noise(x * 0.3, d * 0.2, 6) - 0.5));
// The edge of the water: a thin line of foam where it's as high as the sand is, and that's worked out again for each picture.
function foam(G) {
  const N = 110; const m = mesh(); for (let i = 0; i < N; i++) m.quad('tk-plain', [0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1], { sh: 1 }); const it = G.mesh(m, { ball: null }); const data = new Float32Array(N * 54); const gl = G.gl; const at0 = (x, y, d0) => { let d = d0; for (let k = 0; k < 5; k++) d += (sandY(x, d) - y) / 0.075; return d; };
  return { it, step(tide, y, on2, t) { it.on = on2; if (!on2) return; const pts = []; for (let i = 0; i <= N; i++) { const x = -WIDE + 2 * WIDE * i / N; const d = at0(x, y, tide); const w = 0.05 + 0.17 * noise(x * 0.9, t * 0.12, 4) ** 2 + 0.05 * noise(x * 4, 2, 5); pts.push([x, y + 0.012, -(d - w * 0.4), -(d + w)]); } let k = 0; const put = (p, j, s) => { data[k] = p[0]; data[k + 1] = p[1]; data[k + 2] = p[j]; data[k + 4] = 1; data[k + 6] = data[k + 7] = 0.5; data[k + 8] = s; k += 9; }; for (let i = 0; i < N; i++) { const [a, b] = [pts[i], pts[i + 1]]; put(a, 2, 0.95); put(b, 2, 0.95); put(b, 3, 0.5); put(a, 2, 0.95); put(b, 3, 0.5); put(a, 3, 0.5); } gl.bindBuffer(gl.ARRAY_BUFFER, it.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); } };
}
// What the wet sand and the water show of the ceiling. N rings around her, from her feet to 140 meters away, and most of the points are in front of her.
function gleam(G) {
  const [N, K] = [28, 32]; const m = mesh(); const V = 9; for (let i = 0; i < N * K; i++) m.quad('sea-gleam', [0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1], { sh: 1 }); const it = G.mesh(m, { decal: true, ball: null }); const data = new Float32Array(N * K * 6 * V); const R = Array.from({ length: N + 1 }, (_, i) => 2.06 * (1.17 ** i - 1)); const A = Array.from({ length: K + 1 }, (_, j) => { const s = j / K * 2 - 1; return Math.PI * s * (0.34 + 0.66 * s * s); });
  const pt = new Float32Array((N + 1) * (K + 1) * 6); const gl = G.gl;
  return { it, step(cam, L, t) {
    const [ex, ed] = [cam.x, -cam.z]; const ey = Math.max(cam.y, sandY(ex, ed) + 0.4); let o = 0; const calm = still(); for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) {
      const a = A[j] + cam.yaw; let x = clamp(ex + Math.sin(a) * R[i], -WIDE + 0.02, WIDE - 0.02); let d = clamp(ed + Math.cos(a) * R[i], 0.1, END - 1); let y = sandY(x, d); const e = Math.hypot(x - DRAIN.x, d - DRAIN.d); const gap = L < YD + 0.2 && e < DRAIN.r + 0.93; if (gap && e > DRAIN.r - 4) { const k = (DRAIN.r + 0.93) / e; x = DRAIN.x + (x - DRAIN.x) * k; d = DRAIN.d + (d - DRAIN.d) * k; y = sandY(x, d); } let nd = d > 5 && d < FLAT ? 0.068 : 0; let s = 0.93 * wetness(x, d); const sea = y < L; if (sea) { y = L; nd = 0; s = 0.97; }
      // The way back up from there. nd: how much the ground leans away from her.
      const [vx, vy, vd] = [x - ex, y - ey, d - ed]; const n = 1 / Math.sqrt(1 + nd * nd); const dot = (vy + vd * nd) * n; const [rx, ry, rd] = [vx, vy - 2 * dot * n, vd - 2 * dot * nd * n]; const q = ry > 1e-3 ? (CEIL - y) / ry : 60; let [hx, hd] = [x + rx * q, d + rd * q]; if (sea && !calm) { hx += 0.1 * Math.sin(hd * 1.7 + t * 0.9); hd += 0.12 * Math.sin(hx * 1.3 + t * 0.7); }
      if (gap && e <= DRAIN.r - 4) y = YD - 40;
      let u = (hx + 3.5 * GX) / GX + 0.5; let v = (hd - GZ / 2) / GZ + 0.5; if (hx > WIDE || hx < -WIDE) u = Math.round(u); if (hd > END || hd < 0) v = Math.round(v); pt[o++] = x; pt[o++] = y + 0.004 + R[i] * 0.0012; pt[o++] = -d; pt[o++] = u; pt[o++] = v; pt[o++] = s;
    }
    let w = 0; const put = (p) => { data[w] = pt[p]; data[w + 1] = pt[p + 1]; data[w + 2] = pt[p + 2]; data[w + 4] = 1; data[w + 6] = pt[p + 3]; data[w + 7] = pt[p + 4]; data[w + 8] = pt[p + 5]; w += V; }; for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const a = (i * (K + 1) + j) * 6; const b = a + 6; const c = b + (K + 1) * 6; const e = a + (K + 1) * 6; put(a); put(b); put(c); put(a); put(c); put(e); }
    gl.bindBuffer(gl.ARRAY_BUFFER, it.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
  } };
}
// What it's left behind. Five or six of these, on either side of the way down.
const THINGS = {
  lockers: (m, P) => { for (let i = 0; i < 6; i++) lockerAt(m, on(P, -1.18 + i * 0.47, -0.34 - 0.03 * i, 0, 0.02 * Math.sin(i * 4), -0.07, 0.035), { w: 0.46, h: 1.78, d: 0.48, kind: i, sh: 1.1 }); return [1.6, 0.5]; },
  door: (m, P) => { const Q = on(P, 0, 0.05, 1.0, 0, -Math.PI / 2, 0.02); block(m, 'door', Q, 0.86, 2.0, 0.045, { b: 1.0, c: -0.024, r: 0.003, sh: 1.2, skip: 's' }); doorFace(m, Q, 0.86, 2.0, { sh: 1.25 }); for (const [a, w, y, hh] of [[-0.49, 0.1, 1.03, 2.08], [0.49, 0.1, 1.03, 2.08], [0, 1.08, 2.09, 0.1]]) block(m, 'wood', Q, w, hh, 0.12, { a, b: y, c: -0.03, r: 0.006, sh: 1.4 }); tubeOf(m, 'brass', Q, [[0.36, 0.98, 0], [0.36, 0.98, 0.05], [0.3, 0.98, 0.055], [0.25, 0.98, 0.05]], 0.009, { sh: 2, n: 6 }); return [0, 0]; },
  tub: (m, P) => { const row = (y, a, c, n = 24) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return P(Math.cos(t) * a * (0.94 + 0.06 * Math.abs(Math.cos(t))), y, Math.sin(t) * c); }); m.loft('enamel', [row(0.02, 0.5, 0.2), row(0.1, 0.62, 0.27), row(0.35, 0.72, 0.33), row(0.52, 0.76, 0.35), row(0.545, 0.79, 0.375), row(0.56, 0.775, 0.36), row(0.54, 0.745, 0.33), row(0.3, 0.69, 0.29)], { sh: [0.7, 0.9, 1.1, 1.3, 1.5, 1.4, 0.8, 0.5] }); for (let i = 0; i < 24; i++) { const R = row(0.4, 0.71, 0.31); m.tri('sea-dry', P(0, 0.44, 0), R[(i + 1) % 24], R[i], [0.5, 0.5], [0.6, 0.4], [0.4, 0.6], 0.55); } for (const s of [-1, 1]) for (const c of [-1, 1]) block(m, 'iron', P, 0.06, 0.12, 0.05, { a: s * 0.46, b: 0.02, c: c * 0.2, r: 0.015, sh: 1.5 }); tubeOf(m, 'chrome', P, [[0.84, 0.0, 0.05], [0.84, 0.72, 0.05], [0.8, 0.78, 0.04], [0.66, 0.75, 0]], 0.014, { sh: 1.8, n: 7 }); tubeOf(m, 'chrome', P, [[0.84, 0.0, -0.05], [0.84, 0.68, -0.05], [0.78, 0.7, -0.03]], 0.014, { sh: 1.8, n: 7 }); return [0.85, 0.42]; },
  desk: (m, P) => { const Q = on(P, 0, -0.09, 0, 0, 0.03, -0.045); block(m, 'wood', Q, 1.1, 0.035, 0.6, { b: 0.73, r: 0.006, sh: 1.5 }); for (const a of [-1, 1]) for (const c of [-1, 1]) block(m, 'wood', Q, 0.05, 0.72, 0.05, { a: a * 0.5, b: 0.36, c: c * 0.25, r: 0.004, sh: 1.1 }); block(m, 'wood', Q, 0.36, 0.34, 0.5, { a: 0.3, b: 0.55, r: 0.006, sh: 1.2 }); for (const y of [0.47, 0.63]) { block(m, 'wood', Q, 0.31, 0.13, 0.02, { a: 0.3, b: y, c: 0.255, r: 0.004, sh: 1.5 }); block(m, 'brass', Q, 0.08, 0.012, 0.02, { a: 0.3, b: y, c: 0.272, r: 0.003, sh: 2 }); } deskLamp(m, on(Q, -0.38, 0.748, -0.12, 0.4)); const C = on(P, -0.25, -0.13, 0.75, 2.6, 0.06, 0.05); block(m, 'wood', C, 0.42, 0.03, 0.42, { b: 0.45, r: 0.008, sh: 1.4 }); for (const a of [-1, 1]) for (const c of [-1, 1]) block(m, 'wood', C, 0.035, c < 0 ? 0.92 : 0.45, 0.035, { a: a * 0.18, b: c < 0 ? 0.46 : 0.22, c: c * 0.18, r: 0.004, sh: 1.2 }); for (const y of [0.62, 0.78]) block(m, 'wood', C, 0.36, 0.06, 0.02, { b: y, c: -0.18, r: 0.004, sh: 1.3 }); return [0.7, 0.95]; },
  seat: (m, P) => { longSeat(m, on(P, 0, -0.11, 0, Math.PI / 2, 0.05, 0.03), 2.2); return [1.15, 0.3]; },
  bed: (m, P) => { const Q = on(P, 0, -0.17, 0, 0, 0.05, -0.05); ironBed(m, Q, { mat: 'iron' }); return [0.5, 1.05]; },
  ladder: (m, P) => { ladderAt(m, on(P, 0, 0.35, 0, 0, 0.06, 0)); return [0.35, 0.3]; },
};
function litter(G, S, seed, lampsNear) {
  const r = dicer(seed + 31); const l = shuffled([...shuffled(['door', 'lockers', 'tub', 'desk'], r), shuffled(['seat', 'bed', 'ladder'], r)[0]], r); let s = r() < 0.5 ? 1 : -1; const m0 = [];
  l.forEach((id, i) => { const d = 17 + i * 13.5 + r() * 5; const x = s * (2.2 + r() * 4.6); s = r() < 0.75 ? -s : s; const ry = (r() - 0.5) * 2.4 + (id === 'lockers' ? 0 : r() * 6); const m = make(); const P = at(x, sandY(x, d), -d, ry); let box = [0, 0]; try { box = THINGS[id](m, P); } catch (e) { if (window.WFS?.test) (window.__warn ||= []).push(`${id} ${e.stack}`); } m0.push([id, x, d]); S.items.push(G.mesh(bake(m, lampsNear(x, -d)))); if (box[0]) S.walls.push({ x, z: -d, hw: box[0], hd: box[1], ry }); });
  // Shells and starfish, and stones that have made a dent in the sand.
  const m = mesh(); for (let i = 0; i < 90; i++) { const d = 12 + r() * 104; const x = (r() - 0.5) * 34; const y = sandY(x, d); const k = r(); if (k < 0.12) star(m, at(x, y - 0.004, -d, r() * 6), 0.06 + r() * 0.05, 0.75, 'tk-star'); else { const q = 0.02 + r() * 0.05; const n = 6; const t0 = r() * 6; for (let j = 0; j < n; j++) { const [a, b] = [j, j + 1].map((v) => t0 + v / n * TAU); m.tri('tk-plain', [x, y + q * 0.7, -d], [x + Math.cos(b) * q, y - 0.004, -d + Math.sin(b) * q], [x + Math.cos(a) * q, y - 0.004, -d + Math.sin(a) * q], [0, 0], [0, 0], [0, 0], [k < 0.5 ? 0.85 : 0.35, 0.14, 0.14]); } } } S.items.push(G.mesh(m)); S.things = m0;
}
// ── what it's all going down ──
function drainAt(G, S) {
  const { x: X, d, r: R, in: r0, deep } = DRAIN; const Z = -d; const n = 72; const ring = (q, y) => Array.from({ length: n + 1 }, (_, i) => [X + Math.cos(i / n * TAU) * q, y, Z + Math.sin(i / n * TAU) * q]); const m = mesh(); const band = (mat, a, b, sa, sb, v = 1) => { for (let i = 0; i < n; i++) m.quad(mat, a[i], a[i + 1], b[i + 1], b[i], { uv: [i / n * 12, 0, (i + 1) / n * 12, v], sh: [sa, sa, sb, sb] }); };
  // The steel around it, and then it goes down like a funnel.
  const Y = YD; band('sea-steel', ring(R + 0.95, Y - 0.12), ring(R + 0.9, Y + 0.09), 0.2, 0.42); band('sea-steel', ring(R + 0.9, Y + 0.09), ring(R + 0.12, Y + 0.13), 0.42, 0.55); band('sea-steel', ring(R + 0.12, Y + 0.13), ring(R, Y + 0.04), 0.8, 0.45); band('sea-steel', ring(R, Y + 0.04), ring(R - 0.1, Y - 0.6), 0.35, 0.18); const cone = (t) => [mix(R - 0.1, r0, t), Y - 0.6 - (deep - 0.6) * t ** 0.92];
  // There are bars across it, and the ladder's on her side.
  for (const a of [0.55, 0.55 + Math.PI / 2]) { const [c, s] = [Math.cos(a), Math.sin(a)]; const P = (l, y, w) => [X + c * l - s * w, y, Z + s * l + c * w]; const L = R - 0.02; for (const s2 of [-1, 1]) { const [p, q] = [s2 * r0 * 1.25, s2 * L]; const [y0, y1] = [Y - 0.55, Y - 0.12]; const w = 0.21; for (const [A, B, C, D, sh] of [[P(p, y1, -w), P(q, y1, -w), P(q, y1, w), P(p, y1, w), 0.95], [P(p, y0, -w), P(q, y0, -w), P(q, y1, -w), P(p, y1, -w), 0.4], [P(p, y0, w), P(q, y0, w), P(q, y1, w), P(p, y1, w), 0.4]]) m.quad('sea-steel', A, B, C, D, { uv: [0, 0, 3, 0.1], sh }); } } { const [a, b] = [ring(r0 * 1.32, Y - 0.12), ring(r0 * 1.02, Y - 0.12)]; band('sea-steel', a, b, 0.95, 0.95); band('sea-steel', ring(r0 * 1.32, Y - 0.55), a, 0.25, 0.5); band('sea-steel', b, ring(r0 * 1.02, Y - 0.55), 0.5, 0.25); }
  S.items.push(G.mesh(m)); const w = mesh(); const rows = 9; for (let k = 0; k < rows; k++) { const [t0, t1] = [k / rows, (k + 1) / rows]; const [[a, y0], [b, y1]] = [cone(t0), cone(t1)]; const sh = (t) => (0.6 - 0.36 * t + 0.75 * st(0.72, 1, t)); for (let i = 0; i < n; i++) { const p = (q, y, j) => [Math.cos(j / n * TAU) * q, y, Math.sin(j / n * TAU) * q]; w.quad('sea-swirl', p(a, y0, i), p(a, y0, i + 1), p(b, y1, i + 1), p(b, y1, i), { uv: [i / n * 3, t0 * 1.6, (i + 1) / n * 3, t1 * 1.6], sh: [sh(t0), sh(t0), sh(t1), sh(t1)] }); } } const film = G.mesh(w); S.items.push(film); S.film = film; S.whirl = (t) => { film.m = mat4.at(X, 0, Z, -(still() ? 0.4 : t * 0.16)); };
  // At the bottom of it there's a hole over her bed.
  const f = make(); const y0 = Y - deep - 0.25 - 2.5; const O = (a, b, c) => [X + a, y0 + b, Z - 2.3 + c]; const L = lampsOf(0.3); L.push({ x: X + 1.2, y: y0 + 2.2, z: Z - 1.4, i: 2.6, k: 0.12 }); sheet(f, 'floor', (a, c) => O(a, 0, c), [-2.6, 2.6], [-3, 3], [0, 1, 0], { step: 0.8, sh: 1.2 }); for (const s of [-1, 1]) { sheet(f, 'plaster', (c, b) => O(s * 2.6, b, c), [-3, 3], [0, 2.5], [-s, 0, 0], { step: 0.9 }); sheet(f, 'plaster', (a, b) => O(a, b, s * 3), [-2.6, 2.6], [0, 2.5], [0, 0, -s], { step: 0.9 }); } ironBed(f, on(O, 0.1, 0, 0.1), { mat: 'enamel' }); mattress(f, X + 0.1, y0 + 0.35, Z - 2.2, 0.88, 0.18, 1.9, { sh: 0.95 }); pillow(f, X + 0.1, y0 + 0.53, Z - 2.92, 0.1, { w: 0.52, sh: 1 }); spread(f, on(O, 0.1, 0.532, 0.1), { w: 0.965, z0: -0.45, sheet: 0.86, band: 0.24 });
  f.loft('enamel', [[0.66, 0.09], [0.72, 0.16], [0.76, 0.19], [0.764, 0.175], [0.74, 0.16]].map(([y, q]) => Array.from({ length: 18 }, (_, i) => O(0.1 + Math.cos(i / 18 * TAU) * q, y, 0.25 + Math.sin(i / 18 * TAU) * q))), { sh: 1.6, ends: '1' }); S.items.push(G.mesh(bake(f, L), { air: { fogK: 0.004 } }));
  const lad = make(); const P0 = at(X, Y, Z + R - 0.12, Math.PI); const D = [0, -(deep - 0.6) * 0.96, (R - r0) * 0.9]; const rail = (s) => { tubeOf(lad, 'steel', P0, bent([[s * 0.34, 0.02, -1.3], [s * 0.34, 1.05, -1.3], [s * 0.34, 1.05, -0.2], [s * 0.34, -0.5, 0.35], [s * 0.34, -0.5 + D[1], 0.35 + D[2]]], 0.34, 6), 0.034, { n: 7, sh: 1.6 }); }; rail(-1); rail(1); const steps = 26; for (let i = 0; i <= steps; i++) { const t = i / steps; tubeOf(lad, 'steel', P0, [[-0.34, -0.5 + D[1] * t, 0.35 + D[2] * t], [0.34, -0.5 + D[1] * t, 0.35 + D[2] * t]], 0.025, { n: 5, sh: 1.5 }); }
  const LL = lampsOf(0.35); LL.push({ x: X, y: Y + 5, z: Z + R + 1, i: 1, k: 0.02 }); S.items.push(G.mesh(bake(lad, LL))); for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; S.walls.push({ x: X + Math.cos(a) * (R + 0.25), z: Z + Math.sin(a) * (R + 0.25), hw: 1.4, hd: 0.35, ry: Math.PI / 2 - a }); }
}
function plugAt(G, S) {
  const { x, d, r: R, h: H } = PLUG; const m = mesh(); const n = 72; const ring = (q, y) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * TAU) * q, y, Math.sin(i / n * TAU) * q]); const rows = [[R - 1.1, -0.1, 0.1], [R - 0.95, 0.12, 0.2], [R - 0.35, H * 0.62, 0.42], [R - 0.05, H * 0.68, 0.3], [R, H * 0.74, 0.5], [R, H * 0.93, 0.7], [R - 0.08, H, 1.1], [R - 0.5, H + 0.02, 0.8], [R - 0.8, H - 0.06, 0.55], [R * 0.55, H - 0.08, 0.6], [1.6, H - 0.08, 0.6]]; for (let k = 0; k + 1 < rows.length; k++) { const [a, b] = [ring(rows[k][0], rows[k][1]), ring(rows[k + 1][0], rows[k + 1][1])]; for (let i = 0; i < n; i++) m.quad('sea-rubber', a[i], a[i + 1], b[i + 1], b[i], { uv: k > 5 ? [a[i][0] / 3, a[i][2] / 3, b[i + 1][0] / 3, b[i + 1][2] / 3] : [i / n * 28, rows[k][1] / 3, (i + 1) / n * 28, rows[k + 1][1] / 3], sh: [rows[k][2], rows[k][2], rows[k + 1][2], rows[k + 1][2]].map((v) => v * 0.52) }); }
  const g = make(); const T = at(0, H - 0.08, 0); g.loft('steel', [[0, 1.7], [0.16, 1.62], [0.24, 1.2], [0.26, 0.5]].map(([y, q]) => Array.from({ length: 28 }, (_, i) => T(Math.cos(i / 28 * TAU) * q, y, Math.sin(i / 28 * TAU) * q))), { sh: 1.2, ends: '1' }); tubeOf(g, 'steel', T, Array.from({ length: 13 }, (_, i) => [Math.cos(i / 12 * Math.PI) * 0.55, 0.2 + Math.sin(i / 12 * Math.PI) * 0.62, 0]), 0.13, { n: 9, sh: 1.5 }); const L = lampsOf(0.4); L.push({ x: 2, y: 9, z: 1, i: 1.4, k: 0.01 }); const top = G.mesh(bake(g, L)); const body = G.mesh(m); S.items.push(body, top);
  const from = [x, sandY(x, d) + 0.06, -d, 0.069]; const to = [DRAIN.x, YD - H * 0.6, -DRAIN.d, 0]; const walls = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; walls.push({ x: x + Math.cos(a) * (R - 0.35), z: -d + Math.sin(a) * (R - 0.35), hw: 1.7, hd: 0.35, ry: Math.PI / 2 - a }); } S.walls.push(...walls, solid(x - 8, x + 8, -d - 8, -d + 8));
  // The chain: balls on a wire. It goes over the edge of the plug and along the sand to where she can get hold of it, and the rest of it's lying there. p: 0 to 1, how far it's been pulled.
  const b = make(); b.pad('steel', 0, 0, 0, 0.4, 0.4, 0.4, { r: 0.2, sh: 1.5 }); b.loft('steel', [[-0.31, 0.03], [-0.31, 0.045], [0.31, 0.045]].map(([z, q]) => Array.from({ length: 6 }, (_, i) => [Math.cos(i / 6 * TAU) * q, Math.sin(i / 6 * TAU) * q, z])), { sh: 0.9 }); const ball = G.mesh(bake(b, (() => { const l = lampsOf(0.32); l.push({ x: 0.6, y: 3, z: 0.4, i: 1.5, k: 0.08 }); return l; })())); const COUNT = 84; const links = Array.from({ length: COUNT }, () => ({ ...ball })); S.items.push(...links);
  const place = (p) => {
    const flat = st(0.55, 0.97, p); const cx = mix(from[0], to[0], p); const cz = mix(from[2], to[2], p); let cy = mix(sandY(cx, clamp(-cz, 0, FLAT)) + 0.06, YD + 0.16, st(0.3, 0.62, p)); cy = mix(cy, to[1], st(0.955, 1, p)); const tilt = mix(from[3], 0, flat); body.m = top.m = mat4.at(cx, cy, cz, 0, tilt); // It leans the way the beach does.
    const A = [cx, cy + H + 0.35, cz]; const [gx, gz] = [GRAB.x, -GRAB.d]; const u = Math.atan2(gx - cx, gz - cz); const E1 = [cx + Math.sin(u) * (R + 0.1), 0, cz + Math.cos(u) * (R + 0.1)]; const drop = Math.max(0, H - (cy < YD ? YD - cy : 0)); const path = [A, [E1[0], cy + H + 0.2, E1[2]], [E1[0] + Math.sin(u) * 0.45, Math.min(cy + H, 1e9) - drop + 0.2, E1[2] + Math.cos(u) * 0.45], [gx, null, gz], [gx - 2.6, null, gz - 3.4], [gx - 1.2, null, gz - 7.5], [gx - 5, null, gz - 10.5], [gx - 2.4, null, gz - 15], [gx - 6, null, gz - 18]]; for (const q of path) if (q[1] == null) q[1] = sandY(q[0], -q[2]) + 0.2;
    let k = 0; let s = 0; const seg = path.map((q, i) => (i ? Math.hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1], q[2] - path[i - 1][2]) : 0)); for (let i = 0; i < COUNT; i++) { const at0 = 0.7 + i * 0.62; while (k + 1 < path.length && s + seg[k + 1] < at0) { s += seg[k + 1]; k += 1; } if (k + 1 >= path.length) { links[i].on = false; continue; } links[i].on = true; const t = (at0 - s) / seg[k + 1]; const [p0, p1] = [path[k], path[k + 1]]; const [X, Z2] = [mix(p0[0], p1[0], t), mix(p0[2], p1[2], t)]; let y = mix(p0[1], p1[1], t); if (k > 1) y = Math.max(sandY(X, -Z2) + 0.17, k === 2 ? Math.min(y, sandY(X, -Z2) + 0.2) : y - 9); const inHole = Math.hypot(X - DRAIN.x, Z2 + DRAIN.d) < DRAIN.r + 0.9; if (inHole && k > 1) y = YD + 0.33; const L2 = Math.hypot(p1[0] - p0[0], p1[2] - p0[2]); links[i].m = mat4.at(X, y, Z2, Math.atan2(p1[0] - p0[0], p1[2] - p0[2]), -Math.atan2(p1[1] - p0[1], L2 || 1e-3) * (k < 2 ? 1 : 0)); }
  };
  place(0); S.pull = place;
}

// ───────────────────────── all of it ─────────────────────────
export function seaWidget(io, spec) {
  const seed = (spec.seed || 1) % 100003; const res = { way: null }; const say = (E, id, when, ...l) => { if (!when || E.d.said?.has(id)) return; (E.d.said ||= new Set()).add(id); E.W.say(...l); };
  const segs = {
    room(E) { const s = room(E.G); s.next = { in: ['hall', 'in'] }; s.step = (F) => { say(F, 'on', F.t > 1.4, 'Oh, come on.', 'It’s coming from upstairs.'); say(F, 'go', F.t > 14, 'I have to go up there and tell them.'); }; return s; },
    hall(E) { const s = hall(E.G, { len: 8.6, end: 'door', mouth: 'door', shoes: 'out', lit: [1], tubes: 1, doors: 1, hand: 0.2, seed: 60 + seed % 7 }); s.ports.in.door = { k: 0, open: false }; s.next = { in: ['room', 'in'], out: 'up1' }; const m = mesh(); wade(m, -1.6, -8.5); s.items.push(E.G.mesh(m)); const { live } = s; s.live = (F, dt, now) => { live?.(F, dt, now); run(F.t); }; return s; },
    up1(E) { const s = soaked(E.G, flight(E.G, { up: true, mouth: 'door', end: 'turn' }), { flat: 0.7, turned: true, sand: 0.3, seed: 3 }); s.next = { in: ['hall', 'out'], out: 'up2' }; s.step = (F) => say(F, 'bath', s.t > 1, 'Who runs a bath at three in the morning?'); return s; },
    up2(E) { const s = soaked(E.G, flight(E.G, { up: true, end: 'door' }), { flat: 0, turned: false, sand: 1, seed: 5 }); s.next = { in: ['up1', 'out'], out: 'beach' }; return s; },
    beach(E) {
      const s = beach(E.G, seed); s.next = { in: ['up2', 'out'] }; s.ports.in.door = { k: 0, open: false }; let job = null; let hint = 0; let done = 0; const top = [GRAB.x, -GRAB.d]; const lad = [DRAIN.x, -DRAIN.d + DRAIN.r + 1.5];
      s.fresh = ((f) => () => { f(); done = 0; s.pull?.(0); job = null; hint = 0; })(s.fresh);
      s.step = (F, dt) => {
        const { cam } = F; const d = -cam.z; say(F, 'who', d > 20 || s.t > 24, 'Hello? You’re flooding my room.'); say(F, 'on2', s.t > 70 && d < 30, 'It has to be going somewhere.');
        const over = Math.hypot(cam.x - DRAIN.x, cam.z + DRAIN.d) < DRAIN.r + 5; const roar = st(70, 6, Math.hypot(cam.x - DRAIN.x, cam.z + DRAIN.d) - DRAIN.r); F.d.roar = roar * (1 - done * 0.34 * (done > 2 ? 3 : 0.5)); if (over) { hint += dt; say(F, 'mine', hint > 2.5, 'That’s my room down there.'); say(F, 'how', hint > 15 && !done, 'I can pull that thing over it, or I can go down the ladder.'); }
        if (job) {
          job.t += dt; const k = clamp(job.t / job.secs, 0, 1);
          if (job.kind === 'pull') { const e = ease(k); s.pull(job.from + (job.to - job.from) * e); if (!F.calm) { cam.roll = 0.012 * Math.sin(k * Math.PI) * Math.sin(job.t * 9) * 0.5; } if (k >= 1) { cam.roll = 0; job = done > 2 ? { kind: 'in', t: 0, secs: 3.4 } : null; if (done > 2) { snd.play('thump', { v: 0.9, rate: 0.42 }); res.way = 'plug'; } else F.go(); } }
          else if (job.kind === 'in') { if (k >= 1) { job.t = -99; F.end(res, 1200); } }
          else if (job.kind === 'down') { const e = k * k * (3 - 2 * k); cam.x = mix(job.x, DRAIN.x, st(0, 0.12, k)); const zz = mix(job.z, -DRAIN.d + DRAIN.r - 0.5, st(0, 0.16, k)); cam.z = mix(zz, -DRAIN.d - 0.6, st(0.14, 1, e)); F.d.low = -((DRAIN.deep + 0.6) * st(0.12, 1, e)); cam.yaw = job.yaw + Math.atan2(Math.sin(0 - job.yaw), Math.cos(0 - job.yaw)) * st(0, 0.2, k); cam.pitch = mix(job.pitch, -0.95, st(0.05, 0.45, k)); if (k >= 0.93 && !job.end) { job.end = true; F.end(res, 1300); } }
          return;
        }
        const nearChain = done < 3 && dist(cam, ...top) < 2.6 && Math.abs(bearing(cam, ...top)) < 1.3; const nearLad = dist(cam, ...lad) < 1.9 && Math.abs(bearing(cam, lad[0], lad[1] - 1.5)) < 1.1;
        if (nearChain) F.offer('PULL THE CHAIN', () => { done += 1; F.offer(null); F.stop(); snd.play('chain', { v: 0.75 }); snd.play('scrape', { v: 0.6, rate: 0.45 }); job = { kind: 'pull', t: 0, secs: 3.1, from: [0, 0.3, 0.63][done - 1], to: [0.3, 0.63, 1][done - 1] }; });
        else if (nearLad && !done) F.offer('GO DOWN THE LADDER', () => { F.offer(null); F.stop(); res.way = 'ladder'; job = { kind: 'down', t: 0, secs: F.calm ? 3.2 : 6.5, x: cam.x, z: cam.z, yaw: cam.yaw, pitch: cam.pitch }; }); else F.offer(null);
      };
      s.leave = (F) => F.offer(null); const g = s.ground; s.ground = (x, z) => (E.d.low != null && job?.kind === 'down' ? YD + E.d.low : g(x, z)); return s;
    },
  };
  return maze(io, spec, {
    label: 'Her room at night. It’s raining on her bed.', start: spec.start || 'room', segs, all: ['hall', 'up1', 'up2', 'beach'].filter((id) => id !== spec.start), speed: 1.75, barefoot: true, from: spec.start ? { x: 0, z: -0.9 } : { x: 0.1, z: 0.55, yaw: 0.72, pitch: -0.12 },
    begin(E) { drone.set(null, 2); snd.ready('sand', 'chain', 'scrape', 'thump', 'floor', 'tile', 'handle', 'open'); const l = {}; for (const n of ['rain', 'runoff', 'surf', 'drain']) l[n] = snd.loop(n, { v: 0 }); E.d.l = l; E.d.v = { rain: 0.5, runoff: 0, surf: 0, drain: 0 }; E.V.onEnd(() => { for (const n in l) l[n].stop(0.6); }); },
    step(E, dt) { const id = E.cur.id; const r = E.d.roar || 0; const to = { rain: { room: 0.55, hall: 0.14 }[id] || 0, runoff: { hall: 0.2, up1: 0.42, up2: 0.46 }[id] || 0, surf: { up2: 0.1, beach: 0.34 * (1 - 0.6 * r) }[id] || 0, drain: id === 'beach' ? 0.5 * r : 0 }; for (const n in to) { E.d.v[n] += (to[n] - E.d.v[n]) * Math.min(1, dt * 1.3); E.d.l[n].set({ v: E.d.v[n] }); } if (E.t > 460) E.end(res, 1200); },
  });
}

// ───────────────────────── in words ─────────────────────────
const LEFT = { door: 'There’s a door lying on its back in the sand, and it’s got its frame on. You knock on it, and then you feel stupid.', lockers: 'You go past a row of lockers that’s sunk in up to the second hinge.', tub: 'There’s a bathtub, and it’s full of sand.', desk: 'Your desk’s down here. The lamp’s still on it.' };
export function seaText(io, spec = {}) {
  const seed = (spec.seed || 1) % 100003; const r = dicer(seed + 31); const l = shuffled(['door', 'lockers', 'tub', 'desk'], r); const res = { way: null };
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); const box = h('div'); root.append(box); drone.cut(); let name = null;
    const show = (place, t, whisper, ...bs) => { if (place !== name) { name = place; clear(box); box.append(win(place, [say, acts])); } clear(say); clear(acts); say.append(...[].concat(t).map((q) => h('p', q)), ...(whisper ? [flatWhisper(whisper)] : [])); acts.append(...bs.map(([b, f]) => btn(b, f, { cls: 'pixel' }))); }; const end = () => { clear(io.stage); resolve(res); };
    let pulls = 0; const drain = () => show('UPSTAIRS', ['The water’s all going down a drain. It’s as wide as a gym, and there’s a rubber plug that fits it lying next to it on the sand.', 'You can see your bed at the bottom.'], pulls ? null : 'That’s my room down there.', ['PULL THE CHAIN', () => { pulls += 1; snd.play('chain', { v: 0.7 }); if (pulls < 3) show('UPSTAIRS', pulls === 1 ? 'The plug moves a few meters, and it leaves a groove in the sand behind it.' : 'It’s halfway over the hole now, and your hands hurt.', null, ['PULL THE CHAIN', () => { pulls += 1; if (pulls < 3) show('UPSTAIRS', 'It’s halfway over the hole now, and your hands hurt.', null, ['PULL THE CHAIN', shut]); else shut(); }]); else shut(); }], ['GO DOWN THE LADDER', () => { res.way = 'ladder'; show('UPSTAIRS', 'The ladder’s cold, and there’s water running down your sleeves. You go down until you’re over your bed, and then you let go.', null, ['LET GO', end]); }]); const shut = () => { res.way = 'plug'; snd.play('thump', { v: 0.8, rate: 0.42 }); show('UPSTAIRS', 'It drops in, and you feel it in your feet. You can’t hear any water now.', null, ['GO BACK DOWN', end]); };
    const walk = (i) => (i > 1 ? show('UPSTAIRS', 'The ceiling’s so high now that the lamps don’t reach the ground very well. The water’s still in front of you, and it’s still going out.', null, ['KEEP GOING', drain]) : show('UPSTAIRS', LEFT[l[i]], i ? null : 'Hello? You’re flooding my room.', ['KEEP GOING', () => walk(i + 1)]));
    show('YOUR ROOM', 'It’s raining on your bed. It isn’t raining anywhere else in the room, and the washbowl that you put under it is full already.', 'It’s coming from upstairs.', ['GO UPSTAIRS', () => show('THE STAIRS', 'The water’s coming down the steps, and it’s got sand in it.', 'Who runs a bath at three in the morning?', ['GO UP', () => show('UPSTAIRS', ['It’s a beach. It’s got a ceiling, and there are rows of strip lights over the water as far as you can see.', 'The tide’s going out. Whenever you look away from it, it’s further off.'], null, ['WALK AFTER IT', () => walk(0)])])]);
  });
}
