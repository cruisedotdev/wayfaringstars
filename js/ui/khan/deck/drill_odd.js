// The parts of the fire drill that don't fit into the building (Agnes Khan's horror; docs/khan/HORROR18.md). They're pieces for maze.js, the same as the ones in drill_way.js, and they're all sensible by themselves.
//
//   hub(G, o)       four ways meet, and there's a sign over each of them. It's what's behind her after a dead end. men: who's on the sign over the left one, the one straight on, and the right one
//   front(G, o)     the front door of the school. There's a window next to it, and it's snowing on the lawn
//   sect(G, o)      a piece of corridor between two fire doors. They're held open by magnets. out(true): the lamps have gone out in it
//   well(G)         a landing with a door next to it, and stairs down to the next one. set({ num, man, right })
//   brick(G)        what's behind most of those doors
//   thicket(G, o)   there are too many signs in this one
//   card(G, o)      a dead end with a door from the fair in it
//   gym(G, o)       somewhere to stand
//   smoke(G, o)     a tent full of smoke, for practicing. pairs(G, o): a corridor with everybody's shoes in it
//   nook(G, o), line(G, o), waiting(G, o)       corridors with something in them
import { mat4 } from '../gl.js';
import { level } from '../light.js';
import { make, bake, wall, across, flat, frame, grid, lampsOf, materials, put, shadow, mat, thing, EVEN, once } from '../stands.js';
import { at as spot } from '../models.js';
import { textures, mesh, shoes } from '../places.js';
import { block as solid, turned, tubeOf } from '../shape.js';
import { speakerAt, corkAt, sheetAt, cubbyAt, extinguisherAt, clockAt, handrail, nosing, benchAt } from '../fittings.js';
import { umbrellas, slats, hoopAt, wallBars, matAt, sashAt, beamAt, lampOver } from '../lessons.js';
import { hose, doormat, trumpet } from '../gear.js';
import { outdoors } from '../school.js';
import { out as unseen, glances } from '../glance.js';
import { corridor, clamp, box, side, LOOK, LAMP, DOOR, OVER, fresh, way1, way2, done, put2, spares, loose } from './drill_way.js';
import { pair, plan, dot, rules, rulesPic, board, stencil, feet, under, gong, lock, cardboard, dicer, PW, PH, GREEN } from './drill_kit.js';

const PI = Math.PI; const TAU = PI * 2; const fine = () => level() > 1;
// It isn't the same any more when she looks at it again. The boxes are in the meters of the place that it's in.
const near = (x, y, z, r) => [x - r, x + r, y - r, y + r, z - r, z + r];
export const turns = (S, list) => { const g = glances(list); S.glance = g; const was = S.fresh; S.fresh = (E) => { was?.(E); g.fresh.call(S); }; return S; };
// Something on a wall that's got its light on it already: it's its own item, so it can be put away.
const piece = (G, L, f, o = {}) => { const m = make(); f(m); return G.mesh(bake(m, L), o); };

// ───────────────────────── where four of them meet ─────────────────────────
// There's a short wall in the middle of it, with the plan on this side and the rules on the other one, so nobody can see all of the ways out at once.
export function hub(G, { look = 'school', men = [0, 2, 3], dark = false, seed = 1, k = 1, num = null } = {}) {
  materials(); const [skin, floor, ceil, W, H, kind] = LOOK[look]; const R = W + 1.75; const D = -2 * R; const m = make(); const dim = make(); const L = lampsOf(dark ? 0.018 : 0.045); const S = fresh(); const gap = [[R - W, R + W, 0, H]]; const tone = dark ? 0.42 : 1;
  for (const s of [-1, 1]) { LAMP[kind === 'cage' ? 'strip' : kind](m, L, 0, H, -R + s * 1.7, !dark, R, 0, 0.72 * k); wall(m, (u, h) => [s * R, h, -u], [0, 2 * R], H, [-s, 0, 0], { skin, holes: gap }); for (const [z0, z1] of [[0.05, -R + W], [-R - W, D]]) S.walls.push(side(s * (R + 0.1), z0, z1)); }
  if (!dark) for (const [x, z] of [[-R - 2.2, -R], [R + 2.2, -R], [0, 2.2], [0, D - 2.2]]) L.push({ x, y: H - 0.14, z, i: 0.7 * k, k: 0.24, ghost: true }); else spares(G, S, L, [[-1, -0.85], [1, D + 0.85]], R, { k: 0.95 * k, y: Math.min(2.12, H - 0.42) });
  for (const [z, f] of [[0, -1], [D, 1]]) { across(m, z, -R, R, H, f, { skin, holes: [[-W, W, 0, H]] }); for (const s of [-1, 1]) S.walls.push(box(s * W, s * (R + 0.1), z, z - f * 0.2)); }
  flat(m, floor, -R, R, 0, D, 0, 1, {}); flat(m, ceil, -R, R, 0, D, H, -1, { sh: 0.82 });
  // The short wall. It goes all the way up, and there's an extinguisher at one end of it.
  const [pw, pd] = [1.25, 0.32]; for (const f of [-1, 1]) across(m, -R + f * pd / 2, -pw / 2, pw / 2, H, f, { skin }); for (const s of [-1, 1]) wall(m, (u, h) => [s * pw / 2, h, -R + pd / 2 - u], [0, pd], H, [s, 0, 0], { skin }); S.walls.push(box(-pw / 2 - 0.02, pw / 2 + 0.02, -R - pd / 2 - 0.02, -R + pd / 2 + 0.02)); shadow(dim, 0, -R, pw + 0.7, pd + 0.8);
  extinguisherAt(m, spot(pw / 2, 0, -R, PI / 2)); const P = spot(0, 1.5, -R + pd / 2 + 0.002); plan(m, P, dark ? 2 : 1); const d = dot(G, P, dark ? [[60, 99], [418, 99], [246, 150]] : [[70, 100], [306, 160], [476, 60]]); S.items.push(d); gong(m, spot(-R, 2.15, -0.7, PI / 2), H - 2.15); speakerAt(m, spot(R, Math.min(2.3, H - 0.3), D + 0.7, -PI / 2));
  for (const s of [-1, 1]) solid(m, 'enamel', spot(s * pw / 2, 0.62, -R + pd / 2), 0.012, 1.2, 0.012, { r: 0.004, sh: 1.6, along: 'y' }); if (look === 'school') benchAt(m, spot(-R + 0.24, 0, D + 0.75, PI / 2), 1.1, 0.32, 0.42, [-0.4, 0.4]); if (look === 'school') S.walls.push(box(-R, -R + 0.42, D + 0.2, D + 1.3));
  S.ports = { in: { x: 0, z: 0, ry: PI, w: 2 * W, h: H }, left: { x: -R, z: -R, ry: PI / 2, w: 2 * W, h: H }, out: { x: 0, z: D, ry: 0, w: 2 * W, h: H }, right: { x: R, z: -R, ry: -PI / 2, w: 2 * W, h: H } };
  // What to do, on the other side. It isn't always the same list.
  const R1 = make(); rules(R1, spot(0, 1.52, -R - pd / 2 - 0.002, PI), dark ? 1 : 0); S.items.push(G.mesh(bake(R1, L))); if (dark) { const q = make(); const Q = spot(0, 1.52, -R - pd / 2 - 0.006, PI); q.quad(rulesPic(2), Q(-0.3, -0.36, 0.0125), Q(0.3, -0.36, 0.0125), Q(0.3, 0.36, 0.0125), Q(-0.3, 0.36, 0.0125), { uv: [0, 0, 1, 1], sh: 1.05 }); S.run = G.mesh(bake(q, L), { on: false }); S.items.push(S.run); }
  done(G, S, m, L, dim, tone); const y = Math.min(2.14, H - 0.24); const drop = H - y; const o = { y, how: 'stem', drop, dim: dark ? 1.25 : 1, tone, back: false }; put2(G, S, { ...o, x: -R + 0.32, z: -R, ry: PI / 2, man: men[0] }); put2(G, S, { ...o, x: 0, z: D + 0.32, ry: 0, man: men[1] }); put2(G, S, { ...o, x: R - 0.32, z: -R, ry: -PI / 2, man: men[2] }); put2(G, S, { ...o, x: 0, z: -0.32, ry: PI, man: 5 });
  S.R = R; S.hub = true; S.dot = d; let n = 0; const list = [{ box: near(0, 1.5, -R, 0.7), saw: 0.7, again: true, do: () => { if (n > 1) return false; n += 1; d.go(n); }, back: () => { n = 0; d.go(0); } }]; if (S.run) list.push({ box: near(0, 1.5, -R, 0.7), saw: 0.6, do: () => { S.run.on = true; }, back: () => { S.run.on = false; } }); return turns(loose(S), list);
}

