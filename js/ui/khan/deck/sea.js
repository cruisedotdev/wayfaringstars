// The sea upstairs (Agnes Khan's horror; docs/khan/HORROR18.md). It's raining on her bed, so she goes up to see what's leaking. There's a ladder to the roof, and what's up there is a beach. The tide took the dormitory out with it, it's
// left some of the rooms on the sand, and somebody's gotten used to living in them. Then there are two ways back down to her own room: she pulls the plug over the drain, or she goes down the drain.
//
//   seaWidget(io, spec)   spec: { seed, look, bot, fallback } → { way: 'plug' | 'ladder' | null }     look: what her room's like in this game (places.js, dorm)
//   seaText(io, spec)     the same in words
//
// The pieces: her room, the corridor, two flights of stairs with water coming down them, the storage room with the ladder (sea_climb.js), the beach (sea_beach.js) with the rooms on it (sea_rooms.js), and her room again.
// From the storage room to the beach and from the beach to her room there's a cut, and it's always in the middle of a ladder with boards all around it. The shaft that she's in belongs to the storage room or to her room, and that's drawn
// under the beach (under, maze.js), from before she can see into it. So what's below her is the same thing before the cut and after it, and all that goes is the beach, when she isn't looking up.
import { h, clear, btn, win } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { mesh } from '../places.js';
import { hall } from '../halls.js';
import { flight } from '../odd.js';
import { flatWhisper } from '../whisper.js';
import { goal, flatGoal } from '../goal.js';
import { pa, flatPa } from '../pa.js';
import { recall } from '../recall.js';
import { clamp, ease, bearing, dist, wrap } from '../view.js';
import { mix, st } from './tank_kit.js';
import { beach, places, run, soaked, wade, within } from './sea_beach.js';
import { GAP, HH, drainway, hatchway, store } from './sea_climb.js';
import { chairAt, herRoom, skyLamp, wrecks, BED } from './sea_rooms.js';

const D = 'godolphin'; const GOAL = ['Go upstairs and find out what’s leaking.', 'Find the plug and pull it.', 'Go back down to your room.'];
// What Godolphin says over the loudspeakers. All of it's kind, and all of it's further out.
const LINES = { hello: 'Good morning, dear. You can take your slippers off. The sand’s warm.', chair: 'There. I’ll hold it still for you.', deep: 'It isn’t deep, dear. You can walk all the way out.', bye: 'Sleep well, dear.' };

