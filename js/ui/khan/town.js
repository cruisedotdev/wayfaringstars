// The streets at night, for the walk to the konbini and back (docs/khan/HORROR12.md). It's one long piece for maze.js: a chain of places in the same
// world, one after the other, so nothing's ever drawn through a hole, and nothing has to turn up while she's looking.
//
//   town(G, { list, rand, look, on }, E)     list: what's in it, in order, each one made by a planner (street() here, the others in ends.js and spots*.js)
//
// First everything's only planned: where each place goes, and which ground is whose. A house gets its lot only if nobody else has got that ground, so
// nothing can be inside of anything else. Then it's built, a little in each frame, whatever's nearest first, and what's a long way off is thrown away.
// How far away it is decides that, and not how many places: the streets turn back on themselves. It's built before it's NEAR, and it's put there all at once at
// SEEN, where it's too dark for her to see it. Until then there's something rough in its place (far.js), and so is the rest of the town.
// The light's painted on when it's built, with the shadows (paint). Only what moves is a real light: the van, and a window when it comes on.
//
// ── what a place is ──
// It starts at 0, 0 and goes toward -z, W to each side. All of it's in its own meters, and town() knows where that is.
//   { name, seed,
//     in, out      { x, z, ry }: its two ends. `in` is { 0, 0, PI } if it isn't said. ry: the way out of it is toward (-sin ry, -cos ry)
//     path         [[x, z], ...] from the one to the other, down the middle
//     foot         [[x0, x1, z0, z1], ...] all of the ground that it needs, the street too
//     fronts       [{ x, z, ry, l, kinds }] where there can be houses along it: the middle of that edge, which way the street is from there (ry, as in on()), and how long it is
//     poles        [{ x, z, ry, lamp, can, horn, at }]      lamps [{ x, y, z, i, k }] that are always on      solids [{ x0, x1, z0, z1, h }] what throws a shadow
//     walls        what she can't walk through, { x, z, hw, hd, ry }. A place can change its own: B.wall(w) → { on }
//     has          what's standing around in it: 'vend' 'bike' 'trash' 'pots' 'truck' 'cones'
//     ground(x, z) how high it is there, if it isn't flat
//     *build(B)    makes it. See B below
//     step(E, dt, me)   every frame, when she's in it or in the one next to it. me: { x, z, yaw, here, s, t }: s is how many meters along it she is, and t how long she's been in it
//     enter(E, me) · leave(E)
//     lots         houses that have their own spot already, and not wherever there's room: [{ kind, w, d, f, a, seed, part, on, slot, loose, build, morph }]. f can be turned any way it likes
//     recast(C)    once everybody knows which ground is theirs, and before anything's built: it can still change C.lots
//     way          the way that it bends (curve.js). All of it's made as if it was straight then, and only path, foot, out, step() and ground() are where they really are, and so are the poles, with what they'd be on a straight one in `at`. A front can have its own way
//     far(m, to)   what's so high that it can be seen from other streets, roughly, for far.js. to(x, z): where that is in the world
//     }
//
//   What can be different the next time that she looks is in a part of its own (astray.js): B.part(name, on, make), or part on a lot. C.parts[name] is
//   { on, box, out, seen, view }: out is for how long none of it's been in the picture, whether it's there or not. seen is for how long it has been, since it's there, and
//   view is for how long that spot has. C.turn(name, on) puts it there, or takes it away. slot: only one of the lots with the same one is there at a time. loose: nobody else is in its shadow, and it can stand on the road.
//   C.lo and C.hi: between how many meters of this place she can be, where the way crosses itself.
//
//   B: { G, r, look, mesh(), on(m, x, y, z, ry), *add(m, { x, z, ry, y, max, plain }) → item, wall(w), light(l), sound(name, x, z, { v, reach, muffle, rate }) → { on, v }, world(x, z), poster(F, a, y, c, o), take(w, test) → { F, a0, a1, kind } }
//     add: paints it and puts it there. A thing that moves gets a mesh of its own, around its own 0, and x, z, ry says where it's when it's painted. item.set(x, y, z, ry, rx, rz) moves it
//     light: { x, y, z, i, k, far, on, c }: a real one. on: how much of it gets onto what's painted. i can change
import { mat4, LUX } from './gl.js';
import { level } from './light.js';
import { seeded } from './places.js';
import { textures } from './places.js';
import { make as careful } from './stands.js';
import * as K from './street.js';
import { piece, coneOf, horn } from './curb.js';
import { LOTS, blank, poster } from './lots.js';
import { skyline, rough as plain } from './far.js';
import { curved, pieces, around as ring } from './curve.js';
import { join, back, against } from './maze.js';
import { snd } from './snd.js';
import { clamp, ease, bearing, dist, panOf } from './view.js';

export const W = K.W; export const SQ = 2 * W; export const FAR = 46; const SEEN = FAR + 3; const NEAR = 84; const LOST = 112; const AHEAD = 6; const PI = Math.PI;
const HUM = new Set(['vend', 'ballast', 'idle', 'hum', 'radio']); const NIGHT = { amb: 0.03, fogK: 0.012, fogC: 0, fogS: 0.012, snow: 0 }; export const BASE = 0.135; // how light the sky is behind what's far away
// A street lamp. With the new light it only shines down, and there's a pool of light under it, and next to nothing in between.
const lampNow = () => (level() ? { i: 2.6, k: 0.075, dir: [0, -1, 0, 0.45], soft: 0.42, haze: 0.24, tight: 0.41, air: 26, glow: 0.35 } : { i: 2.2, k: 0.058 }); const AMB = { old: 0.03, new: 0.05 };
// Four or more of the same lamp in a row, like the ones over the front of the konbini, are one long one with the new light, or there'd be no room for anybody else's shadows. What they give falls off faster there, so there's more of it.
const inRow = (l) => { if (!level()) return l; l = l.map((q) => ({ ...q, i: q.i * 1.6 })); if (l.length < 4) return l; const a = l[0]; const row = l.filter((q) => q.x === a.x && q.y === a.y && q.i === a.i && q.k === a.k); if (row.length < 4) return l; const z = row.map((q) => q.z); const [z0, z1] = [Math.min(...z), Math.max(...z)]; return [{ ...a, z: (z0 + z1) / 2, i: a.i * row.length * 0.62, long: z1 - z0 + 0.8, axis: [0, 0, 1], air: 1.4, glow: 0.15 }, ...l.filter((q) => !row.includes(q))]; };
// A lamp somewhere else: to(x, z) → { x, z }, and which way it's lying.
const put2 = (l, to) => { const p = to(l.x, l.z); if (!l.axis) return { ...l, x: p.x, z: p.z }; const q = to(l.x + l.axis[0], l.z + l.axis[2]); return { ...l, x: p.x, z: p.z, axis: [q.x - p.x, 0, q.z - p.z] }; };
export { K, seeded, poster };

