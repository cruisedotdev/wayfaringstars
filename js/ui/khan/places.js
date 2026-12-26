// What the horror's 3D places are made of (drawn by gl.js, walked through by walk.js).
//
//   textures(name)          a material's picture, worked out here: no image files
//   village(G, opts)        Khan's village, a long time after: about thirty houses, and the last one
//   dorm(G, opts)           Room 214 at night, from the inside
//   kitchen(G, opts) · avRoom(G)                 the church kitchen, and the room with the television
//   corridor / gate / canteen / oneDoor (G)      what the training tapes were filmed in
//   person(G, { w, h })     anybody: one flat black rectangle that always faces you
//   tapeBox(G)              a videotape
//
// Nothing in here has writing on it: letters don't survive being turned into dots. Lengths are meters. −z is north, +x is east. What's in the village follows docs/khan/FACTS.md.
import { Mesh, mat4 } from './gl.js';
import { boot, shoe, pair, glove, pillow, mattress, coat, bag, clockFace, limb, at, at as hang, coatOnTape } from './models.js';
import { skin, both, block, bar, tubeOf, turned as lathe, cushion, stamp } from './shape.js';
import { apron, cover as covers, curtain, towel, folded, stuff } from './cloth.js';
import { ironBed, spread, under as sheeting } from './beds.js';
import { ushanka } from './wear.js';
import { payphone, lever, keyplate } from './fixtures.js';
import { roomDoor, casing, doorFace, hingeAt, battenAt, tubeLight, rails, pipeAt, hangerAt, corkAt, sheetAt, extinguisherAt } from './fittings.js';
import { chairOpen } from './gear.js';
import * as I from './indoors.js';

// ───────────────────────── materials ─────────────────────────
const h2 = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 974711) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
// Smooth noise that repeats after p cells, so a texture can be laid end to end.
function vn(x, y, px, py, s) {
  const xi = Math.floor(x); const yi = Math.floor(y); const fx = x - xi; const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx); const v = fy * fy * (3 - 2 * fy);
  const x0 = ((xi % px) + px) % px; const x1 = (x0 + 1) % px; const y0 = ((yi % py) + py) % py; const y1 = (y0 + 1) % py;
  const a = h2(x0, y0, s); const b = h2(x1, y0, s); const c = h2(x0, y1, s); const d = h2(x1, y1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fb = (u, v, p, q, s, o = 4) => { let r = 0; let a = 0.5; for (let i = 0; i < o; i++) { r += a * vn(u * p, v * q, p, q, s + i * 13); p *= 2; q *= 2; a *= 0.5; } return r / (1 - 0.5 ** o); };
const st = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const fr = (x) => x - Math.floor(x);

// Boards lying along u, `n` of them up the tile: gaps, nails at the joints, grain.
function boards(u, v, n, s, { lo = 0.3, hi = 0.5, gap = 0.07, nails = true, grain = 0.22 } = {}) {
  const r = Math.floor(v * n); const f = fr(v * n); const joint = h2(r, 1, s); const d = Math.min(fr(u - joint), fr(joint - u));
  let a = lo + (hi - lo) * h2(r + (fr(u - joint) > 0.5 ? 40 : 0), 2, s) + (fb(u, v, 5, n * 14, s + 3, 3) - 0.5) * grain * 2;
  const knot = h2(r, 7, s); const kd = Math.hypot((fr(u - knot + 0.5) - 0.5) * 9, (f - 0.5) * 1.6); if (kd < 0.5) a *= 0.55 + kd * 0.7;
  if (f < gap) a *= 0.12 + f / gap * 0.35; else if (f < gap * 1.9) a *= 1.22;
  if (f > 1 - gap * 0.6) a *= 0.7;
  if (d < 0.004) a *= 0.2;
  if (nails) for (const q of [0.28, 0.74]) { const e = Math.hypot((d - 0.018) * 256, (f - q) * 256 / n * 1); if (e < 2.1) a = e < 1.3 ? 0.04 : a * 1.3; }
  return a;
}
const RECIPES = {
  fog: { size: 128, raw: true, f: (u, v) => fb(u, v, 4, 4, 91, 4) },
  snow: { m: 5, size: 512, bump: 1.6, raw: true, f: (u, v) => 0.66 + (fb(u, v, 5, 5, 1, 4) - 0.5) * 0.42 + (fb(u, v, 60, 60, 2, 2) - 0.5) * 0.24 + (h2(Math.floor(u * 512), Math.floor(v * 512), 3) > 0.988 ? 0.07 : 0) - 0.09 * st(0.58, 0.72, fb(u, v, 24, 9, 4, 2)) },
  plank: { m: 1.7, size: 512, f: (u, v) => boards(u, v, 9, 11) * (0.75 + 0.5 * fb(u, v, 4, 4, 12, 2)) },
  shed: { m: 1.7, size: 256, f: (u, v) => boards(v, u, 10, 14, { lo: 0.22, hi: 0.4 }) },
  // Wood that's been on fire: split into scales, with ash along the splits.
  burnt: { m: 1.5, size: 512, f(u, v) { const r = Math.floor(v * 8); const f = fr(v * 8); const cu = u * 26 + h2(r, 3, 21) * 9 + fb(u, v, 8, 8, 22, 2) * 3; const e = Math.min(fr(cu), 1 - fr(cu)); let a = 0.13 + 0.15 * h2(Math.floor(cu), r, 23) + (fb(u, v, 10, 40, 24, 3) - 0.5) * 0.16; if (e < 0.09) a *= 0.22; const ash = fb(u, v, 6, 6, 25, 4); if (ash > 0.58) a += (ash - 0.58) * 2.3 * (0.4 + 0.6 * h2(Math.floor(u * 256), Math.floor(v * 256), 26)); if (f < 0.09) a *= 0.2; else if (f < 0.17) a += 0.07; return a; } },
  brick: { m: 1.5, size: 256, f(u, v) { const r = Math.floor(v * 16); const x = u * 6 + (r % 2) * 0.5; const f = fr(v * 16); const g = fr(x); if (f < 0.16 || g < 0.05) return 0.5 + 0.1 * fb(u, v, 40, 40, 31, 2); return (0.2 + 0.18 * h2(Math.floor(x) % 6, r, 32) + (fb(u, v, 30, 30, 33, 3) - 0.5) * 0.18) * (fb(u, v, 4, 4, 34, 3) > 0.6 ? 0.45 : 1); } },
  // Its cracks are as wide as they are everywhere (c over how fast c changes), or they'd run together in blots where it's flat.
  plaster: { m: 3, size: 512, f(u, v) { const F = (a, b) => fb(a, b, 5, 5, 41, 2) + 0.34 * (fb(a, b, 17, 17, 46, 2) - 0.5) + 0.12 * (fb(a, b, 60, 60, 47, 1) - 0.5); const c = F(u, v); let crack = 0; if (Math.abs(c - 0.5) < 0.05) { const g = Math.hypot(F(u + 1 / 512, v) - c, F(u, v + 1 / 512) - c); const on = st(0.565, 0.64, fb(u, v, 4, 4, 44, 2)); crack = (1 - st(0.25, 0.5 + 0.9 * on, Math.abs(c - 0.5) / Math.max(g, 1e-5))) * on * st(0.002, 0.004, g); } return (0.5 + (fb(u, v, 3, 3, 42, 4) - 0.5) * 0.3 + (fb(u, v, 90, 90, 43, 2) - 0.5) * 0.09 + (fb(u, v, 24, 9, 45, 2) - 0.5) * 0.07) * (1 - 0.55 * crack); } },
  lino: { m: 2, size: 512, f(u, v) { const x = Math.floor(u * 6); const y = Math.floor(v * 6); const [a1, b1] = [fr(u * 6), fr(v * 6)]; const e = Math.min(a1, b1, 1 - a1, 1 - b1); const veins = 1 - st(0, 0.05, Math.abs(fb(u, v, (x + y) % 2 ? 16 : 5, (x + y) % 2 ? 5 : 16, 50 + (x * 5 + y) % 7, 3) - 0.5)); const worn = st(0.4, 0.75, fb(u, v, 3, 5, 53, 3)); return ((x + y) % 2 ? 0.31 : 0.43) * (1 - 0.72 * (1 - st(0.004, 0.016, e))) + (h2(x, y, 51) - 0.5) * 0.05 + veins * 0.045 + worn * 0.09 + (fb(u, v, 110, 110, 52, 2) - 0.5) * 0.09 - 0.1 * st(0.62, 0.8, fb(u, v, 4, 4, 54, 3)); } },
  tile: { m: 1.2, size: 256, f(u, v) { const x = Math.floor(u * 8); const y = Math.floor(v * 8); const e = Math.min(fr(u * 8), fr(v * 8), 1 - fr(u * 8), 1 - fr(v * 8)); return e < 0.045 ? 0.2 : 0.62 + (h2(x, y, 121) - 0.5) * 0.12 + (fb(u, v, 6, 6, 122, 3) - 0.5) * 0.22; } },
  floor: { m: 1.6, size: 256, f: (u, v) => boards(v, u, 12, 61, { lo: 0.26, hi: 0.4, gap: 0.05, nails: false, grain: 0.16 }) * (0.8 + 0.35 * fb(u, v, 4, 4, 62, 3)) },
  wood: { m: 0.9, size: 256, f(u, v) { const w = u + 0.02 * (fb(u, v, 3, 3, 72, 2) - 0.5); const ring = Math.abs(fr(fb(w, v, 9, 2, 74, 2) * 5) - 0.5) * 2; return 0.27 + (fb(u, v, 26, 3, 71, 3) - 0.5) * 0.17 + (ring - 0.5) * 0.075 + (fb(u, v, 100, 9, 75, 2) - 0.5) * 0.12 - 0.09 * st(0.68, 0.78, fb(u, v, 90, 7, 76, 1)); } },
  door: { m: 1, size: 256, once: true, f(u, v) { const p = (x0, x1, y0, y1) => { const x = Math.min(u - x0, x1 - u); const y = Math.min(v - y0, y1 - v); const d = Math.min(x, y); return d < 0 ? 0 : d < 0.018 ? -0.17 : d < 0.036 ? 0.12 : -0.03; }; return 0.33 + (fb(u, v, 30, 3, 73, 4) - 0.5) * 0.18 + p(0.14, 0.86, 0.54, 0.92) + p(0.14, 0.86, 0.1, 0.46) - (v < 0.05 ? 0.08 : 0); } },
  iron: { m: 0.6, size: 256, k: 1, f: (u, v) => 0.165 + (fb(u, v, 4, 4, 81, 3) - 0.5) * 0.07 + (fb(u, v, 70, 70, 82, 2) - 0.5) * 0.09 + 0.09 * st(0.8, 0.9, fb(u, v, 60, 3, 84, 1)) * st(0.45, 0.7, fb(u, v, 5, 5, 85, 2)) - 0.07 * st(0.66, 0.78, fb(u, v, 12, 12, 87, 3)) },
  sheet: { m: 1.4, size: 256, f: (u, v) => 0.3 + 0.17 * Math.sin(u * Math.PI * 2 * 16) + (fb(u, v, 5, 9, 83, 4) - 0.5) * 0.36 },
  cloth: { m: 0.5, size: 256, k: 1, f: (u, v) => 0.62 + (fb(u, v, 3, 4, 86, 3) - 0.5) * 0.1 + (fb(u, v, 5, 128, 90, 1) - 0.5) * 0.13 + (fb(u, v, 128, 5, 92, 1) - 0.5) * 0.13 + ((Math.floor(u * 256) + Math.floor(v * 256)) % 2 - 0.5) * 0.06 },
  ice: { m: 1, size: 256, f: (u, v) => 0.86 + (fb(u, v, 20, 3, 88, 3) - 0.5) * 0.5 },
  straw: { m: 0.8, size: 256, f: (u, v) => 0.2 + 0.5 * st(0.5, 0.7, fb(u, v, 50, 6, 89, 3)) },
  asphalt: { m: 2.4, size: 512, k: 1.2, f: (u, v) => 0.17 + (fb(u, v, 120, 120, 95, 2) - 0.5) * 0.2 + 0.17 * st(0.7, 0.85, fb(u, v, 150, 150, 94, 1)) + (fb(u, v, 4, 4, 96, 3) - 0.5) * 0.09 },
  // What boots and bags are made of, sheep's wool, painted metal, and grass that's been cut for a race.
  leather: { m: 0.3, size: 256, k: 1, f(u, v) { const c = fb(u, v, 7, 7, 101, 3); return 0.23 + (c - 0.5) * 0.07 + (fb(u, v, 84, 84, 102, 2) - 0.5) * 0.14 - 0.08 * (1 - st(0, 0.035, Math.abs(fb(u, v, 11, 5, 104, 3) - 0.5))) * st(0.45, 0.65, c) + 0.05 * st(0.62, 0.8, fb(u, v, 9, 26, 103, 2)); } },
  felt: { m: 0.4, size: 256, k: 1, f: (u, v) => 0.33 + (fb(u, v, 5, 5, 106, 2) - 0.5) * 0.08 + (fb(u, v, 50, 90, 107, 2) - 0.5) * 0.15 + (fb(u, v, 128, 60, 105, 1) - 0.5) * 0.12 },
  fleece: { m: 0.2, size: 256, k: 1, f(u, v) { const N = 13; const [x, y] = [u * N + 0.5 * (fb(u, v, 7, 7, 108, 2) - 0.5), v * N + 0.5 * (fb(u, v, 7, 7, 109, 2) - 0.5)]; let [d, a, t] = [9, 0, 0]; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const [cx, cy] = [Math.floor(x) + i, Math.floor(y) + j]; const [mx, my] = [((cx % N) + N) % N, ((cy % N) + N) % N]; const [e, g] = [cx + 0.15 + 0.7 * h2(mx, my, 110) - x, cy + 0.15 + 0.7 * h2(mx, my, 113) - y]; const q = Math.hypot(e, g); if (q < d) { d = q; a = Math.atan2(g, e); t = h2(mx, my, 114); } } return 0.8 - 0.42 * d * d + 0.045 * Math.sin(d * 21 + a + t * 6) + 0.06 * (t - 0.5); } },
  enamel: { m: 1.2, size: 256, k: 1, f(u, v) { const c = fb(u, v, 24, 24, 112, 3); return 0.42 + (fb(u, v, 4, 4, 111, 3) - 0.5) * 0.06 + (fb(u, v, 90, 90, 114, 1) - 0.5) * 0.025 - 0.24 * st(0.79, 0.82, c) + 0.05 * st(0.765, 0.79, c); } },
  turf: { m: 2.4, size: 512, bump: 0.8, f: (u, v) => 0.3 + (fb(u, v, 6, 6, 115, 3) - 0.5) * 0.18 + (fb(u, v, 90, 34, 116, 2) - 0.5) * 0.5 - 0.16 * st(0.62, 0.75, fb(u, v, 26, 26, 117, 2)) },
  sand: { m: 3, size: 256, f: (u, v) => 0.4 + (fb(u, v, 5, 5, 118, 3) - 0.5) * 0.14 + (fb(u, v, 80, 80, 119, 2) - 0.5) * 0.22 },
  paper: { size: 64, once: true, f: (u, v) => (u > 0.12 && u < 0.86 && fr(v * 11) < 0.35 && h2(Math.floor(u * 14), Math.floor(v * 11), 97) > 0.2 && v < 0.88 ? 0.28 : 0.86) },
  // A blackboard that's been wiped more than it's been washed, a fence made of wire (where there isn't any wire you can see through it), the way it
  // looks out of a window at night, and glass that's been frozen.
  slate: { m: 3, size: 256, f: (u, v) => 0.075 + 0.16 * st(0.42, 0.75, fb(u, v, 3, 7, 131, 4)) + (fb(u, v, 5, 34, 132, 3) - 0.5) * 0.07 },
  link: { m: 0.56, wire: true },
  night: { size: 256, once: true, mode: 1, raw: true, f(u, v) { const top = 0.2 + 0.07 * fb(u, 0.5, 5, 1, 135, 3) + 0.1 * fb(u, 0.5, 34, 1, 136, 3); return v < top ? 0.012 : (0.012 + 0.165 * Math.exp(-(v - top) * 3.4) * (0.7 + 0.6 * fb(u, v, 5, 4, 137, 4))) * (1 - st(0.55, 0.98, v)); } },
  frost: { m: 0.9, size: 256, f: (u, v) => 0.42 + (fb(u, v, 5, 5, 138, 4) - 0.5) * 0.5 + (Math.abs(fb(u, v, 9, 9, 139, 3) - 0.5) < 0.02 ? 0.2 : 0) },
  // The backs of books on a shelf: how thick each one is, how tall, and how old.
  books: { m: 0.9, size: 256, raw: true, f(u, v) { const n = 30; const x = u * n + 0.35 * Math.sin(u * 6.2832 * 3); const i = Math.floor(x); const g = fr(x); const h = h2(((i % n) + n) % n, 1, 141); const tall = 0.72 + 0.26 * h2(((i % n) + n) % n, 2, 142); if (v > tall || g < 0.07) return 0.03; const band = Math.abs(v - 0.62) < 0.02 || Math.abs(v - 0.16) < 0.014 ? 0.13 : 0; return Math.max(0.03, (0.12 + 0.34 * h * h + band) * (g < 0.2 || g > 0.9 ? 0.6 : 1) + (fb(u, v, 20, 20, 143, 2) - 0.5) * 0.1); } },
  // Paint, plastic and whatever else is one color. It's never quite even.
  white: { m: 0.5, size: 128, k: 1, f: (u, v) => 0.985 - 0.05 * fb(u, v, 5, 5, 151, 3) - 0.035 * fb(u, v, 60, 60, 152, 1) }, dark: { m: 0.5, size: 128, k: 1, f: (u, v) => 0.027 + 0.012 * (fb(u, v, 6, 6, 153, 2) - 0.5) + 0.016 * (fb(u, v, 64, 64, 154, 1) - 0.3) }, gray: { m: 0.5, size: 128, k: 1, f: (u, v) => 0.45 + 0.05 * (fb(u, v, 5, 5, 155, 3) - 0.5) + 0.03 * (fb(u, v, 60, 60, 156, 1) - 0.5) },
  // Rubber and what soles are made of, cardboard, porcelain, sheets and pillowcases, wool that's been knitted, chrome, brass, rope, and wood with varnish on it.
  rubber: { m: 0.2, size: 128, k: 1, f: (u, v) => 0.075 + 0.05 * (fb(u, v, 64, 64, 161, 1) - 0.5) + 0.03 * (fb(u, v, 6, 6, 162, 3) - 0.5) }, card: { m: 0.8, size: 256, k: 1, f: (u, v) => 0.4 + 0.045 * Math.sin(v * 6.2832 * 96) + 0.09 * (fb(u, v, 30, 60, 163, 2) - 0.5) + 0.09 * (fb(u, v, 4, 4, 164, 3) - 0.5) }, glaze: { m: 0.8, size: 128, k: 1, f: (u, v) => 0.86 + 0.04 * (fb(u, v, 5, 5, 165, 3) - 0.5) - 0.2 * (1 - st(0, 0.012, Math.abs(fb(u, v, 7, 7, 166, 3) - 0.5))) * st(0.58, 0.7, fb(u, v, 3, 3, 167, 2)) },
  linen: { m: 0.36, size: 256, k: 1, f: (u, v) => 0.8 + 0.05 * (fb(u, v, 4, 4, 171, 2) - 0.5) + 0.12 * (fb(u, v, 6, 128, 172, 1) - 0.5) + 0.12 * (fb(u, v, 128, 6, 173, 1) - 0.5) }, knit: { m: 0.2, size: 256, k: 1, f(u, v) { const n = 22; const x = fr(u * n) - 0.5; const y = fr(v * n * 1.25 + Math.abs(x) * 1.1); const q = Math.min(Math.abs(Math.abs(x) - 0.24) / 0.24, 1); return 0.62 - 0.3 * q * q - 0.24 * (2 * Math.abs(y - 0.5)) ** 4 + 0.08 * (fb(u, v, 90, 90, 174, 1) - 0.5); } },
  chrome: { m: 0.5, size: 128, k: 1, f: (u, v) => 0.3 + 0.05 * (fb(u, v, 4, 4, 175, 3) - 0.5) - 0.1 * st(0.74, 0.84, fb(u, v, 30, 30, 176, 2)) }, brass: { m: 0.4, size: 128, k: 1, f: (u, v) => 0.33 + 0.14 * (fb(u, v, 5, 5, 177, 4) - 0.5) + 0.04 * (fb(u, v, 60, 60, 178, 1) - 0.5) }, rope: { m: 0.05, size: 64, k: 1, f: (u, v) => { const t = fr((u + v) * 4); return 0.24 + 0.42 * Math.sin(t * Math.PI) ** 0.8 + 0.08 * (fb(u, v, 30, 30, 179, 1) - 0.5); } },
  varnish: { m: 0.9, size: 256, k: 1, f(u, v) { const ring = Math.abs(fr(fb(u + 0.03 * fb(u, v, 3, 3, 181, 2), v, 7, 2, 182, 2) * 6) - 0.5) * 2; return 0.25 + 0.09 * (ring - 0.5) + 0.09 * (fb(u, v, 30, 3, 183, 3) - 0.5) + 0.05 * (fb(u, v, 100, 9, 184, 1) - 0.5); } },
  glow: { size: 4, mode: 1, gain: 2.4, f: () => 1 },
  sky: { size: 4, mode: 4, f: () => 0 },
  fire: { size: 4, mode: 2, gain: 1.6, f: () => 1 },
  black: { size: 4, f: () => 0 },
  // No light gets onto it, and there's no haze in front of it, either.
  ink: { size: 4, mode: 3, f: () => 0 },
  screen: { size: 64, once: true, mode: 1, raw: true, f: (u, v) => 0.8 - 0.42 * ((u - 0.5) ** 2 + (v - 0.5) ** 2) * 2 - (Math.floor(v * 64) % 2) * 0.1 },
};
// What it's like to the touch: how deep its grain is in meters (less than nothing if what's lighter is further down), how much a lamp shines in it, and how rough that is (0 a mirror, 1 chalk).
const SKIN = {
  plank: [0.012, 0.03, 0.6], shed: [0.012, 0, 1], burnt: [0.016, 0.05, 0.5], brick: [-0.009, 0, 1], plaster: [0.012, 0, 1], lino: [0.0012, 0.16, 0.33], tile: [0.004, 0.5, 0.22], floor: [0.006, 0.12, 0.42], wood: [0.0035, 0.12, 0.45], door: [0.012, 0.1, 0.45],
  iron: [0.0014, 0.55, 0.36], sheet: [0.02, 0.3, 0.45], cloth: [0.0035, 0, 1], ice: [0.006, 0.7, 0.16], straw: [0.006, 0, 1], asphalt: [0.008, 0.04, 0.6], leather: [0.0024, 0.34, 0.36], felt: [0.0022, 0, 1], fleece: [0.012, 0, 1], enamel: [0.0012, 0.35, 0.3],
  rubber: [0.0012, 0.1, 0.5], card: [0.0015, 0, 1], glaze: [0.0006, 0.9, 0.12], linen: [0.0028, 0, 1], knit: [0.005, 0, 1], chrome: [0, 1.5, 0.16], brass: [0.0008, 0.9, 0.26], rope: [0.003, 0, 1], varnish: [0.0008, 0.45, 0.24],
  sand: [0.006, 0, 1], slate: [0.001, 0.05, 0.6], frost: [0.004, 0.3, 0.3], books: [0.012, 0.08, 0.5], white: [0.0006, 0.1, 0.45], dark: [0.004, 0.22, 0.38], gray: [0.0008, 0.18, 0.4], paper: [0, 0.03, 0.6],
};
// Meters a material covers before it repeats.
const SCALE = Object.fromEntries(Object.entries(RECIPES).map(([k, r]) => [k, r.m || 1]));

