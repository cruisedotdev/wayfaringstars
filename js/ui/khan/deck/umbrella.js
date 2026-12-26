// Lost and found (Agnes Khan's horror; docs/khan/HORROR17.md §5). She left her umbrella on the train. The sign says that the counter's one floor further down, and when she's there the next
// one says the same thing. There's nobody at the counter, and the slip's been filled in already: a date that's from before she was born. Then it's a hall with a row for every year.
//
//   umbrellaWidget(io, spec) → { found, kind, date }     spec: { seed, year, kind, fallback }. year: what year it is
//   umbrellaText(io, spec)   the same thing in words
//   slipOf(seed, year)       → { row, year, month, day, side, slot, date }. what's on the slip
//   kindOf(seed)             'plastic' | 'black' | 'ears': which one's hers
//
// There are three things to find, and the slip's got all of them on it: the year (a sign at the end of each row), the half of the year (left or right), and the month (a plate over the row).
// READ THE SLIP is always there. The hall is in umbrella_hall.js.
import { h, win, clear, btn } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze, move } from '../maze.js';
import { mat4 } from '../gl.js';
import { at as put } from '../models.js';
import { deskLamp } from '../indoors.js';
import { turned } from '../shape.js';
import { make, tunnel, stair, ends, strip, flat, wall, block, bake, lampsOf, hazy, door, shadow, thing, put as stand } from '../stands.js';
import { flatWhisper } from '../whisper.js';
import { clamp, ease, bearing, dist, panOf, gentle } from '../view.js';
import { dice, pick, ready, aside, paint } from './stairs_kit.js';
import { hall, mine_, rowZ, bayX, ROWS, AISLE, LONG, CENTER } from './umbrella_hall.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
// How many years ago each of the rows is. Further in there are more and more of them missing.
const AGO = [0, 1, 2, 3, 4, 6, 8, 10, 13, 16, 19, 23, 27, 32, 37, 43, 49, 56, 63, 71, 79];
const nth = (n) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'}`;
export function slipOf(seed, year = 2004) { const r = dice(seed + 31); r(); const row = 13 + Math.floor(r() * 4); const side = r() < 0.5 ? -1 : 1; const slot = 1 + Math.floor(r() * 4); const m = slot + (side > 0 ? 6 : 0); const day = 2 + Math.floor(r() * (DAYS[m] - 3)); const y = year - AGO[row]; return { row, side, slot, year: y, month: MONTHS[m], day, date: `${MONTHS[m]} ${day}, ${y}` }; }
export const kindOf = (seed) => { const r = dice(seed + 63); r(); return pick(r, ['plastic', 'black', 'ears']); };
const HALF = { '-1': 'January to June', 1: 'July to December' };
const SAYS = { down: 'It said B2 upstairs.', slip: 'I didn’t fill this in.', young: (y) => `I wasn’t even born in ${y}.`, far: (y) => `${y}. It’s further in.`, near: 'It’s in here somewhere.', wet: 'It’s still wet.', out: 'There’s a door at the end of this row.', back: 'I’m not leaving without it.', side: (m) => `${m}. That’s on the ${MONTHS.indexOf(m) > 5 ? 'right' : 'left'}.`, tag: 'I don’t want to know who that belongs to.' };

