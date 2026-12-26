// The waiting room (Agnes Khan's horror; docs/khan/HORROR17.md §5). It's Byerley's. She's got a letter that says to come to the counter, the machine gives her a number, and the sign on
// the wall is thousands away from it.
//
//   waitWidget(io, spec) → { how, num, next }     spec: { seed, fallback }. how: 'sat' | 'walked' | 'late'. num: her number. next: the one that's on the back of it
//   waitText(io, spec)   the same thing in words
//   numbers(seed)        → { num, now, next, signs }
//
// There are two ways through. She can sit down, and if she does that for three minutes (WAIT), it's her turn, and the counter's right there. Or she goes around the corner, where the room goes on:
// chairs of wood, then benches, then stools, and then the hall where the line would be, with ropes all the way across it (wait_rooms.js). She can walk along all of them, but that's two and a half
// kilometers, and she can unhook one. After that the rest of them come off by themselves.
import { h, win, clear, btn } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { mat4 } from '../gl.js';
import { flatWhisper } from '../whisper.js';
import { clamp, ease, bearing, dist, panOf, gentle } from '../view.js';
import { dice, aside } from './stairs_kit.js';
import { first, older, ropes, ticket, laneZ, col, LANES } from './wait_rooms.js';

const WAIT = 178; const EACH = 20; const OUT = 445; // in seconds: how long she's got to sit there, how long it takes for the sign to go up by one, and when it ends whatever she does
export function numbers(seed) { const r = dice(seed + 41); r(); const now = 112 + Math.floor(r() * 700); const num = now + 2300 + Math.floor(r() * 6200); return { num, now, next: num + 1000 + Math.floor(r() * 900), signs: [Math.floor(r() * 90) + 610, Math.floor(r() * 300) + 210, Math.floor(r() * 40) + 11] }; }
const two = (n) => String(n).padStart(4, '0');
const SAYS = { first: 'I’ve got to take a number first.', many: (n) => `There are ${n.toLocaleString('en-US')} people in front of me.`, or: 'I could sit down. Or I could go and look for that counter.', fly: 'I’ve seen glaciers that were faster than this.', leg: 'My leg’s gone to sleep.', smoke: 'Somebody’s been smoking in here.', stove: 'That stove’s still warm.', low: 'Who are these for? Children?', line: 'So where are all of them?', hook: 'I’m not walking all of that. I could just unhook it.', bell: 'There’s a bell.' };
const VOICE = { sit: '“Sit up straight, greenhorn.”', leg: '“There’s nothing wrong with your leg.”', rope: '“I didn’t tell you to do that.”', go: '“Well? You’re next.”' };
const TELLS = { can: 'The vending machine drops a can. Nobody’s paid for one.', slip: 'A paper number slides off the counter.', back: 'The sign goes down by one.', mine: 'It’s your number.', fall: 'It comes off its hook, and so does the one behind it.' };

