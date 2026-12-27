// The way out in the fire drill (Agnes Khan's horror; docs/khan/HORROR18.md). Each of these is a piece for maze.js, in its own meters, and she comes in at 0, 0 going toward -z.
//
//   corridor(G, o)    o: { len, W, H, look, mouth, end, gap, man, way, dark, k, own(m, L, S, P) }     mouth: 'open' | 'pair' | 'wall'     end: 'open' | 'pair' | 'left' | 'right' | 't' | 'wall'
//                     dark: the lamps are out, and it's got the ones that come on instead (spares: [[side, z], …]). k: how light it is in there
//   flight(G, o)      stairs, always down       room(G, o)     a classroom or a canteen, and out on the other side       works(G, o)     tanks and pipes
//   field(G, o)       where everybody has to stand. It's got one wall, and it's the one with the door in it
import { mat4 } from '../gl.js';
import { mesh, textures, dormDoor } from '../places.js';
import { make, bake, shine, AIR, wall, across, flat, frame, grid, lampsOf, materials, hazy, once, strip, caged, pipe, tray, thing, put, shadow, mat, from, EVEN } from '../stands.js';
import { at as spot } from '../models.js';
import { block as solid, turned, tubeOf } from '../shape.js';
import { tubeLight, battenAt, roundLight, deskAt, seatAt, teacherAt, slateAt, speakerAt, lockerAt, extinguisherAt, clockAt, handrail, nosing } from '../fittings.js';
import { sashAt } from '../lessons.js';
import { level } from '../light.js';
import { ease } from '../view.js';
import { signs, pair, gong, plane, paints, listPic, dicer, spare, PW, PH, GX, GZ } from './drill_kit.js';
import { hose } from '../gear.js';

const PI = Math.PI; export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); export const box = (x0, x1, z0, z1) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.abs(x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, ry: 0 });
// What each part of the way looks like: [walls, floor, ceiling, half as wide as it is, how high it is, the lamps]
export const LOOK = { dorm: ['dk-dorm', 'lino', 'plaster', 1.5, 2.6, 'round'], school: ['dk-school', 'lino', 'plaster', 1.6, 2.8, 'tube'], paint: ['dk-paint', 'vinyl', 'concrete', 1.6, 2.7, 'strip'], tile: ['dk-tile', 'vinyl', 'plaster', 1.6, 2.6, 'tube'], raw: ['raw', 'screed', 'concrete', 1.6, 2.6, 'cage'], low: ['dk-low', 'screed', 'concrete', 2.3, 2.42, 'strip'],
  sect: ['dk-paint', 'vinyl', 'plaster', 1.05, 2.5, 'tube'] };

// ───────────────────────── doors, lamps, and the ends of a piece ─────────────────────────
const lined = (m, x, y, z0 = -0.09, z1 = 0.012) => { for (const s of [-1, 1]) m.box('enamel', x + s * (PW / 2 + 0.02), y + PH / 2, (z0 + z1) / 2, 0.04, PH, z1 - z0, { sh: 0.55, foot: 0.8 }); m.box('enamel', x, y + PH + 0.02, (z0 + z1) / 2, PW + 0.08, 0.04, z1 - z0, { sh: 0.55, faces: 'nsb' }); m.box('iron', x, y + 0.004, (z0 + z1) / 2, PW, 0.008, z1 - z0, { sh: 2.2, faces: 't' }); };
const posts = (x0, x1, x, z) => [box(x0, x - PW / 2 - 0.02, z - 0.05, z + 0.05), box(x + PW / 2 + 0.02, x1, z - 0.05, z + 0.05)];
export const DOOR = () => ({ k: 0, open: false, shy: true, secs: 0.95 });
export function way1(G, m, S, x0, x1, H, skin) { across(m, -0.06, x0, x1, H, -1, { skin, holes: [[-PW / 2, PW / 2, 0, PH]] }); frame(m, 0, 0, -0.06, PI, { w: PW, h: PH }); lined(m, 0, 0); S.ports.in = { x: 0, z: 0, ry: PI, w: PW, h: PH }; S.doors.push([S.ports.in, { x: 0, z: 0, ry: 0 }]); S.walls.push(...posts(x0, x1, 0, -0.03)); }
export function way2(G, m, S, N, x0, x1, H, skin, { x = 0, y = 0 } = {}) { across(m, N, x0, x1, H, 1, { skin, y, holes: [[x - PW / 2, x + PW / 2, 0, PH]] }); frame(m, x, y, N, 0, { w: PW, h: PH }); S.ports.out = { x, y, z: N, ry: 0, w: PW, h: PH, door: DOOR() }; S.doors.push([S.ports.out, { x, y, z: N, ry: 0 }]); S.walls.push(...posts(x0, x1, x, N - 0.03)); }
export const fresh = () => ({ items: [], walls: [], ports: {}, lights: [], people: [], doors: [], signs: [], env: { ...AIR }, sound: 'tile' });
export const LAMP = {
  tube(m, L, x, y, z, on, W, i, q = 1) { battenAt(m, spot(x, y, z)); tubeLight(m, spot(x, y - 0.075, z), on); if (on) L.push({ x, y: y - 0.12, z, i: 1.2 * q, k: 0.2, long: 1.2 }); },
  round(m, L, x, y, z, on, W, i, q = 1) { roundLight(m, (a, b, c) => [x + a, y - c, z + b]); if (on) L.push({ x, y: y - 0.14, z, i: 1.45 * q, k: 0.24 }); },
  strip(m, L, x, y, z, on, W, i, q = 1) { strip(m, L, x, y, z, { on, i: 1.4 * q, k: 0.22 }); },
  cage(m, L, x, y, z, on, W, i) { const s = i % 2 ? 1 : -1; caged(m, L, x + s * W, y - 0.5, z, -s * PI / 2, { on, i: 1.9, k: 0.2 }); },
};
// tone: how light the doors are. They're the same doors everywhere, so they can't have the light of a place on them.
export function done(G, S, m, L, dim = null, tone = 1) {
  same(m, S, L); bake(m, L); S.items.push(G.mesh(m)); if (dim) S.items.push(G.mesh(dim, { decal: true })); for (const [p, at] of S.doors) S.items.push(pair(G, p, at, [tone, tone, tone])); S.lights.push(...hazy(L, 16)); return S;
}
// What there is along the top of a wall and along the bottom of it, and on the ceiling. Nobody'd miss it, and it's what makes it a building.
const trim = (m, W, H, z0, z1, { skirt = 'wood', pipes = true } = {}) => {
  const l = z0 - z1; if (level() < 1 || l < 1) return; const fine = level() > 1; for (const s of [-1, 1]) for (let i = 0, n = Math.ceil(l / 2.4); i < n; i++) m.box(skirt, s * (W - 0.009), 0.05, z0 - (i + 0.5) * l / n, 0.018, 0.1, l / n - 0.004, { sh: 0.75, faces: 'ewt' });
  if (pipes) { const x = W - 0.045; for (let i = 0, n = Math.ceil(l / 3); i < n; i++) m.box('enamel', x, H - 0.13, z0 - (i + 0.5) * l / n, 0.05, 0.036, l / n - 0.006, { sh: 0.8, faces: 'nsewb' }); if (fine) for (let z = z0 - 0.7; z > z1 + 0.3; z -= 1.5) m.box('iron', x, H - 0.13, z, 0.058, 0.046, 0.022, { sh: 1.9, faces: 'nsewb' }); }
  // Something that smells smoke, every six meters. There's a small lamp on it that's never been on.
  for (let z = z0 - 1.9; z > z1 + 0.8; z -= 5.7) { const P = (a, b, c) => [-0.55 + a, H - b, z + c]; turned(m, 'white', P, [[0, 0.055], [0.012, 0.056], [0.02, 0.05], [0.036, 0.034], [0.04, 0.02], [0.041, 0.001]], { seg: fine ? 14 : 8, sh: 0.8 }); if (fine) turned(m, 'dark', P, [[0.021, 0.0495], [0.03, 0.041]], { seg: 14, sh: 3 }); }
};
// The lamps with a battery in them. l: [[which side, z], …]. How light it gets under them is painted on, and the lamps themselves are there for the shadows.
export const spares = (G, S, L, l, W, { y = 2.12, on = true, k = 1 } = {}) => { S.spares = l.map(([s, z]) => { const q = spare(G, { x: s * W, y, z, ry: -s * PI / 2 }); q.set(on ? k : 0); S.items.push(...q.items); if (level() > 0) S.lights.push(...q.lamps.slice(0, 1).map((l1) => ({ ...l1, x: s * (W - 0.2), y: y + 0.08, z, dir: undefined, i: on ? 0.9 * k : 0, k: 0.32, on: 0, r: 0.09, far: 14 }))); if (on) L.push({ x: s * (W - 0.3), y: y + 0.1, z, i: 1.35 * k, k: 0.3, ghost: true }); return q; }); };
export const put2 = (G, S, s) => { if (s.man == null) return null; const q = signs(G)(s); S.items.push(...q.items); S.lights.push(...q.lamps); S.signs.push(q); return q; };
export const OVER = PH + 0.2; // how high up they are over a door
export const side = (x, z0, z1) => box(x - 0.1, x + 0.1, z0, z1);

