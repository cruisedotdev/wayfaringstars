// The four wards, and what's between them (Agnes Khan's horror; docs/khan/HORROR18.md §4 and §8). Each of them's a piece for maze.js. What they're made of is in ward_kit.js, and what
// happens to all of them together (what she's read, the charts, the slippers) is in ward.js, which hands it in as C.
//
//   now(E, C)     today's: curtains on rails, buttons to call somebody with, tables on wheels. She wakes up in here
//   link(E, C)    a corridor
//   iron(E, C)    iron beds, tall windows and a stove
//   post(E, C)    a long corridor with a desk at the start of it. The trolley comes by itself
//   cots(E, C)    small beds, something turning over some of them, and a music box
//   grow(E, C)    a corridor that's almost twice as big at the far end
//   big(E, C)     the iron ward again, and it's almost twice as big, too
//
// There's one thing in each ward at most, and the walks between them are only walks. The lamps go on ahead of her and off behind her, and they don't make a sound (lamps).
// A bed's only there with all of its parts while she's near it (lods).
import { snd } from '../snd.js';
import { mat4 } from '../gl.js';
import { at } from '../models.js';
import { skin, turned } from '../shape.js';
import { make } from '../gear.js';
import { level } from '../light.js';
import { nurseDesk, medicine } from '../lessons.js';
import { clockAt } from '../fittings.js';
import { clamp, bearing, dist, panOf } from '../view.js';
import { TAU, mix, st, h2, sheet, solid } from './tank_kit.js';
import * as K from './ward_kit.js';

const { ROOMS, DOOR, BIG, spotOf, copy, block } = K; const BK = K.K; const PI = Math.PI;
export const face = (s) => -s * PI / 2; // a bed on that side has its head against the wall and its foot toward the middle
const FOOT = { now: 1.05, iron: 0.99, cots: 0.575 }; const BAR = { now: 0.86, iron: 0.71, cots: 0.93 }; const PLATE = { now: 1.76, iron: 1.86, cots: 2.13 };
// Where she is, in this piece's own meters. She may be looking in from the next one.
export const here = (S, F) => ({ x: F.cam.x - (S.T ? S.T[12] : 0), z: F.cam.z - (S.T ? S.T[14] : 0), yaw: F.cam.yaw });
export const heard = (F, x, z, from, to) => ({ v: st(from, to, dist(F.cam, x, z)), pan: panOf(bearing(F.cam, x, z)) });