// ───────────────────────── the counter ─────────────────────────
// The bell, her number going in under the shutter, and what comes back out. w: the window (wait_rooms.js counter). ready(): she can.
function serve(E, w, how, R) {
  let k = 0; let t = 0; const S = { get on() { return k > 0; },
    step(dt, ready) {
      const { cam } = E; const near = Math.abs(cam.x - w.x) < 1.1 && cam.z - w.z < 1.35 && Math.abs(bearing(cam, w.x, w.z)) < 1; t += dt;
      if (k === 2) { const u = clamp(t / 1.1, 0, 1); w.slide(ease(u)); if (t > 2.3 && !S.hit) { S.hit = true; snd.play('stamp', { v: 0.6, far: 2600 }); } if (t > 3.6) { k = 3; t = 0; snd.play('slide', { v: 0.2, take: 0 }); } return true; }
      if (k === 3) { w.slide(1 - ease(clamp(t / 1.0, 0, 1)), true); if (t > 1.1) k = 4; return true; }
      if (!ready || !near) return false;
      if (k === 0) E.offer('RING THE BELL', () => { k = 1; t = 0; E.offer(null); snd.play('deskbell', { v: 0.6, take: 0, pan: panOf(bearing(cam, w.x + 0.4, w.z)) }); });
      else if (k === 1) { if (t > 1.3) E.offer('PUT YOUR NUMBER IN', () => { k = 2; t = 0; E.offer(null); E.carry(null); snd.play('slide', { v: 0.25, take: 0 }); }); else E.offer(null); }
      else if (k === 4) E.offer('TAKE IT', () => { k = 5; E.offer(null); w.slide(null); snd.play('unfold', { v: 0.35, take: 2 }); E.end({ how, num: R.num, next: R.next }, 1300); }); return true;
    } }; return S;
}
const speak = (A, line) => { snd.play('paclick', { v: 0.3 }); A.tell(line); };
// It's over at some point, wherever she is.
const late = (E, R) => { if (E.t > OUT && !E.over) E.end({ how: 'late', num: R.num, next: R.next }, 1500); };

