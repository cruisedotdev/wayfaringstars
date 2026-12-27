// The treasure hunt (Agnes Khan's horror; docs/khan/HORROR17.md §5, HORROR18.md). Darley's. There's a note in her shoe, and it's a drawing of where she's standing. When she puts it down, it's like that.
// A cross says where the next one is. There are seven, and the last one's in her own bed. There's also a balloon, and she can keep it.
//
//   huntWidget(io, spec) → { cookie: true, balloon }     spec: { seed, own, bot, fallback }     own: false when Room 214 isn't hers any more. balloon: she's still got it at the end
//   huntText(io, spec)                                   the same thing without 3D
//
// Somebody else was in the drawings, and she's been scribbled out. The scribble's by the far door in the first one, and it's nearer in each of them, up to the one where it's right next to her. Where it is, there's
// an empty chair when she looks up, and it's facing her. It's put there while she's got the paper right in front of her face. Nothing ever jumps out at her, and there's never anybody on it.
//   hunt_draw.js      the drawings       hunt_balloon.js      the balloon
import { h, win, btn, clear } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze, join, against } from '../maze.js';
import { mat4 } from '../gl.js';
import { mesh } from '../places.js';
import { at as spot, pair, shoe } from '../models.js';
import { kit } from '../curb.js';
import { drawerFront, openDrawer } from '../indoors.js';
import { seat } from '../fixtures.js';
import { leaf, own, doorway, DW, DH } from '../halls.js';
import { passage, classroom, music, library, nurse, lockers, gym, ballOf, R0 } from '../school.js';
import { flatWhisper } from '../whisper.js';
import { goal, flatGoal } from '../goal.js';
import { recall } from '../recall.js';
import { bearing, dist, clamp, free, panOf, gentle } from '../view.js';
import { small, mix, ease } from './fair_paint.js';
import { pane, box } from './fair_sets.js';
import { drawing, gymnasium, asleep, marked, PLANS, UV } from './hunt_draw.js';
import { balloon } from './hunt_balloon.js';

const PI = Math.PI; const BIG = 2.8; const COOKIE = [-0.68, -0.78]; const TIN = [-0.36, -1.95]; const FAR = 0.75; const SLATS = 0.056; const LAST = 780;
// How near the paper can come. The camera doesn't show anything that's nearer than 7 cm, and what's in her hand is a lot closer than it looks (maze.js, CLOSE).
const NEAR = 0.39;

// Where things are in each of the rooms. note: the chair with the note on it. spot: what's going to be different. top, tall: how high the ceiling is, and what a balloon could hit under it
const ROOMS = {
  classroom: { build: classroom, o: { din: 'slide', dout: 'slide', what: 'none' }, note: [2.4, -0.45, -0.3], spot: [4.8, -0.38], top: 3 },
  music: { build: music, o: { din: 'slide', dout: 'slide' }, note: [-0.85, -1.9, 0.4], spot: [-0.15, -4.9], top: 2.9 },
  library: { build: library, o: { din: 'slide', dout: 'door' }, note: [0.45, -3.0, -0.2], spot: [-0.64, -5.45], top: 2.9, tall: [-1.9, -4.1, -6.3, -8.5, -10.7].flatMap((z) => [-1, 1].map((e) => [Math.min(e * 0.78, e * 4.86), Math.max(e * 0.78, e * 4.86), z - 0.26, z + 0.26, 2.15])) },
  nurse: { build: nurse, o: { din: 'slide', dout: 'door' }, note: [0.55, -1.7, -0.3], spot: [0.15, -4.7], top: 2.7, tall: [-5.87, -3.63].map((z) => [-3.4, -1.0, z - 0.04, z + 0.04, 2.08]) },
};
const THINGS = ['ball', 'tower', 'umbrella', 'boats'];
export const NAMES = { ball: 'a ball on the floor', tower: 'four chairs on top of each other', umbrella: 'an open umbrella on the floor', boats: 'five paper boats in a row' };
export function plan(seed) { const r = small(seed * 17 + 9); const mixed = (l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; }; const t = mixed(THINGS); return { rooms: mixed(Object.keys(ROOMS)).slice(0, 3), things: [t[0], t[1]] }; }

// What's written on them, and what Khan thinks of it. back: the letters that are the wrong way around. see: when she looks at the chair. new: when she looks at whatever else is different
const NOTES = {
  1: { words: ['FETCH THE', 'BALLOON'], back: [2], read: ['I’m twenty. I’m not fetching a fucking balloon.'], see: ['Was there a chair down there?'], new: ['I didn’t hear one of those open.'] },
  2: { words: ['BRING IT', 'WITH YOU'], back: [0], read: ['What did they scribble that out for?'], see: ['There wasn’t a chair there.'], new: ['I only looked down for a second.'] },
  3: { words: ['SHUT THE DOOR'], back: [5], read: ['It’s the same fucking scribble.', 'It’s in the doorway.'], see: ['That’s the one from the corridor.', 'All right. I’m shutting it.'] },
  4: { words: ['DON’T GO IN'], back: [6], read: ['Then don’t draw a cross on it.'], see: ['I shut the door on you.'], new: ['That door was shut.'] },
  5: { words: ['GO BACK'], back: [4], read: ['I just came from there.', 'And that’s right next to me.'], see: ['I’m not looking at it.'], new: ['They’ve scribbled on the fucking door.'] },
  6: { words: null, read: ['That’s the gym. They’ve drawn me too small.', 'At least there’s no scribble on this one.'] },
  7: { words: ['I TOLD YOU'], back: [4], read: ['You didn’t tell me shit.'], see: ['Get out of my room.'] },
};
const IN = [1, 4, 5, 7]; // the ones that are in the tin again, from before anybody scribbled on them
const PAGES = { 0: ['These are the same ones. There’s no scribble on them.'], 1: ['Both of them have got my ears.'], 4: ['That’s me. I’m asleep in that one.', 'So who’s on the chair?'] };
// How much light there is once she's read each of them. It goes slowly, and she isn't told. With Gentler horror it doesn't go down.
const LAMP = [1, 1, 0.92, 0.84, 0.76, 0.7, 0.85, 0.9];
const GOAL = { shoes: 'Get your shoes.', balloon: 'Find the balloon.', next: 'Find the next drawing.', shut: 'Shut the door.', back: 'Go back.', gym: 'Get to the other side.', bed: 'Go to bed.', tin: 'Open the tin.', cookie: 'Pick up the cookie.' };

