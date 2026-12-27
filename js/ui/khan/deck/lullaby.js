// The humming (Agnes Khan's horror; docs/khan/HORROR17.md, HORROR18.md). Godolphin's.
//
// Somebody's humming inside the wall by her bed. While it's humming she can walk, and when it's quiet she's got to stand still. It goes on ahead of her: along the corridor, in at a gap,
// and then through the inside of the walls, until she's behind her own bed. It always hums a whole line, and it slows down at the end of it. The light in the walls goes down with it, and there's
// a moment after the last note when she can still move. Before it goes on it knocks on the wall, twice, and the light comes on with that. The first line's for practice.
// There are three rounds of that. In between them it goes on ahead until she can't hear it any more, the light stays on, and for forty seconds or more there's only the house.
// If she moves while it's quiet, the lights in the walls go out toward her, the next line's hummed right at her ear, and she's further back than she was. The second time the wall closes
// behind her, and it's harder for a while. If she gets through that it's forgiven one of them, and if she doesn't, it doesn't let go of her any more: { how: 'lost' }. With Gentler horror that
// doesn't happen, there's nobody else, and it's all slower. Nobody's ever seen, only heard.
//
// lullaby_rooms.js has her room, the corridor and the space behind the rooms, and lullaby_walls.js has the inside of the walls. There's nothing in here that isn't decided by the seed.
// spec: { seed, away }. away: she's asleep at the church tonight, and not in Room 214.
import { h, win, clear, btn } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { goal, flatGoal } from '../goal.js';
import { recall } from '../recall.js';
import { mesh } from '../places.js';
import { mat4 } from '../gl.js';
import { level } from '../light.js';
import { at as spot } from '../models.js';
import { tubeOf } from '../shape.js';
import { flatWhisper } from '../whisper.js';
import { gentle, clamp, ease, bearing, dist, panOf } from '../view.js';
import { fish, lifeStuff } from './tank_life.js';
import { mulberry } from './chairs.js';
import { cavity, plumbing, mid, BAY } from './lullaby_walls.js';
import { bedroom, hall, between } from './lullaby_rooms.js';

// ───────────────────────── what's hummed ─────────────────────────
// Real women, humming. What they hummed has been moved onto these tunes a note at a time, and all of them are a lot older than anybody who could own them. Each one: where it is in the file, how long, when it starts
// slowing down, and when it's over. b: Brahms · e: Edo Komoriuta · s: Schlaf, Kindlein, schlaf (and h: the voice under it) · t: Twinkle (w: through a wall) · k: Emee's · n: at her ear · me: Khan · choir: all of them · all: all of them at once, and nothing fits
const LINES = { b1: [8.85, 9.996, 5.94, 9.4], b2: [19.196, 9.717, 5.22, 9.12], b3: [29.263, 11.228, 5, 8.83], b4: [40.84, 11.228, 5, 8.83], choir: [52.418, 12.117, 5.22, 9.12], e1: [64.885, 9.682, 6.54, 9.08], e2: [74.917, 9.881, 5.67, 9.28], k1: [85.148, 10.785, 7.17, 10.18], k2: [96.283, 10.785, 7.17, 10.18], me: [107.418, 9.717, 5.22, 9.12], n1: [117.485, 9.646, 5.94, 9.4], n2: [127.481, 9.332, 6.54, 9.08], s1: [137.163, 8.522, 4.55, 7.92], s1h: [146.035, 8.522, 4.55, 7.92], s2: [154.907, 11.713, 7.89, 11.11], s2h: [166.971, 11.713, 7.89, 11.11], t1: [179.034, 10.911, 6.67, 10.31], t1w: [190.295, 11.061, 6.67, 10.31], all: [0.1, 8.4, 8.4, 8.4] };
snd.add({ ...Object.fromEntries(Object.entries(LINES).map(([k, [from, long]]) => [`lullaby_${k}`, { file: 'lullaby18', v: 0.8, takes: [[from, long]], loop: [from, from + long] }])), lullaby_pipe: { file: 'lullaby18', v: 0.8, takes: [[201.7, 8]], loop: [201.7, 209.7] } });
// One line of it, and it stops by itself, since a recording that's only played once goes on into the next one in its file.
function sing(k, o = {}) { const l = snd.loop(`lullaby_${k}`, { once: true, ...o }); const t = setTimeout(() => l.stop(0.1), LINES[k][1] / (o.rate || 1) * 1000 + 60); return { set: l.set, stop(secs) { clearTimeout(t); l.stop(secs); } }; }

// ───────────────────────── how hard it is ─────────────────────────
// ponytail: these come from a made-up player (reaction times of about half a second, with a slip now and then), not from people. If too many real ones get stuck, GRACE is the first thing to turn up.
const GRACE = [1.3, 0.65]; const GRACE2 = 0.5; const SLIP = 0.32; const WARN = 0.16; // seconds after the last note (at the start, and when she's nearly there), the same once it's harder, how far she can shift (m), and when she's told
const SHUT = 2; const LIVES = 3; const LOSE = 8; const HARD = 3; // the time that the wall closes, the time that she's lost, how far back it puts her (m), and how many stops it's harder for
const PACE = 0.52; const LONG = { lath: 23, pipes: 20, wool: 6, ger: 32 }; const HALL = 17.5; // how fast she is in between the walls, compared to out in the corridor, and how long each of the stretches is (one's 1.6 m), and the corridor (m)
const STOPS = [2, 2, 1e9]; // how often it stops in each round, before it goes on ahead. In the last one it's until she's there
const OTHERS = ['e2', 'b2', 's2h', 'e1', 'b1']; // what somebody else hums, on the wrong side
const SONGS = { room: ['b1', 'b4'], hall: ['b2', 'b1'], lath: ['e1', 'e2'], pipes: ['s1+s1h', 's2+s2h'], wool: ['t1w'], back: ['t1'], ger: ['k1', 'k2'], between: ['b3', 'b4'] };
const NOTES = 14; const INSIDE = 'This is the inside of the wall. It’s wider in here than it is on the outside.'; const GOAL = 'Follow the humming. Stand still when it stops.';
const ENDING = ['Thank you, dear. I can never remember how it ends.', 'You always come and do the last part for me. You just don’t remember it in the morning.'];
// The way there. The two middle ones can be the other way around, and she goes through the wool twice.
const wayOf = (r) => { const two = r() < 0.5 ? ['lath', 'pipes'] : ['pipes', 'lath']; return [{ id: 'room' }, { id: 'hall' }, { id: two[0] }, { id: two[1] }, { id: 'wool' }, { id: 'wool', back: true }, { id: 'ger' }, { id: 'between' }]; };

