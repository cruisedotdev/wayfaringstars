// Streets that don't make sense, for the way home with the milk (docs/khan/HORROR13.md §2). What a place is, is at the top of town.js. All of it's really
// there, on the same map as everything else: a street that opens up later has been behind that house the whole time. Nothing ever moves. Something's only
// put there, or taken away, after none of it's been in the picture for a moment, wherever she's standing (C.parts[name].out, town.js).
//
//   shut({ seed, turn })       there's a house across the street. The way back's closed, too, and then there's a street where there was a house
//   longer({ seed, turn })     ten steps into a dead end, and it's forty back
//   shorter({ seed, turn })    a long street, and then its end's right in front of her
//   around({ seed, turn })     four corners that all go the same way. That ought to be where she came in
//   face({ seed, turn, what }) 'house' stands on the road · 'stairs' go up to a wall · 'doors' halfway up a wall · 'poles' in the middle of the road · 'row' it's one house, again and again
//   glance(P, what)            an ordinary street, and one thing on it isn't the same when she looks again: 'pole' 'window' 'mirrored' 'higher' 'mirror'
//   restless({ seed, turn })   a street where every house is a different one each time that she looks at it
//
// turn: which way it goes on in the end. If somebody hasn't found the way after half a minute, it's open the next time that she looks around (LOST).
// With gentler horror on, the way back's never closed.
import { K, W, SQ, seeded, road, street, mesh } from './town.js';
import { LOTS } from './lots.js';
import { rect, small } from './spots2.js';
import { gentle } from './view.js';

const PI = Math.PI; const LOST = 30; const OUT = 0.25; // how long it hasn't been in the picture before anything changes
const way = (turn) => (turn === 'right' ? 1 : -1); const pick = (r, l) => l[Math.floor(r() * l.length)];
const SMALL = { kinds: ['narrow', 'old', 'store', 'yard', 'grove', 'shrine', 'garage'] }; // no big ones, where there's a lot of street in one place
// An edge along x, or along z, with houses on it. face: which way the street is from there, 1 or -1.
const alongX = (x0, x1, z, face, o = {}) => ({ x: (x0 + x1) / 2, z, ry: face > 0 ? 0 : PI, l: Math.abs(x1 - x0), ...o });
const alongZ = (x, z0, z1, face, o = {}) => ({ x, z: (z0 + z1) / 2, ry: face * PI / 2, l: Math.abs(z1 - z0), ...o });
const box = (x0, x1, z0, z1) => [Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)];
const pole = (x, z, dx, dz, o = {}) => ({ x, z, ry: Math.atan2(dx, dz), ...o });
// A piece of street that goes off from x, z: len meters of it.
function* leg(B, x, z, ry, len, o = {}) { const m = B.mesh(); yield* road(B, m, -len, null, o); yield* B.add(m, { x, z, ry }); }
// The edge of a street where there's a house in the way now, and an opening later. It belongs to the house. The white line's got a gap there from the start, because it's so far out on the road that she'd see it from anywhere near the house.
function* kerb(B, part, s, a, b) { yield* B.part(part, true, function* one() { const m = B.mesh(); K.edge(m, W, s, a, b, { line: false }); yield* B.add(m); }); }
// A wall across the whole street, higher than she can see over. F: its front.
function across(F, B, r, h = 2.45) {
  F.box('block', 0, h / 2, -0.07, SQ, h, 0.14, { foot: 0.7, sh: 0.95 }); F.box('gray', 0, h + 0.035, -0.07, SQ, 0.07, 0.2, { sh: 0.95 }); for (let a = -W + 0.02; a < W; a += 1.48) { F.box('plaster', Math.min(W - 0.13, Math.max(-W + 0.13, a)), h / 2, 0.03, 0.24, h, 0.1, { foot: 0.7, sh: 0.85 }); }
  F.tube('gray', -0.72, 0.16, 0.0, 0.05, 0.06, { axis: 'z', seg: 9, sh: 1.2 }); F.quad('dark', [-0.77, 0.004, 0.012], [-0.67, 0.004, 0.012], [-0.66, 0.14, 0.012], [-0.78, 0.14, 0.012], { sh: 1.4 }); for (let i = 0; i < 9; i++) K.bush(F, -W + 0.2 + r() * (SQ - 0.4), -0.03, 0.09, 0.2 + r() * 0.12, 0.14 + r() * 0.18, r, { n: 2, sh: 1 });
  if (B.look.posters) { B.poster(F, 0.05, 1.32, 0.012, { rz: (r() - 0.5) * 0.06 }); if (B.look.posters > 2) for (const a of [-0.45, 0.55, 1.05]) B.poster(F, a, 1.3 + r() * 0.05, 0.012, { rz: (r() - 0.5) * 0.06 }); }
}
// How long she's been in there without getting anywhere.
const lost = (S, me, dt) => { if (me.here && me.s > (S.best ?? -9) + 1) { S.best = me.s; S.t = 0; } else if (me.here) S.t = (S.t || 0) + dt; return S.t > LOST; };
const gone = (p, stuck) => p.out > (stuck ? 0.05 : OUT); // if she's stuck right up against it, there isn't much of a circle where she can't see it
const back = (yaw, dir) => Math.cos(yaw - dir) < -0.25; // is she looking the other way?