// ───────────────────────── the light ─────────────────────────
const lit = (name) => { const t = textures(`${name}~`); if (!t.lit) Object.assign(t, textures(name), { mode: 1, gain: 1, bump: 0, lit: true }); return `${name}~`; };
export function mesh() {
  K.keep(mesh, 'stock', () => 1); const m = careful(); m.scale = K.raw().scale; let deep = 0; const tri = Object.getPrototypeOf(m).tri;
  for (const k of ['quad', 'box', 'tube', 'pad', 'loft']) { const f = m[k]; m[k] = (...a) => { deep += 1; try { return f(...a); } finally { deep -= 1; } }; }
  m.tri = function one(mat, ...a) { const l = m.list(mat); const n = l.length; tri.call(m, mat, ...a); if (!deep) m.two.push([l, n, l.length]); }; return m;
}
// The same as hidden(), for one that's turned: { x, z, hw, hd, ry, h }.
function between(s, px, py, pz, dx, dy, dz) {
  if (s.c == null) { s.c = Math.cos(s.ry || 0); s.n = Math.sin(s.ry || 0); s.far = s.hw * s.hw + s.hd * s.hd; } const x = px - s.x; const z = pz - s.z;
  { const l = dx * dx + dz * dz; const k = l > 1e-9 ? Math.max(0, Math.min(1, -(x * dx + z * dz) / l)) : 0; const [a, b] = [x + dx * k, z + dz * k]; if (a * a + b * b > s.far) return false; } // nowhere near it
  let t0 = 0.002; let t1 = 0.998; let o = x * s.c - z * s.n; let d = dx * s.c - dz * s.n; if (Math.abs(d) < 1e-6) { if (o < -s.hw || o > s.hw) return false; } else { const u = (-s.hw - o) / d; const v = (s.hw - o) / d; t0 = Math.max(t0, u < v ? u : v); t1 = Math.min(t1, u < v ? v : u); if (t0 >= t1) return false; }
  o = x * s.n + z * s.c; d = dx * s.n + dz * s.c; if (Math.abs(d) < 1e-6) { if (o < -s.hd || o > s.hd) return false; } else { const u = (-s.hd - o) / d; const v = (s.hd - o) / d; t0 = Math.max(t0, u < v ? u : v); t1 = Math.min(t1, u < v ? v : u); if (t0 >= t1) return false; }
  const y0 = s.y0 || -9; if (Math.abs(dy) < 1e-6) return py >= y0 && py <= s.h; const u = (y0 - py) / dy; const v = (s.h - py) / dy; return Math.max(t0, u < v ? u : v) < Math.min(t1, u < v ? v : u);
}
// Is there something between the two?
function hidden(S, px, py, pz, lx, ly, lz) {
  const [dx, dy, dz] = [lx - px, ly - py, lz - pz];
  for (const s of S) {
    if (s.hw != null) { if (between(s, px, py, pz, dx, dy, dz)) return true; continue; } let t0 = 0.002; let t1 = 0.998;
    if (Math.abs(dx) < 1e-6) { if (px < s.x0 || px > s.x1) continue; } else { let a = (s.x0 - px) / dx; let b = (s.x1 - px) / dx; if (a > b) { const c = a; a = b; b = c; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 >= t1) continue; }
    if (Math.abs(dz) < 1e-6) { if (pz < s.z0 || pz > s.z1) continue; } else { let a = (s.z0 - pz) / dz; let b = (s.z1 - pz) / dz; if (a > b) { const c = a; a = b; b = c; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 >= t1) continue; }
    { const y0 = s.y0 || -9; if (Math.abs(dy) < 1e-6) { if (py < y0 || py > s.h) continue; } else { let a = (y0 - py) / dy; let b = (s.h - py) / dy; if (a > b) { const c = a; a = b; b = c; } if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 >= t1) continue; } }
    return true;
  }
  return false;
}
// Cuts whatever's big into smaller pieces, and works out how much light gets to each corner of them. T: where the mesh is.
// deep: it's for the new light. That throws the shadows of the nearest lamps itself, so these ones are only rough, and they're for what's further off (they aren't cut small at the edge, and that's most of the corners). It has to know how
// light it is with them and without them, and that's what lux is for. A shadow of something that light.js doesn't make one for (of) has to be as good as it ever was, and it's in both of them. The sums are the same as in light.js (one).
// odd: not all of the lamps are on it, so it only has what's painted.
// Is it only a strip, like the edge of a roof? far: its longest side, squared.
const thin = (v, far) => { const [a, b, c, d, e, f] = [v[9] - v[0], v[10] - v[1], v[11] - v[2], v[18] - v[0], v[19] - v[1], v[20] - v[2]]; return ((b * f - c * e) ** 2 + (c * d - a * f) ** 2 + (a * e - b * d) ** 2) / far < 0.01; };
const V = 9; // how many numbers there are to a corner
// Most corners belong to more than one triangle, so what's been worked out for one is kept for a while. It's only used again if it's exactly the same corner, on the same mesh.
const KEPT = 8192; const kKey = new Float64Array(KEPT * 6); const kVal = new Float64Array(KEPT * 3); const kOf = new Int32Array(KEPT); let paints = 0;
function* paint(m, L, S, { T = null, max = 1, plain = false, deep = false, odd = false, amb = deep ? AMB.new : AMB.old } = {}) {
  const two = new Map(); for (const [l, a, b] of m.two || []) { if (!two.has(l)) two.set(l, []); two.get(l).push([a, b]); }
  const [c, s, tx, ty, tz] = T ? [Math.cos(T.ry || 0), Math.sin(T.ry || 0), T.x || 0, T.y || 0, T.z || 0] : [1, 0, 0, 0, 0]; let work = 0; let dark = 0; let open = 0;
  // Only what could be between this and a lamp.
  let [x0, x1, y0, z0, z1] = [1e9, -1e9, 1e9, 1e9, -1e9]; for (const l of m.parts.values()) for (let i = 0; i < l.length; i += V) { const x = c * l[i] + s * l[i + 2] + tx; const y = l[i + 1] + ty; const z = -s * l[i] + c * l[i + 2] + tz; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  L = plain ? [] : L.filter((l) => Math.hypot(Math.max(x0 - l.x, 0, l.x - x1), Math.max(z0 - l.z, 0, l.z - z1)) < 30); const way = L.map((l) => { const [a, b, d, e] = [Math.min(x0, l.x), Math.max(x1, l.x), Math.min(z0, l.z), Math.max(z1, l.z)]; const low = Math.min(y0, l.y); return S.filter((q) => { if (q.h < low) return false; if (q.hw == null) return q.x0 < b && q.x1 > a && q.z0 < e && q.z1 > d; const r = Math.hypot(q.hw, q.hd); return q.x - r < b && q.x + r > a && q.z - r < e && q.z + r > d; }); }); const soft = way.map((l) => (deep && !odd ? l.filter((q) => q.of == null) : [])); const hard = way.map((l) => (deep && !odd ? l.filter((q) => q.of != null) : l));
  const under = L.map((l) => { const h = l.y - (l.floor ?? 0); return h > 0.3 && h < 9 ? 0.3 / (1 + l.k * h * h * 0.25) : 0; });
  const me = (paints = (paints + 1) % 1e9) * 2 + 2;
  const at = (v, i, both) => {
    let q = 0; for (let j = 0; j < 6; j++) q = Math.imul(q ^ (v[i + j] * 65536 | 0), 0x5bd1e995) ^ (q >>> 13); q = (q ^ (q >>> 15)) & (KEPT - 1); const id = me + (both ? 1 : 0); const k = q * 6;
    if (kOf[q] === id && kKey[k] === v[i] && kKey[k + 1] === v[i + 1] && kKey[k + 2] === v[i + 2] && kKey[k + 3] === v[i + 3] && kKey[k + 4] === v[i + 4] && kKey[k + 5] === v[i + 5]) { dark = kVal[q * 3 + 1]; open = kVal[q * 3 + 2]; return kVal[q * 3]; }
    const g = light(v, i, both); kOf[q] = id; for (let j = 0; j < 6; j++) kKey[k + j] = v[i + j]; kVal[q * 3] = g; kVal[q * 3 + 1] = dark; kVal[q * 3 + 2] = open; return g;
  };
  const light = (v, i, both) => {
    const x = c * v[i] + s * v[i + 2] + tx; const y = v[i + 1] + ty; const z = -s * v[i] + c * v[i + 2] + tz; let [a, b, e] = [c * v[i + 3] + s * v[i + 5], v[i + 4], -s * v[i + 3] + c * v[i + 5]]; const q = 1 / (Math.sqrt(a * a + b * b + e * e) || 1); a *= q; b *= q; e *= q;
    let sum = amb * (deep ? 0.8 + (b > 0 ? b : 0.4 * b) : 0.7 + 0.3 * b); dark = 0; // what's lying flat gets some of it from the sky, so there's always a bit of the road to see
    if (deep) {
      open = sum; for (let j = 0; j < L.length; j++) {
        const l = L[j]; let [dx, dy, dz] = [l.x - x, l.y - y, l.z - z]; let d = 0; if (l.long) { const h = l.long / 2; const [ux, uz] = [l.axis[0] * h, l.axis[2] * h]; for (const s of [-1, 1]) { const [qx, qz] = [dx + s * ux, dz + s * uz]; const n = (a * qx + b * dy + e * qz) / Math.sqrt(qx * qx + dy * dy + qz * qz + 1e-6); d += (both ? Math.abs(n) : Math.max(0, n)) / 2; } const t = Math.max(-1, Math.min(1, -(dx * ux + dz * uz) / (h * h))); dx += ux * t; dz += uz * t; } const r2 = dx * dx + dy * dy + dz * dz; if (r2 > 500) continue; const r = Math.sqrt(r2 + 1e-6); const fall = 1 / (1 + l.k * r2); if (!l.long) d = (a * dx + b * dy + e * dz) / r; const o = both && d < 0 ? -0.05 : 0.05; if (both) d = Math.abs(d);
        let g = l.i * 0.03 * fall; if (under[j]) { const vx = l.x - x; const vy = (l.floor ?? 0) - y; const vz = l.z - z; const s = vx * vx + vy * vy + vz * vz + Math.max(0.3, (l.y - (l.floor ?? 0)) ** 2 * 0.3); const i = 1 / Math.sqrt(s); const n = (a * vx + b * vy + e * vz) * i; g += l.i * under[j] * (Math.max(0, both ? Math.abs(n) : n) * 0.75 + 0.25) * Math.max(0, -vy * i) / (1 + l.k * s); } sum += g; open += g;
        if (d <= 0) continue; g = l.i * fall ** 1.35 * d; if (l.dir) { const t = Math.max(0, Math.min(1, (dy / r - l.dir[3]) / l.soft)); g *= t * t * (3 - 2 * t); } if (g < 0.003) continue; const [px, py, pz] = [x + a * o, y + b * o, z + e * o];
        if (!plain && hidden(hard[j], px, py, pz, l.x, l.y, l.z)) { if (g > 0.04 && d > 0.1) dark |= 1 << j; continue; } open += g; if (plain || !hidden(soft[j], px, py, pz, l.x, l.y, l.z)) sum += g;
      } return sum;
    }
    for (let j = 0; j < L.length; j++) { const l = L[j]; const [dx, dy, dz] = [l.x - x, l.y - y, l.z - z]; const r2 = dx * dx + dy * dy + dz * dz; if (r2 > 900) continue; const d = (a * dx + b * dy + e * dz) / Math.sqrt(r2 + 1e-6); const g = l.i * ((both ? Math.abs(d) : Math.max(0, d)) * 0.88 + 0.12) / (1 + l.k * r2); if (g < 0.004) continue; const o = both ? (d < 0 ? -0.05 : 0.05) : 0.05; if (!plain && hidden(way[j], x + a * o, y + b * o, z + e * o, l.x, l.y, l.z)) { const w = Math.min(1, Math.abs(d) / 0.3); sum += g * (0.05 + 0.4 * (1 - w)); if (g * w > 0.04) dark |= 1 << j; continue; } if (!plain && !both && d < 0.3) sum += g * (1 - 0.55 * (1 - Math.max(0, d) / 0.3)); else sum += g; }
    return sum;
  };
  const out = K.raw(); const stack = []; const FINE = 0.3 * 0.3;
  const split = (v, n) => { const [p, q, r] = [n * V, (n + 1) % 3 * V, (n + 2) % 3 * V]; const h = []; for (let j = 0; j < V; j++) h.push((v[p + j] + v[q + j]) / 2); stack.push([...v.slice(p, p + V), ...h, ...v.slice(r, r + V)], [...h, ...v.slice(q, q + V), ...v.slice(r, r + V)]); };
  for (const [mat, l] of m.parts) {
    if (textures(mat).mode) { out.parts.set(mat, l); continue; } const o = out.list(lit(mat)); const t = two.get(l) || []; let k = 0; const lux = deep ? (out.lux ||= new Map()).get(lit(mat)) || [] : null; if (deep) out.lux.set(lit(mat), lux);
    for (let i = 0; i < l.length; i += 27) {
      while (k < t.length && i >= t[k][1]) k += 1; const both = k < t.length && i >= t[k][0];
      let near = 1e9; { const x = c * l[i] + s * l[i + 2] + tx; const z = -s * l[i] + c * l[i + 2] + tz; for (const q of L) { const d = Math.hypot(q.x - x, q.z - z) - (q.i < 2 ? -4 : 0); if (d < near) near = d; } } const most = max * (near < 9 ? 1 : near < 16 ? 1.8 : 4);
      stack.push(l.slice(i, i + 27));
      while (stack.length) {
        const v = stack.pop(); let far = 0; let n = 0; for (let e = 0; e < 3; e++) { const [p, q] = [e * V, (e + 1) % 3 * V]; const d = (v[p] - v[q]) ** 2 + (v[p + 1] - v[q + 1]) ** 2 + (v[p + 2] - v[q + 2]) ** 2; if (d > far) { far = d; n = e; } }
        if (far > most * most && (far > 4 * most * most || !thin(v, far))) { split(v, n); continue; }
        const g0 = at(v, 0, both); const d0 = dark; const o0 = open; const g1 = at(v, V, both); const d1 = dark; const o1 = open; const g2 = at(v, 2 * V, both); if ((work += L.length + 1) > 1500) { work = 0; yield; }
        // A shadow starts somewhere in the middle of this one, so it's cut up smaller there.
        if (far > FINE && (d0 !== d1 || d1 !== dark) && (far > 0.8 || !thin(v, far))) { split(v, n); continue; }
        const g = [g0, g1, g2]; for (let e = 0; e < 27; e += V) o.push(v[e], v[e + 1], v[e + 2], v[e + 3], v[e + 4], v[e + 5], v[e + 6], v[e + 7], v[e + 8] * g[e / V]); if (lux) { const m2 = 65535 / LUX; const w = (q) => Math.max(1, Math.min(65535, Math.round(q * m2))); if (plain || odd) lux.push(w(g0), 0, w(g1), 0, w(g2), 0); else lux.push(w(g0), w(o0), w(g1), w(o1), w(g2), w(open)); }
      }
    }
  }
  return out;
}

// ───────────────────────── an ordinary street ─────────────────────────
// len: up to the far side of the corner that it ends in. turn: 'left' | 'right' | null (it goes straight on)
export const turned = (N, turn) => (turn ? { x: (turn === 'left' ? -1 : 1) * W, z: N + W, ry: (turn === 'left' ? 1 : -1) * PI / 2 } : { x: 0, z: N, ry: 0 });
// Both of its edges, and the end of it.
export const edges = (N, turn, z0 = 0) => { const open = N + (turn ? SQ : 0); const f = (s, z1) => ({ x: s * W, z: (z0 + z1) / 2, ry: -s * PI / 2, l: z0 - z1 }); return [f(-1, turn === 'left' ? open : N), f(1, turn === 'right' ? open : N), ...(turn ? [{ x: 0, z: N, ry: 0, l: SQ, end: true }] : [])]; };
// gaps: [[which side, from, to], ...] where there's another street, and the edge of this one stops.
export function* road(B, m, N, turn, { z0 = 0, r = B.r, gaps = [] } = {}) {
  m.quad('asphalt', [-W, 0, z0], [W, 0, z0], [W, 0, N], [-W, 0, N], { sh: 1.15 }); for (let i = 0; i < 3; i++) { const [a, z1, w, l] = [(r() - 0.5) * 2, z0 + (N - z0) * (0.12 + r() * 0.76), 0.7 + r() * 0.8, 1.2 + r() * 2.4]; const z = clamp(z1, N + l / 2 + 0.02, z0 - l / 2 - 0.02); const y = 0.002 + i * 0.0015; m.quad('asphalt', [a - w / 2, y, z + l / 2], [a + w / 2, y, z + l / 2], [a + w / 2, y, z - l / 2], [a - w / 2, y, z - l / 2], { sh: r() < 0.5 ? 0.85 : 1.4, off: 0.3 }); }
  for (const s of [-1, 1]) { const to = turn && (s < 0) === (turn === 'left') ? N + SQ : N; let from = z0; for (const [, a, b] of gaps.filter((g) => g[0] === s)) { K.edge(m, W, s, from, a); from = b; } K.edge(m, W, s, from, to); } if (turn) K.stopBar(m, -W + 0.8, -0.1, N + SQ + 0.9); K.lid(m, 0.6 - r() * 1.2, z0 + (N - z0) * (0.35 + r() * 0.3)); yield;
}
// The same place, walked through from the other end.
export const flip = (P) => ({ ...P, in: P.out, out: P.in, path: [...P.path].reverse() });
export function street({ seed = 1, len = 19, turn = 'left', has = [], kinds = null, mirror = null, lamp = true, mid = null, horn = false, first = 0 } = {}) {
  const r = seeded(seed * 389 + 17); const N = -len; const s = turn === 'right' ? 1 : -1; const poles = turn ? [{ x: -s * (W - 0.27), z: N + SQ - 0.5, ry: s * PI / 2, lamp, horn, can: r() < 0.4 }] : [{ x: (r() < 0.5 ? -1 : 1) * (W - 0.27), z: N * 0.5, lamp, horn, can: r() < 0.4 }]; for (const p of poles) p.ry ??= -Math.sign(p.x) * PI / 2;
  if (mid ?? len > 22) poles.unshift({ x: s * (W - 0.27), z: N * 0.36, ry: -s * PI / 2, lamp: true, can: r() < 0.5 });
  return { name: 'street', seed, first, in: { x: 0, z: 0, ry: PI }, out: turned(N, turn), path: turn ? [[0, 0], [0, N + W], [s * W, N + W]] : [[0, 0], [0, N]], foot: [[-W, W, N, 0]], fronts: edges(N, turn).map((f) => ({ ...f, kinds })), poles, lamps: [], solids: [], walls: [], has, turn, N,
    * build(B) {
      const m = B.mesh(); yield* road(B, m, N, turn); if (turn && (mirror ?? r() < 0.4)) { const F = B.on(m, -s * (W - 0.42), 0, N + 0.45, 0); K.mirrorPole(F); const g = B.mesh(); K.roundMirror(B.on(g, 0, 0, 0, 0)); const it = yield* B.add(g, { x: -s * (W - 0.42), y: 2.5, z: N + 0.45, ry: s * 0.78 }); it.set(-s * (W - 0.42), 2.5, N + 0.45, s * 0.78, 0.1); B.wall({ x: -s * (W - 0.42), z: N + 0.45, hw: 0.08, hd: 0.08, ry: 0 }); }
      yield* B.add(m);
    } };
}

// ───────────────────────── all of it ─────────────────────────
const box4 = (T, [x0, x1, z0, z1]) => { const a = join(T, { x: x0, z: z0, ry: 0 }); const b = join(T, { x: x1, z: z1, ry: 0 }); return [Math.min(a.x, b.x), Math.max(a.x, b.x), Math.min(a.z, b.z), Math.max(a.z, b.z)]; };
const posed = (m, q) => { const o = mesh(); const [c, s] = [Math.cos(q.ry || 0), Math.sin(q.ry || 0)]; const lists = new Map(); for (const [mat, l] of m.parts) { const t = o.list(mat); lists.set(l, t); for (let i = 0; i < l.length; i += 9) t.push((q.x || 0) + c * l[i] + s * l[i + 2], (q.y || 0) + l[i + 1], (q.z || 0) - s * l[i] + c * l[i + 2], c * l[i + 3] + s * l[i + 5], l[i + 4], c * l[i + 5] - s * l[i + 3], l[i + 6], l[i + 7], l[i + 8]); } for (const [l, a, b] of m.two || []) o.two.push([lists.get(l), a, b]); return o; };
const spot = (w, p) => { if (!w) return p; const q = w(p.x, p.z); return { ...p, x: q.x, z: q.z }; }; // where that is, on a street that bends
const cross = (a, b, k = 0.04) => a[0] < b[1] - k && a[1] > b[0] + k && a[2] < b[3] - k && a[3] > b[2] + k;
const moved = (T, w) => { const q = join(T, { x: w.x, z: w.z, ry: 0 }); return { ...w, x: q.x, z: q.z, ry: (w.ry || 0) + T.ry }; };

export function plan(list, { first = null } = {}) {
  let T = first || { x: 0, z: 0, ry: 0 }; const secs = []; let s0 = 0; const taken = [];
  for (const P of list) {
    P.in ||= { x: 0, z: 0, ry: PI }; if (secs.length) T = against(secs[secs.length - 1].end, P.in); T = { x: Math.round(T.x * 1000) / 1000, z: Math.round(T.z * 1000) / 1000, ry: Math.round(T.ry / (PI / 2)) * PI / 2 };
    const path = P.path.map(([x, z]) => { const q = join(T, { x, z, ry: 0 }); return [q.x, q.z]; }); const len = path.reduce((t, p, i) => t + (i ? Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0), 0);
    const S = { P, T, i: secs.length, path, len, s0, end: P.out ? join(T, P.out) : null, foot: P.foot.map((b) => box4(T, b)), land: P.foot.map((b) => box4(T, b)), lots: (P.lots || []).map((l) => ({ a: 0, ...l })), items: [], walls: [], own: [], lights: [], halos: [], sounds: [], homes: [], state: 0 }; s0 += len; secs.push(S); for (const b of S.foot) taken.push(Object.assign(b, { of: S }));
  }
  // Two places in the same place: this list won't do. The ones that are next to each other may touch, and what bends is made out of boxes that stick out a little at the ends.
  for (const S of secs) S.all = [...S.foot, ...(S.P.lots || []).filter((l) => l.f).map((l) => { const F = { x: l.f.x, z: l.f.z, ry: l.f.ry }; const w = l.w / 2; const p = join(F, { x: (l.a || 0) - w, z: 0, ry: 0 }); const q = join(F, { x: (l.a || 0) + w, z: -(l.d || 0.2), ry: 0 }); return box4(S.T, [Math.min(p.x, q.x), Math.max(p.x, q.x), Math.min(p.z, q.z), Math.max(p.z, q.z)]); })];
  for (const a of secs) for (const b of secs) if (b.i > a.i) { const k = b.i > a.i + 1 ? -0.6 : a.P.way || b.P.way ? 0.5 : 0.1; for (const p of a.all) for (const q of b.all) if (cross(p, q, k)) return null; }
  // Who gets which ground. The ones that have to be the same every time come first.
  for (const S of [...secs].sort((a, b) => (b.P.first || 0) - (a.P.first || 0))) for (const f of S.P.fronts || []) fill(S, f, taken); for (const S of secs) S.P.recast?.(S);
  for (const S of secs) { for (const { at, ...o } of S.P.poles || []) { const p = at || o; const F = K.on(null, p.x, 0, p.z, p.ry); if (p.lamp !== false) { const [x, y, z] = F.P(0, 4.72, K.LAMP.c); S.halos.push(spot(S.P.way, { x, y, z, ...lampNow() })); } } for (const l of inRow(S.P.lamps || [])) S.halos.push(spot(S.P.way, l)); S.solids = S.P.way ? (S.P.solids || []).flatMap((q) => pieces(q, S.P.way, { tight: true })) : S.P.solids || []; S.box = S.land.reduce((q, b) => [Math.min(q[0], b[0]), Math.max(q[1], b[1]), Math.min(q[2], b[2]), Math.max(q[3], b[3])]); }
  return { secs, len: s0 };
}
// One edge of a street, from one end of it to the other. What's behind a house is never right up against it, or their walls could be in the very same place.
function fill(S, f, taken) {
  const w = f.way || S.P.way; const r = seeded(S.P.seed * 977 + Math.round(f.x * 31 + f.z * 7) + 5); const at = (a0, a1, d0, d1) => { const F = { x: f.x, z: f.z, ry: f.ry }; const p = join(F, { x: a0, z: -d0, ry: 0 }); const q = join(F, { x: a1, z: -d1, ry: 0 }); const b = [Math.min(p.x, q.x), Math.max(p.x, q.x), Math.min(p.z, q.z), Math.max(p.z, q.z)]; if (!w) return [box4(S.T, b)]; return ring({ x0: b[0], x1: b[1], z0: b[2], z1: b[3] }, w).map((e) => Object.assign(box4(S.T, e), { of: S })); };
  const free = (a0, a1, d) => { const l = at(a0, a1, 0.02, d); return !taken.some((t) => !(w && t.of === S) && l.some((b) => cross(b, t))); }; const end = f.l / 2; let a = -f.l / 2; let last = null; const had = new Set();
  while (end - a > 0.05) {
    const left = end - a; let best = null; const all = (f.kinds || Object.keys(LOTS)).filter((k) => k !== last && !(LOTS[k].one && (had.has(k) || S.P.noOne)));
    for (let n = 0; n < 14 && !best; n++) {
      let t = all.reduce((q, k) => q + LOTS[k].k, 0) * r(); const kind = all.find((k) => (t -= LOTS[k].k) <= 0) || all[0]; if (!kind) break; const L = LOTS[kind]; let u = L.w[0] + r() * (L.w[1] - L.w[0]); if (left < L.w[0]) continue; if (left - u < 2.6) u = left <= L.w[1] ? left : Math.max(L.w[0], left - 3 - r()); if (u > left) u = left; let d = L.d[0] + r() * (L.d[1] - L.d[0]); while (d >= L.d[0] - 0.01 && !free(a, a + u, d + 0.1)) d -= 0.4; if (d < L.d[0] - 0.01) continue; best = { kind, w: u, d };
    }
    if (!best) { // there's no room here for a house, so it's a wall for as long as that's so
      let u = Math.min(left, 0.6); while (u < left - 0.3 && !free(a + u, Math.min(end, a + u + 4), 3)) u += 0.3; if (left - u < 2.6 && !(free(a + u, end, 1.8) && left - u > 1.5)) u = left; best = { kind: 'blank', w: Math.min(u, left), d: 0.2 };
    }
    S.lots.push({ ...best, f, a: a + best.w / 2, seed: Math.floor(r() * 1e6) }); if (best.kind !== 'blank') { const b = at(a, a + best.w, 0, best.d); taken.push(...b); S.land.push(...b); } last = best.kind; had.add(best.kind); a += best.w;
  }
}
// Roughly what's on a lot, for the shadows that it throws on somebody else's.
const skew = (ry) => Math.abs(Math.sin(2 * ry)) > 0.01;
const rough = (S, part = '') => ((S.rough ||= {})[part] ||= S.lots.filter((l) => (l.part || '') === part && !['blank', 'grove', 'yard', 'shrine'].includes(l.kind)).flatMap((l) => { const F = { x: l.f.x, z: l.f.z, ry: l.f.ry }; const c = { walled: 3.15, flats: 2, old: 0.5, store: 0.35 }[l.kind] ?? 1.15; const h = l.h || (l.kind === 'flats' ? 8 : 5.2); if (skew(l.f.ry)) { const q = join(S.T, join(F, { x: l.a, z: -(c + l.d - 0.6) / 2, ry: 0 })); return [{ t: { x: q.x, z: q.z, hw: l.w / 2 - 0.65, hd: (l.d - 0.6 - c) / 2, ry: q.ry }, h }]; } const p = join(F, { x: l.a - l.w / 2 + 0.65, z: -c, ry: 0 }); const q = join(F, { x: l.a + l.w / 2 - 0.65, z: -l.d + 0.6, ry: 0 }); const b = { x0: Math.min(p.x, q.x), x1: Math.max(p.x, q.x), z0: Math.min(p.z, q.z), z1: Math.max(p.z, q.z) }; const w = l.f.way || S.P.way; if (w) return pieces(b, w, { step: 3.6, tight: true }).map((t) => { const e = join(S.T, t); return { t: { ...t, x: e.x, z: e.z, ry: e.ry }, h }; }); return [{ b: box4(S.T, [b.x0, b.x1, b.z0, b.z1]), h }]; }));

// Is any of a box in the picture, or nearly? It doesn't matter whether there's something in front of it. box: [x0, x1, y0, y1, z0, z1]. more: how far past the edge still counts, in radians.
export function shows(E, me, [x0, x1, y0, y1, z0, z1], more = 0.2) {
  const { cam } = E; const up = (cam.fov || 1.12) / 2; const wide = Math.atan(Math.tan(up) * E.V.cv.width / Math.max(1, E.V.cv.height)); const [a, b] = [Math.min(1.5, wide + more), Math.min(1.5, up + more)]; const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)]; const [sy, cy, sp, cp] = [Math.sin(me.yaw), Math.cos(me.yaw), Math.sin(cam.pitch), Math.cos(cam.pitch)];
  let [l, r, u, d, f] = [0, 0, 0, 0, 0]; for (let i = 0; i < 8; i++) { const [x, y, z] = [(i & 1 ? x1 : x0) - me.x, (i & 2 ? y1 : y0) - cam.y, (i & 4 ? z1 : z0) - me.z]; const on = x * sy - z * cy; const q = x * cy + z * sy; const deep = on * cp + y * sp; const v = y * cp - on * sp; if (q * ca > deep * sa) r += 1; if (-q * ca > deep * sa) l += 1; if (v * cb > deep * sb) u += 1; if (-v * cb > deep * sb) d += 1; if (deep < 0) f += 1; }
  return l < 8 && r < 8 && u < 8 && d < 8 && f < 8;
}
// From somewhere to the nearest corner of it.
const gap = (C, x, z) => Math.hypot(Math.max(C.box[0] - x, 0, x - C.box[1]), Math.max(C.box[2] - z, 0, z - C.box[3]));