const cache = new Map();
// Marks on the ground: how dark, and how much of it (gray + alpha).
function mark(name) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); const im = g.createImageData(64, 128);
  const el = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
  for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) {
    let a = 0;
    if (name === 'boot') { const d = Math.min(el(x, y, 32, 40, 21, 34), el(x, y, 32, 98, 16, 22), Math.abs(x - 32) < 12 && y > 50 && y < 96 ? 0.9 : 9); a = d < 1 ? 1 - d * 0.35 : 0; if (a && y % 12 < 4 && d < 0.8) a *= 0.72; }
    else if (name === 'bare') { let d = Math.min(el(x, y, 31, 52, 19, 22), el(x, y, 34, 98, 14, 20), Math.abs(x - 38) < 8 && y > 50 && y < 98 ? 0.8 : 9); [[17, 22, 7, 10], [30, 17, 5, 7], [40, 19, 5, 6], [48, 25, 4, 6], [53, 33, 4, 5]].forEach((t) => { d = Math.min(d, el(x, y, ...t)); }); a = d < 1 ? 1 - d * 0.3 : 0; }
    else { const d = el(x, y, 32, 64, 32, 64); a = d < 1 ? (1 - d) ** 1.2 : 0; }  // a soft shadow
    const v = name === 'shade' ? 20 : 10;
    im.data.set([v, v, v, Math.round(Math.min(1, a * 1.15) * 245)], (y * 64 + x) * 4);
  }
  g.putImageData(im, 0, 0);
  return { canvas: c, once: true };
}
// Two wires crossing each other on a slant, over and over.
function wire() {
  const N = 128; const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); const im = g.createImageData(N, N); const k = 8;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const e = (t) => Math.min(fr(t), 1 - fr(t)); const d = Math.min(e((x + y) * k / N), e((x - y + N) * k / N)); const on = d < 0.085; const v = on ? 120 - d * 500 : 90; im.data.set([v, v, v, on ? 255 : 0], (y * N + x) * 4); }
  g.putImageData(im, 0, 0); return { canvas: c };
}
// A few rows of one at a time, so it can be stopped in the middle and somebody else gets a turn.
const half = new Map();
function* work(name) {
  let out;
  if (['boot', 'bare', 'shade'].includes(name)) out = mark(name); else if (RECIPES[name]?.wire) out = wire();
  else {
    const R = RECIPES[name] || (name.endsWith('~') ? RECIPES.black : RECIPES.gray); const N = R.size; const data = new Uint8Array(N * N);
    for (let y = 0; y < N; y++) { for (let x = 0; x < N; x++) data[y * N + x] = Math.max(0, Math.min(255, Math.round(R.f(x / N, y / N) * 255))); if (y % 8 === 7) yield; }
    if (!R.raw && N > 16) { let mean = 0; for (const v of data) mean += v; mean /= data.length; for (let i = 0; i < data.length; i++) data[i] = Math.max(0, Math.min(255, mean + (data[i] - mean) * (R.k || 1.55))); }
    out = { size: N, data, bump: R.bump || 0, once: !!R.once, mode: R.mode || 0, gain: R.gain ?? 1, skin: SKIN[name] };
  }
  half.delete(name); cache.set(name, out);
}
export function textures(name) { if (cache.has(name)) return cache.get(name); const w = half.get(name) || work(name); while (!w.next().done); return cache.get(name); }

// The materials take about two seconds to work out the first time. This does them a little at a time, while nothing's happening.
export function prepare() {
  const names = Object.keys(RECIPES).filter((n) => !cache.has(n)); const later = window.requestIdleCallback || ((f) => setTimeout(f, 60));
  const step = () => { const t0 = performance.now(); while (performance.now() - t0 < 7) { while (names.length && cache.has(names[0])) names.shift(); const n = names[0]; if (!n) return; if (!half.has(n)) half.set(n, work(n)); half.get(n).next(); } later(step); };
  later(step);
}

export const mesh = () => new Mesh(SCALE);
export const seeded = (s) => { let x = s >>> 0; return () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; };
// Local to world, for things built out of many boxes.
export const frame = (x, z, ry) => { const c = Math.cos(ry); const s = Math.sin(ry); return (a, b) => [x + a * c + b * s, z - a * s + b * c]; };

// ───────────────────────── small things ─────────────────────────
export function bucket(m, x, y, z, r, { tip = 0, ry = 0, ice = true } = {}) {
  m.tube('iron', x, y + r, z, r * 0.8, r * 2, { r2: r, seg: 10, rz: tip, ry, inside: true, sh: 1.8 });
  if (ice && !tip) m.tube('ice', x, y + r * 1.75, z, r * 0.92, 0.03, { seg: 10 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; m.box('iron', x + Math.cos(a) * r, y + r * 2 + Math.sin(a) * r * 0.5, z, 0.05, 0.015, 0.015, { rz: a + 1.57, sh: 1.6 }); }
}
// A winter hat, and a bed made of iron (wear.js, beds.js). mat: 'enamel', and it's been painted. The burnt ones and the rusty ones are only iron.
export function hat(m, x, y, z, ry = 0) { stamp(m, 'wear hat', hang(x, y, z, ry), (q, P) => ushanka(q, P), { sh: 0.75 }); }
export function bedFrame(m, x, y, z, ry, { mat = 'iron', w = 0.9, l = 1.95 } = {}) { stamp(m, `beds frame ${[mat, w, l]}`, hang(x, y, z, ry), (q, P) => ironBed(q, P, { mat, w, l })); }
// The seat's been hollowed out a little, the back legs lean, and both of the boards in the back are bent.
export function chair(m, x, y, z, ry, k = 1, mat = 'wood', sh = 1) {
  stamp(m, `chair ${mat}`, at(x, y, z, ry, 0, 0, k), (q, P) => {
    const edge = [0, 0.012, 0.035, 0.1, 0.22, 0.36, 0.5, 0.64, 0.78, 0.9, 0.965, 0.988, 1]; const drop = (t) => { const e = Math.min(t, 1 - t); return e < 0.03 ? 1 - Math.sqrt(1 - (1 - e / 0.03) ** 2) : 0; }; const wide = (v) => 0.4 - 0.03 * (1 - v); const dip = (u, v) => 0.009 * Math.exp(-(((u - 0.5) / 0.26) ** 2) - ((v - 0.46) / 0.3) ** 2);
    const seat = (u, v) => [(u - 0.5) * wide(v), 0.46 - dip(u, v) - 0.009 * Math.max(drop(u), drop(v)), (v - 0.5) * 0.4]; skin(q, mat, P, seat, 0, 0, { us: edge, vs: edge, sh: (u, v) => 1.05 - 14 * dip(u, v), uv: (u, v) => [u * 0.4, v * 0.4] });
    for (const [f, o] of [[(t, w) => [(t - 0.5) * wide(1), 0.451 - w * 0.028, 0.2], 0.95], [(t, w) => [(t - 0.5) * wide(0), 0.451 - w * 0.028, -0.2], 0.8], [(t, w) => [-wide(t) / 2, 0.451 - w * 0.028, (t - 0.5) * 0.4], 0.85], [(t, w) => [wide(t) / 2, 0.451 - w * 0.028, (t - 0.5) * 0.4], 0.85]]) skin(q, mat, P, f, 4, 1, { sh: o, uv: (u, v) => [v * 0.03, u * 0.4] }); q.box('wood', 0, 0.42, 0, 0.36, 0.006, 0.37, { sh: 0.35, faces: 'b' });
    for (const e of [-1, 1]) {
      bar(q, mat, P, [[e * 0.168, 0, 0.176], [e * 0.166, 0.2, 0.172], [e * 0.164, 0.43, 0.17]], 0.034, 0.034, { sh: 0.95, up: [0, 0, 1], taper: (t) => 0.8 + 0.2 * t }); bar(q, mat, P, [[e * 0.166, 0, -0.205], [e * 0.166, 0.22, -0.182], [e * 0.165, 0.45, -0.176], [e * 0.165, 0.62, -0.188], [e * 0.166, 0.8, -0.212], [e * 0.166, 0.9, -0.228]], 0.03, 0.036, { sh: 0.95, up: [1, 0, 0] });
      tubeOf(q, mat, P, [[e * 0.166, 0.17, -0.18], [e * 0.166, 0.172, 0.165]], 0.0095, { sh: 0.85, n: 7 }); block(q, mat, P, 0.02, 0.045, 0.31, { a: e * 0.163, b: 0.4, c: 0, r: 0.003, sh: 0.7, skip: 't' });
      for (const [b, c] of [[0.8, -0.188], [0.62, -0.164]]) lathe(q, 'iron', P, [[0, 0.0042], [0.0012, 0.004], [0.002, 0.002]], { axis: 'z', a: e * 0.158, b, c: c - 0.006, seg: 8, sh: 2.4, caps: '1' });
    }
    for (const c of [-0.17, 0.165]) block(q, mat, P, 0.3, 0.045, 0.02, { b: 0.4, c, r: 0.003, sh: 0.75, skip: 't' }); tubeOf(q, mat, P, [[-0.166, 0.24, 0.17], [0.166, 0.24, 0.17]], 0.0095, { sh: 0.9, n: 7 });
    for (const [b, h, c] of [[0.8, 0.13, -0.205], [0.62, 0.05, -0.18]]) both(q, mat, P, (u, v) => { const e = 2 * u - 1; return [e * 0.152, b + (v - 0.5) * h * (1 - 0.07 * e * e), c - 0.022 * (1 - e * e) - (v - 0.5) * h * 0.12]; }, 8, 2, 0.013, { sh: 1.05, dim: 0.9, uv: (u, v) => [v * h, u * 0.32], rim: 'ns' });
  }, { sh });
}
export function tableAt(m, x, y, z, w, d, { ry = 0, mat = 'wood', h = 0.72, sh = 1 } = {}) {
  stamp(m, `indoors table ${[w, d, h, mat]}`, at(x, y, z, ry), (q, P) => I.top(q, P, w, d, h, mat), { sh }); // its top's at h + 0.025
}
// A bare tree: a trunk that keeps forking.
export function tree(m, x, y, z, k, r) {
  const go = (p, d, l, w, n) => { const e = [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l]; const mid = p.map((v, i) => (v + e[i]) / 2);
    m.box('wood', mid[0], mid[1], mid[2], w, l * 1.04, w, { rx: Math.atan2(d[2], Math.hypot(d[0], d[1])), rz: -Math.atan2(d[0], d[1]), sh: 0.5, faces: 'nsew' });
    if (n) for (let i = 0; i < (n > 2 ? 2 : 3); i++) { const q = [d[0] + (r() - 0.5) * 1.3, d[1] + (r() - 0.35) * 0.7, d[2] + (r() - 0.5) * 1.3]; const s = Math.hypot(...q); go(e, q.map((v) => v / s), l * (0.62 + r() * 0.2), w * 0.62, n - 1); } };
  go([x, y, z], [0.04, 1, 0.02], k, 0.26, 4);
}

// ───────────────────────── the village ─────────────────────────
export const SPOT = { start: [-2.1, 2.7], door: [0, -3.2], pump: [-30, -40], house: [35, -46], church: [2, -52] };
// Where each thing with a line of its own is, by a word in the line: x, z, how near, and whether she has to be looking.
export const THINGS = [
  [/gatepost/i, 0, -9, 3.8, true], [/tire/i, 19, -13, 3.4, true], [/battery/i, -17, -25, 2.8, true], [/wall/i, 30.8, -54.5, 4, true], [/bed frame/i, 16.5, -40, 3.4, true],
  [/shoe/i, 29.5, -38.5, 2.8, true], [/glove/i, -6, -34, 2.8, true], [/warm/i, -2.2, -50, 4, false], [/pump/i, -30, -40, 6.5, true], [/house/i, 33.5, -46, 8.5, true],
];
const TURN = -1.12; // the way the church's back wall faces, from north toward the last house
const hills = (x, z) => 0.17 * Math.sin(x * 0.31) * Math.cos(z * 0.27) + 0.07 * Math.sin(x * 0.9 + z * 0.7) + 0.1 * Math.sin(x * 0.11 + 1) * Math.sin(z * 0.13); let ground = hills;

// What's left of one house: charred walls, down to whatever height they stopped burning at.
function ruin(m, r, x, z, ry, w, d, { mat = 'burnt', pipe = true, low = 0 } = {}) {
  const L = frame(x, z, ry); const y = ground(x, z); const gapSide = Math.floor(r() * 4); const high = []; // where a wall's still up
  [[0, d / 2, w, 0], [w / 2, 0, d, Math.PI / 2], [0, -d / 2, w, Math.PI], [-w / 2, 0, d, -Math.PI / 2]].forEach(([a, b, len, turn], side) => {
    const n = Math.max(3, Math.round(len / 0.85)); const step = len / n; let hh = 0.3 + r() * 1.7; const gap = side === gapSide ? 1 + Math.floor(r() * (n - 2)) : -1;
    let run = null; const end = () => { if (run) { const mid = (run[0] + run[1]) / 2; const [X, Z] = P(mid); m.walls.push({ x: X, z: Z, hw: (run[1] - run[0]) / 2, hd: 0.14, ry: ry + turn }); } run = null; };
    const P = (q) => { const c = Math.cos(turn); const s = Math.sin(turn); return L(a + q * c, b - q * s); };
    for (let i = 0; i < n; i++) {
      hh = Math.max(0.14, Math.min(2.5, hh + (r() - 0.53) * 1.15)); const q = -len / 2 + (i + 0.5) * step;
      if (i === gap) { end(); continue; }
      const H = low ? Math.min(hh, low) : hh; const [X, Z] = P(q);
      m.box(mat, X, y + H / 2 - 0.15, Z, step * 1.01, H + 0.3, 0.2, { ry: ry + turn, foot: 0.55, sh: 0.85 + r() * 0.4 });
      if (H < 1.9 && r() < 0.8) m.cap(X, y + H, Z, step, 0.22, 0.05 + r() * 0.06, { ry: ry + turn });
      if (H > 0.42) { run ||= [q - step / 2, 0]; run[1] = q + step / 2; } else end();
      if (H > 1 && Math.abs(q) < len / 2 - 0.5) { const na = Math.sin(turn); const nb = Math.cos(turn); high.push({ a: a + q * Math.cos(turn), b: b - q * Math.sin(turn), na, nb, H }); }
    }
    end();
    if (side !== gapSide && r() < 0.75) { const [X, Z] = P(0); const c = [X + (X - x) * 0.05, Z + (Z - z) * 0.05]; m.drift('snow', c[0], c[1], len * 0.9, 1.1 + r(), 0.35 + r() * 0.45, { ry: ry + turn, y: y - 0.02 }); }
  });
  for (const a of [-1, 1]) for (const b of [-1, 1]) if (r() < 0.75) { const [X, Z] = L(a * w / 2, b * d / 2); const H = 0.8 + r() * 1.9; m.box(mat, X, y + H / 2 - 0.2, Z, 0.2, H + 0.4, 0.2, { ry, rz: (r() - 0.5) * 0.1, rx: (r() - 0.5) * 0.1, foot: 0.6 }); }
  // What's in it has to fit in between: discs, in the house's own meters.
  const taken = []; const inside = (p, q, k) => Math.abs(p) < w / 2 - 0.16 - k && Math.abs(q) < d / 2 - 0.16 - k;
  const fits = (list) => list.every(([p, q, k]) => inside(p, q, k) && taken.every((o) => Math.hypot(p - o[0], q - o[1]) > k + o[2]));
  const down = (p, q) => ground(...L(p, q)) - 0.03; // the snow's drawn in big triangles, so everything sinks into it a little
  // shape(p, q, turn) → its discs. Up to 24 tries, and then it isn't there.
  const spot = (shape) => { for (let i = 0; i < 24; i++) { const p = (r() - 0.5) * w; const q = (r() - 0.5) * d; const turn = r() * 6.283; const list = shape(p, q, turn); if (fits(list)) { taken.push(...list); return [p, q, turn]; } } return null; };
  const line = (p, q, turn, l, k) => Array.from({ length: Math.max(2, Math.ceil(l / k)) }, (_, i) => { const o = (i / (Math.ceil(l / k) - 1 || 1) - 0.5) * (l - k); return [p + Math.sin(turn) * o, q + Math.cos(turn) * o, k]; });
  if (pipe) {
    const k = spot((p, q) => [[p * 0.5, q * 0.5, 0.62]]); const [p, q] = k ? [k[0] * 0.5, k[1] * 0.5] : [0, 0]; const [X, Z] = L(p, q); const g = down(p, q); const H = 1.9 + r() * 1.5; const lean = (r() - 0.5) * 0.1;
    m.box('brick', X, g + 0.45, Z, 0.95, 1, 0.75, { ry, foot: 0.6, solid: true }); { const [a, b] = L(p, q + 0.38); m.box('dark', a, g + 0.33, b, 0.3, 0.28, 0.02, { ry }); }
    const top = g + 0.95; m.tube('iron', X - Math.sin(lean) * H * 0.5, top + H / 2 - 0.02, Z, 0.085, H, { rz: lean, sh: 1.9, seg: 8 }); m.tube('iron', X - Math.sin(lean) * H, top + H - 0.01, Z, 0.16, 0.07, { r2: 0.05, sh: 1.6, seg: 8 });
    for (const s of [-1, 1]) { const [a, b] = L(p + s * 0.29, q); m.cap(a, top, b, 0.36, 0.75, 0.05, { ry }); }
  }
  const got = r();
  if (got < 0.32) { const k = spot((p, q, turn) => line(p, q, turn, 2.1, 0.52)); if (k) { const [X, Z] = L(k[0], k[1]); bedFrame(m, X, down(k[0], k[1]), Z, ry + k[2]); } } else if (got < 0.52) { const k = spot((p, q) => [[p, q, 0.34]]); if (k) { const [X, Z] = L(k[0], k[1]); chair(m, X, down(k[0], k[1]), Z, k[2], 1, 'burnt', 1.4); } } else if (got < 0.7) { const k = spot((p, q) => [[p, q, 0.24]]); if (k) { const [X, Z] = L(k[0], k[1]); bucket(m, X, down(k[0], k[1]), Z, 0.16, { tip: 1.3, ry: k[2] }); } } else if (got < 0.82) { const k = spot((p, q) => [[p, q, 0.44]]); if (k) { const [X, Z] = L(k[0], k[1]); m.tube('iron', X, down(k[0], k[1]) + 0.08, Z, 0.34, 0.16, { r2: 0.42, inside: true, sh: 1.8, seg: 12 }); } }
  // Roof beams that came down: lying where they fell, or with one end still up on a wall that's high enough.
  for (let i = 0, n = 2 + Math.floor(r() * 3); i < n; i++) {
    const tall = high.filter((o) => !o.used); const hold = r() < 0.6 && tall.length ? tall[Math.floor(r() * tall.length)] : null;
    if (hold) {
      const l = 1.5 + r() * 0.9; const [p, q] = [hold.a - hold.na * l, hold.b - hold.nb * l]; const way = Math.atan2(hold.na, hold.nb); const list = line((p + hold.a - hold.na * 0.4) / 2, (q + hold.b - hold.nb * 0.4) / 2, way, l - 0.4, 0.12);
      if (!fits(list)) continue; taken.push(...list); hold.used = true;
      const [x0, z0] = L(p, q); const [x1, z1] = L(hold.a - hold.na * 0.18, hold.b - hold.nb * 0.18); const y0 = down(p, q) + 0.04; const y1 = y + hold.H - 0.32; const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
      m.box(mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0.14, 0.15, len, { ry: Math.atan2(x1 - x0, z1 - z0), rx: -Math.asin((y1 - y0) / len), sh: 1.1 });
    } else { const l = 1.3 + r() * 1.3; const k = spot((p, q, turn) => line(p, q, turn, l, 0.13)); if (k) { const [X, Z] = L(k[0], k[1]); m.box(mat, X, down(k[0], k[1]) + 0.07, Z, 0.14, 0.16, l, { ry: ry + k[2], sh: 1.1 }); } }
  }
  for (let i = 0; i < 6; i++) { const [ww, dd] = [0.12 + r() * 0.36, 0.1 + r() * 0.18]; const k = spot((p, q) => [[p, q, Math.hypot(ww, dd) / 2]]); if (k) { const [X, Z] = L(k[0], k[1]); m.box(mat, X, down(k[0], k[1]) + 0.04, Z, ww, 0.1 + r() * 0.08, dd, { ry: k[2], sh: 1.2 }); } }
}

const HOUSES = [
  [-11, -9, 0.1, 5, 4], [-22, -6, -0.2, 5.4, 4.2], [-34, -10, 0.15, 5, 4], [-42, -20, 0.5, 5, 4.4], [-13, -20.5, -0.12, 4.6, 4], [-27, -19, 0.2, 5.2, 4], [-39, -31, -0.1, 5, 4], [-20, -31, 0.34, 5, 4.2],
  [-41, -47, 0.2, 5, 4], [-20, -47, -0.3, 5.2, 4], [-31, -56, 0.05, 5, 4.2], [-13, -61, 0.2, 5, 4], [-42, -61, -0.24, 4.8, 4], [-10.5, -39.5, 0.1, 4.6, 3.8],
  [11, -8, -0.1, 5, 4], [22, -7, 0.22, 5, 4.2], [34, -11, -0.15, 5.4, 4], [43, -21, 0.1, 4.8, 4], [12.5, -21, 0.18, 5, 4], [27, -21, -0.2, 5, 4], [39, -33, 0.12, 5, 4], [22, -33, -0.08, 5.2, 4], [12, -32.5, 0.25, 4.6, 4],
  [23, -58, 0.1, 5, 4], [35, -60, -0.12, 5, 4], [44, -56, 0.3, 4.6, 4],
];

function fence(m, x0, z0, x1, z1, r, { broken = 0, solid = true, ends = true } = {}) {
  const len = Math.hypot(x1 - x0, z1 - z0); const ry = -Math.atan2(z1 - z0, x1 - x0); const n = Math.round(len / 2.2);
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; const z = z0 + (z1 - z0) * i / n; const y = ground(x, z); const post = r() >= broken * 0.5 && (ends || (i && i < n)); if (post) { m.box('wood', x, y + 0.55, z, 0.11, 1.3, 0.11, { ry, rz: (r() - 0.5) * 0.12, foot: 0.6, sh: 1.1 }); m.cap(x, y + 1.19, z, 0.12, 0.12, 0.05); }
    if (i < n) for (const q of [0.5, 0.95]) if (r() > broken) { const X = x0 + (x1 - x0) * (i + 0.5) / n; const Z = z0 + (z1 - z0) * (i + 0.5) / n; const Y = (y + ground(x0 + (x1 - x0) * (i + 1) / n, z0 + (z1 - z0) * (i + 1) / n)) / 2; m.box('wood', X, Y + q, Z, len / n, 0.09, 0.05, { ry, rz: (r() - 0.5) * 0.06, sh: 1.05 }); m.cap(X, Y + q + 0.045, Z, len / n, 0.06, 0.03, { ry }); } }
  if (solid) m.walls.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: len / 2, hd: 0.12, ry });
}