// Everything that's the same in all of them. S.todo is what's still to be built, and maze.js has it done a bit at a time while it's black.
export function piece(E, C, o) {
  const S = { items: [], walls: [], lights: [], people: [], even: true, lods: [], lamps: [], acts: [], todo: [], ahead: 8.6, back: 5, sound: () => (C.res.slip ? 'wardslip' : 'bare'), ...o };
  const { G } = E; const lo = !level(); const heap = new Map(); S.cull = [];
  // seen: it's there however far away she is. On Low, all of the others are only there where there could be some light on them.
  S.add = (it, seen = false) => { if (lo && it.m && !seen) S.cull.push({ it, z: it.m[14], r: 14 * (S.k || 1) }); E.add(S, it); S.fresh2 ||= []; S.fresh2.push(it); return it; }; S.do = (...f) => S.todo.push(...f);
  // Something that never moves and never goes away. shell: it's a part of the building.
  S.put = (it, shell = false) => { const k = (shell ? 'shell' : 'thing') + Math.floor(-it.m[14] / 10); if (!heap.has(k)) heap.set(k, { l: [], shell, z: -10 * (Math.floor(-it.m[14] / 10) + 0.5) }); heap.get(k).l.push(it); return it; };
  const melt = () => { const [k, h] = heap.entries().next().value; heap.delete(k); const it = S.add(K.melt(G, h.l), true); if (lo && !h.shell) S.cull.push({ it, z: h.z, r: 18 * (S.k || 1) }); };
  // On Low the beds are always the simple ones, and they're a part of the rest, besides the ones that she's been in.
  const settle = () => { S.settled = true; if (lo) S.lods = S.lods.filter((b) => { if (!b.slept && !b.hide) S.put(b.far); return b.slept || b.hide; }); };
  S.more = (ms) => { const t = performance.now(); while (performance.now() - t < ms) { if (S.todo.length) S.todo.shift()(); else if (!S.settled) settle(); else if (heap.size) melt(); else break; if (S.fresh2) { E.G.warm({ items: S.fresh2 }); S.fresh2 = null; } } if (!S.todo.length && S.settled && !heap.size && !S.ready) { S.ready = true; S.reset?.(E); } return !!S.ready; };
  S.fresh = () => { if (S.ready) S.reset?.(E); S.first = true; };
  // Something that she can do. when: if it's possible right now. The one that's nearest to where she's looking gets offered (C.pick).
  S.act = (x, z, label, fn, { d = 1.5, a = 0.8, when = () => true, k = 0 } = {}) => { const q = { x, z, label, fn, d, a, when, k }; S.acts.push(q); return q; };
  // A lamp: what it looks like when it's on and when it isn't, and the light from it.
  S.lamp = (z, on, off, light, x = 0) => { const l = { x, z, k: 0, I: light.i, on, off, light: { x, z, far: 17, ...light, i: 0 } }; S.lamps.push(l); S.lights.push(l.light); return l; };
  S.live = (F, dt) => {
    if (!S.ready) return; const me = here(S, F); const near = [6, 9, 15][level()] * (S.kind === 'big' ? 1.5 : 1);
    const end = Math.min(...S.lamps.map((l) => l.z)); // the last one stays on until she's through the door
    for (const l of S.lamps) { const d = me.z - l.z; const want = l.want ?? (d < S.ahead && (d > -S.back || l.z === end)); if (S.first) l.k = want ? 1 : 0; l.k = clamp(l.k + dt * (want ? 6 : -4), 0, 1); const is = l.k > 0.5; if (l.on) l.on.on = is; if (l.off) l.off.on = !is; l.light.i = l.I * l.k * (l.dim ?? 1); }
    for (const c of S.cull) c.it.away = Math.abs(me.z - c.z) > c.r;
    for (const q of S.lods) { const n = Math.abs(me.z - q.z) < near; const o = q.open && q.slept; q.near.on = n && !o && !q.hide; q.far.on = !n && !o && !q.hide; if (q.slept) q.slept.on = !!o; }
    S.first = false; S.look?.(F, dt, me);
  };
  return S;
}
const way = (z, d) => ({ x: 0, z, ry: 0, ...d, door: { k: 0, open: false, secs: d === BIG ? 1.5 : 1, reach: d === BIG ? 2.9 : 1.7 } }); // the way out, and what the door's like
// One of the four wards, with all of its beds in it, and the numbers over them.
function room(E, kind, C, { next, inn = DOOR, exit = DOOR, air = {} } = {}) {
  const { G } = E; const R = ROOMS[kind]; const base = kind === 'big' ? 'iron' : kind; const k = kind === 'big' ? BK : 1; const N = -R.long;
  const S = piece(E, C, { kind, R, k, base, next: { out: next }, env: { amb: 0.055, fogK: 0.012, fogC: 0.02, fogS: 0.02, ...air }, ports: { in: { x: 0, z: 0, ry: PI, ...inn }, out: way(N, exit) } });
  S.items.push(K.wings(G, S.ports.in, { x: 0, z: 0, ry: 0 }), K.wings(G, S.ports.out, { x: 0, z: N, ry: 0 })); S.beds = new Map(); const P = S.proto = {};
  const wall = (...l) => S.walls.push(...l); wall(solid(-R.half - 0.3, -R.half, N, 0), solid(R.half, R.half + 0.3, N, 0)); for (const [z0, z1, w] of [[-0.06, 0, inn.w], [N - 0.06, N, exit.w]]) for (const s of [-1, 1]) wall(solid(s * (w / 2 + 0.03), s * R.half, z0, z1));
  S.do(() => { P.bays = (kind === 'cots' ? [0, 1] : [0]).map((j) => K.bay(G, base, j)); for (let i = 0; i < R.bays; i++) S.put(copy(P.bays[i % P.bays.length], 0, 0, -(R.lead + R.pitch * (i + 0.5)), 0, k), true); }, () => S.add(K.ends(G, kind, { inn, out: exit })), () => { P.bed = K.bed(G, base); }, () => { P.slept = K.bed(G, base, { slept: true, down: kind === 'cots', rails: [1, 0], seed: 5 }).near; }, () => { P.board = K.board(G, BAR[base], 1); P.chair = K.chairAt(G, base); P.lampOn = K.lampOn(G, true, k); P.lampOff = K.lampOn(G, false, k); },
    () => { for (let n = R.first; n <= R.last; n++) { const q = spotOf(R, n); const ry = face(q.s); const far = copy(P.bed.far, q.x, 0, q.z, ry, k); const b = level() ? { ...q, near: S.add(copy(P.bed.near, q.x, 0, q.z, ry, k)), far: S.add(far) } : { ...q, near: {}, far }; S.lods.push(b); S.beds.set(n, b); S.put(Object.assign(K.plate(G, n, k * (kind === 'cots' ? 1 : 1.35)), { gain: kind === 'cots' ? 2 : level() ? (kind === 'now' ? 14 : 6.5) : base === 'iron' ? 3.4 : 2.4, m: mat4.at(q.s * (R.half - 0.004), PLATE[base] * k, q.z + (kind === 'now' ? q.s * 0.28 : 0), ry) })); const [l, w] = kind === 'cots' ? [0.6, 0.34] : kind === 'now' ? [1.06, 0.5] : [1, 0.49]; wall(solid(q.x - l * k, q.x + l * k, q.z - w * k, q.z + w * k)); } });
  // What's in front of a bed: c goes from the wall into the room, and a goes back to where the numbers are smaller.
  S.by = (n, c, a, y = 0, ry = 0) => { const q = spotOf(R, n); return [q.s * (R.half - c * k), y * k, q.z + a * k, face(q.s) + ry]; };
  S.seat = (n, c, a) => [...S.by(n, c, a).slice(0, 3), a < 0 ? 0 : PI]; // where a chair goes, so that whoever's in it is looking at the bed
  // A chart on the end of a bed. what: () => a sheet of paper (ward.js), and got(): what happens when she puts it back.
  S.chart = (n, what, got) => { const q = spotOf(R, n); const x = q.x - q.s * FOOT[base] * k; S.put(copy(P.board, x, 0, q.z, face(q.s), k)); S.act(x, q.z, 'READ THE CHART', (F) => C.read(F, what(), got), { d: 1.5 * (k > 1 ? 1.15 : 1), a: 0.75 }); };
  // One that somebody's been in: the blanket's been turned back. lit: the light of the lamp next to it
  S.mine = (n, lit) => { const b = S.beds.get(n); const ry = face(b.s); b.slept = S.add(copy(P.slept, b.x, 0, b.z, ry, k)); b.open = true; if (!lit) return; const l = S.by(n, 0.24, 0.75, K.LOCK.iron); S.lamp(l[2], S.add(copy(P.lampOn, ...l)), S.add(copy(P.lampOff, ...l)), lit, l[0]).want = true; };
  return S;
}
const lockers = (S, E, old, skip = []) => { const { G } = E; const { R } = S; const m = make(); K.locker(m, at(0, 0, 0), old); const it = G.mesh(m); const small = K.things(G); for (let n = R.first; n <= R.last; n++) { const a = old ? 0.75 : 0.83; S.put(copy(it, ...S.by(n, 0.24, a), S.k)); const [x, , z] = S.by(n, 0.24, a); const e = 0.22 * S.k; S.walls.push(solid(x - e, x + e, z - e, z + e)); if (skip.includes(n)) continue; const q = h2(n, 3, S.R.first + 5); if (q < 0.8) S.put(copy(small[Math.floor(q / 0.8 * small.length)], ...S.by(n, 0.24 + 0.06 * h2(n, 8, 1), a + 0.1 * (h2(n, 6, 2) - 0.5), old ? K.LOCK.iron : K.LOCK.now, h2(n, 9, 4) * TAU), S.k)); } S.small = small; };