// ───────────────────────── the front door ─────────────────────────
// Two doors with glass in them. It's night behind it, and there's snow sticking to the bottom.
const pane = () => { const t = textures('dk-pane'); if (!t.own) { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); const r = dicer(5); const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#101010'); q.addColorStop(0.7, '#262626'); q.addColorStop(1, '#4a4a4a'); g.fillStyle = q; g.fillRect(0, 0, 128, 256); g.fillStyle = '#d8d8d8'; for (let i = 0; i < 130; i++) { g.globalAlpha = 0.25 + r() * 0.6; g.beginPath(); g.arc(r() * 128, r() * 256, 0.6 + r() * 1.5, 0, TAU); g.fill(); } g.globalAlpha = 1; g.beginPath(); g.moveTo(0, 256); for (let x = 0; x <= 128; x += 8) g.lineTo(x, 238 - 16 * Math.abs(x / 64 - 1) ** 1.6 - r() * 5); g.lineTo(128, 256); g.fill(); g.strokeStyle = '#6a6a6a'; g.lineWidth = 2; g.beginPath(); g.moveTo(14, 60); g.lineTo(52, 6); g.moveTo(24, 74); g.lineTo(66, 14); g.stroke(); Object.assign(t, { canvas: c, data: undefined, mode: 1, gain: 0.62, once: true, bump: 0, own: true }); mesh().scale['dk-pane'] = 1; } return 'dk-pane'; };
const glass = (G, port, at, tone) => {
  const one = once(G, 'dk-glass leaf', () => { const m = make(); const [w, hh, d] = [0.915, 2.02, 0.045]; const I = spot(w / 2 + 0.003, hh / 2 + 0.008, 0); for (const s of [-1, 1]) { solid(m, 'enamel', I, 0.075, hh, d, { a: s * (w - 0.075) / 2, r: 0.006, sh: 0.7, along: 'y' }); solid(m, 'enamel', I, w - 0.15, s < 0 ? 0.24 : 0.09, d, { b: s < 0 ? -hh / 2 + 0.12 : hh / 2 - 0.045, r: 0.006, sh: 0.7 }); } solid(m, 'enamel', I, w - 0.15, 0.06, d, { b: 0.02, r: 0.006, sh: 0.75 });
    for (const [y0, y1] of [[-hh / 2 + 0.24, -0.01], [0.05, hh / 2 - 0.09]]) for (const f of [-1, 1]) { const x = (w - 0.15) / 2; m.quad(pane(), I(-f * x, y0, f * 0.006), I(f * x, y0, f * 0.006), I(f * x, y1, f * 0.006), I(-f * x, y1, f * 0.006), { uv: [0, 0, 1, 1] }); }
    for (const s of [-1, 1]) { const P = spot(w / 2 + 0.003, 1.03, s * 0.024, s > 0 ? 0 : PI); tubeOf(m, 'iron', P, [[-0.38, 0, 0], [-0.38, 0, 0.055], [-0.36, 0, 0.07], [0.36, 0, 0.07], [0.38, 0, 0.055], [0.38, 0, 0]], 0.015, { sh: 2.6, n: 8 }); } return G.mesh(bake(m, EVEN())); });
  const it = pair(G, port, at, [tone, tone, tone]); const { m, on, tint, leaf, hand, where, place, ...rest } = one; Object.assign(it, rest); Object.assign(it.hand, rest); return it;
};
// Everybody's shoes are in here, and an umbrella stand, and it smells of wet socks. flip: which side the window's on. bare: there's nothing in it any more.
export function front(G, { flip = 1, bare = false, man = 0, k = 1, seed = 1 } = {}) {
  materials(); const [W, H, N] = [4.1, 3.0, -11.6]; const m = make(); const dim = make(); const L = lampsOf(0.04); const S = fresh(); const skin = 'dk-school'; const win = [flip * 1.35, flip * 3.75].sort((a, b) => a - b); const r = dicer(seed + 17);
  for (const s of [-1, 1]) { wall(m, (u, h) => [s * W, h, -u], [0, -N], H, [-s, 0, 0], { skin }); S.walls.push(side(s * (W + 0.1), 0.05, N)); } flat(m, 'tile', -W, W, 0, N, 0, 1, { sh: 0.9 }); flat(m, 'plaster', -W, W, 0, N, H, -1, { sh: 0.8 });
  for (const [a, b, on] of [[-2.3, -3.4, !bare], [2.3, -3.4, true], [0, -8.6, true]]) LAMP.tube(m, L, a, H, b, on, W, 0, 0.8 * k);
  way1(G, m, S, -W, W, H, skin); if (bare) { S.items.push(glass(G, S.ports.in, { x: 0, z: 0, ry: 0 }, 0.9)); S.doors.length = 0; }
  // The wall with the way out in it: two doors made of glass, and a window next to them.
  across(m, N, -W, W, H, 1, { skin, holes: [[-PW / 2, PW / 2, 0, PH], [win[0], win[1], 0.5, 2.3]] }); frame(m, 0, 0, N, 0, { w: PW, h: PH }); S.ports.out = { x: 0, z: N, ry: 0, w: PW, h: PH, door: DOOR() }; S.items.push(glass(G, S.ports.out, { x: 0, z: N, ry: 0 }, 0.9)); S.walls.push(box(-W, -PW / 2 - 0.02, N, N - 0.1), box(PW / 2 + 0.02, W, N, N - 0.1));
  const wx = (win[0] + win[1]) / 2; sashAt(m, 'enamel', spot(wx, 0.5, N - 0.04), 2.4, 1.8, { cols: 3, rows: 2, d: 0.08, t: 0.045 }); S.win = [{ x: wx, y: 0.5, z: N - 0.02, ry: 0, w: 2.4, h: 1.8 }]; S.items.push(...outdoors(G, [win[1] + 5, N - 0.12], [win[0] - 5, N - 0.12], { seed: 4 + seed, y: -0.15, trees: 9 })); solid(m, 'wood', spot(wx, 0.485, N + 0.05), 2.56, 0.03, 0.16, { r: 0.006, sh: 1.6 });
  // Two rows of cubbyholes with their backs to each other on each side, and something to stand on in front of them.
  const bags = []; if (!bare) for (let i = 0; i < 9; i++) bags.push([r() * 12 | 0, r() * 4 | 0]); for (const s of [-1, 1]) { const P = (e) => spot(s * 2.35 + e * 0.01, 0, -4.2, e * PI / 2); for (const e of [-1, 1]) cubbyAt(m, P(e), { n: 12, k: 4, s: 0.31, d: 0.34, bags: e > 0 ? bags : bags.slice(0, 4) }); S.walls.push(box(s * 2.35 - 0.37, s * 2.35 + 0.37, -2.3, -6.1)); shadow(dim, s * 2.35, -4.2, 1.3, 4.3); slats(m, spot(s * 1.6, 0, -4.2), 0.55, 3.4); }
  umbrellas(m, spot(-flip * 2.0, 0, N + 0.5)); if (!bare) umbrellas(m, spot(-flip * 2.42, 0, N + 0.46, 1.9)); S.walls.push(box(-flip * 1.8, -flip * 2.65, N, N + 0.7)); doormat(m, spot(0, 0, N + 0.75), 1.7, 0.9); corkAt(m, spot(-flip * 2.6, 1.62, N), 1.9, 0.95); for (let i = 0; i < (bare ? 1 : 5); i++) sheetAt(m, spot(-flip * 2.6 - 0.62 + i * 0.31, 1.6 + 0.07 * (i % 2), N + 0.016, 0), 0.2, 0.28, { kind: i % 3 });
  extinguisherAt(m, spot(-flip * W, 0, N + 1.4, flip * PI / 2)); clockAt(m, spot(flip * W, 2.35, -8.4, -flip * PI / 2), { h: 3, min: 10 }); speakerAt(m, spot(-flip * W, 2.45, -8.4, flip * PI / 2)); S.items.push(...board(G, flip * W, 1.75, -9.6, -flip * PI / 2));
  L.push({ x: wx, y: 1.6, z: N + 0.5, i: 0.3, k: 0.5, ghost: true }); done(G, S, m, L, dim, 0.9); put2(G, S, { x: 0, y: OVER, z: N, man }); put2(G, S, { x: 0, y: 2.3, z: -7.4, man, how: 'chain', drop: H - 2.3 }); S.lights.push({ x: wx, y: 1.5, z: N - 0.3, i: 0.5, k: 0.2, wide: 2.4, tall: 1.8, face: [0, 0, 1], cast: false, on: 0.5, far: 12, low: false }); return S;
}

// ───────────────────────── corridors with something in them ─────────────────────────
// There isn't anything in this one but a hose.
export const nook = (G, o) => corridor(G, { len: 4.6, end: 'wall', spares: [[1, -1.6]], ...o, own(m, L, S, { N }) { hose(m, spot(0, 0, N)); S.walls.push(box(-0.4, 0.4, N, N + 0.26)); } });
// Everybody's supposed to walk in line, and the line's painted on the floor, one pair of feet behind the other. Halfway down it goes up the wall, and then it goes on along the ceiling.
export const line = (G, o) => corridor(G, { look: 'paint', mouth: 'pair', end: 'pair', men: [0], signs: [{ z: -8.6, man: 0 }], ...o, own(m, L, S, { W, H, N }) {
  const n = Math.floor((-N - 2.4) / 0.95); const a = Math.floor(n * 0.42); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const z = -1.8 - i * 0.95; const e = i - a - (s < 0 ? 0 : 1); if (e < 0) feet(m, under(s * 0.6, z), '', { sh: 1 }); else if (e < 2) feet(m, under(s * (0.6 + 0.3 * (e + 1) / 2), z, -s * 0.35 * (e + 1)), '', { sh: 1 }); else if (e < 5) { const P = spot(s * W, 0.55 + (e - 2) * 0.78, z, -s * PI / 2); feet(m, P, '', { sh: 1.05 }); } else feet(m, (p, q, c) => [s * 0.6 + p, H - c, z - q], '', { sh: 1.25 }); }
  rules(m, spot(-W, 1.52, -2.0, PI / 2), 0); speakerAt(m, spot(W, 2.3, -5.2, -PI / 2)); extinguisherAt(m, spot(W, 0, N + 1.3, -PI / 2)); } });
