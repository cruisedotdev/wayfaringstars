// The rooms of the sea upstairs (sea.js; docs/khan/HORROR18.md): her own, and the ones that the tide took out of the dormitory and left on the beach. Somebody still lives in those, and nobody's ever in.
//
//   herRoom(G, look, o)       → seg     her room, all of it. o.port: the door's one that she can go through. o.hole: there's a hole over her bed with the shaft in it, S.climb is her on that ladder, S.hole's the middle of the top of the shaft, and S.sky(k) is what's up there once the beach is gone (k: how light it is)
//   wrecks(G, S, P, look)               puts the three that she can go into on the beach (S: beach()), and the ones further off. S.places: { side, lit, over }
//   skyLamp(G, S), chairAt(G, S)        the lamp that hangs out of the sky, and the chair
import { mat4 } from '../gl.js';
import { mesh, chair } from '../places.js';
import { ROOMS } from '../rooms.js';
import { at } from '../models.js';
import { block, tubeOf } from '../shape.js';
import { make, on } from '../gear.js';
import { rag } from '../fittings.js';
import { spread } from '../beds.js';
import { mattress, pillow } from '../models.js';
import { radio, steam } from '../below.js';
import { leaf, DW, DH } from '../halls.js';
import * as I from '../indoors.js';
import { level } from '../light.js';
import { TAU, mix, dicer, sheet, solid } from './tank_kit.js';
import { FLOW, run, slope, within, shadow } from './sea_beach.js';
import { star } from './tank.js';
import { climber, rungs, shaft, rain, BACK, GAP, UP } from './sea_climb.js';

const [W, H, Z0, Z1, ZC] = [2.15, 2.5, -2.7, 2.5, -0.1]; const T = 0.14; export const BED = { x: 1.6, z: -1.45 };
// On Low, soft things are made of fewer triangles: every corner goes to the first one that was within c meters of it, and the triangles that nothing's left of are gone. A bed had 7,000 of them, for the folds.
function fewer(l, size) {
  const first = new Map(); const out = []; for (let i = 0; i < l.length; i += 27) {
    const c = size((l[i] + l[i + 9] + l[i + 18]) / 3, (l[i + 1] + l[i + 10] + l[i + 19]) / 3, (l[i + 2] + l[i + 11] + l[i + 20]) / 3); const t = l.slice(i, i + 27); if (!c) { out.push(...t); continue; }
    const k = [0, 9, 18].map((o) => { const key = `${c} ${Math.round(t[o] / c)} ${Math.round(t[o + 1] / c)} ${Math.round(t[o + 2] / c)}`; const v = first.get(key) || first.set(key, [t[o], t[o + 1], t[o + 2]]).get(key); [t[o], t[o + 1], t[o + 2]] = v; return key; }); if (k[0] !== k[1] && k[1] !== k[2] && k[0] !== k[2]) out.push(...t);
  } return out;
}
const soft = (x, y, z) => (z < -0.4 && Math.abs(x) > 0.95 && y < 1 ? 0.075 : z > 1.45 && x > 1.6 ? 0.05 : z > 1.95 && x > 0.4 && y < 0.5 ? 0.025 : z < -2.4 && y > 0.95 && (y > 2.2 || Math.abs(x) > 0.73) ? 0.045 : 0); // the beds, her coat and her bag, the boots, and the curtains
// What a room can do without on Low: what's on the desk and on the chest, and in a stranger's also the coat, the boots, what's on the shelf and the pictures over the bed.
const spare = (x, y, z, hers) => (x > 1.4 && z > 0.3 && z < 1.6 && y > 0.755 && y < 1.36) || (x < -1.5 && z > (hers && y > 1.3 ? 0.8 : -0.1) && z < 1.12 && y > 0.775 && !(y > 1.1 && y < 1.33)) || (!hers && ((z > 1.45 && x > 1.6) || (z > 1.95 && x > 0.4 && x < 1.3 && y < 0.5) || (x > 1.9 && z < -0.2 && y > 1)));
// The room from places.js, without whatever drop(material, x, y, z) says yes to (the middle of each triangle). thin: what it's like on Low, 1: with fewer folds, 2: that, and it's a stranger's. The walls are plaster and the bars of the beds are enamel, and those stay.
function dormOf(G, o, drop, thin = 0) {
  if (level()) thin = 0; const g = Object.create(G); g.mesh = (m, more) => { if (m.parts && !more?.m) for (const [mat, l] of m.parts) { const keep = []; for (let i = 0; i < l.length; i += 27) { const c = (k) => (l[i + k] + l[i + 9 + k] + l[i + 18 + k]) / 3; if (!drop?.(mat, c(0), c(1), c(2)) && !(thin && mat !== 'plaster' && spare(c(0), c(1), c(2), thin < 2))) for (let k = 0; k < 27; k++) keep.push(l[i + k]); } m.parts.set(mat, thin && mat !== 'plaster' && mat !== 'enamel' ? fewer(keep, soft) : keep); } return G.mesh(m, more); }; return ROOMS.dorm(g, o);
}
const near = (v, w) => Math.abs(v - w) < 0.02; const OPEN = { s: [-DW / 2, DW / 2, DH], n: [-DW / 2, DW / 2, DH] }; // the rooms that she can go through are open at both ends

