// The way in (Agnes Khan's horror; docs/khan/HORROR18.md §9.1): her own room, the corridor outside of it, and then a corridor that's slowly less and less of one.
//
//   home(G, o)     her room. o: { room, look } (rooms.js). S.note: where the note lies, by the door
//   hall(G, i, o)  the i-th piece of the corridor, out of HALLS
//
// How far along she is goes from 0 at her door to 1 where the first bay of the trench starts, and everything in here goes by that (p). Nothing changes all at once, and never two things in the same place: each of them's got its own stretch (LOST and the rest),
// and they overlap. It's dug like the trench is (trench_kit.js) and lit the same way, so there isn't a place where one of them stops and the other one starts, and at 1 it's as wide, as deep and as light as a bay is.
import { ROOMS } from '../rooms.js';
import { leaf, doorway, lining as inside, DW, DH } from '../halls.js';
import { shoes } from '../places.js';
import { roomDoor, battenAt, tubeLight, bulbAt, trim, RAIL, SKIRT } from '../fittings.js';
import { ease } from '../view.js';
import { lampsOf } from '../stands.js';
import { make, dig, ready, duck, piece, skin, tubeOf, noise, dice, dicer, mix, fine, at, H, HW, LEAN, PORT } from './trench_kit.js';
import { AIR, close, face, top, put } from './trench_line.js';
import { WIRE } from './trench_props.js';

const PI = Math.PI; export const HALLS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];
const box = (x0, x1, z0, z1) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.abs(x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, ry: 0 });
// The door's locked until somebody opens it (S.ports.out.door.locked).
export function home(G, { room = 'dorm', look = {} } = {}) {
  const P = ROOMS[room](G, { ...look, exit: Object.assign([DW, DH], { cloth: true }) }); const [x0, x1, z0, z1] = P.bounds; const Z1 = z1 + 0.3; const D = P.door.x; const out = { x: D, z: Z1, ry: PI, w: DW, h: DH, door: { k: 0, open: false, locked: true } }; const [a, b, c] = [x0 - 0.24, x1 + 0.24, z0 - 0.24]; const T = 0.3;
  const walls = [...P.walls, box(a - 2 * T, a, c, Z1), box(b, b + 2 * T, c, Z1), box(a, b, c - 2 * T, c), box(a - T, D - DW / 2 - 0.02, Z1 - 0.06, Z1), box(D + DW / 2 + 0.02, b + T, Z1 - 0.06, Z1)];
  return { P, items: [...P.items, leaf(G, out, { x: D, z: Z1, ry: PI })], walls, lights: P.lights, env: { ...P.env, dark: 0 }, ports: { in: { x: 0, z: 90, ry: PI, w: 0.1, h: 0.1 }, out }, next: {}, sound: 'floor', steps: 1, note: { x: D + 0.12, y: 0.004, z: Z1 - 0.42, ry: 0.3 } };
}