// For the nights that have a village of their own (blizzard.js, lake.js): the houses and the fences, on ground that isn't this one.
export const onGround = (g, fn) => { const was = ground; ground = g; try { return fn(); } finally { ground = was; } };
export { ruin, fence };

// opts: { id: 'pump' | 'house' | 'church' } → the place, with `then`: how it was, which only the camera sees. On the
// church night the church is standing there with nothing wrong with it, and its door isn't out by the table.
// A piece of the road that her house is on, and it goes on into itself: the far end of it's the same as the near one, every ROW
// meters (row.js). Everything's drawn five times over.
export const ROW = 34;
export function row(G) {
  const w = Math.PI * 2 / ROW; const hilly = (x, z) => 0.15 * Math.sin(x * 0.31) * Math.cos(z * w) + 0.06 * Math.sin(x * 0.9 + z * w * 3) + 0.06 * Math.sin(x * 0.4) * Math.sin(z * w * 2); ground = hilly;
  try {
    const r = seeded(411); const m = mesh(); const l = m.list('snow'); const S = SCALE.snow; const n = 28; const step = ROW / n; const X = 46; const tone = (x, z) => 1 - 0.16 * Math.exp(-(((x - Math.sin(z * w) * 0.7) / 1.4) ** 2));
    const pt = (x, z) => { const e = 0.3; const a = hilly(x - e, z) - hilly(x + e, z); const b = hilly(x, z - e) - hilly(x, z + e); const k = Math.hypot(a, 2 * e, b); return [x, hilly(x, z), z, a / k, 2 * e / k, b / k, x / S, z * Math.round(ROW / S) / ROW, tone(x, z)]; };
    for (let x = -X; x < X; x += step) for (let i = 0; i < n; i++) { const z = -i * step; const [a, b, c, d] = [pt(x, z - step), pt(x + step, z - step), pt(x + step, z), pt(x, z)]; l.push(...d, ...c, ...b, ...d, ...b, ...a); }
    const HOMES = [[-6.6, -4.4, 0.08, 5, 5.6], [6.9, -6.4, -0.05, 5.2, 4.8], [-7.1, -13.2, -0.06, 5.6, 5], [6.5, -15.4, 0.1, 4.8, 5.8], [-6.7, -21.8, 0.03, 4.8, 5.4], [7, -24, -0.09, 5.4, 5], [-6.9, -29.6, 0.07, 5.2, 4.6]]; for (const [x, z, ry, a, b] of HOMES) ruin(m, r, x, z, ry, a, b);
    for (const [x, z, k] of [[-13, -9, 1.5], [14, -20, 1.4], [-14.5, -26, 1.3], [12.5, -31, 1.2]]) tree(m, x, hilly(x, z) - 0.1, z, k, r);
    { const [x, z] = [3.1, -11.3]; const y = hilly(x, z); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; m.box('dark', x + Math.cos(a) * 0.42, y + 0.14, z + Math.sin(a) * 0.42, 0.24, 0.3, 0.2, { ry: -a, sh: 3 }); m.box('snow', x + Math.cos(a) * 0.42, y + 0.3, z + Math.sin(a) * 0.42, 0.22, 0.04, 0.18, { ry: -a }); } }
    bedFrame(m, -3.4, hilly(-3.4, -26.4), -26.4, 0.7); shoe(m, 1.4, hilly(1.4, -20.2) + 0.01, -20.2, 0.8, { k: 0.78, rz: 0.42, rx: -0.22, sh: 0.9 }); bucket(m, 2.6, hilly(2.6, -30.6), -30.6, 0.16, { tip: 1.35, ry: 0.8 });
    const one = G.mesh(m); const items = []; for (let i = -2; i <= 2; i++) items.push({ ...one, m: mat4.at(0, 0, i * ROW) }); const walls = []; for (let i = -1; i <= 1; i++) for (const q of m.walls) walls.push({ ...q, z: q.z + i * ROW });
    // She can't get off it. There's a fence behind the houses, a long way back, and it's dark.
    return { items, walls, ground: hilly, bounds: [-4.6, 4.6, -1e6, 1e6], env: { amb: 0.075, fogK: 0.05, fogC: 0.15, fogS: 0.045, snow: 900, sky: true, curve: 0.75, lift: 0.7 } };
  } finally { ground = hills; }
}

