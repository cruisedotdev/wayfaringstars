// The treasure hunt (Agnes Khan's horror; docs/khan/HORROR17.md §5). Darley's. There's a note in her shoe, and it's a drawing of where she's standing, except for one thing. A few seconds later
// it's like that. A cross says where the next one is. There are seven, and the last one's in her own bed.
//
//   huntWidget(io, spec) → { cookie: true }     spec: { seed, own, bot, fallback }     own: false when Room 214 isn't hers any more
//   huntText(io, spec)                          the same thing without 3D
//
// The drawings are the real place, looked at in the frame when she picks the note up (hunt_draw.js). What's different is there for that one frame, and nobody sees it. It's there for good while
// she's got the paper right in front of her face.
import { h, win, btn, clear } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { mat4 } from '../gl.js';
import { mesh, shoes } from '../places.js';
import { kit } from '../curb.js';
import { seat } from '../fixtures.js';
import { leaf, own, doorway, DW, DH } from '../halls.js';
import { passage, classroom, music, library, nurse, lockers, gym, ballOf, R0 } from '../school.js';
import { flatWhisper } from '../whisper.js';
import { bearing, dist, clamp } from '../view.js';
import { small, mix, ease } from './fair_paint.js';
import { pane, box } from './fair_sets.js';
import { look, sees, crayon, doll, cross, arrow, circle, wax, UV } from './hunt_draw.js';

const PI = Math.PI; const BIG = 2.8; const COOKIE = [-0.68, -0.78]; const FAR = 0.75;
// How near the paper can come. The camera doesn't show anything that's nearer than 7 cm, and what's in her hand is a lot closer than it looks (maze.js, CLOSE).
const NEAR = 0.39;

// Where things are in each of the rooms. note: the chair with the note on it. spot: what's going to be different. far: where the later ones are drawn from
const ROOMS = {
  classroom: { build: classroom, o: { din: 'slide', dout: 'slide', what: 'none' }, note: [2.4, -0.45, -0.3], spot: [4.8, -0.5], far: [7.2, -0.8] },
  music: { build: music, o: { din: 'slide', dout: 'slide' }, note: [-0.85, -1.9, 0.4], spot: [-0.15, -4.9], far: [0.45, -7.9] },
  library: { build: library, o: { din: 'slide', dout: 'door' }, note: [0.45, -3.0, -0.2], spot: [-0.42, -5.5], far: [0.35, -9.0] },
  nurse: { build: nurse, o: { din: 'slide', dout: 'door' }, note: [0.55, -1.7, -0.3], spot: [0.15, -4.7], far: [1.45, -6.0] },
};
const THINGS = ['ball', 'chair', 'tower', 'umbrella', 'balloon', 'boats'];
export const NAMES = { ball: 'a ball on the floor', chair: 'a chair on its side', tower: 'four chairs on top of each other', umbrella: 'an open umbrella', balloon: 'a balloon', boats: 'five paper boats in a row', lockers: 'every one of the shoe lockers open', tin: 'a cookie tin next to your bed' };
export function plan(seed) { const r = small(seed * 17 + 9); const mixed = (l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; }; const t = mixed(THINGS); return { rooms: mixed(Object.keys(ROOMS)).slice(0, 3), things: ['lockers', t[0], t[1], t[2], t[3]], tall: t[4] }; }