// ───────────────────────── a dead end, and then there's a way ─────────────────────────
export function shut({ seed = 1, turn = 'right' } = {}) {
  const r = seeded(seed * 733 + 11); const s = way(turn); const L = 14.5 + r() * 4; const a = -2.2 - r() * 0.4; const b = a - SQ; const zc = (a + b) / 2; const N = b - 1.5; const S = {};
  return { name: 'shut', seed, turn, N, out: { x: s * (W + L), z: zc, ry: -s * PI / 2 }, path: [[0, 0], [0, zc], [s * (W + L), zc]],
    foot: [[-W, W, N, 0], box(s * W, s * (W + L), a, b), [-3.75, 3.75, N - 7.6, N]],
    lots: [{ kind: 'old', w: 7.5, d: 7.6, f: { x: 0, z: N, ry: 0, end: true }, seed: Math.floor(r() * 1e6) }, { kind: pick(r, ['old', 'narrow']), w: SQ, d: 6.3, f: alongZ(s * W, a, b, -s), seed: Math.floor(r() * 1e6), part: 'plug', loose: true }],
    fronts: [alongZ(-s * W, 0, N, s), alongZ(s * W, 0, a, -s), alongZ(s * W, b, N, -s), alongX(s * W, s * (W + L), b, 1), alongX(s * W, s * (W + L), a, -1)], has: r() < 0.5 ? ['bike'] : ['pots'],
    poles: [pole(-s * (W - 0.27), N + 0.5, s, 0, { can: true }), pole(s * (W + L * 0.7), b + 0.27, 0, 1, { horn: true })],
    * build(B) {
      const { r: q } = B; const m = B.mesh(); yield* road(B, m, N, null, { gaps: [[s, a, b]] }); yield* B.add(m); yield* leg(B, s * W, zc, -s * PI / 2, L); yield* kerb(B, 'plug', s, a, b);
      yield* B.part('close', false, function* wall() { const g = B.mesh(); across(K.on(g, 0, 0, -0.1, PI), B, q); yield* B.add(g); B.wall(rect(1, -W, W, 0.12, -0.12)); });
    },
    step(E, dt, me, C) {
      const { plug, close } = C.parts; if (!plug || !close) return; const inside = me.here && Math.abs(me.x) < W && me.z < -0.85; const stuck = plug.on && lost(S, me, dt); const seen = inside && (me.z < N + 3.4 || (back(me.yaw, 0) && (gentle() || close.on)));
      if (inside && !close.on && !gentle() && close.out > OUT && me.z < -1.1) C.turn('close', true); if (plug.on && (seen || stuck) && gone(plug, stuck)) C.turn('plug', false);
    } };
}

// ───────────────────────── ten steps in, and forty back ─────────────────────────
export function longer({ seed = 1, turn = 'right' } = {}) {
  const r = seeded(seed * 811 + 7); const s = way(turn); const ze = -6.4 - r() * 0.8; const zn = ze - SQ; const zc = (ze + zn) / 2; const D = 6 + r(); const L = 26 + r() * 2.5; const S = {}; const one = Math.floor(r() * 1e6); const kind = pick(r, ['narrow', 'old']); const w = 5.6 + r() * 0.8; const n = Math.floor((L - 1.5) / w); const from = (L - n * w) * 0.6;
  // The long side of it is one house, again and again.
  const row = Array.from({ length: n }, (_, i) => ({ kind, w, d: 7, f: { x: s * (W + from + (i + 0.5) * w), z: zn, ry: 0 }, seed: one }));
  return { name: 'longer', seed, turn, N: zn, out: { x: s * (W + L), z: zc, ry: -s * PI / 2 }, path: [[0, 0], [0, zc], [s * (W + L), zc]],
    foot: [[-W, W, zn, 0], box(-s * W, -s * (W + D), ze, zn), box(s * W, s * (W + L), ze, zn), box(-s * (W + D), -s * (W + D + 7.6), zc - 3.75, zc + 3.75), box(s * (W + from), s * (W + from + n * w), zn, zn - 7)],
    lots: [{ kind: 'old', w: 7.5, d: 7.6, f: { x: -s * (W + D), z: zc, ry: s * PI / 2, end: true }, seed: Math.floor(r() * 1e6) }, { kind: pick(r, ['old', 'narrow']), w: SQ, d: 6.2, f: alongZ(s * W, ze, zn, -s), seed: Math.floor(r() * 1e6), part: 'plug', loose: true }, { kind: 'narrow', w: SQ, d: -ze - 0.15, f: alongX(-W, W, ze, -1), seed: Math.floor(r() * 1e6), part: 'close', on: false, loose: true }, ...row],
    fronts: [alongZ(-W, 0, ze, 1, SMALL), alongZ(W, 0, ze, -1, SMALL), alongX(-s * (W + D), s * (W + from), zn, 1, SMALL), alongX(s * (W + from + n * w), s * (W + L), zn, 1, SMALL), alongX(-s * (W + D), -s * W, ze, -1, SMALL), alongX(s * W, s * (W + L), ze, -1, SMALL)], has: ['bike'],
    poles: [pole(s * (W - 0.27), zn + 0.5, -s, 0, { can: true }), pole(s * (W + L * 0.42), ze - 0.27, 0, -1, { horn: true }), pole(s * (W + L * 0.93), ze - 0.27, 0, -1)],
    * build(B) { const m = B.mesh(); yield* road(B, m, zn, null, { gaps: [[-1, ze, zn], [1, ze, zn]] }); yield* B.add(m); yield* kerb(B, 'plug', s, ze, zn); yield* leg(B, -s * W, zc, s * PI / 2, D); yield* leg(B, s * W, zc, -s * PI / 2, L); },
    step(E, dt, me, C) {
      const { plug, close } = C.parts; if (!plug || !close) return; const at = -s * me.x; const inside = me.here && at > 0.4 && me.z < ze; const stuck = plug.on && lost(S, me, dt);
      // She's gone in there, or she's seen from the corner that it doesn't go on.
      if (inside && at > 1.2) S.in = true; if (plug.on && ((S.in && inside) || stuck) && gone(plug, stuck)) C.turn('plug', false);
      if (!close.on && !gentle() && !plug.on && me.here && me.z < ze - 0.5 && close.out > OUT) C.turn('close', true);
    } };
}

