// The staircase (Agnes Khan's horror; docs/khan/HORROR18.md). She's only going down one floor, for some water, and the door on that floor's locked, and the stairs go on.
//
//   stairsWidget(io, spec) → { still, tried }     spec: { seed, why: 'water' | 'carton', fallback }. still: every time that somebody came, she stood there and let them go past
//   stairsText(io, spec)   the same thing in words (stairs_text.js)
//
// How it goes is in stairs_plan.js, what it looks like in stairs_well.js and stairs_dress.js, and here there's whoever else is on the stairs. Every two floors they do something new:
// their steps are hers, a moment later · there's one more after she's stopped, and then they come down past her · a hand on the banister, right around the corner · a bag, and past her in
// the dark · humming that comes down for as long as she stands still · a bag on a rope that's as fast as she is · nothing at all · up from the bottom · and at the end she's the one
// who's let past. All of them are her: she's got bare feet, they're wet from the kitchen, and she has to go back up afterward. Nothing in here says so.
//
// Where somebody is on the stairs is how many steps down it is (path() in stairs_plan.js), hers and theirs.
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { maze, move } from '../maze.js';
import { mat4 } from '../gl.js';
import { mesh, person } from '../places.js';
import { at as put } from '../models.js';
import { milkCarton } from '../indoors.js';
import { standing } from '../glass.js';
import { door, make } from '../stands.js';
import { goal } from '../goal.js';
import { recall } from '../recall.js';
import { clamp, ease, bearing, dist, panOf, gentle, wrap } from '../view.js';
import { aside, paint } from './stairs_kit.js';
import { plan, path, floorsTo, right, actOf, ACTS, D1, FAR, ZL, WALK, LAMP, UP, HALL, END } from './stairs_plan.js';
import { well, paint as wellPaint } from './stairs_well.js';
import { ready, dress, leaf, weather, behind, sack, mandarin, TALL, SACK } from './stairs_dress.js';
import { SAYS, TELLS, GOALS } from './stairs_text.js';

const S18 = (v, takes, more) => ({ file: 'stairs18', v, takes, ...more });
snd.add({
  stairsbare: S18(0.8, [[0, 0.4], [0.5, 0.4], [1, 0.4], [1.5, 0.4], [2, 0.4], [2.5, 0.4], [3, 0.4], [3.5, 0.4]], { step: true }), stairsfoot: S18(0.95, [[4, 1.7], [5.8, 1.7], [7.6, 1.7], [9.4, 1.7], [11.2, 1.7], [13, 1.7], [14.8, 1.7], [16.6, 1.7]], { step: true }),
  stairswood: S18(0.75, [[18.4, 0.62], [19.12, 0.72], [19.94, 0.55], [20.59, 0.7], [21.39, 0.7], [22.19, 0.55], [22.84, 0.66], [23.6, 0.8]], { step: true }), stairstap: S18(0.7, [[24.5, 0.49], [25.09, 0.49], [25.68, 0.49], [26.27, 0.49]]), stairsrail: S18(0.6, [[26.86, 2.2]]), stairscoat: S18(0.7, [[29.16, 1.75]]),
  stairsbag: S18(0.8, [[31.01, 1.5], [32.61, 0.9]]), stairsball: S18(0.7, [[33.61, 0.92], [34.63, 0.69], [35.42, 0.71], [36.23, 0.73], [37.06, 0.73], [37.89, 0.9]]), stairscreak: S18(0.7, [[38.89, 1.3], [40.29, 1.3], [41.69, 1.3]]), stairsrustle: S18(0.7, [[43.09, 1.05], [44.24, 0.95]]), stairswind: S18(0.6, [[45.29, 1.9]]),
  stairspulley: S18(0.7, [[47.29, 6.2]], { loop: [47.39, 53.39] }), stairsair: S18(0.9, [[53.59, 14.2]], { loop: [53.69, 67.69] }),
});

const Y0 = 300; // how high up the first landing is. The haze is thicker close to the ground (gl.js), and there isn't any ground here
const FOOT = 0.42; // how much of a flight there is between two of her footfalls, in meters
const EVEN = Object.assign([{ x: 0.5, y: 0.7, z: 0.5, i: 0.9, k: 0.2 }, { x: -0.6, y: 0.3, z: -0.5, i: 0.3, k: 0.2 }], { amb: 0.16 }); // for what's small, and moves

