// Musical chairs (Agnes Khan's horror; docs/khan/HORROR17.md). Darley's.
//
// A ring of chairs around a loudspeaker, under the only lamp in the assembly hall. The jingle plays and she walks around them, and when it stops they creak one after the
// other, until there's one left. Nobody's ever in any of them. There's one less each time, and they're bigger. They face outward, so whoever's sitting on one has
// her back to the others, and that's when they change.
//
//   k        how big they are, round by round, and 1 is a chair       at: how far from the middle they stand
//   phase    'lure' it's playing and she's on her way to turn it off · 'stop' they're filling up · 'sit' · 'walk' it's playing · 'lost' · 'top'
import { h, win, clear, btn } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { voice } from '../tape.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { mat4 } from '../gl.js';
import { hall, leaf, lining, doorway, DW, DH } from '../halls.js';
import { across, jambs } from '../odd.js';
import { mesh, chair } from '../places.js';
import { at as spot } from '../models.js';
import { seatAt, speakerAt } from '../fittings.js';
import { chairOpen } from '../gear.js';
import { lampOver } from '../lessons.js';
import { cushion, tubeOf, turned, block, dice } from '../shape.js';
import { flatWhisper } from '../whisper.js';
import { gentle, clamp, ease, wrap, bearing, dist, panOf } from '../view.js';

const TAU = Math.PI * 2; const MID = -9.6;
export const mulberry = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ROUNDS = [{ n: 6, k: 1, at: 1.3 }, { n: 5, k: 1.5, at: 1.6 }, { n: 4, k: 2.2, at: 1.95 }, { n: 3, k: 3.4, at: 2.5 }]; const BIG = 13;
const ASK = ['SIT DOWN', 'HOP UP', 'PULL YOURSELF UP', 'CLIMB UP'];
// The three kinds of chair. seat: how high the cushion lies. ry: which way it's been made.
const KINDS = [{ put: (m) => chair(m, 0, 0, 0, 0, 1, 'wood', 1.25), seat: 0.45, rung: 'wood' }, { put: (m) => seatAt(m, spot(0, 0, 0, Math.PI), { sh: 1.1 }), seat: 0.427, rung: 'enamel' }, { put: (m) => chairOpen(m, spot(0, 0, 0), 1.1), seat: 0.448, rung: 'iron' }];

const DARLEY = {
  sit: ['Sit down, little lamb!', 'The music’s stopped, little lamb! Sit down!', 'Quick, little lamb! There’s one left!'],
  slow: ['Too slow, little lamb! We’ll go again!', 'Oh, you nearly had it! Go around again, little lamb!', 'Somebody got there before you! I’ll give you longer this time!', 'Little lamb, you’re supposed to sit down when it stops! Again!', 'All full! That’s all right, little lamb, I’ll play it again!'],
  less: ['I’ve taken one away!', 'I’ve taken another one away, little lamb!', 'Three left! You’re good at this!'],
  last: ['That one’s yours, little lamb!', 'You won, little lamb! Up you go!', 'Only you left! Go on, little lamb, sit down!'],
};
const KHAN = {
  lure: ['Who leaves that on all night?', 'I hate this fucking song.', 'It’s only the loudspeaker.'],
  stop: ['I didn’t touch it.', 'I hadn’t even switched it off yet.', 'Good. Thank you.'],
  who: ['Who else is playing?', 'There’s five of them sitting there, and I can’t see one.', 'I heard that one sit down.'],
  warm: ['It’s warm.', 'Somebody’s been sitting here.', 'This seat’s warm.'],
  warm2: ['This one’s warm as well.', 'It was somebody else’s. It’s still warm.', 'Warm again. That’s disgusting.'],
  feet: ['My feet don’t reach the floor.', 'I’ve got my feet hanging down like I’m four.', 'I’m short, but I’m not this short.'],
  slow: ['That was mine.', 'Fuck off. I was nearly there.', 'I hope your ass gets cold.'],
  big: ['They weren’t this big before.', 'These aren’t the same chairs.', 'I had to hop for that one.'],
};

// ───────────────────────── what's there ─────────────────────────
// One of the big ones out there, in as few pieces as it takes: 0 at its feet, facing +c, and k = 1.
function plain(m, P, kind) {
  const b = (mat, a, y, c, w, hh, d, sh = 1) => block(m, mat, P, w, hh, d, { a, b: y, c, r: 0.004, sh, skip: 'b' }); const leg = KINDS[kind].rung; const top = kind === 2 ? 'leather' : kind ? 'varnish' : 'wood'; const t = kind ? 0.024 : 0.034;
  for (const s of [-1, 1]) { b(leg, s * 0.167, 0.215, 0.172, t, 0.43, t, 0.95); b(leg, s * 0.167, 0.45, -0.195, t, 0.9, t, 0.95); b(leg, s * 0.167, 0.17, -0.01, t * 0.6, t * 0.6, 0.35, 0.8); }
  b(leg, 0, 0.24, 0.17, 0.32, t * 0.6, t * 0.6, 0.85); b(top, 0, 0.44, 0, 0.39, 0.034, 0.39, 1.1); b(top, 0, 0.79, -0.2, kind ? 0.4 : 0.31, kind ? 0.17 : 0.13, 0.016, 1.1); if (!kind) b(top, 0, 0.62, -0.19, 0.31, 0.05, 0.015, 1.05);
}