// ───────────────────────── hers ─────────────────────────
// The washbowl on her bed, and the water that's running over in it.
const bowlAt = (G, y0 = 0.66) => { const b = make(); b.loft('enamel', [[0, 0.09], [0.01, 0.12], [0.07, 0.17], [0.1, 0.19], [0.106, 0.2], [0.104, 0.186], [0.03, 0.13]].map(([y, q]) => Array.from({ length: 26 }, (_, i) => [BED.x + Math.cos(i / 26 * TAU) * q, y0 + y, BED.z + 0.15 + Math.sin(i / 26 * TAU) * q])), { sh: 1.25 }); return G.mesh(b); };
const waterIn = (mat, y = 0.76, sh = 1.1) => { const w = mesh(); const p = (i, u) => (u ? [0.5 + 0.4 * Math.cos(i / 26 * TAU), 0.5 + 0.4 * Math.sin(i / 26 * TAU)] : [BED.x + Math.cos(i / 26 * TAU) * 0.186, y, BED.z + 0.15 + Math.sin(i / 26 * TAU) * 0.186]); for (let i = 0; i < 26; i++) w.tri(mat, [BED.x, y, BED.z + 0.15], p(i + 1), p(i), [0.5, 0.5], p(i + 1, 1), p(i, 1), sh, [0, 1, 0]); return w; };
const HOLE = [BED.x - 0.55, BED.x + 0.35, BED.z - 0.35, BED.z + 0.55]; // x0, x1, z0, z1
export function herRoom(G, look, { port: way = false, hole = false } = {}) {
  const P = dormOf(G, { ...look, ...(way ? { exit: [DW, DH] } : {}) }, (mat, x, y) => mat === 'plaster' && near(y, H)); const items = [...P.items]; const lights = P.lights; const m = mesh(); const S = { items, lights, env: P.env, sound: 'floor', ports: {} };
  // A box around all of it that she can't get out of, and the ceiling: with a hole in it, and the same one without.
  const [a, b, c, d] = [-W, W, Z0, Z1]; S.walls = [...P.walls, solid(a - 0.6, a, c - 0.6, d + 0.6), solid(b, b + 0.6, c - 0.6, d + 0.6), solid(a, b, c - 0.6, c)]; const ceil = (holes) => { const q = mesh(); sheet(q, 'plaster', (x, z) => [x, H, z], [a, b], [c, d], [0, -1, 0], { step: 0.7, sh: 0.75, holes }); return G.mesh(q); }; const whole = ceil([]); items.push(whole);
  if (way) { const p = S.ports.in = { x: 0, z: Z1, ry: Math.PI, w: DW, h: DH, door: { k: 0, open: false } }; items.push(leaf(G, p, { x: 0, z: Z1, ry: Math.PI })); S.walls.push(solid(a, -DW / 2 - 0.02, d - 0.06, d + 0.5), solid(DW / 2 + 0.02, b, d - 0.06, d + 0.5)); } else { S.ports.in = { x: 0, z: 90, ry: Math.PI, w: 0.1, h: 0.1 }; S.walls.push(solid(a, b, d - 0.05, d + 0.6)); }
  // It's wet over the bed, on it, and next to it.
  m.quad('sea-wet', [BED.x - 0.95, H - 0.006, BED.z + 1.25], [BED.x + 0.55, H - 0.006, BED.z + 1.25], [BED.x + 0.55, H - 0.006, BED.z - 1.2], [BED.x - 0.95, H - 0.006, BED.z - 1.2], { uv: [0, 0, 1, 1] }); m.quad('sea-wet', [BED.x - 0.6, 0.662, BED.z + 1.1], [BED.x + 0.6, 0.662, BED.z + 1.1], [BED.x + 0.6, 0.662, BED.z - 1.0], [BED.x - 0.6, 0.662, BED.z - 1.0], { uv: [0, 0, 1, 1], sh: 0.9 }); m.quad('sea-wet', [BED.x - 1.5, 0.004, BED.z + 1.5], [BED.x + 0.5, 0.004, BED.z + 1.5], [BED.x + 0.5, 0.004, BED.z - 1.3], [BED.x - 1.5, 0.004, BED.z - 1.3], { uv: [0, 0, 1, 1], sh: 0.75 }); items.push(G.mesh(m, { decal: true })); items.push(bowlAt(G));
  if (!hole) {
    const r = dicer(7); const fall = [0, 1].map((k) => { const q = mesh(); for (let i = 0; i < 80; i++) { const [x, z, y, l, t] = [BED.x + (r() - 0.5) * 0.84, BED.z + (r() - 0.5) * 1.75, r() * 2, 0.16 + r() * 0.16, r() * Math.PI]; const [p, o2] = [Math.cos(t) * 0.0055, Math.sin(t) * 0.0055]; for (const o of [-2, 0, 2]) { const [y0, y1] = [y + o, y + o + l]; q.quad('tk-plain', [x - p, y0, z - o2], [x + p, y0, z + o2], [x + p, y1, z + o2], [x - p, y1, z - o2], { sh: 1.1 + 0.4 * k }); } } return G.mesh(q, { cast: false }); }); items.push(...fall, G.mesh(waterIn(FLOW)));
    // The rain's cut off where the ceiling is, and where the bed is (cut: gl.js), so that it doesn't come out through either of them.
    let t = 0; S.live = (E, dt) => { t += dt; fall.forEach((it, k) => { it.m = mat4.at(0, -((t * (E.calm ? 2.4 : 5.4 + k * 1.1)) % 2), 0); }); run(E.t); }; return S;
  }
  // The way down into it. From the top: the boards of the shaft, then sand, the joists, the laths, and the plaster, and all of it's wet.
  const open = ceil([HOLE]); items.push(open); const q = mesh(); const f = make(); const [cx, cz] = [(HOLE[0] + HOLE[1]) / 2, (HOLE[2] + HOLE[3]) / 2]; const Q = at(cx, 0, cz, Math.PI); const base = H + 0.42; const TOPY = H + 0.12 + UP; shaft(q, f, on(Q, 0, base, 0), 0, TOPY - base, { seed: 4 }); rungs(f, on(Q, 0, 0, 0), H + 0.06, TOPY);
  // rungs() counts down from the top, and here they've got to end at the ceiling, so these are its own.
  for (let b = H + 0.12; b < TOPY - 0.1; b += GAP) tubeOf(f, 'iron', Q, [[-0.225, b, -BACK], [0.225, b, -BACK]], 0.0165, { n: 9, sh: 1.8 }); const up = mesh(); up.quad('sea-sky', Q(-0.45, TOPY, 0.45), Q(0.45, TOPY, 0.45), Q(0.45, TOPY, -0.45), Q(-0.45, TOPY, -0.45), { uv: [0.5, 0.94, 0.52, 0.98] }); const cap = G.mesh(up, { on: false, air: { fogK: 0 }, ball: null, cast: false });
  const r = dicer(12); for (let k = 0; k < 4; k++) { const O = on(Q, 0, 0, 0, k * Math.PI / 2); const e = 0.45; q.quad('sea-dry', O(-e, H + 0.24, -e - 0.004), O(e, H + 0.24, -e - 0.004), O(e, base, -e - 0.004), O(-e, base, -e - 0.004), { sh: 0.75 }); q.quad('black', O(-e, H, -e - 0.05), O(e, H, -e - 0.05), O(e, H + 0.24, -e - 0.05), O(-e, H + 0.24, -e - 0.05), { sh: 0.2 }); if (k % 2) for (const a of [-0.3, 0.16]) block(f, 'wood', O, 0.055, 0.2, 0.12, { a, b: H + 0.14, c: -e - 0.05, r: 0.005, sh: 1, worn: 1, seed: k }); else block(f, 'wood', O, 0.9, 0.2, 0.05, { b: H + 0.14, c: -e - 0.02, r: 0.005, sh: 1, worn: 1, seed: k }); for (let i = 0; i < 24; i++) block(f, 'wood', O, 0.03, 0.007, 0.13, { a: -e + 0.02 + i * 0.0375, b: H + 0.03, c: -e - 0.05 + 0.05 * r(), r: 0.001, sh: 1.1, seed: i }); for (let i = 0; i < 18; i++) { const [a0, a1] = [i, i + 1].map((v) => -e + v * 0.05); const [y0, y1] = [r(), r()].map((v) => 0.02 + 0.05 * v); q.quad('plaster', O(a0, H, -e + y0 - 0.02), O(a1, H, -e + y1 - 0.02), O(a1, H + 0.02, -e - 0.01), O(a0, H + 0.02, -e - 0.01), { sh: 1.1 }); q.quad('plaster', O(a0, H - 0.002, -e - 0.02), O(a1, H - 0.002, -e - 0.02), O(a1, H - 0.002, -e + y1 - 0.02), O(a0, H - 0.002, -e + y0 - 0.02), { sh: 0.8 }); } }
  const shaftOf = [G.mesh(q), G.mesh(f)]; const drops = rain(G, on(Q, 0, 0, 0), { b0: 0.6, b1: TOPY - 0.8, w: 0.3 }); const climb = climber({ o: Q(0, H + 0.12, -BACK), ry: Math.PI, lo: -6.1, hi: 22 }); items.push(...shaftOf, cap, ...drops.items, G.mesh(waterIn('sea-mirror', 0.735, 0.9)));
  const fish = mesh(); star(fish, at(BED.x + 0.03, 0.739, BED.z + 0.13, 0.5), 0.1, 0.75, 'tk-star'); items.push(G.mesh(fish)); climb.lamp = { x: cx + 0.05, y: 5, z: cz - 0.24, i: 0, k: 0.55, far: 9, cast: false, pri: 2 }; lights.push(climb.lamp); let dry = 0; S.climb = climb; S.drops = drops; S.shut = (yes) => { open.on = !yes; whole.on = yes; for (const it of [...shaftOf, ...drops.items]) it.on = !yes; if (yes) cap.on = false; }; S.sky = (k) => { cap.on = true; cap.gain = k; }; S.hole = [cx, TOPY, cz]; S.fresh = () => { dry = 0; S.shut(false); climb.let(); }; S.live = (E, dt) => { dry += dt; run(E.t); if (open.on !== false) drops.step(E.t, E.calm); }; S.shut(false); S.top = Q(0, 0, 0); return S;
}

