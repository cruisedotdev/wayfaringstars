// One night in the village, in one go (Agnes Khan's horror; docs/khan/HORROR16.md): she's in her room, she takes what they want off its shelf, she opens
// her door, and there's snow outside. The door shuts behind her, and it's standing there by itself. She puts what she's carrying on the table. Then comes
// whatever's different about that night, and when that's over her door's open again, with the light on in there. She goes back in, and she goes to bed.
// Nothing's cut. It's black once, before her room, while everything's built.
//
//   nightOut(io, spec, N) → Promise({ given: [ids], looks, broke, ...whatever N gave to W.res })
//     spec   what the scene hands over: { room, look, clock, have, need, want, chalk, chair, feet, lines, fallback }     have: what there is to give (horror_mech.js offerings). need: how many of them.
//            want: the one who shimmers. chalk: what's written on the outside of the door. chair: there's one next to the table. feet: ['boot', 'bare'], what's on her right one and her left one
//            lines: { bed: [[seconds, line]], short, full, hint, name(label), put: { id: line }, table, out, home, back, sleep }
//     N      what's different about the night:
//
//   N.label          what's in the picture, for somebody who can't see it
//   N.place(E) → P   the village, the way places.js village(G, …) gives it: { items, walls, ground(x, z), lights, env, bounds }, and then:
//       P.out        { x, z, ry }   where her door stands. She comes out of it toward -z when ry is 0, and ry turns that the way it turns everything else. There has to be
//                    nothing at all behind it for 6 meters, and 3 to each side: her room's back there while the door's open. The ground there can be as uneven as it likes up to 0.15.
//       P.table      { x, z, ry }   where the table is, with the cloth on it (nightOut builds it, and what lies on it already). Near the door, and not in the way of it
//       P.aim P.stand P.then(fn) P.stay()   what the picture's of, where it's taken from, how it was, and what's still there afterward (only with N.camera)
//       P.ports P.next   ways into other pieces of yours (N.segs), like in maze.js. `in` is her door
//   N.segs           { id: (E) => seg }   more pieces (the inside of a church). They're all built before she can see anything
//   N.camera         { near, flash, alt, wrong(W) → line, close }   she's got the camera with her once everything's on the table. close: it stops coming up in the middle. Without this there's no camera
//   N.begin(W)       everything's built, and she's still in bed
//   N.out(W)         the door's shut behind her      N.laid(W)   everything's on the table
//   N.step(W, dt, now)   every frame, from when she steps out until she's back in her room
//   N.took(W)        the picture's come up. Without this, her door opens
//   N.back(W)        she's in her room again, and it's shut
//
// W is what the night works with:
//   W.E              maze.js's E, with cam, C, S, V, G, calm, offer(label, fn), carry, link, unseen and so on. W.P: the village. W.res: what the scene gets back
//   W.at             'bed' 'room' 'out' (she's got something in her hands) 'laid' 'took' 'home' (her door's open) 'back' (she's in her room again)      W.t   seconds since it's been that
//   W.say(line, o)   one line over the picture      W.once(key, line, o)   and only the first time
//   W.lamp           Eejee's light. { i, to: [x, y, z] or null, k }   it's next to her on her left, or wherever `to` is, and it goes there by itself. i: how bright (1.4). k: how fast (1.3)
//   W.blink(secs)    it goes out for a moment
//   W.door.glow      how much light there is in the air around her door when it's open and she's a long way off (0)
//   W.pace           how fast she walks (1). W.push = [x, z]: something's pushing her, in meters a second
//   W.legs(x, z, o)  her legs go there by themselves. W.legs(null) lets go of them. She can pull away from it, and then it takes longer
//   W.weather        { snow, blow: [x, y, z], fog, haze, dark, wind }   how many flakes, which way they're going in meters a second, how thick the air is and how light, how far she can see at the most (0: as far as she likes), and how loud the wind is. high: 1, and there's no sky. glim: how light the flakes are
//   W.door           { open(), shut(), at: { x, z }, lit }    her door, from outside. open() is the way home: she walks in, and it shuts, and she can go to bed
//   W.ask(kind, o)   a rule (rule.js). W.R: its R
//   W.camera(on)     false: she can't take a picture right now. W.held: she's looking at one
//   W.people(list)   anybody who's out there, for the quiet around them (they're person(G) items of P)
//   W.stop() W.go()  she can't walk, and she can again. W.hold(fn)   fn(dt, now) does the whole frame, until W.hold(null)
//   W.foot(fn)       fn({ x, z, yaw, foot }) with each step that she takes outside
//   W.keep           { x, z, ry, hw, hd }: it isn't snowing in there (one place at a time, and her own room comes first)
//   W.act            [label, fn], set in N.step: something that she can do right now. It's gone again unless it's set in every frame
//   W.end(res)       it's over right now, without going home. For somebody who's been caught

import { h, btn, sleep } from '../dom.js';
import { snd } from './snd.js';
import { maze } from './maze.js';
import { mat4 } from './gl.js';
import { mesh, chair, tableAt } from './places.js';
import { at as hang } from './models.js';
import { block, skin, noise } from './shape.js';
import { ROOMS } from './rooms.js';
import { leaf, DW, DH } from './halls.js';
import { photo, W as PW, H as PH } from './picture.js';
import { things, lay } from './given.js';
import { rules } from './rule.js';
import { shimmer } from './shimmer.js';
import { KEYS, gentle, wrap, clamp, ease, bearing, dist, free, steps, near, hush } from './view.js';

const mix = (a, b, k) => a + (b - a) * k; const OUTDOORS = 1.95 / 1.75; // she walks a bit faster out there than she does indoors
const BIG = new Set(['plaster', 'floor', 'wood', 'linen']); // what there is to see of her room from a long way off
const TOP = 0.788; // how high the cloth on the table is