// ───────────────────────── what's different ─────────────────────────
function thing(G, what, x, z, ry = 0) {
  const m = mesh(); const k = kit(m); const one = (it) => { const m0 = it.m; it.m = m0 ? mat4.mul(mat4.at(x, 0, z, ry), m0) : mat4.at(x, 0, z, ry); it.on = false; return it; };
  if (what === 'ball') { const b = ballOf(G); b.m = mat4.at(0, R0, 0, 0.6, 0.4); return { items: [one(b)], high: 0.12 }; }
  if (what === 'chair') { seat(m, 0, 0, 0, { kind: 0 }); const it = G.mesh(m); it.m = mat4.at(0.2, 0.2, 0, 0.5, 0, PI / 2); return { items: [one(it)], high: 0.2, r: 0.35 }; }
  if (what === 'tower') { seat(m, 0, 0, 0, { kind: 0 }); const a = G.mesh(m); return { items: [0, 1, 2, 3].map((i) => { const it = { ...a }; it.m = mat4.at(0.02 * Math.sin(i * 2), i * 0.445, 0.03 * i, i * 0.42 + 0.1); return one(it); }), high: 1.1, r: 0.33 }; }
  if (what === 'umbrella') { const R = 0.52; const f = (u, v) => { const t = u * PI * 2; const s = Math.abs(Math.sin(t * 4)); const q = R * v * (1 - 0.09 * v * s); return [q * Math.cos(t), 0.42 * (1 - v * v) + 0.02 - 0.03 * v * s, q * Math.sin(t)]; }; k.sheet('dark', f, 32, 7, { sh: 3.4 }); for (let i = 0; i < 8; i++) { const t = i / 8 * PI * 2; k.rod('chrome', Array.from({ length: 6 }, (_, j) => { const p = f(i / 8, j / 5); return [p[0], p[1] + 0.006, p[2]]; }), 0.004, { n: 4, sh: 1.6 }); } k.rod('chrome', [[0, 0.43, 0], [0, 0.52, 0]], 0.006, { n: 5, sh: 2 }); const it = G.mesh(m); it.m = mat4.at(0, 0.1, 0, 0, 0.42); return { items: [one(it)], high: 0.3, r: 0.4 }; }
  if (what === 'balloon') { k.lathe('white', [[1.34, 0.0004], [1.35, 0.03], [1.4, 0.09], [1.48, 0.135], [1.57, 0.142], [1.65, 0.11], [1.69, 0.06], [1.705, 0.0004]], { seg: 20, sh: 1 }); k.lathe('white', [[1.32, 0.016], [1.342, 0.006]], { seg: 7, sh: 0.8 }); k.rod('white', Array.from({ length: 12 }, (_, i) => [0.02 * Math.sin(i * 0.9), 1.33 - i * 0.118, 0.02 * Math.cos(i * 0.7)]), 0.0028, { n: 3, sh: 0.8 }); k.lathe('iron', [[0, 0.04], [0.03, 0.04], [0.036, 0.02], [0.036, 0.0004]], { seg: 10, sh: 2 }); return { items: [one(G.mesh(m))], high: 1.5, r: 0.2, sway: true }; }
  if (what === 'boats') { for (let i = 0; i < 5; i++) { const K = k.at(0.03 * Math.sin(i * 3), 0, -0.8 + i * 0.4, 0.12 * Math.sin(i * 2)); const [a, b] = [0.17, 0.065]; for (const e of [-1, 1]) { K.two(() => { K.face('white', [[-a, 0.075, 0], [-a * 0.55, 0, e * 0.012], [a * 0.55, 0, e * 0.012], [a, 0.075, 0]], [0, 0.2, e], 0.95); K.face('white', [[-a, 0.077, 0], [a, 0.077, 0], [a * 0.5, 0.05, e * b], [-a * 0.5, 0.05, e * b]], [0, 1, e], 0.8); K.face('white', [[-0.055, 0.05, e * 0.008], [0.055, 0.05, e * 0.008], [0, 0.17, 0], [0, 0.17, 0]], [0, 0.2, e], 1.1); }); } } return { items: [one(G.mesh(m))], high: 0.08, r: 0.3 }; }
  // The tin, with its lid on.
  k.lathe('enamel', [[0, 0.118], [0.004, 0.122], [0.075, 0.122], [0.077, 0.126], [0.1, 0.126], [0.104, 0.12], [0.105, 0.0004]], { seg: 26, sh: 1.25 }); k.lathe('dark', [[0.03, 0.1225], [0.058, 0.1225]], { seg: 26, sh: 2.5 }); k.lathe('white', [[0.1055, 0.05], [0.106, 0.0004]], { seg: 16, sh: 0.8 }); return { items: [one(G.mesh(m))], high: 0.05 };
}
// A note that's been folded twice, and it's standing up by itself.
const folded = (G, x, y, z, ry) => { const m = mesh(); const k = kit(m); for (const e of [-1, 1]) k.two(() => k.face('white', [[-0.055, 0, e * 0.03], [0.055, 0, e * 0.03], [0.055, 0.085, 0], [-0.055, 0.085, 0]], [0, 0.3, e], 1.25)); const it = G.mesh(m); it.m = mat4.at(x, y, z, ry); return it; };