// ───────────────────────── the first room ─────────────────────────
function room(E0, R) {
  const { G } = E0; const S = first(G, { side: R.side, seed: R.seed }); const all = [...S.walls]; const soft = gentle(); const calm = E0.calm; let now = R.now; let tick = 8; let sat = 0; let seat = null; let up = 0; let turn = null; let shut = 0; let done = 0; let fell = null; const held = ticket(G, R.num); let desk = null; const did = new Set(); const at = (t, id, f) => { if (sat > t && !did.has(id)) { did.add(id); f(); } }; S.set(now);
  const ding = (v = 0.5) => snd.play('chime2', { v: v * (soft ? 0.6 : 1), pan: 0 });
  const rise = (E) => { E.C.walk = true; up = 1; E.offer(null); const { x, z } = seat; seat = { x, z, off: true, t: 0, from: { x: E.cam.x, z: E.cam.z }, to: { x, z: z - 0.58 } }; };
  return Object.assign(S, { next: { out: 'wood' }, info: () => ({ sat, now, turn, done }), skip(s) { sat += s; }, eye: () => 1.5 - 0.4 * (1 - up), enter(E) { up = seat ? up : 1; desk ||= serve(E, S.win, 'sat', R); },
    step(E, dt) {
      const { cam } = E; const A = E.d.A; A.step(); late(E, R); if (E.over) return; tick += dt;
      // ── the sign ──
      if (turn == null && tick > EACH) { tick = 0; now += 1; S.set(now); ding(0.4); } if (turn != null) { turn += dt; if (turn < 2.6) { if (calm) S.set(R.num); else S.set(Math.floor(now + (R.num - now) * ease(turn / 2.6) ** 2)); } else if (!done) { done = 1; S.set(R.num); ding(0.6); A.tell(TELLS.mine); snd.play('shutterup', { v: soft ? 0.3 : 0.5, at: 0.8 }); if (seat && !seat.off) A.whisper(SAYS.bell); } }
      if (done && shut < 1) { shut = Math.min(1, shut + dt / 3.4); S.win.lift(0.55 * ease(clamp((shut - 0.2) / 0.8, 0, 1))); }
      // ── sitting ──
      if (seat) {
        seat.t += dt; const q = ease(clamp(seat.t / 1.1, 0, 1)); cam.x = seat.from.x + (seat.to.x - seat.from.x) * q; cam.z = seat.from.z + (seat.to.z - seat.from.z) * q; up = seat.off ? q : 1 - q; if (!seat.off) { const d = Math.atan2(Math.sin(-cam.yaw), Math.cos(-cam.yaw)); if (seat.t < 1.1) cam.yaw += d * Math.min(1, dt * 4); if (seat.t < 1.1 && !seat.off) cam.pitch += (0.02 - cam.pitch) * Math.min(1, dt * 4); }
        if (seat.off && q >= 1) { seat = null; S.walls.length = 0; S.walls.push(...all); E.rewall(); } else if (!seat.off && q >= 1) {
          sat += turn == null ? dt : 0; at(18, 'can', () => { snd.play('clunk', { v: 0.5, pan: panOf(bearing(cam, -R.side * 4, -7.6)) }); A.tell(TELLS.can); }); at(46, 'slip', () => { fell = 0; snd.play('pageturn', { v: 0.25, take: 1 }); A.tell(TELLS.slip); }); at(72, 'sit', () => speak(A, VOICE.sit)); at(96, 'fly', () => A.whisper(SAYS.fly)); at(118, 'leg', () => A.whisper(SAYS.leg)); at(124, 'leg2', () => speak(A, VOICE.leg)); at(146, 'back', () => { now -= 1; S.set(now); ding(0.4); tick = 0; A.tell(TELLS.back); });
          if (sat > WAIT && turn == null) { turn = 0; const l = snd.loop('flap', { v: soft ? 0.25 : 0.4 }); setTimeout(() => l.stop(0.2), 2600); E.V.onEnd(() => l.stop(0.1)); }
          E.offer('STAND UP', () => rise(E));
        }
      }
      // A number that somebody's left on the counter: it slides over the edge, and it comes down from side to side.
      if (fell != null && fell < 1) { fell = Math.min(1, fell + dt / 2.5); const e = ease(clamp(fell * 3, 0, 1)); const f = clamp((fell - 0.3) / 0.7, 0, 1); const u = calm ? 0 : Math.sin(f * 9) * (1 - f); S.loose.m = mat4.at(S.ledge[0] + R.side * 0.28 * f + 0.2 * u, 1.047 - 1.042 * f ** 1.4, S.ledge[1] + 0.16 * e + 0.2 * f, 0.3 + 0.5 * f, 1.25 * Math.sin(Math.PI * Math.min(1, f * 1.1)), 0.6 * u, 2.2); }
      if (seat) return;
      if (desk.step(dt, done > 0 && shut >= 1)) return;
      // ── standing ──
      if (!E.d.num) { if (dist(cam, S.machine.x, S.machine.z) < 1.6 && Math.abs(bearing(cam, S.machine.x, S.machine.z)) < 1) E.offer('TAKE A NUMBER', () => { E.offer(null); take(E, held, R, now); }); else { E.offer(null); if (E.t > 14 || cam.z < -2.6) A.whisper(SAYS.first); } return; }
      let c = null; let best = 1.95; for (const q of S.chairs) { const d = dist(cam, q.x, q.z); if (q.free && d < best && cam.z < q.z + 0.35 && Math.abs(bearing(cam, q.x, q.z)) < 1.1) { best = d; c = q; } }
      if (c && !done) E.offer('SIT DOWN', () => { E.offer(null); E.C.walk = false; seat = { x: c.x, z: c.z, t: 0, from: { x: cam.x, z: cam.z }, to: { x: c.x, z: c.z + 0.02 } }; S.walls.length = 0; S.walls.push(...all.filter((w) => w.row == null)); E.rewall(); snd.play('sit', { v: 0.45, at: 0.5 }); }); else E.offer(null);
      if (E.t > 45 && !sat) A.whisper(SAYS.or);
    },
    leave(E) { E.offer(null); if (!E.d.num) take(E, held, R, now); } });
}
function take(E, held, R, now) { E.d.num = true; E.carry([held], { at: [0.41, -0.21, -0.5], k: 0.85, ry: 0.15 }); snd.play('ticket', { v: 0.45 }); E.d.A.tell(`Your number’s ${two(R.num)}. The sign says ${two(now)}.`); E.d.A.whisper(SAYS.many(R.num - now - 1)); }

