// The pieces that maze.js joins together: a corridor of any length that turns, splits in two, or stops at a door, and
// a few rooms that have no business being on the end of one.
//
//   hall(G, o)       o: { len, end: 'wall' | 'left' | 'right' | 't' | 'door' | 'open', mouth: 'open' | 'door', scale, from }
//                       and what's in it: doors, open, shoes, lit, bulb, phone, snow, people, burnt, board ·
//                       over: everything but the two ends of it is upside down · fine: how long the pieces of the
//                       rails are, so that they bend with the rest of it (gl.js twist) · roof: false, and it's open to the sky ·
//                       din, dout: 'door' | 'slide', what kind of door there is at each end
//   changing(G)      the changing room, with a rail of hangers         own(G, look)   her own room, from the window
//   steppe(G)        outside, with the frame of a door on both ends
import { mat4 } from './gl.js';
import { mesh, person, shoes, dorm, seeded, tree, doorway, dormDoor } from './places.js';
import { coat, bag, at as spot } from './models.js';
import { payphone, callLamp, lever, keyplate } from './fixtures.js';
import { skin, block, turned, tubeOf } from './shape.js';
import { trim, RAIL, SKIRT, hingeAt, doorFace, liningAt, slideAt, rails, tubeLight, battenAt, pipeAt, hangerAt, bulbAt, hoodAt, corkAt, sheetAt, pailAt, benchAt, hangerWood, lockerAt, barredAt } from './fittings.js';
import { join } from './maze.js';

export const DW = 0.92; export const DH = 2.04;
export { doorway, dormDoor };
// What's inside a doorway: the thickness of the wall that she's going through.
export const lining = (m, w = DW, h = DH, { z0 = -0.075, z1 = 0.012 } = {}) => liningAt(m, w, h, z0, z1);
// The leaf of a door, for the port it's in. `at` is the port the way she goes through it. It's got a handle on both sides that turns (it.hand),
// unless the port says `slide`: then it's the kind that a classroom has, and it goes into the wall.
const PIN = [0.845, 1.0];
export function leaf(G, port, at, { k = 1, mat = 'door' } = {}) {
  const m = mesh(); let hand = null; if (port.slide) slider(m); else {
    if (mat === 'door') for (const s of [0, 1]) doorFace(m, spot(0.46, 0.005, s ? -0.0175 : 0.0175, s * Math.PI), 0.92, 2.03); else m.box(mat, 0.46, 1.02, 0, 0.92, 2.03, 0.035, { faces: 'ns', sh: 1.05 }); m.box('wood', 0.46, 1.02, 0, 0.92, 2.03, 0.035, { faces: 'ewtb', sh: 1.4 }); keyplate(m, spot(PIN[0], PIN[1], 0));
    // The lock, on the edge of it: a plate with two screws, and the latch, that's slanted on one side.
    m.box('chrome', 0.9205, 1.0, 0, 0.002, 0.16, 0.022, { sh: 1, faces: 'ensbt' }); for (const y of [0.928, 1.072]) m.box('black', 0.9217, y, 0, 0.0006, 0.0015, 0.007, { faces: 'e' }); { const [x0, x1, y0, y1, z] = [0.921, 0.9315, 0.99, 1.012, 0.007]; m.quad('chrome', [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], { sh: 1.4 }); m.quad('chrome', [x1, y0, z], [x0, y0, -z], [x0, y1, -z], [x1, y1, z], { sh: 1.7 }); for (const y of [y0, y1]) m.tri('chrome', [x0, y, z], [x1, y, z], [x0, y, -z], [0, 0], [0.01, 0], [0, 0.01], 1.2); }
    for (const y of [0.25, 1.78]) hingeAt(m, spot(0.002, y, 0.02)); const q = mesh(); lever(q, spot(0, 0, 0)); hand = G.mesh(q);
  }
  const it = G.mesh(m); it.leaf = port; it.hand = hand; const pin = port.slide ? null : mat4.at(PIN[0], PIN[1], 0);
  it.where = port.slide ? (o) => { const q = join(at, { x: (-0.46 - o * 0.885) * k, z: -0.03 * k, ry: 0 }); return mat4.at(q.x, at.y || 0, q.z, q.ry, 0, 0, k); } : (o) => { const q = join(at, { x: -0.46 * k, z: -0.03 * k, ry: o * 1.62 }); return mat4.at(q.x, at.y || 0, q.z, q.ry, 0, 0, k); };
  // o: how far open. turn: how far down the handle is, 0 to 1.
  it.place = (o, turn = 0) => { const w = it.where(o); it.m = w; if (hand) hand.m = mat4.mul(mat4.mul(w, pin), mat4.at(0, 0, 0, 0, 0, turn * 0.68)); }; it.place(0); return it;
}
// A sliding one: a frame, boards up to her waist, frozen glass over that, and a hollow to put your fingers in.
export const slider = (m) => slideAt(m, spot(0, 0, 0));
// Everything about one of them, bigger.
function scaled(s, k) {
  if (k === 1) return s; const S = mat4.at(0, 0, 0, 0, 0, 0, k); s.scale = k; for (const it of s.items) { if (it.where) { const { where } = it; it.where = (o) => mat4.mul(S, where(o)); it.place(0); } else it.m = it.m ? mat4.mul(S, it.m) : S; }
  for (const p of Object.values(s.ports)) for (const n of ['x', 'z', 'w', 'h']) p[n] *= k; for (const w of s.walls) for (const n of ['x', 'z', 'hw', 'hd']) w[n] *= k; for (const l of s.lights) { for (const n of ['x', 'y', 'z']) l[n] *= k; l.i *= k ** 1.25; l.k = (l.k || 0.35) / k; } for (const n in s.at) for (const q of ['x', 'y', 'z']) if (s.at[n][q] != null) s.at[n][q] *= k;
  return s;
}

