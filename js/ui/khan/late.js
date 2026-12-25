// Under the stands (docs/khan/HORROR11.md): it's a race day at Tokyo Racecourse, she's in her silks, and she can't find the way out to the track.
// It isn't a maze. There's always one way on, it always ends, and it's three to four minutes. The rooms go straight into each other, and what's in
// between them is short and goes around a corner. Nobody says that she's late, and there's nothing on the screen that says it. There are the clocks,
// and there's the crowd, on the other side of all that concrete.
//
//   lateRoute(rand) → { nodes, main, wrong, big, tasks, places, long, third, two }
//
//   nodes   [{ id, kind, o, p, long, way, next, at, task }]. p: how many come before it. long: how far it is, in meters. at: what its clock says, in minutes since midnight, or null
//   wrong   the small things that are wrong with some of the rooms (WRONG)
//   big     what's wrong with all of it, one to three of them: 'hush' (the crowd stops for ten seconds), 'later' (a room that she's been in, from the
//           other side, and it's hours later), and 'small' (it gets lower from one door to the next, until she has to duck)
//   tasks   one or two small things to do, and she can't get them wrong: 'weigh', 'number', 'push'
//   places  how many rooms there are, without the short bits in between
//   third, two   the ids of the ones that she says something in
//
//   lateWidget(io, spec)   spec.route: one of those, or spec.rand: () => number, for testing. It resolves to null when she's been out on the track for a while
//   lateText(io)           in words, for when there isn't any WebGL
//
// The pieces are in stands.js, officials.js and under.js, and maze.js puts them together.
import { h, win, clear, btn } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { maze } from './maze.js';
import { mat4 } from './gl.js';
import { tunnel, ramp, stair, dressing, concourse, kitchenway, plant, mouth, blank, make, TW, TH } from './stands.js';
import { weighing, napping, screens, photo } from './officials.js';
import { seats, pane, crooked, track } from './under.js';
import { flatWhisper } from './whisper.js';
import { clamp, ease, bearing, dist } from './view.js';

const SAYS = { start: 'It’s left out of the changing room, and then it’s up the ramp.', third: 'I’ve done this forty times.', two: 'They’ll have loaded everybody else by now.', weigh: 'I haven’t weighed in.', number: 'That’s my number.' };

// ───────────────────────── which way it goes ─────────────────────────
// How far it is through each of them.
const LONG = { dressing: 9.5, stair: 12.7, kitchenway: 18.4, plant: 15.5, weighing: 14.5, napping: 11.6, screens: 13.2, photo: 12.9, seats: 19, pane: 15, crooked: 8.5, track: 10 };
export const WRONG = ['room', 'stairs', 'boots', 'scale', 'swing', 'tap', 'counter', 'hum', 'needle', 'blanket', 'monitor', 'print', 'lines', 'umbrella', 'feet', 'chair'];
const IN = { boots: 'dressing', scale: 'dressing', swing: 'kitchenway', tap: 'kitchenway', counter: 'concourse', hum: 'plant', needle: 'weighing', blanket: 'napping', monitor: 'screens', print: 'photo', lines: 'seats', umbrella: 'pane', feet: 'crooked', chair: 'crooked' }; // which room it's in
const AGAIN = ['weighing', 'napping', 'screens', 'photo']; // the ones that she can come back to
const ROOMS = ['weighing', 'napping', 'screens', 'photo', 'seats', 'pane', 'kitchenway', 'plant', 'dressing'];
const PM = [14 * 60 + 33, 17 * 60 + 10]; // when it is, at the start, and as late as any of them says

