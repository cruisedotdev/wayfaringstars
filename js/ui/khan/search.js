// The town's looking for her (docs/khan/HORROR12.md). It goes on top of the streets that she walks home through (town.js).
//
//   search(S, { E, rand, say }) → { step(E, dt), stage, over() }      S: the piece. say(text): she whispers it
//
// Every so often the loudspeakers on the poles play a chime, and somebody reads something out. It's too far off to understand, and she whispers the
// parts that she got. Once they've asked everybody to put their lights on, the houses do that when she's gone past them. And two or three times there's
// a van with loudspeakers on it, that comes around the corner behind her. There's nobody in it. If its lights find her, nothing happens to her. All
// of it goes quiet, and the next time that they read something out, it's where she was. She can't lose.
import { mat4 } from './gl.js';
import { K } from './town.js';
import { ring } from './models.js';
import { snd } from './snd.js';
import { gentle, clamp, ease, bearing, dist, panOf } from './view.js';

const PI = Math.PI; const some = (l, r = Math.random) => l[Math.floor(r() * l.length)];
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
// It goes toward -z, and it's as big as the ones that deliver things. There are two seats in the front, and a wheel, and that's all.
function van(G) {
  const m = K.raw(); const F = K.on(m, 0, 0, 0, PI / 2); const [w, y0, y1] = [0.73, 0.98, 1.74];
  const sheet = (pts, c0, c1, mat = 'enamel', sh = 1.5) => K.slab(F, mat, pts, c0, c1, sh); sheet([[-1.62, 0.32], [1.52, 0.32], [1.66, 0.5], [1.65, 0.92], [1.58, y0], [-1.64, y0], [-1.64, 0.4]], -w, w); sheet([[-1.62, y1], [1.1, y1], [1.02, 1.86], [-1.54, 1.88]], -w + 0.02, w - 0.02); sheet([[-1.64, y0], [0.12, y0], [0.12, y1], [-1.6, y1]], -w, w);
  for (const e of [-1, 1]) { F.limb('enamel', [1.56, y0, e * (w - 0.04)], [1.07, y1, e * (w - 0.06)], 0.034, 0.034, { n: 6, sh: 1.5 }); F.box('enamel', 0.16, (y0 + y1) / 2, e * (w - 0.03), 0.09, y1 - y0, 0.06, { sh: 1.5 }); F.box('dark', 0.62, 0.72, e * (w + 0.003), 0.008, 0.55, 0.004, { sh: 2 }); F.box('gray', 0.28, 0.86, e * (w + 0.012), 0.13, 0.03, 0.02, { sh: 1.6 }); F.pad('dark', 1.34, 1.14, e * (w + 0.13), 0.06, 0.2, 0.13, { r: 0.02, sh: 6 }); F.box('gray', -0.72, 0.62, e * (w + 0.004), 1.7, 0.03, 0.006, { sh: 1.1 }); F.box('gray', -0.75, 1.36, e * (w + 0.004), 1.2, 0.02, 0.006, { sh: 1.1 }); }
  for (const a of [-1.06, 1.02]) for (const c of [-0.6, 0.6]) { F.tube('dark', a, 0.27, c, 0.27, 0.16, { axis: 'z', seg: 18, sh: 5 }); F.tube('gray', a, 0.27, c + Math.sign(c) * 0.083, 0.16, 0.01, { axis: 'z', seg: 14, sh: 1.4 }); }
  F.box('dark', 1.67, 0.42, 0, 0.05, 0.16, 1.36, { sh: 6 }); F.box('white', 1.7, 0.46, 0, 0.008, 0.12, 0.3, { sh: 0.6 }); F.box('dark', 1.655, 0.72, 0, 0.02, 0.05, 0.62, { sh: 2 }); F.box('white', -1.655, 0.5, 0, 0.01, 0.12, 0.3, { sh: 0.6 }); for (const e of [-1, 1]) { F.pad('dark', -1.65, 1.35, e * 0.33, 0.012, 0.5, 0.56, { r: 0.01, sh: 2 }); F.tube('gray', 1.655, 0.72, e * 0.52, 0.115, 0.03, { axis: 'x', seg: 16, sh: 1.6 }); }
  // What you can see through the windows. It's a little bit lit, from the dials.
  const q = (a, y, c, ww, h, d, sh) => F.box('lum', a, y, c, ww, h, d, { sh, faces: 'nsewt' }); for (const c of [-0.35, 0.35]) { q(0.46, 1.05, c, 0.42, 0.14, 0.44, 0.1); q(0.26, 1.34, c, 0.1, 0.52, 0.42, 0.12); q(0.24, 1.66, c, 0.07, 0.12, 0.24, 0.14); } q(1.3, 1.0, 0, 0.3, 0.12, 1.36, 0.07); q(1.16, 1.06, 0.35, 0.02, 0.05, 0.26, 0.6);
  { const c = Array.from({ length: 17 }, (_, i) => { const t = i / 16 * PI * 2; return [0.98 + 0.05 * Math.sin(t), 1.16 + 0.15 * Math.sin(t), 0.35 + 0.18 * Math.cos(t)]; }); F.cord('lum', c, 0.012, { sh: 0.34, n: 5 }); for (const t of [0.5, 2.64, 4.71]) F.limb('lum', [0.98, 1.16, 0.35], [0.98 + 0.05 * Math.sin(t), 1.16 + 0.15 * Math.sin(t), 0.35 + 0.18 * Math.cos(t)], 0.01, 0.01, { n: 4, sh: 0.3 }); }
  // The loudspeakers on the roof.
  F.box('gray', -0.2, 1.93, 0, 0.9, 0.03, 0.9, { sh: 1.3 }); for (const [a, e] of [[0.15, 1], [-0.55, -1]]) for (const c of [-0.3, 0.3]) { F.loft('gray', [[0, 0.05], [0.16, 0.07], [0.3, 0.12], [0.42, 0.19], [0.44, 0.2]].map(([z, r]) => ring(14, (t) => [a + e * z, 2.12 + r * Math.sin(t), c + r * Math.cos(t)])), { sh: 1.7 }); F.tube('black', a + e * 0.41, 2.12, c, 0.17, 0.004, { axis: 'x', seg: 14 }); }
  const l = K.raw(); const Q = K.on(l, 0, 0, 0, PI / 2); for (const e of [-1, 1]) { Q.tube('glow', 1.675, 0.72, e * 0.52, 0.09, 0.02, { axis: 'x', seg: 16 }); Q.box('lum', -1.65, 0.78, e * 0.62, 0.012, 0.2, 0.09, { sh: 0.4 }); } return [G.mesh(m), G.mesh(l)];
}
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
  let model = null; let engine = null; let spot = null; const body = () => { if (!model) { const at0 = mat4.at(0, -9, 0); model = van(E.G).map((it) => { it.m = at0; return E.add(S, it); }); } return model; };
  function come(C) {
    const it = body(); const V = Q.van = { s: C.s0 - 17, C, x: 0, z: 0, yaw: 0, v: 3.2, seen: 0, off: 0, t: 0, passed: false }; { let j = C.i; while (j < C.i + 2 && ok(S.secs[j + 1])) j += 1; const L = S.secs[j]; V.last = L.i; V.lim = L.s0 + L.len - 6.5; } Q.vans += 1; engine = snd.loop('van', { v: 0.0001 }); spot = { walls: [{ x: 0, z: 0, hw: 0.8, hd: 1.72, ry: 0, van: true }], lights: [{ x: 0, y: 0.78, z: 0, i: 0, k: 0.012, far: 90, on: 1, pri: 60, dir: [0, 0, -1, 0.8] }] }; S.extra.push(spot); for (const q of it) q.on = true; V.it = it; pose(V, 0);
  }
  function gone() { engine?.stop(0.6); engine = null; for (const q of Q.van.it) q.on = false; S.extra.splice(S.extra.indexOf(spot), 1); Q.van = null; spot = null; S.hushed = false; E.rewall(); }
  function pose(V, dt) {
    const [a, b] = [S.point(V.s + 1.25), S.point(V.s - 1.25)]; const yaw = Math.atan2(a.x - b.x, -(a.z - b.z)); const mid = S.point(V.s).C; const want = mid.shift ? mid.shift * (Math.abs(V.s - mid.s0 - mid.len / 2) < mid.len / 2 - 4 ? 1 : 0) : 0; const side = want && mid.i ? (Math.cos(yaw + mid.T.ry) > 0.7 ? want : 0) : 0; V.off += (side - V.off) * (1 - Math.exp(-dt * 1.6)); V.yaw = yaw; V.x = (a.x + b.x) / 2 + Math.cos(yaw) * V.off; V.z = (a.z + b.z) / 2 + Math.sin(yaw) * V.off;
    const m = mat4.at(V.x, E.calm ? 0 : 0.004 * Math.sin(V.t * 61), V.z, -yaw, E.calm ? 0 : 0.004 * Math.sin(V.t * 2.1)); for (const it of V.it) it.m = m; const l = spot.lights[0]; const n = [Math.sin(yaw), Math.cos(yaw)]; l.x = V.x + n[0] * 1.75; l.z = V.z - n[1] * 1.75; l.dir = [n[0] * 0.995, -0.06, -n[1] * 0.995, 0.8]; l.i = 5 * ease(V.t / 1.2); const w = spot.walls[0]; w.x = V.x; w.z = V.z; w.ry = -yaw;
  }
  function drive(dt) {
    const V = Q.van; const { cam } = E; V.t += dt; const d = dist(cam, V.x, V.z); const b = bearing({ x: V.x, z: V.z, yaw: V.yaw }, cam.x, cam.z); const ahead = Math.cos(b) * d; const side = Math.abs(Math.sin(b) * d);
    // It doesn't run her over. It waits until she's out of the way.
    const block = ahead > 0 && ahead < 5.2 && side < 1.08; const held = V.found && V.t < V.found + 3.2; if (ahead < -2) V.passed = true; const wall = V.s > V.lim - 2.5; const go = block || held || wall ? 0 : V.passed ? 5.6 : 3.2; V.v += clamp(go - V.v, -dt * 4.5, dt * (V.passed ? 0.9 : 1.6)); if (block && ahead < 2.7) V.v = 0; V.s += V.v * dt; pose(V, dt); if (d < 9) E.rewall();
    const q = S.along(V.x, V.z, S.point(V.s).C.i); const near = Math.abs((q?.i ?? 0) - S.i); const vol = S.hushed ? 0 : clamp(1.5 / (1 + d * 0.16), 0, 0.95) * (near ? 0.55 : 1); engine?.set({ v: Math.max(0.0001, vol), pan: panOf(bearing(cam, V.x, V.z)) * clamp(d / 3, 0, 1), rate: 0.86 + 0.09 * V.v });
    // Its lights are on her.
    if (!V.found && !V.passed && ahead > 0.5 && d < 25 && Math.abs(b) < 0.56 && clear(S.walls, { x: V.x + Math.sin(V.yaw) * 1.7, z: V.z - Math.cos(V.yaw) * 1.7 }, cam)) V.seen += dt * (E.C.walk && d < 14 ? 1.5 : 1); else V.seen = Math.max(0, V.seen - dt); if (V.seen > 1.1 && !V.found) find(V);
    if (V.found && V.t > V.found + 6.5 && S.hushed && V.passed) S.hushed = false; if (V.s > total - 4 || (V.passed && (V.s > S.s + 44 || (near >= 1 && V.s - S.secs[Math.min(S.i + 1, S.secs.length - 1)].s0 > 13))) || V.t > 90) { gone(); return; }
    // There are places that it doesn't fit into. It waits at the end of the last street with its lights on, and when she isn't looking it's gone.
    if (wall && V.v < 0.1 && d > 9 && Math.abs(bearing(cam, V.x, V.z)) > 1.15) { V.idle = (V.idle || 0) + dt; if (V.idle > 1.2) gone(); } else V.idle = 0;
  }
  // Nothing happens to her. It stops, and there isn't any sound at all.
  function find(V) {
    V.found = V.t; const C = S.secs[S.i]; const v = Q.speed || 0; const doing = v > 2.2 ? 'running' : v > 0.4 ? 'walking' : 'standing still'; Q.found = { where: WHERE[C.P.name] || 'on a street that isn’t hers', doing, truck: (C.hides || []).some((h) => h.truck && Math.hypot(h.x - S.local(C, E.cam.x, E.cam.z).x, h.z - S.local(C, E.cam.x, E.cam.z).z) < 2.4) }; Q.log.push(['found', S.s]); if (!soft) { S.hushed = true; engine?.set({ v: 0.0001 }); } wait = Math.max(wait, 9);
  }
  // ── the windows ──
  const windows = (dt) => {
    lit -= dt; const on = []; for (const C of S.secs.slice(Math.max(0, S.i - 2), S.i + 2)) for (const h of C.homes) { if (h.s == null) { const q = S.world(C, h.x, h.z); Object.assign(h, { wx: q.x, wz: q.z, s: S.along(q.x, q.z, C.i)?.s ?? C.s0 }); } if (!h.on && Q.stage >= LIGHTS && lit <= 0 && S.s > h.s + 1.2 && S.s < h.s + 16 && Math.abs(C.i - S.i) < 2) { h.on = true; h.it.on = true; lit = 0.9 + rand() * 0.9; h.l.i = 1.5; const d = dist(E.cam, h.wx, h.wz); snd.play('switch', { v: clamp(0.5 / (1 + d * 0.12), 0.08, 0.4), pan: panOf(bearing(E.cam, h.wx, h.wz)), far: true }); } if (h.on) on.push([dist(E.cam, h.wx, h.wz), h]); }
    on.sort((a, b) => a[0] - b[0]); on.forEach(([, h], i) => { const want = i < 2 ? 1.5 : 0; h.l.i += (want - h.l.i) * (1 - Math.exp(-dt * 3)); if (h.l.i < 0.02) h.l.i = 0; });
  };
  Q.step = (E2, dt) => {
    E = E2; wait -= dt; if (Q.px != null && dt > 0) Q.speed = (Q.speed || 0) + (Math.hypot(E.cam.x - Q.px, E.cam.z - Q.pz) / dt - (Q.speed || 0)) * (1 - Math.exp(-dt * 4)); Q.px = E.cam.x; Q.pz = E.cam.z; for (const q of [...queue]) if ((q.t -= dt) <= 0) { queue.splice(queue.indexOf(q), 1); q.f(); }
    const i = Q.stage + 1; if (!Q.done && wait <= 0) { if (Q.found && !Q.van) { const { where, doing, truck } = Q.found; Q.found = null; read([truck ? `They said that she’s behind a truck.` : `They said that she’s ${where}.`, doing === 'standing still' ? 'They said that she’s standing still.' : `They said that she’s ${doing}.`], 'where'); } else if (i < HEARD.length && S.s > at[i] && !queue.length) { Q.stage = i; read([some(HEARD[i][0], rand), ...(HEARD[i][1].length ? [some(HEARD[i][1], rand)] : [])], i); } }
    if (!Q.van && when.includes(S.i)) { const C = S.secs[S.i]; if (S.s - C.s0 > 6.5 && S.s - C.s0 < C.len - 7) { when.splice(when.indexOf(S.i), 1); come(C); } } if (Q.van) drive(dt); windows(dt);
    // The last street. They've found her.
    if (S.i === end.i && !Q.done && (!Q.van || S.s > end.s0 + 5)) { Q.done = true; S.hushed = false; Q.found = null; queue.length = 0; const o = loud(); later(0.6, () => { snd.play('pachime', { ...o, v: 0.75 }); }); later(6.4, () => { say('They found her.'); }); later(8.4, () => { last?.(); }); }
  };
  Q.come = () => come(S.secs[S.i]); return Q;
}