// She has to stand still in this one for a while. Nobody's ever seen him do it, but the man over the door gets tired of waiting as well.
export function waiting(G, o) {
  const S = corridor(G, { look: 'paint', len: 9, mouth: 'pair', end: 'pair', dark: true, men: [0], locked: true, spares: [[-1, -2.3], [1, -6.2]], ...o, own(m, L, S1, { W, N }) { feet(m, under(0, N + 2.1)); S1.items.push(...board(G, -W, 1.75, N + 1.7, PI / 2)); extinguisherAt(m, spot(W, 0, N + 1.0, -PI / 2)); benchAt(m, spot(W - 0.24, 0, -3.4, PI / 2), 1.5, 0.32, 0.42, [-0.55, 0.55]); S1.walls.push(box(W, W - 0.42, -2.6, -4.2)); } });
  const over = S.signs[S.signs.length - 1]; let k = 0; S.stand = { x: 0, z: -6.9 }; return turns(S, [{ box: near(0, OVER, -9, 0.35), saw: 0.4, again: true, do: () => { if (k > 2) return false; k += 1; over.set(k, 'on'); }, back: () => { k = 0; over.set(0, 'on'); } }]);
}

// ───────────────────────── the fire doors ─────────────────────────
// It's as wide as the doors are, so when they're open they're flat against the walls. There are two of everything: the way it looks with the lamps on, and with only the ones that have a battery.
export function sect(G, { seed = 1, len = 9.5 } = {}) {
  const o = { look: 'sect', len, mouth: 'pair', end: 'pair', gap: 4.7, seed, dead: 0, men: [0] }; const own = (m, L, S, { W, H, N }) => { extinguisherAt(m, spot(W, 0, N + 1.35, -PI / 2)); gong(m, spot(-W, 2.05, N + 1.3, PI / 2), H - 2.05); speakerAt(m, spot(W, 2.14, -5.2, -PI / 2)); for (const [z, s] of [[-0.86, 1], [-0.86, -1]]) { solid(m, 'enamel', spot(s * (W - 0.03), 1.86, z, -s * PI / 2), 0.09, 0.09, 0.05, { r: 0.008, sh: 0.8 }); turned(m, 'iron', spot(s * (W - 0.055), 1.86, z, -s * PI / 2), [[0, 0.03], [0.012, 0.03], [0.014, 0.024]], { axis: 'z', seg: 14, sh: 2.4, caps: '1' }); } for (const s of [-1, 1]) m.box('white', s * (W - 0.12), 0.003, N / 2, 0.05, 0.006, len - 0.3, { sh: 0.8, faces: 't' }); };
  const A = corridor(G, { ...o, own }); const B = corridor(G, { ...o, own, dark: true, spares: [[1, -2.4], [-1, -7.2]] }); const strip = B.items.filter((it) => !it.leaf); const [la, lb] = [A.lights, B.lights].map((l) => l.map((q) => [q, q.i])); const doors = A.items.filter((it) => it.leaf); const S = A; const lit = A.items.filter((it) => !it.leaf);
  // The number of it, on the wall next to the door. They count up, for a while.
  const NUM = ['1', '2', '3', '4', '5', '6', '7'].map((t) => { const L = Object.assign([{ x: 0, y: 2, z: -3, i: 0.7, k: 0.2 }], { amb: 0.12 }); return piece(G, L, (m) => stencil(m, spot(-1.04, 1.5, -3.1, PI / 2), t, 0.5, 0.5, 1, true), { on: false }); });
  A.items = [...lit, ...strip, ...doors, ...NUM]; A.lights = [...A.lights, ...B.lights];
  // k: 'on', 'off' (there's nothing but the signs), 'spare'
  S.power = (how) => { S.how = how; const dark = how !== 'on'; const p = how === 'spare' ? 1 : how === 'off' ? 0 : 0; for (const it of lit) it.on = !dark; for (const it of strip) { it.on = dark; if (!it.free) it.tint = how === 'off' ? [0.16, 0.16, 0.16] : it.t0; } for (const q of B.spares) q.set(p * 0.85); for (const [l, i] of la) l.i = dark && !l.c ? 0 : dark ? 0 : i; for (const [l, i] of lb) l.i = !dark ? 0 : how === 'off' && !l.c?.[1] ? 0 : how === 'off' && l.c[0] > 0.5 ? 0 : i; for (const it of doors) it.tint = it.hand.tint = dark ? (how === 'off' ? [0.1, 0.1, 0.1] : [0.42, 0.42, 0.42]) : [1, 1, 1]; };
  for (const it of strip) { it.t0 = it.tint; } for (const q of B.signs) for (const it of q.items) it.free = true; for (const q of B.spares) for (const it of q.items) it.free = true; S.spares = B.spares; S.signs = [];
  S.number = (n) => NUM.forEach((it, i) => { it.on = i === n - 1; }); S.fresh = () => { S.power('on'); S.number(0); S.t1 = 0; }; S.fresh(); return S;
}

