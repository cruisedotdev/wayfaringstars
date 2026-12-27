// The message (Agnes Khan's horror; docs/khan/HORROR18.md §4 and §8, docs/khan/research/trench.md). Byerley's.
//
// The counselor's pushed a note and an envelope under her door: could she drop this off at the office tonight. On the way there the hall turns into a trench, and it's a message for an officer. The boards are wrong as often as they're right, but there's a telephone wire on the left wall, and that goes where she's going. Three of six things happen on the way
// (trench_events.js). Each time that one of them gets to her, the message gets some of it, and the third time there isn't a message any more. In between there are long stretches where there's only the trench, and in one of those there are boots behind her. She never sees anybody. What's in the message is what nobody told the people in the church, and it's always forty minutes late.
//
//   → { how: 'there' | 'lost', hits, read, kept, by }     read: she's read it. kept: she didn't leave it there. by: which one of them it was, if she lost it
//
//   trench_kit.js      how it's dug      trench_props.js   what's in it      trench_line.js     the ordinary bays      trench_places.js   the ones there's only one of
//   trench_field.js    the field         trench_events.js  four of the things that can happen (trench_more.js: the other two, and the boots; trench_shell.js: what a shell does; trench_mask.js: the inside of the mask)          trench_paper.js    what she reads          trench_text.js     all of it in words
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
import { door, kettle, signals, brolly, lane, bunk, corner, cut, fell, periscope, officer, ride } from './trench_places.js';
import { home, hall, HALLS } from './trench_home.js';
import { room, KINDS } from './trench_rooms.js';
import { snow } from './trench_snow.js';
import { EVENTS } from './trench_events.js';
import { boots } from './trench_more.js';
import { sheet, noteEl, messageEl, pileEl, slipEl, cover, noteIn, slipIn } from './trench_paper.js';
import { mask } from './trench_mask.js';
import './trench_sound.js';

import { AIM, LINES, ROOMS, SAY, hurt } from './trench_text.js';

export { trenchText } from './trench_text.js';