// ───────────────────────── her room ─────────────────────────
function chamber(G, kind, spec) {
  const look = spec.look || {}; const all = spec.have.filter((x) => !x.person).map((x) => x.id); const P = ROOMS[kind](G, { clock: true, tv: false, ...look, given: [...(look.given || []), ...all], exit: Object.assign([DW, DH], { cloth: true }) });
  const [x0, x1, z0, z1] = P.bounds; const Z1 = z1 + 0.3; const D = P.door.x; if (spec.clock) P.clock?.set(...spec.clock);
  const port = { x: D, z: Z1, ry: Math.PI, w: DW, h: DH, door: { k: 0, open: false, locked: false, shy: true } }; const [a, b, c] = [x0 - 0.24, x1 + 0.24, z0 - 0.24]; const T = 0.3; const side = (l, r) => ({ x: (l + r) / 2, z: Z1 - 0.03, hw: (r - l) / 2, hd: 0.03, ry: 0 });
  const walls = [...P.walls, { x: a - T, z: (c + Z1) / 2, hw: T, hd: (Z1 - c) / 2, ry: 0 }, { x: b + T, z: (c + Z1) / 2, hw: T, hd: (Z1 - c) / 2, ry: 0 }, { x: (a + b) / 2, z: c - T, hw: (b - a) / 2, hd: T, ry: 0 }, side(a - T, D - DW / 2 - 0.02), side(D + DW / 2 + 0.02, b + T)];
  // What's blown in, for when she's back.
  const m = mesh(); skin(m, 'snow', (x, y, z) => [x, y, z], (u, v) => { const w = 0.5 + 0.45 * v; const x = D + (u - 0.5) * 2 * w * 0.5 + 0.06 * Math.sin(v * 5); const e = 1 - Math.abs(u - 0.5) * 2; return [x, -0.004 + 0.034 * (1 - v) ** 1.6 * Math.min(1, e * 3) * (0.5 + noise(u * 7, v * 6, 4)) + 0.011 * (noise(u * 15 + 3, v * 17, 7) - 0.42) * Math.min(1, e * 5), Z1 - 0.01 - v * 1.35]; }, 26, 26); const slush = G.mesh(m, { on: false });
  const T3 = things(G, kind, spec.have, spec.need); return { P, T3, slush, Z1, items: [...P.items, slush, ...T3.map((t) => t.room), leaf(G, port, { x: D, z: Z1, ry: Math.PI })], walls, lights: P.lights, env: { ...P.env }, ports: { in: port }, next: { in: ['out', 'in'] }, box: [(x0 + x1) / 2, (z0 - 0.24 + Z1) / 2, (x1 - x0) / 2 + 0.26, (Z1 - z0 + 0.24) / 2] };
}

// ───────────────────────── her door, in the snow ─────────────────────────
// a: along it, b: up, c: away from the room is less than nothing.
function frame(m, P) {
  const w = DW / 2; for (const s of [-1, 1]) { block(m, 'enamel', P, 0.085, DH + 0.05, 0.088, { a: s * (w + 0.045), b: DH / 2 + 0.015, c: -0.048, sh: 0.62, foot: 0.7, worn: 1, r: 0.006 }); block(m, 'enamel', P, 0.075, DH + 0.1, 0.018, { a: s * (w + 0.075), b: DH / 2 + 0.03, c: -0.1, sh: 0.75, foot: 0.7, r: 0.006 }); block(m, 'plank', P, 0.05, DH + 0.06, 0.07, { a: s * (w + 0.112), b: DH / 2 + 0.01, c: -0.05, sh: 0.8, foot: 0.6, worn: 1, r: 0.008, seed: s + 4 }); }
  block(m, 'enamel', P, DW + 0.2, 0.07, 0.088, { b: DH + 0.036, c: -0.048, sh: 0.62, r: 0.006 }); block(m, 'enamel', P, DW + 0.24, 0.085, 0.02, { b: DH + 0.052, c: -0.101, sh: 0.78, r: 0.006 }); block(m, 'plank', P, DW + 0.3, 0.05, 0.075, { b: DH + 0.096, c: -0.05, sh: 0.8, r: 0.008, worn: 1 }); block(m, 'wood', P, DW, 0.03, 0.09, { b: -0.012, c: -0.05, sh: 0.8, r: 0.004 });
  // Some snow on top of it, and some that's stuck to it on the side that the wind comes from.
  skin(m, 'snow', P, (u, v) => { const t = Math.PI * v; const e = Math.min(1, u * 9, (1 - u) * 9); return [(u - 0.5) * (DW + 0.32), DH + 0.118 + (0.075 + 0.03 * noise(u * 8, 1, 3)) * Math.sin(t) * e, -0.052 + 0.056 * Math.cos(t) * (0.9 + 0.2 * noise(u * 9, 4, 2))]; }, 18, 6);
  skin(m, 'snow', P, (u, v) => [w + 0.136 + 0.022 * Math.sin(u * Math.PI) * noise(v * 11, 3, 5), v * 1.7, -0.05 + (u - 0.5) * 0.075], 5, 20);
}
// The writing on the outside of it is only marks, three rows of them.
function chalked(m) {
  const R = [[1.62, 9, 0.1], [1.42, 2, 0.14], [1.2, 13, 0.1]]; R.forEach(([y, n, t], k) => { const w = 0.62 / Math.max(n, 7); for (let i = 0; i < n; i++) { const x = 0.46 + (i - (n - 1) / 2) * w * (n < 4 ? 1.1 : 1); const l = t * (0.8 + 0.4 * noise(i * 3.1, k, 8)); const q = (noise(i * 1.7, k, 3) - 0.5) * 0.5; for (const [a, b, z] of [[-0.011, -0.011, 0], ...(i % 3 ? [[0.012, 0.014, 1]] : [])]) { const [p0, p1] = [[x + a - q * 0.02, y - l / 2], [x + b + q * 0.03, y + l / 2 - z * 0.03]]; m.quad('white', [p0[0] - 0.0045, p0[1], -0.0195], [p0[0] + 0.0045, p0[1], -0.0195], [p1[0] + 0.004, p1[1], -0.0195], [p1[0] - 0.004, p1[1], -0.0195], { sh: 2.4 }); } if (i % 4 === 1) m.quad('white', [x - 0.015, y, -0.0195], [x + 0.017, y + 0.004, -0.0195], [x + 0.017, y + 0.012, -0.0195], [x - 0.015, y + 0.008, -0.0195], { sh: 2.2 }); } });
}
// A cloth that's too big for its table, with its corners hanging down lower than the rest.
function tablecloth(m, P, w, d) {
  const [W, D] = [w / 2 + 0.012, d / 2 + 0.012]; const n = 72; const per = 4 * (W + D); const round = (u) => { let t = (u % 1) * per; const L = [[-W, -D, 1, 0, 2 * W], [W, -D, 0, 1, 2 * D], [W, D, -1, 0, 2 * W], [-W, D, 0, -1, 2 * D]]; for (const [x, z, a, b, l] of L) { if (t <= l) { const q = Math.min(t, l - t); return { x: x + a * t, z: z + b * t, nx: b, nz: -a, q }; } t -= l; } return { x: -W, z: -D, nx: 0, nz: -1, q: 0 }; };
  const V = [0, 0.18, 0.33, 0.385, 0.41, 0.45, 0.56, 0.7, 0.85, 1]; const wave = (u) => 0.5 + 0.5 * Math.cos(u * Math.PI * 2 * 17 + 2.2 * noise(u * 9, 2, 6)); const drop = (e) => 0.34 + 0.15 * Math.exp(-((e.q / 0.09) ** 2));
  skin(m, 'linen', P, (u, v) => { const e = round(u); if (v <= 0.385) { const k = v / 0.385; return [e.x * k, TOP + 0.0016 * noise(e.x * k * 9 + 5, e.z * k * 9, 3), e.z * k]; } const k = (v - 0.385) / 0.615; const c = Math.exp(-((e.q / 0.07) ** 2)); const o = 0.008 + 0.05 * k * wave(u) * (1 - c) + 0.075 * k * c + 0.012 * k; const r = Math.hypot(e.x / W, e.z / D) > 1.35 ? 1 : 0; const [nx, nz] = c > 0.4 || r ? [Math.sign(e.x) * 0.7, Math.sign(e.z) * 0.7] : [e.nx, e.nz]; return [e.x + mix(e.nx, nx, c) * o, TOP - 0.004 - drop(e) * k * (0.97 + 0.05 * noise(u * 40, 1, 2)), e.z + mix(e.nz, nz, c) * o]; }, 0, 0, { us: Array.from({ length: n + 1 }, (_, i) => i / n), vs: V, round: true, sh: (u, v) => (v < 0.4 ? 2.1 : 0.72 + 0.62 * wave(u) * Math.min(1, (v - 0.385) * 4) - 0.1 * v) });
}

