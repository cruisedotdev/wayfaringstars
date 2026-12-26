// What she's got to give (Agnes Khan's horror, nights 12 to 14; docs/khan/HORROR16.md): each of the things from horror_mech.js offerings(), as something that stands
// in her room, that she can pick up and carry, and that lies on a table afterward. It's the same mesh in all three places.
//
//   things(G, kind, have, need) → [T]     kind: 'dorm' | 'kitchen'. have: the offerings. need: how many they want
//     T { id, label, name, room, held, lain, view: [x, y, z], reach, hand }     room, held and lain are the same thing in her room, in her hand and on the table. hand: how she holds it
//     For people it's a page out of her notebook with a name on it ('name', and as many of those as they want things). T.list has them
//   lay(T, x, y, z, ry)              puts it down on something that's that high
import { mat4 } from './gl.js';
import { mesh } from './places.js';
import { at } from './models.js';
import { skin, turned, tubeOf, block, dice } from './shape.js';
import * as I from './indoors.js';

const P0 = (a, b, c) => [a, b, c]; const TAU = Math.PI * 2;

// Wooden beads on a string, the way they lie when they've been put down: 33 of them, a bigger one, and a tassel.
function rosary(m) {
  const n = 34; const line = (t) => { const a = t * TAU; const r = 0.052 * (1 + 0.16 * Math.sin(a * 2 + 0.7) + 0.05 * Math.sin(a * 3)); return [r * Math.cos(a) * 1.18, 0.0056, r * Math.sin(a)]; };
  for (let i = 0; i < n; i++) { const [a, b, c] = line(i / n); const r = i ? 0.0051 : 0.0078; turned(m, 'varnish', P0, [[-r, r * 0.3], [-r * 0.6, r * 0.82], [0, r], [r * 0.6, r * 0.82], [r, r * 0.3]], { a, b: b + r - 0.0051, c, seg: 7, sh: 1.5 + 0.5 * dice(i, 3), caps: '01' }); }
  const [x, , z] = line(0); turned(m, 'varnish', P0, [[0.006, 0.003], [0.01, 0.0062], [0.02, 0.0045], [0.024, 0.0055]], { axis: 'x', a: x, b: 0.006, c: z, seg: 7, sh: 1.6 });
  for (let i = 0; i < 9; i++) { const s = (i - 4) / 4; tubeOf(m, 'rope', P0, [[x + 0.023, 0.006, z + s * 0.002], [x + 0.038, 0.004 + 0.002 * dice(i, 1), z + s * 0.007], [x + 0.058, 0.002, z + s * 0.012 + 0.003 * dice(i, 2)]], 0.0011, { n: 3, sh: 0.8 }); }
}
// A page that's been torn out and folded once, and it's coming open again.
function note(m) {
  const w = 0.105; const d = 0.074; const up = (v) => 0.004 + 0.02 * v * v; for (const s of [0, 1]) skin(m, 'paper', P0, (u, v) => [(u - 0.5) * w + (s ? 0.002 : 0), s ? up(v) : 0.0008 + 0.002 * v * (1 - v), (v - 0.5) * d + (s ? 0.001 * Math.sin(u * 9) : 0)], 6, 6, { sh: s ? (u, v) => 1.35 - 0.2 * v : 1.05 });
  for (let i = 0; i < 13; i++) { const a = -w / 2 + (i + 0.5) * w / 13; const q = 0.0025 + 0.003 * dice(i, 4); m.tri('paper', [a - w / 26, up(1), d / 2], [a + w / 26, up(1), d / 2], [a + 0.001, up(1) + 0.0004, d / 2 + q], [0, 0], [0.01, 0], [0.005, 0.01], 1.3); }
}
// The one over her bed. It's got a back, since she sees that side of it now.
function framed(m, w, h, c) {
  I.photo(m, P0, w, h, c); const l = w - 0.06; const t = h - 0.06; m.box('paper', 0, 0, c - 0.005, l, t, 0.01, { faces: 's', sh: 0.8, uv: [0, 0, 0.1, 0.06] }); m.box('dark', -0.03, -0.03, c + 0.001, 0.05, 0.14, 0.002, { faces: 's', sh: 3 }); m.box('dark', 0.05, -0.02, c + 0.001, 0.06, 0.16, 0.002, { faces: 's', sh: 5 });
  block(m, 'card', P0, w - 0.008, h - 0.008, 0.006, { c: 0.003, r: 0.001, sh: 0.9 }); block(m, 'card', P0, 0.05, h * 0.5, 0.003, { b: -h * 0.2, c: -0.0015, r: 0.0008, sh: 1.1 });
}
const MAKE = {
  letters: (m) => I.letters(m, P0), labels: (m) => I.labeler(m, P0), rosary, name: note, medal0: (m) => I.medal(m, P0, 1), medal1: (m) => I.medal(m, P0, 2),
  drum: (m, k) => (k === 'kitchen' ? I.drum(m, P0, { r: 0.19, hang: true }) : I.drum(m, P0)), photo: (m, k) => (k === 'kitchen' ? framed(m, 0.3, 0.24, 0.035) : framed(m, 0.34, 0.27, 0.035)),
};
// Where it is in her hand (to the right, up and back, from her eyes) and how it lies on the table.
const HAND = { letters: { at: [0.25, -0.31, -0.6], ry: 0.5, rx: 0.55, k: 1.15 }, photo: { at: [0.24, -0.27, -0.66], ry: -0.3, rx: -0.45, k: 0.95 }, drum: { at: [0.27, -0.36, -0.74], ry: 0.4, rx: 0.75, rz: -0.12, k: 0.9 }, labels: { at: [0.24, -0.28, -0.56], ry: 2.5, rx: 0.4, k: 1.3 }, rosary: { at: [0.21, -0.24, -0.5], ry: 0.6, rx: 0.8, k: 1.35 }, medal0: { at: [0.22, -0.13, -0.58], ry: -0.25, k: 1.05 }, medal1: { at: [0.22, -0.13, -0.58], ry: -0.25, k: 1.05 }, name: { at: [0.21, -0.23, -0.5], ry: 0.35, rx: 0.8, k: 1.35 } };
const TABLE = { letters: { ry: 0.3 }, photo: { rx: Math.PI / 2, up: 0.04, ry: 0.15 }, drum: { up: 0.046 }, labels: { ry: 2 }, rosary: { ry: 0.8 }, medal0: { rx: -Math.PI / 2, back: 0.15, up: 0.002 }, medal1: { rx: -Math.PI / 2, back: 0.15, up: 0.002 }, name: { ry: 0.3 } };
const WORDS = { letters: 'TAKE THE LETTERS', photo: 'TAKE THE PHOTOGRAPH DOWN', drum: 'TAKE THE DRUM', labels: 'TAKE THE LABEL MAKER', rosary: 'TAKE OFF YOUR ROSARY', medal0: 'TAKE THE MEDAL DOWN', medal1: 'TAKE THE MEDAL DOWN', name: 'WRITE A NAME DOWN' };
// Where they stand (places.js dorm and kitchen).
const DORM = { letters: { at: [2.01, 0.745, 1.36], ry: 0.06 }, photo: { at: [2.15, 1.62, -1.5], ry: -Math.PI / 2 }, drum: { at: [-1.91, 0.815, 0.3] }, labels: { at: [1.71, 0.745, 1.3], ry: 2.36 }, medal0: { at: [2.124, 2.018, -1.9], ry: -Math.PI / 2 }, medal1: { at: [2.124, 2.018, -1.75], ry: -Math.PI / 2 }, rosary: { view: [-2.02, 1.45, 0.5] }, name: { view: [1.7, 0.76, 0.93] } };
const KITCHEN = { letters: { at: [0.74, 0.745, 1.08], ry: 0.05 }, photo: { at: [2.4, 1.35, -1.75], ry: -Math.PI / 2 }, drum: { at: [-1, 1.55, -2.45], rx: Math.PI / 2 }, labels: { at: [1.0, 0.745, 0.76], ry: 0.5 }, medal0: { at: [2.38, 1.66, -2.1], ry: -Math.PI / 2 }, medal1: { at: [2.38, 1.66, -2.24], ry: -Math.PI / 2 }, rosary: { view: [1.05, 1.75, -2.45] }, name: { view: [0.72, 0.76, 0.8] } };

