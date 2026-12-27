// The race that goes indoors (Agnes Khan's horror; docs/khan/HORROR18.md). Darley's.
//
// Her gate's the first one that opens, and it's the only one. She gets a few seconds, and then the others are let out behind her. The course goes into the school, and in there it doesn't always go where it went a
// moment ago: she runs into a dead end, and when she turns around there are more ways out than there were. The pieces are in turf_course.js, and all of them are normal walking for maze.js, only faster.
//
//   lead     how many seconds the field's behind her. Every meter that's new gives her some, and it goes down all the time. At nothing they go over her, and she's lost (never with Gentler horror)
//   orders   the goddesses take turns, and then they don't. When she does what one of them says, the music's all right again for a while, and that's shorter every time. It doesn't matter which one of them it was
//   rest     there's one thing at a time (§8). Whatever's next waits until it's been quiet for long enough (GAP), and if she's in another place by then, it doesn't happen. At the end it all happens at once
//   seed     the same one's always the same course: which rooms, which side, which way's right (route)
//
//   → { how: 'won' | 'lost', wrong, obeyed, took: how many seconds, by: how many lengths, at: where she lost }
import { clear, btn, h, win } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { goal, flatGoal } from '../goal.js';
import { pa, flatPa, SPOKEN } from '../pa.js';
import { recall } from '../recall.js';
import { seeded } from '../places.js';
import { gentle, coarse, dist, bearing, panOf, wrap, clamp, ease } from '../view.js';
import { LONG } from '../whisper.js';
import { course } from './turf_course.js';

snd.add({
  turfgalop: { file: 'turf18', v: 1, takes: [[0.12, 50.324]], loop: [0.12, 50.444] }, turfslam: { file: 'turf18', v: 1, takes: [[50.564, 2.2], [52.884, 2.2], [55.204, 2.2], [57.524, 1.605]] },
  turfover: { file: 'turf18', v: 1, takes: [[59.249, 16.3]] }, turfnear: { file: 'turf18', v: 1, takes: [[75.669, 6.1]], loop: [75.669, 81.769] }, turflatch: { file: 'turf18', v: 0.9, takes: [[81.889, 0.737]] },
  turfboots: { file: 'exam18', v: 0.9, takes: [[0.1, 0.62], [0.84, 0.62], [1.58, 0.62], [2.32, 0.62], [3.06, 0.6], [3.78, 0.6], [4.5, 0.6], [5.22, 0.62]] }, // the ones from the exam
});