export function village(G, { id = 'pump' } = {}) {
  const whole = id === 'church';
  const r = seeded(1992); const m = mesh(); const items = [];
  // Snow, everywhere.
  const l = m.list('snow'); const S = SCALE.snow; const step = 1.25;
  const nrm = (x, z) => { const e = 0.3; const a = ground(x - e, z) - ground(x + e, z); const b = ground(x, z - e) - ground(x, z + e); const k = Math.hypot(a, 2 * e, b); return [a / k, 2 * e / k, b / k]; };
  const pt = (x, z) => [x, ground(x, z), z, ...nrm(x, z), x / S, z / S, 1 - 0.16 * Math.exp(-(((x - Math.sin(z * 0.12) * 1.6) / 1.4) ** 2))];
  for (let x = -62; x < 62; x += step) for (let z = -86; z < 40; z += step) { const a = pt(x, z); const b = pt(x + step, z); const c = pt(x + step, z + step); const d = pt(x, z + step); l.push(...d, ...c, ...b, ...d, ...b, ...a); }

  for (const [x, z, ry, w, d] of HOUSES) ruin(m, r, x, z, ry, w, d);
  // The school: brick to the knee, and the little chairs.
  ruin(m, r, 10, -66, 0.03, 12, 6, { mat: 'brick', pipe: false, low: 1.1 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = 6 + i * 2 + (r() - 0.5) * 0.4; const z = -68 + j * 1.6; if (r() < 0.2) continue; chair(m, x, ground(x, z) - 0.05, z, 0.1 + (r() - 0.5) * 0.7, 0.72, 'burnt', 1.6); }

  // The fence around all of it.
  for (const [a, b, c, d] of [[-47, 12, 47, 12], [-47, -74, 47, -74], [-47, -74, -47, 12], [47, -74, 47, 12]]) fence(m, a, b, c, d, r, { broken: 0.12, ends: a !== c });
  fence(m, -8, -14.5, -30, -14.5, r, { broken: 0.4, solid: false }); fence(m, 17, -26.5, 34, -26.5, r, { broken: 0.4, solid: false }); fence(m, -26, -35, -26, -28, r, { broken: 0.3, solid: false });
  // The power line, and where it came down.
  const poles = [-46, -30, -15, 1.5, 17, 32, 46].map((x) => [x, -15.7 + Math.sin(x) * 0.5]);
  poles.forEach(([x, z], i) => { const y = ground(x, z); m.tube('wood', x, y + 2.9, z, 0.13, 6.4, { r2: 0.09, seg: 7, sh: 0.8, rz: (r() - 0.5) * 0.07, solid: true }); m.box('wood', x, y + 5.7, z, 1.3, 0.1, 0.1, { ry: 1.57, sh: 0.8 }); if (i) for (const o of [-0.55, 0.55]) { const [px, pz] = poles[i - 1]; const down = i === 4 && o > 0; for (let k = 0; k < 9; k++) { const t0 = k / 9; const t1 = (k + 1) / 9; const Y = (t) => (down ? 5.7 * (1 - t) ** 1.7 + 0.1 : 5.7 - 1.1 * Math.sin(Math.PI * t)); const a = [px + (x - px) * t0, Y(t0) + ground(px, pz), pz + (z - pz) * t0 + o]; const b = [px + (x - px) * t1, Y(t1) + ground(px, pz), pz + (z - pz) * t1 + o]; const w = 0.022; m.quad('dark', a, b, [b[0], b[1] + w, b[2]], [a[0], a[1] + w, a[2]]); m.quad('dark', b, a, [a[0], a[1] + w, a[2]], [b[0], b[1] + w, b[2]]); } } });
  for (const [x, z, k] of [[-6.5, -27, 1.5], [20.8, -17.2, 1.3], [-46, -8, 1.6], [6.5, -44, 1.2], [30, -53, 1.5], [-24, -65, 1.4]]) { tree(m, x, ground(x, z) - 0.1, z, k, r); m.walls.push({ x, z, hw: 0.16, hd: 0.16, ry: 0 }); }

  // The things that have a line of their own.
  const at = (x, z) => ground(x, z);
  for (const s of [-1.5, 1.5]) m.box('wood', s, at(s, -9) + 0.8, -9, 0.22, 1.9, 0.22, { solid: true, foot: 0.6, sh: 1.2, rz: s > 0 ? 0.09 : -0.02 });
  m.box('wood', 2.6, at(2.6, -9.6) + 0.12, -9.8, 2.2, 0.08, 1.1, { ry: 0.5, rx: 0.12, sh: 1.1 });
  { const [x, z] = [19, -13]; const y = at(x, z); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; m.box('dark', x + Math.cos(a) * 0.42, y + 0.14, z + Math.sin(a) * 0.42, 0.24, 0.3, 0.2, { ry: -a, sh: 3 }); m.box('snow', x + Math.cos(a) * 0.42, y + 0.31, z + Math.sin(a) * 0.42, 0.18, 0.05, 0.2, { ry: -a }); } for (let i = 0; i < 26; i++) m.box('straw', x + (r() - 0.5) * 0.45, y + 0.28, z + (r() - 0.5) * 0.45, 0.012, 0.35 + r() * 0.4, 0.012, { rz: (r() - 0.5) * 0.7, rx: (r() - 0.5) * 0.7, sh: 1.8 }); }
  { const [x, z] = [-17, -25]; const y = at(x, z); m.box('iron', x, y + 0.09, z, 0.22, 0.17, 0.13, { ry: 0.6, sh: 2.2 }); for (const s of [-0.06, 0.06]) m.tube('iron', x + s, y + 0.2, z, 0.015, 0.05, { sh: 3 }); m.box('shed', x + 0.6, y + 0.12, z + 0.4, 0.4, 0.26, 0.2, { ry: 1.1, rz: 0.4 }); }
  for (let i = 0; i < 7; i++) { const x = 28.5 + i * 0.8; m.box('brick', x, at(x, -54.5) + 0.2, -54.5 + Math.sin(i) * 0.05, 0.82, 0.5 + r() * 0.12, 0.3, { solid: true, foot: 0.7 }); m.cap(x, at(x, -54.5) + 0.46, -54.5, 0.8, 0.3, 0.08); }
  bedFrame(m, 16.5, at(16.5, -40), -40, 0.7);
  { const [x, z] = [29.5, -38.5]; shoe(m, x, at(x, z) + 0.01, z, 0.8, { k: 0.78, rz: 0.42, rx: -0.22, sh: 0.9 }); }
  { const [x, z] = [-6, -34]; glove(m, x, at(x, z) + 0.006, z, 0.5, { sh: 0.75, k: 1.25 }); }
  // A woodpile, a sled, a cart with one wheel.
  for (let i = 0; i < 22; i++) m.tube('wood', 7 + (i % 6) * 0.24 + (Math.floor(i / 6) % 2) * 0.12, at(7, -14) + 0.12 + Math.floor(i / 6) * 0.21, -13.6, 0.11, 0.9, { axis: 'z', seg: 7, sh: 0.9 + r() * 0.5 });
  { const [x, z] = [-9, -28]; const y = at(x, z); tableAt(m, x, y, z, 1.8, 1, { ry: 0.4, h: 0.55, mat: 'shed', sh: 1.2 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; m.box('wood', x + 1.05 + Math.sin(0.4) * 0.1, y + 0.45 + Math.sin(a) * 0.42, z + Math.cos(a) * 0.42, 0.06, 0.08, 0.24, { rx: a, sh: 1.3 }); } m.cap(x, y + 0.58, z, 1.7, 0.9, 0.09, { ry: 0.4 }); }

  // The church door, by itself, barred on the outside. A table with a white cloth in front of it.
  const [dx, dz] = SPOT.door; const dy = at(dx, dz);
  const door = mesh(); if (!whole) { door.box('shed', dx, dy + 1.12, dz, 1.18, 2.34, 0.09, { solid: true, sh: 1.35 }); for (const q of [0.45, 1.85]) door.box('plank', dx, dy + q, dz + 0.055, 1.1, 0.15, 0.03, { sh: 1.3 });
  door.box('iron', dx, dy + 1.12, dz + 0.09, 1.62, 0.13, 0.06, { sh: 2.6 }); for (const s of [-0.62, 0.62]) { door.box('iron', dx + s, dy + 1.12, dz + 0.06, 0.09, 0.24, 0.1, { sh: 1.9 }); door.box('wood', dx + s * 1.02, dy + 1.16, dz - 0.02, 0.1, 2.5, 0.16, { sh: 1.1 }); }
  door.box('wood', dx, dy + 2.36, dz - 0.02, 1.4, 0.12, 0.18, { sh: 1.1 }); door.cap(dx, dy + 2.42, dz, 1.44, 0.2, 0.09); door.drift('snow', dx, dz + 0.04, 1.5, 0.7, 0.2, { y: dy }); }
  tableAt(door, dx + 1.75, dy - 0.03, dz + 1.3, 1.1, 0.7, { ry: -0.35, h: 0.74 }); door.box('cloth', dx + 1.75, dy + 0.745, dz + 1.3, 1.22, 0.02, 0.82, { ry: -0.35, sh: 1.35 }); for (const [a, b, w, q] of [[0, 0.41, 1.22, 0], [0.61, 0, 0.82, 1.57], [-0.61, 0, 0.82, 1.57]]) { const [X, Z] = frame(dx + 1.75, dz + 1.3, -0.35)(a, b); door.box('cloth', X, dy + 0.6, Z, w, 0.3, 0.015, { ry: -0.35 + q, sh: 1.25, foot: 0.7 }); }
  door.walls.push({ x: dx + 1.75, z: dz + 1.3, hw: 0.55, hd: 0.35, ry: -0.35 });
  m.walls.push(...door.walls.map((w) => ({ ...w, what: 'door' }))); items.push(G.mesh(door));

  // The pump. Its handle's a thing of its own, so it can move.
  const [px, pz] = SPOT.pump; const py = at(px, pz);
  m.puddle('ice', px + 0.3, py + 0.01, pz + 0.3, 1.9, 0.13, { sh: 0.8 }); m.puddle('ice', px + 0.72, py + 0.05, pz + 0.15, 0.6, 0.24, { seed: 4 });
  m.tube('iron', px, py + 0.72, pz, 0.16, 1.5, { r2: 0.14, seg: 12, sh: 3, solid: true }); m.tube('iron', px, py + 0.16, pz, 0.24, 0.12, { sh: 1.8, seg: 12 }); m.tube('iron', px, py + 1.5, pz, 0.19, 0.12, { r2: 0.12, sh: 1.9, seg: 12 }); m.cap(px, py + 1.56, pz, 0.24, 0.24, 0.08);
  m.tube('iron', px + 0.36, py + 1.13, pz + 0.05, 0.06, 0.62, { axis: 'x', sh: 2.1, seg: 8, ry: 0 }); m.tube('iron', px + 0.67, py + 1.06, pz + 0.05, 0.065, 0.18, { sh: 2.1, seg: 8 });
  m.tube('ice', px + 0.67, py + 0.62, pz + 0.05, 0.15, 0.8, { r2: 0.06, seg: 9, foot: 1 }); m.tube('ice', px + 0.72, py + 0.8, pz + 0.09, 0.03, 0.46, { r2: 0.05, seg: 6 });
  bucket(m, px + 1.5, py, pz + 1.1, 0.17); bucket(m, px - 1.2, py, pz + 0.9, 0.16, { tip: 1.35, ry: 0.8 }); bucket(m, px - 0.5, py - 0.08, pz + 1.9, 0.16);
  const hm = mesh(); hm.box('iron', -0.42, 0.12, 0, 0.95, 0.07, 0.07, { rz: -0.3, sh: 3.4 }); hm.box('iron', -0.86, 0.25, 0, 0.14, 0.08, 0.08, { rz: -0.3, sh: 2.4 }); hm.box('snow', -0.42, 0.165, 0, 0.8, 0.03, 0.05, { rz: -0.3 });
  const handle = G.mesh(hm, { m: mat4.at(px - 0.05, py + 1.42, pz) }); items.push(handle);

  // Your house: the last in the row, and the only one that's all there. The window looks at the church.
  const [hx, hz] = SPOT.house; const hy = at(hx, hz) - 0.05; const lampOn = id !== 'church';
  const W = 4.6; const D = 5.6; const Hh = 2.45; const wx = hx - W / 2; // the wall with the window and the door faces west
  const home = mesh(); const wl = (z0, z1, y0, y1, o = {}) => home.box('plank', wx, hy + (y0 + y1) / 2, hz + (z0 + z1) / 2, z1 - z0, y1 - y0, 0.16, { ry: -Math.PI / 2, foot: y0 <= 0 ? 0.6 : 1, sh: 1.15, ...o });
  const [w0, w1, s0, s1] = [-1.5, 0.15, 0.95, 2.0]; const [d0, d1] = [1.0, 1.95];
  wl(-D / 2, w0, 0, Hh); wl(w0, w1, 0, s0); wl(w0, w1, s1, Hh); wl(w1, d0, 0, Hh); wl(d0, d1, 2.0, Hh); wl(d1, D / 2, 0, Hh);
  // Its door's a thing of its own, twice: shut, and standing open.
  const dm = mesh(); dm.box('door', wx - 0.02, hy + 1, hz + (d0 + d1) / 2, d1 - d0, 2, 0.07, { ry: -Math.PI / 2, uv: [0, 0, 1, 1], faces: 's' }); dm.box('iron', wx - 0.1, hy + 1, hz + d0 + 0.14, 0.05, 0.12, 0.05, { sh: 3 }); const shutDoor = G.mesh(dm);
  const om = mesh(); { const [X, Z] = frame(wx - 0.1, hz + d1, -Math.PI / 2 - 1.95)((d1 - d0) / 2, 0); om.box('door', X, hy + 1, Z, d1 - d0, 2, 0.06, { ry: -Math.PI / 2 - 1.95, uv: [0, 0, 1, 1], faces: 's' }); om.box('plank', X, hy + 1, Z, d1 - d0, 2, 0.06, { ry: -Math.PI / 2 - 1.95, faces: 'newt' }); } const openDoor = G.mesh(om, { on: false }); items.push(shutDoor, openDoor);
  const doorstep = { x: wx - 0.35, z: hz + (d0 + d1) / 2 };
  home.box('plank', hx, hy + Hh / 2, hz - D / 2, W, Hh, 0.16, { sh: 1.05, foot: 0.6 }); home.box('plank', hx, hy + Hh / 2, hz + D / 2, W, Hh, 0.16, { sh: 1.05, foot: 0.6 }); home.box('plank', hx + W / 2, hy + Hh / 2, hz, D, Hh, 0.16, { ry: Math.PI / 2, foot: 0.6 });
  home.walls.push({ x: hx, z: hz, hw: W / 2 + 0.1, hd: D / 2 + 0.1, ry: 0 });
  // Roof along z, snow on it, a stovepipe that's still got a cap.
  const rise = 1.35; const ov = 0.4; for (const s of [-1, 1]) { const a = [hx, hy + Hh + rise, hz - D / 2 - ov]; const b = [hx, hy + Hh + rise, hz + D / 2 + ov]; const e = hx + s * (W / 2 + ov); const c = [e, hy + Hh - 0.22, hz + D / 2 + ov]; const d = [e, hy + Hh - 0.22, hz - D / 2 - ov]; if (s < 0) { home.quad('snow', d, c, b, a); home.quad('shed', a, b, c, d); } else { home.quad('snow', c, d, a, b); home.quad('shed', b, a, d, c); } home.box('snow', e, hy + Hh - 0.2, hz, 0.14, 0.13, D + ov * 2, { sh: 1.1 }); }
  for (const s of [-1, 1]) { const z = hz + s * D / 2; const t = [[hx - W / 2, hy + Hh, z], [hx + W / 2, hy + Hh, z], [hx, hy + Hh + rise, z]]; if (s < 0) t.reverse(); home.tri('shed', ...t, [0, 0], [W / 1.7, 0], [W / 3.4, 1]); home.tri('shed', t[0], t[2], t[1], [0, 0], [W / 3.4, 1], [W / 1.7, 0]); }
  home.tube('iron', hx + 0.7, hy + Hh + 1.5, hz - 1.4, 0.09, 1.7, { sh: 1.9 }); home.tube('iron', hx + 0.7, hy + Hh + 2.4, hz - 1.4, 0.18, 0.08, { r2: 0.05, sh: 1.8 });
  // Window frame and bars, and icicles.
  for (const z of [w0, (w0 + w1) / 2, w1]) home.box('wood', wx - 0.05, hy + (s0 + s1) / 2, hz + z, 0.09, s1 - s0 + 0.1, z === w0 || z === w1 ? 0.09 : 0.035, { sh: 1.6 }); for (const y of [s0, (s0 + s1) / 2 + 0.12, s1]) home.box('wood', wx - 0.05, hy + y, hz + (w0 + w1) / 2, y === s0 ? 0.24 : 0.09, y === s0 || y === s1 ? 0.08 : 0.03, w1 - w0 + 0.14, { sh: 1.6 }); home.cap(wx - 0.08, hy + s0 + 0.04, hz + (w0 + w1) / 2, 0.2, w1 - w0, 0.06);
  for (let i = 0; i < 17; i++) { const z = hz - D / 2 + i * 0.35 + r() * 0.2; const q = 0.1 + r() * 0.32; home.tube('ice', wx - ov - 0.02, hy + Hh - 0.28 - q / 2, z, 0.004, q, { r2: 0.025, seg: 5, cap: false }); }
  // Inside: a lamp, the table with the bowl turned over on its plate, a bed, and the box by the door.
  home.box('floor', hx, hy + 0.12, hz, W - 0.1, 0.04, D - 0.2, { faces: 'tw', sh: 1.2 }); home.box('plaster', hx + W / 2 - 0.12, hy + Hh / 2, hz, D - 0.2, Hh, 0.02, { ry: -Math.PI / 2, faces: 's', sh: 1.1 }); for (const s of [-1, 1]) home.box('plaster', hx, hy + Hh / 2, hz + s * (D / 2 - 0.1), W - 0.2, Hh, 0.02, { faces: s < 0 ? 's' : 'n' });
  const tx = hx - 0.95; const tz = hz - 0.65; tableAt(home, tx, hy, tz, 1.15, 0.8, { h: 0.86, sh: 1.5 }); chair(home, tx + 0.9, hy, tz, -1.57, 1, 'wood', 1.4); home.tube('white', tx - 0.2, hy + 0.9, tz + 0.12, 0.13, 0.02, { r2: 0.15, seg: 14 }); home.tube('white', tx - 0.2, hy + 0.955, tz + 0.12, 0.1, 0.09, { r2: 0.05, seg: 14, sh: 0.85 });
  home.tube('iron', tx + 0.12, hy + 0.94, tz - 0.2, 0.06, 0.12, { sh: 2.5 }); const lg = mesh(); lg.tube(lampOn ? 'glow' : 'iron', tx + 0.12, hy + 1.08, tz - 0.2, 0.04, 0.17, { r2: 0.028, seg: 8 }); const lampGlass = G.mesh(lg); items.push(lampGlass);
  bedFrame(home, hx + 1.3, hy, hz - 1.6, 0); mattress(home, hx + 1.3, hy + 0.35, hz - 1.6, 0.86, 0.2, 1.9, { sh: 1.1 }); home.box('wood', hx + 0.2, hy + 0.3, hz + 2.3, 1, 0.58, 0.55, { sh: 1.3 }); home.box('wood', hx + 0.2, hy + 0.62, hz + 2.3, 1.06, 0.06, 0.6, { sh: 1.5 });
  home.box('paper', hx + W / 2 - 0.14, hy + 1.6, hz - 0.3, 0.3, 0.4, 0.01, { ry: -Math.PI / 2, uv: [0, 0, 1, 1], faces: 's' });
  home.drift('snow', wx - 0.08, hz + 2.4, 1, 0.9, 0.4, { ry: -Math.PI / 2, y: hy }); home.drift('snow', wx - 0.08, hz - 2.2, 1.4, 1.1, 0.55, { ry: -Math.PI / 2, y: hy }); home.drift('snow', hx, hz + D / 2 + 0.06, 4.4, 1.6, 0.8, { y: hy }); home.drift('snow', hx, hz - D / 2 - 0.06, 4.4, 1.5, 0.9, { ry: Math.PI, y: hy });
  m.walls.push(...home.walls); items.push(G.mesh(home));

  // The church, as it is on the other two nights: an outline. The front's got a gap in it where the door was.
  const [cx, cz] = SPOT.church; const C = frame(cx, cz, TURN); const cy = at(cx, cz); const CW = 6.2; const CL = 10; const zb = -0; // the back wall is at local z = 0 and faces −z
  const put = (mm, mat, a, y, b, w, h, d, o = {}) => { const [X, Z] = C(a, b); mm.box(mat, X, cy + y, Z, w, h, d, { ...o, ry: TURN + (o.ry || 0) }); };
  const left = mesh();
  for (const [a, b, len, turn, skip] of [[0, zb, CW, 0, 0], [CW / 2, CL / 2, CL, Math.PI / 2, 0], [-CW / 2, CL / 2, CL, Math.PI / 2, 0], [0, CL, CW, 0, 1]]) { const n = Math.round(len / 0.7); for (let i = 0; i < n; i++) { const q = -len / 2 + (i + 0.5) * len / n; if (skip && Math.abs(q) < 0.8) continue; const H = 0.12 + r() * 0.3 + (r() < 0.12 ? 0.5 : 0); const [A, B] = turn ? [a, b + q] : [a + q, b]; put(left, 'burnt', A, H / 2 - 0.1, B, len / n, H + 0.2, 0.3, { ry: turn, foot: 0.6, sh: 1.2 }); const [X, Z] = C(A, B); if (r() < 0.7) left.cap(X, cy + H, Z, len / n, 0.3, 0.06, { ry: TURN + turn }); } }
  { const on = [[-1.6, 4, 0.75]]; for (let i = 0; i < 60 && on.length < 90; i++) { const l = 1.2 + r() * 1.7; const [a, b, q] = [(r() - 0.5) * (CW - 1), 0.5 + r() * (CL - 1), r() * 6.283]; const n = Math.ceil(l / 0.16); const list = Array.from({ length: n }, (_, k) => { const o = (k / (n - 1) - 0.5) * l; return [a + Math.sin(q) * o, b + Math.cos(q) * o, 0.13]; }); if (!list.every(([p, s]) => Math.abs(p) < CW / 2 - 0.32 && s > 0.32 && s < CL - 0.32 && on.every((o) => Math.hypot(p - o[0], s - o[1]) > o[2] + 0.13))) continue; on.push(...list); const [X, Z] = C(a, b); left.box('burnt', X, at(X, Z) + 0.04, Z, 0.16, 0.18, l, { ry: TURN + q, sh: 1.4 }); } }
  { const [X, Z] = C(-1.6, 4); put(left, 'brick', -1.6, at(X, Z) - cy + 0.34, 4, 1, 0.8, 0.8, { foot: 0.7 }); }
  // …and as it was, which is how it is on the last one.
  const was = mesh(); const [ww, wy0, wy1] = [1.15, 1.02, 2.12]; const E = 3.1;
  put(was, 'plank', -(CW / 2 + ww / 2) / 2, E / 2, zb, CW / 2 - ww / 2, E, 0.18, { foot: 0.55, sh: 1.2 }); put(was, 'plank', (CW / 2 + ww / 2) / 2, E / 2, zb, CW / 2 - ww / 2, E, 0.18, { foot: 0.55, sh: 1.2 }); put(was, 'plank', 0, wy0 / 2, zb, ww, wy0, 0.18, { foot: 0.55, sh: 1.2 }); put(was, 'plank', 0, (wy1 + E) / 2, zb, ww, E - wy1, 0.18, { sh: 1.2 });
  for (const s of [-1, 1]) put(was, 'plank', s * CW / 2, E / 2, CL / 2, CL, E, 0.18, { ry: Math.PI / 2, foot: 0.55 }); put(was, 'plank', 0, E / 2, CL, CW, E, 0.18);
  // The front of it: the door with the bar across, two steps, a small tower with the bell in it. And a lamp on the wall, by the window.
  { const f = CL + 0.1; put(was, 'shed', 0, 1.3, f, 1.18, 2.3, 0.08, { sh: 1.35 }); for (const s of [-1, 1]) put(was, 'wood', s * 0.66, 1.32, f + 0.02, 0.14, 2.44, 0.12, { sh: 1.7 }); put(was, 'wood', 0, 2.55, f + 0.02, 1.5, 0.14, 0.14, { sh: 1.7 }); put(was, 'iron', 0, 1.3, f + 0.08, 1.62, 0.13, 0.06, { sh: 2.6 }); for (const s of [-0.68, 0.68]) put(was, 'iron', s, 1.3, f + 0.1, 0.09, 0.24, 0.1, { sh: 1.9 }); put(was, 'brick', 0, 0.06, f + 0.45, 1.9, 0.24, 0.9, { sh: 0.9 }); put(was, 'snow', 0, 0.2, f + 0.45, 1.86, 0.06, 0.86);
    const [ta, tb, ty] = [0, CL - 1.1, E + 1.75]; put(was, 'plank', ta, ty + 0.3, tb, 1.3, 0.9, 1.3, { sh: 1.15 }); for (const p of [-1, 1]) for (const q of [-1, 1]) put(was, 'wood', ta + p * 0.55, ty + 1.2, tb + q * 0.55, 0.13, 1.1, 0.13, { sh: 1.6 });
    const [bx, bz] = C(ta, tb); was.tube('iron', bx, cy + ty + 1.18, bz, 0.27, 0.42, { r2: 0.12, seg: 14, sh: 2.6 }); was.tube('iron', bx, cy + ty + 1.5, bz, 0.025, 0.3, { seg: 6, sh: 2.4 });
    const top = [bx, cy + ty + 2.75, bz]; const ring = [[-0.95, -0.95], [0.95, -0.95], [0.95, 0.95], [-0.95, 0.95]].map(([p, q]) => { const [X, Z] = C(ta + p, tb + q); return [X, cy + ty + 1.72, Z]; }); ring.forEach((q, i) => was.tri('snow', q, ring[(i + 1) % 4], top, [0, 0], [0.4, 0], [0.2, 0.3])); was.quad('shed', ...ring); put(was, 'wood', ta, ty + 3.0, tb, 0.07, 0.75, 0.07, { sh: 1.6 });
    const gb = (a, y, b) => { const [X, Z] = C(a, b); return [X, y, Z]; }; was.tri('plank', gb(-CW / 2, cy + E, CL + 0.09), gb(CW / 2, cy + E, CL + 0.09), gb(0, cy + E + 2.1, CL + 0.09), [0, 0], [CW / 1.7, 0], [CW / 3.4, 1.2], 1.1);
    put(was, 'iron', 1.02, 2.02, zb - 0.2, 0.04, 0.04, 0.26, { sh: 3 }); }
  const hung = mesh(); put(hung, 'iron', 1.02, 1.95, zb - 0.32, 0.13, 0.03, 0.13, { sh: 3 }); put(hung, 'ice', 1.02, 1.84, zb - 0.32, 0.09, 0.19, 0.09, { sh: 0.55 }); put(hung, 'iron', 1.02, 1.73, zb - 0.32, 0.13, 0.04, 0.13, { sh: 3 });
  { const top = cy + E + 2.1; const o = 0.45; for (const s of [-1, 1]) { const p = (a, y, b) => { const [X, Z] = C(a, b); return [X, y, Z]; }; const q = [p(s * (CW / 2 + o), cy + E - 0.3, -o), p(s * (CW / 2 + o), cy + E - 0.3, CL + o), p(0, top, CL + o), p(0, top, -o)]; was.quad('snow', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q)); was.quad('shed', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]])); }
    const p = (a, y, b) => { const [X, Z] = C(a, b); return [X, y, Z]; }; was.tri('plank', p(CW / 2, cy + E, zb - 0.09), p(-CW / 2, cy + E, zb - 0.09), p(0, top, zb - 0.09), [0, 0], [CW / 1.7, 0], [CW / 3.4, 1.2], 1.1); for (let i = 0; i < 3; i++) put(was, 'wood', (i - 1) * 0.34, E + 2.2 + (i === 1 ? 0.18 : 0), zb - 0.13, 0.08, 0.7 + (i === 1 ? 0.3 : 0), 0.08, { sh: 1.4 }); }
  for (const [a, y, w, h] of [[0, wy0 - 0.03, ww + 0.34, 0.11], [0, wy1 + 0.05, ww + 0.3, 0.12], [-ww / 2 - 0.07, (wy0 + wy1) / 2, 0.13, wy1 - wy0 + 0.2], [ww / 2 + 0.07, (wy0 + wy1) / 2, 0.13, wy1 - wy0 + 0.2]]) put(was, 'wood', a, y, zb - 0.1, w, h, y < wy0 ? 0.3 : 0.12, { sh: 1.9 });
  { const [X, Z] = C(-2.1, -0.1); was.drift('snow', X, Z, 1.9, 1.2, 0.6, { ry: TURN + Math.PI, y: cy }); const [X2, Z2] = C(2.1, -0.1); was.drift('snow', X2, Z2, 1.9, 1, 0.5, { ry: TURN + Math.PI, y: cy }); }
  // One of them's really there, and the other one isn't.
  const ruined = G.mesh(left, { on: !whole }); const church = G.mesh(was, { on: whole }); if (whole) { const [X, Z] = C(0, CL / 2); m.walls.push({ x: X, z: Z, hw: CW / 2 + 0.12, hd: CL / 2 + 0.12, ry: TURN }); }
  // Behind the window: dark, for the photograph, and then on fire.
  const dk = mesh(); put(dk, 'dark', 0, 1.6, 1.6, 4, 3, 0.05); const inDark = G.mesh(dk, { on: whole });
  const fm = mesh(); { const p = (a, y, b) => { const [X, Z] = C(a, b); return [X, cy + y, Z]; }; for (const [b, k] of [[2.4, 0], [1.5, 0.4]]) fm.quad('fire', p(2.4, 0.3, b), p(-2.4, 0.3, b), p(-2.4, 3, b), p(2.4, 3, b), { uv: [k, 0, k + 2.2, 1.25] });  // It's through the roof, and out of the top of the window.
    fm.quad('fire', p(3.5, 2.7, 3), p(-3.5, 2.7, 3), p(-3.5, 8.2, 3), p(3.5, 8.2, 3), { uv: [0.2, 0.1, 3.4, 1.5] }); fm.quad('fire', p(0.62, 2.0, -0.12), p(-0.62, 2.0, -0.12), p(-0.7, 3.5, -0.16), p(0.7, 3.5, -0.16), { uv: [1.1, 0.35, 1.8, 1.35] }); } const fire = G.mesh(fm, { on: false });
  // Whoever's in the window is in the opening itself, from the sill up, so the wall can't cut them off from any side.
  const shape = person(G, { w: 0.42, h: 0.86, on: false }); { const [X, Z] = C(-0.03, -0.02); shape.face = [X, cy + 1.055, Z]; }
  // Halfway out over the sill, that night, with the lamp off the wall in her other hand.
  const mum = person(G, { w: 0.52, h: 0.94, on: false }); { const [X, Z] = C(-0.04, -0.34); mum.face = [X, cy + 1.055, Z]; }
  const wallLamp = G.mesh(hung, { on: whole }); const lm = mesh(); { const [X, Z] = C(0.94, -0.5); lm.box('glow', X, cy + 2.4, Z, 0.17, 0.25, 0.17, { ry: TURN, faces: 'nsewtb' }); } const mumLamp = G.mesh(lm, { on: false });
  items.push(ruined, church, inDark, fire, shape, mum, mumLamp, wallLamp);

  // The pump that night: everybody who ran to it, and what they'd brought to carry water in.
  const that = mesh(); for (const [a, b, q] of [[2.1, 0.2, 0], [-1.9, -0.6, 1], [0.2, 2.6, 0], [-2.4, 1.4, 0], [1.1, -1.9, 1], [2.9, 1.7, 0], [-0.9, -2.4, 0]]) { const [x, z] = [px + a, pz + b]; bucket(that, x, at(x, z), z, 0.13 + (a * 7 % 1 + 1) % 1 * 0.06, { tip: q ? 1.4 : 0, ry: a * 5 }); }
  for (const [a, b] of [[1.7, 1.9], [-1.6, 1.9], [0.9, 1.5], [2.6, -0.9], [-2.7, 0.3], [-0.2, 1.3]]) hat(that, px + a, at(px + a, pz + b), pz + b, a * 3);
  const pumpThen = G.mesh(that, { on: false }); const ran = G.prints(700, 'boot'); ran.on = false;
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + r() * 0.2; const from = 5.5 + r() * 4; let q = from; let side = 1; while (q > 1.3 + r() * 0.5) { const x = px + Math.cos(a) * q - Math.sin(a) * side * 0.11; const z = pz + Math.sin(a) * q + Math.cos(a) * side * 0.11; const small = i % 5 === 0 ? 0.68 : 1; ran.add(x, at(x, z) + 0.015, z, a - Math.PI / 2, 0.12 * small, 0.31 * small, side < 0); side = -side; q -= 0.62; } }
  items.push(pumpThen, ran);

  // Soft shadows under what's standing, so nothing floats.
  const sh = G.prints(260, 'shade'); sh.on = true; for (const [x, z, ry, w, d] of HOUSES) sh.add(x, at(x, z) + 0.03, z, -ry, w * 1.5, d * 1.5, false, 0.55); sh.add(px, py + 0.03, pz, 0, 3.4, 3.4, false, 0.5); if (!whole) sh.add(dx, dy + 0.02, dz, 0, 2.2, 1.3, false, 0.7); items.push(sh);
  items.unshift(G.mesh(m));

  // Trucks, a long way south, with their engines left on.
  const lights = [];
  const lampIn = { x: wx + 0.75, y: hy + 1.25, z: tz + 0.05, i: lampOn ? 1.5 : 0, c: [1, 1, 1] }; lights.push(lampIn);
  if (id !== 'pump') { lights.push({ x: -3.2, y: 1.2, z: 27, i: 2.2 }, { x: -1.4, y: 1.2, z: 27.2, i: 2 }); }
  const win = C(0, 0.5); const fireLight = { x: win[0], y: cy + 1.8, z: win[1], i: 0 }; const under = C(0, -1.15); const winLight = { x: under[0], y: cy + 0.75, z: under[1], i: 0, k: 0.5 }; if (whole) lights.push(winLight); lights.push(fireLight);
  const stand = { pump: [px + 1.6, pz + 4.2], house: [wx - 4.6, hz - 0.5], church: C(0, -5) }[id];
  const aim = { pump: [px + 0.2, pz], house: [wx, hz - 0.6], church: C(0, 0) }[id];
  // Something's on while fn runs, and then all of it's the way it was.
  const during = (set, fn) => { const was0 = items.map((i) => i.on); const [f0, w0] = [fireLight.i, winLight.i]; set(); try { return fn(); } finally { items.forEach((i, k) => { i.on = was0[k]; }); fireLight.i = f0; winLight.i = w0; } };
  const alight = () => { church.on = fire.on = wallLamp.on = true; inDark.on = ruined.on = shape.on = false; fireLight.i = 2.6; winLight.i = 0; };
  const camSet = { pump: () => { pumpThen.on = true; ran.on = true; }, house: () => {}, church: () => { alight(); shape.on = true; } };
  return {
    items, walls: m.walls, ground, lights, stand, aim, surface: 'snow', handle, pumpAt: [px, py + 1.42, pz], fireLight, bounds: [-46.4, 46.4, -73.4, 11.4],
    env: { amb: 0.075, fogK: 0.046, fogC: 0.165, fogS: 0.045, snow: 900, sky: true, curve: 0.75, lift: 0.7 },
    // While the shutter's open, it's January 1992.
    then: (fn) => during(camSet[id], fn),
    // What was in the picture is really there now: the footprints, and what they carried water in. The house is open.
    stay() { if (id === 'pump') { pumpThen.on = true; ran.on = true; } if (id === 'house') { shutDoor.on = false; openDoor.on = true; } }, doorstep,
    // The house's door, from standing open (0) to shut (1).
    swing(k) { const [a, b] = [wx - 0.1, hz + d1]; openDoor.m = k > 0 ? mat4.mul(mat4.at(a, 0, b, (1.95 - Math.PI) * k), mat4.at(-a, 0, -b)) : null; },
    shutBehind() { shutDoor.on = true; openDoor.on = false; }, out() { lampIn.i = 0; lampGlass.gain = 0; }, lit: () => lampIn.i > 0, winLight,
    // That night, from where the picture's taken: burning, and her halfway out of it.
    burning: (fn) => during(() => { alight(); mum.on = mumLamp.on = true; wallLamp.on = false; }, fn),
    // The same window with nobody in it.
    empty: (fn) => during(() => { church.on = inDark.on = wallLamp.on = true; ruined.on = shape.on = fire.on = false; }, fn),
    window: { yaw: Math.PI - TURN, at: [win[0], cy + 1.6, win[1]] },
  };
}