export function town(G, o, E) {
  const { chain, look = () => ({}), ports = {} } = o; const { secs } = chain; const S = { items: [], people: [], env: { ...NIGHT }, sound: () => secs[S.i]?.P.sound || 'floor', hand: 0, secs, chain, ports, next: o.next || {}, i: o.at || 0, s: 0, t: 0, even: true, loops: [], extra: [], lamps: [], solid: [] };
  const local = (T, x, z) => join(back(T), { x, z, ry: 0 }); const own = (it) => { if (S.id != null) E.add(S, it); else S.items.push(it); };
  // ── building one of them ──
  function* build(C) {
    const { P, T } = C; const r = seeded(P.seed * 7919 + 3); const near = secs.slice(Math.max(0, C.i - 1), C.i + 2); const L = []; const solids = []; C.items = []; C.walls = []; C.own = []; C.lights = []; C.sounds = []; C.homes = []; C.homeLamps = [];
    const LK = { porch: 0.25, open: 0, posters: 0, hide: false, ...look(C) }; const pose = (q) => { const w = join(T, { x: q.x || 0, z: q.z || 0, ry: q.ry || 0 }); return mat4.at(w.x, q.y || 0, w.z, w.ry, q.rx || 0, q.rz || 0); };
    for (const N of near) { const to = (x, z) => local(T, join(N.T, { x, z, ry: 0 }).x, join(N.T, { x, z, ry: 0 }).z); for (const l of N.halos) L.push(put2(l, to)); if (N !== C) for (const { b, t, h } of rough(N)) { if (t) { const q = local(T, t.x, t.z); solids.push({ ...t, x: q.x, z: q.z, ry: t.ry - T.ry, h }); continue; } const p = local(T, b[0], b[2]); const q = local(T, b[1], b[3]); solids.push({ x0: Math.min(p.x, q.x), x1: Math.max(p.x, q.x), z0: Math.min(p.z, q.z), z1: Math.max(p.z, q.z), h }); } }
    solids.push(...C.solids); const way = P.way || null; const bow = (m, w) => (w ? curved(m, w, mesh()) : m);
    // What's in a part goes on and off with it, and light.js doesn't make a shadow for it, because she'd see that one go. The one that's painted is only on itself, unless it's there from the start and it isn't loose.
    let now = null; C.parts = {}; const part = (name, on = true, slot = name) => { const p = C.parts[name] ||= { name, slot, on: (P.state ||= {})[name] ?? on, items: [], walls: [], solids: [], box: [1e9, -1e9, 1e9, -1e9, 1e9, -1e9], cells: new Map(), small: [], out: 0, seen: 0, view: 0 }; return p; };
    const mine = (it) => { it.hid = now ? !now.on : false; it.away = !C.shown || it.hid; C.items.push(it); if (now) { now.items.push(it); it.cast = false; } own(it); return it; };
    // Where it is, all of it, and then in small boxes, one for each way that a wall can face, so that they're thin: next to a house she's on its step and under the edge of its roof, and that's still behind her when she's looking the other way.
    const flat = (v) => { let k = 0; let m = 1e9; for (let e = 0; e < 3; e++) { const d = Math.max(v[e], v[3 + e], v[6 + e]) - Math.min(v[e], v[3 + e], v[6 + e]); if (d < m - 1e-6) { m = d; k = e; } } return k; };
    const grow = (p, parts, q) => { const [c, n] = [Math.cos(q.ry || 0), Math.sin(q.ry || 0)]; const v = [0, 0, 0, 0, 0, 0, 0, 0, 0]; const add = (b) => { for (let k = 0; k < 9; k += 3) for (let e = 0; e < 3; e++) { if (v[k + e] < b[2 * e]) b[2 * e] = v[k + e]; if (v[k + e] > b[2 * e + 1]) b[2 * e + 1] = v[k + e]; } }; for (const l of parts.values()) for (let i = 0; i < l.length; i += 27) { for (let k = 0; k < 3; k++) { const o = i + 9 * k; v[3 * k] = (q.x || 0) + c * l[o] + n * l[o + 2]; v[3 * k + 1] = (q.y || 0) + l[o + 1]; v[3 * k + 2] = (q.z || 0) - n * l[o] + c * l[o + 2]; } add(p.box); const y = (v[1] + v[4] + v[7]) / 3; const id = `${Math.floor((v[0] + v[3] + v[6]) / 1.8)},${Math.floor((v[2] + v[5] + v[8]) / 1.8)},${y < 0.12 ? 0 : y < 0.9 ? 1 : y < 2.2 ? 2 : 3}${flat(v)}`; let b = p.cells.get(id); if (!b) p.cells.set(id, b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]); add(b); } p.small = [...p.cells.values()]; };
    const put = (it, q = {}) => { it.m = pose(q); it.set = (x, y, z, ry = 0, rx = 0, rz = 0) => { it.m = pose({ x, y, z, ry, rx, rz }); }; return mine(it); };
    const wall = (w) => { const l = (way ? pieces(w, way) : [w]).map((q) => { const v = { ...moved(T, q), on: now ? now.on : true }; C.own.push(v); if (now) now.walls.push(v); return v; }); return l.length === 1 ? l[0] : { l, get on() { return l[0].on; }, set on(y) { for (const v of l) v.on = y; } }; };
    const lamp = (l) => { C.lights.push(l); return l; }; const B = { G, r, look: LK, W, SQ, C, mesh, on: K.on, poster, solids, lamps: L, wall, world: (x, z) => join(T, { ...spot(way, { x, z }), ry: 0 }), light: (l) => lamp(Object.assign(l, spot(way, l))), sound(name, x, z, q = {}) { const v = { name, ...spot(q.way === undefined ? way : q.way, { x, z }), v: 0.5, reach: 14, on: true, ...q }; C.sounds.push(v); return v; },
      raw: mine, * part(name, on, make, { solids: own2 = [], slot = name } = {}) { const was = now; now = part(name, on, slot); now.solids.push(...own2.map((s) => ({ ...s, of: slot }))); try { return yield* make(now); } finally { now = was; } },
      * add(m0, q0 = {}) { const w = now; const bend = q0.way === undefined ? way : q0.way; let [m, q] = [m0, q0]; if (bend) { m = bow(q.x || q.y || q.z || q.ry ? posed(m0, q) : m0, bend); q = { max: q0.max, plain: q0.plain, amb: q0.amb, odd: q0.odd }; yield; } const p = yield* paint(m, q.plain ? [] : L, w ? [...solids.filter((s) => s.of !== w.slot), ...w.solids] : solids, { T: q, max: q.max, plain: q.plain, amb: q.amb, odd: q.odd, deep: G.fine > 0 }); yield; if (w) grow(w, p.parts, q); const it = put(G.mesh(p), q); yield; return it; }, put };
    // Its lots first, all of them, so that what's on one is in the light of the next.
    const jobs = []; const walls2 = []; const posts = []; const slots = []; const wide = (b, w, l) => { if (w) l.push(...pieces(b, w, { tight: l === solids })); else l.push(b); };
    for (const l of C.lots) {
      const w = l.f.way || way; const pt = l.part ? part(l.part, l.on !== false, l.slot) : null; const hold = skew(l.f.ry); const m = mesh(); const F = K.on(m, l.f.x, l.loose ? 0.012 : 0, l.f.z, l.f.ry).sub(l.a, 0, 0); const rr = seeded(l.seed); const wins = []; const dim = mesh(); let dims = 0; const flip = (a0, a1, c0, c1) => { const p = F.P(a0, 0, c0); const q = F.P(a1, 0, c1); return [Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[2], q[2]), Math.max(p[2], q[2])]; };
      // The same corners, for one that's turned.
      const askew = (a0, a1, c0, c1) => { const p = F.P((a0 + a1) / 2, 0, (c0 + c1) / 2); return { x: p[0], z: p[2], hw: Math.abs(a1 - a0) / 2, hd: Math.abs(c1 - c0) / 2, ry: F.ry }; }; const over = (l.morph && l.morph.up) || 0; const sides = l.morph?.mirrored ? (a0, a1) => [-a1, -a0] : (a0, a1) => [a0, a1];
      const X = { m, none: Object.assign(mesh(), { none: true }), wins, look: pt ? { ...LK, porch: 0, hide: false } : LK, part: (n, { on = true } = {}) => { X.porch = on; if (on) return m; dims += 1; return dim; }, run(a0, a1, kind, out = 0) { if (a1 - a0 < 0.08) return; K.run(F.sub((a0 + a1) / 2, 0, out), a1 - a0, kind, rr); X.wall(a0, a1, -0.2, 0); X.solid(a0, a1, -0.12, 0, kind === 'rails' ? 0.85 : 1.64); if (a1 - a0 > 1.7 && !pt && !hold) slots.push({ F, a0, a1, kind, w, end: !!l.f.end }); }, solid(a, b, c0, c1, h) { const [a0, a1] = sides(a, b); const e = (q) => Math.min(0.08, q * 0.25); const to = (s) => { if (!pt) { wide(s, w, solids); return; } pt.solids.push({ ...s, of: pt.slot }); if (l.on !== false && !l.loose) solids.push({ ...s, of: pt.slot }); }; if (h > 5) h += over; if (hold) { const s = askew(a0, a1, c0, c1); to({ ...s, hw: s.hw - e(2 * s.hw), hd: s.hd - e(2 * s.hd), h: h - 0.03 }); return; } const [x0, x1, z0, z1] = flip(a0, a1, c0, c1); to({ x0: x0 + e(x1 - x0), x1: x1 - e(x1 - x0), z0: z0 + e(z1 - z0), z1: z1 - e(z1 - z0), h: h - 0.03 }); }, wall(a, b, c0, c1) { const [a0, a1] = sides(a, b); if (pt || hold) { const w = askew(a0, a1, c0, c1); if (!pt) { walls2.push(w); return; } now = pt; wall(w); now = null; return; } const [x0, x1, z0, z1] = flip(a0, a1, c0, c1); wide({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, ry: 0 }, w, walls2); }, post: (a, y, c) => { if (!pt) posts.push([F, a, y, c, w]); }, gap(a0, a1, d) { if (pt) return; const p = F.P((a0 + a1) / 2, 0, -0.9); (C.hides ||= []).push(spot(w, { x: p[0], z: p[2], d })); }, lampAt(a, y, c, i, k, part) { if (pt || (part && !X.porch)) return; const p = F.P(a, y, c); const q = spot(w, { x: p[0], y: p[1], z: p[2], i, k }); L.push(q); C.homeLamps.push(G.fine ? { ...q, air: 0.5, glow: 0.4 } : { ...q, i: i * 0.8 }); } };
      if (l.kind === 'blank') blank(F, l.w, rr, X, P.blank); else (l.build || LOTS[l.kind].build)(F, l.w, l.d, rr, X); jobs.push({ m: l.morph ? l.morph(m, F, X, l) : m, dim: dims ? dim : null, wins: pt || l.build ? [] : wins, F, l, pt, w }); yield;
    }
    // What's been left standing in the street, along the walls.
    const kinds = new Map(); const things = (w) => { if (!kinds.has(w)) kinds.set(w, mesh()); return kinds.get(w); }; let some = 0; for (const n of P.has || []) { const w = { vend: 1.9, bike: 2, trash: 2.3, pots: 1.7, truck: 3.7, cones: 1.2 }[n]; const c = slots.filter((q) => q.a1 - q.a0 > w && !(n === 'trash' && q.kind === 'hedge') && !(n === 'truck' && q.end)); if (!c.length) continue; const q = c[Math.floor(r() * c.length)]; slots.splice(slots.indexOf(q), 1); const a = q.a0 + w / 2 + r() * (q.a1 - q.a0 - w); some += stand(n, q.F.to(things(q.w)).sub(a, 0, 0), r, { L, solids, walls2, B, C, w: q.w, wide }); q.used = [a - w / 2, a + w / 2]; }
    for (const { at, ...o } of P.poles || []) { const p = at || o; const F = K.on(things(way), p.x, 0, p.z, p.ry); K.pole(F, r, { lamp: p.lamp !== false, can: !!p.can }); if (p.lamp !== false) K.bulbOf(F); if (p.horn) horns(F); wide({ x: p.x, z: p.z, hw: 0.17, hd: 0.17, ry: 0 }, way, walls2); posts.push([F, 0, 1.45, 0.17, way]); some += 1; }
    wires(C, things(null)); yield; for (const q of P.walls || []) wide(q, way, walls2); C.walls = walls2.map((q) => moved(T, q));
    // Room along the walls that nobody's taken: test gives a number for each one that would do, and it's the one with the least.
    B.take = (w, test) => { const l = slots.filter((q) => !q.used && q.a1 - q.a0 >= w).map((q) => [test(q), q]).filter(([v]) => v != null).sort((a, b) => a[0] - b[0]); if (!l.length) return null; const [, q] = l[0]; q.used = [q.a0, q.a1]; slots.splice(slots.indexOf(q), 1); return q; };
    if (P.build) yield* P.build(B);
    // The paper with the black rectangle on it.
    if (LK.posters) { const each = new Map(); const m = (w) => { if (!each.has(w)) each.set(w, mesh()); return each.get(w); }; let n = 0; const some2 = LK.posters; for (const [F, a, y, c, w] of posts) if (r() < some2 * 0.55 && n < 3 + some2 * 4) { poster(F.to(m(w)), a + (r() - 0.5) * 0.12, y + (r() - 0.5) * 0.08, c + 0.004, { rz: (r() - 0.5) * 0.09 }); n += 1; } if (some2 >= 2) for (const q of slots) if (!q.used && q.kind !== 'hedge' && q.kind !== 'rails' && r() < (some2 - 1.4) * 0.6) { const k = Math.min(some2 > 2.5 ? 9 : 5, Math.floor((q.a1 - q.a0 - 0.6) / 0.5)); const a0 = (q.a0 + q.a1) / 2 - (k - 1) * 0.25; for (let i = 0; i < k; i++) { poster(q.F.to(m(q.w)), a0 + i * 0.5, 1.2, 0.008, { rz: (r() - 0.5) * 0.05 }); n += 1; } } for (const [w, g] of each) yield* B.add(g, { max: 2, way: w }); }
    for (const [w, g] of kinds) if (g.parts.size) yield* B.add(g, { way: w }); for (const j of jobs) {
      now = j.pt; yield* B.add(j.m, { way: j.w }); if (j.dim) { const it = yield* B.add(j.dim, { plain: true, way: j.w }); it.gain = 0.05; } now = null;
      // One or two of its windows, for when they come on.
      if (j.wins.length) { const rr = seeded(j.l.seed + 9); const n = 1 + (j.wins.length > 1 && rr() < 0.45 ? 1 : 0); const from = Math.floor(rr() * j.wins.length); const g = mesh(); let p0 = null; for (let i = 0; i < n; i++) { const [q, ry, w, h] = j.wins[(from + i) % j.wins.length]; glow(K.on(g, ...q, ry), w, h, rr); p0 ||= [K.on(g, ...q, ry).P(0, h * 0.4, 0.5), q]; } const it = put(G.mesh(bow(g, j.w))); it.on = false; const [x, y, z] = ((q) => [q.x, p0[0][1], q.z])(spot(j.w, { x: p0[0][0], z: p0[0][2] })); const l = lamp({ x, y, z, i: 0, k: 0.34, far: 17, on: 1, want: 1.5 }); C.homes.push({ it, l, x, z, on: false }); } yield;
    }
    C.state = 2; S.fit = true;
  }
  // Something's there now that wasn't, or the other way around. Whoever calls this has made sure that she can't see it.
  const turn = (C, name, on) => { const p = C.parts?.[name]; (C.P.state ||= {})[name] = on; if (p && p.on !== on) { p.on = on; p.seen = 0; for (const it of p.items) { it.hid = !on; it.away = !C.shown || it.hid; } for (const w of p.walls) w.on = on; } for (const l of C.lods) l.it.away = C.shown || (l.part && (C.P.state[l.part] ?? l.on) === false); S.fit = true; };
  // A window with a light on behind it: curtains, most of the way shut.
  const glow = (F, w, h, r) => { const k = 0.7 + r() * 0.3; F.quad('lum', [-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], { sh: [0.72 * k, 0.72 * k, 0.95 * k, 0.95 * k] }); const g = 0.1 + r() * 0.3; for (const e of [-1, 1]) F.quad('lum', [e * w / 2, 0, 0.003], [e * w * g / 2, 0, 0.003], [e * w * g / 2, h, 0.003], [e * w / 2, h, 0.003], { sh: 0.5 * k }); };
  // The wires, from the last pole to this one, and on to the houses.
  const wires = (C, m) => { const all = (Q) => (Q.P.poles || []).map((p) => join(Q.T, { x: p.x, z: p.z, ry: 0 })); const here = all(C); let was = C.i ? all(secs[C.i - 1]).pop() : null; for (const p of here) { const a = was && local(C.T, was.x, was.z); const b = local(C.T, p.x, p.z); was = p; if (!a || Math.hypot(a.x - b.x, a.z - b.z) > 42) continue; for (const e of [-0.6, 0, 0.6]) K.wire(m, [a.x + e * 0.7, 9.08, a.z + e * 0.7], [b.x + e * 0.7, 9.08, b.z + e * 0.7], 0.32); K.wire(m, [a.x, 5.78, a.z], [b.x, 5.78, b.z], 0.42, 0.034, 1); K.wire(m, [a.x, 5.5, a.z], [b.x, 5.5, b.z], 0.36, 0.02); } };
  // Two loudspeakers, back to back, up on the pole.
  const horns = (F) => { for (const e of [-1, 1]) piece(F, 'curb horn', horn, { side: e }); };
  function stand(n, F, r, { L, solids, walls2, B, C, w = null, wide }) {
    const p = (a, y, c) => { const q = F.P(a, y, c); const e = spot(w, { x: q[0], z: q[2] }); return [e.x, q[1], e.z]; }; const flat = (a, c) => F.P(a, 0, c); const box = (a0, a1, c0, c1, h) => { const [q, s] = [flat(a0, c0), flat(a1, c1)]; const b = { x0: Math.min(q[0], s[0]), x1: Math.max(q[0], s[0]), z0: Math.min(q[2], s[2]), z1: Math.max(q[2], s[2]) }; wide({ x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, hw: (b.x1 - b.x0) / 2, hd: (b.z1 - b.z0) / 2, ry: 0 }, w, walls2); if (h) wide({ x0: b.x0 + 0.06, x1: b.x1 - 0.06, z0: b.z0 + 0.06, z1: b.z1 - 0.06, h: h - 0.05 }, w, solids); };
    if (n === 'vend') { const V = F.sub(0, 0, 0.02); K.vending(V, V, r); const q = p(0, 1.35, 1.0); const l = { x: q[0], y: q[1], z: q[2], i: G.fine ? 2.1 : 1.7, k: 0.5 }; L.push(l); C.homeLamps.push(G.fine ? { ...l, air: 0.8, glow: 0.4 } : { ...l, i: 1, k: 0.55 }); const b = p(0, 0, 0.8); B.sound('vend', b[0], b[2], { v: 0.4, reach: 11, way: null }); box(-0.55, 0.55, 0, 0.76, 1.85); box(0.55, 1.0, 0, 0.62); }
    else if (n === 'bike') { K.bicycle(F.sub(0, 0, 0.34)); box(-0.95, 0.95, 0, 0.62); } else if (n === 'trash') { K.trash(F, r); box(-1, 1, 0, 0.8); } else if (n === 'truck') { K.truck(F.sub(0, 0, 0.86, r() < 0.5 ? 0 : PI)); box(-1.78, 1.78, 0, 1.6, 1.3); (C.hides ||= []).push({ x: p(0, 0, 1)[0], z: p(0, 0, 1)[2], truck: true }); C.shift = p(0, 0, 1)[0] < 0 ? 0.72 : -0.72; }
    else if (n === 'pots') { for (let i = 0; i < 4; i++) K.pot(F, -0.6 + i * 0.4 + r() * 0.08, 0.17, 0.1 + r() * 0.06, r, { tall: 0.35 + r() * 0.5 }); box(-0.8, 0.8, 0, 0.34); }
    else if (n === 'cones') { for (const a of [-0.35, 0.3]) cone(F, a, 0.3 + r() * 0.1); box(-0.6, 0.6, 0, 0.5); }
    return 1;
  }

  // ── which of them there are, and which of them are on ──
  const active = (i, a, b) => secs.slice(Math.max(0, i - a), i + b + 1); const jobs = new Map(); const drop = (C) => { for (const it of C.items) { const n = S.items.indexOf(it); if (n >= 0) S.items.splice(n, 1); if (!it.kept) G.free(it); } C.items = []; C.state = 0; };
  const cam0 = S.at = { x: secs[S.i].path[0][0], z: secs[S.i].path[0][1] };
  // What's next: whatever's been started, and then the nearest one. What's ahead of her counts as nearer than it is. When all of that's done it goes on with the next few.
  const due = () => { let best = null; let least = 1e9; for (const C of secs) { if (C.state === 2) continue; const d = C.state === 1 ? -1 : C.d < NEAR ? C.d - (C.i >= S.i && C.i < S.i + 4 ? 30 : 0) : C.i > S.i - 2 && C.i <= S.i + AHEAD ? 100 + 10 * Math.abs(C.i - S.i) : 1e9; if (d < least) { least = d; best = C; } } return best; };
  const work = (ms) => { const t = performance.now(); while (performance.now() - t < ms) { const C = due(); if (!C) return true; G.busy = t; if (!C.state) { C.state = 1; C.ms = 0; jobs.set(C, build(C)); } const t1 = performance.now(); const j = jobs.get(C); while (performance.now() - t < ms) if (j.next().done) { jobs.delete(C); break; } C.ms += performance.now() - t1; } return false; };
  // Where she is decides which of them are there, all of one at the same time. Out at SEEN there's no telling the real one from the rough one.
  const see = (x, z) => { cam0.x = x; cam0.z = z; for (const C of secs) { C.d = gap(C, x, z); if (C.state === 2 && C.d > LOST && (C.i < S.i - 2 || C.i > S.i + AHEAD)) drop(C); const on = C.state === 2 && C.d < SEEN + (C.shown ? 4 : 0); if (on !== C.shown) { C.shown = on; for (const it of C.items) it.away = !on || it.hid; for (const l of C.lods) l.it.away = on || (l.part && (C.P.state?.[l.part] ?? l.on) === false); } } };
  const fit = () => { S.fit = false; if (S.id != null && E.cur === S) E.rewall(); };
  Object.defineProperty(S, 'walls', { get: () => [...active(S.i, 1, 1).flatMap((C) => [...C.walls, ...C.own.filter((w) => w.on), ...(C.state === 2 && C.shut ? C.shut.walls : [])]), ...S.extra.flatMap((x) => x.walls || [])] });
  // With the new light five of the lamps throw real shadows. Which ones is up to how far away they are, and one of them has faded out by the time that somebody else gets its place: it only counts as much as the next one's further
  // off than it is. The rest of them, and whatever a lamp's lost, are only light in the air (glows). There's next to none of that when she's right under it, and it never goes far, because the sky has to stay black. A lamp that comes on by itself (pri) gets a place right away. seen: how much each one counts.
  const seen = new Map(); let then = -1; const near4 = (l) => {
    const dt = clamp(S.t - then, 0, 0.1); then = S.t; const first = !seen.size; for (const q of l) { q.key ||= q; q.d = Math.hypot(q.x - cam0.x, q.z - cam0.z) - (q.pri || 0); q.far = Math.max(q.far || 0, 34); } l = l.filter((q) => q.d + (q.pri || 0) < q.far); l.sort((a, b) => a.d - b.d); const n = 5; const edge = l[n] ? l[n].d : 1e9; const quick = l.slice(0, n).some((q) => q.pri && !seen.has(q.key)) && seen.size > 4 ? 7 : 1.6; const now = new Set();
    l.forEach((q, i) => { const w = seen.get(q.key) || 0; const to = i >= n ? 0 : q.pri ? 1 : clamp((edge - q.d) / 2.5, 0, 1); if (!w && (to <= 0 || seen.size > 4)) return; const v = first || (q.pri && to) ? to : w + clamp(to - w, -quick * dt, 1.6 * dt); if (v <= 0) seen.delete(q.key); else seen.set(q.key, v || 0.001); now.add(q.key); }); for (const k of seen.keys()) if (!now.has(k)) seen.delete(k);
    const rest = []; const real = []; for (const q of l) { const w = ease(seen.get(q.key) || 0); const near = ease((q.d + (q.pri || 0) - 1.5) / 6); const o = { air: (q.air ?? 1) * near, glow: (q.glow ?? 1) * (0.3 + 0.7 * near), haze: q.haze ?? Math.max(q.k, 0.9) }; if (w > 0) real.push({ ...q, ...o, i: q.i * w }); const v = q.i * (1 - w) * ease((40 - Math.max(0, q.d + (q.pri || 0))) / 14) * (E.mood?.lamp ?? 1); if (v > 0.01 && q.air !== 0) rest.push({ ...q, ...o, i: v }); } if (rest.length > 8) { const end = rest[8].d; rest.length = 8; for (const q of rest) q.i *= clamp((end - q.d) / 5, 0, 1); } S.glows = rest; return real;
  };
  Object.defineProperty(S, 'lights', { get: () => { const l = []; for (const C of secs) { if (!(C.d < 42)) continue; if (!C.world) C.world = [...C.halos, ...(C.homeLamps || [])].map((h) => ({ ...put2(h, (x, z) => join(C.T, { x, z, ry: 0 })), key: h, far: 40 })); if (C.state === 2 && C.homeLamps && !C.full) { C.world = null; C.full = true; } if (C.world) l.push(...C.world); for (const q of C.lights) if (q.i > 0 || S.t - (q.was ?? -99) < 5) { if (q.i > 0) q.was = S.t; const p = join(C.T, { x: q.x, z: q.z, ry: 0 }); l.push({ ...q, key: q, x: p.x, z: p.z, pri: q.pri ?? 6 }); } } const all = [...l, ...S.extra.flatMap((x) => x.lights || [])]; return G.fine ? near4(all) : all; } });
  S.ground = (x, z) => { for (const C of [secs[S.i], secs[S.i + 1], secs[S.i - 1]]) if (C?.P.ground && C.foot.some((b) => x > b[0] - 0.4 && x < b[1] + 0.4 && z > b[2] - 0.4 && z < b[3] + 0.4)) { const q = local(C.T, x, z); const g = C.P.ground(q.x, q.z); if (g) return g; } return 0; };
  // Where she is: which one of them, and how far along all of it.
  const within = (C, x, z, k = 0) => C?.foot.some((b) => x > b[0] - k && x < b[1] + k && z > b[2] - k && z < b[3] + k);
  S.inside = (x, z) => active(S.i, 2, 2).some((C) => within(C, x, z, 0.5)); // net.js
  S.along = (x, z, i = S.i) => { let best = null; for (const C of active(i, 1, 1)) { let s = C.s0; for (let n = 1; n < C.path.length; n++) { const [a, b] = [C.path[n - 1], C.path[n]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const [lo, hi] = [(C.lo ?? 0) - (s - C.s0), (C.hi ?? 1e9) - (s - C.s0)]; if (lo > l || hi < 0) { s += l; continue; } const t = clamp(((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l / l, Math.max(0, lo / l), Math.min(1, hi / l)); const d = Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z) + (C.i === i ? 0 : 0.2); if (!best || d < best.d) best = { d, s: s + t * l, i: C.i }; s += l; } } return best; };
  // A place that's that far along: { x, z, yaw, C }.
  S.point = (s) => { const C = secs.find((q) => s <= q.s0 + q.len) || secs[secs.length - 1]; let left = clamp(s - C.s0, 0, C.len); for (let n = 1; n < C.path.length; n++) { const [a, b] = [C.path[n - 1], C.path[n]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (left <= l || n === C.path.length - 1) { const t = left / l; return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, yaw: Math.atan2(b[0] - a[0], -(b[1] - a[1])), C }; } left -= l; } return null; };
  S.find = (n) => secs.find((C) => C.P.name === n); S.local = (C, x, z) => local(C.T, x, z); S.world = (C, x, z) => join(C.T, { x, z, ry: 0 });
  const me = (C, cam) => { const q = local(C.T, cam.x, cam.z); return { x: q.x, z: q.z, yaw: cam.yaw + C.T.ry, here: C.i === S.i, s: S.s - C.s0, t: S.t - (C.since ?? S.t) }; };

  // ── what can be heard from here ──
  const hear = (E2, dt) => { const near = new Set(); for (const C of active(S.i, 1, 1)) for (const q of C.sounds) { const w = q.wx != null && !q.moves ? q : Object.assign(q, ((p) => ({ wx: p.x, wz: p.z }))(join(C.T, { x: q.x, z: q.z, ry: 0 }))); const d = dist(E2.cam, w.wx, w.wz); const v = q.on ? q.v * (HUM.has(q.name) ? S.hum ?? 1 : 1) * clamp(1 - d / q.reach, 0, 1) ** 1.6 : 0; if (v > 0.002) { near.add(q); q.loop ||= snd.loop(q.name, { v: 0.0001, far: q.muffle }); q.now = (q.now || 0) + (v - (q.now || 0)) * (1 - Math.exp(-dt * 5)); q.loop?.set({ v: Math.max(0.0001, q.now), pan: panOf(bearing(E2.cam, w.wx, w.wz)) * clamp(d / 2.5, 0, 1), ...(q.rate ? { rate: q.rate } : {}) }); } } S.loops = S.loops.filter((q) => { if (near.has(q)) return true; q.now *= Math.exp(-dt * 6); if (q.now > 0.004) { q.loop?.set({ v: q.now }); return true; } q.loop?.stop(0.2); q.loop = null; q.now = 0; return false; }); for (const q of near) if (!S.loops.includes(q)) S.loops.push(q); };
  S.quiet = () => { for (const q of S.loops) { q.loop?.stop(0.3); q.loop = null; q.now = 0; } S.loops = []; };

  // Everything that she could see from the start is done before she can see any of it. S.pre: some more of it, while she's somewhere else.
  for (const C of secs) {
    C.lods = []; C.shown = false; C.turn = (name, on) => turn(C, name, on); const lod = (l, part = null, on = true) => { const it = plain(G, l, part ? null : C.P.far && ((m) => C.P.far(m, (x, z) => join(C.T, { x, z, ry: 0 })))); if (it) { own(it); C.lods.push({ it, part, on }); } return it; };
    C.lod = lod([...rough(C), ...C.solids.filter((q) => q.h - (q.y0 || 0) > 3.5).map((q) => { if (!q.ry) return { b: box4(C.T, [q.x0, q.x1, q.z0, q.z1]), h: q.h }; const p = join(C.T, { x: q.x, z: q.z, ry: q.ry }); return { t: { ...q, x: p.x, z: p.z, ry: p.ry }, h: q.h }; })]); for (const l of new Map(C.lots.filter((q) => q.part).map((q) => [q.part, q])).values()) { const q = rough(C, l.part); if (q.length) lod(q, l.part, l.on !== false); }
  }
  see(cam0.x, cam0.z); S.pre = work; const soon = secs.filter((C) => C.d < SEEN + 6);
  // While it's still black (E.slow) it's done in little bits, S.more(ms), so that the page isn't stuck for seconds. True: that was all of it.
  S.more = (ms) => { const t = performance.now(); while (soon.length) { const [C] = soon; if (!jobs.has(C)) { C.state = 1; jobs.set(C, build(C)); } if (jobs.get(C).next().done) { jobs.delete(C); soon.shift(); } if (soon.length && performance.now() - t > ms) return false; } see(cam0.x, cam0.z); fit(); S.more = null; return true; }; if (!E.slow) S.more(Infinity);
  { const q = o.around?.(chain); if (q) S.sky = skyline(G, chain, q, (it) => { own(it); return it; }); }
  S.fresh = () => { S.i = o.at || 0; S.t = 0; };
  S.live = (E2, dt) => { E2.scene.env.dark = FAR; E2.scene.env.base = BASE; if (S.fit) fit(); if (E2.cur !== S) { o.tend?.(S, E2, dt); return; } };
  S.enter = (E2, from) => { S.i = S.along(E2.cam.x, E2.cam.z).i; see(E2.cam.x, E2.cam.z); E2.rewall(); o.enter?.(S, E2, from); if (!S.ended) { S.ended = true; E2.V.onEnd(S.quiet); } };
  S.leave = () => { S.quiet(); };
  S.step = (E2, dt) => {
    const { cam } = E2; S.t += dt; work(secs.some((C) => C.state !== 2 && C.d < SEEN + 14) ? 9 : 5); see(cam.x, cam.z);
    { const was = S.i; const here = [secs[S.i], secs[S.i + 1], secs[S.i - 1]].find((C) => within(C, cam.x, cam.z)); if (here && here.i !== was) { S.i = here.i; here.since = S.t; secs[was].P.leave?.(E2); here.P.enter?.(E2, me(here, cam)); fit(); o.moved?.(S, E2, here, was); } const q = S.along(cam.x, cam.z); S.s = q.s; }
    for (const C of active(S.i, 1, 1)) if (C.state === 2) { const m = me(C, cam); if (C.parts) for (const n in C.parts) { const p = C.parts[n]; const y = shows(E2, m, p.box) && p.small.some((b) => shows(E2, m, b)); p.out = y ? 0 : p.out + dt; if (y && dist(m, clamp(m.x, p.box[0], p.box[1]), clamp(m.z, p.box[4], p.box[5])) < 26) { p.view += dt; if (p.on) p.seen += dt; } } C.P.step?.(E2, dt, m, C); } hear(E2, dt); o.step?.(S, E2, dt);
  };
  return S;
}
export function cone(F, a, c, { k = 1, down = false } = {}) { if (down) piece(F, 'curb cone', coneOf, { a: a + 0.2 * k, b: 0.17 * k, c, k, ry: 0.7, rz: Math.PI / 2 + 0.16 }); else piece(F, 'curb cone', coneOf, { a, c, k, ry: (a * 7.3 + c * 3.1) % 0.5 }); }
export { ease };