// ───────────────────────── what's different ─────────────────────────
function thing(G, what, x, z, ry = 0) {
  const m = mesh(); const k = kit(m); const one = (it) => { const m0 = it.m; it.m = m0 ? mat4.mul(mat4.at(x, 0, z, ry), m0) : mat4.at(x, 0, z, ry); it.on = false; return it; };
  if (what === 'ball') { const b = ballOf(G); b.m = mat4.at(0, R0, 0, 0.6, 0.4); return { items: [one(b)], high: 0.12 }; }
  if (what === 'tower') { seat(m, 0, 0, 0, { kind: 0 }); const a = G.mesh(m); return { items: [0, 1, 2, 3].map((i) => { const it = { ...a }; it.m = mat4.at(0.02 * Math.sin(i * 2), i * 0.445, 0.03 * i, i * 0.42 + 0.1); return one(it); }), high: 1.1, r: 0.33 }; }
  if (what === 'umbrella') { const R = 0.52; const f = (u, v) => { const t = u * PI * 2; const s = Math.abs(Math.sin(t * 4)); const q = R * v * (1 - 0.09 * v * s); return [q * Math.cos(t), 0.42 * (1 - v * v) + 0.02 - 0.03 * v * s, q * Math.sin(t)]; }; k.sheet('dark', f, 32, 7, { sh: 3.4 }); for (let i = 0; i < 8; i++) { const t = i / 8 * PI * 2; k.rod('chrome', Array.from({ length: 6 }, (_, j) => { const p = f(i / 8, j / 5); return [p[0], p[1] + 0.006, p[2]]; }), 0.004, { n: 4, sh: 1.6 }); } k.rod('chrome', [[0, 0.43, 0], [0, 0.52, 0]], 0.006, { n: 5, sh: 2 }); const it = G.mesh(m); it.m = mat4.at(0, 0.1, 0, 0, 0.42); return { items: [one(it)], high: 0.3, r: 0.4 }; }
  if (what === 'boats') { for (let i = 0; i < 5; i++) { const K = k.at(0.03 * Math.sin(i * 3), 0, -0.8 + i * 0.4, 0.12 * Math.sin(i * 2)); const [a, b] = [0.17, 0.065]; for (const e of [-1, 1]) { K.two(() => { K.face('white', [[-a, 0.075, 0], [-a * 0.55, 0, e * 0.012], [a * 0.55, 0, e * 0.012], [a, 0.075, 0]], [0, 0.2, e], 0.95); K.face('white', [[-a, 0.077, 0], [a, 0.077, 0], [a * 0.5, 0.05, e * b], [-a * 0.5, 0.05, e * b]], [0, 1, e], 0.8); K.face('white', [[-0.055, 0.05, e * 0.008], [0.055, 0.05, e * 0.008], [0, 0.17, 0], [0, 0.17, 0]], [0, 0.2, e], 1.1); }); } } return { items: [one(G.mesh(m))], high: 0.08, r: 0.3 }; }
  k.lathe('enamel', [[0, 0.118], [0.004, 0.122], [0.075, 0.122], [0.077, 0.126], [0.1, 0.126], [0.104, 0.12], [0.105, 0.0004]], { seg: 26, sh: 1.25 }); k.lathe('dark', [[0.03, 0.1225], [0.058, 0.1225]], { seg: 26, sh: 2.5 }); k.lathe('white', [[0.1055, 0.05], [0.106, 0.0004]], { seg: 16, sh: 0.8 }); return { items: [one(G.mesh(m))], high: 0.05 };
}
const folded = (G, x, y, z, ry) => { const m = mesh(); const k = kit(m); for (const e of [-1, 1]) k.two(() => k.face('white', [[-0.055, 0, e * 0.03], [0.055, 0, e * 0.03], [0.055, 0.085, 0], [-0.055, 0.085, 0]], [0, 0.3, e], 1.25)); const it = G.mesh(m); it.m = mat4.at(x, y, z, ry); return it; };
const chairOf = (E, kind = 0) => { const m = mesh(); seat(m, 0, 0, 0, { kind }); return E.G.mesh(m); };
// It stands at x, z in s, and it's facing her. The same one can stand somewhere else after that.
function sitHere(E, s, it, x, z, me) { it.m = mat4.at(x, 0, z, Math.atan2(x - me[0], z - me[1])); it.on = true; if (!it.wall) s.walls.push(it.wall = box(x - 0.2, x + 0.2, z - 0.2, z + 0.2)); else Object.assign(it.wall, { x, z }); E.rewall(); }
// Somewhere to put it that's about r from her and a from the way that she's facing, with nothing else in it and not in her way to `to`.
function beside(s, me, to, angles, rs) {
  const way = (x, z) => { const [a, b] = [to[0] - me[0], to[1] - me[1]]; const k = clamp(((x - me[0]) * a + (z - me[1]) * b) / (a * a + b * b || 1), 0, 1); return Math.hypot(x - me[0] - a * k, z - me[1] - b * k); };
  for (const lane of [0.62, 0]) for (const r of rs) for (const a of angles) { const [x, z] = [me[0] + Math.sin(a) * r, me[1] - Math.cos(a) * r]; const q = s.rect; if (x < q[0] + 0.3 || x > q[1] - 0.3 || z < q[2] + 0.3 || z > q[3] - 0.3 || way(x, z) < lane) continue; if ([0.45, 0.75, 1].every((k) => free(mix(me[0], x, k), mix(me[1], z, k), s.walls, k < 1 ? 0.06 : 0.27))) return [x, z]; } return [me[0], me[1] + 0.8];
}
// A little cabinet with a drawer on top, and the drawer isn't shut. Its back's at c = 0.
function cabinet(E, s, x, z, ry) {
  const { G } = E; const m = mesh(); const k = kit(m).at(x, 0, z, ry); const [w, hh, d] = [0.56, 0.72, 0.36]; const b = (a, y, c, ww, h2, dd, sh = 1) => k.block('wood', a, y, c, ww, h2, dd, { r: 0.004, sh, worn: 0.6 }); for (const e of [-1, 1]) b(e * (w / 2 - 0.011), hh / 2, d / 2, 0.022, hh, d, 1.05); b(0, hh + 0.009, d / 2 + 0.006, w + 0.03, 0.022, d + 0.03, 1.35); b(0, 0.51, d / 2, w - 0.04, 0.018, d - 0.02, 0.9); b(0, 0.05, d / 2, w - 0.04, 0.02, d - 0.02, 0.9); b(0, hh / 2, 0.006, w - 0.04, hh - 0.02, 0.012, 0.5);
  for (const e of [-1, 1]) drawerFront(m, spot(...k.P(e * 0.1295, 0.277, d - 0.014), ry), 0.253, 0.43, { on: [-e * 0.09], sh: 1.25 }); s.items.push(G.mesh(m)); const q = mesh(); openDrawer(q, spot(0, 0, 0), 0.508, 0.17, 0.3, { pull: 'cup', sh: 1.4 }); const f = mesh(); marked('hunt:mask', 'mask'); kit(f).sheet('hunt:mask', (u, v) => [-0.02 + (u - 0.5) * 0.23, -0.056 + 0.045 * (1 - (2 * u - 1) ** 2) + 0.012 * Math.sin(v * 3), -0.035 - v * 0.225], 8, 6, { uv: (u, v) => [u, v], sh: 1 }); const D = { k: 0.13, open: false, looked: 0, x, z, ry, items: [G.mesh(q), G.mesh(f)] };
  D.set = () => { const [px, py, pz] = k.P(0, 0.615, d - 0.014 + 0.275 * D.k); for (const it of D.items) it.m = mat4.at(px, py, pz, ry); D.at = k.P(0, 0.58, d + 0.1); }; D.set(); s.items.push(...D.items); const e = k.P(0, 0, d / 2); s.walls.push(box(e[0] - 0.2, e[0] + 0.2, z - w / 2, z + w / 2)); s.drawer = D;
}
const undo = (m) => { const r = [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0]; const t = [0, 1, 2].map((i) => -(m[i * 4] * m[12] + m[i * 4 + 1] * m[13] + m[i * 4 + 2] * m[14])); return new Float32Array([...r, ...t, 1]); };
// Crayon on a door. It goes along when the door does.
function onDoor(E, s, p, kind) { const name = `hunt:${kind}`; marked(name, kind); const a = s.ports[p]; const m = mesh(); m.quad(name, [-0.48, 0.12, 0], [0.48, 0.12, 0], [0.48, 1.98, 0], [-0.48, 1.98, 0], { uv: [0, 0, 1, 1] }); const it = E.G.mesh(m, { on: false }); const l = s.items.find((q) => q.leaf === a); const c = 0.045; it.m = mat4.at(a.x - Math.sin(a.ry) * -c, 0, a.z + Math.cos(a.ry) * c, a.ry); const m0 = it.m; it.along = () => { if (l?.place) { it.rel ||= (l.place(0, 0), mat4.mul(undo(l.m), m0)); it.m = mat4.mul(l.m, it.rel); } }; s.items.push(it); return it; }