// ───────────────────────── people ─────────────────────────
// Nobody's drawn. There's one flat black rectangle where they are, with no thickness, and it's always facing
// you, whichever side you look at it from (`face`: gl.js turns it). It doesn't walk. It slides.
export function person(G, { w = 0.56, h = 1.66, on = true } = {}) {
  const m = mesh(); m.quad('black', [-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0]);
  return G.mesh(m, { flat: true, on, face: [0, 0, 0], w, h });
}

// ───────────────────────── indoors ─────────────────────────
// Four walls you're inside of.
// holes: { n: [from, to, height] } and s, for a way through one of the two short walls (maze.js).
export function shell(m, x0, x1, z0, z1, H, { wall = 'plaster', floor = 'lino', dado = 'wood', sh = 1, ceil = true, holes = {} } = {}) {
  const q = (mat, a, b, c, d, o) => m.quad(mat, a, b, c, d, o);
  q(floor, [x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0], { sh }); if (ceil) q('plaster', [x0, H, z0], [x1, H, z0], [x1, H, z1], [x0, H, z1], { sh: 0.75 * sh });
  const side = (a, b) => { const L = dado ? 0.95 : 0; if (L) { q(dado, [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], L, b[1]], [a[0], L, a[1]], { sh: [0.7 * sh, 0.7 * sh, sh, sh] }); } q(wall, [a[0], L, a[1]], [b[0], L, b[1]], [b[0], H, b[1]], [a[0], H, a[1]], { sh: [sh, sh, 0.8 * sh, 0.8 * sh] }); };
  const end = (z, hole, back) => { const go = (a, b) => (back ? side([b, z], [a, z]) : side([a, z], [b, z])); if (!hole) { go(x0, x1); return; } const [a, b, h] = hole; if (a - x0 > 0.001) go(x0, a); if (x1 - b > 0.001) go(b, x1); if (H - h > 0.001) q(wall, [a, h, z], [b, h, z], [b, H, z], [a, H, z], { sh: [sh, sh, 0.8 * sh, 0.8 * sh] }); };
  end(z0, holes.n, false); side([x1, z0], [x1, z1]); end(z1, holes.s, true); side([x0, z1], [x0, z0]);
}
export const rail = (m, x, y, z, w, d) => I.picrail(m, at(x, y, z, d > w ? Math.PI / 2 : 0), Math.max(w, d), Math.min(w, d));
// Cloth takes a while, so it's only cut once. key: everything that it depends on.
const once = (m, key, make) => { for (const k of ['cotton', 'wool', 'fleece']) stuff(k, m); stamp(m, `indoors ${key}`, (a, b, c) => [a, b, c], make); };
const hung = (m, P, { name = 'apron', flip = false, sh = 1, mat = 'cotton' } = {}) => { stuff(mat, m); stamp(m, `indoors apron ${name} ${flip} ${mat}`, P, (q, O) => apron(q, O, { name, flip, mat }), { sh }); };
// The board along the bottom of a wall: l long, from its middle, and ry's the way it faces.
const skirt = (m, x, z, ry, l, sh = 0.9) => I.skirt(m, at(x, 0, z, ry), l, sh);
// A dormitory door on a wall. ry: the way it faces.
// handle: false, if it's one that's going to move (halls.js).
export function dormDoor(m, x, z, ry, o) { roomDoor(m, at(x, 0, z, ry), o); }
export const shoes = (m, x, z, ry, sh = 0.5) => pair(m, shoe, x, 0, z, ry, { sh: 0.6 + sh, splay: 0.09, less: true });
// A television on a trolley with a tape machine under it.
const TVL = 3; // how much light there is when all of the screen's white
// plug: where its wire goes along the floor, up to where it's plugged in, in the room.
export function tvSet(G, x, z, ry, { on = true, plug = null } = {}) {
  const m = mesh(); const L = frame(x, z, ry); I.television(m, at(x, 0, z, ry)); if (plug) I.lead(m, L, plug);
  // The glass: a grid, swelling out in the middle. N: its normal's twice as long as it should be, so there's no ink on the curve.
  const N = [2 * Math.sin(ry), 0, 2 * Math.cos(ry)]; const s = mesh(); { const [w, h, n] = [0.402, 0.322, 8]; const at = (i, j) => { const [u, v] = [i / n * 2 - 1, j / n * 2 - 1]; const q = 1 - 0.035 * (v * v); const e = 1 - 0.035 * (u * u); const [X, Z] = L(-0.045 + u * w / 2 * q, 0.206 + 0.026 * (1 - (u * u + v * v) / 2)); return [X, 0.94 + v * h / 2 * e, Z]; }; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]; for (const k of [[0, 1, 2], [0, 2, 3]]) s.tri('screen', ...k.map((q) => at(...c[q])), ...k.map((q) => c[q].map((v) => v / n)), 1, N); } }
  const [fx, fz] = L(-0.04, 0.85);
  // Its light comes off of the glass, from the left half of it and the right half, and it only goes into the room. shine(l, r, blue): how bright they are, from 0 to 1 (shine.js).
  const lights = [-0.146, 0.056].map((a) => { const [X, Z] = L(a, 0.245); return { x: X, y: 0.94, z: Z, i: 0, k: 0.55, c: [1, 1, 1], wide: 0.2, tall: 0.3, face: [Math.sin(ry), 0, Math.cos(ry)], dir: [Math.sin(ry), 0, Math.cos(ry), 0.02], soft: 0.3, glow: 0, air: 0.7, reach: 5.5 }; });
  // near: what of it lies on the set itself and the shelf in front of it, more on the side where the picture's brighter. That's for when the room's dark.
  const spill = { x: 0, y: 0.92, z: 0, i: 0, k: 5, c: [1, 1, 1], fill: true }; lights.push(spill);
  const shine = (l, r, blue = 0, near = 0) => { lights[0].i = TVL * l; lights[1].i = TVL * r; const [X, Z] = L(-0.045 + 0.16 * (r - l) / (r + l + 0.05), 0.46); Object.assign(spill, { x: X, z: Z, i: 2.2 * near * (l + r) / 2 }); for (const q of lights) q.c = [1 - 0.2 * blue, 1 - 0.12 * blue, 1]; }; if (on) shine(0.3, 0.3, 1);
  const glass = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([u, v]) => { const [X, Z] = L(-0.045 + u * 0.201, 0.215); return [X, 0.94 + v * 0.161, Z]; }); // its corners, from the top left
  return { glass, items: [G.mesh(m)], screen: G.mesh(s, { tint: [0.5, 0.66, 1], gain: 1.5 }), lights, shine, wall: { x, z, hw: 0.36, hd: 0.26, ry }, at: { x: L(-0.04, 0.2)[0], y: 0.94, z: L(-0.04, 0.2)[1] }, front: { x: fx, z: fz } };
}
// The gap under a door with the light on in the corridor, and up to three people standing out there. All you
// can see of them is where the light isn't. Nobody's colored.
function underDoor(G, Z1, w = 0.94) {
  const g = mesh(); g.box('glow', 0, 0.014, Z1 - 0.055, w - 0.03, 0.022, 0.012, { faces: 'nt' }); const strip = G.mesh(g, { gain: 0.8 });
  const light = { x: 0, y: 0.1, z: Z1 - 0.2, i: 1.5, k: 5 };
  // One pair of feet, and the shadow they throw. They're put somewhere and they stay there. They come and go
  // slowly (show, 0 to 1): the light's still there where they're going to be, and it gets darker.
  const feet = [-1, 1].map(() => { const b = mesh(); b.box('glow', 0, 0.014, 0, 0.085, 0.024, 0.014, { faces: 'nst' }); const s = mesh(); s.quad('shade', [-0.09, 0, 0], [0.09, 0, 0], [0.15, 0, -0.95], [-0.15, 0, -0.95], { uv: [0, 0.5, 1, 1] }); return [G.mesh(b, { on: false }), G.mesh(s, { on: false, decal: true })]; });
  const who = {
    at(x = 0, wide = 0.075) { feet.forEach(([b, s], i) => { const X = x + (i ? wide : -wide); b.m = mat4.at(X, 0, Z1 - 0.066); s.m = mat4.at(X, 0.006, Z1 - 0.07, -x * 0.5); }); },
    show(k) { for (const [b, s] of feet) { b.on = s.on = k > 0.004; b.gain = strip.gain * (1 - k); s.gain = k; } },
  };
  return { items: [strip, ...feet.flat()], strip, light, who };
}
// The door of her room, which opens once (door.js): shut, or swung in on its hinges, with something behind it.
// A piece of paper that's gone under a door: something that's been torn off and written on, a strip off her label
// maker, a page out of her notebook, or some paper with her labels stuck on it. Flat, with its middle at 0.
export function sheet(G, kind = 'paper') {
  const m = mesh(); const [w, d] = kind === 'tape' ? [0.24, 0.036] : kind === 'page' ? [0.13, 0.19] : [0.17, 0.12];
  if (kind === 'tape') { m.box('white', 0, 0, 0, w, 0.003, d, { sh: 1.1 }); m.box('black', 0, 0.002, 0, w - 0.012, 0.002, d - 0.012); for (let i = 0; i < 13; i++) if (i % 5 !== 3) m.box('white', -w / 2 + 0.024 + i * 0.0158, 0.0035, 0, 0.0085, 0.001, 0.013, { sh: 1.2 }); } else {
    // Folded once each way and flattened out again, so it stands up a little along the folds, and one corner's come up.
    const lift = (x, z) => 0.0012 + 0.0042 * Math.exp(-Math.abs(z - x * 0.04) * 70) + 0.003 * Math.exp(-Math.abs(x + 0.006) * 80) + 0.012 * Math.max(0, x / w + z / d - 0.62) ** 1.5 * 2 + 0.0012 * Math.sin(x * 55 + z * 31); const P = (a, b, c) => [a, b, c]; const cut = [0, 0.14, 0.3, 0.42, 0.465, 0.5, 0.56, 0.7, 0.85, 1]; const f = (u, v) => { const [x, z] = [(u - 0.5) * w, (v - 0.5) * d]; return [x, lift(x, z), z]; };
    skin(m, 'white', P, f, 0, 0, { us: cut, vs: cut, turn: true, sh: (u, v) => { const [x, z] = [(u - 0.5) * w, (v - 0.5) * d]; return 1.1 - 0.42 * Math.exp(-(((Math.abs(z - x * 0.04) - 0.006) / 0.005) ** 2)) - 0.3 * Math.exp(-(((Math.abs(x + 0.006) - 0.006) / 0.005) ** 2)); } });
    const n = kind === 'page' ? 3 : 4; for (let i = 0; i < n; i++) { const [x, z, l, h] = [-0.008 + (i % 2) * 0.006, d * (0.3 - i * 0.2), w * (i === n - 1 ? 0.42 : 0.76), kind === 'taped' ? 0.016 : 0.0045]; skin(m, 'dark', P, (u, v) => { const [a, c] = [x + (u - 0.5) * l, z + (v - 0.5) * h]; return [a, lift(a, c) + 0.0009, c]; }, 8, kind === 'taped' ? 3 : 1, { turn: true, sh: kind === 'taped' ? 0.5 : 1.5 }); }
  }
  return G.mesh(m);
}
function herDoor(G, m, Z1) {
  const sm = mesh(); dormDoor(m, 0, Z1, Math.PI, { w: 0.92, leaf: sm }); I.latch(sm, at(-0.36, 1.16, Z1 - 0.038, Math.PI)); const shut = G.mesh(sm);
  const lm = mesh(); for (const s of [0, 1]) doorFace(lm, at(0.46, 0.012, s ? -0.0175 : 0.0175, s * Math.PI), 0.92, 2.033); lm.box('wood', 0.46, 1.0285, 0, 0.92, 2.033, 0.035, { faces: 'ewtb', sh: 1.4 }); keyplate(lm, at(0.835, 1, 0)); lever(lm, at(0.835, 1, 0)); I.latch(lm, at(0.82, 1.16, 0.0175)); for (const y of [0.25, 1.78]) hingeAt(lm, at(0.002, y, 0.02)); const leaf = G.mesh(lm, { on: false });
  const hole = (mat, o) => { const q = mesh(); q.quad(mat, [0.46, 0, Z1 - 0.012], [-0.46, 0, Z1 - 0.012], [-0.46, 2.05, Z1 - 0.012], [0.46, 2.05, Z1 - 0.012]); return G.mesh(q, { on: false, ...o }); }; const dark = hole('black', { flat: true }); const lit = hole('glow', { gain: 0.9 });
  return { items: [shut, leaf, dark, lit], at: [[0.46, 0, Z1], [-0.46, 0, Z1], [-0.46, 2.05, Z1], [0.46, 2.05, Z1]], open(k, light = false) { shut.on = false; leaf.on = true; (light ? lit : dark).on = true; leaf.m = mat4.at(0.46, 0, Z1 - 0.045, Math.PI - k * 1.62); } };
}

// The corridor outside Room 214, the way it is on the tapes. (On the eleventh night it's halls.js.)
export function corridor(G) {
  const m = mesh(); const [H, W, N] = [2.5, 1.05, -26.4]; const r = seeded(214); shell(m, -W, W, N, 3, H);
  // The rail and the skirting stop at each door frame.
  const gaps = { '-1': [], 1: [] }; for (let i = 0; i < 7; i++) { const z = -1.8 - i * 3.5; gaps[-1].push(z); if (z - 1.4 > N + 0.7) gaps[1].push(z - 1.4); }
  for (const s of [-1, 1]) { let from = 3; for (const g of [...gaps[s], null]) { const to = g == null ? N : g + 0.53; if (from - to > 0.02) { rails(m, s, W, to, from); } if (g != null) from = g - 0.53; } }
  // Everybody's shoes, outside their doors.
  for (let i = 0; i < 7; i++) {
    const z = -1.8 - i * 3.5; const z2 = z - 1.4; const right = z2 > N + 0.7;
    dormDoor(m, -W, z, Math.PI / 2); if (right) dormDoor(m, W, z2, -Math.PI / 2, { open: i === 4 ? 1 : 0 }); const [q1, q2] = [r() < 0.75, r() < 0.65]; if (q1) shoes(m, -W + 0.24, z + 0.66, Math.PI / 2); if (q2 && right) shoes(m, W - 0.24, z - 0.78, -Math.PI / 2, 0.7);
  }
  dormDoor(m, 0, N, 0, { w: 0.92 }); shoes(m, 0.76, N + 0.25, 0.2, 0.9);
  const tubes = []; for (let i = 0; i < 4; i++) { const z = -3 - i * 7; const on = i === 0 || i === 2; battenAt(m, at(0, H - 0.075, z)); tubeLight(m, at(0, H - 0.075, z), on); if (on) tubes.push({ x: 0, y: H - 0.25, z, i: 1.7, tube: true }); } tubes.push({ x: 0, y: H - 0.4, z: -24, i: 0.9, tube: true });
  // A board with notices, a fire extinguisher, a bucket and mop, a payphone, a pipe along the ceiling.
  corkAt(m, at(-W, 1.55, -3.55, Math.PI / 2), 1.1, 0.75); for (let i = 0; i < 7; i++) sheetAt(m, at(-W + 0.019, 1.4 + (i % 3) * 0.16, -3.95 + i * 0.13, Math.PI / 2, 0, (r() - 0.5) * 0.2), 0.12, 0.16, { kind: i });
  extinguisherAt(m, at(W, 0, -5.2, -Math.PI / 2));
  const zb = -14.05; bucket(m, -W + 0.26, 0, zb, 0.15, { ice: false }); I.mop(m, at(-W + 0.13, 0, zb + 0.34, 0, 0, 0.04));
  payphone(m, W, -15.45, -Math.PI / 2, { off: false });
  for (let i = 0; i < 3; i++) hangerAt(m, at(0, H - 0.17, -4.25 - i * 7)); pipeAt(m, at(W - 0.09, H - 0.105, 3), 3 - N);
  return { items: [G.mesh(m)], walls: m.walls, ground: () => 0, lights: tubes, bounds: [-W + 0.3, W - 0.3, N + 0.55, 2.5], endZ: N, env: { amb: 0.02, fogK: 0.035, fogC: 0.03, fogS: 0.03, snow: 0 }, cam: { x: 0.12, y: 1.5, z: 1.7, yaw: 0, pitch: -0.045, fov: 1.05 }, end: { x: 0, z: N + 1.5 }, girlAt: { x: 0.02, z: N + 0.62 }, near: { x: -0.35, z: N + 4.6, yaw: 0.09 } };
}

