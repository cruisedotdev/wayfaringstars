// Where the umbrellas are kept, for lost and found (Agnes Khan's horror; docs/khan/HORROR17.md): a hall with rows of racks, and the ceiling of it.
//
//   hall(G, o) → { items, walls, lights, L, racks, more(ms), … }    o: { row, side, slot }: where hers is. row counts from the way in, side: -1 is January to June, slot: 0 to 5 is which month
//   The way in's at 0, 0, and it goes toward -z. The aisle in the middle's AISLE wide to each side, and a row goes from there to LONG, along x.
//   rowZ(i), bayX(side, month): where they are.  tick(E, t, sway): turns the ones that are close to her into the good ones, and swings them
//
// An umbrella hangs from a rail by its handle. A chunk is 4.5 meters of one rail with 22 of them on it, and it's one mesh, in three grades. The good one's only for what's right next to her.
import { mat4 } from '../gl.js';
import { at as put, cord } from '../models.js';
import { make, grid, wall, block, frame, lining, shadow } from '../stands.js';
import { turned } from '../shape.js';
import { rolled } from '../outdoor.js';
import { kit } from '../curb.js';
import { DW, DH } from '../halls.js';
import { clamp, dist } from '../view.js';
import { dice, paint, light } from './stairs_kit.js';