function room(E, r, kind) {
  const { G } = E; const K = KINDS[kind]; const m = mesh(); const b = mesh(); const [W, H] = [15, 7]; across(b, -0.06, W, H, { w: DW, h: DH, low: ['wood', 1.5] }); doorway(b, 0, -0.06, Math.PI, { w: DW, h: DH }); lining(b); const wall = G.mesh(b); const ports = { in: { x: 0, z: 0, ry: Math.PI, w: DW, h: DH } }; const way = jambs(-0.03, W, DW);
  const boards = (q, x0, x1, z0, z1) => q.quad('floor', [x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1], { sh: 1.1 }); boards(m, -30, 30, 0, -40);
  // The lamp, on a pole that goes up as far as anybody can see, and the loudspeakers on a stand under it.
  lampOver(m, spot(0, 4.9, MID), 0.24, 0.5); tubeOf(m, 'iron', spot(0, 0, MID), [[0, 5.3, 0], [0, 26, 0]], 0.022, { sh: 1.2, n: 6 });
  turned(m, 'iron', spot(0, 0, MID), [[0.002, 0.3], [0.02, 0.3], [0.035, 0.27], [0.045, 0.04], [0.06, 0.026], [2.42, 0.022], [2.44, 0.05], [2.47, 0.05]], { seg: 14, sh: 1.5, caps: '1' }); for (const s of [0, 1]) speakerAt(m, spot(0, 2.62, MID, s * Math.PI)); block(m, 'iron', spot(0, 2.475, MID), 0.4, 0.012, 0.3, { r: 0.004, sh: 1.6 });
  // There's a light around the pole, under the loudspeakers, and it's on for as long as they're playing.
  const collar = (mat, r, o) => { const q = mesh(); turned(q, mat, spot(0, 2.24, MID), [[0, 0.03], [0.012, r * 0.86], [0.04, r], [0.1, r], [0.128, r * 0.86], [0.14, 0.03]], { seg: 14, ...o }); return q; }; const lit = G.mesh(collar('glow', 0.076, {}), { on: false, gain: 1.15 }); const dead = collar('gray', 0.073, { sh: 0.5 }); for (const y of [2.225, 2.365]) turned(dead, 'iron', spot(0, y, MID), [[0, 0.03], [0.002, 0.082], [0.018, 0.082], [0.02, 0.03]], { seg: 14, sh: 1.5 });
  const lamp = { x: 0, y: 4.72, z: MID, i: 7.5, k: 0.13, far: 80, hood: -0.05, soft: 0.8, air: 0.85, haze: 0.15, floor: 0 }; const small = { x: 0, y: 2.2, z: MID, i: 0, k: 1.3, far: 40, cast: false, air: 0.5 }; const high = { x: 0, y: 5.2, z: MID, i: 0, k: 0.0006, far: 300, fill: true };
  const S = { items: [leaf(G, ports.in, { x: 0, z: 0, ry: 0 }), G.mesh(m), wall, lit, G.mesh(dead)], walls: [...way], ports, people: [], lights: [lamp, small, high], env: { amb: 0.008, fogK: 0.01, fogC: 0.012, fogS: 0.014, snow: 0 }, sound: 'floor', bounds: [-8.6, 8.6, MID - 8.6, -0.2], list: [], hers: null };
  // The chair's the same one every time, at the size that it has to be. Its cushion goes down when there's somebody on it: a full one sinks into a flat one, and that one's dark, since there's somebody between it and the lamp.
  const f = mesh(); K.put(f); const frame = G.mesh(f); const pad = (hh, dent, k, sh) => { const q = mesh(); cushion(q, spot(0, 0, 0.012), { mat: 'linen', w: 0.36 * k, d: 0.35 * k, h: hh, sh, seed: 7, n: 16, dent, creases: 0.8 }); return G.mesh(q); }; const full = pad(0.125, null, 1, 2); const flat = pad(0.052, [0, -0.01, 0.044, 0.125], 0.985, 0.3);
  const squash = (y) => new Float32Array([1, 0, 0, 0, 0, y, 0, 0, 0, 0, 1, 0, 0, K.seat, 0, 1]);
  S.place = (c) => { const t = clamp(c.t, 0, 1); const swing = c.k > 6 || c.t <= 0 || E.calm ? 0 : Math.exp(-c.age * 4.5) * Math.sin(c.age * 13) * 0.05 * c.push; const M = mat4.at(c.x, 0, c.z, c.ry + (0.1 + 0.12 * Math.abs(c.turn)) * Math.sign(c.turn) * t * c.lean, -0.03 * t * c.lean + swing, 0, c.k); c.it[0].m = M; c.it[1].m = mat4.mul(M, squash(1 - 0.8 * ease(t))); c.it[2].m = mat4.mul(M, squash(1)); c.it[2].on = c.on && t > 0; c.it[1].on = c.on && t < 1; c.it[0].on = c.on; };
  S.put = (a, d, k, more = {}) => { const c = { a, k, d, x: Math.sin(a) * d, z: MID + Math.cos(a) * d, ry: a, t: 0, to: 0, secs: 0.3, age: 9, push: 1, lean: 1, turn: dice(Math.round(a * 50), 3) * 2 - 1, on: true, it: [{ ...frame }, { ...full }, { ...flat }], ...more }; for (const it of c.it) E.add(S, it); S.place(c); S.list.push(c); return c; };
  S.drop = (c) => { S.list.splice(S.list.indexOf(c), 1); S.items = S.items.filter((it) => !c.it.includes(it) && it !== c.rungs); }; S.solid = () => { S.walls = [...way, { x: 0, z: MID, hw: 0.2, hd: 0.2, ry: 0 }, ...S.list.filter((c) => c !== S.hers).flatMap((c) => c.walls || [{ x: c.x, z: c.z, hw: 0.2 * c.k, hd: 0.21 * c.k, ry: c.ry }])]; E.rewall(); };
  S.light = (on) => { lit.on = on; small.i = on ? 0.7 : 0; };
  // The last one. It's got rungs, all the way up its front, and it looks at the lamp.
  const g = mesh(); const step = 0.42 / BIG; const top = Math.floor((K.seat - 0.035) / step); for (let i = 1; i <= top; i++) tubeOf(g, K.rung, spot(0, 0, 0), [[-0.168, i * step, 0.186], [0, i * step + 0.0006 * (dice(i, 2) - 0.5), 0.1865], [0.168, i * step, 0.186]], 0.0026, { sh: 1.15 + 0.3 * dice(i, 5), n: 7 }); for (const s of [-1, 1]) tubeOf(g, K.rung, spot(0, 0, 0), [[s * 0.166, 0, 0.187], [s * 0.166, K.seat - 0.02, 0.187]], 0.0034, { sh: 1.1, n: 7 }); const rungs = G.mesh(g);
  S.big = () => { const z = MID + 2.5 + 0.2 * BIG; const c = S.put(0, z - MID, BIG, { ry: Math.PI, z, x: 0, t: 1, to: 1, lean: 0 }); c.rungs = E.add(S, { ...rungs, m: mat4.at(0, 0, z, Math.PI, 0, 0, BIG) }); c.front = z - 0.2 * BIG; c.walls = [{ x: 0, z: c.front + 0.2, hw: 0.2 * BIG, hd: 0.22, ry: 0 }, ...[-1, 1].flatMap((s) => [{ x: s * 0.166 * BIG, z: z + 0.2 * BIG, hw: 0.4, hd: 0.4, ry: 0 }])]; S.solid(); return c; };
  // All the other ones that size, in rings around the same lamp, and she's behind every one of them. What light there is on them comes up with her, once she's over the lamp.
  const far = []; { const q = mesh(); for (const [x0, x1, z0, z1] of [[-150, -30, 0, -40], [30, 150, 0, -40], ...[0, 1, 2, 3, 4].flatMap((i) => [-150, -50, 50].map((x) => [x, x + 100, -40 - i * 25, -65 - i * 25]))]) boards(q, x0, x1, z0, z1); const it = E.add(S, G.mesh(q, { on: false, cast: false })); it.was0 = false; far.push(it); }
  for (let j = 0; j < 6; j++) { const q = mesh(); const R = 25 + j * 17; const n = Math.round(R * TAU / 10.5);
    for (let i = 0; i < n; i++) { const a = (i + (j % 2) * 0.5) / n * TAU; const [x, z] = [Math.sin(a) * R, MID + Math.cos(a) * R]; if (z > 4) continue; plain(q, spot(x, 0, z, a + (dice(i, j, 11) - 0.5) * 0.16, 0, 0, BIG * (1 + 0.05 * (dice(i, j, 4) - 0.5))), kind); }
    const it = E.add(S, G.mesh(q, { on: false, cast: false })); it.was0 = false; far.push(it); }
  S.see = (v) => { wall.on = v < 1; wall.tint = [1 - v, 1 - v, 1 - v]; high.i = 1.25 * v; S.env.fogK = 0.01 - 0.006 * v; for (const it of far) it.on = v > 0.002; };
  return S;
}

