// Where the umbrellas are kept, for lost and found (Agnes Khan's horror; docs/khan/HORROR18.md): a hall with rows of racks, and the ceiling of it.
//
//   hall(G, o) → { items, walls, lights, L, racks, spot, more(ms), … }    o: { row, side, slot, kind }: where hers is. row counts from the way in, side: -1 is on the left, slot: 0 to 5 is which bay
//   The way in's at 0, 0, and it goes toward -z. The aisle in the middle's AISLE wide to each side, and a row goes from there to LONG, along x.
//   rowZ(i), bayX(side, slot): where they are.  doorAt(row): where the way out is.  PILLARS: where the ones along the walls are
//   lift(k, s): the hat's picked up from side s
//   tick(E, t, sway): turns the ones that are close to her into the good ones, and swings them.  brush(x, t): somebody's gone past there, in her row.  part(x, k): the small ones are pushed apart there
//
// An umbrella hangs from a rail by its handle. A chunk is 4.5 meters of one rail with 22 of them on it, and it's one mesh, in three grades. The good one's only for what's right next to her.
// Her own row's in pieces that are a fifth as long, so there's room for hers on the rail, and so that they can move one after the other.
import { mat4 } from '../gl.js';
import { at as put, cord } from '../models.js';
import { make, grid, block, frame, shadow } from '../stands.js';
import { turned } from '../shape.js';
import { rolled } from '../outdoor.js';
import { kit } from '../curb.js';
import { DW, DH } from '../halls.js';
import { level } from '../light.js';
import { dice, paint, light } from './stairs_kit.js';
import { ROWS } from './umbrella_words.js';
import { label, straw } from './umbrella_things.js';

