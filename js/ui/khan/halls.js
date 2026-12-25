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
import { mesh, person, dormDoor, doorway, shoes, bucket, dorm, seeded, tree } from './places.js';
import { coat, bag, at as spot } from './models.js';
import { payphone, callLamp, lever, keyplate } from './fixtures.js';
import { join } from './maze.js';

export const DW = 0.92; export const DH = 2.04;
// What's inside a doorway: the thickness of the wall that she's going through.
export function lining(m, w = DW, h = DH, { z0 = -0.075, z1 = 0.012 } = {}) { for (const s of [-1, 1]) m.box('wood', s * (w / 2 + 0.02), h / 2, (z0 + z1) / 2, 0.04, h, z1 - z0, { sh: 1.35, foot: 0.8, faces: 'nsew' }); m.box('wood', 0, h + 0.02, (z0 + z1) / 2, w + 0.08, 0.04, z1 - z0, { sh: 1.2, faces: 'nsb' }); m.box('dark', 0, 0.004, (z0 + z1) / 2, w, 0.008, z1 - z0, { sh: 4, faces: 't' }); }
// The leaf of a door, for the port it's in. `at` is the port the way she goes through it. It's got a handle on both sides that turns (it.hand),
// unless the port says `slide`: then it's the kind that a classroom has, and it goes into the wall.
const PIN = [0.845, 1.0];
export function leaf(G, port, at, { k = 1, mat = 'door' } = {}) {
  const m = mesh(); let hand = null; if (port.slide) slider(m); else {
    m.box(mat, 0.46, 1.02, 0, 0.92, 2.03, 0.035, { faces: 'ns', uv: mat === 'door' ? [0, 0, 1, 1] : null, sh: 1.05 }); m.box('wood', 0.46, 1.02, 0, 0.918, 2.028, 0.033, { faces: 'ewt', sh: 1.4 }); keyplate(m, spot(PIN[0], PIN[1], 0)); m.box('iron', 0.9195, 1.0, 0, 0.003, 0.16, 0.022, { sh: 2.6, faces: 'e' }); m.box('iron', 0.925, 1.0, 0, 0.012, 0.02, 0.014, { sh: 3.6 });
    for (const y of [0.25, 1.78]) m.tube('iron', 0.002, y, 0.02, 0.008, 0.1, { seg: 7, sh: 2.6 }); const q = mesh(); lever(q, spot(0, 0, 0)); hand = G.mesh(q);
  }
  const it = G.mesh(m); it.leaf = port; it.hand = hand; const pin = port.slide ? null : mat4.at(PIN[0], PIN[1], 0);
  it.where = port.slide ? (o) => { const q = join(at, { x: (-0.46 - o * 0.885) * k, z: -0.03 * k, ry: 0 }); return mat4.at(q.x, at.y || 0, q.z, q.ry, 0, 0, k); } : (o) => { const q = join(at, { x: -0.46 * k, z: -0.03 * k, ry: o * 1.62 }); return mat4.at(q.x, at.y || 0, q.z, q.ry, 0, 0, k); };
  // o: how far open. turn: how far down the handle is, 0 to 1.
  it.place = (o, turn = 0) => { const w = it.where(o); it.m = w; if (hand) hand.m = mat4.mul(mat4.mul(w, pin), mat4.at(0, 0, 0, 0, 0, turn * 0.68)); }; it.place(0); return it;
}
// A sliding one: a frame, boards up to her waist, frozen glass over that, and a hollow to put your fingers in.
export function slider(m) {
  const [w, h, t] = [0.92, 2.02, 0.034]; const b = (mat, x, y, ww, hh, d, sh, faces = 'nsewt') => m.box(mat, x, y, 0, ww, hh, d, { sh, faces }); for (const x of [0.04, w - 0.04]) b('wood', x, h / 2, 0.08, h, t, 1.7); for (const [y, hh] of [[0.07, 0.14], [0.95, 0.09], [h - 0.05, 0.1]]) b('wood', w / 2, y, w - 0.16, hh, t, 1.6, 'nstb');
  b('wood', w / 2, 0.52, w - 0.16, 0.78, 0.014, 1.15, 'ns'); b('frost', w / 2, 1.46, w - 0.16, 0.96, 0.008, 0.95, 'ns'); b('wood', w / 2, 1.46, 0.022, 0.94, 0.022, 1.7, 'nsew'); for (const x of [0.25, 0.45, 0.65]) b('dark', x, 0.52, 0.006, 0.78, 0.016, 2.5, 'ns');
  for (const s of [-1, 1]) { const P = (a, y, c) => [w - 0.04 + a, 1.0 + y, s * (t / 2 + c)]; m.loft('iron', [[0.0005, 1], [0.003, 0.97], [0.0025, 0.78]].map(([c, k]) => Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return P(Math.cos(a) * 0.019 * k, Math.sin(a) * 0.055 * k, c); })), { sh: 3 }); const q = 0.75; m.quad('black', P(-0.019 * q, -0.04, 0.001), P(0.019 * q, -0.04, 0.001), P(0.019 * q, 0.04, 0.001), P(-0.019 * q, 0.04, 0.001)); }
}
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
  if (!burnt) for (const s of [-1, 1]) { let a = 0; for (const g of [...gaps[s], null]) { const e = g == null ? ends[s] : g + 0.53; const cuts = fine ? Math.max(1, Math.ceil((a - e) / fine)) : 1; if (a - e > 0.02) for (let i = 0; i < cuts; i++) { const l = (a - e) / cuts; const z = a - (i + 0.5) * l; b.box('wood', s * (W - 0.02), 0.97, z, 0.05, 0.07, l, { sh: 1.5 }); b.box('wood', s * (W - 0.015), 0.06, z, 0.03, 0.12, l, { sh: 0.7 }); } if (g != null) a = g - 0.53; } if (end !== 'door' && end !== 'shut' && end !== 'open') { m.box('wood', 0, 0.97, N + 0.02, 2 * W, 0.07, 0.05, { sh: 1.5 }); m.box('wood', 0, 0.06, N + 0.015, 2 * W, 0.12, 0.03, { sh: 0.7 }); } }
  if (out === 'line') for (let i = 0; i * 1.12 < len - 2; i++) shoes(m, 0.02 + Math.sin(i * 3.1) * 0.05, -1.4 - i * 1.12, Math.PI + Math.sin(i * 5) * 0.06, 0.45 + (i % 3) * 0.12);
  // The tubes: lit has a 1 for each one that's on. light.set(v) turns one on and off, and so does how bright it is.
  const burning = (y, z) => { const [on, off] = ['glow', 'gray'].map((k, i) => { const q = mesh(); q.tube(k, 0, y - 0.075, z, 0.022, 1.16, { axis: 'z', seg: 6 }); return G.mesh(q, { on: !i }); }); items.push(on, off); return (v) => { on.on = v; off.on = !v; }; };
  const lights = []; const nt = tubes ?? Math.max(1, Math.round(len / 5.2)); if (bulb) { m.tube('iron', 0, H - 0.06, N / 2, 0.012, 0.12, { seg: 5, sh: 2 }); m.tube('glow', 0, H - 0.16, N / 2, 0.035, 0.08, { seg: 8 }); lights.push({ x: 0, y: H - 0.3, z: N / 2, i: 0.9, k: 0.5 }); } for (let i = 0; i < nt && !bulb; i++) { const z = N * (i + 0.5) / nt; const on = lit === true || !!lit[i % (lit.length || 1)]; if (burnt) break; b.box('iron', 0, H - 0.03, z, 0.2, 0.06, 1.3, { sh: 1.5, faces: 'nsewb' }); if (!on || over || fine) b.tube(on ? 'glow' : 'gray', 0, H - 0.075, z, 0.022, 1.16, { axis: 'z', seg: 6 }); if (on) lights.push({ x: 0, y: H - 0.25, z, i: 1.4, tube: true, set: over || fine ? null : burning(H, z) }); }
  if (things && !burnt) { for (let z = -2.4; z > ends[1] + 0.4; z -= 5) b.box('iron', 0, H - 0.17, z, 2.08, 0.05, 0.05, { sh: 1.1 }); b.tube('iron', W - 0.09, H - 0.105, ends[1] / 2, 0.035, -ends[1], { axis: 'z', seg: 6, sh: 1.4 }); }
  if (board) { const z = board; m.box('straw', -W + 0.02, 1.55, z, 1.1, 0.75, 0.03, { ry: Math.PI / 2, sh: 0.9 }); for (let i = 0; i < 7; i++) m.box('paper', -W + 0.038, 1.4 + (i % 3) * 0.16, z - 0.4 + i * 0.13, 0.12, 0.16, 0.004, { ry: Math.PI / 2, rz: (r() - 0.5) * 0.2, faces: 's', uv: [0, 0, 1, 1] }); bucket(m, -W + 0.26, 0, z - 1.0, 0.15, { ice: false }); }
  if (phone) { const [a, b] = [mesh(), mesh()]; payphone(a, W, phone.z, -Math.PI / 2, { off: false }); payphone(b, W, phone.z, -Math.PI / 2, { off: true }); const [on, off] = [G.mesh(a, { on: !phone.off }), G.mesh(b, { on: !!phone.off })]; items.push(on, off); at.phone = { x: W - 0.08, z: phone.z }; at.lift = { }; at.lift.up = () => { on.on = false; off.on = true; }; const g = mesh(); callLamp(g, W, phone.z, -Math.PI / 2); const lamp = G.mesh(g); items.push(lamp); const light = { x: W - 0.36, y: 1.66, z: phone.z, i: 0.95, k: 1.1, far: 11 }; lights.push(light); at.lamp = { on(v) { lamp.on = v; light.i = light.i0 = v ? 0.95 : 0; } }; }
  if (snow != null) { const a = -snow; if (a - N > 0.5) { m.quad('snow', [-W, 0.012, a], [W, 0.012, a], [W, 0.012, N], [-W, 0.012, N]); for (const s of [-1, 1]) if (a - ends[s] > 1) m.drift('snow', s * W, (ends[s] + a) / 2, a - ends[s], burnt ? 1 : 0.7, burnt ? 0.34 : 0.17, { ry: -s * Math.PI / 2 }); if (end === 'wall' && burnt) m.drift('snow', 0, N + 0.06, 1.9, 1.2, 0.28); } }
  // The door that there's a bar across. It isn't anybody's room.
  if (burnt) { m.box('shed', 0, 1.19, N + 0.06, 1.18, 2.36, 0.09, { faces: 's', sh: 1.35 }); for (const q of [0.52, 1.92]) m.box('plank', 0, q, N + 0.115, 1.1, 0.15, 0.03, { sh: 1.3 }); m.box('iron', 0, 1.13, N + 0.15, 1.62, 0.13, 0.05, { sh: 2.6 }); for (const s of [-0.66, 0.66]) { m.box('wood', s, 1.2, N + 0.05, 0.12, 2.4, 0.09, { sh: 1.1 }); m.box('iron', s * 1.02, 1.13, N + 0.13, 0.09, 0.26, 0.08, { sh: 1.9 }); } m.box('wood', 0, 2.43, N + 0.05, 1.46, 0.09, 0.1, { sh: 1.1 }); }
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
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z = -0.7 - i * 0.6; m.box('enamel', s * (W - 0.24), 0.95, z, 0.56, 1.9, 0.46, { ry: -s * Math.PI / 2, sh: 1.15, foot: 0.7 }); m.box('dark', s * (W - 0.475), 0.95, z - 0.285, 0.008, 1.86, 0.012, { sh: 2 }); for (const y of [1.62, 1.67, 1.72]) m.box('dark', s * (W - 0.476), y, z, 0.24, 0.012, 0.004, { ry: -s * Math.PI / 2, faces: 's', sh: 2 }); m.box('iron', s * (W - 0.485), 1.02, z + 0.18, 0.03, 0.09, 0.02, { sh: 3 }); }
  for (const s of [-1, 1]) { m.box('wood', s * 1.12, 0.43, -3.1, 0.34, 0.045, 4, { sh: 1.4 }); for (const z of [-1.4, -3.1, -4.8]) m.box('iron', s * 1.12, 0.21, z, 0.28, 0.42, 0.05, { sh: 1.5 }); }
  // The rail goes down the middle, above her head, and the hangers are all at this end of it.
  m.tube('iron', 0.13, 1.8, (N - 0.5) / 2, 0.016, -N - 0.7, { axis: 'z', seg: 7, sh: 2.6 }); for (const z of [-0.6, -3.2, N + 0.4]) m.tube('iron', 0.13, (1.8 + H) / 2, z, 0.01, H - 1.8, { seg: 5, sh: 2.2 });
  const hanger = () => { const q = mesh(); const bar = (a, b) => { const dx = b[0] - a[0]; const dy = b[1] - a[1]; q.box('wood', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, Math.hypot(dx, dy), 0.026, 0.014, { rz: Math.atan2(dy, dx), sh: 2.4 }); }; bar([0, -0.13], [-0.215, -0.215]); bar([0, -0.13], [0.215, -0.215]); q.box('wood', 0, -0.222, 0, 0.43, 0.012, 0.012, { sh: 2.1 }); for (const [a, b] of [[[0, -0.13], [0, -0.05]], [[0, -0.05], [0.028, -0.024]], [[0.028, -0.024], [0.022, 0.012]], [[0.022, 0.012], [0, 0.018]], [[0, 0.018], [-0.02, 0.004]]]) { const dx = b[0] - a[0]; const dy = b[1] - a[1]; q.box('iron', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, Math.hypot(dx, dy) + 0.004, 0.006, 0.006, { rz: Math.atan2(dy, dx), sh: 4 }); } return q; };
  const row = []; for (let i = 0; i < 17; i++) { const it = G.mesh(hanger()); it.m = mat4.at(0.13, 1.805, -1.55 - i * 0.062, Math.sin(i * 7.3) * 0.12, 0, Math.sin(i * 3.1) * 0.02); items.push(it); row.push(it); } const one = G.mesh(hanger()); one.m = mat4.at(0.13, 1.805, -1.55 - 17 * 0.062); items.push(one);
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

