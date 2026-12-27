// The fire drill (Agnes Khan's horror; docs/khan/HORROR18.md). Byerley's.
//
// The bell's going, and she has to be at the assembly point before the roll call ends. For a long time there's hardly anything: a corridor, and stairs, and another corridor. Where she has to choose a way there's a green sign with
// a man on it who's running, and he's right, all night, whatever he looks like. The building stops making sense one piece at a time. There's a wall at the end of a corridor, and when she turns around there are three corridors where
// there was one. The front door goes to the front door. The closing song's on under the bell, and it's slower every time, until there's nothing else left. The last minute and a half's a race.
//
//   → { how: 'there' | 'lost' | 'enough', quick, of, stood }     how many of the shorter ways she took, and whether she got there
//
// One thing at a time: what somebody says, what she says, a sound and something that changes all count. rest is when the last one was over, and the next one waits until that's been GAP seconds ago. If she's somewhere else by then
// it's left out. So nobody ever has to stand around for it, and somebody who runs doesn't get it all at once.
//
// How much time she has: there's a bit of it in every place that she gets to for the first time, about what it takes to walk through it, and it's always running. So it doesn't matter how long the way is, only how long
// she takes for it. In the low corridors at the end she doesn't get any more, and that's when Byerley says how long it's going to be. The last twelve seconds go by slower than the others, so that it's close more often than it's over.
import { clear, btn, h, win } from '../../dom.js';
import { snd } from '../snd.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { blank } from '../stands.js';
import { gentle, dist, bearing, clamp, panOf } from '../view.js';
import { pa, flatPa, SPOKEN } from '../pa.js';
import { goal, flatGoal } from '../goal.js';
import { flatWhisper } from '../whisper.js';
import { recall } from '../recall.js';
import { corridor, dormHall, schoolHall, plainHall, flight, room, works, field } from './drill_way.js';
import { hub, front, sect, well, brick, card, gym, nook, line, smoke } from './drill_odd.js';
import { dicer } from './drill_kit.js';

// Cut together from old records and from doors that somebody recorded (README): Sousa's band and a set of bells playing the song that shops play when they're closing, a lot of shoes on some stairs, and three doors.
snd.add({
  drilltune: { file: 'drill18', v: 0.9, takes: [[0.1, 46.8]], loop: [0.2, 46.8] }, drillbells: { file: 'drill18', v: 0.9, takes: [[47.02, 75.02]], loop: [47.12, 121.94] },
  drillfeet: { file: 'drill18', v: 0.9, takes: [[122.16, 12.2]], loop: [122.26, 134.26] }, drillslam: { file: 'drill18', v: 0.95, takes: [[134.48, 3.4], [138.0, 2.5], [140.62, 2.7]] },
});
const flip = (e) => (e === 'left' ? 'right' : 'left'); const WAYS = ['left', 'out', 'right']; const to = (S, next = {}) => Object.assign(S, { next });

// ───────────────────────── the way there ─────────────────────────
// What it's like for this seed. hubs: for each of the places where four ways meet, the right one, the one that goes around in a circle, and the one that ends.
export function route(seed) {
  const r = dicer(seed + 11); const lr = () => (r() < 0.5 ? 'left' : 'right'); const sg = () => (r() < 0.5 ? -1 : 1); const long = (a, b = 3) => Math.round((a + r() * b) * 10) / 10;
  const mixed = () => { const l = [...WAYS]; for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return { right: l[0], loop: l[1], nook: l[2] }; };
  return { seed, fork: lr(), hubs: [mixed(), mixed(), mixed(), mixed()], bends: [lr(), lr(), lr(), lr(), lr(), lr()], long: [long(26), long(16), long(23)], x: [sg() * 2, sg() * 2, sg() * 1.5], flip: sg(), floors: r() < 0.5 ? 6 : 7, smoke: sg(), side: sg(), sects: 3, where: { num: 27, side: sg(), col: 1 + Math.floor(r() * 3), row: 2 + Math.floor(r() * 4) }, of: 5 };
}
// Who's over the right one in the four places where four ways meet: he's running, his legs are wrong, he's running the other way, and he's gone. There isn't anything over the other ones.
const menAt = (H, i) => WAYS.map((w) => (w === H.right ? i : null));

