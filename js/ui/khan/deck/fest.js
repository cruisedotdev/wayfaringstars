// The festival (Agnes Khan's horror; docs/khan/HORROR17.md §5). Darley's. She's heard it from her window, and she's gone down there: a lane with stalls on both sides and paper lanterns
// over it, and the food's still hot. The gate that she came in by is shut. At three of the stalls there's something to win, and it's all hers. As soon as she's won one thing, the gate's open.
//
//   festWidget(io, spec) → { won }     spec: { seed, bot, fallback }     won: 'pillow' | 'clock' | 'boot' | 'bowl' | 'rosary', or null if she never won anything
//   festText(io, spec)                 the same thing without 3D
//
// The lane goes from 0, 0 to z = -14, and around a corner to the left, and past x = -13.5 there's only a path. It's always as long as it was: each time she's gone far enough she's put back
// by exactly one piece of it, and all of the pieces are the same, so there's nothing to be seen of that. The mountain's put around her (fest_stalls.js).
import { h, win, btn, clear } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { mat4 } from '../gl.js';
import { mesh } from '../places.js';
import { piece, kit } from '../curb.js';
import { put, generator, beerCrate } from '../outdoor.js';
import { bake, lampsOf } from '../stands.js';
import { flatWhisper } from '../whisper.js';
import { gentle, bearing, dist, wrap } from '../view.js';
import { make, mix, clamp, ease, small, lantern, cord, stall, KINDS, HOT, wheel, TUB, ring, gun, corkOf, scoop, ball, prize, gateLeaf, gatePost, gateBeam, trunk, crown, rail, lampPole, mountain, puffs } from './fest_stalls.js';

const PI = Math.PI; const GAPS1 = [-1.45, -4.55, -7.65, -10.75, -13.85]; const GAPS2 = [-1.05, -4.15, -7.25, -10.35, -13.45]; const END = -13.5; const MID = -16; const PART = 4; const PARTS = 20;
const SPOTS = { R: [-3, -6.1, -9.2, -12.3, -15.4].map((z) => ({ a: 2, c: z, ry: -PI / 2 })), L: [-3, -6.1, -9.2, -12.3].map((z) => ({ a: -2, c: z, ry: PI / 2 })), N: [0.5, -2.6, -5.7, -8.8, -11.9].map((x) => ({ a: x, c: -18, ry: 0 })), S: [-5.7, -8.8, -11.9].map((x) => ({ a: x, c: -14, ry: PI })) };
export const NAMES = { pillow: 'pillow', clock: 'alarm clock', boot: 'boot', bowl: 'bowl', rosary: 'rosary' };
const MINE = { pillow: 'That’s my pillow. That’s the stain from the tea.', clock: 'That’s my alarm clock.', boot: 'That’s one of my boots. Where’s the other one?', bowl: 'That’s the bowl I put the milk in.', rosary: 'Those are my beads. Give them back.' };

// Who's got what: which stall's which, and what's to be won there. The same seed's always the same festival.
export function plan(seed) {
  const r = small(seed * 31 + 7); const mix2 = (l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q; }; const pick = (l) => l[Math.floor(r() * l.length)];
  const where = [pick(['N0', 'N1']), pick(['S0', 'S1', 'N2']), pick(['N3', 'N4', 'S2'])]; const games = mix2(['rings', 'cork', 'scoop']); const wet = pick(['bowl', 'rosary']); const rest = mix2(['pillow', 'clock', 'boot', 'bowl', 'rosary'].filter((x) => x !== wet)); let food = [];
  const list = []; for (const side of 'RLNS') SPOTS[side].forEach((s, i) => { const id = side + i; const g = where.indexOf(id); if (g < 0 && !food.length) { food = mix2(KINDS); if (list.length && food[0] === list[list.length - 1].kind) food.push(food.shift()); } const kind = g < 0 ? food.shift() : games[g]; list.push({ ...s, id, kind, tone: Math.floor(r() * 4), seed: Math.floor(r() * 30), game: g >= 0, has: g < 0 ? null : kind === 'scoop' ? [wet] : rest.splice(0, 2) }); });
  return list;
}
const local = (s) => { const [c, n] = [Math.cos(s.ry), Math.sin(s.ry)]; return { at: (a, y, z) => [s.a + a * c + z * n, y, s.c - a * n + z * c], in: (x, z) => { const [dx, dz] = [x - s.a, z - s.c]; return [dx * c - dz * n, dx * n + dz * c]; } }; };