// ───────────────────────── what changes, and when ─────────────────────────
const go = (a, b) => (p) => ease((p - a) / (b - a)); const OUT = 0.07; // the corridor's own walls stand this far out from the earth
const WIDE = go(0.28, 0.9); const TILT = go(0.44, 0.96); const LOW = go(0.24, 0.72); // the walls come closer and lean back, and the ceiling comes down
const LOST = { lino: go(0.13, 0.36), plaster: go(0.16, 0.74), dado: go(0.24, 0.7), ceiling: go(0.2, 0.5), roof: go(0.56, 0.97), earth: go(0.5, 0.88) };
const LOOSE = go(0.08, 0.5); const SMALL = go(0.42, 0.92); const MUD = go(0.5, 0.95); const SKY = go(0.58, 0.98); // the floorboards, how wide they are, how high the mud under them is, and how much of the sky there is
const [W0, T0] = [1.05 + OUT, 2.5]; const tall = (p) => mix(T0, H, LOW(p)); const AT = [0, 0.02, 0.13, 0.33, 0.55, 0.78, 1];
const PATHS = [(e) => [[-2.3 * e, 0], [7.6 * e, 0], [7.6 * e, -6]], (e) => [[0, 0], [0, -17.5], [e * 3.6, -17.5], [e * 3.6, -21]], (e) => [[0, 0], [0, -5], [e * 5.4, -5], [e * 5.4, -14]], (e) => [[0, 0], [0, -8.2], [e * 4.2, -8.2], [e * 4.2, -15]], (e) => [[0, 0], [0, -4.4], [e * 3.8, -4.4], [e * 3.8, -9.4], [e * 0.9, -11.2], [e * 0.9, -15]], (e) => [[0, 0], [0, -4], [e * 3.1, -4], [e * 3.1, -8], [e * 1.6, -11.2], [e * 1.6, -14.4]]];
// Everybody else's doors: [side, how far along], and what's the matter with one of them. She comes out of her own, and that one isn't in here.
const DOORS = [[[-1, 1.5], [-1, 5], [1, 5.6], [-1, 8.2]], [[1, 2.2], [-1, 4], [1, 5.7], [-1, 9.6], [1, 14.6]], [[-1, 2.4], [1, 7.7, 'shut'], [-1, 16.6]], [[1, 4.2, 'sunk'], [-1, 15.4, 'shut']], [[1, 6.4, 'deep']], []];
// Where it's lit from, and what by.
const LAMPS = [[['tube', 1.6], ['tube', 6], ['tube', 12.6]], [['tube', 3], ['tube', 8.2], ['tube', 13.4], ['tube', 18.6, 'off']], [['tube', 2.4], ['tube', 7.8, 'hung'], ['bulb', 14.6]], [['bulb', 3.6], ['bulb', 10.4], ['bulb', 16.2]], [['bulb', 2.6], ['lamp', 7.2, -1], ['lamp', 10.2, 1], ['lamp', 15.4, -1]], [['lamp', 2.4, 1], ['lamp', 9.4, -1], ['lamp', 14.6, 1]]];
// The other kind of wall, once there's hardly any of the first one left: [left, right] for each straight piece of it.
const NEW = [[], [], [], [], [[], [], [], ['planks', null], [null, 'doors']], [[null, 'planks'], ['planks', null], ['doors', 'brush'], [null, 'planks'], ['brush', 'planks']]];

// ───────────────────────── something that's torn ─────────────────────────
// Only what's left of a surface: where(u, v) is more than 0 there. F and B put a point of its front and of its back, so where it's broken off it's got a thickness. n: which way it faces.
export function torn(m, mat, F, B, nu, nv, where, { sh = () => 1, uv, n, edge = 0.5 } = {}) {
  const V = []; const K = m.scale[mat] || 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) V.push([i / nu, j / nv, where(i / nu, j / nv)]); const w = nu + 1; const made = new Map();
  // A hole that's only one dot wide would be a diamond, and so would a bit that's been left over by itself.
  const now = V.map((q) => q[2] > 0); V.forEach((q, k) => { const [i, j] = [k % w, (k / w) | 0]; let same = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && i + a >= 0 && i + a <= nu && j + b >= 0 && j + b <= nv && now[(j + b) * w + i + a] === now[k]) same += 1; if (!same) q[2] = now[k] ? -0.01 : 0.02; });
  const point = (q) => { let o = made.get(q); if (!o) { const [u, v] = q; made.set(q, o = { p: F(u, v), t: uv(u, v).map((x) => x / K), s: sh(u, v) }); } return o; };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const c = [V[j * w + i], V[j * w + i + 1], V[(j + 1) * w + i + 1], V[(j + 1) * w + i]]; if (c.every((q) => q[2] <= 0)) continue; let P = c; const X = [];
    if (c.some((q) => q[2] <= 0)) { P = []; for (let e = 0; e < 4; e++) { const [a, b] = [c[e], c[(e + 1) % 4]]; if (a[2] > 0) P.push(a); if ((a[2] > 0) !== (b[2] > 0)) { const t = a[2] / (a[2] - b[2]); const x = [mix(a[0], b[0], t), mix(a[1], b[1], t), 0]; P.push(x); X.push([x, a[2] > 0]); } } }
    const q = P.map(point); for (let e = 1; e < q.length - 1; e++) m.tri(mat, q[0].p, q[e].p, q[e + 1].p, q[0].t, q[e].t, q[e + 1].t, [q[0].s, q[e].s, q[e + 1].s], n);
    X.forEach(([a, leaves], e) => { if (!leaves) return; const b = X[(e + 1) % X.length][0]; const [p0, p1, p2, p3] = [point(a).p, point(b).p, B(b[0], b[1]), B(a[0], a[1])]; const s = point(a).s * edge; m.tri(mat, p0, p1, p2, [0, 0], [0.05, 0], [0.05, 0.03], s); m.tri(mat, p0, p2, p3, [0, 0], [0.05, 0.03], [0, 0.03], s); });
  }
}
// Big holes with small ones at their edges: a number between 0 and 1 for each place, and any of them's about as likely as any other.
export const holes = (a, b, seed) => Math.max(0.02, Math.min(0.98, 0.5 + 1.25 * (0.62 * noise(a * 0.75, b * 0.9, seed) + 0.28 * noise(a * 2.3 + 5, b * 2.6, seed + 1) + 0.1 * noise(a * 7, b * 7, seed + 2) - 0.5)));
const left = (k) => 0.02 - k * 1.02;