// A long wall in pieces, so that it can bend (gl.js twist). Along a → b, or along a → d.
function sliced(m, mat, a, b, c, d, { sh = 1 } = {}, n = 1, across = false) {
  const k = m.scale[mat] || 1; const L = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t); const w = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / k; const l = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]) / k;
  for (let i = 0; i < n; i++) { const [p, q] = [i / n, (i + 1) / n]; if (across) m.quad(mat, L(a, d, p), L(b, c, p), L(b, c, q), L(a, d, q), { sh, uv: [0, l * p, w, l * q] }); else m.quad(mat, L(a, b, p), L(a, b, q), L(d, c, q), L(d, c, p), { sh, uv: [w * p, 0, w * q, l] }); }
}
// The same rail and the same board at the bottom, on a wall that's straight across.
export const railing = (m, z, W) => { trim(m, 'wood', [W, z], [-W, z], RAIL, { sh: 1.5 }); trim(m, 'wood', [W, z], [-W, z], SKIRT, { sh: 0.72 }); };
const INDOORS = { amb: 0.02, fogK: 0.035, fogC: 0.03, fogS: 0.03, snow: 0 };
export function hall(G, { len = 10, end = 'wall', mouth = 'open', mouthK = 1, scale = 1, from = 0, doors = 1, open = false, shoes: out = null, lit = [1], phone = null, snow = null, people = [], burnt = false, board = false, locked = false, hand = 0, secs = 0.8, reach = 1.4, seed = 1, env = {}, things = true, over = false, bulb = false, hinge = 0, tubes = null, fine = 0, din = 'door', dout = 'door', roof = true, flip = false } = {}) {
  const m = mesh(); const b = over ? mesh() : m; const [H, W, N] = [2.5, 1.05, -len]; const r = seeded(214 + seed * 31); const items = []; const at = {};
  const mat = burnt ? { wall: 'burnt', floor: 'floor', dado: 'burnt' } : { wall: 'plaster', floor: 'lino', dado: 'wood' }; const L = end === 'left' || end === 't'; const R = end === 'right' || end === 't'; const corner = N + 2 * W;
  // The floor, the ceiling, and a wall with the wood going halfway up it.
  const bits = fine ? Math.ceil(len / fine) : 1; sliced(b, mat.floor, [-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N], {}, bits, true); if (roof) sliced(b, 'plaster', [-W, H, N], [W, H, N], [W, H, 0], [-W, H, 0], { sh: 0.75 }, bits, true);
  const wall = (a, c, o = m) => { const D = 0.95; const n = fine && a[1] !== c[1] ? bits : 1; sliced(o, mat.dado, [a[0], 0, a[1]], [c[0], 0, c[1]], [c[0], D, c[1]], [a[0], D, a[1]], { sh: [0.7, 0.7, 1, 1] }, n); sliced(o, mat.wall, [a[0], D, a[1]], [c[0], D, c[1]], [c[0], H, c[1]], [a[0], H, a[1]], { sh: [1, 1, 0.8, 0.8] }, n); };
  const across = (z, w, h) => { if (!w) { wall([-W, z], [W, z]); return; } wall([-W, z], [-w / 2, z]); wall([w / 2, z], [W, z]); m.quad(mat.wall, [-w / 2, h, z], [w / 2, h, z], [w / 2, H, z], [-w / 2, H, z], { sh: [1, 1, 0.8, 0.8] }); };
  const ends = { '-1': L ? corner : N, 1: R ? corner : N }; for (const s of [-1, 1]) wall([s * W, 0], [s * W, ends[s]], b); const walls = [-1, 1].map((s) => ({ x: s * (W + 0.1), z: ends[s] / 2, hw: 0.1, hd: -ends[s] / 2, ry: 0 }));
  const ports = {}; const [w1, h1] = [DW, DH];
  if (mouth === 'door') { const [w, h] = [w1 * mouthK, h1 * mouthK]; across(-0.06, w, h); doorway(m, 0, -0.06, Math.PI, { w, h }); lining(m, w, h); ports.in = { x: 0, z: 0, ry: Math.PI, w, h, slide: din === 'slide' }; const it = leaf(G, ports.in, { x: 0, z: 0, ry: hinge }, { k: mouthK }); items.push(it); for (const s of [-1, 1]) walls.push({ x: s * (w / 2 + W) / 2 + s * 0.02, z: -0.03, hw: (W - w / 2) / 2, hd: 0.03, ry: 0 }); } else ports.in = { x: 0, z: 0, ry: Math.PI, w: 2 * W, h: H };
  if (end === 'door') { across(N, w1, h1); doorway(m, 0, N, 0, { w: w1, h: h1 }); ports.out = { x: 0, z: N, ry: 0, w: w1, h: h1, slide: dout === 'slide', door: { k: 0, open: false, locked, secs, slide: dout === 'slide', reach: reach * Math.max(1, scale * 0.8) } }; items.push(leaf(G, ports.out, { x: 0, z: N, ry: 0 })); for (const s of [-1, 1]) walls.push({ x: s * (w1 / 2 + W) / 2 + s * 0.02, z: N - 0.03, hw: (W - w1 / 2) / 2, hd: 0.03, ry: 0 }); } else if (end === 'open') ports.out = { x: 0, z: N, ry: 0, w: 2 * W, h: H }; else { across(N); walls.push({ x: 0, z: N - 0.1, hw: W + 0.1, hd: 0.1, ry: 0 }); if (end === 'shut') dormDoor(m, 0, N, 0, { w: 0.92 }); }
  if (L) ports.left = { x: -W, z: N + W, ry: Math.PI / 2, w: 2 * W, h: H }; if (R) ports.right = { x: W, z: N + W, ry: -Math.PI / 2, w: 2 * W, h: H };
  // Other people's doors, and what's outside them.
  // flip: every one of the doors can be open or shut (at.doors), and the shoes can be turned around (at.shoes).
  const spots = []; const gaps = { '-1': [], 1: [] }; at.doors = []; at.shoes = []; let two = null; const one = (s, z) => { two ||= [0, 1].map((k) => { const q = mesh(); dormDoor(q, 0, 0, 0, { open: k }); return G.mesh(q); }); const M4 = mat4.at(s * W, 0, z, -s * Math.PI / 2); const pair = two.map((t, k) => ({ ...t, m: M4, on: !!k === !!open })); items.push(...pair); at.doors.push({ x: s * W, z, set(k) { pair[0].on = !k; pair[1].on = !!k; } }); }; if (doors && !burnt) for (const s of [-1, 1]) for (let z = (s < 0 ? -1.75 : -3.1) - from; z - 0.6 > ends[s]; z -= 3.5) { if (phone && s > 0 && Math.abs(z - phone.z) < 0.95) continue; gaps[s].push(z); if (flip) one(s, z); else dormDoor(b, s * W, z, -s * Math.PI / 2, { open: open ? 1 : 0 }); spots.push([s * (W - 0.18), z]); if (out === 'out' || out === 'in') { if (r() < 0.74 && z - s * 0.7 < -0.4) { const [x, zz, ry, sh] = [s * (W - 0.24), z - s * 0.68, -s * Math.PI / 2 + (out === 'in' ? Math.PI : 0), 0.4 + r() * 0.4]; if (flip) { const q = mesh(); shoes(q, 0, 0, 0, sh); const it = G.mesh(q); items.push(it); at.shoes.push({ x, z: zz, set(k) { it.m = mat4.at(x, 0, zz, ry + (k ? Math.PI : 0)); }, to(...p) { it.m = mat4.at(...p); }, gone(v) { it.on = !v; } }); } else shoes(b, x, zz, ry, sh); } } }
  if (!burnt) for (const s of [-1, 1]) { let a = 0; for (const g of [...gaps[s], null]) { const e = g == null ? ends[s] : g + 0.53; const cuts = fine ? Math.max(1, Math.ceil((a - e) / fine)) : 1; if (a - e > 0.02) rails(b, s, W, a, e, { n: cuts }); if (g != null) a = g - 0.53; } if (end !== 'door' && end !== 'shut' && end !== 'open') railing(m, N, W); }
  if (out === 'line') for (let i = 0; i * 1.12 < len - 2; i++) shoes(m, 0.02 + Math.sin(i * 3.1) * 0.05, -1.4 - i * 1.12, Math.PI + Math.sin(i * 5) * 0.06, 0.45 + (i % 3) * 0.12);
  // The tubes: lit has a 1 for each one that's on. light.set(v) turns one on and off, and so does how bright it is.
  const burning = (y, z) => { const [on, off] = [0, 1].map((i) => { const q = mesh(); tubeLight(q, spot(0, y - 0.075, z), !i); return G.mesh(q, { on: !i }); }); items.push(on, off); return (v) => { on.on = v; off.on = !v; }; };
  const lights = []; const nt = tubes ?? Math.max(1, Math.round(len / 5.2)); if (bulb) { bulbAt(m, spot(0, H, N / 2)); lights.push({ x: 0, y: H - 0.3, z: N / 2, i: 0.9, k: 0.5 }); } for (let i = 0; i < nt && !bulb; i++) { const z = N * (i + 0.5) / nt; const on = lit === true || !!lit[i % (lit.length || 1)]; if (burnt) break; battenAt(b, spot(0, H - 0.075, z)); if (!on || over || fine) tubeLight(b, spot(0, H - 0.075, z), on); if (on) lights.push({ x: 0, y: H - 0.25, z, i: 1.4, tube: true, set: over || fine ? null : burning(H, z) }); }
  if (things && !burnt) { for (let z = -2.4; z > ends[1] + 0.4; z -= 5) hangerAt(b, spot(0, H - 0.17, z)); pipeAt(b, spot(W - 0.09, H - 0.105, 0), -ends[1]); }
  if (board) { const z = board; corkAt(m, spot(-W, 1.55, z, Math.PI / 2), 1.1, 0.75); for (let i = 0; i < 7; i++) sheetAt(m, spot(-W + 0.0145, 1.4 + (i % 3) * 0.16, z - 0.4 + i * 0.13, Math.PI / 2, 0, (r() - 0.5) * 0.2), 0.12, 0.165, { kind: i, sh: 0.8 + 0.06 * (i % 4) }); pailAt(m, spot(-W + 0.26, 0, z - 1.0, 0.8)); }
  if (phone) { const [a, b] = [mesh(), mesh()]; payphone(a, W, phone.z, -Math.PI / 2, { off: false }); payphone(b, W, phone.z, -Math.PI / 2, { off: true }); const [on, off] = [G.mesh(a, { on: !phone.off }), G.mesh(b, { on: !!phone.off })]; items.push(on, off); at.phone = { x: W - 0.08, z: phone.z }; at.lift = { }; at.lift.up = () => { on.on = false; off.on = true; }; const g = mesh(); callLamp(g, W, phone.z, -Math.PI / 2); const lamp = G.mesh(g); items.push(lamp); const light = { x: W - 0.36, y: 1.66, z: phone.z, i: 0.95, k: 1.1, far: 11 }; lights.push(light); at.lamp = { on(v) { lamp.on = v; light.i = light.i0 = v ? 0.95 : 0; } }; }
  if (snow != null) { const a = -snow; if (a - N > 0.5) { m.quad('snow', [-W, 0.012, a], [W, 0.012, a], [W, 0.012, N], [-W, 0.012, N]); for (const s of [-1, 1]) if (a - ends[s] > 1) m.drift('snow', s * W, (ends[s] + a) / 2, a - ends[s], burnt ? 1 : 0.7, burnt ? 0.34 : 0.17, { ry: -s * Math.PI / 2 }); if (end === 'wall' && burnt) m.drift('snow', 0, N + 0.06, 1.9, 1.2, 0.28); } }
  // The door that there's a bar across. It isn't anybody's room.
  if (burnt) barredAt(m, spot(0, 0, N));
  // Turned over, about the middle of it. The ends stay the way they are, or she couldn't get in.
  if (over) { items.push(G.mesh(b, { m: mat4.mul(mat4.at(0, H, 0), mat4.at(0, 0, 0, 0, 0, Math.PI)) })); for (const l of lights) { l.y = H - l.y; l.x = -l.x; } }
  items.push(G.mesh(m)); for (const q of at.shoes) q.set(false); const who = people.map((p) => { const [x, z] = p === 'far' ? [0.05, N + 1.1] : p; return { x, z, it: person(G, { w: 0.6, h: 1.78 }) }; });
  return scaled({ items, walls, ports, lights, people: who, spots, at, len, sound: snow != null ? (x, z) => (z < -snow * scale ? 'snow' : 'floor') : 'floor', hand, env: { ...INDOORS, ...(burnt ? { snow: 260 } : {}), ...env } }, scale);
}