// ───────────────────────── the far end of it ─────────────────────────
export function shorter({ seed = 1, turn = 'right' } = {}) {
  const r = seeded(seed * 557 + 23); const s = way(turn); const a = -15.6 - r() * 1.6; const b = a - SQ; const zc = (a + b) / 2; const Z = b - 14 - r() * 2; const L = 7.2; const S = {}; const some = () => Math.floor(r() * 1e6);
  return { name: 'shorter', seed, turn, N: b, out: { x: s * (W + L), z: zc, ry: -s * PI / 2 }, path: [[0, 0], [0, zc], [s * (W + L), zc]],
    foot: [[-W, W, Z, 0], box(s * W, s * (W + L), a, b), [-3.75, 3.75, Z - 7.6, Z]],
    lots: [{ kind: 'old', w: 7.5, d: 7.6, f: { x: 0, z: Z, ry: 0, end: true }, seed: some() }, { kind: pick(r, ['old', 'narrow']), w: SQ, d: 6.4, f: alongZ(s * W, a, b, -s), seed: some(), part: 'plug', loose: true }, { kind: 'old', w: SQ, d: 7.4, f: alongX(-W, W, b, 1), seed: some(), part: 'near', on: false, loose: true }, { kind: 'narrow', w: SQ, d: 6.6, f: alongX(-W, W, a, -1), seed: some(), part: 'behind', on: false, loose: true }],
    fronts: [alongZ(-s * W, 0, Z, s, SMALL), alongZ(s * W, 0, a, -s, SMALL), alongZ(s * W, b, Z, -s, SMALL), alongX(s * W, s * (W + L), b, 1, SMALL), alongX(s * W, s * (W + L), a, -1, SMALL)], has: ['vend', 'trash'],
    poles: [pole(s * (W - 0.27), -5.5, -s, 0, { can: true }), pole(-s * (W - 0.27), b + 0.5, s, 0, { horn: true }), pole(s * (W - 0.27), Z + 2.2, -s, 0)],
    * build(B) { const m = B.mesh(); yield* road(B, m, Z, null, { gaps: [[s, a, b]] }); yield* B.add(m); yield* kerb(B, 'plug', s, a, b); yield* leg(B, s * W, zc, -s * PI / 2, L); },
    step(E, dt, me, C) {
      const { plug, near, behind } = C.parts; if (!plug || !near) return; const mid = Math.abs(me.x) < W; const stuck = plug.on && lost(S, me, dt);
      // She only looked away for a moment.
      if (plug.on && me.here && mid && me.z < -2.5 && me.z > a + 2.5 && plug.out > OUT && near.out > OUT && near.seen0 > 1) { C.turn('near', true); C.turn('plug', false); return; }
      if (me.here && mid && near.out === 0 && me.z > a) near.seen0 = (near.seen0 || 0) + dt;
      // Or she's gone all the way to the end of it, and there's only a house there.
      const far = me.here && me.z < b - 4; if (plug.on && !near.on && (far || stuck) && gone(plug, stuck)) C.turn('plug', false); if (!near.on && !behind.on && !gentle() && me.here && me.z < b - 2 && !plug.on && behind.out > OUT) C.turn('behind', true);
    } };
}