export function lateRoute(rand = Math.random) { for (let i = 0; i < 600; i++) { const r = once(rand); if (r) return r; } throw new Error('late: no way through'); }
function once(rand) {
  const int = (a, b) => a + Math.floor(rand() * (b - a + 1)); const maybe = (k) => rand() < k; const mix = (l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; };
  const N = (kind, o = {}, more = {}) => ({ kind, o: { ...o, seed: int(1, 900) }, ...more }); const things = mix(['crates', 'cart', 'lockers', 'pipes', 'chairs', 'bikes', 'wet']); let used = 0; const bit = (o = {}) => N('crooked', { what: things[used++ % things.length], ...o });

  // What's the matter with all of it, and which rooms there are. The ones that she hasn't been in on every run are left out by turns.
  let big = ['hush', 'later', 'small'].filter(() => maybe(0.55)); if (!big.length) big = [mix(['hush', 'later', 'small'])[0]];
  // Now and then there's one long one, and it stands out, because none of the rest of it's like that.
  const far = maybe(0.42) ? (maybe(0.5) ? 'concourse' : 'tunnel') : null; const rooms = mix(ROOMS).slice(0, far ? int(7, 8) : int(8, 9)); if (far === 'concourse') rooms.push(far); let again = null; if (big.includes('later')) { again = mix(AGAIN).find((k) => rooms.includes(k)); if (!again) return null; }
  const wrong = []; for (const w of mix(WRONG)) { if (wrong.length >= 3 - (big.length > 2 ? 1 : 0)) break; if (IN[w] && IN[w] !== 'crooked' && !rooms.includes(IN[w])) continue; if (wrong.some((v) => IN[v] === IN[w] && IN[w])) continue; if (IN[w] === again) continue; wrong.push(w); } const is = (k) => wrong.includes(k);
  const oddIn = (kind) => { const w = wrong.find((k) => IN[k] === kind); return w ? { odd: true, what: w } : {}; };

  // Each of these is one or more of them that stay next to each other.
  const bag = rooms.map((k) => [N(k, { ...oddIn(k), ...(k === 'concourse' ? { len: int(38, 41) } : {}) })]);
  // It's her own room again, and somebody's taken her bag.
  if (is('room')) bag.push([N('dressing', { mine: true, bag: false })]);
  // She goes down one floor, and it's two of them to get back up.
  if (is('stairs')) bag.push([N('stair', { up: false }), bit(), N('stair', { up: true, end: 'on' }), N('stair', { up: true, mouth: 'on' })]); else bag.push([N('stair', { up: maybe(0.6) })]);
  // Lower, and lower, and then the next one's the height that it ought to be.
  if (big.includes('small')) bag.push([bit({ h: 2.36, dh2: 1.86 }), bit({ h: 1.98, dh: 1.86, dh2: 1.5 }), bit({ h: 1.62, dh: 1.5, dh2: 1.5 }), bit({ dh: 1.5 })].map((n) => ({ ...n, low: true })));
  if (far === 'tunnel') bag.push([N('tunnel', { len: int(26, 33), ...(maybe(0.4) ? { odd: true, what: 'light' } : {}) })]); if (again) bag.push([N(again, { later: true }, { again: true })]);
  // And the short bits, with a corner in them.
  const bits = int(3, 5); for (let i = 0; i < bits; i++) bag.push([bit()]); if (is('feet') || is('chair')) { const n = N('crooked', { odd: true, what: is('feet') ? 'wet' : 'chairs' }); bag.push([n]); }

  // ── what order they're in ──
  const fits = (l) => l.every((n, i) => {
    const b = l[i - 1]; if (!b) return n.kind !== 'crooked' && !n.again; if (n.kind === b.kind && !(n.low && b.low) && n.o.mouth !== 'on') return false; if (n.kind === 'concourse' && i < 3) return false; if (n.o.mine && i < 5) return false; if (n.o.mine && b.kind === 'dressing') return false;
    if (n.kind === 'tunnel' && i < 3) return false; if (n.again && l.findIndex((q) => q.kind === n.kind && !q.again) > i - 5) return false; if (n.again && !l.slice(0, i).some((q) => q.kind === n.kind)) return false; return true;
  });
  let mid = null; for (let i = 0; i < 160 && !mid; i++) { const l = mix(bag).flat(); if (fits(l)) mid = l; } if (!mid) return null;
  const main = [N('dressing', { mine: true, bag: true }), bit({ first: true, turns: 1 }), N('ramp', { up: true, len: int(11, 13) }), ...mid, N('mouth', { len: 20, through: true }), N('track')];
  if (again) { const first = main.find((n) => n.kind === again && !n.again); const n = main.find((q) => q.again); Object.assign(n.o, { seed: first.o.seed, odd: false }); n.like = first; }

  // ── how they go together ──
  // There's a door between all of them, except for where the stairs go on, and where it comes out.
  main.forEach((n, i) => { n.p = i; n.id = `${n.kind}${i}`; n.way = 'out'; n.o.flip = n.o.first ? true : n.like ? n.like.o.flip : maybe(0.5); const to = main[i + 1]; if (n.kind === 'stair') { n.o.turn = n.o.mouth === 'on' ? main[i - 1].o.turn : maybe(0.5) ? 1 : -1; n.o.day = maybe(0.6); } if (n.o.mouth !== 'on') n.o.mouth = n.kind === 'track' ? 'open' : 'door'; if (n.o.end !== 'on') n.o.end = 'door'; n.o.skin = maybe(0.5) ? 'raw' : 'block'; if (n.kind === 'ramp' || n.kind === 'tunnel') { n.o.lamp = maybe(0.55) ? 'strip' : 'cage'; n.o.day = maybe(0.35); } if (n.again) n.way = 'in'; });
  main.forEach((n, i) => { const to = main[i + 1]; n.next = to ? { [n.way]: to.again ? [to.id, 'out'] : to.id } : {}; });
  for (const n of main) n.long = n.kind === 'crooked' ? LONG.crooked : n.o.len ? n.o.len + (n.kind === 'concourse' ? 4 : 0) : LONG[n.kind]; const long = main.reduce((s, n) => s + n.long, 0); const places = main.filter((n) => n.kind !== 'crooked' && n.kind !== 'mouth').length; if (long < 275 || long > 385 || places < 12 || places > 16) return null;

  // ── what there is to do ──
  const tasks = []; const free = (n) => !n.task && !n.again && !n.low && n.p > 2 && n.p < main.length - 3 && n.o.end === 'door'; const w = main.find((n) => n.kind === 'weighing' && !n.again); if (w && maybe(0.75)) { w.task = 'weigh'; w.o.task = true; tasks.push('weigh'); }
  for (const t of mix(['number', 'push'])) { if (tasks.length >= 2 || (tasks.length && maybe(0.45))) continue; const l = main.filter((n) => free(n) && main[n.p + 1].o.mouth === 'door' && !main[n.p + 1].again && (t === 'push' ? n.kind !== 'tunnel' : !['stair', 'crooked', 'tunnel'].includes(n.kind)) && !tasks.some((_, i) => Math.abs(main.filter((q) => q.task)[i].p - n.p) < 4)); if (!l.length) continue; l[Math.floor(rand() * l.length)].task = t; tasks.push(t); } if (!tasks.length) return null;

  // ── what time it is ──
  // Each one's later than the last one, and it's never by as much. One of them's earlier, or two of them are, and there's a stretch with none.
  const quiet = int(3, main.length - 7); const has = main.filter((n, i) => i < main.length - 2 && !n.again && !n.low && !n.o.first && n.o.mouth !== 'on' && n.o.end !== 'on' && (i === 0 || (i > 1 && !(i >= quiet && i < quiet + 4) && maybe(0.6)))); if (has.length < 5) return null; for (const n of main) n.at = null;
  let ok = false; for (let i = 0; i < 60 && !ok; i++) { const back = new Set(mix(has.map((_, j) => j).slice(2)).slice(0, maybe(0.5) ? 2 : 1)); if ([...back].some((j) => back.has(j + 1))) continue; let t = PM[0] + int(0, 8); let was = 0; has.forEach((n, j) => { if (j) { let d = 0; do d = back.has(j) ? -int(1, 4) : maybe(0.4) ? int(2, 8) : int(6, 25); while (Math.abs(d - was) < 2); was = d; t += d; } n.at = t; }); ok = t <= PM[1] && Math.max(...has.map((n) => n.at)) <= PM[1] && t > PM[0] + 45; }
  if (!ok) return null; for (const n of has) n.o.clock = hm(n.at);
  // The room that she's been in already. The clock in there says that it's the evening. Nothing else down here does.
  const late = main.find((n) => n.again); if (late) { late.o.clock = hm((late.like.at ?? PM[0] + 40) + int(250, 340)); late.like.o.clock ||= hm(PM[0] + int(20, 60)); }

  // The ones that are long enough for her to say something in.
  const spot = (k) => { let s = 0; let best = null; for (const n of main) { const off = Math.abs(s - long * k); s += n.long; if (n.long < 11 || n.task || n.again || n.kind === 'mouth' || n.kind === 'track' || n.p < 3) continue; if (!best || off < best[1]) best = [n, off]; } return best?.[0]; }; const [third, two] = [spot(1 / 3), spot(2 / 3)]; if (!third || !two || third === two) return null;
  return { nodes: main, main, wrong, big, tasks, places, far, long, third: third.id, two: two.id };
}
const hm = (t) => [Math.floor(t / 60) % 12 || 12, t % 60];