export function lullabyWidget(io, spec) {
  const r = mulberry((spec.seed ?? 1) >>> 0); const s = r() < 0.5 ? -1 : 1; const PLACES = wayOf(r); const what = ['door', 'ball', 'phone', 'plaster'].map((w) => [r(), w]).sort((a, b) => a[0] - b[0])[0][1]; const rest = { u: 11.8 + 1.2 * r(), what }; const [first, second] = [PLACES[2].id, PLACES[3].id]; const pick = Array.from({ length: 24 }, () => r()); const LAST = PLACES.length - 1;
  const easy = gentle(); const T = { mode: 'wait', t: 0, clock: 0, p: 0, u: 0.7, v: 0, k: 0, dim: 1, free: true, bad: 0, hard: 0, line: null, no: 0, sung: {}, frees: 0, seen: 0, quiet: 0, part: 0, stops: 0, away: false, idle: 0 };
  // What she can see of it at the top: how far she's come, what it's doing right now, and how often she's moved.
  const notes = Array.from({ length: NOTES }, () => h('i')); const now = h('b'); const left = h('i'); const bad = h('span.lullaby-bad', { 'aria-hidden': 'true' }); const bar = h('div.lullaby-bar', { role: 'status' }, h('span.lullaby-way', { 'aria-hidden': 'true' }, notes), now, h('span.lullaby-left', { 'aria-hidden': 'true' }, left), bad); const edge = h('div.lullaby-edge', { 'aria-hidden': 'true' });
  const tell = (t, cls = '') => { if (now.textContent !== t) now.textContent = t; if (bar.dataset.now !== cls) bar.dataset.now = cls; edge.classList.toggle('on', cls === 'still'); };
  const counted = () => bad.replaceChildren(...Array.from({ length: easy ? 0 : LIVES }, (_, i) => h(i < T.bad ? 'i.on' : 'i')));
  const go = (m) => { T.mode = m; T.t = 0; };

  // ── the places, with what's in them ──
  const make = {
    room: (E) => bedroom(E, s), hall: (E) => Object.assign(hall(E, s, { len: HALL, rests: [rest], seed: 8 }), { next: { out: first } }), between: (E) => between(E, s),
    lath(E) {
      const far = first === 'lath' ? 14 : LONG.lath - 3; const S = cavity(E, { len: LONG.lath * BAY, s, end: 'turn', wideIn: first !== 'lath', kind: 'lath', seed: Math.floor(pick[3] * 900) + 1, peeps: [{ e: s, i: far, kind: 2, light: 0.8, id: 'fish' }, { e: -s, i: far - 7, kind: Math.floor(pick[0] * 4), light: 0.45 }] }); S.next = { out: first === 'lath' ? 'pipes' : 'wool' };
      lifeStuff(); const F = fish(E.G, 'grouper', [1, 1, 1]); for (const it of F.items) { it.on = false; S.items.push(it); } S.fish = { R: S.rooms.find((q) => q.id === 'fish'), F, t: 0 }; return S;
    },
    pipes(E) {
      const S = cavity(E, { len: LONG.pipes * BAY, s, end: 'turn', wideIn: first !== 'pipes', kind: 'pipes', seed: Math.floor(pick[4] * 900) + 1, peeps: [{ e: s, i: 6, kind: 3, light: 0.45 }] }); S.next = { out: first === 'pipes' ? 'lath' : 'wool' }; plumbing(E, S, -s, -0.03, S.Z + 2 * S.W + 0.02); S.walls.push({ x: -s * (S.W - 0.09), z: (S.Z + 2 * S.W) / 2, hw: 0.09, hd: -(S.Z + 2 * S.W) / 2, ry: 0 });
      // A radio that somebody's left on a crosspiece, for years. It's what she thought it was.
      const m = mesh(); const X = s * (S.W - 0.09); const z = -(first === 'pipes' ? 14.5 : LONG.pipes - 1.5) * BAY; m.box('lullabyLath', s * (S.W - 0.05), 1.0, z, 0.1, 0.05, BAY - 0.05, { sh: 1.4, faces: 'nsewtb' }); radio(m, spot(X, 1.026, z, s > 0 ? -Math.PI / 2 : Math.PI / 2)); S.items.push(E.G.mesh(m)); S.radio = { x: X, z }; return S;
    },
    wool(E) { const S = cavity(E, { len: LONG.wool * BAY, s, end: 'dead', wideIn: true, kind: 'wool', seed: Math.floor(pick[5] * 900) + 1 }); S.next = {}; return S; },
    ger(E) {
      const S = cavity(E, { len: LONG.ger * BAY, s, end: 'gap', wideIn: true, kind: 'ger', seed: 5 }); S.next = { out: 'between' }; S.sound = 'snow';
      const m = mesh(); const z = -(LONG.ger * BAY - 12.5); sock(m, spot(-s * (S.W - 0.05), 1.3, z, s > 0 ? Math.PI / 2 : -Math.PI / 2)); S.items.push(E.G.mesh(m)); S.sock = { x: -s * S.W, z }; return S;
    },
  };
  // ── where she is on the way, and where it is ──
  let G0 = null; const LEN = []; const START = []; const from = (i) => LEN.slice(0, i).reduce((a, b) => a + b, 0);
  const at = (E) => (E.cur.id === 'wool' ? (T.back ? 5 : 4) : PLACES.findIndex((q) => q.id === E.cur.id)); const segOf = (E, i) => (E.cur.id === PLACES[i].id ? E.cur : Object.values(E.cur.links).find((l) => l.seg.id === PLACES[i].id)?.seg); const wayIn = (S, i) => (PLACES[i].back ? S.back : S.way);
  // The next line. After she's moved it's right at her ear (T.ear). T.line.on: this one goes on into the next one. T.away: it's on its way, and it doesn't stop at the end of this one.
  const tune = () => (T.away ? (T.back ? 'back' : T.part === 1 ? first : 'wool') : [T.stops ? 'hall' : 'room', T.back ? 'back' : T.stops ? 'wool' : second, T.onward && !T.line.on ? 'between' : 'ger'][T.part]);
  function start() {
    const k = tune(); const n = T.sung[k] = (T.sung[k] ?? -1) + 1; const list = SONGS[k]; const names = T.ear ? [['n1', 'n2'][T.bad % 2]] : list[n % list.length].split('+'); const rate = T.hard ? 0.94 : 1; const [, , slow, end] = LINES[names[0]]; T.line = { names, rate, slow: slow / rate, end: end / rate, s: 0, ear: T.ear, on: k === 'ger' && !T.ear && !T.onward }; if (T.line.on) T.onward = true; T.voices?.forEach((v) => v.stop(0.2)); T.voices = names.map((q) => sing(q, { v: 0.05, rate })); T.ear = false; if (T.away) { T.away = false; go('away'); } else { T.no += 1; go('hum'); }
  }
  const last = { v: 0 };

  return maze(io, spec, {
    label: 'A corridor at night. There are cracks in the wall, with a light going along behind them.', start: spec.start || 'room', speed: 1.5, barefoot: true, segs: make, all: ['hall', 'lath', 'pipes', 'wool', 'ger', 'between'], from: { x: -s * 0.35, z: -1.2, yaw: s * 0.9 },
    begin(E) {
      drone.set(null, 2); snd.ready('lullaby_b1', 'plaster', 'ball', 'phone', 'creak', 'boardcreak', 'wallswitch', 'knock', 'thump'); const night = snd.loop('night', { v: 0.22 }); T.pipe = snd.loop('lullaby_pipe', { v: 0.0001 }); G0 = goal(E); G0.set(GOAL); E.root.append(edge, bar); counted(); tell('');
      LEN.push(...PLACES.map((q) => ({ room: 4.4, hall: HALL - 1.9, between: 12.7 })[q.id] || LONG[q.id] * BAY + (q.id === 'lath' || q.id === 'pipes' ? 1.2 : 0))); START.push(0, from(4) - 8, from(7) - 16.5); // where each of the rounds starts
      E.V.onEnd(() => { for (const v of [...(T.voices || []), night, T.pipe, T.all, T.pair, T.other]) v?.stop(0.3); }); if (window.WFS?.test) window.WFS.lull = { T, E, PLACES, LEN, START, from, at: () => at(E), me: () => T.me };
    },
    step(E, dt) {
      if (E.over) return; const { cam } = E; const i = at(E); if (i < 0) return; const here = E.cur; T.t += dt; T.clock += dt; G0.step(dt); const W0 = wayIn(here, i); const u = W0.near(cam); const me = T.me = from(i) + Math.min(u, LEN[i]); if (me > (T.far || 0) + 2 || T.mode === 'walk') G0.got(); if (me > (T.far || 0) + 2) { T.far = me; T.idle = 0; } E.C.slow = i > 1 && i < LAST ? PACE : i === LAST ? 0.7 : 0.62;
      if (T.was !== here.id) { T.was = here.id; if (here.id === first) E.W.say(INSIDE); if (T.hold) T.hold = { x: cam.x, z: cam.z, more: T.moved || 0 }; }
      T.pipe.set({ v: here.id === 'pipes' ? 0.3 : 0.0001 }); for (const f of here.things || []) f.step(dt);

      // ── where the light's gone to ──
      let S = segOf(E, T.p); if (!S) { T.p = i; T.u = u; S = here; } let w = wayIn(S, T.p); const lead = from(T.p) + T.u - me; const end = T.p === LAST ? w.len : T.p === 4 ? w.len - 0.5 : w.len; const on = ['hum', 'away', 'walk'].includes(T.mode);
      if (on) {
        const go2 = lead < 2.1 ? 2.1 : lead < 3.1 ? 1.0 : lead < 3.8 ? 0.35 : 0; T.v += (go2 - T.v) * (1 - Math.exp(-dt * 3)); T.u = Math.min(end, T.u + T.v * dt);
        if (T.u >= end - 1e-6 && T.p < LAST && T.p !== 4 && segOf(E, T.p + 1) && lead < 4) { T.p += 1; T.u = 0; S = segOf(E, T.p); w = wayIn(S, T.p); }
      }
      // The wool's a dead end. The next time that it knocks it's behind her, and what she came in through isn't there any more. If the wall's closed behind her, that's got to go, too, or she couldn't get out.
      const behind = () => { if (i !== 4 || u < W0.len - 2.8) return false; T.back = true; T.p = 5; T.u = clamp(here.back.near(cam) + 4.6, 0, here.back.len); Object.assign(last, here.back.P(T.u, 0.16)); return true; };
      if (T.back && !T.swapped && here.id === 'wool' && (E.unseen('in', 1.6) || (T.waited = (T.waited || 0) + dt) > 7)) { here.fresh(E); E.swap(here, 'in', 'ger'); E.rewall(); T.swapped = true; }

      // ── what it's doing ──
      let bright = 1; let dim = 1; const L = T.line; const hold = (more = 0) => { T.hold = { x: cam.x, z: cam.z, more }; T.moved = 0; T.warned = false; };
      if (T.mode === 'wait') { bright = 0; if (T.t > 3) go('in'); }
      else if (T.mode === 'in') { // it knocks, twice, and she can go
        bright = 0.35; if (!T.knocked) { T.knocked = true; snd.knock(2, { v: T.ear ? 0.9 : 0.6, pan: T.ear ? T.side : clamp(panOf(bearing(cam, last.x ?? cam.x, last.z ?? cam.z)), -0.8, 0.8) }); } if (T.t < 0.1 || (T.t > 0.24 && T.t < 0.34)) T.k = 1.3; tell(T.ear ? 'It’s right next to you.' : T.no ? 'It’s knocking.' : 'Somebody’s knocking on the wall.', 'go'); if (T.t > 1.5) { T.knocked = false; T.hold = null; start(); }
      } else if (T.mode === 'hum') {
        L.s += dt; const k = clamp((L.s - L.slow) / (L.end - L.slow), 0, 1); bright = 1 - 0.75 * k; dim = 1 - 0.8 * k; left.style.width = `${Math.round((1 - k) * 100)}%`; tell(k > 0 ? 'It’s slowing down.' : T.free ? 'You can walk while it’s humming. This one’s for practice.' : T.hard ? 'If you move again, it keeps you.' : T.no < 4 ? 'Stop when it stops.' : 'It’s humming.', k > 0 ? 'slow' : 'hum');
        if (i === LAST && L.s >= L.slow && me > from(LAST) + LEN[LAST] - 1.8) { go('last'); T.voices.forEach((v) => v.stop(0.4)); } // it stops in the middle of that one
        else if (L.s >= L.end) { if (L.on) { start(); E.W.say('She never stopped until I was asleep.'); } else { go('quiet'); T.quiet += 1; T.fired = false; const long = T.part === 2 && !T.stops; T.decoy = !easy && T.part > 0 && T.stops === 1; T.for = (easy ? 4 : 8.5 + 3.5 * pick[(T.quiet * 5) % 24] + (long ? 3 : 0) + (T.decoy ? 1.5 : 0)) * (T.hard ? 1.7 : 1); } }
      } else if (T.mode === 'away') { // it goes on, and it doesn't wait for her
        L.s += dt; bright = 0.9; left.style.width = '100%'; tell('It’s going on ahead. You can walk.', 'hum'); if (behind()) { T.away = true; T.voices.forEach((v) => v.stop(0.4)); go('in'); } else if (L.s >= L.end) { T.idle = 0; tell(''); go('walk'); }
      } else if (T.mode === 'walk') { // there's nobody here but her
        bright = 0.8; T.idle += dt; if (T.idle > 12) tell('You can walk. Follow the light.', 'hum'); if (behind()) { T.away = true; go('in'); } else if (me > START[T.part]) go('in');
      } else if (T.mode === 'quiet') {
        bright = 0.22; dim = 0.2; const G = (T.hard ? GRACE2 : mid(...GRACE, i / LAST)) * (easy ? 2 : 1); if (T.decoy && T.t > G + 2.2) { T.decoy = false; T.n2 = (T.n2 ?? Math.floor(5 * pick[7])) + 1; T.other = sing(OTHERS[T.n2 % OTHERS.length], { v: 0.5, rate: 0.9, far: 2600, pan: -0.75 * (Math.sign(panOf(bearing(cam, last.x ?? cam.x, last.z ?? cam.z))) || 1) }); E.W.say('That’s a different one. That’s on the other side.'); }
        tell(T.slipped ? 'You moved. When it’s quiet, stand still. This one didn’t count.' : T.quiet < 3 ? 'It’s stopped. Stand still. You can look around.' : T.hard ? 'Stand still, or it keeps you.' : 'Stand still.', 'still'); if (!T.hold && T.t > G) hold();
        if (T.t > G + 2 && !T.fired && !T.free) { T.fired = true; const f = (here.things || []).find((q) => !q.used && (q.u == null || Math.abs(q.u - u) < 4.2)); if (f) { f.used = true; f.go(E); } }
        if (T.hold && !T.slipped) { T.moved = T.hold.more + dist(cam, T.hold.x, T.hold.z); if (T.moved > WARN && !T.warned) { T.warned = true; snd.play('boardcreak', { v: 0.6 }); } if (T.warned) tell('Don’t move.', 'still'); if (T.moved > SLIP) { if (T.free) { hold(); T.slipped = true; T.t = G + T.for - 4; E.stop(); } else caught(E, W0, u); } }
        if (T.mode === 'quiet' && T.t > G + T.for) {
          if (!T.slipped || T.frees) T.stops += 1; if (T.slipped) { T.frees += 1; E.go(); } if (!T.slipped || T.frees > 1) T.free = false; T.slipped = false; if (T.hard && !(T.hard -= 1)) { T.bad = SHUT - 1; T.closed = false; counted(); }
          if (T.stops >= STOPS[T.part]) { T.part += 1; T.stops = 0; T.away = true; } behind(); T.other?.stop(0.9); T.other = null; go('in');
        }
      } else if (T.mode === 'caught') { // the lights go out toward her
        const k = T.t / 1.9; bright = 0.15; dim = 0.9; T.hide = [u, mid(9, 0.2, ease(k))]; E.mood.lamp = 1 - 0.94 * ease(k); for (const [q, v] of [[0.1, 0.12], [0.55, 0.2], [1, 0.3], [1.45, 0.42]]) if (T.t > q && T.off < q) { T.off = q; snd.play('wallswitch', { v, pan: T.side * (1 - q / 3), far: q < 0.9 ? 1200 : false }); }
        if (T.t > 2 && !T.put) { T.put = true; E.root.classList.add('k3-black', 'k3-now'); const b = clamp(u - (easy ? LOSE / 2 : LOSE), 0.35, W0.len); const p = W0.mid(b); const d = W0.dir(b); cam.x = p.x; cam.z = p.z; cam.yaw = Math.atan2(d[0], -d[1]); T.p = i; T.u = b + 0.5; T.v = 0; T.far = 0; if (T.bad >= SHUT && !T.closed && here.close && b > 1.9 && !easy) { T.closed = true; here.close(W0.mid(b - 1.25), d); E.rewall(); snd.play('thump', { v: 0.5, at: 0.1 }); snd.play('plaster', { v: 0.5, at: 0.35, take: 0 }); } }
        if (T.t > 2.7) { E.root.classList.remove('k3-black', 'k3-now'); T.hide = null; T.ear = true; T.hold = null; T.fall = 1; E.go(); go('in'); tell('It’s right next to you.'); }
      } else if (T.mode === 'lost') lose(E, u);
      else if (T.mode === 'last' || T.mode === 'sing') { ending(E, here); bright = T.mode === 'last' ? 0.25 : 0; dim = T.mode === 'last' ? 0.2 : 1; }
      if (T.mode === 'lost') { bright = 1.6; dim = 1 + 2 * ease(T.t / 7); }

      // ── what that looks like, and what it sounds like ──
      const q = 1 - Math.exp(-dt * 6); T.k += (bright - T.k) * q; T.dim += (dim - T.dim) * q; if (T.mode !== 'caught' && T.mode !== 'lost') E.mood.lamp += ((i < 2 ? mid(0.6, 1, T.dim) : 1) - E.mood.lamp) * q; const beat = T.mode === 'hum' && !E.calm ? 1 + 0.12 * Math.sin(T.clock * 3.7) + 0.06 * Math.sin(T.clock * 6.1) : 1; const lure = T.mode === 'hum' && lead > 3.6 && !E.calm ? 0.4 * Math.sin(T.clock * 1.9) : 0; const uu = clamp(T.u + lure, 0, w.len);
      const lit = (S2, w2, k) => w2.light(uu, k, 0.4 + 0.5 * T.k, { dim: T.dim, hide: S2 === here ? T.hide : null }); lit(S, w, 1.15 * T.k * beat); if (here !== S || w !== W0) W0.light(-99, 0, 1, { dim: T.dim, hide: T.hide }); const two = T.line?.names.length > 1 && S.other && T.mode !== 'walk'; if (S.other && S.other !== w && !PLACES[T.p].back) S.other.light(uu, two ? 1.0 * T.k * beat : 0, 0.8, { dim: T.dim, hide: S === here ? T.hide : null });
      for (const X of new Set([here, S])) { if (X !== S && X.lamp) X.lamp.i = 0; if (X.lamp2) X.lamp2.i = 0; } const p = w.P(uu, S.W ? 0.16 : 0.2); Object.assign(S.lamp, { x: p.x, z: p.z, y: 1.4, i: ({ wool: 1.1, ger: 2, lath: 2.3, pipes: 2.3 }[S.id] || 1.1) * T.k * beat }); if (here.fill) Object.assign(here.fill, { x: 0, z: cam.z, i: (0.2 + 0.12 * T.dim) * (here.id === 'ger' && level() ? 2.4 : 1) }); if (two) { const o = S.other.P(uu, 0.16); Object.assign(S.lamp2, { x: o.x, z: o.z, y: 1.4, i: 1.9 * T.k * beat }); } if (here.floors) here.floors.forEach((it) => { if (T.mode !== 'sing') it.gain = 0.55 * mid(0.12, 1, T.dim); if (T.hide) it.gain *= E.mood.lamp; });
      const off = S === here ? dist(cam, p.x, p.z) : Math.abs(lead); if (S === here) Object.assign(last, { x: p.x, z: p.z }); const pan = clamp(panOf(bearing(cam, last.x ?? cam.x, last.z ?? cam.z)), -0.8, 0.8); T.fall = Math.max(0, (T.fall || 0) - dt / 6); const gone = T.mode === 'away' ? (1 - clamp(L.s / L.end, 0, 1)) ** 1.5 : 1;
      if (T.mode === 'hum' || T.mode === 'away') T.voices.forEach((v, n) => v.set(T.line.ear ? { v: mid(0.7, easy ? 0.85 : 1.15, T.fall), pan: mid(pan, T.side, T.fall) } : { v: Math.max(0.0001, clamp(1.15 - off * 0.1, 0.4, 1) * (n ? 0.62 : 0.8) * gone), pan: n ? -pan : pan }));
      const share = clamp(me / (from(LAST) + LEN[LAST] - 1), 0, 1) * NOTES; notes.forEach((n, k) => { const yes = k < Math.round(share); if (n.on !== yes) { n.on = yes; n.className = yes ? 'on' : ''; } }); bar.hidden = ['last', 'sing', 'wait'].includes(T.mode) || (T.mode === 'walk' && T.idle <= 12);
      finds(E, here, u, dt);
      // The gaps are hardly any wider than she is, so she's helped into the middle of them.
      const drag = (p2) => { if (p2 && Math.abs(cam.z - p2.z) < 0.6 && !p2.door && p2.w < 1) { if (Math.abs(Math.sin(p2.ry)) > 0.7) cam.z += (p2.z - cam.z) * Math.min(1, dt * 5) * (Math.abs(cam.x) > 0.3 && Math.sign(cam.x) === Math.sign(p2.x) ? 1 : 0); else cam.x += (p2.x - cam.x) * Math.min(1, dt * 4); } }; if (!T.hold) { drag(here.ports.out); if (i > 1 && here.ports.in.w < 1) drag(here.ports.in); }
    },
  });

  // She's moved while it was quiet.
  function caught(E, w, u) {
    T.bad += 1; T.side = (Math.sign(panOf(bearing(E.cam, w.P(u).x, w.P(u).z))) || 1) * (easy ? 0.6 : 0.8); E.stop(); E.offer(null); counted(); T.off = 0; T.put = false; [...(T.voices || []), T.other].forEach((v) => v?.stop(0.2)); T.other = null; if (T.bad >= LIVES && !easy) { go('lost'); T.hide = [u, 9]; return; } if (T.bad >= SHUT && !easy) T.hard = HARD; go('caught');
    tell(easy || T.bad < SHUT ? 'You moved. It’s coming to you.' : 'You moved again. If you do it once more, it keeps you.', 'bad'); E.W.say(['Shit. It heard me.', easy ? null : 'I can’t get back out.'][Math.min(1, T.bad - 1)]);
  }
  // It comes to her, and then it's all of them, and then everybody who's asleep in here bangs on the wall.
  function lose(E, u) {
    const t = T.t; G0.set(null); tell(t < 1.6 ? 'It’s right next to you.' : t < 3.2 ? 'All of them are humming.' : 'Everybody’s banging on the walls.', 'bad'); if (t < 1.2) { T.hide = [u, mid(9, 0.3, ease(t / 1.1))]; E.mood.lamp = 1 - 0.9 * ease(t / 1.1); } else T.hide = [u, mid(0.3, 14, ease((t - 1.6) / 4))]; if (t > 0.4 && T.off < 0.4) { T.off = 0.4; snd.knock(2, { v: 0.9, pan: T.side }); T.u = u; T.p = at(E); } if (t > 1.3 && !T.all) { T.all = sing('all', { v: 0.7, pan: T.side }); T.knock = 2.6; } if (T.all) T.all.set({ v: mid(0.7, 1.9, ease((t - 1.3) / 6)), pan: T.side * (1 - ease((t - 1.3) / 3)) }); if (t > 1.6) E.mood.lamp = mid(0.1, 1.3, ease((t - 1.6) / 4));
    if (T.knock && t > T.knock && t < 8.2) { const k = clamp((t - 2.6) / 5, 0, 1); T.n = (T.n || 0) + 1; snd.knock(3, { hard: true, v: 0.6 + 0.9 * k, pan: [-0.9, 0.8, -0.3, 0.9, 0.2][T.n % 5] }); if (k > 0.35) snd.play(k > 0.7 ? 'slam' : 'thump', { v: 0.5 + 0.6 * k, pan: [0.8, -0.8, 0.4][T.n % 3] }); if (!E.calm) E.V.body.kick({ f: -0.05 * k, pitch: 0.05 * k, roll: 0.05 * k * (T.n % 2 ? 1 : -1) }); T.knock = t + mid(1.1, 0.34, k); }
    if (t > 8.6) { snd.play('shut', { v: 1 }); E.root.classList.add('k3-now'); E.end({ how: 'lost', back: T.bad }, 1500); }
  }
  // Behind her own bed. There's nobody in it, and it's still been slept in.
  function ending(E, S) {
    if (T.mode === 'last') { tell(''); G0.set(null); if (T.t > 1.5) E.W.say('That’s my bed.'); if (T.t > 6) E.offer('HUM', () => { E.offer(null); go('sing'); T.voices = [sing('me', { v: 0.75 })]; T.pair = sing('choir', { v: 0.03 }); }); if (T.t > 20) E.W.say('I know how it goes. I’ve always known how it goes.'); return; }
    // She hums the end of it, and behind her the lights go up, one floor after the other, and they all join in.
    const t = T.t; S.floors.forEach((it, f) => { const g = ease((t - 0.8 - f * 0.26) / 1.2); it.gain = 0.07 + 1.4 * g; }); S.lights[2].i = 0.3 * mid(0.2, 3.2, ease(t / 7)); T.pair?.set({ v: mid(0.03, 1.1, ease((t - 0.8) / 6)) });
    ENDING.forEach((l, n) => { if (t > 13 + 9 * n && !T[`g${n}`]) { T[`g${n}`] = true; E.S.say(l, { ms: 5200, cls: 'whisper.by-godolphin' }); io.record?.({ s: 'whisper', t: l }); } }); if (t > 29) E.end({ how: 'won', back: T.bad }, 1800);
  }
  // Three things that can be missed.
  function finds(E, S, u, dt) {
    if (T.mode === 'caught' || T.mode === 'lost') return; const see = (o, far = 1.1) => o && dist(E.cam, o.x, o.z) < far && Math.abs(bearing(E.cam, o.x, o.z)) < 0.7; const got = (k, t) => { recall.find('lullaby', k); T.seen += 1; E.W.say(t); T[`f_${k}`] = true; };
    if (S.radio && !T.f_radio && see(S.radio)) got('radio', 'It’s a radio. There aren’t any batteries in it.'); if (S.sock && !T.f_sock && see(S.sock)) got('sock', 'That’s my other sock.');
    const F = S.fish; if (!F || F.t < 0) return; const R = F.R; if (!F.t) { if (Math.abs(R.u - u) < 1.7 && see({ x: R.M[12] + R.M[0] * 0.8, z: R.M[14] + R.M[2] * 0.8 }, 2.4)) F.t = 0.001; return; }
    F.t += dt; const k = F.t / 6.5; if (k >= 1) { for (const it of F.F.items) it.on = false; F.t = -1; return; } const c = mat4.mul(R.M, mat4.at(0.8 + mid(-1.35, 1.35, k), 1.4 + 0.05 * Math.sin(F.t * 1.3), -0.85 - 0.2 * Math.sin(k * 3))); const yaw = Math.atan2(R.M[0], -R.M[2]); F.F.to(c[12], c[13], c[14], yaw, E.calm ? 0 : Math.sin(F.t * 5) * 0.5, 1); for (const it of F.F.items) { it.on = true; it.gain = 0.75; } if (k > 0.45 && !T.f_fish) got('fish', 'That was a fish.');
  }
}
// A small one, the kind with a strap. a along its front, and its back's at c = -0.045.
function radio(m, P) {
  const b = (mat, a0, a1, b0, b1, c, sh) => m.quad(mat, P(a0, b0, c), P(a1, b0, c), P(a1, b1, c), P(a0, b1, c), { sh }); const [w, h0, d] = [0.1, 0.13, 0.04]; b('leather', -w, w, 0, h0, d, 1.3); m.quad('leather', P(-w, h0, d), P(w, h0, d), P(w, h0, -d), P(-w, h0, -d), { sh: 1.6 }); for (const s of [-1, 1]) m.quad('leather', P(s * w, 0, d), P(s * w, 0, -d), P(s * w, h0, -d), P(s * w, h0, d), { sh: 1 });
  for (let i = 0; i < 9; i++) b('black', -0.085, 0.015, 0.02 + i * 0.01, 0.024 + i * 0.01, d + 0.001, 1); b('white', 0.03, 0.088, 0.078, 0.112, d + 0.001, 1.1); b('black', 0.055, 0.0565, 0.078, 0.112, d + 0.002, 1); for (const a of [0.044, 0.074]) m.quad('chrome', P(a - 0.011, 0.034, d + 0.004), P(a + 0.011, 0.034, d + 0.004), P(a + 0.011, 0.056, d + 0.004), P(a - 0.011, 0.056, d + 0.004), { sh: 1.6 }); m.quad('leather', P(-0.08, h0, 0.008), P(0.08, h0, 0.008), P(0.07, h0 + 0.03, 0), P(-0.07, h0 + 0.03, 0), { sh: 1.1 });
}
// It hangs over a willow rod by its top. a along the wall, b down from there.
function sock(m, P) {
  const O = (a, b, c) => P(a, b, c); tubeOf(m, 'linen', O, [[0, 0.02, 0], [0, -0.05, 0], [0, -0.14, 0], [0.012, -0.19, 0], [0.05, -0.222, 0], [0.1, -0.23, 0], [0.135, -0.228, 0]], 0.036, { n: 8, sh: 1.5, taper: (t) => (t > 0.95 ? 0.35 : t > 0.8 ? 0.85 : 1) }); for (const b of [-0.005, -0.03]) tubeOf(m, 'black', O, [[0, b, 0], [0, b - 0.012, 0]], 0.0375, { n: 8 });
}

