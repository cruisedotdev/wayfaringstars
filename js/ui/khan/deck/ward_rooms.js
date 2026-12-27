// The four wards and the nurses' desk, one after the other (Agnes Khan's horror; docs/khan/HORROR18.md §4). Each of them's a piece for maze.js. What they're made of is in ward_kit.js, and what
// happens to all of them together (what she's read, the charts, the slippers) is in ward.js, which hands it in as C.
//
//   now(E, C)     today's: curtains on rails, buttons to call somebody with, tables on wheels. She wakes up in here
//   iron(E, C)    iron beds, tall windows and a stove. The trolley comes by itself
//   post(E, C)    the desk. The next door's locked, and the light for bed 214 is on
//   cots(E, C)    small beds, and something turning over every one of them
//   big(E, C)     the iron ward again, and it's almost twice as big. Somebody's asleep in there
//
// The lamps go on ahead of her and off behind her (lamps). A bed's only there with all of its parts while she's near it (lods).
import { snd } from '../snd.js';
import { mat4 } from '../gl.js';
import { at } from '../models.js';
import { skin, turned, noise } from '../shape.js';
import { make } from '../gear.js';
import { level } from '../light.js';
import { nurseDesk, medicine } from '../lessons.js';
import { clockAt } from '../fittings.js';
import { cover } from '../cloth.js';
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
    for (const l of S.lamps) { const d = me.z - l.z; const want = l.want ?? (d < S.ahead && (d > -S.back || l.z === end)); if (S.first) l.k = want ? 1 : 0; const was = l.k > 0.5; l.k = clamp(l.k + dt * (want ? 6 : -4), 0, 1); const is = l.k > 0.5; if (is !== was && !l.still) snd.play('switch', { v: 0.5 * st(20, 2, Math.abs(d)) * (S.click || 1), pan: panOf(bearing(F.cam, F.cam.x, F.cam.z + l.z - me.z)), rate: S.kind === 'big' ? 0.6 : 1 }); if (l.on) l.on.on = is; if (l.off) l.off.on = !is; l.light.i = l.I * l.k * (l.dim ?? 1); }
    for (const c of S.cull) c.it.away = Math.abs(me.z - c.z) > c.r;
    for (const q of S.lods) { const n = Math.abs(me.z - q.z) < near; const o = q.open && q.slept; q.near.on = n && !o && !q.hide; q.far.on = !n && !o && !q.hide; if (q.slept) q.slept.on = !!o; }
    S.first = false; S.look?.(F, dt, me);
  };
  return S;
}
// One of the four wards, with all of its beds in it, and the numbers over them.
function room(E, kind, C, { next, exit = DOOR, air = {} } = {}) {
  const { G } = E; const R = ROOMS[kind]; const base = kind === 'big' ? 'iron' : kind; const k = kind === 'big' ? BK : 1; const N = -R.long;
  const S = piece(E, C, { kind, R, k, base, next: { out: next }, env: { amb: 0.055, fogK: 0.012, fogC: 0.02, fogS: 0.02, ...air }, ports: { in: { x: 0, z: 0, ry: PI, w: DOOR.w, h: DOOR.h }, out: { x: 0, z: N, ry: 0, w: exit.w, h: exit.h, door: { k: 0, open: false, secs: exit === BIG ? 1.5 : 1, reach: exit === BIG ? 2.9 : 1.7 } } } });
  S.items.push(K.wings(G, S.ports.in, { x: 0, z: 0, ry: 0 }), K.wings(G, S.ports.out, { x: 0, z: N, ry: 0 })); S.beds = new Map(); const P = S.proto = {};
  const wall = (...l) => S.walls.push(...l); wall(solid(-R.half - 0.3, -R.half, N, 0), solid(R.half, R.half + 0.3, N, 0)); for (const [z0, z1, w] of [[-0.06, 0, DOOR.w], [N - 0.06, N, exit.w]]) for (const s of [-1, 1]) wall(solid(s * (w / 2 + 0.03), s * R.half, z0, z1));
  S.do(() => { P.bays = (kind === 'cots' ? [0, 1] : [0]).map((j) => K.bay(G, base, j)); for (let i = 0; i < R.bays; i++) S.put(copy(P.bays[i % P.bays.length], 0, 0, -(R.lead + R.pitch * (i + 0.5)), 0, k), true); }, () => S.add(K.ends(G, kind, { out: exit })), () => { P.bed = K.bed(G, base); }, () => { P.slept = K.bed(G, base, { slept: true, down: kind === 'cots', rails: [1, 0], seed: 5 }).near; }, () => { P.board = K.board(G, BAR[base], 1); P.chair = K.chairAt(G, base); P.lampOn = K.lampOn(G, true, k); P.lampOff = K.lampOn(G, false, k); },
    () => { for (let n = R.first; n <= R.last; n++) { const q = spotOf(R, n); const ry = face(q.s); const far = copy(P.bed.far, q.x, 0, q.z, ry, k); const b = level() ? { ...q, near: S.add(copy(P.bed.near, q.x, 0, q.z, ry, k)), far: S.add(far) } : { ...q, near: {}, far }; S.lods.push(b); S.beds.set(n, b); S.put(Object.assign(K.plate(G, n, k * (kind === 'cots' ? 1 : 1.35)), { gain: kind === 'cots' ? 2 : level() ? (kind === 'now' ? 14 : 6.5) : base === 'iron' ? 3.4 : 2.4, m: mat4.at(q.s * (R.half - 0.004), PLATE[base] * k, q.z + (kind === 'now' ? q.s * 0.28 : 0), ry) })); const [l, w] = kind === 'cots' ? [0.6, 0.34] : kind === 'now' ? [1.06, 0.5] : [1, 0.49]; wall(solid(q.x - l * k, q.x + l * k, q.z - w * k, q.z + w * k)); } });
  // What's in front of a bed: c goes from the wall into the room, and a goes back to where the numbers are smaller.
  S.by = (n, c, a, y = 0, ry = 0) => { const q = spotOf(R, n); return [q.s * (R.half - c * k), y * k, q.z + a * k, face(q.s) + ry]; };
  S.seat = (n, c, a) => [...S.by(n, c, a).slice(0, 3), a < 0 ? 0 : PI]; // where a chair goes, so that whoever's in it is looking at the bed
  // A chart on the end of a bed. what: () => a sheet of paper (ward.js), and got(): what happens when she puts it back.
  S.chart = (n, what, { got = null, d = 1.5 * (k > 1 ? 1.15 : 1), hang = true } = {}) => { const q = spotOf(R, n); const x = q.x - q.s * FOOT[base] * k; if (hang) S.put(copy(P.board, x, 0, q.z, face(q.s), k)); S.act(x, q.z, 'READ THE CHART', (F) => C.read(F, what(), got), { d, a: 0.75 }); };
  // One that somebody's been in: it's thrown back, the lamp's on, and there's a chair next to it.
  S.mine = (n) => { const b = S.beds.get(n); const ry = face(b.s); b.slept = S.add(copy(P.slept, b.x, 0, b.z, ry, k)); b.open = true; };
  S.sign = (z, y, it) => S.add(Object.assign(it, { m: mat4.at(0, y, z) }), true);
  return S;
}
// Which of the beds without anything on them have got a chart, and what it says. every: about one in so many.
const others = (S, C, skip, every, d) => { const { R } = S; for (let n = R.first; n <= R.last; n++) if (!skip.includes(n) && h2(n, 5, C.plot.seed) < 1 / every) S.chart(n, () => C.paper.other(n), { d }); };
const lockers = (S, E, old, skip = []) => { const { G } = E; const { R } = S; const m = make(); K.locker(m, at(0, 0, 0), old); const it = G.mesh(m); const small = K.things(G); for (let n = R.first; n <= R.last; n++) { const a = old ? 0.75 : 0.83; S.put(copy(it, ...S.by(n, 0.24, a), S.k)); const [x, , z] = S.by(n, 0.24, a); const e = 0.22 * S.k; S.walls.push(solid(x - e, x + e, z - e, z + e)); if (skip.includes(n)) continue; const q = h2(n, 3, S.R.first + 5); if (q < 0.8) S.put(copy(small[Math.floor(q / 0.8 * small.length)], ...S.by(n, 0.24 + 0.06 * h2(n, 8, 1), a + 0.1 * (h2(n, 6, 2) - 0.5), old ? K.LOCK.iron : K.LOCK.now, h2(n, 9, 4) * TAU), S.k)); } S.small = small; };

