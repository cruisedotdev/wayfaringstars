// Under the stands (docs/khan/HORROR11.md, and what goes wrong in it is in HORROR12.md and HORROR13.md): it's a race day at Tokyo Racecourse, she's in her silks, and she can't find the way out to the track.
// It isn't a maze. There's always one way on, it always ends, and it's four to five minutes. The rooms go straight into each other, and what's in
// between them is short and goes around a corner. Nobody says that she's late, and there's nothing on the screen that says it. There are the clocks,
// and there's the crowd, on the other side of all that concrete.
//
//   lateRoute(rand, soft) → { nodes, main, wrong, big, where, glances, tasks, places, long, third, two }
//
//   nodes   [{ id, kind, o, p, s, long, way, next, at, task, odd, set }]. set: it's one of the things that are always there, and nothing else goes wrong in it. p: how many come before it. s: how far she's walked by then, in meters. long: how far it
//           is. at: what its clock says, in minutes since midnight, or null. odd: which of the things that go wrong it's in, or null, and it's never in two of them
//   wrong   the small things, in the order that she gets to them (WRONG)
//   big     the big ones, three to five of them (BIG and FOLD):
//             'hush'     the crowd gets louder, and then all of them stop for ten seconds
//             'later'    a room that she's been in, from the other side, and it's hours later
//             'small'    it gets lower from one door to the next, until she has to duck
//             'behind'   they get louder the closer she gets to a door, and when she opens it it's silent. It's a room with betting slips coming down in it
//             'gone'     the door that she came in by isn't there any more. It's a wall
//             'preview'  a chair's fallen over in a room, and she's seen it already, on one of the screens in another one
//             FOLD       places that don't make sense (fold.js). Two or three of them are in the second half, and if there's one where all of the walls change, it's the last one
//   where   [{ what, big, id, p, ids }], all of them in order. ids: every piece that it takes up. seen: where the screen is, for 'preview'
//   glances [[id, what]], the rooms where something's different when she looks away and back again (GLANCE, glance.js). Most people are going to miss the first ones
//
// It builds. There's nothing at all in the first minute, and then there's a small one. Around the middle there's something in the way that's been built wrong (FACE), and after that the big ones start.
// There's never one of those right after another one.
//
// These are always there, once each, in this order (split.js, archive.js):
//   fork    the way splits. One's dark, and it's about half as long as the other one, which has got all of its lamps on. Both of them come out at the same door. main has the lit
//           one in it, and `dim` is only in nodes
//   hurry   about halfway: a long tunnel, and a door that's sliding shut at the end of it. DON'T RUN (rule.js)
//   photo   where they develop the photos, and behind that there's `files`, with a door that's open. `archive` is what's in there, and it's only in nodes, too
//
// Two of the rooms are round, or they bend (round.js), and so are some of the short bits. There's nothing wrong with those.
//
//   tasks   one or two small things to do, and she can't get them wrong: 'weigh', 'number', 'push'
//   places  how many rooms there are, without the short bits in between
//   third, two   the ids of the ones that she says something in
//
//   lateWidget(io, spec)   spec.route: one of those, or spec.rand: () => number, for testing. It resolves to { broke } when she's been out on the track for a while: how often she ran when she'd been told not to (horror_mech.js rulesBroken)
//   lateText(io)           in words, for when there isn't any WebGL
//
// The pieces are in stands.js, officials.js, under.js, round.js, fold.js, split.js and archive.js, and maze.js puts them together.
import { h, win, clear, btn } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { maze } from './maze.js';
import { mat4 } from './gl.js';
import { tunnel, ramp, stair, dressing, concourse, kitchenway, plant, mouth, blank, make, trail, slips, TW, TH } from './stands.js';
import { weighing, napping, screens, photo, fallen, watched } from './officials.js';
import { seats, pane, crooked, track } from './under.js';
import { oval, spiral, rotunda, vault, bow } from './round.js';
import { shut, longer, tee, toy, slit, nowhere, well, ring, four } from './fold.js';
import { turning, hangs, follows, over } from './glance.js';
import { deal } from './fright.js';
import { loose, HOSTS } from './loose.js';
import { fork, dim, lit, hurry } from './split.js';
import { files, archive, album } from './archive.js';
import { rules, flatRule } from './rule.js';
import { flatWhisper } from './whisper.js';
import { gentle, clamp, ease, bearing, dist, panOf } from './view.js';

const SAYS = { start: 'It’s left out of the changing room, and then it’s up the ramp.', third: 'I’ve done this forty times.', two: 'They’ll have loaded everybody else by now.', weigh: 'I haven’t weighed in.', number: 'That’s my number.' };

// ───────────────────────── which way it goes ─────────────────────────
// How far it is through each of them.
const LONG = { dressing: 9.5, stair: 12.7, kitchenway: 18.4, plant: 15.5, weighing: 14.5, napping: 11.6, screens: 13.2, photo: 12.9, seats: 19, pane: 15, crooked: 8.5, track: 10, spiral: 19.6, rotunda: 16, vault: 11.7, bow: 6.2, shut: 16, longer: 27, tee: 11, toy: 14, slit: 11.8, nowhere: 13, well: 6.8, ring: 23.2, four: 13, fork: 7, lit: 25, hurry: 34, files: 5 };
const DIM = 22; const LOOK = 31; // the dark way, and there and back to that drawer
export const WRONG = ['room', 'stairs', 'boots', 'scale', 'swing', 'tap', 'counter', 'hum', 'needle', 'blanket', 'monitor', 'print', 'lines', 'umbrella', 'feet', 'chair', 'light', 'wet'];
export const BIG = ['hush', 'later', 'small', 'behind', 'gone', 'preview'];
export const FOLD = ['shut', 'longer', 'tee', 'toy', 'nowhere', 'ring', 'four']; const OFTENER = ['shut', 'shut', 'shut', 'longer', 'longer', 'tee', 'tee', 'toy', 'nowhere', 'ring', 'ring', 'four', 'four', 'four'];
export const FACE = ['slit', 'well', 'ceiling']; // it's only been built like that, and the way on's right there
const BENT = ['oval', 'spiral', 'rotunda', 'vault'];
const GLANCE = { oval: ['side', 'lamp', 'follows'], vault: ['lamp', 'follows'], rotunda: ['follows'], tunnel: ['side'], weighing: ['chairs', 'clock'], napping: ['clock'], dressing: ['clock'], photo: ['clock'], kitchenway: ['clock'], screens: ['clock'] };
const OFTEN = ['hush', 'hush', 'later', 'small', 'behind', 'behind', 'gone', 'preview', 'preview']; // some of them are harder to find a place for, so they're asked for more
const IN = { boots: 'dressing', scale: 'dressing', swing: 'kitchenway', tap: 'kitchenway', counter: 'concourse', hum: 'plant', needle: 'weighing', blanket: 'napping', monitor: 'screens', print: 'photo', lines: 'seats', umbrella: 'pane', feet: 'crooked', chair: 'crooked', light: 'tunnel' }; // which room it's in
const AGAIN = ['weighing', 'napping', 'screens']; // the ones that she can come back to
const LOSES = ['dressing', 'kitchenway', 'plant', 'weighing', 'photo']; // the ones that can lose a door, and it's light enough in there to see that it's gone
const PLAIN = ['weighing', 'napping', 'screens', 'photo']; // what's behind that door. There's too much in a changing room already for all of that paper
const ROOMS = ['weighing', 'napping', 'screens', 'seats', 'pane', 'kitchenway', 'plant', 'dressing']; // `photo` is always there
const PM = [14 * 60 + 33, 17 * 60 + 10]; // when it is, at the start, and as late as any of them says
const [FEW, SOME, LATE, APART] = [115, 150, 165, 95]; // in meters. There's nothing before the first of these, and there's nothing big before the second, and she can still tell which way she's going until the third. The last one's how far it is from one fright to the next (fright.js)

