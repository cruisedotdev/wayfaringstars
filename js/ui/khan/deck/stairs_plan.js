// How the stairs go tonight (Agnes Khan's horror, the staircase; docs/khan/HORROR18.md). Only numbers, so the version in words can use it, too.
//
//   plan(seed) → { y, act, n, num, … }     landing i is at y[i], and flight i goes from landing i down to landing i + 1, in n[i] steps. An even landing has a door in its wall
//   path(R) → { at(p, lane) → { x, y, z, yaw, i }, along(x, z, i, on) → p, start(i), low(x, z, i, on, soft) → how high the floor is }     p: how many steps down that is, and a landing's WALK of them
//
// Three staircases, one under the other, and she thinks that it's only one:
//   0  the one in her dormitory (landings LOW to LAMP), with a gap down the middle. There's a lamp at the bottom, and it isn't the bottom
//   1  a narrow one in somebody's house, around a wall (LAMP to HALL). Its flights aren't all as steep as each other, and the last of them goes up
//   2  a huge one (HALL to END), and at the bottom of that there's the kitchen
import { dice, pick, mix } from './stairs_kit.js';

export const D1 = 1.5; export const RUN = 2.52; export const FAR = D1 + RUN; export const ZL = FAR + 1.5; export const T = 0.24; export const WALK = 4;
export const LOW = -4; export const LAMP = 10; export const UP = 16; export const HALL = 17; export const END = 32;
// Half as wide as the staircase is, and half as wide as what's in the middle of it. shut: that's a wall.
export const ACTS = [{ X: 2.15, G: 0.78 }, { X: 2.15, G: 0.78, shut: true }, { X: 3, G: 1.55 }];
// Down is right on the even ones and left on the odd ones, seen from the doors.
export const right = (i) => (i % 2 === 0 ? 1 : -1);

// What it says on the landings between the first floor and the lamp, and then on the way down the big one. null: there's a white square, and there's no number on it. up: it's upside down.
const FIRST = [[1, 1, 12], [3, 1, 1], [1, 2, 1], [1, 40, 1]]; const DEEP = [[40, 41, 40, null, 6, 5], [1, 100, 1, null, 4, 3], [23, 22, 24, null, 7, 6], [2, 2, 2, null, 9, 8]];
// How far down each flight goes on the narrow one, and in how many steps. The ones next to the shallow one are steep, or there'd be no room for her head.
const SLOPES = [[[1.5, 9], [2.1, 5], [0.6, 9], [2.1, 9], [1.5, 9], [1.5, 10]], [[2.1, 9], [0.6, 7], [2.1, 5], [1.5, 9], [1.5, 8], [1.5, 9]], [[1.5, 9], [1.5, 10], [2.1, 5], [0.6, 9], [2.1, 10], [1.5, 9]]];