// ───────────────────────── today's ─────────────────────────
export function now(E, C) {
  const { G } = E; const { plot, res } = C; const S = room(E, 'now', C, { next: 'link' }); const { R } = S; const n0 = plot.start; const me = spotOf(R, n0); const s = me.s; const V = S.V = { up: false, t: 0 };
  S.do(() => lockers(S, E, false, [n0]), () => { const [on, off] = [K.panel(G, true), K.panel(G, false)]; for (let i = 0; i < R.bays; i += 2.25) { const z = -(R.lead + R.pitch * (i + 0.5)); S.lamp(z, S.add(copy(on, 0, R.high, z)), S.add(copy(off, 0, R.high, z)), { y: R.high - 0.16, i: 1.55, k: 0.3, across: 1.1, hood: true, wide: 0 }); } },
    () => { const [rails, shut, cloth] = [{}, {}, {}]; for (const e of [-1, 1]) { const [a, b] = [make(), make()]; K.railAt(a, R, e, 0); K.railAt(b, R, e, 0, { shut: true }); rails[e] = G.mesh(a); shut[e] = G.mesh(b); cloth[e] = K.drawnAt(G, R, e, 0); }
      for (let n = R.first; n <= R.last; n++) { const q = spotOf(R, n); const d = plot.shut.includes(n); S.put(copy((d ? shut : rails)[q.s], 0, 0, q.z)); if (d) { S.put(copy(cloth[q.s], 0, 0, q.z)); S.walls.push(solid(q.s * (R.half - 2.5), q.s * R.half, q.z - R.pitch / 2, q.z + R.pitch / 2)); } } },
    // Hers: the table with a note on it and a glass of water, and the slippers.
    () => { const m = make(); const x = me.x - s * 0.34; K.tableOver(m, at(x, 0, me.z + 0.66, PI)); K.drip(m, at(s * (R.half - 0.35), 0, me.z - 0.86)); S.add(G.mesh(m)); S.walls.push(solid(x - 0.2, x + 0.2, me.z + 0.5, me.z + 0.75)); S.add(copy(K.noteOn(G), x, K.TABLETOP, me.z + 0.03, s * PI / 2 + 0.12)); S.add(copy(S.small[0], x + s * 0.04, K.TABLETOP, me.z + 0.3)); S.slip = S.add(copy(K.slippers(G), s * 1.9, 0, me.z - 1.2, PI)); S.hers = S.add(copy(S.proto.slept, me.x, 0, me.z, face(s))); const b = S.beds.get(n0); b.hide = true; const l = { x: s * (R.half - 0.45), y: 1.68, z: me.z - s * 0.2 + 0, i: 0.75, k: 0.9, far: 14 }; S.lights.push(S.night = l); S.add(copy(S.proto.chair, ...S.seat(n0, 1.1, -1.0))); },
    // The only sign that there is. After this one she's got the numbers.
    () => S.add(Object.assign(K.sign(G, 'BEDS 21–214'), { m: mat4.at(0, DOOR.h + 0.38, -R.long + 0.05) }), true));
  S.busy = () => !V.up; S.lie = { x: s * (R.half - 0.52), z: me.z, eye: 0.84 }; S.up = { x: s * 1.72, z: me.z - 0.98 }; S.eye = (x, z) => (V.job ? V.job.eye : V.up ? 1.5 : S.lie.eye);
  S.act(me.x - s * 0.34, me.z, 'READ THE NOTE', (F) => C.note(F), { d: 1.7, when: () => V.up }); S.act(s * 1.9, me.z - 1.2, 'PUT THEM ON', (F) => { S.slip.on = false; res.slip = true; snd.play('wardcloth', { v: 0.35, take: 1 }); C.say(F, 'fit', 'They fit. I’ve got huge feet, so how do they know that?'); }, { d: 1.25, a: 1, when: () => !res.slip });
  S.step = (F, dt) => {
    const { cam } = F; V.t += dt; const j = V.job; S.night.i = 0.75 * st(8, 7, Math.abs(cam.z - me.z)); if (V.up) return; if (!V.init) { V.init = true; F.stop(); }
    if (j) { j.t += dt; const k = clamp(j.t / j.secs, 0, 1); const e = k * k * (3 - 2 * k); cam.x = mix(j.x, S.up.x, st(0.2, 1, k)); cam.z = mix(j.z, S.up.z, e); j.eye = mix(S.lie.eye, 1.5, st(0.05, 0.85, k)); cam.yaw = j.yaw + Math.atan2(Math.sin(-s * 0.35 - j.yaw), Math.cos(-s * 0.35 - j.yaw)) * st(0.35, 1, k); cam.pitch = mix(j.pitch, -0.1, e); if (k >= 1) { V.up = true; V.job = null; F.go(); F.rewall(); } return; }
    if (V.t > 1.8 && !C.open) { if (!res.note) F.offer('READ THE NOTE', () => C.note(F)); else F.offer('GET UP', () => { F.offer(null); snd.play('bedspring', { v: 0.6 }); snd.play('wardcloth', { v: 0.4, take: 0 }); V.job = { t: 0, secs: F.calm ? 1.3 : 2.8, x: cam.x, z: cam.z, yaw: cam.yaw, pitch: cam.pitch, eye: S.lie.eye }; }); }
  };
  return S;
}