// Outside. There's a door standing up in the snow behind her, and another one a long way off with a light over it.
export const FRAME = { x: 5.5, z: -25, ry: 0.42 };
export function steppe(G, { far = FRAME, only = false, k = 1 } = {}) {
  const m = mesh(); const items = []; const r = seeded(94); const y0 = (x, z) => 0.05 * Math.sin(x * 0.31) * Math.cos(z * 0.27) * Math.min(1, Math.hypot(x, z) / 6) * (only ? 1 : Math.min(1, Math.max(0, Math.hypot(x - far.x, z - far.z) - 3) / 12)); const S = 4; for (let i = -12; i < 12; i++) for (let j = -16; j < 8; j++) { const P = (a, b) => [a * S, y0(a * S, b * S) * 0.4 - 0.004, b * S]; m.quad('snow', P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), { off: 0.1 }); }
  const frameAt = (x, z, ry, q = 1) => { doorway(m, x, z, ry, { w: DW * q, h: DH * q }); doorway(m, x, z, ry + Math.PI, { w: DW * q, h: DH * q }); }; frameAt(0, -0.03, 0, k); lining(m, DW * k, DH * k, { z0: -0.07 * k, z1: 0.01 });
  for (let i = 0; i < 16; i++) { const a = r() * 6.28; const d = 6 + r() * 20; const [x, z] = [Math.cos(a) * d, -10 + Math.sin(a) * d]; if (Math.hypot(x, z) < 3 || (!only && Math.hypot(x - far.x, z - far.z) < 3)) continue; for (let j = 0; j < 7; j++) { const [u, v] = [(r() - 0.5) * 0.4, (r() - 0.5) * 0.4]; m.box('straw', x + u, 0.12, z + v, 0.008, 0.2 + r() * 0.25, 0.008, { rz: (r() - 0.5) * 0.7, rx: (r() - 0.5) * 0.7, sh: 0.6 }); } }
  for (let i = 0; i < 5; i++) { const x = -9 + i * 0.7; const z = -8 - i * 3.4; m.box('wood', x, 0.55, z, 0.11, 1.1, 0.11, { rz: (r() - 0.5) * 0.25, sh: 0.8, foot: 0.6 }); } tree(m, 13, 0, -14, 1.1, r); m.drift('snow', -3, -14, 7, 3, 0.5, { ry: 0.6 }); m.drift('snow', 9, -20, 6, 3, 0.45, { ry: -0.4 });
  const ports = { in: { x: 0, z: 0, ry: Math.PI, w: DW * k, h: DH * k } }; items.push(leaf(G, ports.in, { x: 0, z: 0, ry: 0 }, { k })); const lights = [{ x: 0, y: 1.6, z: -1.2, i: 0.7, k: 0.6, fill: true }]; const side = (p, o, n = 1) => [-1, 1].map((s) => { const q = join(p, { x: s * (DW * n / 2 + 0.08), z: 0, ry: 0 }); return { x: q.x, z: q.z, hw: 0.08, hd: o, ry: p.ry }; }); const walls = side({ x: 0, z: 0, ry: 0 }, 0.08, k);
  if (!only) { ports.out = { ...far, w: DW, h: DH, door: { k: 0, open: false, reach: 1.9, secs: 1.4 } }; frameAt(far.x, far.z, far.ry); items.push(leaf(G, ports.out, far)); walls.push(...side(far, 0.08)); const b = join(far, { x: 0, z: 0.35, ry: 0 }); m.tube('iron', b.x, 2.42, b.z, 0.09, 0.06, { r2: 0.05, seg: 9, sh: 2 }); m.tube('glow', b.x, 2.36, b.z, 0.05, 0.06, { seg: 8 }); lights.push({ x: b.x, y: 2.2, z: b.z, i: 4.6, k: 0.3, far: 40, hood: 0.1, air: 1.6 }); }
  items.push(G.mesh(m)); return { items, walls, ports, lights, people: [], sound: 'snow', hand: 0.55, bounds: [-20, 20, -40, 16], env: { amb: 0.075, fogK: 0.046, fogC: 0.165, fogS: 0.045, snow: 900, sky: true } };
}