// ───────────────────────── the way there ─────────────────────────
// The ordinary bays, by act. Each of them is only built once, and it comes around more than once (twin), so a long stretch of nothing doesn't take any longer to build.
const PLAIN = {
  1: { act: 1, rail: [true, true] }, 20: { act: 2, bend: 'zig', deco: (K) => { put.shelf(K, -1, 2.6, [jar, tin]); put.roof(K, K.D.S[2] + 0.7, K.D.S[3] - 0.6); } }, 21: { act: 2, bend: 'wave', wet: 0.8 }, 30: { act: 3, bend: 'zig', deco: (K) => { put.ladder(K, -1, 5.4); put.bridge(K, 2.4); } }, 31: { act: 3, bend: 'crank', wet: 0.6 },
  32: { act: 3, deep: 0.42, wet: 1, deco: (K) => put.spill(K, 1, K.D.total - 1.6, 4) }, 33: { act: 3, bend: 'long', wide: 0.5, deco: (K) => { put.shelf(K, -1, K.D.total - 1.4, [mug]); put.bridge(K, K.D.S[1] + 1.4, { ry: -0.3 }); } }, 34: { act: 3, bend: 'wave' }, 35: { act: 3, bend: 'hook' }, 36: { act: 3, bend: 'crank', deco: (K) => { put.bandage(K, 1, 1.2); put.roof(K, K.D.S[2] + 0.75, K.D.S[3] - 0.75); } }, 4: { act: 4, wide: 0.35, deco: (K) => put.spill(K, -1, K.D.total - 1.5, 5) },
};
const twin = (s) => ({ ...s, items: s.items.map((it) => ({ ...it })) });
// It's a line of places, and each one of them knows what's next. Everything that isn't the same every night is decided in here, and nothing's built, so the version in words asks this, too.
//
//   three    which three things happen: x1 x2 x3        halls   from her room into the trench         kinds   { r1, r2, r3 }: what each room is (trench_rooms.js)
//   boots    ordinary bays in a row, with nothing else going on in them              forks   { jA, jB, jC }: which way is the right one (good), and where the wrong one goes (to)
export function route(seed, only = null, spec = {}) { // only: which three things happen, for looking at them. spec: what her room's like (room, look), and kinds: which rooms there are, for looking at them, too
  const r = dicer(seed * 7 + 19); const coin = () => r() < 0.5; const pick = (l) => l.splice(Math.floor(r() * l.length), 1)[0]; const all = Object.keys(EVENTS); const three = only || [pick(all), pick(all), pick(all)]; const side = [coin() ? 1 : -1, coin() ? 1 : -1, coin() ? 1 : -1]; const S = (n) => seed * 40 + n; const segs = {}; const guns = {}; const line = []; const built = {}; const uses = {};
  const step = (id, f, o = {}) => { segs[id] = f; line.push([id, o]); return id; }; const q = (...l) => l.map((k) => { const n = uses[k] = (uses[k] || 0) + 1; return step(`q${k}${n > 1 ? `-${n}` : ''}`, (E) => twin(built[k] ||= bay(E.G, { seed: S(50 + +k), ...PLAIN[k] }))); });
  // Something that's on one side of the way, and either side will do.
  const on = (id, f, o) => { const sd = coin() ? 1 : -1; step(id, (E) => f(E.G, { ...o, seed: S(o.seed), side: sd })); }; const event = (n) => step(`x${n + 1}`, (E) => EVENTS[three[n]](E.G, E.d.T, { act: 3, seed: S([7, 8, 26][n]) }));
  // The one that can come down is one of the events, so it isn't an ordinary room on the same night.
  const rooms = KINDS.filter((k) => k !== 'bunks' || !three.includes('buried')); const kinds = {}; const chamber = (n) => { const id = `r${n}`; const kind = kinds[id] = spec.kinds?.[n - 1] || pick(rooms); step(id, (E) => room(E.G, kind, { act: n > 1 ? 3 : 2, seed: S(30 + n) })); };
  // Where it splits. The wrong way's either a dead end or a way back to here, and the next time she comes past here it isn't the same any more.
  const forks = {}; const split = (id, n, act, wrong, text, after) => { const sd = side[n]; const [good, bad] = sd < 0 ? ['side', 'out'] : ['out', 'side']; const one = (again) => (E) => fork(E.G, { act, seed: S(20 + n), side: sd, rail: n ? null : [true, false], deco: (K) => { const at = K.D.total * 0.42; if (!again) put.board(K, -sd, at, text, { hand: sd > 0 ? 1 : -1, w: 0.95, h: 0.2, y: 1.62 }); else after(K, -sd, at); } }); segs[`${id}2`] = one(true); step(id, one(false), forks[id] = { id, good, wrong: bad, to: wrong }); };
  // Her room, and the corridor that turns into it.
  step('room', (E) => home(E.G, spec)); HALLS.forEach((id, i) => step(id, (E) => hall(E.G, i, { seed: S(1) })));
  step('c1', (E) => bay(E.G, { act: 1, seed: S(2), rail: [false, true], deco: (K) => { const P = K.D.on(1, K.D.S[1] + 1.1, { y: 2.2, out: -0.5, flat: true }); horn({ m: K.m, P }, { tall: 1.3 }); } })); q(1);
  split('jA', 0, 1, 'door', ['OFFICER'], (K, sd, at) => put.board(K, sd, at, ['OFFICER'], { hand: -side[0], w: 0.95, h: 0.2, y: 1.62, rz: 0.1 })); segs.door = (E) => door(E.G, { seed: S(3) }); q(21);
  // The same corner, four times over. Each time there's less left of it.
  const L = (n) => step(`l${n}`, (E) => corner(E.G, { act: n, seed: S(30), n: n - 1 })); L(1); step('b1', (E) => bay(E.G, { act: 2, seed: S(5), bend: 'zig' })); on('tea1', kettle, { act: 2, seed: 4 }); chamber(1); q(20);
  split('jB', 1, 2, 'loop', ['OFFICER'], (K, sd, at) => put.board(K, sd, at, ['OFFICER'], { hand: -side[1], w: 0.95, h: 0.2, y: 1.62, rz: 0.35 })); segs.loop = (E) => bay(E.G, { act: 2, seed: S(6), bend: 'hook', flip: side[1] > 0 ? 1 : -1 }); q(21);
  if (coin()) on('bunk', bunk, { act: 2, seed: 19 }); else on('scope', periscope, { act: 2, seed: 10 }); q(20); event(0);
  // From here to the second one there's a stretch of about a minute where nothing happens, and an umbrella.
  q(30, 32); L(2); q(33); chamber(2); q(35); on('lane', lane, { act: 3, seed: 12 }); q(36); on('umb', brolly, { act: 3, seed: 13 }); event(1);
  // And from there to the third one there's another one, five bays long.
  split('jC', 2, 3, 'cut', ['TO THE FRONT'], (K, sd, at) => put.board(K, sd, at, ['TO THE'], { w: 0.5, h: 0.2, y: 1.5, rz: -0.5 })); segs.cut = (E) => cut(E.G, { seed: S(11) }); on('sig', signals, { act: 3, seed: 9 }); const boots = q(31, 30, 34, 36, 32); chamber(3); L(3); q(33); event(2);
  on('m1', lane, { act: 4, seed: 14, deco: (K) => { put.ladder(K, -1, 2.2); put.spill(K, 1, K.D.total - 1.6, 5); } }); q(4); L(4); q(4); on('tea3', kettle, { act: 4, seed: 15, kinds: [['mud', 'mud'], ['planks', 'mud'], ['mud', 'wattle']], deco: (K) => { put.bandage(K, 1, K.D.total - 1.4); } }); step('off', (E) => officer(E.G, { seed: S(16) })); step('snow', (E) => snow(E.G, { seed: S(17) }));
  segs.fell = (E) => fell(E.G, { act: 3, seed: S(17) }); segs.ride = (E) => ride(E.G, { seed: S(18) });
  // Now that it's known what comes after what. The guns are so far off in the last bits of the corridor that they could be a boiler. They get closer until the third event's over, and then they stop.
  const next = {}; const ids = line.map(([id]) => id); const [from, to] = [ids.indexOf('h5'), ids.indexOf('x3')]; line.forEach(([id, o], i) => { const g = i < from || i > to ? 0 : mix(0.03, 0.7, (i - from) / (to - from)); guns[id] = guns[`${id}2`] = g; if (o.to) guns[o.to] = g; const then = ids[i + 1]; if (!then) { next[id] = {}; return; } if (!o.good) { next[id] = { out: then }; return; } next[id] = { [o.good]: then, [o.wrong]: o.to }; next[`${id}2`] = { [o.good]: then, [o.wrong]: o.to === 'loop' ? 'loop' : 'fell' }; });
  next.loop = { out: 'jB2' }; const made = {}; for (const id in segs) made[id] = (E) => { const s = segs[id](E); s.next = { ...next[id] }; if (s.outside) { const go = s.live; s.live = (e, dt, now) => { go?.(e, dt, now); s.outside.on = e.cur === s; }; } return s; }; const twice = ['loop', 'jB2'];
  return { segs: made, guns, three, two: three, kinds, halls: [...HALLS], boots, line: ids, forks, twice, side, all: [...Object.keys(segs).filter((k) => k !== 'room'), ...twice] };
}