// ───────────────────────── the places ─────────────────────────
// Every place with a note in it: { no, note: [x, y, z], what, spot, far }
function place(E, s, { no, note, what, spot, far, chair = true, to }) {
  const { G } = E; const [x, z, ry] = note; if (chair) { const m = mesh(); seat(m, 0, 0, 0, { kind: 1 }); const it = G.mesh(m); it.m = mat4.at(x, 0, z, ry); s.items.push(it); s.walls.push(box(x - 0.2, x + 0.2, z - 0.2, z + 0.2)); }
  const y = chair ? 0.455 : note[3]; s.paper = folded(G, x, y, z, ry + 0.3); s.items.push(s.paper); s.no = no; s.at = [x, y, z]; s.what = what; s.spot = spot; s.far = far; s.to = to || (s.ports.out && [s.ports.out.x, s.ports.out.z]); s.read = 0; s.step = () => {}; s.fresh = null;
  if (what === 'lockers') { const [shut, wide] = s.items; s.set = (on) => { shut.on = !on; wide.on = on; }; s.high = 1; } else if (what) { const t = thing(G, what, spot[0], spot[1], (no * 1.3) % 3); s.items.push(...t.items); s.set = (on) => { for (const it of t.items) it.on = on; }; s.high = t.high; s.hard = t.r ? box(spot[0] - t.r * 0.7, spot[0] + t.r * 0.7, spot[1] - t.r * 0.7, spot[1] + t.r * 0.7) : null; if (t.sway) { const [it] = t.items; const m0 = it.m; s.live2 = (T, calm) => { if (!calm) it.m = mat4.mul(m0, mat4.at(0, 0, 0, 0, 0.012 * Math.sin(T * 0.9), 0.014 * Math.sin(T * 0.7))); }; } }
  if (no > 1 && no < 7) for (const [a, b] of [[x, z], ...(spot ? [spot] : [])]) s.lights.unshift({ x: a, y: 2.35, z: b, i: no === 6 ? 0.5 : 1.6, k: 0.28 });
  s.set?.(false); s.enter = () => { if (s.read < 3 && s.ports.out?.door) s.ports.out.door.locked = true; }; return s;
}
// The gym, and it's three times as big as it should be. The doors aren't.
function huge(E) {
  const s = gym(E.G, {}); const S = mat4.at(0, 0, 0, 0, 0, 0, BIG); const items = s.items.filter((it) => !it.leaf); items.shift(); for (const it of items) it.m = it.m ? mat4.mul(S, it.m) : S; const N = -20 * BIG; const m = mesh(); const K = kit(m); const [w, top] = [DW * BIG / 2 + 0.6, DH * BIG + 0.6]; const D = 0.24;
  for (const [z, n] of [[-D, -1], [N + D, 1]]) { pane(K, [-w, z], [w, z], top, { mat: 'wood', low: null, holes: [[w - DW / 2, w + DW / 2, 0, DH]], step: 3, n: [0, 0, n], sh: 0.9 }); doorway(m, 0, z, n < 0 ? PI : 0, { w: DW, h: DH }); for (const e of [-1, 1]) K.box('wood', e * w, top / 2, z - n * D / 2, 0.04, top, D, { sh: 0.8 }); K.box('wood', 0, top, z - n * D / 2, 2 * w, 0.04, D, { sh: 0.9 }); }
  const ports = { in: { x: 0, z: -D, ry: PI, w: DW, h: DH, door: { k: 0, open: false } }, out: { x: 0, z: N + D, ry: 0, w: DW, h: DH, door: { k: 0, open: false } } }; const doors = [leaf(E.G, ports.in, { x: 0, z: -D, ry: 0 }), leaf(E.G, ports.out, { x: 0, z: N + D, ry: 0 })]; const Wd = 8.5 * BIG;
  const walls = [box(-Wd - 0.4, -Wd, N, 0), box(Wd, Wd + 0.4, N, 0), ...[-D, N + D].flatMap((z) => [box(-Wd, -DW / 2 - 0.03, z - 0.05, z + 0.05), box(DW / 2 + 0.03, Wd, z - 0.05, z + 0.05)]), box(-Wd, (-8.5 + 2.4 + 1.3) * BIG, N, 0), box((8.5 - 2) * BIG, Wd, -15.5 * BIG, -12.5 * BIG)];
  const lights = s.lights.filter((l) => l.k !== 0.5).map((l) => ({ ...l, x: l.x * BIG, y: l.y * BIG, z: l.z * BIG, i: l.i * BIG ** 1.15 * (l.fill ? 3 : 1.2), k: (l.k || 0.35) / BIG / 1.6, far: 200 })); lights.push({ x: 0, y: 2.3, z: N + 1.4, i: 1.2, k: 0.4, far: 60 }, { x: 0, y: 2.3, z: -1.4, i: 0.7, k: 0.4, far: 30 }); const env = { ...s.env, amb: 0.03, fogK: s.env.fogK / BIG, fogC: s.env.fogC / BIG, fogS: s.env.fogS / BIG };
  return { items: [E.G.mesh(m), ...items, ...doors], walls, ports, lights, env, people: [], sound: 'floor', hand: 0.3, next: { out: 'bed' } };
}

