// Before the eighth night (docs/khan/HORROR7.md, HORROR8.md): she goes out for a run before it's light, and she goes into
// the first bend, and it doesn't end. It gets tighter. The rails come in, and the hedges go up, and after a while she can
// touch both sides, and it's still going left.
//
// It never comes out anywhere. The way out is to turn around: the straight's right behind her, and so is the gate.
//
// The bend's always one circle, all the way around her, and it's the circle that shrinks, a little with every meter that
// she runs. So there's never a piece of it that's the wrong size. The pieces are all the same, and they're bent into
// shape on the card (gl.js track). When it's as small as it gets, the straight's put on the end of it behind her back.
// From out there it's two hedges that go around to the left and on into the fog. The rest of the circle isn't there, and
// nobody can tell, because it's further around than anybody can see (SIGHT). Once she's outside and none of it's in the
// picture, it's an ordinary bend again. Nothing that's next to her moves when it does.
//
// She goes past the same place again and again, and it's sooner every time (docs/khan/HORROR12.md): it's 13 seconds the first
// time, and 3 in the end. Her towel's over the rail there and her water's on the post, and it's never quite how it was. On
// the other side of the circle there's something else, and there are two more things that are different, and they aren't
// the same ones every run. A place (spot) stays where it is on the grass until she's half a circle past it, and then it's
// in front of her, so it's never seen moving. Somebody's running on the other side of the hedge, and it's her.
import { h, win, clear, btn, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { still } from './shimmer.js';
import { mat4 } from './gl.js';
import { mesh, seeded } from './places.js';
import { at } from './models.js';
import * as O from './outdoor.js';
import { towel, scrap } from './cloth.js';
import { whispers, flatWhisper } from './whisper.js';
import { TAU, clamp, ease, wrap, supported3d, open3d, controls, sayer, fullscreen, coarse, keysLine, loud } from './view.js';

const FIRST = 24; const LONG = 299;                        // meters: the straight before it · where it's as tight as it gets
const WIDE = [3.2, 0.46]; const TALL = [1.05, 3.35]; const FLARE = 5; const RISE = 9; const GATE = 15; const SIGHT = 2.2; const TAIL = 14; const HERS = 9; const SOFT = 4.6; // HERS: how far in front of the bend she left her towel. SOFT: the hedges are so close that their leaves jump by more than their own size from one picture to the next while she runs, and that flickers all over. So they get blurry then
// The circle's as wide as any other bend at first, it's half of that after a few seconds, and then it only ever loses a little.
const radius = (run) => { const q = Math.max(0, run - FIRST); return 1.4 + 10.6 * (1 - clamp(q / (LONG - FIRST), 0, 1)) ** 0.8 + 14 * Math.exp(-((q / 24) ** 1.6)); };
const shape = (run) => { const t = clamp((run - FIRST) / (LONG - FIRST), 0, 1); const r = radius(run); return { r, wide: WIDE[1] + (WIDE[0] - WIDE[1]) * (1 - Math.exp(-(r - 1.4) * 0.22)), tall: TALL[0] + (TALL[1] - TALL[0]) * ease((t - 0.08) / 0.62), close: 0.3 * ease((t - 0.3) / 0.6) }; };
const SAYS = [[46, 'It’s left-handed, and then it’s the straight.']];
const HELP = 'That’s the timing gate.';
const OUT = 'I’ve only been running for a minute.';

// So many meters of it: grass, and a rail and a hedge on both sides, and the hedge has got a front, a top and a back. A normal that's longer than 1.55 doesn't get
// any lines drawn where it turns (gl.js id), or there'd be a few of them going up the hedge wherever she looks.
// x is 10 and how far it is outside the edge. y over 5 is how much of the hedge's height (gl.js). rail, hedge: [side, from, to],
// what's missing of it, in meters. bare: there isn't a hedge on that side at all.
const ROUND = [[10.05, 0.98, 10.05, 1.05, [0.85, 0.95], -2, 0], [10.05, 1.05, 10.066, 1.07, [1.02, 1.12], -1.5, 1.3], [10.066, 1.07, 10.104, 1.07, [1.2, 1.2], 0, 2], [10.104, 1.07, 10.12, 1.05, [1.05, 0.85], 1.5, 1.3], [10.12, 1.05, 10.12, 0.98, [0.7, 0.6], 2, 0]]; // what the rail looks like from the end of it. There's no ink in between, because it's round
function piece(G, len, n, shade, { rail = [], hedge = [], bare = 0 } = {}) {
  const m = mesh(); const q = (mat, a, b, c, d, w, l, v0, sh, nr) => { const uv = [[v0 / 2.4, 0], [v0 / 2.4, w / 2.4], [(v0 + l) / 2.4, w / 2.4], [(v0 + l) / 2.4, 0]]; m.tri(mat, a, b, c, uv[0], uv[1], uv[2], [sh[0], sh[1], sh[1]], nr); m.tri(mat, a, c, d, uv[0], uv[2], uv[3], [sh[0], sh[1], sh[0]], nr); };
  const gone = ([side, from, to], s, v) => side === s && v > from && v < to;
  for (let j = 0; j < n; j++) {
    const [a, b] = [-len * j / n, -len * (j + 1) / n]; const l = len / n; const v = len * j / n; const sh = shade((v + l / 2)); q('lawn', [-10.5, 0, a], [10.5, 0, a], [10.5, 0, b], [-10.5, 0, b], 4.4, l, v, [sh, sh], [0, 1, 0]);
    for (const s of [-1, 1]) {
      const strip = (mat, x0, y0, x1, y1, w, k, nr) => q(mat, [s * x0, y0, a], [s * x1, y1, a], [s * x1, y1, b], [s * x0, y0, b], w, l, v + (s > 0 ? 1.1 : 0), k, nr);
      if (s === bare) { /* the one next to it has it */ } else if (gone(hedge, s, v + l / 2)) q('lawn', [s * 10.42, 0, a], [s * 11.5, 0, a], [s * 11.5, 0, b], [s * 10.42, 0, b], 1.1, l, v, [0.6, 0.6], [0, 1, 0]);
      else { strip('lawn', 10.42, 0, 10.48, 7, 2.6, [0.34, 0.64], [-1.6 * s, 0, 0]); strip('lawn', 10.48, 7, 10.85, 7.05, 0.4, [0.7, 0.78], [0, 1, 0]); strip('lawn', 10.85, 7.05, 11.2, 6.98, 0.4, [0.78, 0.66], [0, 1, 0]); strip('lawn', 11.26, 0, 11.2, 6.98, 2.6, [0.3, 0.56], [1.6 * s, 0, 0]); }
      if (!gone(rail, s, v + l / 2)) { for (const [x0, y0, x1, y1, k, a, b] of ROUND) strip('white', x0, y0, x1, y1, 0.05, k, [s * a, b, 0]); }
    }
  }
  // Where the hedge has been cut you can see into it.
  if (hedge.length) for (const [v, nr] of [[hedge[1], -1], [hedge[2], 1]]) { const s = hedge[0]; q('lawn', [s * 10.42, 0, -v], [s * 10.48, 7, -v], [s * 11.2, 6.98, -v], [s * 11.26, 0, -v], 1.7, 0.8, v, [0.4, 0.7], [0, 0, nr]); }
  for (let z = -0.75; z > -len; z -= 1.5) for (const s of [-1, 1]) { const top = rail[0] === s && -z > rail[1] && -z < (rail[1] + rail[2]) / 2 ? 0.37 : 0.98; const [x0, x1, za, zb] = [10.06, 10.11, z + 0.025, z - 0.025]; const f = (a, b, nr, k) => q('white', [s * a[0], 0, a[1]], [s * a[0], top, a[1]], [s * b[0], top, b[1]], [s * b[0], 0, b[1]], 1, 0.05, 0, [0.5 * k, k], nr); f([x0, za], [x0, zb], [-s, 0, 0], 0.85); f([x0, za], [x1, za], [0, 0, 1], 0.7); f([x0, zb], [x1, zb], [0, 0, -1], 0.7); f([x1, za], [x1, zb], [s, 0, 0], 0.5);
    // What the rail's screwed to: a sleeve around it, over the post.
    if (top > 0.9) { const [ya, yb] = [z + 0.045, z - 0.045]; const g = (a, b, nr, k) => q('white', [s * a[0], a[1], ya], [s * b[0], b[1], ya], [s * b[0], b[1], yb], [s * a[0], a[1], yb], 0.1, 0.09, 0, k, nr); g([10.0478, 0.955], [10.0478, 1.051], [-s, 0, 0], [0.5, 0.78]); g([10.0478, 1.051], [10.0652, 1.0722], [-s * 0.75, 0.65, 0], [0.8, 0.95]); g([10.0652, 1.0722], [10.1048, 1.0722], [0, 1, 0], [1, 1]); g([10.1048, 1.0722], [10.1222, 1.051], [s * 0.75, 0.65, 0], [0.8, 0.6]); } }
  return G.mesh(m);
}
const lay = (m, key, build, o) => O.put({ m, P: (a, b, c) => [a, b, c] }, key, build, o);
// The timing gate: two posts with a box on each of them, and a small light.
function gate(G) {
  const m = mesh(); for (const s of [-1, 1]) { lay(m, 'bend gate', O.timingPost, { a: s * 2.7, side: s }); } return G.mesh(m);
}
// A lamp on a pole, out behind the hedge next to the gate. It hangs over toward the track.
function lampPost(G) {
  const m = mesh(); lay(m, 'bend lamp', O.trackLamp); return G.mesh(m);
}
// What's at her place. x is how far outside the edge of the grass it is, and the rail's top is at 1.07.
const HER = {
  post(m) { lay(m, 'bend post', O.railPost(0.085)); },
  bottle(m) { lay(m, 'bend bottle', O.waterBottle); },
  // A white towel that she threw over the rail, and that's how it fell (cloth.js). The second time it isn't quite where it was.
  over(m) { towel(m, 'over', at(0, 0, 0)); }, askew(m) { towel(m, 'over2', at(0, 0, 0)); },
  // It's slid off, nearly. There's only a corner of it left behind the rail.
  slid(m) { towel(m, 'slid', at(0, 0, 0)); },
  // On the grass.
  heap(m) { towel(m, 'heap', at(0, 0.004, 0), { sh: 0.85 }); }, heap2(m) { towel(m, 'heap2', at(0, 0.004, 0), { sh: 0.85 }); },
  // Two meters of the rail are down. One end of it's still on.
  bits(m) { lay(m, 'bend bit', O.railBit(1.66), { a: -0.1, b: 0.578, c: -1.137, ry: 0.23, rx: -0.66, sh: 0.95 }); for (const [z, d] of [[-0.45, -1], [-2.55, 1]]) for (const [y, l] of [[0.99, 0.05], [1.018, 0.12], [1.05, 0.08]]) m.box('white', 0.085, y, z + d * l / 2, 0.06, 0.022, l, { sh: 1 }); m.box('white', 0.085, 0.4, -0.75, 0.025, 0.09, 0.03, { rz: 0.2, sh: 0.9 }); for (const [x, z, l, a] of [[-0.45, -0.9, 0.22, 0.9], [-0.3, -2.3, 0.3, 2.2], [0.2, -1.6, 0.16, 0.3]]) m.box('white', x, 0.02, z, 0.05, 0.03, l, { ry: a, sh: 0.9 }); },
  // What's left of somebody else's towel. It's next to where the rail broke off.
  scrap(m) { scrap(m, at(0, 0, 0), { sh: 0.8 }); },
  // How far it is to the finish. There's a bar for every furlong that's left.
  ...Object.fromEntries([0, 1, 2, 3, 4].map((n) => [`pole${n}`, (m) => { lay(m, `bend pole${n}`, O.furlong(n)); }])),
};
// Her marks in the grass, three meters of them, with so many times that she's been by. The grass is torn where her spikes went in,
// and after enough times there's a line of dirt. x is how far from the middle they are.
function marks(G, times, r) {
  const m = mesh(); const mark = (mat, x, z, w, l, a, sh, uv) => { const s = Math.sign(x) || 1; const P = (i, j) => { const [p, q] = [i * w, j * l]; return [s * (10 + Math.max(0, s * (x + p * Math.cos(a) - q * Math.sin(a)))), 0, -z - q * Math.cos(a) - p * Math.sin(a)]; }; m.quad(mat, P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), { uv, sh }); };
  for (let k = 0; k < times; k++) { const way = (r() - 0.5) * 0.62 * Math.min(1, k * 0.5); let foot = k % 2; for (let z = 0.3 + r() * 1.1; z < 2.75; z += 1 + r() * 0.35) { foot ^= 1; let x = way + (foot ? 0.15 : -0.15) + (r() - 0.5) * 0.06; if (Math.abs(x) < 0.12) x = 0.12 * Math.sign(x || 1); const a = (r() - 0.5) * 0.3; mark('shade', x, z, 0.15, 0.3, a, 1.05, [0, 0, 1, 1]); mark('boot', x, z, 0.062, 0.16, a, 0.95, foot ? [0, 0, 1, 1] : [1, 0, 0, 1]); } }
  return G.mesh(m, { decal: true });
}
const rot = (x, z, a) => { const [c, s] = [Math.cos(a), Math.sin(a)]; return [x * c - z * s, x * s + z * c]; };