// ───────────────────────── four corners ─────────────────────────
// It goes around one house that looks the same from all four sides, and so does everything on the outside. Where she came in there's a drinks machine.
// Everything that's different later is only a wall, no higher than the ones around the house, so she can't see it from the other side of that.
function* cornerstone(B, x, z, k, r) { // the house in the middle. k: how far it is from there to its walls
  const m = B.mesh(); const seed = r() * 1e6; for (let i = 0; i < 4; i++) {
    const F = K.on(m, x, 0, z, i * PI / 2).sub(0, 0, k); const q = seeded(seed); K.run(F.sub(0, 0, 0), 2 * k, 'block', q); const h = 1.46; const H = F.sub(0, 0, -(k - h)); H.box('plaster', 0, 2.75, -h / 2, 2 * h, 5.5, h, { sh: 0.85, faces: 's' }); H.box('gray', 0, 0.17, 0.004, 2 * h + 0.02, 0.34, 0.02, { sh: 0.6, faces: 's' }); K.pane(H, 0.1, 3.62, 1.5, 1.1, q, {}); K.pane(H, -0.55, 0.95, 0.9, 1.0, q, {}); K.cooler(H, 0.85, 2.72, 0.02, q, { up: 0.6 }); H.tube('gray', h - 0.1, 2.75, 0.05, 0.035, 5.5, { seg: 6, sh: 1 });
    // Its roof comes to a point.
    const o = h + 0.42; H.face('tiles', [[-o, 5.5, 0.42], [o, 5.5, 0.42], [0, 7.1, -h]], 1); H.quad('wood', [-o, 5.42, 0.42], [o, 5.42, 0.42], [h, 5.42, 0], [-h, 5.42, 0], { sh: 0.7 }); H.box('wood', 0, 5.45, 0.42, 2 * o, 0.12, 0.03, { sh: 1.1 }); H.tube('gray', 0, 5.44, 0.48, 0.05, 2 * o, { axis: 'x', seg: 6, sh: 0.9 }); for (const e of [-1, 1]) K.bush(F, e * (k - 0.5), 0.9, -0.55, 0.9, 1.1, q, { n: 4 });
  }
  yield* B.add(m, { max: 1.6 }); B.wall({ x, z, hw: k, hd: k, ry: 0 });
}
export function around({ seed = 1, turn = 'right' } = {}) {
  const r = seeded(seed * 947 + 3); const s = way(turn); const u = -s; const D = 9.2; const T = 5.2 + r() * 0.8; const za = -T - W; const zb = za - D; const L = 7.4; const k = D / 2 - W; const S = {}; const some = Math.floor(r() * 1e6); const kind = pick(r, ['old', 'store', 'narrow']); const O = D + SQ; const w = 5.2;
  // What's on the outside: from each corner to the next, the same wall, the same house, and the same wall. c: the middle of that side. dx, dz: which way the street is
  const side = (x, z, dx, dz, dir) => { const f = { x: x + dir * 0.4 * (dz ? 1 : 0), z: z + dir * 0.4 * (dx ? 1 : 0), ry: Math.atan2(dx, dz) }; return { kind, w, d: 6.4, f, seed: some }; };
  const N = zb - W; const lots = [side(u * D / 2, N, 0, 1, u), side(u * (D + W), (za + zb) / 2, -u, 0, 1), side(s * W, (za + zb) / 2, -s, 0, -1)];
  const ground = lots.map((l) => { const [c, n] = [Math.round(Math.cos(l.f.ry)), Math.round(Math.sin(l.f.ry))]; return c ? box(l.f.x - w / 2, l.f.x + w / 2, l.f.z, l.f.z - c * l.d) : box(l.f.x, l.f.x - n * l.d, l.f.z - w / 2, l.f.z + w / 2); });
  const rest = (l, lo, hi, make) => { const z = !!Math.round(Math.sin(l.f.ry)); const m = z ? l.f.z : l.f.x; return [make(lo, m - w / 2), make(m + w / 2, hi)].filter((f) => f.l > 0.05); }; const plain = { kinds: ['grove'] };
  // Only a wall, with leaves over it, and it's the same one each time.
  const same = (f) => ({ kind: 'grove', w: f.l, d: 2.4, f, seed: some + 1, build(F, l, d, q, X) { X.run(-l / 2, l / 2, 'block'); F.quad('sand', [-l / 2, 0.004, 0], [l / 2, 0.004, 0], [l / 2, 0.004, -d], [-l / 2, 0.004, -d], { sh: 0.45 }); if (l > 1.6) K.bush(F, 0, 0.8, -0.9, 1.5, 1.6, q, { n: 5 }); if (l > 3) K.leafy(F, l * 0.22, -1.3, 3.8, q, { k: 0.8 }); X.post(0, 1.2, 0.02); } });
  const corner = (x, z, ex, ez) => pole(x + ex * (W - 0.27), z + ez * (W - 1.5), -ex, 0, { lamp: true, can: true }); const E3 = [...rest(lots[0], ...box(-u * W, u * (D + W), 0, 0).slice(0, 2), (a, b) => alongX(a, b, N, 1)), ...rest(lots[1], N, za + W, (a, b) => alongZ(u * (D + W), a, b, -u)), ...rest(lots[2], N, za - W, (a, b) => alongZ(s * W, a, b, -s))];
  return { name: 'around', seed, turn, N, blank: 'block', out: { x: s * (W + L), z: za, ry: -s * PI / 2 }, path: [[0, 0], [0, za], [0, zb], [u * D, zb], [u * D, za], [0, za], [s * (W + L), za]],
    foot: [[-W, W, N, 0], box(u * W, u * (D - W), zb - W, zb + W), box(u * (D - W), u * (D + W), N, za + W), box(u * W, u * (D - W), za - W, za + W), box(s * W, s * (W + L), za - W, za + W), box(u * W, u * (D - W), za - W, zb + W), ...ground, ...E3.map((f) => { const [c, n] = [Math.round(Math.cos(f.ry)), Math.round(Math.sin(f.ry))]; return c ? box(f.x - f.l / 2, f.x + f.l / 2, f.z, f.z - c * 2.4) : box(f.x, f.x - n * 2.4, f.z - f.l / 2, f.z + f.l / 2); })], lots: [...lots, ...E3.map(same)],
    fronts: [alongZ(-W, 0, za + W, 1, plain), alongZ(W, 0, za + W, -1, plain), alongX(u * W, u * (D + W), za + W, -1, plain), alongX(s * W, s * (W + L), za - W, 1), alongX(s * W, s * (W + L), za + W, -1)],
    poles: [corner(0, za, s, 1), corner(0, zb, s, -1), corner(u * D, zb, u, -1), corner(u * D, za, u, 1)].map((p, i) => (i ? p : { ...p, z: za + W - 0.27, horn: true })), has: [],
    * build(B) {
      const { r: q } = B; const m = B.mesh(); const flat = (x0, x1, z0, z1) => { const b = box(x0, x1, z0, z1); m.quad('asphalt', [b[0], 0, b[3]], [b[1], 0, b[3]], [b[1], 0, b[2]], [b[0], 0, b[2]], { sh: 1.15 }); }; flat(-W, W, 0, N); flat(u * W, u * (D + W), zb - W, zb + W); flat(u * (D - W), u * (D + W), zb + W, za - W); flat(u * W, u * (D + W), za - W, za + W);
      // The gutter goes along the outside, and there's a line along the inside.
      const g = (x, z, ry, z0, z1, e, o) => { const n = B.mesh(); K.edge(n, W, e, z0, z1, o); return B.add(n, { x, z, ry }); }; const o = { lids: true, line: true }; yield; yield* g(0, 0, 0, 0, za + W, s, o); yield* g(0, 0, 0, za - W, N, s, o); yield* kerb(B, 'east', s, za + W, za - W); yield* g(0, 0, 0, 0, za + W, u, o); yield* g(0, 0, 0, za - W, zb + W, u, { lids: false, line: true });
      for (const [x, z, ry] of [[0, zb, u < 0 ? PI / 2 : -PI / 2], [u * D, zb, PI], [u * D, za, u < 0 ? -PI / 2 : PI / 2]]) { yield* g(x, z, ry, W - 0.44, -D - (x && z === za ? -W : W), u < 0 ? 1 : -1, o); yield* g(x, z, ry, -W, -D + W, u < 0 ? -1 : 1, { lids: false, line: true }); }
      K.lid(m, u * D / 2, zb + 0.4); yield* B.add(m); yield* leg(B, s * W, za, -s * PI / 2, L, {}); yield* cornerstone(B, u * D / 2, (za + zb) / 2, k, q);
      // A mirror at each corner, and in all of them it's the same street.
      for (const [x, z, ry] of [[s * (W - 0.42), N + 0.42, -s * 0.78], [u * (D + W - 0.42), N + 0.42, -u * 0.78], [u * (D + W - 0.42), za + W - 0.42, -u * 2.36]]) { const n = B.mesh(); const F = K.on(n, x, 0, z, ry); K.mirrorPole(F); K.roundMirror(F.sub(0, 2.5, 0)); yield* B.add(n); B.wall({ x, z, hw: 0.08, hd: 0.08, ry: 0 }); }
      const block = (F, n) => { K.run(F, SQ, 'block', q); if (B.look.posters) B.poster(F, n, 1.2, 0.012, { rz: 0.03 }); };
      yield* B.part('west', true, function* wall() { const n = B.mesh(); block(K.on(n, u * W, 0, za, -u * PI / 2), 0.6); yield* B.add(n); B.wall(rect(1, u * W, u * (W + 0.2), za - W, za + W)); }); yield* B.part('east', true, function* wall() { const n = B.mesh(); block(K.on(n, s * W, 0, za, -s * PI / 2), -0.7); yield* B.add(n); B.wall(rect(1, s * W, s * (W + 0.2), za - W, za + W)); });
      yield* B.part('south', false, function* wall() { const n = B.mesh(); block(K.on(n, 0, 0, za + W, PI), 0.5); yield* B.add(n); B.wall(rect(1, -W, W, za + W, za + W + 0.2)); });
      { const v = B.mesh(); const F = K.on(v, u * (W - 0.02), 0, za - W - 1.2, s * PI / 2); K.vending(F, F, q); yield* B.add(v); B.wall(rect(u, W - 0.78, W, za - W - 0.6, za - W - 1.75)); B.sound('vend', u * (W - 0.8), za - W - 1.2, { v: 0.4, reach: 11 }); }
    },
    lamps: [{ x: u * (W - 1.02), y: 1.35, z: za - W - 1.2, i: 1.7, k: 0.5 }], solids: [{ x0: u * D / 2 - 1.4, x1: u * D / 2 + 1.4, z0: (za + zb) / 2 - 1.4, z1: (za + zb) / 2 + 1.4, h: 5.5 }, ...[-1, 1].flatMap((e) => [{ x0: u * D / 2 - k + 0.05, x1: u * D / 2 + k - 0.05, ...((z) => ({ z0: z - 0.04, z1: z + 0.04 }))((za + zb) / 2 + e * (k - 0.06)), h: 1.6 }, { z0: (za + zb) / 2 - k + 0.05, z1: (za + zb) / 2 + k - 0.05, ...((x) => ({ x0: x - 0.04, x1: x + 0.04 }))(u * D / 2 + e * (k - 0.06)), h: 1.6 }])],
    step(E, dt, me, C) {
      const { west, east, south } = C.parts; if (!west || !east || !south) return; C.hi = west.on ? T + W + D + D + D * 0.6 : 1e9; const at = u * me.x;
      // She's on the other side of the house, and she can't see that corner from there. Or she's been standing around in it for half a minute.
      const past = me.here && at > W + 2.6 && me.z < za - W - 2.4; if (west.on && past) { C.turn('west', false); C.turn('east', false); if (!gentle()) C.turn('south', true); C.lo = T + W + D; } else if (west.on && lost(S, me, dt) && west.out > OUT && east.out > OUT) { C.turn('west', false); C.turn('east', false); C.lo = T + W + 4 * D - 0.5; }
    } };
}