// ───────────────────────── today's ─────────────────────────
export function now(E, C) {
  const { G } = E; const { plot, res } = C; const S = room(E, 'now', C, { next: 'iron' }); const { R } = S; const n0 = plot.start; const me = spotOf(R, n0); const s = me.s; const sit = spotOf(R, plot.sitter); const V = S.V = { up: false, t: 0 };
  const chairZ = (sit.s > 0 ? -1 : 1) * 0.86; let cur = null;
  S.do(() => lockers(S, E, false, [n0]), () => { const [on, off] = [K.panel(G, true), K.panel(G, false)]; for (let i = 0; i < R.bays; i += 2.25) { const z = -(R.lead + R.pitch * (i + 0.5)); S.lamp(z, S.add(copy(on, 0, R.high, z)), S.add(copy(off, 0, R.high, z)), { y: R.high - 0.16, i: 1.55, k: 0.3, across: 1.1, hood: true, wide: 0 }); } },
    () => { const rails = {}; const shut = {}; for (const e of [-1, 1]) { const [a, b] = [make(), make()]; K.railAt(a, R, e, 0); K.railAt(b, R, e, 0, { shut: true }); rails[e] = G.mesh(a); shut[e] = G.mesh(b); } P0 = { rails, shut }; }, () => { P0.dark = { '-1': K.drawnAt(G, R, -1, 0), 1: K.drawnAt(G, R, 1, 0) }; },
    () => { for (let n = R.first; n <= R.last; n++) { const q = spotOf(R, n); if (n === plot.sitter) continue; const d = plot.shut.includes(n); S.put(copy((d ? P0.shut : P0.rails)[q.s], 0, 0, q.z)); if (d) { S.put(copy(P0.dark[q.s], 0, 0, q.z)); S.walls.push(solid(q.s * (R.half - 2.5), q.s * R.half, q.z - R.pitch / 2, q.z + R.pitch / 2)); } } },
    // The one with the light on behind it, and what's in there.
    () => { K.litCloth(); cur = { lit: S.add(K.drawnAt(G, R, sit.s, sit.z, { lit: 'wd-sitting' })), dark: S.add(copy(P0.dark[sit.s], 0, 0, sit.z)), rail: S.add(copy(P0.shut[sit.s], 0, 0, sit.z)), back: S.add(copy(P0.rails[sit.s], 0, 0, sit.z)) }; const m = make(); const x = sit.s * (R.half - 1.36); const ry = chairZ < 0 ? 0 : PI; K.coatOn(m, x, sit.z + chairZ, ry); K.drip(m, at(sit.s * (R.half - 0.36), 0, sit.z - 0.84)); S.add(G.mesh(m)); S.add(copy(S.proto.chair, x, 0, sit.z + chairZ, ry)); S.lights.push(cur.light = { x: sit.s * (R.half - 0.5), y: 1.7, z: sit.z + 0.2, i: 0.9, k: 0.8, far: 12 }); cur.wall = solid(sit.s * (R.half - 2.5), sit.s * R.half, sit.z - R.pitch / 2, sit.z + R.pitch / 2); },
    // Hers: the table with a note on it and a glass of water, and the slippers.
    () => { const m = make(); const x = me.x - s * 0.34; K.tableOver(m, at(x, 0, me.z + 0.66, PI)); K.drip(m, at(s * (R.half - 0.35), 0, me.z - 0.86)); S.add(G.mesh(m)); S.walls.push(solid(x - 0.2, x + 0.2, me.z + 0.5, me.z + 0.75)); S.add(copy(K.noteOn(G), x, K.TABLETOP, me.z + 0.03, s * PI / 2 + 0.12)); S.add(copy(S.small[0], x + s * 0.04, K.TABLETOP, me.z + 0.3)); S.slip = S.add(copy(K.slippers(G), s * 1.9, 0, me.z - 1.2, PI)); S.hers = S.add(copy(S.proto.slept, me.x, 0, me.z, face(s))); const b = S.beds.get(n0); b.hide = true; const l = { x: s * (R.half - 0.45), y: 1.68, z: me.z - s * 0.2 + 0, i: 0.75, k: 0.9, far: 14 }; S.lights.push(S.night = l); S.add(copy(S.proto.chair, ...S.seat(n0, 1.1, -1.0))); },
    () => { const y = R.high - 0.47; S.sign(-(R.lead + R.pitch * 4.4), y, K.sign(G, ['BEDS 11–20 ^'], { style: 'lit', w: 1.7, h: 0.34, hang: 0.3 })); S.sign(-R.long + 0.05, DOOR.h + 0.38, K.sign(G, ['BEDS 21–214 ^'], { style: 'lit', w: 1.9, h: 0.38, hang: 0 })); others(S, C, [n0, plot.sitter, ...plot.shut], 3); });
  let P0 = null; const shutIt = (v) => { cur.lit.on = !v && cur.k > 0.5; cur.dark.on = !v && cur.k <= 0.5; cur.rail.on = !v; cur.back.on = v; };
  S.reset = () => { cur.k = 1; cur.open = false; cur.off = false; shutIt(false); S.walls = S.walls.filter((w) => w !== cur.wall); S.walls.push(cur.wall); };
  S.busy = () => !V.up; S.lie = { x: s * (R.half - 0.52), z: me.z, eye: 0.84 }; S.up = { x: s * 1.72, z: me.z - 0.98 }; S.eye = (x, z) => (V.job ? V.job.eye : V.up ? 1.5 : S.lie.eye);
  S.act(me.x - s * 0.34, me.z, 'READ THE NOTE', (F) => C.note(F), { d: 1.7, when: () => V.up }); S.act(s * 1.9, me.z - 1.2, 'PUT THEM ON', (F) => { S.slip.on = false; C.slip(F); }, { d: 1.25, a: 1, when: () => !res.slip && S.slip.on !== false });
  S.act(sit.s * (R.half - 2.4), sit.z, 'OPEN THE CURTAIN', (F) => { cur.open = true; snd.play('wardrail', { v: 0.7 }); shutIt(true); S.walls = S.walls.filter((w) => w !== cur.wall); F.rewall(); C.say(F, 'coat', true, 'That’s my coat.'); }, { d: 1.7, when: () => S.ready && !cur.open });
  S.act(sit.s * (R.half - 1.36), sit.z + chairZ, 'FEEL THE SEAT', (F) => { S.felt = true; snd.play('wardcloth', { v: 0.35, take: 1 }); F.S.say('The seat’s still warm.'); C.say(F, 'warm', true, 'Somebody was just sitting here.'); }, { d: 1.5, when: () => cur?.open && !S.felt });
  S.step = (F, dt) => {
    const { cam } = F; V.t += dt; const j = V.job;
    if (!V.up) { if (!V.init) { V.init = true; F.stop(); } if (j) { j.t += dt; const k = clamp(j.t / j.secs, 0, 1); const e = k * k * (3 - 2 * k); cam.x = mix(j.x, S.up.x, st(0.2, 1, k)); cam.z = mix(j.z, S.up.z, e); j.eye = mix(S.lie.eye, 1.5, st(0.05, 0.85, k)); cam.yaw = j.yaw + Math.atan2(Math.sin(-s * 0.35 - j.yaw), Math.cos(-s * 0.35 - j.yaw)) * st(0.35, 1, k); cam.pitch = mix(j.pitch, -0.1, e); if (k >= 1) { V.up = true; V.job = null; F.go(); F.rewall(); } return; }
      if (V.t > 1.8 && !C.open) { if (!res.note) F.offer('READ THE NOTE', () => C.note(F)); else F.offer('GET UP', () => { F.offer(null); snd.play('bedspring', { v: 0.6 }); snd.play('wardcloth', { v: 0.4, take: 0 }); V.job = { t: 0, secs: F.calm ? 1.3 : 2.8, x: cam.x, z: cam.z, yaw: cam.yaw, pitch: cam.pitch, eye: S.lie.eye }; }); } return true; }
    // Behind the curtain: water's being poured, something's beeping, and somebody's sitting there. The light goes off when she's gone past.
    const q = heard(F, sit.x, sit.z, 13, 2); if (!cur.off) { V.beep = (V.beep || 0) - dt; if (V.beep < 0) { V.beep = 2.3; snd.play('wardbeep', { v: 0.16 * q.v + 0.0001, pan: q.pan }); } if (!V.poured && dist(cam, sit.x, sit.z) < 6.5) { V.poured = true; snd.play('pour', { v: 0.6, pan: q.pan }); C.say(F, 'pour', true, 'Somebody’s pouring water.'); } if (sit.z - cam.z > 4.6) { cur.off = true; snd.play('switch', { v: 0.4, pan: q.pan }); } }
    if (cur.off && cur.k > 0) { cur.k = Math.max(0, cur.k - dt * 4); shutIt(cur.open); } cur.light.i = 0.9 * cur.k; S.night.i = 0.75 * st(8, 7, Math.abs(cam.z - me.z)); C.say(F, 'lights', cam.z < me.z - 5.5 && V.up, 'They’re turning the lights on for me. That’s so creepy.');
    if (!V.called && cam.z < me.z - 7 && !C.open) { V.called = true; C.pa.say('godolphin', 'Would bed 214 please go back to bed? There’s no hurry.'); }
  };
  return S;
}