export function hall(G, i, { seed = 1 } = {}) {
  ready(); const e = dice(i, seed, 3) < 0.5 ? -1 : 1; const path = PATHS[i](e).map(([x, z]) => [x, z - (i ? 0 : 0.06 + W0 - OUT)]); const long = path.reduce((a, q, j) => (j ? a + Math.hypot(q[0] - path[j - 1][0], q[1] - path[j - 1][1]) : 0), 0); const [p0, p1] = [AT[i], AT[i + 1]]; const p = (s) => mix(p0, p1, Math.max(0, Math.min(1, s / long))); const sd = seed + i * 13; const f = fine();
  const mine = i ? [] : [{ side: e, s0: 2.3 - DW / 2, s1: 2.3 + DW / 2, h: DH, deep: 0 }]; const D = dig(path, { w: (s, y) => mix(W0, HW, WIDE(p(s))) + LEAN * TILT(p(s)) * y, holes: mine }); const m = make(); const L = lampsOf(1.5); const total = D.total; const T = (s) => tall(p(s)); const r = dicer(sd * 31 + 5); const turns = D.S.slice(1, -1); const bend = (s, d) => turns.some((c) => Math.abs(c - s) < d);
  D.sky = (x, y, z) => mix(0.24, 0.52 + 0.48 * Math.max(0, Math.min(1.15, y / H)) ** 1.3, SKY(p(D.along(x, z))));
  const port = (s) => ({ ...D.port(s), w: 2 * D.w(s, T(s)) + 0.06 }); const S = { items: [], walls: D.walls, lights: [], people: [], D, ports: { in: i ? { x: 0, z: 0, ry: PI, ...PORT, w: 2 * D.w(0, T(0)) + 0.06 } : { x: 0, z: 0, ry: PI, w: DW, h: DH }, out: port(total) }, next: {}, steps: 0.95, env: { ...AIR, amb: mix(0.03, AIR.amb, p1), fogK: mix(0.03, AIR.fogK, p0), fogC: mix(0.03, AIR.fogC, p0) } }; const K = { G, m, D, L, S, r, seed: sd, act: 1 };
  S.sound = (x, z) => { const q = p(D.along(x, z)); return q < 0.22 ? 'floor' : q < 0.8 ? 'hollow' : 'trboard'; };
  // A point on it: s along, q to the side of the middle and y up. And one that's `out` from a wall.
  const P = (s, q, y) => D.pos(Math.max(0, Math.min(total, s)), q, y); const W = (side, s, y, out) => P(s, side * (D.w(s, y) - out), y); const legs = D.len.map((_, j) => [D.S[j], D.S[j + 1], j]); const cell = f > 1 ? 0.15 : f ? 0.24 : 0.45;
  // All of the doors on one side, hers too. Nothing's nailed across them.
  const doors = DOORS[i]; const gaps = (side) => [...doors, ...mine.map((h) => [h.side, (h.s0 + h.s1) / 2])].filter(([d]) => d === side).map(([, s]) => s);

  for (const side of [-1, 1]) for (const [a, b, j] of legs) {
    const n = [D.dir[j][1] * side, 0, -D.dir[j][0] * side]; const kind = NEW[i][j]?.[side < 0 ? 0 : 1]; if (kind) { face(m, D, side, [a, b], kind, sd + j); continue; } const some = LOST.plaster(p(b)) > 0; const S0 = (u) => mix(a, b, u); const Y = (u, v) => mix(0.95, T(S0(u)) + 0.02, v); const nook = (s, y) => 1.05 * (1 - 0.25 * Math.exp(-(T(s) - y) / 0.2));
    // Earth. There isn't any behind the first two pieces, and nobody can tell.
    // It goes up behind the ceiling for as long as there is one, and after that it stops at the edge.
    const edge = Math.max(a, Math.min(b, (0.74 - p0) / (p1 - p0) * total)); if (some || LOST.dado(p(b)) > 0) for (const [c, d, y1] of [[a, edge, H + 0.36], [edge, b, H + 0.03]]) if (d - c > 0.03) D.wall(m, 'tr-clay', side, [c, d], [-0.22, y1], { du: f ? 0.3 : 0.6, dv: f ? 0.27 : 0.5, out: (s, y) => 0.055 * Math.min(1, LOST.plaster(p(s)) * 2.5) * D.calm(side, s, Math.min(H, Math.max(0, y))) * Math.min(1, (s - a) / 0.3, (b - s) / 0.3) * (0.1 + 1.2 * noise(s * 1.3, y * 1.6, sd + side)), sh: (s, y) => (0.78 + 0.5 * noise(s * 1.3, y * 2, sd + 3)) * (1 - 0.4 * Math.exp(-Math.max(0, y) / 0.14)) });
    // The plaster, down to where the wood starts.
    if (!some) D.wall(m, 'plaster', side, [a, b], [0.95, T0], { du: 0.6, dv: 0.4, out: () => OUT, sh: nook });
    else if (LOST.plaster(p(a)) < 1) torn(m, 'plaster', (u, v) => W(side, S0(u), Y(u, v), OUT), (u, v) => W(side, S0(u), Y(u, v), OUT - 0.028), Math.max(1, Math.round((b - a) / cell)), Math.max(1, Math.round((T(a) - 0.95) / cell)), (u, v) => holes(S0(u) + side * 40, Y(u, v), sd + 7) + left(LOST.plaster(p(S0(u)))), { sh: (u, v) => { const [s, y] = [S0(u), Y(u, v)]; return nook(s, y) * (1 - 0.45 * Math.min(1, LOST.plaster(p(s)) * 2) * noise(s * 1.7 + 9, y * 1.1, sd + 5)); }, uv: (u, v) => [S0(u) + side * 3.3, Y(u, v)], n });
    // The wood, board by board. They're so close together at first that it's all one thing.
    const nb = Math.max(1, Math.round((b - a) / (f ? 0.21 : 0.42))); if (LOOSE(p(b)) <= 0) D.wall(m, 'wood', side, [a, b], [-0.02, 0.95], { du: 1.2, dv: 0.5, out: () => OUT + 0.004, sh: (s, y) => 0.7 + 0.3 * y });
    else for (let k = 0; k < nb; k++) {
      const [s0, s1] = [mix(a, b, k / nb), mix(a, b, (k + 1) / nb)]; const q = p((s0 + s1) / 2); const l = LOOSE(q); const gone = LOST.dado(q); const d = (t) => dice(k + j * 60, t + side * 9, sd); if (d(1) < gone * 1.08 - 0.04) continue;
      const off = d(2) < gone * 0.8 ? 1 : 0; const o = OUT + 0.004 + l * (0.022 * d(5) - 0.012); const t = off * 0.05 * (d(6) - 0.3); const g = 0.009 * l * (0.4 + d(7)); D.wall(m, 'wood', side, [s0 + g / 2, s1 - g / 2], [-0.02 - 0.1 * l, 0.95 - 0.02 * l * d(3) - off * 0.5 * d(4)], { lip: l > 0.02, du: 1, dv: 0.6, out: (s, y) => o + t * y + 0.03 * off * (s - s0), sh: (s, y) => (0.7 + 0.3 * y) * mix(1, 0.55 + 0.75 * d(8), l), uv: (s, y) => [s, y] });
    }
    // The rail on top of it, and the board at the bottom.
    for (const [rows, k0, sh] of [[RAIL, 3, 1.5], [SKIRT, 4, 0.72]]) { const nn = Math.max(1, Math.round((b - a) / 1.1)); for (let k = 0; k < nn; k++) {
      let runs = [[mix(a, b, k / nn), mix(a, b, (k + 1) / nn)]]; const gone = LOST.dado(p(runs[0][0])); if (gone > 0.75 || dice(k + j * 20, k0 + side, sd + 2) < gone * 1.6) continue; for (const s of gaps(side)) runs = runs.flatMap(([x, y]) => (y <= s - 0.53 || x >= s + 0.53 ? [[x, y]] : [[x, s - 0.53], [s + 0.53, y]])).filter(([x, y]) => y - x > 0.02);
      for (const l of runs) { const [u, v] = l.map((s) => { const q = W(side, s, 0.95, OUT); return [q[0], q[2]]; }); trim(m, 'wood', side > 0 ? u : v, side > 0 ? v : u, rows, { sh }); } } }
  }
  // The tiles go around the corners, and on into the next piece.
  const from = [0, 0]; for (let j = 0; j < i; j++) { const c = PATHS[j](dice(j, seed, 3) < 0.5 ? -1 : 1).at(-1); from[0] += c[0]; from[1] += c[1] - (j ? 0 : 0.06 + W0 - OUT); } const tiles = (c) => [c[0] + from[0], c[2] + from[1]];
  // Overhead: plaster, then the boards that were over it, then earth that's coming through between them, and then there isn't anything.
  for (const [a, b] of legs) {
    const S0 = (u) => mix(a, b, u); const wide = (s) => D.w(s, T(s)); const nq = f > 1 ? 13 : f ? 8 : 4; const ns = Math.max(1, Math.round((b - a) / (f > 1 ? 0.17 : f ? 0.27 : 0.5))); const down = [0, -1, 0]; const Q = (u, v, more, y) => { const s = S0(u); return P(s, (v * 2 - 1) * (wide(s) + more), T(s) + y); };
    if (LOST.ceiling(p(b)) <= 0) D.strip(m, 'plaster', [a, b], [-1, 1], (s) => T(s), { span: wide, du: 0.8, dq: 0.5, sh: 0.75 });
    else if (LOST.ceiling(p(a)) < 1) torn(m, 'plaster', (u, v) => Q(u, v, 0, 0), (u, v) => Q(u, v, 0, 0.022), ns, nq, (u, v) => holes(S0(u) * 0.9, v * 2, sd + 17) + left(LOST.ceiling(p(S0(u)))), { sh: (u, v) => 0.75 * (1 - 0.5 * Math.min(1, LOST.ceiling(p(S0(u))) * 2) * noise(S0(u) * 1.6, v * 3, sd + 4)), uv: (u, v) => [S0(u), v * 2], n: down });
    if (LOST.ceiling(p(b)) > 0 && LOST.earth(p(a)) < 1) torn(m, 'tr-clay', (u, v) => { const s = S0(u); return Q(u, v, 0.42, 0.075 + 0.05 * (noise(s * 2.2, v * 6, sd + 6) - 0.55) * Math.min(1, (s - a) / 0.3, (b - s) / 0.3)); }, (u, v) => Q(u, v, 0.42, 0.3), ns, nq, (u, v) => holes(S0(u) * 0.8 + 3, v * 1.8, sd + 27) + left(LOST.earth(p(S0(u)))), { sh: (u, v) => 0.6 + 0.4 * noise(S0(u) * 2, v * 5, sd + 8), uv: (u, v) => [S0(u), v * 2.6], n: down, edge: 0.8 });
  }
  const F = (s, q = 0, ry = 0) => ({ m, P: D.floor(s, q, ry) });
  if (LOST.ceiling(p1) > 0) for (let s = 0.1, k = 0; s < total; s += 0.196, k++) {
    const q = p(s); const d = (t) => dice(k, t, sd + 31); const l = LOST.roof(q); const old = go(0.3, 0.75)(q); if (LOST.ceiling(p(s + 1)) <= 0 || d(1) < l * 1.05 - 0.03 || (bend(s, 0.75) && k % 2)) continue;
    const w = D.w(s, T(s)) + 0.24; const cut = l > 0.25 && d(4) < 0.35 ? 0.5 + 0.35 * d(5) : 1; const sg = d(6) < 0.5 ? -1 : 1; piece(F(s, sg * w * (1 - cut), 0.1 * old * (d(3) - 0.5)), null, (z) => z.box('plank', 0, T(s) + 0.034 + 0.012 * d(7), 0, 2 * w * cut, 0.024, 0.182 - 0.03 * old * d(2), { sh: 0.5 + 0.35 * d(8) }));
  }
  // Trunks across the top, and what's holding them up. That starts before it's needed.
  for (let s = 0.9 + r() * 0.4; s < total - 0.3; s += 1.25 + r() * 0.55) {
    const q = p(s); if (r() > go(0.3, 0.42)(q) * 0.55 + 0.45 || q < 0.3 || q > 0.95 || r() < go(0.86, 0.97)(q) || bend(s, 1.05) || doors.some(([, c]) => Math.abs(c - s) < 0.62)) continue;
    const w = D.w(s, T(s)); const y = T(s) - 0.055; piece(F(s), null, (z) => { z.rod('wood', [[-w - 0.16, y + 0.01, 0], [0, y - 0.012, 0.02], [w + 0.16, y, 0]], 0.058, { sh: 0.85, n: f > 1 ? 8 : 5 }); for (const g of [-1, 1]) { const [b0, b1] = [D.w(s, 0) - 0.14, D.w(s, y) - 0.15]; z.rod('wood', [[g * b0, -0.22, 0.01], [g * (b0 + b1) / 2, y * 0.5, 0], [g * b1, y - 0.04, 0]], 0.047, { sh: 0.95, n: f > 1 ? 7 : 5 }); } });
  }

  // What's on the floor, what's under that, and what's under that.
  if (LOST.lino(p1) > 0) D.strip(m, 'tr-mud', [0, total], [-1, 1], (s, q) => mix(-0.17, 0, MUD(p(s))) + 0.05 * (noise(s * 1.7, q * (D.w(s, 0) + 0.07) * 2.3, sd) - 0.5) * Math.min(1, s / 0.4, (total - s) / 0.4) + 0.05 * Math.abs(q) ** 3 - 0.02, { span: (s) => D.w(s, 0) + 0.07, du: f ? 0.3 : 0.6, dq: f ? 0.24 : 0.5, sh: (s, q) => 1 - 0.34 * Math.abs(q) ** 4 });
  if (p1 > 0.2 && p0 < 0.6) D.strip(m, 'tr-wet', [0, total], [-1, 1], (s) => mix(-0.115, -0.05, go(0.4, 0.62)(p(s))), { span: (s) => D.w(s, 0) + 0.02, du: 0.8, dq: 0.8 });
  for (const [a, b] of legs) { const S0 = (u) => mix(a, b, u); const wide = (s) => D.w(s, 0) - OUT + 0.01; const lost = (u) => LOST.lino(p(S0(u))); if (LOST.lino(p(b)) <= 0) D.strip(m, 'lino', [a, b], [-1, 1], 0.004, { span: wide, du: 0.7, dq: 0.35, map: tiles }); else if (LOST.lino(p(a)) < 1) torn(m, 'lino', (u, v) => P(S0(u), (v * 2 - 1) * wide(S0(u)), 0.004 + 0.012 * lost(u) * noise(S0(u) * 3, v * 5, sd)), (u, v) => P(S0(u), (v * 2 - 1) * wide(S0(u)), 0), Math.round((b - a) / (f > 1 ? 0.16 : f ? 0.28 : 0.5)), f > 1 ? 12 : f ? 8 : 4, (u, v) => holes(S0(u) * 0.8 + 9, v * 2.2, sd + 37) + left(lost(u)), { sh: (u, v) => 1 - 0.35 * lost(u) * noise(S0(u) * 2, v * 4, sd + 2), uv: (u, v) => tiles(P(S0(u), (v * 2 - 1) * wide(S0(u)), 0)), n: [0, 1, 0] }); }
  // Floorboards. They get narrower, they get further apart, and in the end they're what everybody walks on out there.
  const stop = i === 5 ? D.S[4] : total; for (let s = 0, k = 0; s < stop; k++) {
    const q = p(s); const [l, w] = [LOOSE(q), SMALL(q)]; const d = (t) => dice(k, t, sd + 51); s += mix(0.1435, 0.115, w) + 0.055 * l * (1 - w) * d(1) ** 3; if (LOST.lino(p(s + 1.2)) <= 0 || d(2) < 0.13 * l || (k % 2 && bend(s, D.w(s, 0) * 0.8))) continue;
    const half = mix(D.w(s, 0) - 0.06, 0.27, w); const near = l > 0.4 && d(4) < 0.12 ? 0.55 + 0.3 * d(5) : 1; const sg = d(6) < 0.5 ? -1 : 1; piece(F(s, sg * half * (1 - near) + 0.03 * w * (d(7) - 0.5), 0.07 * l * (d(8) - 0.5)), null, (z) => z.at(0, mix(-0.013, 0.04, w) - 0.014 * l * d(9), 0, 0, 0, 0.022 * l * (d(10) - 0.5)).box('wood', 0, 0, 0, 2 * half * near, 0.024, mix(0.142, 0.082, w) * (0.93 + 0.07 * d(11)), { sh: mix(0.95, 0.72 + 0.5 * d(12), l), skip: 'b' }));
  }
  if (i > 2) for (const [a, b] of legs) for (const q of [-0.2, 0.2]) { const c = Math.min(b, stop); if (c - a > 0.4) tubeOf(m, 'wood', (...o) => o, [P(a + 0.03, q, -0.005), P((a + c) / 2, q, 0.004), P(c - 0.03, q, 0)], 0.028, { sh: 0.5, n: 4 }); } if (i === 5) duck(m, D, [stop, total], { seed: sd });
  // What's come down. It's lying along the walls.
  for (let k = 0; k < (f ? 26 : 10); k++) { const s = r() * total; const q = p(s); const sg = r() < 0.5 ? -1 : 1; const w = 0.1 + 0.2 * r() * go(0.25, 0.6)(q); const mat = r() < go(0.25, 0.45)(q) ? 'tr-clay' : 'plaster'; const c = sg * (D.w(s, 0) - 0.1 - w * 0.5 * r()); if (r() > LOST.ceiling(q) * 1.4 || q > 0.85) continue; skin(m, mat, D.floor(s, c), (u, v) => { const t = u * PI * 2; const g = v * w * (0.75 + 0.5 * noise(Math.cos(t) * 2 + 3, Math.sin(t) * 2 + 3, sd + k)); return [Math.cos(t) * g, 0.004 + (1 - v) ** 1.4 * (0.03 + w * 0.34) * (0.7 + 0.6 * noise(Math.cos(t) + 3, v * 3, sd + k)) - 0.05 * v ** 3, Math.sin(t) * g * 1.5]; }, f ? 9 : 6, f ? 4 : 2, { round: true, sh: (u, v) => 0.6 + 0.5 * noise(u * 9, v * 5, sd + k) }); }

  // Everybody else's doors. One's been nailed shut, and two of them have gone down with the wall.
  doors.forEach(([side, s, how], k) => {
    const Q = D.on(side, s, { out: OUT, flat: true });
    if (how === 'deep' || how === 'sunk') { const deep = how === 'deep'; const [c, n] = deep ? [0.994, 0.11] : [0.999, 0.045]; roomDoor(m, (a, b, o) => Q(a * c - b * n, a * n + b * c - (deep ? 0.3 : 0.1), o + 0.03 - 0.03 * b)); skin(m, 'tr-clay', Q, (u, v) => { const a = u * 2 - 1; return [a * 0.95 + 0.1, -0.12 + (1 - v) ** 1.3 * (0.12 + (deep ? 0.95 : 0.55) * Math.max(0, 1 - a * a) * (0.75 + 0.5 * noise(u * 4, 2, sd))), 0.02 + v * (0.2 + 0.4 * (1 - Math.abs(a)))]; }, f ? 12 : 7, f ? 6 : 3, { sh: (u, v) => 0.6 + 0.6 * noise(u * 7, v * 5, sd + 1) }); } else roomDoor(m, Q);
    if (how === 'shut') for (const [b, z, t] of [[0.62, 0.05, 1.42], [1.22, -0.09, 1.5], [1.66, 0.03, 1.36]]) piece({ m, P: Q }, null, (q) => { q.at(0, b, 0.075, 0, 0, z).slab('plank', 0, 0, 0, t, 0.15, 0.025, { sh: 0.9 }); for (const g of [-1, 1]) q.at(0, b, 0.09, 0, 0, z).lathe('gray', [[0, 0.007], [0.003, 0.005], [0.004, 0.0005]], { a: g * (t / 2 - 0.07), axis: 'z', seg: 5, sh: 0.5 }); });
    if (i < 2 && s < total - 3 && dice(k, 5, sd) < 0.72) { const c = Q(0.68 * side, 0, 0.24); shoes(m, c[0], c[2], -D.yaw(s) - side * PI / 2, 0.4 + 0.4 * dice(k, 6, sd)); }
  });
  if (!i) { // Her own, and the end of the corridor, that there's another one in.
    doorway(m, 0, -0.06, PI, { w: DW, h: DH }); inside(m, DW, DH); S.items.push(leaf(G, S.ports.in, { x: 0, z: 0, ry: 0 })); const [dx, dz] = D.dir[0]; const c = D.pos(0); const E = at(c[0], 0, c[2], Math.atan2(dx, dz)); for (const [mat, y0, y1, sh] of [['wood', 0, 0.95, 0.85], ['plaster', 0.95, T0, 0.95]]) skin(m, mat, E, (u, v) => [mix(OUT - W0, W0 - OUT, u), mix(y0, y1, v), 0], 4, 2, { sh }); roomDoor(m, E);
    D.walls.push({ x: c[0] - dx * 0.1, z: c[2] - dz * 0.1, hw: 1.3, hd: 0.1, ry: Math.atan2(dx, dz) }); for (const s of [-1, 1]) D.walls.push({ x: s * (DW / 2 + 0.3), z: -0.03, hw: 0.29, hd: 0.05, ry: 0 }); D.lines.push([-3, 0.05, 3, 0.05]);
  }

  // Light: tubes, then one that's hanging from its wires, bulbs on a cord, and lanterns.
  for (const [what, s, how] of LAMPS[i]) {
    const [x, , z] = P(s, 0, 0); const y = T(s); const ry = -D.yaw(s); if (what === 'lamp') { put.lamp(K, how, s, { i: 2 }); continue; } if (what === 'bulb') { bulbAt(m, at(x, y - 0.1, z), { l: 0.24, rose: false }); L.push({ x, y: y - 0.42, z, i: 1.75, k: 0.42 }); continue; }
    const hung = how === 'hung'; const Q = hung ? at(x, y - 0.36, z, ry + 0.12, 0.31) : at(x, y - 0.075, z, ry); battenAt(m, Q); tubeLight(m, Q, how !== 'off'); if (hung) for (const c of [-0.45, 0.45]) { const A = Q(0, 0.07, c); tubeOf(m, 'rubber', (...q) => q, [A, [A[0] + 0.012, (A[1] + y) / 2, A[2]], [A[0], y + 0.06, A[2]]], 0.004, { sh: 2, n: 4 }); } if (how !== 'off') L.push({ x, y: y - (hung ? 0.5 : 0.25), z, i: hung ? 1.8 : 2.1, k: 0.32 });
  }
  // The telephone's wire has been stapled along the left wall the whole time, just over the wood, and it goes around the doors. Once there isn't a wall any more it hangs from pegs.
  const peg = go(0.5, 0.95); const wy = (s) => mix(1.045, WIRE, peg(p(s))) - 0.045 * peg(p(s)) * Math.abs(Math.sin(s * 3.1)) * Math.min(1, s / 0.3, (total - s) / 0.3); const wo = (s) => mix(OUT + 0.012, 0.235, peg(p(s))); const gone = gaps(-1); const over = (s) => gone.some((c) => Math.abs(c - s) < 0.715);
  { const l = [...turns.flatMap((c) => [c - 0.04, c, c + 0.04]), ...gone.flatMap((c) => [c - 0.73, c - 0.7, c + 0.7, c + 0.73])]; for (let s = 0; s < total; s += 0.35) l.push(s); l.push(total); const at1 = l.filter((s) => s >= 0 && s <= total).sort((a, b) => a - b); for (const g of [0, 0.045]) tubeOf(m, 'linen', (...q) => q, at1.map((s) => W(-1, s, over(s) ? 2.3 + g * 0.4 : wy(s) + g * mix(0.4, 1, peg(p(s))), wo(s))), 0.0085, { sh: g ? 0.9 : 1.25, n: 4 }); }
  for (let s = 0.7; s < total - 0.2; s += 1.1) if (peg(p(s)) > 0.05 && !over(s)) tubeOf(m, 'wood', D.on(-1, s, { y: wy(s) + 0.02 }), [[0, 0.02, 0.02], [0, 0.01, wo(s) + 0.05]], 0.016, { sh: 1.1, n: 5 });

  // Once the sky's there, there's an edge, and grass on it.
  if (p1 > 0.74) for (const side of [-1, 1]) top(m, D, side, [Math.max(0, (0.74 - p0) / (p1 - p0) * total), total], 1, sd);
  if (i === 4) put.spill(K, -1, 9.6, 3); if (i === 5) put.spill(K, 1, 6.4, 4); return close(K, { haze: mix(0.5, 0.42, p1) });
}