// Where they get dressed: lockers down both sides, two benches, and a rail with a hanger for each of them.
export function changing(G) {
  const m = mesh(); const items = []; const [W, H, N] = [2.3, 2.5, -6.4]; const ports = { in: { x: 0, z: 0, ry: Math.PI, w: DW, h: DH } };
  m.quad('lino', [-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N]); m.quad('plaster', [-W, H, N], [W, H, N], [W, H, 0], [-W, H, 0], { sh: 0.75 }); const wall = (a, b, y = 0) => m.quad('plaster', [a[0], y, a[1]], [b[0], y, b[1]], [b[0], H, b[1]], [a[0], H, a[1]], { sh: [0.85, 0.85, 0.9, 0.9] });
  for (const s of [-1, 1]) { wall([s * W, 0], [s * W, N]); wall([s * DW / 2, -0.06], [s * W, -0.06]); } wall([-DW / 2, -0.06], [DW / 2, -0.06], DH); wall([-W, N], [W, N]); doorway(m, 0, -0.06, Math.PI, { w: DW, h: DH }); lining(m); items.push(leaf(G, ports.in, { x: 0, z: 0, ry: 0 })); dormDoor(m, 0, N, 0, { w: DW, handle: false });
  // The other door's locked, and the handle's all that moves.
  { const q = mesh(); lever(q, spot(0, 0, 0), { back: false }); const it = G.mesh(q); const [x, y, z] = spot(0, 0, N, 0)(DW / 2 - 0.085, 1.0, 0.0215); it.leaf = ports.far = { x: 0, z: N, ry: 0, w: DW, h: DH, door: { k: 0, open: false, locked: true } }; it.place = (o, turn = 0) => { it.m = mat4.mul(mat4.at(x, y, z), mat4.at(0, 0, 0, 0, 0, turn * 0.68)); }; it.place(0); items.push(it); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) lockerAt(m, spot(s * W, 0, -0.7 - i * 0.6, -s * Math.PI / 2), { w: 0.592, h: 1.9, d: 0.47, sh: 1.1 + 0.08 * (i % 3), kind: i * 2 + (s > 0 ? 1 : 0), lean: true });
  for (const s of [-1, 1]) benchAt(m, spot(s * 1.12, 0, -3.1), 4, 0.34, 0.4525, [1.7, 0, -1.7]);
  // The rail goes down the middle, above her head, and the hangers are all at this end of it.
  turned(m, 'chrome', spot(0.13, 1.8, 0), [[N + 0.1, 0.016], [-0.6, 0.016]], { axis: 'z', seg: 9, sh: 1.1, caps: '01' }); for (const z of [-0.6, -3.2, N + 0.4]) { turned(m, 'chrome', spot(0.13, 1.8, z), [[0.012, 0.0095], [H - 1.808, 0.0095], [H - 1.808, 0.034], [H - 1.8005, 0.036]], { seg: 9, sh: 1 }); turned(m, 'chrome', spot(0.13, 1.8, z), [[-0.018, 0.0165], [-0.018, 0.0205], [0.018, 0.0205], [0.018, 0.0165]], { axis: 'z', seg: 9, sh: 1.2 }); }
  const wood = mesh(); hangerWood(wood, spot(0, 0, 0)); const hanger = G.mesh(wood);
  const row = []; for (let i = 0; i < 17; i++) { const it = { ...hanger }; it.m = mat4.at(0.13, 1.805, -1.55 - i * 0.062, Math.sin(i * 7.3) * 0.12, 0, Math.sin(i * 3.1) * 0.02); items.push(it); row.push(it); } const one = { ...hanger }; one.m = mat4.at(0.13, 1.805, -1.55 - 17 * 0.062); items.push(one);
  coat(m, -W + 0.53, 1.6, -4.3, Math.PI / 2, { sh: 0.5, k: 0.9 }); bag(m, 1.15, 0.8, -2.2, 0.4); shoes(m, -1.12, -2.1, Math.PI / 2, 0.6);
  items.push(G.mesh(m)); const walls = [{ x: -W - 0.1, z: N / 2, hw: 0.1, hd: -N / 2, ry: 0 }, { x: W + 0.1, z: N / 2, hw: 0.1, hd: -N / 2, ry: 0 }, { x: 0, z: N - 0.08, hw: W, hd: 0.1, ry: 0 }, ...[-1, 1].flatMap((s) => [{ x: s * (DW / 2 + W) / 2 + s * 0.02, z: -0.03, hw: (W - DW / 2) / 2, hd: 0.05, ry: 0 }, { x: s * (W - 0.26), z: -3.1, hw: 0.28, hd: 2.8, ry: 0 }, { x: s * 1.12, z: -3.1, hw: 0.18, hd: 2.02, ry: 0 }])];
  return { items, walls, ports, lights: [{ x: 0.7, y: 2.2, z: -1.5, i: 1.4 }, { x: -0.7, y: 2.2, z: -4.7, i: 1.5 }], people: [], hanger: one, rail: { x: 0.13, y: 1.805 }, end: { x: 0, z: N }, env: { ...INDOORS, amb: 0.03 } };
}