// Two pieces that aren't shut off from each other by a door. Each of them's got its light painted on by its own lamps, so where they meet it'd be light on one side and dark on the other. Right at the joint both of them
// get the light that there'd be halfway between two lamps in a corridor, and it's gone over into their own by EVENS meters further in. So it doesn't matter what's put next to what. o: how light that is (joint).
const EVENS = 1.9; export const joint = (S, dark, k) => { S.joint = dark ? { i: 0.5, k: 0.3, up: 0.45 } : { i: 1.05 * k, k: 0.2, up: 0.14 }; return S; };
const same = (m, S, L) => {
  if (!S.joint) return; const J = Object.values(S.ports).filter((p) => !p.door && !p.blind && !S.doors.some(([q]) => q === p)).map((p) => { const [a, b] = [Math.sin(p.ry), Math.cos(p.ry)]; return { p, a, b, L: Object.assign([-2.3, 2.3].map((d) => ({ x: p.x + a * d, y: (p.y || 0) + p.h - S.joint.up, z: p.z + b * d, i: S.joint.i, k: S.joint.k })), { amb: L.amb }) }; });
  for (const [mat, l] of m.parts) { if (textures(mat).mode) continue; for (let i = 0; i < l.length; i += 9) { const [x, y, z] = [l[i], l[i + 1], l[i + 2]]; let [q, far] = [null, EVENS]; for (const j of J) { const [u, v] = [x - j.p.x, z - j.p.z]; const d = Math.hypot(u * j.a + v * j.b, Math.max(0, Math.abs(u * j.b - v * j.a) - j.p.w / 2)); if (d < far) [q, far] = [j, d]; } if (!q) continue;
    const n = Math.hypot(l[i + 3], l[i + 4], l[i + 5]) || 1; const at = [x, y, z, l[i + 3] / n, l[i + 4] / n, l[i + 5] / n]; const own = shine(L, ...at); const w = ease(far / EVENS); l[i + 8] *= w + (1 - w) * shine(q.L, ...at) / own; } }
};
// A piece that isn't shut off from the next one by a door. gl.js works out how much lighter a painted wall gets from a lamp in the place next to it by how light it already is, and it only knows about the six lamps that are
// the nearest: with a sign over each of the ways that's all of them, and the walls of the next place come out white. So these lamps only shine on what isn't painted, and what they do to the walls next door is painted on (ghost).
// With all of them left out like that, it'd take the walls in here for nearly black, and when a door's open and there's a lamp behind it, they'd come out white after all. So there's one next to each door that hardly shines (i), and only says how light it is there (key.i).
export const loose = (S) => { for (const l of S.lights) l.on ||= 1e-4; for (const [p] of S.doors) S.lights.push({ x: p.x + Math.sin(p.ry) * 1.6, y: (p.y || 0) + 2.3, z: p.z + Math.cos(p.ry) * 1.6, i: 0.02, k: 0.03, key: { i: S.dark ? 0.2 : 0.8 }, far: 30, pri: 5, cast: false, bounce: 0, glow: 0, air: 0, low: false }); return S; };
export function corridor(G, o = {}) {
  materials(); const [skin, floor, ceil, W0, H0, kind] = LOOK[o.look || 'school']; const { len = 14, mouth = 'open', end = 'open', gap = 4.6, seed = 1, dead = 0.1, dark = false, k = 1, W = W0, H = H0, tone = dark ? 0.42 : 1 } = o; const r = dicer(seed * 977 + 5); const N = -len; const m = make(); const dim = make(); const L = lampsOf(dark ? 0.018 : 0.045); const S = joint(fresh(), dark, k);
  const turn = ['left', 'right', 't'].includes(end); const near = turn ? N + 2 * W : N; const open = { '-1': end === 'left' || end === 't', 1: end === 'right' || end === 't' };
  // One lamp in the middle of the corner, and the rest of them on the way there. Where it goes on, the next one's counted too, so it's as light on both sides of the joint.
  const to = turn ? -near : len; const n = Math.max(1, Math.round(to / gap)); const d = to / n; for (let i = 0; i < n; i++) LAMP[kind](m, L, 0, H, -(i + 0.5) * d, !dark && (i === 0 || i === n - 1 || r() > dead), W, i, 0.82 * k); const G1 = { i: dark ? 0 : 0.8 * k, k: 0.24, y: H - 0.14, ghost: true };
  if (turn) { LAMP[kind === 'cage' ? 'strip' : kind](m, L, 0, H, N + W, !dark, W, 0, 0.55 * k); for (const s of [-1, 1]) if (open[s]) L.push({ ...G1, x: s * (W + d / 2), z: N + W }); } else if (end === 'open') L.push({ ...G1, x: 0, z: N - d / 2 }); if (mouth === 'open') L.push({ ...G1, x: 0, z: d / 2 });
  if (dark) spares(G, S, L, o.spares || Array.from({ length: Math.max(1, Math.round(to / 8)) }, (_, i, l) => [(i + seed) % 2 ? 1 : -1, -Math.min(to - 1.1, 2.2 + i * 8)]), W, { k: 0.85 * k, y: Math.min(2.12, H - 0.42) });
  const holes = { '-1': o.holes?.[-1] || [], 1: o.holes?.[1] || [] }; for (const s of [-1, 1]) { const e = open[s] ? -near : len; wall(m, (u, h) => [s * W, h, -u], [0, e], H, [-s, 0, 0], { skin, holes: holes[s] }); S.walls.push(side(s * (W + 0.1), 0.05, -e)); }
  { const [v0, v1] = [mouth === 'open' ? 0 : -9, turn ? to : end === 'open' ? len : len + 9]; flat(m, floor, -W, W, 0, N, 0, 1, { sh: (u, v) => 1 - 0.28 * Math.exp(-(W - Math.abs(u)) / 0.14) * ease(Math.min(v - v0, v1 - v) / EVENS) }); } flat(m, ceil, -W, W, 0, N, H, -1, { sh: 0.82 }); trim(m, W, H, -0.05, near, { skirt: kind === 'cage' || o.look === 'low' ? 'concrete' : 'wood', pipes: kind !== 'cage' && o.look !== 'low' });
  if (mouth === 'pair') { way1(G, m, S, -W, W, H, skin); mat(m, 0, -0.66, { w: 1.6 }); } else { S.ports.in = { x: 0, z: 0, ry: PI, w: 2 * W, h: H }; if (mouth === 'wall') { S.ports.in.blind = true; across(m, -0.02, -W, W, H, -1, { skin }); S.walls.push(box(-W, W, 0, 0.2)); } }
  if (end === 'pair') { way2(G, m, S, N, -W, W, H, skin); } else if (turn) { across(m, N, -W, W, H, 1, { skin }); S.walls.push(box(-W - 0.1, W + 0.1, N - 0.2, N)); for (const s of [-1, 1]) if (open[s]) S.ports[s < 0 ? 'left' : 'right'] = { x: s * W, z: N + W, ry: -s * PI / 2, w: 2 * W, h: H }; } else if (end === 'wall') { across(m, N, -W, W, H, 1, { skin }); S.walls.push(box(-W - 0.1, W + 0.1, N - 0.2, N)); } else S.ports.out = { x: 0, z: N, ry: 0, w: 2 * W, h: H };
  if (kind === 'cage' || o.look === 'low') { tray(m, -W + 0.4, -0.3, near + 0.3, { y: H - 0.26, H, r, n: 4 }); pipe(m, W - 0.2, -0.28, near + 0.25, 0.07, { y: H - 0.28, H, mat: r() < 0.5 ? 'cloth' : 'iron', sh: 1.5 }); pipe(m, W - 0.4, -0.45, near + 0.4, 0.04, { y: H - 0.24, H, sh: 1.8, bands: 4 }); }
  o.own?.(m, L, S, { W, H, N, near, r, dim }); done(G, S, m, L, dim, tone);
  // There's only a sign where she has to choose, and at the start, so that she knows who he is. way: which side it sends her to, on the wall that she's walking toward.
  if (o.man != null) put2(G, S, { z: N, man: o.man, dim: dark ? 1.25 : 1, tone, ...(end === 't' ? { y: 1.75, big: 1.7, to: o.way === 'left' ? 'l' : 'r' } : { y: Math.min(OVER, H - 0.16) }) });
  S.dark = dark; S.len = len; return mouth === 'open' || turn || end === 'open' ? loose(S) : S;
}