export const AISLE = 2; export const ROWS = 21; const PITCH = 2.1; const FIRST = -5; const CH = 4.5; const CHUNKS = 4; export const LONG = AISLE + CH * CHUNKS; export const W = LONG + 1.35; export const DEEP = -FIRST + PITCH * (ROWS - 1) + 4; const MID = FIRST - PITCH * 10; const OPEN = [8, 12]; // those rows start further out, because of what's in the middle
const RAILS = [2.12, 1.1]; const EACH = 22; const TAU = Math.PI * 2;
export const rowZ = (i) => FIRST - PITCH * i; export const bayX = (side, m) => side * (AISLE + 1.5 + m * 3); export const CENTER = MID;
const from = (i) => (i >= OPEN[0] && i <= OPEN[1] ? 1 : 0);
// ── what they look like ──
const KINDS = ['plastic', 'black', 'paper', 'ears']; const kindOf = (i, k) => { const v = i + (k % 3) * 0.8; return v < 4.6 ? 0 : v < 11.6 ? 1 : v < 17.4 ? 2 : 3; };
const LOOK = { plastic: { mat: 'white', sh: 0.62, long: 0.86, fat: 0.9, hook: 'enamel', hs: 0.9 }, black: { mat: 'leather', sh: 0.62, long: 0.9, fat: 1.05, hook: 'varnish', hs: 1 }, paper: { mat: 'paper', sh: 0.55, long: 0.78, fat: 1.25, hook: 'wood', hs: 0.9 }, ears: { mat: 'glaze', sh: 0.62, long: 0.6, fat: 1.15, hook: 'enamel', hs: 1.1 } };
// One of them, hanging from 0, 0, 0. lod 0 is the good one. turn: which way it's facing. The rail's along x.
export function hung(m, x, y, z, kind, { lod = 0, turn = 0, r = 0.5, tag = true, n = 5 } = {}) {
  const K = LOOK[kind]; const P = put(x, y, z, turn); const l = K.long * (0.95 + 0.1 * r); const f = K.fat; const sh = K.sh * (0.85 + 0.3 * r); const top = kind === 'paper' ? 0.1 : 0.15;
  const rows = lod ? [[-top, 0.016], [-top - (l - top) * 0.3, 0.036 * f], [-l + 0.05, 0.012 * f]] : [[-top, 0.011], [-top - 0.05, 0.03 * f], [-top - (l - top) * 0.45, 0.036 * f], [-top - (l - top) * 0.5, 0.029 * f], [-l + 0.06, 0.016 * f], [-l, 0.004]]; const seg = lod === 2 ? 0 : lod ? 3 : n;
  if (lod === 2) { for (const a of [0, Math.PI / 2]) { const [c, s] = [Math.cos(a) * 0.031 * f, Math.sin(a) * 0.031 * f]; m.quad(K.mat, P(-c, -l + 0.04, -s), P(c, -l + 0.04, s), P(c, -top, s), P(-c, -top, -s), { sh: sh * 0.92, uv: [0, 0, 0.1, 1] }); } return; }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < seg; i++) { const [a, b] = [i / seg * TAU, (i + 1) / seg * TAU]; const [[y0, r0], [y1, r1]] = [rows[j], rows[j + 1]]; const Q = (t, q, h) => P(Math.cos(t + h * 3) * q, h, Math.sin(t + h * 3) * q); const s = sh * (lod ? 1 : 0.72 + 0.5 * ((i * 2) % 5) / 4); m.quad(K.mat, Q(a, r1, y1), Q(b, r1, y1), Q(b, r0, y0), Q(a, r0, y0), { sh: s, uv: [i / seg * 0.2, -y1, (i + 1) / seg * 0.2, -y0] }); }
  if (kind === 'ears' && !lod) for (const e of [-1, 1]) m.tri(K.mat, P(e * 0.012, -l + 0.12, 0), P(e * 0.06, -l + 0.1, 0), P(e * 0.034, -l + 0.02, 0), [0, 0], [0.05, 0], [0, 0.05], sh * 1.4);
  // The handle: a hook over the rail, or a loop of string on the paper ones.
  if (lod) { m.quad(K.hook, P(-0.011, -top, 0), P(0.011, -top, 0), P(0.011, 0.03, 0), P(-0.011, 0.03, 0), { sh: K.hs }); return; }
  if (kind === 'paper') { cord(m, 'rope', [[0, -0.1, 0.012], [0, 0.0, 0.026], [0, 0.026, 0], [0, 0.0, -0.026], [0, -0.1, -0.012]].map((q) => P(...q)), 0.004, { sh: 1.1, n: 3 }); m.tube(K.hook, ...P(0, -top + 0.02, 0), 0.012, 0.1, { seg: 5, sh: 0.9 }); } else cord(m, K.hook, [[0, -top - 0.02, -0.03], [0, -0.02, -0.03], [0, 0.028, -0.008], [0, 0.02, 0.028], [0, -0.03, 0.036]].map((q) => P(...q)), 0.0115, { sh: K.hs, n: 4 });
  if (tag) { const a = 0.6 + r * 2; const c = [Math.cos(a) * 0.05, Math.sin(a) * 0.05]; m.quad('white', P(c[0] - 0.022, -top - 0.13, c[1]), P(c[0] + 0.022, -top - 0.13, c[1]), P(c[0] + 0.022, -top - 0.06, c[1]), P(c[0] - 0.022, -top - 0.06, c[1]), { sh: 1.15 }); }
}
// The light where they're made: a lamp on each side of the rail, a bit further up.
const NEAR = () => Object.assign([{ x: 0, y: 1.5, z: 1.7, i: 0.95, k: 0.24, long: 4, across: true }, { x: 0, y: 1.5, z: -1.7, i: 0.95, k: 0.24, long: 4, across: true }], { amb: 0.08 });
// A rail's worth of them, 4.5 meters.
function chunk(kind, lod, seed) { const m = make(); const r = dice(seed); const n = EACH; for (let i = 0; i < n; i++) { const [a, b, c, d] = [r(), r(), r(), r()]; if (d < 0.05) continue; hung(m, -CH / 2 + (i + 0.5 + (a - 0.5) * 0.3) * CH / n, 0, 0, d > 0.94 ? KINDS[Math.floor(b * 3)] : kind, { lod, turn: b < 0.8 ? (c - 0.5) * 0.7 + (b < 0.4 ? Math.PI : 0) : c * 6, r: c }); } return paint(m, NEAR()); }