// ───────────────────────── from one ward to the next ─────────────────────────
// A corridor with windows on the right. There's nothing in it besides the lamps, and the last one of those is right in front of the door. It's built as if it were the same size all the way (x, y, and g for how far along), and W puts that where it goes.
// new0: it belongs to today's ward and not to the old ones. grow: how many times as big everything is by the time she's at the far end.
function hall(E, C, kind, { next, long, half = 1.6, tall = 2.7, grow = 1, new0 = false }) {
  const { G } = E; const c = (grow - 1) / long; const N = -long; const end = c ? Math.log(grow) / c : long; const zOf = (g) => (c ? (1 - Math.exp(c * g)) / c : -g); const kOf = (z) => 1 - c * z; const W = (x, y, g) => { const z = zOf(g); const k = kOf(z); return [x * k, y * k, z]; };
  const exit = c ? BIG : DOOR; const S = piece(E, C, { kind, next: { out: next }, env: { amb: 0.05, fogK: 0.012, fogC: 0.02, fogS: 0.02 }, ports: { in: { x: 0, z: 0, ry: PI, ...DOOR }, out: way(N, exit) } }); Object.assign(S, { zOf, kOf, half });
  S.items.push(K.wings(G, S.ports.in, { x: 0, z: 0, ry: 0 }), K.wings(G, S.ports.out, { x: 0, z: N, ry: 0 })); for (let z = 0; z > N; z -= 2) for (const s of [-1, 1]) S.walls.push(solid(s * half * kOf(z), s * (half * kOf(z) + 0.4), Math.max(N, z - 2), z)); for (const [z, d, w] of [[0, DOOR, half], [N, exit, half * grow]]) for (const s of [-1, 1]) S.walls.push(solid(s * (d.w / 2 + 0.03), s * w, z - 0.06, z));
  const [low, high, floor, top, rail, y1] = new0 ? ['wd-paint', 'wd-paint', 'wd-vinyl', 'wd-panel', 'wd-plastic', 0.92] : ['wd-gloss', 'plaster', 'wd-tile', 'plaster', 'wood', 1.15]; const glass = []; for (let g = 2.6; g < end - 1.6; g += 4.4) glass.push([g - 0.55, g + 0.55, 1.3, tall - 0.35]);
  S.do(() => {
    const m = make(); const flush = (mat, f, u, v, n, o) => sheet(m, mat, f, u, v, n, { step: 1.1, ...o }); flush(floor, (x, g) => W(x, 0, g), [-half, half], [0, end], [0, 1, 0], { sh: 0.85 }); flush(top, (x, g) => W(x, tall, g), [-half, half], [0, end], [0, -1, 0], { sh: 0.75 });
    for (const s of [-1, 1]) { const holes = s > 0 ? glass : []; flush(low, (g, y) => W(s * half, y, g), [0, end], [0, y1], [-s, 0, 0], { sh: 1 }); flush(high, (g, y) => W(s * half, y, g), [0, end], [y1, tall], [-s, 0, 0], { holes, sh: 0.95 }); for (const [mat, a, b, sh] of [[rail, y1 - 0.05, y1 + 0.05, new0 ? 0.8 : 1.3], [new0 ? 'wd-gloss' : 'wood', 0, 0.15, 0.7]]) { sheet(m, mat, (g, y) => W(s * (half - 0.022), y, g), [0, end], [a, b], [-s, 0, 0], { step: 2.2, sh }); sheet(m, mat, (g, x) => W(s * x, b, g), [0, end], [half - 0.022, half], [0, 1, 0], { step: 2.2, sh }); } }
    // The windows. It's as dark outside as it is in the wards.
    for (const [g0, g1, a, b] of glass) { const [X, D] = [half, half + 0.16]; const q = (mat, x0, x1, y0, y1, h0, h1, sh, uv) => m.quad(mat, W(x0, y0, h0), W(x1, y0, h1), W(x1, y1, h1), W(x0, y1, h0), { sh, uv }); q('wd-night', D, D, a, b, g0, g1, 0.42, [0, 0, 1, 1]); for (const g of [g0, g1]) q(high, X, D, a, b, g, g, 0.55); for (const y of [a, b]) m.quad(high, W(X, y, g0), W(X, y, g1), W(D, y, g1), W(D, y, g0), { sh: y === a ? 1 : 0.3 }); for (const [h, t] of [[g0, 0.05], [(g0 + g1) / 2, 0.025], [g1, 0.05]]) q('enamel', D - 0.02, D - 0.02, a, b, h - t, h + t, 0.45); for (const [y, t] of [[a, 0.04], [mix(a, b, 0.5), 0.02], [b, 0.04]]) q('enamel', D - 0.021, D - 0.021, y - t, y + t, g0, g1, 0.45); q('wood', X - 0.05, X - 0.05, a - 0.045, a, g0 - 0.06, g1 + 0.06, 1); m.quad('wood', W(X - 0.05, a, g0 - 0.06), W(X - 0.05, a, g1 + 0.06), W(D, a, g1 + 0.06), W(D, a, g0 - 0.06), { sh: 1.2 }); }
    for (const [z, n, d, k] of [[-0.06, -1, DOOR, 1], [N, 1, exit, grow]]) { for (const [mat, a, b] of [[low, 0, y1], [high, y1, tall]]) sheet(m, mat, (x, y) => [x, y, z], [-half * k, half * k], [a * k, b * k], [0, 0, n], { step: 1.1 * k, holes: [[-d.w / 2, d.w / 2, 0, d.h]], sh: 0.95 }); K.doorway(m, 0, z, n < 0 ? PI : 0, d); } K.lining(m, DOOR.w, DOOR.h); S.add(G.mesh(m), true);
  }, () => { const [on, off] = new0 ? [K.panel(G, true), K.panel(G, false)] : [K.globe(G, true), K.globe(G, false)]; for (let g = end - 1.5; g > 0.5; g -= 4.4) { const z = zOf(g); const k = kOf(z); S.lamp(z, S.add(copy(on, 0, tall * k, z, 0, k)), S.add(copy(off, 0, tall * k, z, 0, k)), { y: (tall - (new0 ? 0.16 : 0.42)) * k, i: 1.3 * k, k: 0.42 / k, far: 17 * k, hood: new0 }); } });
  return S;
}
export const link = (E, C) => hall(E, C, 'link', { next: 'iron', long: 20, new0: true });
export const grow = (E, C) => { const S = hall(E, C, 'grow', { next: 'big', long: 27, grow: BK }); S.k = BK; S.ahead = 10; S.back = 6.5; return S; };