// ───────────────────────── all of it ─────────────────────────
function lane(E, spec) {
  const { G } = E; const list = plan(spec.seed); const L = lampsOf(0.016); const items = []; const live = []; const hot = [];
  // It's in five parts, so that only what's in front of her gets drawn.
  const parts = Array.from({ length: 5 }, () => ({ m: make(), P: (a, b, c) => [a, b, c] })); const at0 = (x, z) => parts[x < END - 24 ? 4 : x < END ? 3 : x < -3.4 ? 2 : z < -10.8 ? 1 : 0]; const F = parts[0]; const lamp = (l) => { L.push(l); return l; };
  // The lanterns over it: straight across at every gap between two stalls, and slantwise from there to the next one. What they hang from stands in the gaps.
  const poles = new Set(); const post = (x, z) => { const k = `${x},${z}`; if (poles.has(k)) return; poles.add(k); piece(at0(x, z), 'fest pole', (q) => { q.rod('straw', [[0, 0, 0], [0, 1.6, 0.01], [0, 3.16, 0]], 0.028, { n: 7, sh: 0.9 }); for (const y of [0.7, 1.5, 2.3]) q.lathe('straw', [[y - 0.012, 0.028], [y, 0.034], [y + 0.012, 0.028]], { seg: 7, sh: 0.8 }); }, { a: x, c: z }); };
  const strung = (p, q, n, i) => { post(p[0], p[2]); post(q[0], q[2]); const K = at0((p[0] + q[0]) / 2, (p[2] + q[2]) / 2); const at = cord(K, p, q, 0.24); for (let j = 0; j < n; j++) { const [x, y, z] = at((j + 1) / (n + 1)); const mark = (i + j) % 3 === 0 ? 1 : 0; piece(K, `fest lantern ${mark}`, lantern(mark), { a: x, b: y - 0.27, c: z, ry: i + j }); } const [x, y, z] = at(0.5); const len = Math.hypot(p[0] - q[0], p[2] - q[2]); const across = Math.abs(p[0] - q[0]) > Math.abs(p[2] - q[2]); lamp({ x, y: y - 0.3, z, i: 0.12, k: 0.3, long: len * 0.55, across }); };
  GAPS1.forEach((z, i) => { strung([-2.12, 3.1, z], [2.12, 3.1, z], 3, i); if (i < 4) strung(i % 2 ? [2.12, 3.1, z] : [-2.12, 3.1, z], i % 2 ? [-2.12, 3.1, GAPS1[i + 1]] : [2.12, 3.1, GAPS1[i + 1]], 3, i + 5); });
  GAPS2.forEach((x, i) => { if (i) strung([x, 3.1, -18.12], [x, 3.1, -13.88], 3, i + 9); if (i && i < 4) strung(i % 2 ? [x, 3.1, -18.12] : [x, 3.1, -13.88], i % 2 ? [GAPS2[i + 1], 3.1, -13.88] : [GAPS2[i + 1], 3.1, -18.12], 3, i + 14); }); strung([-2.12, 3.1, -13.85], [2.12, 3.1, -16.95], 3, 20); strung([-1.05, 3.1, -18.12], [2.12, 3.1, -13.85], 3, 21); strung([-4.15, 3.1, -13.88], [-1.05, 3.1, -18.12], 3, 22);
  for (const s of list) { stall(at0(s.a, s.c), s.kind, s); const W = local(s); const [x, y, z] = W.at(0, 1.9, -0.5); lamp({ x, y, z, i: 0.2, k: 1.1 }); if (HOT[s.kind]) hot.push(W.at(HOT[s.kind][0], HOT[s.kind][1], -0.35));
    if (s.kind === 'pinwheels') { const q = mesh(); wheel(kit(q), 0); const it = G.mesh(q); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) if ((i + j * 9) % 4 === 1) { const [px, py, pz] = W.at(-0.92 + i * 0.23, 0.92 + j * 0.3, -0.53 - (0.92 + j * 0.3 - 1.2) * 0.16); const w = { ...it }; items.push(w); live.push((t) => { w.m = mat4.mul(mat4.at(px, py, pz, s.ry, -0.1), mat4.at(0, 0, 0, 0, 0, -t * (0.5 + 0.35 * Math.sin(i * 2 + j)) - i)); }); live[live.length - 1](0); } } }
  // The gate, and a bit of fence on both sides of it.
  const GATE = 0.35; for (const e of [-1, 1]) { piece(F, 'fest gatepost', gatePost(2.55), { a: e * 1.2, c: GATE }); piece(F, 'fest fence', gateLeaf(1.5, 1.75), { a: e > 0 ? 1.28 : -1.28 - 1.5, c: GATE }); } piece(F, 'fest beam', gateBeam(2.75), { b: 2.62, c: GATE }); for (const e of [-0.62, 0.62]) piece(F, 'fest lantern 1', lantern(1), { a: e, b: 2.27, c: GATE, ry: e }); lamp({ x: 0, y: 2.25, z: GATE, i: 0.14, k: 0.4, long: 1, across: true });
  put(F, 'fest generator', generator, { a: 2.35, c: -0.75, ry: -0.3 }); for (const [a, b, c, ry] of [[-2.35, 0, -0.6, 0.1], [-2.33, 0.29, -0.62, 0.24], [-2.9, 0, -0.75, 1.4]]) put(F, 'fest crate', beerCrate, { a, b, c, ry }); cord(F, [2.3, 0.4, -0.95], [2.12, 3.0, -1.45], -0.3, 6);
  // Trees behind all of it, and behind them there's nothing.
  const tr = small(spec.seed + 5); const wood = (x, z) => piece(at0(x, z), `fest trunk ${Math.floor(tr() * 3)}`, trunk(7, 0.24, Math.floor(tr() * 3)), { a: x + 0.5 * (tr() - 0.5), c: z + 0.4 * (tr() - 0.5), ry: tr() * 6, k: 0.8 + 0.4 * tr() }); for (let z = 2.4; z > -20; z -= 2.1) wood(4.55, z); for (let z = 2.4; z > -11; z -= 2.1) wood(-4.5, z); for (let x = 3.4; x > END; x -= 2.1) wood(x, -20.6); for (let x = -5.6; x > END; x -= 2.1) wood(x, -11.5);
  crown(F.m, [6, 6], [6, -22.4], 11, 1); crown(F.m, [6, -22.4], [END - 1, -22.4], 11, 2); crown(F.m, [-6, 6], [-6, -9.7], 13, 3); crown(F.m, [-6, -9.7], [END - 1, -9.7], 11, 4); crown(F.m, [-6, 6], [6, 6], 9, 5);
  // The ground. It's been walked flat, and it's as light as what's over it.
  const floor = (x0, x1, z0, z1, step, sh = 1.15) => { const [nx, nz] = [Math.round((x1 - x0) / step), Math.round((z1 - z0) / step)]; const at = (i, j) => [mix(x0, x1, i / nx), 0, mix(z0, z1, j / nz)]; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const q = [at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)]; at0(q[0][0] + 0.1, q[0][2]).m.quad('sand', ...q, { uv: q.map((p) => [p[0] / 1.6, p[2] / 1.6]), sh }); } };
  floor(-6, 6, -13.6, 6, 0.6); floor(END, 6, -22.4, -13.6, 0.6); floor(END, -6, -13.6, -9.7, 0.65); const near = PARTS - 6; floor(END - near * PART, END, -21.5, -10.5, 0.8, 1.7); floor(END - PARTS * PART, END - near * PART, -21.5, -10.5, 2, 1.7);
  // The path. One piece of it's the same as the next.
  for (let i = 0; i < PARTS; i++) { const x = END - i * PART; for (const [e, dx] of [[-1, -1], [1, -3]]) { const z = MID + e * 2.2; const K = parts[i < 6 ? 3 : 4]; const { m } = K; const [lx, ly, lz] = [x + dx, 1.96, z - e * 0.38]; L.push({ x: lx, y: ly, z: lz, i: 0.23, k: 0.32 });
    if (i < 9) { piece(K, 'fest lamp pole', lampPole, { a: x + dx, c: z, ry: e * PI / 2 }); piece(K, 'fest lantern 0', lantern(0), { a: lx, b: ly, c: lz }); piece(K, 'fest rail', rail(PART), { a: x - PART, c: z + e * 0.05 }); } else m.quad('glow', [lx, ly - 0.17, lz - 0.12], [lx, ly - 0.17, lz + 0.12], [lx, ly + 0.17, lz + 0.12], [lx, ly + 0.17, lz - 0.12], { sh: 0.42 }), m.quad('glow', [lx, ly - 0.17, lz + 0.12], [lx, ly - 0.17, lz - 0.12], [lx, ly + 0.17, lz - 0.12], [lx, ly + 0.17, lz + 0.12], { sh: 0.42 });
    if (i < 12) for (const [tx, tz, n] of [[-0.4, 1.7, 0], [-2.6, 2.6, 1]]) piece(K, `fest trunk ${n}`, trunk(7, 0.24, n), { a: x + tx, c: z + e * tz, ry: n * 2 + e, k: 0.85 + 0.2 * n }); } }
  for (const e of [-1, 1]) crown(parts[4].m, [END, MID + e * 5.6], [END - PARTS * PART, MID + e * 5.6], 1.15, 2.2, PART / 8);
  for (const p of parts) items.push(G.mesh(bake(p.m, L))); const mount = mountain(G, spec.seed); items.push(mount); const steam = puffs(G, hot); items.push(...steam.items);

  // The gate's two halves. shut: 0, open: 1
  const leaves = [-1, 1].map((e) => { const q = make(); piece({ m: q, P: (a, b, c) => [a, b, c] }, 'fest leaf', gateLeaf(1.1, 2.3), {}); const lit = lampsOf(0.035); lit.push({ x: 0.55, y: 2.1, z: -0.8, i: 0.9, k: 0.4 }); const it = G.mesh(bake(q, lit)); it.e = e; items.push(it); return it; });
  const swing = (k) => { for (const it of leaves) it.m = it.e < 0 ? mat4.at(-1.12, 0, GATE, -k * 1.45) : mat4.at(1.12, 0, GATE, PI + k * 1.45); }; swing(0);

  // What's to be won, and what she plays with. All of it's there from the beginning.
  const mesh1 = (it) => { it.on = false; items.push(it); return it; }; const games = [];
  for (const s of list) { if (!s.game) continue; const W = local(s); const g = { s, W, kind: s.kind, miss: 0, close: false, won: null, things: [] }; const thing = (id, a, y, c, more = {}) => { const p = prize(G, id); const its = p.items.map((it) => ({ it, m0: it.m || mat4.at(0, 0, 0, 0) })); for (const { it } of its) items.push(it); const o = { id, p, a, y, c, ry: 0, rx: 0, ...more, place() { const [x, yy, z] = W.at(o.a, o.y, o.c); const M = mat4.at(x, yy, z, s.ry + o.ry, o.rx); for (const q of its) q.it.m = mat4.mul(M, q.m0); }, show(on) { for (const q of its) q.it.on = on; } }; o.place(); g.things.push(o); return o; };
    if (s.kind === 'rings') { g.ring = mesh1(ring(G)); g.pegs = [-0.72, -0.24, 0.24, 0.72].map((a) => { const q = mesh(); const k = kit(q); k.block('plank', 0, 0.012, 0, 0.12, 0.024, 0.1, { r: 0.004, sh: 1 }); k.rod('wood', [[0, 0.02, 0], [0, 0.17, 0]], 0.011, { n: 7, sh: 1.6 }); k.lathe('wood', [[0.165, 0.011], [0.176, 0.008], [0.178, 0.0004]], { seg: 7, sh: 1.6 }); const it = G.mesh(q); items.push(it); const o = { a, it, place(y, c) { o.y = y; o.c = c; const [x, yy, z] = W.at(a, y, c); it.m = mat4.at(x, yy, z, s.ry); } }; o.place(0.755, -0.93); return o; }); const at = s.seed % 2 ? [0, 2] : [1, 3]; s.has.forEach((id, i) => { const p = g.pegs[at[i]]; p.has = thing(id, p.a, 0.757, -1.13, { ry: id === 'pillow' ? 0 : 0.1 }); }); }
    if (s.kind === 'cork') { g.cork = mesh1(corkOf(G)); g.gun = gun(G); s.has.forEach((id, i) => thing(id, i ? 0.42 : -0.46, i ? 1.02 : 1.42, -1.22, { hits: 2 })); g.tins = [[-0.95, 1.02], [-0.62, 1.02], [-0.2, 1.02], [0.95, 1.02], [0.18, 1.42], [0.55, 1.42], [0.9, 1.42], [-0.92, 1.42]].map(([a, y], i) => { const q = mesh(); const k = kit(q); if (i % 3 === 0) k.lathe('chrome', [[0, 0.036], [0.004, 0.039], [0.1, 0.039], [0.104, 0.036], [0.1035, 0.0004]], { seg: 14, sh: 1.1 }); else k.block(i % 2 ? 'card' : 'white', 0, 0.06, 0, 0.09, 0.12, 0.045, { r: 0.004, sh: i % 2 ? 1.3 : 0.9 }); k.box('dark', 0, 0.055, i % 3 === 0 ? 0.0395 : 0.0232, 0.05, 0.03, 0.001, { sh: 3, skip: 'newtb' }); const it = G.mesh(q); items.push(it); const o = { tin: true, a, y, c: -1.2, rx: 0, ry: 0.2 * (i % 3 - 1), wide: 0.09, tall: 0.12, hits: 1, it, place() { const [x, yy, z] = W.at(o.a, o.y, o.c); it.m = mat4.at(x, yy, z, s.ry + o.ry, o.rx); } }; o.place(); return o; }); }
    if (s.kind === 'scoop') { g.net = [scoop(G, false), scoop(G, true)].map(mesh1); g.balls = Array.from({ length: 9 }, (_, i) => { const it = ball(G, i); items.push(it); return { it, r: [0.17, 0.35, 0.47][i % 3], t: i * 0.78 + (i % 3) * 0.4, off: 0 }; }); const o = thing(s.has[0], 0, TUB.y, TUB.c); o.r = 0.34; o.t = 2.4; g.prize = o; const cr = make(); put({ m: cr, P: W.at }, 'fest crate', beerCrate, { a: 1.05, c: 0.2, ry: 0.2 }); const lit = lampsOf(0.05); const [x, , z] = W.at(0.4, 0, -0.2); lit.push({ x, y: 2.2, z, i: 1.1, k: 0.4 }); items.push(G.mesh(bake(cr, lit))); g.net.forEach((n, j) => { if (!j) for (let i = 0; i < 3; i++) { const q = { ...n, on: true }; const [px, py, pz] = W.at(1.0 + i * 0.05, 0.33 + i * 0.02, 0.18 + i * 0.03); q.m = mat4.at(px, py, pz, s.ry + 0.6 + i * 0.5); items.push(q); } }); }
    games.push(g); }
  const wall = (x0, x1, z0, z1) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, ry: 0 }); const shutter = wall(-1.3, 1.3, GATE - 0.05, GATE + 0.12);
  const walls = [wall(2, 4, -20, 3.6), wall(-4, -2, -14, 3.6), wall(END, -2, -14, -12), wall(END, 4, -20, -18), wall(-200, END, -20, -18), wall(-200, END, -14, -12), wall(-2.2, -1.25, 0.2, 0.55), wall(1.25, 2.2, 0.2, 0.55), wall(-2, 2, 3.4, 3.6), shutter];
  return { items, walls, bounds: [-60, 2, -18, 3.3], lights: L.filter((l) => l.z > -20 && l.x > END - 24).map((l) => ({ ...l, i: l.i * 3.2, far: 11, tube: true })), env: { amb: 0.12, fogK: 0.003, fogC: 0, fogS: 0.0025, dark: 0 }, even: true, sound: 'floor', steps: 0.7, ports: { in: { x: 0, z: 60, ry: PI, w: 2, h: 2.5 } }, next: {}, list, games, mount, steam, wheels: live, swing, shutter, hot };
}