// ───────────────────────── the stairs ─────────────────────────
// A landing with a door on one side of it, and then twelve steps down to the next landing. It's always the same twelve steps.
export function well(G, { s = 1, seed = 1 } = {}) {
  materials(); const [W, H, STEPS, RISE, RUN, F] = [1.5, 2.62, 12, 0.163, 0.285, 3.0]; const skin = 'raw'; const len = F + STEPS * RUN; const N = -len; const drop = STEPS * RISE; const m = make(); const L = lampsOf(0.018); const S = fresh(); const g = (z) => -drop * clamp((-z - F) / (STEPS * RUN), 0, 1); const Z = -1.42;
  spares(G, S, L, [[-s, -1.0]], W, { k: 1 }); L.push({ x: 0, y: g(-F - 2.6) + 2.3, z: -F - 2.6, i: 0.42, k: 0.3, ghost: true }, { x: -s * 1.2, y: -drop + 2.2, z: N - 1, i: 1.1, k: 0.3, ghost: true }, { x: -s * 1.2, y: 2.2 + drop, z: 2.4, i: 0.5, k: 0.3, ghost: true });
  for (const q of [-1, 1]) { const P = (u, h) => [q * W, g(-u) + h, -u]; wall(m, P, [0, len], H, [-q, 0, 0], { skin, g, holes: q === s ? [[-Z - PW / 2, -Z + PW / 2, 0, PH]] : [] }); grid(m, 'concrete', P, [0, len], [-0.22, 0], [-q, 0, 0], { us: [F], sh: 0.6, holes: q === s ? [[-Z - PW / 2, -Z + PW / 2, -0.22, 0]] : [] }); handrail(m, [q * W, 0.9, -F + 0.2], [q * W, 0.9 - drop, N + 0.05]); if (q !== s) S.walls.push(side(q * (W + 0.1), 0, N)); else S.walls.push(side(q * (W + 0.1), 0, Z + PW / 2 + 0.02), side(q * (W + 0.1), Z - PW / 2 - 0.02, N)); }
  grid(m, 'concrete', (u, v) => [v, g(-u) + H, -u], [0, len], [-W, W], [0, -1, 0], { us: [F], sh: 0.8 }); grid(m, 'concrete', (u, v) => [v, 0, -u], [0, F], [-W, W], [0, 1, 0], { sh: 0.95 });
  for (let j = 0; j < STEPS; j++) { const [z0, h] = [F + j * RUN, -(j + 1) * RISE]; grid(m, 'concrete', (u, v) => [v, h, -u], [z0, z0 + RUN], [-W, W], [0, 1, 0], { sh: 0.95 }); grid(m, 'concrete', (u, v) => [u, h + v, -z0], [-W, W], [0, RISE], [0, 0, -1], { sh: 0.6 }); nosing(m, spot(0, h + RISE, -z0, PI), 2 * W - 0.04); }
  frame(m, s * W, 0, Z, -s * PI / 2, { w: PW, h: PH }); { const P = spot(s * W, 0, Z, -s * PI / 2); for (const q of [-1, 1]) solid(m, 'enamel', P, 0.04, PH, 0.1, { a: q * (PW / 2 + 0.02), b: PH / 2, c: -0.045, r: 0.004, sh: 0.55, along: 'y' }); solid(m, 'enamel', P, PW + 0.08, 0.04, 0.1, { b: PH + 0.02, c: -0.045, r: 0.004, sh: 0.55 }); solid(m, 'iron', P, PW, 0.008, 0.1, { b: 0.004, c: -0.045, r: 0.001, sh: 2.2 }); }
  S.ports = { in: { x: 0, z: 0, ry: PI, w: 2 * W, h: H }, door: { x: s * W, z: Z, ry: -s * PI / 2, w: PW, h: PH, door: DOOR() }, out: { x: 0, y: -drop, z: N, ry: 0, w: 2 * W, h: H } }; S.doors = [[S.ports.door, { x: s * W, y: 0, z: Z, ry: -s * PI / 2 }]]; S.ground = (x, z) => g(z);
  // Which floor it is. It's painted on the wall across from the door, and it's one meter high.
  const NUMS = ['2', '1', 'B1', '3', '12', '1', '0', '2'].map((t) => piece(G, L, (q) => stencil(q, spot(-s * W, 1.42, -2.25, s * PI / 2), t, t.length > 1 ? 0.95 : 0.7, 0.8, 1.1), { on: false })); done(G, S, m, L, null, 0.42); S.items.push(...NUMS); const over = put2(G, S, { x: s * W, y: OVER, z: Z, ry: -s * PI / 2, man: 3, dim: 1.25, tone: 0.42 });
  S.set = ({ n, man }) => { S.n = n; NUMS.forEach((it, i) => { it.on = i === n % NUMS.length; }); over.set(man, 'on'); S.man = man; }; S.well = true; S.s = s; S.set({ n: 0, man: 3 }); return loose(S);
}
// A wall. Somebody's hung a plan on it.
export function brick(G) {
  materials(); const m = make(); const S = fresh(); const L = Object.assign([{ x: 0, y: 1.9, z: 1.2, i: 0.75, k: 0.3 }], { amb: 0.03 }); const W = 1.1; const H = 2.4; for (const s of [-1, 1]) wall(m, (u, h) => [s * W, h, -u], [0, 0.42], H, [-s, 0, 0], { skin: 'plain' }); across(m, -0.42, -W, W, H, 1, { skin: 'pale' }); flat(m, 'concrete', -W, W, 0, -0.42, 0, 1, {}); flat(m, 'concrete', -W, W, 0, -0.42, H, -1, {}); way1(G, m, S, -W, W, H, 'plain'); plan(m, spot(0, 1.5, -0.42), 4); S.walls.push(box(-W, W, -0.4, -0.7), side(-W, 0, -0.5), side(W, 0, -0.5)); S.brick = true; return done(G, S, m, L, null, 0.42);
}

