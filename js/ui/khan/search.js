// The town's looking for her (docs/khan/HORROR12.md). It goes on top of the streets that she walks home through (town.js).
//
//   search(S, { E, rand, say }) → { step(E, dt), stage, over() }      S: the piece. say(text): she whispers it
//
// Every so often the loudspeakers on the poles play a chime, and somebody reads something out. It's too far off to understand, and she whispers the
// parts that she got. Once they've asked everybody to put their lights on, the houses do that when she's gone past them. And two or three times there's
// a van with loudspeakers on it (van.js), that comes around the corner behind her. There's nobody in it. If its lights find her, nothing happens to her. All
// of it goes quiet, and the next time that they read something out, it's where she was. She can't lose.
import { model, route, car, CAR } from './van.js';
import { snd } from './snd.js';
import { gentle, clamp, ease, bearing, dist, panOf } from './view.js';

const some = (l, r = Math.random) => l[Math.floor(r() * l.length)];
// What she gets of it, and what she says to that. She's slow to understand, and after the third one she doesn't say anything to it any more.
const HEARD = [
  [['A girl didn’t come home tonight.', 'Somebody’s daughter didn’t come home.'], ['I hope that they find her.', 'I hope she’s okay.']],
  [['She’s got a coat on, and pajamas under it.', 'She went out in a coat and her pajamas.'], ['I’ve got a coat like that.']],
  [['She went out to buy milk.', 'She only went out for milk.'], ['I’m not missing.']],
  [['They said that nobody should talk to her.', 'You’re not supposed to talk to her if you see her.'], []],
  [['They want everybody to put their lights on.', 'Everybody has to put their lights on now.'], []],
  [['They said which street she’s on.', 'They just said the name of this street.'], []],
];
export const LIGHTS = 4; // from this one on, the windows come on
// Where she was when it found her, and what she was doing.
const WHERE = { street: 'on a street that isn’t hers', konbini: 'outside the konbini', railway: 'at the railroad crossing', roadwork: 'by the road work', flats: 'by the apartments', underpass: 'under the road', park: 'at the playground', lot: 'in the parking lot', canal: 'by the canal', alley: 'in the alley', dorm: 'at the gate' };