export function seaWidget(io, spec) {
  const seed = (spec.seed || 1) % 100003; const P = places(seed); const look = { otherBed: 'made', bowl: 'ring', ...spec.look }; const res = { way: null }; const L = { radio: 1, radios: 0, cords: 0, pulls: 0, panes: 0, paneT: 0, roar: 0, quiet: 0, free: 0 };
  // One thing at a time (HORROR18.md §8). What happens by itself has to wait until the last thing's been over for a while, and what she's walked past by then doesn't happen at all.
  // quiet(E): may something start?     rest(E, long, after): something's just started. It takes this long, and then there's nothing for that long
  const quiet = (E) => E.t >= L.free; const rest = (E, long = 4, after = 20) => { L.free = Math.max(L.free, E.t + long + after); };
  const say = (E, id, when, line, after) => { if (!when || !quiet(E) || E.d.said?.has(id)) return false; (E.d.said ||= new Set()).add(id); E.W.say(line); rest(E, 4, after); return true; }; const god = (E, id, when, after) => { if (!when || !quiet(E) || E.d.said?.has(id)) return false; (E.d.said ||= new Set()).add(id); E.pa.say(D, LINES[id], { ms: 5000 }); rest(E, 6, after); return true; };
  const reply = (E, line) => { E.W.say(line); rest(E); }; // what she says about something that she's just done herself
  const find = (E, key) => { if (E.d.found?.has(key)) return; (E.d.found ||= new Set()).add(key); recall.find('sea', key); };
  // Something that goes on for a while and then it's over. She can't walk until it is.
  let job = null; const start = (secs, f, then) => { job = { t: 0, secs, f, then }; }; const work = (E, dt) => { if (!job) return false; const j = job; j.t += dt; const k = clamp(j.t / j.secs, 0, 1); j.f(k, j.t); if (k >= 1 && job === j) { job = null; j.then?.(); } return true; };
  const pose = ({ cam }) => ({ x: cam.x, y: cam.y, z: cam.z, yaw: cam.yaw, pitch: cam.pitch }); const go = (E, a, b, k) => { const { cam } = E; cam.x = mix(a.x, b.x, k); cam.y = mix(a.y, b.y, k); cam.z = mix(a.z, b.z, k); if (b.yaw != null) cam.yaw = wrap(a.yaw + wrap(b.yaw - a.yaw) * k); if (b.pitch != null) cam.pitch = mix(a.pitch, b.pitch, k); };
  const key = (E) => (E.C.f || (E.holding ? 1 : 0)); const down = (E) => (E.C.f || E.holding ? -1 : 0); // On the way down it doesn't matter which one of the keys she's holding
  const once = (E, label, f) => E.offer(label, () => { E.offer(null); f(); });

  const segs = {
    room(E) { const s = herRoom(E.G, look, { port: true }); s.next = { in: ['hall', 'in'] }; s.step = (F) => { say(F, 'on', F.t > 9, 'Oh, come on.'); }; return s; },
    hall(E) { const s = hall(E.G, { len: 8.6, end: 'door', mouth: 'door', shoes: 'out', lit: [1], tubes: 1, doors: 1, hand: 0.2, seed: 60 + seed % 7 }); s.ports.in.door = { k: 0, open: false }; s.next = { in: ['room', 'in'], out: 'up1' }; const m = mesh(); wade(m, -1.6, -8.5); s.items.push(E.G.mesh(m)); const { live } = s; s.live = (F, dt, now) => { live?.(F, dt, now); run(F.t); }; return s; },
    up1(E) { const s = soaked(E.G, flight(E.G, { up: true, mouth: 'door', end: 'turn' }), { flat: 0.7, turned: true, sand: 0.3, seed: 3 }); s.next = { in: ['hall', 'out'], out: 'up2' }; s.step = (F) => say(F, 'bath', s.t > 0.6, 'Who runs a bath at three in the morning?'); return s; },
    up2(E) { const s = soaked(E.G, flight(E.G, { up: true, end: 'door' }), { flat: 0, turned: false, sand: 1, seed: 5 }); s.next = { in: ['up1', 'out'], out: 'store' }; return s; },
    store(E) {
      const s = store(E.G, seed); const { climb } = s; s.next = { in: ['up2', 'out'] }; s.ports.in.door = { k: 0, open: false }; let at = null; const [fx, fz] = s.foot; s.fresh = () => { at = null; climb.p = 0; climb.let(); climb.lamp.i = 0; };
      s.step = (F, dt) => {
        const { cam, C } = F; if (work(F, dt)) return;
        if (!at) { const by = dist(cam, fx, fz - 0.3) < 1.25 && Math.abs(bearing(cam, fx, fz - 0.6)) < 0.9; if (by && F.C.walk) once(F, 'CLIMB THE LADDER', () => { C.slow = 0; const a = pose(F); climb.p = 0; start(0.8, (k) => { climb.place(F, ease(k), a); cam.yaw = wrap(a.yaw + wrap(0 - a.yaw) * ease(k)); cam.pitch = mix(a.pitch, 0.2, ease(k)); }, () => { at = 'on'; }); }); else F.offer(null); return; }
        climb.go(F, dt, key(F)); climb.place(F); F.offer('CLIMB', () => {}); if (climb.p <= 0 && C.f < 0) { at = null; climb.let(); C.slow = 1; cam.roll = 0; const a = pose(F); start(0.5, (k) => go(F, a, { x: 0, y: 1.6, z: fz + 0.35 }, ease(k))); return; }
        // The top. It's the same shaft, and the same hatch over it, but now there's a beach on the other side.
        if (climb.p >= climb.hi) { F.offer(null); const b = F.make('beach'); const y = cam.y - HH; b.top.climb.p = climb.p; cam.x -= fx; cam.z -= fz; cam.y = y + b.top.y; climb.let(); b.below = { seg: s, at: { x: -fx, y: b.top.y - HH, z: -fz, ry: 0 }, lamp: b.top.climb.lamp }; for (const it of s.cover.items) it.away = true; F.enter(b); }
      };
      s.leave = (F) => F.offer(null); return s;
    },
    beach(E) {
      const { G } = E; const s = beach(G, P, seed); wrecks(G, s, P, look); s.todo.push(() => skyLamp(G, s), () => chairAt(G, s), () => { s.top = hatchway(G, s, 0, 0); s.top.show(true); }, () => { s.home = hatchway(G, s, P.home.x, P.home.d); s.home.show(false); s.walls.push(s.top.wall); }, () => drainway(G, s));
      // What's under the sand: the storage room at first, and then her own room, under the drain or under the hatch. (x, y, z): the middle of the top of the shaft. ry: how it's turned.
      let going = false; let air = null; const hers = (climb, [x, y, z], ry) => { const seg = L.down ||= E.make('down'); const [a, b, c] = seg.hole; const e = Math.cos(ry); const at = { x: x - e * a, y: y - b, z: z - e * c, ry }; climb.lo = (seg.climb.y0 + at.y - climb.y0) / GAP + seg.climb.lo; return { seg, at, lamp: climb.lamp }; };
      // k: how much of the beach's own air there is, and the rest is from down there. By the time that she's in it nothing changes any more.
      const thick = (k) => { air ||= { ...s.env }; for (const n of ['amb', 'fogK', 'fogC', 'fogS']) s.env[n] = mix(s.under.seg.env[n] ?? 0, air[n], k); if (k === 1) air = null; };
      let mode = 'walk'; let heaves = 0; let sat = 0; let seen = 0; let lost = 0; const { fresh } = s; const C = E.C;
      s.fresh = () => { fresh(); mode = 'walk'; heaves = 0; s.open = 1; s.top.show(true); s.top.cover.set(1); s.top.edge.on = false; s.home.show(false); s.home.cover.set(0); s.home.edge.on = false; for (const c of [s.top.climb, s.home.climb, s.lean0, s.fall0]) c.let(); };
      s.sound = (x, z) => { const q = within(P.lit, x, -z); return q.q < 0 && q.a * P.s > 0.25 ? 'floor' : -z < s.tide - 0.3 ? 'sand' : 'puddle'; };
      // The door of the one that's on its side is only as high as a door's wide.
      s.eye = (x, z) => { const q = within(P.side, x, -z); const e = Math.abs(q.c); return Math.abs(q.a) < 1.5 && e < 3.6 ? 1.5 - 0.78 * st(1.5, 2.25, e) * st(3.5, 2.85, e) : 1.5; };
      const out = (list) => { s.walls = s.walls.filter((w) => !list.includes(w)); E.rewall(); }; const back = (w) => { if (!s.walls.includes(w)) { s.walls = [...s.walls, w]; E.rewall(); } };
      s.enter = (F) => { const { top } = s; if (F.d.up) return; F.d.up = true; mode = 'under'; s.open = 0; s.under = s.below; thick(0); top.cover.set(0); top.climb.hi = top.climb.p; C.slow = 0; out([top.wall]); top.climb.place(F); };
      const { d: dd, r: DR } = P.drain;
      // ── the hatch ── It's got a beach on top of it, so it takes three goes.
      const heave = (F) => {
        const { top } = s; const { cover, climb } = top; const n = heaves++; F.offer(null); snd.play('seahatch', { v: 0.7, take: n }); snd.play('seasand', { v: n > 1 ? 0.75 : 0.4 }); cover.pour(); const p0 = F.cam.pitch; const from = cover.k; const [amp, rest] = [[0.03, 0.01], [0.065, 0.018], [1, 1]][n];
        const lift = (k, b, w) => { climb.place(F); F.cam.y += 0.07 * b; if (!F.calm) F.cam.roll += 0.014 * Math.sin(b * 9); F.cam.pitch = mix(p0, Math.max(p0, 0.42), Math.min(1, w)); cover.set(k); s.open = st(0, 0.5, k); thick(s.open); };
        if (n < 2) start(1.15, (k) => { const b = Math.sin(Math.PI * k ** 0.7); lift(mix(from, rest, k) + (amp - rest * 0.5) * b, b, st(0, 0.2, k) * st(1, 0.8, k)); });
        else start(2.3, (k, t) => { const b = st(0, 0.3, k) * st(0.75, 0.4, k); const e = t < 0.8 ? 0.11 * ease(t / 0.8) + from : t < 2 ? mix(0.11 + from, 1, ((t - 0.8) / 1.2) ** 2.1) : 1; lift(Math.min(1, e), b, st(0, 0.1, k) * st(0.5, 0.36, k)); if (t > 1.95 && !lost) { lost = 1; snd.play('thump', { v: 0.35, rate: 0.8 }); snd.play('sand', { v: 0.5 }); } }, () => { mode = 'rise'; climb.hi = (HH - 0.72) / GAP; });
      };
      const rise = (F, dt) => {
        const { climb } = s.top; climb.go(F, dt, 1); climb.place(F); if (climb.p < climb.hi) return; const a = pose(F); mode = 'out'; snd.play('scrape', { v: 0.25, rate: 1.3 });
        start(1.7, (k) => { const e = ease(k); go(F, a, { x: 0, z: -1.15, y: s.ground(0, -1.15) + 1.5, pitch: -0.02, yaw: a.yaw * 0.3 }, e); F.cam.y += (F.calm ? 0 : 0.06) * Math.sin(k * Math.PI * 3) * (1 - k); if (k > 0.35) climb.let(); }, () => { mode = 'walk'; F.cam.roll = 0; C.slow = 1; back(s.top.wall); climb.lamp.i = 0; L.free = 0; say(F, 'sea', true, 'I grew up a thousand kilometers from the sea. What’s it doing on the roof?'); });
      };
      // ── what she can do on the way ──
      const by = (F, x, z, r = 1.7, a = 0.75) => dist(F.cam, x, z) < r && Math.abs(bearing(F.cam, x, z)) < a; const cord = (F, by2 = true) => { rest(F, 2); s.day = s.day ? 0 : 1; snd.play('wallswitch', { v: by2 ? 0.7 : 0.35, far: !by2 }); L.panes = 0; L.paneT = -1.6; if (!s.day) for (const p of s.panes) p.lit.on = false; if (by2) { L.cords += 1; s.cord.pull(1); L.cord = 0.25; } };
      const sit = (F) => { const c = s.chair; const a = pose(F); mode = 'sit'; sat = 0; F.stop(); C.slow = 0; out([c.wall]); find(F, 'chair'); const y = s.sand(c.x, c.d) + 1.12; const mid = { x: c.x + (a.x > c.x ? 0.55 : -0.55), z: -c.d - 0.55, y: 1.4 + s.sand(c.x, c.d + 0.5) }; start(2.0, (k) => { if (k < 0.55) go(F, a, mid, ease(k / 0.55)); else go(F, { ...mid, yaw: F.cam.yaw, pitch: F.cam.pitch }, { x: c.x, z: -c.d - 0.02, y }, ease((k - 0.55) / 0.45)); F.cam.yaw = wrap(a.yaw + wrap(0 - a.yaw) * ease(k)); F.cam.pitch = mix(a.pitch, -0.03, ease(k)); }, () => { s.held = 1; snd.play('woodcreak', { v: 0.35 }); F.go(); }); };
      const sitting = (F, dt) => { const c = s.chair; const { cam } = F; sat += dt; cam.x = c.x; cam.z = -c.d - 0.02; cam.y = s.sand(c.x, c.d) + 1.12 + (F.calm ? 0 : 0.004 * Math.sin(sat * 1.4)); if (Math.abs(cam.yaw) > 1.5) cam.yaw = Math.sign(cam.yaw) * 1.5; if (sat > 1.6 && !L.held) { L.held = 1; L.free = 0; god(F, 'chair', true); } const up = () => { F.offer(null); mode = 'up'; const a = pose(F); start(1.2, (k) => go(F, a, { x: c.x, z: -c.d - 0.8, y: s.sand(c.x, c.d + 0.8) + 1.5 }, ease(k)), () => { mode = 'walk'; s.held = 0; s.tide += 9; rest(F, 1); C.slow = 1; back(c.wall); }); }; if (sat > 2 && C.f > 0) up(); else if (sat > 2) F.offer('GET UP', up); };
      const things = (F) => {
        const { side, lit } = s.places; if (by(F, side.kettle[0], side.kettle[2], 1.5) && !L.kettle) return ['TOUCH THE KETTLE', () => { L.kettle = 1; find(F, 'kettle'); snd.play('bare', { v: 0.15, rate: 1.4 }); reply(F, 'Who lives in here, sideways?'); }];
        if (within(P.lit, F.cam.x, -F.cam.z).q < 0.1) { if (L.radio && L.radios < 2 && by(F, lit.radio[0], lit.radio[2], 1.35)) return ['TURN THE RADIO OFF', () => { L.radio = 0; L.radios += 1; snd.play('switch', { v: 0.5 }); rest(F, 1); }]; }
        if (mode === 'walk' && by(F, s.chair.x, -s.chair.d, 1.5, 1.0) && !L.held) return ['SIT DOWN', () => sit(F)]; if (by(F, s.cord.x, -s.cord.d, 1.45, 1.1) && L.cords < 6) return ['PULL THE CORD', () => { cord(F); if (L.cords === 1) reply(F, 'I turned the sun off.'); }];
        if (res.way !== 'plug' && L.pulls < 3 && by(F, P.grab.x, -P.grab.d, 2.4, 1.2)) return ['PULL THE CHAIN', () => pull(F)]; if (!L.pulls && by(F, ...s.ladderAt, 1.7, 1.2)) return ['GO DOWN THE LADDER', () => ladder(F)]; if (res.way === 'plug' && by(F, P.home.x, -P.home.d, 1.9, 1.1)) return ['OPEN THE HATCH', () => home(F)]; return null;
      };
      // ── the plug ── It drags over the sand, a third of the way each time.
      const pull = (F) => { const n = L.pulls++; rest(F, 3, 10); C.slow = 0; mode = 'pull'; snd.play('chain', { v: 0.75 }); snd.play('scrape', { v: 0.6, rate: 0.45 }); const [a, b] = [[0, 0.3], [0.3, 0.63], [0.63, 1]][n]; const y0 = F.cam.pitch; start(3.1, (k) => { s.pull(mix(a, b, ease(k))); if (!F.calm) { F.cam.roll = 0.006 * Math.sin(k * Math.PI) * Math.sin(k * 28); F.cam.pitch = y0 - 0.05 * Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k); } }, () => { F.cam.roll = 0; C.slow = 1; mode = 'walk'; F.goal.got(); if (n < 2) return; res.way = 'plug'; snd.play('thump', { v: 0.55, rate: 0.5 }); s.streams.on = false; s.home.show(true); s.home.edge.on = true; back(s.home.wall); L.quiet = 0.001; L.free = 0; rest(F, 1, 10); }); };
      const home = (F) => { const { cover, climb, edge, wall } = s.home; s.under = hers(climb, [s.home.x, s.home.y, -s.home.d], Math.PI); going = true; mode = 'open'; C.slow = 0; const a = pose(F); out([wall]); snd.play('seahatch', { v: 0.6, take: 1 }); start(1.5, (k) => { cover.set(ease(k)); climb.lamp.i = 1.05 * ease(k); edge.on = false; }, () => { snd.play('sand', { v: 0.4 }); L.free = 0; god(F, 'bye', true, 10); mount(F, climb, a, 1.7, 'home', 20.5); }); };
      const mount = (F, climb, a, secs, next, p) => { climb.p = p ?? climb.hi; const yaw = climb === s.home.climb ? 0 : Math.PI; start(secs, (k) => { const e = ease(k); climb.place(F, e, a); F.cam.yaw = wrap(a.yaw + wrap(yaw - a.yaw) * e); F.cam.pitch = mix(a.pitch, -0.3, e); }, () => { mode = next; }); };
      const ladder = (F) => { res.way = 'ladder'; going = true; mode = 'mount'; C.slow = 0; F.goal.set(GOAL[2]); L.free = 0; god(F, 'bye', true, 10); mount(F, s.lean0, pose(F), 2.2, 'lean'); };
      const climbing = (F, dt) => {
        const climb = { home: s.home.climb, lean: s.lean0, fall: s.fall0 }[mode]; climb.go(F, dt * (mode === 'lean' ? 1.5 : 1), down(F)); climb.place(F); F.offer('CLIMB DOWN', () => {});
        if (mode === 'lean') { if (climb.p > climb.lo) return; F.offer(null); climb.let(); mode = 'mount'; mount(F, s.fall0, pose(F), 1.3, 'fall'); return; }
        // There are boards all around her, and it's only the beach that's gone from now on.
        const { seg: b, at: u } = s.under; if (u.y + b.hole[1] - F.cam.y < 2.4 || (F.cam.pitch > 0.45 && climb.p > climb.lo + 0.3)) return; F.offer(null); climb.let(); b.climb.p = (climb.y0 + climb.p * GAP - u.y - b.climb.y0) / GAP; b.climb.v = climb.v; b.climb.odd = Math.round(climb.p - b.climb.p); b.sky(s.day ? 1 : 0.3); F.cam.yaw = wrap(F.cam.yaw - u.ry); s.under = null; mode = 'gone'; F.enter(b); b.climb.place(F);
      };

      s.step = (F, dt) => {
        const { cam } = F; const d = -cam.z; const { top } = s; top.step(dt); s.home.step(dt); s.rise?.(F.t, F.calm); s.steam?.(F.calm ? 0 : F.t); if (L.cord != null) { L.cord -= dt; if (L.cord <= 0) { L.cord = null; s.cord.pull(0); } }
        const hole = Math.hypot(cam.x - P.drain.x, d - dd); L.roar = res.way === 'plug' ? Math.max(0, L.roar - dt * 0.8) : st(70, 6, hole - DR) * (1 - 0.17 * L.pulls);
        // Her lamp's in both of them, and on the way down the beach gets darker behind her.
        const u = s.under; if (u) { const l = u.seg.climb.lamp; l.y = u.lamp.y - u.at.y; l.i = u.lamp.i; if (going) thick(s.open = 1 - st(-0.4, 1.8, u.at.y + u.seg.hole[1] - cam.y)); }
        if (work(F, dt)) return; if (mode === 'under') { C.slow = 0; top.climb.place(F); if (s.t > 0.6) { once(F, 'PUSH THE HATCH', () => heave(F)); if (C.f > 0 && s.t > 1.2) heave(F); } return; } if (mode === 'rise') { rise(F, dt); return; } if (mode === 'sit') { sitting(F, dt); return; } if (['home', 'lean', 'fall'].includes(mode)) { climbing(F, dt); return; } if (mode !== 'walk') return;
        s.under = top.there && d < 60 ? s.below : res.way !== 'plug' && hole < DR + 8 ? s.drain ||= hers(s.fall0, s.mouth, 0) : null;
        // Once she's gone far enough and she isn't looking, there's only sand where the hatch was.
        if (top.there && d > 13 && Math.abs(bearing(cam, 0, 0)) > 1.4) { top.show(false); for (const it of top.cover.items) it.on = false; out([top.wall]); }
        // What there is, in the order that she comes to it. After the goal, and again after the radio and the windows, there's nothing but the water for a long time.
        const [ql, qo] = ['lit', 'over'].map((id) => within(P[id], cam.x, d).q); if (!L.goal && (quiet(F) || (L.out = (L.out || 0) + dt) > 28)) { L.goal = 1; F.goal.set(GOAL[1]); rest(F, 5, 45); } god(F, 'hello', d > 13 && d < 45 && !L.held); say(F, 'mine', qo < 0.3, 'This is my room. Who put a bed on the ceiling?'); god(F, 'deep', d > 100 && hole > DR + 3 && !L.pulls, 40);
        say(F, 'how', hole < DR + 6 && !L.pulls && (lost += dt) > 30, 'I can pull that plug over it, or I can go down the ladder.');
        // The radio's on again by the time that she's outside.
        if (!L.radio && ql > 5 && ql < 20 && L.radios === 1 && quiet(F)) { L.radio = 1; snd.play('switch', { v: 0.25, far: true }); say(F, 'radio', true, 'I turned that off.', 45); }
        const c = s.chair; if (dist(cam, c.x, -c.d) < 3 && Math.abs(bearing(cam, c.x, -c.d)) < 0.35) { seen += dt; if (seen > 0.8) find(F, 'chair'); }
        // If she's left the sun on, somebody turns it off once she's past the last of the rooms. And then it's evening, and they're all at home.
        if (s.day && !L.cords && d > 97 && !L.pulls && quiet(F)) { L.cords = 1; say(F, 'off', true, 'Hey! Who turned that off?'); cord(F, false); } L.paneT += dt; if (!s.day && L.paneT > 1.1 && L.panes < s.panes.length && !L.quiet && (L.panes || quiet(F))) { s.panes[L.panes++].lit.on = true; L.paneT = -0.5; rest(F, 1, 45); } if (s.day && L.panes === 0) for (const p of s.panes) p.lit.on = false; if (s.day) L.panes = 0;
        // The water's stopped. They go to bed.
        if (L.quiet) { L.quiet += dt; if (!L.back && quiet(F)) { L.back = 1; F.goal.set(GOAL[2]); rest(F, 5, 10); } const n = Math.floor((L.quiet - 30) / 1.6); if (n >= 0 && n < s.panes.length) s.panes[s.panes.length - 1 - n].lit.on = false; }
        const t = things(F); if (t) once(F, ...t); else F.offer(null);
      };
      s.leave = (F) => F.offer(null); return s;
    },
    down(E) {
      const s = herRoom(E.G, look, { hole: true }); const { climb, fresh } = s; let mode = 'climb'; let shut = false; let on = 0; const { C } = E; s.fresh = () => { fresh(); mode = 'climb'; shut = false; on = 0; };
      s.step = (F, dt) => {
        const { cam } = F; if (work(F, dt)) return;
        if (mode === 'climb') { C.slow = 0; climb.go(F, dt, down(F)); climb.place(F); if (climb.p > climb.lo) { F.offer('CLIMB DOWN', () => {}); return; } once(F, 'LET GO', () => {
          mode = 'fall'; F.stop(); const a = pose(F); const low = 1.12; start(0.34, (k) => { cam.y = mix(a.y, low, k * k); if (k > 0.2) climb.let(); cam.x = mix(a.x, BED.x - 0.05, k); cam.z = mix(a.z, BED.z + 0.42, k); }, () => {
            snd.play('bedspring', { v: 0.6 }); snd.play('thump', { v: 0.3, rate: 1.1 }); climb.lamp.i = 0; const b = pose(F); const yaw = Math.atan2(-1.5, -1.6); start(F.calm ? 1.2 : 2.6, (k, t) => { const e = ease(clamp((k - 0.25) / 0.75, 0, 1)); go(F, b, { x: b.x - 0.1, y: low + 0.12, z: b.z, yaw, pitch: -0.06 }, e); if (!F.calm) { cam.y += -0.2 * Math.exp(-t * 3.4) * Math.cos(t * 9); cam.pitch += -0.35 * Math.exp(-t * 2.6); } }, () => { const c = pose(F); start(1.5, (k) => { go(F, c, { x: 0.72, y: 1.5, z: -0.72 }, ease(k)); if (!F.calm) cam.y -= 0.1 * Math.sin(k * Math.PI); }, () => { mode = 'walk'; C.slow = 1; F.go(); L.free = 0; rest(F, 0, 10); }); }); });
        }); return; }
        if (mode !== 'walk') return; on += dt; if (!L.bowl && quiet(F)) { L.bowl = 1; F.goal.set('Look in the bowl.'); }
        // She isn't looking, so the ceiling's whole again.
        if (!shut && on > 1 && Math.abs(bearing(cam, BED.x - 0.1, BED.z + 0.1)) > 1.25 || (!shut && cam.pitch < -0.25 && on > 1)) { shut = true; s.shut(true); }
        if (dist(cam, BED.x, BED.z + 0.15) < 1.75 && Math.abs(bearing(cam, BED.x, BED.z + 0.15)) < 0.75) once(F, 'LOOK IN THE BOWL', () => { mode = 'look'; F.stop(); if (!shut) { shut = true; s.shut(true); } const a = pose(F); const to = { x: BED.x - 0.62, y: 1.24, z: BED.z + 0.2 }; const yaw = Math.PI / 2 + 0.08; start(1.5, (k) => go(F, a, { ...to, yaw, pitch: -0.72 }, ease(k)), () => start(1.8, () => go(F, { ...to, yaw, pitch: -0.72 }, { ...to, yaw, pitch: -0.72 }, 1), () => { mode = 'end'; F.end(res, 1200); })); }); else F.offer(null);
      };
      s.leave = (F) => F.offer(null); return s;
    },
  };
  return maze(io, spec, {
    label: 'Her room at night. It’s raining on her bed.', start: spec.start || 'room', segs, all: ['hall', 'up1', 'up2', 'store', 'beach', 'down'].filter((id) => id !== spec.start), speed: 1.75, barefoot: true, from: spec.start ? { x: 0, z: -0.9 } : { x: 0.1, z: 0.55, yaw: 0.72, pitch: -0.12 },
    begin(E) { drone.set(null, 2); snd.ready('sand', 'chain', 'scrape', 'thump', 'floor', 'tile', 'handle', 'open', 'seastep', 'seahatch', 'seasand', 'wallswitch', 'switch', 'bedspring', 'woodcreak', 'puddle'); E.goal = goal(E); E.pa = pa(E); const l = {}; for (const n of ['rain', 'runoff', 'surf', 'drain', 'sealap', 'seapour', 'kettle', 'radio']) l[n] = snd.loop(n, { v: 0 }); E.d.l = l; E.d.v = Object.fromEntries(Object.keys(l).map((n) => [n, 0])); E.V.onEnd(() => { for (const n in l) l[n].stop(0.6); }); },
    // What can be heard from where she is.
    step(E, dt) {
      const { id } = E.cur; const s = E.cur; const { cam } = E; E.pa.step(dt); if (E.t > 1 && id !== 'beach' && id !== 'down') E.goal.set(GOAL[0]); E.goal.step(dt); const r = L.roar; const to = { rain: { room: 0.55, hall: 0.14 }[id] || 0, runoff: { hall: 0.2, up1: 0.42, up2: 0.46, store: 0.4 }[id] || 0, surf: 0, drain: 0, sealap: 0, seapour: 0, kettle: 0, radio: 0 }; let far = 0;
      if (id === 'store') to.surf = 0.03 + 0.12 * clamp(s.climb.p / 16, 0, 1);
      if (id === 'beach') { const q = s.held || L.quiet ? 0 : 0.18 + 0.82 * s.open; to.surf = 0.3 * q * (1 - 0.6 * r); to.sealap = 0.26 * q * st(26, 9, s.tide + cam.z) * (1 - 0.5 * r); to.drain = 0.5 * r; to.runoff = s.open < 0.5 ? 0.25 : 0; const near = (p, k) => k * st(k > 0.4 ? 24 : 15, 1.5, dist(cam, p[0], p[2])); if (s.places.lit) { to.radio = L.radio * near(s.places.lit.radio, 0.45); to.kettle = near(s.places.side.kettle, 0.3); far = bearing(cam, s.places.lit.radio[0], s.places.lit.radio[2]); } }
      if (id === 'down' && s.climb.on) to.runoff = 0.15; for (const n in to) { E.d.v[n] += (to[n] - E.d.v[n]) * Math.min(1, dt * 1.6); E.d.l[n].set({ v: E.d.v[n], ...(n === 'radio' ? { pan: 0.7 * Math.sin(far) } : {}) }); } if (E.t > 900 && !E.over) E.end(res, 1200);
    },
  });
}