// ───────────────────────── signs ─────────────────────────
// All of them are lit, and there's only one that he's running on. way: which side that one sends her to.
export function thicket(G, { way = 'l', seed = 1, dark = true, k = 1 } = {}) {
  const r = dicer(seed + 91); const S = corridor(G, { look: 'raw', len: 19, mouth: 'pair', end: 't', seed, dark, k, spares: [[1, -2.0], [-1, -14.6]], own(m, L, S1, { W, H, N }) { trumpet(m, spot(-W, 2.2, -8, PI / 2)); extinguisherAt(m, spot(W, 0, N + 4.2, -PI / 2)); } }); const { 3: W, 4: H } = LOOK.raw; const men = [2, 3, 4, 5, 1]; const o = { dim: 0.8, tone: 0.42 }; let n = 0; const say = () => men[n++ % men.length]; const S0 = S.signs?.length || 0;
  // Over her head, two or three next to each other, on rods, and flat on the walls, and sticking out of them.
  const rows = fine() ? [-3.2, -5.4, -7.6, -9.8, -12.0, -14.0] : [-3.6, -7.4, -11.2]; const it = Math.floor(rows.length * 0.6); rows.forEach((z, i) => { const at = i % 2 ? [-0.52, 0.52] : [-0.98, 0.02, 1.0]; const lucky = i === it ? (r() * at.length) | 0 : -1; at.forEach((x, j) => put2(G, S, { ...o, x, y: 2.1 + 0.07 * ((i + j) % 3), z, man: j === lucky ? 6 : say(), to: j === lucky ? way : ['l', 'r', 'up', 'down'][r() * 4 | 0], how: 'stem', drop: H - 2.1 - 0.07 * ((i + j) % 3) })); });
  for (let i = 0; i < (fine() ? 7 : 2); i++) { const s = i % 2 ? 1 : -1; put2(G, S, { ...o, x: s * W, y: 1.35 + 0.42 * (i % 3) * 0.7, z: -2.6 - i * 1.75, ry: -s * PI / 2, man: say(), to: ['l', 'r', 'up', 'down'][r() * 4 | 0] }); }
  if (fine()) for (const [s, z] of [[-1, -4.3], [1, -8.7], [-1, -13]]) put2(G, S, { ...o, x: s * (W - 0.327), y: 1.98, z, ry: 0, man: say(), to: s < 0 ? 'r' : 'l', how: 'flag', side: s }); put2(G, S, { ...o, x: -0.42, y: 1.7, z: -19, man: way === 'l' ? 6 : 2, to: 'l' }); put2(G, S, { ...o, x: 0.42, y: 1.7, z: -19, man: way === 'r' ? 6 : 2, to: 'r' });
  // Only the ones that are close to her can shine on anything, or there'd be nothing left for her to see by.
  S.lights = S.lights.map((l) => (l.c && l.far === 11 ? { ...l, far: 5.5, pri: 0 } : l)); S.many = S.signs.slice(S0); return S;
}

