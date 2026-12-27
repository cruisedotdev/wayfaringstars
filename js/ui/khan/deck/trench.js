// The message (Agnes Khan's horror; docs/khan/HORROR18.md §4 and §8, docs/khan/research/trench.md). Byerley's.
//
// There's a trench across a racecourse, and she's got a message for the officer at the far end of it. The boards are wrong as often as they're right, but there's a telephone wire on the left wall, and that goes where she's going. Two of four things happen on the way
// (trench_events.js). Each time that one of them gets to her, the message gets some of it, and the third time there isn't a message any more. Between the two there are two long stretches where there's only the trench. She never sees anybody.
//
//   → { how: 'there' | 'lost', hits, read, kept, by }     read: she's read it. kept: she didn't leave it there. by: which one of them it was, if she lost it
//
//   trench_kit.js      how it's dug      trench_props.js   what's in it      trench_line.js     the ordinary bays      trench_places.js   the ones there's only one of
//   trench_field.js    the field         trench_events.js  the four things that can happen          trench_text.js     all of it in words
import { sleep } from '../../dom.js';
import { snd } from '../snd.js';
import { maze } from '../maze.js';
import { mat4 } from '../gl.js';
import { goal } from '../goal.js';
import { pa } from '../pa.js';
import { recall } from '../recall.js';
import { LONG } from '../whisper.js';
import { gentle, dist, bearing, ease, clamp, sayer, panOf } from '../view.js';
import { dicer, mix } from './trench_kit.js';
import { bay, fork, put } from './trench_line.js';
import { horn, jar, mug, tin } from './trench_props.js';
import { gate, kettle, signals, brolly, lane, bunk, corner, stalls, cut, fell, periscope, officer, ride, letterIn } from './trench_places.js';
import { EVENTS } from './trench_events.js';
import { letter, postcard, mask } from './trench_paper.js';
import './trench_sound.js';

import { GOAL, LAST, LINES, SAY, hurt } from './trench_text.js';

export { trenchText } from './trench_text.js';