// ───────────────────────── the ones behind it ─────────────────────────
function past(E0, R, kind, i, to) {
  const S = older(E0.G, { kind, side: i % 2 ? R.side : -R.side, seed: R.seed + i * 7, show: R.signs[i], len: R.lens[i] }); const line = { wood: SAYS.smoke, stove: SAYS.stove, low: SAYS.low }[kind];
  return Object.assign(S, { next: { out: to }, step(E) { E.d.A.step(); late(E, R); if (E.cam.z < -2.5) E.d.A.whisper(line); } });
}

// ───────────────────────── the line ─────────────────────────
function line(E0, R) {
  const S = ropes(E0.G, { seed: R.seed }); let desk = null; let gone = 0; let idle = 0; let c0 = null; const soft = gentle();
  return Object.assign(S, { info: () => ({ gone, out: S.out }), enter(E) { E.C.slow = 1.1; desk ||= serve(E, S.win, 'walked', R); },
    step(E, dt) {
      const { cam } = E; const A = E.d.A; A.step(); late(E, R); if (E.over) return; idle += dt; if (cam.z < -1.5) A.whisper(SAYS.line);
      const n = S.let(dt, E.calm); if (n) { gone += n; if (gone < 4 || gone % 3 === 0) snd.play('stick', { v: (soft ? 0.12 : 0.2) * clamp(1.3 / (1 + gone * 0.05), 0.15, 1), rate: 1.25 + Math.random() * 0.15, pan: 0, far: gone > 12 ? 2600 : false }); } if (gone > 6) { if (!c0) { c0 = E.t; } if (E.t - c0 > 1.6 && !S.said) { S.said = true; speak(A, VOICE.rope); A.tell(VOICE.go); } }
      if (desk.step(dt, true)) return;
      if (S.out) { E.offer(null); return; }
      // Which one's in front of her.
      const down = Math.cos(cam.yaw) > 0.45; const i = Math.ceil((laneZ(0) - cam.z) / (laneZ(0) - laneZ(1)) - 0.05); const near = down && i >= 0 && i < LANES && cam.z - laneZ(i) < 1; const c = col(cam.x); const there = !(i % 2 ? c === 0 : c === col(99)); if (near && there) E.offer('UNHOOK THE ROPE', () => { E.offer(null); snd.play('stick', { v: 0.3, rate: 1.1 }); A.tell(TELLS.fall); S.unhook(cam.x, i); E.rewall(); }); else E.offer(null);
      if (idle > 22) A.whisper(SAYS.hook);
    } });
}

// ───────────────────────── all of it ─────────────────────────
export function waitWidget(io, spec) {
  const seed = spec.seed || 1; const r = dice(seed + 53); r(); const R = { seed, ...numbers(seed), side: r() < 0.5 ? 1 : -1, lens: [8.4 + r() * 1.6, 8.6 + r() * 1.6, 7 + r() * 1.4] };
  return maze(io, spec, {
    label: 'A waiting room.', start: 'room', speed: 1.7, from: { x: 0, z: -0.75, yaw: 0, pitch: -0.03 }, glass: null, all: ['room', 'wood', 'stove', 'low', 'line'],
    segs: { room: (E) => room(E, R), wood: (E) => past(E, R, 'wood', 0, 'stove'), stove: (E) => past(E, R, 'stove', 1, 'low'), low: (E) => past(E, R, 'low', 2, 'line'), line: (E) => line(E, R) },
    begin(E) { drone.set(null, 2); E.d.A = aside(E.W, E.S); E.d.bed = snd.loop('inside', { v: 0.42 }); snd.ready('chime2', 'ticket', 'sit', 'clunk', 'pageturn', 'paclick', 'deskbell', 'stamp', 'slide', 'stick', 'shutterup', 'flap', 'handle', 'tile', 'floor'); E.V.onEnd(() => E.d.bed?.stop(0.5)); },
  });
}

