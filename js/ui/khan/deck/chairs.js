// Musical chairs (Agnes Khan's horror; docs/khan/HORROR17.md, HORROR18.md). Darley's.
//
// A ring of chairs around a loudspeaker, under the only lamp in the assembly hall. The jingle plays and she walks around them, and when it stops they creak one after the
// other, until there's one left. Nobody's ever in any of them. There's one less each time, and they're bigger. They face outward, so whoever's sitting on one has
// her back to the others, and that's when they change.
//
//   k        how big they are, round by round, and 1 is a chair       at: how far from the middle they stand
//   phase    'lure' it's playing and she's on her way to turn it off · 'stop' they're filling up · 'sit' · 'walk' it's playing · 'lost' · 'top'
//   chairs_seat.js has the chairs themselves and how they move, and what's on the floor under them. Khan's own body is in here: every way she gets on and off one is a few curves over time.
import { h, win, clear, btn } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { voice } from '../tape.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { hall, leaf, lining, doorway, DW, DH } from '../halls.js';
import { across, jambs } from '../odd.js';
import { mesh, chair } from '../places.js';
import { at as spot } from '../models.js';
import { seatAt, speakerAt } from '../fittings.js';
import { chairOpen } from '../gear.js';
import { lampOver } from '../lessons.js';
import { tubeOf, turned, block, dice } from '../shape.js';
import { flatWhisper } from '../whisper.js';
import { goal, flatGoal } from '../goal.js';
import { recall } from '../recall.js';
import { mat4 } from '../gl.js';
import { curve, looksAt, seats, tow, painted, cable } from './chairs_seat.js';
import { gentle, clamp, ease, wrap, bearing, dist, panOf } from '../view.js';

const TAU = Math.PI * 2; const MID = -9.6;
export const mulberry = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ROUNDS = [{ n: 6, k: 1, at: 1.3 }, { n: 5, k: 1.5, at: 1.6 }, { n: 4, k: 2.2, at: 1.95 }, { n: 3, k: 3.4, at: 2.5 }]; const BIG = 13;
const ASK = ['SIT DOWN', 'HOP UP', 'PULL YOURSELF UP', 'CLIMB UP'];
// The three kinds of chair. seat: how high the cushion lies. feet: where the back legs and the front legs stand. post: where the cushion's tied to it
const KINDS = [{ put: (m) => chair(m, 0, 0, 0, 0, 1, 'wood', 1.25), seat: 0.45, feet: [-0.215, 0.19], post: -0.178, rung: 'wood' }, { put: (m) => seatAt(m, spot(0, 0, 0, Math.PI), { sh: 1.1 }), seat: 0.427, feet: [-0.225, 0.196], post: -0.192, rung: 'enamel' }, { put: (m) => chairOpen(m, spot(0, 0, 0), 1.1), seat: 0.448, feet: [-0.218, 0.236], post: null, rung: 'iron' }];
const GOAL = ['Turn the music off.', 'Sit down when the music stops.', 'Sit down.'];
// What Khan says when she looks at something that's got nothing to do with the game.
const LOOK = { line: 'There’s a number painted under the chairs. Is that where we stand if there’s a fire?', plug: 'It isn’t even plugged in.' };