// soft: with the gentler horror there are fewer of them.
export function lateRoute(rand = Math.random, soft = false, frights = {}) {
  const maybe = (k) => rand() < k; const some = (l, n) => { const q = []; while (q.length < n) { const k = l[Math.floor(rand() * l.length)]; if (!q.includes(k)) q.push(k); } return q; };
  // How many of the strange ones there are is settled first, because it's harder to find room for more of them, and they'd be left out.
  const many = soft ? 1 : 2; // there's more than there was that's always there now, so it's never three of them
  // Two of them can go off, or one can, and then there's one more that doesn't.
  const go = Object.keys(frights); const duds = go.filter((k) => !frights[k]); for (const k of duds.slice(go.length - duds.length > 1 ? 0 : 1)) { frights = { ...frights }; delete frights[k]; }
  for (let i = 0; i < 300; i++) { const folds = some(OFTENER, i < 220 ? many : many - 1 || 1); const big = some(OFTEN, maybe(0.3) ? 1 : 2); for (let j = 0; j < 60; j++) { const r = once(rand, big, folds, 1, soft, i < 260 ? frights : {}); if (r) return r; } }
  throw new Error('late: no way through');
}
function once(rand, big, folds, faces, soft, frights) {
  const int = (a, b) => a + Math.floor(rand() * (b - a + 1)); const maybe = (k) => rand() < k; const pick = (l) => l[Math.floor(rand() * l.length)]; const mix = (l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; };
  const N = (kind, o = {}, more = {}) => ({ kind, odd: null, o: { ...o, seed: int(1, 900) }, ...more }); const things = mix(['crates', 'cart', 'lockers', 'pipes', 'chairs', 'bikes', 'wet']); let used = 0; const bit = (o = {}) => N('crooked', { what: things[used++ % things.length], ...o }); const is = (k) => big.includes(k);

  // Which rooms there are. The ones that she hasn't been in on every run are left out by turns.
  // Now and then it's the hall where they sell the tickets, and that's as long as three of the others.
  const far = maybe(0.2) ? 'concourse' : null; const again = is('later') ? pick(AGAIN) : null; const seen = is('preview') ? pick(watched.filter((k) => k !== again)) : null; if (seen && again === 'screens') return null;
  const need = [...new Set([again, seen, seen && 'screens'].filter((k) => k && k !== 'photo'))]; const rooms = [...need, ...mix(ROOMS.filter((k) => !need.includes(k)))].slice(0, Math.max(need.length, far ? 1 : is('small') ? 2 : int(3, 4))); if (far) rooms.push(far);

  // Each of these is one or more of them that stay next to each other.
  const bag = rooms.map((k) => [N(k, k === 'concourse' ? { len: int(38, 41) } : {})]);
  // The ones that are always there. tied: nothing gets in between it and the one before it.
  const dark = maybe(0.5) ? 'left' : 'right'; const S = (kind, o, more) => N(kind, o, { set: true, ...more }); const F = S('fork', { dark }); bag.push([F, S('lit', { end: dark }, { tied: true }), S('tunnel', { len: 17, lamp: 'strip', day: false }, { tied: true })], [S('hurry')], [N('photo'), S('files', { room: 'archive' }, { tied: true })]);
  // The ones that aren't straight.
  for (const k of mix(BENT).slice(0, maybe(0.7) ? 1 : 2)) bag.push([N(k, k === 'oval' ? { len: int(21, 26) } : k === 'spiral' ? { up: maybe(0.6) } : k === 'rotunda' ? { gentle: soft } : {})]);
  // The ones that can't be like that. ceiling: it's the same stairs as in nowhere, and the way out's behind them.
  for (const k of folds) bag.push([N(k, { gentle: soft, what: k === 'nowhere' ? 'after' : maybe(0.5) ? 'side' : 'end' }, { odd: k, fold: true })]); for (const k of mix(FACE.filter((q) => q !== 'ceiling' || !folds.includes('nowhere'))).slice(0, faces)) bag.push([N(k === 'ceiling' ? 'nowhere' : k, k === 'ceiling' ? { what: 'by' } : {}, { odd: k, face: true })]);
  // It's her own room again, and somebody's taken her bag.
  if (maybe(0.2)) bag.push([N('dressing', { mine: true, bag: false }, { odd: 'room' })]);
  // She goes down one floor, and it's two of them to get back up.
  if (maybe(0.13)) bag.push([N('stair', { up: false }), bit(), N('stair', { up: true, end: 'on' }), N('stair', { up: true, mouth: 'on' })].map((n) => ({ ...n, odd: 'stairs' }))); else if (maybe(0.6)) bag.push([N('stair', { up: maybe(0.6) })]);
  // Lower, and lower, and then the next one's the height that it ought to be.
  if (is('small')) bag.push([bit({ h: 2.36, dh2: 1.86 }), bit({ h: 1.98, dh: 1.86, dh2: 1.5 }), bit({ h: 1.62, dh: 1.5, dh2: 1.5 }), bit({ dh: 1.5 })].map((n) => ({ ...n, odd: 'small', low: true })));
  if (again) bag.push([N(again, { later: true }, { odd: 'later', again: true })]);
  // What can go off behind her. The shutter's always in a tunnel, and there's one more of those for it. The others are in one of the rooms that's there already, if there's room for them.
  for (const k of mix(Object.keys(frights))) { const l = bag.flat().filter((n) => HOSTS[k].includes(n.kind) && !n.odd && !n.fright && !n.set && n.kind !== seen && !n.o.mine); const n = l.length && maybe(0.8) ? pick(l) : N('tunnel', { len: int(15, 19) }); if (!l.includes(n)) bag.push([n]); n.odd = n.fright = k; n.goes = frights[k]; }
  // And the short bits, with a corner in them.
  const bits = Array.from({ length: int(2, 3) }, (_, i) => (i % 2 ? N('bow', { what: maybe(0.5) ? 'bench' : 'rail' }) : bit())); const short = (n) => n.kind === 'crooked' || n.kind === 'bow';
  const longOf = (n) => (n.kind === 'crooked' ? LONG.crooked : n.face && n.kind === 'nowhere' ? 9.8 : n.o.len ? n.o.len + (n.kind === 'concourse' ? 4 : 0) : LONG[n.kind]);

  // ── what order they're in ──
  const first = [N('dressing', { mine: true, bag: true }), bit({ first: true, turns: 1 }), N('ramp', { up: true, len: int(11, 13) })]; const last = [N('mouth', { len: 20, through: true }), N('track')]; const s0 = first.reduce((s, n) => s + longOf(n), 0);
  // Whether n can be the next one. q: what there is so far, and how many times two where something's wrong can still be next to each other, because a short one goes in between them.
  // after: everything that comes later.
  const add = (q, n, after) => {
    const { l } = q; const i = l.length; const b = l[i - 1]; const at = q.s; if (n.goes) { if (at < FEW + 20 || at - q.loud < APART) return false; q.loud = at; } if (n.fright && at < FEW) return false; if ((n.odd === 'room' || n.odd === 'stairs') && at < FEW) return false; if ((n.again || n.low) && at < SOME) return false; if ((n.fold && at < LATE) || (n.face && at < FEW)) return false;
    if ((n.kind === 'fork' && at < 72) || (n.kind === 'hurry' && at < 160) || (n.kind === 'photo' && at < 236)) return false; if (b?.kind === 'hurry' && n.kind === 'tunnel') return false;
    if (!b) { if (short(n)) return false; } else {
      if (n.kind === b.kind && !(n.low && b.low) && n.o.mouth !== 'on') return false; if (short(n) && short(b) && !(n.low && b.low)) return false; if (n.odd && b.odd && n.odd !== b.odd && q.gaps-- <= 0) return false; if (n.fold) { const l = after(); if (!l.length || (n.kind === 'four' && l.some((o) => o.fold))) return false; } if (b.kind === 'ring' && ['rotunda', 'spiral', 'bow'].includes(n.kind)) return false; if ((n.kind === 'concourse' || n.kind === 'tunnel') && i < 3) return false;
      if (n.again) { const j = l.findIndex((o) => o.kind === n.kind && !o.again); if (j < 0 || j > i - 5) return false; }
    }
    l.push(n); q.s += longOf(n); return true;
  };
  const fits = (l) => { const q = { l: [], s: s0, loud: -1e9, gaps: 0 }; return l.every((n, i) => add(q, n, () => l.slice(i + 1))); };
  // The big ones are in the second half of it, and the screens that she sees one of them on aren't.
  const loud = mix(bag.flat().filter((n) => n.goes));
  const when = ([n]) => (n.set || n.kind === 'photo' ? -1 : n.goes ? 0.35 + 0.6 * (loud.indexOf(n) + rand()) / loud.length : n.fright ? 0.35 + 0.6 * rand() : n.kind === 'four' ? 0.75 + 0.25 * rand() : n.fold ? 0.5 + 0.5 * rand() : n.face ? 0.3 + 0.45 * rand() : n.again || n.low || n.kind === seen ? 0.45 + 0.55 * rand() : seen && n.kind === 'screens' ? 0.15 + 0.4 * rand() : n.odd ? 0.15 + 0.85 * rand() : GLANCE[n.kind] ? 0.25 + 0.75 * rand() : 0.75 * rand());
  let long = [...first, ...last, ...bag.flat(), ...bits].reduce((s, n) => s + longOf(n), 0); const places = bag.flat().filter((n) => !short(n)).length + 3; if (long + LOOK < 318 || long + LOOK > 376 || places < 14 || places > 23) return null;
  // It's always the next one that can be there. Going by nothing but luck, it took a second or two sometimes.
  const line = () => { const left = bag.map((g) => [when(g), g]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); let q = { l: [], s: s0, loud: -1e9, gaps: bits.length };
    while (left.length) { let k = 0; for (; k < left.length; k++) { const to = { ...q, l: [...q.l] }; const after = () => left.filter((_, j) => j !== k).flat(); if (left[k].every((n) => add(to, n, after))) { q = to; break; } } if (k === left.length) return null; left.splice(k, 1); } return q.l; };
  // The short ones go in between the others, and before that, in between two where something's wrong.
  let mid = null; for (let i = 0; i < 12 && !mid; i++) { const l = line(); if (!l) continue; for (const n of mix(bits)) { const at = l.map((_, j) => j).filter((j) => j && !short(l[j]) && !short(l[j - 1]) && !l[j].tied && l[j].o.mouth !== 'on'); const two = at.filter((j) => l[j].odd && l[j - 1].odd); if (at.length) l.splice(pick(two.length ? two : at), 0, n); } if (l.length === bag.flat().length + bits.length && fits(l)) mid = l; } if (!mid) return null;
  const main = [...first, ...mid, ...last]; const like = again && main.find((n) => n.kind === again && !n.again); if (again) { const n = main.find((q) => q.again); n.o.seed = like.o.seed; n.like = like; }
  long = 0; main.forEach((n, i) => { n.p = i; n.id = `${n.kind}${i}`; n.long = longOf(n); n.s = long; long += n.long; });

  // ── where it goes wrong ──
  // where: what's been put where so far. The room that she comes back to is left alone, so that it's the same one the second time.
  let where = []; let todo = []; const room = (n) => n && n.p > 0 && n.p < main.length - 2 && !n.odd && !n.look && !n.set && n !== like; const put = (what, l, on = l[0]) => { for (const n of l) n.odd = what; const w = { what, big: BIG.includes(what) || FOLD.includes(what), id: on.id, p: on.p, ids: l.map((n) => n.id) }; where.push(w); return on; };
  for (const k of ['later', 'small', 'room', 'stairs', ...FOLD, ...FACE]) { const l = main.filter((n) => n.odd === k); if (l.length) put(k, l); } const [there, was] = [where, main.map((n) => n.odd)];
  const run = (n, k) => { const l = main.slice(n.p, n.p + k); return l.length === k && l.every((q) => room(q) && q.o.mouth !== 'on' && q.o.end !== 'on') ? l : null; };
  const HOW = {
    preview() { const s = main.find((n) => n.kind === 'screens' && !n.again); const n = main.find((q) => q.kind === seen && !q.again && !q.o.mine && q.s >= SOME && q.p > s.p + 2); if (!room(s) || !room(n) || s.s < 45) return false; s.odd = 'screen'; put('preview', [n]); where[where.length - 1].seen = s.id; todo.push(() => { n.o.fallen = true; s.o.preview = { kind: seen }; n.on = s; }); return true; },
    behind() { const l = main.filter((n) => PLAIN.includes(n.kind) && main[n.p - 1]?.s >= SOME && run(main[n.p - 1], 2)); if (!l.length) return false; const n = pick(l); put('behind', [main[n.p - 1], n], n); todo.push(() => { n.o.slips = true; main[n.p - 1].near = true; }); return true; },
    gone() { const l = main.filter((n) => n.s >= SOME && LOSES.includes(n.kind) && room(n)); if (!l.length) return false; const n = pick(l); put('gone', [n]); todo.push(() => { n.o.gone = true; }); return true; },
    // It's six and a half seconds of them getting louder, and ten of nothing, so it takes up two or three.
    hush() { const l = main.filter((n) => n.s >= SOME).map((n) => { let k = 1; while (k < 3 && main[n.p + k] && main[n.p + k].s - n.s < 24) k += 1; return run(n, k); }).filter(Boolean); if (!l.length) return false; const q = pick(l); put('hush', q); todo.push(() => { q[0].hush = true; }); return true; },
  };
  const at = new Map(main.map((n) => [n.id, n.p])); const start = (w) => at.get(w.ids[0]); const stop = (w) => at.get(w.ids[w.ids.length - 1]); const count = (a, b) => where.filter((w) => !w.big && start(w) >= a && start(w) < b).length; const from = main.findIndex((n) => n.s >= FEW);
  // The small ones. One of them's before any of the big ones, and the rest are anywhere in between.
  const small = (a, b, only = null) => {
    const l = []; for (const n of main.slice(Math.max(1, a), b)) { if (!room(n)) continue; const to = main[n.p + 1]; const has = (k) => where.some((w) => w.what === k); for (const k of WRONG) if (IN[k] === n.kind && !n.o.mine && !n.o.first && !has(k) && !(IN[k] === 'crooked' && ['feet', 'chair', 'wet'].some(has))) l.push([k, n]);
      if (!has('wet') && !has('feet') && n.kind === 'dressing' && !n.o.mine && n.p + 1 < b && room(to) && WALKED.includes(to.kind)) l.push(['wet', n]); if (!has('wet') && !has('feet') && n.kind === 'kitchenway' && n.p + 1 < b && room(to) && WALKED.includes(to.kind)) l.push(['wet', n]); }
    // One of what there is. There's a crooked one nearly everywhere, so those are only for when there isn't anything else.
    const kinds = [...new Set(l.map((q) => q[0]))].filter((k) => (only ? k === only : k !== 'wet')); if (!kinds.length) return false; const other = kinds.filter((k) => IN[k] !== 'crooked'); const k = pick(other.length ? other : kinds); const n = pick(l.filter((q) => q[0] === k))[1];
    if (k === 'wet') { const to = main[n.p + 1]; put('wet', [n, to]); todo.push(() => { n.o.trail = true; to.steps = true; if (to.o.what === 'wet') to.o.what = 'pipes'; }); } else { put(k, [n]); todo.push(() => { n.o.odd = true; n.o.what = k === 'feet' ? 'wet' : k === 'chair' ? 'chairs' : k; }); } return true;
  };
  const soak = maybe(0.6); const wreck = () => {
    for (const k of ['hush', 'behind', 'preview', 'gone']) if (is(k) && !HOW[k]()) return false; const bigs = where.filter((w) => w.big).sort((a, b) => start(a) - start(b)); if (bigs.some((w, i) => i && start(w) - stop(bigs[i - 1]) < 2)) return false;
    const till = start(bigs[0]); const gaps = [[from, till], ...bigs.map((w, i) => [stop(w) + 1, i + 1 < bigs.length ? start(bigs[i + 1]) : main.length - 2])]; const looks = mix(main.filter((q) => GLANCE[q.kind] && q.s >= FEW && room(q) && !q.o.mine)); if (!looks.length) return false; const bent = looks.filter((n) => BENT.includes(n.kind)); for (const n of [...bent, ...looks.filter((n) => !bent.includes(n)).slice(0, bent.length > 1 ? 0 : maybe(0.6) ? 1 : 2)].slice(0, soft ? 2 : 3)) n.look = true;
    if (soak) mix(gaps).some(([a, b]) => small(a, b, 'wet')); if (!count(from, till) && !main.slice(from, till).some((n) => n.look) && !small(from, till)) return false;
    const all = () => where.length - bigs.length; const want = int(3, 4) - (soft ? 1 : 0); for (const [a, b] of mix([...gaps, ...gaps])) if (all() < want && count(a, b) < 2) small(a, b); return all() > 1;
  };
  let ok = false; for (let i = 0; i < 24 && !ok; i++) { where = [...there]; todo = []; main.forEach((n, j) => { n.odd = was[j]; n.look = false; }); ok = wreck(); } if (!ok) return null; for (const f of todo) f(); where.sort((a, b) => start(a) - start(b));

  // ── how they go together ──
  // There's a door between all of them, except for where the stairs go on, and where it comes out.
  main.forEach((n, i) => { n.way = 'out'; n.o.flip = n.o.first ? true : n.like ? n.like.o.flip : maybe(0.5); if (n.kind === 'stair') { n.o.turn = n.o.mouth === 'on' ? main[i - 1].o.turn : maybe(0.5) ? 1 : -1; n.o.day ??= maybe(0.6); } if (n.o.mouth !== 'on') n.o.mouth = n.kind === 'track' ? 'open' : 'door'; if (n.o.end !== 'on') n.o.end = 'door'; n.o.skin = maybe(0.5) ? 'raw' : 'block'; if (n.kind === 'ramp' || n.kind === 'tunnel') { n.o.lamp = maybe(0.55) ? 'strip' : 'cage'; n.o.day ??= maybe(0.35); } if (n.again) n.way = 'in'; });
  // The two ways come out at the same door, and the archive hasn't got any other way out.
  const to2 = main[F.p + 3]; const [l1, l2, fl] = [main[F.p + 1], main[F.p + 2], main.find((n) => n.kind === 'files')]; F.way = dark === 'left' ? 'right' : 'left'; l1.way = dark; Object.assign(l1.o, { mouth: 'open', end: dark, skin: F.o.skin }); Object.assign(l2.o, { mouth: 'open', lamp: 'strip', skin: F.o.skin }); fl.o.skin = main[fl.p - 1].o.skin;
  const side = [{ ...S('dim', { flip: maybe(0.5), soft }), id: 'dim', p: F.p + 0.5, s: F.s + F.long, long: DIM, way: 'out', side: true, next: { out: to2.again ? [to2.id, 'out'] : to2.id } }, { ...S('archive', { flip: maybe(0.5) }), id: 'archive', p: fl.p + 0.5, s: fl.s + fl.long, long: LOOK, way: 'in', side: true, next: {} }];
  main.forEach((n, i) => { const to = main[i + 1]; n.next = to ? { [n.way]: to.again ? [to.id, 'out'] : to.id } : {}; if (n.on) n.on.o.preview.flip = n.o.flip; delete n.on; }); F.next[dark] = 'dim';

  // ── what there is to do ──
  // It's never in a room where there's something wrong.
  const tasks = []; const free = (n) => !n.task && !n.set && !n.again && !n.odd && !n.look && n.kind !== 'bow' && n.kind !== 'rotunda' && n.p > 2 && n.p < main.length - 3 && n.o.end === 'door'; const w = main.find((n) => n.kind === 'weighing' && !n.again); if (w && !w.odd && maybe(0.8)) { w.task = 'weigh'; w.o.task = true; tasks.push('weigh'); }
  for (const t of mix(['number', 'push'])) { if (tasks.length >= 2 || (tasks.length && maybe(0.45))) continue; const l = main.filter((n) => free(n) && main[n.p + 1].o.mouth === 'door' && !main[n.p + 1].again && (t === 'push' ? n.kind !== 'tunnel' : !['stair', 'crooked', 'tunnel'].includes(n.kind)) && !tasks.some((_, i) => Math.abs(main.filter((q) => q.task)[i].p - n.p) < 4)); if (!l.length) continue; pick(l).task = t; tasks.push(t); } if (!tasks.length) return null;

  // ── what time it is ──
  // Each one's later than the last one, and it's never by as much. One of them's earlier, or two of them are, and there's a stretch with none.
  const quiet = int(3, main.length - 7); const has = main.filter((n, i) => i < main.length - 2 && !n.set && !n.again && !n.low && !n.o.first && n.o.mouth !== 'on' && n.o.end !== 'on' && (i === 0 || (i > 1 && !(i >= quiet && i < quiet + 4) && maybe(0.6)) || (n.look && n.kind !== 'oval' && n.kind !== 'vault'))); if (has.length < 4) return null; for (const n of main) n.at = null;
  ok = false; for (let i = 0; i < 60 && !ok; i++) { const back = new Set(mix(has.map((_, j) => j).slice(2)).slice(0, maybe(0.5) ? 2 : 1)); if ([...back].some((j) => back.has(j + 1))) continue; let t = PM[0] + int(0, 8); let was = 0; has.forEach((n, j) => { if (j) { let d = 0; do d = back.has(j) ? -int(1, 4) : maybe(0.4) ? int(2, 8) : int(6, 25); while (Math.abs(d - was) < 2); was = d; t += d; } n.at = t; }); ok = t <= PM[1] && Math.max(...has.map((n) => n.at)) <= PM[1] && t > PM[0] + 45; }
  if (!ok) return null; for (const n of has) n.o.clock = hm(n.at);
  // The room that she's been in already. The clock in there says that it's the evening. Nothing else down here does.
  const late = main.find((n) => n.again); if (late) { late.o.clock = hm((late.like.at ?? PM[0] + 40) + int(250, 340)); late.like.o.clock ||= hm(PM[0] + int(20, 60)); }

  // ── what's different when she looks away ──
  // What's on wheels is only in one of them, and it isn't one of the first ones. The chairs need her to be on the scale.
  const glances = []; for (const n of main.filter((q) => q.look)) { const l = GLANCE[n.kind].filter((k) => (k === 'follows' ? !soft && n.s >= SOME && !glances.some((g) => g[1] === k) : k === 'chairs' ? n.task === 'weigh' : k === 'clock' ? n.at != null && !n.task && glances.filter((g) => g[1] === k).length < 2 : true)); if (!l.length) continue; const k = pick(l); n.glance = n.o.glance = k; if (k === 'clock') n.o.clock = null; glances.push([n.id, k]); }

  // What she says, she says where the way splits, and when that door's shut (split.js).
  const two = main.find((n) => n.kind === 'hurry'); for (const n of side) n.at = null;
  return { nodes: [...main, ...side], main, frights: main.filter((n) => n.fright).map((n) => [n.id, n.fright, n.goes]), wrong: where.filter((q) => !q.big).map((q) => q.what), big: where.filter((q) => q.big).map((q) => q.what), where, glances, tasks, places, far, long, all: long + LOOK, third: F.id, two: two.id };
}
const WALKED = ['tunnel', 'concourse', 'weighing', 'photo', 'dressing', 'crooked', 'pane', 'kitchenway', 'oval', 'spiral']; // where wet feet can go on to, and it's light enough in there to see them
const hm = (t) => [Math.floor(t / 60) % 12 || 12, t % 60];