export const AISLE = 2; const PITCH = 2.1; const FIRST = -5; const CH = 4.5; const CHUNKS = 4; export const LONG = AISLE + CH * CHUNKS; export const W = LONG + 1.35; export const DEEP = -FIRST + PITCH * (ROWS - 1) + 4; const MID = FIRST - PITCH * 10; const OPEN = [8, 12]; // those rows start further out, because of what's in the middle
export const RAILS = [2.12, 1.1]; const EACH = 22; const TAU = Math.PI * 2; const PC = CH / 5;
export const rowZ = (i) => FIRST - PITCH * i; export const bayX = (side, m) => side * (AISLE + 1.5 + m * 3); export const CENTER = MID;
// The way out's in the middle between two rows, and a pillar's always at the end of a row, so the two of them can't be in the same place. (They used to be, half of the time.)
export const doorAt = (row) => rowZ(row) + PITCH / 2; export const PILLARS = [1, 4, 7, 10, 13, 16, 19].map(rowZ); const PW = [0.36, 0.5];
const from = (i) => (i >= OPEN[0] && i <= OPEN[1] ? 1 : 0);
// The piece of the rail that hers is on: under the right month, and it's never the one next to a post. All of that piece is hers, so there's nothing in front of it from either side.
export const hookAt = (slot, k) => { const ok = []; for (let i = 0; i < CHUNKS * 5; i++) { const x = AISLE + PC * (i + 0.5); if (i % 5 > 0 && i % 5 < 4 && Math.abs(x - bayX(1, slot)) < 1.5) ok.push(i); } return ok[Math.floor(k * ok.length)]; };
// Between which two pieces of the low rail somebody can look through: the closest one to x that hasn't got a post in it, and where there's something on both sides to push out of the way. max: how far out it can be
export const peekAt = (hook, x, max = LONG) => { let b = null; for (let j = 1; j < CHUNKS * 5; j++) { const q = AISLE + PC * j; if (j % 5 && j !== hook && j !== hook + 1 && q <= max && (b == null || Math.abs(q - x) < Math.abs(b - x))) b = q; } return b ?? AISLE + PC; };
// ── what they look like ──
const KINDS = ['plastic', 'black', 'paper', 'ears']; const kindAt = (i, k, row) => (i + (k % 3) * 0.8 < row * 0.5 ? 0 : i <= row ? 1 : 2);
const LOOK = { plastic: { mat: 'white', sh: 0.62, long: 0.86, fat: 0.9, hook: 'enamel', hs: 0.9 }, black: { mat: 'leather', sh: 0.62, long: 0.9, fat: 1.05, hook: 'varnish', hs: 1 }, paper: { mat: 'paper', sh: 0.55, long: 0.78, fat: 1.25, hook: 'wood', hs: 0.9 }, ears: { mat: 'glaze', sh: 0.62, long: 0.6, fat: 1.15, hook: 'enamel', hs: 1.1 } };
// One of them, hanging from a rail that's a round one, 1.25 centimeters to each side of 0, 0, 0, and goes along x. lod 0 is the good one. turn: which way it's facing.
// The good one's got a crook with a collar on it, eight folds with the tip of a rib at the top of each, a strap with a button, and a ferrule.
export function hung(m, x, y, z, kind, { lod = 0, turn = 0, r = 0.5, tag = true, n = level() > 1 ? 8 : 5 } = {}) {
  const K = LOOK[kind]; const P = put(x, y, z, turn); const l = K.long * (0.95 + 0.1 * r); const f = K.fat; const sh = K.sh * (0.85 + 0.3 * r); const top = kind === 'paper' ? 0.1 : 0.15; const R = lod ? 0 : 0.036; const c0 = kind === 'paper' ? 0 : -R;
  if (lod === 2) { for (const a of [0, Math.PI / 2]) { const [c, s] = [Math.cos(a) * 0.031 * f, Math.sin(a) * 0.031 * f]; m.quad(K.mat, P(-c, -l + 0.04, -s), P(c, -l + 0.04, s), P(c, -top, s), P(-c, -top, -s), { sh: sh * 0.92, uv: [0, 0, 0.1, 1] }); } return; }
  const rows = lod ? [[-top, 0.016], [-top - (l - top) * 0.3, 0.036 * f], [-l + 0.05, 0.012 * f]] : [[-top, 0.011], [-top - 0.012, 0.031 * f], [-top - 0.07, 0.032 * f], [-top - (l - top) * 0.36, 0.037 * f], [-top - (l - top) * 0.42, 0.0285 * f], [-top - (l - top) * 0.48, 0.034 * f], [-l + 0.1, 0.017 * f], [-l + 0.055, 0.0075]]; const seg = lod ? 3 : n * 2;
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < seg; i++) { const [[y0, r0], [y1, r1]] = [rows[j], rows[j + 1]]; const Q = (q, h, e) => { const t = e / seg * TAU + h * 2.4; const u = lod || e % 2 ? q : q * 0.72; return P(Math.cos(t) * u, h, Math.sin(t) * u + c0); }; const s = sh * (lod ? 1 : i % 2 ? 1.25 : 0.62); m.quad(K.mat, Q(r1, y1, i), Q(r1, y1, i + 1), Q(r0, y0, i + 1), Q(r0, y0, i), { sh: s, uv: [i / seg * 0.2, -y1, (i + 1) / seg * 0.2, -y0] }); }
  if (kind === 'ears' && !lod) for (const e of [-1, 1]) for (const c of [-1, 1]) m.tri(K.mat, P(e * 0.01, -top - 0.03, c0 + c * 0.018), P(e * 0.034, -top - 0.02, c0 + c * 0.018), P(e * 0.03, -top + 0.036, c0), [0, 0], [0.05, 0], [0, 0.05], sh * 1.6);
  if (lod) { m.quad(K.hook, P(-0.011, -top, 0), P(0.011, -top, 0), P(0.011, 0.02, 0), P(-0.011, 0.02, 0), { sh: K.hs }); return; }
  // The ferrule, and the strap, a third of the way down.
  m.tube(kind === 'paper' ? 'wood' : 'chrome', ...P(0, -l + 0.03, c0), 0.0035, 0.06, { r2: 0.006, seg: 5, sh: 1.3 }); { const y = -top - (l - top) * 0.42; const q = 0.0305 * f; for (let i = 0; i < 6; i++) { const [a, b] = [i / 6 * TAU, (i + 1) / 6 * TAU]; m.quad(kind === 'paper' ? 'rope' : K.mat, P(Math.cos(a) * q, y - 0.009, c0 + Math.sin(a) * q), P(Math.cos(b) * q, y - 0.009, c0 + Math.sin(b) * q), P(Math.cos(b) * q, y + 0.009, c0 + Math.sin(b) * q), P(Math.cos(a) * q, y + 0.009, c0 + Math.sin(a) * q), { sh: sh * 1.9 }); } m.box('chrome', ...P(0, y, c0 + q + 0.001), 0.009, 0.009, 0.004, { sh: 2, ry: turn }); }
  if (level() > 1 && kind !== 'paper') for (let i = 1; i < n * 2; i += 2) { const t = i / (n * 2) * TAU + rows[1][0] * 2.4; const [a, b] = [Math.cos(t) * 0.031 * f, Math.sin(t) * 0.031 * f]; m.box('chrome', ...P(a, -top - 0.004, c0 + b), 0.004, 0.018, 0.004, { sh: 1.8, faces: 'nsew' }); }
  // The handle's a crook, and it's the inside of its curve that's on the rail. The paper ones have a loop of string.
  if (kind === 'paper') { cord(m, 'rope', [[0, -0.1, 0.011], [0, 0.0, 0.0165], [0, 0.0145, 0], [0, 0.0, -0.0165], [0, -0.1, -0.011]].map((q) => P(...q)), 0.0035, { sh: 1.1, n: 3 }); m.tube(K.hook, ...P(0, -top + 0.02, 0), 0.012, 0.1, { seg: 6, sh: 0.9 }); } else { const y0 = 0.0125 + 0.0105 - R; const h = [[0, -top - 0.02, -R], [0, y0 - 0.03, -R]]; for (let i = 0; i <= 7; i++) { const t = Math.PI * (1 - i / 7 * 1.08); h.push([0, y0 + Math.sin(t) * R, Math.cos(t) * R]); } cord(m, K.hook, h.map((q) => P(...q)), 0.0105, { sh: K.hs, n: level() > 1 ? 6 : 4 }); m.tube('chrome', ...P(0, -top + 0.012, -R), 0.0125, 0.016, { seg: 6, sh: 1.4 }); }
  if (tag) label(m, put(...P(0, -top + 0.02, c0 + 0.012), turn + 0.4 + r * 2), { long: 0.05, k: 0.8 });
}
// The light where they're made: a lamp on each side of the rail, a bit further up.
const NEAR = () => Object.assign([{ x: 0, y: 1.5, z: 1.7, i: 0.95, k: 0.24, long: 4, across: true }, { x: 0, y: 1.5, z: -1.7, i: 0.95, k: 0.24, long: 4, across: true }], { amb: 0.08 });
// A rail's worth of them, 4.5 meters.
function chunk(kind, lod, seed, w = CH, n = EACH) { const m = make(); const r = dice(seed); for (let i = 0; i < n; i++) { const [a, b, c, d] = [r(), r(), r(), r()]; if (d < 0.05) continue; hung(m, -w / 2 + (i + 0.5 + (a - 0.5) * 0.3) * w / n, 0, 0, d > 0.94 && w === CH ? KINDS[Math.floor(b * 3)] : kind, { lod, turn: b < 0.8 ? (c - 0.5) * 0.7 + (b < 0.4 ? Math.PI : 0) : c * 6, r: c }); } return paint(m, NEAR()); }