// ───────── what's different ─────────
// What's at her place each time that she goes by it: [what, which side (1 is the outside, 0 is the middle), how far outside the
// edge, how far along, how high, how it's turned]. The first one's how she left it. After that it's one of each row.
const ON = ['bottle', 1, 0.085, 0, 1.196]; const OVER = ['over', 1, 0, 0.62]; const SLID = ['slid', 1, 0, 0.62]; const ASKEW = ['askew', 1, 0, 0.62];
const LEFT = [
  [[OVER, ON]],
  [[SLID, ON], [ASKEW, ['bottle', 1, -0.34, 0.12, 0.041, 0.7, 1]]],
  [[SLID, ['bottle', 1, -0.4, -0.25, 0.041, 0.5, 1]], [['heap', 1, -0.42, 0.7, 0, 0.4], ['bottle', 1, -0.3, -0.2, 0.041, -0.5, 1]]],
  [[['heap2', -1, -0.44, 0.3, 0, 2.2], ['bottle', 1, -0.3, 0.1, 0.041, 0.9, 1]], [['askew', -1, 0, 0.3, 0, Math.PI], ON]],
  [[ON], [['bottle', 0, 0.3, 0.2, 0]]],
  [[ON], [['bottle', 1, -0.2, 0.1, 0.041, 0.6, 1]]],
  [[]],
];
const PLACES = ['rail', 'gap', 'pole']; const REST = ['marks', 'lamp', 'crickets'];
const pick = (l) => l[Math.floor(Math.random() * l.length)];