// ───────────────────────── the night ─────────────────────────
const SAYS = { 1: 'It wasn’t like that before.', 2: 'I was looking at it. I only looked down for a second.', 3: 'There’s nobody in here. I’d have heard them.' };
export function huntWidget(io, spec) {
  const { rooms, things } = plan(spec.seed); const order = ['shoes', 'hall', 'r0', 'r1', 'r2', 'last', 'gym', 'bed']; const next = (id) => ({ out: order[order.indexOf(id) + 1] });
  const segs = {
    shoes: (E) => { const s = lockers(E.G, { din: 'door', dout: 'door' }); const m = mesh(); shoes(m, -1.62, -2.35, 0.25, 0.6); s.items.push(E.G.mesh(m)); s.next = next('shoes'); return place(E, s, { no: 1, note: [-1.56, -2.35, 0.2, 0.075], chair: false, what: things[0], spot: [-1.35, -5], far: [-1.35, -8.6] }); },
    hall: (E) => { const s = passage(E.G, { len: 17, lit: [1, 1, 1], dout: 'slide', seed: spec.seed }); s.next = next('hall'); return place(E, s, { no: 2, note: [-0.95, -3.9, 0.5], what: things[1], spot: [0.5, -6.6], far: [0.2, -11.5] }); },
    last: (E) => { const s = passage(E.G, { len: 9, lit: [1, 0, 0], sink: false, dout: 'door', seed: spec.seed + 2 }); s.next = next('last'); return place(E, s, { no: 6, note: [-0.8, -6.4, 0.6], what: null, spot: null }); },
    gym: (E) => { const s = huge(E); const cam = { x: -9, y: 11.5, z: -20 * BIG + 9, pitch: -0.2, fov: 1.0 }; cam.yaw = Math.atan2(1 - cam.x, cam.z + 6); const lum = look(E.G, { items: s.items, lights: s.lights.slice(0, 5), env: s.env, hand: null }, cam); const [x, y] = sees(cam, 1.2, 0, -9); for (const w = crayon('hunt:6', null, lum, (g) => {
      const [a, b, t] = [8.5 * BIG, 6.6 * BIG, cam.z + 3]; const edge = (p, q) => { const n = 26; const l = []; for (let i = 0; i <= n; i++) { const [u, v, k] = sees(cam, ...p.map((c, j) => mix(c, q[j], i / n))); if (k > 0.6) l.push([u, v]); } if (l.length > 1) wax(g, l, 5, 0.02); }; for (const e of [-1, 1]) { edge([e * a, 0, 0], [e * a, b, 0]); edge([e * a, 0, 0], [e * a, 0, t]); edge([e * a, b, 0], [e * a, b, t]); edge([e * 0.5, 0, 0], [e * 0.5, 2, 0]); } edge([-a, 0, 0], [a, 0, 0]); edge([-a, b, 0], [a, b, 0]); edge([-0.5, 2, 0], [0.5, 2, 0]); doll(g, x, y, 30); cross(g, 256, 300); }, { most: 0.06 }); !w.next().done;); return s; },
    bed: (E) => { const s = own(E.G, {}); s.next = {}; s.lights.unshift({ x: -0.5, y: 2.15, z: -2.0, i: 1.25, k: 0.3 }); place(E, s, { no: 7, note: [-1.55, -0.62, 0.4, 0.62], chair: false, what: 'tin', spot: [-0.62, -1.75], far: [0.6, -4.6], to: [-0.62, -1.75] }); const c = mesh(); kit(c).lathe('white', [[0, 0.03], [0.004, 0.036], [0.01, 0.036], [0.014, 0.03], [0.016, 0.0004]], { seg: 18, sh: 0.95 }); for (const [a, b] of [[0.012, 0.01], [-0.015, 0.004], [0.002, -0.018], [-0.006, 0.02]]) kit(c).box('dark', a, 0.016, b, 0.0095, 0.005, 0.0095, { sh: 0.6 }); s.cookie = E.G.mesh(c, { on: false }); s.cookie.m = mat4.at(COOKIE[0], 0, COOKIE[1], 0.4, 0, 0, 1.75); s.items.push(s.cookie); return s; },
  };
  rooms.forEach((k, i) => { const R = ROOMS[k]; segs[`r${i}`] = (E) => { const s = R.build(E.G, R.o); s.next = next(`r${i}`); s.fresh?.(); return place(E, s, { no: 3 + i, note: R.note, what: things[2 + i], spot: R.spot, far: R.far }); }; });

  // Looking at it from somewhere else, for one frame that nobody sees.
  const from = (E, pose, fn) => { const { cam } = E; const was = { x: cam.x, y: cam.y, z: cam.z, yaw: cam.yaw, pitch: cam.pitch, roll: cam.roll, fov: cam.fov }; const hand = E.carried; E.carry(null); Object.assign(cam, { roll: 0, fov: 1.15 }, pose); E.t += 1e-5; E.look(); try { return fn({ ...cam }); } finally { Object.assign(cam, was); E.t += 1e-5; E.look(); if (hand) E.carry(hand); } };
  const toward = (x, y, z, tx, ty, tz) => ({ x, y, z, yaw: Math.atan2(tx - x, -(tz - z)), pitch: clamp(Math.atan2(ty - y, Math.hypot(tx - x, tz - z)), -0.6, 0.4) });
  const spotOf = (s, cam) => { const [x, z] = s.to; return sees(cam, x, 0.05, z); };
  const way = (g, s, cam) => { const [x, y, d] = spotOf(s, cam); if (s.no === 7) { circle(g, x, y - 6, 44, 30); return; } if (d > 0.3 && x > 30 && x < 482 && y > 30) { cross(g, x, Math.min(y, 290)); return; } const right = d > 0.3 ? x > 256 : Math.sin(Math.atan2(s.to[0] - cam.x, -(s.to[1] - cam.z)) - cam.yaw) > 0; arrow(g, right ? 405 : 107, 250, right ? 0 : PI); };
  const her = (g, cam, x, z) => { const [a, b, d] = sees(cam, x, 0, z); const [, c] = sees(cam, x, 1.62, z); if (d > 0.4) doll(g, a, b, clamp(b - c, 26, 330)); };

  // She picks it up: that's when it's looked at, twice, and then it's drawn while she's unfolding it.
  function take(E, s) {
    const { d, cam } = E; s.paper.on = false; E.offer(null); snd.play('unfold', { v: 0.7 }); const name = `hunt:${s.no}`; d.name = name; d.shown = null; d.t = 0; d.of = s; s.read = 1; d.face = s.spot; if (s.no === 7 && s.ports.in.door?.open) E.shut(s.ports.in.door, { ends: 'shut' }); if (s.no === 6) { d.job = null; return; }
    const [sx, sz] = s.spot; const late = s.no > 3 && s.no < 7; const pose = late ? toward(s.far[0], 1.25, s.far[1], cam.x, 0.85, cam.z) : toward(cam.x, 1.45, cam.z, sx, s.no === 7 ? 0.1 : Math.min(1, s.high), sz); if (!late && s.no < 7) pose.pitch *= 0.75; const me = [cam.x, cam.z]; if (late) { pose.yaw = Math.atan2((cam.x + sx) / 2 - pose.x, -((cam.z + sz) / 2 - pose.z)); }
    const shot = () => look(E.G, E.scene, E.cam); let eye = null;
    d.job = (function* () { const before = from(E, pose, (c) => { eye = c; return shot(); }); yield; s.set(true); let after; try { after = from(E, pose, shot); } finally { s.set(false); } yield; yield* crayon(name, before, after, (g) => { if (late) her(g, eye, ...me); way(g, s, eye); }, { seed: s.no }); })();
  }
  const pose7 = { x: 1.2, y: 1.7, z: -4.0 };
  // The ones in the tin: every place that she's been in, from high up, and she's in all of them.
  function above(E, s) { const { d, cam } = E; const [fx, fz] = s.far || [0.2, -1.2]; const pose = toward(fx, 2.15, fz, cam.x, 0.7, cam.z); const me = [cam.x, cam.z]; if (dist({ x: fx, z: fz }, ...me) < 0.8) return; let eye; const lum = from(E, pose, (c) => { eye = c; return look(E.G, E.scene, E.cam); }); const name = `hunt:tin${s.no}`; d.jobs.push(crayon(name, null, lum, (g) => her(g, eye, ...me), { seed: s.no + 20, most: 0.065 })); d.tin.push(name); }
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
  function away(E) { const { d } = E; const s = d.of; drop(E); d.shown = null; d.name = null; s.read = Math.max(2, s.read); snd.play('book', { v: 0.3, rate: 1.4 }); }

  const near = (E, x, z, r = 1.25, a = 0.75) => dist(E.cam, x, z) < r && Math.abs(bearing(E.cam, x, z)) < a;
  // The last page is her asleep, and the cookie's put there behind that one.
  const page = (E, s) => { const { d } = E; if (d.page < d.tin.length) { hold(E, d.tin[d.page]); return; } hold(E, 'hunt:asleep', () => { s.cookie.on = true; }); E.W.say('That’s me. I’m asleep in that one.'); };
  function tin(E, s) {
    const { d } = E; const n = d.tin.length; if (d.page == null) { if (!s.done) { E.offer('LOOK AT THE DRAWING', () => again(E, s)); return; } if (near(E, ...s.spot, 1.5, 0.9)) { E.offer('OPEN THE TIN', () => { d.page = 0; snd.play('tin', { v: 0.5 }); E.S.say('It’s full of drawings.', { ms: 2400 }); page(E, s); }); return; } E.offer(null); if (s.since > 14 && !d.hint7) { d.hint7 = true; E.W.say('There’s a tin on the floor.'); } return; }
    if (d.page < n) { E.offer('THE NEXT ONE', () => { d.page += 1; snd.play('book', { v: 0.24, rate: 1.5 }); page(E, s); }); return; }
    if (d.page === n) { E.offer('PUT THEM BACK', () => { d.page += 1; drop(E); snd.play('tin', { v: 0.4 }); s.since = 0; }); return; }
    if (near(E, ...COOKIE, 1.5, 1)) E.offer('PICK UP THE COOKIE', () => { snd.play('plop', { v: 0.01 }); s.cookie.on = false; E.end({ cookie: true }, 1300); }); else { E.offer(null); if (s.since > 8 && !d.hint8) { d.hint8 = true; E.W.say('There’s something on the floor next to the bed.'); } }
  }
  return maze(io, spec, {
    label: 'The school at night, and a hunt with drawings for clues. Pick up the notes, look at them, and go where the cross is.', start: spec.start || 'shoes', speed: 1.8, segs, all: order.filter((x) => x !== (spec.start || 'shoes')), from: { x: -1.35, z: -1.0 },
    begin(E) { Object.assign(E.d, { tin: [], jobs: [], job: null, page: null }); drone.set(null, 2); const bed = snd.loop('inside', { v: 0.35 }); snd.ready('unfold', 'crayon', 'book', 'tin'); E.V.onEnd(() => bed.stop(0.6)); E.W.say('There’s something in my shoe.'); },
    step(E, dt) {
      const s = E.cur; const { d, cam } = E; s.since = (s.since || 0) + dt; s.live2?.(E.t, E.calm); const t0 = performance.now(); const work = d.job || d.jobs[0]; if (work) { while (performance.now() - t0 < 5) if (work.next().done) { if (work === d.job) d.job = null; else d.jobs.shift(); break; } }
      if (E.t > 480 && !d.over) { d.over = true; E.end({ cookie: false }, 1300); return; }
      held(E, dt); if (!d.sheet && !d.name && d.of && s === d.of && s.no < 6 && !s.above) { s.above = true; above(E, s); }
      if (d.name) {
        d.t += dt; if (!d.shown) {
          // While she's unfolding it she turns toward the place that's in it.
          if (d.face && !d.of.done) { const k = 1 - Math.exp(-dt * 5); const p = clamp(Math.atan2(s.high - cam.y, dist(cam, ...d.face)), d.of.no === 7 ? -0.9 : -0.45, 0.1); cam.yaw += bearing(cam, ...d.face) * k; cam.pitch += (p - cam.pitch) * k; } if (d.t > 0.7 && !d.job) { d.shown = d.name; d.t = 0; const o = d.of; hold(E, d.name, () => { if (o.set && !o.done) change(E, o); }); if (d.of.no === 4) E.W.say('That’s me.', 'Who’s standing over there?'); if (d.of.no === 6) E.W.say('That’s the gym. They’ve drawn me too small.'); } return; }
        E.offer(d.t > 1.5 ? 'PUT IT AWAY' : null, () => away(E)); return;
      }
      if (s.read === 2) { s.read = 3; s.since = 0; if (s.ports.out?.door && s.next.out) { s.ports.out.door.locked = false; s.ports.out.door.tried = false; } }
      if (s.read === 3 && s.done && !s.told && SAYS[s.no] && s.spot && Math.abs(bearing(cam, ...s.spot)) < 0.45) { s.told = true; E.W.say(SAYS[s.no]); }
      if (s.id === 'bed' && s.read === 3) { if (d.page == null && d.sheet) { E.offer(null); return; } if (!d.asleep) { d.asleep = true; asleep(E, s); } tin(E, s); return; }
      if (s.paper?.on && s.read === 0) { if (near(E, s.at[0], s.at[2], 1.35, 0.85)) E.offer('TAKE THE NOTE', () => take(E, s)); else { E.offer(null); if (s.since > 16 && !s.hint) { s.hint = true; E.W.say(s.no === 1 ? 'It’s in the shoe. On the left.' : s.no === 7 ? spec.own === false ? 'There’s one in the bed. That used to be mine.' : 'There’s one in my bed.' : 'There’s another one, on the chair.'); } } return; }
      if (s.read === 3 && s.since > 26 && !s.hint2) { s.hint2 = true; E.W.say('There was a cross on it. That’s where I have to go.'); }
      if (s.no && s.read === 3 && s.no < 7) E.offer('LOOK AT THE DRAWING', () => again(E, s)); else E.offer(null);
    },
  });
  function again(E, s) { const { d } = E; d.name = `hunt:${s.no}`; d.shown = null; d.t = 0.2; d.of = s; d.face = s.spot; snd.play('unfold', { v: 0.5, take: 1 }); }
  function change(E, s) { s.set(true); s.done = true; snd.play('crayon', { v: 0.18, pan: -0.4 }); if (s.hard) { const [x, z] = s.spot; if (dist(E.cam, x, z) > 0.8) { s.walls.push(s.hard); E.rewall(); } } }
  // Her in her bed, and the cookie on the floor next to it. It's drawn before the cookie's there.
  function asleep(E, s) { const pose = toward(pose7.x, pose7.y, pose7.z, -1.2, 0.35, -1.1); let eye; const lum = from(E, pose, (c) => { eye = c; return look(E.G, E.scene, E.cam); }); const [hx, hy] = sees(eye, -1.6, 0.68, -0.55); const [cx, cy] = sees(eye, COOKIE[0], 0, COOKIE[1]); E.d.jobs.push(crayon('hunt:asleep', null, lum, (g) => { doll(g, hx, hy, 150, { asleep: true }); circle(g, cx, cy, 15, 9); for (const [a, b] of [[-5, -2], [4, -3], [1, 3]]) circle(g, cx + a, cy + b, 1.2); }, { seed: 40, most: 0.065 })); }
}