// ── the hall ──
// How high the ceiling is: eight ribs that come down from the middle, and the cloth is stretched between them.
const TOP = 15.6; const RIB = (r) => TOP - 8.8 * (r / 34) ** 1.75; const N8 = 8;
export const ceiling = (x, z) => { const dz = z - MID; const r = Math.hypot(x, dz); const t = ((Math.atan2(dz, x) / TAU * N8) % 1 + 1) % 1; const w = TAU / N8; const chord = Math.cos(w / 2) / Math.cos((t - 0.5) * w); return RIB(r / chord) + Math.min(1, r / 6) * 0.35 * Math.sin(t * Math.PI); };
const LAMPS = () => { const L = []; for (const z of [-3.2, -9.4, -15.8, -36.2, -42.6]) L.push([0, z]); for (const [x, z] of [[-4.4, -21.6], [4.6, -30.4], [4.6, -21.6], [-4.4, -30.4]]) L.push([x, z]); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { L.push([s * (k % 2 ? 9.2 : 7.4), rowZ(1.5 + k * 3.3)]); L.push([s * (k % 2 ? 17 : 14.8), rowZ(0.5 + k * 3.7)]); } return Object.assign(L.map(([x, z], i) => ({ x, y: 4.3, z, i: i < 9 ? 1.75 : 1.5, k: 0.21, far2: 500 })), { amb: 0.018 }); };