export function bendWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve(null));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d('A track before it gets light, with a white rail down each side of it. There’s a towel over the rail and a bottle on the post next to it.'); if (!V) { resolve(instead()); return; }
    const { G } = V; const cam = { x: 0, y: 1.52, z: 0, yaw: 0, pitch: -0.05, roll: 0, fov: 1.16 }; const S = sayer(); const W = whispers(io, V, S); const C = controls(V, cam);
    const env = { amb: 0.04, fogK: 0.05, fogC: 0, fogS: 0.0035, snow: 0, sky: true }; const scene = { items: [], lights: [], env, cam, hand: null };
    const stripe = (v) => (v % 6 < 3 ? 1.1 : 0.84); const big = piece(G, 6, 16, stripe); const small = [1.1, 0.84].map((k) => piece(G, 1.5, 10, () => k)); const post = gate(G); const post2 = { ...post }; const lamp = lampPost(G);
    // This time. One of the three isn't there.
    const none = pick(REST);
    const what = { place: spec.place || pick(PLACES), rest: spec.rest || REST.filter((x) => x !== none), left: LEFT.map(pick) };
    const thing = {}; const make = (n) => { const m = mesh(); HER[n](m); return G.mesh(m); }; const use = (n) => (thing[n] ||= make(n)); const cut = {}; const three = (k, o) => (cut[k] ||= [0, 3].map((v0) => piece(G, 3, 20, () => stripe(v0), o)));
    for (const n of ['post', 'bottle', ...new Set(what.left.flat().map((q) => q[0]))]) use(n); if (what.place === 'rail') { use('bits'); use('scrap'); three('rail', { rail: [1, 0.45, 2.55] }); } else if (what.place === 'gap') { three('gap', { hedge: [1, 0.5, 2.5] }); three('bare', { bare: -1 }); thing.over2 = { ...thing.over }; thing.bottle2 = { ...thing.bottle }; thing.post2 = { ...thing.post }; } else for (const n of [0, 1, 2, 3, 4]) use(`pole${n}`);
    const trod = what.rest.includes('marks') ? [1, 2, 4, 8, 14].map((n, i) => [0, 1, 2].map((j) => marks(G, n, seeded(i * 7 + j * 31 + 3)))) : null; const cells = new Map();
    // u: how far along it she is, and u0 is where the bend starts. dir: which way it's going where she is. run: every meter
    // she's done in the bend, either way, and that's what makes it smaller. round: how far around she is, all together.
    let u = 2.5; let u0 = FIRST; let lat = 0; let dir = 0; let run = FIRST; let round = 0; let at = 'in'; let v = 0; let vs = 0; let gone = 0; let foot = 0; let tight = 0; let beep = 2; let over = false; let F = shape(0); let small1 = false; let way = 1; const pose = [0, 0, 0]; const calm = still(); let song = null; const log = [];
    const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'run'], ['mouse', 'look']]); root.append(V.box, S.el, keys, h('div.k3-btns', fullscreen(V)), C.pad); setTimeout(() => keys.classList.add('gone'), 9000);
    const end = async () => { if (over) return; over = true; C.walk = C.look = false; C.release(); snd.play('key', { v: 0.8, rate: 1.7 }); W.say(OUT); await sleep(2600); root.classList.add('k3-black'); await sleep(1200); W.stop(); V.close(); clear(io.stage); loud(0.6); resolve(null); };
    const half = (s) => WIDE[0] + (F.wide - WIDE[0]) * (s > 0 ? 1 : ease(1 + s / FLARE));
    const move = (dt) => {
      const c = C.read(); cam.yaw = wrap(cam.yaw + c.turn * dt * 1.9); const s = u - u0; const k = s > 0 ? 1 / F.r : 0; const rel = wrap(cam.yaw - dir); const q = Math.hypot(c.f, c.s) || 1;
      // She's as fast as ever until there's hardly any room left. With less motion she doesn't go around faster than that.
      const max = over ? 0 : Math.min(1.7 + 4.9 * (1 - Math.exp(-(half(s) - WIDE[1]) * 1.8)), calm && s > 0 ? 1.2 * F.r : 9); const want = max * (c.run ? 1.08 : 1); v += (c.f / q * want - v) * (1 - Math.exp(-dt * 3.2)); vs += (c.s / q * want * 0.6 - vs) * (1 - Math.exp(-dt * 6));
      const ahead = Math.cos(rel) * v - Math.sin(rel) * vs; const across = Math.sin(rel) * v + Math.cos(rel) * vs; const m = Math.max(0.35, 1 + lat * k); let ds = ahead * dt / m; if (at === 'in' && u + ds < 1.5) ds = 0; const room = Math.max(0.06, half(s + ds) - 0.3); const l2 = clamp(lat + across * dt, -room, room);
      // She goes along the arc of it, and a step that's half in the bend and half on the straight is two steps.
      let turn = 0; const step = (e, across2) => { const a = u - u0 + e / 2 > 0 ? e / F.r : 0; const m2 = a ? Math.max(0.35, 1 + lat / F.r) : 1; const mid = dir - a / 2; cam.x += Math.sin(mid) * e * m2 + Math.cos(mid) * across2; cam.z += -Math.cos(mid) * e * m2 + Math.sin(mid) * across2; u += e; dir = wrap(dir - a); turn += a; if (a && (at === 'in' || at === 'around')) run += Math.abs(e); };
      if (s * (s + ds) < 0) { step(-s, 0); step(s + ds, l2 - lat); } else step(ds, l2 - lat); lat = l2; if (ds) way = Math.sign(ds); round = at === 'in' && u < u0 ? 0 : round + turn;
      // Her legs know the way. The bend turns her, too, whichever way she's going.
      if (Math.abs(Math.cos(rel)) > 0.2) cam.yaw = wrap(cam.yaw - turn);
      const w = Math.hypot(ahead, across) * dt; gone += w; const reach = 1.15 + Math.abs(v) * 0.06; const hard = clamp((Math.abs(v) - 1.8) / 2.4, 0, 1); V.body.gait({ phase: Math.min(1, gone / reach), foot, speed: w / Math.max(dt, 1e-3), side: vs, run: hard }); if (gone > reach) { gone = 0; foot ^= 1; V.body.fall({ foot, run: hard }); snd.play('snow', { v: 0.2, rate: 1.25, pan: foot ? 0.12 : -0.12 }); other(rel); }
      cam.y = 1.52; return wrap(cam.yaw - dir);
    };
    // Somebody's running on the other side of the hedge. It's her own steps, a little late, and they get louder as it gets smaller.
    const other = (rel) => { const s = u - u0; if (round < 4 || s < -1 || at === 'over') return; const k = clamp((9.6 - F.r) / 7.5, 0, 1); snd.play('snow', { v: 0.035 + 0.1 * k, rate: 1.25, pan: -0.72 * Math.cos(rel), far: 1100 + 1700 * k, at: 0.42 }); };
    // Where something is that's so far along it. pose: the place where the bend starts, worked out from where she is.
    const where = (s, x = 0) => { const k = 1 / F.r; const a = s > 0 ? s * k : 0; const g = s > 0 ? [-F.r + (F.r + x) * Math.cos(a), -(F.r + x) * Math.sin(a)] : [x, -s]; const [X, Z] = rot(g[0], g[1], pose[2]); return { x: pose[0] + X, z: pose[1] + Z, yaw: pose[2] - a }; };
    const edge = () => Math.atan(Math.tan(cam.fov / 2) * V.cv.width / Math.max(1, V.cv.height)) + 0.14 + V.body.spill; const sees = (p) => Math.abs(wrap(Math.atan2(p.x - cam.x, -(p.z - cam.z)) - cam.yaw)) < edge();

    // The places that she goes by. on: how far around it is, once in every circle. u: where that is on the grass this time. n: how
    // many times it's been different. How far it is to there is worked out ahead, since the circle's smaller by then.
    const ahead = (a, q = run) => { let x = 0; while (a > 0 && x < 260) { a -= 0.2 / radius(q + x); x += 0.2; } return x; };
    const spot = (on, from, x) => ({ on, x, u: from, n: 0, by: false, was: 1 }); const hers = spot(0, FIRST - HERS, 3); const its = spot(Math.PI, FIRST + ahead(Math.PI, FIRST), 3); const post0 = -FIRST + 5; const light = spot(-0.75, FIRST + post0 - 1.5, 6);
    const spots = { hers, its, light };
    const pass = () => { for (const k in spots) { const p = spots[k]; const d = Math.sign(p.u - u) || p.was; if (d !== p.was) { p.was = d; p.by = true; if (window.WFS?.test) log.push({ k, n: p.n, t: Math.round((performance.now() - V.t0) / 100) / 10, r: +F.r.toFixed(2), wide: +F.wide.toFixed(2), v: +v.toFixed(1), run: Math.round(run) }); } } };
    const settle = () => { for (const k in spots) { const p = spots[k]; const d = p.u - u; const a = Math.abs(d) / F.r; if (a < Math.PI || d * way > 0) continue; const rest = (((d < 0 ? p.on - round : round - p.on) % TAU) + TAU) % TAU; const to = u + (d < 0 ? 1 : -1) * ahead(rest); if (Math.abs(to - u) >= Math.abs(d)) continue;
      // The hedges are low at first, and there's a lamp.
      if ((F.tall < 1.9 || k === 'light') && a < 4.4 && (sees(where(p.u - u0, p.x)) || sees(where(to - u0, p.x)))) continue; p.u = to; p.was = Math.sign(to - u); if (p.by) { p.n += 1; p.by = false; } } };
    // Which piece the other place is in. It's three meters long, and it's gone before the circle's too small for it.
    const spare = () => { const n = its.n; const at0 = Math.floor(its.u / 3); if (F.r < 2.7 || at === 'out' || at === 'over') return null; if (what.place === 'rail' && n < 3) return { at: at0, mesh: 'rail' }; if (what.place === 'gap' && (n === 1 || n === 2)) return { at: at0, mesh: 'gap' }; return null; };

    // It's half a circle in front of her and half a circle behind her, and they end at the same line (from, upto). If one of them went on past it there'd be two of everything there, in the same place.
    const lay = () => {
      const s = u - u0; const k = 1 / F.r; pose[0] = pose[1] = 0; pose[2] = dir + (s > 0 ? s * k : 0); const me = where(s, lat); pose[0] = cam.x - me.x; pose[1] = cam.z - me.z;
      const items = []; const far = 62; const turn = Math.min(far, Math.PI * F.r); small1 ||= F.r < 9; const len = small1 ? 1.5 : 6; const seen = (Math.max(0, s) / F.r + SIGHT) * F.r; const tail = at === 'out' && s < 1.3 ? TAIL : 0;
      const T = { pose, curve: k, wide: F.wide, tall: F.tall, close: F.close, flare: FLARE, soft: SOFT * clamp((Math.abs(v) - 0.5) / 2.5, 0, 1), from: s > turn ? s - turn : -1e9, upto: at === 'out' ? seen : at === 'around' || s > turn ? s + turn : 1e9, tail };
      const lo = s > turn ? u - turn : u0 - Math.max(0, far - Math.max(0, s)) + Math.min(0, s); const hi = at === 'around' ? u + turn : at === 'out' ? u0 + seen + (tail ? 34 : 0) : Math.min(u + (s > 0 ? turn : far), u0 + Math.min(far + 40, 4.7 * F.r));
      const odd = spare(); const bent = (base, w) => items.push({ ...base, track: { ...T, at: w - u0, slide: (w / 2.4) % 1 } }); const bit = (i) => small[((Math.floor(i / 2) % 2) + 2) % 2];
      for (let i = Math.floor(lo / len); i * len < hi; i++) { const w = i * len; if (odd && w < odd.at * 3 + 3 && w + len > odd.at * 3) { if (len > 3) for (let j = 0; j < 4; j++) { const w2 = w + j * 1.5; if (w2 < odd.at * 3 || w2 >= odd.at * 3 + 3) bent(bit(i * 4 + j), w2); } continue; } bent(len > 3 ? big : bit(i), w); }
      if (odd) bent(cut[odd.mesh][((odd.at % 2) + 2) % 2], odd.at * 3);
      const lights = [{ x: cam.x, y: 3, z: cam.z, i: 1.05, k: 0.062 }, { x: cam.x, y: 1.5, z: cam.z, i: 0.42, k: 0.03, fill: true, low: false }]; const put = (it, p, { y = 0, ry = 0, rx = 0, rz = 0 } = {}) => { it.m = mat4.at(p.x, y, p.z, ry - p.yaw, rx, rz); items.push(it); return p; }; const near = (p) => Math.hypot(p.x - cam.x, p.z - cam.z); put.items = items;
      const stand = (it, d) => { const p = put(it, where(d)); if (near(p) < 40) lights.push({ x: p.x, y: 1.4, z: p.z, i: 0.85, k: 0.5 }); };
      // Her place, and the other one.
      const side = (d, e, off) => (e ? e * (half(d) + off) : off); const show = (list, d) => { for (const [n, e, off, along, y = 0, ry = 0, flat = 0] of list) put(thing[n], where(d + along, side(d + along, e, off)), flat ? { y, ry, rx: Math.PI / 2 } : { y, ry }); };
      const home = at === 'out' || at === 'over'; const d1 = home ? -HERS : hers.u - u0; if (home || hers.n < LEFT.length) show([['post', 1, 0, 0], ...what.left[home ? 0 : hers.n]], d1);
      const d2 = its.u - u0; if (what.place === 'pole' && !home && its.n < 5) show([[`pole${4 - its.n}`, 1, -0.13, 0]], d2);
      if (odd) { const d = odd.at * 3 - u0; if (odd.mesh === 'rail') { show([['bits', 1, 0, 0]], d); if (its.n) show([['scrap', 1, 0, 2.66]], d); } else lights.push(beyond(d + 1.5, put)); }
      if (trod && at !== 'over') { for (let i = Math.floor((u - Math.min(20, turn)) / 3); i * 3 < u + Math.min(20, turn); i++) { if (!cells.has(i)) cells.set(i, (round < 4.4 ? -1 : round < 9.5 ? 0 : round < 15 ? 1 : round < 21.5 ? 2 : round < 29 ? 3 : 4)); const n = cells.get(i); if (n >= 0 && i * 3 > u0) items.push({ ...trod[n][((i * 7) % 3 + 3) % 3], track: { ...T, wide: 0, close: 0, at: i * 3 - u0, slide: 0 } }); } for (const i of cells.keys()) if (Math.abs(i * 3 + 1.5 - u) > Math.max(24, turn + 6)) cells.delete(i); }
      // The lamp's next to the gate. Going around, it's only the lamp.
      const hang = (d) => { const p = put(lamp, where(d, side(d, 1, 2.6))); if (near(p) < 45) { const q = where(d, side(d, 1, 1.65)); lights.push({ x: q.x, y: 5.1, z: q.z, i: 0.95, k: 0.055 }); } };
      if (at === 'in') { stand(post, post0); hang(light.u - u0); } else if (home) { stand(post, -GATE); hang(-GATE - 1.5); if (at === 'over') stand(post2, 70); } else if (!light.n || (light.n < 4 && what.rest.includes('lamp'))) hang(light.u - u0);
      scene.items = items; scene.lights = lights;
    };
    // Through the gap there's a track, and it's the same one. d: where the gap is. The last time, her things are over there and nobody's touched them.
    const beyond = (d, put) => {
      const D = 2 * (F.wide + 0.84 - F.close); const r2 = F.r + D; const from = where(d, D); const back = 2.2; const g = rot(-r2 + r2 * Math.cos(-back), -r2 * Math.sin(-back), from.yaw); const p2 = [from.x + g[0], from.z + g[1], from.yaw + back]; const T = { pose: p2, curve: 1 / r2, wide: F.wide, tall: F.tall, close: F.close, flare: FLARE };
      for (let i = -3; i < 3; i++) put.items.push({ ...cut.bare[((i % 2) + 2) % 2], track: { ...T, at: back * r2 + i * 3, slide: ((i * 3 + 99) / 2.4) % 1 } });
      if (its.n > 1) for (const [n, off, along, y = 0] of [['post2', 0, 0.3], ['bottle2', 0.085, 0.3, 1.196], ['over2', 0, 0.92]]) { const a = along / r2; const x = r2 + F.wide + off; const q = rot(-r2 + x * Math.cos(a), -x * Math.sin(a), from.yaw); put(thing[n], { x: from.x + q[0], z: from.z + q[1], yaw: from.yaw - a }, { y }); }
      return { x: from.x, y: 2.3, z: from.z, i: 1.1, k: 0.28 };
    };
    // None of the bend, or the way into it, is in the picture.
    const unseen = () => { const a = edge(); return [[-RISE - 0.2, -5], [-RISE - 0.2, 5], [0, 0], [-RISE - 0.2, 0], ...[4, 9, 14, 20].map((x) => [-1.5, -x])].every(([d, x]) => { const p = where(d, x); return Math.abs(wrap(Math.atan2(p.x - cam.x, -(p.z - cam.z)) - cam.yaw)) > a; }); };
    V.lost = () => { if (!over) { over = true; W.stop(); resolve(instead()); } }; snd.ready('snow', 'key', 'breath'); drone.set('empty', 2); lay(); G.warm({ items: [big, ...small, post, lamp, ...Object.values(thing), ...(trod ? trod[0] : [])] }); V.t0 = performance.now();
    if (what.rest.includes('crickets')) { song = snd.loop('night', { v: 0.5 }); V.onEnd(() => song?.stop(0.4)); }
    V.loop((dt, now) => {
      const rel = move(dt); const s = u - u0; const facing = Math.abs(rel) < 1; if (at === 'in' || at === 'around') { F = shape(run); pass(); }
      if (!over && at !== 'over') for (const [d, l] of SAYS) if (run >= d) W.say(l); env.fogK += ((at !== 'over' && F.r < 6 ? 0.075 : 0.05) - env.fogK) * dt * 0.4;
      // They stop all at once.
      if (song && round > 11) { song.stop(0.15); song = null; }
      // The straight that she came from is out of the picture, and so is the lamp, and then the straight isn't there, and the lamp's in front of her.
      if (at === 'in' && facing && s > 0 && s / F.r > 2) { const to = u + ahead(TAU + light.on - round); if (![[light.u - u0, light.x], [post0, -3], [post0, 3], [to - u0, light.x]].some(([d, x]) => sees(where(d, x))) || s / F.r > 4.2) { at = 'around'; light.u = to; light.was = 1; light.n = 1; light.by = false; } }
      // She's gone all the way back out of it, and it's how it was.
      if (at === 'in' && run > FIRST && s < -RISE - 0.4) { lay(); if (unseen()) { run = FIRST; round = 0; F = shape(0); cells.clear(); its.u = u0 + ahead(Math.PI, FIRST); } }
      // It's always been a circle, so it can start anywhere.
      if (at === 'around') { u0 = u - 300; settle(); }
      const alone = () => Object.values(spots).every((p) => { const a = Math.abs(p.u - u) / F.r; return p === light || a > SIGHT + 0.1; }); if ((at === 'around' && run >= LONG && (alone() || run > LONG + 8)) || (at === 'out' && facing && s > 1.9)) { if (at === 'around') { tight = 0; if (window.WFS?.test) log.push({ k: 'tight', t: Math.round((performance.now() - V.t0) / 100) / 10, r: +F.r.toFixed(2), run: Math.round(run) }); } at = 'out'; u0 = facing ? u - 1.9 : u - 2.7 * F.r; }
      if (at === 'out') { tight += dt; if (tight > 9 && !over) { beep -= dt; if (beep <= 0) { beep = 4.2; snd.play('key', { v: 0.45, rate: 1.7, pan: clamp(Math.sin(Math.PI - rel) * 0.7, -1, 1) }); if (tight > 50) W.say(HELP); } } }
      const d = u - u0; if (at === 'out' && d < -RISE - 0.4) { lay(); if (unseen()) { at = 'over'; F = shape(0); } }
      if ((at === 'out' || at === 'over') && !over && (d < -GATE || d > 70)) end();
      W.step(now); lay(); G.frame(scene, now);
    });
    if (window.WFS?.test) window.WFS.walk = { cam, C, V, G, scene, W, bend: true, what, spots, log, jump(m) { for (; run < m; run += 0.2) { u += 0.2; round += 0.2 / radius(run); } F = shape(run); at = 'around'; u0 = u - 300; for (const k in spots) { const p = spots[k]; const laps = Math.ceil((round - p.on) / TAU); Object.assign(p, { n: Math.max(0, laps), u: u + ahead(p.on + laps * TAU - round), was: 1, by: false }); } }, get run() { return run; }, get round() { return round; }, get u() { return u; }, get s() { return u - u0; }, get at() { return at; }, get F() { return F; }, get rel() { return wrap(cam.yaw - dir); }, get lat() { return lat; }, end };
  });
}

