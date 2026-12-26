// The stand that's behind her in the race on night 6 (docs/khan/HORROR16.md). There's a hedge down the back of the course and nothing past it. When she looks
// back there are seats past it, all along where she's been, and there are more rows of them each time. The last time the seats are folded down.
//
//   rows(G, C) → { items, step(s, head, looks) }     C: { LEN, RAD, BEND, from, onTrack } from run.js. head: how far she's looking around, looks: how often she has
//
// It's only ever changed while she's looking ahead, and only behind her, so nobody sees it do that. The race never says anything about it.
import { mesh, textures } from './places.js';

const [LAT, RUN, WALL] = [32, 0.85, 1.6]; const HOW = [[13, false], [50, false], [165, false], [165, true]]; // rows, and whether they're folded down
const FLAT = [0, 0]; const MAT = 'white~'; // it isn't lit by any lamp: how bright it is, is painted on
const TAIL = 165; const NEAR = 12;

// The big ones don't have a top. From two thirds of the way up they get darker, a little with each row, until there's nothing left to see.
const fade = (i, many) => { if (many < 100) return 1; const k = Math.max(0, i / many - 0.62) / 0.38; return 1 - k * k * (3 - 2 * k); };
// One piece of it, `len` meters along the course. bend: it goes around the outside of one, with this radius. far: it's a long way off, so a row's only a few strips.
function piece(len, bend, [many, down], far) {
  const m = mesh(); const P = (t, lat, y) => { if (!bend) return [lat, y, -t]; const a = t / bend; return [(bend + lat) * Math.cos(a) - bend, y, -(bend + lat) * Math.sin(a)]; };
  const face = (a, b, c, d, sh) => { m.tri(MAT, a, b, c, FLAT, FLAT, FLAT, sh); m.tri(MAT, a, c, d, FLAT, FLAT, FLAT, sh); };
  // Along the row, from t0 to t1: between two heights and two depths, toward the course.
  const strip = (t0, t1, l0, y0, l1, y1, sh) => face(P(t0, l0, y0), P(t1, l0, y0), P(t1, l1, y1), P(t0, l1, y1), sh);
  const N = bend ? 3 : 1; for (let k = 0; k < N; k++) strip(len * k / N, len * (k + 1) / N, LAT, 0, LAT, WALL, 0.34);
  let y = WALL; for (let i = 0; i < many; i++) {
    const l = LAT + i * RUN; const rise = 0.42 + 0.0075 * i; const dim = (0.62 + 0.38 / (1 + i * 0.03)) * (1 + 0.004 * i) * fade(i, many); const wide = far ? 0 : i < 10 ? 1 : i < 36 ? 4 : 0; const n = 16; const walk = i % 15 === 14; // a way through, every fifteen rows
    for (let k = 0; k < N; k++) { const [a, b] = [len * k / N, len * (k + 1) / N]; if (i) strip(a, b, l, y - rise, l, y, (walk ? 0.5 : 0.09) * dim); if (i < 24 && !far) strip(a, b, l, y, l + RUN, y, 0.14 * dim); }
    // An aisle at the end of each piece, and the seats in between. Further up they run into each other.
    const seat = (len - 1.3) / n; const run = wide || 8;
    for (let k = 0; k < n && !walk; k += run) {
      const [a, b] = [0.65 + k * seat + 0.05, 0.65 + Math.min(n, k + run) * seat - 0.05]; const back = l + 0.62; const v = dim * (0.92 + 0.16 * (((i * 7 + k * 13) % 5) / 4));
      strip(a, b, back, y + 0.42, back + 0.1, y + 0.84, (down ? 0.8 : 0.62) * v); // the backrest
      if (down) strip(a, b, back - 0.46, y + 0.34, back, y + 0.41, 1.5 * v); else if (!far) strip(a, b, back - 0.13, y + 0.4, back - 0.05, y + 0.74, 0.5 * v);
    }
    y += rise;
  }
  return m;
}

export function rows(G, { LEN, RAD, BEND, from, onTrack }) {
  const t = textures(MAT); if (!t.lit) Object.assign(t, textures('white'), { mode: 1, gain: 1, bump: 0, lit: true });
  const kinds = HOW.flatMap((h) => [false, true].map((far) => [10, BEND / 12].map((len, i) => ({ ...G.mesh(piece(len, i ? RAD : 0, h, far)), air: { fogK: 0.0014, dark: 0 } }))));
  const LAP = 2 * (LEN + BEND); const parts = [[LEN, 12, 1], [LEN + BEND, 16, 0], [2 * LEN + BEND, 12, 1], [LAP, 14, 0]]; const items = []; const slots = [];
  for (const [s0, n, k] of parts) for (let i = 0; i < n; i++) {
    const l = k ? BEND / 12 : 10; const a = s0 + i * l; const p = onTrack(a, 0); const [c, s] = [Math.cos(-p.yaw), Math.sin(-p.yaw)]; const m = new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, p.x, 0, p.z, 1]);
    const all = kinds.map((q) => ({ ...q[k], m, on: false })); items.push(...all); slots.push({ a, b: a + l, all, now: -1 });
  }
  // How far back it goes: as far as it can without any of it being in front of her, on the other side of the course.
  const B = LEN + BEND; const T = 2 * LEN + BEND; const last = (s) => (s < T ? LEN : s < T + 60 ? B : s - TAIL);
  return { items, slots, step(s, head, looks) {
    if (Math.abs(head) > 0.35) return; const how = s > from ? Math.min(looks, HOW.length - 1) : -1; const s0 = last(s);
    for (const q of slots) { const to = how >= 0 && q.b < s - NEAR && q.b > s0 ? how * 2 + (q.b < s - 62 ? 1 : 0) : -1; if (to === q.now) continue; if (q.now >= 0) q.all[q.now].on = false; if (to >= 0) q.all[to].on = true; q.now = to; }
  } };
}