// ───────────────────────── the way there ─────────────────────────
// The ordinary bays, by act. Each of them is only built once, and it comes around more than once (twin), so a long stretch of nothing doesn't take any longer to build.
const PLAIN = {
  1: { act: 1 }, 20: { act: 2, bend: 'zig', deco: (K) => put.shelf(K, -1, 5.2, [jar, tin]) }, 21: { act: 2 }, 30: { act: 3, bend: 'zig', deco: (K) => put.ladder(K, -1, 5.4) }, 31: { act: 3 }, 32: { act: 3, bend: 'zig', deco: (K) => put.spill(K, 1, K.D.total - 1.6, 4) }, 33: { act: 3, deco: (K) => put.shelf(K, -1, K.D.total - 1.4, [mug]) }, 34: { act: 3, bend: 'zig' }, 35: { act: 3, bend: 'hook' }, 36: { act: 3, deco: (K) => put.bandage(K, 1, 1.9) }, 4: { act: 4, deco: (K) => put.spill(K, -1, K.D.total - 1.5, 5) },
};
const twin = (s) => ({ ...s, items: s.items.map((it) => ({ ...it })) });
// It's a line of places, and each one of them knows what's next. Everything that isn't the same every night is decided in here.
export function route(seed, only = null) { // only: which two things happen, for looking at them
  const r = dicer(seed * 7 + 19); const coin = () => r() < 0.5; const pick = (l) => l.splice(Math.floor(r() * l.length), 1)[0]; const kinds = Object.keys(EVENTS); const two = only || [pick(kinds), pick(kinds)]; const side = [coin() ? 1 : -1, coin() ? 1 : -1, coin() ? 1 : -1]; const S = (n) => seed * 40 + n; const segs = {}; const guns = {}; const line = []; const built = {}; const uses = {};
  const step = (id, f, o = {}) => { segs[id] = f; line.push([id, o]); }; const q = (...l) => { for (const k of l) { const n = uses[k] = (uses[k] || 0) + 1; step(`q${k}${n > 1 ? `-${n}` : ''}`, (E) => twin(built[k] ||= bay(E.G, { seed: S(50 + +k), ...PLAIN[k] }))); } };
  // Where it splits. The wrong way's either a dead end or a way back to here, and the next time she comes past here it isn't the same any more.
  const forks = {}; const split = (id, n, act, wrong, text, after) => { const sd = side[n]; const [good, bad] = sd < 0 ? ['side', 'out'] : ['out', 'side']; const one = (again) => (E) => fork(E.G, { act, seed: S(20 + n), side: sd, deco: (K) => { const at = K.D.total * 0.42; if (!again) put.board(K, -sd, at, text, { hand: sd > 0 ? 1 : -1, w: 0.95, h: 0.2, y: 1.62 }); else after(K, -sd, at); } }); segs[`${id}2`] = one(true); step(id, one(false), forks[id] = { id, good, wrong: bad, to: wrong }); };
  step('gate', (E) => gate(E.G, { seed: S(1), num: 3 + Math.floor(r() * 5) })); step('c1', (E) => bay(E.G, { act: 1, seed: S(2), deco: (K) => { put.cloth(K, -1, K.D.S[2] - 1.2 < 2.4 ? 2.2 : 2.4, 7); const P = K.D.on(1, K.D.S[1] + 1.1, { y: 2.2, out: -0.5, flat: true }); horn({ m: K.m, P }, { tall: 1.3 }); } })); q(1);
  split('jA', 0, 1, 'stalls', ['OFFICER'], (K, sd, at) => put.board(K, sd, at, ['PADDOCK'], { hand: -side[0], w: 0.95, h: 0.2, y: 1.62 })); segs.stalls = (E) => stalls(E.G, { seed: S(3) }); q(21);
  // The same corner, four times over. Each time it's got less to do with a racecourse.
  const L = (n) => step(`l${n}`, (E) => corner(E.G, { act: n, seed: S(30), n: n - 1 })); L(1); step('b1', (E) => bay(E.G, { act: 2, seed: S(5), bend: 'zig' })); q(20, 21, 20); { const sd = coin() ? 1 : -1; step('tea1', (E) => kettle(E.G, { act: 2, seed: S(4), side: sd })); } q(21);
  split('jB', 1, 2, 'loop', ['OFFICER'], (K, sd, at) => put.board(K, sd, at, ['OFFICER'], { hand: -side[1], w: 0.95, h: 0.2, y: 1.62, rz: 0.35 })); segs.loop = (E) => bay(E.G, { act: 2, seed: S(6), bend: 'hook', flip: side[1] > 0 ? 1 : -1 }); q(20);
  { const sd = coin() ? 1 : -1; if (coin()) step('bunk', (E) => bunk(E.G, { act: 2, seed: S(19), side: sd })); else step('scope', (E) => periscope(E.G, { act: 2, seed: S(10), side: sd })); } q(21); const event = (id, k) => step(id, (E) => EVENTS[k](E.G, E.d.T, { act: 3, seed: S(id === 'x1' ? 7 : 8) })); event('x1', two[0]);
  // From here to the second one there's a stretch of about a minute where nothing happens, then an umbrella and a telephone, and then another one.
  q(30, 31, 32); L(2); q(33, 35); { const sd = coin() ? 1 : -1; step('lane', (E) => lane(E.G, { act: 3, seed: S(12), side: sd })); } q(36, 34, 31, 30);
  const C = () => { split('jC', 2, 3, 'cut', ['TO THE FRONT'], (K, sd, at) => put.board(K, sd, at, ['TO THE'], { w: 0.5, h: 0.2, y: 1.5, rz: -0.5 })); segs.cut = (E) => cut(E.G, { seed: S(11) }); }; { const sd = coin() ? 1 : -1; step('umb', (E) => brolly(E.G, { act: 3, seed: S(13), side: sd })); } q(32); C(); q(33, 35); { const sd = coin() ? 1 : -1; step('sig', (E) => signals(E.G, { act: 3, seed: S(9), side: sd })); } q(36, 30, 34); L(3); q(31, 32, 36, 35); event('x2', two[1]);
  { const sd = coin() ? 1 : -1; step('m1', (E) => lane(E.G, { act: 4, seed: S(14), side: sd, deco: (K) => { put.ladder(K, -1, 2.2); put.spill(K, 1, K.D.total - 1.6, 5); } })); } L(4); q(4, 4); { const sd = coin() ? 1 : -1; step('tea3', (E) => kettle(E.G, { act: 4, seed: S(15), side: sd, kinds: [['mud', 'mud'], ['planks', 'mud'], ['mud', 'wattle']], deco: (K) => { put.bandage(K, 1, K.D.total - 1.4); } })); } step('off', (E) => officer(E.G, { seed: S(16) }));
  segs.fell = (E) => fell(E.G, { act: 3, seed: S(17) }); segs.ride = (E) => ride(E.G, { seed: S(18) });
  // Now that it's known what comes after what. The guns start at b1, they get closer until the second event's over, and then they stop.
  const next = {}; const ids = line.map(([id]) => id); const [from, to] = [ids.indexOf('b1'), ids.indexOf('x2')]; line.forEach(([id, o], i) => { const g = i < from || i > to ? 0 : mix(0.15, 0.7, (i - from) / (to - from)); guns[id] = guns[`${id}2`] = g; if (o.to) guns[o.to] = g; const then = ids[i + 1]; if (!then) { next[id] = {}; return; } if (!o.good) { next[id] = { out: then }; return; } next[id] = { [o.good]: then, [o.wrong]: o.to }; next[`${id}2`] = { [o.good]: then, [o.wrong]: o.to === 'loop' ? 'loop' : 'fell' }; });
  next.loop = { out: 'jB2' }; const made = {}; for (const id in segs) made[id] = (E) => { const s = segs[id](E); s.next = { ...next[id] }; if (s.outside) { const go = s.live; s.live = (e, dt, now) => { go?.(e, dt, now); s.outside.on = e.cur === s; }; } return s; }; const twice = ['loop', 'jB2'];
  return { segs: made, guns, two, line: ids, forks, twice, side, all: [...Object.keys(segs).filter((k) => k !== 'gate'), ...twice] };
}