// ───────────────────────── the parts of the school ─────────────────────────
// Everybody else's doors. Her own's the one that's next to her when it starts.
export const dormHall = (G, o) => corridor(G, { look: 'dorm', len: 20, mouth: 'wall', end: 'pair', gap: 4.4, ...o, own(m, L, S, { W, H, N }) { for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = -1.7 - i * 3.05; if (z < N + 1) continue; dormDoor(m, s * W, z, -s * PI / 2); } gong(m, spot(-W, 2.2, -3.2, PI / 2), H - 2.2); speakerAt(m, spot(W, 2.28, -3.2, -PI / 2)); extinguisherAt(m, spot(-W, 0, N + 1.6, PI / 2)); hose(m, spot(-W, 0, -9.35, PI / 2)); S.walls.push(box(-W, -W + 0.2, -8.95, -9.75)); } });
// Windows with nothing behind them on one side, and lockers on the other.
export const schoolHall = (G, o) => { const { len, flip = 1 } = o; const W = 1.6; const wins = []; for (let u = 2.6; u < len - 5; u += 3.9) wins.push(u); return corridor(G, { look: 'school', ...o, holes: { [flip]: wins.map((u) => [u - 1.05, u + 1.05, 0.98, 2.3]) }, own(m, L, S, { H, near, dim }) {
  for (const u of wins) { const X = flip * (W + 0.045); sashAt(m, 'wood', spot(X, 0.98, -u, -flip * PI / 2), 2.1, 1.32, { cols: 3, rows: 2 }); const q = flip * (W + 0.1); const [a, b] = flip > 0 ? [-u - 1.2, -u + 1.2] : [-u + 1.2, -u - 1.2]; m.quad('black', [q, 0.9, a], [q, 0.9, b], [q, 2.4, b], [q, 2.4, a]); }
  const x = -flip * (W - 0.25); const ry = flip * PI / 2; const rows = Math.floor((-near - 3) / 0.47); for (let i = 0; i < rows; i++) if (i % 9 < 7) lockerAt(m, spot(x, 0, -1.6 - i * 0.47, ry), { kind: i % 3 }); S.walls.push(box(-flip * W, -flip * (W - 0.5), -1.36, -1.36 - rows * 0.47)); shadow(dim, -flip * (W - 0.55), -1.36 - rows * 0.235, 0.5, rows * 0.47);
  gong(m, spot(-flip * W, 2.25, -1.0, ry), H - 2.25); speakerAt(m, spot(-flip * W, 2.35, near + 0.9, ry));
} }); };
export const plainHall = (G, o) => corridor(G, { ...o, own(m, L, S, { W, H, N, near, r, dim }) {
  const long = -near; const bag = ['cartons', 'bins', 'hose', 'crates', 'folded']; for (let u = 4 + r() * 2; u < long - 2.4 && bag.length; u += 4.6 + r() * 3) { const s = r() < 0.5 ? -1 : 1; const n = bag.splice(r() * bag.length | 0, 1)[0]; const [w, dp] = { cartons: [0.55, 0.88], bins: [0.98, 0.42], hose: [0.4, 0.14], crates: [0.6, 0.46], folded: [0.26, 0.5] }[n]; const x = s * (W - (n === 'cartons' ? 0.46 : n === 'crates' ? 0.24 : 0.01)); S.items.push(put(thing(G, n), L, x, -u, -s * PI / 2, { h: 0.6 })); S.walls.push(box(s * W, s * (W - dp), -u - w, -u + w)); if (n !== 'hose') shadow(dim, s * (W - dp / 2), -u, dp + 0.4, 2 * w + 0.4); }
} });