export function trenchWidget(io, spec) {
  const seed = spec.seed || 1; const R = route(seed, spec.three || null, spec); const soft = gentle(); const seen = new Set(); let box = null; let guns = null; let talk = null; let aim = null; let hear = null; let sky = null; let boil = null; let blow = null; let open = false; let over = false; let v = 0; let lose = null; let due = null; const feet = boots({ soft, tell: (...a) => T.tell(...a), her: (...a) => T.her(...a) }, R.boots);
  // One thing at a time. T.last is when the last one was over, and nothing that can wait starts before it's been quiet for a while. After the third event it doesn't have to be quiet for that long any more.
  const busy = (E, secs) => { T.last = Math.max(T.last, E.t + secs); }; const free = (E, soon) => E.t - T.last > (soon ?? (seen.has('in m1') ? 10 : 18)); const EV = (id) => /^x\d$/.test(id);
  // The envelope. She's holding it at her side, and she lifts it up when there's something to see on it. down: she needs both of her hands, or she isn't looking at it. to: what it says on it the next time that she does.
  const H = { on: false, who: 0, l: 0, d: 1, until: 0, down: false, to: null, key: '' }; const covers = {};
  const hand = (E, dt) => {
    if (!H.on) return; H.l += ((E.t < H.until ? 1 : 0) - H.l) * Math.min(1, dt * 3.4); H.d += ((H.down ? 1 : 0) - H.d) * Math.min(1, dt * 3); if (H.to != null && H.d > 0.93) { H.who = H.to; H.to = null; } const k = Math.min(T.hits, 2); const a = ease(H.l); const key = `${H.who}${k}${H.l.toFixed(3)}${H.d.toFixed(3)}`; if (key === H.key && E.carried) return; H.key = key;
    E.carry(H.d > 0.985 ? null : [covers[`${H.who}${k}`] ||= cover(E.G, k, H.who)], { at: [mix(0.27, 0.01, a), mix(-0.27, 0.02, a) - 0.42 * H.d, mix(-0.56, -0.43, a)], k: mix(0.92, 1.1, a), ry: mix(-0.32, 0, a), rx: mix(-0.5, -0.12, a), up: 1 });
  };
  const T = {
    soft, seed, hits: 0, lost: false, safe: 0, read: false, kept: false, last: 0, hands(on) { H.down = !on; },
    tell(E, line, ms = 3000) { hear.say(line, { ms }); busy(E, ms / 1000); }, her(E, line) { if (E.W.say(line)) busy(E, LONG(line) / 1000); }, order(E, text, o = {}) { talk.say('byerley', text, { v: 0.75, ...o }); busy(E, Math.max(1.5, text.length * 0.068)); }, stopGuns() { v = 0; guns?.set({ v: 0 }); }, mask: (o) => (o === 'off' ? box.off() : box.set(o)),
    // Something's gotten to her. What happens to her is what happens to the message. Each of the three only costs it something once, so it can't be lost before the third one.
    hit(E, line) { if (T.lost || E.t < T.safe) return; T.safe = E.t + 5; if (T.where === E.cur.id) { T.tell(E, line, 3400); return; } T.where = E.cur.id; T.hits += 1; T.by = EV(E.cur.id) ? R.three[E.cur.id[1] - 1] : null; if (!soft && T.hits >= 3) { T.tell(E, line, 2400); down(E); return; } T.tell(E, `${line} ${hurt(T.hits)}`.trim(), 6400); if (T.hits === 2 && !soft) aim.set(AIM.last); },
  };
  // It's gone. She's on her back on that stretcher, and it's going back past everything that she's been past, and there isn't anybody at either end of it.
  const down = async (E) => {
    T.lost = true; due = null; E.offer(null); T.mask(null); E.stop(); talk.stop(); aim.clear(); T.stopGuns(); snd.play('trhit', { v: soft ? 0.3 : 1.2, take: 1 }); E.root.classList.add('k3-black', 'k3-now'); H.on = false; E.carry(null); E.cur.leave?.(E); snd.hush(1, 2); E.C.slow = 1; E.mood.fog = E.mood.lamp = 1; await sleep(2600); if (E.over) return; hear.el.replaceChildren(); const s = E.make('ride'); E.cam.x = 0; E.cam.z = -0.6; E.cam.yaw = 0; E.cam.pitch = 1; E.enter(s); E.C.walk = false; s.eye = () => 0.92; s.steps = 0; Object.assign(H, { on: true, down: false, d: 0 }); lose = { s, t: 0, d: 0.8 }; E.root.classList.remove('k3-black', 'k3-now');
  };
  const carried = (E, dt) => {
    const L = lose; const D = L.s.D; L.t += dt; L.d = Math.min(D.total - 3, L.d + dt * 1.35); const p = D.pos(L.d); const { cam } = E; cam.x = p[0]; cam.z = p[2]; const a = D.pos(L.d + 1.2); const want = Math.atan2(a[0] - p[0], -(a[2] - p[2])); if (E.C.used === (L.used ?? E.C.used)) { cam.yaw += Math.atan2(Math.sin(want - cam.yaw), Math.cos(want - cam.yaw)) * Math.min(1, dt * 1.8); cam.pitch += (0.85 + (E.calm ? 0 : 0.02 * Math.sin(L.t * 5)) - cam.pitch) * Math.min(1, dt); } L.used = E.C.used;
    const [f, b] = [D.pos(L.d + 1.2), D.pos(Math.max(0, L.d - 1.2))]; L.s.bier.m = mat4.at((f[0] + b[0]) / 2, 0.7, (f[2] + b[2]) / 2, Math.atan2(b[0] - f[0], b[2] - f[2])); const say = (at, k, fn) => { if (L.t > at && !seen.has(k)) { seen.add(k); fn(); } };
    say(2, 'l1', () => T.tell(E, SAY.back, 5000)); say(14, 'l2', () => { H.on = false; E.carry(null); snd.play('unfold', { v: 0.4 }); T.tell(E, SAY.gone, 3600); }); say(21, 'l3', () => { E.C.release(); E.C.look = false; sheet(E.root, 'A card', slipEl(), { 'LET GO OF IT': () => finish(E, { how: 'lost' }) }); }); if (L.t > 90) finish(E, { how: 'lost' });
  };
  const finish = (E, res, ms = 1100) => { if (over) return; over = true; guns?.stop(0.6); sky?.stop(0.6); blow?.stop(2); talk?.stop(); E.end({ hits: T.hits, read: T.read, kept: T.kept, by: T.by || null, seed, ...res }, ms); };

  // ───────────────────────── what there is to do in them ─────────────────────────
  const once = (k) => !seen.has(k) && seen.add(k); const near = (cam, p, d = 1.3, w = 1.1) => p && dist(cam, p.x, p.z) < d && Math.abs(bearing(cam, p.x, p.z)) < w;
  // Something that she can look at, if she wants to. It's only offered once.
  const look = (p, d, label, fn, w) => (E) => { const { cur, cam } = E; const g = cur.d ||= {}; if (!g.done && near(cam, cur[p], d, w)) E.offer(label, () => { g.done = true; E.offer(null); fn(E); }); else E.offer(null); };
  // A piece of paper that she's reading. She can't walk while she does.
  const paper = (E, label, el, acts) => { due = null; open = true; E.offer(null); E.C.release(); E.C.walk = E.C.look = false; snd.play('unfold', { v: 0.7 }); const back = (f) => () => { open = false; E.C.walk = E.C.look = true; f(); }; sheet(E.root, label, el, Object.fromEntries(Object.entries(acts).map(([t, f]) => [t, back(f)]))); };
  const lie = (E, cur, it, x, y, z, ry) => { const q = E.add(cur, it); q.m = mat4.at(x, y, z, ry, -Math.PI / 2); return q; };
  const DO = {
    // It's an errand. She can't get the door open before she's picked it up.
    room(E) { const { cur, cam } = E; const g = (cur.d ||= {}); const n = cur.note; if (!g.on) { g.on = [lie(E, cur, cover(E.G, 0, 0, 0.9), n.x + 0.05, n.y + 0.026, n.z - 0.06, n.ry + 0.5), lie(E, cur, noteIn(E.G, 0.9), n.x, n.y + 0.03, n.z, n.ry)]; } if (g.done) { E.offer(null); return; }
      if (near(cam, n, 1.5, 1.2)) E.offer('PICK IT UP', () => paper(E, 'A note', noteEl(), { 'TAKE THE ENVELOPE': () => { g.done = true; for (const it of g.on) it.on = false; Object.assign(H, { on: true, until: E.t + 3.4 }); cur.ports.out.door.locked = false; aim.set(AIM.office); T.her(E, SAY.counselor); } })); else E.offer(null); },
    umb: look('umb', 1.25, 'LOOK AT THE UMBRELLA', (E) => { recall.find('trench', 'umbrella'); snd.play('umbshut', { v: 0.3 }); T.tell(E, SAY.umbrella, 7600); }, 0.8),
    bunk: look('bed', 1.45, 'FEEL THE PILLOW', (E) => T.her(E, SAY.pillow)),
    cut: look('names', 1.5, 'READ THE LAST ONES', (E) => { recall.find('trench', 'names'); T.tell(E, SAY.names, 5000); }),
    sig(E, dt) { const { cur, cam } = E; const g = cur.d ||= {}; const p = cur.phone; const d = dist(cam, p.x, p.z); if (!g.done && !g.ring && d < 4.2 && free(E, 6)) g.ring = snd.loop('trbuzz', { v: 0.35 }); if (g.ring && near(cam, p, 1.7)) E.offer('PICK IT UP', () => { g.done = true; g.ring.stop(0.05); g.ring = null; snd.play('handset', { v: 0.6 }); E.offer(null); g.say = 0; }); else E.offer(null); if (g.ring && (d > 6 || cam.z < p.z - 3.4)) { g.ring.stop(0.5); g.ring = null; g.done = true; }
      if (g.say != null) { g.say += dt; if (g.say > 0.6 && once('tel1')) { T.tell(E, SAY.phone, 5000); snd.play('crackling', { v: 0.12 }); } if (g.say > 5.8) { T.her(E, SAY.voice); g.say = null; } } },
    scope(E, dt) { const { cur, cam } = E; const g = cur.d ||= {}; const p = cur.scope; if (g.on) { g.t += dt; const k = ease(g.t / 0.9) * (1 - ease((g.t - 9.2) / 0.9)); cam.x = p.x; cam.z = p.z; g.eye = mix(1.5, 2.72, k); cam.pitch += (0.02 - cam.pitch) * Math.min(1, dt * 3); cam.yaw += Math.atan2(Math.sin(p.yaw - cam.yaw), Math.cos(p.yaw - cam.yaw)) * Math.min(1, dt * 4); box.slit(k); cur.other(ease((g.t - 4) / 1.4)); if (g.t > 6 && once('s2')) T.her(E, SAY.scope); if (g.t > 10.2) { g.on = false; g.done = true; box.slit(0); E.C.walk = E.C.look = true; cur.other(0); } return; } cur.eye = () => 1.5; if (!g.done && near(cam, p, 0.95)) E.offer('LOOK THROUGH IT', () => { E.offer(null); g.on = true; g.t = 0; E.C.walk = E.C.look = false; cur.eye = () => g.eye ?? 1.5; }); else E.offer(null); },
    tea3(E, dt) { const { cur, cam } = E; const g = cur.d ||= { t: 0 }; const d = dist(cam, cur.pot.x, cur.pot.z); if (g.off) return; cur.hot = clamp((5.5 - d) / 4, 0.3, 1); if (d < 3.4 && !g.on) { g.on = true; g.t = 0; g.s = snd.play('trkettle', { v: soft ? 0.25 : 0.55 }); } if (!g.on) return; g.t += dt; if (g.t > 1.1 && once('k1') && !E.calm) E.V.body.kick({ y: -0.35, pitch: -0.25 }); if (g.t > 2.8 && once('k2')) T.her(E, SAY.kettle); if (g.t > 2.8 && near(cam, cur.pot, 1.7)) E.offer('TAKE IT OFF THE FIRE', () => { g.off = true; cur.lift(true); g.s?.(0.25); g.s = null; cur.hot = 0; E.offer(null); snd.play('tin', { v: 0.4 }); }); else E.offer(null); },
    // The office. It's a desk that belongs to somebody she's just had a note from, and there's a tray on it.
    off(E, dt) { const { cur, cam } = E; const g = cur.d ||= { t: 0, ph: 0, w: 0 }; g.t += dt; g.w += dt; for (const c of cur.cloths) { const dz = cam.z - c.z; if (Math.abs(dz) < 0.3 && !c.done) { c.done = true; c.v = -5.5; snd.play('curtain', { v: 0.35 }); } if (Math.abs(dz) > 0.7) c.done = false; }
      if (cam.z < cur.z2 - 0.2 && once('o1')) aim.set(AIM.desk); const at = cur.tray; const w = cur.watch; const by = near(cam, at, 1.3, 1.2); const eyes = w && !g.watch && near(cam, w, 1.35, 0.22) && cam.pitch < -0.3 && Math.abs(bearing(cam, w.x, w.z)) < Math.abs(bearing(cam, at.x, at.z)); const time = () => { g.watch = true; E.offer(null); T.tell(E, SAY.watch, 4600); };
      if (g.ph === 0) { if (eyes) E.offer('LOOK AT THE WATCH', time); else if (by) E.offer('PUT IT ON THE DESK', () => lay(E, cur), 'READ IT FIRST', () => { T.read = true; recall.find('trench', 'letter'); paper(E, 'The message', messageEl(), { 'PUT IT ON THE DESK': () => { T.her(E, SAY.hand); lay(E, cur, true); }, 'KEEP IT': () => { T.kept = true; H.on = false; E.carry(null); T.her(E, SAY.keep); laid(E, cur); } }); }); else E.offer(null); }
      // It's in the tray, and she can look at the others. As soon as she turns around, somebody stamps it.
      else if (g.ph === 1) { if (eyes) E.offer('LOOK AT THE WATCH', time); else if (by && !g.pile) E.offer('LOOK THROUGH THE OTHERS', () => paper(E, 'What’s in the tray', pileEl(), { 'PUT THEM BACK': () => { g.pile = true; g.w = 0; T.tell(E, SAY.pile, 6800); g.small = 7.4; } })); else E.offer(null); if (g.small != null) { g.small -= dt; if (g.small <= 0) { g.small = null; T.her(E, SAY.small); } } if (g.w > 3 && g.small == null && E.t > T.last + 0.6 && Math.abs(bearing(cam, at.x, at.z)) > 1.35) { g.ph = 2; g.w = 0; E.offer(null); snd.play('stamp', { v: soft ? 0.4 : 1.1, pan: panOf(bearing(cam, at.x, at.z)) }); g.it.on = true; if (!E.calm && !soft) E.V.body.kick({ pitch: 1.2, y: -1 }); T.tell(E, SAY.bang, 3200); } }
      else if (g.ph === 2) { if (by && g.w > 0.8) E.offer('LOOK AT IT', () => paper(E, 'The message', messageEl({ late: true }), { 'PUT IT DOWN': () => { g.ph = 3; g.w = 0; if (T.kept) T.tell(E, SAY.stamped, 3600); } })); else E.offer(null); if (g.w > 15) { g.ph = 3; g.w = 0; E.offer(null); } }
      else if (g.ph === 3) { if (g.w > (T.kept ? 3.8 : 1) && once('o2')) T.order(E, SAY.late, { order: 'late' }); if (g.w > (T.kept ? 6.8 : 4) && once('o3')) { T.order(E, SAY.run, { order: 'run' }); cur.unbar(E); aim.set(AIM.out); blow ||= snd.loop('gale', { v: 0 }); } if (g.w > 11 && once('o4')) T.tell(E, SAY.door, 3400); } if (blow) blow.set({ v: 0.1 }); },
    // It's the steppe. She can run for it, and it stays as far away as it was.
    snow(E, dt) { const { cur, cam } = E; const g = cur.d ||= { t: 0 }; g.t += dt; blow ||= snd.loop('gale', { v: 0 }); blow.set({ v: 0.12 + 0.25 * ease(g.t / 8) }); E.C.slow = 1.45; if (once('sn')) { aim.set(AIM.church); H.on = false; E.carry(null); } cur.far(ease((g.t - 3) / 34)); const say = (at, k, f) => { if (g.t > at && once(k)) f(); };
      say(2.4, 'sn1', () => T.her(E, SAY.shout)); if (g.t > 6.5 && (g.t > 10 || near(cam, cur.tracks, 4, 3.2)) && once('sn2')) T.tell(E, SAY.tracks, 5200); say(17, 'sn3', () => T.her(E, SAY.closer)); say(25, 'sn4', () => T.her(E, SAY.six)); say(35.5, 'sn5', () => T.her(E, SAY.asked)); if (g.t > 42) { aim.clear(); finish(E, { how: 'there' }, 3600); } },
  };
  const lay = (E, cur, quiet) => { due = null; E.offer(null); H.on = false; E.carry(null); snd.play('pageturn', { v: 0.5 }); if (!quiet) T.tell(E, SAY.laid, 3200); laid(E, cur); };
  const laid = (E, cur) => { const g = cur.d; g.ph = 1; g.w = 0; g.it = lie(E, cur, slipIn(E.G, true, 1.1), cur.desk.x - 0.3, cur.desk.y + 0.012, cur.desk.z + 0.2, 0.3); g.it.on = false; if (E.cur === cur && cur.links.in) E.swap(cur, 'in', 'fell'); };

  return maze(io, spec, {
    label: 'Your room, and a note from the counselor by the door.', start: 'room', segs: { ...R.segs }, stub: 'fell', all: R.all, from: { x: spec.room === 'kitchen' ? -0.6 : 0.1, z: 0.55, yaw: 0.72, pitch: -0.12 }, speed: 1.62,
    begin(E) {
      E.d.T = T; box = mask(E.root, E.V); if (R.three.includes('gas')) box.ready(); hear = sayer(); hear.el.classList.add('trench-hear'); E.root.append(hear.el); talk = pa(E); aim = goal(E); aim.set(AIM.room); E.V.onEnd(() => { guns?.stop(0.2); sky?.stop(0.2); boil?.stop(0.2); blow?.stop(0.2); box.set(null); snd.hush(1, 0.2); }); snd.ready('trguns', 'trhit', 'floor', 'unfold', 'heart', 'stamp', 'shot'); if (window.WFS?.test) window.WFS.trench = { T, R, H, feet, down: () => down(E), get lose() { return lose; } };
    },
    step(E, dt) {
      const { cur, cam } = E; const id = cur.id; talk.step(dt); aim.step(dt); hand(E, dt); box.step(dt, cam, E.calm); if (lose) { carried(E, dt); return; } if (T.lost) return; guns ||= snd.loop('trguns', { v: 0 }); sky ||= snd.loop('trlark', { v: 0 }); const g = (cur.guns ?? 1) * (R.guns[id] ?? 0.3) * (soft ? 0.5 : 1); v += (g - v) * Math.min(1, dt * (g < v ? 3 : 0.4)); guns.set({ v: v * 0.8 }); sky.set({ v: ['m1', 'l4', 'q4', 'q4-2'].includes(id) || (id === 'tea3' && !cur.d?.on) ? 0.3 : 0, pan: 0.4 * Math.sin(E.t * 0.1) });
      // It's at her side while she goes down the hall, and somewhere in there she stops looking at it. When she does again, it's somebody else's.
      if (H.on && id === 'h3' && H.who === 0 && H.to == null) H.to = 1; if (id === 'c1' && H.who === 1 && E.t - (seen.at ||= E.t) > 1.6 && once('env')) { H.down = false; H.until = E.t + 5.5; aim.set(AIM.officer); T.tell(E, SAY.other, 3600); due = { her: SAY.changed, soon: 0.4, id }; }
      // What's said in here, once there's room for it.
      if (due?.here && due.id !== id) due = null; if (once(`in ${id}`)) { if (id !== 'c1') aim.got(); const l = LINES[id] || ROOMS[R.kinds[id]]; if (l) due = { ...l, id }; else if (EV(id)) due = null; } if (due && free(E, due.soon) && (id !== 'off' || cam.z < cur.z2 - 0.2)) { const l = due; due = null; if (l.pa) T.order(E, l.pa); else T.her(E, l.her); }
      // A way that ends. What's behind her isn't what it was, as soon as she can't see it.
      for (const k of ['jA', 'jC']) { const f = R.forks[k]; if (id === f.to && cur.links.in?.seg.id === k && cam.z < -2.6 && E.unseen('in', 2.4)) E.swap(cur, 'in', `${k}2`, f.wrong); } if (!EV(id)) { E.C.slow = 1; E.mood.fog = E.mood.lamp = 1; H.down = !seen.has('env') && /^(h[3-6]|c1)$/.test(id); } if (!open) { DO[id]?.(E, dt); feet.step(E, dt); }
      const p = cur.pot && !cur.d?.off ? cur.pot : null; boil ||= snd.loop('trboil', { v: 0 }); boil.set(p ? { v: 0.7 * clamp(1.3 - dist(cam, p.x, p.z) / 5, 0, 1), pan: panOf(bearing(cam, p.x, p.z)) } : { v: 0 });
    },
  });
}