export function trenchWidget(io, spec) {
  const seed = spec.seed || 1; const R = route(seed, spec.two); const soft = gentle(); const seen = new Set(); let box = null; let guns = null; let talk = null; let aim = null; let hear = null; let sky = null; let boil = null; let over = false; let v = 0; let lose = null; let shown = -1; let due = null;
  // One thing at a time. T.last is when the last one was over, and nothing that can wait starts before it's been quiet for a while. After the second event it doesn't have to be quiet for that long any more.
  const busy = (E, secs) => { T.last = Math.max(T.last, E.t + secs); }; const free = (E) => E.t - T.last > (seen.has('in m1') ? 10 : 18);
  const T = {
    soft, seed, hits: 0, lost: false, safe: 0, read: false, kept: false, last: 0,
    tell(E, line, ms = 3000) { hear.say(line, { ms }); busy(E, ms / 1000); }, her(E, line) { if (E.W.say(line)) busy(E, LONG(line) / 1000); }, order(E, text, o = {}) { talk.say('byerley', text, { v: 0.75, ...o }); busy(E, Math.max(1.5, text.length * 0.068)); }, stopGuns() { v = 0; guns?.set({ v: 0 }); }, mask: (o) => box.set(o),
    // Something's gotten to her. What happens to her is what happens to the message.
    hit(E, line) { if (T.lost || E.t < T.safe) return; T.safe = E.t + 5; T.hits += 1; T.by = R.line.includes(E.cur.id) ? R.two[E.cur.id === 'x1' ? 0 : 1] : null; if (!soft && T.hits >= 3) { T.tell(E, line, 2400); down(E); return; } hold(E); T.tell(E, `${line} ${hurt(T.hits)}`.trim(), 6400); if (T.hits === 2 && !soft) aim.set(LAST); },
  };
  const hold = (E) => { const k = Math.min(T.hits, 2); if (shown === k && E.carried) return; shown = k; E.carry([letterIn(E.G, k)], { at: [0.27, -0.27, -0.56], k: 0.92, ry: -0.32, rx: -0.5 }); };
  // It's gone. She's on her back on that stretcher, and it's going back past everything that she's been past, and there isn't anybody at either end of it.
  const down = async (E) => {
    T.lost = true; due = null; E.offer(null); T.mask(null); E.stop(); talk.stop(); aim.clear(); T.stopGuns(); snd.play('trblast', { v: soft ? 0.3 : 1.15 }); E.root.classList.add('k3-black', 'k3-now'); E.carry(null); E.cur.leave?.(E); E.C.slow = 1; E.mood.fog = 1; await sleep(2600); if (E.over) return; hear.el.replaceChildren(); const s = E.make('ride'); E.cam.x = 0; E.cam.z = -0.6; E.cam.yaw = 0; E.cam.pitch = 1; E.enter(s); E.C.walk = false; s.eye = () => 0.92; s.steps = 0; hold(E); lose = { s, t: 0, d: 0.8 }; E.root.classList.remove('k3-black', 'k3-now');
  };
  const carried = (E, dt) => {
    const L = lose; const D = L.s.D; L.t += dt; L.d = Math.min(D.total - 3, L.d + dt * 1.35); const p = D.pos(L.d); const { cam } = E; cam.x = p[0]; cam.z = p[2]; const a = D.pos(L.d + 1.2); const want = Math.atan2(a[0] - p[0], -(a[2] - p[2])); if (E.C.used === (L.used ?? E.C.used)) { cam.yaw += Math.atan2(Math.sin(want - cam.yaw), Math.cos(want - cam.yaw)) * Math.min(1, dt * 1.8); cam.pitch += (0.85 + (E.calm ? 0 : 0.02 * Math.sin(L.t * 5)) - cam.pitch) * Math.min(1, dt); } L.used = E.C.used;
    const [f, b] = [D.pos(L.d + 1.2), D.pos(Math.max(0, L.d - 1.2))]; L.s.bier.m = mat4.at((f[0] + b[0]) / 2, 0.7, (f[2] + b[2]) / 2, Math.atan2(b[0] - f[0], b[2] - f[2])); const say = (at, k, fn) => { if (L.t > at && !seen.has(k)) { seen.add(k); fn(); } };
    say(2, 'l1', () => T.tell(E, SAY.back, 5000)); say(14, 'l2', () => { E.carry(null); snd.play('unfold', { v: 0.4 }); T.tell(E, SAY.gone, 3600); }); say(21, 'l3', () => { E.C.release(); E.C.look = false; postcard(E.root, () => finish(E, { how: 'lost' })); }); if (L.t > 90) finish(E, { how: 'lost' });
  };
  const finish = (E, res) => { if (over) return; over = true; guns?.stop(0.6); sky?.stop(0.6); talk?.stop(); E.end({ hits: T.hits, read: T.read, kept: T.kept, by: T.by || null, seed, ...res }, 1100); };

  // ───────────────────────── what there is to do in them ─────────────────────────
  const once = (k) => !seen.has(k) && seen.add(k); const near = (cam, p, d = 1.3, w = 1.1) => p && dist(cam, p.x, p.z) < d && Math.abs(bearing(cam, p.x, p.z)) < w;
  // Something that she can look at, if she wants to. It's only offered once.
  const look = (p, d, label, fn, w) => (E) => { const { cur, cam } = E; const g = cur.d ||= {}; if (!g.done && near(cam, cur[p], d, w)) E.offer(label, () => { g.done = true; E.offer(null); fn(E); }); else E.offer(null); };
  const DO = {
    gate(E, dt) { const { cur } = E; const g = (cur.d ||= { t: 0 }); if (cur.t < 0.1) g.t = 0; g.t += dt; if (g.t > 1.6 && once('bell')) snd.play('bell', { v: 0.4 }); if (g.t > 2.4 && !g.open) { g.open = 0.001; snd.play('trgate', { v: soft ? 0.3 : 0.5 }); cur.unbar(E); busy(E, 2); if (!E.calm) E.V.body.kick({ pitch: 0.05 }); } if (g.open) { g.open += dt; cur.swing(g.open); } },
    umb: look('umb', 1.25, 'LOOK AT THE UMBRELLA', (E) => { recall.find('trench', 'umbrella'); snd.play('umbshut', { v: 0.3 }); T.tell(E, SAY.umbrella, 7600); }, 0.8),
    bunk: look('bed', 1.45, 'FEEL THE PILLOW', (E) => T.her(E, SAY.pillow)),
    cut: look('names', 1.5, 'READ THE LAST ONES', (E) => { recall.find('trench', 'names'); T.tell(E, SAY.names, 5000); }),
    sig(E, dt) { const { cur, cam } = E; const g = cur.d ||= {}; const p = cur.phone; const d = dist(cam, p.x, p.z); if (!g.done && !g.ring && d < 4.2 && free(E)) g.ring = snd.loop('trbuzz', { v: 0.35 }); if (g.ring && near(cam, p, 1.7)) E.offer('PICK IT UP', () => { g.done = true; g.ring.stop(0.05); g.ring = null; snd.play('handset', { v: 0.6 }); E.offer(null); g.say = 0; }); else E.offer(null); if (g.ring && (d > 6 || cam.z < p.z - 3.4)) { g.ring.stop(0.5); g.ring = null; g.done = true; }
      if (g.say != null) { g.say += dt; if (g.say > 0.6 && once('tel1')) { T.tell(E, SAY.phone, 6000); snd.play('crackling', { v: 0.12 }); } if (g.say > 7.4) { T.her(E, SAY.voice); g.say = null; } } },
    scope(E, dt) { const { cur, cam } = E; const g = cur.d ||= {}; const p = cur.scope; if (g.on) { g.t += dt; const k = ease(g.t / 0.9) * (1 - ease((g.t - 9.2) / 0.9)); cam.x = p.x; cam.z = p.z; g.eye = mix(1.5, 2.72, k); cam.pitch += (0.02 - cam.pitch) * Math.min(1, dt * 3); cam.yaw += Math.atan2(Math.sin(p.yaw - cam.yaw), Math.cos(p.yaw - cam.yaw)) * Math.min(1, dt * 4); box.slit(k); cur.other(ease((g.t - 4) / 1.4)); if (g.t > 6 && once('s2')) T.her(E, SAY.scope); if (g.t > 10.2) { g.on = false; g.done = true; box.slit(0); E.C.walk = E.C.look = true; cur.other(0); } return; } cur.eye = () => 1.5; if (!g.done && near(cam, p, 0.95)) E.offer('LOOK THROUGH IT', () => { E.offer(null); g.on = true; g.t = 0; E.C.walk = E.C.look = false; cur.eye = () => g.eye ?? 1.5; }); else E.offer(null); },
    tea3(E, dt) { const { cur, cam } = E; const g = cur.d ||= { t: 0 }; const d = dist(cam, cur.pot.x, cur.pot.z); if (g.off) return; cur.hot = clamp((5.5 - d) / 4, 0.3, 1); if (d < 3.4 && !g.on) { g.on = true; g.t = 0; g.s = snd.play('trkettle', { v: soft ? 0.25 : 0.55 }); } if (!g.on) return; g.t += dt; if (g.t > 1.1 && once('k1') && !E.calm) E.V.body.kick({ y: -0.35, pitch: -0.25 }); if (g.t > 2.8 && once('k2')) T.her(E, SAY.kettle); if (g.t > 2.8 && near(cam, cur.pot, 1.7)) E.offer('TAKE IT OFF THE FIRE', () => { g.off = true; cur.lift(true); g.s?.(0.25); g.s = null; cur.hot = 0; E.offer(null); snd.play('tin', { v: 0.4 }); }); else E.offer(null); },
    off(E, dt) { const { cur, cam } = E; const g = cur.d ||= { t: 0, ph: 0 }; g.t += dt; for (const c of cur.cloths) { const dz = cam.z - c.z; if (Math.abs(dz) < 0.3 && !c.done) { c.done = true; c.v = -5.5; snd.play('curtain', { v: 0.35 }); } if (Math.abs(dz) > 0.7) c.done = false; }
      if (cam.z < cur.z2 - 0.2 && once('o1')) aim.set('Give the message to the officer.'); const at = cur.tray; if (g.ph === 0) { if (near(cam, at, 1.25, 1.2)) E.offer('PUT IT ON THE DESK', () => lay(E, cur), 'READ IT FIRST', () => read(E, cur)); else E.offer(null); }
      // There isn't anything else to do, so she turns around, and when she turns back there's another one. She can't get out before she's got it. It's come down up there.
      if (g.ph === 2) { g.w += dt; if (!g.env.on) { if (g.w > 3 && E.t > T.last + 3 && Math.abs(bearing(cam, at.x, at.z)) > 1.35) { g.env.on = true; snd.play('pageturn', { v: 0.5, pan: panOf(bearing(cam, at.x, at.z)) }); T.tell(E, SAY.rustle, 3200); } } else if (near(cam, at, 1.35, 1.2)) E.offer('TAKE IT', () => { g.env.on = false; E.offer(null); g.ph = 3; g.w = 0; aim.clear(); shown = -1; E.carry([letterIn(E.G, 0)], { at: [0.02, -0.12, -0.42], k: 1.1, ry: 0, rx: -0.15 }); T.tell(E, SAY.next, 5200); }); else E.offer(null); }
      if (g.ph === 3) { g.w += dt; if (g.w > 5.4) finish(E, { how: 'there' }); } },
  };
  const read = (E, cur) => { due = null; E.offer(null); E.C.release(); E.C.walk = E.C.look = false; snd.play('unfold', { v: 0.7 }); T.read = true; recall.find('trench', 'letter'); letter(E.root, true, { 'PUT IT ON THE DESK': () => { E.C.walk = E.C.look = true; lay(E, cur); }, 'KEEP IT': () => { E.C.walk = E.C.look = true; T.kept = true; E.carry(null); T.her(E, SAY.keep); after(E, cur); } }); };
  const lay = (E, cur) => { due = null; E.offer(null); E.carry(null); snd.play('pageturn', { v: 0.5 }); T.tell(E, T.read ? SAY.laid : SAY.unread, T.read ? 5000 : 7200); after(E, cur); };
  const after = (E, cur) => { const g = cur.d; g.ph = 2; g.w = 0; g.env = E.add(cur, letterIn(E.G, 0)); g.env.m = mat4.at(cur.desk.x - 0.3, cur.desk.y + 0.012, cur.desk.z + 0.2, 0.3, -Math.PI / 2); g.env.on = false; aim.set('Go back.'); if (E.cur === cur && cur.links.in) E.swap(cur, 'in', 'fell'); };

  return maze(io, spec, {
    label: 'A trench, and a message to take to the other end of it.', start: 'gate', segs: { ...R.segs }, stub: 'fell', all: R.all, from: { x: 0, z: 0.35 }, speed: 1.62,
    begin(E) {
      E.d.T = T; box = mask(E.root); hear = sayer(); hear.el.classList.add('trench-hear'); E.root.append(hear.el); talk = pa(E); aim = goal(E); aim.set(GOAL); hold(E); E.V.onEnd(() => { guns?.stop(0.2); sky?.stop(0.2); boil?.stop(0.2); box.set(null); }); snd.ready('trgate', 'floor', 'unfold', 'heart', 'bell', 'shot'); if (window.WFS?.test) window.WFS.trench = { T, R, down: () => down(E), get lose() { return lose; } };
    },
    step(E, dt) {
      const { cur, cam } = E; const id = cur.id; talk.step(dt); aim.step(dt); if (lose) { carried(E, dt); return; } if (T.lost) return; guns ||= snd.loop('trguns', { v: 0 }); sky ||= snd.loop('trlark', { v: 0 }); const g = (cur.guns ?? 1) * (R.guns[id] ?? 0.3) * (soft ? 0.5 : 1); v += (g - v) * Math.min(1, dt * (g < v ? 3 : 0.4)); guns.set({ v: v * 0.8 }); sky.set({ v: ['m1', 'l4', 'q4', 'q4-2'].includes(id) || (id === 'tea3' && !cur.d?.on) ? 0.3 : 0, pan: 0.4 * Math.sin(E.t * 0.1) });
      // What's said in here, once there's room for it.
      if (due?.here && due.id !== id) due = null; if (once(`in ${id}`)) { aim.got(); if (LINES[id]) due = { ...LINES[id], id }; else if (id === 'x1' || id === 'x2') due = null; } if (due && free(E) && (id !== 'off' || cam.z < cur.z2 - 0.2)) { const l = due; due = null; if (l.pa) T.order(E, l.pa); else T.her(E, l.her); }
      // A way that ends. What's behind her isn't what it was, as soon as she can't see it.
      for (const k of ['jA', 'jC']) { const f = R.forks[k]; if (id === f.to && cur.links.in?.seg.id === k && cam.z < -2.6 && E.unseen('in', 2.4)) E.swap(cur, 'in', `${k}2`, f.wrong); } if (id !== 'x1' && id !== 'x2') { E.C.slow = 1; E.mood.fog = 1; } DO[id]?.(E, dt);
      const p = cur.pot && !cur.d?.off ? cur.pot : null; boil ||= snd.loop('trboil', { v: 0 }); boil.set(p ? { v: 0.7 * clamp(1.3 - dist(cam, p.x, p.z) / 5, 0, 1), pan: panOf(bearing(cam, p.x, p.z)) } : { v: 0 });
    },
  });
}