// Room 214 with its door on the right wall, and another one where the window's supposed to be. That's how she gets in.
export function own(G, look) {
  const P = dorm(G, { gap: false, clock: true, tv: false, bowl: 'ring', holes: { n: [-DW / 2, DW / 2, DH], s: [-DW / 2, DW / 2, DH] }, ...look }); const [Z0, Z1] = [-2.7, 2.5]; const T = mat4.at(0, 0, Z0, Math.PI); for (const it of P.items) it.m = it.m ? mat4.mul(T, it.m) : T;
  const at = (x, z) => [-x, Z0 - z]; const walls = P.walls.map((w) => { const [x, z] = at(w.x, w.z); return { ...w, x, z, ry: w.ry + Math.PI }; }); const L = Z1 - Z0; const N = -L;
  const ports = { in: { x: 0, z: 0, ry: Math.PI, w: DW, h: DH }, out: { x: 0, z: N, ry: 0, w: DW, h: DH, door: { k: 0, open: false } } }; const items = [...P.items, leaf(G, ports.in, { x: 0, z: 0, ry: 0 }), leaf(G, ports.out, { x: 0, z: N, ry: 0 })];
  for (const s of [-1, 1]) walls.push({ x: s * 2.25, z: N / 2, hw: 0.12, hd: L / 2, ry: 0 }, { x: s * (DW / 2 + 2.15) / 2 + s * 0.02, z: 0.03, hw: (2.15 - DW / 2) / 2, hd: 0.08, ry: 0 }, { x: s * (DW / 2 + 2.15) / 2 + s * 0.02, z: N - 0.03, hw: (2.15 - DW / 2) / 2, hd: 0.08, ry: 0 });
  P.clock?.set(3, 10); return { items, walls, ports, people: [], lights: P.lights.map((l) => { const [x, z] = at(l.x, l.z); return { ...l, x, z }; }), env: { ...P.env }, sound: 'bare' };
}