// ───────────────────────── in words ─────────────────────────
const WHERE = { classroom: 'your old classroom', music: 'the music room', library: 'the library', nurse: 'the nurse’s office' };
export function huntText(io, spec) {
  const { rooms, things } = plan(spec.seed); const list = ['the room with the shoe lockers', 'the long corridor', ...rooms.map((k) => WHERE[k])];
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THE TREASURE HUNT', [say, acts])); const b = (t, fn) => btn(t, fn, { cls: 'pixel' });
    const show = (lines, ...bs) => { clear(say); clear(acts); say.append(...lines.map((l) => (l.startsWith('~') ? flatWhisper(l.slice(1)) : h('p', l)))); acts.append(...bs); }; const paper = (l, t, fn) => b(t, () => { snd.play('unfold', { v: 0.7 }); show(l, b('LOOK UP', fn)); });
    const note = (i) => { const what = NAMES[things[i]]; const drawn = i === 0 ? 'It’s a drawing in crayon of the room with the shoe lockers, from where you’re standing. In the drawing they’re all open.' : i === 1 ? `This one’s the long corridor, and in the drawing there’s ${what}.` : i === 2 ? `It’s ${list[i]}, and in the drawing there’s ${what}.` : `It’s ${list[i]}, seen from the other end of it. There’s ${what}, and there’s a girl with big ears, holding a piece of paper.`;
      const after = ['Now they’re all open.', 'It’s there. You were looking down for a few seconds, and you didn’t hear anything.', 'It’s there when you look up.', 'It’s there, and there’s nobody at the other end of the room.', 'You don’t look for it. You know it’s there.'][i];
      const start = i ? `There’s a cross over the door in the drawing, so you go through it. In ${list[i]} there’s a chair with another note on it.` : 'There’s a piece of paper in your shoe, folded twice.'; show([start], paper([drawn, ...(i === 3 ? ['~That’s me.'] : [])], 'TAKE THE NOTE', () => show([after], b('GO WHERE THE CROSS IS', () => (i < 4 ? note(i + 1) : gymIn()))))); };
    const gymIn = () => show(['The sixth one’s in front of the gym. It’s a drawing of the gym with you in it, and you’re so small that you’ve only got dots for feet.', '~They’ve drawn me too small.'], b('OPEN THE DOORS', () => { snd.play('open', { v: 0.7 }); show(['They haven’t. The hoop’s as high up as a window on the third floor, and the lines on the floor are wider than your hand. It takes you a minute to walk to the other door.'], b('GO THROUGH THE OTHER DOOR', last)); }));
    const last = () => show([spec.own === false ? 'It’s your old room, from when you still lived here. There’s a note in the bed.' : 'It’s your room. There’s a note in your bed.'], paper(['It’s the room you’re in, and there’s a tin on the floor.'], 'TAKE THE NOTE', () => show(['There’s a cookie tin on the floor.'], b('OPEN IT', () => { snd.play('tin', { v: 0.5 }); show(['It’s full of drawings, one for each of the rooms you were in tonight. You’re in all of them.', 'In the last one you’re asleep, and there’s a cookie on the floor next to the bed.'], b('LOOK NEXT TO THE BED', () => show(['There is one.'], b('PICK IT UP', () => { clear(io.stage); resolve({ cookie: true }); })))); }))));
    note(0);
  });
}