// Down. n: how many flights there are, with a bit of floor in between.
export function flight(G, { n = 1, look = 'school', seed = 1, bell = false } = {}) {
  materials(); const [skin, , ceil, , , kind] = LOOK[look]; const [W, H, STEPS, RISE, RUN, F] = [1.45, 2.75, 12, 0.163, 0.285, 1.9]; const FL = STEPS * RUN; const len = F + n * (FL + F); const N = -len; const m = make(); const L = lampsOf(0.055); const S = fresh(); const bottom = -n * STEPS * RISE;
  const g = (z) => { let u = -z - F; let y = 0; for (let i = 0; i < n; i++) { y -= STEPS * RISE * clamp(u / FL, 0, 1); u -= FL + F; } return y; }; const us = []; for (let i = 0; i < n; i++) us.push(F + i * (FL + F), F + i * (FL + F) + FL);
  for (let i = 0; i <= n; i++) { const z = -(i * (FL + F) + F / 2); LAMP[kind === 'cage' ? 'strip' : kind](m, L, 0, g(z) + H, z, true, W, i); L.push({ x: 0, y: g(z) + 0.5, z: z - 0.4, i: 0.25, k: 0.4, ghost: true }); }
  for (const s of [-1, 1]) { const P = (u, h) => [s * W, g(-u) + h, -u]; wall(m, P, [0, len], H, [-s, 0, 0], { skin, g }); grid(m, 'concrete', P, [0, len], [-0.22, 0], [-s, 0, 0], { us, sh: 0.6 }); S.walls.push(side(s * (W + 0.1), 0.05, N)); for (let i = 0; i < n; i++) { const [a, b] = [us[i * 2], us[i * 2 + 1]]; const y0 = g(-a); handrail(m, [s * W, y0 + 0.9, -a + 0.25], [s * W, y0 + 0.9 - STEPS * RISE, -b - 0.05]); } }
  grid(m, ceil, (u, v) => [v, g(-u) + H, -u], [0, len], [-W, W], [0, -1, 0], { us, sh: 0.8 }); const tread = look === 'school' || look === 'dorm' ? 'lino' : 'concrete';
  for (let i = 0; i <= n; i++) { const a = i ? us[i * 2 - 1] : 0; const y = g(-a - 0.01); grid(m, tread, (u, v) => [v, y, -u], [a, a + F], [-W, W], [0, 1, 0], { sh: 0.95 }); if (i === n) break; const u0 = us[i * 2]; for (let j = 0; j < STEPS; j++) { const [z0, h] = [u0 + j * RUN, y - (j + 1) * RISE]; grid(m, tread, (u, v) => [v, h, -u], [z0, z0 + RUN], [-W, W], [0, 1, 0], { sh: 0.95 }); grid(m, 'concrete', (u, v) => [u, h + v, -z0], [-W, W], [0, RISE], [0, 0, -1], { sh: 0.6 }); nosing(m, spot(0, h + RISE, -z0, PI), 2 * W - 0.04); } }
  way1(G, m, S, -W, W, H, skin); way2(G, m, S, N, -W, W, H, skin, { y: bottom }); if (bell) gong(m, spot(-W, 2.2, -0.9, PI / 2), 0.55);
  S.ground = (x, z) => g(z); done(G, S, m, L); return S;
}