// ───────────────────────── iron beds ─────────────────────────
// She's only got to walk through it. One of the beds has been slept in.
export function iron(E, C) {
  const { G } = E; const S = room(E, 'iron', C, { next: 'post', air: { amb: 0.05, fogK: 0.01 } }); const { R } = S; const zOf = (i) => -(R.lead + R.pitch * i); const n0 = C.plot.iron;
  S.do(() => lockers(S, E, true, [n0]), () => { const o = { l: 1.05, R: 0.2, r: 0.05, h: 0.12 }; const [on, off] = [K.pend(G, true, o), K.pend(G, false, o)]; for (let i = 1; i < R.bays; i += 2) { const z = zOf(i + 0.5); S.lamp(z, S.add(copy(on, 0, R.high, z)), S.add(copy(off, 0, R.high, z)), { y: R.high - 1.2, i: 2.9, k: 0.3, hood: true }); } },
    // In the middle: a long table with flowers on it, and the stove with its pipe going up through the ceiling.
    () => { const m = make(); const P = at(0, 0, zOf(3)); block(m, 'wood', P, 0.86, 0.045, 2.3, { b: 0.745, r: 0.008, sh: 1.4 }); block(m, 'wood', P, 0.7, 0.1, 2.1, { b: 0.67, r: 0.004, sh: 1 }); for (const a of [-1, 1]) for (const c of [-1, 1]) turned(m, 'wood', P, [[0, 0.026], [0.02, 0.034], [0.1, 0.026], [0.2, 0.034], [0.6, 0.042], [0.62, 0.036], [0.63, 0.04]], { a: a * 0.33, c: c * 1.03, seg: 10, sh: 1.2 }); K.stove(m, at(0, 0, zOf(8), PI / 2), R.high); S.add(G.mesh(m)); S.add(copy(S.small[4], 0, 0.768, zOf(3) - 0.2, 0.4)); S.add(copy(S.small[3], 0.2, 0.768, zOf(3) + 0.6, 0.9)); S.walls.push(solid(-0.43, 0.43, zOf(3) - 1.15, zOf(3) + 1.15), solid(-0.33, 0.33, zOf(8) - 0.42, zOf(8) + 0.42)); },
    () => { S.mine(n0, { y: 1.0, i: 0.85, k: 0.9, pri: 1.5 }); S.put(copy(S.proto.chair, ...S.seat(n0, 1.35, -0.86))); });
  S.reset = () => { S.beds.get(n0).open = true; }; return S;
}