// ───────────────────────── smoke ─────────────────────────
// The fire brigade brings one of these around once a year: sheets on a frame, and a machine that fills it with smoke. Everybody has to go through it bent over, with one hand on somebody else.
// It goes around three sheets, and there's a line on the floor that shows the way. At the last one there's a line to both sides. bad: the side of that one that doesn't go anywhere.
export function smoke(G, { flip = 1, bad = 1, seed = 1 } = {}) {
  materials(); const [W, H, N] = [3.4, 2.5, -17.5]; const m = make(); const dim = make(); const L = lampsOf(0.06); const S = fresh(); const strip1 = make(); const f = flip;
  for (const s of [-1, 1]) { wall(m, (u, h) => [s * W, h, -u], [0, -N], H, [-s, 0, 0], { skin: 'dk-tile' }); S.walls.push(side(s * (W + 0.1), 0.05, N)); } flat(m, 'vinyl', -W, W, 0, N, 0, 1, { sh: 0.9 }); flat(m, 'plaster', -W, W, 0, N, H, -1, { sh: 0.7 }); way1(G, m, S, -W, W, H, 'dk-tile'); way2(G, m, S, N, -W, W, H, 'dk-tile');
  // A sheet, from one post to another one. It's got a hem at the bottom, and it hangs from a bar.
  const pole = (x, z) => { tubeOf(m, 'iron', spot(x, 0, z), [[0, 0, 0], [0, H, 0]], 0.022, { sh: 2, n: 8 }); turned(m, 'iron', spot(x, 0, z), [[0, 0.09], [0.008, 0.088], [0.012, 0.03]], { sh: 1.6, seg: 14 }); };
  const sheet = (a, b) => { const [dx, dz] = [b[0] - a[0], b[1] - a[1]]; const l = Math.hypot(dx, dz); const [ux, uz] = [dx / l, dz / l]; const wave = (u, v) => 0.035 * Math.sin(u * 9 + a[0]) * (0.35 + 0.65 * (1 - v / H)) * Math.min(1, u * 5, (l - u) * 5); for (const q of [-1, 1]) { const P = (u, v) => { const o = wave(u, v) + q * 0.004; return [a[0] + ux * u - uz * o, v, a[1] + uz * u + ux * o]; }; grid(m, 'cloth', P, [0, l], [0.05, H - 0.06], [-uz * q, 0, ux * q], { step: fine() ? 0.13 : 0.4, sh: 1.5 }); } tubeOf(m, 'iron', spot(0, 0, 0), [[a[0], H - 0.05, a[1]], [b[0], H - 0.05, b[1]]], 0.018, { sh: 2, n: 8 }); pole(...a); pole(...b);
    if (Math.abs(dx) > Math.abs(dz)) S.walls.push(box(Math.min(a[0], b[0]) - 0.03, Math.max(a[0], b[0]) + 0.03, a[1] - 0.1, a[1] + 0.1)); else S.walls.push(box(a[0] - 0.1, a[0] + 0.1, Math.min(a[1], b[1]), Math.max(a[1], b[1]))); };
  const [z1, z2, z3] = [-4.0, -8.0, -12.0]; const e = W - 0.05; sheet([-f * e, z1], [f * 1.75, z1]); sheet([f * e, z2], [-f * 1.75, z2]); sheet([-1.75, z3], [1.75, z3]); sheet([bad * 1.35, z3], [bad * 1.35, N + 0.06]);
  const run = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.round(l / 0.5); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; strip1.box('glow', a[0] + (b[0] - a[0]) * t, 0.005, a[1] + (b[1] - a[1]) * t, Math.abs(b[0] - a[0]) > 0.5 ? 0.32 : 0.06, 0.008, Math.abs(b[0] - a[0]) > 0.5 ? 0.06 : 0.32, { sh: 1, faces: 't' }); } };
  const way = [[0, -0.8], [0, -2.9], [f * 2.55, -2.9], [f * 2.55, -6.9], [-f * 2.55, -6.9], [-f * 2.55, -10.8], [0, -10.8]]; for (let i = 1; i < way.length; i++) run(way[i - 1], way[i]); for (const s of [-1, 1]) { run([0, -10.8], [s * 2.55, -10.8]); run([s * 2.55, -10.8], [s * 2.55, -14.6]); } run([-bad * 2.55, -14.6], [0, -14.6]); run([0, -14.6], [0, N + 0.7]);
  for (const [x, z] of [[f * 0.6, -2.0], [0, -6.0], [0, -10.0], [-bad * 1.2, -15]]) LAMP.tube(m, L, x, H, z, false, W, 0), L.push({ x, y: H - 0.3, z, i: 0.95, k: 0.25, ghost: true }); extinguisherAt(m, spot(bad * W, 0, N + 1.6, -bad * PI / 2)); benchAt(m, spot(bad * 2.5, 0, N + 0.3), 1.4, 0.32, 0.42, [-0.5, 0.5]); S.walls.push(box(bad * 1.75, bad * 3.25, N, N + 0.5)); shadow(dim, bad * 2.5, N + 0.3, 1.8, 0.7);
  done(G, S, m, L, dim, 0.7); S.items.push(G.mesh(strip1, { tint: GREEN, gain: 0.4 })); const o = { y: 1.62, how: 'stem', drop: H - 1.62, tone: 0.6 }; put2(G, S, { ...o, x: f * 0.1, z: z1 + 0.2, man: 1, to: f > 0 ? 'r' : 'l' }); put2(G, S, { ...o, x: -f * 0.1, z: z2 + 0.2, man: 1, to: f > 0 ? 'l' : 'r' }); for (const s of [-1, 1]) put2(G, S, { ...o, x: s * 0.72, z: z3 + 0.2, man: s === bad ? 2 : 6, to: s > 0 ? 'r' : 'l' }); put2(G, S, { x: 0, y: OVER, z: N, man: 6, tone: 0.6 });
  for (const l of S.lights) if (l.c === GREEN) l.i *= 0.4; for (const [x, z] of [[0, -2.2], [0, -6], [0, -10.4], [-bad * 1.2, -15]]) S.lights.push({ x, y: 1.9, z, i: 0.55, k: 0.16, far: 9, on: 1e-4, cast: false, air: 1.6 }); S.env = { amb: 0.07, fogK: 0.3, fogC: 0.16, fogS: 0.09, snow: 0 }; S.eye = () => 1.12; S.bad = bad; return S;
}
// Everybody's shoes. They're standing on the feet that have been painted there for them, along both of the walls, and they're all looking at the middle. When she looks back, they've turned to look at her.
export function pairs(G, { len = 21, ...o } = {}) {
  let L0; const S = corridor(G, { look: 'low', len, dark: true, end: 'pair', spares: [-2.4, -7.2, -12, -16.8].filter((z) => z > 2 - len).map((z, i) => [i % 2 ? -1 : 1, z]), k: 1.3, ...o, own(m, L, S1, { W, N }) { L0 = L; for (let z = -2.6; z > N + 2.4; z -= 1.15) for (const s of [-1, 1]) feet(m, under(s * (W - 0.72), z, -s * PI / 2), '', { sh: 1 }); } }); const W = LOOK.low[3]; const r = dicer((o.seed || 1) + 5); const list = [];
  for (let z0 = -2.6; z0 > -len + 2.4; z0 -= 1.15 * 4) { const two = [0, 1].map((k) => { const m = make(); for (let i = 0; i < 4; i++) { const z = z0 - i * 1.15; if (z < -len + 2.4) break; for (const s of [-1, 1]) shoes(m, s * (W - 0.72 - 0.05), z, k ? s * -0.25 + PI : s * PI / 2 + PI, 3 + 1.6 * r()); } const it = G.mesh(bake(m, L0), { on: !k }); S.items.push(it); return it; }); const end = z0 - 4 * 1.15; list.push({ boxes: [[-W, -W + 1.3, 0, 0.3, end, z0 + 0.5], [W - 1.3, W, 0, 0.3, end, z0 + 0.5]], when: (E) => E.cam.z < end + 1, do() { two[0].on = false; two[1].on = true; }, back() { two[0].on = true; two[1].on = false; } }); }
  for (const s of [-1, 1]) S.walls.push(box(s * W, s * (W - 1.05), -2.1, -len + 2.1)); return turns(S, list);
}