// ───────────────────────── walking it ─────────────────────────
const KIND = { tunnel, ramp, stair, dressing, concourse, kitchenway, plant, mouth, weighing, napping, screens, photo, seats, pane, crooked, track, oval, spiral, rotunda, vault, bow, shut, longer, tee, toy, slit, nowhere, well, ring, four, fork, dim, lit, hurry, files, archive };
const both = (a, b) => function twice(...x) { a?.apply(this, x); return b?.apply(this, x); };
const more = (s, o) => { for (const k of ['enter', 'leave', 'step', 'live', 'fresh']) if (o[k]) o[k] = s[k] ? both(s[k], o[k]) : o[k]; return Object.assign(s, o); };

const SEEN = { dim: -9.4, lit: -14, photo: -5.6 }; // how far in she has to be before there's a photo of it (archive.js)
export function lateWidget(io, spec = {}) {
  const plan = spec.route || lateRoute(spec.rand, gentle(), spec.frights || deal('race', spec.rand)); const { nodes, main } = plan; const by = Object.fromEntries(nodes.map((n) => [n.id, n])); const times = main.filter((n) => n.at != null); const said = new Set(); const say = (E, k) => { if (!said.has(k)) { said.add(k); E.W.say(SAYS[k]); } };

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
    weigh: () => ({ step(E) { if (this.ports.out.door?.jig) say(E, 'weigh'); if (Math.abs(E.cam.z + 6.5) < 3) E.album.want('scale'); } }),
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
  // ── what goes wrong in just one of them (lateRoute) ──
  const middle = (l, far) => { const o = [l[0]]; let left = far; for (let i = 1; i < l.length && left > 0; i++) { const [a, b] = [l[i - 1], l[i]]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const k = Math.min(1, left / d); o.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); left -= d; } return o; };
  const odd = {
    // behind: the closer she is to the door, the closer they are, until they've got to be right on the other side of it.
    near(n, s) { const p = s.ports.out; const was = s.loud ?? 0.4; const far = Math.min(7, n.long * 0.62); const k = (E) => clamp(1 - (dist(E.cam, p.x, p.z) - 0.7) / far, 0, 1) ** 1.6; s.loud = (E) => { const a = typeof was === 'function' ? was(E) : was; return a + (1.7 - a) * k(E); }; const { open } = s; s.open = (E) => Math.max(open?.call(s, E) || 0, 0.75 * k(E));
      return { step(E) { A.next = Math.max(A.next, E.t + 16); A.call = Math.max(A.call, E.t + 12); if (A.hush < 1e8) A.hush = Math.min(A.hush, E.t); if (p.door?.open && !A.mute) { A.mute = [n.id, main[n.p + 1].id]; A.swell?.(0.05); A.horn?.(0.05); } } }; },
    slips: (n, s) => slips(s.G, s, n.o.seed, { w: { weighing: 3.1, napping: 2.6, screens: 2.9, photo: 1.4 }[n.kind] }),
    // gone: she's a few steps in, and the door's behind her, and it's shut.
    gone: (n, s) => ({ fresh() { this.lost = false; }, step(E) { const p = this.ports.in; if (this.lost || this.t < 1.6 || p.door?.open || p.door?.k > 0 || dist(E.cam, p.x, p.z) < 3 || !E.unseen('in', 3)) return; this.lost = true; this.lose(E); snd.play('shut', { v: 0.4, rate: 0.94, pan: panOf(bearing(E.cam, p.x, p.z)) }); } }),
    // wet: they come in through the door, and they stop in the middle of the floor.
    steps(n, s) { const m = make(); trail(m, middle([[0, -0.06], ...s.way({ cam: { x: 0, z: 0 } })], 3.6), { y: (x, z) => s.ground?.(x, z) || 0, stop: true }); s.items.push(s.G.mesh(m, { decal: true })); return null; },
  };
  const wrongs = (n, s) => { if (n.o.fallen) fallen(s.G, s, n.kind, n.o.flip); for (const k of ['near', 'slips', 'gone', 'steps']) if (n[k] || n.o[k]) { const q = odd[k](n, s); if (q) more(s, q); } if (n.fright) { const q = loose[n.fright](s.G, s, n); if (q) more(s, q); } };
  // What's different when she looks at it again (glance.js), and where else there's room for a clock.
  const ELSE = { weighing: [-3.5, 2.15, -7.1], napping: [-2.95, 1.95, -8.7], dressing: [2.9, 2.34, -7.7], photo: [TW, 2.2, -9.35], kitchenway: [-1.4, 2.26, -16.1], screens: [-3.2, 2.15, -7.3] }; const glanced = (n, s) => { if (n.glance === 'clock') { const [x, y, z] = ELSE[n.kind]; const f = n.o.flip ? -1 : 1; const e = Math.sign(x) * f; hangs(s.G, s, n.kind === 'screens' ? [f * 2.55, 2.3, -9.488, 0] : over(s.ports.out), [e * (Math.abs(x) - 0.012), y, z, -e * Math.PI / 2], hm(n.at)); } if (n.glance === 'follows') follows(s.G, s, s.stands); if (s.turns) more(s, turning(s)); };
  // She's through it, and it's quiet. The light takes a while to go out of her eyes, and the tunnel's dark behind her.
  const out = (E) => { E.seal(E.cur, 'in'); E.cur.hole.on = true; A.loud = A.wide = 0; A.hush = 1e9; for (const l of [A.crowd, A.open, A.room]) l?.set({ v: 0.0001 }); A.swell?.(0.05); A.horn?.(0.05); };
  // She's come into the one where all of them stop.
  const came = (E, n) => { if (n.hush) { A.stop = E.t; A.up = 0; } };
  const segs = { blank: (E) => blank(E.G) };
  main.find((n) => n.kind === 'hurry').o.said = (E) => say(E, 'two');
  for (const n of nodes) segs[n.id] = (E) => { const s = KIND[n.kind](E.G, n.o, E); s.G = E.G; s.next = { ...s.next, ...n.next }; if (!n.p) s.ports.in.door = { k: 0, open: false, locked: true }; if (n.way === 'in' && !n.side) s.ports.in.door = { k: 0, open: false }; if (n.kind === 'track') { s.done = (E2) => E2.end({ broke: E2.rule?.broke || 0 }, 1600); const q = make(); q.quad('black', [TW + 0.1, -0.05, 0.3], [-TW - 0.1, -0.05, 0.3], [-TW - 0.1, TH + 0.1, 0.3], [TW + 0.1, TH + 0.1, 0.3]); s.hole = E.G.mesh(q, { on: false, flat: true }); s.items.push(s.hole); } wrongs(n, s); glanced(n, s); const job = jobs[n.task]?.(n, s); if (job) more(s, job); return more(s, { ...keep(n), enter(_, from) { if (from === 'in') came(E, n); if (!n.p) say(E, 'start'); else if (n.kind === 'track') out(E); if (from === 'in' && n.id === plan.third) say(E, 'third'); } }); };

  // What it sounds like. All of it's a long way up, on the other side of the concrete, and it's never on her left or on her right.
  const A = { crowd: null, open: null, room: null, k: 0, loud: 0.3, wide: 0, next: 15 + Math.random() * 12, at: -99, call: 7 + Math.random() * 6, hush: 0, stop: 1e9, mute: null };
  return maze(io, { fallback: lateText, ...spec }, {
    label: 'Under the stands.', start: spec.start || nodes[0].id, stub: 'blank', speed: 1.95, segs, all: [...nodes.slice(1).map((n) => n.id), 'blank', 'blank'],
    begin(E) {
      E.route = plan; E.rule = rules(E); E.album = album(E); drone.set(null, 2); snd.ready('shutfall', 'tile', 'floor', 'puddle', 'handle', 'open', 'shut', 'clunk', 'crowd', 'fanfare', 'swell', 'empty', 'hum', 'tap', 'fridge', 'vend', 'lean', 'thump', 'cart', 'curtain', 'breath', 'book');
      A.crowd = snd.loop('crowd', { v: 0.0001, far: 700 }); A.open = snd.loop('crowd', { v: 0.0001 }); A.room = snd.loop('empty', { v: 0.3 }); E.sounds = A; E.V.onEnd(() => { for (const l of [A.crowd, A.open, A.room]) l?.stop(1.4); A.swell?.(1.2); A.horn?.(1.2); });
    },
    step(E, dt) {
      const n = by[E.cur.id]; if (E.white) { E.white.v = (E.white.v ?? 1.15) - dt / 2; E.white.style.opacity = String(ease(E.white.v)); if (E.white.v <= 0) { E.white.remove(); E.white = null; } } // her eyes get used to it
      if (E.over) return; E.rule.step(dt); const at = SEEN[n?.kind]; if (at && E.cam.z < at) E.album.want(n.kind === 'lit' ? 'dim' : n.kind); E.album.step(dt, n); const l = E.cur.loud ?? 0.4; const to = typeof l === 'function' ? l(E) : l; A.loud += (to - A.loud) * (1 - Math.exp(-dt * 1.1)); A.wide += ((E.cur.open?.(E) || 0) - A.wide) * (1 - Math.exp(-dt * 2)); const end = n?.kind === 'mouth';
      // They're not behind that door. When she's out of the room that they weren't in, they're up there again, and they're a long way off.
      if (A.mute) A.next = Math.max(A.next, E.t + 9); if (A.mute && !A.mute.includes(E.cur.id)) { A.mute = null; A.loud = 0.08; A.wide = 0; A.at = -99; A.next = E.t + 22 + Math.random() * 12; A.call = Math.max(A.call, E.t + 9); }
      // Every so often it gets louder, as if one of them's started without her, and then it dies away.
      if (E.t > A.next) { A.at = E.t; A.next = E.t + 36 + Math.random() * 34; if (!end) A.swell = snd.play('swell', { v: 0.32 * clamp(A.loud * 1.6, 0.35, 1.1), far: 520 }); } const u = E.t - A.at; A.k = u < 9 ? ease(u / 9) : 1 - ease((u - 9) / 15);
      // Once, when she comes into the one that it's in (hush), they get as loud as they get, and then all of them stop. It's ten seconds, and then they go on from where they were.
      if (E.t > A.stop && !end && n?.kind !== 'track') { if (!A.up) { A.up = 1; A.at = E.t; A.next = E.t + 60; A.swell = snd.play('swell', { v: 0.42, far: 560 }); } else if (E.t - A.at > 6.5) { A.stop = 1e9; A.hush = E.t + 10; A.swell?.(0.04); A.horn?.(0.04); } }
      const off = E.t < A.hush || !!A.mute; if (off && !A.mute && A.hush < 1e8) A.at = Math.max(A.at, E.t - 9); A.crowd.set({ v: off ? 0.0001 : 0.62 * A.loud * (1 + 1.1 * A.k) }); A.open.set({ v: off ? 0.0001 : 1.15 * A.wide });
      // And there's the call for the runners.
      if (E.t > A.call && !end && !off && u > 13 && A.next - E.t > 9) { A.call = E.t + 58 + Math.random() * 44; A.horn = snd.play('fanfare', { v: 0.2 + 0.14 * A.loud, far: 640 }); }
    },
  });
}