const DARLEY = {
  sit: ['Sit down, little lamb!', 'The music’s stopped, little lamb! Sit down!', 'Quick, little lamb! There’s one left!'],
  slow: ['Too slow, little lamb! We’ll go again!', 'Oh, you nearly had it! Go around again, little lamb!', 'Somebody got there before you! I’ll give you longer this time!', 'Little lamb, you’re supposed to sit down when it stops! Again!', 'All full! That’s all right, little lamb, I’ll play it again!'],
  less: ['I’ve taken one away!', null, 'Three left! You’re good at this!'],
  last: ['That one’s yours, little lamb!', 'You won, little lamb! Up you go!', 'Only you left! Go on, little lamb, sit down!'],
};
const KHAN = {
  lure: ['Who leaves that on all night?', 'I hate this fucking song.', 'It’s only the loudspeaker.'],
  who: ['Who else is playing?', 'There’s five of them sitting there, and I can’t see one.', 'I heard that one sit down.'],
  warm: ['It’s warm.', 'Somebody’s been sitting here.', 'This seat’s warm.'],
  feet: ['My feet don’t reach the floor.', 'I’ve got my feet hanging down like I’m four.', 'I’m short, but I’m not this short.'],
  slow: ['That was mine.', 'Fuck off. I was nearly there.', 'I hope your ass gets cold.'],
  big: ['They weren’t this big before.', 'These aren’t the same chairs.', 'I had to hop for that one.'],
  tow: ['Where the fuck was that one going?', 'That one went out there by itself.', 'It can keep that one. I’m not going out there to get it.'],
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
  turned(m, 'iron', spot(0, 0, MID), [[0.002, 0.3], [0.02, 0.3], [0.035, 0.27], [0.045, 0.04], [0.06, 0.026], [2.42, 0.022], [2.44, 0.05], [2.47, 0.05]], { seg: 14, sh: 1.5, caps: '1' }); for (const s of [0, 1]) speakerAt(m, spot(0, 2.62, MID, s * Math.PI)); block(m, 'iron', spot(0, 2.475, MID), 0.4, 0.012, 0.3, { r: 0.004, sh: 1.6 }); const plug = cable(m, MID, r() * TAU);
  // There's a light around the pole, under the loudspeakers, and it's on for as long as they're playing.
  const collar = (mat, r, o) => { const q = mesh(); turned(q, mat, spot(0, 2.24, MID), [[0, 0.03], [0.012, r * 0.86], [0.04, r], [0.1, r], [0.128, r * 0.86], [0.14, 0.03]], { seg: 14, ...o }); return q; }; const lit = G.mesh(collar('glow', 0.076, {}), { on: false, gain: 1.15 }); const dead = collar('gray', 0.073, { sh: 0.5 }); for (const y of [2.225, 2.365]) turned(dead, 'iron', spot(0, y, MID), [[0, 0.03], [0.002, 0.082], [0.018, 0.082], [0.02, 0.03]], { seg: 14, sh: 1.5 });
  const lamp = { x: 0, y: 4.72, z: MID, i: 7.5, k: 0.13, far: 80, hood: -0.05, soft: 0.8, air: 0.85, haze: 0.15, floor: 0 }; const small = { x: 0, y: 2.2, z: MID, i: 0, k: 1.3, far: 40, cast: false, air: 0.5 }; const high = { x: 0, y: 5.2, z: MID, i: 0, k: 0.0006, far: 300, fill: true };
  const S = { items: [leaf(G, ports.in, { x: 0, z: 0, ry: 0 }), G.mesh(m), wall, lit, G.mesh(dead)], walls: [...way], ports, people: [], lights: [lamp, small, high], env: { amb: 0.008, fogK: 0.01, fogC: 0.012, fogS: 0.014, snow: 0 }, sound: 'floor', bounds: [-8.6, 8.6, MID - 8.6, -0.2], list: [], hers: null, mid: MID, plug };
  // The line from the fire drill comes in from the door and stops under the chairs, and there's the number.
  const px = (r() < 0.5 ? -1 : 1) * (0.25 + 0.3 * r()); S.items.push(painted(G, px, -1.3, MID + 1.62, 27, r)); S.line = [px, 0.004, MID + 1.32];
  // The chair's the same one every time, at the size that it has to be.
  const M = seats(E, K); Object.assign(S, { place: M.place, M });
  S.put = (a, d, k, more = {}) => { const c = M.make({ a, k, d, x: Math.sin(a) * d, z: MID + Math.cos(a) * d, ry: a, t: 0, to: 0, secs: 0.3, lean: 1, turn: dice(Math.round(a * 50), 3) * 2 - 1, on: true, ...more }); for (const it of c.it) E.add(S, it); S.place(c); S.list.push(c); return c; };
  S.drop = (c, keep = false) => { S.list.splice(S.list.indexOf(c), 1); if (keep) return; S.items = S.items.filter((it) => !c.it.includes(it) && it !== c.rungs); }; S.solid = () => { S.walls = [...way, { x: 0, z: MID, hw: 0.2, hd: 0.2, ry: 0 }, ...S.list.filter((c) => c !== S.hers).flatMap((c) => c.walls || [{ x: c.x, z: c.z, hw: 0.2 * c.k, hd: 0.21 * c.k, ry: c.ry }])]; E.rewall(); };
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
  const note = h('div.chairs-note', { role: 'img', 'aria-label': 'The music’s playing' }, '♪♪♪'); note.hidden = true;
  const T = { phase: 'lure', no: 0, t: 0, slow: 0, tag: null, jt: 0, walked: 0, last: 0 };
  const says = (E, t) => { E.W.drop(); E.S.say(t, { ms: 4200, cls: 'whisper.by-darley' }); io.record?.({ s: 'whisper', t }); };
  const creak = (E, c, v = 0.7) => { const pan = panOf(bearing(E.cam, c.x, c.z)); const d = dist(E.cam, c.x, c.z); const q = v * clamp(1.5 / (0.8 + d * 0.22), 0.25, 1) * (gentle() ? 0.7 : 1); const rate = 1 / c.k ** 0.32; snd.play('woodcreak', { v: q, pan, rate }); snd.play('sit', { v: q * 0.8, pan, rate, at: 0.1 }); };
  // The jingle, and the light on the loudspeaker that says the same thing.
  const play = (S, on) => { if (on === !!T.tag) return; S.light(on); note.hidden = !on; if (!on) { voice.fade(0.04, T.tag); T.tag = null; snd.play('paclick', { v: 0.5 }); return; } T.tag = {}; T.jt = 0; snd.play('paclick', { v: 0.4 }); };
  const jingle = (E, dt) => { if (!T.tag) return; T.jt -= dt; if (T.jt > 0) return; T.jt = 11.2; voice.jingle(3, { tag: T.tag, secs: 11, v: 0.4, pan: panOf(bearing(E.cam, 0, MID)) * 0.6 }); };
  const go = (phase) => { T.phase = phase; T.t = 0; T.said = T.heard = T.sat = 0; };
  const angle = (E) => Math.atan2(E.cam.x, E.cam.z - MID); const apart = (a, b) => Math.abs(wrap(a - b));
  // Which one's left. It's never one that she's standing next to, and it's never behind the whole ring from her in the first round.
  const choose = (E, S) => { const me = angle(E); if (T.no === 3) return S.list.filter((c) => c.k === ROUNDS[3].k).sort((a, b) => apart(a.a, Math.PI) - apart(b.a, Math.PI))[0]; const l = S.list.filter((c) => c.k === ROUNDS[T.no].k); const ok = l.filter((c) => apart(c.a, me) > 0.95 && (T.no || apart(c.a, me) < 2.3)); return ok.length ? ok[Math.floor(r() * ok.length)] : l.sort((a, b) => apart(b.a, me) - apart(a.a, me))[0]; };
  const halt = (E, S) => {
    play(S, false); go('stop'); S.free = choose(E, S); const me = angle(E); const rest = S.list.filter((c) => c !== S.free); const dir = r() < 0.5 ? 1 : -1; const from = r() * TAU; rest.sort((a, b) => ((dir * (a.a - from)) % TAU + TAU) % TAU - ((dir * (b.a - from)) % TAU + TAU) % TAU);
    const more = (gentle() ? 1.35 : 1) * 1.38 ** T.slow; const gap = 0.85 * more; rest.forEach((c, i) => { c.at = (T.no ? 0.7 : 1.5) + i * gap; }); const way = apart(S.free.a, me) * (ROUNDS[T.no].at + 1.1) / 1.45; T.limit = Math.max((T.no ? 0.7 : 1.5) + rest.length * gap + 5.5, way + 7) * more; if (!T.no) T.limit += 4;
  };
  // ───── getting on, and getting off ─────
  // Each of these is a list of curves over seconds. go: how far she is to the front of it. o: how far out from there, and it's negative toward the back of the seat. y: how high her eyes are.
  // turn: how far she's turned around. pitch, roll. on: when her weight's on the cushion. tip: the chair leans toward her for as long as she's hanging on the front edge.
  // The low ones she sits down on backwards: she turns, looks where it is, bends forward and drops the last bit. The high ones she goes up with her stomach over the edge, then a knee, then around.
  const WAYS = (y1, in1, pitch, roll) => [
    { on: 1.36, end: 1.75, step: [0.18, 0.46], go: [[0, 0], [0.6, 1]], o: [[0.56, 0], [0.92, 0.15], [1.42, in1]], y: [[0.5, 1.5], [0.92, 1.37], [1.2, y1 + 0.1], [1.36, y1, -0.55]], turn: [[0, 0], [0.14, 0.02], [0.62, 0.8], [0.8, 0.86], [1.12, 1]], pitch: [[0, pitch], [0.5, -0.42], [0.95, -0.34], [1.34, -0.16], [1.75, -0.02]], roll: [[0.45, 0], [0.8, 0.035 * roll], [1.2, 0]] },
    { on: 1.36, end: 1.8, step: [0.18, 0.46], go: [[0, 0], [0.6, 1]], o: [[0.62, 0], [0.84, 0.08], [1.4, in1]], y: [[0.5, 1.5], [0.86, 1.36], [1.14, y1 + 0.17], [1.36, y1, -1.0]], turn: [[0, 0], [0.14, 0.02], [0.62, 0.84], [0.8, 0.9], [1.05, 1]], pitch: [[0, pitch], [0.5, -0.4], [0.86, -0.3], [1.15, 0.02], [1.4, -0.12], [1.8, -0.02]], roll: [[0.5, 0], [0.86, 0.04 * roll], [1.15, -0.03 * roll], [1.4, 0]] },
    { on: 2.42, end: 2.85, step: [0.18, 0.44], up: true, hang: [0.8, 1.95], grunt: 0.95, go: [[0, 0], [0.55, 1]], o: [[0.5, 0], [0.76, 0.06], [1.1, -0.2], [1.3, -0.2], [1.62, -0.42], [2.42, in1]], y: [[0.5, 1.5], [0.78, 1.34], [1.12, 1.84], [1.3, 1.78], [1.66, 1.97], [2.1, y1 + 0.15], [2.42, y1, -0.75]], turn: [[1.55, 0], [2.3, 1.04], [2.6, 1]], pitch: [[0, pitch], [0.5, -0.12], [0.78, 0.12], [1.14, -0.5], [1.55, -0.44], [2.1, -0.2], [2.8, -0.03]], roll: [[0.8, 0], [1.2, -0.05 * roll], [1.6, 0.11 * roll], [2.1, -0.05 * roll], [2.5, 0]] },
    { on: 3.36, end: 3.85, step: [0.18, 0.44], up: true, hang: [1.55, 2.9], foot: 0.72, grunt: 1.75, go: [[0, 0], [0.55, 1]], o: [[0.5, 0], [0.72, 0.05], [1.2, -0.1], [1.7, 0.02], [2.05, -0.24], [2.25, -0.22], [2.6, -0.62], [3.36, in1]], y: [[0.5, 1.5], [0.7, 1.43], [1.2, 2.08], [1.4, 2.05], [1.68, 1.96], [2.06, 2.42], [2.26, 2.35], [2.62, 2.56], [3.0, y1 + 0.2], [3.36, y1, -0.85]], turn: [[2.5, 0], [3.24, 1.04], [3.55, 1]], pitch: [[0, pitch], [0.5, -0.32], [0.95, 0.28], [1.5, 0.1], [2.1, -0.5], [2.55, -0.44], [3.1, -0.2], [3.8, -0.06]], roll: [[0.6, 0], [0.95, 0.06 * roll], [1.3, 0], [1.75, 0.02 * roll], [2.2, -0.06 * roll], [2.6, 0.12 * roll], [3.05, -0.05 * roll], [3.45, 0]] },
  ];
  // What her weight does to her own head, on top of that: a spring under her, for a cushion or for her knees. It's off with Reduce motion on.
  const bounce = (E, g, dt) => { const b = g.b; const n = Math.max(1, Math.ceil(dt / 0.008)); for (let i = 0; i < n; i++) { b.v += (-(b.w ** 2) * b.x - 2 * 0.42 * b.w * b.v) * dt / n; b.x += b.v * dt / n; } return E.calm ? 0 : b.x; }; const jolt = (E, g, v, more = {}) => { g.b.v += v; E.V.body.kick({ y: v * 0.18, pitch: v * 0.12, ...more }); };
  const sitOn = (E, S, c) => {
    const { cam } = E; E.offer(null); E.stop(); E.C.look = false; E.goal.got(); for (const q of S.list) if (q !== c && !q.to) q.at = Math.min(q.at ?? 0, T.t + 0.25 + 0.3 * r());
    go('sit'); S.hers = c; c.hers = true; S.solid(); const out = [Math.sin(c.a), Math.cos(c.a)]; const side = [out[1], -out[0]]; const front = 0.2 * c.k + 0.34; const y = KINDS[kind].seat * c.k + 0.74; const face = wrap(Math.PI - c.a); const [f, l] = [(cam.x - c.x) * out[0] + (cam.z - c.z) * out[1], (cam.x - c.x) * side[0] + (cam.z - c.z) * side[1]]; const w = Object.fromEntries(Object.entries(WAYS(y, 0.07 * c.k - front, cam.pitch, r() < 0.5 ? -1 : 1)[T.no]).map(([k, v]) => [k, Array.isArray(v?.[0]) ? curve(v) : v]));
    // If she's next to it or behind it, she goes around it and not through it.
    const mid = f > 0.2 * c.k + 0.1 ? [(f + front) / 2, l / 2] : [0.15 * c.k + 0.2, (Math.sign(l) || 1) * Math.max(Math.abs(l), 0.24 * c.k + 0.42)]; const path = (u) => { const [a, b, d] = [(1 - u) ** 2, 2 * u * (1 - u), u * u]; const [p, q] = [a * f + b * mid[0] + d * front, a * l + b * mid[1]]; return [c.x + out[0] * p + side[0] * q, c.z + out[1] * p + side[1] * q]; };
    T.g = { t: 0, w, path, out, front, c, y, face, yaw0: cam.yaw, far: wrap((w.up ? face + Math.PI : face) - cam.yaw), round: r() < 0.5 ? -1 : 1, steps: [...w.step], b: { x: 0, v: 0, w: 17 / c.k ** 0.2 }, sx: c.x + out[0] * 0.07 * c.k, sz: c.z + out[1] * 0.07 * c.k };
  };
  const sitting = (E, S, dt) => {
    const g = T.g; const { cam } = E; const { w, c } = g; g.t += dt; const { t } = g; const [x, z] = g.path(w.go(t)); const o = w.o(t); cam.x = x + g.out[0] * o; cam.z = z + g.out[1] * o; while (g.steps[0] < t) { g.steps.shift(); snd.play('bare', { v: 0.34, rate: 0.95 + 0.1 * r(), pan: g.steps.length ? -0.12 : 0.12 }); }
    const k = w.turn(t); cam.yaw = wrap(w.up ? g.yaw0 + g.far * ease(t / 0.55) + Math.PI * g.round * k : g.yaw0 + g.far * k); cam.pitch = w.pitch(t); cam.roll = E.calm ? 0 : w.roll(t);
    // It's in front of her and it's taking all of her weight on one edge, so it comes up behind, and then it lets go of that again.
    if (w.hang && !E.calm) { const on = clamp((t - w.hang[0]) / 0.3, 0, 1) * clamp((w.hang[1] - t) / 0.12, 0, 1); if (on > 0) { c.th = -0.075 / c.k ** 0.5 * ease(on) * (1 + 0.12 * Math.sin(t * 23) * on); c.w = 0; } else if (c.th < 0 && !g.fell) { g.fell = 1; c.w = 0.2; } }
    if (w.foot < t && !g.foot) { g.foot = 1; snd.play('woodcreak', { v: 0.45, rate: 0.85 }); jolt(E, g, -0.2); } if (w.grunt < t && !g.grunt) { g.grunt = 1; snd.play('chairsskid', { v: 0.4, rate: 0.75 }); snd.play('woodcreak', { v: 0.5, rate: 0.8 }); }
    if (t > w.on && !g.on) { g.on = true; c.to = 1; c.secs = 0.35; S.M.sit(c, 0.75, 0); creak(E, c, 0.8); jolt(E, g, -0.62 * c.k ** 0.25, { roll: 0.08 * g.round }); } cam.y = w.y(t) + bounce(E, g, dt);
    if (t >= w.end) { g.done = true; cam.roll = 0; E.C.look = true; g.hold = 0; }
  };
  // She's sitting there with her back to them. That's when there's one less, and they're bigger.
  // A chair that she can see doesn't come or go. It waits until she's looking somewhere else.
  const hid = ({ cam, V }, c) => { const wide = Math.atan(Math.tan(cam.fov / 2) * V.cv.width / Math.max(1, V.cv.height)); return Math.abs(bearing(cam, c.x, c.z)) > wide + 0.12 + Math.atan(0.36 * c.k / Math.max(0.5, dist(cam, c.x, c.z))); };
  const swap = (E, S) => { S.leaving = (S.leaving || []).filter((c) => { if (!hid(E, c) && T.phase === 'sit') return true; S.items = S.items.filter((it) => !c.it.includes(it)); return false; }); for (const c of S.list) if (!c.on && (T.phase === 'stop' || (hid(E, c) && !S.leaving.some((q) => dist(q, c.x, c.z) < 0.3 * (q.k + c.k))))) { c.on = true; S.place(c); } };
  const change = (E, S) => {
    const mine = S.hers; for (const c of [...S.list]) if (c !== mine) { S.drop(c, true); (S.leaving ||= []).push(c); } T.no += 1; S.free = null;
    if (T.no === 4) { S.last = S.big(); return; } const R = ROUNDS[T.no]; for (let i = 0; i < R.n; i++) S.put(wrap(mine.a + (i + 0.5) / R.n * TAU), R.at, R.k, { on: false }); S.solid();
  };
  // The one next to hers is what's taken away. It goes past her on that side, and she's welcome to watch.
  const take = (E, S, off) => { const mine = S.hers; const s = Math.abs(off) > 0.15 ? -Math.sign(off) : r() < 0.5 ? -1 : 1; const c = S.list.filter((q) => q !== mine).sort((a, b) => Math.abs(wrap(a.a - mine.a - s * TAU / ROUNDS[T.no].n)) - Math.abs(wrap(b.a - mine.a - s * TAU / ROUNDS[T.no].n)))[0]; if (!c) return; S.drop(c, true); S.towed = c; S.tow = tow(E, S, S.M, c, mine.a + s * 0.05); };
  const seated = (E, S, dt) => {
    const g = T.g; const { cam } = E; g.hold += dt; const wide = Math.atan(Math.tan(cam.fov / 2) * E.V.cv.width / Math.max(1, E.V.cv.height)); const most = clamp(1.78 - wide, 0.35, 1.1); const off = wrap(cam.yaw - g.face); if (Math.abs(off) > most) cam.yaw = wrap(g.face + Math.sign(off) * most); if (g.off) { rising(E, S, dt); return; }
    cam.x = g.sx; cam.z = g.sz; cam.y = g.y + bounce(E, g, dt);
    // One after the other: what she thinks of it, then a chair's dragged away, then Darley, and then the music.
    if (T.said < 1 && g.hold > 0.5) { T.said = 1; g.line = [lines.warm, null, lines.feet, null][T.no]; if (g.line) E.W.say(g.line); } if (!g.took && g.hold > (g.line ? 4.4 : 1.7)) { g.took = g.hold; take(E, S, off); } if (T.said < 2 && g.took && g.hold > g.took + 1.3) { T.said = 2; change(E, S); } if (T.said === 2 && !g.gone && !S.tow) { g.gone = g.hold; g.dar = T.no === 4 ? dar.last[0] : DARLEY.less[T.no - 1]; } if (g.dar && g.hold > g.gone + 1.2) { says(E, g.dar); g.dar = null; g.gone += 5; }
    if (T.said < 3 && g.gone && !g.dar && g.hold > g.gone + 1.3) { T.said = 3; play(S, true); g.on2 = g.hold; } if (T.said === 3 && g.hold > g.on2 + 0.6) { E.offer('GET UP', () => { E.offer(null); E.C.look = false; getUp(E); }); if (g.hold > g.on2 + 12) E.W.say('It’s started again. I’ve got to get up.'); }
  };
  // Up again. She leans forward until she's over her feet. If they don't reach the floor she shuffles to the edge first, pushes off, and drops.
  const getUp = (E) => {
    const g = T.g; const { cam } = E; const { c } = g; const p = cam.pitch; const low = c.k < 2; const end = 0.2 * c.k + 0.62; const s = 0.07 * c.k; const edge = 0.2 * c.k + 0.02; g.off = 0.001; g.yaw1 = cam.yaw; g.b.x = g.b.v = 0;
    g.u = low ? { o: curve([[0, s], [0.12, s - 0.02], [0.48, s + 0.3], [0.95, end]]), y: curve([[0, g.y], [0.3, g.y - 0.035], [0.52, g.y - 0.01], [1.02, 1.515], [1.2, 1.5]]), pitch: curve([[0, p], [0.4, Math.min(p, 0) * 0.4 - 0.36], [0.85, -0.12], [1.2, 0]]), off: 0.5, end: 1.2 } : { o: curve([[0, s], [0.1, s], [0.34, (s + edge) / 2], [0.44, (s + edge) / 2], [0.7, edge], [0.85, edge]]), y: curve([[0, g.y], [0.2, g.y + 0.025], [0.36, g.y - 0.01], [0.54, g.y + 0.025], [0.72, g.y - 0.02], [0.86, g.y - 0.05]]), pitch: curve([[0, p], [0.6, -0.42], [0.86, -0.5]]), roll: curve([[0, 0], [0.22, 0.03], [0.54, -0.03], [0.8, 0]]), off: 0.88 };
  };
  const rising = (E, S, dt) => {
    const g = T.g; const { cam } = E; const { c, u } = g; g.off += dt; const t = g.off; let o = u.o(t); cam.yaw = wrap(g.face + wrap(g.yaw1 - g.face) * (1 - 0.6 * ease(t / 0.7))); cam.pitch = u.pitch(t); cam.roll = E.calm ? 0 : u.roll?.(t) || 0;
    if (t > u.off && !g.left) { g.left = true; c.to = 0; c.secs = 0.5; c.hers = false; S.M.up(c, 0.8); creak(E, c, 0.4); g.vy = 0.55; g.ty = g.y - 0.05; }
    if (u.end) cam.y = u.y(t); else if (!g.left) cam.y = u.y(t);
    else if (!g.down) { g.vy -= 9.8 * dt; g.ty += g.vy * dt; g.fly = (g.fly || 0) + dt; o += Math.min(0.6, g.fly * 1.15); cam.pitch = -0.5 + 0.2 * ease(g.fly / 0.4); cam.y = g.ty; if (g.ty <= 1.5) { g.down = t; g.o = o; g.b.w = 13; snd.play('floor', { v: clamp(0.25 + c.k * 0.16, 0, 0.8), rate: 0.85 }); jolt(E, g, Math.max(-2.6, g.vy * 0.62), { roll: 0.12 * g.round }); g.p1 = cam.pitch; } }
    else { const q = t - g.down; o = g.o + (0.2 * c.k + 0.66 - g.o) * ease(q / 0.5); cam.pitch = g.p1 * (1 - ease(q / 0.55)); cam.y = 1.5 + bounce(E, g, dt); }
    cam.x = c.x + g.out[0] * o; cam.z = c.z + g.out[1] * o;
    if (u.end ? t < u.end : !g.down || t < g.down + 0.55) return; if (u.end) snd.play('floor', { v: 0.3, rate: 0.9 }); cam.y = 1.5; cam.roll = 0; S.old = c; S.hers = null; S.solid(); E.C.look = true; E.go(); T.walked = 0; T.was = angle(E); go('walk');
  };
  // The one that she's just got up from goes when she's turned her back on it, and she can hear that.
  const clean = (E, S) => { const c = S.old; if (!c) return; const d = dist(E.cam, c.x, c.z); if (d > 0.5 + c.k * 0.5 && hid(E, c)) { if (T.phase === 'walk') snd.play('chairsdrag', { v: 0.6 * clamp(1.6 / (0.9 + d * 0.3), 0.2, 1) * (gentle() ? 0.6 : 1), pan: panOf(bearing(E.cam, c.x, c.z)), rate: 1 / c.k ** 0.22 }); S.drop(c); S.old = null; S.solid(); T.heard = T.t; } };
  // Which one she's in front of.
  const nearest = (E, S) => { let best = null; for (const c of S.list) { const d = dist(E.cam, c.x, c.z); if (d < 0.5 * c.k + 0.95 && Math.abs(bearing(E.cam, c.x, c.z)) < 1.15 && (!best || d < best[1])) best = [c, d]; } return best && best[0]; };
  const outside = (E, c) => (E.cam.x - c.x) * Math.sin(c.a) + (E.cam.z - c.z) * Math.cos(c.a) > -0.1 * c.k || c.k < 1.2;
  const climb = (E, S) => { const c = S.last; const { cam } = E; E.offer(null); E.stop(); go('climb'); S.hers = c; S.solid(); T.g = { t: 0, y: 0, n: 0, u: 0, x0: cam.x, z0: cam.z, yaw0: cam.yaw, pitch0: cam.pitch, c, z: c.front - 0.42, b: { x: 0, v: 0, w: 15 }, round: 1 }; };
  const seat = KINDS[kind].seat * BIG; const top = seat - 0.1; const RUNG = curve([[0, 0], [0.14, -0.035], [0.3, 0.05], [0.62, 0.98], [0.76, 1.045], [1, 1]]); const OVER = { y: curve([[0, 0], [0.22, -0.09], [0.75, 0.62], [0.98, 0.56], [1.5, 0.86], [2.35, 0.9], [2.85, 0.84, -0.6]]), o: curve([[0, 0], [0.3, -0.05], [0.8, 0.28], [1.0, 0.27], [1.55, 0.95], [1.95, 1.22], [2.4, 1.2], [2.85, 0.93]]), turn: curve([[1.4, 0], [2.35, 1.03], [2.7, 1]]), pitch: curve([[0, 0], [0.22, 0.12], [0.8, -0.5], [1.5, -0.42], [2.2, -0.14], [2.85, -0.3], [3.4, -0.08]]), roll: curve([[0, 0], [0.4, -0.05], [1.0, 0.03], [1.4, 0.12], [2.0, -0.05], [2.5, 0]]) };
  const climbing = (E, S, dt) => {
    const g = T.g; const { cam } = E; g.t += dt; const c = g.c; const a = ease(g.t / 1.1); if (g.t < 1.1) { cam.x = g.x0 * (1 - a) + clamp(g.x0, -1.4, 1.4) * a; cam.z = g.z0 + (g.z - g.z0) * a; cam.yaw = wrap(g.yaw0 + wrap(Math.PI - g.yaw0) * a); cam.pitch = g.pitch0 + (0.3 - g.pitch0) * a; g.x = clamp(g.x0, -1.4, 1.4); return; }
    // A rung at a time: she hangs back, pulls, goes a bit past it and stands on it. It gets slower the higher she is. She can look around while she's at it.
    if (g.y < top) {
      const was = g.u; g.u += dt / (0.56 + 0.012 * g.n); const e = g.n % 2 ? 1 : -1; if (was < 0.3 && g.u >= 0.3) snd.play(g.n % 2 ? 'bare' : 'woodcreak', { v: 0.32, rate: g.n % 2 ? 0.9 : 0.75 + 0.1 * r(), pan: 0.15 * e }); if (g.u >= 1) { g.u -= 1; g.n += 1; jolt(E, g, -0.16, { roll: 0.03 * e }); }
      const s = E.calm ? g.u : RUNG(g.u); g.y = Math.min(top, (g.n + s) * 0.42); const pull = E.calm ? 0 : Math.sin(Math.PI * clamp((g.u - 0.05) / 0.8, 0, 1)); cam.x = g.x + 0.035 * e * pull; cam.z = g.z - 0.05 * pull * (1 - g.u); cam.y = 1.5 + g.y + bounce(E, g, dt); cam.roll = -0.022 * e * pull; g.yaw0 = cam.yaw; g.pitch0 = cam.pitch; return;
    }
    // Over the edge: her stomach, then a knee, then around, and down onto it.
    if (!g.v) { g.v = 0.0001; E.C.look = false; } g.v += dt; const { v } = g; const back = wrap(Math.PI - g.yaw0); cam.x = g.x; cam.z = g.z + OVER.o(v); cam.yaw = wrap(g.yaw0 + back * ease(v / 0.5) + Math.PI * OVER.turn(v)); cam.pitch = g.pitch0 * (1 - ease(v / 0.6)) + OVER.pitch(v); cam.roll = E.calm ? 0 : OVER.roll(v);
    if (v > 0.5 && !g.hup) { g.hup = true; snd.play('woodcreak', { v: 0.5, rate: 0.55 }); } if (v > 2.85 && !g.sat) { g.sat = true; creak(E, c, 0.8); jolt(E, g, -0.8); } cam.y = 1.5 + top + (seat + 0.74 - 1.5 - top) + (OVER.y(v) - 0.84) * 1 + (1 - ease(v / 0.75)) * (1.5 - 0.74 - 0.1 + 0.84 - (seat - top) + 0.1) * 0 + bounce(E, g, dt);
    if (v >= 3.4) { go('top'); g.sx = cam.x; g.sz = cam.z; g.sy = seat + 0.74; g.face = 0; cam.roll = 0; E.C.look = true; }
  };
  const segs = {
    way: (E) => ({ ...hall(E.G, { len: 6.5, end: 'door', mouth: 'door', doors: 1, lit: [1], seed: 5 + (spec.seed || 0) % 9, shoes: 'in' }), next: { out: 'room' } }),
    room: (E) => {
      const S = room(E, r, kind); for (let i = 0; i < 6; i++) S.put(turnBy + i / 6 * TAU, ROUNDS[0].at, 1); S.solid(); S.see(0); E.d.room = S; let off = 0; const found = {};
      S.step = (_, dt) => {
        const { cam } = E; T.t += dt; if (E.over) return;
        // Whoever's sitting down, and getting up again.
        for (const c of S.list) { if (c.at != null && T.phase !== 'walk' && T.t >= c.at) { c.at = null; c.to = 1; c.secs = 0.42; S.M.sit(c); creak(E, c, 0.7, 0.17); T.taken = (T.taken || 0) + 1; } c.t = c.to > c.t ? Math.min(c.to, c.t + dt / c.secs) : Math.max(c.to, c.t - dt / c.secs); if (c.k < 6) S.M.step(c, dt); }
        swap(E, S); if (S.tow?.(dt)) { S.items = S.items.filter((it) => !S.towed.it.includes(it)); S.tow = null; }
        // The two things here that aren't in the game. She has to look at them for a moment.
        for (const [k, p, far] of [['line', S.line, 2.3], ['plug', S.plug, 1.9]]) { found[k] = !found[k] ? (looksAt(E, ...p, far) && !S.list.some((c) => k === 'line' && dist(c, p[0], p[2]) < 0.24 * c.k) ? 0.01 : 0) : found[k] === true ? true : looksAt(E, ...p, far, 0.32) ? found[k] + dt : 0; if (found[k] !== true && found[k] > 0.7) { found[k] = true; recall.find('chairs', k); if (!E.W.busy && !S.tow && T.phase !== 'stop' && T.phase !== 'lost') E.W.say(LOOK[k]); } }
        clean(E, S); const near = nearest(E, S);
        if (T.phase === 'lure') { const d = dist(cam, 0, MID); if (d < 3.4) { T.wait = (T.wait || 0) + dt; if (d < 2.9 || T.wait > 4) { S.ports.in.door.locked = true; E.shut(S.ports.in.door); halt(E, S); } } else if (T.t > 26) E.W.say('It’s the loudspeaker. I only have to switch it off.'); return; }
        if (T.phase === 'stop') {
          // They all sit down first. After that it's Khan in the first round, or Darley if she's been too slow already.
          if (S.list.some((c) => c.at != null)) T.sat = T.t; else if (T.said < 1 && T.t > T.sat + 1.6) { T.said = 1; if (T.slow) says(E, dar.sit[T.no % 3]); else if (!T.no) E.W.say(lines.who); }
          const c = S.free; if (T.t > T.limit - 1.9 && c.to === 0) { c.to = 1; c.secs = 1.9; c.slow = true; }
          if (c.t >= 1) { E.offer(null); S.M.sit(c, 0.8, 0); creak(E, c, 1); T.slow += 1; go('lost'); return; }
          if (near === c && outside(E, c)) E.offer(ASK[T.no], () => { c.to = c.t = 0; c.slow = false; T.slow = 0; sitOn(E, S, c); }); else { E.offer(null); if (near && near.to && T.t > T.sat + 1.6) E.W.say('There’s somebody in this one.'); }
          return;
        }
        if (T.phase === 'lost') { if (T.t > 0.7 && !T.said) { T.said = 1; says(E, dar.slow[(T.slow - 1 + T.no) % 5]); } if (T.t > 5.1 && T.said === 1) { T.said = 2; S.list.forEach((c, i) => { c.up = 0.3 * i; }); } if (T.said === 2) { for (const c of S.list) if (c.up != null && T.t > 5.2 + c.up) { c.up = null; c.to = 0; c.secs = 0.45; S.M.up(c); creak(E, c, 0.35); } if (T.t > 7.4) { play(S, true); T.walked = 0; T.was = angle(E); go('walk'); } } return; }
        if (T.phase === 'sit') { if (!T.g.done) sitting(E, S, dt); else seated(E, S, dt); return; }
        if (T.phase === 'walk') {
          E.offer(null); const a = angle(E); T.walked += Math.abs(wrap(a - T.was)); T.was = a;
          if (T.no === 4) { const c = S.last; if (T.said < 1 && T.t > 2.5 && Math.abs(bearing(cam, 0, c.z)) < 0.6) { T.said = 1; } if (T.t > 5 && cam.z < c.front && dist(cam, 0, c.front) < 5.5 && Math.abs(bearing(cam, 0, c.z)) < 0.9) { play(S, false); go('last'); } else if (T.t > 30) E.W.say('There’s only one, and I’m not even going to say it.'); return; }
          if (T.said < 1 && !S.old && T.t > T.heard + 1.6) { T.said = 1; E.W.say(T.slow ? lines.slow : T.no === 1 ? lines.tow : T.no === 2 ? lines.big : null); } if (T.t > 9 && T.walked < 0.7) E.W.say('I’ve got to walk around them.');
          const want = long[T.no] + (T.slow ? 0.5 : 0); if (T.t > want && !E.W.busy && !(S.old && T.t < want + 9) && (T.walked > 1.1 || T.t > want + 14) && dist(cam, 0, MID) < 7.4) halt(E, S); return;
        }
        if (T.phase === 'last') { const c = S.last; const d = dist(cam, clamp(cam.x, -1.8, 1.8), c.front); if (cam.z < c.front + 0.3 && d < 1.5 && Math.abs(cam.x) < 2.4 && Math.abs(bearing(cam, cam.x * 0.5, c.z)) < 1.2) E.offer('CLIMB UP', () => climb(E, S)); else { E.offer(null); if (T.t > 9) E.W.say('It’s got rungs. Of course it’s got rungs.'); } return; }
        if (T.phase === 'climb') { climbing(E, S, dt); S.see(ease((cam.y - 4.3) / 1.9)); return; }
        if (T.phase === 'top') { const g = T.g; cam.x = g.sx; cam.y = g.sy; cam.z = g.sz; const off = wrap(cam.yaw); if (Math.abs(off) > 1.15) cam.yaw = Math.sign(off) * 1.15; if (T.t > 9) E.offer('SHUT YOUR EYES', () => E.end({ lost: T.lost || 0 }, 1500)); if (T.t > 40) E.end({}, 1500); }
      };
      // The dark's as big as it is, and she isn't going out into it.
      S.live = (_, dt) => { jingle(E, dt); if (E.cur !== S) return; const { cam } = E; const b = S.bounds; if (T.phase === 'walk' || T.phase === 'lure' || T.phase === 'stop') { if (cam.x <= b[0] + 0.02 || cam.x >= b[1] - 0.02 || cam.z <= b[2] + 0.02) E.W.say('I can’t see a thing out here. I’m going back to the chairs.'); } };
      return S;
    },
  };
  return maze(io, spec, {
    label: 'An assembly hall at night. There’s a ring of chairs under a lamp.', start: spec.start || 'way', speed: 1.85, barefoot: true, segs, from: { x: 0, z: -0.9 },
    begin(E) { drone.set(null, 2); const bed = snd.loop('empty', { v: 0.45 }); snd.ready('sit', 'woodcreak', 'paclick', 'bare', 'floor', 'chairsdrag', 'chairsskid'); E.goal = goal(E); T.tag = {}; T.jt = 0; note.hidden = false; E.root.append(note); E.V.onEnd(() => { bed?.stop(0.4); if (T.tag) voice.fade(0.4, T.tag); }); },
    step(E, dt) { const S = E.d.room; if (T.phase === 'lure' && E.t > 1) E.W.say(lines.lure); E.goal.set(T.phase === 'top' || T.phase === 'climb' ? null : T.phase === 'lure' ? GOAL[0] : T.no === 4 ? GOAL[2] : GOAL[1]); E.goal.step(dt); if (S && T.tag && T.phase === 'lure') { S.light(true); if (E.cur !== S) jingle(E, dt); } if (window.WFS?.test) window.WFS.chairs = { T, S }; },
  });
}