// ───────────────────────── a door from the fair ─────────────────────────
export function card(G, { seed = 1, look = 'paint' } = {}) {
  const S = corridor(G, { look, len: 6.4, mouth: 'open', end: 'wall', dark: true, seed, men: [0], spares: [[1, -3.7]], own(m, L, S1, { W, H, N, dim }) { const q = put(cardboard(G), L, 0.12, N + 0.3, 0, { rx: -0.105, h: 1, k: 1.5 }); S1.items.push(q); S1.card = q; S1.walls.push(box(-0.4, 0.64, N, N + 0.36)); shadow(dim, 0.12, N + 0.2, 1.3, 0.6); extinguisherAt(m, spot(W, 0, N + 0.9, -PI / 2)); if (fine()) { hose(m, spot(-W, 0, N + 2.2, PI / 2)); S1.walls.push(box(-W, -W + 0.24, N + 1.75, N + 2.65)); } } }); // She takes it by one side and pulls it away from the wall. k: how far. It stands up by itself then, because of the brace.
  const [hx, hz] = [0.12 - 0.46, -6.1]; S.pull = (k) => { const a = 2 * k; S.card.m = mat4.at(hx + 0.46 * Math.cos(a), 0, hz + 0.46 * Math.sin(a), -a, -0.105 * (1 - k)); }; S.at = { x: 0.12, z: hz }; return S;
}