export function hall(G, { row = 14, side = 1, slot = 3, kind = 'black', seed = 1 } = {}) {
  const L = LAMPS(); const items = []; const add = (m, o) => { const it = G.mesh(m, { cast: false, ...o }); items.push(it); return it; }; const racks = []; const todo = []; const r = dice(seed + 5); const Z = -DEEP; const doorZ = doorAt(row); const hook = hookAt(slot, r()); const X = side * (AISLE + PC * (hook + 0.5));
  const walls = [block(-W - 0.2, W + 0.2, Z - 0.2, Z), { x: -W - 0.1, z: Z / 2, hw: 0.1, hd: DEEP / 2 + 0.2, ry: 0 }, { x: W + 0.1, z: Z / 2, hw: 0.1, hd: DEEP / 2 + 0.2, ry: 0 }, block(-W, -1.1, -0.06, 0.06), block(1.1, W, -0.06, 0.06)]; for (let i = 0; i < ROWS; i++) for (const s of [-1, 1]) { const a = AISLE + from(i) * CH; walls.push({ x: s * (a + LONG) / 2, z: rowZ(i), hw: (LONG - a) / 2 + 0.06, hd: 0.17, ry: 0 }); } for (const z of PILLARS) for (const s of [-1, 1]) walls.push({ x: s * (W - 0.1), z, hw: PW[0] / 2, hd: PW[1] / 2, ry: 0 });
  // The floor, the walls, and a wet-looking gutter along both of them.
  todo.push(() => { const m = make(); grid(m, 'screed', (u, v) => [u, 0, -v], [-W, W], [0, DEEP], [0, 1, 0], { step: 1.15, vs: [], sh: 1 }); add(paint(m, L)); });
  todo.push(() => { const m = make(); const o = { step: 1.5 }; const g = (P, u, n, holes = []) => { grid(m, 'concrete', P, u, [0, 1.2], n, { ...o, holes, sh: 0.6 }); grid(m, 'concrete', P, u, [1.2, 13.5], n, { ...o, step: 1.9, holes, sh: (a, h2) => 1 / (1 + Math.max(0, h2 - 3) * 0.2) }); };
    for (const s of [-1, 1]) g((u, h) => [s * W, h, -u], [0, DEEP], [-s, 0, 0], s === side ? [[-doorZ - DW / 2, -doorZ + DW / 2, 0, DH]] : []); g((u, h) => [u, h, Z], [-W, W], [0, 0, 1]); g((u, h) => [u, h, 0], [-W, W], [0, 0, -1], [[-1.1, 1.1, 0, 2.4]]); for (const e of [-1, 1]) m.box('iron', e * 1.13, 1.2, -0.03, 0.07, 2.4, 0.08, { sh: 1.6 }); m.box('iron', 0, 2.43, -0.03, 2.34, 0.07, 0.08, { sh: 1.6 }); for (const z of PILLARS) for (const s of [-1, 1]) { m.box('concrete', s * (W - 0.1), 6.4, z, PW[0], 12.8, PW[1], { sh: 0.9, faces: 'nsew' }); m.box('concrete', s * (W - 0.1), 0.09, z, PW[0] + 0.06, 0.18, PW[1] + 0.06, { sh: 0.6, faces: 'nsewt' }); }
    frame(m, side * W, 0, doorZ, -side * Math.PI / 2); add(paint(m, L)); });
  // ── the ceiling ──
  todo.push(() => { const m = make(); const R = 36; const [nr, nt] = [15, 6]; const C = (k, u, j) => { const a = (k + u) / N8 * TAU; const q = j / nr * R; const [x, z] = [Math.cos(a) * q * Math.cos(Math.PI / N8) / Math.cos((u - 0.5) * TAU / N8), Math.sin(a) * q * Math.cos(Math.PI / N8) / Math.cos((u - 0.5) * TAU / N8)]; return [x, ceiling(x, z + MID), z + MID]; };
    for (let k = 0; k < N8; k++) for (let j = 0; j < nr; j++) for (let i = 0; i < nt; i++) { const p = [C(k, i / nt, j), C(k, (i + 1) / nt, j), C(k, (i + 1) / nt, j + 1), C(k, i / nt, j + 1)]; if (p.every((q) => Math.abs(q[0]) > W + 3 || q[2] > 3 || q[2] < Z - 3)) continue; const s = (u) => 1.5 * (0.62 + 0.38 * Math.sin(u * Math.PI)); const n = [0, -1, 0]; const uv = p.map((q) => [q[0] / 3, q[2] / 3]); const S = [s(i / nt), s((i + 1) / nt), s((i + 1) / nt), s(i / nt)]; m.tri('knit', p[0], p[1], p[2], uv[0], uv[1], uv[2], [S[0], S[1], S[2]], n); if (j) m.tri('knit', p[0], p[2], p[3], uv[0], uv[2], uv[3], [S[0], S[2], S[3]], n); else m.tri('knit', p[0], p[2], p[3], uv[0], uv[2], uv[3], [S[0], S[2], S[3]], n); }
    // The ribs, and what holds them open.
    for (let k = 0; k < N8; k++) { const a = k / N8 * TAU; const [c, s] = [Math.cos(a), Math.sin(a)]; const q = (rr, d) => [c * rr, RIB(rr) - d, MID + s * rr]; const rib = []; for (let i = 0; i <= 14; i++) rib.push(q(0.5 + i * 2.45, 0.2)); cord(m, 'iron', rib, 0.16, { sh: 8, n: 5 }); cord(m, 'iron', [[c * 0.8, 9.4, MID + s * 0.8], q(9, 1.6), q(16.5, 0.25)], 0.1, { sh: 8, n: 5 }); for (let i = 3; i < 13; i += 3) m.tube('iron', ...q(0.5 + i * 2.45, 0.2), 0.24, 0.24, { seg: 6, sh: 3 }); }
    add(paint(m, Object.assign(L.map((l) => ({ ...l, i: l.i * 0.085, k: 0.016, far2: 1200 })), { amb: 0.004 }))); });
  // The handle of it, and the tag.
  todo.push(() => { const m = make(); const P = put(0, 0, MID); const Q = 0.46; turned(m, 'iron', P, [[2.9, Q * 0.86], [3.2, Q * 0.86], [9, Q * 0.8], [TOP, Q * 0.8]], { seg: 18, sh: 1.9 }); turned(m, 'enamel', P, [[8.7, 0.62], [8.8, 0.95], [9.7, 0.95], [9.9, 0.62]], { seg: 16, sh: 0.8, caps: '01' }); turned(m, 'iron', P, [[2.86, 0.53], [2.9, 0.56], [3.25, 0.56], [3.3, 0.53]], { seg: 18, sh: 3, caps: '01' });
    const hook = [[0, 2.9, 0]]; const R = 1.45; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 + i / 12); hook.push([R + R * Math.cos(a), 2.15 + R * Math.sin(a), 0]); } hook.push([2 * R, 2.75, 0]); cord(m, 'varnish', hook.map((q) => P(...q)), Q, { sh: 2, n: 16 }); turned(m, 'varnish', P, [[2.75, Q], [2.98, Q * 0.86], [3.06, Q * 0.45], [3.08, 0.01]], { seg: 16, sh: 2, a: 2 * R });
    const T = put(-0.1, 0, MID + 0.6, 0, -0.03); cord(m, 'rope', [[0.0, 4.2, -Q * 0.5], [-0.32, 3.6, -0.2], [-0.5, 2.7, 0]].map((q) => T(...q)), 0.022, { sh: 1, n: 5 }); const b = (x, y, w, h, mat, s, d = 0) => m.box(mat, ...T(x, y, d), w, h, 0.022, { sh: s }); b(-0.5, 2.0, 0.78, 1.3, 'white', 0.8); for (const [y, w] of [[2.3, 0.5], [2.1, 0.58], [1.9, 0.36]]) b(-0.52 - (0.58 - w) / 2, y, w, 0.07, 'dark', 3, 0.016); m.tube('iron', ...T(-0.5, 2.56, 0.012), 0.05, 0.03, { axis: 'z', seg: 9, sh: 3 }); add(paint(m, L)); const d = make(); shadow(d, 1.45, MID, 4.4, 2.2, { k: 0.9 }); add(d, { decal: true }); });
  walls.push(block(-0.56, 3.5, MID - 0.56, MID + 0.56)); walls.push(block(-1.05, -0.2, MID + 0.45, MID + 0.72));
  // ── the lamps ──
  todo.push(() => { const m = make(); for (const l of L) { const P = put(l.x, l.y, l.z); turned(m, 'enamel', P, [[0.3, 0.05], [0.26, 0.09], [0.12, 0.2], [0.02, 0.3], [0, 0.31]], { seg: 12, sh: 0.5 }); turned(m, 'glow', P, [[0.03, 0.27], [0.06, 0.01]], { seg: 10, caps: '1' }); m.tube('dark', l.x, (l.y + 0.3 + ceiling(l.x, l.z)) / 2, l.z, 0.012, ceiling(l.x, l.z) - l.y - 0.3, { seg: 4, sh: 6, cap: false }); } for (const [k, l] of [...m.parts]) if (k !== 'glow') for (let i = 8; i < l.length; i += 9) l[i] *= 0.35; add(paint(m, L)); });
  // ── the racks ──
  // Round rail, square posts with a foot across, and gussets where they're welded together. Hers is at `hook`.
  const mesh3 = {}; const Q3 = level(); const many = Math.round(EACH * [0.6, 1, 1][Q3]); KINDS.forEach((k, i) => [0, 1, 2].forEach((lod) => todo.push(() => { (mesh3[k] ||= [])[lod] = G.mesh(chunk(k, lod, 11 + i, CH, many), { cast: false }); })));
  ['black1', 'black2', 'ears1', 'ears2'].forEach((k, i) => [0, 1, 2].forEach((lod) => todo.push(() => { (mesh3[k] ||= [])[lod] = G.mesh(chunk(k.slice(0, -1), lod, 23 + i, PC, k[0] === 'e' ? 5 : 4), { cast: false }); }))); const own = [];
  for (let i = 0; i < ROWS; i++) for (const s of [-1, 1]) todo.push(() => {
    const z = rowZ(i); const m = make(); const a = AISLE + from(i) * CH; const n = Math.round((LONG - a) / 1.5); const mid = s * (a + LONG) / 2; const len = LONG - a;
    for (const y of RAILS) m.tube('iron', mid, y, z, 0.0125, len, { axis: 'x', seg: Q3 > 1 ? 8 : 5, sh: 2.6, cap: false }); for (let k = 0; k <= n; k++) { if (k % 3 && k !== n) continue; const x = s * (a + k * 1.5); m.box('iron', x, 1.2, z, 0.045, 2.4, 0.045, { sh: 2, faces: 'nsewt' }); m.box('iron', x, 0.02, z, 0.05, 0.03, 0.5, { sh: 2, faces: 'nsewt' }); if (Q3 > 1) { for (const e of [-1, 1]) { m.tri('iron', [x, 0.035, z + e * 0.022], [x, 0.035, z + e * 0.16], [x, 0.2, z + e * 0.022], [0, 0], [0.1, 0], [0, 0.1], 2.4, [1, 0, 0]); m.tri('iron', [x, 0.035, z + e * 0.022], [x, 0.2, z + e * 0.022], [x, 0.035, z + e * 0.16], [0, 0], [0, 0.1], [0.1, 0], 2.4, [-1, 0, 0]); m.box('dark', x, 0.004, z + e * 0.23, 0.07, 0.008, 0.06, { sh: 2 }); } for (const y of RAILS) m.box('iron', x, y, z, 0.075, 0.05, 0.05, { sh: 2.8, faces: 'nsewtb' }); } }
    m.box('gray', mid, 0.05, z, len - 0.06, 0.06, 0.3, { sh: 0.5, faces: 'nsew' }); m.box('dark', mid, 0.079, z, len - 0.06, 0.002, 0.3, { sh: 1.4, faces: 't' }); m.box('iron', mid, 2.39, z, len, 0.02, 0.05, { sh: 2, faces: 'nstb' });
    // A plate over each month, one at the end of the row, and there are lines on all of them.
    for (let q = from(i) ? 2 : 0; q < 6; q++) { const x = bayX(s, q); m.box('white', x, 2.52, z, 0.44, 0.17, 0.014, { sh: 0.75, faces: 'nsewt' }); for (const e of [-1, 1]) { m.box('iron', x + e * 0.17, 2.415, z, 0.016, 0.05, 0.01, { sh: 2.4, faces: 'nsew' }); m.box('dark', x - e * 0.05, 2.53, z + e * 0.009, 0.2 + 0.03 * ((q * 5) % 4), 0.035, 0.002, { sh: 3, faces: e > 0 ? 's' : 'n' }); } }
    const x = s * (a - 0.03); m.box('white', x, 1.62, z, 0.016, 0.62, 0.4, { sh: 0.85 }); for (const [y, w, h] of [[1.76, 0.22, 0.1], [1.58, 0.26, 0.03], [1.51, 0.18, 0.03]]) m.box('dark', x - s * 0.01, y, z + s * (0.13 - w / 2) * -1, 0.003, h, w, { sh: 3, faces: s > 0 ? 'w' : 'e' }); add(paint(m, L));
    const hang = (kd, x, y, w, t, e) => { const v = r(); const it = { ...mesh3[kd][2], m: null, tint: light(L, x, y - 0.4, z, null, 1.15 - 0.25 * t) }; const q = { it, kd, x, y, z, ry: v < 0.5 ? 0 : Math.PI, i, s, t, w, lod: 2, ph: x * 0.31 + z * 0.23 + v, hit: -99, ...e }; items.push(it); racks.push(q); return q; };
    if (i === row && s === side) { for (let k = 0; k < CHUNKS * 5; k++) for (let t = 0; t < 2; t++) if (k !== hook) own.push(hang(`${t ? 'ears' : 'black'}${1 + Math.floor(r() * 2)}`, s * (AISLE + PC * (k + 0.5)), RAILS[t], PC, t, { k })); return; }
    for (let c = from(i); c < CHUNKS; c++) for (let t = 0; t < 2; t++) hang(KINDS[kindAt(i, Math.floor(r() * 9), row)], s * (AISLE + CH * (c + 0.5)), RAILS[t], CH, t, {});
  });
  // Hers. It's wet, and it's got a tag, so there's a puddle under it. And next to it, lower down, there's a hat.
  const spot = { x: X, y: RAILS[0], z: rowZ(row), row, side, slot, hook, doorZ, doorX: side * W, kind }; const wet = (d, x, z, q, k = 1) => { const R = (t) => q * (0.8 + 0.2 * Math.sin(t * 3 + 1) + 0.12 * Math.sin(t * 5 + 2)); for (let i = 0; i < 26; i++) { const [a, b] = [i / 26 * TAU, (i + 1) / 26 * TAU]; const Q = (t) => [x + Math.cos(t) * R(t), 0.0035, z + Math.sin(t) * R(t) * k]; d.tri('shade', [x, 0.0035, z], Q(a), Q(b), [0.5, 0.5], [0.5, 0.36], [0.5, 0.36], 1.4); } };
  todo.push(() => { const m = make(); mine_(m, kind); S.mine = add(paint(m, NEAR()), { m: mat4.at(X, RAILS[0], spot.z), tint: kind === 'black' ? [5, 5, 5] : [2.6, 2.6, 2.6] }); const h = make(); straw(h, put(0, 0, 0)); cord(h, 'chrome', [[0, 0.004, 0.0], [0, 0.0145, 0], [0, 0.0, -0.0145], [0, -0.012, -0.006]].map((p) => p), 0.0016, { sh: 1.4, n: 3 }); S.hat = add(paint(h, NEAR()), { m: mat4.at(X + 0.24, RAILS[1], spot.z, 0), tint: [1.25, 1.25, 1.25] });
    const d = make(); for (const e of [-1, 1]) wet(d, X + e * 0.05, spot.z + e * 0.42, 0.34, 0.62); let [x, z] = [X, spot.z + 0.55]; for (let i = 0; i < 26; i++) { x += side * (0.2 + r() * 0.4); z = doorZ - 0.15 + (r() - 0.5) * 0.5; if (Math.abs(x) > W - 0.6) break; wet(d, x, z, 0.02 + r() * 0.05); } add(d, { decal: true }); });
  // The drops come in from the shelves, and they go as far as the handle in the middle, and there's one that isn't hers around it.
  todo.push(() => { const d = make(); let z = -0.5; while (z > MID + 2.2) { wet(d, 0.3 * Math.sin(z * 0.7) + (r() - 0.5) * 0.3, z, 0.014 + r() ** 2 * 0.05); z -= 0.3 + r() * 0.6; } wet(d, 0.2, MID + 1.3, 0.7, 0.7); add(d, { decal: true }); });
  // A child's umbrella on the floor of the aisle, and it's open. It's still rocking when she comes in.
  const openZ = rowZ(4) + PITCH / 2; todo.push(() => { const m = make(); opened(m, put(0, 0, 0)); S.open = add(paint(m, Object.assign([{ x: 0.4, y: 2.2, z: 1.2, i: 2.2, k: 0.2 }], { amb: 0.2 })), { m: mat4.at(0.75, 0, openZ, 0.6), tint: light(L, 0.75, 0.4, openZ, null, 0.6) }); const d = make(); shadow(d, 0.75, openZ, 1.2, 1.2, { k: 0.6 }); add(d, { decal: true }); }); walls.push({ x: 0.75, z: openZ, hw: 0.4, hd: 0.4, ry: 0 });
  const S = { items, walls, L, racks, own, spot, mine: null, openAt: [0.75, openZ], lights: L.slice(0, 5).map((l) => ({ x: l.x, y: l.y - 0.1, z: l.z, i: 1.1, k: 0.3, far: 30, cast: false })), gapAt: null, gapK: 0,
    // What's been made since the last time belongs to this place from then on, or else it'd stay where it was made while everything around it moves.
    known: 0, more(ms, E) { const t = performance.now(); while (todo.length && performance.now() - t < ms) { todo.shift()(); const l = items.splice(S.known); if (E) for (const it of l) E.add(S, it); else items.push(...l); S.known = items.length; } if (!todo.length) S.set(); return !todo.length; },
    set() { for (const q of racks) { q.it.m = mat4.at(q.x, q.y, q.z, q.ry); q.was = 0; } },
    brush(x, t) { for (const q of own) if (Math.abs(q.x - x) < PC * 0.6 && t - q.hit > 1.5) q.hit = t; },
    part(x, k) { S.gapAt = x; S.gapK = k; },
    // Somebody on that side of the rack (s) picks up the hat and turns it to where they can see it.
    lift(k, s) { S.hat.m = mat4.at(X + 0.24, RAILS[1] + 0.17 * k, spot.z + s * 0.16 * k, (s < 0 ? Math.PI : 0.9) * k, 0.14 * k); },
    // sway: how far they go. They're all a bit later than the ones next to them.
    tick(E, t, sway) {
      const { cam } = E; for (const q of racks) {
        const d = Math.hypot(Math.max(0, Math.abs(cam.x - q.x) - q.w / 2), cam.z - q.z) * (Q3 ? 1 : 1.4); const lod = d < (q.lod === 0 ? 3.9 : 3.5) ? 0 : d < (q.lod < 2 ? 9.6 : 9) ? 1 : 2; if (lod !== q.lod) { const g = mesh3[q.kd][lod]; q.it.vb = g.vb; q.it.batches = g.batches; q.it.ball = g.ball; q.lod = lod; }
        const u = t - q.hit; const b = u < 6 ? 0.34 * Math.exp(-u / 1.3) * Math.sin(u * 6.5) : 0; const g = q.t && S.gapAt != null && S.gapK > 0.002 && Math.abs(q.x - S.gapAt) < PC * 1.2 && q.k != null ? S.gapK : 0;
        const a = (sway ? sway * Math.sin(t * 2.1 + q.ph) + sway * 0.35 * Math.sin(t * 3.3 + q.ph * 2.3) : 0) + b; if (a || g || q.was) { q.it.m = mat4.at(q.x, q.y, q.z, q.ry, q.ry ? -a : a); q.was = a || g; if (g) { const e = q.x < S.gapAt ? -1 : 1; const k = 1 - 0.42 * g; q.it.m = mat4.mul(mat4.at(q.x + e * PC * (1 - k) / 2, q.y, q.z, q.ry, q.ry ? -a : a), [k, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); } }
      }
      if (S.mine?.on) S.mine.m = mat4.at(X, RAILS[0], spot.z, 0, sway * Math.sin(t * 2.1 + X * 0.31));
    } };
  return S;
}
// Hers, a bit bigger than the others are, so that it's easy to see that it's a different one. It still clears the rail that's under it.
export function mine_(m, kind, k = 1.08) { if (kind === 'black') { rolled(kit(m, put(0, 0.018 - 0.905 * k, -0.034, Math.PI / 2, 0, 0, k))); label(m, put(0.02, -0.16, 0.0), { long: 0.07, k: 1.5 }); return m; } const q = make(); hung(q, 0, 0, 0, kind, { n: 9, r: 0.9, tag: false }); label(q, put(0.02, -0.14, 0.0), { long: 0.07, k: 1.4 }); for (const [mat, l] of q.parts) { const to = m.list(mat); for (let i = 0; i < l.length; i += 9) to.push(l[i] * k, 0.02 + (l[i + 1] - 0.02) * k, l[i + 2] * k, l[i + 3], l[i + 4], l[i + 5], l[i + 6], l[i + 7], l[i + 8]); } return m; }
// It's open, it's small, and it's lying on two of its ribs and the end of its handle, the way that they do when somebody lets go of one. It's got ears.
function opened(m, P0) { const T = put(0, 0.355, 0, 0, 0.846); const P = (a, b, c) => P0(...T(a, b, c)); const n = 8; const R = 0.5; const rib = (k, u, d = 0) => { const t = (k + 0.5) / n * TAU; const q = R * u; return P(Math.cos(t) * q, 0.24 * Math.sqrt(1 - u * u * 0.82) - 0.1 - d, Math.sin(t) * q); }; const st = level() > 1 ? 6 : 3;
  for (let k = 0; k < n; k++) for (let j = 0; j < st; j++) { const [u0, u1] = [j / st, (j + 1) / st]; for (const s of [0, 1]) { const d = s * 0.006; /* the inside's a bit further in, or the two of them flicker */ const p = [rib(k, u0, d), rib(k + 1, u0, d), rib(k + 1, u1, d), rib(k, u1, d)]; m.quad('glaze', ...(s ? p.reverse() : p), { sh: (k % 2 ? 0.95 : 0.6) * (s ? 0.45 : 1) }); } }
  for (let k = 0; k < n; k++) { cord(m, 'chrome', [0, 0.35, 0.7, 1].map((u) => rib(k, u)), 0.0024, { sh: 1.4, n: 3 }); const t = (k + 0.5) / n * TAU; cord(m, 'chrome', [P(0, -0.08, 0), P(Math.cos(t) * R * 0.45, 0.112, Math.sin(t) * R * 0.45)], 0.002, { sh: 1.2, n: 3 }); }
  m.tube('chrome', ...P(0, 0.16, 0), 0.007, 0.05, { seg: 6, sh: 1.4, rx: 0.846 }); cord(m, 'chrome', [P(0, 0.14, 0), P(0, -0.42, 0)], 0.0045, { sh: 1.4, n: 5 }); const h = [[0, -0.4, 0], [0, -0.47, 0]]; for (let i = 0; i <= 7; i++) { const a = Math.PI * i / 7; h.push([0.03 - Math.cos(a) * 0.03, -0.49 - Math.sin(a) * 0.03, 0]); } cord(m, 'enamel', h.map((q) => P(...q)), 0.0085, { sh: 1.4, n: 6 });
  for (const e of [-1, 1]) for (const s of [1, -1]) m.tri('glaze', ...(s > 0 ? [0, 1, 2] : [0, 2, 1]).map((i) => P(...[[e * 0.1, 0.125, 0.0], [e * 0.26, 0.09, 0.0], [e * 0.21, 0.25, 0.0]][i])), [0, 0], [0.1, 0], [0, 0.1], 1.1); }