// ───────────────────────── right in front of her ─────────────────────────
// All of the front doors on a wall that hasn't got anything else on it. One of them's open. There aren't any stairs up to them.
function doors(F, w, d, r, X) {
  const H = 7.3; const h = w / 2; F.box('plaster', 0, H / 2, -d / 2, w, H, d, { sh: 0.72, faces: 'nsew' }); F.box('gray', 0, 0.2, -d / 2 + 0.012, w + 0.02, 0.4, d, { sh: 0.55, faces: 'nsew' }); F.box('gray', 0, H + 0.06, -d / 2, w + 0.16, 0.14, d + 0.16, { sh: 0.9 }); for (const y of [2.45, 4.9]) F.box('dark', 0, y, 0.004, w, 0.016, 0.006, { sh: 1.8, faces: 's' }); X.solid(-h, h, -d, 0, H); X.wall(-h, h, -0.4, 0);
  const at = [[-0.38, 0], [-0.15, 1.32], [0.08, 3.05], [0.31, 0.62], [0.4, 4.45]]; at.forEach(([u, y], i) => { const a = u * w + (r() - 0.5) * 0.3; const Q = F.sub(a, y, 0); K.door(Q, 0, r, false, i === 2 ? 0.75 : 0); Q.pad('iron', 0.78, 1.15, 0.05, 0.26, 0.34, 0.1, { r: 0.012, sh: 2.2 }); Q.box('black', 0.78, 1.22, 0.102, 0.2, 0.02, 0.004, { faces: 's' }); if (y < 0.1) X.wall(a - 0.8, a + 0.8, 0, 0.72); for (let j = 0; j < 3; j++) { const x = -0.7 + r() * 1.4; F.quad('gray', [a + x, y - 0.5 - r(), 0.007], [a + x + 0.05, y - 0.6 - r(), 0.007], [a + x + 0.06, y - 0.02, 0.007], [a + x - 0.02, y - 0.02, 0.007], { sh: 0.55 }); } });
  F.tube('gray', h - 0.3, H / 2, 0.06, 0.045, H, { seg: 7, sh: 1 }); for (const y of [1, 3, 5, 6.8]) F.box('gray', h - 0.3, y, 0.03, 0.14, 0.03, 0.07, { sh: 0.8 }); X.post(-0.27 * w, 1.25, 0.012);
}
// Stairs that go up between two walls, and there's a wall at the end of them, too. They've got a rail, and there's a light on at the top.
const STEPS = 12; const RISE = 0.18; const RUN = 0.29; const TOP = STEPS * RISE; const SLOT = 1.05; // SLOT: half as wide as they are
function stairway(F, w, d, r, X) {
  const h = w / 2; const H = 7.4; const back2 = -0.3 - STEPS * RUN - 1.15; for (const e of [-1, 1]) { const x = e * (SLOT + (h - SLOT) / 2); F.box('plaster', x, H / 2, -d / 2, h - SLOT, H, d, { sh: 0.75, faces: 'nsew' }); F.box('gray', x, 0.2, -d / 2 + 0.012, h - SLOT + 0.012, 0.4, d, { sh: 0.55, faces: 'sew' }); X.wall(e > 0 ? SLOT : -h, e > 0 ? h : -SLOT, -d, 0); X.solid(e > 0 ? SLOT : -h, e > 0 ? h : -SLOT, -d, 0, H); }
  F.box('plaster', 0, H / 2, (back2 - d) / 2, 2 * SLOT, H, d + back2, { sh: 0.66, faces: 's' }); X.wall(-SLOT, SLOT, -d, back2); X.solid(-SLOT, SLOT, -d, back2, H); F.box('gray', 0, H + 0.06, -d / 2, w + 0.16, 0.14, d + 0.16, { sh: 0.9 });
  F.quad('plaster', [-SLOT, 0.004, 0], [SLOT, 0.004, 0], [SLOT, 0.004, -0.3], [-SLOT, 0.004, -0.3], { sh: 0.8 }); for (let i = 0; i < STEPS; i++) { const c = -0.3 - i * RUN; F.quad('plaster', [-SLOT, i * RISE, c], [SLOT, i * RISE, c], [SLOT, (i + 1) * RISE, c], [-SLOT, (i + 1) * RISE, c], { sh: 0.62 }); F.quad('plaster', [-SLOT, (i + 1) * RISE, c], [SLOT, (i + 1) * RISE, c], [SLOT, (i + 1) * RISE, c - RUN], [-SLOT, (i + 1) * RISE, c - RUN], { sh: 0.95 }); F.quad('dark', [-SLOT + 0.06, (i + 1) * RISE + 0.003, c - 0.02], [SLOT - 0.06, (i + 1) * RISE + 0.003, c - 0.02], [SLOT - 0.06, (i + 1) * RISE + 0.003, c - 0.055], [-SLOT + 0.06, (i + 1) * RISE + 0.003, c - 0.055], { sh: 2 }); }
  F.quad('plaster', [-SLOT, TOP, -0.3 - STEPS * RUN], [SLOT, TOP, -0.3 - STEPS * RUN], [SLOT, TOP, back2], [-SLOT, TOP, back2], { sh: 0.95 }); const at = (t) => [-SLOT + 0.09, t * TOP + 0.85, -0.3 - t * STEPS * RUN]; F.cord('gray', [[-SLOT + 0.09, 0.62, -0.02], at(0), at(0.25), at(0.5), at(0.75), at(1), [-SLOT + 0.09, TOP + 0.86, back2 + 0.1]], 0.022, { sh: 1.9, n: 7 }); for (const t of [0.05, 0.35, 0.65, 0.95]) { const p = at(t); F.box('gray', -SLOT + 0.045, p[1] - 0.03, p[2], 0.09, 0.02, 0.02, { sh: 1.7 }); }
  // The light. It's in a cage on the wall.
  F.box('gray', 0, TOP + 2.42, back2 + 0.03, 0.24, 0.16, 0.06, { sh: 1.1 }); F.pad('glow', 0, TOP + 2.36, back2 + 0.12, 0.13, 0.17, 0.13, { r: 0.06 }); for (const e of [-0.09, 0, 0.09]) F.box('dark', e, TOP + 2.36, back2 + 0.2, 0.01, 0.24, 0.01, { sh: 4 }); X.post(-SLOT - 0.7, 1.25, 0.012); X.post(SLOT + 0.75, 1.25, 0.012);
}
export const FACES = ['house', 'stairs', 'doors', 'poles', 'row'];
export function face({ seed = 1, turn = 'left', what = 'poles', has = null } = {}) {
  const r = seeded(seed * 631 + 29); const s = way(turn); const some = () => Math.floor(r() * 1e6); const len = what === 'house' ? 20 + r() * 2 : what === 'row' ? 24.6 : what === 'poles' ? 21 + r() * 2 : 17 + r() * 3; const P = street({ seed, len, turn, has: has || (what === 'poles' || what === 'row' ? [] : ['pots']), mirror: false, horn: true, mid: what === 'row' || what === 'poles' }); const { N } = P; const Q = { ...P, name: 'face', what };
  if (what === 'doors') { const l = 12.4; const z = -2.2 - r() * 1.2; const e = -s; const side = (a, b) => alongZ(e * W, a, b, -e); return { ...Q, foot: [...P.foot, box(e * W, e * (W + 7), z, z - l)], lots: [{ kind: 'store', w: l, d: 7, h: 7.3, build: doors, f: side(z, z - l), seed: some() }], fronts: [...P.fronts.filter((f) => f.x * e <= 0), side(0, z), side(z - l, N)] }; }
  if (what === 'stairs') { const w = SQ + 3.4; const d = 6.4; const top = -0.3 - STEPS * RUN; return { ...Q, foot: [...P.foot, [-SLOT, SLOT, N - d, N], box(-w / 2, w / 2, N, N - d)], lots: [{ kind: 'store', w, d, h: 7.4, build: stairway, f: { x: 0, z: N, ry: 0, end: true }, seed: some() }], fronts: P.fronts.filter((f) => !f.end), lamps: [{ x: 0, y: TOP + 2.3, z: N + top - 0.9, i: 1.7, k: 0.16 }],
    ground: (x, z) => { const c = z - N; return c > -0.3 || Math.abs(x) > SLOT + 0.3 ? 0 : TOP * Math.min(1, (-0.3 - c) / (STEPS * RUN)); } }; }
  if (what === 'poles') { const n = 6; const l = []; let e = r() < 0.5 ? -1 : 1; for (let i = 0; i < n; i++) { const z = -1.9 - i * (len - 5.2) / n - r() * 1.2; l.push(pole(i === 0 ? 0.1 * e : e * (0.15 + r() * 0.75), z, r() < 0.5 ? 1 : -1, 0, { lamp: i === 2, can: r() < 0.4 })); e = -e; } const path = [[0, 0], ...l.map((p) => [p.x > 0 ? p.x - 0.95 : p.x + 0.95, p.z]), [0, N + W], [s * W, N + W]]; return { ...Q, path, poles: [...l, ...P.poles.slice(-1)] }; }
  if (what === 'row') { const w = 6.15; const one = some(); const l = []; for (const e of [-1, 1]) for (let i = 0; i < (turn && e === s ? 3 : 4); i++) l.push({ kind: 'narrow', w, d: 7.2, f: alongZ(e * W, -i * w, -(i + 1) * w, -e), seed: one }); return { ...Q, foot: [...P.foot, ...[-1, 1].map((e) => box(e * W, e * (W + 7.2), 0, -w * l.filter((q) => q.f.x * e > 0).length))], lots: l, fronts: P.fronts.flatMap((f) => { if (f.end) return [f]; const z0 = -w * l.filter((q) => q.f.x * f.x > 0).length; const z1 = turn && f.x * s > 0 ? N + SQ : N; return z0 - z1 > 0.05 ? [alongZ(f.x, z0, z1, -Math.sign(f.x))] : []; }) }; }
  // A house. There's just enough room to get past it, on one side.
  const g = r() < 0.5 ? -1 : 1; const gap = 1.08; const z = -7.2 - r() * 1.5; const d = 4.9; const w = SQ - gap - 0.12; const mid = -g * (W - 0.12 - w / 2); const x = g * (W - gap / 2); const tame = { kinds: ['walled', 'grove'] };
  return { ...Q, what: 'house', foot: P.foot, path: [[0, 0], [0, z + 2.4], [x, z + 0.7], [x, z - d - 0.8], [0, z - d - 2.6], [0, N + W], [s * W, N + W]], fronts: [...P.fronts.filter((f) => f.x * g > 0 || f.end), alongZ(-g * W, 0, z - d - 2, g, tame), alongZ(-g * W, z - d - 2, -g === s ? N + SQ : N, g)], poles: [...P.poles, pole(-g * (W - 0.27), -1.2, g, 0, {}), pole(-g * (W - 0.27), z - d - 3.4, g, 0, { can: true })], solids: [{ x0: mid - w / 2, x1: mid + w / 2, z0: z - d, z1: z, h: 5.3 }], lamps: [{ x: mid + 0.68, y: 1.95, z: z + 0.35, i: 1.3, k: 0.4 }], walls: [rect(1, mid - w / 2, mid + w / 2, z - d, z), rect(1, mid - w / 2, mid + w / 2, z, z + 0.7)],
    * build(B) { yield* P.build(B); const m = B.mesh(); const F = K.on(m, mid, 0, z, 0); K.house(F, w, d, B.r, { kind: 'new', sides: false }); const R = F.sub(0, 0, -d, PI); K.pane(R, -0.7, 0.95, 1.3, 1.0, B.r, { shut: true }); K.pane(R, 0.5, 3.75, 1.6, 1.05, B.r, {}); K.cooler(R, 0.9, 0.02, 0.03, B.r, { up: 2.6 }); const E = F.sub(g * w / 2, 0, -d / 2, g * PI / 2); small(E, -0.9, 1.35, 0.7, 0.55, 0.006); small(E, 0.8, 3.7, 1.1, 0.9, 0.006); E.tube('gray', 1.9, 2.6, 0.045, 0.034, 5.2, { seg: 6, sh: 0.9, cap: false }); yield* B.add(m); } };
}

