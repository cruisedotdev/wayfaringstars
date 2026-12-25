// Under the stands (docs/khan/HORROR10.md): it's a race day at Tokyo Racecourse, she's in her silks, and she can't find the way out to the track.
// It isn't a maze. There's always one way on, it always ends, and she's never there for more than about four minutes. Nobody says that she's late,
// and there's nothing on the screen that says it. There are the clocks, and there's the crowd, on the other side of all that concrete.
//
//   lateRoute(rand) → { nodes, main, wrong, long, third, two }
//
//   nodes   [{ id, kind, o, p, long, way, next, at }]. p: how many come before it. long: how far it is, in meters. at: what its clock says, in minutes since midnight, or null
//   wrong   the one or two things that are wrong with it this time (WRONG)
//   third, two   the ids of the ones that she says something in
//
//   lateWidget(io, spec)   spec.route: one of those, or spec.rand: () => number, for testing. It resolves to null, and it's white by then
//   lateText(io)           in words, for when there isn't any WebGL
//
// The pieces are in stands.js, and maze.js puts them together.
import { h, win, clear, btn } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { maze } from './maze.js';
import { tunnel, ramp, stair, dressing, concourse, kitchenway, plant, mouth, blank } from './stands.js';
import { flatWhisper } from './whisper.js';
import { clamp, ease, bearing } from './view.js';

const SAYS = { start: 'It’s left out of the changing room, and then it’s up the ramp.', third: 'I’ve done this forty times.', two: 'They’ll have loaded everybody else by now.' };

// ───────────────────────── which way it goes ─────────────────────────
// How far it is through the ones that are always the same size.
const LONG = { dressing: 9.5, stair: 12.7, kitchenway: 18.4, plant: 15.5, mouth: 35.6 };
export const WRONG = ['room', 'stairs', 'light', 'cup', 'boots', 'feet', 'swing', 'tap', 'counter', 'hum', 'scale'];
const SAME = { swing: 'tap', tap: 'swing', boots: 'scale', scale: 'boots' }; // there's only one of that room, so it's one or the other
const OPEN = new Set(['tunnel', 'ramp', 'mouth']); // these can go into each other without a door
const PM = [14 * 60 + 33, 17 * 60 + 10]; // when it is, at the start, and as late as any of them says