// ───────────────────────── in words ─────────────────────────
// What's there, what she does about it, how that is, and something that she can look at first.
const SEATS = [
  ['There are six chairs in a ring under the lamp, and they’re facing outward. The loudspeaker’s in the middle. You’re reaching for the switch when the music stops, and a chair creaks. Then the one next to it creaks. You can’t see anybody.', 'SIT DOWN', 'The seat’s warm. Something scrapes on the boards behind you, and then one of the chairs goes past you on its back legs. It’s being pulled by the back of it, a heave at a time, out to where it’s dark. You can’t see anybody pulling.', ['LOOK AT THE CABLE', 'The loudspeaker’s cable comes down the pole and goes along the floor, and the plug’s lying there at the end of it.', 'plug']],
  ['The music starts again, so you get up and walk around with it. There are five now, and the seats are as high as your hips. It stops, and four of them creak.', 'HOP UP', 'This one’s warm too, and your feet don’t reach the floor. Another chair gets dragged past you, and that takes longer, because it’s heavier.', ['LOOK AT THE FLOOR', 'There’s a white line painted on the boards. It comes in from the door and it stops under the chairs, and there’s a 27 at the end of it. Most of the paint has worn off.', 'line']],
  ['There are four now, and you’d have to pull yourself up with your arms. You go around them with one hand out. The music stops.', 'PULL YOURSELF UP', 'You get your stomach over the edge, then a knee, and then the rest of you. Three chairs are creaking behind your back, and then one of them gets dragged off on its back legs. You can hear it for a long time.'],
  ['Three. You can walk under the seats if you duck. When it stops you hear two of them take the weight, one after the other.', 'CLIMB UP', 'You sit there with your legs hanging down, and you can feel through the wood that somebody was here before you. Then one of the others gets dragged past you, and its seat is as high as your face.'],
  ['There’s only one chair. The seat’s higher than the lamp, and there are rungs up the front of it like on a ladder.', 'CLIMB UP', null],
];
export function chairsText(io, spec = {}) {
  const r = mulberry((spec.seed ?? 1) >>> 0); const pick = (l) => l[Math.floor(r() * l.length)];
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let n = 0; root.append(win('THE ASSEMBLY HALL', [say, acts])); const slow = Math.floor(r() * 2) + 1; let missed = false;
    const show = (first = null) => { clear(say); clear(acts); const goal = flatGoal(GOAL[n === 4 ? 2 : n ? 1 : 0]); say.append(...(goal ? [goal] : []), ...(first ? [h('p', first)] : []), h('p', SEATS[n][0])); if (n && DARLEY.less[n - 1]) say.append(h('p.whisper.by-darley', DARLEY.less[n - 1])); if (n === 4) say.append(h('p.whisper.by-darley', pick(DARLEY.last)));
      acts.append(btn(SEATS[n][1], () => { snd.play('woodcreak', { v: 0.6, rate: 1 - n * 0.09 }); if (n === slow && !missed) { missed = true; clear(say); clear(acts); say.append(h('p', 'You’re too slow. The last one creaks when you’ve got your hand on it, so all of them are taken.'), h('p.whisper.by-darley', pick(DARLEY.slow)), flatWhisper(pick(KHAN.slow))); acts.append(btn('GO AROUND AGAIN', () => { clear(say); clear(acts); say.append(h('p', 'It plays for longer this time. It stops, and you’re standing right in front of the empty one.')); acts.append(btn(SEATS[n][1], next, { cls: 'pixel' })); }, { cls: 'pixel' })); return; } next(); }, { cls: 'pixel' })); const see = SEATS[n][3]; if (see) { const b = btn(see[0], () => { b.remove(); say.append(h('p', see[1]), flatWhisper(LOOK[see[2]])); recall.find('chairs', see[2]); }, { cls: 'pixel' }); acts.append(b); } };
    const next = () => { const t = SEATS[n][2]; n += 1; if (n < 5) { show(t); return; } clear(say); clear(acts); say.append(h('p', 'You go up it a rung at a time, past the lamp, and you sit down on the edge.'), h('p', 'You can see over the lamp from here. The floor goes on a long way out, and it’s full of chairs. They’re as high as this one, and they’re standing in rings around you, one ring behind the other, until it’s too dark. They’ve all got their backs to you.')); acts.append(btn('SHUT YOUR EYES', () => { clear(io.stage); resolve(null); }, { cls: 'pixel' })); };
    show();
  });
}