// ───────────────────────── the game ─────────────────────────
export function chairsWidget(io, spec) {
  const r = mulberry((spec.seed ?? 1) >>> 0); const pick = (l) => l[Math.floor(r() * l.length)]; const kind = Math.floor(r() * 3); const lines = Object.fromEntries(Object.entries(KHAN).map(([k, l]) => [k, pick(l)])); const dar = Object.fromEntries(Object.entries(DARLEY).map(([k, l]) => { const q = [...l]; const o = []; while (q.length) o.push(q.splice(Math.floor(r() * q.length), 1)[0]); return [k, o]; })); const long = [0, 1, 2, 3].map(() => 5 + r() * 4); const turnBy = r() * TAU;
  const note = h('div', { style: 'position:absolute;left:50%;top:12px;transform:translateX(-50%);background:#000;color:#fff;padding:2px 12px;font-size:19px;letter-spacing:.3em;pointer-events:none;z-index:3', 'aria-label': 'The music’s playing' }, '♪♪♪'); note.hidden = true;
  const T = { phase: 'lure', no: 0, t: 0, slow: 0, tag: null, jt: 0, walked: 0, last: 0 };
  const says = (E, t) => { E.W.drop(); E.S.say(t, { ms: 4200, cls: 'whisper.by-darley' }); io.record?.({ s: 'whisper', t }); };
  const creak = (E, c, v = 0.7) => { const pan = panOf(bearing(E.cam, c.x, c.z)); const d = dist(E.cam, c.x, c.z); const q = v * clamp(1.5 / (0.8 + d * 0.22), 0.25, 1) * (gentle() ? 0.7 : 1); const rate = 1 / c.k ** 0.32; snd.play('woodcreak', { v: q, pan, rate }); snd.play('sit', { v: q * 0.8, pan, rate, at: 0.1 }); };
  // The jingle, and the light on the loudspeaker that says the same thing.
  const play = (S, on) => { if (on === !!T.tag) return; S.light(on); note.hidden = !on; if (!on) { voice.fade(0.04, T.tag); T.tag = null; snd.play('paclick', { v: 0.5 }); return; } T.tag = {}; T.jt = 0; snd.play('paclick', { v: 0.4 }); };
  const jingle = (E, dt) => { if (!T.tag) return; T.jt -= dt; if (T.jt > 0) return; T.jt = 11.2; voice.jingle(3, { tag: T.tag, secs: 11, v: 0.4, pan: panOf(bearing(E.cam, 0, MID)) * 0.6 }); };
  const go = (phase) => { T.phase = phase; T.t = 0; T.said = 0; };
  const angle = (E) => Math.atan2(E.cam.x, E.cam.z - MID); const apart = (a, b) => Math.abs(wrap(a - b));
  // Which one's left. It's never one that she's standing next to, and it's never behind the whole ring from her in the first round.
  const choose = (E, S) => { const me = angle(E); if (T.no === 3) return S.list.filter((c) => c.k === ROUNDS[3].k).sort((a, b) => apart(a.a, Math.PI) - apart(b.a, Math.PI))[0]; const l = S.list.filter((c) => c.k === ROUNDS[T.no].k); const ok = l.filter((c) => apart(c.a, me) > 0.95 && (T.no || apart(c.a, me) < 2.3)); return ok.length ? ok[Math.floor(r() * ok.length)] : l.sort((a, b) => apart(b.a, me) - apart(a.a, me))[0]; };
  const halt = (E, S) => {
    play(S, false); go('stop'); S.free = choose(E, S); const me = angle(E); const rest = S.list.filter((c) => c !== S.free); const dir = r() < 0.5 ? 1 : -1; const from = r() * TAU; rest.sort((a, b) => ((dir * (a.a - from)) % TAU + TAU) % TAU - ((dir * (b.a - from)) % TAU + TAU) % TAU);
    const more = (gentle() ? 1.35 : 1) * 1.38 ** T.slow; const gap = 0.85 * more; rest.forEach((c, i) => { c.at = (T.no ? 0.7 : 1.5) + i * gap; }); const way = apart(S.free.a, me) * (ROUNDS[T.no].at + 1.1) / 1.45; T.limit = Math.max((T.no ? 0.7 : 1.5) + rest.length * gap + 5.5, way + 7) * more; if (!T.no) T.limit += 4;
  };
  const sitOn = (E, S, c) => {
    const { cam } = E; E.offer(null); E.stop(); E.C.look = false; for (const q of S.list) if (q !== c && q.t < 1) q.at = Math.min(q.at ?? 0, T.t + 0.25 + 0.3 * r());
    go('sit'); S.hers = c; S.solid(); const out = [Math.sin(c.a), Math.cos(c.a)]; const low = KINDS[kind].seat * c.k; const front = 0.2 * c.k + 0.34; T.g = { t: 0, secs: [1.25, 1.35, 2.1, 2.9][T.no], up: c.k > 2, x0: cam.x, z0: cam.z, yaw0: cam.yaw, pitch0: cam.pitch, fx: c.x + out[0] * front, fz: c.z + out[1] * front, sx: c.x + out[0] * 0.07 * c.k, sz: c.z + out[1] * 0.07 * c.k, y: low + 0.74, face: wrap(Math.PI - c.a), hop: [0.02, 0.16, 0, 0][T.no], c }; snd.play('bare', { v: 0.4, at: 0.2 });
  };
  const sitting = (E, S, dt) => {
    const g = T.g; const { cam } = E; g.t += dt; const u = clamp(g.t / g.secs, 0, 1); const e = (a, b) => ease((u - a) / (b - a)); const p = e(0, g.up ? 0.24 : 0.42); const q = g.up ? e(0.52, 0.95) : e(0.42, 1); const x = g.x0 + (g.fx - g.x0) * p; const z = g.z0 + (g.fz - g.z0) * p; cam.x = x + (g.sx - g.fx) * q; cam.z = z + (g.sz - g.fz) * q;
    // The low ones she sits down on backwards. The high ones she goes up with her face to them, a foot on the bar first, and turns around when she's there.
    const rise = g.up ? 0.45 * e(0.24, 0.42) + 0.55 * e(0.44, 0.72) : q; const over = E.calm ? 0 : g.up ? 0.16 * Math.sin(Math.PI * e(0.5, 1)) : g.hop * Math.sin(Math.PI * q); cam.y = 1.5 + (g.y - 1.5) * rise + over;
    const back = wrap(g.face + Math.PI); if (g.up) { const t1 = g.yaw0 + wrap(back - g.yaw0) * e(0, 0.26); const t2 = e(0.66, 1); cam.yaw = wrap(t1 + Math.PI * t2); } else cam.yaw = wrap(g.yaw0 + wrap(g.face - g.yaw0) * e(0, 0.5)); cam.pitch = g.pitch0 * (1 - e(0, 0.3)) - 0.05 * e(0.7, 1) + (g.up ? 0.18 * Math.sin(Math.PI * e(0.05, 0.6)) : -0.2 * Math.sin(Math.PI * e(0.2, 0.9)));
    if (g.up && u > 0.3 && !g.foot) { g.foot = 1; snd.play('woodcreak', { v: 0.5, rate: 0.8 }); } if (u > 0.8 && !g.c.to) { g.c.to = 1; g.c.secs = 0.35; g.c.age = 0; g.c.push = 0.5; creak(E, g.c, 0.8); }
    if (u >= 1) { g.done = true; E.C.look = true; g.hold = 0; }
  };
  // She's sitting there with her back to them. That's when there's one less, and they're bigger.
  const change = (E, S) => {
    const mine = S.hers; for (const c of [...S.list]) if (c !== mine) S.drop(c); T.no += 1; S.free = null;
    if (T.no === 4) { S.last = S.big(); return; } const R = ROUNDS[T.no]; for (let i = 0; i < R.n; i++) S.put(wrap(mine.a + (i + 0.5) / R.n * TAU), R.at, R.k); S.solid();
  };
  const seated = (E, S, dt) => {
    const g = T.g; const { cam } = E; g.hold += dt; cam.x = g.sx; cam.z = g.sz; cam.y = g.y; const wide = Math.atan(Math.tan(cam.fov / 2) * E.V.cv.width / Math.max(1, E.V.cv.height)); const most = clamp(1.78 - wide, 0.35, 1.1); const off = wrap(cam.yaw - g.face); if (Math.abs(off) > most) cam.yaw = wrap(g.face + Math.sign(off) * most);
    if (T.said < 1 && g.hold > 0.6) { T.said = 1; E.W.say([lines.warm, lines.warm2, lines.feet, null][T.no]); } if (T.said < 2 && g.hold > 2.6 && Math.abs(off) <= most + 0.01) { T.said = 2; change(E, S); says(E, T.no === 4 ? dar.last[0] : DARLEY.less[T.no - 1]); }
    if (T.said < 3 && g.hold > 4.4) { T.said = 3; play(S, true); } if (T.said === 3 && !g.off && g.hold > 5) { E.offer('GET UP', () => { E.offer(null); g.off = 0.001; g.yaw1 = cam.yaw; E.C.look = false; }); if (g.hold > 16) E.W.say('It’s started again. I’ve got to get up.'); }
    if (g.off) { g.off += dt; const s = [0.8, 0.9, 1.05, 1.3][T.no - 1]; const u = clamp(g.off / s, 0, 1); const e = ease(u); const c = g.c; const out = [Math.sin(c.a), Math.cos(c.a)]; const d = 0.2 * c.k + 0.6; cam.x = g.sx + (c.x + out[0] * d - g.sx) * ease(u / 0.8); cam.z = g.sz + (c.z + out[1] * d - g.sz) * ease(u / 0.8); cam.y = g.y + (1.5 - g.y) * (g.y > 1.6 ? u * u : e); if (u >= 1) { snd.play('floor', { v: clamp(0.25 + c.k * 0.16, 0, 0.8), rate: 0.85 }); c.to = 0; c.secs = 0.5; creak(E, c, 0.4); S.old = c; S.hers = null; S.solid(); E.C.look = true; E.go(); T.walked = 0; T.was = angle(E); go('walk'); } }
  };
  // The one before last goes when she's turned her back on it.
  const clean = (E, S) => { const c = S.old; if (!c) return; const wide = Math.atan(Math.tan(E.cam.fov / 2) * E.V.cv.width / Math.max(1, E.V.cv.height)); if (dist(E.cam, c.x, c.z) > 0.5 + c.k * 0.5 && Math.abs(bearing(E.cam, c.x, c.z)) > wide + 0.3 + Math.atan(0.35 * c.k / Math.max(0.6, dist(E.cam, c.x, c.z)))) { S.drop(c); S.old = null; S.solid(); } };
  // Which one she's in front of.
  const nearest = (E, S) => { let best = null; for (const c of S.list) { const d = dist(E.cam, c.x, c.z); if (d < 0.5 * c.k + 0.95 && Math.abs(bearing(E.cam, c.x, c.z)) < 1.15 && (!best || d < best[1])) best = [c, d]; } return best && best[0]; };
  const outside = (E, c) => (E.cam.x - c.x) * Math.sin(c.a) + (E.cam.z - c.z) * Math.cos(c.a) > -0.1 * c.k || c.k < 1.2;
  const climb = (E, S) => { const c = S.last; const { cam } = E; E.offer(null); E.stop(); go('climb'); S.hers = c; S.solid(); T.g = { t: 0, y: 0, x0: cam.x, z0: cam.z, yaw0: cam.yaw, pitch0: cam.pitch, c, z: c.front - 0.42, rung: 0 }; };
  const seat = KINDS[kind].seat * BIG;
  const climbing = (E, S, dt) => {
    const g = T.g; const { cam } = E; g.t += dt; const c = g.c; const a = ease(g.t / 1.1); if (g.t < 1.1) { cam.x = g.x0 * (1 - a) + clamp(g.x0, -1.4, 1.4) * a; cam.z = g.z0 + (g.z - g.z0) * a; cam.yaw = wrap(g.yaw0 + wrap(Math.PI - g.yaw0) * a); cam.pitch = g.pitch0 + (0.3 - g.pitch0) * a; g.x = clamp(g.x0, -1.4, 1.4); return; }
    // A rung at a time. She can look around while she's at it.
    const top = seat - 0.1; if (g.y < top) { const n = Math.floor(g.y / 0.42); if (n >= g.rung) { g.rung = n + 1; snd.play(n % 2 ? 'bare' : 'woodcreak', { v: 0.32, rate: n % 2 ? 0.9 : 0.75 + 0.1 * r(), pan: n % 2 ? 0.15 : -0.15 }); } const u = (g.y / 0.42) % 1; g.y = Math.min(top, g.y + dt * (E.calm ? 0.62 : 0.3 + 0.75 * Math.sin(Math.PI * clamp(u * 0.94 + 0.03, 0, 1)))); cam.x = g.x + (E.calm ? 0 : 0.035 * Math.sin(g.y / 0.42 * Math.PI)); cam.z = g.z; cam.y = 1.5 + g.y; g.yaw0 = cam.yaw; g.pitch0 = cam.pitch; return; }
    // Over the edge, around, and down onto it.
    if (!g.v) { g.v = 0.0001; E.C.look = false; } g.v += dt; const u = clamp(g.v / 3.2, 0, 1); const e = (p, q) => ease((u - p) / (q - p)); cam.x = g.x; cam.z = g.z + 1.25 * e(0, 0.5) - 0.32 * e(0.62, 1); cam.y = 1.5 + top + (seat + 1.55 - 1.5 - top) * e(0, 0.45) - 0.38 * e(0.6, 0.95); const back = wrap(Math.PI - g.yaw0); const y1 = g.yaw0 + back * e(0, 0.2); cam.yaw = wrap(y1 + Math.PI * e(0.34, 0.82)); cam.pitch = g.pitch0 + (-0.35 - g.pitch0) * e(0, 0.25) + 0.3 * e(0.4, 0.85); if (u > 0.85 && !g.sat) { g.sat = true; creak(E, c, 0.8); }
    if (u >= 1) { go('top'); g.sx = cam.x; g.sz = cam.z; g.sy = cam.y; g.face = 0; E.C.look = true; }
  };
  const segs = {
    way: (E) => ({ ...hall(E.G, { len: 6.5, end: 'door', mouth: 'door', doors: 1, lit: [1], seed: 5 + (spec.seed || 0) % 9, shoes: 'in' }), next: { out: 'room' } }),
    room: (E) => {
      const S = room(E, r, kind); for (let i = 0; i < 6; i++) S.put(turnBy + i / 6 * TAU, ROUNDS[0].at, 1); S.solid(); S.see(0); E.d.room = S; S.enter = (_, from) => { if (from) E.W.say(lines.lure); };
      S.step = (_, dt) => {
        const { cam } = E; T.t += dt; if (E.over) return;
        // Whoever's sitting down, and getting up again.
        for (const c of S.list) { if (c.at != null && T.phase !== 'walk' && T.t >= c.at) { c.at = null; c.to = 1; c.age = 0; c.push = 1; c.secs = 0.3; creak(E, c); T.taken = (T.taken || 0) + 1; } c.age += dt; const was = c.t; c.t = c.to > c.t ? Math.min(c.to, c.t + dt / c.secs) : Math.max(c.to, c.t - dt / c.secs); if (was !== c.t || c.age < 1.4) S.place(c); }
        clean(E, S); const near = nearest(E, S);
        if (T.phase === 'lure') { const d = dist(cam, 0, MID); if (d < 3.4) { T.wait = (T.wait || 0) + dt; if (d < 2.9 || T.wait > 4) { S.ports.in.door.locked = true; E.shut(S.ports.in.door); halt(E, S); } } else if (T.t > 26) E.W.say('It’s the loudspeaker. I only have to switch it off.'); return; }
        if (T.phase === 'stop') {
          if (!T.no && T.said < 1 && T.t > 0.5) { T.said = 1; E.W.say(lines.stop); } if ((T.no ? T.t > 0.9 : T.t > 4.2) && T.said < 2 && (!T.no || T.slow)) { T.said = 2; says(E, dar.sit[T.no % 3]); } if (!T.no && T.said === 2 && T.t > 8.5) { T.said = 3; E.W.say(lines.who); }
          const c = S.free; if (T.t > T.limit - 1.9 && c.to === 0) { c.to = 1; c.secs = 1.9; c.age = 9; }
          if (c.t >= 1) { E.offer(null); creak(E, c, 1); T.slow += 1; go('lost'); return; }
          if (near === c && outside(E, c)) E.offer(ASK[T.no], () => { c.to = c.t = 0; S.place(c); T.slow = 0; sitOn(E, S, c); }); else { E.offer(null); if (near && near.to) E.W.say(near.k > 1.2 ? 'This one’s gone too.' : 'There’s somebody in this one.'); }
          return;
        }
        if (T.phase === 'lost') { if (T.t > 0.7 && !T.said) { T.said = 1; says(E, dar.slow[(T.slow - 1 + T.no) % 5]); } if (T.t > 3.4 && T.said === 1) { T.said = 2; E.W.say(lines.slow); S.list.forEach((c, i) => { c.up = 0.3 * i; }); } if (T.said === 2) { for (const c of S.list) if (c.up != null && T.t > 3.6 + c.up) { c.up = null; c.to = 0; c.secs = 0.45; creak(E, c, 0.35); } if (T.t > 5.6) { play(S, true); T.walked = 0; T.was = angle(E); go('walk'); } } return; }
        if (T.phase === 'sit') { if (!T.g.done) sitting(E, S, dt); else seated(E, S, dt); return; }
        if (T.phase === 'walk') {
          E.offer(null); const a = angle(E); T.walked += Math.abs(wrap(a - T.was)); T.was = a;
          if (T.no === 4) { const c = S.last; if (T.said < 1 && T.t > 2.5 && Math.abs(bearing(cam, 0, c.z)) < 0.6) { T.said = 1; } if (T.t > 5 && cam.z < c.front && dist(cam, 0, c.front) < 5.5 && Math.abs(bearing(cam, 0, c.z)) < 0.9) { play(S, false); go('last'); } else if (T.t > 30) E.W.say('There’s only one, and I’m not even going to say it.'); return; }
          if (T.said < 1 && T.t > 1.6) { T.said = 1; E.W.say(T.slow ? 'All right. Around again.' : T.no === 1 ? 'You go around until it stops. All right.' : T.no === 2 ? lines.big : null); } if (T.t > 9 && T.walked < 0.7) E.W.say('I’ve got to walk around them.');
          const want = long[T.no] + (T.slow ? 0.5 : 0); if (T.t > want && !(S.old && T.t < want + 9) && (T.walked > 1.1 || T.t > want + 14) && dist(cam, 0, MID) < 7.4) halt(E, S); return;
        }
        if (T.phase === 'last') { const c = S.last; const d = dist(cam, clamp(cam.x, -1.8, 1.8), c.front); if (cam.z < c.front + 0.3 && d < 1.5 && Math.abs(cam.x) < 2.4 && Math.abs(bearing(cam, cam.x * 0.5, c.z)) < 1.2) E.offer('CLIMB UP', () => climb(E, S)); else { E.offer(null); if (T.t > 9) E.W.say('It’s got rungs. Of course it’s got rungs.'); } return; }
        if (T.phase === 'climb') { climbing(E, S, dt); S.see(ease((cam.y - 4.3) / 2.6)); return; }
        if (T.phase === 'top') { const g = T.g; cam.x = g.sx; cam.y = g.sy; cam.z = g.sz; const off = wrap(cam.yaw); if (Math.abs(off) > 1.15) cam.yaw = Math.sign(off) * 1.15; if (T.t > 9) E.offer('SHUT YOUR EYES', () => E.end({ lost: T.lost || 0 }, 1500)); if (T.t > 40) E.end({}, 1500); }
      };
      // The dark's as big as it is, and she isn't going out into it.
      S.live = (_, dt) => { jingle(E, dt); if (E.cur !== S) return; const { cam } = E; const b = S.bounds; if (T.phase === 'walk' || T.phase === 'lure' || T.phase === 'stop') { if (cam.x <= b[0] + 0.02 || cam.x >= b[1] - 0.02 || cam.z <= b[2] + 0.02) E.W.say('I can’t see a thing out here. I’m going back to the chairs.'); } };
      return S;
    },
  };
  return maze(io, spec, {
    label: 'An assembly hall at night. There’s a ring of chairs under a lamp.', start: spec.start || 'way', speed: 1.85, barefoot: true, segs, from: { x: 0, z: -0.9 },
    begin(E) { drone.set(null, 2); const bed = snd.loop('empty', { v: 0.45 }); snd.ready('sit', 'woodcreak', 'paclick', 'bare'); T.tag = {}; T.jt = 0; note.hidden = false; E.root.append(note); E.V.onEnd(() => { bed?.stop(0.4); if (T.tag) voice.fade(0.4, T.tag); }); },
    step(E, dt) { const S = E.d.room; if (S && T.tag && T.phase === 'lure') { S.light(true); if (E.cur !== S) jingle(E, dt); } if (window.WFS?.test) window.WFS.chairs = { T, S }; },
  });
}