// ───────────────────────── in words ─────────────────────────
const T = {
  start: { say: 'You’ve got your silks on. You can hear them all up there, through the ceiling.', go: 'GO OUT TO THE TRACK' },
  mid: [
    { say: 'It’s a tunnel with pipes along the ceiling. It ends in a door.', go: 'OPEN IT', on: 'handle', pic: 'a tunnel with pipes along the ceiling. The door at the end’s halfway open' }, { say: 'It’s stairs. You go up, and there’s a door, and it’s stairs going down.', go: 'GO BACK UP', pic: 'some stairs, from the bottom. The door at the top’s open' }, { say: 'It’s the hall where they sell the tickets. All of the shutters are down, and there’s paper all over the floor.', go: 'HURRY', pic: 'the hall where they sell the tickets. Some of the paper’s in the air' },
    { say: 'It’s the back of a kitchen. Somebody’s left a tap on.', go: 'KEEP GOING', on: 'tap', pic: 'the back of the kitchen, and the tap’s on in it' }, { say: 'It’s a room full of pipes. You have to turn sideways to get through.', go: 'KEEP GOING', pic: 'the room with the pipes in it' }, { say: 'It’s a changing room. It isn’t yours.', go: 'KEEP GOING', on: 'floor', pic: 'a changing room. It’s the one that isn’t yours' }, { say: 'It’s a changing room. It’s yours. Your bag’s on the bench.', go: 'HURRY', on: 'floor' },
    { say: 'They’re playing the call for the runners. It’s a long way off, and it’s above you.', go: 'HURRY', on: 'fanfare' }, { say: 'There’s daylight at the end of this one. When you get to it it’s a wall, and somebody’s painted it white.', go: 'KEEP GOING' },
    { say: 'It’s the room where they weigh you before a race. You get on the scale, and when the needle stops the door’s open.', go: 'KEEP GOING', on: 'handle', pic: 'the scale, and the needle’s at your weight' }, { say: 'It’s the room where you can lie down before your race. All of the blankets are folded except for one.', go: 'KEEP GOING', pic: 'the room with the beds in it' }, { say: 'It’s a room full of televisions. They’re showing the track, the paddock, and a corridor that you’ve just been down.', go: 'KEEP GOING', on: 'hum' },
    { say: 'You’re under the seats. There’s light coming down in between the rows, and there’s dust in it.', go: 'HURRY', pic: 'the light in between the seats, from underneath' }, { say: 'There’s a window in this one, and you can see the stalls through it. All of them are empty, and somebody’s left a coat on the rail.', go: 'HURRY' },
    { say: 'The ceiling’s lower in this one. You have to duck to get through the door.', go: 'KEEP GOING', on: 'handle', pic: 'a low door that’s halfway open' }, { say: 'They all stop cheering, and it’s quiet for about ten seconds. Then they go on from where they were.', go: 'HURRY', hush: true }, { say: 'You’ve been in this one already. Somebody’s swept the floor since then.', go: 'KEEP GOING', again: true },
    { say: 'You can hear all of them right behind this door. You open it, and there’s nobody there. There are betting slips all over the floor.', go: 'KEEP GOING', hush: true, on: 'handle' }, { say: 'You turn around, and the door that you came in by isn’t there. It’s just a wall.', go: 'KEEP GOING' },
    // What can go off behind her (fright.js). It's there first, and then, about half of the time, there's the other page.
    { say: 'There’s a shutter in this tunnel, and it’s stuck halfway down. Its chain’s still swinging. You have to duck to get under it.', go: 'DUCK', on: 'chains', then: { say: 'You’re a few steps past it when it comes all the way down behind you. You can’t go back that way now.', go: 'KEEP GOING', on: 'shutfall' } },
    { say: 'There’s a loudspeaker hanging from the ceiling by its cable, and it’s crackling. It stops when you’re under it.', go: 'KEEP GOING', on: 'crackling', then: { say: 'You’ve just gone past it when it plays one second of the call for the runners, as loud as it can. Your ears are ringing.', soft: 'You’ve just gone past it when it plays one second of the call for the runners.', go: 'HURRY', on: 'blast' } },
    { say: 'Somebody’s piled up folding chairs next to the wall, and there are way too many of them. The one on top’s slipping.', go: 'KEEP GOING', on: 'slipping', then: { say: 'You hear them go over right after you’ve gone past. They’re all over the floor now.', go: 'HURRY', on: 'topple' } },
  ],
  // The ones that don't make sense. There's always one of them, and it's never one of the first few. soft: for the gentler horror, where there's always a way back.
  fold: [
    { say: 'You go around a corner and it’s a wall. You turn around, and that’s a wall now, too. There’s a door next to you, and it wasn’t there when you came in.', soft: 'You go around a corner and it’s a wall. You turn around to go back, and there’s a door that wasn’t there when you came in.', go: 'OPEN IT', on: 'handle' },
    { say: 'This one’s ten steps long, and there’s a wall at the end of it. You go back, and it’s forty steps.', go: 'KEEP GOING' },
  ],
  last: { say: 'It’s the tunnel out to the track. It’s so bright at the end that you can’t see anything.', go: 'GO OUT', loud: true },
  out: { say: 'You’re out on the track. It’s nearly dark, and you can’t hear anything. There’s nobody in the stands.', go: 'GO TO THE GATE', quiet: true },
};
const HOURS = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six']; const PAST = { 5: 'five', 10: 'ten', 15: 'quarter', 20: 'twenty', 25: 'twenty-five', 30: 'half' };
export const inWords = (t) => { const [a, m] = [Math.floor(t / 60) % 12, t % 60]; return m === 0 ? `${HOURS[a]} o’clock` : m <= 30 ? `${PAST[m]} past ${HOURS[a]}` : `${PAST[60 - m]} to ${HOURS[a + 1]}`; };
// The pages, and what the clock says on some of them. It starts at twenty to three, and it's never later than ten past five.
// The three that are always there: where it splits, the rule, and the room behind the one with the photos. ways: there's more than one button, and what comes after it.
const splits = (dark) => { const [a, b] = dark ? ['left', 'right'] : ['right', 'left'];
  const black = { go: `GO ${a.toUpperCase()}`, then: [{ say: 'You can’t see your hands. You stop to listen, and there’s one more step after your last one.', go: 'KEEP GOING', pic: 'black, except for a line of light at the bottom' }, { say: 'You walk into somebody. They breathe out, and then they walk to the door in front of you. You can’t find anybody when you get there.', soft: 'You hear somebody walk to the door in front of you. You can’t find anybody when you get there.', go: 'OPEN IT', on: 'thump' }] };
  const bright = { go: `GO ${b.toUpperCase()}`, then: [{ say: 'It goes straight on for a long time. You can hear the crowd through the wall at first, and then you can’t.', go: 'KEEP GOING', pic: 'a long tunnel with all of its lights on' }, { say: 'There’s a corner, and then it’s another tunnel.', go: 'HURRY' }, { say: 'There’s a door at the end of this one.', go: 'OPEN IT', on: 'handle' }] };
  return { say: `The tunnel splits in two here. On the ${a} all of the lights are out. There’s a bit of light under a door at the far end, and you can hear the crowd from there. On the ${b} the lights are on, and it’s a long way until there’s a corner.`, line: 'third', ways: dark ? [black, bright] : [bright, black] }; };