function stairwell(E, spec) {
  const { G, cam, C } = E; ready(G); const R = plan(spec.seed || 1); const P = path(R); const soft = gentle(); const calm = E.calm; const A = aside(E.W, E.S); const why = spec.why === 'carton' ? 'carton' : 'water'; const goalAt = goal(E);
  const D = dress(G, R); const W = well(G, R, D); const items = []; const own = (it, more) => { const q = { ...it, ...more }; items.push(q); return q; };
  const pieces = []; const low = mat4.at(0, Y0, 0); const Yl = (i) => Y0 + R.y[i];

  // ── the lamps ──
  // lv[i]: how much of the light on landing i there is right now.
  const lv = {}; const off = {}; for (const l of W.lamps) lv[l.i] = 1; const LV = (i) => lv[i] ?? 1; const DARK = soft ? 0.45 : 0.24; // off: the ones that are out, and how much of them there still is
  const lights = W.lamps.filter((l) => !l.sun).map((l, n) => ({ l, x: l.x, y: Y0 + l.y, z: l.z, i: l.i0, k: l.k, far: 40, reach: 7, up: true, floor: Y0 + R.y[l.i], key: `s${n}`, glow: l.kind === 'pane' ? 0 : 1 }));

  // ── the doors ──
  const REST = () => ({ k: 0, open: false, t: 0, turn: 0, jig: 0, ask: 0, q: 1, shut: 0, push: 0, secs: 0.9 }); const doors = {}; const doorAt = (i, x, z, ry, glass) => { const at = { x, y: Yl(i === 'in' ? HALL : i === 'out' ? HALL : i), z, ry }; const it = glass == null ? door(G, { x, z, ry }, at) : leaf(G, glass, at); it.leaf = null; items.push(it, it.hand); const j = i === 'in' || i === 'out' ? HALL : i; return (doors[i] = { ...REST(), it, i, tint: W.light(j, x, at.y - Y0 + 1.2, i === 'in' || i === 'out' ? z - 0.3 : z - 0.2, 1.2), j }); };
  for (let i = -4; i <= END; i += 2) if (i !== LAMP && actOf(R, i) !== 1) doorAt(i, 0, 0.03, Math.PI, i === 2 ? 1 : i === END ? 2 : null);
  doorAt('in', 1.465, -FAR - 0.06, 0, 0); doorAt('out', -2.275, -FAR - 0.04, 0, 0); const back = own(behind(G, false), { m: mat4.at(0, Yl(R.man), 0), on: false }); const room = own(behind(G, true), { m: mat4.at(0, Yl(END), 0), on: false });

  // ── where she is ──
  const cur = { i: 0, on: false }; const me = { p: P.mid(0), dp: 0, still: 0, moved: 0, last: 0, falls: 0, far: 0, flow: 0 }; let inside = 'before'; let shutIn = false; // before: she hasn't been through the hallway · hall: she's in it · after
  const part = (x, z) => (z > -D1 ? 'A' : z < -FAR ? 'B' : x > 0 ? 'R' : 'L'); const cross = (x, z) => {
    const w = part(x, z); const { i, on } = cur; if (on) { if (w === 'A') { cur.i = i % 2 === 0 ? i : i + 1; cur.on = false; } else if (w === 'B') { cur.i = i % 2 === 0 ? i + 1 : i; cur.on = false; } } else if (w === 'L' || w === 'R') { if (i === LAMP && x < ACTS[0].G) { if (x > -ACTS[0].G) return; } if (i === END && x > -ACTS[2].G) return; cur.i = (w === 'R' ? 1 : -1) === right(i) ? i : i - 1; cur.on = true; }
    if (cur.i !== i || cur.on !== on) changed(); };
  const ground = (x, z) => { if (x === cam.x && z === cam.z) cross(x, z); return Y0 + P.low(z, cur.i, cur.on, calm); };
  const box = (x0, x1, z0, z1) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, ry: 0 }); const walls = [];
  function changed() {
    const { i, on } = cur; if (i === HALL && !on && inside === 'before') inside = 'hall'; else if (inside === 'hall' && i === UP) inside = 'before'; else if (inside === 'hall' && i === HALL && on) inside = 'after'; else if (inside === 'after' && i === HALL && !on) inside = 'hall'; const a = i === HALL && !on ? 1 : on ? R.act[i] : actOf(R, i); const { X, G: g } = ACTS[a]; walls.length = 0; const near = on ? [i, i + 1] : [i];
    if (i === HALL && !on) { walls.push(box(-3.05, -2.85, -6, -3), box(2.15, 2.35, -6, -3), box(-3, 3, -ZL - 0.2, -ZL)); const [a1, a2] = [1.465, -2.275]; const h = 0.46; const z0 = -FAR - 0.1; walls.push(box(-3, a2 - h, z0, -FAR), box(a2 + h, a1 - h, z0, -FAR), box(a1 + h, 2.3, z0, -FAR)); for (const [k, x] of [['in', a1], ['out', a2]]) if (doors[k].k < 0.55) walls.push(box(x - h, x + h, z0, -FAR)); }
    else {
      walls.push(box(X, X + 0.2, -6, 0.2), box(-X - 0.2, -X, -6, 0.2), box(-X, X, 0, 0.2), box(-X, X, -ZL - 0.2, -ZL)); const w = 0.07;
      if (i === LAMP || (i === LAMP - 1 && on)) walls.push(box(-g - 0.05, -g + 0.03, -FAR, -D1), box(g - 0.03, g + 0.1, -FAR, -D1), box(-g, g, -FAR, -FAR + 0.12), box(g, 1.0, -D1 - 0.12, -D1), box(1.94, X, -D1 - 0.12, -D1)); else if (i === END) walls.push(box(-g - w, -g, -FAR, -D1), box(-g, X, -FAR - 0.1, -FAR), box(-0.2, 0.2, -2.96, -2.56)); else walls.push(box(-g - (a === 1 ? 0.1 : w), g + (a === 1 ? 0.1 : w), -FAR - (a === 1 ? 0 : w), -D1 + (a === 1 ? 0 : w)));
      if (i === UP && on && doors.in.k < 0.55) walls.push(box(g, X, -FAR - 0.1, -FAR + 0.02)); if (i === HALL && on) { walls.push(box(-X, -2.275 - 0.46, -FAR - 0.1, -FAR), box(-2.275 + 0.46, 0, -FAR - 0.1, -FAR)); if (doors.out.k < 0.55) walls.push(box(-X, 0, -FAR - 0.1, -FAR)); }
      if (i === 0 && !on) walls.push(box(-X, -g, -D1 - 0.08, -D1 + 0.06));
    }
    for (const j of near) if (D.walls[j]) walls.push(...D.walls[j]); show(); E.rewall?.();
  }
  // What's there at all. The narrow one goes through the same air as the other two, and through itself, so whatever she can't see from where she is isn't there.
  const pos = () => cur.i + (cur.on ? 0.02 + 0.96 * clamp((me.p - P.start(cur.i) - WALK) / R.n[cur.i], 0, 1) : 0);
  function show() {
    const q = pos(); const din = doors.in.k > 0.01; const dout = doors.out.k > 0.01; const there = (i, k) => {
      if (inside === 'hall') return (i === HALL && k === 'l') || (dout && (i > HALL || (i === HALL && k !== 'l'))) || (din && i === UP); if (inside === 'after') return i > HALL || (i === HALL && (k !== 'l' || dout));
      if (i > HALL || (i === HALL && k !== 'l')) return false; if (i === HALL) return din; if (i < LAMP || (i === LAMP && k === 'l')) return q < LAMP + 1.6; if (q < LAMP - 2) return false; if (i === UP && k === 'f') return q > UP - 0.6; if (i === UP - 2 && k === 'f') return q < UP - 0.5; if (i === UP - 1 && k === 'l') return !din; return Math.abs(i - q) < 3.2; };
    for (const o of pieces) o.it.on = there(o.i, o.k) && (!o.part || (o.part === 'off') === (ph.state === 'on')); for (const k in doors) { const d = doors[k]; const i = k === 'in' ? HALL : k === 'out' ? HALL : +k; d.it.on = d.it.hand.on = k === 'in' ? (inside === 'hall' || (inside === 'before' && q > UP - 0.6)) : k === 'out' ? inside !== 'before' || din : there(i, 'l'); }
    for (const w of panes) w.it.on = w.move && there(w.i, 'l') && Math.abs(w.i - q) < 5;
  }
  const panes = Object.entries(R.panes).filter(([, k]) => ['snow', 'up', 'rain'].includes(k)).map(([i, k]) => { const it = own(weather(G, k), { on: false }); it.air = null; return { i: +i, k, it, t: 0, move: true }; });

  const paintAt = (m, i) => wellPaint(m, W.around(i), W.clear);

  // ── what moves ──
  const small = (m) => own(G.mesh(paint(m, EVEN)), { on: false }); const wet = G.prints(300, 'bare'); const shine = G.prints(40, 'stwet'); shine.decal = shine.cast = false; for (let i = 0; i < 40; i++) shine.add(0, -99, 0, 0, 0.1, 0.1); /* light.js looks at how many there are only once, so they're all there from the start */ items.push(wet, shine); const ball = small((() => { const m = make(); mandarin(m, put(0, 0, 0, 0, 0, 0, 1.3)); return m; })()); const net = small(sack(G)); const rope = small((() => { const m = make(); m.tube('rope', 0, 0.5, 0, 0.007, 1, { sh: 1.6, seg: 5, cap: false }); return m; })());
  const them = { x: 0, y: Yl(END - 1), z: -ZL + 0.2, it: person(G, { w: 0.5, h: 1.62, on: false }) }; const theirs = why === 'carton' ? small((() => { const m = make(); milkCarton(m, put(0, 0, 0)); return m; })()) : own(standing(G, 0.05), { on: false }); const TOP = R.y[HALL] + 3 - 0.38; const MID = -(D1 + FAR) / 2;
  // now: and whatever else was going to be said is too late for that.
  const say = (k, again) => A.tell(TELLS[k], again); const now = (k) => { A.drop(); say(k); }; const whisper = (k) => A.whisper(SAYS[k]); const res = { still: false, tried: 0 }; const seen = {};
  // Has she been looking right at that for long enough?
  const look = (k, dt, x, y, z, far, secs, f, wide = 0.34) => { if (seen[k] === true) return; const d = dist(cam, x, z); const on = d < far && Math.abs(y - cam.y) < far && Math.abs(bearing(cam, x, z)) < wide && Math.abs(Math.atan2(y - cam.y, d) - cam.pitch) < wide; seen[k] = on ? (seen[k] || 0) + dt : 0; if (seen[k] > secs) { seen[k] = true; f(); } };

  // ── their feet ──
  // echo: hers come back up the well, and at first that's all it is · above: they're later than hers, and there's one more · pass: past her · none
  const T = { mode: 'echo', p: me.p - 1, side: 0, foot: 0, next: [], shake: 0, step: 0, since: 0, prints: false, kind: 0 }; let stood = 0; const heard = (p) => { const c = P.at(p); return { c, far: Math.hypot(c.x - cam.x, c.z - cam.z, (Y0 + c.y - (cam.y - 1.5)) * 1.3) }; };
  const tread = (dp, k = 1, name = null) => {
    T.p += dp; T.foot ^= 1; const { c, far } = heard(T.p); const act = c.on ? R.act[c.i] : actOf(R, c.i); const v = k * (soft ? 0.6 : 0.85) * clamp(1.25 / (1 + far * 0.16), 0.06, 1); if (T.mode !== 'echo') T.shake = 1;
    snd.play(name || (act === 1 ? 'stairswood' : 'stairsfoot'), { v, pan: panOf(bearing(cam, c.x, c.z)) * clamp(1.4 - far * 0.08, 0.3, 1), rate: 0.94 + Math.random() * 0.08, far: far > 2.5 ? clamp(6200 - far * 420, 1100, 6200) : false }); if (T.prints) for (let q = dp; q !== 0; q -= Math.sign(dp)) print(T.p - q + Math.sign(dp));
  };
  let later = []; // the ones that were left in the dark. They're bright there, and they're dark on the floor again when there's light
  const print = (p) => { const e = Math.round(p) % 2 ? 1 : -1; const c = P.at(p + 0.02, T.side); const yaw = c.yaw + (T.dir < 0 ? Math.PI : 0); const [s, k] = [Math.sin(yaw), Math.cos(yaw)]; const f = c.on ? 0.14 * T.dir : 0; const at = [c.x + k * e * 0.08 + s * f, Y0 + c.y + 0.014, c.z + s * e * 0.08 - k * f, yaw, 0.105, 0.24, e < 0]; if (T.kind === 3 && later) { later.push(at); shine.add(...at, 1); } else wet.add(...at, 1.5); };
  const beat = () => { const dp = me.p - (me.at ?? me.p); me.at = me.p; if (Math.abs(dp) < 0.25) return; if (T.mode === 'echo' || T.mode === 'above') { T.owes = T.mode === 'above'; const q = clamp((pos() - 1) / 4, 0, 1); T.next.push({ at: 0.05 + 0.33 * q, dp }); } };
  const together = (dt) => { for (const q of T.next) q.at -= dt; while (T.next.length && T.next[0].at <= 0) { const q = T.next.shift(); tread(q.dp, T.mode === 'echo' ? 0.3 + 0.12 * pos() : 0.95); } if (me.still > 0.45 && T.owes) { T.owes = false; T.next.push({ at: 0.35, dp: 1 }); if (T.since > 2) say('stop'); } };
  const mode = (m, more) => { Object.assign(T, { mode: m, since: 0, prints: false, owes: false, dir: 1 }, more); T.next.length = 0; };

  // ── and past her ──
  // She has to stand still for it, and for as long as she doesn't, they don't either. After a while they've had enough, and then they go past her on their way. dir: 1 down, -1 up.
  // stay: how long they stop next to her.   by: they're past her.   after: how many more steps there are after that.
  const pass = (kind, p, dir, o) => { mode('pass', { kind, p, dir, prints: kind !== 2, step: 0.8, late: false, by: false, hold: 0, stay: 0, held: 0, after: 12, begun: E.t, ...o }); T.side = 0; };
  const passing = (dt) => {
    const d = (me.p - T.p) * T.dir; if (!T.by) { if (!T.late && (E.t - T.begun > (soft ? 30 : 42) || T.end?.())) { T.late = true; T.hold = T.held = 0; T.after = Math.min(T.after, 4); if (d > 7) T.p = me.p - 7 * T.dir; } if (!T.late && me.moved > 0.35) { if (!T.hold && d > 3 && T.since > 4) { A.drop(); say('wait', !T.told); T.told = true; } T.hold = 1.1; } }
    if (T.hold > 0) { if (me.still > 0.2) T.hold -= dt; return; } if (T.held > 0) { T.held -= dt; if (T.held <= 0) T.breath?.(0.5); return; }
    if (d < 9 && !T.side) { const l = Math.abs(cam.x) - P.lane(cur.i); T.side = l > 0 ? -0.3 : 0.3; } T.step -= dt; if (T.step > 0) return;
    if (T.stay && d > 0 && d <= 2 && !T.late) { T.held = T.stay; T.stay = 0; now(T.dir > 0 ? 'next' : 'front'); T.breath = snd.play('breath', { v: soft ? 0.3 : 0.5, pan: T.dir > 0 ? 0.55 : 0, rate: 0.94 }); E.V.body.scare(0.6); return; }
    const near = Math.abs(d) < 9; T.step = T.late ? 0.2 : near ? 0.5 : 0.44; tread(T.dir * (near || T.late ? 1 : 2), near ? 1 : 0.95);
    if (!T.by && (me.p - T.p) * T.dir < 0) { T.by = true; if (!T.late) stood += 1; snd.play('stairscoat', { v: 0.4, pan: T.side > 0 ? 0.5 : -0.5 }); if (!calm) E.V.body.kick({ roll: 0.05, pitch: 0.03 }); T.past?.(); } else if (T.by && --T.after <= 0) { const f = T.done; mode('none'); f?.(); }
  };

  // ── the telephone ──
  const ph = { state: 'wait', bell: 0, t: 0, x: 0, z: -ZL + 0.2, stop: null, feet: 0 }; const hang = () => { ph.state = 'done'; A.drop(); snd.play('handset', { v: 0.8, take: 1 }); ph.line?.stop(0.1); C.walk = true; ph.after = 0; }; const pickUp = () => { ph.state = 'on'; ph.t = 0; ph.feet = 0; ph.stop?.(0.05); C.walk = false; snd.play('handset', { v: 0.9, take: 0 }); ph.line = snd.loop('stairsair', { v: 0.5 }); recall.find('stairs', 'phone'); };
  const phone = (dt, q) => {
    if (ph.state === 'wait' && q > R.phone - 2.05) { ph.state = 'ring'; now('ring'); }
    if (ph.state === 'ring') { ph.bell -= dt; const { far } = heard(P.mid(R.phone)); if (ph.bell <= 0) { ph.bell = 3.4; ph.stop = snd.play('phone', { v: clamp(1.3 / (1 + far * 0.2), 0.12, 0.8), pan: panOf(bearing(cam, ph.x, ph.z)), far: far > 4 ? 2400 : false }); } if (far < 3.5) whisper('ring'); if (q > R.phone + 0.5) { ph.state = 'done'; ph.stop?.(0.3); ph.after = 0; } }
    if (ph.state === 'on') { ph.t += dt; const n = Math.floor((ph.t - 0.9) / 0.52); if (n >= 0 && n < 9 && n >= ph.feet) { ph.feet = n + 1; snd.play('stairsfoot', { v: 0.42, far: 1500, rate: 0.96 }); } if (ph.t > 1.6) say('line'); if (ph.t > 6.6) say('held'); if (ph.t > 8) whisper('call'); }
    if (ph.state === 'done' && ph.after != null && (ph.after += dt) > 0.7) { ph.after = null; now('come'); whisper('hint'); pass(1, me.p - 24, 1, { end: () => pos() > LAMP - 1.3, past: () => now('by'), after: 28 }); }
  };

  // ── somebody else's shopping ──
  // The bag's put down behind her, a mandarin comes down past her, the light's on a timer, and then they come down for it.
  const fruit = { t: null, p: 0, v: 0, tick: null }; const fruits = (dt, q) => {
    if (fruit.t == null) { if (q > 13.12 && T.mode === 'none') { fruit.t = 0; fruit.at = base(14) + 1.2; fruit.p = me.p - 7; const b = P.at(fruit.p); snd.play('stairsbag', { v: 0.8, take: 0, pan: panOf(bearing(cam, b.x, b.z)) }); snd.play('stairsrustle', { v: 0.5, at: 0.7 }); now('bag'); } return; }
    fruit.t += dt; const t = fruit.t; if (fruit.gone || t < 1.2) return;
    if (!ball.on) { ball.on = true; fruit.tick = snd.loop('tick', { v: 0.32 }); } if (fruit.p < fruit.at) { const was = Math.floor(fruit.p); fruit.p = Math.min(fruit.at, fruit.p + dt * 6.4); if (Math.floor(fruit.p) !== was) { const c = P.at(fruit.p); snd.play('stairsball', { v: clamp(1.1 / (1 + dist(cam, c.x, c.z) * 0.35), 0.15, 0.7), pan: panOf(bearing(cam, c.x, c.z)) }); } fruit.rest = 0; } else { if (!fruit.rest) whisper('drop'); fruit.rest += dt; }
    const f = fruit.p - Math.floor(fruit.p); const c = P.at(fruit.p, 0.3); const roll = c.on ? 0 : ease((fruit.p - base(14)) / 1.2); const h = c.on ? 0.17 * 4 * f * (1 - f) : 0; ball.m = mat4.at(c.x + roll * 0.28, Y0 + c.y + 0.027 + h, c.z + 0.04, 0, fruit.p < fruit.at ? t * 11 : 0.6);
    if (fruit.rest > 1.7 && !fruit.dark) { fruit.dark = true; fruit.tick?.stop(0.05); snd.play('wallswitch', { v: 0.7 }); for (let i = LAMP + 2; i <= UP; i++) off[i] = DARK; now('off'); whisper('dark'); pass(2, me.p - 15, 1, { stay: soft ? 2.4 : 3.8, step: 2, after: 7, end: () => pos() > UP + 0.05, past: () => {}, done: () => { snd.play('wallswitch', { v: 0.7 }); for (const i in off) delete off[i]; ball.on = false; fruit.gone = true; now('on'); whisper('took'); } }); }
  }; const base = P.start;

  // ── along with her ──
  // A hand, right around the corner (hand), and then somebody who hums along with a radio, and comes closer while she's standing still (hum).
  const H = { t: 0, n: 0, d: 0, stop: null }; const hand = (dt, q) => { if (q < 11 || q > 13.05 || T.mode !== 'none') return; H.t -= dt; if (H.t > 0 || H.n > 3 || (cur.on && me.still < 0.5)) return; H.t = 4.6; H.n += 1; const b = P.at(me.p - 5); const o = { v: 0.42 + 0.09 * H.n, pan: panOf(bearing(cam, b.x, b.z)), far: 2600 }; if (R.said.hand === 'breath') { const s = snd.play('breath', { ...o, v: o.v * 1.3 }); setTimeout(() => s?.(0.6), 2600); } else for (let i = 0; i < 3; i++) snd.play('stairstap', { ...o, at: i * 0.42 }); if (H.n === 1) { mode('none', { p: me.p - 5 }); T.side = 0.3; print(me.p - 5); print(me.p - 6); } say(R.said.hand); };
  const hum = (dt, q) => {
    if (inside !== 'after' || H.over) return; const D0 = { x: 0, y: R.y[R.radio] + 1, z: 0 }; const rd = Math.hypot(cam.x, cam.z, (cam.y - Y0 - D0.y) * 1.4); if (!H.radio) { H.radio = snd.loop('radio', { v: 0, far: 1500 }); H.d = 34; }
    H.radio.set({ v: q > R.radio + 4.5 ? 0 : clamp(1.1 / (1 + rd * 0.22), 0, 0.5) }); const on = q > 18 && q < R.radio + 3.2 && q < 25 && !H.done; if (on) { say(R.said.near); if (q > R.radio - 0.5) whisper('hum'); }
    if (on && me.still > 1.2 && !A.busy) say('nearer'); if (on && me.still > 1.2) H.d = Math.max(7, H.d - dt * 3.4); const v = on ? clamp(1.5 / (1 + H.d * 0.1), 0, 0.85) : 0; const c = P.at(me.p - H.d); const pan = panOf(bearing(cam, c.x, c.z));
    if (R.said.near === 'hum') { if (!H.hum) H.hum = snd.loop('humming', { v: 0, far: 3200 }); H.hum.set({ v: v * 0.9, pan }); } else if (on) { H.t -= dt; if (H.t <= 0) { H.k = ((H.k || 0) + 1) % 8; H.t = [0.5, 0.5, 0.25, 0.25, 0.5, 0.5, 0.5, 1][H.k]; snd.play('stairstap', { v, pan, far: 4200 }); T.p = me.p - H.d; T.shake = 0.5; } }
    if (on && H.d <= 7) { H.done = true; say('ends'); } if (q > 26) { H.over = true; H.radio.stop(1); H.hum?.stop(0.3); }
  };

  // ── the bag on the rope ──
  const N = { y: TOP - 0.7, v: 0, state: 'wait', t: 0 }; const FLOOR = R.y[END] + SACK; const bag = (dt, q) => {
    if (N.state === 'wait') { if (q > 21.95) { N.state = 'down'; net.on = rope.on = true; N.loop = snd.loop('stairspulley', { v: 0 }); now('rope'); } else return; }
    const eye = cam.y - Y0 - 0.45; const was = N.y; if (N.state === 'down') { const to = eye - N.y; N.v += (clamp(to * 1.5, -2.6, 0) - N.v) * (1 - Math.exp(-dt * 3)); N.y += N.v * dt; if (Math.abs(to) < 1 && me.moved > 0.5) { N.t -= dt; if (N.t <= 0) { N.t = 3.1; const b = P.at(me.p - 24); snd.play('stairsrail', { v: 0.42, pan: panOf(bearing(cam, b.x, b.z)), far: 3400 }); say('rail'); T.p = me.p - 24; T.shake = 1.4; } } if (q > 25.6) { N.state = 'gone'; now('gone'); } }
    else if (N.state === 'gone') { N.v += (-1.9 - N.v) * (1 - Math.exp(-dt * 1.2)); N.y = Math.max(FLOOR, N.y + N.v * dt); if (N.y <= FLOOR) { N.state = 'there'; N.loop.stop(0.3); snd.play('stairsbag', { v: 0.25, take: 1, far: 900 }); } }
    const v = Math.abs(N.y - was) / Math.max(dt, 1e-3); if (N.state !== 'there') N.loop.set({ v: clamp(v * 0.35, 0, 0.45) * (N.state === 'gone' ? 0.6 : 1), rate: 0.7 + v * 0.25 }); const s = calm ? 0 : 0.035 * Math.sin(E.t * 1.7) * (N.state === 'there' ? 0 : 1);
    net.m = mat4.at(s, Y0 + N.y, MID, N.state === 'there' ? 0.4 : 0.4 + 0.5 * Math.sin(E.t * 0.4)); const l = TOP + 0.1 - N.y; rope.m = new Float32Array([1, 0, 0, 0, -s / l, l, 0, 0, 0, 0, 1, 0, s, Y0 + N.y + 0.04, MID, 1]); net.tint = rope.tint = W.light(clamp(Math.round(pos()), HALL, END), 0, Math.max(N.y, R.y[END] + 0.5), MID, 1.3).map((o) => o * LV(clamp(Math.round(q), HALL, END)));
    look('bag', dt, 0, Y0 + N.y - 0.3, MID, 3.4, 0.9, () => { recall.find('stairs', 'bag'); whisper('bag'); });
  };

  // ── the lamps go out, and somebody comes up ──
  const X3 = { t: null, n: 0 }; const worst = (dt, q) => {
    if (X3.t == null) { if (q > 28.55 && cur.i >= 28) { X3.t = 0; X3.next = END; } else return; } if (X3.over) return; X3.t += dt; const here = Math.round(q);
    if (X3.next != null && X3.t > (X3.n + 1) * 1.15) { const i = X3.next; X3.n += 1; const last = i <= here; off[i] = last ? (soft ? 0.7 : 0.5) : DARK * 0.8; X3.next = last ? null : i - 1; const d = Math.abs(i - q); snd.play('wallswitch', { v: clamp(0.9 / (1 + d * 0.5), 0.2, 0.7), rate: 0.8, far: d > 1.5 ? 2200 : false }); if (X3.n === 1) now('out'); if (last) { for (let j = here - 1; j > here - 5; j--) off[j] = DARK * 0.8; X3.at = X3.t; them.it.on = true; theirs.on = true; } }
    if (X3.at && X3.t > X3.at + 1.6 && !X3.up) { X3.up = true; now('rise'); whisper('dark'); pass(3, base(END) + 2, -1, { stay: soft ? 2.6 : 4, after: 12, step: 1, end: () => pos() > 30.7, past: () => { now('round'); X3.over = true; X3.on = -1.4; } }); T.side = 0; }
  };
  const back2 = (dt) => { if (X3.on == null) return; X3.on += dt; if (X3.on < 0) return; const i = END - Math.floor(X3.on / 0.5); if (off[i] != null) { delete off[i]; snd.play('wallswitch', { v: 0.3, far: 2600 }); } if (i < 24) { X3.on = null; for (const k in off) delete off[k]; } };
  // The last one. She's the one who's let past now.
  const last = (dt, q) => { const L = them; if (L.gone) return; if (!L.it.on) return; const b = Math.abs(bearing(cam, L.x, L.z)); theirs.m = mat4.at(L.x + 0.27, L.y + 0.95, L.z + 0.02, 0.4); if (q >= 30.9 && dist(cam, L.x, L.z) < 1.9) whisper('thanks'); if (q > 31.1 && b > 0.95) { L.gone = true; L.it.on = theirs.on = false; for (const e of [-1, 1]) wet.add(L.x + e * 0.09, L.y + 0.012, L.z, Math.PI, 0.105, 0.24, e < 0, 1.5); } };

  const S = {
    items, walls, ph, shine, them: T, X3, inside: () => true, ports: { in: { x: 0, z: 0.4, ry: Math.PI, w: 0.4, h: 0.4 } }, lights: [], people: [], env: { amb: 0.05, fogK: 0.008, fogC: 0.03, fogS: 0.03, snow: 0, dark: 60 }, ground, even: true, steps: 0, sound: 'stairsbare', A, R, P, W, D, cur, me, doors, lv, get pos() { return pos(); }, get zone() { return inside; },
    more(ms) { const ok = W.build(ms, (it, k, i) => { it.m = low; items.push(it); if (this.t != null) E.add?.(S, items.pop()); pieces.push({ it, k, i }); }); if (ok) { for (const o of D.apart) { const it = G.mesh(paintAt(o.m, o.i), { on: o.k === 'on' }); it.m = low; E.add(S, it); pieces.push({ it, k: 'l', i: o.i, part: o.k }); } for (const o of D.items) { const it = { ...o.it, m: mat4.mul(low, o.m) }; E.add(S, it); pieces.push({ it, k: 'l', i: o.i, loose: W.light(o.i, o.x, o.y, o.z) }); } changed(); } return ok; },
    gone() { for (const o of [ph.line, fruit.tick, H.radio, H.hum, N.loop]) o?.stop(0.4); ph.stop?.(0.1); },
    // Only for looking at it while it's being tested.
    jump(i, on, x, z, z2 = i >= HALL ? (i === HALL && !on ? 'hall' : 'after') : 'before') { cur.i = i; cur.on = on; inside = z2; if (inside !== 'before') doors.in.k = 0; if (inside === 'after') doors.out.k = 0; cam.x = x; cam.z = z; me.x = x; me.z = z; me.p = me.at = P.along(x, z, i, on); mode(i < 2 ? 'echo' : i < R.phone - 2 ? 'above' : 'none', { p: me.p - 22 }); if (i > R.phone) Object.assign(ph, { state: 'done', after: null }); if (i > 14) Object.assign(fruit, { t: 9, gone: true }); if (i > 26) { N.state = 'there'; N.y = FLOOR; net.on = rope.on = true; } changed(); },
    enter() {
      changed(); const B = E.V.body; const f = B.fall; me.fall = (o) => { beat(); f.call(B, o); }; B.fall = function fall(o) { if (!cur.on) me.fall(o); };
      // She leans over the rail when she looks down the gap, or up it.
      const keep = B.keep; B.keep = (eye, c) => { keep?.(eye, c); if (calm) return; eye.x += lean[0]; eye.z += lean[1]; }; whisper(why);
    },
    step(_, dt) {
      const p = P.along(cam.x, cam.z, cur.i, cur.on); me.dp = p - me.p; const went = Math.hypot(cam.x - (me.x ?? cam.x), cam.z - (me.z ?? cam.z)); me.x = cam.x; me.z = cam.z; me.p = p; const moving = went > 0.12 * dt; me.still = moving ? 0 : me.still + dt; me.moved = moving ? me.moved + dt : 0; const q = pos(); T.since += dt; T.shake *= Math.exp(-dt * 4.2); show();
      // ── how she walks ──
      // It gets easier as long as she doesn't stop. Her feet come down on the steps, and on a carpet there's nothing to hear of them.
      me.flow = clamp(me.flow + (moving && C.f > 0 ? dt / 3.2 : -dt * 1.6), 0, 1); C.slow = (cur.on ? 0.82 : 0.9) + 0.24 * ease(me.flow); const rug = (!cur.on && cur.i === R.rug && Math.abs(cam.x) < 1.2) || (cur.on && (cur.i === LAMP + 2 || cur.i === LAMP + 3)) || (cur.i === HALL && !cur.on); S.steps = cur.on ? 0 : rug ? 0.22 : 0.85;
      if (cur.on && moving) { me.far += went; if (me.far > FOOT) { me.far -= FOOT; me.foot ^= 1; const k = (soft ? 0.8 : 1) * (rug ? 0.25 : 1); if (R.act[cur.i] === 1 && !rug) snd.play('stairswood', { v: 0.16 }); snd.play('stairsbare', { v: 0.3 * k * (0.9 + Math.random() * 0.2), pan: me.foot ? 0.1 : -0.1, rate: 0.95 + Math.random() * 0.1 }); me.fall({ foot: me.foot, run: C.run ? 0.5 : 0.12, soft: 0 }); } } else if (!cur.on) me.far = FOOT * 0.7;
      steer(dt); A.step(); goalAt.step(dt);
      // ── whoever else there is ──
      if (T.mode === 'echo' && q > 2.4 && me.moved) { mode('above', { p: me.p - 22 }); } if (T.mode === 'above' && T.since > 3) { say('first'); whisper('first'); } if (T.mode === 'echo' || T.mode === 'above') together(dt); else if (T.mode === 'pass') passing(dt);
      phone(dt, q); hand(dt, q); fruits(dt, q); hum(dt, q); bag(dt, q); worst(dt, q); back2(dt); last(dt, q);
      // ── the lamps ──
      shine.on = !!later && later.length > 0; if (later && X3.on > 0 && lv[Math.round(q)] > 0.85) { for (const a of later) wet.add(...a, 1.5); later = null; } shine.tint = [0.8, 0.8, 0.8]; const bump = (d) => Math.exp(-((d / 3) ** 2)); for (const i in lv) { const dim = T.mode === 'pass' && T.kind === 1 ? 1 - (soft ? 0.3 : 0.6) * bump(T.p - P.mid(+i)) : 1; const to = (off[i] ?? 1) * dim; lv[i] += (to - lv[i]) * (1 - Math.exp(-dt * (off[i] != null ? 16 : 7))); }
      const shake = calm ? 0 : 0.011 * T.shake * Math.sin(E.t * 43); for (const o of pieces) { if (!o.it.on) continue; const v = o.k === 'l' ? LV(o.i) : (LV(o.i) + LV(o.i + 1)) / 2; o.it.tint = o.loose ? o.loose.map((c) => c * v) : [v, v, v]; if (o.k === 'r') { const d = shake * clamp(1.4 - Math.abs(T.p - base(o.i) - 6) / 13, 0, 1); o.it.m = d ? mat4.at(d, Y0, d * 0.5) : low; } }
      S.people = [them]; S.lights = lights.filter((o) => Math.abs(o.l.i - q) < 3.2 && (inside === 'before') === (o.l.i < HALL) && (inside !== 'hall' || o.l.i === HALL || doors.out.k > 0.02)).map((o) => ({ ...o, i: o.l.i0 * LV(o.l.i), pri: 9 - 3 * Math.abs(o.l.i - q) })); ball.tint = [LV(14), LV(14), LV(14)]; theirs.tint = [0.7, 0.7, 0.7];
      for (const w of panes) if (w.it.on) { w.t = (w.t + dt * (w.k === 'rain' ? -5.5 : w.k === 'up' ? 0.3 : -0.34) * (calm ? 0.5 : 1) + TALL * 9) % TALL; w.it.m = mat4.at(0, Yl(w.i) + 0.35 - TALL + w.t, -ZL - 0.24); }
      for (const k in doors) { const d = doors[k]; const was = d.k; move(d, dt); d.it.place(d.k, d.turn); const v = LV(d.j); d.it.tint = d.it.hand.tint = d.tint.map((c) => c * v); if ((was < 0.55) !== (d.k < 0.55)) changed(); }
      // It's a bit louder in there than she'd like, and on one floor there's nothing at all.
      const hush = q > 25.8 && q < 28.6 ? 0.04 : 1; if (hush !== E.d.hush) { E.d.hush = hush; E.d.bed?.set({ v: 0.36 * hush }); E.d.air?.set({ v: 0.4 * hush }); }
      { const G0 = ACTS[actOf(R, cur.i)].G; const [sx, sz] = [Math.sin(cam.yaw), -Math.cos(cam.yaw)]; const k = ease((Math.abs(cam.pitch) - 0.42) / 0.4); const gx = clamp(cam.x, -G0 + 0.25, G0 - 0.25) - cam.x; const gz = clamp(cam.z, -FAR + 0.25, -D1 - 0.25) - cam.z; const l = Math.hypot(gx, gz) || 1; const open = actOf(R, cur.i) !== 1 && cur.i !== HALL && cur.i !== LAMP && cur.i !== END; const to = open && l < 0.95 && (gx * sx + gz * sz) / l > 0.35 ? k * Math.min(1, 0.6 / l) : 0; const e = 1 - Math.exp(-dt * 5); lean = [lean[0] + (gx * to - lean[0]) * e, lean[1] + (gz * to - lean[1]) * e]; }
      remarks(dt, q); aims(q); offers();
      if (done && E.t > done) { done = 0; res.still = stood > 1; E.end(res, 1200); }
    },
  };
  let lean = [0, 0]; let done = 0; me.foot = 0;
  // Holding down one key's enough to get to the bottom. On the landings her head goes around by itself, as long as she's walking and she isn't looking at something else.
  const G1 = { yaw: null, wait: 0, v: 0 }; function steer(dt) {
    if (G1.yaw != null && Math.abs(wrap(cam.yaw - G1.yaw)) > 0.0015) G1.wait = 0.8; G1.wait -= dt; G1.yaw = cam.yaw; if (calm || C.f <= 0 || C.s || C.turn || G1.wait > 0 || inside === 'hall' || (me.fwd = C.f > 0 ? (me.fwd || 0) + dt : 0) < 0.15 || (!cur.on && (cur.i % 2 ? cur.i === R.phone && ph.state === 'ring' && near(ph.x, ph.z, 2, 0.8) : near(0, 0.1, 1.5, 0.8))) || (cur.i === LAMP && !cur.on) || cur.i === END || (cur.i === UP && cur.on)) { G1.v = 0; return; }
    const wide = actOf(R, cur.i) !== 1; const to = P.at(me.p + (cur.on ? 1.6 : 2.4), wide ? -0.24 : 0); const a = bearing(cam, to.x, to.z) - (wide && cur.on ? 0.26 : 0); /* a bit to the left, and that's where the gap is */ if (Math.abs(a) > 2.2) { G1.v = 0; return; } G1.v += (clamp(a * 3.4, -2.7, 2.7) - G1.v) * (1 - Math.exp(-dt * 7)); cam.yaw = wrap(cam.yaw + G1.v * dt); G1.yaw = cam.yaw; if (cur.on && Math.abs(cam.pitch + 0.2) > 0.05 && C.f) cam.pitch += (-0.2 - cam.pitch) * (1 - Math.exp(-dt * 0.7));
  }
  function remarks(dt, q) {
    const { i, on } = cur; if (!on && i > 2 && i < LAMP && i % 2 === 0) { if (R.num[i] === R.num[i - 2]) whisper('again'); else if (R.num[i] > 4) whisper('wrong'); } if (i === LAMP && !on) whisper('lamp'); if (q > LAMP + 0.4 && q < LAMP + 3) whisper('paper'); if (i === UP && !on) whisper('up'); if (inside === 'hall') whisper('hall'); if (inside === 'after' && q > HALL) whisper('big');
    look('man', dt, 0, Yl(R.man) + 2.24, -0.1, 3.2, 0.7, () => recall.find('stairs', 'man')); if (inside === 'hall') look('shoes', dt, 0.55, Yl(HALL), -ZL + 0.2, 2.2, 0.8, () => whisper('shoes'));
    // The door that she came in by shuts behind her, and then somebody's at the handle.
    const I2 = doors.in; const O2 = doors.out; if (inside === 'hall') { me.hall = (me.hall || 0) + dt; if (!shutIn && dist(cam, 1.465, -FAR - 0.05) > 0.95 && I2.k > 0.9 && Math.abs(bearing(cam, 1.465, -FAR)) > 0.6) { shutIn = true; E.shut(I2, { secs: 0.9, v: 0.45 }); I2.open = false; } if (shutIn && !I2.k && !I2.asked && (me.hall > 7 || dist(cam, -2.275, -FAR) < 1.5)) { I2.asked = true; E.ask(I2, 1, panOf(bearing(cam, 1.465, -FAR))); now('handle'); whisper('handle'); } }
    if (inside === 'after' && q > HALL + 0.3 && O2.k > 0.9 && !O2.shutAt) { O2.shutAt = 1; E.shut(O2, { secs: 1, v: 0.4 }); O2.open = false; O2.locked = true; }
  }
  function aims(q) {
    const N1 = (to) => floorsTo(R, cur.on ? cur.i + 1 : cur.i, to); if (T.mode === 'pass' && !T.by && !T.late) goalAt.set(GOALS.stand); else if (q < 2.3 && !doors[2].tried) goalAt.set(GOALS[why]); else if (inside === 'before' && cur.i < LAMP) goalAt.set(GOALS.light(Math.max(1, N1(LAMP)))); else if (inside === 'before') goalAt.set(GOALS.sign(R.sign[Math.min(UP, cur.i - (cur.i % 2))])); else if (inside === 'hall') goalAt.set(GOALS.hall); else goalAt.set(cur.i === END ? GOALS.door : GOALS.light(Math.max(1, N1(END))));
  }
  const near = (x, z, far, wide = 0.9) => dist(cam, x, z) < far && Math.abs(bearing(cam, x, z)) < wide; const open = (d, f) => { d.secs = 1.1; E.unlatch(d, 1, 0.75); f?.(); };
  function offers() {
    if (done) { E.offer(null); return; } const { i, on } = cur; if (ph.state === 'on') { E.offer(ph.t > 1.5 ? 'HANG UP' : null, hang); return; } if (ph.state === 'ring' && i === R.phone && !on && near(ph.x, ph.z, 1.35)) { E.offer('PICK UP THE PHONE', pickUp); return; }
    if (i === UP && on && near(1.465, -FAR, 1.25) && !doors.in.open && T.mode !== 'pass') { E.offer('OPEN THE DOOR', () => open(doors.in)); return; } if (inside === 'hall' && doors.in.asked && near(-2.275, -FAR, 1.2) && !doors.out.open) { E.offer('OPEN THE DOOR', () => { open(doors.out); snd.play('stairswind', { v: 0.5 }); }); return; }
    const d = !on && i % 2 === 0 && doors[i]; if (!d || d.open || d.jig || d.tried || (i === 0 && me.p < base(0) + 3 && !me.been) || !near(0, 0.1, 1.45)) { E.offer(null); return; }
    if (i === END) E.offer('OPEN THE DOOR', () => { done = E.t + 1.7; room.on = true; open(d); goalAt.clear(); }); else E.offer('TRY THE DOOR', () => { d.tried = true; res.tried += 1; if (i === R.man) { back.on = true; open(d); whisper('brick'); snd.play('stairswind', { v: 0.45, at: 0.4 }); recall.find('stairs', 'man'); } else { d.jig = 0.001; snd.play('rattle', { v: 0.7, take: 1 }); say('locked', true); if (i === 2) whisper('kitchen'); } });
  }
  return S;
}

export function stairsWidget(io, spec) {
  return maze(io, spec, {
    label: 'A stairwell.', start: 'well', speed: 1.5, from: { x: 0.2, z: -0.6, yaw: 0.35, pitch: -0.3 }, segs: { well: (E) => stairwell(E, spec) }, glass: null,
    begin(E) {
      drone.set(null, 2); E.d.bed = snd.loop('inside', { v: 0.36 }); E.d.air = snd.loop('stairsair', { v: 0.4 }); snd.ready('stairsbare', 'phone', 'handset', 'rattle', 'handle', 'open', 'breath', 'wallswitch', 'humming', 'radio', 'tick'); E.V.onEnd(() => { E.d.bed?.stop(0.5); E.d.air?.stop(0.5); E.cur?.gone?.(); });
      if (spec.why === 'carton') { const m = mesh(); milkCarton(m, put(0, 0, 0)); paint(m, EVEN); E.carry([E.G.mesh(m)], { at: [0.27, -0.36, -0.6], k: 1, ry: 0.5 }); } else E.carry([standing(E.G, 0.05)], { at: [0.27, -0.35, -0.6], k: 0.8, ry: 0.3 });
    },
  });
}
export { stairsText } from './stairs_text.js';