// ───────────────────────── the way ─────────────────────────
const SIDES = ['left', 'right']; const WAYS = ['left', 'right', 'on']; const other = (s) => (s === 'left' ? 'right' : 'left'); const sg = (s) => (s === 'left' ? -1 : 1);
export function route(seed) {
  const r = seeded(seed * 7 + 31); for (let i = 0; i < 5; i++) r(); const side = () => SIDES[r() < 0.5 ? 0 : 1]; const rooms = ['classroom', 'music', 'science', 'library']; for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [rooms[i], rooms[j]] = [rooms[j], rooms[i]]; }
  const three = ['left', 'on', 'right']; const x1 = side(); const x2 = three[Math.floor(r() * 3)]; const x2b = three[Math.floor(r() * 3)]; return { rooms, d: Array.from({ length: 7 }, side), x1, x2, x2b, x6: side(), x6b: three[Math.floor(r() * 3)], cloth: 3 + Math.floor(r() * 6), three };
}
// What each part of it is, and what comes after it. K: turf_course.js
function parts(K, R) {
  const dead = (i, o = {}) => ({ side: sg(R.d[i]), ...o }); const S = {}; const put = (id, f, next) => { S[id] = () => { const s = f(); s.next = next || {}; return s; }; }; const wrong2 = R.three.filter((w) => w !== R.x2);
  put('out', () => K.outside(), { out: 'foyer' }); put('foyer', () => K.foyer(), { out: 'h1' }); put('h1', () => K.hall({ n: 7, mouth: 'doors', end: 'doors' }), { out: 'b1' }); put('b1', () => K.bend(R.rooms[0]), { out: 'h2' });
  put('h2', () => K.hall({ n: 12, mouth: 'doors' }), { out: 'd1' }); put('d1', () => K.dead(dead(0)), {}); put('x1', () => K.cross({ on: true, [R.x1]: true }), { on: 'w1', [R.x1]: 'h3' }); put('w1', () => K.hall({ n: 2, end: 'shut', things: false, rails: false }), {});
  put('h3', () => K.hall({ n: 7, end: 'doors', signs: [[-23.9, '400']] }), { out: 'b2' }); put('b2', () => K.bend(R.rooms[1]), { out: 'h4' }); put('h4', () => K.hall({ n: 6, mouth: 'doors', signs: [[-31.9, '200']] }), { out: 'd6' }); put('d6', () => K.dead(dead(6, { b: 6, end: 'doors' })), {}); put('h4b', () => K.hall({ n: 1, end: 'doors', kinds: ['lockers'] }), { out: 'up' }); put('up', () => K.stairs(), { out: 'big' }); put('big', () => K.big(), { out: 'h5' });
  // The boards count up in this one, and then there aren't any more of them, and it still goes on.
  put('h5', () => K.hall({ n: 13, mouth: 'doors', end: 'doors', signs: Array.from({ length: 8 }, (_, i) => [-3.9 - i * 8, `${200 * (i + 1)}`]) }), { out: 'pool' }); put('pool', () => K.pool(), { out: 'hp' }); put('hp', () => K.hall({ n: 11, mouth: 'doors' }), { out: 'd2' }); put('d2', () => K.dead(dead(1, { end: 'cork' })), {}); put('x2', () => K.cross({ left: true, on: true, right: true }), { [R.x2]: 'h8', [wrong2[0]]: 'w2a', [wrong2[1]]: 'w2b' });
  put('w2a', () => K.dead(dead(2, { rails: false, b: 5, end: 'red' })), {}); put('w2b', () => K.dead(dead(3, { rails: false, b: 5 })), {}); put('x2b', () => K.cross({ [R.x2b]: true }), { [R.x2b]: 'h8' }); put('h8', () => K.hall({ n: 8, end: 'doors' }), { out: 'b4' }); put('b4', () => K.bend(R.rooms[3]), { out: 'h9' }); put('h9', () => K.hall({ n: 8, mouth: 'doors', end: 'doors' }), { out: 'chairs' }); put('chairs', () => K.chairs(), { out: 'h7' });
  // h7 and b3 again, and again. It only stops when she turns around: then it's lx that's behind her (turf.js, ring).
  const same = () => K.hall({ n: 3, mouth: 'doors', end: 'doors', kinds: ['rooms', 'lockers', 'plain'], as: 5 }); put('h7', same, { out: 'b3' }); put('b3', () => K.bend(R.rooms[2]), { out: 'lp' }); put('lp', same, { out: 'lb' }); put('lb', () => K.bend(R.rooms[2]), { out: 'lp' });
  put('lx', () => K.hall({ n: 3, mouth: 'doors', kinds: ['plain', 'lockers', 'plain'], things: false }), { out: 'x6' }); put('x6', () => K.cross({ left: true, right: true }), { [R.x6]: 'h10', [other(R.x6)]: 'w3' }); put('w3', () => K.dead(dead(5, { rails: false, b: 5, end: 'red' })), {}); put('x6b', () => K.cross({ [R.x6b]: true }), { [R.x6b]: 'h10' }); put('h10', () => K.hall({ n: 7, end: 'doors' }), { out: 'gym' }); put('gym', () => K.gym(R.cloth), { out: 'q1' });
  put('q1', () => K.hall({ n: 5, mouth: 'doors', end: 'doors' }), { out: 'q2' }); put('q2', () => K.hall({ n: 7, mouth: 'doors', end: 'doors' }), { out: 'plain' }); put('plain', () => K.ordinary(), { out: 'l1' });
  put('l1', () => K.hall({ n: 3, mouth: 'gate', signs: [[-7.9, '100']] }), { out: 'd3' }); put('d3', () => K.dead(dead(4, { end: 'post' })), {}); put('x3', () => K.cross({ left: true, right: true }), { left: 'o1', right: 'o1' }); put('o1', () => K.hall({ n: 2, over: true, kinds: ['rooms', 'lockers'] }), { out: 'd4' }); put('d4', () => K.dead(dead(5, { end: 'cork' })), {});
  put('x4', () => K.cross({ left: true, on: true, right: true }), { left: 'y4', on: 'y4', right: 'y4' }); put('y4', () => K.hall({ n: 1, kinds: ['lockers'] }), { out: 'box' }); put('box', () => K.box(), { out: 'tw' }); put('tw', () => K.hall({ n: 5, end: 'doors', roll: true, things: false, kinds: ['rooms', 'plain', 'lockers', 'rooms', 'plain'] }), { out: ['big2', 'out'] });
  put('big2', () => K.big({ back: true }), { in: 'y6' }); put('y6', () => K.hall({ n: 1, mouth: 'doors', kinds: ['rooms'] }), { out: 'd5' });
  put('d5', () => K.dead(dead(3, { a: 4, b: 4 })), {}); put('x5', () => K.cross({ left: true, on: true, right: true }), { left: 'y5', on: 'y5', right: 'y5' }); put('y5', () => K.hall({ n: 1, end: 'small', kinds: ['plain'] }), { out: 'dorm' }); put('dorm', () => K.dorm(54), { out: 'room' }); put('room', () => K.room(), {}); put('stub', () => K.stub(), {}); return S;
}
const TWICE = ['h8', 'lp', 'lb', 'h10', 'o1', 'd4', 'y4', 'y4', 'box', 'box', 'y5', 'y5', 'dorm', 'dorm', 'stub']; // where there's more than one way to the same place, it has to be there more than once
const BEHIND = { d1: 'x1', d6: 'h4b', d2: 'x2', w2a: 'x2b', w2b: 'x2b', w3: 'x6b', d3: 'x3', d4: 'x4', d5: 'x5' }; // what's behind her in a dead end, once she can't see it
const ACT = { out: 0, foyer: 0, h1: 0, b1: 0, h2: 1, d1: 1, x1: 1, w1: 1, h3: 1, b2: 2, h4: 2, d6: 2, h4b: 2, up: 2, big: 3, h5: 3, pool: 3, hp: 3, d2: 3, x2: 3, w2a: 3, w2b: 3, x2b: 3, h8: 3, b4: 3, h9: 3, chairs: 4, h7: 4, b3: 4, lp: 4, lb: 4, lx: 4, x6: 4, w3: 4, x6b: 4, h10: 5, gym: 5, q1: 5, q2: 5, plain: 5 };
// How worn out the music is in each part, how loud it is, how fast she has to be to stay as far ahead as she is, and how far ahead she can be.
const WEAR = [0, 0.03, 0.1, 0.28, 0.46, 0.64, 0.88]; const LOUD = [0.2, 0.2, 0.24, 0.3, 0.38, 0.48, 0.68]; const FAR = [0.25, 0.3, 0.45, 0.7, 0.9, 1, 1]; const PAR = [2.6, 2.8, 3.0, 3.15, 3.25, 3.35, 3.8]; const CAP = [17, 17, 16.5, 15.5, 14.5, 13, 10];
const GAP = [20, 20, 20, 20, 13, 10, 0]; // for how long it's been quiet before anything else happens, in seconds
const CLEAN = [22, 18, 15, 12, 10, 8, 6, 5, 4, 3]; // for how long the music's all right again, in seconds
const SLAM = new Set(['q1', 'q2', 'plain']); const LAST = { l1: 9.5, d3: 9, x3: 7.5, o1: 7, d4: 6.5, x4: 6, y4: 6, box: 6.5, tw: 6, big2: 5.5, y6: 5, d5: 5.5, x5: 4.5, y5: 4, dorm: 3.6 }; // it's less and less at the end
const LENGTH = 1.6; // lengths in a second