export function lateRoute(rand = Math.random) { for (let i = 0; i < 400; i++) { const r = once(rand); if (r) return r; } throw new Error('late: no way through'); }
function once(rand) {
  const int = (a, b) => a + Math.floor(rand() * (b - a + 1)); const one = (l) => l[Math.floor(rand() * l.length)]; const maybe = (k) => rand() < k; const mix = (l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; };
  const wrong = mix(WRONG).filter((k, i, l) => !l.slice(0, i).includes(SAME[k])).slice(0, maybe(0.45) ? 1 : 2); const is = (k) => wrong.includes(k); const N = (kind, o = {}) => ({ kind, o: { ...o, seed: int(1, 900) } }); const odd = (what) => ({ odd: true, what });

  // Each of these is one or more of them that stay next to each other.
  const count = int(12, 18) - 4; const bag = [[N('concourse', { len: int(38, 45), ...(is('counter') ? { odd: true } : {}) })], [N('kitchenway', is('swing') ? odd('swing') : is('tap') ? odd('tap') : {})], [N('dressing', is('boots') ? odd('boots') : is('scale') ? odd('scale') : {})]];
  if (is('hum') || maybe(0.7)) bag.push([N('plant', is('hum') ? { odd: true } : {})]);
  // It's her own room again, and somebody's taken her bag.
  if (is('room')) bag.push([N('dressing', { mine: true, bag: false })]);
  // She goes down one floor, and it's two of them to get back up.
  if (is('stairs')) bag.push([N('stair', { up: false }), N('tunnel', { short: true }), N('stair', { up: true, end: 'on' }), N('stair', { up: true, mouth: 'on' })]); else for (let i = maybe(0.45) ? 2 : 1; i > 0; i--) bag.push([N('stair', { up: maybe(0.6) })]);
  if (maybe(0.5)) bag.push([N('ramp', { up: maybe(0.5), len: int(14, 19) })]); if (is('light')) bag.push([N('tunnel', odd('light'))]); if (is('feet')) bag.push([N('tunnel', odd('feet'))]); if (is('cup')) bag.push([N('tunnel', odd('cup'))], [N('tunnel', odd('cup'))]);
  const size = () => bag.reduce((s, g) => s + g.length, 0); const halls = () => bag.flat().filter((n) => n.kind === 'tunnel').length; while (size() < count || halls() < 3) bag.push([N('tunnel')]); if (size() > 14) return null;

  // ── what order they're in ──
  const fits = (l) => l.every((n, i) => {
    const b = l[i - 1]; if (!b) return n.kind !== 'ramp'; if (n.kind === b.kind && n.kind !== 'tunnel' && n.o.mouth !== 'on') return false; if (n.kind === 'tunnel' && b.kind === 'tunnel' && l[i - 2]?.kind === 'tunnel') return false;
    if (n.kind === 'concourse' && i < 2) return false; if (n.o.mine && i < 4) return false; if (n.o.what === 'cup' && l.slice(Math.max(0, i - 2), i).some((q) => q.o.what === 'cup')) return false; return i < l.length - 1 || n.kind !== 'ramp';
  });
  let mid = null; for (let i = 0; i < 80 && !mid; i++) { const l = mix(bag).flat(); if (fits(l)) mid = l; } if (!mid) return null;
  const main = [N('dressing', { mine: true, bag: true }), N('tunnel', { first: true }), N('ramp', { up: true, len: int(14, 18) }), ...mid, N('mouth', { len: 36 })];

  // ── how they go together ──
  main.forEach((n, i) => {
    n.p = i; n.id = `${n.kind}${i}`; n.way = 'out'; n.o.flip = maybe(0.5); const to = main[i + 1]; if (n.kind === 'stair') n.o.turn = n.o.mouth === 'on' ? main[i - 1].o.turn : maybe(0.5) ? 1 : -1; if (!to || to.o.mouth === 'on') return;
    const open = n.o.first || (OPEN.has(n.kind) && OPEN.has(to.kind) && n.o.what !== 'light' && maybe(0.72)); to.o.mouth = open ? 'open' : 'door'; if (OPEN.has(n.kind)) n.o.end = !open ? 'door' : n.kind === 'ramp' ? 'open' : n.o.first ? 'left' : to.kind !== 'tunnel' && maybe(0.35) ? 'open' : one(['left', 'right']);
    if (n.kind === 'tunnel' && open && n.o.end !== 'open') n.way = n.o.end;
  });
  main.forEach((n, i) => { n.next = main[i + 1] ? { [n.way]: main[i + 1].id } : {}; });
  // Where there isn't a door in between them, they've been painted the same, and they've got the same lamps.
  for (let i = main.length - 1, skin = 'raw', lamp = 'strip'; i >= 0; i--) { const n = main[i]; if (n.kind === 'tunnel' || n.kind === 'ramp') { if (n.o.end === 'door') { skin = maybe(0.5) ? 'raw' : 'block'; lamp = maybe(0.55) ? 'strip' : 'cage'; } Object.assign(n.o, { skin, lamp, day: n.kind === 'ramp' ? maybe(0.45) : n.o.what !== 'cup' && maybe(0.3) }); } else if (n.kind === 'stair') n.o.day = maybe(0.75); }

  // ── how long it is ──
  // Two and a half minutes to four, without stopping. The tunnels are as long as they have to be for that.
  const goal = 288 + rand() * 128; const flat = main.filter((n) => n.kind === 'tunnel'); for (const n of main) if (n.kind !== 'tunnel') n.long = n.o.len ? n.o.len + (n.kind === 'concourse' ? 4 : n.kind === 'mouth' ? -1 : 0) : LONG[n.kind];
  const range = (n) => (n.o.short ? [12, 14] : n.o.what === 'light' ? [21, 34] : n.o.what ? [18, 36] : n.o.first ? [14, 24] : [12, 44]); const share = flat.map(() => 0.45 + rand()); const rest = goal - main.reduce((s, n) => s + (n.long || 0), 0); const fit = (k) => flat.map((n, i) => { const [a, b] = range(n); return Math.round(clamp(share[i] * k, a, b) * 2) / 2; }); let [lo, hi] = [0, 120]; for (let i = 0; i < 24; i++) { const k = (lo + hi) / 2; if (fit(k).reduce((s, v) => s + v, 0) < rest) lo = k; else hi = k; } fit(lo).forEach((v, i) => { flat[i].o.len = flat[i].long = v; });
  const long = main.reduce((s, n) => s + n.long, 0); if (long < 280 || long > 436) return null;

  // ── what time it is ──
  // Each one's later than the last one, and it's never by as much. One of them's earlier, or two of them are, and there's a stretch with none.
  const quiet = int(3, main.length - 6); const has = main.filter((n, i) => i < main.length - 1 && n.o.mouth !== 'on' && n.o.end !== 'on' && !n.o.short && (i === 0 || (i > 1 && !(i >= quiet && i < quiet + 3) && maybe(0.68)))); if (has.length < 5) return null; for (const n of main) n.at = null;
  let ok = false; for (let i = 0; i < 60 && !ok; i++) { const back = new Set(mix(has.map((_, j) => j).slice(2)).slice(0, maybe(0.5) ? 2 : 1)); if ([...back].some((j) => back.has(j + 1))) continue; let t = PM[0] + int(0, 8); let was = 0; has.forEach((n, j) => { if (j) { let d = 0; do d = back.has(j) ? -int(1, 4) : maybe(0.4) ? int(2, 8) : int(6, 25); while (Math.abs(d - was) < 2); was = d; t += d; } n.at = t; }); ok = t <= PM[1] && Math.max(...has.map((n) => n.at)) <= PM[1] && t > PM[0] + 45; }
  if (!ok) return null; for (const n of has) n.o.clock = hm(n.at);

  // The ones that are long enough for her to say something in.
  const spot = (k) => { let s = 0; let best = null; for (const n of main) { const off = Math.abs(s - long * k); s += n.long; if (n.long < 14 || n.kind === 'mouth' || n.p < 3) continue; if (!best || off < best[1]) best = [n, off]; } return best[0]; }; const [third, two] = [spot(1 / 3), spot(2 / 3)]; if (third === two) return null;
  return { nodes: main, main, wrong, long, third: third.id, two: two.id };
}
const hm = (t) => [Math.floor(t / 60) % 12 || 12, t % 60];