// A room that's got to be gone through. x: where the way out is.
export function room(G, { kind = 'class', x = 2, seed = 1, dark = false } = {}) {
  materials(); const [W, H, N] = [4.4, 3.0, -10.5]; const m = make(); const dim = make(); const L = lampsOf(dark ? 0.035 : 0.045); const tone = dark ? 0.42 : 1; const S = fresh(); const skin = kind === 'class' ? 'dk-school' : 'dk-tile'; const r = dicer(seed * 31 + 7); const s = Math.sign(x); const wins = [2.4, 5.4, 8.4];
  for (const q of [-1, 1]) { const holes = q === -s && kind === 'class' ? wins.map((u) => [u - 1.15, u + 1.15, 0.98, 2.5]) : []; wall(m, (u, h) => [q * W, h, -u], [0, -N], H, [-q, 0, 0], { skin, holes }); S.walls.push(side(q * (W + 0.1), 0.05, N)); }
  if (kind === 'class') for (const u of wins) { const X = -s * (W + 0.045); sashAt(m, 'wood', spot(X, 0.98, -u, s * PI / 2), 2.3, 1.52, { cols: 3, rows: 2 }); const q = -s * (W + 0.1); const [a, b] = s < 0 ? [-u - 1.3, -u + 1.3] : [-u + 1.3, -u - 1.3]; m.quad('black', [q, 0.9, a], [q, 0.9, b], [q, 2.6, b], [q, 2.6, a]); }
  flat(m, kind === 'class' ? 'lino' : 'vinyl', -W, W, 0, N, 0, 1, { sh: 0.95 }); flat(m, 'plaster', -W, W, 0, N, H, -1, { sh: 0.82 }); for (const [a, b, on] of [[-2, -2.8, true], [2, -2.8, r() < 0.6], [-2, -7.6, true], [2, -7.6, true]]) LAMP.tube(m, L, a, H, b, on && !dark, W, 0, 0.82); if (dark) spares(G, S, L, [[-1, -2.6], [1, -5.2], [-1, N + 1.6]], W, { k: 1.35 }); way1(G, m, S, -W, W, H, skin); way2(G, m, S, N, -W, W, H, skin, { x });
  const lay = (it, a, b, ry, hw, hd, o) => { S.items.push(put(it, L, a, b, ry, { h: 0.8, ...o })); if (hw) { S.walls.push(box(a - hw, a + hw, b - hd, b + hd)); shadow(dim, a, b, hw * 2.6, hd * 2.6); } };
  if (kind === 'class') {
    const desk = once(G, 'dk-desk', () => { const q = make(); deskAt(q, spot(0, 0, 0)); seatAt(q, spot(0, 0, 0.5)); return G.mesh(bake(q, EVEN())); }); const tidy = once(G, 'dk-desk3', () => { const q = make(); deskAt(q, spot(0, 0, 0)); seatAt(q, spot(0, 0, 0.3)); return G.mesh(bake(q, EVEN())); }); const bent = once(G, 'dk-desk2', () => { const q = make(); deskAt(q, spot(0, 0, 0)); seatAt(q, spot(0.16, 0, 0.72, 0.5)); return G.mesh(bake(q, EVEN())); });
    // They've all got up, and they haven't pushed their chairs back in.
    for (const c of [-3.1, -1.75, 1.75, 3.1]) for (let i = 0; i < 4; i++) { const z = -2.5 - i * 1.55; if (Math.abs(c - x) < 0.7 && i === 3) continue; lay(r() < 0.6 ? bent : desk, c, z, (r() - 0.5) * 0.08, 0.32, 0.55); const q = S.items[S.items.length - 1]; const neat = put(tidy, L, c, z, 0, { h: 0.8 }); neat.on = false; (S.desks ||= []).push([q, neat]); S.items.push(neat); } slateAt(m, spot(-s * 1.7, 1.62, N, 0), 3.0, 1.2); speakerAt(m, spot(-s * 3.6, 2.66, N)); clockAt(m, spot(-s * 0.1, 2.62, N), { h: 3, min: 10 });
  } else {
    // Long tables, with the chairs put up on some of them. When the lamps are out they've all been put up, and there's one that hasn't.
    const table = once(G, 'dk-table', () => { const q = make(); const P = spot(0, 0, 0); solid(q, 'white', P, 0.76, 0.03, 2.3, { b: 0.72, r: 0.008, sh: 1.1 }); solid(q, 'iron', P, 0.6, 0.03, 2.1, { b: 0.69, r: 0.004, sh: 1.2, skip: 't' }); for (const e of [-1, 1]) for (const f of [-1, 1]) tubeOf(q, 'iron', P, [[e * 0.31, 0.69, f * 0.98], [e * 0.34, 0.01, f * 1.05]], 0.016, { sh: 1.8, n: 8 }); return G.mesh(bake(q, EVEN())); }); const chair = once(G, 'dk-seat', () => { const q = make(); seatAt(q, spot(0, 0, 0), { kind: 1 }); return G.mesh(bake(q, EVEN())); });
    for (const c of [-2.9, 2.9]) for (let i = 0; i < 3; i++) { const z = -2.3 - i * 2.75; if (Math.abs(c - x) < 1 && i === 2) continue; lay(table, c, z, 0, 0.42, 1.18); for (let k = 0; k < 3; k++) for (const e of [-1, 1]) { const kept = dark && i === 1 && k === 1 && c * x < 0 && e === -Math.sign(c); const up = dark ? !kept : (i + (c > 0 ? 1 : 0)) % 2; if (up) S.items.push(put(chair, L, c + e * 0.19, z - 0.72 + k * 0.72, e * PI / 2, { y: 0.735 + 0.43, rx: PI, h: 1 })); else S.items.push(put(chair, L, c + e * (0.5 + r() * 0.12), z - 0.72 + k * 0.72, e * PI / 2 + (r() - 0.5) * 0.5, { h: 0.5 })); } if (!dark && !((i + (c > 0 ? 1 : 0)) % 2)) S.walls[S.walls.length - 1].hw = 0.75; }
    clockAt(m, spot(0, 2.62, N), { h: 3, min: 10 }); speakerAt(m, spot(-s * 2.4, 2.6, N)); extinguisherAt(m, spot(-s * W, 0, N + 0.8, s * PI / 2));
  }
  done(G, S, m, L, dim, tone); return S;
}