// ───────────────────────── what's on the beach ─────────────────────────
// The outside of a room that isn't next to anything anymore: studs with laths on them, joists that stick out of the bottom and the top, and pipes that stop. holes: { s, n } for the ends, [x0, x1, y0, y1]. It's in the room's own meters.
function crust(m, f, { s = null, n = null, seed = 1, far = false } = {}) {
  const r = dicer(seed + 200); const [X, Y0, Y1] = [W + T, -0.24, H + 0.2]; const [A, B] = [Z0 - T, Z1 + T]; const step = far ? 9 : 0.9; const sh = far ? 1.9 : 1.15; for (const e of [-1, 1]) sheet(m, 'sea-lath', (z, y) => [e * X, y, z], [A, B], [Y0, Y1], [e, 0, 0], { step, sh }); for (const [z, h, e] of [[B, s, 1], [A, n, -1]]) sheet(m, 'sea-lath', (x, y) => [x, y, z], [-X, X], [Y0, Y1], [0, 0, e], { step, sh, holes: h ? [h] : [] });
  sheet(m, 'plank', (x, z) => [x, Y0, z], [-X, X], [A, B], [0, -1, 0], { step, sh: 0.8 }); sheet(m, 'plank', (x, z) => [x, Y1, z], [-X, X], [A, B], [0, 1, 0], { step, sh: 0.9 }); if (far) return;
  for (const [z, h, zi] of [[B, s, Z1], [A, n, Z0]]) if (h) { const [x0, x1, y0, y1] = h; for (const [p, q] of [[[x0, y0], [x0, y1]], [[x0, y1], [x1, y1]], [[x1, y1], [x1, y0]], [[x1, y0], [x0, y0]]]) m.quad('wood', [p[0], p[1], zi], [q[0], q[1], zi], [q[0], q[1], z], [p[0], p[1], z], { sh: 0.8 }); }
  const id = (a, b, c) => [a, b, c]; for (let z = A + 0.1, i = 0; z < B; z += 0.42, i++) for (const [y, h] of [[Y0 - 0.1, 0.2], [Y1 + 0.08, 0.16]]) { const [l, k] = [r() * 0.55, r() * 0.55]; block(f, 'wood', id, 2 * X + l + k, h, 0.055, { a: (k - l) / 2, b: y, c: z, r: 0.006, sh: 1.1, worn: 1, seed: i }); }
  for (const x of [-X, X]) for (const z of [A, B]) { const l = 0.1 + r() * 0.5; block(f, 'wood', id, 0.1, Y1 - Y0 + l, 0.1, { a: x, b: (Y0 + Y1 + l) / 2, c: z, r: 0.008, sh: 1.2, worn: 1, seed: x + z }); } if (level()) for (let i = 0; i < 46; i++) { const e = r() < 0.5 ? -1 : 1; const y = Y0 + 0.3 + r() * (Y1 - Y0 - 0.4); const end = r() < 0.5 ? A : B; const l = 0.15 + r() * 0.35; block(f, 'wood', id, 0.012, 0.034, l, { a: e * (X + 0.004), b: y, c: end + Math.sign(end) * (l / 2 - 0.02), r: 0.001, sh: 1.1, seed: i }); }
  tubeOf(f, 'iron', id, [[-1.1, Y0 - 0.06, A + 0.5], [-1.1, Y0 - 0.06, B - 0.6], [-1.1, Y0 - 0.02, B + 0.5]], 0.03, { n: 8, sh: 1.6 }); tubeOf(f, 'iron', id, [[0.95, Y1 + 0.03, A - 0.35], [0.95, Y1 + 0.03, B - 1.1]], 0.02, { n: 8, sh: 1.6 }); tubeOf(f, 'rubber', id, [[0, Y1 + 0.02, 0], [0.4, Y1 + 0.05, 0.5], [1.2, Y1 + 0.05, 0.9], [X + 0.03, Y1 - 0.1, 1.0], [X + 0.12, Y1 - 0.6, 1.05]], 0.007, { n: 5, sh: 2 });
}
const slippers = (m, P) => { for (const [x, q] of [[-0.065, 0.08], [0.07, -0.05]]) { const O = on(P, x, 0, 0, q); block(m, 'cloth', O, 0.088, 0.022, 0.25, { b: 0.012, r: 0.01, sh: 0.9 }); block(m, 'felt', O, 0.098, 0.052, 0.125, { b: 0.045, c: 0.055, r: 0.022, sh: 1.5 }); } };
const strange = ['photo', 'drum', 'letters', 'labels', 'medal0', 'medal1'];
export function wrecks(G, S, P, look) {
  const { s } = P; S.places = {}; const hi = level();
  // R: from the room's own meters into the beach. It leans the way that the beach does. roll: which way it's lying, and up: how high the middle of that is over the sand.
  const frame = (p, roll, off) => { const e = 0.5; const pitch = Math.atan((slope(p.d - e) - slope(p.d + e)) / (2 * e)); const R = mat4.mul(mat4.at(p.x, slope(p.d), -p.d, p.ry, -pitch), mat4.mul(mat4.at(0, 0, 0, 0, 0, roll), mat4.at(-off[0], -off[1], -ZC))); return R; };
  // What's in a room is only drawn when she's near it. From further off she only sees the beach on the other side through it.
  const inside = (p, list) => S.near(p.x, p.d, [13, 26, 36][level()], list); const by = (p, list) => (level() ? list : S.near(p.x, p.d, 24, list));
  const put = (R, list) => { for (const it of list) it.m = it.m ? mat4.mul(R, it.m) : R; S.items.push(...list); return list; }; const pt = (R, x, y, z) => [R[0] * x + R[4] * y + R[8] * z + R[12], R[1] * x + R[5] * y + R[9] * z + R[13], R[2] * x + R[6] * y + R[10] * z + R[14]];
  const box = (p, ends, inner = []) => { const O = (a, c, hw, hd) => ({ x: p.x + a * Math.cos(p.ry) + c * Math.sin(p.ry), z: -p.d - a * Math.sin(p.ry) + c * Math.cos(p.ry), hw, hd, ry: p.ry }); const w = p.hw + 0.32; for (const e of [-1, 1]) { S.walls.push(O(e * (p.hw + 0.16), 0, 0.17, p.hl + 0.2)); const g = ends[e > 0 ? 's' : 'n']; const c = e * (p.hl + 0.08); if (!g) S.walls.push(O(0, c, w, 0.1)); else { S.walls.push(O((-w + g[0]) / 2, c, (g[0] + w) / 2, 0.1), O((w + g[1]) / 2, c, (w - g[1]) / 2, 0.1)); } } for (const [a, c, hw, hd] of inner) S.walls.push(O(a, c, hw, hd)); };
  const door = [-DW / 2, DW / 2, 0, DH];

  // ── on its side. What used to be the floor's on the right, and everything's still where it was ──
  S.todo.push(() => {
    const p = P.side; const R = frame(p, Math.PI / 2, [-0.46, H / 2]); const D = dormOf(G, { holes: OPEN, otherBed: 'made', given: strange, figures: 0, clock: false, gap: false, bowl: 'ring', chair: 'desk' }, null, 2); inside(p, put(R, D.items)); const m = mesh(); const f = make(); crust(m, f, { s: door, n: door, seed: 1 }); put(R, [G.mesh(m)]); by(p, put(R, [G.mesh(f)]));
    // A burner that's standing on what was the floor, and the kettle on it. The steam doesn't go up.
    const k = make(); const K = at(0.42, 0, 0.55, -0.5); I.burner(k, K); I.kettle(k, on(K, 0, 0.13, 0, 0.9)); I.mug(k, at(0.05, 0, 0.72, 0.4), { full: 0.7 }); slippers(k, at(1.0, 0, 0.35, 1.3)); I.book(k, at(0.0, 0.03, -0.75, 0.7, Math.PI / 2), 0.03, 0.2, 0.14, { mat: 'leather' }); by(p, put(R, [G.mesh(k)])); const g = mesh(); steam(g, on(K, 0.13, 0.27, 0.05)); for (const [mat, l] of [...g.parts]) { g.parts.delete(mat); g.list('tk-plain').push(...l); } const plume = G.mesh(g, { gone: 0.6, cast: false }); put(R, [plume]);
    const L = pt(R, 0.42, 0.35, 0.55); S.lights.push({ x: L[0], y: L[1], z: L[2], i: 0.55, k: 0.5, far: 11, cast: false }); const b = pt(R, 0.6, 1.9, 1.35); S.lights.push({ x: b[0], y: b[1], z: b[2], i: 1.05, k: 0.3, far: 13, cast: false }); box(p, { s: [-0.74, 1.12], n: [-0.74, 1.12] });
    S.places.side = { p, kettle: pt(R, 0.42, 0.15, 0.55), plume, bed: pt(R, 1.6, 0.6, -1.3) }; const M0 = plume.m; S.steam = (t) => { plume.gone = 0.55 + 0.12 * Math.sin(t * 1.7); plume.m = mat4.mul(M0, mat4.at(0, 0, 0, 0, 0, 0)); };
  });

  // ── leaning over, with the lights on ──
  const lean = 0.19 * s; S.lean = lean;
  S.todo.push(() => {
    const p = P.lit; const R = frame(p, lean, [0, 0]); const win = [-0.62, 0.62, 1.02, 2.08]; const D = dormOf(G, { exit: [DW, DH], otherBed: 'down', given: strange, figures: 0, clock: false, gap: false, bowl: 'ring', chair: 'side' }, (mat, x, y, z) => (mat === 'gray' && y > 2.2 && Math.abs(x) < 0.1) || (mat === 'dark' && near(z, Z0 + 0.013)) || (mat === 'plaster' && near(z, Z0)) || (mat === 'snow' && z < Z0 + 0.1), 2); inside(p, put(R, D.items));
    const m = mesh(); const f = make(); sheet(m, 'plaster', (x, y) => [x, y, Z0], [-W, W], [0, H], [0, 0, 1], { step: 0.7, holes: [win] }); crust(m, f, { s: door, n: win, seed: 2 }); I.tubeLamp(f, at(0, H, -0.1), { w: 0.22, b: -0.145, stem: 0.06, on: true });
    // Whoever lives here hasn't straightened the room. They've straightened everything else.
    const up = (x, y, z, ry = 0) => on(at(x, y, z), 0, 0, 0, ry, 0, 0); const flat = (x, y, z) => at(x, y, z, 0, 0, -lean); block(f, 'plank', flat(1.42, 1.46, Z0 + 0.12), 0.86, 0.025, 0.19, { r: 0.004, sh: 1.6 }); for (const [a, k] of [[-0.28, 0], [-0.12, 1], [0.05, 2]]) I.cup(f, on(flat(1.42, 1.473, Z0 + 0.12), a, 0, 0), k); I.tumbler(f, on(flat(1.42, 1.473, Z0 + 0.12), 0.28, 0, 0)); for (const a of [-0.36, 0.36]) tubeOf(f, 'rubber', flat(1.42, 1.46, Z0 + 0.12), [[a, 0, 0.06], [a, 0.22, -0.09]], 0.003, { n: 4, sh: 2 });
    tubeOf(f, 'rubber', at(0, 0, 0), Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [mix(-W, W, t), 2.24 - 0.1 * Math.sin(t * Math.PI), 1.42]; }), 0.004, { n: 4, sh: 2 }); [[-1.5, 0.2], [-1.05, 0.26], [0.85, 0.24], [1.35, 0.2]].forEach(([x, w], i) => { const t = (x + W) / (2 * W); rag(f, at(x, 2.24 - 0.1 * Math.sin(t * Math.PI), 1.42, 0, 0, -lean), { w, l0: 0.34 + 0.06 * i, l1: 0.3, sh: 0.95, seed: i + 2, r: 0.006 }); });
    radio(f, up(1.8, 0.745, 1.3, -Math.PI / 2 + 0.2)); slippers(f, up(-0.62, 0.005, 2.12, Math.PI)); I.mop(f, at(-1.0, 0.02, 2.44, Math.PI)); const pile = mesh(); { const O = at(-1.15, 0, 1.0); const n = 18; const q = (a, k) => O(Math.cos(a) * 0.34 * k * (1 + 0.2 * Math.sin(a * 3)), 0.17 * (1 - k) ** 0.8, Math.sin(a) * 0.27 * k); for (let i = 0; i < n; i++) for (const [k0, k1] of [[0, 0.35], [0.35, 0.7], [0.7, 1]]) pile.quad('sea-dry', q(i / n * TAU, k0), q((i + 1) / n * TAU, k0), q((i + 1) / n * TAU, k1), q(i / n * TAU, k1), { sh: 0.8 }); }
    put(R, [G.mesh(m)]); by(p, put(R, [G.mesh(f), G.mesh(pile)]));
    const L = pt(R, 0, 2.12, -0.1); const lamp = { x: L[0], y: L[1], z: L[2], i: 1.5, k: 0.14, tube: true, far: 30, on: true }; S.lights.push(lamp);
    box(p, { s: [-0.44, 0.44] }, D.walls.filter((w) => Math.abs(w.x) + w.hw < 2.6 && w.z > Z0 + 0.3).map((w) => [w.x, w.z - ZC, Math.abs(Math.sin(w.ry)) > 0.7 ? w.hd : w.hw, Math.abs(Math.sin(w.ry)) > 0.7 ? w.hw : w.hd])); S.places.lit = { p, lamp, radio: pt(R, 1.8, 0.85, 1.3), }; const g = S.ground; S.ground = (x, z) => { const q = within(p, x, -z); const y = g(x, z); return q.q < 0.1 ? Math.max(y, slope(-z) + Math.tan(lean) * q.a + 0.01) : y; };
  });

  // ── upside down, and it's hers. Somebody's lived in it for a while ──
  S.todo.push(() => {
    const p = P.over; const R = frame(p, Math.PI, [0, H]); const D = dormOf(G, { ...look, holes: OPEN, clock: false, gap: false }, null, 1); inside(p, put(R, D.items)); const m = mesh(); const f = make(); crust(m, f, { s: door, n: door, seed: 3 }); put(R, [G.mesh(m)]); by(p, put(R, [G.mesh(f), bowlAt(G), G.mesh(waterIn('sea-mirror', 0.735, 0.9))]));
    // Their things are on the ceiling, so these are the right way up. c: along the room, and a: across it.
    const h = make(); const e = make(); const Q = (a, y, c, ry = 0) => { const [cs, sn] = [Math.cos(p.ry), Math.sin(p.ry)]; const [x, d] = [p.x + a * cs + c * sn, p.d + a * sn - c * cs]; return at(x, slope(d) + y, -d, p.ry + ry, 0.0); }; const B = Q(0.98, 0.09, -0.55); { const O = on(B, 0, 0, 0); mattressOn(h, O); spread(h, on(O, 0, 0.105, 0), { w: 0.92, z0: -0.45, sheet: 0.8, band: 0.24 }); }
    I.crate(h, Q(0.16, 0.06, -1.4, 0.1)); I.cup(h, Q(0.13, 0.36, -1.44), 0); I.torch(h, Q(0.3, 0.09, -0.72, 0.8)); slippers(h, Q(0.72, 0.4, 1.78, Math.PI + 0.1)); I.suitcase(h, Q(1.2, 0.08, 0.95, 0.2)); if (!level()) h.parts.delete('iron'); if (!level()) for (const mat of ['ticking', 'cotton', 'linen', 'blanket']) if (h.parts.has(mat)) h.parts.set(mat, fewer(h.parts.get(mat), () => 0.075)); S.items.push(...by(p, [G.mesh(h)]), G.mesh(e));
    // It's raining in here as well.
    const r = dicer(23); const up = [0, 1].map((k) => { const q = mesh(); for (let i = 0; i < 46; i++) { const [x, z, y, l, t] = [BED.x + (r() - 0.5) * 0.7, BED.z + 0.1 + (r() - 0.5) * 1.3, r() * 1.4, 0.1 + r() * 0.12, r() * Math.PI]; const [a, b] = [Math.cos(t) * 0.005, Math.sin(t) * 0.005]; for (const o of [0, 1.4]) q.quad('tk-plain', [x - a, y + o, z - b], [x + a, y + o, z + b], [x + a, y + o + l, z + b], [x - a, y + o + l, z - b], { sh: 1.15 }); } return G.mesh(q, { cast: false }); }); put(R, up); S.rise = (t, calm) => up.forEach((it, k) => { it.m = mat4.mul(R, mat4.at(0, -((t * (calm ? 1.6 : 3.4 + k * 0.7)) % 1.4) + 0.4, 0)); });
    const L = pt(R, 0.2, 1.4, 0.9); S.lights.push({ x: L[0], y: L[1], z: L[2], i: 0.75, k: 0.3, far: 13, cast: false }); const L2 = pt(R, -0.4, 1.2, -1.6); S.lights.push({ x: L2[0], y: L2[1], z: L2[2], i: 0.65, k: 0.3, far: 13, cast: false }); box(p, { s: [-0.4, 0.4], n: [-0.4, 0.4] }, [[1.85, 1.85, 0.34, 0.5], [1.0, -0.55, 0.5, 0.98], [0.16, -1.4, 0.24, 0.2], [1.2, 0.95, 0.26, 0.2]]);
    S.places.over = { p, bowl: pt(R, BED.x, 0.8, BED.z), bed: Q(0.98, 0.3, -0.55)(0, 0, 0) };
  });

  // ── the ones that are too far off ── They've got one window each, and that's where the light comes on.
  S.todo.push(() => {
    const r = dicer(P.drain.d + Math.round(P.side.x * 100)); const n = [4, 7, 9][hi]; const panes = []; for (let i = 0; i < n; i++) { const m = mesh(); const f = make(); const e = i % 2 ? -1 : 1; const d = 18 + (i + r() * 0.7) / n * 88; let x = 21; while (x < 42 && S.sand(e * x, d) - slope(d) < 1.3 + r()) x += 0.7; x *= e; const roll = [0.35, 1.35, -1.2, 2.7, -0.4, 1.8, 0.2, -2.2, 0.9][i % 9] + r() * 0.3; const y = S.sand(x, d); const R = mat4.mul(mat4.at(x + e * 1.2, y + 0.9, -d, -e * (1.0 + 0.5 * r()), 0.1 * (r() - 0.5)), mat4.mul(mat4.at(0, 0, 0, 0, 0, roll), mat4.at(0, -H / 2, 0.1))); crust(m, f, { s: [-0.62, 0.62, 1.02, 2.08], seed: 20 + i, far: true }); const it = G.mesh(m, { cast: false }); it.m = R; S.items.push(S.keep(it, 0.6)); const q = mesh(); q.quad('black', [-0.7, 0.95, Z1 + 0.05], [0.7, 0.95, Z1 + 0.05], [0.7, 2.15, Z1 + 0.05], [-0.7, 2.15, Z1 + 0.05], { sh: 0.2 }); const g = mesh(); g.quad('glow', [-0.62, 1.02, Z1 + 0.1], [0.62, 1.02, Z1 + 0.1], [0.62, 2.08, Z1 + 0.1], [-0.62, 2.08, Z1 + 0.1], { sh: 1 }); const b = make(); for (const [a, c, u, v] of [[0, 1.55, 0.05, 1.06], [0, 1.55, 1.24, 0.045]]) block(b, 'black', (p, o, z) => [p, o, z], u, v, 0.03, { a, b: c, c: Z1 + 0.13, sh: 0.4 }); const dark = G.mesh(q); const lit = G.mesh(g, { on: false }); const bars = G.mesh(b); for (const o of [dark, lit, bars]) { o.m = R; S.items.push(o); } panes.push({ lit, d, x }); } S.panes = panes.sort((a, b2) => a.d - b2.d);
  });
}
const mattressOn = (m, P) => { const q = mesh(); mattress(q, 0, 0, 0, 0.88, 0.1, 1.9, { sh: 0.95, plain: true }); pillow(q, 0, 0.1, -0.74, 0.06, { w: 0.5, sh: 1 }); for (const [mat, l] of q.parts) { const o = m.list(mat); const z = P(0, 0, 0); for (let i = 0; i < l.length; i += 9) { const p = P(l[i], l[i + 1], l[i + 2]); const n = P(l[i + 3], l[i + 4], l[i + 5]); o.push(...p, n[0] - z[0], n[1] - z[1], n[2] - z[2], l[i + 6], l[i + 7], l[i + 8]); } } };