const HURRY = { say: 'It’s a long tunnel with daylight at the end of it. They’re calling the runners again, and there’s a steel door up there that’s sliding shut.', line: 'two', rule: 'run', on: 'fanfare', pic: 'the steel door, and it’s halfway shut', ways: [
  { go: 'RUN', broke: 1, then: [{ say: 'All of the lights go out, and a lot of people run past you on both sides. You can hear their shoes. When the lights are back on the door’s shut, and there are shoe prints all over the floor that go right up to it.', soft: 'The door shuts before you get there, and you can’t hear the crowd for a while.', told: true, hush: true, go: 'TAKE THE DOOR NEXT TO IT', on: 'shutfall' }] },
  { go: 'WALK', then: [{ say: 'It’s shut by the time you get there. There’s another door next to it.', go: 'OPEN IT', on: 'handle' }] }] };
const PHOTO = [{ say: 'It’s where they develop the photos of the finish. One of them’s hanging up to dry, and it’s too blurry to see who won.', go: 'KEEP GOING' },
  { say: 'There’s an open door in the corridor behind it. It’s a room full of card drawers, and they go up so high that you can’t see where they stop. One of them’s been pulled out.', ways: [{ go: 'LOOK IN THE DRAWER', drawer: true }, { go: 'KEEP GOING', then: [] }] }];