// ───────────────────────── iron beds ─────────────────────────
export function iron(E, C) {
  const { G } = E; const { plot, res } = C; const S = room(E, 'iron', C, { next: 'post', air: { amb: 0.05, fogK: 0.01 } }); const { R } = S; const T = S.T0 = { z: 0, v: 0, on: false }; const LANE = 0.96; const zOf = (i) => -(R.lead + R.pitch * i);
  S.do(() => lockers(S, E, true, plot.iron), () => { const o = { l: 1.05, R: 0.2, r: 0.05, h: 0.12 }; const [on, off] = [K.pend(G, true, o), K.pend(G, false, o)]; for (let i = 1; i < R.bays; i += 2) { const z = zOf(i + 0.5); S.lamp(z, S.add(copy(on, 0, R.high, z)), S.add(copy(off, 0, R.high, z)), { y: R.high - 1.2, i: 2.9, k: 0.3, hood: true }); } },
    // In the middle: a long table with flowers on it, and the stove with its pipe going up through the ceiling.
    () => { const m = make(); const P = at(0, 0, zOf(3)); block(m, 'wood', P, 0.86, 0.045, 2.3, { b: 0.745, r: 0.008, sh: 1.4 }); block(m, 'wood', P, 0.7, 0.1, 2.1, { b: 0.67, r: 0.004, sh: 1 }); for (const a of [-1, 1]) for (const c of [-1, 1]) turned(m, 'wood', P, [[0, 0.026], [0.02, 0.034], [0.1, 0.026], [0.2, 0.034], [0.6, 0.042], [0.62, 0.036], [0.63, 0.04]], { a: a * 0.33, c: c * 1.03, seg: 10, sh: 1.2 }); K.stove(m, at(0, 0, zOf(8), PI / 2), R.high); S.add(G.mesh(m)); S.add(copy(S.small[4], 0, 0.768, zOf(3) - 0.2, 0.4)); S.add(copy(S.small[3], 0.2, 0.768, zOf(3) + 0.6, 0.9)); S.walls.push(solid(-0.43, 0.43, zOf(3) - 1.15, zOf(3) + 1.15), solid(-0.33, 0.33, zOf(8) - 0.42, zOf(8) + 0.42)); },
    () => { S.cart = S.add(K.trolleyAt(G)); S.cup = S.add(K.cupOf(G)); plot.iron.forEach((n, i) => { S.mine(n); const q = spotOf(R, n); S.put(copy(S.proto.chair, ...S.seat(n, 1.35, -0.86))); const l = S.by(n, 0.24, 0.75, K.LOCK.iron); const lamp = S.lamp(l[2], S.add(copy(S.proto.lampOn, ...l)), S.add(copy(S.proto.lampOff, ...l)), { y: 1.0, i: 0.85, k: 0.9, pri: 1.5 }, l[0]); lamp.want = true; S.beds.get(n).lamp = lamp; S.chart(n, () => C.paper.mine(n, i), { got: (F) => C.say(F, `did${i}`, true, i ? (C.last ? 'That was last night. Who’s writing this stuff down?' : 'Who’s writing this stuff down?') : 'I did do that.') }); }); },
    () => { const y = R.high - 1.5; S.sign(zOf(1), y, K.sign(G, ['BEDS 21–48 ^'], { sh: level() ? 9 : 3.4, w: 1.7, h: 0.42, hang: 1.28 })); S.sign(-R.long + 0.03, DOOR.h + 0.46, K.sign(G, ['BEDS 49–214 ^'], { sh: level() ? 11 : 1.1, w: 2.1, h: 0.46, hang: 0 })); others(S, C, plot.iron, 3.2); },
    // They're waiting for her here too, if she didn't want them.
    () => { const q = spotOf(R, plot.iron[0]); S.slip = S.add(copy(K.slippers(G), q.s * 1.35, 0, q.z + 0.75, 0)); S.slipAt = [q.s * 1.35, q.z + 0.75]; S.act(...S.slipAt, 'PUT THEM ON', (F) => { S.slip.on = false; C.slip(F); }, { d: 1.2, a: 0.9, when: () => S.slip.on !== false && !res.slip }); });
  const put = () => { S.cart.m = mat4.at(LANE, 0, T.z, 0); S.cup.m = mat4.at(LANE - 0.06, 0.945 - 0.138, T.z + 0.02 + 0.0, 0); S.cup.on = !T.drunk; };
  S.reset = () => { for (const n of plot.iron) { const b = S.beds.get(n); b.open = true; b.lamp.want = true; } Object.assign(T, { z: zOf(R.bays - 0.6), v: 0, on: false, met: false, gone: false, drunk: false, w: null }); S.slip.on = !res.slip; put(); };
  const cup = S.act(LANE, 0, 'DRINK IT', (F) => { T.drunk = true; put(); res.tea = true; C.find('tea'); snd.play('wardcup', { v: 0.5 }); C.say(F, 'salt', true, 'It’s got salt in it. That’s how Emee makes it.'); C.say(F, 'salt2', true, 'How do they know how Emee makes it?'); }, { d: 1.45, a: 0.9, when: () => T.met && !T.drunk && !T.gone });
  S.step = (F, dt) => {
    const { cam } = F; cup.z = T.z; if (res.slip) S.slip.on = false; const was = T.w; T.w = solid(LANE - 0.27, LANE + 0.27, T.z - 0.44, T.z + 0.44);
    // The trolley: it comes up the ward by itself, stops next to her, and goes on after she's had her tea (or doesn't want any).
    if (!T.on && cam.z < zOf(4.6)) { T.on = true; } const d = T.z - cam.z; // less than zero: it's still ahead of her
    if (T.on && !T.gone) { const inWay = Math.abs(cam.x - LANE) < 0.62; let go = 0; if (!T.met) { if (d > -1.05) { T.met = true; T.at = F.t; C.say(F, 'label', true, 'There’s a label on the cup. It’s for 214.'); } else go = 0.95; } else if ((T.drunk && F.t - T.at > 5) || Math.hypot(cam.x - LANE, d) > 3.2) { T.off = true; } if (T.off) { go = d < 0 && d > -1.4 && inWay ? 0 : 0.8; if (T.z > -1.1) { T.gone = true; go = 0; } } T.v += clamp(go - T.v, -dt * 1.6, dt * 0.6); T.z += T.v * dt; put(); }
    const h = heard(F, LANE, T.z, 26, 2); F.d.roll.set({ v: 0.55 * h.v * clamp(T.v / 0.9, 0, 1) + 0.0001, pan: h.pan }); if (T.v > 0.01 || !was) { S.walls = S.walls.filter((w) => w !== was); S.walls.push(T.w); F.rewall(); } else T.w = was;
    // Somebody makes the beds again as soon as she's looking the other way.
    for (const n of plot.iron) { const b = S.beds.get(n); if (b.open && b.z - cam.z > 5 && Math.abs(bearing(cam, b.x, b.z)) > 1.3) { b.open = false; b.lamp.want = false; b.made = true; snd.play('wardcloth', { v: 0.3, take: 2, pan: panOf(bearing(cam, b.x, b.z)) }); } C.say(F, 'made', b.made && Math.abs(bearing(cam, b.x, b.z)) < 0.5 && dist(cam, b.x, b.z) < 14, 'I didn’t make that.'); }
  };
  S.leave = (F) => F.d.roll.set({ v: 0.0001 }); return S;
}