export function turfWidget(io, spec) {
  const R = route(spec.seed || 1); const soft = gentle(); let K = null; let S = null; const segs = {}; for (const id of [...Object.keys(ACT), 'l1', 'd3', 'x3', 'o1', 'd4', 'x4', 'y4', 'box', 'tw', 'big2', 'y6', 'd5', 'x5', 'y5', 'dorm', 'room', 'stub']) segs[id] = (E) => { K ||= course(E.G, spec.seed || 1); S ||= parts(K, R); return S[id](); };
  const st = { lead: 14, race: false, home: 0, over: false, wrong: 0, n: 0, clean: 0, wear: 0, act: 0, v: 0, took: 0, told: 0, free: 0, quiet: false, last: -9, laps: 0 }; let P = null; let g = null; let tag = null; let music = null; let far = null; let near = null; let was = null; let last = null; const seen = new Set(); const later = []; let O = []; let rattle = 3; let stuck = 0;
  let now = 0; const wait = (t, f) => later.push({ t, f });
  // One thing at a time: st.free is when the last one's over.
  const busy = (secs) => { st.free = Math.max(st.free, now + secs); }; const rest = () => now - st.free >= GAP[st.act]; const say = (who, text, o = {}) => { busy(Math.max(1.5, text.length * 0.068)); P.say(who, text, { v: 0.7, ...o }); }; const khan = (E, text) => { busy(LONG(text) / 1000); E.W.say(text); };
  // An order: it's heard, it's written, and she's got a few seconds to do it.
  const tell = (E, who, key, { text = SPOKEN[key], over = st.act > 4, pan = 0 } = {}) => { if (!over) P.stop(); say(who, text, { order: key, over, pan, v: 0.62 + 0.06 * st.act, rate: 1 - 0.025 * st.act }); O.push({ key, t: WAYS.includes(key) ? 9 : 5.5, yaw: E.cam.yaw, y: E.cam.y, k: 0 }); };
  const once = (k, f) => { if (!seen.has(k)) { seen.add(k); f(); } };
  const obey = (E) => { if (E.t - st.last < 4) return; st.last = E.t; st.clean = CLEAN[Math.min(st.n, CLEAN.length - 1)]; st.n += 1; if (st.race) st.lead += 1.5; if (st.act > 2 && st.act < 6 && st.wear > 0.2) once('creepy', () => wait(1.6, () => khan(E, 'It gets better when I do what they say. That’s not creepy at all.'))); };
  const DID = { faster: () => st.v > 3.3, run: () => st.v > 3.3, keep: () => st.v > 3.0, go: () => st.v > 2, out: () => st.v > 3.3, now: () => st.v > 3.3, stop: () => st.v < 0.25, still: () => st.v < 0.25, climb: (E, o) => E.cam.y > o.y + 0.9, up: (E, o) => E.cam.y > o.y + 0.9, turn: (E, o) => Math.abs(wrap(E.cam.yaw - o.yaw)) > 2, back: (E, o) => Math.abs(wrap(E.cam.yaw - o.yaw)) > 2, wrong: (E, o) => Math.abs(wrap(E.cam.yaw - o.yaw)) > 2 };
  const heed = (E, dt) => { for (const o of O) { o.t -= dt; const f = DID[o.key]; if (f?.(E, o)) { o.k += dt; if (o.k > (['turn', 'back', 'wrong', 'climb', 'up'].includes(o.key) ? 0 : 0.9)) { o.t = 0; obey(E); } } } O = O.filter((o) => o.t > 0); }; const went = (E, p) => { const o = O.find((q) => q.key === p); if (o) { O.splice(O.indexOf(o), 1); obey(E); } };

  // ── what happens where ──
  // [how far into it she is, what, and whether it's got to be now]. Each one's only once, however often she comes by, and the others wait until it's quiet, for as long as she's in there.
  const W = (text) => (E) => khan(E, text); const all = (...l) => (E) => l.forEach(([who, key, text, pan], i) => wait(i * 0.45, () => (key ? tell(E, who, key, { text: text || SPOKEN[key], pan: pan || 0, over: true }) : say(who, text, { over: true })))); const [D, G, B] = ['darley', 'godolphin', 'byerley'];
  const mows = (E) => once('mows', () => khan(E, 'Who the hell mows this?')); const right = (E, who, key) => tell(E, who, key, { text: key === 'on' ? 'Straight on.' : SPOKEN[key] });
  const CUES = {
    x1: [[0, W('That way wasn’t there. I just came through here.'), true]],
    h3: [[0.4, mows]], h4: [[0.1, mows]],
    up: [[0.77, (E) => { busy(5); snd.play('swell', { v: 0.7 }); st.cheer = 5; say(D, 'First! You’re first! I told all of them that you would be!'); wait(9, () => { if (E.cur.id === 'up' || E.cur.id === 'big') tell(E, B, 'keep', { text: 'That was the wrong post. Keep moving.' }); }); }, true]],
    h5: [[0.3, W('It said two hundred when I came in. Why’s it going up?')]],
    x2: [[0, (E) => right(E, B, R.x2), true]], w2a: [[0.3, () => say(B, R.x2 === 'on' ? 'I said straight on.' : `I said ${R.x2}.`), true]], w2b: [[0.3, () => say(B, 'Are you deaf, greenhorn?'), true]],
    h9: [[0.1, () => say(G, 'They’re getting closer. I don’t want them to hurt you.')]],
    chairs: [[0.05, () => say(D, 'Look who’s come to watch you!')]],
    x6: [[0, (E) => right(E, D, R.x6), true]],
    gym: [[0, () => { say(B, 'Where’s your number, greenhorn? You don’t get out of here without a number.'); g.set('Find the number 1.'); }, true]],
    q2: [[0.08, W('Stop slamming the fucking doors!'), true]],
    plain: [[0.12, W('It’s stopped.'), true]],
    l1: [[0.05, () => say(D, 'It’s only a hundred meters. Anybody can do a hundred meters.')]],
    d3: [[0.4, () => say(B, 'Does that look like the end to you?')]],
    x3: [[0, all([D, 'left', '', -0.7], [G, 'right', '', 0.7], [B, 'go'])]],
    o1: [[0.05, W('Oh, that’s disgusting. I’m on the ceiling.')]],
    d4: [[0.26, all([B, 'wrong'], [D, 'wrong'], [G, 'back'])]],
    x4: [[0, all([D, 'right', '', 0.7], [B, 'left', '', -0.7], [G, 'stop'])]],
    y4: [[0.3, () => say(B, 'I’ve buried better runners than you.', { over: true })]],
    box: [[0.3, all([D, 'turn'], [G, 'turn', '', 0.6])], [0.5, all([B, 'turn', '', -0.6])], [0.56, W('I did turn around!')]],
    tw: [[0.04, () => say(D, 'I gave you those legs!', { over: true })], [0.45, all([B, 'faster'], [G, 'stop'])]],
    big2: [[0.09, all([D, 'wrong'], [B, 'faster', '', 0.5])], [0.27, () => say(D, 'There are eleven girls back there, and all of them want it more than you do!', { over: true })], [0.5, () => say(G, 'They’re going to step on you. They stepped on the last one, too.', { over: true })], [0.7, all([B, 'faster', 'I don’t want to hear about your legs, greenhorn. Faster.'], [D, 'faster', '', 0.5], [G, 'run', '', -0.6])], [0.85, W('Shut up, shut up, shut up!')]],
    d5: [[0.24, all([G, 'back'], [B, 'back', '', 0.6], [D, 'turn', '', -0.6])]],
    x5: [[0, all([B, 'right', '', 0.7], [D, 'left', '', -0.7], [G, 'keep'])]],
    dorm: [[0.05, all([D, 'faster'], [B, 'faster', '', 0.7], [G, 'faster', '', -0.7])], [0.4, all([B, 'now'], [G, 'keep', '', -0.5], [D, 'late', '', 0.5])], [0.72, all([D, 'faster'], [G, 'faster', '', 0.6], [B, 'faster', '', -0.6])]],
  };

  // How far she's got through the piece that she's in, from 0 to 1.
  const along = (s, cam) => { let b = s.d ?? 0; let q = 1e9; for (let d = Math.max(0, b - 4); d <= Math.min(s.way.len, b + 6); d += 0.4) { const p = s.way.at(d, 0); const k = Math.hypot(p.x - cam.x, p.z - cam.z); if (k < q) [q, b] = [k, d]; } s.d = b; return b / s.way.len; };
  // Where the others are, as seen from her: the way that she's come, or on the other side of what she's turned away from.
  const behind = (s) => (s.way && !s.dead ? s.way.at(clamp((s.d || 0) - (s.rev ? -1 : 1) * Math.max(3, st.lead * 4), 0, s.way.len)) : !s.back ? s.ports.in : s.way ? s.way.at(s.way.len) : s.ports.out);
  const far1 = (s, cam) => { if (s.dead) { const k = along(s, cam); return s.back ? 0.5 + 0.5 * (1 - k) : 0.5 * k; } if (s.way) return s.rev ? 1 - along(s, cam) : along(s, cam); if (s.box) return s.k === 0 ? 0.42 * clamp(-cam.z / 11, 0, 1) : s.k === 1 ? 0.5 : 0.6 + 0.4 * clamp((-cam.z - 11) / 5, 0, 1); if (s.hub || s.paddock) return 0; if (s.what) { const e = s.ports.out; const [a, b] = [dist(cam, 0, 0), dist(cam, e.x, e.z)]; return a / (a + b); } return clamp(-cam.z / s.len, 0, 1); };
  const shade = (s, k) => { if (s.dk === k) return; s.dk = k; for (const it of s.items) for (const q of [it, it.hand]) if (q?.k0) q.tint = [q.k0 * k, q.k0 * k, q.k0 * k]; for (const l of s.lights) { l.i0 ??= l.i; l.i = l.i0 * k; } };

  // ── they've caught up with her ──
  // She's lying on her face and it's dark. There's only grass.
  const lose = (E) => {
    st.over = true; const s = E.cur; E.stop(); E.C.look = false; E.offer(null); g.clear(); tag.hidden = true; P.stop(); E.W.drop(); far?.stop(0.8); near?.stop(0.8); const t0 = E.t; const cam = E.cam; const [y0, p0] = [cam.yaw, cam.pitch]; snd.play('turfover', { v: 1, skip: 7.7 }); wait(0.9, () => music?.stop(0.25)); if (E.calm) E.S.say('Something hits you between the shoulders, and you’re lying on your face. They go over you.', { ms: 3000 }); const eye0 = s.eye;
    if (!E.calm) s.eye = () => 1.5 - 1.26 * ease((E.t - t0 - 0.7) / 0.3);
    lose.step = () => { const t = E.t - t0; if (!E.calm) { const k = ease((t - 0.68) / 0.26); cam.roll = 0.5 * k; cam.pitch = p0 + (-0.75 - p0) * k; cam.yaw = y0 + 0.3 * k; if (t > 0.7 && t < 2.2) E.V.body.kick({ y: (Math.random() - 0.5) * 0.05, roll: (Math.random() - 0.5) * 0.05 }); } shade(s, 1 - 0.86 * ease((t - 0.5) / 0.35)); if (t > (E.calm ? 3 : 2.3) && !lose.done) { lose.done = true; s.eye = eye0; E.end({ how: 'lost', wrong: st.wrong, obeyed: st.n, took: Math.round(st.took), by: 0, at: s.id }, 2600); } };
  };
  // ── she's there ──
  const lie = (E) => { if (st.over) return; st.over = true; E.offer(null); g.clear(); E.stop(); snd.play('bedspring', { v: 0.6 }); const { cam, cur } = E; const c0 = { ...cam }; const t0 = E.t; const res = { how: 'won', wrong: st.wrong, obeyed: st.n, took: Math.round(st.took), by: st.by }; if (E.calm) { E.end(res, 1600); return; } E.C.look = false; cur.walls = []; E.rewall(); const b = cur.bed; cur.eye = () => 1.5 - 0.72 * ease((E.t - t0) / 1.1); const yaw = c0.yaw + wrap(Math.PI - c0.yaw); lose.step = () => { const k = ease((E.t - t0) / 1.2); cam.x = c0.x + (b.x - c0.x) * k; cam.z = c0.z + (b.z - 0.6 - c0.z) * k; cam.yaw = c0.yaw + (yaw - c0.yaw) * k; cam.pitch = c0.pitch + (0.95 - c0.pitch) * k; if (E.t - t0 > 2.4 && !lose.done) { lose.done = true; cur.eye = null; E.end(res, 1800); } }; };
  const find = (E, key, text) => { recall.find('turf', key); seen.add(key); E.S.say(text, { ms: 6800 }); };

  return maze(io, spec, {
    label: 'A race track at night. It goes into the school.', start: 'out', from: { x: -6.42, z: -0.7, yaw: 0, pitch: 0 }, glass: null, segs, stub: 'stub', all: [...Object.keys(segs).filter((k) => k !== 'out'), ...TWICE], speed: coarse() ? 4.4 : 3.18,
    begin(E) {
      g = goal(E); P = pa(E); tag = h('p.turf-lead', { 'aria-hidden': 'true' }); tag.hidden = true; E.root.append(tag); if (coarse()) E.C.slow = 1; E.cam.x = E.cur.lane; snd.ready('turfgalop', 'turfslam', 'turfover', 'turfnear', 'pack', 'gate', 'orders', 'swell'); st.free = 0; lose.step = null; lose.done = false;
      E.V.onEnd(() => { music?.stop(0.4); far?.stop(0.3); near?.stop(0.3); }); if (window.WFS?.test) window.WFS.turf = { R, st, get orders() { return O; }, find: seen, lose: () => { st.lead = -9; }, lie: () => lie(E) };
    },
    step(E, dt) {
      now = E.t; const { cur, cam } = E; const id = cur.id; if (!st.t0) { st.t0 = true; drone.cut?.(0.5); music = snd.worn('turfgalop', { v: 0.0001, wear: 0 }); far = snd.loop('pack', { v: 0 }); near = snd.loop('turfnear', { v: 0 }); wait(0.6, () => say(D, 'Good evening, everybody! Khan’s going first tonight, because I like her. Music, please!')); wait(9, () => { P.stop(); tell(E, D, 'go'); open(E); }); }
      for (let i = later.length - 1; i >= 0; i--) { const l = later[i]; l.t -= dt; if (l.t <= 0) { later.splice(i, 1); if (!st.over || l.f === st.end) l.f(); } } P.step(dt); g.step(dt); lose.step?.(); if (st.over) return;
      const d = last && last[2] === cur ? Math.hypot(cam.x - last[0], cam.z - last[1]) : st.v * dt; last = [cam.x, cam.z, cur]; st.v += (d / Math.max(dt, 1e-3) - st.v) * (1 - Math.exp(-dt * 7)); if (st.race) st.took += dt;
      if (cur !== was) arrive(E, cur); const p = far1(cur, cam); const quiet = cur.quiet && !st.home; const act = st.act;
      // Ground that she hasn't been over yet. Backwards it's worth nothing, and neither is a wrong way.
      if (p > (cur.best ?? 0)) { const more = p - (cur.best || 0); cur.best = p; stuck = 0; g.got(); if (st.race && !cur.old && !/^w\d/.test(id)) st.lead += more * (cur.dead ? 2 * cur.way.len : cur.len) / (PAR[act] * (soft ? 0.7 : 1)); } else stuck += dt; for (const [i, c] of (CUES[id] || []).entries()) if (cur.best >= c[0] && !seen.has(`${id}${i}`) && (c[2] || rest())) { seen.add(`${id}${i}`); c[1](E); }
      heed(E, dt); doors(E, dt); if (BEHIND[id] && !cur.back) { if (cur.around(E)) { cur.back = true; E.swap(cur, 'in', BEHIND[id]); busy(0.5); } else if (stuck > 3.5 && st.race) once(`help ${id}`, () => tell(E, [D, D, G, B, D, B, B][act], 'turn')); }
      if (cur.out) outside(E); if (cur.paddock) paddock(E); if (quiet) stall(E, dt); if (id === 'lp') { lap(E, cur); ring(cur, E); } if (cur.room) { room(E, dt); return; } if (cur.shoes || cur.card) { const [q, key, label] = cur.shoes ? [cur.shoes, 'shoes', 'LOOK AT THE SHOES'] : [cur.card, 'card', 'PICK UP THE CARD']; if (!seen.has(key) && dist(cam, q.x, q.z) < 1.5) E.offer(label, () => { E.offer(null); find(E, key, key === 'shoes' ? 'Your own running shoes are on top of the shelf, with grass on them. You’ve got them on.' : 'It’s the card for tonight’s race. You’re number 1. There are eleven more numbers under yours, and there aren’t any names next to them.'); }); else if (!seen.has(key)) E.offer(null); }
      // The field.
      if (st.race && !quiet) { const cap = (cur.paddock ? 26 : LAST[id] ?? CAP[act]) * (soft ? 1.5 : 1); st.lead -= dt * (st.lead < 4 ? 0.72 : 1) * (soft ? 0.7 : 1); if (st.lead > cap) st.lead = Math.max(cap, st.lead - dt * 4); if (soft) st.lead = Math.max(3.5, st.lead); else if (act < 2) st.lead = Math.max(2.5, st.lead); if (st.lead <= 0) { lose(E); return; } }
      sound(E, dt, quiet); const n = Math.max(1, Math.round(st.lead * LENGTH)); tag.hidden = !st.race || quiet; if (!tag.hidden && tag.n !== n) { tag.n = n; tag.textContent = n === 1 ? 'First by a length' : `First by ${n} lengths`; tag.classList.toggle('close', st.lead < 5); }
      if (stuck > 16 && st.race) { stuck = 0; khan(E, cur.dead && cur.back ? 'Turn around, you idiot.' : cur.paddock ? 'It’s got to be one of these.' : quiet ? 'There’s only one way out of here.' : 'Come on, feet. Any way’s better than none.'); }
    },
  });

  function open(E) { const s = E.cur; if (s.id !== 'out') return; snd.play('gate', { v: 0.5, take: 0 }); st.open = E.t; s.shut(E, false); st.race = 0; g.set('Get to the finishing post.'); }
  function outside(E) {
    const s = E.cur; if (st.open == null) return; const k = ease((E.t - st.open) / 0.22); if (st.k !== k) { st.k = k; s.gate(0, k); } const d = s.d || 0;
    // The others are let out once she's gone, or when she's been standing there for a while.
    if (!st.race && (d > 80 || E.t - st.open > 23)) { st.race = true; st.lead = CAP[0]; s.gate(null, 1); snd.play('gate', { v: 0.42, take: 1, far: 1400 }); say(D, 'And there go the other eleven!'); }
  }
  function arrive(E, s) {
    if (was && was !== s) { const p = Object.keys(was.links).find((q) => was.links[q].seg === s); if (was.hub && p) { went(E, p); O = O.filter((o) => !WAYS.includes(o.key)); } } const first = !seen.has(`in ${s.id}`); s.old = !first && !(s.id === 'lp' && st.laps < 2); seen.add(`in ${s.id}`); if (first || s.dead || s.box || s.id === 'lp') { s.best = 0; s.d = s.rev ? s.way.len : 0; } if (s.id === 'lp') { st.laps += 1; s.told = false; } s.back = false; shade(s, 1); was = s; st.act = ACT[s.id] ?? 6; stuck = 0; if (/^w\d/.test(s.id) && first) st.wrong += 1; if (first && s.hub && st.race && !/b$/.test(s.id)) st.lead += 1; if (s.id !== 'gym' && s.id !== 'plain' && st.race) g.set('Get to the finishing post.'); E.offer(null); if (s.id === 'gym' && first) st.lead += 14;
  }
  // The same corridor and the same room, for as long as she keeps going, and each time that she's at the chair somebody says something. Once the door's shut behind her there's something else on the other side of it.
  function lap(E, s) { if (s.told || s.best < 0.62) return; s.told = true; const n = st.laps; if (n === 1) khan(E, 'Wait. I’ve been past that chair.'); else if (n % 2) tell(E, D, 'wrong', { text: 'Wrong way, darling. Turn around.' }); else tell(E, B, 'turn'); }
  function ring(s, E) { const D = s.ports.in.door; if (!s.back && s.links.in && D && D.k < 0.01 && -E.cam.z > 3 && E.unseen('in')) { s.back = true; E.swap(s, 'in', 'lx'); } }
  // The doors swing open when she runs into them, and they fall shut behind her. Some of them don't fall.
  function doors(E) {
    const { cur, cam } = E; for (const p in cur.ports) { const a = cur.ports[p]; const D = a.door; if (!D || !cur.links[p] || (cur.quiet && p === 'out')) continue; const d = dist(cam, a.x, a.z); if (!D.open && !D.locked && !D.shut && d < 2.3 && Math.abs(bearing(cam, a.x, a.z)) < 1.15) { D.dir = (p === 'in' ? -1 : 1) * (a.flip ? -1 : 1); Object.assign(D, { open: true, t: 0, q: 0.4, secs: 0.42 }); snd.play('swing', { v: 0.5, rate: 0.95 + Math.random() * 0.1 }); E.V.body.kick({ f: 0.05, pitch: -0.05 }); }
      if (p === (cur.rev ? 'out' : 'in') && D.open && !D.shut && d > (SLAM.has(cur.id) ? 1.9 : 2.8) && D.k > 0.9) { const pan = panOf(bearing(cam, a.x, a.z)); if (SLAM.has(cur.id) && !soft) { E.shut(D, { secs: 0.16, ends: null }); busy(1.6); snd.play('turfslam', { v: 0.95, pan, at: 0.09 }); if (!E.calm) wait(0.14, () => E.V.body.kick({ y: -0.12, pitch: 0.05 })); } else E.shut(D, { secs: 0.75, ends: 'swing', v: 0.28, pan }); } }
  }
  function paddock(E) {
    const s = E.cur; const m = s.mine; if (s.took) return; if (dist(E.cam, m.x, m.z) < 1.5) E.offer('PUT THE NUMBER ON', () => { E.offer(null); s.took = true; m.it.on = false; s.ports.out.door.locked = false; snd.play('coat', { v: 0.5 }); snd.play('turflatch', { v: 0.8, at: 0.35 }); st.lead += 7; g.set('Get to the finishing post.'); busy(1); }); else E.offer(null);
  }
  // It's quiet in here, until she's standing in the gate. It shuts behind her, and it's too narrow to turn around in, so she can only listen: the lights go out behind her, somebody walks up in boots, and then there's nothing for a while.
  // st.hold: how long she's stood still in it.
  function stall(E, dt) {
    const s = E.cur; const { cam } = E; if (!st.quiet) { st.quiet = true; st.hold = 0; g.set(null); P.stop(); music?.set({ v: 0.0001 }); } if (s.best > 0.72) g.set('Stand in the gate.'); if (st.go || (!st.in && dist(cam, s.stall.x, s.stall.z) > 0.6)) return; stuck = 0;
    if (!st.in) { st.in = E.t; snd.play('turflatch', { v: 0.7 }); s.walls.push({ x: 0, z: s.stall.z + 1.12, hw: 0.7, hd: 0.06, ry: 0 }); E.rewall(); tell(E, 'byerley', 'still', { over: false }); }
    const y = wrap(cam.yaw); const e = Math.sign(y) * 0.45; if (Math.abs(y) < 0.7) st.front = true; if (Math.abs(y) > 0.6) { if (st.front && st.hold > 3) once('eyes', () => { P.stop(); say('byerley', 'Eyes front.'); }); cam.yaw -= st.front && Math.abs(y) > 0.85 ? y - Math.sign(y) * 0.85 : (y - e) * Math.min(1, dt * 9); }
    if (st.v < 0.5 || E.t - st.in > 45) st.hold += dt; const at = (t, k, f) => { if (st.hold > t) once(k, f); };
    for (let i = 0; i < 4; i++) at(6 + i * 1.9, `lamp${i}`, () => { shade(s, (soft ? [0.9, 0.8, 0.72, 0.65] : [0.8, 0.58, 0.38, 0.22])[i]); snd.play('clunk', { v: 0.16 + 0.1 * i, far: 600 + 700 * i }); });
    for (let i = 0; i < 9; i++) at(16 + i * 0.98, `boot${i}`, () => snd.play('turfboots', { v: (0.1 + 0.075 * i) * (soft ? 0.5 : 1), take: i % 8, far: 500 + 420 * i }));
    at(26.5, 'who', () => khan(E, 'There’s somebody behind me.')); at(30.5, 'them', () => { P.stop(); say('byerley', 'Don’t look at them.'); });
    if (st.hold > 34.5) { st.go = true; const D = s.ports.out.door; Object.assign(D, { open: true, t: 0 }); snd.play('gate', { v: 0.6, take: 0 }); st.lead = CAP[6] + 2; st.quiet = false; tell(E, 'byerley', 'again'); s.quiet = false; s.stay = true; D.stay = true; st.act = 6; }
  }
  function room(E, dt) {
    const s = E.cur; const { cam } = E; if (!st.home) { if (cam.z > -0.5) { sound(E, dt, false); return; } st.home = E.t; st.by = Math.max(1, Math.round(st.lead * LENGTH)); st.race = false; tag.hidden = true; later.length = 0; O = []; P.stop(); E.W.drop(); music?.stop(0.03); far?.stop(0.1); near?.stop(0.1); g.set('Lie down.'); for (const p in s.links) shade(s.links[p].seg, 0.25); wait(5, () => khan(E, 'I can’t hear them any more.')); }
    // She can lie down from anywhere in here, however fast she's still going.
    const c = s.clip; const at = dist(cam, c.x, c.z) < 1.8 && Math.abs(bearing(cam, c.x, c.z - 0.3)) < 0.8 && !seen.has('clipboard'); if (at) E.offer('READ THE CLIPBOARD', () => { find(E, 'clipboard', '“Bed 214. Khan, A. Ran in the corridors. There’s grass in her bed.”'); snd.play('clipboard', { v: 0.6, take: 0 }); }, 'LIE DOWN', () => lie(E)); else E.offer('LIE DOWN', () => lie(E));
  }
  function sound(E, dt, quiet) {
    const { cur, cam } = E; const act = st.act; st.clean -= dt; st.told += dt; if (st.cheer) st.cheer = Math.max(0, st.cheer - dt); const worn = clamp(WEAR[act] + 0.16 * Math.min(1, act / 4) * (1 - Math.exp(Math.min(0, st.clean) / 18)), 0, 1); const to = st.clean > 0 ? WEAR[act] * 0.12 : worn; st.wear += (to - st.wear) * (1 - Math.exp(-dt * (st.clean > 0 ? 4 : 0.9))); const v = quiet ? 0.0001 : (st.race || st.home ? LOUD[act] : 0.16) * ease((E.t - 5.6) / 1.6) * (soft ? 0.55 : 1) * (st.cheer ? 0.35 : 1); music?.set({ v, wear: st.wear });
    if (!st.race || quiet) { far?.set({ v: 0 }); if (!cur.quiet) near?.set({ v: 0 }); return; } const l = st.lead; const back = behind(cur); const pan = panOf(bearing(cam, back.x, back.z)); far?.set({ v: clamp(0.18 + (14 - l) * 0.035, 0.12, 0.6) * FAR[act] * (soft ? 0.6 : 1), pan }); near?.set({ v: 0.85 * clamp((8.5 - l) / 8, 0, 1) ** 1.5 * (soft ? 0.4 : 1), pan });
    // The rails shake, and so does she. Behind her it gets dark, a piece at a time.
    rattle -= dt; if (rattle < 0 && l < 5 && (act > 5 || rest())) { rattle = act > 5 ? 3 + 3 * Math.random() : 12; busy(1); snd.play('railrattle', { v: 0.2 + 0.36 * clamp((5 - l) / 5, 0, 1), pan: panOf(bearing(cam, cam.x + 1, cam.z)) }); } if (l < 4.5 && !E.calm && Math.random() < dt * 9) E.V.body.kick({ y: -0.035 * (4.5 - l) / 4.5, roll: (Math.random() - 0.5) * 0.02 }); if (l < 3 && st.told > 24 && rest()) { st.told = 0; khan(E, ['They’re right behind me!', 'Get off my heels!'][st.close = ((st.close ?? -1) + 1) % 2]); }
    let s = cur; for (let i = 0; i < 3; i++) { s = s.links[s.rev ? 'out' : 'in']?.seg; if (!s || s === cur) break; shade(s, clamp((l - 2.4 + i * -2.6) / 6, 0.1, 1)); }
  }
}