export function oneDoor(G) {
  const m = mesh(); const H = 2.5; shell(m, -2.4, 2.4, -0.02, 5, H); rail(m, -1.49, 0.97, 0, 1.82, 0.04); rail(m, 1.49, 0.97, 0, 1.82, 0.04); dormDoor(m, 0, -0.02, 0, { w: 0.92 }); shoes(m, 0.78, 0.24, 0.15, 0.9); I.plate(m, at(-1.3, 1.35, -0.02)); I.paperOn(m, at(1.15, 1.5, -0.02, 0, 0, 0.03), 0.24, 0.32, { seed: 3 }); for (const s of [-1, 1]) skirt(m, s * 1.48, -0.02, 0, 1.84, 0.7);
  return { items: [G.mesh(m)], walls: [], ground: () => 0, lights: [{ x: -0.7, y: 2.3, z: 1.5, i: 2.2 }], env: { amb: 0.02, fogK: 0.03, fogC: 0.02, fogS: 0.012, snow: 0 }, cam: { x: -0.25, y: 1.42, z: 3.1, yaw: 0.07, pitch: -0.03, fov: 0.98 }, end: { x: -0.12, z: 1.9 }, girlAt: { x: 0.02, z: 0.62 }, near: { x: -0.25, z: 3.1, yaw: 0.07 } };
}

// Somebody's kitchen table, with the camera on the end of it (the letters that were on the tapes first).
export function home(G) {
  const m = mesh(); const H = 2.4; shell(m, -1.9, 1.9, -2.5, 1.6, H, { dado: 'plaster', floor: 'floor' });
  I.counter(m, at(0.2, 0, -2.49), 2.9, 0.9125, 0.6);
  // The rice, on a ring at the back, and the lid's not on straight.
  I.burner(m, at(0.95, 0.9125, -2.18)); I.pot(m, at(0.8, 0.988, -2.19, 0.3));
  m.box('dark', -0.55, 1.62, -2.49, 0.95, 0.8, 0.01, { faces: 's' }); I.casement(m, at(-0.55, 1.62, -2.5), 1.07, 0.9, { glass: 0.018, sh: 0.8, snow: false, mat: 'white' }); I.sill(m, at(-0.55, 1.15, -2.5), 1.12, { d: 0.11, sh: 0.85, mat: 'white' }); I.rod(m, at(-0.55, 2.13, -2.42), 1.42, { back: 0.08, r: 0.011 }); for (const s of [-1, 1]) curtain(m, [-0.55 + s * 0.38, -2.42], [-0.55 + s * 0.63, -2.42], 1.17, 2.125, { waves: 4, deep: 0.022, sh: 1.1, seed: s + 5 });
  for (let i = 0; i < 4; i++) I.cup(m, at(0.62 + i * 0.17, 1.5725, -2.36, i * 1.9), i, 0.9); I.shelf(m, at(0.88, 1.56, -2.5), 0.8, 0.24, 0.025, [-0.3, 0.3], { sh: 1.4, under: 0.1 }); I.calendar(m, at(1.45, 1.75, -2.5), 0.24, 0.32);
  // The table, and what's going in the parcel.
  tableAt(m, 0, 0, 0.05, 1.7, 1.0, { h: 0.7075, sh: 1.5 });
  I.parcel(m, at(0.42, 0.7325, 0.12, -0.25)); I.sock(m, at(-0.42, 0.7325, 0.1, 0.4)); I.sock(m, at(-0.37, 0.756, 0.1, 0.62, 0.02)); I.mug(m, at(-0.62, 0.7325, -0.2, 2.2));
  I.pendant(m, at(0, H, -0.35), { l: 0.53, R: 0.21, r: 0.06, h: 0.15, bulb: 'glow' });
  return { items: [G.mesh(m)], walls: [], ground: () => 0, lights: [{ x: 0, y: 1.62, z: -0.3, i: 1.7 }, { x: 0.4, y: 2.1, z: -1.5, i: 0.9 }], env: { amb: 0.05, fogK: 0.02, fogC: 0.02, fogS: 0.01, snow: 0 }, cam: { x: 0.08, y: 1.12, z: 1.15, yaw: -0.05, pitch: 0.02, fov: 0.95 }, end: { x: 0.08, z: 0.9 }, girlAt: { x: -0.12, z: -0.82 } };
}
export function gate(G) {
  const m = mesh(); const r = seeded(77);
  m.quad('asphalt', [-40, 0, 14], [40, 0, 14], [40, 0, -44], [-40, 0, -44]); for (let i = 0; i < 9; i++) m.box('gray', -16 + i * 4, 0.008, 5.6, 2, 0.02, 0.12, { sh: 1.6 }); for (const s of [-1, 1]) m.box('plaster', s * 21.15, 0.05, 1.9, 37.7, 0.14, 0.25, { sh: 0.9 });
  for (const s of [-1, 1]) { m.box('brick', s * 2.7, 1.45, 0, 0.8, 2.9, 0.8, { foot: 0.6, sh: 1.1 }); I.cap(m, at(s * 2.7, 2.9, 0), 1); m.box('brick', s * 12, 0.95, 0, 17.8, 1.9, 0.35, { foot: 0.55 }); I.run(m, 'plaster', at(s * 12, 1.9, 0), [[0, -0.18, 0.4], [0, -0.24, 0.5], [0.06, -0.25, 0.9], [0.075, -0.235, 1.05], [0.11, 0, 1.1], [0.075, 0.235, 1.05], [0.06, 0.25, 0.9], [0, 0.24, 0.5], [0, 0.18, 0.4]], -8.9, 8.9); for (let i = 0; i < 8; i++) { m.box('iron', s * (4 + i * 2.2), 2.3, 0, 0.05, 0.6, 0.05, { sh: 1.5 }); I.spear(m, at(s * (4 + i * 2.2), 2.58, 0), 1.2); } m.box('iron', s * 11.7, 2.56, 0, 15.6, 0.04, 0.03, { sh: 1.5 }); }
  I.sign(m, at(-2.7, 1.75, 0.4));
  // One half's shut and the other's been left open.
  const leaf = (x, z, ry) => I.gateLeaf(m, at(x, 0, z, ry)); leaf(-2.3, 0, 0); leaf(2.3, -0.42, 2.05);
  // Bare cherry trees up the drive, and the building at the end of it with one window lit.
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) tree(m, s * (4.6 + r() * 0.5), 0, -4.5 - i * 5.2, 1.25, r);
  m.box('plaster', 0, 4, -38, 40, 9, 5, { sh: 0.7 }); for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) m.box(i === 9 && j === 1 ? 'glow' : 'dark', -17 + i * 2.6, 1.7 + j * 2.7, -35.48, 1.3, 1.5, 0.06, { faces: 's' });
  I.gateLamp(m, at(-3.95, 0, 2.6)); for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 14; const z = (r() - 0.5) * 12 - 2; if (Math.abs(z) > 0.6 && Math.abs(z - 1.9) > 0.2) m.box('paper', x, 0.006, z, 0.07, 0.01, 0.1, { ry: r() * 6, sh: 0.5 }); }
  return { items: [G.mesh(m)], walls: [], ground: () => 0, lights: [{ x: -3.25, y: 3.7, z: 2.7, i: 3, k: 0.3 }, { x: 6.4, y: 4.5, z: -34.6, i: 2.4 }, { x: 0.5, y: 5, z: -14, i: 2.2, k: 0.12 }], env: { amb: 0.05, fogK: 0.03, fogC: 0.2, fogS: 0.045, snow: 0, sky: true, curve: 0.8, lift: 0.8 }, cam: { x: -0.7, y: 1.55, z: 6.6, yaw: 0.02, pitch: 0.04, fov: 1.05 }, end: { x: 1, z: -6 }, girlAt: { x: 1.2, z: -3.4 }, near: { x: 0.2, z: 3.4, yaw: 0.14 } };
}

// Laid for five hundred.
// day: lunchtime, after everybody's gone, with tables you can't walk through. The only tray left is hers.
export function canteen(G) {
  const m = mesh(); const H = 3.7; shell(m, -11, 11, -30, 3, H, { dado: 'plaster' });
  for (let c = -1; c <= 1; c++) for (let i = 0; i < 9; i++) {
    const x = c * 6.6; const z = -1.6 - i * 3.1; I.mealTable(m, at(x, 0, z), { far: c < 0 ? i > 1 : i > 5 }); // she only ever walks past the ends of them, at x = 3.3
    for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { const X = x - 2.3 + k * 0.575; const Z = z + s * 0.22; if (i < 6 && Math.abs(X - 3.3) < 1.9) { I.tray(m, at(X, 0.766, Z), false, 0.95); I.rice(m, at(X - 0.1, 0.772, Z, k * 1.3), 0, false); I.soup(m, at(X + 0.09, 0.772, Z - 0.03), true, false); I.sticks(m, at(X, 0.772, Z + 0.11), k); I.stool(m, at(X, 0, z + s * 0.78, k), false); continue; } { m.box('iron', X, 0.774, Z, 0.42, 0.018, 0.3, { sh: 2.7, faces: 'nst' }); m.tube('white', X - 0.1, 0.813, Z, 0.045, 0.06, { r2: 0.07, seg: 6, sh: 0.95 }); m.tube('dark', X + 0.09, 0.803, Z - 0.03, 0.05, 0.04, { r2: 0.065, seg: 6, sh: 1.8 }); if (i < 5) m.box('wood', X, 0.787, Z + 0.11, 0.22, 0.008, 0.012, { sh: 1.8, faces: 't' }); } if (i < 6) { m.tube('wood', X, 0.45, z + s * 0.78, 0.15, 0.04, { seg: 7, sh: 1.2 }); m.box('iron', X, 0.215, z + s * 0.78, 0.04, 0.43, 0.04, { sh: 1.4, faces: 'nsew' }); } }
  }
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { m.box('dark', s * 10.985, 2.1, -3 - i * 4.6, 2.6, 1.7, 0.02, { ry: -s * Math.PI / 2, faces: 's' }); I.hallWindow(m, at(s * 11, 2.1, -3 - i * 4.6, -s * Math.PI / 2)); }
  I.hatch(m, at(0, 0, -29), 14, 1.1, 0.8); m.box('dark', 0, 1.9, -29.97, 13, 1.4, 0.03, { faces: 's' }); m.box('plaster', 0, 2.72, -29.8, 13.4, 0.2, 0.38);
  m.tube('white', 0, 3.2, -29.97, 0.32, 0.05, { axis: 'z', seg: 18 }); m.box('dark', 0, 3.29, -29.94, 0.025, 0.2, 0.01); m.box('dark', 0.06, 3.16, -29.94, 0.02, 0.15, 0.01, { rz: 1 });
  // The lamps, on two rods each.
  for (let c = -1; c <= 1; c++) for (let i = 0; i < 4; i++) { const z = -3 - i * 7.4; I.hungLamp(m, at(c * 6.6, H - 0.35, z)); if (c === 0 && i !== 2) m.box('glow', 0, H - 0.385, z, 1.4, 0.03, 0.1, { faces: 'nsewb' }); }
  return { items: [G.mesh(m)], walls: [], ground: () => 0, lights: [{ x: 0, y: H - 0.5, z: -3, i: 4.5, k: 0.2, tube: true }, { x: 0, y: H - 0.5, z: -10.4, i: 4.5, k: 0.2, tube: true }, { x: 0, y: H - 0.5, z: -25.2, i: 5, k: 0.2, tube: true }], env: { amb: 0.02, fogK: 0.022, fogC: 0.03, fogS: 0.008, snow: 0 }, cam: { x: 3.25, y: 1.62, z: 1.6, yaw: -0.16, pitch: -0.15, fov: 1.12 }, end: { x: 3.3, z: -18 }, girlAt: { x: 0.6, z: -18.65 }, near: { x: 3.3, z: -9, yaw: -0.24 } };
}

// A videotape, lying flat, with a blank label on it and the two reels showing through the top.
export function tapeBox(G) {
  const m = mesh(); I.cassette(m, (a, b, c) => [a, b, c]);
  return G.mesh(m);
}

// ── what's different in her room ──
// A bowl, with milk in it or with only a white ring dried on the bottom, and pour(k) while she's filling it.
function milk(G, x, y, z, how) {
  const b = mesh(); I.bowlOf(b, at(x, y, z));
  const f = mesh(); I.milkTop(f, at(0, 0.0015, 0)); const top = G.mesh(f); const set = (k) => { top.on = k > 0.01; const s = 0.7 + 0.3 * k; const q = mat4.at(x, y + 0.008 + 0.026 * k, z, 0, 0, 0, s); top.m = q; }; set(how === 'full' ? 1 : 0);
  return { items: [G.mesh(b), top], pour: set };
}
const carton = (m, x, y, z, ry = 0.3) => I.milkCarton(m, at(x, y, z, ry));
// Where the chair's legs are supposed to be. Four corners in chalk.
function chalk(G, items, x, z, ry) { const m = mesh(); const P = at(x, 0, z, ry); [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b], i) => I.chalkMark(m, (u, v, w) => P(a * (0.225 + u), v, b * (0.225 + w)), i)); items.push(G.mesh(m)); }
// A bed with its covers turned down for somebody.
function turned(m, x, z, y, w = 0.96) {
  const [W, l, low] = [w - 0.03, w > 0.8 ? 0.95 : 0.92, w > 0.8 ? 0.28 : 0.09]; const P = hang(x, y, z); stuff('cotton', m); stuff('blanket', m); pillow(m, x, y + 0.004, z - 0.72, 0, { w: w * 0.6, sh: 1 });
  stamp(m, `beds turned ${w}`, P, (q, O) => { sheeting(q, O, { w: W - 0.04, z0: -l, z1: -0.1, sh: 0.95 }); spread(q, O, { w: w > 0.8 ? W + 0.035 : W, z0: -0.19, z1: l, low, dark: 0.55, sheet: 0.86, band: 0.3, tilt: 0.05, fat: 0.02, foot: [0.52, 0.92] }); });
}
// The one by the door, in her house (boxRoom).
function woodBox(m, x, z, ry) { I.crate(m, at(x, 0, z, ry + Math.PI)); m.walls.push({ x, z, hw: 0.36, hd: 0.21, ry }); }
// Only the frame of a door, with nothing in it.
export function doorway(m, x, z, ry, { w = 0.86, h = 2.04 } = {}) { casing(m, at(x, 0, z, ry), w, h); }