// ───────────────────────── in words ─────────────────────────
export function seaText(io, spec = {}) {
  const res = { way: null }; const L = { radio: 1, radios: 0, sun: 1 };
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); const box = h('div'); root.append(box); drone.cut(); let name = null; let goalNow = GOAL[0];
    const show = (place, t, extra, ...bs) => { if (place !== name) { name = place; clear(box); box.append(win(place, [say, acts])); } clear(say); clear(acts); const g = flatGoal(goalNow); say.append(...(g ? [g] : []), ...[].concat(t).map((q) => h('p', q)), ...[].concat(extra || []).map((q) => (typeof q === 'string' ? flatWhisper(q) : flatPa(D, q.pa)))); acts.append(...bs.filter(Boolean).map(([b, f]) => btn(b, f, { cls: 'pixel' }))); }; const end = () => { clear(io.stage); resolve(res); };
    const UP = 'UPSTAIRS';
    const bowl = () => { goalNow = null; show('YOUR ROOM', ['You land on your bed on your hands and knees. All of your room’s there, with your desk, and your coat on its hook, and your boots by the door.', 'When you look up, there’s only a wet stain on the ceiling. The washbowl’s still on the bed.'], null, ['LOOK IN THE BOWL', end]); };
    const shaft = () => show('THE LADDER', 'There are boards all around you. They’re wet, and then there’s sand between them, and then there’s plaster. The last rung’s as high as your ceiling, and your bed’s right under it.', null, ['LET GO', bowl]);
    const drain = (n = 0) => show(UP, n ? ['The plug moves a few meters, and it leaves a groove in the sand behind it.', 'It’s halfway over the hole now, and your hands hurt.'][n - 1] : ['The chain ends at a drain. It’s as wide as a gym, and all of the water’s going down it. The plug’s lying next to it on the sand, and it’s made of rubber.', 'There’s a ladder that goes down over the edge.'], n ? null : { pa: LINES.deep }, ['PULL THE CHAIN', () => { snd.play('chain', { v: 0.7 }); if (n < 2) drain(n + 1); else plugged(); }], !n && ['GO DOWN THE LADDER', () => { res.way = 'ladder'; show(UP, 'You go down backwards. The water’s turning around next to you all of the way, and at the bottom there’s a pipe, and then it’s dark.', { pa: LINES.bye }, ['CLIMB DOWN', shaft]); }]);
    const plugged = () => { res.way = 'plug'; goalNow = GOAL[2]; snd.play('thump', { v: 0.5, rate: 0.5 }); show(UP, ['It drops in, and you feel it in your feet. You can’t hear any water now. The windows in the dunes go dark, one after the other.', 'There’s light coming out of the sand behind you. It’s a hatch.'], null, ['OPEN THE HATCH', () => show(UP, 'There’s a ladder under it.', { pa: LINES.bye }, ['CLIMB DOWN', shaft])]); };
    const dark = () => { const t = L.sun ? ['You hear a click behind you, and the sun goes out.'] : []; L.sun = 0; show(UP, [...t, 'There are more rooms in the dunes, and there’s a light on in all of them now. It’s too far to see anybody.'], t.length ? 'Hey! Who turned that off?' : null, ['KEEP GOING', () => drain()]); };
    const over = () => show(UP, ['The third room’s upside down. It’s yours. Your coat’s there, and your boots are over your head, and the rain’s going up out of the sand and into the washbowl on your bed.', 'There’s a bed on the ceiling next to the lamp. Somebody’s made it, and there are slippers by the door.'], 'Who put a bed on the ceiling?', ['KEEP GOING', dark]);
    const lit = (t = null, w = null) => show(UP, t || 'The next room’s leaning over, and the lights are on. The radio’s playing. The shelf’s been put up again so that it’s straight, and there’s washing on a line. There’s nobody in.', w, L.radio && L.radios < 1 && ['TURN THE RADIO OFF', () => { L.radio = 0; L.radios += 1; lit('It’s quiet. You can hear the water through the window.'); }], ['KEEP GOING', () => (L.radio ? over() : show(UP, 'You’re ten steps away when the radio comes back on.', 'I turned that off.', ['KEEP GOING', over]))]);
    const cord = (t = null, w = null) => show(UP, t || 'There’s a ceiling lamp hanging out of the sky. Its cord goes up until you can’t see it anymore, and it’s got a string to pull.', w, ['PULL THE CORD', () => { snd.play('wallswitch', { v: 0.6 }); L.sun ^= 1; cord(L.sun ? 'The sun comes back on.' : 'It clicks, and the sun goes out. The lamp’s still on.', L.sun ? null : 'I turned the sun off.'); }], ['KEEP GOING', () => lit()]);
    const seat = () => show(UP, 'There’s one chair standing in the sand by itself. It’s facing the water.', null, ['SIT DOWN', () => { recall.find('sea', 'chair'); show(UP, 'You sit down. The water stops. It doesn’t go out any further, and the foam stays where it is.', { pa: LINES.chair }, ['GET UP', () => cord()]); }], ['KEEP GOING', () => cord()]);
    const side = (t = null, w = null) => show(UP, t || ['There’s a room from the dormitory lying in the sand on its side. The chain goes in through the door, so you duck and go in after it.', 'The bed’s made, and it’s sticking out of the wall over your head. There’s a kettle on a burner next to it, and its steam goes sideways.'], w, !L.kettle && ['TOUCH THE KETTLE', () => { L.kettle = 1; recall.find('sea', 'kettle'); side('It’s warm.', 'Who lives in here, sideways?'); }], ['KEEP GOING', seat]);
    const out = () => { goalNow = GOAL[1]; show(UP, ['It falls over onto its back, and you climb out onto a beach. The sun’s very low, and the horizon’s a bit too high. The tide’s going out. Whenever you look away from it, it’s further off.', 'There’s a chain in the sand, the kind that a bathroom plug has, and it’s as thick as your arm. It goes toward the water.'], ['I grew up a thousand kilometers from the sea. What’s it doing on the roof?', { pa: LINES.hello }], ['FOLLOW THE CHAIN', () => side()]); };
    const push = (n = 0) => show('THE LADDER', ['At the top there’s a hatch, and it’s shut. You can hear something on the other side of it.', 'It comes up as wide as your hand. Sand runs down your sleeve, and it falls shut again.', 'There’s light in the gap this time, and more sand.'][n], null, ['PUSH THE HATCH', () => { snd.play('seahatch', { v: 0.6, take: n }); if (n < 2) push(n + 1); else out(); }]);
    show('YOUR ROOM', 'It’s raining on your bed. It isn’t raining anywhere else in the room, and the washbowl that you put under it is full already.', 'Oh, come on.', ['GO UPSTAIRS', () => show('THE STAIRS', 'The water’s coming down the steps, and it’s got sand in it.', 'Who runs a bath at three in the morning?', ['GO UP', () => show('THE STORAGE ROOM', 'There’s only bedding up here, and suitcases. An iron ladder goes up into the roof, and the water’s running down the wall behind it.', null, ['CLIMB THE LADDER', () => show('THE LADDER', 'The rungs are cold, and it’s dripping on your head all of the way up.', null, ['KEEP CLIMBING', () => push()])])])]);
  });
}