// A blade of grass that's bent over, h long. It's dead, and it's flat.
function blade(m, x, z, h, rz, rx) { const [dx, dz] = [-Math.sin(rz), Math.sin(rx)]; const k = (t) => [x + dx * h * t * (0.6 + 0.8 * t), 0.12 - h / 2 + h * t * (1 - 0.18 * t), z + dz * h * t * (0.6 + 0.8 * t)]; const a = x * 9 + z * 5; const [c, s] = [Math.cos(a) * 0.0055, Math.sin(a) * 0.0055]; const w = (p, q) => [p[0] + c * q, p[1], p[2] + s * q]; const [p, q, e] = [k(0), k(0.55), k(1)]; m.quad('straw', w(p, -1), w(p, 1), w(q, 0.8), w(q, -0.8), { sh: [0.35, 0.35, 0.62, 0.62] }); m.tri('straw', w(q, -0.8), w(q, 0.8), e, [0, 0], [0.01, 0], [0, 0.1], 0.72); }
// What's left of a fence: a post with its top cut off at an angle, two staples where the wire was, and snow on it.
function fencePost(m, P, i) { block(m, 'wood', (a, b, c) => P(a, b + (b > 0.5 ? a * 0.35 : 0), c), 0.105, 1.12, 0.105, { b: -0.01, r: 0.012, sh: 0.85, foot: 0.6, worn: 1, seed: i + 3, along: 'y', skip: 'b' }); for (const y of [0.32, 0]) tubeOf(m, 'iron', P, [[-0.012, y + 0.01, 0.05], [-0.012, y + 0.01, 0.06], [0.012, y - 0.008, 0.06], [0.012, y - 0.008, 0.05]], 0.0025, { sh: 2.4, n: 4 }); skin(m, 'snow', P, (u, v) => { const t = u * Math.PI * 2; const q = 0.062 * Math.sqrt(1 - v * v) * (1 + 0.12 * Math.sin(t * 2 + i)); return [q * Math.cos(t) - 0.006, 0.543 + 0.35 * q * Math.cos(t) + 0.055 * v, q * Math.sin(t)]; }, 9, 3, { round: true, sh: 0.95 }); }