// ───────────────────────── the games ─────────────────────────
// Each of them: { start(E, g), step(E, g, dt), act(E, g) (whatever the button does), name (of the button) }. They return what's been won, when it has been.
const PLAY = {
  // The ring goes from one side to the other in her hand, and it's thrown straight ahead from wherever it is.
  rings: { name: 'THROW', stand: 0.5, pitch: -0.3, go: 'PICK UP A RING',
    start(E, g) { g.t = 0; g.fly = null; g.ring.on = true; snd.play('rings', { v: 0.4 }); }, act(E, g) { if (g.fly) return; const a = this.a(g); const peg = g.pegs.reduce((q, p) => (Math.abs(p.a - a) < Math.abs(q.a - a) ? p : q)); g.fly = { t: 0, a, peg, hit: Math.abs(peg.a - a) < (g.close ? 0.2 : gentle() ? 0.15 : 0.11) }; }, a: (g) => 0.86 * Math.sin(g.t * (g.close ? 0.62 : gentle() ? 0.75 : 0.95)),
    step(E, g, dt) {
      const at = (a, y, c, rx = 0) => { const [x, yy, z] = g.W.at(a, y, c); g.ring.m = mat4.at(x, yy, z, g.s.ry, rx); }; const f = g.fly; if (!f) { g.t += dt; const a = this.a(g); at(a, 1.14 + 0.01 * Math.sin(g.t * 3), 0.02, 0.35); return null; }
      f.t += dt; const { peg } = f; const T = 0.55; const u = Math.min(1, f.t / T); const top = peg.y + 0.19; const to = f.hit ? mix(f.a, peg.a, ease(u)) : f.a; const end = f.hit ? top : peg.y + 0.02; if (u < 1) { at(to, mix(1.14, end, u) + 0.32 * Math.sin(PI * u), mix(0.02, peg.c, u), 0.35 * (1 - u) + (f.hit ? 0 : 0.3 * u)); return null; }
      const v = f.t - T; if (!f.down) { f.down = true; snd.play('rings', { v: f.hit ? 0.75 : 0.5, rate: f.hit ? 1 : 1.25 }); }
      if (f.hit) { const k = Math.min(1, v / 0.2); at(peg.a, mix(top, peg.y + 0.036, k * k), peg.c, 0.22 * Math.exp(-v * 6) * Math.sin(v * 24)); if (v > 0.75) { if (peg.has) return peg.has; return this.miss(E, g, 'There’s nothing at that one.'); } return null; }
      // It hits the board, and it rolls off of the back.
      const k = Math.min(1, v / 0.6); at(f.a + 0.12 * k, peg.y + 0.02 + 0.1 * Math.abs(Math.sin(k * PI * 1.5)) * (1 - k) - 0.7 * Math.max(0, k - 0.5) ** 2 * 4 * (g.close ? 0 : 1), peg.c - 0.36 * k * (g.close ? 0.4 : 1), 0.3 + 2 * k); if (v > 0.75) return this.miss(E, g); return null;
    }, miss(E, g, say) { g.fly = null; g.t += 0.4; missed(E, g, say); return null; },
    near(g) { for (const p of g.pegs) if (p.has) { p.place(0.86, -0.3); p.has.c = -0.5; p.has.y = 0.862; p.has.place(); } else p.place(0.755, -0.93); } },
  // The gun shoots where she's looking, and it moves a little, since she's breathing. Something that's heavy only rocks the first time.
  cork: { name: 'SHOOT', stand: 0.45, pitch: -0.12, go: 'PICK UP THE GUN', free: true,
    start(E, g) { g.t = 0; g.fly = null; E.carry([g.gun], { at: [0.16, -0.2, -0.42], ry: 0.05, rx: 0.03, k: 0.8 }); g.dot.hidden = false; },
    stop(E, g) { g.dot.hidden = true; g.cork.on = false; },
    aim(E, g) { const { cam } = E; const [a0, c0] = g.W.in(cam.x, cam.z); const w = wrap(cam.yaw + g.s.ry); return { a0, y0: cam.y, c0, w, p: cam.pitch }; },
    act(E, g) {
      if (g.fly) return; const q = this.aim(E, g); snd.play('cork', { v: 0.6 }); E.V.body.kick({ pitch: 0.03, f: -0.02 }); let best = null; for (const o of [...g.things, ...g.tins]) { if (o.gone) continue; const d = q.c0 - o.c; const a = q.a0 + Math.tan(q.w) * d; const y = q.y0 + Math.tan(q.p) * d / Math.cos(q.w); const wide = (o.wide || o.p.wide) / 2 + 0.035 + (g.close || gentle() ? 0.05 : 0); const tall = o.tall || o.p.tall; if (Math.abs(a - o.a) < wide && y > o.y - 0.05 && y < o.y + tall + 0.06) { const e = Math.abs(a - o.a); if (!best || o.c > best.o.c + 0.1 || e < best.e) best = { o, e, a, y }; } }
      const c = best ? best.o.c : -1.42; const d = q.c0 - c; g.fly = { t: 0, hit: best?.o || null, from: [q.a0 + 0.05, q.y0 - 0.09, q.c0 - 0.45], to: [q.a0 + Math.tan(q.w) * d, q.y0 + Math.tan(q.p) * d / Math.cos(q.w), c + 0.05] }; g.cork.on = true;
    },
    step(E, g, dt) {
      g.t += dt; const { cam } = E; if (!E.calm && !g.turn) { cam.yaw += 0.018 * Math.cos(g.t * 0.9) * dt; cam.pitch += 0.012 * Math.cos(g.t * 1.3 + 1) * dt; } for (const o of [...g.things, ...g.tins]) { if (o.fall == null) { if (o.rock > 0) { o.rock -= dt; o.rx = -0.25 * Math.sin(o.rock * 16) * o.rock; o.place(); } continue; } o.fall += dt; const u = o.fall; o.rx = -Math.min(2.2, u * 4); o.c = o.c1 - u * 0.5; o.y = o.y1 - Math.max(0, u - 0.12) ** 2 * 5; o.place(); if (o.y < 0.2 && !o.gone) { o.gone = true; if (o.tin) o.it.on = false; else o.show(false); snd.play(o.tin ? 'tin' : 'book', { v: 0.4, rate: 0.9 }); } }
      const f = g.fly; if (!f) return null; f.t += dt; const u = Math.min(1, f.t / 0.16); if (u < 1 || !f.done) { const [x, y, z] = g.W.at(mix(f.from[0], f.to[0], u), mix(f.from[1], f.to[1], u), mix(f.from[2], f.to[2], u)); g.cork.m = mat4.at(x, y, z, g.s.ry); }
      if (u >= 1 && !f.done) { f.done = true; const o = f.hit; if (!o) { snd.play('knock', { v: 0.16, rate: 1.5 }); } else { o.hits -= 1; snd.play('tin', { v: o.tin ? 0.6 : 0.4, rate: o.tin ? 1.1 : 0.7 }); if (o.hits <= 0 || g.close) { o.fall = 0; o.c1 = o.c; o.y1 = o.y; } else o.rock = 0.7; } }
      if (f.done && f.t < 0.6) { const v = f.t - 0.16; const [x, y, z] = g.W.at(f.to[0], f.to[1] + v * 0.4 - v * v * 5, f.to[2] + v * 0.8); g.cork.m = mat4.at(x, y, z, g.s.ry, v * 14); }
      if (f.t > 0.75) { g.cork.on = false; g.fly = null; const o = f.hit; if (o && !o.tin && o.fall != null) return o; if (!o) missed(E, g); else if (!o.tin) E.S.say('It moved. Once more.', { ms: 2200 }); } return null;
    },
    near(g) { g.things.forEach((o, i) => { if (o.fall != null) return; o.y = 0.862; o.c = -0.22; o.a = i ? 0.3 : -0.3; o.hits = 1; o.rx = 0; o.place(); }); } },
  // Everything in the tub goes around, and the paper gets whatever's under it.
  scoop: { name: 'SCOOP', stand: 0.3, pitch: -0.78, go: 'PICK UP A SCOOP',
    start(E, g) { g.t = 0; g.fly = null; g.net[0].on = true; }, stop(E, g) { for (const n of g.net) n.on = false; }, act(E, g) { if (!g.fly) { g.fly = { t: 0 }; } }, at: [0, TUB.c + 0.34],
    step(E, g, dt) {
      g.t += dt; const [a0, c0] = this.at; let y = TUB.y + 0.13 + 0.006 * Math.sin(g.t * 2); let tilt = 0; const f = g.fly;
      if (f) { f.t += dt; const t = f.t; const k = t < 0.24 ? ease(t / 0.24) : 1 - ease((t - 0.42) / 0.4); y = mix(y, TUB.y - 0.012, k); tilt = 0.14 * k; if (!f.got && t > 0.3) { f.got = true; snd.play('plop', { v: 0.6 }); const o = g.prize; const [a, c] = this.where(g, o); const reach = g.close ? 0.2 : gentle() ? 0.15 : 0.115; if (Math.hypot(a - a0, c - c0) < reach) { f.has = o; } else { let best = null; for (const b of g.balls) { const [p, q] = this.where(g, b); const d = Math.hypot(p - a0, q - c0); if (d < 0.1 && (!best || d < best.d)) best = { b, d }; } if (best) f.ball = best.b; else { g.net[0].on = false; g.net[1].on = true; } } }
        const held = f.has || f.ball; if (held && t > 0.3) { held.held = [a0, y + 0.012, c0]; } if (t > 1.0) { g.fly = null; if (f.has) return f.has; if (f.ball) { f.ball.held = null; f.ball.t += 2; } g.net[0].on = true; g.net[1].on = false; missed(E, g, f.ball ? 'It’s only a ball.' : null); } }
      const [x, yy, z] = g.W.at(a0, y, c0); for (const n of g.net) n.m = mat4.at(x, yy, z, g.s.ry, tilt); return null;
    },
    where(g, o) { if (o.held) return [o.held[0], o.held[2]]; if (o.still) return this.at; return [o.r * Math.sin(o.t), TUB.c + o.r * Math.cos(o.t)]; },
    // They go around whether she's there or not.
    drift(E, g, dt) { const p = g.prize; for (const b of [...g.balls, p]) { if (!b.held) b.t += dt * (b === p ? 0.72 : 0.3 + 0.9 * (0.55 - b.r)); const [a, c] = this.where(g, b); const y = b.held ? b.held[1] : TUB.y + (b === p ? 0.002 : 0.012) + 0.004 * Math.sin(E.t * 1.7 + b.t); if (b === p) { b.a = a; b.y = y; b.c = c; b.ry = b.t * 0.4; b.rx = b.held || E.calm ? 0 : 0.05 * Math.sin(E.t * 1.3); b.place(); } else { const [x, yy, z] = g.W.at(a, y, c); b.it.m = mat4.at(x, yy, z, b.t * 2); } } },
    near(g) { g.prize.still = true; for (const b of g.balls) if (b.r > 0.2) b.r = 0.5; g.prize.r = 0.34; } },
};
// After the third time she looks away for a moment, to get another one, and when she looks back somebody's put it closer. After that nobody can miss it.
function missed(E, g, say = null) { g.miss += 1; if (say) E.S.say(say, { ms: 2400 }); if (g.miss >= 3 && !g.close) g.turn = { t: 0, yaw: E.cam.yaw, pitch: E.cam.pitch }; }