export function bendText(io) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let n = 0; root.append(win('THE TRACK', [say, acts]));
    const at = [
      'It’s the clubhouse turn, and it goes left. You run past your towel.',
      'It’s still going left. You go past your towel again, and it’s slid halfway off the rail.',
      'It’s getting tighter. The bottle’s lying in the grass now. There’s nobody else out here.',
      'The rails have come in, and you could touch both of them. Your towel’s on the ground on the other side of the track. Somebody’s running behind the hedge, and when you stop, they stop a moment later.',
      'The bottle’s back on the post, and your towel’s gone.',
      'You’re going sideways. The hedges are over your head, and it goes left. There’s nothing on the post.',
      'It goes left.',
    ];
    const show = () => { const k = Math.min(n, at.length - 1); clear(say); clear(acts); say.append(h('p', at[k]), ...(SAYS[k] ? [flatWhisper(SAYS[k][1])] : []), ...(n > 6 ? [h('p', 'Something’s beeping behind you.'), flatWhisper(HELP)] : [])); acts.append(btn('KEEP RUNNING', () => { n += 1; snd.play('snow', { rate: 1.25 }); show(); }, { cls: 'pixel' })); if (n >= 2) acts.append(btn('TURN AROUND', () => { clear(say); clear(acts); say.append(h('p', 'It’s the straight. Your towel’s over the rail, and the bottle’s on the post. The timing gate’s right behind them, and you’re about ten steps away from it.'), flatWhisper(OUT)); acts.append(btn('CONTINUE', () => { clear(io.stage); resolve(null); }, { cls: 'pixel' })); }, { cls: 'pixel' })); };
    show();
  });
}