// Outside. There's a door standing up in the snow behind her, and another one a long way off with a light over it.
export const FRAME = { x: 5.5, z: -25, ry: 0.42 };
export function steppe(G, { far = FRAME, only = false, k = 1 } = {}) {
  const m = mesh(); const items = []; const r = seeded(94); const y0 = (x, z) => 0.05 * Math.sin(x * 0.31) * Math.cos(z * 0.27) * Math.min(1, Math.hypot(x, z) / 6) * (only ? 1 : Math.min(1, Math.max(0, Math.hypot(x - far.x, z - far.z) - 3) / 12)); const S = 4; for (let i = -12; i < 12; i++) for (let j = -16; j < 8; j++) { const P = (a, b) => [a * S, y0(a * S, b * S) * 0.4 - 0.004, b * S]; m.quad('snow', P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), { off: 0.1 }); }
  const frameAt = (x, z, ry, q = 1) => { doorway(m, x, z, ry, { w: DW * q, h: DH * q }); doorway(m, x, z, ry + Math.PI, { w: DW * q, h: DH * q }); }; frameAt(0, -0.03, 0, k); lining(m, DW * k, DH * k, { z0: -0.07 * k, z1: 0.01 });
  for (let i = 0; i < 16; i++) { const a = r() * 6.28; const d = 6 + r() * 20; const [x, z] = [Math.cos(a) * d, -10 + Math.sin(a) * d]; if (Math.hypot(x, z) < 3 || (!only && Math.hypot(x - far.x, z - far.z) < 3)) continue; for (let j = 0; j < 7; j++) { const [u, v] = [(r() - 0.5) * 0.4, (r() - 0.5) * 0.4]; blade(m, x + u, z + v, 0.2 + r() * 0.25, (r() - 0.5) * 0.7, (r() - 0.5) * 0.7); } }
  for (let i = 0; i < 5; i++) { const x = -9 + i * 0.7; const z = -8 - i * 3.4; fencePost(m, spot(x, 0.55, z, 0.2 * Math.sin(i * 2), 0, (r() - 0.5) * 0.25), i); } tree(m, 13, 0, -14, 1.1, r); m.drift('snow', -3, -14, 7, 3, 0.5, { ry: 0.6 }); m.drift('snow', 9, -20, 6, 3, 0.45, { ry: -0.4 });
  const ports = { in: { x: 0, z: 0, ry: Math.PI, w: DW * k, h: DH * k } }; items.push(leaf(G, ports.in, { x: 0, z: 0, ry: 0 }, { k })); const lights = [{ x: 0, y: 1.6, z: -1.2, i: 0.7, k: 0.6, fill: true }]; const side = (p, o, n = 1) => [-1, 1].map((s) => { const q = join(p, { x: s * (DW * n / 2 + 0.08), z: 0, ry: 0 }); return { x: q.x, z: q.z, hw: 0.08, hd: o, ry: p.ry }; }); const walls = side({ x: 0, z: 0, ry: 0 }, 0.08, k);
  if (!only) { ports.out = { ...far, w: DW, h: DH, door: { k: 0, open: false, reach: 1.9, secs: 1.4 } }; frameAt(far.x, far.z, far.ry); items.push(leaf(G, ports.out, far)); walls.push(...side(far, 0.08)); const b = join(far, { x: 0, z: 0.35, ry: 0 }); hoodAt(m, spot(b.x, 2.42, b.z, far.ry), { r: 0.1, h: 0.07, back: 0.31 }); bulbAt(m, spot(b.x, 2.405, b.z), { l: 0, r: 0.04, rose: false }); lights.push({ x: b.x, y: 2.2, z: b.z, i: 4.6, k: 0.3, far: 40, hood: 0.1, air: 1.6 }); }
  items.push(G.mesh(m)); return { items, walls, ports, lights, people: [], sound: 'snow', hand: 0.55, bounds: [-20, 20, -40, 16], env: { amb: 0.075, fogK: 0.046, fogC: 0.165, fogS: 0.045, snow: 900, sky: true } };
}