// ───────────────────────── the desk, and the trolley ─────────────────────────
export function post(E, C) {
  const { G } = E; const { res } = C; const S = hall(E, C, 'post', { next: 'cots', long: 38, half: 2.4, tall: 3 }); const X = S.half; const DZ = -3.5; const T = S.T0 = { z: 0, v: 0, on: false }; const LANE = 0.96;
  S.do(() => { // where she'd sit if she were on duty, and a shelf with everybody's folders on it. It's ten past three
    const m = make(); const D = -1.05; nurseDesk(m, at(D, 0, DZ)); medicine(m, at(-X + 0.02, 0, -7.4, PI / 2)); clockAt(m, at(-X + 0.01, 2.55, DZ, PI / 2), { h: 3, min: 10, r: 0.17 }); S.walls.push(solid(D - 0.75, D + 0.75, DZ - 0.45, DZ + 0.5)); S.lights.push({ x: D + 0.34, y: 1.0, z: DZ + 0.03, i: 0.8, k: 1.1, far: 14 });
    const P = at(-X, 0, DZ, PI / 2); for (const y of [1.36, 1.74, 2.12]) block(m, 'wood', P, 1.7, 0.024, 0.25, { b: y, c: 0.125, r: 0.004, sh: 1.3 }); for (const a of [-0.86, 0, 0.86]) block(m, 'wood', P, 0.024, 0.8, 0.25, { a, b: 1.74, c: 0.125, r: 0.004, sh: 1.2 });
    for (const y of [1.374, 1.754]) for (let i = 0, a = -0.82; a < 0.8; i++) { const w = 0.018 + 0.026 * h2(i, y * 100 | 0, 9); if (Math.abs(a + w / 2) > 0.03 && h2(i, y * 100 | 0, 4) > 0.12) { const t = h2(i, 7, y * 10 | 0); const hh = 0.25 + 0.05 * t; block(m, t > 0.45 ? 'wd-chart' : 'white', P, w - 0.003, hh, 0.19, { a: a + w / 2, b: y + hh / 2, c: 0.11 + 0.02 * t, r: 0.001, sh: 0.55 + 0.6 * t }); } a += w; }
    S.add(G.mesh(m)); const ch = K.chairAt(G, 'iron'); for (const [x, z, ry] of [[D - 0.1, DZ - 0.72, 0.25], [X - 0.34, -11.3, -PI / 2], [X - 0.34, -11.95, -PI / 2 + 0.06]]) { S.add(copy(ch, x, 0, z, ry)); S.walls.push(solid(x - 0.22, x + 0.22, z - 0.22, z + 0.22)); }
  }, () => { S.cart = S.add(K.trolleyAt(G)); S.cup = S.add(K.cupOf(G)); });
  const put = () => { S.cart.m = mat4.at(LANE, 0, T.z, 0); S.cup.m = mat4.at(LANE - 0.06, 0.807, T.z + 0.02, 0); S.cup.on = !T.drunk; };
  S.reset = () => { Object.assign(T, { z: -33, v: 0, on: false, met: false, drunk: false, w: null }); put(); };
  const cup = S.act(LANE, 0, 'DRINK IT', (F) => { T.drunk = true; put(); res.tea = true; C.find('tea'); snd.play('wardcup', { v: 0.5 }); C.say(F, 'salt', 'It’s got salt in it. That’s how Emee makes it.'); }, { d: 1.7, a: 0.9, when: () => !T.drunk && T.v < 0.05 });
  S.step = (F, dt) => {
    // It comes up the corridor by itself, and it stops next to her. The loudspeaker goes first (ward.js), and if there isn't enough room after that, it's already standing there.
    const { cam } = F; cup.z = T.z; const d = cam.z - T.z; if (!T.on && d > 8 && C.called && C.free(F)) T.on = true; if (T.on && !T.met) { if (d < 1.3) T.met = true; if (T.v > 0.02) C.mark(F); }
    const was = T.w; T.v += clamp((T.on && !T.met ? 0.95 : 0) - T.v, -dt * 1.6, dt * 0.6); T.z += T.v * dt; if (T.v > 0 || !was) { put(); T.w = solid(LANE - 0.27, LANE + 0.27, T.z - 0.44, T.z + 0.44); S.walls = S.walls.filter((w) => w !== was); S.walls.push(T.w); F.rewall(); }
    const h = heard(F, LANE, T.z, 32, 2); F.d.roll.set({ v: 0.55 * h.v * clamp(T.v / 0.9, 0, 1) + 0.0001, pan: h.pan });
  };
  S.leave = (F) => F.d.roll.set({ v: 0.0001 }); return S;
}