// ───────────────────────── the places ─────────────────────────
// Every place with a note in it: { no, room, note: [x, z, ry, y], what, spot, who: where the scribble is, or a way of finding out, far, near: what's been done to the doors in the drawing }
function place(E, s, o) {
  const { G } = E; const { no, note, what, spot: at, chair = true } = o; const [x, z, ry, y = 0.447] = note; if (chair) { const it = chairOf(E, 1); it.m = mat4.at(x, 0, z, ry); s.items.push(it); s.walls.push(box(x - 0.2, x + 0.2, z - 0.2, z + 0.2)); }
  s.paper = folded(G, x, y, z, ry + 0.3); s.items.push(s.paper); Object.assign(s, { ...o, at: [x, y, z], read: 0, step() {}, fresh: null, to: o.to || (s.ports.out && [s.ports.out.x, s.ports.out.z]) }); s.rect ||= PLANS[o.room]?.room;
  if (what === 'lockers') { const [shut, wide] = s.items; s.set = (on) => { shut.on = !on; wide.on = on; }; } else if (what) { const t = thing(G, what, at[0], at[1], (no * 1.3) % 3); s.items.push(...t.items); s.set = (on) => { for (const it of t.items) it.on = on; }; s.hard = t.r ? box(at[0] - t.r * 0.7, at[0] + t.r * 0.7, at[1] - t.r * 0.7, at[1] + t.r * 0.7) : null; }
  if (o.who) { s.empty = chairOf(E); s.empty.on = false; s.items.push(s.empty); }
  if (no > 1 && no < 7) for (const [a, b] of [[x, z], ...(at ? [at] : [])]) s.lights.unshift({ x: a, y: 2.35, z: b, i: no === 6 ? 0.5 : 1.6, k: 0.28 });
  s.set?.(false); s.enter = (e, from) => { e.d.B?.over(s, from); s.since = 0; if (s.read < 3 && s.ports.out?.door) s.ports.out.door.locked = true; s.arrive?.(e, from); }; return s;
}
// The gym, and it's three times as big as it should be. The doors aren't.
function huge(E) {
  const s = gym(E.G, {}); const S = mat4.at(0, 0, 0, 0, 0, 0, BIG); const items = s.items.filter((it) => !it.leaf); items.shift(); for (const it of items) it.m = it.m ? mat4.mul(S, it.m) : S; const N = -20 * BIG; const m = mesh(); const K = kit(m); const [w, top] = [DW * BIG / 2 + 0.6, DH * BIG + 0.6]; const D = 0.24;
  for (const [z, n] of [[-D, -1], [N + D, 1]]) { pane(K, [-w, z], [w, z], top, { mat: 'wood', low: null, holes: [[w - DW / 2, w + DW / 2, 0, DH]], step: 3, n: [0, 0, n], sh: 0.9 }); doorway(m, 0, z, n < 0 ? PI : 0, { w: DW, h: DH }); for (const e of [-1, 1]) K.box('wood', e * w, top / 2, z - n * D / 2, 0.04, top, D, { sh: 0.8 }); K.box('wood', 0, top, z - n * D / 2, 2 * w, 0.04, D, { sh: 0.9 }); }
  const ports = { in: { x: 0, z: -D, ry: PI, w: DW, h: DH, door: { k: 0, open: false } }, out: { x: 0, z: N + D, ry: 0, w: DW, h: DH, door: { k: 0, open: false } } }; const doors = [leaf(E.G, ports.in, { x: 0, z: -D, ry: 0 }), leaf(E.G, ports.out, { x: 0, z: N + D, ry: 0 })]; const Wd = 8.5 * BIG;
  const walls = [box(-Wd - 0.4, -Wd, N, 0), box(Wd, Wd + 0.4, N, 0), ...[-D, N + D].flatMap((z) => [box(-Wd, -DW / 2 - 0.03, z - 0.05, z + 0.05), box(DW / 2 + 0.03, Wd, z - 0.05, z + 0.05)]), box(-Wd, (-8.5 + 2.4 + 1.3) * BIG, N, 0), box((8.5 - 2) * BIG, Wd, -15.5 * BIG, -12.5 * BIG)];
  const lights = s.lights.filter((l) => l.k !== 0.5).map((l) => ({ ...l, x: l.x * BIG, y: l.y * BIG, z: l.z * BIG, i: l.i * BIG ** 1.15 * (l.fill ? 3 : 1.2), k: (l.k || 0.35) / BIG / 1.6, far: 200 })); lights.push({ x: 0, y: 2.3, z: N + 1.4, i: 1.2, k: 0.4, far: 60 }, { x: 0, y: 2.3, z: -1.4, i: 0.7, k: 0.4, far: 30 }); const env = { ...s.env, amb: 0.03, fogK: s.env.fogK / BIG, fogC: s.env.fogC / BIG, fogS: s.env.fogS / BIG };
  return { items: [E.G.mesh(m), ...items, ...doors], walls, ports, lights, env, people: [], sound: 'floor', hand: 0.3, next: { out: 'bed' }, rect: [-Wd, Wd, N, 0], top: 6.6 * BIG };
}