// ───────────────────────── in words ─────────────────────────
export function waitText(io, spec = {}) {
  return new Promise((resolve) => {
    const seed = spec.seed || 1; const R = numbers(seed); const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('PLEASE WAIT', [say, acts])); let now = R.now; let n = 0;
    const show = (lines, list) => { clear(say); clear(acts); say.append(...lines.filter(Boolean).map((l) => (typeof l === 'string' ? h('p', l) : l))); acts.append(...list.map(([t, f]) => btn(t, f, { cls: 'pixel' }))); }; const W = flatWhisper;
    const start = () => show(['It’s a waiting room with three rows of plastic chairs. The counter’s got its shutter down. There’s a machine for the numbers, and there’s nobody else here.'], [['TAKE A NUMBER', () => { snd.play('ticket', { v: 0.45 }); show([`Your number’s ${two(R.num)}. The sign over the counter says ${two(now)}.`, W(SAYS.many(R.num - now - 1)), 'The room goes on around the corner, and so do the chairs.'], ways()); }]]);
    const ways = () => [[n ? 'KEEP WAITING' : 'SIT DOWN', sit], ['GO AROUND THE CORNER', wood]];
    const sit = () => {
      n += 1; now += n === 4 ? -1 : 2; if (n < 6) snd.play('chime2', { v: 0.4 });
      const L = [null, [`You sit down. After a while there’s a chime, and the sign says ${two(now)}.`, TELLS.can], [`It says ${two(now)}.`, TELLS.slip, W(SAYS.fly)], [`It says ${two(now)}.`, `A loudspeaker clicks. ${VOICE.sit}`, W(SAYS.leg), VOICE.leg], [TELLS.back, 'You look at it for a long time, but it stays that way.']][n];
      if (L) { show(L, ways()); return; }
      snd.play('shutterup', { v: 0.4 }); show([`The numbers on the sign start to run, and when they stop it says ${two(R.num)}. That’s yours.`, 'The shutter goes up halfway.'], [['GO TO THE COUNTER', () => desk('sat')]]);
    };
    const wood = () => show(['The next room’s got wooden chairs and ashtrays. The sign in here’s got plates on it with the numbers painted on.', W(SAYS.smoke), 'It goes on around another corner.'], [['GO ON', () => show(['Then there are benches, and a stove with a kettle on it. There are paper numbers all over the floor.', W(SAYS.stove)], [['GO ON', () => show(['Then there are only stools, and they’re so low that your knees would be next to your ears. You have to be careful with the lamps.', W(SAYS.low)], [['GO ON', hall]])]])], ['GO BACK', () => show([`The sign says ${two(now)}.`], ways())]]);
    const hall = () => show(['The last one’s a hall, about the size of a train station. It’s got ropes on posts all the way across it, going back and forth.', 'There’s one window on the other side of it, and it’s lit.', W(SAYS.line)], [['WALK ALONG THE ROPES', () => { snd.play('tile', { v: 0.5 }); show(['You go all the way to the left, and then all the way to the right. After ten minutes you’re four ropes closer.', W(SAYS.hook)], [['UNHOOK THE ROPE', unhook]]); }], ['UNHOOK THE ROPE', unhook]]);
    const unhook = () => { snd.play('stick', { v: 0.3 }); show([`${TELLS.fall} They go one after another, all the way to the window.`, `A loudspeaker clicks. ${VOICE.rope}`, VOICE.go], [['WALK TO THE WINDOW', () => desk('walked')]]); };
    const desk = (how) => show(['The shutter’s half down, and you can see a desk behind it, and a lamp. There’s a bell.'], [['RING THE BELL', () => { snd.play('deskbell', { v: 0.6, take: 0 }); show(['You wait for a bit, but nobody comes to the window.'], [['PUT YOUR NUMBER IN', () => { snd.play('stamp', { v: 0.6, at: 0.8 }); show(['You push it under the shutter, and it’s pulled out of your fingers.', 'You hear a stamp come down. Then your number comes back out.'], [['TAKE IT', () => { clear(io.stage); resolve({ how, num: R.num, next: R.next }); }]]); }]]); }]]);
    start();
  });
}