// ───────────────────────── in writing ─────────────────────────
// It's the same course, and she's as far ahead as it says. Looking at things costs a few lengths, and so does the wrong way.
export function turfText(io, spec) {
  return new Promise((resolve) => {
    const R = route(spec.seed || 1); const soft = gentle(); const root = stage(io, 'room'); const log = h('div.kh-say', { 'aria-live': 'polite' }); const by = h('p.turf-lead.flat'); const row = h('div.actions'); const room = (i) => (R.rooms[i] === 'classroom' ? 'classroom that you have math in' : R.rooms[i] === 'library' ? 'library' : `${R.rooms[i]} room`); root.append(win('THE LAST RACE', [by, log, row])); snd.ready('orders'); const music = snd.worn('turfgalop', { v: 0.14, wear: 0 }); let lead = 22; let wrong = 0; let n = 0; let wear = 0; const got = new Set(); const NAME = { left: 'LEFT', right: 'RIGHT', on: 'STRAIGHT ON' };
    const end = (how, at) => { music.stop(how === 'won' ? 0.03 : 0.4); clear(io.stage); resolve({ how, wrong, obeyed: n, took: 480, by: how === 'won' ? Math.max(1, lead) : 0, ...(at ? { at } : {}) }); };
    const show = (lines, acts, { goalIs = 'Get to the finishing post.', v = 0.16 + wear * 0.3, bare = false } = {}) => { music.set({ v: v * (soft ? 0.6 : 1), wear }); by.hidden = bare; by.textContent = lead === 1 ? 'First by a length' : `First by ${lead} lengths`; log.replaceChildren(...[flatGoal(goalIs), ...lines.map((t) => (typeof t === 'string' ? h('p', t) : flatPa(...t)))].filter(Boolean)); row.replaceChildren(...acts.map(([t, f]) => btn(t, f, { cls: 'pixel' }))); };
    const cost = (k, at, then) => { lead -= k; if (soft) lead = Math.max(4, lead); if (lead > 0) { then(); return; } lead = 0; snd.play('turfover', { v: 0.8, skip: 7.7 }); by.hidden = true; music.stop(0.8); show(['The rail next to you starts to hum, and then it jumps up and down on its posts.', 'You don’t get to look around. Something hits you between the shoulders, and you’re lying on your face in the grass with your hands over your head. They go over you, all eleven of them, and it takes a long time.', 'It’s too dark to see anything.'], [['GO ON', () => end('lost', at)]], { goalIs: null, bare: true }); };
    const obey = (k = 2) => { n += 1; lead += k; }; const ok = (then) => () => { obey(); then(); }; const slow = (k, at, then) => () => cost(k, at, then);
    // One more thing that she can look at, if she's got the time for it.
    const look = (key, label, k, text, back) => (got.has(key) ? [] : [[label, () => cost(k, key, () => { got.add(key); recall.find('turf', key); show([text], [['RUN', back]]); })]]);
    const s0 = () => show([['darley', 'Good evening, everybody! Khan’s going first tonight, because I like her. Music, please!'], 'A brass band starts to play over the loudspeakers. It’s an old recording, and it’s the one that they play at every school sports day there’s ever been.', ['darley', 'Go.'], 'Your gate flies open. The other eleven stay shut.'], [['GO', ok(s1)]], { bare: true });
    const s1 = () => show(['You’re around the bend when you hear the bell again behind you, and then a lot of feet.', 'The track goes straight up to the back of the school, and it goes in through the door. There’s grass on the floor in there, all the way to the walls, and there’s a white rail along both sides.', 'You run in past the shelves where everybody leaves their shoes.'], [['RUN', s2], ...look('shoes', 'LOOK AT THE SHOES', 4, 'Your own running shoes are on top of the shelf, with grass on them. You’ve got them on.', s2)]);
    const s2 = () => show([`The course goes through the ${room(0)}, where they’ve pushed all of the furniture up against the walls, and then down a corridor that’s so long that you can’t see the end of it.`, 'The band’s playing. For a while there’s nothing to do except run.'], [['RUN', s3], ['TAKE IT EASY', slow(4, 'h2', s3)]]);
    const s3 = () => show(['You turn a corner, and there’s a wall. The rails go straight into it.'], [['TURN AROUND', ok(s4)], ['PUSH AGAINST THE WALL', slow(5, 'd1', () => show(['It’s a wall. It’s got paint on it, and the paint’s dry.'], [['TURN AROUND', s4]]))]]);
    const fork = (at, lines, ways, good, then, miss) => { const go = (w) => () => { if (!good || w === good) { obey(good ? 2 : 0); then(); return; } wrong += 1; cost(9, at, () => miss(w)); }; show(lines, ways.map((w) => [NAME[w], go(w)])); };
    const s4 = () => fork('x1', [`You came through here ten seconds ago, and it was only a corridor. Now there’s another one that goes off to the ${R.x1}, and that’s where the rail goes.`], R.x1 === 'left' ? ['left', 'on'] : ['on', 'right'], R.x1, s5, () => show(['It’s the way that you came in by. There’s a door across it now, and it’s locked.'], [['GO BACK', s5]]));
    const s5 = () => { wear = 0.1; show([`You go past a board that says 400, and then through the ${room(1)}, and then past a board that says 200.`, 'You come around a corner, and there’s a door in the middle of a wall. It hasn’t got a handle.'], [['TURN AROUND', ok(s5b)], ['KNOCK', slow(5, 'd6', s5b)]]); };
    const s5b = () => show(['The corridor behind you was a lot longer when you came through it. There are stairs at the end of it now, and there’s grass on each of the steps. You can see the finishing post at the top of them.'], [['RUN UP THE STAIRS', ok(s6)], ['HOLD ON TO THE HANDRAIL', slow(5, 'up', s6)]]);
    const s6 = () => show(['You go past the post, and there’s so much cheering that you put both of your arms up.', ['darley', 'First! You’re first! I told all of them that you would be!'], 'The cheering stops. Your arms are still up.', ['byerley', 'That was the wrong post. Keep moving.']], [['KEEP MOVING', ok(s7)], ['ARGUE WITH HER', slow(6, 'up', s7)]]);
    const s7 = () => { wear = 0.28; show(['The door behind the post goes into a room that’s as big as the whole track. The ceiling’s so high that the lamps look like matches. You’re on the second floor.', 'On the other side of it there’s a corridor. The first board says 200. The next one says 400, and the one after that says 600. The last one says 1600, and the corridor still goes on.'], [['RUN', s8], ['GO BACK AND COUNT THEM AGAIN', slow(9, 'h5', s8)]]); };
    const s8 = () => show(['You run through a pair of doors, and you’re at the swimming pool. The water’s gone. The grass goes over the edge and all the way down to the deep end, and the ropes between the lanes are over your head.'], [['RUN DOWN INTO IT', ok(s8b)], ['USE THE LADDER', slow(5, 'pool', s8b)]]);
    const s8b = () => show(['There’s a door in the wall of the deep end, and there’s another corridor behind it. You turn a corner, and there’s a wall.'], [['TURN AROUND', ok(s9)], ['PUSH AGAINST THE WALL', slow(5, 'd2', s9)]]);
    const s9 = () => fork('x2', ['There was one corridor behind you. There are three now, and only one of them’s got a rail in it.', ['byerley', R.x2 === 'on' ? 'Straight on.' : SPOKEN[R.x2]]], R.three, R.x2, s9b, () => show(['It goes around a corner, and there’s a wall.', 'You go back, and there’s only one corridor left to go down.'], [['RUN', s9b]]));
    const s9b = () => { wear = 0.46; show(['The band’s gone flat. It only sounds right for a bit when you’ve done what they say.', `Behind the ${room(3)} there’s a stand, five steps high, and there’s a chair on it for each girl in the school. The chairs are looking at the wall across from them. By the time you’ve gone past, all of them are looking at you.`, ['darley', 'Look who’s come to watch you!']], [['RUN', s9c], ...look('card', 'PICK UP THE RACE CARD', 4, 'It’s the card for tonight’s race. You’re number 1. There are eleven more numbers under yours, and there aren’t any names next to them.', s9c)]); };
    const s9c = () => show(['You go past a chair that’s lying on its side in the grass.', `The course goes through the ${room(2)}. Behind that there’s a corridor, and there’s a chair lying on its side in the grass.`, ['byerley', 'Turn around.']], [['TURN AROUND', ok(s9d)], ['KEEP GOING', slow(8, 'lp', () => show([`You run through the ${room(2)} again. There’s a corridor behind it. It’s the same fucking chair.`, ['darley', 'Wrong way, darling. Turn around.']], [['TURN AROUND', ok(s9d)]]))]]);
    const s9d = () => fork('x6', [`You go back through the door that you came in by, and it doesn’t go to the ${room(2)} any more. There’s a corridor to the left and one to the right, and there’s only a rail in one of them.`, ['darley', SPOKEN[R.x6]]], SIDES, R.x6, s10, () => show(['It goes around a corner, and there’s a wall.', 'You go back, and there’s only one way left to go.'], [['RUN', s10]]));
    const s10 = () => { wear = 0.6; show([['godolphin', 'They’re getting closer. I don’t want them to hurt you.']], [['GO FASTER', ok(s11)], ['LOOK BEHIND YOU', slow(7, 'h10', s11)]]); };
    const s11 = () => { const l = [2, 9, 1, 7]; const go = (k) => () => (k === 1 ? (obey(3), s12()) : cost(4, 'gym', () => { l.splice(l.indexOf(k), 1); ask(['It’s the wrong one, and it’s damp. The rail’s started to rattle.']); })); const ask = (t) => show(t, l.map((k) => [`NUMBER ${k}`, go(k)]), { goalIs: 'Find the number 1.' }); ask(['It’s the gym, and there’s a paddock in it. There are twelve numbers hanging on the rail in the middle, and the doors on the other side are locked.', ['byerley', 'Where’s your number, greenhorn? You don’t get out of here without a number.']]); };
    const s12 = () => { wear = 0.65; show(['You put it on, and the lock clicks.', soft ? 'The doors shut behind you, one after another.' : 'You run through three doors, and each of them slams shut behind you. You can feel it in your teeth.'], [['RUN', ok(s13)], ['SLAM ONE BACK', slow(7, 'q2', s13)]]); };
    const s13 = () => show(['The music stops.', 'This corridor’s got a floor in it. The floor’s been mopped, and there’s a bucket standing next to the wall. It looks like it does on any other night.', 'There’s a stall of a starting gate in the doorway at the end, with a 1 on it, and there isn’t any way around it.'], [['STAND IN IT', () => show(['The front of it is shut, and then it shuts behind you too. It’s so narrow that you can’t turn around.', ['byerley', 'Stand still.'], 'You can hear the lights go out behind you, one after the other. Then somebody walks up to you in boots, and they take their time. They stop right behind you.', ['byerley', 'Don’t look at them.']], [['STAND STILL', () => { obey(0); s14(); }], ['PUSH AGAINST IT', slow(3, 'plain', s14)]], { bare: true, v: 0.0001, goalIs: 'Stand in the gate.' })]], { bare: true, v: 0.0001, goalIs: null });
    const s14 = () => { wear = 0.88; lead = Math.min(lead, 20); show([['byerley', 'Again.'], 'The gate flies open. There’s a board next to the rail, and it says 100.', 'You turn a corner, and there’s the finishing post. There’s a wall right behind it.', ['byerley', 'Does that look like the end to you?']], [['TURN AROUND', ok(s15)], ['STAY AT THE POST', slow(9, 'd3', s15)]]); };
    const s15 = () => fork('x3', ['There’s a corridor to the left, and there’s one to the right, and they’ve all started to shout at once.', ['darley', 'Left.'], ['godolphin', 'Right.']], ['left', 'right'], null, s16);
    const s16 = () => show(['There are lamps on the floor in this one, and the grass is over your head. A bit of it falls into your eyes.', 'It ends at a wall. You turn around, and there’s a wall there, too.', ['darley', 'Turn around.'], ['byerley', 'Turn around.'], ['godolphin', 'Turn around.']], [['TURN AROUND', ok(s16b)], ['HIT THE WALL', slow(7, 'box', s16b)]]);
    const s16b = () => show(['The wall that you ran into isn’t there any more. The corridor behind it turns over while you’re in it, and there’s a pair of doors at the end.', 'It’s the big room again, and you’re at the wrong end of it. Most of the lamps have gone out. You can’t see the other side.', ['godolphin', 'They’re going to step on you. They stepped on the last one, too.'], ['byerley', 'I don’t want to hear about your legs, greenhorn. Faster.']], [['FASTER', ok(s17)], ['WALK UNTIL YOUR EYES ARE USED TO IT', slow(8, 'big2', s17)]]);
    const s17 = () => fork('x5', ['You turn a corner, and there’s a wall, and you’ve turned around again before any of them can say it. There are three corridors, and there’s a rail in each of them.', ['byerley', 'Right.'], ['darley', 'Left.']], R.three, null, s18);
    const s18 = () => { wear = 1; show([`It’s the corridor that your ${spec.own === false ? 'old ' : ''}room’s on. You can feel them through the grass now, and the band sounds like it’s being pulled down a flight of stairs.`, ['darley', 'Faster.'], ['byerley', 'Faster.'], ['godolphin', 'Faster.']], [['RUN', () => { n += 1; s19(); }], ['SLOW DOWN', slow(14, 'dorm', s19)]]); };
    const s19 = () => { music.stop(0.03); show([`You run in through your ${spec.own === false ? 'old' : 'own'} door, and it’s quiet.`, 'The finishing post’s standing next to the bed. You went past it with your chest out, and there wasn’t anybody there to see it.', ...(got.has('clipboard') ? [] : ['There’s a clipboard hanging on the foot of the bed.'])], [['LIE DOWN', () => end('won')], ...(got.has('clipboard') ? [] : [['READ THE CLIPBOARD', () => { got.add('clipboard'); recall.find('turf', 'clipboard'); show(['“Bed 214. Khan, A. Ran in the corridors. There’s grass in her bed.”'], [['LIE DOWN', () => end('won')]], { bare: true, goalIs: 'Lie down.' }); }]])], { bare: true, goalIs: 'Lie down.' }); }; s0();
  });
}