// ───────────────────────── the night ─────────────────────────
export function huntWidget(io, spec) {
  const { rooms, things } = plan(spec.seed); const order = ['shoes', 'hall', 'r0', 'r1', 'r2', 'last', 'gym', 'bed']; const next = (id) => ({ out: order[order.indexOf(id) + 1] }); const start = spec.start || 'shoes';
  const segs = {
    // Her shoes are on the slats, and so are the others.
    shoes: (E) => { const s = lockers(E.G, { din: 'door', dout: 'door', bare: true }); const put = (x, z, ry, sh, m) => pair(m, shoe, x, SLATS, z, ry, { sh: 0.6 + sh, splay: 0.09, less: true }); const others = mesh(); put(1.32, -2.6, 0.2, 0.5, others); put(-1.52, -5.7, 2.8, 0.7, others); s.items.push(E.G.mesh(others)); const mine = mesh(); put(-1.62, -2.35, 0.25, 0.6, mine); s.mine = E.G.mesh(mine); s.items.push(s.mine); s.next = next('shoes'); s.lights.push({ x: -2.1, y: 2.3, z: -8.8, i: 1.9, k: 0.4 }); s.top = 2.7; s.tall = [[-2.9, -2.5, -8.4, -1.6, 1.84], [2.5, 2.9, -8.4, -1.6, 1.84], [-0.4, 0.4, -8.4, -1.6, 1.84]]; return place(E, s, { no: 1, room: 'shoes', note: [-1.56, -2.35, 0.2, 0.075 + SLATS], chair: false, what: 'lockers', who: [-2.1, -9.05], far: 'cross' }); },
    hall: (E) => { const s = passage(E.G, { len: 17, lit: [1, 0, 1], dout: 'slide', seed: spec.seed }); s.next = next('hall'); s.top = 2.8; cabinet(E, s, -1.27, -12.45, PI / 2); s.lights.push({ x: -0.3, y: 2.4, z: -12.2, i: 1.3, k: 0.34 }); const note = [-0.95, -3.9, 0.5]; const t = spot(note[0], 0, note[1], note[2])(0.158, 0.768, 0.236); s.tie = t; return place(E, s, { no: 2, room: 'hall', note, what: things[0], spot: [0.5, -6.6], who: [0.8, -9.9], far: 'cross', arrive(e) { const { B } = e.d; if (B && !B.seg) tied(B, s); } }); },
    last: (E) => { const s = passage(E.G, { len: 14, lit: [1, 0, 0], sink: false, din: 'slide', dout: 'door', seed: spec.seed + 2 }); s.next = next('last'); s.lights.push({ x: 0, y: 2.4, z: -4.2, i: 0.9, k: 0.22, fill: true, low: false }); s.top = 2.8; s.rect = [-1.35, 1.35, -14, 0]; return place(E, s, { no: 6, note: [-0.8, -10.4, 0.6], what: null, arrive(e) { e.W.say('That’s not where I came from.'); } }); },
    gym: (E) => { const s = huge(E); s.enter = (e, from) => { e.d.B?.over(s, from); s.since = 0; }; return s; },
    bed: (E) => { const s = own(E.G, {}); s.next = {}; s.top = 2.5; s.lights.unshift({ x: -0.5, y: 2.15, z: -2.0, i: 1.25, k: 0.3 }); place(E, s, { no: 7, room: 'bed', note: [-1.55, -0.62, 0.4, 0.62], chair: false, what: 'tin', spot: TIN, tin: TIN, to: TIN, who: (e, q, me) => [-0.78, Math.min(-1.4, me[1] - 0.75)], arrive(e) { if (e.d.B?.held) { e.d.kept = true; recall.find('hunt', 'balloon'); } } }); const c = mesh(); kit(c).lathe('white', [[0, 0.03], [0.004, 0.036], [0.01, 0.036], [0.014, 0.03], [0.016, 0.0004]], { seg: 18, sh: 0.95 }); for (const [a, b] of [[0.012, 0.01], [-0.015, 0.004], [0.002, -0.018], [-0.006, 0.02]]) kit(c).box('dark', a, 0.016, b, 0.0095, 0.005, 0.0095, { sh: 0.6 }); s.cookie = E.G.mesh(c, { on: false }); s.cookie.m = mat4.at(COOKIE[0], 0, COOKIE[1], 0.4, 0, 0, 1.75); s.items.push(s.cookie); return s; },
  };
  // Three rooms, and what goes on in them is always the same: a door to shut, a door that's open, and a door that's been crossed out.
  const DOES = [
    { what: things[1], who: [0, 0.95], near: 'open', far: 'shut', to: [0, 0], arrive(E) { const D = E.cur.ports.in.door; if (D && E.cur.read < 3) D.stay = true; } },
    { who: (E, s, me, a) => beside(s, me, s.to, [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.3, -1.3].map((q) => a + PI + q), [1.25, 1.05, 1.5, 0.85]), far: 'open' },
    { who: (E, s, me, a) => beside(s, me, [0, 0], [0, 0.25, -0.25, 0.5, -0.5, 0.75, -0.75, 1.05, -1.05].flatMap((q) => [a + PI / 2 + q, a - PI / 2 - q]), [0.86, 0.95, 0.76]), far: 'out', near: 'cross', arrive(E) { if (E.cur.read < 3) E.W.say('All right, where are you?'); } },
  ];
  rooms.forEach((k, i) => { const R = ROOMS[k]; segs[`r${i}`] = (E) => { const s = R.build(E.G, R.o); s.next = i < 2 ? next(`r${i}`) : {}; s.fresh?.(); s.top = R.top; s.tall = R.tall; place(E, s, { no: 3 + i, room: k, note: R.note, spot: i ? null : R.spot, ...DOES[i] }); if (i === 2) { const [x, z, ry] = R.note; const c = mesh(); [[0.1, 0.02, 0.4, 'black', 0.4425], [0.11, 0.075, 0.75, 'white', 0.443], [-0.12, 0.34, 1.9, 'white', 0.0095], [0.12, 0.42, 0.9, 'black', 0.0095]].forEach(([a, b, t, mat, y]) => { const p = spot(x, 0, z, ry)(a, y, -b); kit(c).at(...p, ry + t).lathe(mat, [[-0.055, 0.009], [0.034, 0.009], [0.036, 0.0055], [0.055, 0.0006]], { axis: 'x', seg: 10, sh: mat === 'white' ? 1 : 2, caps: '0' }); }); s.items.push(E.G.mesh(c)); s.marks = [onDoor(E, s, 'out', 'out'), onDoor(E, s, 'in', 'cross')]; s.ports.out.door.locked = true; } return s; }; });
  const tied = (B, s) => B.put(s, [s.tie[0], s.tie[1] + 1.03, s.tie[2]], s.tie);

  // ── a note ──
  // She picks it up, she stands still, and it's drawn while she's unfolding it. d.of: whose it is
  function take(E, s) {
    const { d, cam } = E; s.paper.on = false; snd.play('unfold', { v: 0.7 }); E.C.walk = false; Object.assign(d, { name: `hunt:${s.no}`, shown: null, t: 0, of: s, cap: false }); s.read = 1; if (s.no === 7 && s.ports.in.door?.open) E.shut(s.ports.in.door, { ends: 'shut' }); if (s.no === 6) { d.job = gymnasium(d.name); return; }
    const me = [cam.x, cam.z]; const who = typeof s.who === 'function' ? s.who(E, s, me, Math.atan2(s.to[0] - me[0], -(s.to[1] - me[1]))) : s.who; const n = NOTES[s.no]; const thing2 = THINGS.includes(s.what) ? s.what : null; s.D = { room: s.room, no: s.no, seed: spec.seed, me, who, thing: thing2, spot: s.spot, far: s.far, near: s.near, tin: s.tin, words: n.words, back: n.back, balloon: d.B.held, hint: s.no === 1, open: s.no === 1 }; d.job = drawing(d.name, s.D);
  }
  // And this is when it's like that. She's got the paper in front of her.
  function change(E, s) {
    const { d } = E; E.C.walk = true; if (s.no === 6) return; const { who, me } = s.D; const now = [E.cam.x, E.cam.z]; snd.play('crayon', { v: 0.18, pan: -0.4 }); s.set?.(true); if (s.hard && dist(E.cam, ...s.spot) > 0.8) { s.walls.push(s.hard); E.rewall(); } const { in: I, out: O } = s.ports;
    if (s.no === 3) { const l = s.links.in; if (l?.seg.empty) { const T = against(l.seg.ports[l.port], I); const [a, b] = [join(T, { x: who[0], z: who[1], ry: 0 }), join(T, { x: now[0], z: now[1], ry: 0 })]; sitHere(E, l.seg, l.seg.empty, a.x, a.z, [b.x, b.z]); } } else if (s.empty) sitHere(E, s, s.empty, ...who, me);
    if (s.no === 4) { Object.assign(O.door, { locked: false, stay: true, open: true, k: 1, t: 9 }); d.B.pull = [O.x, O.z]; }
    if (s.no === 5) { for (const it of s.marks) it.on = true; E.swap(s, 'in', 'last', 'in'); O.door.locked = true; }
  }
  // She holds it right up to her face first, and it's in front of everything then. What's different is put there behind it (behind), and after that she holds it further away, where she can read it.
  const hold = (E, name, behind = null) => { const m = mesh(); m.quad(name, [-0.25, -0.1875, 0], [0.25, -0.1875, 0], [0.25, 0.1875, 0], [-0.25, 0.1875, 0], { uv: UV }); const [half, wide] = view(E); const k = Math.max(3.6, NEAR * half * wide / 0.165); const q = k / 2.2; const at = [0, -q, -FAR * q]; E.d.sheet = { at, q, t: 0, behind, back: null, off: null, close: Math.max(NEAR, Math.min(0.165 * k / (half * wide), 0.13 * k / half)) }; E.carry([E.G.mesh(m)], { at, k }); };
  const view = (E) => [Math.tan((E.cam.fov || 1.15) / 2), E.V.cv.width / Math.max(1, E.V.cv.height)];
  const drop = (E) => { const p = E.d.sheet; if (p && p.off == null) { p.off = 0; p.y = p.at[1]; } };
  function held(E, dt) {
    const p = E.d.sheet; if (!p) return; const { at, q, close } = p; const far = FAR * q; const to = (x) => ease(clamp(x, 0, 1));
    if (p.off != null) { p.off += dt; at[1] = mix(p.y, -1.2 * q, to(p.off / 0.3)); if (p.off > 0.3) { E.carry(null); E.d.sheet = null; } return; }
    p.t += dt; at[1] = mix(-q, -0.026 * q, to(p.t / 0.5)); if (!p.behind && p.back == null) return;
    if (p.behind) { at[2] = -mix(far, close, to((p.t - 0.1) / 0.6)); if (p.t > 0.95) { p.behind(); p.behind = null; p.back = 0; } } else { p.back += dt; at[2] = -mix(close, far, to(p.back / 0.7)); }
  }
  function away(E) {
    const { d } = E; const s = d.of; drop(E); d.shown = null; d.name = null; E.C.walk = true; snd.play('book', { v: 0.3, rate: 1.4 }); if (s.read > 2) return; s.read = 3; s.since = 0; d.goal.got(); const O = s.ports.out?.door; if (O && (s.no < 3 || s.no === 6)) Object.assign(O, { locked: false, tried: false }); if (IN.includes(s.no)) d.jobs.push(drawing(`hunt:tin${s.no}`, { ...s.D, clean: true, words: null })); if (s.no === 7) d.jobs.push(asleep('hunt:asleep'));
  }
  const again = (E, s) => { Object.assign(E.d, { name: `hunt:${s.no}`, shown: null, t: 0.2, of: s, cap: false }); snd.play('unfold', { v: 0.5, take: 1 }); };

  // ── what she can do ──
  const near = (E, x, z, r = 1.25, a = 0.75) => dist(E.cam, x, z) < r && Math.abs(bearing(E.cam, x, z)) < a;
  // If she's looking straight at the balloon, it's the balloon. If she isn't, it's whatever else there is.
  const offer = (E, label = null, fn = null, weak = false) => { const b = E.d.B.does(); const two = b?.act2 || []; if (b?.act && (!b.meek || !label || weak)) E.offer(...b.act, ...(b.meek ? [] : two)); else E.offer(label, fn, ...two); };
  // The last page is her asleep, and the cookie's put there behind that one.
  const page = (E, s) => { const { d } = E; const last = d.page === IN.length; hold(E, last ? 'hunt:asleep' : `hunt:tin${IN[d.page]}`, last ? () => { s.cookie.on = true; } : null); d.t = 0; E.W.say(...(PAGES[d.page] || [])); };
  function tin(E, s, dt) {
    const { d } = E; const n = IN.length; if (d.page == null) { if (!d.jobs.length && near(E, ...TIN, 1.6, 0.9)) offer(E, 'OPEN THE TIN', () => { d.page = 0; snd.play('tin', { v: 0.5 }); E.S.say('It’s full of drawings.', { ms: 2400 }); page(E, s); }); else offer(E, 'LOOK AT THE DRAWING', () => again(E, s), true); if (s.since > 14) E.W.say('There’s a tin on the floor.'); return; }
    d.t += dt; if (d.page <= n && d.t > 1.1) recall.find('hunt', 'two');
    if (d.page < n) { E.offer('THE NEXT ONE', () => { d.page += 1; snd.play('book', { v: 0.24, rate: 1.5 }); page(E, s); }); return; }
    if (d.page === n) { E.offer(d.t > 1.6 ? 'PUT THEM BACK' : null, () => { d.page += 1; drop(E); snd.play('tin', { v: 0.4 }); s.since = 0; }); return; }
    if (near(E, ...COOKIE, 1.5, 1)) offer(E, 'PICK UP THE COOKIE', () => { snd.play('plop', { v: 0.01 }); s.cookie.on = false; E.end({ cookie: true, balloon: !!d.kept }, 1300); }); else { offer(E); if (s.since > 8) E.W.say('There’s something on the floor next to the bed.'); }
  }
  // The drawer in the corridor. It only takes a pull.
  function drawer(E, s, dt) {
    const D = s.drawer; if (D.open && D.k < 1) { D.k = Math.min(1, D.k + dt * (0.5 + 3 * D.k * (1.15 - D.k))); D.set(); } const [x, y, z] = D.at; const { cam } = E; const l = dist(cam, x, z); const see = l < 1.35 && Math.abs(bearing(cam, x, z)) < 0.55 && cam.pitch < -0.25;
    if (D.open && D.k > 0.8 && see) { D.looked += dt; if (D.looked > 0.7 && !D.found) { D.found = true; recall.find('hunt', 'mask'); E.W.say('It’s a fox mask. It smells like fried squid.'); } } return !D.open && l < 1.45 && Math.abs(bearing(cam, x, z)) < 0.7 ? ['OPEN THE DRAWER', () => { D.open = true; snd.play('slide', { v: 0.35, rate: 1.3 }); }] : null;
  }
  // The door that she's supposed to shut. After that it's shut.
  function shutting(E, s) {
    const D = s.ports.in.door; if (s.shut) { if (s.shut === 1 && D.k < 0.02) { s.shut = 2; s.since = 0; Object.assign(s.ports.out.door, { locked: false, tried: false }); E.d.goal.got(); } return null; } if (!D.open) { s.shut = 1; D.locked = true; return null; }
    return E.cam.z < -0.4 && near(E, 0, 0, 1.9, 0.9) ? ['SHUT THE DOOR', () => { s.shut = 1; D.stay = false; E.shut(D, { secs: 0.7, ends: 'shut', v: 0.45 }); if (D.slide) snd.play('panel', { v: 0.5 }); D.locked = true; }] : null;
  }
  // What it's about, at the top.
  const aim = (E, s) => { const { d } = E; const r = s.read >= 3; if (s.id === 'gym') return GOAL.gym; if (s.id === 'bed') return !r ? GOAL.bed : d.page == null ? GOAL.tin : d.page > IN.length ? GOAL.cookie : null; if (s.no === 1) return r ? GOAL.balloon : GOAL.shoes; if (s.no === 2 && !r && d.B.tied && !(dist(E.cam, s.tie[0], s.tie[2]) < 2)) return GOAL.balloon; if (r && s.no === 3 && !s.shut) return GOAL.shut; if (r && s.no === 5) return GOAL.back; return GOAL.next; };

  return maze(io, spec, {
    label: 'The school at night, and a hunt with drawings for clues. Pick up the notes, look at them, and go where the cross is. There’s a balloon that you can carry around.', start, speed: 1.8, segs, all: order.slice(order.indexOf(start) + 2), from: { x: -1.35, z: -1.0 },
    begin(E) { const { d } = E; Object.assign(d, { jobs: [], job: null, page: null, goal: goal(E), B: balloon(E) }); const l = E.cur.links.out?.seg; if (l?.id === 'hall') tied(d.B, l); drone.set(null, 2); const bed = snd.loop('inside', { v: 0.35 }); snd.ready('unfold', 'crayon', 'book', 'tin', 'huntsqueak', 'huntbump'); E.V.onEnd(() => bed.stop(0.6)); E.W.say('There’s something in my shoe.'); if (window.WFS?.test) window.WFS.hunt = d; },
    step(E, dt) {
      const s = E.cur; const { d, cam } = E; const { B } = d; s.since = (s.since || 0) + dt; d.goal.set(aim(E, s)); d.goal.step(dt); const t0 = performance.now(); const work = d.job || d.jobs[0]; if (work) while (performance.now() - t0 < 5) if (work.next().done) { if (work === d.job) d.job = null; else d.jobs.shift(); break; }
      if (E.t > LAST && !d.over) { d.over = true; E.end({ cookie: false }, 1300); return; }
      B.aside = !!(d.name || (d.sheet && d.page != null && d.page <= IN.length)); if (B.pull && s.no !== 4) B.pull = null; B.step(dt); held(E, dt); E.mood.lamp += ((s.id === 'gym' || gentle() ? 1 : LAMP[s.read > 1 || s.no < 2 ? s.no : s.no - 1]) - E.mood.lamp) * (1 - Math.exp(-dt * 0.4)); if (s.marks) for (const it of s.marks) if (it.on) it.along();
      if (d.name) {
        d.t += dt; const o = d.of; const n = NOTES[o.no]; if (!d.shown) {
          // While she's unfolding it she turns toward the place that it's about.
          const to = o.no === 1 ? [-1.6, -9] : o.no === 2 ? o.spot : o.to; if (o.read === 1) { const k = 1 - Math.exp(-dt * 5); cam.yaw += bearing(cam, ...to) * k; cam.pitch += ((o.no === 7 ? -0.45 : -0.08) - cam.pitch) * k; } if (d.t > 0.7 && !d.job) { d.shown = d.name; d.t = 0; hold(E, d.name, o.read === 1 ? () => change(E, o) : null); if (o.read === 1) { o.read = 2; o.first = true; } else o.first = false; } return; }
        // What it says, for anybody who can't read a five-year-old's letters.
        if (d.t > (o.first ? 1.7 : 0.5) && !d.cap) { d.cap = true; if (n.words) E.S.say(`It says “${n.words.join(' ')}”.`, { ms: 3200 }); if (o.first) E.W.say(...n.read); } E.offer(d.t > (o.first ? 2.1 : 0.7) ? 'PUT IT AWAY' : null, () => away(E)); return;
      }
      if (s.id === 'gym') { if (cam.z < -2.5) E.W.say('Oh. No, they haven’t.'); offer(E); return; }
      const n = NOTES[s.no]; const chair = s.no === 3 ? s.links.in?.seg.empty : s.empty; if (s.read === 3 && !d.sheet) {
        const [cx, cz] = s.D?.who || [99, 99]; if (chair?.on && s.D && !s.saw && Math.abs(bearing(cam, cx, cz)) < 0.42 && dist(cam, cx, cz) < 9 && (s.no !== 3 || (s.ports.in.door.k > 0.3 && Math.abs(mix(cam.x, cx, cam.z / (cam.z - cz))) < 0.4))) { s.saw = true; E.W.say(...n.see); } const at = s.no === 1 ? [-1.35, -5] : s.no > 3 ? [s.ports.out?.x, s.ports.out?.z] : s.spot; if (n.new && at && !s.told && Math.abs(bearing(cam, ...at)) < 0.4) { s.told = true; E.W.say(...n.new); }
        if (B.pull && !s.where && B.seg === s && Math.abs(bearing(cam, B.at[0], B.at[2])) < 0.5 && s.since > 3) { s.where = true; E.W.say('Where are you going?'); }
        // There's a crayon going, on the other side of the door that's open. It stops when she gets there.
        if (s.no === 4 && !s.heard && s.since > 4) { const O = s.ports.out; if (dist(cam, O.x, O.z) > 2.4) { s.heard = true; const pan = panOf(bearing(cam, O.x, O.z)); for (const [take, at] of [[0, 0], [2, 1.1], [1, 2.2], [0, 3.1]]) snd.play('crayon', { v: 0.32, pan, take, at }); E.W.say('Somebody’s drawing in there.'); } }
      }
      if (s.id === 'bed') { const D = s.ports.in.door; if (D?.open && !D.shut && dist(cam, 0, 0) > 1.2) { D.shy = true; E.shut(D, { secs: 0.8, ends: 'shut', v: 0.3 }); } }
      if (s.id === 'bed' && s.read === 3) { if (d.page == null && d.sheet) { E.offer(null); return; } tin(E, s, dt); return; }
      const w = s.drawer && drawer(E, s, dt); if (w) { offer(E, ...w); return; }
      if (s.paper?.on && s.read === 0) { if (near(E, s.at[0], s.at[2], 1.35, 0.85)) offer(E, 'TAKE THE NOTE', () => take(E, s)); else { offer(E); if (s.since > 16) E.W.say(s.no === 1 ? 'It’s in the shoe. On the left.' : s.no === 7 ? spec.own === false ? 'There’s one in the bed. That used to be mine.' : 'There’s one in my bed.' : 'There’s another one, on the chair.'); } return; }
      if (s.no === 1 && s.mine.on !== false && near(E, -1.62, -2.35, 1.3, 0.8)) { offer(E, 'PUT YOUR SHOES ON', () => { s.mine.on = false; snd.play('tile', { v: 0.35 }); snd.play('tile', { v: 0.4, at: 0.42 }); d.goal.got(); }); return; }
      if (s.no === 3) { const q = shutting(E, s); if (q) { offer(E, ...q); return; } if (s.shut === 2 && s.since > 1 && s.since < 3) E.W.say('There. It’s shut.'); }
      if (s.since > 26 && s.no < 6) E.W.say(s.no === 3 && !s.shut ? 'It wants me to shut the door.' : s.no === 5 ? 'It says to go back.' : 'There was a cross on it. That’s where I have to go.'); offer(E, 'LOOK AT THE DRAWING', () => again(E, s), true);
    },
  });
}