function places(R) {
  const s = R.seed; const segs = {}; const add = (id, f) => { segs[id] = f; }; const school = { look: 'school', k: 0.85 }; const raw = { look: 'raw', dark: true }; const low = { look: 'low', dark: true }; const paint = { look: 'paint', dark: true }; const hall = (id, o, n, next) => add(id, (E) => to(plainHall(E.G, { ...o, seed: s + n }), next));
  add('dorm', (E) => to(dormHall(E.G, { len: 18.5, man: 0, seed: s }), { out: 'down1' })); add('down1', (E) => to(flight(E.G, { n: 1, look: 'school', seed: s, bell: true }), { out: 'school' }));
  add('school', (E) => to(schoolHall(E.G, { ...school, len: R.long[0], mouth: 'pair', end: 't', flip: R.flip, man: 0, way: R.fork, seed: s }), { [R.fork]: 'q0', [flip(R.fork)]: 's0' })); hall('q0', { ...school, len: 14, end: 'pair' }, 0, { out: 'bend1' }); hall('s0', { ...school, len: R.long[1], end: R.bends[0] }, 5, { [R.bends[0]]: 'z0' }); hall('z0', { ...school, len: 13, end: 'pair' }, 9, { out: 'bend1' });
  // The first one that doesn't go anywhere: a corner, and then a wall.
  hall('bend1', { ...school, len: 9, mouth: 'pair', end: R.bends[1] }, 3, { [R.bends[1]]: 'stub1' }); add('stub1', (E) => Object.assign(to(corridor(E.G, { ...school, len: 5.8, end: 'wall', seed: s + 4 })), { behind: 'hub1' }));
  // What's behind her when she turns around. One of them goes around two corners and in again, and one of them has got a hose at the end of it.
  const four = (n, o, more = {}) => { const H = R.hubs[n - 1]; const e = R.bends[n]; const q = { ...o, seed: s + n * 7 };
    add(`hub${n}`, (E) => to(hub(E.G, { ...q, ...more, men: menAt(H, n - 1) }), { [H.right]: `ok${n}`, [H.loop]: `loop${n}`, [H.nook]: `nook${n}` })); hall(`loop${n}`, { ...o, len: 8.5, end: e }, n * 11, { [e]: `back${n}` }); hall(`back${n}`, { ...o, len: 7.5 }, n * 13, { out: `hub${n}` }); add(`nook${n}`, (E) => to(nook(E.G, { ...q, seed: s + n * 17 }))); };
  four(1, school); hall('ok1', { ...school, len: 21, end: R.bends[4] }, 21, { [R.bends[4]]: 'on1' }); hall('on1', { ...school, len: 24, end: 'pair' }, 22, { out: 'lunch' }); add('lunch', (E) => to(room(E.G, { kind: 'food', x: -R.x[1], seed: s + 3 }), { out: 'line' }));
  add('line', (E) => to(line(E.G, { len: R.long[2], seed: s + 23, k: 0.85 }), { out: 'room' })); add('room', (E) => to(room(E.G, { kind: 'class', x: R.x[0], seed: s }), { out: 'on2' })); hall('on2', { ...school, len: 17, mouth: 'pair', end: 'pair' }, 24, { out: 'front' });
  add('front', (E) => to(front(E.G, { flip: R.flip, seed: s, k: 0.95 }), { out: 'front2' })); add('front2', (E) => to(front(E.G, { flip: -R.flip, seed: s + 1, bare: true, k: 0.75 }), { out: 'sect' }));
  // Three pieces of the same corridor, and all of the doors in it are open.
  add('sect', (E) => { const S = to(sect(E.G, { seed: s, len: 12 }), { out: 'sect' }); S.sect = true; S.fresh = () => { const n = E.d.made = (E.d.made || 0) + 1; S.n = n; S.paid = false; S.power(E.d.dark ? 'spare' : 'on'); if (S.next) S.next.out = n >= R.sects ? 'top' : 'sect'; Object.assign(S.ports.out.door, { open: true, k: 1, t: 9, stay: true }); }; return S; });
  add('top', (E) => to(corridor(E.G, { look: 'raw', W: 1.5, H: 2.62, len: 2.3, mouth: 'pair', end: 'open', dark: true, spares: [[-R.side, -1.1]], seed: s }), { out: 'well' }));
  // Down, and down. There's a sign over one of the doors, and there's a wall behind the others.
  add('well', (E) => { const S = to(well(E.G, { s: R.side, seed: s }), { out: 'well', door: 'brick' }); S.fresh = () => { const n = E.d.wells = (E.d.wells || 0) + 1; const k = n - R.floors; S.yes = k >= 0 && k % 2 === 0; S.paid = false; S.set(n, S.yes); if (S.next) S.next.door = S.yes ? 'works' : 'brick'; }; return S; });
  add('brick', (E) => to(brick(E.G))); add('works', (E) => to(works(E.G, { x: R.x[2], seed: s, dark: true }), { out: 'smoke' })); add('smoke', (E) => to(smoke(E.G, { flip: R.flip, bad: R.smoke, seed: s }), { out: 'on3' })); hall('on3', { ...raw, len: 15, mouth: 'pair', end: 'pair' }, 27, { out: 'bend2' });
  hall('bend2', { ...paint, len: 8, mouth: 'pair', end: R.bends[5] }, 29, { [R.bends[5]]: 'stub2' }); add('stub2', (E) => Object.assign(to(card(E.G, { seed: s })), { behind: 'hub2' }));
  four(2, paint, { poster: true }); hall('ok2', { ...paint, len: 16, end: 'pair' }, 31, { out: 'food' }); add('food', (E) => to(room(E.G, { kind: 'food', x: R.x[1], seed: s + 3, dark: true }), { out: 'gym' })); add('gym', (E) => to(gym(E.G, { num: R.where.num, seed: s }), { out: 'low1' }));
  // The low corridors. She has to run in there.
  hall('low1', { ...low, len: 19, mouth: 'pair' }, 33, { out: 'hub3' }); four(3, low); hall('ok3', { ...low, len: 18, end: 'pair' }, 35, { out: 'low2' }); hall('low2', { ...low, len: 8, mouth: 'pair' }, 36, { out: 'hub4' });
  // It's the last one, and then it's the last one again.
  four(4, low); hall('ok4', { ...low, len: 30, end: 'pair' }, 37, { out: 'ok5' }); hall('ok5', { ...low, len: 30, mouth: 'pair', end: 'pair' }, 37, { out: 'field' });
  add('field', (E) => to(field(E.G, R.where))); add('lost', (E) => to(field(E.G, { ...R.where, lost: true }))); segs.blank = (E) => blank(E.G); return segs;
}

// ───────────────────────── what it's like in there ─────────────────────────
// How far along each of them is, from 0 to 1, and how many seconds she gets for it the first time.
const AT = {
  dorm: [0, 0], down1: [0.03, 14], school: [0.08, 27], q0: [0.12, 16], s0: [0.12, 6], z0: [0.12, 0], bend1: [0.14, 12], stub1: [0.15, 13], hub1: [0.17, 16], loop1: [0.17, 0], back1: [0.17, 0], nook1: [0.17, 0], ok1: [0.2, 19], on1: [0.22, 22], lunch: [0.25, 12], line: [0.28, 22], room: [0.32, 14], on2: [0.35, 17], front: [0.38, 16], front2: [0.41, 16], sect: [0.44, 12],
  top: [0.52, 5], well: [0.54, 7], brick: [0.55, 0], works: [0.63, 16], smoke: [0.66, 36], on3: [0.7, 15], bend2: [0.72, 11], stub2: [0.73, 14], hub2: [0.75, 15], loop2: [0.75, 0], back2: [0.75, 0], nook2: [0.75, 0], ok2: [0.77, 17], food: [0.79, 13], gym: [0.83, 30],
  low1: [0.86, 0], hub3: [0.88, 0], loop3: [0.88, 0], back3: [0.88, 0], nook3: [0.88, 0], ok3: [0.9, 0], low2: [0.91, 0], hub4: [0.93, 0], loop4: [0.93, 0], back4: [0.93, 0], nook4: [0.93, 0], ok4: [0.95, 0], ok5: [0.975, 0], field: [1, 0], lost: [1, 0],
};
const FIRST = 45; const LAST = 57; const MOST = 52; // how much there is at the start, how much there is for the end of it, and more than that she can't save up
// The same line through a few points. The bell goes away behind the doors. The song gets louder than it, and slower, and it wears out. GAP: how long nothing happens after something has.
const curve = (l) => (p) => { let i = 1; while (i < l.length - 1 && p > l[i][0]) i += 1; const [[a, u], [b, v]] = [l[i - 1], l[i]]; return u + (v - u) * clamp((p - a) / (b - a), 0, 1); };
const BELL = curve([[0, 0.42], [0.08, 0.2], [0.2, 0.13], [0.44, 0.08], [0.6, 0.03], [0.7, 0]]); const TUNE = curve([[0.08, 0.14], [0.2, 0.22], [0.44, 0.32], [0.65, 0.46], [0.79, 0.62], [0.86, 0.85], [0.96, 1.05]]); const WEAR = curve([[0.08, 0.04], [0.3, 0.16], [0.5, 0.38], [0.65, 0.56], [0.79, 0.72], [0.86, 0.84], [0.96, 1]]); const RATE = curve([[0.08, 1], [0.3, 0.97], [0.5, 0.91], [0.65, 0.86], [0.79, 0.8], [0.96, 0.68]]); const GAP = curve([[0.5, 20], [0.63, 16], [0.74, 10]]); const HUSH = [0.62, 0.74];