// ───────────────────────── somewhere to stand ─────────────────────────
// It's the gym. There's one lamp on, and under that it's got everybody's places painted on the floor.
export function gym(G, { num = 27, seed = 1 } = {}) {
  materials(); const [W, H, N] = [7.2, 6.2, -21]; const m = make(); const dim = make(); const L = lampsOf(0.02); const S = fresh(); const skin = 'dk-gym'; const mid = -11.4;
  for (const s of [-1, 1]) { wall(m, (u, h) => [s * W, h, -u], [0, -N], H, [-s, 0, 0], { skin }); S.walls.push(side(s * (W + 0.1), 0.05, N)); } flat(m, 'floor', -W, W, 0, N, 0, 1, { sh: 1.05 }); flat(m, 'plaster', -W, W, 0, N, H, -1, { sh: 0.5 }); way1(G, m, S, -W, W, H, skin); way2(G, m, S, N, -W, W, H, skin); S.ports.out.door.locked = true;
  L.push({ x: 0, y: H - 0.9, z: mid, i: 6.5, k: 0.085, ghost: true }); lampOver(m, spot(0, H - 0.5, mid)); for (let i = 0; i < 5; i++) beamAt(m, spot(0, H - 0.3, -2.4 - i * 4), 2 * W, 0.24, 0.12); spares(G, S, L, [[-1, -1.6], [1, N + 1.6]], W, { k: 0.5, y: 2.6 });
  const line = (x0, z0, x1, z1) => { const [dx, dz] = [x1 - x0, z1 - z0]; const l = Math.hypot(dx, dz); const [a, b] = [-dz / l * 0.025, dx / l * 0.025]; m.quad('white', [x0 - a, 0.004, z0 - b], [x1 - a, 0.004, z1 - b], [x1 + a, 0.004, z1 + b], [x0 + a, 0.004, z0 + b], { sh: 0.5 }); }; for (const s of [-1, 1]) line(s * 6, -1.2, s * 6, N + 1.2); for (const z of [-1.2, N + 1.2]) line(-6, z, 6, z); line(-6, N / 2, 6, N / 2);
  for (let i = 0; i < 24; i++) { const [a, b] = [i / 24 * TAU, (i + 1) / 24 * TAU]; line(Math.cos(a) * 1.8, N / 2 + Math.sin(a) * 1.8, Math.cos(b) * 1.8, N / 2 + Math.sin(b) * 1.8); }
  hoopAt(m, spot(0, 0, N + 0.02)); hoopAt(m, spot(0, 0, -0.02, PI)); for (let i = 0; i < 5; i++) wallBars(m, spot(W, 0, -7 - i, -PI / 2)); for (let i = 0; i < 4; i++) matAt(m, spot(-W + 1.15, 0.02 + i * 0.21, -5.2 + i * 0.04, 0.02 * Math.sin(i * 4)), 1.7, 0.21, 2.8, { sh: 0.55, seed: 1 + i % 2, up: i === 3 }); S.walls.push(box(-W, -W + 2.05, -3.7, -6.7)); shadow(dim, -W + 1.15, -5.2, 2.2, 3.4); extinguisherAt(m, spot(-W, 0, N + 1.2, PI / 2)); speakerAt(m, spot(W, 3.0, -3, -PI / 2));
  // Three rows of four. The numbers go up, and one of them's hers.
  const c0 = seed % 4; const r0 = 1 + seed % 2; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const n = num + (j - r0) * 4 + (i - c0); feet(m, under(-1.65 + i * 1.1, mid + 1.3 - j * 1.3), n < 1 ? '' : String(n), { sh: 1.7 }); } S.mine = { x: -1.65 + c0 * 1.1, z: mid + 1.3 - r0 * 1.3 };
  done(G, S, m, L, dim, 0.7); const q = lock(G, { x: PW / 2 + 0.26, z: N }); S.lock = q; S.items.push(...q.items, ...board(G, -2.1, 1.85, N, 0)); S.lights.push(...q.lamps, { x: 0, y: H - 0.9, z: mid, i: 6.5, k: 0.085, far: 40, hood: -0.1, soft: 0.8, air: 1.3 }); put2(G, S, { x: 0, y: OVER, z: N, man: 2, dim: 1.2, tone: 0.7 }); S.env = { amb: 0.02, fogK: 0.028, fogC: 0.01, fogS: 0.018, snow: 0 }; S.sound = 'floor'; S.lampAt = { y: H - 0.5, z: mid }; return S;
}
export { unseen, near, mat4, solid };