// Where the water and the heat for the building come from.
export function works(G, { x = -1.4, seed = 1, dark = false } = {}) {
  materials(); const [W, H, N] = [4.2, 3.9, -14]; const m = make(); const dim = make(); const L = lampsOf(dark ? 0.03 : 0.05); const on = !dark; const S = fresh(); const r = dicer(seed * 13 + 3); const skin = 'dk-paint';
  for (const q of [-1, 1]) { wall(m, (u, h) => [q * W, h, -u], [0, -N], H, [-q, 0, 0], { skin }); S.walls.push(side(q * (W + 0.1), 0.05, N)); } flat(m, 'screed', -W, W, 0, N, 0, 1, { sh: 0.95 }); flat(m, 'concrete', -W, W, 0, N, H, -1, { sh: 0.75 }); way1(G, m, S, -W, W, H, skin); way2(G, m, S, N, -W, W, H, skin, { x });
  strip(m, L, 0.2, H, -2.6, { on, i: 2.4, k: 0.14 }); strip(m, L, 0.2, H, -7.4, { on, i: 2.2, k: 0.14 }); for (const [q, z] of [[-1, -5], [1, -10.4]]) caged(m, L, q * W, 2.6, z, -q * PI / 2, { on, i: 1.5, k: 0.24 }); strip(m, L, x, H, -12, { on, i: 2.0, k: 0.16 }); if (dark) spares(G, S, L, [[1, -3.4], [-1, -7.4], [1, -11.4]], W, { k: 1.9, y: 2.3 });
  const tank = once(G, 'dk-tank', () => { const q = make(); const P = spot(0, 0, 0); const h = 2.7; turned(q, 'enamel', P, [[0.1, 0.001], [0.1, 0.72], [0.16, 0.8], [h - 0.18, 0.8], [h - 0.06, 0.72], [h, 0.4], [h + 0.02, 0.001]], { sh: 1.0, seg: 26 }); for (const y of [0.34, 1.25, 2.2]) turned(q, 'iron', P, [[y, 0.803], [y + 0.004, 0.815], [y + 0.05, 0.815], [y + 0.054, 0.803]], { sh: 1.5, seg: 26 }); for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + 0.6; solid(q, 'iron', spot(Math.cos(a) * 0.62, 0.06, Math.sin(a) * 0.62, -a), 0.14, 0.13, 0.12, { r: 0.01, sh: 1.2 }); } turned(q, 'iron', (a, b, c) => P(a, h + b, c), [[0, 0.16], [0.03, 0.16], [0.032, 0.09], [H - h, 0.09]], { sh: 1.5, seg: 14 }); return G.mesh(bake(q, EVEN())); });
  for (const z of [-2.6, -4.7, -6.8, -8.9]) { for (const q of z === -2.6 ? [-1] : [-1, 1]) { S.items.push(put(tank, L, q * 3.1, z, q, { h: 1.3 })); S.walls.push({ x: q * 3.1, z, hw: 0.76, hd: 0.42, ry: 0 }, { x: q * 3.1, z, hw: 0.42, hd: 0.76, ry: 0 }); shadow(dim, q * 3.1, z, 2.2, 2.2); } }
  for (const [px, q, y] of [[-1.7, 0.11, 0.5], [-1.4, 0.06, 0.42], [1.5, 0.12, 0.48], [1.85, 0.07, 0.36]]) pipe(m, px, -0.4, N + 0.5, q, { y: H - y, H, mat: q > 0.1 ? 'cloth' : 'iron', sh: 1.5, bands: 3 }); S.items.push(put(thing(G, 'pump'), L, 3.3, -2.3, 0, { h: 0.5 }), put(thing(G, 'pump'), L, -3.3, -11.6, 0, { h: 0.5 })); S.walls.push(box(2.95, W, -1.7, -2.9), box(-W, -2.95, -11.0, -12.2));
  done(G, S, m, L, dim, dark ? 0.42 : 1); const hum = from('hum', 3, -6, 0.7); S.step = (E) => hum.set(E); S.leave = () => hum.stop(); S.gone = () => hum.stop(0.1); return S;
}