// What's in the drawer is where she's been today (pic), and then the drawer.
const drawer = (been) => { const l = been.length > 3 ? [been[0], been[Math.floor(been.length / 2)], been[been.length - 1]] : been; const first = (i) => (i ? 'The next one’s of ' : 'There are photos in it. The first one’s of ');
  return [...l.map((t, i) => ({ say: `${first(i)}${t.pic}.`, go: 'THE NEXT ONE', on: 'book', still: true })), { say: 'The last one’s of this drawer. It’s been pulled out, and the photo’s from about two steps behind you.', go: 'PUT IT BACK', on: 'book', still: true }]; };
export function latePages(rand = Math.random) {
  const int = (a, b) => a + Math.floor(rand() * (b - a + 1)); const q = [...T.mid]; const mid = []; const fold = [...T.fold]; if (rand() < 0.55) fold.splice(int(0, 1), 1); for (let n = int(6, 8) - fold.length; mid.length < n;) mid.push({ ...q.splice(Math.floor(rand() * q.length), 1)[0] });
  // She can't come back to one before she's been anywhere.
  const b = mid.findIndex((t) => t.again); if (b >= 0 && b < 3) { const e = int(Math.min(3, mid.length - 1), mid.length - 1); [mid[b], mid[e]] = [mid[e], mid[b]]; }
  for (const t of fold) { let e; do e = int(3, mid.length); while (T.fold.includes(mid[e - 1]) || T.fold.includes(mid[e])); mid.splice(e, 0, t); } mid.forEach((t, i) => { if (T.fold.includes(t)) mid[i] = { ...t }; });
  const on = new Set(); const want = int(3, Math.min(5, mid.length - 2)); while (on.size < want) { const i = int(0, mid.length - 1); if (!mid[i].again) on.add(i); } const l = [...on].sort((a, b) => a - b); let t = 14 * 60 + 40; let was = 0; l.forEach((i, j) => { if (j) { const most = Math.floor((17 * 60 + 10 - t) / 5) - (l.length - 1 - j) * 2; let d; do d = int(1, Math.min(10, most)); while (d === was); was = d; t += d * 5; } mid[i].at = t; });
  const N = mid.length; mid.splice(Math.round(N * 0.85), 0, ...PHOTO); mid.splice(Math.round(N * 0.55), 0, HURRY); mid.splice(Math.round(N * 0.28), 0, splits(rand() < 0.5)); let [left, last] = [1, -9]; return [T.start, ...mid.flatMap((p, i) => { if (!p.then || !left || i - last < 3 || rand() < 0.45) return [p]; left -= 1; last = i; return [p, { ...p.then, bang: true }]; }), T.last, T.out];
}
export function lateText(io) {
  return new Promise((resolve) => {
    const pages = latePages(); const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let n = 0; let broke = 0; const been = []; root.append(win('UNDER THE STANDS', [say, acts])); drone.set(null, 2); const crowd = snd.loop('crowd', { v: 0.3, far: 700 }); let was = null;
    const show = () => {
      const t = pages[n]; was?.(0.6); was = null; if (!t) { crowd.stop(1.5); clear(io.stage); resolve({ broke }); return; } if (t.pic) been.push(t); clear(say); clear(acts); if (!t.quiet && !t.still) snd.play('tile', { v: 0.7 }); if (t.on) was = snd.play(t.on, t.on === 'fanfare' ? { v: 0.3, far: 640 } : { v: t.bang && gentle() ? 0.2 : 0.6 }); crowd.set({ v: t.quiet || t.hush ? 0.0001 : t.loud ? 0.95 : 0.22 + Math.random() * 0.2 });
      say.append(h('p', (gentle() && t.soft) || t.say)); if (t.at) say.append(h('p', `The clock says ${inWords(t.at)}.`)); if (t.told) say.append(h('p.k3-ruled', 'YOU WERE TOLD')); if (t.rule) say.append(flatRule(t.rule)); const line = n === 0 ? 'start' : t.line; if (line) say.append(flatWhisper(SAYS[line]));
      for (const w of t.ways || [t]) acts.append(btn(w.go, () => { if (w.broke) broke = 1; if (t.ways) pages.splice(n + 1, 0, ...(w.drawer ? drawer(been) : w.then)); n += 1; show(); }, { cls: 'pixel' }));
    };
    show();
  });
}