// ───────────────────────── the same street, nearly ─────────────────────────
// The same thing once more, with something about it changed. f gets each triangle of it (three corners of nine numbers, gl.js), and says what's there in its place.
function remake(m, f) { const out = mesh(); const two = new Map(); for (const [l, a, b] of m.two || []) { if (!two.has(l)) two.set(l, []); two.get(l).push([a, b]); } for (const [mat, l] of m.parts) { const o = out.list(mat); const t = two.get(l) || []; let k = 0; for (let i = 0; i < l.length; i += 27) { while (k < t.length && i >= t[k][1]) k += 1; const n = o.length; for (const q of f(l.slice(i, i + 27))) for (const v of q) o.push(v); if (k < t.length && i >= t[k][0] && o.length > n) out.two.push([o, n, o.length]); } } return out; }
// Its door's on the other side, and so is everything else.
const mirrored = Object.assign((m, F) => { const [ux, uz] = [Math.cos(F.ry), -Math.sin(F.ry)]; return remake(m, (q) => { for (let i = 0; i < 27; i += 9) { const a = 2 * ((q[i] - F.x) * ux + (q[i + 2] - F.z) * uz); const n = 2 * (q[i + 3] * ux + q[i + 5] * uz); q[i] -= a * ux; q[i + 2] -= a * uz; q[i + 3] -= n * ux; q[i + 5] -= n * uz; } return [[...q.slice(0, 9), ...q.slice(18, 27), ...q.slice(9, 18)]]; }); }, { mirrored: true });
// It's got one more floor.
const UP = 2.8; const higher = Object.assign((m) => remake(m, (q) => { const y = [q[1], q[10], q[19]]; const [lo, hi] = [Math.min(...y), Math.max(...y)]; if (hi < 2.6) return [q]; const up = q.slice(); if (lo >= 5.05) { for (let i = 1; i < 27; i += 9) up[i] += UP; return [up]; } if (lo >= 2.6) { for (let i = 1; i < 27; i += 9) up[i] += UP; return [q, up]; } if (hi < 5.05) return [q]; for (let i = 0; i < 27; i += 9) if (q[i + 1] > 5) { up[i + 1] += UP; up[i + 7] *= up[i + 1] / q[i + 1]; } return [up]; }), { up: UP });
// One of its windows is only wall now. It's one on the front, and upstairs if there is one.
const blind = (m, F, X) => { const w = X.wins.filter((q) => Math.abs(q[1] - F.ry) < 0.1).sort((a, b) => (b[0][1] > 2 ? 9 : 0) + b[2] * b[3] - (a[0][1] > 2 ? 9 : 0) - a[2] * a[3])[0]; if (!w) return m; const [p, ry, l, h] = w; const [c, n] = [Math.cos(ry), Math.sin(ry)]; const off = (q, i) => { const [x, y, z] = [q[i] - p[0], q[i + 1] - p[1], q[i + 2] - p[2]]; const a = x * c - z * n; const d = x * n + z * c; return a > -l / 2 - 0.2 && a < l / 2 + 0.72 && y > -0.14 && y < h + 0.12 && d > -0.045 && d < 0.22; }; return remake(m, (q) => (off(q, 0) && off(q, 9) && off(q, 18) ? [] : [q])); };
const MORPHS = { mirrored, higher, window: blind }; const HOUSES = ['walled', 'narrow', 'old', 'garage'];
export const GLANCES = ['pole', 'window', 'mirrored', 'higher', 'mirror'];
// P: a street, from street(). near: it's a house that she's walking toward, and not one along the way.
export function glance(P, what = 'pole', { near = false } = {}) {
  const r = seeded(P.seed * 389 + 71); const s = P.turn === 'right' ? 1 : -1; const { N } = P; const S = {}; const morph = MORPHS[what]; const e = r() < 0.5 ? -1 : 1; const at = { x: e * (W - 0.27), z: N * (0.6 + r() * 0.08) };
  return { ...P, glance: what, has: morph ? P.has : [],
    recast(C) { if (!morph) return; const ok = (l) => HOUSES.includes(l.kind) && !l.part; const l = C.lots.filter((q) => ok(q) && !!q.f.end === near); const all = l.length ? l : C.lots.filter(ok); if (!all.length) return; const mid = (q) => { const F = K.on(null, q.f.x, 0, q.f.z, q.f.ry); return F.P(q.a, 0, 0)[2]; }; const q = all.sort((a, b) => Math.abs(mid(a) - N * 0.62) - Math.abs(mid(b) - N * 0.62))[0]; C.lots.splice(C.lots.indexOf(q), 1, { ...q, part: 'was', slot: 'one' }, { ...q, part: 'now', slot: 'one', on: false, morph, h: what === 'higher' ? 8 : undefined }); },
    * build(B) {
      yield* P.build(B); if (what === 'pole') yield* B.part('now', false, function* one() { const m = B.mesh(); K.pole(K.on(m, at.x, 0, at.z, -e * PI / 2), B.r, { lamp: false, can: r() < 0.5 }); yield* B.add(m); B.wall({ x: at.x, z: at.z, hw: 0.17, hd: 0.17, ry: 0 }); });
      if (what === 'mirror') { const p = { x: -s * (W - 0.42), z: N + 0.45 }; const m = B.mesh(); K.mirrorPole(K.on(m, p.x, 0, p.z, 0)); yield* B.add(m); B.wall({ ...p, hw: 0.08, hd: 0.08, ry: 0 }); for (const [n, on, ry] of [['was', true, s * 0.78], ['now', false, s * 0.78 + PI]]) yield* B.part(n, on, function* one() { const g = B.mesh(); K.roundMirror(K.on(g, 0, 0, 0, 0)); yield* B.add(g, { x: p.x, y: 2.5, z: p.z, ry }); }, { slot: 'one' }); }
    },
    step(E, dt, me, C) { const { was, now } = C.parts || {}; if (S.done || !now || !me.here) return; const old = was || now; if (now.view > 0.7 && now.out > OUT && old.out > OUT && Math.hypot(me.x - (now.box[0] + now.box[1]) / 2, me.z - (now.box[4] + now.box[5]) / 2) > 2) { S.done = true; if (was) C.turn('was', false); C.turn('now', true); } } };
}