// ───────────────────────── in words ─────────────────────────
const SEATS = [
  ['There are six chairs in a ring under the lamp, and they’re facing outward. The loudspeaker’s in the middle. You’re reaching for the switch when the music stops, and a chair creaks. Then the one next to it creaks. You can’t see anybody.', 'SIT DOWN', 'The seat’s warm.'],
  ['The music starts again, so you get up and walk around with it. There are five now, and the seats are as high as your hips. It stops, and four of them creak.', 'HOP UP', 'This one’s warm too, and your feet don’t reach the floor.'],
  ['There are four now, and you’d have to pull yourself up with your arms. You go around them with one hand out. The music stops.', 'PULL YOURSELF UP', 'You get your stomach over the edge and then the rest of you. Three chairs are creaking behind your back.'],
  ['Three. You can walk under the seats if you duck. When it stops you hear two of them take the weight, one after the other.', 'CLIMB UP', 'You sit there with your legs hanging down, and you can feel through the wood that somebody was here before you.'],
  ['There’s only one chair. The seat’s higher than the lamp, and there are rungs up the front of it like on a ladder.', 'CLIMB UP', null],
];
export function chairsText(io, spec = {}) {
  const r = mulberry((spec.seed ?? 1) >>> 0); const pick = (l) => l[Math.floor(r() * l.length)];
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let n = 0; root.append(win('THE ASSEMBLY HALL', [say, acts])); const slow = Math.floor(r() * 2) + 1; let missed = false;
    const show = (first = null) => { clear(say); clear(acts); say.append(...(first ? [h('p', first)] : []), h('p', SEATS[n][0])); if (n && n < 4) say.append(h('p.whisper.by-darley', DARLEY.less[n - 1])); if (n === 4) say.append(h('p.whisper.by-darley', pick(DARLEY.last)));
      acts.append(btn(SEATS[n][1], () => { snd.play('woodcreak', { v: 0.6, rate: 1 - n * 0.09 }); if (n === slow && !missed) { missed = true; clear(say); clear(acts); say.append(h('p', 'You’re too slow. The last one creaks when you’ve got your hand on it, so all of them are taken.'), h('p.whisper.by-darley', pick(DARLEY.slow)), flatWhisper(pick(KHAN.slow))); acts.append(btn('GO AROUND AGAIN', () => { clear(say); clear(acts); say.append(h('p', 'It plays for longer this time. It stops, and you’re standing right in front of the empty one.')); acts.append(btn(SEATS[n][1], next, { cls: 'pixel' })); }, { cls: 'pixel' })); return; } next(); }, { cls: 'pixel' })); };
    const next = () => { const t = SEATS[n][2]; n += 1; if (n < 5) { show(t); return; } clear(say); clear(acts); say.append(h('p', 'You go up it a rung at a time, past the lamp, and you sit down on the edge.'), h('p', 'You can see over the lamp from here. The floor goes on a long way out, and it’s full of chairs. They’re as high as this one, and they’re standing in rings around you, one ring behind the other, until it’s too dark. They’ve all got their backs to you.')); acts.append(btn('SHUT YOUR EYES', () => { clear(io.stage); resolve(null); }, { cls: 'pixel' })); };
    show();
  });
}