// ───────────────────────── the night ─────────────────────────
export function festWidget(io, spec) {
  const begin = (E, g) => { const P = PLAY[g.kind]; E.C.walk = false; E.d.play = g; g.in = 0; g.from = { x: E.cam.x, z: E.cam.z, yaw: E.cam.yaw, pitch: E.cam.pitch }; P.start(E, g); E.W.drop(); };
  const leave = (E) => { const g = E.d.play; if (!g) return; const P = PLAY[g.kind]; P.stop?.(E, g); if (g.ring) g.ring.on = false; E.carry(null); g.fly = null; g.turn = null; E.d.play = null; E.C.walk = true; E.offer(null); E.d.lift = 1; };
  const opened = (E, s) => { if (E.d.open) return; E.d.open = E.t; s.walls.splice(s.walls.indexOf(s.shutter), 1); E.rewall(); const b = bearing(E.cam, 0, 0.35); snd.play('creak', { v: 0.4, pan: clamp(Math.sin(b), -0.8, 0.8), rate: 0.8 }); };
  const winning = (E, s, o) => { const g = E.d.play; leave(E); o.show(false); for (const q of g.things) if (q !== o && q.held) q.held = null; E.d.won = o.id; E.carry(o.p.items, o.p.hand); snd.play('chime', { v: 0.4 }); opened(E, s); E.d.wonAt = E.t; E.W.say('I won it. It’s mine anyway.'); };
  return maze(io, spec, {
    label: 'A lane at night with stalls on both sides and paper lanterns over it. Nobody’s there.', start: 'lane', from: { x: 0, z: -0.9, yaw: 0, pitch: 0.02 }, speed: 1.7, glass: { x: 1.72, z: -1.35 },
    segs: { lane: (E) => { const s = lane(E, spec); const say = (k, ...l) => { if (E.d[k]) return; E.d[k] = true; E.W.say(...l); };
      s.step = (_, dt, now) => {
        const { cam } = E; for (const g of s.games) if (g.kind === 'scoop') PLAY.scoop.drift(E, g, dt); s.steam.step(cam, E.t, E.calm); if (!E.calm) for (const f of s.wheels) f(E.t);
        // The path. She's put back by one piece of it, while she can't see the end of the stalls, and not even that's something she could see.
        if (cam.x < END - 13 && Math.abs(wrap(cam.yaw + PI / 2)) < 0.75) { cam.x += PART; E.d.back = (E.d.back || 0) + 1; } s.mount.m = mat4.at(cam.x, 0, cam.z);
        const far = clamp((-cam.x - 2) / 14, 0, 1); E.d.music?.set({ v: 0.1 + 0.16 * far, pan: 0.6 * Math.sin(bearing(cam, -90, MID)) }); E.d.gen?.set({ v: 0.34 / (1 + 0.12 * dist(cam, 2.35, -0.75) ** 2), pan: 0.8 * Math.sin(bearing(cam, 2.35, -0.75)) });
        if (E.t > 1.6) say('hot', 'It’s warm down here.', 'I’m hungry.'); if (cam.x < END - 5) say('hill', 'There isn’t a mountain in Fuchū.'); if (E.d.back > 4) say('far', 'It isn’t getting any closer.');
        // A way out for whoever hasn't won anything after all this time.
        if (!E.d.won && E.t > 300) for (const g of s.games) if (!g.close && g !== E.d.play && dist(cam, ...g.W.at(0, 0, 0).filter((v, i) => i !== 1)) > 6) { g.close = true; PLAY[g.kind].near(g); } if (!E.d.open && E.t > 420) { opened(E, s); E.W.say('The gate’s open. I heard it.'); } if (E.t > 485) { E.end({ won: E.d.won || null }); return; }
        if (E.d.open && E.t - E.d.open < 2.4) s.swing(ease((E.t - E.d.open) / 2)); if (E.d.open && cam.z > 1.5) { E.end({ won: E.d.won || null }); return; }
        const g = E.d.play; if (g) { play(E, s, g, dt); return; } if (E.d.lift > 0) { E.d.lift -= dt; cam.pitch += (-0.04 - cam.pitch) * (1 - Math.exp(-dt * 4)); }
        if (E.d.won) { E.offer(null); if (E.t - E.d.wonAt > 14) say('home', 'The gate’s open. I heard it.'); return; }
        if (!E.d.open && cam.z > -0.75 && Math.abs(wrap(cam.yaw - PI)) < 0.9) { E.offer('OPEN THE GATE', () => { snd.play('rattle', { v: 0.6, take: 1 }); E.S.say(E.d.tried ? 'It’s still shut.' : 'It’s shut. There isn’t a lock on it.', { ms: 3400 }); E.d.tried = true; }); return; }
        let best = null; for (const q of s.games) { const [a, c] = q.W.in(cam.x, cam.z); const w = Math.abs(wrap(cam.yaw + q.s.ry)); if (Math.abs(a) < 1.25 && c > -0.1 && c < 1.7 && w < 1.0 && (!best || c < best.c)) best = { q, c }; if (!q.said && Math.abs(a) < 1.6 && c > 0 && c < 2.6 && w < 1.1) { q.said = true; E.W.say(MINE[q.s.has[q.s.seed % q.s.has.length]]); } }
        if (best) E.offer(PLAY[best.q.kind].go, () => begin(E, best.q)); else { E.offer(null); if (E.t > 75 && !E.d.began) say('idle', 'You can win things at some of these. Around the corner.'); }
      };
      const play = (_, seg, g, dt) => {
        const P = PLAY[g.kind]; const { cam } = E; E.d.began = true; g.in += dt; const [x, , z] = g.W.at(0, 0, P.stand); const k = ease(g.in / 0.7); if (g.in < 0.75) { cam.x = mix(g.from.x, x, k); cam.z = mix(g.from.z, z, k); cam.yaw = g.from.yaw + wrap(-g.s.ry - g.from.yaw) * k; cam.pitch = mix(g.from.pitch, P.pitch, k); } else { cam.x = x; cam.z = z; }
        const w = wrap(cam.yaw + g.s.ry); if (g.turn) { const T = g.turn; T.t += dt; const side = g.kind === 'scoop'; const q = ease(T.t / 0.55) * (1 - ease((T.t - 0.95) / 0.55)); cam.yaw = -g.s.ry + (side ? 1.95 * q : wrap(T.yaw + g.s.ry) * (1 - q)); cam.pitch = side ? mix(P.pitch, -0.6, q) : mix(P.free ? T.pitch : P.pitch, -1.35, q); if (g.kind === 'cork') cam.pitch = mix(T.t < 0.9 ? T.pitch : -0.3, -1.35, q); if (T.t > 0.72 && !g.close) { g.close = true; P.near(g); snd.play('scrape', { v: 0.22, take: 2 }); } if (T.t > 1.5) { g.turn = null; E.W.say('It was further away.'); } }
        else if (g.in >= 0.75) { const lim = P.free ? 0.62 : 0.3; cam.yaw = -g.s.ry + clamp(w, -lim, lim); cam.pitch = clamp(cam.pitch, P.pitch - 0.4, P.pitch + 0.4); }
        const got = P.step(E, g, dt); if (got) { winning(E, seg, got); return; } if (g.in > 0.75 && !g.fly && !g.turn) E.offer(P.name, () => P.act(E, g), 'PUT IT DOWN', () => leave(E)); else E.offer(null);
      };
      E.d.shoot = () => { const g = E.d.play; if (g && g.in > 0.75 && !g.fly && !g.turn) PLAY[g.kind].act(E, g); };
      return s; } },
    begin(E) {
      drone.set(null, 2); snd.ready('matsuri', 'insects', 'generator', 'cork', 'tin', 'rings', 'plop', 'creak', 'rattle', 'chime'); const bed = snd.loop('insects', { v: 0.3 }); E.d.music = snd.loop('matsuri', { v: 0.12 }); E.d.gen = snd.loop('generator', { v: 0.25 }); E.V.onEnd(() => { for (const l of [bed, E.d.music, E.d.gen]) l?.stop?.(0.6); });
      const dot = h('div'); Object.assign(dot.style, { position: 'absolute', left: '50%', top: '50%', width: '13px', height: '13px', margin: '-8px 0 0 -8px', border: '2px solid #fff', borderRadius: '50%', boxShadow: '0 0 0 2px #000', pointerEvents: 'none', zIndex: 3 }); dot.hidden = true; E.root.append(dot); for (const g of E.cur.games) g.dot = dot;
      // Once the mouse is hers, a click does the same as the button.
      const click = (e) => { if (!e.button && document.pointerLockElement === E.V.cv) E.d.shoot?.(); }; document.addEventListener('mousedown', click); E.V.onEnd(() => document.removeEventListener('mousedown', click));
    },
  });
}