// ───────────────────────── cots ─────────────────────────
export function cots(E, C) {
  const { G } = E; const S = room(E, 'cots', C, { next: 'grow', air: { amb: 0.06 } }); const { R } = S; const zOf = (i) => -(R.lead + R.pitch * i); const n0 = C.plot.cot; const me = spotOf(R, n0); const V = {}; S.turn = [];
  S.do(() => { const [on, off] = [K.globe(G, true), K.globe(G, false)]; for (let i = 1; i < R.bays; i += 3) { const z = zOf(i + 0.5); S.lamp(z, S.add(copy(on, 0, R.high, z)), S.add(copy(off, 0, R.high, z)), { y: R.high - 0.42, i: 1.15, k: 0.42 }); } },
    () => { const it = K.mobile(G); for (let n = R.first; n <= R.last; n++) { if ((level() ? (n - R.first) % 5 > 1 : (n - R.first) % 6 > 0) && n !== n0) continue; const q = spotOf(R, n); S.turn.push({ it: S.add(copy(it, q.x - q.s * 0.05, R.high, q.z)), q, a: h2(n, 1, 2) * TAU }); } },
    () => { S.mine(n0); S.add(copy(S.proto.chair, me.s * (R.half - 1.0), 0, me.z + 0.74, PI)); S.walls.push(solid(me.s * (R.half - 1.2), me.s * (R.half - 0.8), me.z + 0.54, me.z + 0.94)); S.lights.push({ x: me.s * (R.half - 0.7), y: 1.6, z: me.z + 0.2, i: 0.55, k: 0.9, far: 13, fill: true });
      // The drawing, held on with four bits of tape.
      const m = make(); const P = at(me.s * (R.half - 0.004), 1.29, me.z, face(me.s)); skin(m, 'wd-drawing', P, (u, v) => [(u - 0.5) * 0.4, (v - 0.5) * 0.4, 0.004 + 0.012 * (u * (1 - u) < 0.03 && v < 0.2 ? 1 : 0)], 8, 8, { sh: 1.15, uv: (u, v) => [u, v] }); for (const a of [-1, 1]) for (const b of [-1, 1]) block(m, 'white', P, 0.07, 0.025, 0.001, { a: a * 0.185, b: b * 0.19, c: 0.0165, r: 0.0002, sh: 0.8 }); S.add(G.mesh(m)); });
  S.act(me.s * (R.half - 0.5), me.z - 0.02, 'LOOK AT THE DRAWING', (F) => { V.drew = true; C.find('drawing'); C.say(F, 'drew', 'Somebody’s drawn my bed. It’s even got the number on it.'); }, { d: 2.4, a: 0.4, when: () => !V.drew });
  S.reset = () => { S.beds.get(n0).open = true; }; S.enter = (F) => { V.box ||= (F.d.box = snd.loop('wardbox', { v: 0.0001 })); };
  S.look = (F, dt) => { for (const q of S.turn) { if (!F.calm) q.a += 0.3 * dt; q.it.m = mat4.at(q.q.x - q.q.s * 0.05, R.high, q.q.z, q.a); } };
  S.step = (F) => { const h = heard(F, me.x, me.z, 17, 1.5); V.box?.set({ v: 0.5 * h.v + 0.0001, pan: h.pan }); };
  S.leave = () => { V.box?.stop(1.2); V.box = null; }; S.gone = S.leave; return S;
}