// ───────────────────────── the counter ─────────────────────────
function counter(G, R) {
  ready(G); const m = make(); const L = lampsOf(0.05); const [w, H, N] = [3, 2.7, -5.4]; const items = []; const walls = [block(-w - 0.2, -w, N, 0.1), block(w, w + 0.2, N, 0.1)]; const E0 = ends(G, m, N, -w, w, H, { mouth: 'door', end: 'none', skin: 'block' }); walls.push(...E0.walls);
  for (const s of [-1, 1]) wall(m, (u, y) => [s * w, y, -u], [0, -N], H, [-s, 0, 0], { skin: 'block' }); wall(m, (u, y) => [u, y, N], [-w, w], H, [0, 0, 1], { skin: 'block', holes: [[-1.1, 1.1, 0, 2.4]] }); walls.push(block(-w, -1.1, N - 0.1, N), block(1.1, w, N - 0.1, N)); flat(m, 'screed', -w, w, 0, N, 0, 1); flat(m, 'concrete', -w, w, 0, N, H, -1, { sh: 0.75 }); for (const s of [-1, 1]) m.box('iron', s * 1.13, 1.2, N + 0.03, 0.07, 2.4, 0.08, { sh: 1.6 }); m.box('iron', 0, 2.43, N + 0.03, 2.34, 0.07, 0.08, { sh: 1.6 });
  strip(m, L, -1.2, H, -1.3, { i: 1.7, k: 0.36, guard: false }); L.push({ x: 0.1, y: 1.36, z: -2.4, i: 1.5, k: 0.9 });
  // The counter goes from the left wall to the flap, and the flap's up.
  const z = -2.5; const x1 = 1.15; m.box('wood', (-w + x1) / 2, 0.5, z, x1 + w, 1.0, 0.5, { sh: 0.85, foot: 0.55, faces: 'nsew' }); for (let x = -w + 0.5; x < x1; x += 0.72) m.box('dark', x, 0.5, z + 0.252, 0.014, 0.86, 0.004, { sh: 2, faces: 's' }); m.box('varnish', (-w + x1) / 2, 1.02, z, x1 + w + 0.06, 0.045, 0.62, { sh: 1.25, faces: 'nsewtb' }); m.box('wood', 2.72, 0.5, z, 0.56, 1.0, 0.5, { sh: 0.85, foot: 0.55, faces: 'nsew' }); m.box('varnish', 2.72, 1.02, z, 0.6, 0.045, 0.62, { sh: 1.25, faces: 'nsewtb' }); m.box('varnish', 2.4, 1.6, z, 0.045, 1.12, 0.6, { sh: 1.15, faces: 'nsewt' }); walls.push(block(-w, x1 + 0.03, z - 0.31, z + 0.31), block(2.4, w, z - 0.31, z + 0.31));
  deskLamp(m, put(0.1, 1.043, z - 0.12, 0.5)); const B = put(-0.55, 1.043, z + 0.08); turned(m, 'dark', B, [[0, 0.052], [0.012, 0.05]], { seg: 14, sh: 3, caps: '1' }); turned(m, 'chrome', B, [[0.013, 0.043], [0.03, 0.04], [0.046, 0.026], [0.052, 0.006], [0.062, 0.005], [0.063, 0.0004]], { seg: 14, sh: 1.6 });
  // Pigeonholes on the back wall, on both sides of the way in, with a few things in them that aren't umbrellas.
  const r = dice(R.seed + 3); for (const s of [-1, 1]) { const [a, b] = [1.35, 2.85]; const c = s * (a + b) / 2; for (let i = 0; i <= 4; i++) m.box('wood', c, 0.35 + i * 0.42, N + 0.16, b - a, 0.022, 0.3, { sh: 1, faces: 'nstb' }); for (let i = 0; i <= 3; i++) m.box('wood', s * (a + i * 0.5), 1.19, N + 0.16, 0.022, 1.7, 0.3, { sh: 0.9 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const v = r(); if (v < 0.4) continue; const [hh, ww] = [0.1 + 0.2 * r(), 0.16 + 0.2 * r()]; m.box(v < 0.6 ? 'card' : v < 0.75 ? 'cloth' : v < 0.9 ? 'leather' : 'linen', s * (a + 0.25 + j * 0.5), 0.362 + i * 0.42 + hh / 2, N + 0.15, ww, hh, 0.2, { sh: 0.9, ry: (r() - 0.5) * 0.4 }); m.box('white', s * (a + 0.25 + j * 0.5), 0.38 + i * 0.42 + hh * 0.5, N + 0.262, 0.05, 0.03, 0.002, { sh: 1, faces: 's' }); } walls.push(block(s > 0 ? a - 0.02 : -b, s > 0 ? b : -a + 0.02, N, N + 0.33)); }
  const S = { ...E0, people: [], sound: 'tile', env: { amb: 0.05, fogK: 0.012, fogC: 0.04, fogS: 0.012, snow: 0 } };
  const paper = (q, P) => { q.quad('white', P(-0.05, 0, 0.075), P(0.05, 0, 0.075), P(0.05, 0, -0.075), P(-0.05, 0, -0.075), { sh: 1.35 }); for (let i = 0; i < 5; i++) { const l = [0.03, 0.036, 0.026, 0.038, 0.018][i]; q.quad('dark', P(-0.038, 0.0008, -0.04 + i * 0.022), P(-0.038 + l * 2, 0.0008, -0.04 + i * 0.022), P(-0.038 + l * 2, 0.0008, -0.048 + i * 0.022), P(-0.038, 0.0008, -0.048 + i * 0.022), { sh: 3 }); } return q; };
  const P0 = [0.78, 1.0445, z + 0.12]; const lie = G.mesh(bake(paper(make(), put(...P0, 0.2)), L)); { const q = paper(make(), put(0, 0, 0, 0, Math.PI / 2 - 0.3)); S.slip = G.mesh(paint(q, Object.assign([{ x: 0.2, y: 0.5, z: 0.6, i: 0.8, k: 0.3 }], { amb: 0.2 }))); } items.push(...E0.leaves, G.mesh(bake(m, L)), lie, stand(thing(G, 'cartons'), L, -2.45, -4.2, Math.PI / 2, { h: 0.7 })); walls.push(block(-w, -1.95, -4.8, -3.6)); { const d = make(); shadow(d, -2.4, -4.2, 1.2, 1.4); shadow(d, -0.9, z, 4.6, 1.1, { k: 0.6 }); items.push(G.mesh(d, { decal: true })); }
  let rang = 0; const took = (E) => { if (E.d.slip) return; E.d.slip = true; lie.on = false; E.carry([S.slip], { at: [0.2, -0.2, -0.5], k: 1, ry: 0.15 }); snd.play('unfold', { v: 0.4, take: 1 }); E.d.A.tell(`The slip’s been filled in already. ${R.slip.date}.`); E.d.A.whisper(SAYS.slip); E.d.A.whisper(SAYS.young(R.slip.year)); };
  return Object.assign(S, { items, walls, ports: { in: E0.ports.in, out: { x: 0, z: N, ry: 0, w: 2.2, h: 2.4 } }, lights: hazy(L, 8).map((l) => ({ ...l, cast: false })), next: { out: 'hall' },
    step(E) { E.d.A.step(); const { cam } = E; const c = dist(cam, 0.1, z + 0.5); if (!E.d.slip && (dist(cam, 0.78, z) < 0.92 && cam.z < z + 0.62 || cam.z < z)) took(E); if (E.d.slip || c > 1.9 || Math.abs(bearing(cam, 0.3, z)) > 1.1) E.offer(null); else if (rang < 2) E.offer('TAKE THE SLIP', () => took(E), 'RING THE BELL', () => { rang += 1; snd.play('deskbell', { v: 0.55, take: 0, pan: panOf(bearing(cam, -0.55, z)) }); E.d.A.tell('Nobody comes.'); }); else E.offer('TAKE THE SLIP', () => took(E)); },
    leave(E) { E.offer(null); took(E); } });
}

// ───────────────────────── on the way down ─────────────────────────
// A board on the wall of a tunnel: an arrow, and lines. What it says comes up on the screen when she's close to it.
function board(G, S, at, text, hint) {
  const q = make(); const P = put(...at, 0, 0, 0.78); const b = (x, y, w, h2, mat, sh, d) => q.quad(mat, P(x - w / 2, y - h2 / 2, d), P(x + w / 2, y - h2 / 2, d), P(x + w / 2, y + h2 / 2, d), P(x - w / 2, y + h2 / 2, d), { sh }); q.box('dark', ...P(0, 0, 0.012), Math.abs(Math.cos(at[3])) > 0.5 ? 1.01 : 0.03, 0.33, Math.abs(Math.cos(at[3])) > 0.5 ? 0.03 : 1.01, { sh: 2, faces: 'nsewtb' }); b(0, 0, 1.24, 0.36, 'white', 1.05, 0.03); b(-0.1, 0.06, 0.66, 0.06, 'dark', 3, 0.033); b(-0.22, -0.06, 0.42, 0.045, 'dark', 3, 0.033);
  const A = [[0.42, 0.13], [0.42, -0.02], [0.35, -0.02], [0.455, -0.14], [0.56, -0.02], [0.49, -0.02], [0.49, 0.13]].map(([x, y]) => P(x, y, 0.033)); for (const [i, j, k] of [[0, 1, 5], [0, 5, 6], [2, 3, 4]]) q.tri('dark', A[i], A[j], A[k], [0, 0], [0.1, 0], [0, 0.1], 3);
  S.items.push(G.mesh(paint(q, Object.assign([{ x: at[0] * 0.3, y: 2.3, z: at[2] + 0.4, i: 1.2, k: 0.25 }], { amb: 0.12 })), { cast: false })); const f = S.step; S.step = (E, dt, now) => { f?.call(S, E, dt, now); E.d.A.step(); if (dist(E.cam, at[0], at[2]) < 3.4) { E.d.A.tell(text); if (hint) E.d.A.whisper(hint); } }; return S;
}

// ───────────────────────── the hall ─────────────────────────
function place(E0, R) {
  const { G } = E0; ready(G); const S = hall(G, { ...R.slip, kind: R.kind, seed: R.seed }); const Z = S.spot; const calm = E0.calm; const soft = gentle(); let has = false; let sway = 0; let train = 9; let on = 0; let t = 0; let out = 0; let shown = ''; let drop = 3; let told = 0;
  // The door that goes back up.
  const at = { x: Z.doorX, y: 0, z: Z.doorZ, ry: -Z.side * Math.PI / 2 }; const leaf = door(G, { x: at.x, z: at.z, ry: at.ry }, at); leaf.leaf = null; leaf.tint = leaf.hand.tint = [0.8, 0.8, 0.8]; const D = { k: 0, open: false, t: 0, turn: 0, jig: 0, ask: 0, q: 1, shut: 0, push: 0, secs: 1.1 };
  { const m = make(); const P = (a, y, c) => [Z.doorX + Z.side * c, y, Z.doorZ + a]; const L = Object.assign([{ x: Z.doorX + Z.side * 1.2, y: 2.3, z: Z.doorZ, i: 1.6, k: 0.2 }], { amb: 0.08 }); const q = (mat, p, n, sh) => m.quad(mat, ...p.map((v) => P(...v)), { sh, n }); for (const s of [-1, 1]) q('block', [[s * 0.5, 0, 0], [s * 0.5, 0, 2.6], [s * 0.5, 2.5, 2.6], [s * 0.5, 2.5, 0]], null, 1); for (let i = 0; i < 7; i++) { const [y, c] = [i * 0.17, 0.7 + i * 0.27]; q('concrete', [[-0.5, y, c], [0.5, y, c], [0.5, y + 0.17, c], [-0.5, y + 0.17, c]], null, 0.6); q('screed', [[-0.5, y + 0.17, c], [0.5, y + 0.17, c], [0.5, y + 0.17, c + 0.27], [-0.5, y + 0.17, c + 0.27]], null, 1); } q('screed', [[-0.5, 0, 0], [0.5, 0, 0], [0.5, 0, 0.7], [-0.5, 0, 0.7]], null, 1); q('concrete', [[-0.5, 2.5, 0], [0.5, 2.5, 0], [0.5, 2.5, 2.6], [-0.5, 2.5, 2.6]], null, 0.7); q('block', [[-0.5, 0, 2.6], [0.5, 0, 2.6], [0.5, 2.5, 2.6], [-0.5, 2.5, 2.6]], null, 1); m.two = [...m.parts.values()].map((l) => [l, 0, l.length]); S.items.push(leaf, leaf.hand, G.mesh(paint(m, L), { cast: false })); }
  const yearAt = (i) => R.year - AGO[i]; const read = (E) => { snd.play('pageturn', { v: 0.18, take: 2 }); E.d.A.drop(); E.S.say(`The slip says ${R.slip.date}.`, { ms: 4200 }); };
  // The sign that she's closest to: the end of a row, or the plate over her head.
  const sign = (E) => {
    const { cam } = E; const i = Math.round((rowZ(0) - cam.z) / (rowZ(0) - rowZ(1))); const ax = Math.abs(cam.x); const s = cam.x < 0 ? -1 : 1; const lookX = Math.sin(cam.yaw); if (i < 0 || i >= ROWS) return '';
    if (ax < AISLE + 0.6 || (ax < AISLE + 5 && Math.abs(cam.z - CENTER) < 5.2)) { if (Math.abs(lookX) < 0.45) return `${yearAt(i)}.`; const e = lookX < 0 ? -1 : 1; return `${yearAt(i)}, ${HALF[e]}.`; }
    if (ax > LONG) return ''; const k = clamp(Math.floor((ax - AISLE) / 3), 0, 5); if (cam.z > rowZ(0) + 0.3) return ''; return `${MONTHS[k + (s > 0 ? 6 : 0)]}.`;
  };
  const S1 = Object.assign(S, { ports: { in: { x: 0, z: 0, ry: Math.PI, w: 2.2, h: 2.4 } }, people: [], sound: 'tile', env: { amb: 0.04, fogK: 0.0105, fogC: 0.035, fogS: 0.006, snow: 0 },
    info: () => ({ sway, train, shown, has }),
        step(E, dt) {
      const { cam } = E; t += dt; const A = E.d.A; A.step(); const inRow = Math.abs(cam.x - Z.x); const near = Math.hypot(cam.x - Z.x, cam.z - Z.z);
      // ── a train goes over ──
      train -= dt; if (train <= 0) { train = 32 + (Math.floor(t) % 7); on = 14; snd.play('overhead', { v: soft ? 0.4 : 0.6 }); A.tell(calm ? 'A train goes over.' : 'A train goes over, and all of them swing a little.'); } if (on > 0) on -= dt; const go = on > 0 ? ease((14 - on) / 4) * ease(on / 7) : 0; sway += ((calm ? 0 : go * 0.055) - sway) * Math.min(1, dt * 1.5); if (sway < 0.0004) sway = 0; S.tick(E, t, sway);
      // ── what's said ──
      const now = sign(E); if (now && now !== shown && !A.busy) { shown = now; E.S.say(now, { ms: now.length < 6 ? 1500 : 2400 }); }
      if (dist(cam, -0.6, CENTER + 0.6) < 2.6 && Math.abs(bearing(cam, -0.6, CENTER + 0.4)) < 0.7) { A.tell('The tag on this one’s got today’s date on it.'); A.whisper(SAYS.tag); }
      if (!has) { if (near < 7) { drop -= dt; if (drop <= 0) { drop = 1.9; snd.play('drip', { v: 0.6 * clamp(1.6 / (1 + near * 0.5), 0, 1), pan: panOf(bearing(cam, Z.x, Z.z)) }); if (near < 5) A.tell('Something’s dripping.'); } } if (t > 40) A.whisper(SAYS.far(R.slip.year)); if (t > 80) A.whisper(SAYS.side(R.slip.month)); if (t > 110 && t > told + 24) { told = t; const dz = cam.z - Z.z; const lr = Z.side < 0 ? 'left' : 'right'; E.S.say(Math.abs(dz) < 1.7 ? `The dripping’s in this row, on the ${lr} as you come in.` : dz > 0 ? 'You can hear dripping, and it’s coming from further in.' : 'You can hear dripping, and it’s coming from closer to the entrance.', { ms: 4600 }); } }
      if (has && t - has > 5) A.whisper(SAYS.out);
      // ── what she can do ──
      if (out) { move(D, dt); leaf.place(D.k, D.turn); if (t > out) { out = Infinity; E.end({ found: !!has, kind: R.kind, date: R.slip.date, year: R.slip.year }, 1100); } return; }
      const d = dist(cam, Z.doorX, Z.doorZ); if (!has && near < 1.5 && Math.abs(bearing(cam, Z.x, Z.z)) < 1.1) E.offer('TAKE YOUR UMBRELLA', () => { has = t; S.mine.on = false; E.carry([S.held], { at: [0.3, 0.1, -0.62], k: 0.72, ry: 0.4, rx: -0.25 }); snd.play('umbshut', { v: 0.35, take: 0 }); for (const n of [0, 1, 2]) snd.play('drip', { v: 0.4, at: n * 0.23 }); A.whisper(SAYS.wet); train = Math.min(train, 3); }, 'READ THE SLIP', () => read(E));
      else if (d < 1.7 && Math.abs(bearing(cam, Z.doorX, Z.doorZ)) < 0.9 && has) E.offer('GO UP', () => { E.offer(null); out = t + 1.5; E.unlatch(D, 1, 0.7); }); else { if (d < 1.7 && !has) A.whisper(SAYS.back); if (!has) E.offer('READ THE SLIP', () => read(E)); else E.offer(null); }
      if (t > 400) out = 0.01;
    } });
  { const m = make(); mine_(m, R.kind); S1.held = G.mesh(paint(m, Object.assign([{ x: 0.5, y: 0.5, z: 0.8, i: R.kind === 'black' ? 4 : 2, k: 0.2 }], { amb: 0.3 }))); }
  return S1;
}

// ───────────────────────── all of it ─────────────────────────
export function umbrellaWidget(io, spec) {
  const seed = spec.seed || 1; const year = spec.year || 2004; const R = { seed, year, slip: slipOf(seed, year), kind: spec.kind || kindOf(seed) }; const r = dice(seed + 9); r(); const turn = r() < 0.5 ? 1 : -1; const turn2 = r() < 0.5 ? 1 : -1; const [l1, l2] = [10 + Math.floor(r() * 4), 6.5 + Math.floor(r() * 3)]; const skin = r() < 0.5 ? 'tiled' : 'block'; const lamp = r() < 0.6 ? 'strip' : 'cage'; const next = (S, id) => { S.next = { out: id }; return S; };
  return maze(io, spec, {
    label: 'A station, a long way down.', start: 'pass', speed: 1.75, from: { x: 0.2, z: -1.4, yaw: 0, pitch: -0.02 }, glass: null,
    segs: {
      pass: (E) => board(E.G, next(tunnel(E.G, { len: l1, mouth: 'door', end: 'door', skin, lamp, seed, day: false }), 'one'), [-1.17, 1.95, -l1 + 0.02, 0], 'LOST PROPERTY, B2. The arrow points down.'),
      one: (E) => next(stair(E.G, { up: false, turn, day: false, skin, seed }), 'mid'),
      mid: (E) => board(E.G, next(tunnel(E.G, { len: l2, mouth: 'door', end: 'door', skin: 'block', lamp: 'cage', seed: seed + 2, day: false }), 'two'), [1.17, 1.95, -l2 + 0.02, 0], 'LOST PROPERTY, B3. The arrow points down.', SAYS.down),
      two: (E) => next(stair(E.G, { up: false, turn: turn2, day: false, skin: 'raw', seed: seed + 4 }), 'desk'),
      desk: (E) => counter(E.G, R), hall: (E) => place(E, R),
    }, all: ['pass', 'one', 'mid', 'two', 'desk', 'hall'],
    begin(E) { drone.set(null, 2); E.d.A = aside(E.W, E.S); E.d.bed = snd.loop('inside', { v: 0.4 }); snd.ready('overhead', 'unfold', 'umbshut', 'deskbell', 'drip', 'pageturn', 'tile', 'open', 'handle'); E.V.onEnd(() => E.d.bed?.stop(0.5)); },
  });
}

// ───────────────────────── in words ─────────────────────────
export function umbrellaText(io, spec = {}) {
  return new Promise((resolve) => {
    const seed = spec.seed || 1; const year = spec.year || 2004; const slip = slipOf(seed, year); const kind = spec.kind || kindOf(seed); const r = dice(seed + 9); const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('LOST PROPERTY', [say, acts]));
    const show = (lines, list) => { clear(say); clear(acts); say.append(...lines.filter(Boolean).map((l) => (typeof l === 'string' ? h('p', l) : l))); acts.append(...list.map(([t, f]) => btn(t, f, { cls: 'pixel' }))); }; const W2 = flatWhisper;
    const y = (i) => year - AGO[i]; const rows = [slip.row - 4 - Math.floor(r() * 3), slip.row, Math.min(ROWS - 1, slip.row + 2 + Math.floor(r() * 2))];
    const start = () => show(['There’s a sign on the tiles. LOST PROPERTY, B2. The arrow points down.'], [['GO DOWN', () => { snd.play('tile', { v: 0.5 }); show(['There’s nothing on B2 except for a hallway and another sign. LOST PROPERTY, B3. The arrow points down.', W2(SAYS.down)], [['GO DOWN', desk]]); }]]);
    const desk = (rang) => show([rang === true ? 'It’s a loud bell. Nobody comes.' : 'There’s a counter with a lamp on it, and a bell. The flap’s up, and there’s nobody there.', rang === true ? null : 'There’s a slip of paper, too, and it’s been filled in already.'], [...(rang === true ? [] : [['RING THE BELL', () => { snd.play('deskbell', { v: 0.55, take: 0 }); desk(true); }]]), ['TAKE THE SLIP', () => { snd.play('unfold', { v: 0.4, take: 1 }); show([`It says ${slip.date}.`, W2(SAYS.slip), W2(SAYS.young(slip.year))], [['GO IN', () => years()]]); }]]);
    const years = (no) => show([no || 'It’s a hall, and it’s full of umbrellas. They hang from rails with a tag on each of them, and there’s a year on the end of each row.', `The slip says ${slip.date}.`], rows.map((i) => [`${y(i)}`, () => (i === slip.row ? middle() : years(`They’re from ${y(i)}. ${i < slip.row ? 'Most of them are black. Yours has to be further in.' : 'They’re small, and they’ve got ears. You’ve gone too far.'}`))]));
    const middle = () => { snd.play('overhead', { v: 0.5 }); show(['On the way there you have to go around something in the middle of the hall. It’s a wooden hook, and it’s as thick as a tree. It’s got a tag on it, too, with today’s date.', 'You look up. The ceiling’s got ribs, and black cloth between them, and all of them come together at the top of that hook.', 'A train goes over, and thousands of umbrellas swing a little.'], [['GO ON', () => half()]]); };
    const half = (no) => show([no || `This is the row for ${slip.year}. The umbrellas in here are made of paper.`, `The slip says ${slip.date}.`], [['JANUARY TO JUNE', () => (slip.side < 0 ? find() : half('You read the tags as far as June, and none of them are yours.'))], ['JULY TO DECEMBER', () => (slip.side > 0 ? find() : half('You read the tags as far as December, and none of them are yours.'))]]);
    const find = () => { snd.play('drip', { v: 0.5 }); show([`Something’s dripping under the plate for ${slip.month}.`, `It’s your umbrella, ${{ plastic: 'the clear one with your name on the handle', black: 'the black one with the scratched handle', ears: 'the small one with the ears' }[kind]}. It’s the only one in the row that isn’t made of paper, and there’s a puddle under it.`], [['TAKE YOUR UMBRELLA', () => { snd.play('umbshut', { v: 0.35, take: 0 }); show(['The handle’s cold, and water runs down your sleeve.', W2(SAYS.wet), 'There’s a door at the end of the row, with stairs behind it.'], [['GO UP', () => { clear(io.stage); resolve({ found: true, kind, date: slip.date, year: slip.year }); }]]); }]]); };
    start();
  });
}