// ───────────────────────── walking it ─────────────────────────
const KIND = { tunnel, ramp, stair, dressing, concourse, kitchenway, plant, mouth, weighing, napping, screens, photo, seats, pane, crooked, track };
const both = (a, b) => function twice(...x) { a?.apply(this, x); return b?.apply(this, x); };
const more = (s, o) => { for (const k of ['enter', 'leave', 'step', 'live', 'fresh']) if (o[k]) o[k] = s[k] ? both(s[k], o[k]) : o[k]; return Object.assign(s, o); };

export function lateWidget(io, spec = {}) {
  const plan = spec.route || lateRoute(spec.rand); const { nodes, main } = plan; const by = Object.fromEntries(nodes.map((n) => [n.id, n])); const times = main.filter((n) => n.at != null); const said = new Set(); const say = (E, k) => { if (!said.has(k)) { said.add(k); E.W.say(SAYS[k]); } };

  // A clock never moves while she can see it. If she's looked away from one for long enough and she looks at it again, it can be a little later, but
  // never as late as the next one.
  const keep = (n) => ({ fresh() { this.told = n.at; this.saw = 0; this.last = -99; this.again = 0; }, live(E, dt) {
    const c = this.clocks[0]; if (!c || n.at == null) return; const here = E.cur === this; const see = !here || Math.abs(bearing(E.cam, c.x, c.z)) < 1.25; const gap = E.t - this.last;
    if (this.saw > 0.4 && gap > 5 && this.again < 2) { const next = times[times.indexOf(n) + 1]; const most = (next ? next.at : PM[1]) - 1; const t = Math.min(most, this.told + 2 + Math.floor(Math.random() * 7)); this.saw = 0; if (t > this.told) { this.again += 1; this.told = t; c.set(...hm(t)); } }
    if (see) { this.last = E.t; this.saw += dt; }
  } });
  // Something in the way of the door at the end of it, and she can't get it wrong.
  // number: the cloth with her number on it is hanging on the door, and nobody's there who could have hung it up. push: it sticks.
  const jobs = {
    weigh: () => ({ step(E) { if (this.ports.out.door?.jig) say(E, 'weigh'); } }),
    number(n, s) {
      const p = s.ports.out; const m = make(); const y = 1.42; m.box('white', 0, 0, 0, 0.34, 0.36, 0.004, { sh: 1.15 }); m.box('white', 0, 0.183, 0.002, 0.35, 0.012, 0.008, { sh: 1.3 }); for (const [x, w] of [[-0.066, 0.036], [0.05, 0.1]]) m.box('black', x, -0.012, 0.0028, w, 0.19, 0.001, { faces: 's' }); m.box('white', 0.05, -0.012, 0.0034, 0.034, 0.12, 0.0006, { faces: 's', sh: 1.15 }); for (const e of [-1, 1]) m.box('white', e * 0.13, 0.25, 0, 0.006, 0.13, 0.003, { rz: e * 0.5, sh: 1 });
      const it = s.G.mesh(m, { m: mat4.at(p.x + Math.sin(p.ry) * 0.045, (p.y || 0) + y, p.z + Math.cos(p.ry) * 0.045, p.ry, 0, 0.03) }); s.items.push(it);
      return { fresh() { it.on = true; this.has = false; p.door.locked = true; }, step(E, dt) { if (this.has) return; if (dist(E.cam, p.x, p.z) < 1.7 && Math.abs(bearing(E.cam, p.x, p.z)) < 0.9) { say(E, 'number'); E.offer('TAKE YOUR NUMBER', () => { this.has = true; it.on = false; E.offer(null); snd.play('book', { v: 0.35, rate: 1.2 }); p.door.locked = false; }); } else E.offer(null); }, leave(E) { E.offer(null); } };
    },
    push(n, s) {
      const p = s.ports.out; return { fresh() { this.sum = 0; p.door.shy = true; }, step(E, dt) {
        const D = p.door; if (D.open) return; if (dist(E.cam, p.x, p.z) > 1.35 || Math.abs(bearing(E.cam, p.x, p.z)) > 1) { this.sum = 0; D.push = 0; E.offer(null); return; } E.offer('PUSH IT', () => {}); const on = E.holding; if (on && !this.was) snd.play('lean', { v: 0.6 }); this.was = on; this.sum = on ? this.sum + dt : Math.max(0, this.sum - dt * 2); D.push = clamp(this.sum / 1.3, 0, 1);
        if (this.sum > 1.3) { E.offer(null); D.push = 0; E.unlatch(D, 1.6, 0.8, true); E.V.body.kick({ f: 0.2, pitch: -0.12, roll: 0.06 }); }
      }, leave(E) { E.offer(null); } };
    },
  };
  // She's through it, and it's quiet. The light takes a while to go out of her eyes, and the tunnel's dark behind her.
  const out = (E) => { E.seal(E.cur, 'in'); E.cur.hole.on = true; A.loud = A.wide = 0; A.hush = 1e9; for (const l of [A.crowd, A.open, A.room]) l?.set({ v: 0.0001 }); A.swell?.(0.05); A.horn?.(0.05); };
  const segs = { blank: (E) => blank(E.G) };
  for (const n of nodes) segs[n.id] = (E) => { const s = KIND[n.kind](E.G, n.o, E); s.G = E.G; s.next = { ...s.next, ...n.next }; if (!n.p) s.ports.in.door = { k: 0, open: false, locked: true }; if (n.way === 'in') s.ports.in.door = { k: 0, open: false }; if (n.kind === 'track') { s.done = (E2) => E2.end(null, 1600); const q = make(); q.quad('black', [TW + 0.1, -0.05, 0.3], [-TW - 0.1, -0.05, 0.3], [-TW - 0.1, TH + 0.1, 0.3], [TW + 0.1, TH + 0.1, 0.3]); s.hole = E.G.mesh(q, { on: false, flat: true }); s.items.push(s.hole); } const job = jobs[n.task]?.(n, s); if (job) more(s, job); return more(s, { ...keep(n), enter(_, from) { if (!n.p) say(E, 'start'); else if (n.kind === 'track') out(E); if (from === 'in' && n.id === plan.third) say(E, 'third'); else if (from === 'in' && n.id === plan.two) say(E, 'two'); } }); };

  // What it sounds like. All of it's a long way up, on the other side of the concrete, and it's never on her left or on her right.
  const A = { crowd: null, open: null, room: null, k: 0, loud: 0.3, wide: 0, next: 15 + Math.random() * 12, at: -99, call: 7 + Math.random() * 6, hush: 0, stop: plan.big.includes('hush') ? 45 + Math.random() * 75 : 1e9 };
  return maze(io, { fallback: lateText, ...spec }, {
    label: 'Under the stands.', start: spec.start || nodes[0].id, stub: 'blank', speed: 1.95, segs, all: [...nodes.slice(1).map((n) => n.id), 'blank', 'blank'],
    begin(E) {
      E.route = plan; drone.set(null, 2); snd.ready('tile', 'floor', 'handle', 'open', 'shut', 'crowd', 'fanfare', 'swell', 'empty', 'hum', 'tap', 'fridge', 'vend', 'lean', 'thump');
      A.crowd = snd.loop('crowd', { v: 0.0001, far: 700 }); A.open = snd.loop('crowd', { v: 0.0001 }); A.room = snd.loop('empty', { v: 0.3 }); E.sounds = A; E.V.onEnd(() => { for (const l of [A.crowd, A.open, A.room]) l?.stop(1.4); A.swell?.(1.2); A.horn?.(1.2); });
    },
    step(E, dt) {
      const n = by[E.cur.id]; if (E.white) { E.white.v = (E.white.v ?? 1.15) - dt / 2; E.white.style.opacity = String(ease(E.white.v)); if (E.white.v <= 0) { E.white.remove(); E.white = null; } } // her eyes get used to it
      if (E.over) return; const l = E.cur.loud ?? 0.4; const to = typeof l === 'function' ? l(E) : l; A.loud += (to - A.loud) * (1 - Math.exp(-dt * 1.1)); A.wide += ((E.cur.open?.(E) || 0) - A.wide) * (1 - Math.exp(-dt * 2)); const end = n?.kind === 'mouth';
      // Every so often it gets louder, as if one of them's started without her, and then it dies away.
      if (E.t > A.next) { A.at = E.t; A.next = E.t + 36 + Math.random() * 34; if (!end) A.swell = snd.play('swell', { v: 0.32 * clamp(A.loud * 1.6, 0.35, 1.1), far: 520 }); } const u = E.t - A.at; A.k = u < 9 ? ease(u / 9) : 1 - ease((u - 9) / 15);
      // Once, when they're at their loudest, all of them stop. It's ten seconds, and then they go on from where they were.
      if (E.t > A.stop && !end && n?.kind !== 'track') { if (!A.up) { A.up = 1; A.at = E.t; A.next = E.t + 60; A.swell = snd.play('swell', { v: 0.42, far: 560 }); } else if (E.t - A.at > 6.5) { A.stop = 1e9; A.hush = E.t + 10; A.swell?.(0.04); A.horn?.(0.04); } }
      const off = E.t < A.hush; if (off && A.hush < 1e8) A.at = Math.max(A.at, E.t - 9); A.crowd.set({ v: off ? 0.0001 : 0.62 * A.loud * (1 + 1.1 * A.k) }); A.open.set({ v: off ? 0.0001 : 1.15 * A.wide });
      // And there's the call for the runners.
      if (E.t > A.call && !end && !off && u > 13 && A.next - E.t > 9) { A.call = E.t + 58 + Math.random() * 44; A.horn = snd.play('fanfare', { v: 0.2 + 0.14 * A.loud, far: 640 }); }
    },
  });
}