// ───────────────────────── the assembly point ─────────────────────────
// Everybody's got 90 cm by 1.1 m. There are five of them next to each other and eight of them deep in a class, and a tile's got four classes in it, one lamp, and one of the columns that hold the roof up.
// There's always the same number of tiles around her, and they go with her, three at a time, so it doesn't matter how far she walks. The ones that are a long way off have got less in them (far).
// She comes in on a landing, TOP meters over the ground, and there are stairs down from it.
const [TX, TZ, UP] = [12.6, 22, 14]; const BACK = 3; const MX = 9; const MZ = 8; const [TOP, LAND, NS, SR, SW] = [4.2, 2.2, 24, 0.28, 0.82]; const FOOT = -LAND - NS * SR;
export function field(G, { num = 27, side: sd = 1, col = 2, row = 4, lost = false } = {}) {
  materials(); paints(num); const S = fresh(); const L = lampsOf(0.012); for (let i = -2; i <= 2; i++) for (let j = -1; j <= 2; j++) L.push({ x: i * TX, y: 12.3, z: -11 - j * TZ, i: 7.5, k: 0.03, ghost: true });
  const cx = (s, c) => s * (0.9 + GX * (c + 0.5)); const rz = (k, q) => -(1.1 + 11 * k + GZ * (q + 0.5)); const mine = { x: cx(sd, col), z: rz(3, row) };
  // When it's too late all of the places have been filled in, and hers hasn't.
  const tile = (own, far = false) => {
    const m = make(); const P = (u, v) => [u, 0, -v]; const UPW = [0, 1, 0]; const cells = []; for (const s of [-1, 1]) for (const k of [0, 1]) { const x0 = s > 0 ? 0.9 : -5.4; const v0 = 1.1 + 11 * k; cells.push([x0, x0 + 4.5, v0, v0 + 8.8]); } const step = far ? 4.6 : 1.6;
    plane(m, 'dk-dirt', P, [-TX / 2, TX / 2], [0, TZ], UPW, { step, holes: cells });
    for (const [x0, x1, v0, v1] of cells) { const h = own && Math.sign(x0) === sd && v0 > 11 ? [[x0 + GX * (sd > 0 ? col : 4 - col), x0 + GX * ((sd > 0 ? col : 4 - col) + 1), v0 + GZ * row, v0 + GZ * (row + 1)]] : []; const uv = (u, v) => [(u - x0) / GX, (v - v0) / GZ]; plane(m, lost ? 'dk-mine' : 'dk-feet', P, [x0, x1], [v0, v1], UPW, { step, uv, holes: h }); for (const [a, b, c, d] of h) plane(m, lost ? 'dk-feet' : 'dk-mine', P, [a, b], [c, d], UPW, { uv }); }
    // There's a line around each class.
    const q = (x0, x1, v0, v1, sh = 0.85, y = 0.004) => m.quad('dk-chalk', [x0, y, -v0], [x1, y, -v0], [x1, y, -v1], [x0, y, -v1], { sh });
    for (const [x0, x1, v0, v1] of cells) { for (const [a, b] of [[v0 - 0.12, v0 - 0.05], [v1 + 0.05, v1 + 0.12]]) for (let i = 0; i < 3; i++) q(x0 - 0.12 + i * 1.58, x0 - 0.12 + (i + 1) * 1.58, a, b); for (const [a, b] of [[x0 - 0.12, x0 - 0.05], [x1 + 0.05, x1 + 0.12]]) for (let i = 0; i < 4; i++) q(a, b, v0 - 0.05 + i * 2.225, v0 - 0.05 + (i + 1) * 2.225); }
    // The roof: ribbed steel, and beams under it.
    plane(m, 'rib', (u, v) => [v, UP, -u], [0, TZ], [-TX / 2, TX / 2], [0, -1, 0], { step: far ? 5.5 : 3.2, sh: 0.55 }); for (const z of [0, -11]) { for (const [y, h] of [[UP - 0.12, 0.2], [UP - 1.0, 0.16]]) m.box('iron', 0, y, z, TX, h, 0.18, { sh: 1.7, faces: far ? 'sb' : 'nsb' }); if (!far) for (let i = 0; i < 6; i++) { const x = -TX / 2 + (i + 0.5) * TX / 6; m.box('iron', x, UP - 0.56, z, 0.07, 1.25, 0.07, { sh: 1.6, faces: 'nsew', rz: i % 2 ? 0.92 : -0.92 }); } } if (!far) for (const x of [-TX / 4, TX / 4]) m.box('iron', x, UP - 0.06, -TZ / 2, 0.1, 0.12, TZ, { sh: 1.4, faces: 'ewb' });
    // A lamp, and a column.
    if (far) m.box('iron', 0, 12.6, -11, 0.5, 0.5, 0.5, { sh: 1.4, faces: 'sew' }); else turned(m, 'iron', spot(0, 12.35, -11), [[0, 0.44], [0.02, 0.45], [0.3, 0.2], [0.42, 0.12], [1.6, 0.1]], { seg: 14, sh: 1.6 }); m.quad('glow', [-0.36, 12.34, -10.64], [-0.36, 12.34, -11.36], [0.36, 12.34, -11.36], [0.36, 12.34, -10.64], { sh: 1 });
    const c = spot(TX / 2, UP / 2 - 0.5, 0); if (far) m.box('iron', TX / 2, UP / 2 - 0.5, 0, 0.32, UP - 1, 0.32, { sh: 1.4, faces: 'sew' }); else { solid(m, 'iron', c, 0.32, UP - 1, 0.02, { c: 0.15, r: 0.004, sh: 1.5, along: 'y' }); solid(m, 'iron', c, 0.32, UP - 1, 0.02, { c: -0.15, r: 0.004, sh: 1.5, along: 'y' }); solid(m, 'iron', c, 0.02, UP - 1, 0.29, { r: 0.002, sh: 1.1, along: 'y' }); solid(m, 'concrete', spot(TX / 2, 0.11, 0), 0.62, 0.22, 0.62, { r: 0.02, sh: 1.2, skip: 'b' }); } return G.mesh(bake(m, L));
  };
  const near1 = tile(false); const far = tile(false, true); const own = tile(true); own.m = mat4.at(0, 0, -TZ); S.items.push(own);
  const shell = (door) => { const m = make(); plane(m, 'concrete', (u, v) => [u, v, 0], [-TX / 2, TX / 2], [0, UP], [0, 0, -1], { step: 1.8, sh: (u, v) => 0.9 - 0.3 * Math.exp(-v / 0.3), holes: door ? [[-PW / 2, PW / 2, TOP, TOP + PH]] : [] }); m.box('dark', -TX / 2, UP / 2, -0.004, 0.03, UP, 0.01, { sh: 2, faces: 'nsew' }); m.box('dark', 0, 3.6, -0.004, TX, 0.03, 0.01, { sh: 2, faces: 'nstb' }); if (door) { frame(m, 0, TOP, 0, PI, { w: PW, h: PH }); lined(m, 0, TOP, -0.01, 0.06); } return G.mesh(bake(m, L)); };
  const [gate, blind] = [shell(true), shell(false)]; S.items.push(gate); const walls = Array.from({ length: 2 * MX + 1 }, () => ({ ...blind })); S.items.push(...walls);
  const all = []; for (let i = -MX; i <= MX; i++) for (let j = -MZ; j <= MZ; j++) { const [a, b] = [{ ...near1 }, { ...far }]; all.push([a, b, i, j]); S.items.push(a, b); }
  // The landing and the stairs are concrete all the way down, with a steel rail on both sides.
  { const m = make(); const LW = 1.6; const c = 'concrete'; plane(m, 'screed', (u, v) => [u, TOP, -v], [-LW, LW], [0, LAND], [0, 1, 0], { step: 0.8 }); for (const s of [-1, 1]) plane(m, c, (u, v) => [s * LW, v, -u], [0, LAND], [0, TOP], [s, 0, 0], { step: 1 }); plane(m, c, (u, v) => [u, v, -LAND], [-LW, LW], [0, TOP], [0, 0, -1], { step: 0.8, sh: 0.9, holes: [[-SW, SW, 0, TOP]] });
    for (let i = 0; i < NS; i++) { const [z0, z1, y] = [LAND + i * SR, LAND + (i + 1) * SR, TOP - (i + 1) * TOP / NS]; plane(m, 'screed', (u, v) => [u, y, -v], [-SW, SW], [z0, z1], [0, 1, 0], { step: 0.8, sh: 1.05 }); plane(m, c, (u, v) => [u, v, -z0], [-SW, SW], [y, y + TOP / NS], [0, 0, -1], { step: 0.8, sh: 0.6 }); nosing(m, spot(0, y + TOP / NS, -z0, PI), 2 * SW - 0.02); if (y > 0.01) for (const s of [-1, 1]) plane(m, c, (u, v) => [s * SW, v, -u], [z0, z1], [0, y], [s, 0, 0], { step: 1.2, sh: 0.95 }); }
    const rail = (pts) => { for (const h of [0.92, 0.5]) tubeOf(m, 'iron', spot(0, 0, 0), pts.map(([x, y, z]) => [x, y + h, z]), h > 0.8 ? 0.022 : 0.014, { sh: 2.6, n: 8 }); }; const post = (x, y, z) => { m.tube('iron', x, y + 0.46, z, 0.018, 0.92, { seg: 8, sh: 2.4 }); };
    for (const s of [-1, 1]) { const a = s * (LW - 0.06); const b = s * (SW - 0.05); const e = -LAND + 0.06; rail([[a, TOP, -0.05], [a, TOP, e], [b, TOP, e], ...Array.from({ length: 7 }, (_, i) => [b, TOP * (1 - i / 6), -LAND - i / 6 * NS * SR])]); for (const [x, z] of [[a, -0.12], [a, -1.1], [a, e], [b, e]]) post(x, TOP, z); for (let i = 1; i < 7; i++) post(b, TOP * (1 - i / 6) + 0.02, -LAND - i / 6 * NS * SR); }
    S.items.push(G.mesh(bake(m, L))); }
  // A line from the stairs to where she has to stand, and her number.
  { const m = make(); const q = (x0, x1, z0, z1) => plane(m, 'dk-chalk', (u, v) => [u, 0.006, -v], [x0, x1], [-z0, -z1], [0, 1, 0], { step: 1.5 }); const e = mine.z + GZ / 2 - 0.06; q(-0.06, 0.06, FOOT - 0.1, e - 0.12); q(sd > 0 ? 0.06 : mine.x - 0.06, sd > 0 ? mine.x + 0.06 : -0.06, e, e - 0.12); m.quad('dk-num', [mine.x - 0.33, 0.006, mine.z - 0.21], [mine.x + 0.33, 0.006, mine.z - 0.21], [mine.x + 0.33, 0.006, mine.z - 0.53], [mine.x - 0.33, 0.006, mine.z - 0.53], { uv: [0, 0, 1, 1] }); S.items.push(G.mesh(bake(m, L))); }
  // There's a stand next to it, with the list on it. Everybody's got a check mark, and she's got one word.
  if (lost) { const m = make(); const [x, z] = [mine.x + 0.62, mine.z - 0.5]; const P1 = spot(x, 0, z, -0.5); turned(m, 'iron', P1, [[0, 0.17], [0.012, 0.165], [0.02, 0.03], [0.03, 0.014], [1.02, 0.014]], { sh: 1.8, seg: 16 }); const T = spot(x, 1.07, z, -0.5, -0.62); solid(m, 'iron', T, 0.34, 0.46, 0.008, { r: 0.003, sh: 1.6 }); solid(m, 'iron', T, 0.34, 0.02, 0.05, { b: -0.23, c: 0.022, r: 0.003, sh: 2 }); m.quad(listPic(num), T(-0.15, -0.21, 0.0062), T(0.15, -0.21, 0.0062), T(0.15, 0.21, 0.0062), T(-0.15, 0.21, 0.0062), { uv: [0, 0, 1, 1], sh: 1.1 }); solid(m, 'chrome', T, 0.09, 0.03, 0.014, { b: 0.215, c: 0.01, r: 0.004, sh: 1.6 }); S.items.push(G.mesh(bake(m, L))); S.list = { x, z }; }
  const base = [box(-900, -PW / 2 - 0.02, 0, 0.4), box(PW / 2 + 0.02, 900, 0, 0.4)]; if (lost) base.push(box(mine.x + 0.47, mine.x + 0.77, mine.z - 0.65, mine.z - 0.35)); for (const s of [-1, 1]) base.push(box(s * 1.54, s * 1.68, 0.1, -LAND), box(s * SW, s * 1.68, -LAND + 0.02, -LAND - 0.12), box(s * (SW - 0.02), s * (SW + 0.08), -LAND, FOOT)); let was = null;
  S.ground = (x, z) => (z > 0.5 ? TOP : Math.abs(x) < 1.62 && z > -LAND ? TOP : Math.abs(x) < SW + 0.05 && z > FOOT ? TOP * clamp((z - FOOT) / (NS * SR), 0, 1) : 0);
  // Which tiles there are, for where she is.
  const around = (E, x, z) => { const a = Math.round(x / TX / BACK) * BACK; const b = Math.round(-z / TZ / BACK) * BACK; const [ci, cj] = [Math.round(x / TX), Math.floor(-z / TZ)]; if (was && was[0] === a && was[1] === b && was[2] === ci && was[3] === cj) return; was = [a, b, ci, cj]; for (const [n, f, i, j] of all) { const [p, q] = [i + a, j + b]; const on = q >= 0 && !(p === 0 && q === 1) && Math.hypot((p - ci) * TX, (q - cj) * TZ) < 122; const close = Math.abs(p - ci) < 3 && Math.abs(q - cj) < 3; n.on = on && close; f.on = on && !close; n.m = f.m = mat4.at(p * TX, 0, -q * TZ); } walls.forEach((it, i) => { const p = i - MX + a; it.on = p !== 0 && b < 6; it.m = mat4.at(p * TX, 0, 0); });
    S.walls.length = 0; S.walls.push(...base); for (let i = -3; i <= 3; i++) for (let j = -2; j <= 3; j++) { const [p, q] = [i + ci, j + cj]; if (q >= 0) S.walls.push(box((p + 0.5) * TX - 0.31, (p + 0.5) * TX + 0.31, -q * TZ - 0.31, -q * TZ + 0.31)); } E?.rewall(); };
  S.ports.in = { x: 0, y: TOP, z: 0, ry: PI, w: PW, h: PH }; S.items.push(pair(G, S.ports.in, { x: 0, y: TOP, z: 0.03, ry: 0 })); around(null, 0, 0); S.fresh = () => { was = null; around(null, 0, 0); }; S.step = (E) => around(E, E.cam.x, E.cam.z); S.mine = mine; S.sound = 'floor'; S.env = { amb: 0.03, fogK: 0.013, fogC: 0.0, fogS: 0.012, snow: 0 }; S.lights = [{ x: 0, y: 12, z: -11, i: 1.5, k: 0.05, far: 60 }]; return S;
}