// What somebody says, and where. t: how many seconds after she's got there. who: nobody means that it's Khan, and she says it to herself. of: it's about something that's just happened, so it doesn't have to wait. gap: it waits for this long, and not for GAP. see: she has to be looking at the sign.
const SAY = {
  dorm: { t: 3, who: 'byerley', say: 'This is a fire drill. Go to the assembly point.' }, hub1: { t: 1, of: true, say: 'I came down one corridor. That was one.' }, line: { t: 5, who: 'byerley', of: true, say: 'Walk in line.' }, front2: { t: 1, of: true, say: 'I went outside. I went outside and it’s inside.' },
  stub2: { t: 2.6, who: 'byerley', say: 'That isn’t a door.' }, hub2: { t: 1, of: true, see: true, say: 'What’s wrong with his legs?' }, ok2: { t: 2, who: 'godolphin', say: 'You can sit down for a minute.' }, food: { t: 2, gap: 6, who: 'darley', say: 'We kept you a chair!' },
  hub3: { t: 0.5, of: true, see: true, say: 'He’s coming back. Why’s he coming back?' }, ok5: { t: 1, of: true, say: 'No. No, I just did this one.' }, lost: { t: 4, say: 'They’ve all been filled in. Everybody’s but mine.' },
};
const TUNED = 'That’s the song they play when a store’s closing. Who put that on?'; const NEAT = 'I didn’t push those in.'; const PLAN = '“You were here.” I’ve never been here in my life.'; const RUNS = 'It says run. It says it six times.'; const FLOORS = (n) => `That’s ${['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] || 'ten'} floors. We’ve got two.`;
// The places that are a surprise just by being there.
const ODD = /^(stub1|hub1|front2|hub2)$/;
// At the end they all shout, one at a time at first, and that's only the first EARLY of them, and then all at once.
const SHOUT = [['byerley', 'faster'], ['darley', 'go'], ['byerley', 'late'], ['godolphin', 'back'], ['byerley', 'run'], ['darley', 'left'], ['godolphin', 'stop'], ['darley', 'faster'], ['byerley', 'now'], ['godolphin', 'turn'], ['darley', 'right'], ['byerley', 'wrong']]; const EARLY = 3;
const ANGRY = [['darley', 'We waited and waited!'], ['byerley', 'I counted you. I counted you and you weren’t there.'], ['godolphin', 'Nobody’s coming back in for you.'], ['darley', 'You said you’d come!']];
const TELL = [[60, 'The roll call ends in one minute.'], [30, 'Thirty seconds.'], [10, 'Ten seconds.']];
const HINT = 'Where’s the green sign? There’s always a green sign.'; const RED = 'The light’s red. I’m supposed to stand on my number.'; const [GOAL, MINE, BED] = ['Go to the assembly point before the roll call ends.', 'Find your number and stand on it.', 'Go back to bed.'];