// ── the hall ──
// How high the ceiling is: eight ribs that come down from the middle, and the cloth is stretched between them.
const TOP = 15.6; const RIB = (r) => TOP - 8.8 * (r / 34) ** 1.75; const N8 = 8;
export const ceiling = (x, z) => { const dz = z - MID; const r = Math.hypot(x, dz); const t = ((Math.atan2(dz, x) / TAU * N8) % 1 + 1) % 1; const w = TAU / N8; const chord = Math.cos(w / 2) / Math.cos((t - 0.5) * w); return RIB(r / chord) + Math.min(1, r / 6) * 0.35 * Math.sin(t * Math.PI); };
const LAMPS = () => { const L = []; for (const z of [-3.2, -9.4, -15.8, -36.2, -42.6]) L.push([0, z]); for (const [x, z] of [[-4.4, -21.6], [4.6, -30.4], [4.6, -21.6], [-4.4, -30.4]]) L.push([x, z]); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { L.push([s * (k % 2 ? 9.2 : 7.4), rowZ(1.5 + k * 3.3)]); L.push([s * (k % 2 ? 17 : 14.8), rowZ(0.5 + k * 3.7)]); } return Object.assign(L.map(([x, z], i) => ({ x, y: 4.3, z, i: i < 9 ? 1.75 : 1.5, k: 0.21, far2: 500 })), { amb: 0.018 }); };