// ───────────────────────── somebody else's size ─────────────────────────
export function big(E, C) {
  const { G } = E; const S = room(E, 'big', C, { next: 'out', inn: BIG, exit: BIG, air: { amb: 0.05, fogK: 0.007 } }); const { R } = S; const zOf = (i) => -(R.lead + R.pitch * i); const n0 = C.plot.big; S.ahead = 10; S.back = 6.5;
  S.do(() => lockers(S, E, true, [n0]), () => { const o = { l: 1.05, R: 0.2, r: 0.05, h: 0.12 }; const [on, off] = [K.pend(G, true, o), K.pend(G, false, o)]; for (let i = 0; i < R.bays; i++) { const z = zOf(i + 0.5); S.lamp(z, S.add(copy(on, 0, R.high, z, 0, BK)), S.add(copy(off, 0, R.high, z, 0, BK)), { y: R.high - 1.2 * BK, i: 4.4, k: 0.15, hood: true, far: 26 }); } },
    () => { S.mine(n0, { y: 1.95, i: 1.5, k: 0.45, pri: 1.5, far: 20 }); S.chart(n0, () => C.paper.now(n0), (F) => C.say(F, 'justnow', 'That was just now.')); },
    () => { for (let n = R.first; n <= R.last; n++) { const q = S.seat(n, 1.55, -0.92); S.put(copy(S.proto.chair, ...q, BK)); const e = 0.24 * BK; S.walls.push(solid(q[0] - e, q[0] + e, q[2] - e, q[2] + e)); }
      const m = make(); for (let n = R.first; n <= R.last; n++) { const q = spotOf(R, n); const P = at(q.s * 2.35, 0, q.z + 0.2, face(q.s)); block(m, 'wood', P, 0.56, 0.03, 0.27, { b: 0.225, r: 0.006, sh: 1.4 }); block(m, 'wood', P, 0.56, 0.03, 0.27, { b: 0.445, c: -0.25, r: 0.006, sh: 1.4 }); for (const a of [-0.25, 0.25]) { block(m, 'wood', P, 0.03, 0.21, 0.25, { a, b: 0.105, r: 0.004, sh: 1.1 }); block(m, 'wood', P, 0.03, 0.43, 0.25, { a, b: 0.215, c: -0.25, r: 0.004, sh: 1.1 }); } S.walls.push(solid(q.s * 2.2, q.s * 2.8, q.z - 0.09, q.z + 0.49)); } S.add(G.mesh(m)); });
  S.reset = () => { S.beds.get(n0).open = true; }; S.step = (F) => C.think(F, 'size', S.t > 3 && F.cam.z > -13, 'Who the hell are these for?', 41); return S;
}