// ───────────────────────── the van ─────────────────────────
// What it looks like and how it moves is in van.js. What it does about her is down there, in search().
// Can it see her from there? Whatever she can walk into is in the way, as long as it's wide enough.
function clear(walls, a, b) { for (const w of walls) { if (w.van || (w.hw < 0.3 && w.hd < 0.3)) continue; const [c, s] = [Math.cos(w.ry || 0), Math.sin(w.ry || 0)]; const to = (p) => { const [x, z] = [p.x - w.x, p.z - w.z]; return [c * x - s * z, s * x + c * z]; }; const [p, q] = [to(a), to(b)]; let t0 = 0.01; let t1 = 0.985; for (const [i, h] of [[0, w.hw], [1, w.hd]]) { const d = q[i] - p[i]; if (Math.abs(d) < 1e-6) { if (Math.abs(p[i]) > h) { t0 = 2; break; } continue; } const [u, v] = [(-h - p[i]) / d, (h - p[i]) / d]; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (t0 < t1) return false; } return true; }

// The streets that a van can come down behind her: there has to be another one before it and after it that it fits into.
const ok = (C) => !!C && !!C.P.van && C.P.name !== 'dorm';
export const roads = (chain) => chain.secs.filter((C) => C.i > 2 && C.P.name === 'street' && C.len > 17 && ok(chain.secs[C.i - 1]) && ok(chain.secs[C.i + 1]));

export function search(S, { E, rand = Math.random, say, vans = null, last }) {
  const soft = gentle(); const total = S.chain.len; const end = S.secs[S.secs.length - 1]; const Q = { stage: -1, found: null, log: [], van: null, vans: 0 }; const queue = []; let wait = 0; let lit = 0;
  // When they read something out: evenly along the way, and not in the last street.
  const from = 26; const to = end.s0 - 30; const at = HEARD.map((_, i) => from + (to - from) * (i / (HEARD.length - 1)) + (i && i < HEARD.length - 1 ? (rand() - 0.5) * 10 : 0));
  const many = vans ?? (soft ? 1 : 2 + (rand() < 0.5 ? 1 : 0)); const fits = roads(S.chain); const when = []; for (let n = 0; n < many; n++) { const want = total * (0.24 + 0.5 * n / Math.max(1, many - 1 || 1)); const c = fits.filter((C) => !when.some((k) => Math.abs(k - C.i) < 4)).sort((a, b) => Math.abs(a.s0 - want) - Math.abs(b.s0 - want))[0]; if (c) when.push(c.i); }
  Q.when = when; Q.at = at;
  // ── the loudspeakers ──
  // They're all over the town, and the nearest one's the loudest. If the van's there, it comes from the van.
  const horn = () => { let best = null; for (const C of S.secs) if (Math.abs(C.i - S.i) < 4) for (const p of C.P.poles || []) if (p.horn) { const q = S.world(C, p.x, p.z); const d = dist(E.cam, q.x, q.z); if (!best || d < best.d) best = { d, x: q.x, z: q.z }; } return best; };
  const loud = () => { const h = Q.van ? { ...Q.van, d: dist(E.cam, Q.van.x, Q.van.z) } : horn(); return h ? { v: clamp(0.95 - h.d / 60, 0.3, 0.8), pan: panOf(bearing(E.cam, h.x, h.z)) * 0.7 } : { v: 0.35, pan: 0 }; };
  const later = (t, f) => queue.push({ t, f }); const read = (lines, n) => { const o = loud(); snd.play('pachime', o); wait = 19; Q.log.push([n, S.s]); later(5.2, () => { const p = loud(); snd.play('pavoice', { ...p, v: p.v * 0.95, far: 700 }); }); lines.forEach((t, i) => later(10.5 + i * 5.2, () => say(t))); };
  Q.read = read;
  // ── the van ──
  // It's made while nothing else is going on, a little in every frame, and so is the way that it takes. Neither of them takes long enough to notice.
  let kit = null; let maker = null; let way = null; let engine = null; let idle = null; let spot = null; let age = 0; const all = (g) => step(g, 1e9).value; const step = (g, ms) => { const t = performance.now(); let r; do r = g.next(); while (!r.done && performance.now() - t < ms); return r; };
  const park = (it) => { kit = it; kit.hide(); for (const q of kit.items) E.add(S, q); return kit; }; const limit = (C) => { let j = C.i; while (j < C.i + 2 && ok(S.secs[j + 1])) j += 1; const L = S.secs[j]; return { last: L.i, lim: L.s0 + L.len - 6.5 }; }; const plan = (C) => ({ C, road: null, g: route(S, Math.max(1, C.s0 - 17), limit(C).lim - 1, rand) });
  // Somebody's parked where it'd have to come around the corner, so it comes on the next street that it can.
  const done = (C) => { const i = when.indexOf(C.i); if (i >= 0) when.splice(i, 1); }; const instead = (C) => { done(C); const c = fits.find((X) => X.i > C.i && !when.some((k) => Math.abs(k - X.i) < 3)); if (c) when.push(c.i); };
  const ready = (dt) => {
    age += dt; if (age < 2) return; if (!kit) { maker ||= model(E.G); const o = step(maker, 2.5); if (o.done) { maker = null; park(o.value); } return; }
    if (!way && when.length && !Q.van) { const C = S.secs[Math.min(...when)]; const { last } = limit(C); if (S.i >= C.i - 1 && S.secs.slice(Math.max(0, C.i - 1), last + 2).every((X) => X.state === 2)) way = plan(C); } else if (way && !way.road) { const o = step(way.g, 2); if (!o.done) return; way.road = o.value; if (!way.road) { instead(way.C); way = null; } }
  };
  function come(C) {
    if (!kit) park(all(maker || model(E.G))); maker = null; const p = way?.C === C ? way : plan(C); const road = p.road || all(p.g); way = null; if (!road) { instead(C); return; } done(C); const { last } = limit(C); const lim = road.to + 1; const D = car(road, { calm: E.calm, rand, v: 3 }); const V = Q.van = { C, road, D, last, lim, s: D.s, x: D.x, z: D.z, yaw: D.yaw, v: D.v, seen: 0, off: 0, t: 0, passed: false, on: 0, pace: 3.1, stops: [] }; Q.vans += 1;
    // Now and then it slows down next to somebody's gate, and waits there, the way you'd do it if you were looking for someone. It isn't always hers.
    let from = 7 + rand() * 4; for (const h of road.look) if (h.at > from && rand() < 0.6) { const full = rand() < 0.6; V.stops.push({ at: h.at + (rand() - 0.5) * 0.5, wait: full ? 1.7 + rand() * 2.6 : 0, slow: full ? 0 : 0.35 + rand() * 0.3 }); from = h.at + 9 + rand() * 9; }
    engine = snd.loop('van', { v: 0.0001 }); idle = snd.loop('idle', { v: 0.0001 }); spot = { walls: [{ x: V.x, z: V.z, hw: 0.8, hd: 1.72, ry: -V.yaw, van: true }], lights: kit.beams }; S.extra.push(spot); kit.wake(); V.it = kit.items; pose(V); E.rewall();
  }
  function gone() { engine?.stop(0.6); idle?.stop(0.6); engine = idle = null; kit.hide(); S.extra.splice(S.extra.indexOf(spot), 1); Q.van = null; spot = null; S.hushed = false; E.rewall(); }
  function pose(V) {
    const { D } = V; V.x = D.x; V.z = D.z; V.yaw = D.yaw; V.s = D.s; V.v = D.v; const p = S.point(clamp(V.s, 0, total)); V.off = (V.x - p.x) * Math.cos(p.yaw) + (V.z - p.z) * Math.sin(p.yaw); kit.show(D, ease(V.on), dist(E.cam, V.x, V.z)); const w = spot.walls[0]; w.x = V.x; w.z = V.z; w.ry = -V.yaw;
  }
  // Could she see any of it from where she is, if she's looking that way?
  const watched = (V) => { const { cam } = E; const [s, c] = [Math.sin(V.yaw), Math.cos(V.yaw)]; return [-1.7, 0, 1.7].some((a) => { const p = { x: V.x + s * a, z: V.z - c * a }; return dist(cam, p.x, p.z) < (E.scene.env.dark || 46) && Math.abs(bearing(cam, p.x, p.z)) < 1.15 && clear(S.walls, cam, p); }); };
  // How many meters it can still go before it'd be right in front of her. It looks along the way that it's going to take, so it knows that on a corner, too.
  const free = (V) => { const { cam } = E; for (let u = 0; u < 8; u += 0.25) { const q = V.road.read(V.D.t + u); const [dx, dz] = [cam.x - q.x, cam.z - q.z]; const [s, c] = [Math.sin(q.yaw), Math.cos(q.yaw)]; const ahead = dx * s - dz * c; if (Math.abs(dx * c + dz * s) < CAR.hw + 0.25 && ahead < CAR.hl + 0.35 && ahead > (u ? -1.2 : 0)) return Math.max(0, u - 0.85); } return 1e9; };
  function drive(dt) {
    const V = Q.van; const { D } = V; const { cam } = E; V.t += dt; const d = dist(cam, V.x, V.z); const b = bearing({ x: V.x, z: V.z, yaw: V.yaw }, cam.x, cam.z); const ahead = Math.cos(b) * d;
    // It doesn't run her over. It waits until she's out of the way.
    if (ahead < -2) V.passed = true; const held = V.found && V.t < V.found + 3.6; const block = free(V); let stop = Math.min(block, held ? V.halt - D.t : 1e9); let cruise = V.passed ? 5.6 : V.pace;
    if (!V.passed && (V.next = (V.next ?? 5) - D.v * dt) <= 0) { V.next = 5 + rand() * 8; V.pace = 2.3 + rand() * 1.2; }
    const h = V.stops[0]; if (h && !held) { if (h.wait) { stop = Math.min(stop, Math.max(0, h.at - D.t)); if (D.v < 0.02 && h.at - D.t < 0.3 && (h.wait -= dt) <= 0) V.stops.shift(); } else if (Math.abs(h.at - D.t) < 1.1 + D.v * 0.9) cruise = h.slow; if (D.t > h.at + 1.1) V.stops.shift(); }
    V.on = clamp(V.on + (V.leaves ? -dt / 0.7 : dt / 1.2), 0, 1); D.step(dt, { cruise, stop: Math.max(0, stop), fast: V.passed }); pose(V); if (d < 9) E.rewall();
    // Its engine: one recording of it standing still, and one of it driving.
    const q = S.along(V.x, V.z, S.point(V.s).C.i); const near = Math.abs((q?.i ?? 0) - S.i); const loud1 = S.hushed ? 0 : V.on * clamp(1.5 / (1 + d * 0.16), 0, 0.95) * (near ? 0.55 : 1); const pan = panOf(bearing(cam, V.x, V.z)) * clamp(d / 3, 0, 1); const go = ease(D.v / 2.2); const rate = 0.8 + 0.24 * (D.rpm - 850) / 1000;
    engine?.set({ v: Math.max(0.0001, loud1 * go * (0.72 + 0.4 * D.load)), pan, rate: clamp(rate, 0.78, 1.3) }); idle?.set({ v: Math.max(0.0001, loud1 * (1 - 0.8 * go) * 0.75), pan, rate: clamp(0.94 + 0.3 * (D.rpm - 850) / 1000, 0.92, 1.35) }); if (D.tick && !S.hushed && d < 7) snd.play('switch', { v: 0.09 * (1 - d / 7), pan, rate: D.tick > 0 ? 0.8 : 0.68, far: 1500 });
    // Its lights are on her.
    if (!V.found && !V.passed && V.on > 0.5 && ahead > 0.5 && d < 25 && Math.abs(b) < 0.56 && clear(S.walls, { x: V.x + Math.sin(V.yaw) * 1.7, z: V.z - Math.cos(V.yaw) * 1.7 }, cam)) V.seen += dt * (E.C.walk && d < 14 ? 1.5 : 1); else V.seen = Math.max(0, V.seen - dt); if (V.seen > 1.1 && !V.found) find(V);
    if (V.found && V.t > V.found + 6.5 && S.hushed && (V.passed || V.leaves)) S.hushed = false;
    // There are places that it doesn't fit into. It waits at the end of the last street with its lights on. It's only ever gone when she isn't looking, and it turns its lights off first.
    // If she stays where she is, it turns them off anyway after a while, and its engine, and it can't find anybody without them.
    V.stand = V.s > V.lim - 2.5 && D.v < 0.05 && block > 5 && !held ? (V.stand || 0) + dt : 0; if (V.stand > 13) V.leaves = true;
    const wall = V.s > V.lim - 2.5 && D.v < 0.1 && d > 9; const far = V.s > total - 4 || (V.passed && (V.s > S.s + 44 || (near >= 1 && V.s - S.secs[Math.min(S.i + 1, S.secs.length - 1)].s0 > 13))) || V.t > 110; V.idle = (wall || far) && !watched(V) ? (V.idle || 0) + dt : 0; if (V.idle > (wall ? 1.2 : 0.1)) V.leaves = true; if (V.leaves && !V.on && V.idle) gone();
  }
  // Nothing happens to her. It stops, and there isn't any sound at all.
  function find(V) {
    V.found = V.t; V.halt = V.D.t + V.D.v ** 2 / 4 + 0.05; V.stops = V.stops.filter((h) => h.at > V.halt + 5); const C = S.secs[S.i]; const v = Q.speed || 0; const doing = v > 2.2 ? 'running' : v > 0.4 ? 'walking' : 'standing still'; Q.found = { where: WHERE[C.P.name] || 'on a street that isn’t hers', doing, truck: (C.hides || []).some((h) => h.truck && Math.hypot(h.x - S.local(C, E.cam.x, E.cam.z).x, h.z - S.local(C, E.cam.x, E.cam.z).z) < 2.4) }; Q.log.push(['found', S.s]); if (!soft) { S.hushed = true; engine?.set({ v: 0.0001 }); idle?.set({ v: 0.0001 }); } wait = Math.max(wait, 9);
  }
  // ── the windows ──
  const windows = (dt) => {
    lit -= dt; const on = []; for (const C of S.secs.slice(Math.max(0, S.i - 2), S.i + 2)) for (const h of C.homes) { if (h.s == null) { const q = S.world(C, h.x, h.z); Object.assign(h, { wx: q.x, wz: q.z, s: S.along(q.x, q.z, C.i)?.s ?? C.s0 }); } if (!h.on && Q.stage >= LIGHTS && lit <= 0 && S.s > h.s + 1.2 && S.s < h.s + 16 && Math.abs(C.i - S.i) < 2) { h.on = true; h.it.on = true; lit = 0.9 + rand() * 0.9; h.l.i = 1.5; const d = dist(E.cam, h.wx, h.wz); snd.play('switch', { v: clamp(0.5 / (1 + d * 0.12), 0.08, 0.4), pan: panOf(bearing(E.cam, h.wx, h.wz)), far: true }); } if (h.on) on.push([dist(E.cam, h.wx, h.wz), h]); }
    on.sort((a, b) => a[0] - b[0]); on.forEach(([, h], i) => { const want = i < 2 ? 1.5 : 0; h.l.i += (want - h.l.i) * (1 - Math.exp(-dt * 3)); if (h.l.i < 0.02) h.l.i = 0; });
  };
  Q.step = (E2, dt) => {
    E = E2; wait -= dt; if (Q.px != null && dt > 0) Q.speed = (Q.speed || 0) + (Math.hypot(E.cam.x - Q.px, E.cam.z - Q.pz) / dt - (Q.speed || 0)) * (1 - Math.exp(-dt * 4)); Q.px = E.cam.x; Q.pz = E.cam.z; for (const q of [...queue]) if ((q.t -= dt) <= 0) { queue.splice(queue.indexOf(q), 1); q.f(); }
    const i = Q.stage + 1; if (!Q.done && wait <= 0) { if (Q.found && !Q.van) { const { where, doing, truck } = Q.found; Q.found = null; read([truck ? `They said that she’s behind a truck.` : `They said that she’s ${where}.`, doing === 'standing still' ? 'They said that she’s standing still.' : `They said that she’s ${doing}.`], 'where'); } else if (i < HEARD.length && S.s > at[i] && !queue.length) { Q.stage = i; read([some(HEARD[i][0], rand), ...(HEARD[i][1].length ? [some(HEARD[i][1], rand)] : [])], i); } }
    if (!Q.van && when.includes(S.i)) { const C = S.secs[S.i]; if (S.s - C.s0 > 6.5 && S.s - C.s0 < C.len - 7) come(C); } if (Q.van) drive(dt); else ready(dt); windows(dt);
    // The last street. They've found her.
    if (S.i === end.i && !Q.done && (!Q.van || S.s > end.s0 + 5)) { Q.done = true; S.hushed = false; Q.found = null; queue.length = 0; const o = loud(); later(0.6, () => { snd.play('pachime', { ...o, v: 0.75 }); }); later(6.4, () => { say('They found her.'); }); later(8.4, () => { last?.(); }); }
  };
  Q.come = () => come(S.secs[S.i]); return Q;
}