// ───────────────────────── Room 214 ─────────────────────────
// The window's at the north end, the door's at the south, and hers is the bed on the east wall.
//   otherBed  'stripped' | 'made'     given  what isn't hers any more
//   chair     'desk' | 'bed' | 'door' | 'middle'    drawer, wardrobe  open    wet  her boots, and what ran off them
//   gap       the corridor light under the door     clock  the alarm clock on her desk     tv  a television, and it's on
//   bowl      'full' | 'ring' (it's been drunk)     and one thing for each evening (evening.js): boots 'bed' | 'one' ·
//             marks around the chair · otherBed 'down' · figures 4 · small: a child's coat · long: that much longer ·
//             window 'none' | 'door' · box by the door     holes: ways through it (maze.js)
// Nothing in here moves by itself. It's only different from one night to the next, the way it would be if she'd done it.
const CHAIRS = { desk: [1.28, 1.02, -1.5], bed: [0.62, -1.15, 1.45], door: [-0.02, 2.02, Math.PI], side: [0.8, 1.86, 3.0], middle: [0.1, 0.55, 2.7] };
export function dorm(G, { otherBed = 'made', given = [], chair: where = 'desk', drawer = false, wardrobe = false, wet = false, gap = true, clock = true, tv = false, bowl = 'full', boots: stand = null, marks = false, figures = 3, small = false, long = 0, window: win = 'window', box = false, holes = null, exit = null, loose = false } = {}) { // exit: [w, h], and there's an opening where her door is (tapenight.js)
  const tape = (exit && !exit.cloth) || (!gap && !holes); // The one in the tapes, and the one with the tape in it, keep the cloth that they've always had.
  const m = mesh(); const [W, H, Z0, Z1] = [2.15, 2.5, -2.7, 2.5 + long]; const r = seeded(2141); const has = (id) => !given.includes(id);
  const parts = loose ? {} : null; const own = (id) => (parts ? (parts[id] ||= mesh()) : m); // loose: what she can pick up on the last night is all for itself (P.loose, keep.js), and there's something under it
  shell(m, -W, W, Z0, Z1, H, { floor: 'floor', dado: null, holes: holes || (exit ? { s: [-exit[0] / 2, exit[0] / 2, exit[1]] } : {}) }); for (const s of [-1, 1]) skirt(m, s * W, (Z0 + Z1) / 2, -s * Math.PI / 2, Z1 - Z0 - 0.01); if (win === 'door' || holes) for (const s of [-1, 1]) skirt(m, s * 1.355, Z0, 0, 1.58); else skirt(m, 0, Z0, 0, W * 2 - 0.01); for (const s of [-1, 1]) skirt(m, s * 1.355, Z1, Math.PI, 1.58); for (const s of [-1, 1]) rail(m, s * (W - 0.012), 2.2, (Z0 + Z1) / 2, 0.024, Z1 - Z0);
  const leaves = holes || exit ? null : herDoor(G, m, Z1); if (exit) doorway(m, 0, Z1, Math.PI, { w: exit[0], h: exit[1] }); if (holes) { doorway(m, 0, Z1, Math.PI, { w: 0.92 }); doorway(m, 0, Z0, 0, { w: 0.92 }); } m.box('dark', 0, 0.006, Z1 - 0.045, 0.94, 0.01, 0.05);
  // A switch, the rules of the house, and two hooks with her coat and her bag.
  I.plate(m, at(0.74, 1.22, Z1, Math.PI), { up: H - 1.22 }); I.paperOn(m, at(-0.86, 1.5, Z1, Math.PI), 0.3, 0.42, { seed: 2 });
  I.pegs(m, at(W, 1.68, 2.0, -Math.PI / 2), 0.6, [-0.18, 0.18]);
  if (tape) coatOnTape(m, W - 0.02, 1.66, 1.8, -Math.PI / 2, { sh: 0.5 }); else once(own('coat'), 'coat', (q) => coat(q, W - 0.02, 1.66, 1.8, -Math.PI / 2, { sh: 0.5, k: 0.92, kind: 'loop2', fur: true })); if (small) (tape ? coatOnTape : coat)(m, W - 0.02, 1.66, 2.2, -Math.PI / 2, { sh: 0.62, k: 0.52, kind: 'shut' }); else bag(m, W - 0.03, 1.66, 2.2, -Math.PI / 2);
  // Beds, with their heads to the window.
  const bed = (x, how) => {
    const s0 = x > 0 ? -1 : 1; const L = m; bedFrame(L, x, 0, -1.45, 0, { w: 0.92, l: 2, mat: 'enamel' }); mattress(L, x, 0.35, -1.45, 0.88, 0.18, 1.9, { sh: how === 'stripped' ? 0.62 : 0.95, plain: how !== 'stripped' });
    if (how === 'stripped') { pillow(L, x + 0.05, 0.53, -2.18, 0.1, { w: 0.52, sh: 0.8 }); return; }
    // The pillow, the covers with the sheet turned down over them, and a blanket across the foot.
    if (how === 'down') { if (tape) { turned(L, x, -1.45, 0.53); return; } sheeting(L, hang(x, 0.53, -1.45), { z1: 0.1, sh: 0.95 }); pillow(L, x + 0.03, 0.535, -2.15, 0.12); covers(L, hang(x, 0.532, -1.45), { w: 0.93, slept: true, sh: 0.85, sheet: 1.2 }); return; }
    if (loose) sheeting(L, hang(x, 0.53, -1.45), { z1: 0.94, sh: 0.95 }); pillow(x > 0 ? own('pillow') : L, x, loose ? 0.535 : 0.53, -2.17); if (!tape) { covers(own(x > 0 ? 'blanket' : 'blanket2'), hang(x, loose ? 0.536 : 0.532, -1.45), { w: 0.93, sh: 0.7, sheet: 1.2 }); return; }
    stuff('blanket', L); stuff('cotton', L); stamp(L, 'beds made', hang(x, 0.532, -1.45), (q, P) => spread(q, P, { w: 0.965, z0: -0.45, dark: 0.55, sheet: 0.86, band: 0.24, foot: [0.5, 0.93] }));
  };
  bed(W - 0.55, 'made'); bed(-W + 0.55, otherBed); m.walls.push({ x: W - 0.52, z: -1.45, hw: 0.55, hd: 1.05, ry: 0 }, { x: -W + 0.52, z: -1.45, hw: 0.55, hd: 1.05, ry: 0 });
  // Lüft's calendar was here. The wall's cleaner where it hung.
  if (otherBed === 'stripped') { m.box('plaster', -W + 0.004, 1.62, -1.2, 0.36, 0.48, 0.004, { ry: Math.PI / 2, faces: 's', sh: 1.7 }); I.nail(m, at(-W, 1.84, -1.2, Math.PI / 2)); }
  else I.calendar(m, at(-W, 1.62, -1.2, Math.PI / 2));
  // The window: dark outside, curtains, and a radiator under it that somebody's pulled away from the wall on one side.
  if (win === 'door') dormDoor(m, 0, Z0, 0, { w: 0.92 });
  if (win === 'window' && !holes) { m.box('dark', 0, 1.55, Z0 + 0.008, 1.3, 1.15, 0.01, { faces: 's' }); I.casement(m, at(0, 1.55, Z0), 1.43, 1.21, { bar: 0.05 }); I.sill(m, at(0, 0.927, Z0), 1.46); }
  if (win !== 'door' && !holes) { I.rod(m, at(0, 2.3, Z0 + 0.12), 2.1, { on: [-0.92, -0.875, -0.82, -0.765, 0.765, 0.82, 0.875, 0.92] }); for (const s of [-1, 1]) { once(own(s < 0 ? 'curtain0' : 'curtain1'), `curtain ${[s, Z0]}`, (q) => curtain(q, [s * 0.74, Z0 + 0.13], [s * 1.01, Z0 + 0.13], 0.96, 2.285, { waves: 4.4, deep: 0.03, sh: 0.8, seed: s + 3, ring: [0.0235, -0.01 * s] })); }
  I.heater(m, at(0, 0, Z0 + 0.13), { lean: 0.026 }); m.walls.push({ x: 0, z: Z0 + 0.1, hw: 0.68, hd: 0.14, ry: 0 }); }
  // By her bed: a stool with a glass of water on it, a flashlight, slippers.
  I.nightstand(m, at(0.86, 0, -2.3)); I.tumbler(m, at(0.8, 0.48, -2.34)); I.torch(m, at(0.93, 0.48, -2.24, 0.5 + Math.PI / 2)); m.walls.push({ x: 0.86, z: -2.3, hw: 0.17, hd: 0.17, ry: 0 });
  for (const [x, z, q] of [[0.98, -1.28, 1.2], [0.95, -1.12, 1.5]]) { m.pad('cloth', x, 0.012, z, 0.088, 0.022, 0.25, { ry: q, r: 0.011, sh: 0.9 }); m.pad('felt', x + Math.sin(q) * 0.055, 0.045, z + Math.cos(q) * 0.055, 0.098, 0.052, 0.125, { ry: q, r: 0.024, sh: 1.5, taper: 0.8 }); }
  // Over it, a photograph, a race card, and what she's won.
  if (has('photo')) { const m = own('photo'); I.photo(m, at(W, 1.62, -1.5, -Math.PI / 2), 0.34, 0.27, 0.035); m.box('paper', W - 0.03, 1.62, -1.5, 0.28, 0.21, 0.01, { ry: -Math.PI / 2, faces: 's', sh: 0.8, uv: [0, 0, 0.1, 0.06] }); m.box('dark', W - 0.036, 1.59, -1.53, 0.05, 0.14, 0.002, { ry: -Math.PI / 2, faces: 's', sh: 3 }); m.box('dark', W - 0.036, 1.6, -1.45, 0.06, 0.16, 0.002, { ry: -Math.PI / 2, faces: 's', sh: 5 }); } if (!has('photo') || loose) { m.box('plaster', W - 0.004, 1.62, -1.5, 0.34, 0.27, 0.004, { ry: -Math.PI / 2, faces: 's', sh: 1.7 }); I.nail(m, at(W, 1.72, -1.5, -Math.PI / 2)); }
  I.paperOn(m, at(W, 1.52, -0.62, -Math.PI / 2), 0.42, 0.58, { pins: [[-0.46, 0.47], [0.46, 0.47], [-0.46, -0.47]], sh: 0.9, curl: 0.03, seed: 4 });
  I.pegs(m, at(W, 2.02, -1.9, -Math.PI / 2), 0.5, [], { h: 0.05, t: 0.026 }); for (let i = 0; i < 3; i++) { const z = -2.05 + i * 0.15; I.nail(m, at(W - 0.024, 2.018, z, -Math.PI / 2), 0.022); if (i === 0 || has(`medal${i - 1}`)) I.medal(m, at(W - 0.026, 2.018, z, -Math.PI / 2), i); }
  // Her desk, by the door. A lamp that doesn't work, a notebook, letters, a label maker, pens, a mug.
  const dx = W - 0.32; const top = 0.745; tableAt(m, dx, 0, 0.95, 0.6, 1.1, { sh: 1.4 }); I.pedestal(m, at(dx - 0.275, 0.697, 0.62, -Math.PI / 2), 0.34, 0.26, 0.53); m.walls.push({ x: dx, z: 0.95, hw: 0.32, hd: 0.57, ry: 0 });
  I.deskLamp(m, at(W - 0.13, top, 0.84, -Math.PI / 2 + 0.08));
  I.notebook(m, at(dx - 0.13, top, 0.93, -Math.PI / 2 + 0.12)); I.pencil(m, at(dx - 0.13, top + 0.0135, 0.98, 0.9));
  if (has('letters')) I.letters(own('letters'), at(W - 0.14, top, 1.36, 0.06));
  if (has('labels')) I.labeler(m, at(dx - 0.12, top, 1.3, 2.36));
  I.penCup(m, at(W - 0.1, top, 1.08, 0.4)); I.mug(m, at(W - 0.24, top, 1.14, 0.25), { full: 0.24 });
  // A shelf of books over it, and a wastepaper basket under it.
  I.shelf(m, at(W, 1.42, 0.95, -Math.PI / 2), 0.96, 0.2, 0.03, [-0.39, 0.39]);
  { let z = 0.52; for (let i = 0; i < 15 && z < 1.2; i++) { const w = 0.022 + r() * 0.03; const h = 0.17 + r() * 0.08; const mat = ['cloth', 'leather', 'card'][Math.floor(r() * 3)]; const deep = 0.13 + r() * 0.03; I.book(m, at(W - 0.1 + 0.004 * (i % 3), 1.435, z + w / 2, -Math.PI / 2), w, h, deep, { mat, sh: 0.6 + r() * 0.9, kind: i }); z += w + 0.002; } I.book(m, at(W - 0.1, 1.4555, 1.4, -Math.PI / 2, 0, Math.PI / 2), 0.04, 0.2, 0.14, { mat: 'leather', sh: 0.95, kind: 3 }); I.book(m, at(W - 0.1, 1.4905, 1.375, -Math.PI / 2 + 0.2, 0, Math.PI / 2), 0.03, 0.17, 0.12, { mat: 'card', sh: 1, kind: 1 }); }
  I.basket(m, at(W - 0.3, 0, 1.24));
  // The shelf with the three of them on it, and the bowl of milk. Under it, a chest of drawers.
  I.shelf(m, at(-W, 1.32, 0.5, Math.PI / 2), 1.0, 0.26, 0.04, [-0.34, 0.34], { sh: 2.6, under: 0.13, reach: 0.56 });
  for (let i = 0; i < figures; i++) { const z = figures > 3 ? 0.21 + i * 0.185 : 0.24 + i * 0.26; const k = 1 + (i === 1 ? 0.12 : i === 3 ? -0.3 : 0); I.post(m, at(-W + 0.13, 1.34, z, Math.PI / 2 + [0.05, -0.08, 0.2, 0.1][i]), k, i); } I.joss(m, at(-W + 0.2, 1.34, 0.11, 0.6));
  const cx = -W + 0.24; I.chest(m, at(-W + 0.018, 0, 0.5, Math.PI / 2), { open: drawer }); m.walls.push({ x: cx, z: 0.5, hw: 0.25, hd: 0.47, ry: 0 });
  if (drawer) { const y = 0.61; for (let i = 0; i < 3; i++) m.box('cloth', cx + 0.345, y - 0.06, 0.26 + i * 0.24, 0.2, 0.05, 0.2, { sh: 0.6 + i * 0.3 }); }
  if (has('drum')) I.drum(own('drum'), at(cx, 0.815, 0.3));
  for (let i = 0; i < 2; i++) I.cup(m, at(cx + 0.02, 0.77, 0.66 + i * 0.14, i), i, 0.9);
  // A wardrobe with a suitcase and a box on top of it. In front of the door, a mat, and her boots.
  { const P = at(-W + 0.02, 0, 1.75, Math.PI / 2); I.wardrobe(m, wardrobe ? (a, b, c) => P(-a, b, c) : P, { ajar: wardrobe }); m.walls.push({ x: -W + 0.3, z: 1.75, hw: 0.28, hd: 0.475, ry: 0 }); }
  I.suitcase(m, at(-W + 0.28, 1.98, 1.6, Math.PI / 2 + 0.05)); I.shoebox(m, at(-W + 0.26, 1.98, 2.05, Math.PI / 2 - 0.12));
  I.doormat(m, at(0, 0, Z1 - 0.44)); if (box) woodBox(m, -0.98, Z1 - 0.34, 0.08);
  const bx = where === 'door' ? 0.82 : 0.7; const boots = mesh(); if (stand === 'one') boot(boots, bx, 0, Z1 - 0.3, Math.PI - 0.1, { side: 1, slump: 0.4 }); else { const [x, z] = wet ? [0.98, -0.62] : stand === 'bed' ? [0.84, -1.3] : [bx, Z1 - 0.3]; const ry = wet ? 1.4 : stand === 'bed' ? Math.PI / 2 : Math.PI; pair(boots, boot, x, 0, z, ry, { gap: 0.15, slump: wet ? 1 : 0.25 }); if (wet) boots.puddle('ice', x, 0.001, z, 0.3, 0.008, { sh: 0.35, seed: 3 }); }
  // A rug between the beds and the desk, and the light.
  I.rug(m, at(-0.1, 0, 0.25), 1.5, 1.1);
  I.tubeLamp(m, at(0, H, -0.1), { w: 0.22, b: -0.145, stem: 0.06 }); I.cordPull(m, at(0.07, H - 0.11, 0.3), 0.7);
  I.socket(m, at(-0.95, 0.3, Z0), { used: tv });
  const items = [G.mesh(m), G.mesh(boots)];
  const pour = milk(G, -W + 0.14, 1.34, 0.92, bowl); items.push(...pour.items); carton(m, cx - 0.12, 0.77, 0.9, Math.PI / 2 - 0.4);
  const cm = mesh(); const [hx, hz, hq] = CHAIRS[where]; if (marks) chalk(G, items, hx - 0.05, hz + 0.02, hq); chair(cm, 0, 0, 0, 0, 1, 'wood', 1.4); items.push(G.mesh(cm, { m: mat4.at(hx, 0.001, hz, hq) })); m.walls.push({ x: hx, z: hz, hw: 0.2, hd: 0.2, ry: hq });
  let face = null; if (clock) { face = clockFace(G, mesh, W - 0.15, top + 0.103, 0.52, -Math.PI / 2 - 0.35, { r: 0.083 }); items.push(...face.items); }
  const lights = [{ x: 0.1, y: 1.75, z: Z0 + 0.5, i: 1.9, k: 0.3 }, { x: 0.1, y: 1.95, z: 0.9, i: 0.62, k: 0.4 }]; let under = null;
  if (leaves) items.push(...leaves.items); if (gap && !holes && !exit) { under = underDoor(G, Z1); items.push(...under.items); lights.push(under.light); }
  let set = null; if (tv) { set = tvSet(G, 0, -2.18, 0, { on: true, plug: [[-0.25, 0.004, -2.47], [-0.7, 0.004, -2.46], [-0.93, 0.02, -2.56], [-0.97, 0.12, -2.63], [-0.976, 0.24, -2.648], [-0.976, 0.296, -2.654]] }); items.push(...set.items, set.screen); lights.push(...set.lights); m.walls.push(set.wall); }
  const kept = parts && Object.fromEntries(Object.entries(parts).map(([id, q]) => [id, G.mesh(q)])); if (kept) items.push(...Object.values(kept));
  return { items, loose: kept, walls: m.walls, ground: () => 0, lights, under, leaves, boots: items[1], tv: set, switchAt: { x: 0.74, y: 1.22, z: Z1 }, clock: face, bowl: { x: -W + 0.14, y: 1.36, z: 0.92, ...pour }, surface: 'bare', env: { amb: 0.05, fogK: 0.02, fogC: 0.01, fogS: 0.012, snow: 0 }, bounds: [-W + 0.25, W - 0.25, Z0 + 0.25, Z1 - 0.3], bedAt: { x: W - 0.62, y: 0.92, z: -1.95 }, up: { x: 0.6, z: -0.75 }, door: { x: 0, z: Z1 }, desk: { x: dx - 0.12, z: has('labels') ? 1.3 : 0.95 }, other: { x: -W + 0.55, z: -1.4 }, floorAt: { x: 0.12, z: 1.36 },
    // What there is to look at: x, y, z, and how near.
    see: { photo: [W, 1.62, -1.5, 1.9], letters: [W - 0.14, top, 1.36, 1.3], shelf: [-W + 0.13, 1.5, 0.5, 1.6], drum: [cx, 0.85, 0.3, 1.5], radiator: [0, 0.5, Z0 + 0.13, 1.5], window: [0, 1.55, Z0, 2], bed: [-W + 0.55, 0.6, -1.4, 1.9], card: [W, 1.52, -0.62, 1.5], coat: [W - 0.07, 1.3, 1.82, 1.4], door: [0, 1, Z1, 1.5] },
    cam: { x: 0.35, y: 1.5, z: 2.1, yaw: 0.02, pitch: -0.12, fov: 1.2 }, end: { x: 0, z: -0.6 }, girlAt: { x: 0, z: -1.55 }, near: { x: 0.35, z: 2.1, yaw: 0.02 } };
}