// ───────────────────────── in words ─────────────────────────
const T = {
  start: { say: 'You’ve got your silks on. You can hear them all up there, through the ceiling.', go: 'GO OUT TO THE TRACK' },
  mid: [
    { say: 'It’s a tunnel with pipes along the ceiling. It ends in a door.', go: 'OPEN IT', on: 'handle' }, { say: 'It’s stairs. You go up, and there’s a door, and it’s stairs going down.', go: 'GO BACK UP' }, { say: 'It’s the hall where they sell the tickets. All of the shutters are down, and there’s paper all over the floor.', go: 'HURRY' },
    { say: 'It’s the back of a kitchen. Somebody’s left a tap on.', go: 'KEEP GOING', on: 'tap' }, { say: 'It’s a room full of pipes. You have to turn sideways to get through.', go: 'KEEP GOING' }, { say: 'It’s a changing room. It isn’t yours.', go: 'KEEP GOING', on: 'floor' }, { say: 'It’s a changing room. It’s yours. Your bag’s on the bench.', go: 'HURRY', on: 'floor' },
    { say: 'They’re playing the call for the runners. It’s a long way off, and it’s above you.', go: 'HURRY', on: 'fanfare' }, { say: 'There’s daylight at the end of this one. When you get to it it’s a wall, and somebody’s painted it white.', go: 'KEEP GOING' },
    { say: 'It’s the room where they weigh you before a race. You get on the scale, and when the needle stops the door’s open.', go: 'KEEP GOING', on: 'handle' }, { say: 'It’s the room where you can lie down before your race. All of the blankets are folded except for one.', go: 'KEEP GOING' }, { say: 'It’s a room full of televisions. They’re showing the track, the paddock, and a corridor that you’ve just been down.', go: 'KEEP GOING', on: 'hum' },
    { say: 'It’s where they develop the photos of the finish. One of them’s hanging up to dry, and it’s too blurry to see who won.', go: 'KEEP GOING' }, { say: 'You’re under the seats. There’s light coming down in between the rows, and there’s dust in it.', go: 'HURRY' }, { say: 'There’s a window in this one, and you can see the paddock through it. There’s nobody there.', go: 'HURRY' },
    { say: 'The ceiling’s lower in this one. You have to duck to get through the door.', go: 'KEEP GOING', on: 'handle' }, { say: 'They all stop cheering, and it’s quiet for about ten seconds. Then they go on from where they were.', go: 'HURRY', hush: true }, { say: 'You’ve been in this one already. The lights are off now, and somebody’s swept the floor.', go: 'KEEP GOING', again: true },
  ],
  last: { say: 'It’s the tunnel out to the track. It’s so bright at the end that you can’t see anything.', go: 'GO OUT' },
  out: { say: 'You’re out on the track. It’s nearly dark, and you can’t hear anything. There’s nobody in the stands.', go: 'GO TO THE GATE', quiet: true },
};
const HOURS = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six']; const PAST = { 5: 'five', 10: 'ten', 15: 'quarter', 20: 'twenty', 25: 'twenty-five', 30: 'half' };
export const inWords = (t) => { const [a, m] = [Math.floor(t / 60) % 12, t % 60]; return m === 0 ? `${HOURS[a]} o’clock` : m <= 30 ? `${PAST[m]} past ${HOURS[a]}` : `${PAST[60 - m]} to ${HOURS[a + 1]}`; };
// The pages, and what the clock says on some of them. It starts at twenty to three, and it's never later than ten past five.
export function latePages(rand = Math.random) {
  const int = (a, b) => a + Math.floor(rand() * (b - a + 1)); const q = [...T.mid]; const mid = []; for (let n = int(8, 11); mid.length < n;) mid.push({ ...q.splice(Math.floor(rand() * q.length), 1)[0] });
  // She can't come back to one before she's been anywhere.
  const b = mid.findIndex((t) => t.again); if (b >= 0 && b < 5) { const e = int(5, mid.length - 1); [mid[b], mid[e]] = [mid[e], mid[b]]; }
  const on = new Set(); const want = int(3, Math.min(5, mid.length - 2)); while (on.size < want) { const i = int(0, mid.length - 1); if (!mid[i].again) on.add(i); } const l = [...on].sort((a, b) => a - b); let t = 14 * 60 + 40; let was = 0; l.forEach((i, j) => { if (j) { const most = Math.floor((17 * 60 + 10 - t) / 5) - (l.length - 1 - j) * 2; let d; do d = int(1, Math.min(10, most)); while (d === was); was = d; t += d * 5; } mid[i].at = t; }); return [T.start, ...mid, T.last, T.out];
}
export function lateText(io) {
  return new Promise((resolve) => {
    const pages = latePages(); const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let n = 0; const mid = pages.length - 3; root.append(win('UNDER THE STANDS', [say, acts])); drone.set(null, 2); const crowd = snd.loop('crowd', { v: 0.3, far: 700 }); let was = null;
    const show = () => {
      const t = pages[n]; was?.(0.6); was = null; if (!t) { crowd.stop(1.5); clear(io.stage); resolve(null); return; } clear(say); clear(acts); if (!t.quiet) snd.play('tile', { v: 0.7 }); if (t.on) was = snd.play(t.on, t.on === 'fanfare' ? { v: 0.3, far: 640 } : { v: 0.6 }); crowd.set({ v: t.quiet || t.hush ? 0.0001 : n > mid ? 0.95 : 0.22 + Math.random() * 0.2 });
      say.append(h('p', t.say)); if (t.at) say.append(h('p', `The clock says ${inWords(t.at)}.`)); const line = n === 0 ? 'start' : n === Math.round(mid / 3) ? 'third' : n === Math.round(mid * 2 / 3) ? 'two' : null; if (line) say.append(flatWhisper(SAYS[line]));
      acts.append(btn(t.go, () => { n += 1; show(); }, { cls: 'pixel' }));
    };
    show();
  });
}