// ───────────────────────── the desk ─────────────────────────
const LONG = 7.6; const WIDE = 2.9; const TALL = 3;
export function post(E, C) {
  const { G } = E; const { res } = C; const S = piece(E, C, { kind: 'post', next: { out: 'cots' }, env: { amb: 0.06, fogK: 0.012, fogC: 0.02, fogS: 0.02 }, ports: { in: { x: 0, z: 0, ry: PI, w: DOOR.w, h: DOOR.h }, out: { x: 0, z: -LONG, ry: 0, w: DOOR.w, h: DOOR.h, door: { k: 0, open: false, locked: true, secs: 1.2, reach: 1.7 } } } }); const N = -LONG; const V = {};
  S.items.push(K.wings(G, S.ports.in, { x: 0, z: 0, ry: 0 }), K.wings(G, S.ports.out, { x: 0, z: N, ry: 0 })); S.walls.push(solid(-WIDE - 0.3, -WIDE, N, 0), solid(WIDE, WIDE + 0.3, N, 0), solid(-1.95, -0.45, -3.95, -3.0)); for (const z of [0, N]) for (const s of [-1, 1]) S.walls.push(solid(s * (DOOR.w / 2 + 0.03), s * WIDE, z - 0.06, z)); const DZ = -3.5;
  S.do(() => {
    const m = make(); const W = (mat, f, u, v, n, o) => sheet(m, mat, f, u, v, n, { step: 1, ...o }); W('wd-tile', (x, z) => [x, 0, z], [-WIDE, WIDE], [N, -0.06], [0, 1, 0], { sh: 0.85 }); W('plaster', (x, z) => [x, TALL, z], [-WIDE, WIDE], [N, -0.06], [0, -1, 0], { sh: 0.75 });
    for (const s of [-1, 1]) { W('wd-gloss', (z, y) => [s * WIDE, y, z], [N, 0], [0, 1.15], [-s, 0, 0], { sh: 1.1 }); W('plaster', (z, y) => [s * WIDE, y, z], [N, 0], [1.15, TALL], [-s, 0, 0]); m.box('wood', s * (WIDE - 0.014), 1.16, N / 2, 0.028, 0.06, LONG, { sh: 1.3, faces: 'ewtb' }); m.box('wood', s * (WIDE - 0.012), 0.08, N / 2, 0.024, 0.16, LONG, { sh: 0.75, faces: 'ewt' }); }
    for (const [z, n] of [[-0.06, -1], [N, 1]]) { const holes = [[-DOOR.w / 2, DOOR.w / 2, 0, DOOR.h]]; W('wd-gloss', (x, y) => [x, y, z], [-WIDE, WIDE], [0, 1.15], [0, 0, n], { holes, sh: 1.1 }); W('plaster', (x, y) => [x, y, z], [-WIDE, WIDE], [1.15, TALL], [0, 0, n], { holes }); K.doorway(m, 0, z, n < 0 ? PI : 0, DOOR); } K.lining(m, DOOR.w, DOOR.h);
    nurseDesk(m, at(-1.2, 0, DZ, PI * 0.5 - PI / 2)); medicine(m, at(-WIDE + 0.02, 0, -5.9, PI / 2)); clockAt(m, at(0, 2.68, N + 0.01), { h: 3, min: 10, r: 0.17 }); S.add(G.mesh(m));
  }, () => { // where she'd sit if she were on duty, a shelf with everybody's folders on it, and two chairs for people who're waiting
    const m = make(); const ch = K.chairAt(G, 'iron'); for (const [x, z, ry] of [[-1.3, DZ - 0.72, 0.25], [WIDE - 0.34, -1.35, -PI / 2], [WIDE - 0.34, -2.0, -PI / 2 + 0.06]]) { S.add(copy(ch, x, 0, z, ry)); S.walls.push(solid(x - 0.22, x + 0.22, z - 0.22, z + 0.22)); } const P = at(-WIDE, 0, DZ, PI / 2); for (const y of [1.36, 1.74, 2.12]) block(m, 'wood', P, 1.7, 0.024, 0.25, { b: y, c: 0.125, r: 0.004, sh: 1.3 }); for (const a of [-0.86, 0, 0.86]) block(m, 'wood', P, 0.024, 0.8, 0.25, { a, b: 1.74, c: 0.125, r: 0.004, sh: 1.2 });
    for (const y of [1.374, 1.754]) for (let i = 0, a = -0.82; a < 0.8; i++) { const w = 0.018 + 0.026 * h2(i, y * 100 | 0, 9); if (Math.abs(a + w / 2) > 0.03 && h2(i, y * 100 | 0, 4) > 0.12) { const t = h2(i, 7, y * 10 | 0); const hh = 0.25 + 0.05 * t; block(m, t > 0.45 ? 'wd-chart' : 'white', P, w - 0.003, hh, 0.19, { a: a + w / 2, b: y + hh / 2, c: 0.11 + 0.02 * t, r: 0.001, sh: 0.55 + 0.6 * t }); } a += w; }
    for (const [x, s] of [[-0.98, 1], [0.98, -1]]) { const y = 1.5; block(m, 'white', at(x + s * 0 , y, N + 0.005), 0.26, 0.36, 0.004, { r: 0.0004, sh: 1.1 }); for (let i = 0; i < 9; i++) block(m, 'ink', at(x - 0.02 * h2(i, 2, s + 4), y + 0.12 - i * 0.03, N + 0.0085), 0.18 - 0.08 * h2(i, 1, s + 4), 0.008, 0.001, { r: 0.0002, sh: 1 }); } S.add(G.mesh(m));
  }, () => {
    // The board with the lights on it, for when somebody's called. There's one for every bed from 185 to 214.
    const m = make(); const P = at(WIDE - 0.005, 1.62, DZ - 0.2, -PI / 2); block(m, 'wood', P, 1.36, 1.18, 0.07, { c: 0.035, r: 0.01, sh: 1.2 }); K.drawn('wd-calls', 512, 512, (g) => { g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#0a0a0a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 52px "Times New Roman",serif'; g.fillText('CALLS', 256, 38); g.font = '700 40px "Arial Narrow",Arial,sans-serif'; for (let i = 0; i < 30; i++) { const [x, y] = [48 + (i % 6) * 83, 112 + Math.floor(i / 6) * 84]; g.beginPath(); g.arc(x, y - 12, 19, 0, TAU); g.fillStyle = '#1c1c1c'; g.fill(); g.fillStyle = '#0a0a0a'; g.fillText(String(185 + i), x, y + 30); } }); m.quad('wd-calls', P(-0.62, -0.54, 0.0715), P(0.62, -0.54, 0.0715), P(0.62, 0.54, 0.0715), P(-0.62, 0.54, 0.0715), { uv: [0, 0, 1, 1], sh: 1.05 }); S.add(G.mesh(m));
    const b = make(); const [bx, by] = [(463 / 512 - 0.5) * 1.24, (0.5 - (112 + 336 - 12) / 512) * 1.08]; turned(b, 'wd-glow', P, [[0.072, 0.055], [0.086, 0.05], [0.102, 0.034], [0.109, 0.002]], { axis: 'z', a: bx, b: by, seg: 14, sh: 1 }); S.bulb = S.add(G.mesh(b, { cast: false })); const p = P(bx, by, 0.35); S.lights.push(S.glow = { x: p[0], y: p[1], z: p[2], i: 0.9, k: 1.2, far: 14, pri: 2 });
  }, () => { // the bell, on the corner of the desk, and the lamps
    const m = make(); const P = at(-0.72, 0.738, DZ + 0.2); turned(m, 'dark', P, [[0, 0.052], [0.012, 0.052], [0.014, 0.046]], { seg: 18, sh: 4 }); turned(m, 'chrome', P, [[0.016, 0.05], [0.022, 0.05], [0.046, 0.036], [0.056, 0.012], [0.062, 0.01], [0.072, 0.012], [0.076, 0.006], [0.0762, 0.0005]], { seg: 20, sh: 1.1 }); S.add(G.mesh(m)); const [on, off] = [K.globe(G, true), K.globe(G, false)]; for (const z of [-1.9, -5.7]) { const l = S.lamp(z, S.add(copy(on, 0, TALL, z)), S.add(copy(off, 0, TALL, z)), { y: TALL - 0.42, i: 1.35, k: 0.45 }); l.want = true; l.still = true; } S.lights.push({ x: -0.86, y: 1.0, z: DZ + 0.03, i: 0.8, k: 1.1, far: 14 });
    S.sign(N + 0.03, DOOR.h + 0.28, K.sign(G, ['BEDS 49–214 ^'], { w: 1.9, h: 0.38, hang: 0 }));
  });
  S.sign = (z, y, it) => S.add(Object.assign(it, { m: mat4.at(0, y, z) }), true); S.reset = () => { Object.assign(V, { rung: 0, t: 0, answered: false, said: 0 }); S.bulb.on = true; };
  S.act(-1.05, DZ + 0.3, 'READ THE LIST', (F) => C.read(F, C.paper.list(), (f) => C.say(f, 'asleep', true, 'It says that I’m asleep.')), { d: 1.7, a: 0.5 });
  S.act(-0.62, DZ - 0.25, 'RING THE BELL', (F) => { V.rung = 0.001; res.bell = true; snd.play('wardbell', { v: 0.6 }); F.S.say('The bell’s a lot louder than you thought it would be.'); }, { d: 1.75, a: 0.75, when: () => !V.rung, k: 0.1 });
  S.act(WIDE, DZ - 0.2, 'LOOK AT THE LIGHTS', (F) => { V.seen = true; C.find('call'); F.S.say('There’s a light for every bed, and the one for 214 is on.'); C.say(F, 'call', true, 'How can my bed be calling for somebody? I’m not in it!'); }, { d: 1.9, a: 0.6, when: () => !V.seen });
  S.step = (F, dt) => {
    const { cam } = F; const D = S.ports.out.door; V.t += dt; if (!V.answered) { V.buzz = (V.buzz || 0) - dt; if (V.buzz < 0) { V.buzz = 1.6; const h = heard(F, WIDE, DZ, 9, 1); snd.play('wardbeep', { v: 0.22 * h.v + 0.02, pan: h.pan, rate: 0.62 }); } S.bulb.on = F.calm || V.buzz > 0.7; S.glow.i = S.bulb.on ? 0.9 : 0.05; } else { S.bulb.on = false; S.glow.i = 0; }
    if (D.tried && !V.rung && !V.locked) { V.locked = true; C.say(F, 'locked', true, 'It’s locked. Hello? Is anybody there?'); C.goal.set('Get somebody to open the door.'); } if (!V.rung && V.t > 45) C.goal.set('Get somebody to open the door.'); if (!V.rung) return;
    // It takes them a while. The light goes out, somebody in soft shoes comes to the door, and then it opens and there isn't anybody there.
    const t0 = V.rung; V.rung += dt; const t = V.rung; const past = (v) => t0 < v && t >= v; if (past(5)) { V.answered = true; snd.play('switch', { v: 0.4, pan: 0.6 }); F.S.say('The light for bed 214 goes off.'); } const h = heard(F, 0, N, 11, 1);
    for (let i = 0; i < 13; i++) if (past(8.5 + i * 0.62)) snd.play('tile', { v: (0.06 + 0.045 * i) * (0.4 + 0.6 * h.v), pan: h.pan, far: 900 }); if (past(8.6)) F.S.say('Somebody’s coming to the door.');
    if (past(17.6)) snd.play('clunk', { v: 0.35, pan: h.pan }); if (past(18.6)) { D.locked = false; D.shy = false; D.stay = true; F.unlatch(D, 1, 0.5); C.goal.set(C.GOAL); C.walkOff = 0.001; C.say(F, 'who', true, 'There isn’t anybody there.'); }
  };
  return S;
}

// ───────────────────────── cots ─────────────────────────
export function cots(E, C) {
  const { G } = E; const { plot } = C; const S = room(E, 'cots', C, { next: 'big', air: { amb: 0.06 } }); const { R } = S; const zOf = (i) => -(R.lead + R.pitch * i); const n0 = plot.cot; const me = spotOf(R, n0); const end = zOf(R.bays); S.turn = []; const V = {}; S.back = 6;
  S.do(() => { const [on, off] = [K.globe(G, true), K.globe(G, false)]; for (let i = 1; i < R.bays; i += 3) { const z = zOf(i + 0.5); S.lamp(z, S.add(copy(on, 0, R.high, z)), S.add(copy(off, 0, R.high, z)), { y: R.high - 0.42, i: 1.15, k: 0.42 }); } },
    () => { const it = K.mobile(G); for (let n = R.first; n <= R.last; n++) { if ((level() ? (n - R.first) % 5 > 1 : (n - R.first) % 6 > 0) && n !== n0) continue; const q = spotOf(R, n); S.turn.push({ it: S.add(copy(it, q.x - q.s * 0.05, R.high, q.z)), q, a: h2(n, 1, 2) * TAU, v: 0 }); } },
    () => { S.mine(n0); S.add(copy(S.proto.chair, me.s * (R.half - 1.0), 0, me.z + 0.74, PI)); S.walls.push(solid(me.s * (R.half - 1.2), me.s * (R.half - 0.8), me.z + 0.54, me.z + 0.94)); S.chart(n0, () => C.paper.six(n0), { got: (F) => C.say(F, 'six', true, 'I was six.') }); S.lights.push({ x: me.s * (R.half - 0.7), y: 1.6, z: me.z + 0.2, i: 0.55, k: 0.9, far: 13, fill: true });
      // The drawing, held on with four bits of tape.
      const m = make(); const P = at(me.s * (R.half - 0.004), 1.29, me.z, face(me.s)); skin(m, 'wd-drawing', P, (u, v) => [(u - 0.5) * 0.4, (v - 0.5) * 0.4, 0.004 + 0.012 * (u * (1 - u) < 0.03 && v < 0.2 ? 1 : 0)], 8, 8, { sh: 1.15, uv: (u, v) => [u, v] }); for (const a of [-1, 1]) for (const b of [-1, 1]) block(m, 'white', P, 0.07, 0.025, 0.001, { a: a * 0.185, b: b * 0.19, c: 0.0165, r: 0.0002, sh: 0.8 }); S.add(G.mesh(m)); },
    () => { S.sign(zOf(0.9), R.high - 0.42, K.sign(G, ['BEDS 49–88 ^'], { sh: level() ? 16 : 5, w: 1.4, h: 0.32, hang: 0.26 })); S.sign(-R.long + 0.03, DOOR.h + 0.22, K.sign(G, ['BEDS 89–214 ^'], { sh: 1.8, w: 1.8, h: 0.36, hang: 0 })); others(S, C, [n0], 4.5, 1.2); });
  S.act(me.s * (R.half - 0.5), me.z - 0.02, 'LOOK AT THE DRAWING', (F) => { V.drew = true; C.find('drawing'); F.S.say('It’s been drawn with a crayon. There’s somebody with really big ears in it, asleep in a bed.'); C.say(F, 'drew', true, 'The bed’s got my number on it.'); }, { d: 2.4, a: 0.32, when: () => !V.drew, k: -0.9 });
  S.act(me.s * (R.half - 1.0), me.z + 0.74, 'FEEL THE SEAT', (F) => { V.felt = true; snd.play('wardcloth', { v: 0.35, take: 1 }); F.S.say('This one’s warm, too.'); }, { d: 1.4, a: 0.6, when: () => !V.felt });
  S.reset = () => { S.beds.get(n0).open = true; }; S.enter = (F) => { V.box ||= (F.d.box = snd.loop('wardbox', { v: 0.0001 })); };
  // Whoever opened the door goes on ahead, and the lamps go on with them.
  S.look = (F, dt, m) => { const w = C.walkOff; if (w && w < 14) { const t0 = w; C.walkOff += dt; for (let i = 0; i < 16; i++) if (t0 < 0.9 + i * 0.6 && C.walkOff >= 0.9 + i * 0.6) snd.play('tile', { v: 0.4 / (1 + i * 0.35), far: 500 + 1400 / (1 + i * 0.4) }); S.ahead = 6 + 2.6 * C.walkOff; } else S.ahead = 45;
    for (const q of S.turn) { const go = C.res.bell && !F.calm ? st(8, 3.5, Math.abs(q.q.z - m.z)) : 0; q.v += (go * 0.9 - q.v) * Math.min(1, dt * 0.8); q.a += q.v * dt; q.it.m = mat4.at(q.q.x - q.q.s * 0.05, R.high, q.q.z, q.a); } };
  S.step = (F, dt) => {
    const { cam } = F; V.t = (V.t || 0) + dt; const h = heard(F, me.x, me.z, 17, 1.5); const slow = st(end + 9, end + 0.5, cam.z); V.box?.set({ v: 0.5 * h.v * (1 - st(0.82, 1, slow)) + 0.0001, pan: h.pan, rate: 1 - 0.42 * slow }); C.say(F, 'small', V.t > 6, 'I’m not sleeping in one of those.');
    C.say(F, 'wound', slow > 0.7, 'Who’s winding those up?');
  };
  S.leave = () => { V.box?.stop(1.2); V.box = null; }; S.gone = S.leave; return S;
}

// ───────────────────────── somebody else's size ─────────────────────────
// Somebody under a blanket, lying on their side: only the shape of them. It's made for a bed that's 1.95 long, and y 0 is the top of the mattress. It's stretched a little when they breathe in.
export function asleep(G, k = 1, mat = 'blanket') {
  const m = make(); const P = (a, b, c) => [a * k, b * k, c * k]; const H = [[0, 0.02], [0.05, 0.2], [0.14, 0.27], [0.24, 0.255], [0.34, 0.2], [0.44, 0.235], [0.54, 0.255], [0.66, 0.2], [0.8, 0.15], [0.92, 0.13], [0.985, 0.1], [1, 0.02]]; const at1 = (t) => { for (let i = 1; i < H.length; i++) if (t <= H[i][0]) { const [p, q] = [H[i - 1], H[i]]; const e = (t - p[0]) / (q[0] - p[0]); return mix(p[1], q[1], e * e * (3 - 2 * e)); } return 0.02; };
  const bend = (t) => 0.05 * Math.sin(t * 5.2) - 0.12 * st(0.35, 0.6, t) + 0.1 * st(0.62, 0.95, t); const n = level() > 1 ? [36, 44] : [16, 18];
  skin(m, mat, P, (u, v) => { const t = v; const c = mix(-0.66, 0.93, t); const a = (u - 0.5) * 2; const w = 0.17 + 0.1 * st(0.02, 0.2, t) - 0.06 * st(0.6, 1, t); const x = a * 0.45; const mid = bend(t); const q = Math.abs(x - mid) / w; const h = at1(t) * Math.max(0, 1 - q ** 2.3) ** 0.62; const fold = 0.012 * Math.sin((x * 9 + c * 17) + 3 * noise(x * 6, c * 5, 4)) * Math.exp(-Math.abs(q - 1) * 2.2); return [x, Math.max(0.022 + 0.008 * (noise(x * 9, c * 9, 3) - 0.5), h) + fold - (Math.abs(a) > 0.94 ? 0.05 : 0), c]; }, n[0], n[1], { sh: (u, v) => 0.68 + 0.2 * Math.sin((u * 8 + v * 13)) * 0.3 });
  return G.mesh(m);
}
export const breathe = (it, x, y, z, ry, k) => { const m = mat4.at(x, y, z, ry); const s = 1 + 0.075 * k; m[4] *= s; m[5] *= s; m[6] *= s; it.m = m; }; // k: 0 to 1, how much air they've got in them
export const breath = (t, secs = 4.6) => { const u = (t % secs) / secs; return u < 0.38 ? st(0, 0.38, u) : 1 - st(0.42, 0.86, u); };
export function big(E, C) {
  const { G } = E; const { plot } = C; const S = room(E, 'big', C, { next: 'out', exit: BIG, air: { amb: 0.05, fogK: 0.007 } }); const { R } = S; const zOf = (i) => -(R.lead + R.pitch * i); const n0 = plot.big; const who = spotOf(R, plot.sleeper); const V = { t: 0, air: 0, hush: 0 }; S.click = 1.4; S.ahead = 10; S.back = 6.5;
  S.do(() => lockers(S, E, true, [n0]), () => { const o = { l: 1.05, R: 0.2, r: 0.05, h: 0.12 }; const [on, off] = [K.pend(G, true, o), K.pend(G, false, o)]; for (let i = 0; i < R.bays; i++) { const z = zOf(i + 0.5); S.lamp(z, S.add(copy(on, 0, R.high, z, 0, BK)), S.add(copy(off, 0, R.high, z, 0, BK)), { y: R.high - 1.2 * BK, i: 4.4, k: 0.15, hood: true, far: 26 }); } },
    () => { S.mine(n0); const l = S.by(n0, 0.24, 0.75, K.LOCK.iron); const lamp = S.lamp(l[2], S.add(copy(S.proto.lampOn, ...l)), S.add(copy(S.proto.lampOff, ...l)), { y: 1.95, i: 1.5, k: 0.45, pri: 1.5, far: 20 }, l[0]); lamp.want = true; S.chart(n0, () => C.paper.now(n0), { got: (F) => C.say(F, 'justnow', true, 'That was just now.') });
      // Whoever this is, they're asleep.
      S.lump = S.add(asleep(G, BK)); const q = S.by(plot.sleeper, 0.24, 0.75, K.LOCK.iron); const p = S.lamp(q[2], S.add(copy(S.proto.lampOn, ...q)), S.add(copy(S.proto.lampOff, ...q)), { y: 1.95, i: 1.4, k: 0.45, pri: 1.2, far: 20 }, q[0]); p.want = true; S.nightLight = p; },
    () => { S.seats = []; for (let n = R.first; n <= R.last; n++) { if (n === plot.sleeper) continue; const q = S.seat(n, 1.55, -0.92); S.seats.push({ it: S.add(copy(S.proto.chair, ...q, BK)), q }); const e = 0.24 * BK; S.walls.push(solid(q[0] - e, q[0] + e, q[2] - e, q[2] + e)); }
      const m = make(); for (let n = R.first; n <= R.last; n++) { const q = spotOf(R, n); const P = at(q.s * 2.35, 0, q.z + 0.2, face(q.s)); block(m, 'wood', P, 0.56, 0.03, 0.27, { b: 0.225, r: 0.006, sh: 1.4 }); block(m, 'wood', P, 0.56, 0.03, 0.27, { b: 0.445, c: -0.25, r: 0.006, sh: 1.4 }); for (const a of [-0.25, 0.25]) { block(m, 'wood', P, 0.03, 0.21, 0.25, { a, b: 0.105, r: 0.004, sh: 1.1 }); block(m, 'wood', P, 0.03, 0.43, 0.25, { a, b: 0.215, c: -0.25, r: 0.004, sh: 1.1 }); } S.walls.push(solid(q.s * 2.2, q.s * 2.8, q.z - 0.09, q.z + 0.49)); } S.add(G.mesh(m)); },
    () => { S.sign(zOf(0.75), 3.5, K.sign(G, ['BEDS 89–98 ^'], { sh: 1.6, w: 2.9, h: 0.72, hang: R.high - 3.86 })); S.sign(-R.long + 0.04, BIG.h + 0.75, K.sign(G, ['BEDS 99–214 ^'], { sh: level() ? 11 : 1.1, w: 3.7, h: 0.8, hang: 0 })); others(S, C, [n0, plot.sleeper], 4, 1.8); });
  S.reset = () => { V.turned = false; S.beds.get(n0).open = true; for (const c of S.seats) c.it.m = mat4.at(...c.q, 0, 0, BK); };
  S.look = (F, dt) => { V.t += V.hush > 0 ? 0 : dt; breathe(S.lump, who.x, 0.485 * BK, who.z, face(who.s), breath(V.t, 6.2)); };
  S.step = (F, dt) => {
    const { cam } = F; const v = V.x == null ? 0 : Math.hypot(cam.x - V.x, cam.z - V.z) / Math.max(dt, 1e-3); V.x = cam.x; V.z = cam.z; V.v = (V.v || 0) + (v - (V.v || 0)) * Math.min(1, dt * 5); const d = dist(cam, who.x, who.z); const h = heard(F, who.x, who.z, 17, 3); C.say(F, 'size', S.t > 5, 'Who the hell are these for?');
    // Breathing, a lot slower than hers. If she runs past, it stops until she's stood still for a bit.
    if (V.hush > 0) { V.hush = V.v > 0.4 ? Math.min(2.4, V.hush + dt * 0.4) : V.hush - dt; if (V.hush <= 0) { V.hush = 0; snd.play('bedspring', { v: 0.7, rate: 0.55, pan: h.pan }); } } else { if (V.v > 2.1 && d < 8 && !V.woke) { V.woke = true; V.hush = 2.4; F.d.sleep.set({ v: 0.0001 }); F.S.say('The breathing stops.'); C.say(F, 'oops', true, 'Oh no. Oh no, oh no.'); } }
    F.d.sleep.set({ v: V.hush > 0 ? 0.0001 : 0.85 * h.v + 0.0001, pan: h.pan }); C.say(F, 'snore', d < 9 && !V.woke, 'Somebody’s asleep in there.', 'I’m going to walk really, really slowly.');
    // The visitors' chairs were all facing the beds.
    if (!V.turned && cam.z < zOf(3)) { let any = 0; for (const c of S.seats) if (!c.done && c.q[2] - cam.z > 3 && Math.abs(bearing(cam, c.q[0], c.q[2])) > 1.45) { c.done = true; any += 1; const a = Math.atan2(-c.q[0], -4); c.it.m = mat4.at(c.q[0], c.q[1], c.q[2], a, 0, 0, BK); } if (any) V.moved = true; if (S.seats.every((c) => c.done)) V.turned = true; } C.say(F, 'chairs', V.moved && S.seats.some((c) => c.done && Math.abs(bearing(cam, c.q[0], c.q[2])) < 0.5), 'Those chairs were facing the beds.');
  };
  S.leave = (F) => F.d.sleep.set({ v: 0.0001 }); return S;
}