// ───────────────────────── the church kitchen ─────────────────────────
// Where she sleeps when she's got nowhere else: a bench by the stove. The same thing as the dormitory room for
// rooms.js, so the names are the same: `other` is the bench across from hers.
export function kitchen(G, { otherBed = 'made', given = [], chair: where = 'desk', drawer = false, wet = false, gap = true, clock = true, tv = true, bowl = 'full', boots: stand = null, marks = false, figures = 3, small = false, long = 0, window: win = 'window', box = false, exit = null, loose = false } = {}) {
  const m = mesh(); const [W, H, Z0, Z1] = [2.4, 2.4, -2.5, 2.5 + long]; const r = seeded(1981); const has = (id) => !given.includes(id);
  const parts = loose ? {} : null; const own = (id) => (parts ? (parts[id] ||= mesh()) : m); // loose: the same as in the dormitory
  shell(m, -W, W, Z0, Z1, H, { floor: 'floor', dado: 'wood', holes: exit ? { s: [-exit[0] / 2, exit[0] / 2, exit[1]] } : {} }); if (exit) doorway(m, 0, Z1, Math.PI, { w: exit[0], h: exit[1] }); for (const s of [-1, 1]) rail(m, s * (W - 0.02), 0.97, (Z0 + Z1) / 2, 0.04, Z1 - Z0); const leaves = exit ? null : herDoor(G, m, Z1); m.box('dark', 0, 0.006, Z1 - 0.045, 0.94, 0.01, 0.05);
  // The stove, with its pipe going up through the ceiling, a kettle, and coal.
  const sx = 0; const sz = Z0 + 0.42; I.stove(m, hang(sx, 0, sz), H); m.walls.push({ x: sx, z: sz, hw: 0.35, hd: 0.28, ry: 0 });
  I.kettle(m, hang(sx - 0.18, 0.833, sz + 0.1)); bucket(m, 0.62, 0, sz + 0.1, 0.14, { ice: false }); I.coal(m, hang(0.62, 0.205, sz + 0.1, 0.7)); m.walls.push({ x: 0.62, z: sz + 0.1, hw: 0.14, hd: 0.14, ry: 0 });
  // Two benches along the walls. Hers is the one on the east side.
  const bench = (x, how) => { I.bench(m, hang(x, 0, -0.9)); m.walls.push({ x, z: -0.9, hw: 0.33, hd: 0.97, ry: 0 }); if (how === 'stripped') { const y = folded(m, hang(x, 0.425, -1.6), { n: 2, w: 0.44, d: 0.36, h: 0.05, sh: 0.62, mat: 'wool', seed: 6 }); pillow(m, x, 0.425 + y, -1.6, 0, { w: 0.42, d: 0.34, sh: 0.9 }); return; } mattress(m, x, 0.425, -0.9, 0.58, 0.08, 1.84, { sh: 0.95, plain: true }); if (how === 'down') { turned(m, x, -0.9, 0.503, 0.62); return; } pillow(x > 0 ? own('pillow') : m, x, 0.503, -1.62, 0, { w: 0.44, d: 0.28 }); const c = own(x > 0 ? 'blanket' : 'blanket2'); stuff('blanket', c); stuff('cotton', c); stamp(c, 'beds bench', hang(x, 0.505, -0.9), (q, P) => spread(q, P, { w: 0.6, z0: -0.52, z1: 0.92, low: 0.09, dark: 0.55, sheet: 0, band: 0 })); };
  bench(W - 0.36, 'made'); bench(-W + 0.36, otherBed);
  // A window over each of them, a table, a sink, a dresser with cups.
  if (win === 'door') { const P = hang(W, 1.4, -0.9, -Math.PI / 2); I.panelled(m, 'wood', hang(W - 0.022, 0.65, -0.9, -Math.PI / 2), 0.76, 1.5, [[0.12, 0.62], [0.76, 1.38]], { sh: 1.25, foot: 1 }); I.frameOf(m, 'wood', P, 0.91, 1.65, [[0, 0, 0.6], [0, 0.066, 0.8], [0.007, 0.075, 1.05], [0.03, 0.075, 1.05], [0.037, 0.066, 0.75], [0.072, 0.062], [0.079, 0.054, 1.1], [0.081, 0.02, 0.35]], { sh: 1.6 }); I.grip(m, hang(W - 0.022, 1.36, -1.17, -Math.PI / 2), 'knob'); for (const y of [0.85, 1.95]) I.hinge(m, hang(W - 0.026, y, -0.526, -Math.PI / 2), { side: 1 }); }
  for (const s of win === 'window' ? [-1, 1] : [-1]) { m.box('dark', s * (W - 0.006), 1.55, -0.9, 0.9, 0.8, 0.01, { ry: -s * Math.PI / 2, faces: 's' }); const Q = hang(s * W, 1.55, -0.9, -s * Math.PI / 2); I.casement(m, Q, 1.0, 0.89, { bar: 0.05 }); I.sill(m, (a, b, c) => Q(a, b - 0.457, c), 1.06, { d: 0.13 }); }
  tableAt(m, 0.95, 0, 0.75, 0.8, 1.0, { sh: 1.4 }); m.walls.push({ x: 0.95, z: 0.75, hw: 0.42, hd: 0.52, ry: 0 }); I.dish(m, hang(0.8, 0.745, 0.5), 0.12, { on: true, sh: 1.4 }); I.mug(m, hang(1.12, 0.745, 0.52, -0.7), { r: 0.036, R: 0.037, h: 0.105, mat: 'enamel', sh: 1.2 }); I.loaf(m, hang(1.08, 0.745, 1.0, 0.4));
  if (has('letters')) I.letters(own('letters'), hang(0.74, 0.745, 1.08, 0.05)); if (has('labels')) I.labeler(m, hang(0.72, 0.745, 0.8, 0.35)); else { I.notebook(m, hang(0.72, 0.745, 0.8, 0.12)); I.pencil(m, hang(0.74, 0.7585, 0.82, 0.9)); }
  I.sink(m, hang(-W, 0, 1.35, Math.PI / 2), { open: drawer }); m.walls.push({ x: -W + 0.28, z: 1.35, hw: 0.3, hd: 0.67, ry: 0 });
  for (const y of [1.45, 1.8]) { I.shelf(m, hang(-W, y, 1.35, Math.PI / 2), 1.2, 0.2, 0.025, [-0.5, 0.5], { under: 0.1 }); for (let i = 0; i < 7; i++) { const z = 0.86 + i * 0.16; if (r() < 0.78) { const sh = 0.7 + r() * 0.3; I.cup(m, hang(-W + 0.11, y + 0.0125, z, i * 2.3 + y), i, sh); } } }
  // Nine aprons on nine hooks, a calendar, a strip of matting, the three of them on a nail each.
  I.pegs(m, hang(W, 1.72, 1.55, -Math.PI / 2), 1.5, Array.from({ length: 9 }, (_, i) => -0.66 + i * 0.165), { h: 0.08, full: true }); for (let i = 0; i < 9; i++) { const z = 0.89 + i * 0.165; if (small && i === 8) { (exit ? coatOnTape : coat)(m, W - 0.03, 1.7, z, -Math.PI / 2, { sh: 0.62, k: 0.52, kind: 'shut' }); continue; } hung(i === 4 ? own('apron') : i === 6 ? own('apron2') : m, hang(W - 0.07 - (i % 2) * 0.035, 1.725, z, -Math.PI / 2, 0, 0, 0.62 + (i % 3) * 0.05), { name: i % 2 ? 'apron2' : 'apron', flip: i % 4 > 1, sh: 0.62 + ((i * 5) % 4) * 0.14 }); }
  I.calendar(m, hang(-0.95, 1.55, Z1, Math.PI), 0.3, 0.42); I.plate(m, hang(0.74, 1.22, Z1, Math.PI), { up: H - 1.22 }); I.doormat(m, hang(0, 0, Z1 - 0.48), 0.9, 0.56); for (let i = 0; i < figures; i++) I.plaque(m, hang(figures > 3 ? 0.7 + i * 0.24 : 0.75 + i * 0.3, 1.75, Z0), 0.12, i === 3 ? 0.18 : 0.26, i); if (box) woodBox(m, -0.98, Z1 - 0.34, 0.08);
  I.shelf(m, hang(1.05, 1.32, Z0), 0.62, 0.2, 0.035, [-0.23, 0.23], { sh: 2.2 }); carton(m, 1.24, 1.338, Z0 + 0.1);
  if (has('drum')) { const P = hang(-1.0, 1.55, Z0 + 0.05); I.drum(own('drum'), (a, b, c) => P(a, -c, b), { r: 0.19, hang: true }); }
  if (loose) { m.box('plaster', W - 0.004, 1.35, -1.75, 0.3, 0.24, 0.004, { ry: -Math.PI / 2, faces: 's', sh: 1.7 }); I.nail(m, hang(W, 1.44, -1.75, -Math.PI / 2)); }
  if (has('photo')) { const m = own('photo'); I.photo(m, hang(W, 1.35, -1.75, -Math.PI / 2), 0.3, 0.24, 0.035); m.box('paper', W - 0.03, 1.35, -1.75, 0.24, 0.18, 0.01, { ry: -Math.PI / 2, faces: 's', sh: 0.8, uv: [0, 0, 0.1, 0.06] }); }
  I.pendant(m, hang(0, H, 0.2));
  I.socket(m, hang(-0.72, 0.3, Z0), { used: tv });
  const boots = mesh(); if (stand === 'one') boot(boots, 0.72, 0, Z1 - 0.28, Math.PI - 0.1, { side: 1, slump: 0.4 }); else { const [x, z] = wet ? [1.45, -0.2] : stand === 'bed' ? [1.42, -0.8] : [0.72, Z1 - 0.28]; const ry = wet ? 1.3 : stand === 'bed' ? Math.PI / 2 : Math.PI; pair(boots, boot, x, 0, z, ry, { gap: 0.15, slump: wet ? 1 : 0.25 }); if (wet) boots.puddle('ice', x, 0.001, z, 0.3, 0.008, { sh: 0.35, seed: 3 }); }
  const at = { desk: [0.28, 0.75, 1.57], bed: [1.35, -0.55, 1.57], door: [-0.02, 2.02, Math.PI], side: [0.8, 1.86, 3.0], middle: [-0.2, 0.2, 2.7] }; const cm = mesh(); const [hx, hz, hq] = at[where]; chair(cm, 0, 0, 0, 0, 1, 'wood', 1.4); const seat = G.mesh(cm, { m: mat4.at(hx, 0.001, hz, hq) }); m.walls.push({ x: hx, z: hz, hw: 0.2, hd: 0.2, ry: hq });
  const items = [G.mesh(m), G.mesh(boots), seat]; const pour = milk(G, 0.98, 1.338, Z0 + 0.1, bowl); items.push(...pour.items); if (marks) chalk(G, items, hx - 0.05, hz + 0.02, hq);
  let face = null; if (clock) { face = clockFace(G, mesh, -0.55, 1.95, Z0 + 0.045, 0, { r: 0.15, bells: false }); items.push(...face.items); }
  const lights = [{ x: sx, y: 0.5, z: sz + 0.62, i: 1.3, k: 0.7, c: [1, 0.86, 0.7] }, { x: 1.7, y: 1.7, z: -0.9, i: 1.2, k: 0.35 }, { x: 0, y: 1.9, z: 1.1, i: 0.62, k: 0.4 }]; let under = null; if (leaves) items.push(...leaves.items); if (gap && !exit) { under = underDoor(G, Z1); items.push(...under.items); lights.push(under.light); }
  let set = null; if (tv) { set = tvSet(G, -1.32, -1.98, 0.5, { on: true, plug: [[-1.42, 0.004, -2.33], [-1.12, 0.004, -2.4], [-0.78, 0.02, -2.41], [-0.744, 0.12, -2.435], [-0.746, 0.24, -2.448], [-0.746, 0.296, -2.454]] }); items.push(...set.items, set.screen); lights.push(...set.lights); m.walls.push(set.wall); }
  const kept = parts && Object.fromEntries(Object.entries(parts).map(([id, q]) => [id, G.mesh(q)])); if (kept) items.push(...Object.values(kept));
  return { items, loose: kept, walls: m.walls, ground: () => 0, lights, under, leaves, boots: items[1], tv: set, switchAt: { x: 0.74, y: 1.22, z: Z1 }, clock: face, bowl: { x: 0.98, y: 1.36, z: Z0 + 0.1, ...pour }, surface: 'bare', env: { amb: 0.05, fogK: 0.02, fogC: 0.01, fogS: 0.012, snow: 0 }, bounds: [-W + 0.25, W - 0.25, Z0 + 0.25, Z1 - 0.3], bedAt: { x: W - 0.4, y: 0.88, z: -1.45 }, up: { x: 1.3, z: -0.95 }, door: { x: 0, z: Z1 }, desk: { x: 0.72, z: 0.8 }, other: { x: -W + 0.36, z: -0.9 }, floorAt: { x: 0.12, z: 1.36 },
    see: { photo: [W, 1.35, -1.75, 1.7], letters: [0.74, 0.78, 1.08, 1.3], drum: [-1, 1.55, Z0, 1.8], stove: [sx, 0.7, sz, 1.5], window: [W, 1.55, -0.9, 1.4], bed: [-W + 0.36, 0.55, -0.9, 1.7], aprons: [W, 1.4, 1.55, 1.6], cups: [-W + 0.11, 1.6, 1.35, 1.6], door: [0, 1, Z1, 1.5] },
    cam: { x: 0.35, y: 1.5, z: 2.1, yaw: 0.02, pitch: -0.12, fov: 1.2 } };
}

// ───────────────────────── the A/V room ─────────────────────────
// Sixteen chairs in front of a television.
export function avRoom(G, { exit = null } = {}) {
  const m = mesh(); const [W, H, Z0, Z1] = [3, 2.7, -4, 3.4]; const r = seeded(16);
  shell(m, -W, W, Z0, Z1, H, { floor: 'lino', dado: 'plaster', holes: exit ? { s: [-1.9 - exit[0] / 2, -1.9 + exit[0] / 2, exit[1]] } : {} }); for (const s of [-1, 1]) skirt(m, s * W, (Z0 + Z1) / 2, -s * Math.PI / 2, Z1 - Z0 - 0.01, 0.8); skirt(m, 0, Z0, 0, W * 2 - 0.01, 0.8); skirt(m, -2.695, Z1, Math.PI, 0.6, 0.8); skirt(m, 0.8, Z1, Math.PI, 4.39, 0.8);
  if (exit) doorway(m, -1.9, Z1, Math.PI, { w: exit[0], h: exit[1] }); else dormDoor(m, -1.9, Z1, Math.PI, { w: 0.92 }); m.box('dark', -1.9, 0.006, Z1 - 0.045, 0.94, 0.01, 0.05);
  // Shelves of tapes down one side, with nothing written on any of them.
  for (const z of [-2.6, -1.0, 0.6]) { I.rack(m, at(-W, 0, z, Math.PI / 2)); for (let j = 0; j < 5; j++) { const y = 0.0925 + j * 0.37; const in_ = Array.from({ length: 28 }, () => (r() < 0.86 ? 3 + r() * 5 : 0)); in_.forEach((sh, i) => { const k = (i * 7 + j * 11 + Math.round(z * 10) + 99) % 13; if (sh) I.tapeSpine(m, at(-W + 0.17 + 0.005 * (k % 3), y, z - 0.7 + i * 0.05, Math.PI / 2), 0.036 + 0.0025 * (k % 5), sh, k === 4 ? 3 : k === 7 ? 2 : k % 2, in_[i - 1] === 0 && k % 3 !== 1 ? 0.27 : 0); }); } m.walls.push({ x: -W + 0.17, z, hw: 0.17, hd: 0.78, ry: 0 }); }
  // The light switch. It's next to the door, and it's in the same place in the other rooms.
  I.plate(m, at(-1.16, 1.22, Z1, Math.PI), { up: H - 1.22 });
  // Blinds, all the way down. A projector under a cloth, a screen that's been rolled up, a wall clock.
  for (const z of [-2.4, 0.2]) { m.box('dark', W - 0.006, 1.65, z, 1.7, 1.3, 0.01, { ry: -Math.PI / 2, faces: 's' }); I.blind(m, at(W, 1.65, z, -Math.PI / 2)); }
  tableAt(m, 2.3, 0, 2.5, 0.8, 0.6, { sh: 1.3 }); I.draped(m, at(2.3, 0.745, 2.5, 0.06)); m.walls.push({ x: 2.3, z: 2.5, hw: 0.42, hd: 0.32, ry: 0 }); I.rolled(m, at(0, H - 0.1, Z0 + 0.12));
  corkAt(m, at(0.9, 1.6, Z0), 1.3, 0.9); for (let i = 0; i < 5; i++) sheetAt(m, at(0.45 + (i % 3) * 0.4, 1.78 - Math.floor(i / 3) * 0.4, Z0 + 0.019, 0, 0, (r() - 0.5) * 0.16), 0.2, 0.28, { kind: i });
  for (const z of [-2.2, 1.2]) I.tubeLamp(m, at(0, H, z), { w: 0.22 });
  I.socket(m, at(-0.95, 0.3, Z0), { used: true });
  const items = [G.mesh(m)]; const cm = mesh(); chairOpen(cm, at(0, 0, 0));
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const [x, z] = [-1.35 + i * 0.9, -1.2 + j * 0.95]; if (i === 1 && j === 0) continue; const it = G.mesh(cm, { m: mat4.at(x, 0.001, z, Math.PI) }); items.push(it); m.walls.push({ x, z, hw: 0.2, hd: 0.2, ry: 0 }); }
  const own = G.mesh(cm, { m: mat4.at(-0.45, 0.001, -1.2, Math.PI) }); items.push(own); // the one she's in
  const set = tvSet(G, -0.45, -3.4, 0, { on: true, plug: [[-0.6, 0.004, -3.74], [-0.88, 0.006, -3.78], [-0.95, 0.03, -3.88], [-0.972, 0.12, -3.935], [-0.976, 0.24, -3.948], [-0.976, 0.296, -3.954]] }); items.push(...set.items, set.screen); m.walls.push(set.wall);
  const under = underDoor(G, Z1); for (const it of under.items) it.on = false; // the light's off out there
  return { items, walls: m.walls, ground: () => 0, lights: [...set.lights, { x: 2.4, y: 1.7, z: -1.1, i: 0.9, k: 0.3 }, { x: -0.6, y: 2, z: 1.6, i: 0.5, k: 0.35 }], under: null, tv: set, switchAt: { x: -1.16, y: 1.22, z: Z1 }, surface: 'bare', env: { amb: 0.035, fogK: 0.024, fogC: 0.01, fogS: 0.014, snow: 0 }, bounds: [-W + 0.4, W - 0.25, Z0 + 0.25, Z1 - 0.3], bedAt: { x: -0.45, y: 1.12, z: -1.24 }, up: { x: -0.45, z: -1.85 }, door: { x: -1.9, z: Z1 }, other: null, floorAt: null,
    see: { tapes: [-W + 0.17, 1.2, -1, 1.7], board: [0.9, 1.6, Z0, 1.8], blinds: [W, 1.65, -1.1, 1.8], door: [-1.9, 1, Z1, 1.4] }, cam: { x: 0, y: 1.5, z: 2.6, yaw: 0, pitch: -0.1, fov: 1.16 } };
}

// ───────────────────────── inside the box ─────────────────────────
// January 1992, through the gap under the lid. The same room as the one you can see into from outside (village),
// with the box by the south wall and the door on the left of it. Nobody out there is ever closer than the gap.
export function boxRoom(G) {
  const m = mesh(); const [W, D, H] = [2.3, 2.8, 2.45]; const r = seeded(1986);
  const wall = (x0, z0, x1, z1, y0, y1, o = {}) => { const l = Math.hypot(x1 - x0, z1 - z0); m.box('plank', (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, l, y1 - y0, 0.1, { ry: Math.atan2(-(z1 - z0), x1 - x0), sh: 1.1, ...o }); };
  m.quad('floor', [-W, 0, D], [W, 0, D], [W, 0, -D], [-W, 0, -D]); m.quad('plank', [-W, H, -D], [W, H, -D], [W, H, D], [-W, H, D], { sh: 0.6 }); wall(-W, -D, W, -D, 0, H); wall(W, -D, W, D, 0, H); wall(-W, D, W, D, 0, H);
  const [w0, w1, s0, s1] = [-1.5, 0.15, 0.95, 2.0]; const [d0, d1] = [1.0, 1.95]; wall(-W, -D, -W, w0, 0, H); wall(-W, w0, -W, w1, 0, s0); wall(-W, w0, -W, w1, s1, H); wall(-W, w1, -W, d0, 0, H); wall(-W, d0, -W, d1, 2, H); wall(-W, d1, -W, D, 0, H);
  { const P = hang(-W + 0.05, 0, 0, Math.PI / 2); const mid = (w0 + w1) / 2; I.casement(m, (a, b, c) => P(a - mid, b + (s0 + s1) / 2, c), w1 - w0 + 0.13, s1 - s0 + 0.13, { bar: 0.16, deep: 0.055, glass: 0.004, sh: 1.5, snow: false }); I.sill(m, (a, b, c) => P(a - mid, b + s0 - 0.083, c), w1 - w0 + 0.2, { d: 0.11, sh: 1.5 }); }
  // What's outside it: the fire, and it's a long way off.
  const f = mesh(); f.quad('fire', [-W - 1.6, 0.7, 1.2], [-W - 1.6, 0.7, -3.2], [-W - 1.6, 2.1, -3.2], [-W - 1.6, 2.1, 1.2], { uv: [0, 0, 1.5, 0.8] }); const fire = G.mesh(f, { gain: 0.5 });
  tableAt(m, -0.95, 0, -0.65, 1.15, 0.8, { h: 0.86, sh: 1.5 }); chair(m, -0.05, 0, -0.65, -1.57, 1, 'wood', 1.4); I.dish(m, hang(-1.15, 0.885, -0.53), 0.15, { sh: 0.95 }); I.bowlDown(m, hang(-1.15, 0.894, -0.53), 0.094, 0.098); I.oilLamp(m, hang(-0.83, 0.885, -0.85, 0.6));
  bedFrame(m, 1.3, 0, -1.6, 0); mattress(m, 1.3, 0.35, -1.6, 0.86, 0.2, 1.9, { sh: 1.1, plain: true }); pillow(m, 1.32, 0.55, -2.3, 0.06); covers(m, hang(1.3, 0.552, -1.6), { w: 0.92, sh: 0.62, sheet: 0.95 }); I.calendar(m, hang(W - 0.05, 1.6, -0.3, -Math.PI / 2), 0.3, 0.4);
  I.pegRail(m, hang(0.5, 1.7, -D + 0.05), 1.6, [-0.55, -0.19, 0.17, 0.53], { c: 0.12 }); for (let i = 0; i < 4; i++) { const x = -0.05 + i * 0.36; const P = hang(x, 1.712, -D + 0.135, 0, 0, 0, i === 2 ? 0.72 : 0.7 + r() * 0.06); if (i === 2) towel(m, 'peg', P, { plain: true, sh: 0.8 }); else hung(m, P, { name: i % 2 ? 'apron2' : 'apron', flip: i > 1, sh: 0.6 + r() * 0.4, mat: i ? 'cotton' : 'wool' }); }
  // The door, shut and open.
  const dz = (d0 + d1) / 2; const a = mesh(); I.plankDoor(a, hang(-W + 0.03, 0, dz, Math.PI / 2)); for (const [w, h, c, y] of [[0.09, 2.06, -0.522, 1.03], [0.09, 2.06, 0.522, 1.03], [1.2, 0.1, 0, 2.05]]) block(m, 'wood', hang(-W + 0.05, 0, dz, Math.PI / 2), w, h, 0.02 + (c ? 0 : 0.005), { a: c, b: y, c: 0.01, r: 0.004, sh: 1.25, along: c ? 'y' : 'x', seed: c * 9 }); const shut = G.mesh(a);
  const b = mesh(); { const [X, Z] = frame(-W, d0, Math.PI / 2 - 1.9)(-(d1 - d0) / 2, 0); I.plankDoor(b, hang(X, 0, Z, Math.PI / 2 - 1.9), 0.95, 2, 0.036, { back: true }); } b.box('snow', -W - 0.6, 0.02, dz, 1.2, 0.05, 1.6, { sh: 0.8 }); const open = G.mesh(b, { on: false });
  // The box around you, and its lid. Everything's black except for the gap.
  const eye = { x: 0.2, y: 0.52, z: 2.3 }; const c = mesh(); c.box('black', 0.2, 0.24, 2.04, 1.1, 0.49, 0.03); for (const s of [-1, 1]) c.box('black', 0.2 + s * 0.53, 0.3, 2.3, 0.03, 0.62, 0.55); const box = G.mesh(c, { flat: true });
  const l = mesh(); l.box('black', 0, 0.02, -0.26, 1.16, 0.035, 0.6); const lid = G.mesh(l, { flat: true });
  const lift = (k) => { lid.m = mat4.at(0.2, 0.555 + k * 0.06, 2.6, 0, k * 0.9); }; lift(0);
  return { items: [G.mesh(m), fire, shut, open, box, lid], walls: [], ground: () => 0, shut, open, lift, fire, eye, surface: 'bare', lights: [{ x: -0.6, y: 1.3, z: -0.6, i: 1.5, k: 0.4 }, { x: -W + 0.2, y: 1.5, z: -0.7, i: 0.6, k: 0.35, c: [1, 0.9, 0.82] }], env: { amb: 0.03, fogK: 0.02, fogC: 0.01, fogS: 0.01, snow: 0 }, door: [-W + 0.55, 0, dz], gap: [0.12, 0, 1.55], table: [-0.35, 0, 0.2] };
}