// ───────────────────────── walking it ─────────────────────────
const KIND = { tunnel, ramp, stair, dressing, concourse, kitchenway, plant, mouth };
const both = (a, b) => function twice(...x) { a?.apply(this, x); return b?.apply(this, x); };
const more = (s, o) => { for (const k of ['enter', 'leave', 'step', 'live', 'fresh']) if (o[k]) o[k] = s[k] ? both(s[k], o[k]) : o[k]; return Object.assign(s, o); };

export function lateWidget(io, spec = {}) {
  const plan = spec.route || lateRoute(spec.rand); const { nodes, main } = plan; const by = Object.fromEntries(nodes.map((n) => [n.id, n])); const times = main.filter((n) => n.at != null); const said = new Set(); const say = (E, k) => { if (!said.has(k)) { said.add(k); E.W.say(SAYS[k]); } };

  // A clock never moves while she can see it. If she's looked away from one for long enough and she looks at it again, it can be a little later, but
  // never as late as the next one.
  const keep = (n) => ({ fresh() { this.told = n.at; this.seen = 0; this.last = -99; this.again = 0; }, live(E, dt) {
    const c = this.clocks[0]; if (!c || n.at == null) return; const here = E.cur === this; const see = !here || Math.abs(bearing(E.cam, c.x, c.z)) < 1.25; const gap = E.t - this.last;
    if (this.seen > 0.4 && gap > 5 && this.again < 2) { const next = times[times.indexOf(n) + 1]; const most = (next ? next.at : PM[1]) - 1; const t = Math.min(most, this.told + 2 + Math.floor(Math.random() * 7)); this.seen = 0; if (t > this.told) { this.again += 1; this.told = t; c.set(...hm(t)); } }
    if (see) { this.last = E.t; this.seen += dt; }
  } });
  const segs = { blank: (E) => blank(E.G) };
  for (const n of nodes) segs[n.id] = (E) => { const s = KIND[n.kind](E.G, n.o, E); s.next = { ...s.next, ...n.next }; if (!n.p) s.ports.in.door = { k: 0, open: false, locked: true }; return more(s, { ...keep(n), enter(_, from) { if (!n.p) say(E, 'start'); else if (from === 'in' && n.id === plan.third) say(E, 'third'); else if (from === 'in' && n.id === plan.two) say(E, 'two'); } }); };

  // What it sounds like. All of it's a long way up, on the other side of the concrete, and it's never on her left or on her right.
  const A = { crowd: null, open: null, room: null, k: 0, loud: 0.3, wide: 0, next: 15 + Math.random() * 12, at: -99, call: 7 + Math.random() * 6 };
  return maze(io, { fallback: lateText, ...spec }, {
    label: 'Under the stands.', start: spec.start || nodes[0].id, stub: 'blank', speed: 1.95, segs, all: [...nodes.slice(1).map((n) => n.id), 'blank', 'blank'],
    begin(E) {
      E.route = plan; drone.set(null, 2); snd.ready('tile', 'floor', 'handle', 'open', 'shut', 'crowd', 'fanfare', 'swell', 'empty', 'hum', 'tap', 'fridge', 'vend', 'lean', 'thump');
      A.crowd = snd.loop('crowd', { v: 0.0001, far: 700 }); A.open = snd.loop('crowd', { v: 0.0001 }); A.room = snd.loop('empty', { v: 0.3 }); E.sounds = A; E.V.onEnd(() => { for (const l of [A.crowd, A.open, A.room]) l?.stop(1.4); A.swell?.(1.2); A.horn?.(1.2); });
    },
    step(E, dt) {
      const n = by[E.cur.id]; if (E.over) return; const l = E.cur.loud ?? 0.4; const to = typeof l === 'function' ? l(E) : l; A.loud += (to - A.loud) * (1 - Math.exp(-dt * 1.1)); A.wide += ((E.cur.open?.(E) || 0) - A.wide) * (1 - Math.exp(-dt * 2)); const end = n?.kind === 'mouth';
      // Every so often it gets louder, as if one of them's started without her, and then it dies away.
      if (E.t > A.next) { A.at = E.t; A.next = E.t + 36 + Math.random() * 34; if (!end) A.swell = snd.play('swell', { v: 0.32 * clamp(A.loud * 1.6, 0.35, 1.1), far: 520 }); } const u = E.t - A.at; A.k = u < 9 ? ease(u / 9) : 1 - ease((u - 9) / 15);
      A.crowd.set({ v: 0.62 * A.loud * (1 + 1.1 * A.k) }); A.open.set({ v: 1.15 * A.wide });
      // And there's the call for the runners.
      if (E.t > A.call && !end && u > 13 && A.next - E.t > 9) { A.call = E.t + 58 + Math.random() * 44; A.horn = snd.play('fanfare', { v: 0.2 + 0.14 * A.loud, far: 640 }); }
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
  ],
  last: { say: 'It’s the tunnel out to the track. It’s so bright at the end that you can’t see anything.', go: 'GO OUT' },
};
const HOURS = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six']; const PAST = { 5: 'five', 10: 'ten', 15: 'quarter', 20: 'twenty', 25: 'twenty-five', 30: 'half' };
export const inWords = (t) => { const [a, m] = [Math.floor(t / 60) % 12, t % 60]; return m === 0 ? `${HOURS[a]} o’clock` : m <= 30 ? `${PAST[m]} past ${HOURS[a]}` : `${PAST[60 - m]} to ${HOURS[a + 1]}`; };
// The pages, and what the clock says on some of them. It starts at twenty to three, and it's never later than ten past five.
export function latePages(rand = Math.random) {
  const int = (a, b) => a + Math.floor(rand() * (b - a + 1)); const q = [...T.mid]; const mid = []; for (let n = int(6, 9); mid.length < n;) mid.push({ ...q.splice(Math.floor(rand() * q.length), 1)[0] });
  const on = new Set(); const want = int(3, Math.min(5, mid.length - 2)); while (on.size < want) on.add(int(0, mid.length - 1)); const l = [...on].sort((a, b) => a - b); let t = 14 * 60 + 40; let was = 0; l.forEach((i, j) => { if (j) { const most = Math.floor((17 * 60 + 10 - t) / 5) - (l.length - 1 - j) * 2; let d; do d = int(1, Math.min(10, most)); while (d === was); was = d; t += d * 5; } mid[i].at = t; }); return [T.start, ...mid, T.last];
}
export function lateText(io) {
  return new Promise((resolve) => {
    const pages = latePages(); const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let n = 0; const mid = pages.length - 2; root.append(win('UNDER THE STANDS', [say, acts])); drone.set(null, 2); const crowd = snd.loop('crowd', { v: 0.3, far: 700 }); let was = null;
    const show = () => {
      const t = pages[n]; was?.(0.6); was = null; if (!t) { crowd.stop(1.5); clear(io.stage); resolve(null); return; } clear(say); clear(acts); snd.play('tile', { v: 0.7 }); if (t.on) was = snd.play(t.on, t.on === 'fanfare' ? { v: 0.3, far: 640 } : { v: 0.6 }); crowd.set({ v: n > mid ? 0.95 : 0.22 + Math.random() * 0.2 });
      say.append(h('p', t.say)); if (t.at) say.append(h('p', `The clock says ${inWords(t.at)}.`)); const line = n === 0 ? 'start' : n === Math.round(mid / 3) ? 'third' : n === Math.round(mid * 2 / 3) ? 'two' : null; if (line) say.append(flatWhisper(SAYS[line]));
      acts.append(btn(t.go, () => { n += 1; show(); }, { cls: 'pixel' }));
    };
    show();
  });
}