export function hall(G, { row = 14, side = 1, slot = 3, kind = 'black', seed = 1 } = {}) {
  const L = LAMPS(); const items = []; const add = (m, o) => { const it = G.mesh(m, { cast: false, ...o }); items.push(it); return it; }; const racks = []; const todo = []; const r = dice(seed + 5); const Z = -DEEP; const doorZ = rowZ(row) + PITCH / 2;
  const walls = [block(-W - 0.2, W + 0.2, Z - 0.2, Z), { x: -W - 0.1, z: Z / 2, hw: 0.1, hd: DEEP / 2 + 0.2, ry: 0 }, { x: W + 0.1, z: Z / 2, hw: 0.1, hd: DEEP / 2 + 0.2, ry: 0 }, block(-W, -1.1, -0.06, 0.06), block(1.1, W, -0.06, 0.06)]; for (let i = 0; i < ROWS; i++) for (const s of [-1, 1]) { const a = AISLE + from(i) * CH; walls.push({ x: s * (a + LONG) / 2, z: rowZ(i), hw: (LONG - a) / 2 + 0.06, hd: 0.17, ry: 0 }); }
  // The floor, the walls, and a wet-looking gutter along both of them.
  todo.push(() => { const m = make(); grid(m, 'screed', (u, v) => [u, 0, -v], [-W, W], [0, DEEP], [0, 1, 0], { step: 1.15, vs: [], sh: 1 }); add(paint(m, L)); });
  todo.push(() => { const m = make(); const o = { step: 1.5 }; const g = (P, u, n, holes = []) => { grid(m, 'concrete', P, u, [0, 1.2], n, { ...o, holes, sh: 0.6 }); grid(m, 'concrete', P, u, [1.2, 13.5], n, { ...o, step: 1.9, holes, sh: (a, h2) => 1 / (1 + Math.max(0, h2 - 3) * 0.2) }); };
    for (const s of [-1, 1]) g((u, h) => [s * W, h, -u], [0, DEEP], [-s, 0, 0], s === side ? [[-doorZ - DW / 2, -doorZ + DW / 2, 0, DH]] : []); g((u, h) => [u, h, Z], [-W, W], [0, 0, 1]); g((u, h) => [u, h, 0], [-W, W], [0, 0, -1], [[-1.1, 1.1, 0, 2.4]]); for (const e of [-1, 1]) m.box('iron', e * 1.13, 1.2, -0.03, 0.07, 2.4, 0.08, { sh: 1.6 }); m.box('iron', 0, 2.43, -0.03, 2.34, 0.07, 0.08, { sh: 1.6 }); for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) m.box('concrete', s * (W - 0.1), 6.4, MID + i * 5.6, 0.36, 12.8, 0.5, { sh: 0.9, faces: 'nsew' });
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
  const mesh3 = {}; KINDS.forEach((k, i) => [0, 1, 2].forEach((lod) => todo.push(() => { (mesh3[k] ||= [])[lod] = G.mesh(chunk(k, lod, 11 + i), { cast: false }); })));
  let plates = 0; for (let i = 0; i < ROWS; i++) for (const s of [-1, 1]) todo.push(() => {
    const z = rowZ(i); const m = make(); const a = AISLE + from(i) * CH; const n = Math.round((LONG - a) / 1.5); const mid = s * (a + LONG) / 2; const len = LONG - a;
    for (const y of RAILS) m.box('iron', mid, y - 0.008, z, len, 0.024, 0.024, { sh: 2.6, faces: 'nstb' }); for (let k = 0; k <= n; k++) { if (k % 3 && k !== n) continue; const x = s * (a + k * 1.5); m.box('iron', x, 1.2, z, 0.045, 2.4, 0.045, { sh: 2, faces: 'nsewt' }); m.box('iron', x, 0.02, z, 0.05, 0.03, 0.5, { sh: 2, faces: 'nsewt' }); } m.box('gray', mid, 0.05, z, len - 0.06, 0.06, 0.3, { sh: 0.5, faces: 'nsew' }); m.box('dark', mid, 0.079, z, len - 0.06, 0.002, 0.3, { sh: 1.4, faces: 't' }); m.box('iron', mid, 2.39, z, len, 0.02, 0.05, { sh: 2, faces: 'nstb' });
    // A plate over each month, one at the end of the row, and there are lines on all of them.
    for (let q = from(i) ? 2 : 0; q < 6; q++) { const x = bayX(s, q); m.box('white', x, 2.52, z, 0.44, 0.17, 0.014, { sh: 0.75, faces: 'nsewt' }); for (const e of [-1, 1]) m.box('dark', x - e * 0.05, 2.53, z + e * 0.009, 0.2 + 0.03 * ((q * 5) % 4), 0.035, 0.002, { sh: 3, faces: e > 0 ? 's' : 'n' }); plates += 1; }
    const x = s * (a - 0.012); m.box('white', x, 1.62, z, 0.016, 0.62, 0.4, { sh: 0.85 }); for (const [y, w, h] of [[1.76, 0.22, 0.1], [1.58, 0.26, 0.03], [1.51, 0.18, 0.03]]) m.box('dark', x - s * 0.01, y, z + s * (0.13 - w / 2) * -1, 0.003, h, w, { sh: 3, faces: s > 0 ? 'w' : 'e' }); add(paint(m, L));
    for (let c = from(i); c < CHUNKS; c++) { const cx = s * (AISLE + CH * (c + 0.5)); for (let t = 0; t < 2; t++) { const v = r(); const kd = KINDS[kindOf(i, Math.floor(v * 9))]; const it = { ...mesh3[kd][2], m: null, tint: light(L, cx, RAILS[t] - 0.4, z, null, 1.15 - 0.25 * t) }; items.push(it); racks.push({ it, kd, x: cx, y: RAILS[t], z, ry: v < 0.5 ? 0 : Math.PI, c, i, s, t, lod: 2, ph: cx * 0.31 + z * 0.23 + v }); } }
  });
  // Hers. It's wet, and it's got a tag, and so there's a puddle.
  const X = bayX(side, slot) + (r() - 0.5) * 1.1; const spot = { x: X, z: rowZ(row) + 0.36, row, side, slot, doorZ, doorX: side * W, kind }; let mine = null;
  todo.push(() => { const m = make(); mine_(m, kind); mine = add(paint(m, NEAR()), { m: mat4.at(X, RAILS[0] - 0.02, spot.z, 0), tint: kind === 'black' ? [6, 6, 6] : [3.6, 3.6, 3.6] }); const d = make(); const R = (t) => 0.42 * (0.8 + 0.2 * Math.sin(t * 3 + 1) + 0.12 * Math.sin(t * 5 + 2)); for (let i = 0; i < 26; i++) { const [a, b] = [i / 26 * TAU, (i + 1) / 26 * TAU]; const Q = (t) => [X + Math.cos(t) * R(t), 0.004, spot.z + 0.2 + Math.sin(t) * R(t) * 0.8]; d.tri('shade', [X, 0.004, spot.z + 0.3], Q(a), Q(b), [0.5, 0.5], [0.5, 0.36], [0.5, 0.36], 1.4); } add(d, { decal: true }); const b = make(); b.box('iron', X, RAILS[0] + 0.012, rowZ(row) + 0.2, 0.02, 0.014, 0.4, { sh: 3 }); b.box('iron', X, RAILS[0] + 0.03, rowZ(row) + 0.4, 0.02, 0.05, 0.014, { sh: 3 }); add(paint(b, L)); S.mine = mine; });
  const S = { items, walls, L, racks, spot, mine: null, lights: L.slice(0, 5).map((l) => ({ x: l.x, y: l.y - 0.1, z: l.z, i: 1.1, k: 0.3, far: 30, cast: false })), count: () => racks.length * 21,
    more(ms) { const t = performance.now(); while (todo.length && performance.now() - t < ms) todo.shift()(); if (!todo.length) S.set(); return !todo.length; },
    set() { for (const q of racks) { q.it.m = mat4.at(q.x, q.y, q.z, q.ry); q.was = 0; } },
    // sway: how far they go. They're all a bit later than the ones next to them.
    tick(E, t, sway) {
      const { cam } = E; for (const q of racks) {
        const d = Math.hypot(Math.max(0, Math.abs(cam.x - q.x) - CH / 2), cam.z - q.z); const lod = d < (q.lod === 0 ? 3.9 : 3.5) ? 0 : d < (q.lod < 2 ? 9.6 : 9) ? 1 : 2; if (lod !== q.lod) { const g = mesh3[q.kd][lod]; q.it.vb = g.vb; q.it.batches = g.batches; q.it.ball = g.ball; q.lod = lod; }
        const a = sway * Math.sin(t * 2.1 + q.ph) + sway * 0.35 * Math.sin(t * 3.3 + q.ph * 2.3); if (a || q.was) { q.it.m = mat4.at(q.x, q.y, q.z, q.ry, q.ry ? -a : a); q.was = a; }
      }
      if (S.mine?.on !== false && S.mine) S.mine.m = mat4.at(X, RAILS[0] - 0.02, spot.z, 0, sway * Math.sin(t * 2.1 + X * 0.31));
    } };
  return S;
}
// Hers, a bit bigger than the others are, so that it's easy to see that it's a different one.
export function mine_(m, kind, k = 1.32) { if (kind === 'black') { rolled(kit(m, put(0, -0.868 * k, 0, 0.3, 0, 0, k))); m.quad('white', [0.03, -0.42, 0.05], [0.09, -0.42, 0.05], [0.09, -0.32, 0.05], [0.03, -0.32, 0.05], { sh: 1.2 }); } else { const q = make(); hung(q, 0, 0, 0, kind, { n: 9, r: 0.9 }); for (const [mat, l] of q.parts) { const to = m.list(mat); for (let i = 0; i < l.length; i += 9) to.push(l[i] * k, l[i + 1] * k, l[i + 2] * k, l[i + 3], l[i + 4], l[i + 5], l[i + 6], l[i + 7], l[i + 8]); } } return m; }
export { lining, wall, dist, clamp };