export function plan(seed) {
  const r = dice((seed || 1) * 7919 + 18); const y = {}; const act = {}; const n = {}; const drop = {}; const slopes = pick(r, SLOPES);
  for (let i = LOW; i < END; i++) { act[i] = i < LAMP ? 0 : i < HALL ? 1 : 2; [drop[i], n[i]] = act[i] === 1 && i < UP ? slopes[i - LAMP] : [i === UP ? -1.5 : 1.5, i === UP ? 9 : 9 + ((i * 7 + seed) % 3 === 0 ? 1 : 0)]; }
  y[0] = 0; for (let i = 0; i < END; i++) y[i + 1] = y[i] - drop[i]; for (let i = -1; i >= LOW; i--) y[i] = y[i + 1] + drop[i];
  const [first, deep] = [pick(r, FIRST), pick(r, DEEP)]; const num = { [-4]: 4, [-2]: 3, 0: 2, 2: 1, 4: first[0], 6: first[1], 8: first[2], [END]: 1 }; deep.forEach((v, k) => { num[18 + k * 2] = v; }); num[30] = 2; const turned = 18 + 2 * Math.floor(r() * 3);
  // What's behind the glass on the half landings of the big one. It's an ordinary night on the last ones.
  const sky = mix(r, ['up', 'rain', 'buried']); sky.splice(1, 0, 'sun'); const panes = { 1: 'snow', 3: 'snow', 19: sky[0], 21: sky[1], 23: sky[2], 25: sky[3], 27: 'snow', 29: 'snow' };
  const phone = pick(r, [5, 7]); const man = pick(r, [6, 20, 24]); const radio = pick(r, [18, 22]); const rug = phone;
  // The other ones that don't belong where they are: a flight with somebody else's banister on it.
  const other = pick(r, [3, 4]); const props = mix(r, ['bins', 'folded', 'crates', 'heater', 'bench', 'mop', 'plant', 'chairs2', 'cartons', 'sack']); const walls = mix(r, ['tray', 'pipes', 'poster', 'patch', 'breaker', 'crack', 'cork', 'tally']);
  const said = { hand: pick(r, ['breath', 'tap']), near: pick(r, ['hum', 'knock']) };
  return { seed, y, act, n, num, turned, panes, phone, rug, man, radio, other, props, walls, said, side: r() < 0.5 ? 1 : -1, r, sign: { 10: 4, 12: 3, 14: 2, 16: 1 } };
}
export const actOf = (R, i) => (i <= LAMP ? 0 : i < HALL ? 1 : 2); // whose landing it is
// How many floors it is to the bottom of the one that she's on, from the landing or the flight that's called i.
export const floorsTo = (R, i, end) => Math.max(0, Math.ceil((R.y[i] - R.y[end]) / 3 - 0.01));

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export function path(R) {
  const base = {}; { let p = 0; for (let i = 0; i <= END; i++) { base[i] = p; p += WALK + (R.n[i] || 0); } p = 0; for (let i = -1; i >= LOW; i--) { p -= WALK + R.n[i]; base[i] = p; } }
  const lane = (i) => { const a = ACTS[R.act[clamp(i, LOW, END - 1)]]; return (a.G + a.X) / 2; }; const t = (z, i) => clamp(i % 2 === 0 ? (-z - D1) / RUN : (z + FAR) / RUN, 0, 1);
  // How high the floor is t of the way down flight i. soft: it's a slope. Otherwise she can feel the steps, and the bigger they are, the more of them.
  const down = (i, u, soft) => { const [a, d, n] = [R.y[i], R.y[i + 1] - R.y[i], R.n[i]]; if (soft) return a + d * u; const f = u * n; const k = Math.min(n - 1, Math.floor(f)); const s = (k + smooth((f - k - 0.5) / 0.5)) / n; const m = Math.min(1, 0.24 + Math.max(0, Math.abs(d) / n - 0.2) * 3.4); return a + d * (u * (1 - m) + s * m); };
  // Around the landing: from the end of the last flight to the start of the next one, seen from above.
  const round = (i, u, l0, l1) => { const e = i % 2 === 0 ? -D1 : -FAR; const s = i % 2 === 0 ? 1 : -1; const a = (u - 0.5) * Math.PI; const l = u < 0.5 ? l0 : l1; return { x: right(i) * l * Math.sin(a), z: e + s * 0.8 * Math.cos(a), yaw: i % 2 === 0 ? Math.PI / 2 - a : -Math.PI / 2 - a }; };
  return { base, lane, start: (i) => base[i], mid: (i) => base[i] + WALK / 2,
    along(x, z, i, on) { const l = lane(i); if (on) return base[i] + WALK + R.n[i] * t(z, i); return base[i] + WALK * (0.5 + 0.5 * clamp(right(i) * x / l, -1, 1)); },
    low: (z, i, on, soft) => (on ? down(i, t(z, i), soft) : R.y[i]),
    at(p, side = 0) {
      let i = LOW; while (i < END && p >= base[i + 1]) i += 1; const q = p - base[i]; if (q < WALK || i >= END) { const o = round(i, clamp(q / WALK, 0, 1), lane(i - 1) + side, lane(i) + side); return { ...o, y: R.y[i], i, on: false }; }
      const k = q - WALK; const s = i % 2 === 0; const n = R.n[i]; const d = R.y[i + 1] - R.y[i]; const j = Math.min(n - 1, Math.floor(k)); return { x: right(i) * (lane(i) + side), z: s ? -D1 - k / n * RUN : -FAR + k / n * RUN, y: R.y[i] + d / n * (d > 0 ? j + 1 : j), yaw: s ? 0 : Math.PI, i, on: true };
    } };
}