// ───────────────────────── in words ─────────────────────────
const WHERE = { classroom: 'your old classroom', music: 'the music room', library: 'the library', nurse: 'the nurse’s office' };
export function huntText(io, spec) {
  const { rooms, things } = plan(spec.seed); const [r0, r1, r2] = rooms.map((k) => WHERE[k]); const [t0, t1] = things.map((k) => NAMES[k]);
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THE TREASURE HUNT', [say, acts])); const b = (t, fn) => btn(t, fn, { cls: 'pixel' }); snd.ready('huntsqueak', 'huntbump');
    // The balloon's where she left it. here: where she is now
    let [ball, here, rubbed, drawer, aside, aim] = [null, 0, false, false, false, GOAL.shoes]; const HELD = 'held';
    const show = (lines, ...bs) => { const draw = (l) => { clear(say); clear(acts); const g = flatGoal(aim); if (g) say.append(g); say.append(...l.map((t) => (t.startsWith('~') ? flatWhisper(t.slice(1)) : h('p', t)))); acts.append(...bs, ...(reading ? [] : toy((more) => draw([...lines, ...more])))); }; const reading = aside; aside = false; draw(lines); };
    const toy = (draw) => (ball === HELD ? [b('RUB THE BALLOON', () => { snd.play('huntsqueak', { v: 0.42 }); draw(rubbed ? ['It squeaks.'] : ['It squeaks.', '~That’s a horrible noise.', '~I’m doing it again.']); rubbed = true; }), b('LET GO OF THE BALLOON', () => { ball = here === 6 ? 'gone' : here; draw(here === 6 ? ['It goes up and up, until it’s a dot under the ceiling.', '~Well, that’s gone.'] : ['It goes up to the ceiling and bumps along it, and the string’s hanging down.']); })] : ball === here ? [b('PUSH THE BALLOON', () => { snd.play('huntbump', { v: 0.5 }); draw(['It floats away from you, bumps into the wall and comes back.']); }), b('TAKE THE STRING', () => { ball = HELD; draw(['You’ve got the balloon again.']); })] : []);
    const go = (n, a, fn) => () => { here = n; aim = a; fn(); }; const paper = (l, back) => b('TAKE THE NOTE', () => { snd.play('unfold', { v: 0.7 }); aside = true; show(typeof l === 'function' ? l() : l, b('LOOK UP', back)); }); const has = () => (ball === HELD ? ' You’re holding a balloon in it, the same as you are now.' : '');
    const one = () => show(['There’s a piece of paper in your left shoe, folded twice.'], paper(['It’s a crayon drawing of the room with the shoe lockers. You’re in it, and your ears are bigger than your head. Every one of the lockers is open. Next to the far door there’s a small black scribble.', 'It says “FETCH THE BALLOON”, and there’s a cross on the far door.', '~I’m twenty. I’m not fetching a fucking balloon.'], () => { aim = GOAL.balloon; show(['Every one of the lockers is open. Next to the far door, where the scribble is, there’s an empty chair, and it’s facing you.', '~Was there a chair down there?'], b('PUT YOUR SHOES ON AND GO', go(1, GOAL.balloon, hall))); }));
    const hall = () => { const note = paper(() => [`This one’s the long corridor. There’s ${t0} in it. The scribble’s halfway down the corridor, and it’s bigger than it was.${has()}`, 'It says “BRING IT WITH YOU”, and there’s a cross on the door at the end.', '~What did they scribble that out for?'], hall2); show(['There’s a balloon in the long corridor, with stars on it. It’s tied to a chair, and there’s a note on the chair.'], ...(ball == null ? [b('UNTIE THE BALLOON', () => { ball = HELD; aim = GOAL.next; show(['It follows you when you pull on the string.', '~Fine. You’re coming with me.'], note); })] : []), note); };
    const hall2 = () => { aim = GOAL.next; show([`There’s ${t0}, and there was nothing there when you looked down. Halfway down the corridor there’s an empty chair, and it’s facing you.`, '~There wasn’t a chair there.', ...(drawer ? [] : ['Further along there’s a little cabinet, and its top drawer isn’t shut.'])], ...(drawer ? [] : [b('OPEN THE DRAWER', () => { drawer = true; recall.find('hunt', 'mask'); snd.play('slide', { v: 0.35, rate: 1.3 }); show(['There’s a paper mask in it, from the festival. It’s got the face of a fox.', '~It smells like fried squid.'], b('GO WHERE THE CROSS IS', go(2, GOAL.next, shut))); })]), b('GO WHERE THE CROSS IS', go(2, GOAL.next, shut))); };
    const shut = () => show([`It’s ${r0}. The door’s still open behind you, and there’s another chair with a note on it.`], paper(() => [`It’s ${r0}, and there’s ${t1} in it. The scribble’s standing in the door behind you, and it’s nearly as tall as you are.${has()}`, 'It says “SHUT THE DOOR”.', '~It’s the same fucking scribble.'], () => { aim = GOAL.shut; show([`There’s ${t1}. The empty chair from the corridor’s right outside the door, and it’s facing you.`, '~All right. I’m shutting it.'], b('SHUT THE DOOR', () => { snd.play('shut', { v: 0.45 }); aim = GOAL.next; show(['You shut it, and now it won’t open any more. The door at the other end isn’t locked.'], b('GO THROUGH THE OTHER DOOR', go(3, GOAL.next, dont))); })); }));
    const dont = () => show([`It’s ${r1}. The far door’s shut. There’s a chair with a note on it.`], paper(() => [`It’s ${r1}. The far door’s open, and it’s black behind it. The scribble’s behind you.${has()} The sun’s been scribbled out as well.`, 'It says “DON’T GO IN”, and there’s a cross on the open door.', '~Then don’t draw a cross on it.'], () => show([`The far door’s open now.${ball === HELD ? ' The balloon’s pulling toward it.' : ''}`, '~That door was shut.', 'Somebody’s using a crayon on the other side of it.', '~Somebody’s drawing in there.'], b('LOOK BEHIND YOU', () => show(['The empty chair’s right behind you, and it’s facing you.', '~I shut the door on you.'], b('GO IN', go(4, GOAL.next, back)))))));
    const back = () => show([`It’s ${r2}, and there’s nobody here. There’s a chair with a note on it, and there are four crayons lying around it.`, '~All right, where are you?'], paper(() => [`It’s ${r2}. The far door’s been scribbled out. The other scribble’s right next to you, and it’s taller than you are. They were pressing so hard that there’s a hole in the paper.${has()}`, 'It says “GO BACK”, and there’s a cross on the door that you came in by.', '~I just came from there.'], () => { aim = GOAL.back; show(['There’s crayon all over the far door, and it’s locked. There’s a cross on the other one. The empty chair’s right next to you, and you could touch it.', '~I’m not looking at it.'], b('GO BACK', go(5, GOAL.next, last))); }));
    const last = () => show(['It isn’t the room that you came from. It’s a long, dark corridor with nothing in it, and it takes you a while to get to the end. There’s a chair with a note on it, and that’s the only one.', '~That’s not where I came from.'], paper(['It’s the gym, with you in the middle of it. You’re so small that you’ve only got dots for feet, and there’s nothing else in there. It doesn’t say anything.', '~They’ve drawn me too small.', '~At least there’s no scribble on this one.'], () => show(['The door to the gym’s open.'], b('GO IN', go(6, GOAL.gym, () => { snd.play('open', { v: 0.7 }); show(['The hoop’s as high up as a window on the third floor, and the lines on the floor are wider than your hand. It takes you a minute to walk to the other door.', '~Oh. No, they haven’t.'], b('GO THROUGH THE OTHER DOOR', go(7, GOAL.bed, bed))); })))));
    const bed = () => { if (ball === HELD) recall.find('hunt', 'balloon'); show([spec.own === false ? 'It’s your old room, from when you still lived here. There’s a note in the bed.' : 'It’s your room. There’s a note in your bed.'], paper(() => [`It’s the room you’re in, and there’s a tin on the floor. The scribble’s holding your hand.${has()}`, 'It says “I TOLD YOU”.', '~You didn’t tell me shit.'], () => { aim = GOAL.tin; show(['There’s a cookie tin on the floor. The empty chair’s next to the bed.', '~Get out of my room.'], b('OPEN THE TIN', tin)); })); };
    const tin = () => { snd.play('tin', { v: 0.5 }); aim = null; recall.find('hunt', 'two'); show(['It’s full of drawings, and they’re the same ones, but there’s no scribble on them. There’s another girl instead, on the chair. She’s smiling, and she’s got your ears.', 'She’s by the far door in the first one, and in the others she’s behind you, and next to you, and holding your hand.', '~Both of them have got my ears.'], b('LOOK AT THE LAST ONE', () => { aim = GOAL.cookie; show(['You’re asleep in that one. She’s sitting next to your bed, and there’s a cookie on the floor. It’s signed “DARLEY”, and the R’s the wrong way around.', '~So who’s on the chair?'], b('LOOK NEXT TO THE BED', () => show(['There’s a cookie on the floor.'], b('PICK IT UP', () => { clear(io.stage); resolve({ cookie: true, balloon: ball === HELD }); })))); })); };
    one();
  });
}