// ───────────────────────── a street that won't stay the same ─────────────────────────
export function restless({ seed = 1, turn = 'left', len = 24, many = 3 } = {}) {
  const P = street({ seed, len, turn, has: [], horn: true, mirror: false, mid: true, ...SMALL }); const S = {}; const fits = (k, l) => { const q = LOTS[k]; return q.k > 0 && !q.one && k !== 'flats' && k !== 'walled' && k !== 'grove' && k !== 'yard' && l.w >= q.w[0] - 0.05 && l.w <= q.w[1] + 0.9 && l.d >= q.d[0] - 0.05; };
  return { ...P, name: 'restless',
    recast(C) { const r = seeded(seed * 71 + 3); C.lots = C.lots.flatMap((l, i) => { if (l.kind === 'blank' || l.kind === 'shrine') return [l]; const kinds = Object.keys(LOTS).filter((k) => k !== l.kind && fits(k, l)); kinds.sort(() => r() - 0.5); const more = kinds.slice(0, many - 1); while (more.length < many - 1) more.push(LOTS[l.kind].d[0] <= l.d && l.kind !== 'yard' && l.kind !== 'grove' ? l.kind : 'grove'); return [{ ...l, part: `${i}a`, slot: `${i}` }, ...more.map((kind, n) => ({ ...l, kind, d: Math.min(l.d, LOTS[kind].d[1]), part: `${i}${'bcd'[n]}`, slot: `${i}`, on: false, seed: Math.floor(r() * 1e6) }))]; }); },
    step(E, dt, me, C) {
      if (!C.parts) return; if (!S.slots) { S.slots = new Map(); for (const p of Object.values(C.parts)) { if (!S.slots.has(p.slot)) S.slots.set(p.slot, []); S.slots.get(p.slot).push(p.name); } }
      // A lot's a different one as soon as it's been looked at and she's looked away again. Only a step or two from it, it stays the way it is.
      if (!me.here) return; for (const l of S.slots.values()) { const p = l.map((n) => C.parts[n]); const i = p.findIndex((q) => q.on); if (i < 0 || p[i].seen < 0.35 || p.some((q) => q.out < OUT)) continue; const b = p[i].box; if (me.x > b[0] - 0.7 && me.x < b[1] + 0.7 && me.z > b[4] - 0.7 && me.z < b[5] + 0.7) continue; C.turn(l[i], false); C.turn(l[(i + 1) % l.length], true); }
    } };
}
