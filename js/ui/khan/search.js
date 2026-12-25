// The town's looking for her (docs/khan/HORROR12.md). It goes on top of the streets that she walks home through (town.js).
//
//   search(S, { E, rand, say }) → { step(E, dt), stage, over() }      S: the piece. say(text): she whispers it
//
// Every so often the loudspeakers on the poles play a chime, and somebody reads something out. It's too far off to understand, and she whispers the
// parts that she got. Once they've asked everybody to put their lights on, the houses do that when she's gone past them. There's nobody anywhere. The van with
// the loudspeakers on it is only parked somewhere (van.js), and S.wake is what its alarm does to the houses around it: { x, z, t }. S.alarm: it's going off
import { snd } from './snd.js';
import { clamp, bearing, dist, panOf } from './view.js';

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
export function search(S, { E, rand = Math.random, say, last }) {
  const total = S.chain.len; const end = S.secs[S.secs.length - 1]; const Q = { stage: -1, log: [] }; const queue = []; let wait = 0; let lit = 0;
  // When they read something out: evenly along the way, and not in the last street.
  const from = 26; const to = end.s0 - 30; const at = HEARD.map((_, i) => from + (to - from) * (i / (HEARD.length - 1)) + (i && i < HEARD.length - 1 ? (rand() - 0.5) * 10 : 0));
  Q.at = at;
  // ── the loudspeakers ──
  // They're all over the town, and the nearest one's the loudest.
  const horn = () => { let best = null; for (const C of S.secs) if (Math.abs(C.i - S.i) < 4) for (const p of C.P.poles || []) if (p.horn) { const q = S.world(C, p.x, p.z); const d = dist(E.cam, q.x, q.z); if (!best || d < best.d) best = { d, x: q.x, z: q.z }; } return best; };
  const loud = () => { const h = horn(); return h ? { v: clamp(0.95 - h.d / 60, 0.3, 0.8), pan: panOf(bearing(E.cam, h.x, h.z)) * 0.7 } : { v: 0.35, pan: 0 }; };
  const later = (t, f) => queue.push({ t, f }); const read = (lines, n) => { const o = loud(); snd.play('pachime', o); wait = 19; Q.log.push([n, S.s]); later(5.2, () => { const p = loud(); snd.play('pavoice', { ...p, v: p.v * 0.95, far: 700 }); }); lines.forEach((t, i) => later(10.5 + i * 5.2, () => say(t))); };
  Q.read = read;
  // ── the windows ──
  const put = (h) => { h.on = true; h.it.on = true; h.l.i = 1.5; const d = dist(E.cam, h.wx, h.wz); snd.play('switch', { v: clamp(0.5 / (1 + d * 0.12), 0.08, 0.4), pan: panOf(bearing(E.cam, h.wx, h.wz)), far: true }); };
  const windows = (dt) => {
    lit -= dt; const on = []; const W = S.wake; if (W) W.t -= dt; let next = null;
    for (const C of S.secs.slice(Math.max(0, S.i - 2), S.i + 3)) for (const h of C.homes) {
      if (h.s == null) { const q = S.world(C, h.x, h.z); Object.assign(h, { wx: q.x, wz: q.z, s: S.along(q.x, q.z, C.i)?.s ?? C.s0 }); } if (!h.on && Q.stage >= LIGHTS && lit <= 0 && S.s > h.s + 1.2 && S.s < h.s + 16 && Math.abs(C.i - S.i) < 2) { put(h); lit = 0.9 + rand() * 0.9; }
      if (!h.on && W) { const d = dist(W, h.wx, h.wz); if (d < 38 && (!next || d < next.d)) next = { d, h }; } if (h.on) on.push([dist(E.cam, h.wx, h.wz), h]);
    }
    // Something's woken all of them up. The closest one's first.
    if (W && !next) S.wake = null; else if (W && W.t <= 0) { put(next.h); W.t = 0.5 + rand() * 1.1; }
    on.sort((a, b) => a[0] - b[0]); on.forEach(([, h], i) => { const want = i < 2 ? 1.5 : 0; h.l.i += (want - h.l.i) * (1 - Math.exp(-dt * 3)); if (h.l.i < 0.02) h.l.i = 0; });
  };
  Q.step = (E2, dt) => {
    E = E2; wait -= dt; for (const q of [...queue]) if ((q.t -= dt) <= 0) { queue.splice(queue.indexOf(q), 1); q.f(); }
    const i = Q.stage + 1; if (!Q.done && wait <= 0 && !S.wake && !S.alarm && i < HEARD.length && S.s > at[i] && !queue.length) { Q.stage = i; read([some(HEARD[i][0], rand), ...(HEARD[i][1].length ? [some(HEARD[i][1], rand)] : [])], i); } windows(dt);
    // The last street. They've found her.
    if (S.i === end.i && !Q.done) { Q.done = true; queue.length = 0; const o = loud(); later(0.6, () => { snd.play('pachime', { ...o, v: 0.75 }); }); later(6.4, () => { say('They found her.'); }); later(8.4, () => { last?.(); }); }
  };
  return Q;
}