// ───────────────────────── the same thing in words ─────────────────────────
// The same way, in the same order, with the same things to find. It's quiet at the end of every part, and then there's something that she'd like to do about it. Twice wrong and the wall closes, and the third time it's lost.
export function lullabyText(io, spec) {
  return new Promise((resolve) => {
    const r = mulberry((spec.seed ?? 1) >>> 0); r(); const PLACES = wayOf(r); const what = ['door', 'ball', 'phone', 'plaster'].map((w) => [r(), w]).sort((a, b) => a[0] - b[0])[0][1]; const easy = gentle(); let [i, bad, back, hard] = [0, 0, 0, 0]; const [first, second] = [PLACES[2].id, PLACES[3].id];
    const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); const notes = Array.from({ length: NOTES }, () => h('i')); const goals = h('div'); const box = win('IN THE WALL', [goals, h('div.lullaby-bar.flat', { 'aria-hidden': 'true' }, h('span.lullaby-way', notes)), say, acts]); stage(io, 'room').append(box); drone.set(null, 2); const night = snd.loop('night', { v: 0.22 });
    const put = (lines, ...b) => { clear(say); clear(acts); say.append(...lines.filter(Boolean).map((l) => (typeof l === 'string' ? h('p', l) : l))); acts.append(...b.map(([t, f]) => btn(t, f, { cls: 'pixel' }))); };
    const THING = {
      door: ['The door of the linen cupboard comes open next to you, very slowly. There are only blankets in there.', 'CLOSE THE DOOR'], ball: ['A ball rolls up out of the dark, and it stops when it gets to your foot.', 'PICK IT UP'],
      phone: ['The payphone rings. It’s right next to your ear.', 'ANSWER IT'], plaster: ['There’s a thump in the wall, and some of the plaster falls on the floor.', 'STEP BACK'],
    }[what];
    const IN = { lath: 'There are laths on both sides of you, with the plaster squeezed through between them. They’re the backs of people’s walls.', pipes: 'There are pipes along the wall here, and you can hear the water in them.' };
    const LOOK = { lath: ['fish', 'There’s a hole in the wall, with a room behind it. A fish goes by in there, over somebody’s bed, at about the height of your head.', 'That was a fish.'], pipes: ['radio', 'There’s a radio on a crosspiece next to you. You turn it around, and there aren’t any batteries in it.'] };
    const TUNE = { lath: 'It’s a different tune now, and you don’t know that one.', pipes: 'There are two of them humming now, one a bit lower than the other, and there’s a light on both sides of you.' };
    // go: following it. quiet: what's there once it's stopped. do: what she'd like to do. look: what she can find. walk: it's gone on ahead, and she can walk. ok: it hasn't stopped, so she can go on.
    const ROUNDS = [
      { song: 'room', free: true, go: ['Somebody knocks on the wall next to your bed, twice, and then the humming starts again. There’s some light behind the crack in the plaster. It goes toward the door, and you go after it.'], quiet: 'You can walk while it’s humming. When it’s stopped, stand still. This first time doesn’t count.', do: 'KEEP WALKING' },
      { song: 'hall', go: ['You follow it down the corridor with your hand on the wall.'], quiet: THING[0], do: THING[1] },
      { song: first, walk: true, go: ['It goes on ahead this time, and it doesn’t wait for you. The crack ends at a gap in the wall. It’s as tall as a door, and you have to turn sideways to get in.', flatWhisper(INSIDE)] },
      { walk: true, go: ['You can’t hear it any more. The light’s still on, so you walk.', IN[first]], look: LOOK[first] },
      { song: second, go: [IN[second], 'It knocks on the wall right next to you, and it starts to hum again.', TUNE[second]], quiet: 'You can hear the house. There’s nothing else.', do: 'GO ON ANYWAY', look: LOOK[second] },
      { song: 'wool', go: ['There’s wool stuffed in between the posts from here on, and you can hardly hear it. Then you’re at a dead end.'], quiet: 'After a while somebody starts to hum behind the other wall. There isn’t any light with that one.', do: 'FOLLOW THAT ONE' },
      { song: 'back', walk: true, go: ['It’s behind you now, so you turn around. Where you came in there’s felt on the walls, and willow rods that are tied together where they cross. They’re from home.', 'It goes on ahead until you can’t hear it any more, and you walk for a long time.'] },
      { song: 'ger', ok: true, go: ['It knocks, and then it hums something that your grandmother used to hum. It gets to the end of the line, and it doesn’t stop.', flatWhisper('She never stopped until I was asleep.')] },
      { song: 'ger', go: ['It does the whole thing twice.'], quiet: 'It stays quiet for so long that you count. You get to sixty.', do: 'GO ON WITHOUT IT', look: ['sock', 'There’s a sock hanging over one of the rods. It’s been washed.', 'That’s my other sock.'] },
      { song: 'between', go: ['You’re in between the walls. You can see the backs of all the rooms from in here, and each of them has a crack in it with the light on behind it. They go up, one on top of the other, and you put your head back, and they still go up.'], quiet: 'Somebody starts to hum on the other side, a long way up. None of the lights come on with that one.', do: 'GO CLOSER TO THE EDGE' },
    ];
    const draw = () => { const share = i / ROUNDS.length * NOTES; notes.forEach((n, k) => { n.className = k < Math.round(share) ? 'on' : ''; }); goals.replaceChildren(...[flatGoal(GOAL)].filter(Boolean)); };
    const next = () => { if (ROUNDS[i].quiet && hard && !(hard -= 1)) bad = SHUT - 1; i += 1; walk(); };
    const walk = () => {
      draw(); const q = ROUNDS[i]; walk.stop?.(); walk.stop = null; if (!q) { there(); return; } if (q.song) { const line = sing(SONGS[q.song][q.song === 'ger' && !q.ok ? 1 : 0].split('+')[0], { v: 0.5 }); walk.stop = () => line.stop(0.3); }
      if (q.ok) { put(q.go, ['KEEP WALKING', next], ['STAND STILL', () => put(['You stand still for nothing. It’s still humming, and it’s a bit further away than it was.'], ['KEEP WALKING', next])]); return; } if (q.walk) { strolls(q); return; }
      put([...q.go, ['The last few notes are a lot slower, and then it’s quiet.', 'The light gets darker, so the line’s nearly over. You stop when it does.'][i % 2], q.quiet], ...choices(q));
    };
    const seen = (q, more, b) => { recall.find('lullaby', q.look[0]); put([q.look[1], q.look[2] && flatWhisper(q.look[2]), more], ...b); };
    const strolls = (q) => put(q.go, ['KEEP WALKING', next], ...(q.look ? [['LOOK AROUND', () => seen(q, null, [['KEEP WALKING', next]])]] : []));
    const still = () => put([['You stand still. After a while it knocks on the wall, twice, and it goes on.', 'You wait, and you don’t even scratch your nose. It knocks, and it goes on.'][i % 2]], ['FOLLOW IT', next]);
    const choices = (q, looked) => [['STAND STILL', still], q.look && !looked ? ['LOOK AROUND', () => seen(q, 'It’s still quiet.', choices(q, true))] : null, [q.do, () => moved(q)]].filter(Boolean);
    const moved = (q) => {
      walk.stop?.(); if (q.free) { put(['The light comes back along the wall to where you are, and it stays there for a while. Then it goes on.', 'Next time it won’t just do that.'], ['FOLLOW IT', next]); return; }
      bad += 1; back += 1; if (bad >= LIVES && !easy) { over(); return; } const shut = bad >= SHUT && !easy; if (shut) hard = HARD; sing(['n1', 'n2'][bad % 2], { v: 0.8, pan: 0.7 });
      put(['The lights in the wall go out, one after another, from the far end toward you. The last one’s right next to your face. Then somebody knocks next to your ear, and the next line’s hummed into it.', flatWhisper(shut ? 'I can’t get back out.' : 'Shit. It heard me.'), shut ? 'When the lights come back, there’s a wall behind you, where you came from. If you move once more, it keeps you.' : 'When the lights come back, you’re further back than you were, and you have to do that part again.'], ['FOLLOW IT', walk]);
    };
    const over = () => { put(['The lights go out all the way to you, and they don’t come back.', 'Then all of them are humming, in every wall, and none of it fits together. Everybody who’s asleep in there bangs on the wall at the same time.'], ['PUT YOUR HANDS OVER YOUR EARS', () => finish('lost')]); const l = sing('all', { v: 1 }); walk.stop = () => l.stop(0.3); };
    const there = () => { sing('b3', { v: 0.5 }); put(['There’s a hole in the plaster here, and you look through it. You can see a shelf and a rug, and a bed that’s right up against the wall. The blanket’s been pushed back.', flatWhisper('That’s my bed.'), 'The humming stops in the middle of the line.'], ['HUM', () => { sing('me', { v: 0.7 }); sing('choir', { v: 0.6 }); put(['You know how it goes, so you do the rest of it.', 'The lights behind the cracks get brighter, one floor after the other, for as far up as you can see, and all of the walls hum it with you.', ...ENDING.map((t) => h('p.whisper.by-godolphin', t))], ['CLOSE YOUR EYES', () => finish('won')]); }]); };
    const finish = (how) => { walk.stop?.(); night.stop(0.4); clear(io.stage); resolve({ how, back }); };
    walk();
  });
}