// ───────────────────────── the lamp, and the chair ─────────────────────────
// A lamp for a ceiling, and there's no ceiling. The cord goes up until you can't see it anymore.
export function skyLamp(G, S) {
  const { x, d } = S.P.lamp; const y = S.sand(x, d); const b = y + 2.75; const f = make(); I.pendant(f, at(x, b, -d), { l: 0.15, R: 0.21, r: 0.05, h: 0.13, bulb: 'glow' }); tubeOf(f, 'rubber', at(x, b, -d), [[0, 0, 0], [0.02, 20, 0.02], [0, 70, 0]], 0.007, { n: 5, sh: 1.6 }); const c = make(); tubeOf(c, 'rubber', (p, q, r) => [p, q, r], [[0.1, 0.02, 0], [0.105, -0.5, 0], [0.1, -1.1, 0]], 0.0045, { n: 5, sh: 2 }); block(c, 'enamel', (p, q, r) => [p, q, r], 0.02, 0.055, 0.02, { a: 0.1, b: -1.12, r: 0.008, sh: 1.6 }); const cord = G.mesh(c); const M = (k) => { cord.m = mat4.at(x, b - 0.05 - 0.09 * k, -d); }; M(0); S.items.push(G.mesh(f, { ball: null }), cord); const l = { x, y: b - 0.32, z: -d, i: 1.15, k: 0.05, far: 40, on: true }; S.lights.push(l); S.cord = { x: x + 0.1, y: b - 1.15, d, pull: M, lamp: l };
}
// One of the chairs that they were playing with. It's got its back to all of it.
export function chairAt(G, S) { const { x, d } = S.P.seat; const m = mesh(); const y = S.sand(x, d); chair(m, x, y - 0.035, -d, Math.PI, 1, 'wood', 1.25); S.items.push(G.mesh(m)); const sh = mesh(); shadow(S, sh, x, d - 0.1, 0.5, 3.4); const it = G.mesh(sh, { decal: true }); S.items.push(it); (S.shades ||= []).push(it); S.chair = { x, d, wall: { x, z: -d, hw: 0.2, hd: 0.2, ry: 0 } }; S.walls.push(S.chair.wall); }