// ───────────────────────── the night ─────────────────────────
export function nightOut(io, spec, N) {
  spec = { ...spec, need: Math.min(spec.need ?? 1, spec.have.length) }; const kind = spec.room === 'kitchen' ? 'kitchen' : 'dorm'; const L = spec.lines || {}; const told = new Set(); let H = null; let P = null; let E = null; let D = null;
  const carried = []; const S = { t0: 0, high: null, walls: null, busy: false, held: 0, flash: 0, dark: 0, lit: 1, round: 0, legs: null, seen: 0, hint: 0, picking: null, shutAt: 0, y0: 0, gone: false, frame: null, wind: 0, blow: [0, 0, 0], fear: null, quiet: false, wall: -9e9 };
  const W = {
    get E() { return E; }, get P() { return P; }, get at() { return S.at; }, get t() { return E.t - S.t0; }, res: {}, R: null, looks: 0, given: [], pace: 1, push: null, lamp: { i: 1.4, to: null, k: 1.3 }, weather: { snow: 900, blow: [0, 0, 0], fog: null, haze: null, dark: 0, wind: 0.13 }, list: [],
    say: (t, o) => E.S.say(t, o), once(k, t, o) { if (told.has(k)) return false; told.add(k); if (t) E.S.say(t, o); return true; },
    blink(secs = 0.45) { S.dark = Math.max(S.dark, secs); }, get dim() { return S.lit; },
    legs(x, z, o = {}) { S.legs = x == null ? null : { x, z, pull: 0, side: 1, w: 0, go: null, yv: 0, v: 1.02, ...o }; }, get led() { return !!S.legs; },
    door: { open() { openAgain(); }, shut() { if (D.open && E.shut(D, { secs: 0.7, v: 0.7 })) S.shutAt = E.t; }, get lit() { return D.k > 0.02; }, at: null, glow: 0 },
    ask(k, o) { W.R ||= rules(E); return W.R.give(k, o); }, camera(on) { S.cam = on; }, get held() { return S.held > 0 || S.busy; }, people(l) { W.list = l || []; },
    stop() { E.C.walk = false; }, go() { E.C.walk = true; }, hold(fn) { E.held = fn; }, foot(fn) { S.foot = fn; }, end(res) { Object.assign(W.res, res); finish(); },
    // For the frame's own use, and for the tests.
    S, carried, test: N.test, get T3() { return H?.T3; }, take: (t, who) => take(t, who), snap: () => snap(), get D() { return D; },
  };
  const state = (at) => { S.at = at; S.t0 = E.t; S.hint = 0; };
  const finish = () => E.end({ given: W.given, looks: W.looks, broke: W.R?.broke || 0, ...W.res }, 900);

  const segs = {
    home(e) { E = e; H = chamber(E.G, kind, spec); H.sound = (spec.feet || []).includes('boot') ? 'floor' : 'bare'; H.eye = () => S.high ?? 1.5; return H; },
    out(e) {
      E = e; P = N.place(E); const { G } = E; const o = P.out; const T = P.table; const [co, si] = [Math.cos(o.ry), Math.sin(o.ry)]; const to = (a, c) => [o.x + co * a + si * c, o.z - si * a + co * c]; const from = (x, z) => { const [dx, dz] = [x - o.x, z - o.z]; return [dx * co - dz * si, dx * si + dz * co]; };
      const g0 = P.ground; let y0 = -9; for (let a = -2.6; a <= 2.6; a += 0.4) for (let c = -1.6; c <= 5.6; c += 0.4) y0 = Math.max(y0, g0(...to(a, c))); y0 += 0.02; S.y0 = y0;
      // It's level in front of the door, or it wouldn't open. Behind it there's nothing to stand on that's as high as her floor.
      const level = (a, c) => (1 - ease((Math.abs(a) - 1.05) / 1.5)) * (c < 0 ? 1 - ease((-c - 1.25) / 1.9) : 1 - ease((c - 0.02) / 0.34)); P.ground = (x, z) => { const [a, c] = from(x, z); const g = g0(x, z); if (Math.abs(a) > 2.6 || c > 0.4 || c < -3.2) return g; return mix(g, y0, level(a, c)); };
      const m = mesh(); const F = hang(o.x, y0, o.z, o.ry); frame(m, F);
      skin(m, 'snow', (x, y, z) => [x, y, z], (u, v) => { const [a, c] = [(u - 0.5) * 5.4, -3.3 + v * 3.75]; const [x, z] = to(a, c); const e = Math.min(u, 1 - u, v, 1 - v); return [x, (c > 0.004 ? Math.min(P.ground(x, z), y0 - 0.012) : P.ground(x, z)) - 0.003 - 0.05 * (1 - ease(e * 22)), z]; }, 40, 30, { uv: (u, v) => [u * 5.4, v * 3.75] });
      const ty = P.ground(T.x, T.z); tableAt(m, T.x, ty - 0.02, T.z, 1.1, 0.7, { ry: T.ry, h: 0.755 }); tablecloth(m, hang(T.x, ty, T.z, T.ry), 1.1, 0.7);
      const TT = (a, c) => { const [cs, sn] = [Math.cos(T.ry), Math.sin(T.ry)]; return [T.x + cs * a + sn * c, T.z - sn * a + cs * c]; }; if (spec.chair) { const [x, z] = TT(-0.12, 0.78); chair(m, x, P.ground(x, z) - 0.03, z, T.ry + Math.PI + 0.2, 1, 'wood', 1.4); }
      S.spot = (i, n) => { const [x, z] = TT((i - (n - 1) / 2) * 0.36, i % 2 ? -0.05 : 0.04); return [x, ty + TOP, z, T.ry]; }; S.table = { x: T.x, z: T.z, y: ty + TOP };
      const port = { x: o.x, y: y0, z: o.z, ry: Math.PI + o.ry, w: DW, h: DH, door: { k: 0, open: false, locked: false, shy: true }, pass: () => S.front }; const lf = leaf(G, port, { x: o.x, y: y0, z: o.z, ry: o.ry }); const cm = mesh(); chalked(cm); const words = G.mesh(cm); S.words = words; S.leaf = lf;
      const kinds = {}; const feet = (spec.feet || ['bare', 'bare']).map((k) => (kinds[k] ||= G.prints(k === 'boot' ? 420 : 700, k))); S.feet = feet; S.to = to; S.from = from; W.door.at = { x: o.x, z: o.z };
      const walls = [...P.walls, ...[-1, 1].map((s) => { const [x, z] = to(s * (DW / 2 + 0.07), -0.05); return { x, z, hw: 0.07, hd: 0.06, ry: o.ry }; }), { x: T.x, z: T.z, hw: 0.56, hd: 0.36, ry: T.ry }]; if (spec.chair) { const [x, z] = TT(-0.12, 0.78); walls.push({ x, z, hw: 0.2, hd: 0.2, ry: T.ry }); }
      const bm = mesh(); { const q = (a, c, y) => { const [x, z] = to(a, c); return [x, y0 + y, z]; }; bm.quad('glow', q(-7, -3.6, -1), q(7, -3.6, -1), q(7, -3.6, 7), q(-7, -3.6, 7)); } S.white = G.mesh(bm, { on: false }); const w = W.weather; w.fog ??= P.env.fogK; w.haze ??= P.env.fogC; const out = { P, items: [...P.items, G.mesh(m), lf, words, S.white, ...Object.values(kinds), ...H.T3.map((t) => t.lain)], walls, lights: P.lights, env: { ...P.env }, ports: { ...P.ports, in: port }, next: { ...P.next, in: ['home', 'in'] }, ground: P.ground, bounds: P.bounds, sound: P.sound || 'snow', even: P.even, glows: P.glows || [S.shine = (([x, z]) => ({ x, y: y0 + 1.25, z, i: 0, k: 1, haze: 0.007, air: 0 }))(to(0, -0.7))] }; S.out = out; return out;
    },
    ...N.segs,
  };
  // How far in front of the door she is. Behind it there's no room.
  const ahead = () => -S.from(E.cam.x, E.cam.z)[1]; const inside = () => E.cur.id === 'home'; const outdoors = () => E.cur.id === 'out';

  const M = {
    label: N.label ? `Your room at night, and then ${N.label}` : 'Your room at night, and then the village.', start: 'home', speed: 1.75, all: Object.keys(N.segs || {}), segs, from: { x: 0, y: 1, z: 0 }, barefoot: (spec.feet || []).includes('bare') && (spec.feet || []).includes('boot'),
    begin(e) {
      E = e; const { cam, C, V, scene } = E; D = H.ports.in.door; snd.ready('snow', 'floor', 'bare', 'open', 'handle', 'shut', 'book', 'shutter', 'writing', 'press'); steps.left = 0; const { bedAt } = H.P;
      S.walls = E.cur.walls; E.cur.walls = []; E.rewall(); S.high = bedAt.y; Object.assign(cam, { x: bedAt.x, y: bedAt.y, z: bedAt.z, yaw: Math.PI + 0.35, pitch: 0.08 }); C.walk = false; state('bed');
      S.wind = snd.loop('wind', { v: 0.001 }); V.onEnd(() => S.wind.stop(0.6)); S.windV = 0;
      const wake = (ev) => { if (KEYS[ev.code] && !['tl', 'tr', 'run'].includes(KEYS[ev.code])) up(); }; document.addEventListener('keydown', wake); V.onEnd(() => document.removeEventListener('keydown', wake)); C.pad.addEventListener('pointerdown', up);
      const hand = { x: 0, y: 1, z: 0, i: 0 }; S.hand = hand; Object.defineProperty(scene, 'hand', { configurable: true, get: () => (hand.i > 0.004 ? hand : null), set() {} });
      const read = C.read; C.read = () => steer(read.call(C)); const fall = V.body.fall; V.body.fall = (q) => { fall.call(V.body, q); if (E.cur && outdoors()) print(q); };
      const { root } = E; S.finder = h('div.k3-finder', { 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i')); S.card = h('div.k3-photo'); root.append(S.finder, S.card); if (window.WFS?.test) window.WFS.night = W;
    },
    step(e, dt, now) {
      if (!S.began) { S.began = true; N.begin?.(W); }
      // She only gets into her room from the front of the door. Going around it doesn't count.
      if (outdoors()) { const [a, c] = S.from(E.cam.x, E.cam.z); if (c < -0.02) S.front = true; else if (c > 0 || Math.abs(a) > 0.6) S.front = false; }
      W.R?.step(dt); S.dark = Math.max(0, S.dark - dt); S.lit += ((S.dark > 0 ? 0.02 : 1) - S.lit) * (S.dark > 0 ? 1 : 1 - Math.exp(-dt * 11)); S.flash = Math.max(0, S.flash - dt * 3.4);
      let offer = S.picking || S.busy ? null : DO[S.at]?.(dt, now); if (inside() && S.hintFor) offer ||= null;
      if (S.at !== 'bed' && S.at !== 'rise' && S.at !== 'room' && S.at !== 'back' && S.at !== 'down') { W.act = null; N.step?.(W, dt, now); if (!S.picking && !S.busy) offer ||= W.act; } if (E.over) return;
      if (!offer && !S.picking && !S.busy) offer = camera(); if (offer) E.offer(...offer); else E.offer(null);
      if (W.push && outdoors() && !S.busy) { const p = { x: E.cam.x + W.push[0] * dt, z: E.cam.z + W.push[1] * dt }; if (free(p.x, p.z, E.cur.walls, 0.26)) { E.cam.x = p.x; E.cam.z = p.z; } }
      if (outdoors() && P.bounds && (E.C.f || E.C.s) && now - S.wall > 9000) { const [a, b, c, d] = P.bounds; const { x, z } = E.cam; if (x <= a || x >= b || z <= c || z >= d) { S.wall = now; W.say(L.fence || 'You can’t get any further that way.'); } }
      if (W.list.length || S.quiet) { const d = near(E.cam, W.list); hush(d); S.quiet = d < 8; }
      taken(dt); sky(dt); show(dt, now);
    },
  };

  // ── the air ──
  function sky(dt) {
    const { env } = E.scene; const w = W.weather; const blind = !!w.high; if (blind && outdoors() && !S.blind) Object.assign(env, { fogK: w.fog, fogC: w.haze, high: w.high }); S.blind = blind && outdoors(); const open = D.k > 0.02; const o = S.out.env; o.fogK = w.fog; o.fogC = w.haze; o.snow = w.snow; const calm = E.calm ? 0.35 : 1;
    for (let i = 0; i < 3; i++) S.blow[i] += w.blow[i] * dt * calm; env.blow = S.blow; env.glim = w.glim ?? 0.16; const hi = (outdoors() ? w.high : inside() && open ? w.high * 0.6 : 0) || 0; env.high = (env.high || 0) + (hi - (env.high || 0)) * (1 - Math.exp(-dt * 2.2)); const gust = Math.hypot(...w.blow) * calm; env.trail = gust > 2 ? w.blow.map((v) => v * calm * 0.0055) : null; const q = E.cur.id === 'out' || (inside() && open) ? w : { dark: 0 }; const dark = outdoors() ? q.dark || 0 : 0; S.far = dark ? (S.far || 60) + (dark - (S.far || 60)) * (1 - Math.exp(-dt * 1.6)) : 0; env.dark = S.far;
    env.keep = null; if (inside()) { env.snow = open ? w.snow : 0; const [x, z, hw, hd] = H.box; env.keep = { x, z, ry: 0, hw, hd }; } else if (outdoors() && open && ahead() > 0) { const [x, z, hw, hd] = H.box; const p = H.ports.in; const [X, Z] = S.to(-(x - p.x), -(z - p.z)); env.keep = { x: X, z: Z, ry: P.out.ry, hw, hd }; } else if (outdoors() && W.keep) env.keep = W.keep;
    const lit = Math.min(E.mood.lamp, S.lit); if (lit < 0.99) { env.amb = Math.min(env.amb, o.amb * lit); if (outdoors()) { env.fogC = Math.min(env.fogC, w.haze * lit); env.glim *= lit; } } if (S.windV != null) { const v = (outdoors() ? 1 : inside() ? (open ? 0.6 : 0.2) : 0.3) * w.wind; S.windV += (v - S.windV) * (1 - Math.exp(-dt * 2.5)); S.wind.set({ v: Math.max(0.001, S.windV), pan: 0 }); }
  }
  // When she can't see any further than a few steps out there, there's something white a few steps from the door, for as long as she's inside.
  // What's seen through the door has the air of the place that it's in, and only what's really through it is drawn.
  function show(dt, now) {
    const { scene, cam } = E; const out = outdoors(); const p = out ? S.out.ports.in : null; const eye = E.V.body.eye; const hide = out && -S.from(eye.x, eye.z)[1] < 0.004; const { white } = S; { const v = W.weather.haze * 0.36; white.tint = [v, v, v]; } white.on = inside() && !!W.weather.high && S.at !== 'back' && S.at !== 'down'; if (S.shine) S.shine.i = out && !hide ? W.door.glow * D.k * S.lit * ease((dist(cam, p.x, p.z) - 20) / 80) : 0; const items = []; const far = out && dist(cam, p.x, p.z) > 34;
    for (const it of scene.items) { const s = it.seg; if (s === H && out) { if (hide) continue; it.gate = p; it.air = H.env; if (far && it.batches && it.count > 6000) { const q = it.big ||= { ...it, batches: it.batches.filter((b) => BIG.has(b.mat)) }; const v = 1 + 2.2 * ease((dist(cam, p.x, p.z) - 34) / 40) + 9 * ease((dist(cam, p.x, p.z) - 60) / 60); Object.assign(q, { tint: (it.tint || [1, 1, 1]).map((c) => c * v), on: it.on, m: it.m, clip: it.clip, twist: it.twist, gate: p, air: H.env }); items.push(q); continue; } } else { it.gate = null; it.air = s && s !== E.cur && s === S.out ? { fogK: it === S.white ? 0 : W.weather.high ? 0.2 : W.weather.fog, dark: W.weather.dark || 0 } : null; } items.push(it); }
    if (hide) scene.lights = scene.lights.filter((l) => l.seg !== H); S.words.m = S.leaf.where(D.k);
    // Eejee's light is next to her on the left, or it's gone somewhere.
    const L0 = W.lamp; const { yaw } = cam; const dk = clamp(D.k * 3, 0, 1); const lx = cam.x - Math.cos(yaw) * 0.52 + Math.sin(yaw) * 0.15; const lz = cam.z - Math.sin(yaw) * 0.52 - Math.cos(yaw) * 0.15; const ly = cam.y - 0.42; const k = 1 - Math.exp(-dt * L0.k);
    // While she's in her room they're waiting in the snow, a few steps from the door. Where they're going is always kept in the village's own meters.
    const p0 = H.ports.in; const home = inside(); if (home) { const [x, z] = S.to(-0.55, -2.5); S.goal = [x, S.y0 + 1.2, z]; S.round = 1; } else if (out) { S.round += ((L0.to ? 1 : 0) - S.round) * k; if (L0.to) { S.goal ||= [lx, ly, lz]; for (let i = 0; i < 3; i++) S.goal[i] += (L0.to[i] - S.goal[i]) * k; } } const g = S.goal || [lx, ly, lz]; const r = ease(S.round);
    S.lamp = (S.lamp || 0) + ((S.held ? 0.3 : 1) - (S.lamp || 0)) * (1 - Math.exp(-dt * 2.2)); const flick = E.calm ? 1 : 1 + 0.055 * Math.sin(now * 0.0017) + 0.035 * Math.sin(now * 0.0071); const [ga, gc] = S.from(g[0], g[2]);
    Object.assign(S.hand, home ? { x: p0.x - ga, y: g[1] - S.y0, z: p0.z - gc } : { x: mix(lx, g[0], r), y: mix(ly, g[1], r), z: mix(lz, g[2], r) }); S.hand.i = (L0.i * flick * S.lamp * S.lit * E.mood.lamp + S.flash * 2) * (out ? 1 : home ? dk : 0);
    holding(eye, items, dt); scene.items = items;
  }

  // What she's put down is gone as soon as she's looked at something else, and the cloth hasn't moved.
  function taken(dt) { if (!S.lain || S.empty || E.t - S.lain < 2.5) return; const { cam } = E; const { x, z } = S.table; const see = outdoors() && dist(cam, x, z) < 16 && Math.abs(bearing(cam, x, z)) < 1.15; S.unseen = see ? 0 : (S.unseen || 0) + dt; if (S.unseen > 0.4) { S.empty = true; for (const t of H.T3) t.lain.on = false; } }

  // ── what she's carrying ──
  // One thing in each hand, and the third one held against her. They're close to her and small, so they never go into a wall.
  function holding(eye, items, dt) {
    if (!carried.length) return; const h0 = S.sway ||= { x: 0, y: 0, yaw: E.cam.yaw, pitch: E.cam.pitch, t: 0 }; const { cam } = E; h0.t += dt; const [dy, dp] = [wrap(cam.yaw - h0.yaw), cam.pitch - h0.pitch]; h0.yaw = cam.yaw; h0.pitch = cam.pitch; const k = 1 - Math.exp(-dt * 7); h0.x = clamp(h0.x - (Math.abs(dy) < 0.5 ? dy : 0) * 0.16, -0.07, 0.07) * (1 - k); h0.y = clamp(h0.y - dp * 0.12, -0.05, 0.05) * (1 - k);
    const [sy, cy, sp, cp] = [Math.sin(eye.yaw), Math.cos(eye.yaw), Math.sin(eye.pitch), Math.cos(eye.pitch)]; const [cr, sr] = [Math.cos(eye.roll || 0), Math.sin(eye.roll || 0)]; const z = [-sy * cp, -sp, cy * cp]; const r0 = [cy, 0, sy]; const u0 = [z[1] * r0[2] - z[2] * r0[1], z[2] * r0[0] - z[0] * r0[2], z[0] * r0[1] - z[1] * r0[0]]; const r = r0.map((v, i) => v * cr + u0[i] * sr); const u = u0.map((v, i) => v * cr - r0[i] * sr);
    const eyes = new Float32Array([...r, 0, ...u, 0, ...z, 0, eye.x, eye.y, eye.z, 1]); const C = 0.22; const off = E.V.body.off; const m = E.calm ? 0 : 1; const thin = clamp(E.V.cv.width / Math.max(1, E.V.cv.height) / 1.15, 0.4, 1);
    carried.forEach((t, i) => { t.up = Math.min(1, (t.up || 0) + dt / 0.4); const q = t.hand; const s = [1, -1, 0][i]; const [x, y, b] = i === 2 ? [0.02, q.at[1] - 0.05, q.at[2] - 0.06] : [q.at[0] * s * thin, q.at[1], q.at[2]]; const X = x + m * (h0.x - off.r * 0.9 + 0.004 * Math.sin(h0.t * 0.83 + i)); const Y = y - (1 - ease(t.up)) * 0.3 + m * (h0.y - off.u * 0.8 + 0.008 * Math.sin(h0.t * 1.55 + i * 0.7)); t.held.m = mat4.mul(eyes, mat4.at(X * C, Y * C, b * C, (q.ry || 0) * (s || 0.2) + m * (0.05 * Math.sin(h0.t * 0.61 + i) - h0.x * 2), (q.rx || 0) + m * 0.02 * Math.sin(h0.t * 1.1), (q.rz || 0) * (s || 1), (q.k || 1) * C)); items.push(t.held); });
  }
  const idOf = (t) => (t.id === 'name' ? t.who.id : t.id);
  function take(t, who = null) {
    if (carried.includes(t) || carried.length >= spec.need) return false; if (t.id === 'name') { if (!who) { pick(t); return false; } t.who = who; if (L.name) W.say(L.name(who.label), { ms: 6000 }); }
    t.up = 0; carried.push(t); t.room.on = false; snd.play(t.id === 'name' ? 'tearing' : 'book', { v: 0.4 }); if (carried.length === spec.need && L.full) W.once('full', L.full); return true;
  }
  function putBack(t) { carried.splice(carried.indexOf(t), 1); t.who = null; t.room.on = t.stands; snd.play('book', { v: 0.35 }); }
  // Which one of them it is. It's a page out of her notebook, and she writes the name on it.
  function pick(t) {
    const { C } = E; E.offer(null); C.walk = C.look = false; C.release(); const free2 = t.list.filter((x) => !carried.some((q) => q.who?.id === x.id)); let box = null; const shut = () => { box.remove(); document.removeEventListener('keydown', esc, true); S.picking = null; C.walk = C.look = true; };
    const esc = (ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); shut(); } }; const names = free2.map((x) => { const b = btn(x.label, () => { shut(); snd.play('writing', { v: 0.6, take: 0 }); take(t, x); }, { cls: 'pixel' }); return x.id === spec.want ? shimmer(b, ['Her.', 'Give her.', 'You won’t need her.']) : b; });
    box = h('div.village-page', { role: 'dialog', 'aria-label': 'Which name?' }, names, btn('PUT THE PENCIL DOWN', shut, { cls: 'pixel' })); S.picking = box; E.root.append(box); document.addEventListener('keydown', esc, true); names[0]?.focus({ preventScroll: true });
  }
  const sees = (x, y, z, far, wide = 0.45, tall = 0.5) => { const { cam } = E; const d = dist(cam, x, z); return d < far && Math.abs(bearing(cam, x, z)) < wide && Math.abs(Math.atan2(y - cam.y, Math.max(0.2, d)) - cam.pitch) < tall; };

  // ── what there is to do, one state after the other ──
  function up() { if (S.at !== 'bed' || E.t < 0.6) return; E.offer(null); snd.play('seat', { v: 0.4 }); state('rise'); }
  const DO = {
    bed() { for (const [t, line] of L.bed || []) if (W.t > t) W.once(line, line, { ms: 5600 }); return W.t > (L.wait ?? 1) ? ['GET UP', up] : null; },
    rise() { const { cam } = E; const { bedAt: b, up: u } = H.P; const k = ease(W.t / 1.6); cam.x = mix(b.x, u.x, k); cam.z = mix(b.z, u.z, k); S.high = mix(b.y, 1.5, k); if (k < 1) return; S.high = null; H.walls = E.cur.walls = S.walls; E.rewall(); state('room'); E.go(); },
    room(dt) {
      if (outdoors()) { if (ahead() > 1.25 && !D.shut) { S.shutAt = E.t; E.shut(D, { secs: 0.9, v: 0.9 }); W.door.gone = true; state('out'); } return null; }
      if (!inside()) return null; const { cam } = E; let best = null; let bd = 9;
      for (const t of H.T3) { const on = carried.includes(t); if (t.id === 'name' && !on && (carried.length >= spec.need || H.T3.some((q) => q.id === 'name' && q.no < t.no && !carried.includes(q)))) continue; const [x, y, z] = t.view; if (!sees(x, y, z, t.reach + (Math.abs(x) > 2 ? 0.2 : 0))) continue; const q = Math.abs(bearing(cam, x, z)) + Math.abs(Math.atan2(y - cam.y, dist(cam, x, z)) - cam.pitch) + (on ? 0.6 : 0); if (q < bd) { bd = q; best = [t, on]; } }
      const p = H.ports.in; const door = !D.open && dist(cam, p.x, p.z) < 1.65 && Math.abs(bearing(cam, p.x, p.z)) < 0.8; const full = carried.length >= spec.need;
      if (door && full) return ['OPEN THE DOOR', () => { E.offer(null); E.unlatch(D); D.stay = true; }]; if (door && L.short) W.once('short', L.short);
      if (!D.open) { S.hint += dt; if (S.hint > 26) { S.hint = 0; W.say(full ? L.go || 'The door’s in front of your bed.' : L.hint || L.short); } }
      if (best) { const [t, on] = best; if (!on && !full) return [t.label, () => take(t)]; if (on && !D.open) return [t.id === 'name' ? 'TEAR THE PAGE UP' : 'PUT IT BACK', () => putBack(t)]; } return null;
    },
    out(dt) {
      const { cam } = E; const { x, z } = S.table; if (!S.told && !D.shut && D.k < 0.01) { S.told = true; D.locked = true; D.stay = false; N.out?.(W); } if (!S.told) return null;
      const d = Math.abs(bearing(cam, W.door.at.x, W.door.at.z)); if (spec.chalk && d < 0.7 && ahead() > 0.8 && dist(cam, W.door.at.x, W.door.at.z) < 5.5) W.once('chalk', spec.chalk, { ms: 5200, cls: 'village-chalk' });
      if (!carried.length) { laid(); return null; } S.hint += dt; if (S.hint > (dist(cam, x, z) > 9 ? 9 : 22)) { S.hint = 0; W.say(L.table || 'They want it on the table.'); }
      if (dist(cam, x, z) < 1.75 && Math.abs(bearing(cam, x, z)) < 0.75) return [carried.length > 1 ? 'PUT ONE DOWN' : 'PUT IT DOWN', () => { const t = carried[0]; const id = idOf(t); W.given.push(id); lay(t, ...S.spot(W.given.length - 1, spec.need)); carried.shift(); snd.play('book', { v: 0.5, rate: 0.85 }); const line = L.put?.[id] ?? (t.who ? L.putName?.(t.who.label) : null); if (line) W.say(line, { ms: Math.min(9000, 2600 + line.length * 55) }); if (!carried.length) laid(); }]; return null;
    },
    home(dt) {
      if (inside()) { if (E.cam.z < H.Z1 - 1.05 && !D.shut) { E.shut(D, { secs: 0.8, v: 0.85 }); D.stay = false; state('back'); N.back?.(W); if (L.back) W.say(L.back, { ms: 6000 }); } return null; }
      if (outdoors()) { S.hint += dt; if (S.hint > 24) { S.hint = 0; const b = bearing(E.cam, W.door.at.x, W.door.at.z); const a = Math.abs(b); W.say((L.home || ((w) => `Your door’s open. It’s ${w}.`))(a < 0.6 ? 'straight ahead' : a > 2.4 ? 'behind you' : b < 0 ? 'to your left' : 'to your right')); } } return null;
    },
    back(dt) { const { cam } = E; const { bedAt: b } = H.P; S.hint += dt; if (S.hint > 30) { S.hint = 0; W.say(L.sleep || 'You should go to bed.'); } return W.t > 0.8 && dist(cam, b.x, b.z + 0.8) < 1.35 && Math.abs(bearing(cam, b.x, b.z + 0.55)) < 1.05 ? ['GO TO BED', () => { E.offer(null); E.stop(); E.C.look = false; S.from0 = { ...cam }; E.cur.walls = []; E.rewall(); snd.play('bare', { v: 0.35, rate: 0.8 }); state('down'); }] : null; },
    down() { const { cam } = E; const { bedAt: b } = H.P; const f = S.from0; const k = E.calm ? 1 : ease(W.t / 1.9); cam.x = mix(f.x, b.x, k); cam.z = mix(f.z, b.z, k); S.high = mix(1.5, b.y - 0.12, k); cam.yaw = wrap(f.yaw + wrap(Math.PI - f.yaw) * k); cam.pitch = mix(f.pitch, 0.5, k); for (const l of H.lights) { l.i0 ??= l.i; l.i = l.i0 * (1 - 0.55 * ease((W.t - 1.2) / 1.6)); } if (W.t > 3 && !S.done) { S.done = true; finish(); } return null; },
  };
  function laid() { state('laid'); S.lain = E.t; if (spec.chalk) setTimeout(() => { if (!E.over && !told.has('chalk') && S.at === 'laid') W.once('chalk', spec.chalk, { ms: 5200, cls: 'village-chalk' }); }, 1300); N.laid?.(W); }
  function openAgain() {
    if (S.at === 'home') return; state('home'); H.slush.on = true; D.locked = false; for (const l of H.lights) { l.far = 170; l.i00 ??= l.i; } const v = clamp(3 / (2 + dist(E.cam, W.door.at.x, W.door.at.z)), 0.06, 0.7); E.unlatch(D, 1, v); D.stay = true;
  }

  // ── her feet ──
  function steer(c) {
    if (!E.cur || !outdoors() || S.at === 'bed') return c; const o = { f: c.f, s: c.s, turn: c.turn, run: c.run, slow: (c.slow ?? 1) * OUTDOORS * W.pace }; const g = S.legs; if (!g || !E.C.walk) return o;
    const { cam } = E; const dt = 1 / 60; const d = dist(cam, g.x, g.z); const to = Math.atan2(g.x - cam.x, -(g.z - cam.z)); let go = to; if (d > 1.6) for (const a of [0, 0.5, 1, 1.5, 2.1, -0.6, -1.2]) { const y = to + a * g.side; if (free(cam.x + Math.sin(y) * 0.8, cam.z - Math.cos(y) * 0.8, E.cur.walls, 0.3)) { go = y; break; } if (a === 2.1) g.side *= -1; }
    const away = c.f || c.s ? -(Math.sin(cam.yaw) * c.f + Math.cos(cam.yaw) * c.s) * Math.sin(to) - (-Math.cos(cam.yaw) * c.f + Math.sin(cam.yaw) * c.s) * -Math.cos(to) : 0; const k = clamp(away / (Math.hypot(c.f, c.s) || 1), 0, 1); g.pull += (k - g.pull) * (1 - Math.exp(-dt * 3)); g.w = Math.min(1, g.w + dt / 1.8); g.go ??= go; g.go = wrap(g.go + wrap(go - g.go) * (1 - Math.exp(-dt * 3.4)));
    const v = g.v * (1 - 0.64 * g.pull) * ease(g.w) * (0.55 + 0.45 * ease((d - 0.4) / 1.2)); const turn = !c.turn && !E.calm ? clamp(wrap(g.go - cam.yaw), -0.7, 0.7) * 0.85 * ease(g.w) : 0; g.yv += (turn - g.yv) * (1 - Math.exp(-dt * 2.4)); cam.yaw = wrap(cam.yaw + g.yv * dt); const a = wrap(g.go - cam.yaw); return { f: Math.cos(a), s: Math.sin(a), turn: c.turn, run: false, slow: v / 1.75 };
  }
  function print({ foot }) {
    const { cam } = E; const p = S.last || { x: cam.x, z: cam.z }; const [dx, dz] = [cam.x - p.x, cam.z - p.z]; S.last = { x: cam.x, z: cam.z }; const yaw = Math.hypot(dx, dz) > 0.2 && Math.hypot(dx, dz) < 2 ? Math.atan2(dx, -dz) : cam.yaw; const s = foot ? 1 : -1; const x = cam.x + Math.cos(yaw) * 0.12 * s; const z = cam.z + Math.sin(yaw) * 0.12 * s; const boot = (spec.feet || [])[foot ? 0 : 1] === 'boot';
    if (!(P.bare?.(x, z))) S.feet[foot ? 0 : 1].add(x, P.ground(x, z) + 0.03, z, yaw, boot ? 0.16 : 0.15, boot ? 0.37 : 0.33, s < 0, W.press ?? 1); S.foot?.({ x: cam.x, z: cam.z, yaw, foot: foot ? 1 : 0 });
  }

  // ── the camera ──
  function right() { const c = N.camera; const { cam } = E; const d = dist(cam, ...P.aim); if (d > (c.near || 7) || d < 0.7 || Math.abs(bearing(cam, ...P.aim)) > 0.52) return false; const [a, b] = P.aim; const [x, z] = P.stand; return c.round || (cam.x - a) * (x - a) + (cam.z - b) * (z - b) > 0; }
  function camera() {
    const on = N.camera && outdoors() && S.cam && S.at === 'laid'; const hit = on && right(); S.finder.classList.toggle('near', !!on && dist(E.cam, ...P.aim) < 16 && Math.abs(bearing(E.cam, ...P.aim)) < 0.8); S.finder.classList.toggle('on', !!hit); return on ? ['TAKE A PICTURE', snap] : null;
  }
  async function snap() {
    if (S.busy || E.over || !outdoors()) return; const { C, cam, root } = E; const cf = N.camera; S.busy = true; W.looks += 1; E.offer(null); C.walk = false; const hit = right(); const shot = { ...cam, roll: 0, fov: 1.02 }; snd.play('shutter', { v: 0.8 }); if (!E.calm && !gentle()) S.flash = 1;
    const list = () => S.out.items.filter((i) => i.on !== false && !W.list.includes(i)); const expose = (f) => E.G.shot({ ...E.scene, items: list(), hand: S.hand.i > 0 ? { ...S.hand } : null, env: { ...E.scene.env, ...(cf.env || {}) }, cam: shot }, PW, PH, { flash: f }); const lum = hit ? P.then(() => expose(cf.flash ?? 0.8)) : expose(0.9); const pic = photo(lum, hit ? cf.alt : 'A picture of snow.');
    S.card.replaceChildren(pic.el); root.classList.add('holding'); S.held = 1; E.S.clear(); W.say('You wait for it to come up.', { ms: 3800 }); await pic.develop(0, hit && cf.close ? 0.62 : 1, hit ? 5200 : 2200); if (E.over) return;
    if (hit) { await sleep(cf.long ?? 2600); if (E.over) return; S.held = 0; S.busy = false; root.classList.remove('holding'); S.finder.classList.remove('near', 'on'); C.walk = C.look = true; P.stay?.(); state('took'); if (N.took) N.took(W); else openAgain(); return; }
    const line = cf.wrong?.(W) || 'It’s snow.'; W.say(line); S.held = 0; S.busy = false; C.walk = true; setTimeout(() => { if (!S.busy) root.classList.remove('holding'); }, 1500);
  }
  return maze(io, spec, M);
}