// ───────────────────────── in words ─────────────────────────
const WORDS = {
  rings: { see: (l) => `There are four pegs on a board at this one, and a pile of rope rings. ${l}`, go: 'THROW A RING', miss: ['It hits the board and rolls off the back.', 'It lands on the peg next to it. There’s nothing at that one.', 'You miss again, and you bend down for another ring. When you look up the peg’s right in front of you on the table.'], hit: 'It goes over the peg and you can hear it hit the wood.' },
  cork: { see: (l) => `There’s a gun on the table with a cork in it, and two shelves. ${l}`, go: 'SHOOT', miss: ['The cork hits the cloth at the back.', 'You hit a tin, and it falls off the shelf. You don’t want the tin.', 'You miss again, and you look down to find another cork. When you look up they’ve been moved from the shelf to the table.'], hit: 'It tips over backward and you hear it land.' },
  scoop: { see: (l) => `There’s a tub of water with rubber balls going around in it, and a scoop made out of paper. ${l}`, go: 'SCOOP', miss: ['You get a ball.', 'The paper tears.', 'That one tears too, and you turn around to get another. When you turn back it’s stopped going around, and it’s floating right in front of you.'], hit: 'You get under it, and the paper holds.' },
};
const LIE = { pillow: 'Your pillow’s there.', clock: 'Your alarm clock’s there.', boot: 'One of your boots is there.', bowl: 'The bowl from your altar’s there.', rosary: 'Your beads are there.' };
export function festText(io, spec = {}) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THE FESTIVAL', [say, acts])); const games = plan(spec.seed || 1).filter((s) => s.game); let hill = false; const miss = {};
    const show = (lines, buttons) => { clear(say); clear(acts); say.append(...lines.map((l) => (typeof l === 'string' ? h('p', l) : l))); acts.append(...buttons.map(([t, f]) => btn(t, f, { cls: 'pixel' }))); };
    const end = (won) => { drone.cut(); clear(io.stage); resolve({ won }); }; const up = (back) => { hill = true; show(['Past the last stall the lanterns don’t stop. They go on along a path, and then up the side of a mountain, back and forth, all the way to the top of it.', 'You walk toward it for a while. When you turn around, the stalls are right behind you.', flatWhisper('There isn’t a mountain in Fuchū.')], [['GO BACK', back]]); };
    const lane2 = () => show(['The lane turns left, and there are more stalls. You can hear drums from somewhere. At three of the stalls there’s something to win.'], [...games.map((g) => [`GO TO THE ${{ rings: 'RINGS', cork: 'CORK GUN', scoop: 'TUB' }[g.kind]}`, () => at(g)]), ...(hill ? [] : [['WALK ON', () => up(lane2)]])]);
    const at = (g, more = null) => { const W = WORDS[g.kind]; show([W.see(g.has.map((x) => LIE[x]).join(' ')), ...(more ? [more] : [flatWhisper(MINE[g.has[0]])])], [...(g.has.map((x) => [g.has.length > 1 ? `${W.go} AT THE ${NAMES[x].toUpperCase()}` : W.go, () => { const n = miss[g.id] || 0; if (n < 3) { miss[g.id] = n + 1; snd.play('rings', { v: 0.4 }); at(g, W.miss[n]); } else won(x, W.hit); }])), ['TRY ANOTHER STALL', lane2]]); };
    const won = (x, hit) => { snd.play('chime', { v: 0.4 }); const go = () => show([hit, `You’ve got your ${NAMES[x]} in your hands. Behind you, a long way back, you hear the gate open.`], [...(hill ? [] : [['WALK ON', () => up(go)]]), ['GO HOME', () => end(x)]]); go(); };
    show(['It’s a lane with stalls on both sides and paper lanterns hanging over it. There are noodles frying on a hot plate, and nobody’s turning them.', 'The gate shuts behind you. You push it, and it won’t open again.', flatWhisper('It’s warm down here.')], [['WALK DOWN THE LANE', lane2]]);
  });
}