export const ALL = Object.keys(MAKE).filter((k) => k !== 'name');
export function things(G, kind, have, need = 1) {
  const WHERE = kind === 'kitchen' ? KITCHEN : DORM; const out = [];
  const one = (id, more = {}) => { const m = mesh(); MAKE[id](m, kind); const it = G.mesh(m, { on: false }); const w = WHERE[id]; const [room, held, lain] = [{ ...it }, { ...it, on: true }, { ...it }]; if (w.at) { room.on = true; room.m = mat4.at(...w.at, w.ry || 0, w.rx || 0); } out.push({ id, label: WORDS[id], room, held, lain, stands: !!w.at, view: w.view || w.at, hand: HAND[id], table: TABLE[id], reach: id === 'rosary' ? 1.25 : 1.35, ...more }); };
  for (const x of have) if (!x.person && MAKE[x.id]) one(x.id, { name: x.label });
  const list = have.filter((x) => x.person); for (let i = 0; i < Math.min(need, list.length); i++) one('name', { list, no: i }); return out;
}
export const lay = (T, x, y, z, ry = 0) => { const o = T.table; const b = o.back || 0; T.lain.m = mat4.at(x - Math.sin(ry) * b, y + (o.up || 0), z - Math.cos(ry) * b, ry + (o.ry || 0), o.rx || 0, 0); T.lain.on = true; };