export function drillWidget(io, spec) {
  const R = route(spec.seed || 1); const soft = gentle(); const r = dicer((spec.seed || 1) * 7 + 3); const segs = places(R); let A = null; let T = null; let bell = null; let tune = null; let bells = null; let feet = null; let [v, p, bank, tick, on, still, told, shout, angry] = [0, 0, FIRST, 0, 0, 0, 0, 7, 0]; const seen = new Set(); const said = new Set(); const first = {}; let quick = 0; let last = null; let here = null; let from = null; let phase = 'on'; let since = 0; let gymT = -1; let stood = 0; const queue = []; const dims = []; let ends = false; let rest = -20; let clock = 0; let heard = 0; let shouted = null; let scold = -60;
  const say = (who, text, order, o) => A.say(who, text, { order: soft ? null : order, ...o }); const order = (who, k, o) => say(who, who === 'byerley' || k === 'turn' ? SPOKEN[k] : SPOKEN[k].replace('.', who === 'darley' ? '!' : '.'), k, o);
  // One thing at a time. may: has it been quiet for long enough? did: something's happening, and it takes this long.
  const may = (gap = GAP(p)) => clock - rest >= gap; const did = (secs = 3) => { rest = Math.max(rest, clock + secs); }; const reads = (t) => Math.max(1.5, t.length * 0.068);
  const speak = (E, who, text) => { did(reads(text)); if (who) say(who, text); else E.W.say(text); };
  // A door shuts behind her, as hard as it can, or the way that a closer does it with the gentler horror. Nobody can go back through it.
  const slam = (E, D, a) => { if (!D) return; const secs = soft ? 2.4 : 0.32; const pan = panOf(bearing(E.cam, a.x, a.z)) * 0.5; if (!E.shut(D, { secs, v: soft ? 0.3 : 1, ends: soft ? 'firedoor' : 'drillslam', pan, rate: 0.94 + 0.1 * r() })) return; D.shutFor = true; if (!soft && !E.calm) queue.push([secs, () => E.V.body.kick({ y: -0.12, f: 0.35, pitch: 0.12, roll: 0.08 })]); };
  // The lamps in a place go out, all of them, whatever they were. It's put right again if she ever comes back into it.
  const dim = (S, k) => { S.lit0 ||= { items: S.items.map((it) => [it, it.tint]), lights: S.lights.map((l) => [l, l.i]) }; for (const [it, t0] of S.lit0.items) { it.tint = k === 1 ? t0 : (t0 || [1, 1, 1]).map((c) => c * k); if (it.hand) it.hand.tint = it.tint; } for (const [l, i] of S.lit0.lights) l.i = i * (k === 1 ? 1 : k * 0.6); S.dimmed = k; };
  const quiet = (secs) => { for (const s of [bell, tune, bells, feet]) s?.stop(secs); bell = tune = bells = feet = null; }; const finish = (E, res) => { if (ends) return; ends = true; quiet(0.6); T.clear(); A.stop(); E.end({ quick, of: R.of, ...res }); };
  const find = (E, key, text) => { if (said.has(`find ${key}`)) return; said.add(`find ${key}`); recall.find('drill', key); if (text) speak(E, null, text); };

  // The roll call's over, and she isn't there. Every door in the place shuts, and the next thing that she sees is where she should've been.
  const lose = (E) => { phase = 'over'; since = 0; quiet(0.03); A.stop(); E.offer(null); E.W.drop(); T.set(null); for (const p1 in E.cur.ports) { const D = E.cur.ports[p1].door; if (D) { E.shut(D, { secs: 0.26, ends: null }); D.shutFor = true; } } snd.play('drillslam', { v: 1, take: 0 }); snd.play('drillslam', { v: 0.8, take: 1, at: 0.24, pan: 0.5 }); snd.play('drillslam', { v: 0.6, take: 2, at: 0.52, pan: -0.5, far: 1200 }); if (!E.calm) E.V.body.kick({ y: -0.2, f: 0.5, pitch: 0.2, roll: 0.1 }); dim(E.cur, 0.12); };
  const late = (E, dt) => {
    since += dt; const was = since - dt; const at = (t) => was < t && since >= t; const { cam, cur } = E;
    if (phase === 'over') { if (at(1.4)) say('byerley', 'The roll call’s over.', null, { ms: 3000 }); if (at(4.6)) { E.root.classList.add('k3-black', 'k3-now'); E.stop(); } if (at(5.2)) { const S = E.make('lost'); Object.assign(cam, { x: 0, z: -0.9, yaw: 0, pitch: -0.12 }); E.enter(S); phase = 'lost'; since = 0; } return; }
    // It's the assembly point, and everybody's been.
    if (at(0.4)) { E.root.classList.remove('k3-black', 'k3-now'); E.go(); T.set('Find your place.'); } if (at(SAY.lost.t)) E.W.say(SAY.lost.say); const L = cur.list; const d = dist(cam, L.x, L.z); if (said.has('list')) { on += dt; const now = (t) => on - dt < t && on >= t; if (now(8)) say('godolphin', 'Stop calling her.', null, { ms: 3600 }); if (now(12.5)) { snd.play('wallswitch', { v: 0.7 }); dim(cur, 0.25); E.offer('GO BACK TO BED', () => finish(E, { how: 'lost', stood: false })); } if (on > 60) finish(E, { how: 'lost', stood: false }); return; }
    if (d < 1.5 && Math.abs(bearing(cam, L.x, L.z)) < 0.9) E.offer('READ THE LIST', () => { said.add('list'); on = 0; E.offer(null); T.clear(); snd.play('clipboard', { v: 0.6 }); E.S.say(`There’s a check mark next to everybody. ${R.where.num} is missing.`, { ms: 5200 }); }); else E.offer(null); if (since > 75) finish(E, { how: 'lost', stood: false });
  };

  // ── each of the places that does something ──
  const LIVE = {
    // She looks back at the door, and the chairs have all been pushed in.
    room(E, S) { if (!S.neat && may() && E.cam.z < -8.2 && S.desks?.length && Math.abs(E.cam.yaw % (Math.PI * 2)) < 1) { S.neat = true; for (const [a, b] of S.desks) { a.on = false; b.on = true; } } else if (S.neat && !said.has('neat') && E.cam.z < -6 && Math.cos(E.cam.yaw) < -0.4) { said.add('neat'); speak(E, null, NEAT); } },
    // All of the lamps go out at once, and after a moment there are the ones with a battery.
    sect(E, S) {
      const all = () => { const l = new Set([S]); for (const q of [S, ...Object.values(S.links).map((k) => k.seg)]) for (const k of Object.values(q.links)) if (k.seg.sect) l.add(k.seg); return l; };
      if (!E.d.dark && S.n > 1 && E.cam.z < -1.5 && may()) { E.d.dark = clock; did(3); snd.play('clunk', { v: 0.7 }); for (const q of all()) q.power('off'); } else if (S.how === 'off' && clock - E.d.dark > 1.8) { snd.play('wallswitch', { v: 0.5 }); for (const q of all()) q.power('spare'); }
    },
    well(E, S) { if (S.n > 3 && !S.yes && !said.has('floors') && may()) { said.add('floors'); speak(E, null, FLOORS(S.n)); } },
    brick(E) { find(E, 'plan', PLAN); },
    // A door that isn't one.
    stub2(E, S) {
      const { x, z } = S.at; if (said.has('find flat')) { if ((S.k || 0) < 1) { S.k = Math.min(1, (S.k || 0) + dt1 / 0.9); S.pull(S.k * S.k * (3 - 2 * S.k)); E.cam.z += (Math.max(E.cam.z, -4.4) - E.cam.z) * Math.min(1, dt1 * 7); if (S.k >= 1) S.walls.push({ x: -0.5, z: -5.68, hw: 0.3, hd: 0.46, ry: 0 }); } return; }
      if (dist(E.cam, x, z) < 1.9 && Math.abs(bearing(E.cam, x, z)) < 0.8) E.offer('LOOK BEHIND IT', () => { E.offer(null); snd.play('flat', { v: 0.6 }); find(E, 'flat', null); did(5); E.S.say('It’s cardboard. There’s a wooden brace on the back of it, and somebody’s written “2-B, fair” over that.', { ms: 5200 }); }); else E.offer(null);
    },
    hub2(E, S) { const { cam } = E; const z = -S.R - 0.16; if (cam.z < z - 0.3 && dist(cam, 0, z) < 1.9 && Math.abs(bearing(cam, 0, z)) < 0.5) { S.read = (S.read || 0) + dt1; if (S.read > 0.5) find(E, 'rules', RUNS); } },
    // The one place where it's really quiet. It looks a lot like the end of it. She stands on her number, the song stops, and she's allowed to go. She doesn't have to wait for anything.
    gym(E, S, dt) {
      const near = dist(E.cam, S.mine.x, S.mine.z) < 0.4; if (gymT < 0) { on = near ? on + dt : 0; if (on > 0.5) { gymT = 0; bells?.stop(0.04); bells = null; } else if (S.ports.out.door.tried && !near) E.W.say(RED); return; } const was = gymT; gymT += dt; const at = (t) => was < t && gymT >= t;
      if (at(1.2)) { did(3); say('byerley', 'That’s everybody.', null, { ms: 3200 }); S.lock.set(true); S.ports.out.door.locked = false; snd.play('clunk', { v: 0.4 }); T.set(BED); }
      // If she stays, there's somebody in the building after all.
      if (at(15)) { feet = snd.loop('drillfeet', { v: 0.12, far: 500 }); E.W.say('Somebody’s running.'); } if (at(20)) { feet?.stop(1.5); feet = null; }
    },
    // She stands on it, and it all stops.
    field(E, S, dt) {
      const near = dist(E.cam, S.mine.x, S.mine.z) < 0.36; on = near ? on + dt : 0; if (phase === 'on' && on > 0.5) { phase = 'there'; stood = 0; quiet(0.03); A.stop(); E.offer(null); T.clear(); E.W.drop(); E.mood.lamp = 1; } if (phase !== 'there') return; const was = stood; stood += dt; const at = (t) => was < t && stood >= t;
      if (at(7)) say('byerley', 'One missing.', null, { ms: 6500 }); if (at(11)) E.offer('GO BACK TO BED', () => finish(E, { how: 'there', stood: true })); if (stood > 80) finish(E, { how: 'there', stood: true });
    },
  };
  let dt1 = 0;

  return maze(io, spec, {
    label: 'The way to the assembly point', start: 'dorm', from: { x: 0, z: -1.5 }, segs, stub: 'blank', speed: 1.7,
    all: [...Object.keys(segs).filter((k) => k !== 'dorm' && k !== 'lost'), 'sect', 'sect', 'well', 'well', 'well', 'hub1', 'hub2', 'hub3', 'hub4', 'brick', 'blank', 'blank'],
    begin(E) {
      A = pa(E); T = goal(E); T.set(GOAL); snd.ready('firebell', 'firedoor', 'drilltune', 'clunk', 'wallswitch', 'orders'); E.V.onEnd(() => quiet(0.2));
      if (window.WFS?.test) window.WFS.drill = { R, AT, first, ids: Object.keys(segs), get stood() { return stood; }, get quick() { return quick; }, get bank() { return bank; }, set bank(b) { bank = b; }, get p() { return p; }, get phase() { return phase; }, get on() { return on; }, get gymT() { return gymT; } };
    },
    step(E, dt) {
      const { cur, cam, W } = E; const id = cur.id; dt1 = dt; clock += dt; A.step(dt); T.step(dt); for (let i = queue.length - 1; i >= 0; i--) { queue[i][0] -= dt; if (queue[i][0] <= 0) queue.splice(i, 1)[0][1](); }
      // A place that's gone dark behind her is all right again when it comes up somewhere else.
      if (cur !== here) { arrive(E, from, id); here = cur; from = id; told = 0; on = 0; } told += dt; if (phase === 'on') for (const S of [cur, ...Object.keys(cur.links).filter((q) => q !== (cur.came || 'in')).map((q) => cur.links[q].seg)]) if (S.dimmed < 1) dim(S, 1); for (let i = dims.length - 1; i >= 0; i--) { const q = dims[i]; q.t -= dt; if (q.t <= 0) { dims.splice(i, 1); if (q.S !== E.cur) dim(q.S, 0.12); } }
      if (phase === 'over' || phase === 'lost') { late(E, dt); return; }
      // The time. With the gentler horror it doesn't run out, and after a long while she's allowed to go to bed.
      if (phase === 'on') { bank -= dt * (id === 'gym' && gymT >= 0 ? 0 : bank < 12 ? 0.6 : 1); if (soft) bank = Math.max(bank, 12); else if (bank <= 0) { lose(E); return; } if (soft && E.t > 840 && !said.has('enough')) { said.add('enough'); say('byerley', 'That’s enough. Go back to bed, greenhorn.', null, { ms: 8000 }); E.offer('GO BACK TO BED', () => finish(E, { how: 'enough', stood: false })); } }
      const low = AT[id][0] >= 0.86; const goalP = AT[id][0] + (cur.sect ? (cur.n - 1) * 0.026 : 0) + (cur.well ? Math.min(cur.n, 7) * 0.012 : 0); if (goalP > p) p = Math.min(goalP, p + dt * 0.05);
      // The bell, and the song. The song starts when there's been nothing else for a while, and she says what it is when it can be heard. In the gym there's a different record on, and it's hardly worn at all.
      if (phase === 'on') {
        if (!bell && p < 0.7) bell = snd.loop('firebell', { v: 0 }); if (bell && p >= 0.7) { bell.stop(1.5); bell = null; } if (!tune && p > 0.06 && id !== 'gym' && (may() || p > 0.15)) { tune = snd.worn('drilltune', { v: 0, wear: WEAR(p), rate: RATE(p) }); if (!low && !said.has('tune')) { heard = clock; did(9); } } if (tune && id === 'gym') { tune.stop(1.2); tune = null; bells = snd.worn('drillbells', { v: 0.34, wear: 0.16, rate: 0.93 }); }
        if (heard && clock - heard > 6 && !said.has('tune')) { said.add('tune'); if (p < 0.15) speak(E, null, TUNED); }
        v += (BELL(p) * (soft ? 0.55 : 1) - v) * Math.min(1, dt * 1.6); tick -= dt; if (tick <= 0) { tick = 0.3; bell?.set({ v }); tune?.set({ v: TUNE(p) * (soft ? 0.5 : 1) * (heard ? clamp((clock - heard) / 7, 0, 1) : 1), wear: WEAR(p), rate: RATE(p) }); }
      }
      // She pushes the bar, and both of them go.
      for (const q in cur.ports) { const a = cur.ports[q]; const D = a.door; if (!D || D.open || D.shut || !cur.links[q] || D.shutFor) continue; if (dist(cam, a.x, a.z) < 1.35 && Math.abs(bearing(cam, a.x, a.z)) < 1.1) { if (D.locked) continue; D.open = true; D.t = 0; D.q = 0.7; snd.play('firedoor', { v: 0.42 * (soft ? 0.6 : 1), rate: 0.96 + r() * 0.08 }); if (phase === 'on' && q !== 'in') T.got(); } }
      const L = SAY[id]; if (L && phase === 'on' && !said.has(`say ${id}`) && told >= L.t && (L.of || may(L.gap)) && (!L.see || sees(cam, cur.signs[0]))) { said.add(`say ${id}`); speak(E, L.who, L.say); }
      LIVE[cur.sect ? 'sect' : id]?.(E, cur, dt);
      // A dead end. When she turns around, what she came through isn't there any more. If she doesn't, somebody tells her to.
      if (cur.behind && !cur.turned) { if (cam.z < -2.3 && E.unseen('in', 1.2)) { cur.turned = true; did(1); E.swap(cur, 'in', cur.behind); } else if (told > 14 && !said.has(`turn ${id}`) && Math.cos(cam.yaw) > 0) { said.add(`turn ${id}`); did(); order('byerley', 'turn'); } }
      if (phase !== 'on') return;
      // It's the last part of it. The doors slam behind her, the lamps go out back there, and they get louder until they're all shouting at once.
      if (['low1', 'low2', 'ok5', 'field'].includes(id) && !cur.shut && cam.z < (id === 'field' ? -1.7 : -2.3)) { cur.shut = true; slam(E, cur.ports.in.door, cur.ports.in); if (id === 'low1') { E.S.say(soft ? 'The door shuts behind you.' : 'The door slams behind you.', { ms: 2200 }); queue.push([2.6, () => { say('byerley', 'No, it isn’t. Run.', 'run', { ms: 2800 }); T.set(GOAL); }]); } }
      if (low && id !== 'field') { shout -= dt; if (shout <= 0) { const k = clamp(1.15 - bank / 80, 0, 1); shout = (8 - 6.8 * k) * (soft ? 2 : 0.8 + 0.4 * r()); const o = { over: k > 0.42, pan: r() * 1.4 - 0.7 }; if (angry < ANGRY.length && k > 0.2 && r() < 0.35) { const [w, l] = ANGRY[angry++]; say(w, l, null, { ...o, ms: 2600 }); } else { const l = SHOUT.filter((x, i) => x !== shouted && (o.over || i < EARLY)); const [w, q] = shouted = l[Math.floor(r() * l.length)]; order(w, q, { ...o, v: 0.55 + 0.4 * k, rate: 0.94 + 0.12 * r() }); } } }
      if (low && !soft) for (const [t, l] of TELL) if (bank < t && bank > t - 4 && !said.has(l) && (id !== 'field' || t < 30)) { said.add(l); say('byerley', l, null, { over: true, ms: 2600 }); }
      // She's too slow. Somebody says so, once a minute at most, and then it gets darker and darker in there. Nobody says anything from the tanks to the door that isn't one (HUSH).
      if (bank < 16 && !low && gymT < 0 && !(p > HUSH[0] && p < HUSH[1]) && clock - scold > 60 && may()) { scold = clock; did(); order('byerley', 'late'); } E.mood.lamp = bank < 11 && !soft && (low || gymT < 0) ? 0.4 + 0.6 * bank / 11 : 1;
      // If she's been standing around, she says something to herself.
      if (on > 0 || gymT >= 0) still = 0; else if (last && Math.hypot(cam.x - last[0], cam.z - last[1]) < 0.02) still += dt; else still = Math.max(0, still - dt * 4); last = [cam.x, cam.z]; if (still > 20) { still = -20; did(); W.say(id === 'gym' ? RED : HINT); }
    },
  });
  function sees(cam, S) { return !!S && dist(cam, S.x, S.z) < 3.8 && Math.abs(bearing(cam, S.x, S.z)) < 0.5; }

  // She's in another one. What she gets for it, which of the ways she took, and what happens to the one that she's come out of.
  function arrive(E, was, id) {
    const { cur } = E; const more = AT[id]?.[1] || 0; if (cur.sect || cur.well ? !cur.paid : !seen.has(id)) { bank = Math.max(bank, Math.min(bank + more, MOST)); cur.paid = true; if (ODD.test(id)) did(2); } T.got(); const again = seen.has(id); seen.add(id); cur.shut = false;
    const at = was === 'school' ? 0 : /^hub/.test(was || '') ? +was[3] : null; if (at != null && first[at] == null && id !== 'stub1' && id !== 'stub2') { first[at] = id === 'q0' || /^ok/.test(id); if (first[at]) quick += 1; }
    if (again && /^hub/.test(id) && was?.startsWith('back') && may()) speak(E, null, 'I was just here.');
    if (id === 'field' || (id === 'gym' && gymT < 0)) T.set(MINE); if (id === 'low1' && !again) { bank = clamp(bank, 12, 30) + LAST; shout = 9; if (!tune) tune = snd.worn('drilltune', { v: 0.2, wear: 0.84, rate: 0.76 }); heard = 0; } if (id === 'field') bank = Math.max(bank, soft ? 60 : 28);
    // Behind her it goes dark, one piece after the other.
    if (AT[id][0] >= 0.86 && was && !/^(back|hub)/.test(id)) { const S = cur.links[cur.came || 'in']?.seg; if (S) dims.push({ S, t: 0.7 }); }
  }
}

// ───────────────────────── the same in words ─────────────────────────
// There's one thing on each page, and some pages have only got a corridor on them. She gets behind when she goes the long way around, or stops for something. When she's too far behind, the roll call's over before she gets there.
const LATE = 8;
const MAN = ['There’s a man on it, and he’s running.', 'The man on it’s running, and his legs are much too far apart.', 'The man on it’s running the other way, back to where you’ve come from.', 'There isn’t a man on it any more, only the door.'];
export function drillText(io, spec) {
  return new Promise((resolve) => {
    const R = route(spec.seed || 1); const soft = gentle(); const root = stage(io, 'room'); const log = h('div.kh-say', { 'aria-live': 'polite' }); const row = h('div.actions'); root.append(win('FIRE DRILL', [log, row])); snd.ready('orders', 'drilltune', 'firebell'); const got = new Set(); let [late, quick, p] = [0, 0, 0]; let bell = snd.loop('firebell', { v: 0.2 }); let tune = null;
    const quiet = () => { bell?.stop(0.04); tune?.stop(0.04); bell = tune = null; }; const end = (how) => { quiet(); clear(io.stage); resolve({ how, quick, of: R.of, stood: how === 'there' }); };
    const show = (lines, acts, { at = p, goalIs = GOAL } = {}) => {
      p = at; bell?.set({ v: BELL(p) * 0.5 }); if (p > 0.06 && p < 0.82 && !tune) tune = snd.worn('drilltune', { v: 0.1, wear: WEAR(p), rate: RATE(p) }); tune?.set({ v: TUNE(p) * (soft ? 0.3 : 0.5), wear: WEAR(p), rate: RATE(p) });
      log.replaceChildren(...[flatGoal(goalIs), ...lines.map((l) => (typeof l === 'string' ? h('p', l) : l[0] === 'khan' ? flatWhisper(l[1]) : flatPa(...l)))].filter(Boolean)); row.replaceChildren(...acts.map(([l, f]) => btn(l, f, { cls: 'pixel' }))); };
    const go = (lines, then, at, label = 'GO ON', more = []) => () => show(lines, [[label, () => then()], ...more], { at });
    // k: how far behind it puts her.
    const cost = (k, then) => () => { late += k; if (!soft && late >= LATE) lost(); else then(); };
    const look = (key, label, text, back) => (got.has(key) ? [] : [[label, cost(1, () => { got.add(key); recall.find('drill', key); show(text, [['GO ON', back]]); })]]);
    const said = (id) => { const l = SAY[id]; return [l.who || 'khan', l.say]; };
    // Four ways meet, and there's a sign over one of them. She can go and look for it, or she can just run.
    const NAME = { left: 'LEFT', out: 'STRAIGHT ON', right: 'RIGHT' }; const where = { left: 'the one on the left', out: 'the one straight on', right: 'the one on the right' };
    const hubs = (i, lines, next, at) => { const H = R.hubs[i]; let first = true; const again = (l) => () => { const pre = first; const pick = (f) => () => { if (pre && f === next) quick += 1; f(); }; show([...l, `There’s a green sign over ${where[H.right]}. ${MAN[i]}`], WAYS.map((w) => [NAME[w], pick(w === H.right ? next : w === H.loop ? cost(2, again(['You go around a corner, and around another one, and you come out in the same place again.', ...(i < 2 ? [['khan', 'I was just here.']] : [])])) : cost(1, again(['There’s a fire hose at the end of it, in its cabinet, and that’s all there is. You go back.'])))]), { at }); first = false; }; return again(lines); };

    const s0 = () => show([said('dorm'), 'You’re in the corridor in the dormitory. The bell’s so loud that you can feel it in your teeth, and nobody else has come out.', 'There’s one green sign, all the way at the end, over the doors. There’s a man on it, and he’s running.'], [['GO THERE', s1]]);
    const s1 = go(['You go down a flight of stairs. The bell’s behind you now.'], () => s2(), 0.05);
    const s2 = go(['It’s the corridor with the lockers, and it’s a long one. After a while there’s music on under the bell. It’s a brass band, and it’s an old recording.', ['khan', TUNED]], () => s3(), 0.1);
    const s3 = () => { const w = R.fork; const long = cost(1, () => show(['It’s a long corridor, and it turns a corner, and then there’s another one.'], [['GO ON', s4]])); const short = () => { quick += 1; s4(); }; show([`At the end of it you can go two ways. There’s a green sign on the wall, and the man on it’s running to the ${w}.`], [['LEFT', w === 'left' ? short : long], ['RIGHT', w === 'right' ? short : long]]); };
    const s4 = go(['There’s an empty corridor, and a pair of doors, and another empty corridor.'], () => s5(), 0.13);
    const s5 = () => show(['You go around a corner, and the corridor ends at a wall.'], [['TURN AROUND', s6], ['FEEL ALONG THE WALL', cost(1, () => show(['It’s a wall. Somebody’s painted it, and that was a long time ago.', ['byerley', SPOKEN.turn]], [['TURN AROUND', s6]]))]], { at: 0.15 });
    const s6 = hubs(0, ['You turn around, and there are three corridors.', said('hub1')], () => s7(), 0.17);
    const s7 = go(['There’s another corridor, and it turns, and it goes on.'], () => s8(), 0.2); const s8 = go(['You go through the canteen. There’s nobody in it. Half of the chairs have been put up on the tables.'], () => s9(), 0.25);
    const s9 = go(['Somebody’s painted feet on the floor of the next corridor, one pair behind the other, so that everybody knows where to walk. Halfway down it they go up the wall, and after that they’re on the ceiling, all the way to the doors.', said('line')], () => s10(), 0.28);
    const s10 = go(['You go through a classroom. All of the chairs have been pushed back, like they all got up at once.'], () => s11(), 0.32, 'GO ON', [['LOOK BACK', cost(1, () => show(['Every chair’s been pushed in.', ['khan', NEAT]], [['GO ON', () => s11()]]))]]);
    const s11 = go(['It’s an empty corridor. The song’s a bit slower than it was.'], () => s12(), 0.35);
    const s12 = go(['It’s the front door of the school. The shoes are in their cubbyholes, the umbrellas are in their stand, and you can see the lawn through the window. It’s snowing on it.'], () => s13(), 0.38, 'GO OUTSIDE'); const s13 = go(['You go out through it, and it’s the front door of the school. The cubbyholes are empty in this one, and the window’s on the other side.', said('front2')], () => s14(), 0.41, 'GO OUTSIDE AGAIN');
    const s14 = go(['There’s a long corridor with fire doors in it, and they’re all being held open.'], () => s15(), 0.44); const s15 = go(['All of the lamps go out at the same time. After a moment there’s a small one on the wall.'], () => stairs(1), 0.49);
    // Down, until there's a sign over one of the doors.
    const stairs = (n, back = null) => { const yes = n >= R.floors && (n - R.floors) % 2 === 0; const wall = () => show(['There’s a wall right behind it. Somebody’s hung a plan of the building on it, and where it should say that you are here, it says that you were.', ...(got.has('plan') ? [] : [['khan', PLAN]])], [['GO BACK', () => { got.add('plan'); recall.find('drill', 'plan'); stairs(n, 'You shut the door again.'); }]]);
      show([back || (n > 1 ? 'You go down twelve steps, and there’s another landing, and another door.' : 'You’re in a stairwell, and it’s nearly dark. There’s a door on the landing, and there are twelve steps down.'), ...(n === 5 && !back ? [['khan', FLOORS(5)]] : []), ...(yes ? [`There’s a green sign over this one. ${MAN[0]}`] : [])], [['GO DOWN', yes ? cost(1, () => stairs(n + 1)) : () => stairs(n + 1)], ...(back ? [] : [['GO THROUGH THE DOOR', yes ? s16 : cost(1, wall)]])], { at: 0.54 + Math.min(n, 7) * 0.012 }); };
    const s16 = go(['It’s a room with water tanks in it, and something’s humming.'], () => s17(), 0.63); const s17 = go(['The next room’s full of smoke. Somebody’s hung up sheets in there for practice, and there’s a green line on the floor that goes around them. You get down low and follow it.'], () => s18(), 0.66);
    const s18 = () => { const good = R.smoke > 0 ? 'left' : 'right'; const bad = cost(1, () => show(['There’s a bench there, and that’s it. You go back.'], [['GO ON', s19]])); show([`The line goes to both sides at the last sheet. There’s a green sign on the ${good}.`], [['LEFT', good === 'left' ? s19 : bad], ['RIGHT', good === 'right' ? s19 : bad]]); };
    const s19 = go(['There’s an empty corridor, and nothing in it but pipes.'], () => s20(), 0.7);
    const s20 = () => show(['You go around a corner, and it’s a dead end again. A door’s leaning against the wall. It isn’t in the wall. Somebody’s only put it there.', said('stub2')], [['TURN AROUND', () => s21()], ...look('flat', 'LOOK BEHIND IT', ['It’s cardboard. There’s a wooden brace on the back of it, and somebody’s written “2-B, fair” over that.'], () => s21())], { at: 0.73 });
    const s21 = hubs(1, ['There are three corridors behind you again.', said('hub2')], () => s22(), 0.75); const s22 = go(['There’s a poster on the wall behind you, and you’re already past it.'], () => s23(), 0.77, 'GO ON', look('rules', 'GO BACK AND READ IT', [['khan', RUNS]], () => s23()));
    const s23 = () => show(['It’s an empty corridor.', said('ok2')], [['KEEP GOING', s24], ['SIT DOWN', cost(2, () => show(['You sit down on the floor. When you look up again, the song’s got to the end and started from the beginning.'], [['KEEP GOING', s24]]))]], { at: 0.78 });
    const s24 = go(['It’s the canteen, with the lamps out. All of the chairs are on the tables but one.', said('food')], () => s25(), 0.79);
    const s25 = () => { quiet(); const b = snd.worn('drillbells', { v: 0.2, wear: 0.16, rate: 0.93 }); show([`It’s the gym. There’s one lamp on, and under it there are feet painted on the floor, in rows. One pair’s got a ${R.where.num} in front of it, and that’s yours.`, 'The song’s still playing, but somebody’s playing it on bells now, and it’s quiet.'], [['STAND ON IT', () => { b.stop(0.04); show(['The bells stop in the middle of a note, and the light over the door goes green.', ['byerley', 'That’s everybody.']], [['GO BACK TO BED', () => { late = Math.max(0, late - 3); s26(); }]], { goalIs: BED }); }]], { goalIs: MINE, at: 0.83 }); };
    const s26 = () => show([soft ? 'The doors shut behind you.' : 'The doors slam behind you.', ['byerley', 'No, it isn’t. Run.'], 'You’re in a low corridor with pipes on the ceiling. The song’s back, and it’s much too loud and much too slow.'], [['RUN', () => s27()], ['GO BACK', cost(2, () => show(['The doors are locked, and the lamp over them goes out while you’re pulling at them.'], [['RUN', () => s27()]]))]], { at: 0.87 });
    const s27 = hubs(2, [['darley', 'We waited and waited!'], said('hub3')], () => s28(), 0.89);
    const s28 = () => show(['The lamps are going out behind you, one after the other.', ['byerley', 'I counted you. I counted you and you weren’t there.'], ...(soft ? [] : [['byerley', TELL[late > 4 ? 2 : 1][1]]])], [['RUN', () => s29()]], { at: 0.91 }); const s29 = hubs(3, [['darley', SPOKEN.left], ['byerley', SPOKEN.faster], ['godolphin', 'Nobody’s coming back in for you.']], () => s30(), 0.94);
    const s30 = () => show(['There’s only one corridor left, and it’s a long one.', ['byerley', SPOKEN.run], ['darley', 'You said you’d come!'], ['godolphin', SPOKEN.stop]], [['RUN', () => s31()], ['STOP', cost(3, () => show(['You stop. None of them say anything, and the song’s so slow now that you can’t tell what it is any more.'], [['RUN', () => s31()]]))]], { at: 0.96 });
    const s31 = go(['You push the bar, and it’s the same corridor again.', said('ok5')], () => s32(), 0.98, 'RUN');
    const s32 = () => show(['It’s a sports ground, and it’s got a roof over it. There are feet painted on the ground, in rows, and you can’t see the end of them.', `There’s a line, and you follow it. It goes to a pair that’s been filled in, and there’s a ${R.where.num} painted in front of it.`], [['STAND ON IT', s33]], { at: 1, goalIs: MINE });
    const s33 = () => { quiet(); show(['They’re exactly your size. Everything stops, and for a while there’s nothing at all.', ['byerley', 'One missing.']], [['GO BACK TO BED', () => end('there')]], { goalIs: null }); };
    // Too late.
    const lost = () => { quiet(); snd.play('drillslam', { v: 0.8 }); const list = () => show([`There’s a check mark next to everybody. ${R.where.num} is missing.`, ['godolphin', 'Stop calling her.']], [['GO BACK TO BED', () => end('lost')]], { goalIs: null }); show(['The song stops in the middle of a line. Every door in the building slams at once, and then it’s dark.', ['byerley', 'The roll call’s over.']], [['GO ON', () => show(['You’re at the assembly point. It’s got a roof over it, and there are feet painted on the ground as far as you can see.', 'All of them have been filled in. There’s only one pair that hasn’t, and there’s a stand with a list on it next to that.', said('lost')], [['LOOK AT THE LIST', list]], { goalIs: 'Find your place.' })]], { goalIs: null }); };
    s0();
  });
}
