// Where the officials work, under the grandstand at Tokyo Racecourse (docs/khan/HORROR11.md, "The racecourse"). They're pieces for maze.js, the same
// as the ones in stands.js, and they're in the same building. Everybody who works in them left about a minute ago, and nobody says where they went.
//
//   weighing(G, o, E)  a scale with a round dial, a counter with glass on it, and a rack for the order that they finished in, with one plate missing.
//                      task: the way out's locked until she's stood on the scale for two seconds. bot(E): where to walk to for that, or null
//   napping(G, o, E)   futons in two rows, and somebody's been in one of them
//   screens(G, o, E)   a wall of small televisions with the course on them, and one with a corridor on it. The way out's in the wall to the side
//                      o.preview: { kind, flip }, and one of the screens has that room on it, with a chair that's fallen over (SEEN). fallen(G, S, kind, flip) puts the chair in the room
//   photo(G, o, E)     where they make the finish photos. The prints hang across the room on lines
//
// o: { mouth: 'door' | 'open', end: 'door', skin, flip, seed, clock: [hours, minutes] | null, odd, later }. 'open': it goes straight on from a tunnel.
// later: it's the same room, hours after that. The walls, the doors and the big furniture are where they were, most of the lamps are off, and
// somebody's tidied up and swept. The seed has to be the same one, so everything that r() decides about where things are is decided in both.
import { mat4 } from './gl.js';
import { textures, shoes } from './places.js';
import { at as spot, cord, ring, pillow, coat, at } from './models.js';
import { folded } from './cloth.js';
import { cushion } from './shape.js';
import { desk, seat } from './fixtures.js';
import { DW, DH } from './halls.js';
import { behind, side } from './odd.js';
import { snd } from './snd.js';
import { clamp, ease, bearing, dist, panOf } from './view.js';
import { TW, TH, make, bake, lampsOf, door, rnd, block, hazy, wall, across, flat, frame, once, ends, strip, caged, clockAt, carton, thing, put, shadow, piece, mat, suitOf, materials, AIR } from './stands.js';
import { peg, longSeat } from './gear.js';
import { mug as mugOf, sheet, clip as board1, phone as phoneOf, lamp, scrap, broom as broomOf, headset, star, saddle, mattress, quilt, slept, andon as andonOf, leaf, joinery, scaleBody, needle, plaque, bezel, drawer, film as filmOf, loupe as loupeOf, lightTable, bath, tongs, jug, pin, spout, counter, rack, board, step, desks, hatch, servers, trough, ledge, paperBox, ruler, print, eyelet } from './offices.js';

const TAU = Math.PI * 2; const Q = Math.PI / 2;

// Hours later the lamps are off, and what there is comes in from outside of it, so it's just light enough to see what they've done to the room.
const dusk = (amb, spill) => { const L = lampsOf(amb); if (spill) for (const [x, z, i] of spill) L.push({ x, y: 2.1, z, i, k: 0.16, ghost: true }); return L; };

// ───────────────────────── what's in the pictures ─────────────────────────
const gray = (v) => { const n = Math.round(clamp(v, 0, 1) * 255); return `rgb(${n},${n},${n})`; };
// A picture that's drawn in shares of its own width and height. → [fill(v, points), line(v, wide, points), g]
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const path = (l) => { g.beginPath(); l.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * w, y * h)); }; const F = (v, l) => { g.fillStyle = gray(v); path(l); g.closePath(); g.fill(); }; const S = (v, wide, l) => { g.strokeStyle = gray(v); g.lineWidth = wide * h; g.lineCap = 'round'; path(l); g.stroke(); }; const R = (v, x0, y0, x1, y1) => F(v, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); draw({ F, S, R, g }); return c; };
const bow = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
// The course, from where they've put the cameras. There's nobody on it.
const COURSE = [
  // Down the straight, with the stand on one side of it.
  ({ F, S, R }) => { R(0.4, 0, 0, 1, 0.4); R(0.05, 0, 0.34, 1, 0.42); R(0.15, 0, 0.42, 1, 1); for (let i = 0; i < 5; i++) if (i % 2) F(0.22, [[-0.5 + i * 0.34, 1], [-0.16 + i * 0.34, 1], [0.46 + i * 0.016, 0.42], [0.444 + i * 0.016, 0.42]]); F(0.07, [[1, 0.02], [1, 0.62], [0.56, 0.42], [0.56, 0.3]]); for (let i = 0; i < 5; i++) S(0.3, 0.012, [[1, 0.1 + i * 0.1], [0.56, 0.32 + i * 0.02]]); S(0.9, 0.034, [[0, 0.72], [0.45, 0.42]]); S(0.6, 0.02, [[0, 0.84], [0.45, 0.43]]); S(0.9, 0.034, [[1, 0.8], [0.54, 0.42]]); for (let i = 0; i < 5; i++) { const k = 1 / (1 + i * 0.7); S(0.8, 0.02 * k + 0.004, [[0.45 - 0.45 * k, 0.42 + 0.3 * k], [0.45 - 0.45 * k, 0.42 + 0.47 * k]]); } },
  // The bend.
  ({ S, R }) => { R(0.42, 0, 0, 1, 0.3); R(0.05, 0, 0.22, 1, 0.36); R(0.16, 0, 0.36, 1, 1); const arc = (y, k) => bow(20, (t) => [t, y + k * (t - 0.62) ** 2]); S(0.23, 0.12, arc(0.68, 0.5)); S(0.9, 0.03, arc(0.44, 0.24)); S(0.95, 0.042, arc(0.82, 0.62)); S(0.6, 0.02, arc(0.9, 0.62)); for (let i = 0; i < 8; i++) { const t = i / 7; const y = 0.82 + 0.62 * (t - 0.62) ** 2; S(0.85, 0.018, [[t, y], [t, y + 0.13]]); } },
  // The gates that they start from. All of them are open.
  ({ F, S, R }) => { R(0.4, 0, 0, 1, 0.34); R(0.06, 0, 0.28, 1, 0.4); R(0.17, 0, 0.4, 1, 1); R(0.62, 0.06, 0.26, 0.94, 0.38); for (let i = 0; i <= 8; i++) { const x = 0.06 + i * 0.11; R(0.75, x - 0.008, 0.36, x + 0.008, 0.74); if (i < 8) { R(0.015, x + 0.012, 0.38, x + 0.098, 0.7); F(0.5, [[x + 0.012, 0.42], [x + 0.034, 0.46], [x + 0.034, 0.76], [x + 0.012, 0.7]]); } } S(0.9, 0.03, [[0, 0.86], [1, 0.9]]); S(0.6, 0.016, [[0, 0.93], [1, 0.97]]); },
  // The post at the finish, from the other side of the track.
  ({ S, R, g }) => { R(0.4, 0, 0, 1, 0.24); R(0.08, 0, 0.12, 1, 0.5); for (let i = 0; i < 4; i++) R(0.2, 0, 0.17 + i * 0.08, 1, 0.19 + i * 0.08); R(0.17, 0, 0.5, 1, 1); R(0.23, 0, 0.62, 1, 0.72); S(0.9, 0.032, [[0, 0.52], [1, 0.52]]); for (let i = 0; i < 9; i++) S(0.8, 0.014, [[0.06 + i * 0.11, 0.52], [0.06 + i * 0.11, 0.6]]); R(0.95, 0.47, 0.12, 0.53, 0.66); R(0.05, 0.47, 0.24, 0.53, 0.32); R(0.05, 0.47, 0.42, 0.53, 0.5); g.fillStyle = gray(0.95); g.beginPath(); g.arc(0.5 * 128, 0.1 * 128, 10, 0, TAU); g.fill(); S(0.95, 0.042, [[0, 0.88], [1, 0.88]]); for (let i = 0; i < 4; i++) S(0.85, 0.024, [[0.14 + i * 0.26, 0.88], [0.14 + i * 0.26, 1]]); },
  // The seats. They've all gone up by themselves.
  ({ F, R }) => { R(0.05, 0, 0, 1, 1); for (let i = 0; i < 8; i++) { const y = 0.06 + i * 0.12 + i * i * 0.0015; for (let j = 0; j < 9; j++) if (j !== 3 && j !== 6) R(0.32 + 0.05 * ((i + j) % 2), j * 0.112 + 0.008, y, j * 0.112 + 0.1, y + 0.075); } for (const x of [3, 6]) F(0.55, [[x * 0.112 + 0.02, 0], [x * 0.112 + 0.09, 0], [x * 0.112 + 0.105, 1], [x * 0.112 + 0.005, 1]]); },
  // The paddock. It's a path around some grass, with a rail on the outside of it.
  ({ g, R, S }) => { R(0.4, 0, 0, 1, 0.2); R(0.09, 0, 0.14, 1, 0.44); for (let i = 0; i < 7; i++) R(0.3, 0.05 + i * 0.135, 0.2, 0.13 + i * 0.135, 0.31); R(0.15, 0, 0.44, 1, 1); const oval = (v, a, b) => { g.fillStyle = gray(v); g.beginPath(); g.ellipse(64, 0.71 * 128, a * 128, b * 128, 0, 0, TAU); g.fill(); }; oval(0.6, 0.46, 0.21); oval(0.17, 0.3, 0.1); for (const [x, y] of [[0.36, 0.7], [0.63, 0.72]]) { S(0.03, 0.022, [[x, y], [x, y - 0.16]]); g.fillStyle = gray(0.035); g.beginPath(); g.ellipse(x * 128, (y - 0.26) * 128, 9, 15, 0, 0, TAU); g.fill(); } S(0.95, 0.034, [[0, 0.95], [1, 0.95]]); for (let i = 0; i < 6; i++) S(0.9, 0.02, [[0.08 + i * 0.17, 0.95], [0.08 + i * 0.17, 1]]); },
];
// The corridor on the other side of the way in, from the ceiling at this end of it. open: the door at the end of it is.
const corridor = (open) => ({ F, S, R }) => {
  const [a, b, c, d] = [0.29, 0.71, 0.2, 0.76]; F(0.1, [[0, 0], [1, 0], [b, c], [a, c]]); F(0.24, [[0, 1], [1, 1], [b, d], [a, d]]); for (const [x, e] of [[0, a], [1, b]]) { F(0.3, [[x, 0], [e, c], [e, 0.56], [x, 0.62]]); F(0.09, [[x, 0.62], [e, 0.56], [e, d], [x, 1]]); S(0.8, 0.014, [[x, 0.62], [e, 0.56]]); for (const t of [0.35, 0.7]) S(0.05, 0.008, [[x + (e - x) * t, c * t], [x + (e - x) * t, 1 - (1 - d) * t]]); }
  R(0.2, a, c, b, 0.56); R(0.09, a, 0.56, b, d); S(0.8, 0.012, [[a, 0.56], [b, 0.56]]); for (const [t, k] of [[0.18, 0.2], [0.6, 0.11], [0.88, 0.06]]) { const y = c * t; F(1, [[0.5 - k / 2, y], [0.5 + k / 2, y], [0.5 + k * 0.4, y + 0.045 * (1.2 - t)], [0.5 - k * 0.4, y + 0.045 * (1.2 - t)]]); }
  R(0.75, 0.395, 0.3, 0.605, d); if (open) { R(0, 0.42, 0.33, 0.58, d); F(0.42, [[0.42, 0.33], [0.452, 0.36], [0.452, d - 0.03], [0.42, d]]); } else { R(0.38, 0.42, 0.33, 0.58, d); R(0.03, 0.525, 0.39, 0.56, 0.52); R(0.12, 0.43, 0.7, 0.57, d - 0.01); R(0.02, 0.427, 0.54, 0.455, 0.56); }
};
// What a finish photo is: thin slices of the same place, one after the other, so whatever wasn't moving comes out as streaks. The white line's the post.
// what: 0 to 2, 'gap' (there's a piece with nothing in it, and it's as wide as a person) or 'none'.
function finish(what) {
  const r = rnd(what === 'gap' ? 71 : 60 + (Number(what) || 0)); return canvas(512, 256, ({ F, R, g }) => {
    R(0.92, 0, 0, 1, 1); if (what === 'none') R(0.2, 0.014, 0.03, 0.986, 0.97); else {
      R(0.2, 0.014, 0.03, 0.986, 0.97); for (let i = 0; i < 26; i++) { const y = 0.03 + r() * 0.16; const x = r() * 0.9; R(0.08 + r() * 0.34, 0.014 + x * 0.98, y, Math.min(0.986, x + 0.1 + r() * 0.5), y + 0.012); } R(0.85, 0.014, 0.2, 0.986, 0.235); R(0.04, 0.014, 0.235, 0.986, 0.25); for (let i = 0; i < 54; i++) { const y = 0.26 + r() * 0.69; const x = r() * 0.9; R(0.12 + r() * 0.2, 0.014 + x * 0.98, y, Math.min(0.986, x + 0.08 + r() * 0.4), y + 0.012); }
      const at = what === 'gap' ? [0.08, 0.2, 0.29, 0.62, 0.74, 0.86] : what === 1 ? [0.07, 0.16, 0.4, 0.47, 0.6, 0.83] : what === 2 ? [0.16, 0.3, 0.37, 0.56, 0.8, 0.87] : [0.1, 0.26, 0.36, 0.5, 0.71, 0.84];
      at.forEach((x, i) => { const v = i % 3 === 0 ? 0.95 : i % 3 === 1 ? 0.02 : 0.6; const y = 0.36 + (i * 5 % 4) * 0.035; const w = 0.03 + r() * 0.045; const b = 0.02 + r() * 0.05; F(v, [[x + b, y], [x + b + w, y - 0.01], [x + w * 0.9, y + 0.27], [x - 0.01, y + 0.27]]); F(i % 2 ? 0.03 : 0.8, [[x + b + w * 0.4, y - 0.09], [x + b + w + 0.012, y - 0.08], [x + b + w + 0.004, y], [x + b + w * 0.3, y]]); F(v, [[x + b, y + 0.05], [x + b + w * 0.4, y + 0.05], [x - 0.05 - r() * 0.04, y + 0.2], [x - 0.07, y + 0.16]]); F(0.75, [[x + w * 0.4, y + 0.27], [x + w, y + 0.25], [x + w + 0.05 + r() * 0.05, y + 0.42], [x + w + 0.02, y + 0.57]]); F(0.05, [[x, y + 0.27], [x + w * 0.5, y + 0.27], [x - 0.07 - r() * 0.05, y + 0.46], [x - 0.12, y + 0.44]]); });
      // And all of it's been dragged to one side, some of the lines more than others.
      const c = document.createElement('canvas'); c.width = 512; c.height = 256; c.getContext('2d').drawImage(g.canvas, 0, 0); g.globalAlpha = 0.17; for (let y = 66; y < 248;) { const h = 2 + Math.floor(r() * 7); const k = 1.5 + r() * r() * r() * 26; for (let q = 1; q < 7; q++) g.drawImage(c, 0, y, 512, h, -q * k, y, 512, h); y += h; } g.globalAlpha = 1; R(0.92, 0, 0, 0.014, 1); R(0.92, 0.986, 0, 1, 1); R(0.92, 0, 0.97, 1, 1);
      if (what === 'gap') R(1, 0.375, 0, 0.605, 1);
    } const l = what === 'gap' ? 0.7 : what === 1 ? 0.535 : what === 2 ? 0.46 : 0.6; R(0.02, l - 0.007, 0.03, l + 0.007, 0.97); R(1, l - 0.004, 0.03, l + 0.004, 0.97);
  });
}
const h2 = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
let painted = false;
function paint() {
  materials(); if (painted) return; painted = true; const keep = (name, c, o) => Object.assign(textures(name), { canvas: c, once: true, gain: 1, bump: 0 }, o); COURSE.forEach((f, i) => keep(`course${i}`, canvas(128, 128, f), { mode: 1 })); keep('hall1', canvas(256, 256, corridor(true)), { mode: 1 }); keep('hall0', canvas(256, 256, corridor(false)), { mode: 1 }); for (const k of [0, 1, 2, 'gap', 'none']) keep(`finish:${k}`, finish(k), { mode: 0, skin: [0, 0.35, 0.3] });
  // Rushes that have been woven over strings, so it's got ribs, 32 of them to a meter. Every one of the rushes is its own color, and where people walk it's lighter.
  const n = 256; const data = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const f = (y % 8) / 8; const rib = f < 0.13 ? 0.3 : 0.86 + 0.2 * Math.sin((f - 0.1) / 0.9 * Math.PI); const knot = (x + ((y >> 3) % 2) * 8) % 16 < 2 ? 0.86 : 1; data[y * n + x] = Math.round(255 * clamp(rib * knot * (0.5 + (h2(x >> 4, y >> 1) - 0.5) * 0.13 + (h2(x >> 1, y) - 0.5) * 0.09 + (h2(x >> 6, y >> 5) - 0.5) * 0.05), 0, 1)); } Object.assign(textures('tatami'), { size: n, data, mode: 0, gain: 1, once: false, skin: [0.004, 0.08, 0.55] });
}

// ───────────────────────── the room itself ─────────────────────────
const EVEN = () => Object.assign([{ x: 0.8, y: 2.4, z: 1.8, i: 0.62, k: 0.12 }, { x: 0.8, y: 2.4, z: -1.8, i: 0.62, k: 0.12 }], { amb: 0.1 });
// Four walls, a floor and a ceiling, and the two ways out of it. x: where the door is along the far end. at: it's in the wall on side s instead, at this z.
function shell(G, m, { W, H, N, x = 0, y = 0, at = 0, s = 1, mouth, skin, gone = false, floor = 'vinyl', fk = 0.95, ck = 0.95, split = 0 }) {
  const E0 = ends(G, m, N, -W, W, H, { mouth, end: at ? 'none' : 'door', x, y, skin, gone, w: 2 * TW }); const { ports, leaves, walls } = E0; const u = [-at - DW / 2, -at + DW / 2];
  for (const q of [-1, 1]) { const has = at && q === s; wall(m, (a, h) => [q * W, h, -a], [0, -N], H, [-q, 0, 0], { skin, holes: has ? [[...u, 0, DH]] : [] }); if (has) walls.push(block(q * (W - 0.04), q * (W + 0.06), 0.1, -u[0] + 0.02), block(q * (W - 0.04), q * (W + 0.06), -u[1] - 0.02, N)); else walls.push(side(q * (W + 0.1), 0.1, N)); }
  if (at) { const ry = -s * Q; across(m, N, -W, W, H, 1, { skin }); walls.push(block(-W, W, N - 0.2, N)); frame(m, s * W, 0, at, ry); ports.out = { x: s * W, y: 0, z: at, ry, w: DW, h: DH, door: { k: 0, open: false } }; leaves.push(door(G, ports.out, { x: s * W, y: 0, z: at, ry })); }
  // All of the end of a tunnel comes in here, and it can be narrower or higher than this is.
  if (mouth !== 'door') { ports.in.h = TH; if (W > TW) { across(m, -0.06, -W, W, H, -1, { skin, holes: [[-TW, TW, 0, H]] }); for (const q of [-1, 1]) { m.box('concrete', q * (TW + 0.02), H / 2, -0.035, 0.04, H, 0.08, { sh: 1.2, foot: 0.8 }); walls.push(block(q * TW, q * W, -0.08, 0.02)); } } if (H < TH) m.box('concrete', 0, (H + TH) / 2, -0.04, 2 * TW, TH - H + 0.02, 0.07, { sh: 1.1, faces: 'nsb' }); } else mat(m, 0, -0.62);
  flat(m, floor, -W, W, split, N, y, 1, { sh: fk }); flat(m, 'concrete', -W, W, 0, N, H, -1, { sh: ck }); return E0;
}
// Where it's open to a tunnel, the last lamp in there reaches in here as well.
const spill = (L, mouth) => { if (mouth !== 'door') L.push({ x: 0, y: TH - 0.13, z: 2.3, i: 1.6, k: 0.3, long: 1.2, ghost: true }); };
const from = (E, name, x, z, o = {}) => { const d = dist(E.cam, x, z); return snd.play(name, { pan: panOf(bearing(E.cam, x, z)), ...o, v: (o.v ?? 0.5) * clamp(1.9 / (1 + d * 0.3), 0.15, 1) }); };

// ───────────────────────── what they've left ─────────────────────────
// These go straight into the room, so the room's own lamps are on them. y is what they're standing on.
const mug = (m, x, y, z, ry = 0) => mugOf(m, spot(x, y, z, ry));
// curl: a corner of it's come up. The ones that something else is lying on are flat.
const leafOf = (m, x, y, z, ry, o) => sheet(m, spot(x, y, z, ry), o);
const clip = (m, x, y, z, ry) => board1(m, spot(x, y, z, ry));
const phone = (m, x, y, z, ry) => phoneOf(m, spot(x, y, z, ry));
// A lamp with an arm. on: it's got a light in it.
const lampAt = (m, L, x, y, z, ry, { on = true, i = 0.6 } = {}) => { const P = spot(x, y, z, ry); lamp(m, P, on); if (on) { const p = P(0, 0.3, 0.13); L.push({ x: p[0], y: p[1], z: p[2], i, k: 0.8 }); } };
// Bits of paper that somebody's dropped.
const litter = (m, n, x0, x1, z0, z1, r, y = 0) => { for (let i = 0; i < n; i++) { const [x, z] = [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0)]; const [w, d] = [0.03 + r() * 0.03, 0.05 + r() * 0.04]; const a = r() * TAU; const up = r() < 0.35 ? 0.02 + r() * 0.02 : 0.003; scrap(m, spot(x, y + 0.004, z, a), w, d, up, 0.75 + r() * 0.3, i); } };
// Whoever swept it left this against the wall. Its back's to -z.
const broom = (m, x, z, ry, y = 0) => broomOf(m, spot(x, y, z, ry));
// These are made once, at 0, 0, with their backs to -z, and put where they're needed.
const THINGS = {
  seat(m) { seat(m, 0, 0, Math.PI); }, seatup(m) { seat(m, 0, 0, Math.PI, { up: true, y: -0.735 }); },
  // A chair on wheels, in two halves, so that the top one can turn.
  under(m) { star(m); }, over(m) { saddle(m); }, swivel(m) { star(m); saddle(m); },
  // A futon that's been made: the blanket's in three at the foot of it.
  futon(m) { mattress(m, at(0, 0, 0)); cushion(m, at(0, 0.09, 0.27, 0.03), { w: 0.56, d: 0.33, h: 0.13, sh: 1.45, seed: 9, dent: [0.02, 0.01, 0.042, 0.1], n: 22, creases: 1.1 }); quilt(m, at(0, 0.09, 1.5), { sh: 0.82, seed: 5 }); },
  // And one that hasn't. It's still got the shape of somebody in it, and so has the pillow.
  slept(m) { slept(m, at(0, 0, 0)); },
  // Put away: the mattress is in three, and the blanket and the pillow are on it.
  stacked(m) { { const y = folded(m, at(0, 0.004, 0.36), { n: 3, w: 0.94, d: 0.66, h: 0.108, sh: 1.2, tones: [0.94, 1, 0.97], seed: 2 }); quilt(m, at(0.004, y + 0.002, 0.36), { w: 0.82, d: 0.55, h: 0.054, sh: 1.1, seed: 3 }); } pillow(m, 0, 0.475, 0.36, 0, { w: 0.54, d: 0.3, sh: 1.5 }); },
};
const own = (G, name) => once(G, `of:${name}`, () => { const m = make(); THINGS[name](m); return G.mesh(bake(m, EVEN())); });

// ───────────────────────── the weighing room ─────────────────────────
// A place to stand, a post, and a round head about 0.8 m across, with a dial on both sides of it. The needles are separate.
const [DIAL, OFF] = [1.66, -0.62];
function scales(G, m, x, z, ry) {
  const P = spot(x, 0, z, ry); scaleBody(m, P, DIAL, OFF); const hand = () => once(G, 'of:needle', () => { const q = make(); needle(q); return G.mesh(q); });
  const at = [1, -1].map((f) => [{ ...hand() }, P(0, DIAL, OFF + f * 0.106), ry + (f < 0 ? Math.PI : 0)]); const [c, s] = [Math.cos(ry), Math.sin(ry)]; const local = (p) => { const [dx, dz] = [p.x - x, p.z - z]; return [Math.abs(c * dx - s * dz), Math.abs(s * dx + c * dz)]; };
  return { x, z, items: at.map((q) => q[0]), wall: { ...(([a, , b2]) => ({ x: a, z: b2 }))(P(0, 0, OFF)), hw: 0.2, hd: 0.12, ry }, head: P(0, DIAL, OFF), set(a) { for (const [it, p, r] of at) it.m = mat4.at(...p, r, 0, -a); }, has: (p) => { const [a, b2] = local(p); return a < 0.46 && b2 < 0.44; }, rise: (px, pz) => { const [a, b2] = local({ x: px, z: pz }); return 0.095 * ease((0.62 - Math.max(a, b2 + 0.02)) / 0.14); } };
}
export function weighing(G, o = {}) {
  paint(); const { mouth = 'door', flip = false, seed = 1, odd = false, later = false, task = false, clock = null } = o; const r = rnd(seed + 320); const s = flip ? -1 : 1; const X = (x) => s * x; const [W, H, N, xo, zc, xc] = [3.5, TH, -10.6, -2.0, -5.5, 1.15]; const skin = o.skin || 'block'; const m = make(); const dim = make(); const L = dusk(later ? 0.12 : 0.05, later && [[0, -2.7, 0.7], [0, -6, 0.55]]); const items = [];
  const E0 = shell(G, m, { W, H, N, x: X(xo), mouth, skin, gone: o.gone }); const { walls } = E0; spill(L, mouth); mat(m, X(xo), N + 0.6); const lr = s * Q; const day = !later;
  strip(m, L, X(0.4), H, -2.7, { on: day, i: 1.5, k: 0.2, guard: false }); strip(m, L, X(-0.1), H, -7.7, { on: day, i: 1.7, k: 0.22, guard: false }); strip(m, L, X(1.35), H, N + 0.75, { across: true, i: later ? 0.8 : 1.0, k: 0.4, guard: false });
  // The counter goes most of the way across. It's got glass on it, with a gap under that for passing things through.
  const n = 5; const w = (xc + W) / n; const xi = (i) => -W + (i + 0.5) * w; counter(m, spot(X((xc - W) / 2), 0, zc), xc + W, s, n);
  for (let i = 0; i < n; i++) for (const [a, q] of [[-0.2 + 0.07 * (i % 3), 0.022], [-0.1 + 0.07 * (i % 3), 0.009]]) { const x = xi(i) + a; m.quad('white', [X(x), 1.25, zc + 0.2], [X(x + q), 1.25, zc + 0.2], [X(x + 0.26 + q), 1.97, zc + 0.2], [X(x + 0.26), 1.97, zc + 0.2], { sh: 0.62 }); } walls.push(block(X(-W), X(xc + 0.02), zc - 0.33, zc + 0.33)); shadow(dim, X((xc - W) / 2), zc, xc + W + 0.3, 1.0, { k: 0.6 });
  // Three chairs behind it. Somebody got up out of one of them and didn't push it back in.
  const sat = []; const up = Math.floor(r() * 3); const turn = (r() - 0.5) * 1.6; for (let i = 0; i < 3; i++) { const x = -2.75 + i * 1.35; const a = i === up ? turn : (r() - 0.5) * 0.14; const z = zc - (i === up ? 0.95 : 0.56); if (later) { items.push(put(own(G, 'seatup'), L, X(x), zc - 0.06, 0, { y: 1.022, h: 0.3 })); continue; } const it = put(own(G, 'seat'), L, X(x), z, a, { h: 0.5 }); items.push(it); sat.push([it, X(x), z, a]); walls.push({ x: X(x), z, hw: 0.21, hd: 0.21, ry: 0 }); shadow(dim, X(x), z, 0.7, 0.7); }
  // The rack: a slot for each of them, in the order that they finished in, and a plate in it.
  const [cols, rows, pw, ph, rx, ry0] = [8, 2, 0.4, 0.55, 1.42, 1.52]; const z0 = N + 0.03; const gone = Math.floor(r() * cols * rows); rack(m, spot(X(rx), ry0, z0), cols, rows, pw, ph);
  if (day) for (let i = 0; i < cols * rows; i++) { if (i !== gone) plaque(m, spot(X(rx + (i % cols - (cols - 1) / 2) * pw), ry0 + (0.5 - Math.floor(i / cols)) * ph - 0.02, z0 + 0.082, 0, -0.05), (i * 7 + seed) % 4); } else for (let i = 0; i < cols * rows - 1; i++) plaque(m, spot(X(0.72) + 0.006 * Math.sin(i * 5), 1.035 + i * 0.023, zc - 0.08, Q + 0.02 * Math.sin(i * 3), -Q), i < cols * rows - 2 ? -1 : seed % 4, i % 2 ? 1 : 0.85);
  // The scale.
  const S1 = scales(G, m, X(0.2), -8.0, s * 0.85); items.push(...S1.items); walls.push(S1.wall); shadow(dim, S1.x, S1.z, 1.5, 1.4, { ry: s * 0.85, k: 0.7 });
  // Where they wait: seats along one side, and a bench along the other with what they race in over it.
  items.push(put(thing(G, 'seats'), L, X(-W + 0.27), -2.5, lr, { h: 0.6 })); walls.push(block(X(-W), X(-W + 0.62), -1.35, -3.65)); shadow(dim, X(-W + 0.35), -2.5, 0.9, 2.4);
  const bx = W - 0.27; const [b0, b1] = [1.5, 4.3]; longSeat(m, spot(X(bx), 0, -(b0 + b1) / 2), b1 - b0); walls.push(block(X(W - 0.5), X(W), -b0 + 0.05, -b1 - 0.05)); shadow(dim, X(bx), -(b0 + b1) / 2, 0.8, b1 - b0 + 0.3); board(m, spot(X(W), 1.74, -(b0 + b1) / 2, -lr), b1 - b0);
  // And one in the middle, that she goes around.
  const [mx, mz] = [-1.05, -3.35]; longSeat(m, spot(X(mx), 0, mz, Q), 2.3); walls.push(block(X(mx - 1.15), X(mx + 1.15), mz - 0.2, mz + 0.2)); shadow(dim, X(mx), mz, 2.6, 0.75);
  const hung = [0, 1, 2, 3, 4].map((i) => [i, r()]); for (const [i, k] of hung) { const z = -b0 - 0.3 - i * 0.55; peg(m, spot(X(W - 0.026), 1.735, z, -lr)); if (later) continue; if (k < 0.5) items.push(put(suitOf(G, (i * 2 + seed) % 7), L, X(W - 0.035), z, -lr, { y: 1.73, h: -0.3 })); else if (k > 0.8) items.push(put(thing(G, 'towel'), L, X(W - 0.045), z, -lr, { y: 1.71, h: -0.3 })); }
  const zb = -b0 - 0.5 - r() * 1.6; const which = r();
  if (day) {
    items.push(put(thing(G, which < 0.5 ? 'folds' : 'duffel'), L, X(bx), zb, which < 0.5 ? 0.2 : Q + 0.1, { y: 0.457, h: 0.15 }), put(thing(G, 'bottle'), L, X(bx - 0.03), zb - 0.55, 0, { y: 0.457, h: 0.1 })); shoes(m, X(bx - 0.28), zb + 0.1, -lr + 0.2, 0.6); const md = mx - 0.7 + r() * 1.1; items.push(put(thing(G, which < 0.5 ? 'duffel' : 'folds'), L, X(md), mz, 0.15, { y: 0.457, h: 0.15 })); shoes(m, X(md + 0.55), mz + 0.33, 0.3, 0.9); lampAt(m, L, X(-2.1), 1.022, zc - 0.05, Math.PI + 0.3, { i: 0.55 }); phone(m, X(-3.0), 1.022, zc - 0.05, Math.PI); clip(m, X(-1.45), 1.022, zc - 0.1, Math.PI + 0.3); mug(m, X(-1.1), 1.022, zc - 0.05, 2); for (let i = 0; i < 6; i++) leafOf(m, X(-0.55 + (r() - 0.5) * 0.5), 1.0226 + i * 0.002, zc - 0.06 + (r() - 0.5) * 0.2, r() * 0.9, { curl: i > 4 ? 1 : 0 }); clip(m, X(0.45), 1.022, zc - 0.06, Math.PI - 0.5); litter(m, 26, -W + 0.7, W - 0.6, -1, N + 0.6, r);
  } else { broom(m, X(-W + 0.34), N + 0.01, 0); walls.push(block(X(-W), X(-W + 0.9), N, N + 0.36)); }
  desk(m, X(-W + 0.25), -8.1, lr); walls.push(block(X(-W), X(-W + 0.5), -7.75, -8.45)); shadow(dim, X(-W + 0.25), -8.1, 0.8, 0.95); if (day) { leafOf(m, X(-W + 0.24), 0.722, -8.0, lr + 0.2); mug(m, X(-W + 0.18), 0.722, -8.32, 1); }
  const clocks = clock ? [clockAt(G, m, X(xo), DH + 0.38, N + 0.012, 0, { r: 0.17 })] : []; items.push(...E0.leaves, G.mesh(bake(m, L)), G.mesh(dim, { decal: true }));
  // rest: where the needle is when there's nothing on it. a, v: where it is now, and how fast it's going.
  const D = E0.ports.out.door; const FULL = 3.35; let rest = 0; let a = 0; let v = 0; let met = false; let stood = 0; let done = false; let was = false;
  // chairs: she's on the scale, and she's looking at the needle, and all three of them have been turned around to her (glance.js).
  const face = sat.map(([, x, z]) => [z - 0.32, Math.atan2(S1.x - x, S1.z - z + 0.32)]); const lay = (k) => sat.forEach(([it, x, z, a], i) => { it.m = mat4.at(x, 0, k ? face[i][0] : z, k ? face[i][1] : a); const w = walls.find((v) => v.x === x && v.hw === 0.21); if (w) w.z = k ? face[i][0] : z; }); const turns = o.glance === 'chairs' && sat.length ? [{ boxes: sat.map(([, x, z]) => [x - 0.5, x + 0.5, 0, 1.3, z - 0.85, z + 0.5]), saw: 0.3, when: (E) => S1.has(E.cam), do(E) { lay(1); E.rewall(); }, back() { lay(0); } }] : null;
  return piece(o, { items, walls, ports: E0.ports, pair: E0.pair, lights: hazy(L), clocks, turns, sound: 'floor', loud: 0.45, busy: task, ground: S1.rise, way: () => [[X(2.2), zc + 0.9], [X(2.15), zc - 1.1], [X(0.6), -9.3], [X(xo), N + 0.9], [X(xo), N - 0.8]],
    fresh() { rest = a = odd ? 1.25 : 0; v = stood = 0; met = done = was = false; D.locked = !!task; S1.set(a); },
    step(E, dt) {
      const on = S1.has(E.cam); if (on !== was) { was = on; snd.play('lean', { v: on ? 0.3 : 0.18, rate: 1.25 }); } if (on) rest = 0;
      // What it says goes down again by itself, but only while she's looking somewhere else.
      if (rest > 0) { const [hx, , hz] = S1.head; const away = behind(E, hx, hz, 0.2); if (!away && dist(E.cam, hx, hz) < 3.4) met = true; if (met && away) { rest = Math.max(0, rest - dt * 0.42); a = rest; S1.set(a); } if (!on) return; }
      const to = on ? FULL : 0; if (on || Math.abs(a - to) + Math.abs(v) > 0.002) { const k = Math.min(dt, 0.05); v += ((to - a) * 13 - v * (E.calm ? 7.2 : 3.6)) * k; a += v * k; if (a < 0) { a = 0; v *= -0.3; } S1.set(a); }
      if (!task || done) return; stood = on ? stood + dt : 0; if (stood > 2) { done = true; D.locked = false; from(E, 'handle', X(xo), N, { v: 0.6 }); }
    },
    bot(E) { if (!task || done) return null; const { x, z } = E.cam; return z < zc - 0.7 ? [S1.x, S1.z] : s * x < 1.8 ? [X(2.2), Math.max(z - 0.8, zc + 0.8)] : [X(2.2), zc - 1.1]; } });
}

// ───────────────────────── the nap room ─────────────────────────
// A paper lamp that stands on the floor.
const andon = (m, L, x, y, z, { on = true, i = 0.8 } = {}) => { andonOf(m, spot(x, y, z), on); if (on) L.push({ x, y: y + 0.34, z, i, k: 0.5 }); };
export function napping(G, o = {}) {
  paint(); const { mouth = 'door', flip = false, seed = 1, odd = false, later = false, clock = null } = o; const r = rnd(seed + 360); const s = flip ? -1 : 1; const X = (x) => s * x; const [W, H, N, xo, Y, ZT, ZS] = [2.95, 2.5, -9.9, -1.75, 0.1, -1.4, -6.0]; const m = make(); const dim = make(); const L = dusk(later ? 0.13 : 0.065, later && [[0, -2.4, 0.6], [0, -6, 0.5]]); const items = []; const day = !later;
  const E0 = shell(G, m, { W, H, N, x: X(xo), y: Y, mouth, skin: o.skin || 'pale', gone: o.gone, floor: 'tatami', fk: 1.05, ck: 0.8, split: ZT }); const { walls } = E0; spill(L, mouth); flat(m, 'vinyl', -W, W, 0, ZT, 0, 1, { sh: 0.75 }); step(m, spot(0, 0, ZT - 0.01), 2 * W, Y + 0.009);
  // The mats have a dark edge down both of their long sides.
  const g = 0.94; for (let j = 0; ZT - j * g > N; j++) { const z = ZT - 0.06 - j * g; if (j) m.box('dark', 0, Y + 0.0015, z, 2 * W, 0.003, 0.055, { faces: 't', sh: 3 }); for (let i = 0; i < 4; i++) { const x = -W + ((j % 2 ? 0.98 : 1.96) + i * 1.96); if (x < W - 0.1) m.box('dark', X(x), Y + 0.0015, Math.max(N, z - g) / 2 + z / 2, 0.012, 0.003, Math.min(g, z - N), { faces: 't', sh: 4 }); } }
  strip(m, L, 0, H, -4.4, { on: false, guard: false }); caged(m, L, X(xo + 0.95), 1.75, N, 0, { i: later ? 0.75 : 0.6, k: 0.5 });
  // Two rows of them, with their heads to the walls. a: which side. The last one on the left's behind the screen.
  const rows = [...[-2.15, -3.4, -4.65, -7.05].map((z) => [-1, z]), ...[-2.75, -4.0, -5.25, -6.5, -7.75].map((z) => [1, z])]; const who = [3, 1, 7][Math.floor(r() * 3)]; const then = who === 7 ? 5 : 5 + Math.floor(r() * 2); let two = null;
  // One lamp in front of the screen, and one by whoever it was.
  andon(m, L, X(-2.1), Y, -5.52, { on: day, i: 1.0 }); caged(m, L, X(W), 1.85, -0.78, -s * Q, { on: day, i: 0.8, k: 0.5 }); const [wa, wz] = rows[who]; const far = X(wa * (W - 0.2)); andon(m, L, far, Y, wz - 0.63, { on: day, i: 0.95 }); if (day) L.push({ x: X(-0.4), y: 1.2, z: -8.2, i: 0.3, k: 0.3, ghost: true });
  rows.forEach(([a, z], i) => { const ry = -a * s * Q + (r() - 0.5) * 0.03; const x = X(a * (W - 0.06)); const it = (name) => put(own(G, name), L, x, z, ry, { y: Y, h: 0.4, k: 1.15 }); if (later) { items.push(it('stacked')); walls.push(block(x, X(a * (W - 0.78)), z - 0.5, z + 0.5)); return; } const one = it(i === who ? 'slept' : 'futon'); items.push(one); if (odd && i === then) { two = [one, it('slept'), X(a * (W - 1.0)), z]; items.push(two[1]); } walls.push(block(x, X(a * 0.98), z - 0.42, z + 0.42)); });
  // A folding screen, and she has to go around the end of it.
  const [k0, pw, tilt] = [-2.86, 0.56, 0.32]; for (let i = 0; i < 4; i++) { const ry = (i % 2 ? 1 : -1) * tilt * s; leaf(m, spot(X(k0 + (i + 0.5) * pw * Math.cos(tilt)), Y, ZS, ry), pw - 0.004, i % 2); if (i) joinery(m, spot(X(k0 + i * pw * Math.cos(tilt)), Y, ZS + (i % 2 ? 1 : -1) * Math.sin(tilt) * pw / 2)); } const kx = k0 + 4 * pw * Math.cos(tilt); walls.push(block(X(-W), X(kx + 0.02), ZS - 0.12, ZS + 0.12)); shadow(dim, X((k0 + kx) / 2), ZS, kx - k0 + 0.2, 0.7, { y: Y + 0.003, k: 0.6 });
  // Their shoes are in a row, with the toes to the door, and there are coats on the hooks across from them.
  const pairs = 7; const skew = Math.floor(r() * pairs); board(m, spot(X(-W), 1.66, -0.72, s * Q), 1.0); for (const z of [-0.4, -0.72, -1.04]) peg(m, spot(X(-W + 0.026), 1.655, z, s * Q)); if (day) { for (let i = 0; i < pairs; i++) shoes(m, X(1.0 + i * 0.29), -1.1, i === skew ? 0.35 : (r() - 0.5) * 0.06, [0.5, 0.2, 0.8][(i * 2 + seed) % 3]); walls.push(block(X(0.86), X(W), -0.92, ZT)); const no = Math.floor(r() * 3); for (let i = 0; i < 3; i++) if (i !== no) coat(m, X(-W + 0.03), 1.67, -0.4 - i * 0.32, s * Q, { sh: 0.5 + 0.13 * i, k: 0.8, kind: i % 2 ? 'loop' : 'loop2', flip: i > 1 }); walls.push(block(X(-W), X(-W + 0.3), -0.15, -1.25)); } else broom(m, X(W - 0.75), -0.075, Math.PI);
  if (later) walls.push(block(X(W - 1.3), X(W), -0.05, -0.45)); const clocks = clock ? [clockAt(G, m, X(xo), Y + DH + 0.2, N + 0.012, 0, { r: 0.13 })] : []; items.push(...E0.leaves, G.mesh(bake(m, L)), G.mesh(dim, { decal: true })); let n = 0;
  return piece(o, { items, walls, ports: E0.ports, pair: E0.pair, lights: hazy(L, 14), env: { ...AIR, amb: 0.03 }, clocks, sound: (x, z) => (z > ZT ? 'tile' : 'floor'), loud: 0.2, ground: (x, z) => Y * ease((ZT + 0.08 - z) / 0.16), way: () => [[0, -2.2], [X(0.1), ZS + 0.2], [X(0.05), ZS - 1.0], [X(-0.45), N + 1.5], [X(xo), N + 0.9], [X(xo), N - 0.8]], fresh() { n = 0; if (two) { two[0].on = true; two[1].on = false; } },
    // Another one's been turned back, the next time that she looks.
    step(E) { if (two && !n && E.cam.z < two[3] - 1.3 && behind(E, two[2], two[3], 0.45) && behind(E, two[2] * 0.4, two[3], 0.1)) { n = 1; two[0].on = false; two[1].on = true; } } });
}

// ───────────────────────── a room that's on one of the screens ─────────────────────────
// It's looking down from a corner of the ceiling, and there's a chair that's fallen over in it. A few rooms later she's in there (fallen), and it's lying just
// like that. It's drawn out of boxes in a few flat grays, so that it can be read on something that small.
//   cam, look: from where, and at what. way: how she gets around it, up to where the room's own way() goes on. chair: [x, z, which way it's turned]. boxes: [x0, x1, y0, y1, z0, z1, how light it is, 'round']. doors: [x, z, 1: it's in the far wall]
const SEEN = {
  dressing: { W: 2.9, H: 2.7, N: -8.6, cam: [2.35, 2.62, -0.3], look: [-0.6, 0.45, -3.6], zoom: 1.75, way: [[-0.6, -1.0], [-1.6, -2.3], [-1.6, -4.1]], chair: [-0.72, -3.5, 2.15], out: -0.75, boxes: [[-2.9, -2.5, 0.4, 0.48, -8.05, -1.15, 0.8], [-2.9, -2.6, 2.0, 2.06, -8.05, -1.15, 0.8], ...[0, 1, 2, 3, 4, 5].map((i) => [-2.9, -2.58, 0, 2.0, -1.17 - i * 1.38, -1.13 - i * 1.38, 0.7]), ...[0.7, 1.6, 3.4, 4.3, 5.9].map((u) => [-2.86, -2.7, 0.95, 1.72, -1.3 - u - 0.32, -1.3 - u, 0.06]), [0.55, 0.95, 0.38, 0.47, -5.45, -2.55, 0.85], [2.48, 2.9, 0.7, 0.79, -5.9, -1.6, 0.8], [2.84, 2.9, 0.98, 1.8, -5.8, -1.7, 0.75]] },
  weighing: { W: 3.5, H: 2.85, N: -10.6, cam: [3.1, 2.75, -0.3], look: [-0.5, 0.45, -2.5], zoom: 1.6, chair: [-0.5, -2.3, 2.2], out: -2.0, boxes: [[-3.5, 1.15, 0, 1.02, -5.83, -5.17, 0.62], [-3.5, 1.15, 2.03, 2.08, -5.34, -5.28, 0.05], ...[0, 1, 2, 3, 4, 5].map((i) => [-3.5 + i * 0.92, -3.45 + i * 0.92, 1.02, 2.03, -5.34, -5.28, 0.05]), [-2.2, 0.1, 0.38, 0.47, -3.53, -3.17, 0.85], [-3.45, -2.95, 0.38, 0.46, -3.6, -1.4, 0.75], [-3.45, -3.38, 0.46, 0.85, -3.6, -1.4, 0.6], [3.05, 3.5, 0.38, 0.47, -4.3, -1.5, 0.85], [-0.2, 0.55, 1.3, 2.05, -8.35, -8.25, 0.95, 1], [-0.2, 3.0, 0.98, 2.05, -10.58, -10.5, 0.75]] },
};
export const watched = Object.keys(SEEN);
// Where the chair is, and how it's lying: it's on its side.
const lying = (kind, flip) => { const [x, z, ry] = SEEN[kind].chair; const s = flip ? -1 : 1; return mat4.at(s * x, 0.19, z, s * ry, 0, s * Q); };
const onto = (m, [x, y, z]) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
export function fallen(G, S, kind, flip) {
  const m = lying(kind, flip); const [x, , z] = onto(m, [0, 0.4, 0]); const L = Object.assign(S.lights.map((l) => ({ ...l, i: l.i * 1.15 })), { amb: S.env.amb }); const dim = make(); shadow(dim, x, z, 1.05, 0.85, { ry: SEEN[kind].chair[2] * (flip ? -1 : 1), k: 0.85 }); S.items.push({ ...own(G, 'seat'), m, tint: put(own(G, 'seat'), L, x, z, 0, { h: 0.2, k: 1.35 }).tint }, G.mesh(dim, { decal: true })); S.walls.push({ x, z, hw: 0.36, hd: 0.36, ry: SEEN[kind].chair[2] * (flip ? -1 : 1) }); const { way } = SEEN[kind]; if (way) { const on = S.way; S.way = (E) => [...way.map(([a, b]) => [flip ? -a : a, b]), ...on.call(S, E).slice(1)]; }
}
function sketch(kind, flip) {
  const { W, H, N, cam, look, out, boxes } = SEEN[kind]; const s = flip ? -1 : 1; const eye = [s * cam[0], cam[1], cam[2]]; const sub = (a, b) => a.map((v, i) => v - b[i]); const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }; const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const f = unit(sub([s * look[0], look[1], look[2]], eye)); const u = unit(crs(f, [0, 1, 0])); const v = crs(u, f); const { zoom } = SEEN[kind]; const near = 0.08; const to = (p) => { const d = sub(p, eye); return [dot(d, u), dot(d, v), dot(d, f)]; }; const flatOf = ([a, b, c]) => [0.5 + zoom * a / c / 1.38, 0.5 - zoom * b / c];
  const cut = (pts) => { const o = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if (p[2] >= near) o.push(p); if ((p[2] >= near) !== (q[2] >= near)) { const k = (near - p[2]) / (q[2] - p[2]); o.push(p.map((w, j) => w + (q[j] - w) * k)); } }); return o; };
  return canvas(256, 256, ({ F, S }) => {
    const tone = (g) => (g >= 0.9 ? 0.95 : g * 0.42); const face = (v, pts, edge = 0.02) => { const g = tone(v); const c = cut(pts.map(to)); if (c.length < 3) return; const l = c.map(flatOf); F(g, l); if (edge != null) S(edge, 0.007, [...l, l[0]]); }; const line = (g, wide, a, b) => { const [p, q] = [to(a), to(b)]; if (p[2] > near && q[2] > near) S(g, wide, [flatOf(p), flatOf(q)]); }; const X = (x) => s * x;
    // The room itself.
    face(0.3, [[-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N]]); face(0.05, [[-W, H, 0], [W, H, 0], [W, H, N], [-W, H, N]]); for (const e of [-1, 1]) face(e < 0 ? 0.52 : 0.42, [[X(e * W), 0, 0], [X(e * W), 0, N], [X(e * W), H, N], [X(e * W), H, 0]]); face(0.62, [[-W, 0, N], [W, 0, N], [W, H, N], [-W, H, N]]); face(0.4, [[-W, 0, 0], [W, 0, 0], [W, H, 0], [-W, H, 0]]); face(0.03, [[X(out) - 0.46, 0, N + 0.01], [X(out) + 0.46, 0, N + 0.01], [X(out) + 0.46, 2.04, N + 0.01], [X(out) - 0.46, 2.04, N + 0.01]], 0.95);
    // What's in it, from the back to the front.
    const list = boxes.map(([a, b, y0, y1, z0, z1, g, round]) => ({ d: Math.hypot(X((a + b) / 2) - eye[0], (z0 + z1) / 2 - eye[2]), draw() {
      const [p, q] = [Math.min(X(a), X(b)), Math.max(X(a), X(b))]; if (round) { const [cx, cy, r] = [(p + q) / 2, (y0 + y1) / 2, (q - p) / 2]; face(g, ring(20, (t) => [cx + r * Math.cos(t), cy + r * Math.sin(t), z1])); line(0.02, 0.012, [cx, cy, z1], [cx, cy + r * 0.8, z1]); return; }
      if (eye[1] > y1) face(Math.min(1, g * 1.25), [[p, y1, z1], [q, y1, z1], [q, y1, z0], [p, y1, z0]]); else if (eye[1] < y0) face(g * 0.4, [[p, y0, z1], [q, y0, z1], [q, y0, z0], [p, y0, z0]]); if (eye[2] > z1) face(g * 0.55, [[p, y0, z1], [q, y0, z1], [q, y1, z1], [p, y1, z1]]); if (eye[0] > q) face(g * 0.75, [[q, y0, z1], [q, y0, z0], [q, y1, z0], [q, y1, z1]]); if (eye[0] < p) face(g * 0.75, [[p, y0, z1], [p, y0, z0], [p, y1, z0], [p, y1, z1]]);
    } }));
    // And the chair. It's the lightest thing on there, with a dark edge around it and what it throws on the floor.
    const m = lying(kind, flip); const at = (x, y, z) => onto(m, [x, y, z]); const mid = at(0, 0.4, 0); list.push({ d: Math.hypot(mid[0] - eye[0], mid[2] - eye[2]), draw() {
      const g = (p) => [p[0] + 0.03, 0.004, p[2]]; const seat2 = [[-0.19, 0.42, -0.19], [0.19, 0.42, -0.19], [0.19, 0.42, 0.19], [-0.19, 0.42, 0.19]].map((p) => at(...p)); const back2 = [[-0.19, 0.58, -0.225], [0.19, 0.58, -0.225], [0.19, 0.8, -0.25], [-0.19, 0.8, -0.25]].map((p) => at(...p)); const poles = []; for (const e of [-0.18, 0.18]) poles.push([at(e, 0.42, -0.17), at(e, 0.0, -0.215)], [at(e, 0.42, 0.16), at(e, 0.0, 0.19)], [at(e, 0.42, -0.17), at(e, 0.8, -0.25)]); poles.push([at(-0.18, 0.16, -0.2), at(-0.18, 0.16, 0.18)], [at(0.18, 0.16, -0.2), at(0.18, 0.16, 0.18)]);
      face(0, [...seat2.slice(0, 2), ...back2.slice(1, 3)].map(g), null); face(0, ring(18, (t) => [mid[0] + 0.52 * Math.cos(t), 0.003, mid[2] + 0.4 * Math.sin(t)]), null); for (const [a, b] of poles) line(0, 0.05, a, b); for (const q of [seat2, back2]) face(1, q, 0); const low = ([a, b]) => a[1] + b[1] < 0.38; for (const l of poles) if (low(l)) line(0.3, 0.024, ...l); for (const q of [seat2, back2]) face(0.89, q, 0.03); for (const l of poles) if (!low(l)) line(1, 0.03, ...l);
    } });
    list.sort((a, b) => b.d - a.d).forEach((q) => q.draw());
  });
}

// ───────────────────────── the room of screens ─────────────────────────
// A long desk with switches along the back of it, from x0 to x1. Whoever's at it sits on the +z side.
function consoles(m, r, x0, x1, z, { on = true } = {}) {
  const n = Math.round(Math.abs(x1 - x0) / 0.82); const q = Array.from({ length: n * 10 }, () => r()); const at = (i, j, k) => (x1 > x0 ? q[i * 10 + j * 5 + k] : q[(n - 1 - i) * 10 + j * 5 + k]); desks(m, spot((x0 + x1) / 2, 0, z), Math.abs(x1 - x0), n, (i, j, k) => { const v = at(i, j, k); return [on && v > 0.84, v > 0.84 ? 0.42 : 0.55 + 0.5 * (v * 7 % 1)]; }); return block(x0, x1, z - 0.39, z + 0.38);
}
export function screens(G, o = {}) {
  paint(); const { mouth = 'door', flip = false, seed = 1, odd = false, later = false, clock = null, preview = null } = o; const r = rnd(seed + 400); const s = flip ? -1 : 1; const X = (x) => s * x; const [W, H, N, zd] = [3.2, 2.75, -9.5, -8.0]; const m = make(); const dim = make(); const L = dusk(later ? 0.1 : 0.035, later && [[0, -1.6, 0.6], [0, -5, 0.45]]); const items = []; const day = !later;
  const E0 = shell(G, m, { W, H, N, at: zd, s, mouth, skin: o.skin || 'raw', gone: o.gone, fk: 0.7, ck: 0.7 }); const { walls } = E0; spill(L, mouth); mat(m, X(W - 0.6), zd, { ry: Q });
  // The wall of them. The one with the corridor on it is at the end that she goes past.
  const [zb, x0, cw, rh, y0, cols, rows] = [N + 0.62, -2.1, 0.84, 0.62, 1.02, 5, 3]; const cx = x0 + (cols - 1) * cw / 2; m.box('dark', X(cx), 1.36, zb - 0.32, cols * cw + 0.1, 2.72, 0.5, { sh: 3 }); for (let c = 0; c < cols; c++) { hatch(m, spot(X(x0 + c * cw), 0, zb - 0.008), cw - 0.012); } const lit = []; const off = Math.floor(r() * 15); const start = Math.floor(r() * 6); const ORDER = [0, 3, 1, 5, 2, 4, 1, 0, 3, 4, 5, 2, 3, 0, 1];
  const HALL = [4, 1]; const SHE = preview ? [2, 1] : [-1, -1]; const other = preview && `seen:${preview.kind}${preview.flip ? 'F' : ''}`; if (other && !textures(other).canvas) Object.assign(textures(other), { canvas: sketch(preview.kind, preview.flip), once: true, gain: 1, bump: 0, mode: 1 }); const face = (mm, name, c, j, o2 = {}) => { const [x, y] = [X(x0 + c * cw), y0 + j * rh]; const [w, h] = [0.345, 0.25]; mm.quad(name, [x - w, y - h, zb + 0.022], [x + w, y - h, zb + 0.022], [x + w, y + h, zb + 0.022], [x - w, y + h, zb + 0.022], { uv: o2.back ? [1, 0, 0, 1] : [0, 0, 1, 1], sh: o2.sh ?? 0.9 }); };
  for (let c = 0; c < cols; c++) for (let j = 0; j < rows; j++) {
    const [x, y] = [X(x0 + c * cw), y0 + j * rh]; bezel(m, spot(x, y, zb)); if (c === HALL[0] && j === HALL[1]) continue; if (c === SHE[0] && j === SHE[1]) { face(m, other, c, j, { sh: 1.15 }); lit.push([x, y]); continue; } const i = c * rows + j; const dead = i === off || (i + seed) % 7 === 3; const still2 = day ? !dead : i === (off + 5) % 15 || i === (off + 10) % 15; if (still2) { face(m, `course${(start + ORDER[i]) % 6}`, c, j, { back: (i + seed) % 3 === 1, sh: day ? 0.9 : 0.45 }); lit.push([x, y]); } else face(m, 'mirror', c, j, { sh: 0.22 }); }
  const [open, shut] = [make(), make()]; face(open, 'hall1', ...HALL); face(shut, 'hall0', ...HALL); const pic = [G.mesh(open), G.mesh(shut)]; items.push(...pic); const at = [X(x0 + HALL[0] * cw), y0 + HALL[1] * rh, zb]; lit.push(at); walls.push(block(X(x0 - cw / 2 - 0.05), X(x0 + (cols - 0.5) * cw + 0.05), N, zb + 0.05));
  // What comes off them is all the light there is.
  for (let i = 0; i < 3; i++) { const near = lit.filter(([x]) => Math.abs(X(x) - (x0 + (i * 2) * cw)) < cw * 1.1); const k = near.length / 6; if (k) L.push({ x: X(x0 + i * 2 * cw), y: 1.65, z: zb + 0.35, i: 0.8 * k, k: 0.14, long: 1.4, across: true, as: { tube: false, wide: 1.5, tall: 1.6, face: [0, 0, 1], bounce: 0, glow: 0, air: 0.3 } }); }
  // Two long desks, one from each side.
  const [z1, z2, e1, e2] = [-3.0, -5.75, -0.8, 0.9]; walls.push(consoles(m, r, X(e1), X(W), z1, { on: day }), consoles(m, r, X(-W), X(e2), z2, { on: day })); shadow(dim, X((e1 + W) / 2), z1, W - e1, 1.2, { k: 0.5 }); shadow(dim, X((e2 - W) / 2), z2, W + e2, 1.2, { k: 0.5 });
  const yd = 0.758; if (day) lampAt(m, L, X(-0.45), yd, z1 + 0.02, s * 0.5, { i: 0.5 });
  // Chairs. One of them hasn't stopped yet.
  const seats2 = [[0.1, z1 + 0.72], [1.2, z1 + 0.62], [2.3, z1 + 0.66], [-2.4, z2 + 0.64], [-1.3, z2 + 0.68], [-0.1, z2 + 0.62]]; const pulled = 1 + Math.floor(r() * 5); let top = null; const [sx, sz] = [X(seats2[0][0]), seats2[0][1]];
  seats2.forEach(([x, z], i) => { const a = Math.PI + (r() - 0.5) * 0.7 + (i === pulled ? 1.2 : 0); const zz = z + (i === pulled ? 0.16 : 0); if (later) { items.push(put(own(G, 'swivel'), L, X(x), z - 0.5, i % 2 ? 0 : 0.1, { y: 1.285, h: -0.2, rx: Math.PI, k: 1.2 })); return; } if (i) items.push(put(own(G, 'swivel'), L, X(x), zz, a, { h: 0.6, k: 1.2 })); else { top = put(own(G, 'over'), L, sx, sz, a, { h: 0.6, k: 1.2 }); items.push(top, put(own(G, 'under'), L, sx, sz, 0.3, { h: 0.6, k: 1.2 })); } walls.push({ x: X(x), z: zz, hw: 0.25, hd: 0.25, ry: 0 }); shadow(dim, X(x), zz, 0.8, 0.8); });
  // Steel cupboards by the way out, with what runs all of it in them.
  const [cu0, cu1] = [-6.05, -7.15]; for (const z of [cu0 - 0.275, cu1 + 0.275]) { const K = spot(X(W), 0, z, -s * Q); servers(m, K); for (let j = 0; j < 9; j++) { drawer(m, spot(...K(0, 0.3 + j * 0.2, 0.642), -s * Q), j % 2 === 0); if (j % 2) for (let k = 0; k < 4; k++) { const hot = day && (j * 3 + k * 5 + seed) % 4 === 0; const p = (a, b) => K(-0.15 + k * 0.055 + a, 0.33 + j * 0.2 + b, 0.6485); m.quad(hot ? 'glow' : 'gray', p(-0.011, -0.008), p(0.011, -0.008), p(0.011, 0.008), p(-0.011, 0.008), { sh: 0.6 }); } } } walls.push(block(X(W - 0.68), X(W), cu0, cu1)); shadow(dim, X(W - 0.4), (cu0 + cu1) / 2, 1.0, 1.4);
  const hs = (x, z) => headset(m, spot(x, yd, z, 0.5 * s));
  if (day) { clip(m, X(0.5), yd, z1 + 0.16, 0.2); mug(m, X(0.0), yd, z1 + 0.2, 1); hs(X(1.65), z1 + 0.2); leafOf(m, X(1.2), yd, z1 + 0.2, 0.3, { curl: 0 }); leafOf(m, X(1.32), yd + 0.002, z1 + 0.17, -0.1, { kind: 1 }); mug(m, X(-1.85), yd, z2 + 0.15, 2.4); hs(X(-0.55), z2 + 0.2); clip(m, X(-2.7), yd, z2 + 0.16, -0.3); for (let i = 0; i < 4; i++) leafOf(m, X(-1.2 + r() * 0.4), yd + i * 0.002, z2 + 0.16, r(), { curl: i > 2 ? 1 : 0, kind: 2 }); litter(m, 9, -W + 0.4, W - 0.4, -1, -8, r); } else { broom(m, X(-W + 0.01), -1.6, s * Q); walls.push(block(X(-W), X(-W + 0.38), -1.3, -2.3)); }
  const clocks = clock ? [clockAt(G, m, X(2.55), 2.3, N + 0.012, 0, { r: 0.17 })] : []; if (clock) L.push({ x: X(2.4), y: 2.1, z: N + 0.9, i: 0.2, k: 0.6, as: { tube: false, fill: true } }); items.push(...E0.leaves, G.mesh(bake(m, L)), G.mesh(dim, { decal: true })); let a = 0; let v = 0; let spun = false; let looked = 0; const a0 = Math.PI + r() * TAU;
  const place = () => { if (top) top.m = mat4.at(sx, 0, sz, a); };
  return piece(o, { items, walls, ports: E0.ports, pair: E0.pair, lights: hazy(L, 20), env: { ...AIR, amb: 0.02, fogC: 0.03 }, clocks, sound: 'floor', loud: 0.3, way: () => [[X(-1.75), -2.3], [X(-1.8), -3.9], [X(1.65), -4.7], [X(1.75), -6.7], [X(2.2), zd], [X(W + 0.8), zd]], fresh() { a = a0; v = 0; spun = false; looked = 0; pic[0].on = odd; pic[1].on = !odd; place(); },
    live(E, dt) { if (!top) return; if (!spun && (E.cur === this || this.ports.in.door?.k > 0.1 || this.ports.in.w > 2)) { spun = true; v = E.calm ? 0 : 0.95; } if (!v) return; a += v * dt; v = Math.max(0, v - dt * (0.05 + v * 0.17)); place(); },
    // The door at the end of the corridor's open, and she has to have had time to see that. Then it isn't.
    step(E, dt) { if (!pic[0].on) return; const far = dist(E.cam, at[0], at[2]); if (far < 7.5 && Math.abs(bearing(E.cam, at[0], at[2])) < 0.6) looked += dt; else if (looked > 0.4 && behind(E, at[0], at[2], 0.12)) { pic[0].on = false; pic[1].on = true; } } });
}

// ───────────────────────── the finish photos ─────────────────────────
// A table with a light under the glass. It's l long, and it faces the way that ry does.
const table = (m, L, x, z, ry, l, { on = true, i = 1.1 } = {}) => { const P = spot(x, 0, z, ry); lightTable(m, P, l, on); if (on) { const p = P(0, 1.02, 0.34); L.push({ x: p[0], y: p[1], z: p[2], i, k: 0.42, long: l * 0.8, across: Math.abs(Math.cos(ry)) > 0.7 }); } return P; };
export function photo(G, o = {}) {
  paint(); const { mouth = 'door', flip = false, seed = 1, odd = false, later = false, clock = null } = o; const r = rnd(seed + 440); const s = flip ? -1 : 1; const X = (x) => s * x; const [W, H, N, xo] = [TW, TH, -10.2, -0.85]; const m = make(); const dim = make(); const L = lampsOf(later ? 0.06 : 0.055); const items = []; const day = !later;
  const E0 = shell(G, m, { W, H, N, x: X(xo), mouth, skin: o.skin || 'raw', gone: o.gone, fk: 0.8, ck: 0.7 }); const { walls } = E0; spill(L, mouth); mat(m, X(xo), N + 0.6); const lr = s * Q;
  // Two tables along one side, and the sink's on the other side, further down.
  const T = [[-2.15, 1.5], [-3.85, 1.5]].map(([z, l], i) => { const on = day || i === 1; const P = table(m, L, X(-W + 0.01), z, lr, l, { on, i: later ? 0.7 : 1.15 }); walls.push(block(X(-W), X(-W + 0.66), z - l / 2, z + l / 2)); shadow(dim, X(-W + 0.35), z, 0.9, l + 0.2, { k: 0.5 }); return P; }); caged(m, L, X(-W), 2.2, -7.7, lr, { on: true, i: later ? 0.6 : 0.95, k: 0.36 }); strip(m, L, 0, H, -5.6, { on: false, guard: false }); if (day) caged(m, L, X(W), 2.25, -1.1, -lr, { i: 0.6, k: 0.45 });
  const film = (P, a, c, l, ry) => filmOf(m, spot(...P(a, 0.852, c), lr + ry), l); const loupe = (P, a, c) => loupeOf(m, spot(...P(a, 0.856, c), lr)); const laid = [r(), r(), r(), r(), r()];
  if (day) { film(T[0], -0.2, 0.2, 0.7, 0.05); film(T[0], 0.15 + laid[0] * 0.1, 0.34, 0.6, -0.08); film(T[1], 0.1, 0.18, 0.8, 0.03); film(T[1], -0.25, 0.42, 0.5, 0.3 * laid[1]); loupe(T[0], -0.35 + laid[2] * 0.4, 0.44); loupe(T[1], 0.35, 0.36); clip(m, ...T[1](0.48, 0.853, 0.45), lr + 0.3); mug(m, X(-W + 0.12), 0.853, -3.0 - laid[3] * 0.05, 1); ruler(m, spot(...T[0](0.5, 0.853, 0.4), lr + 0.2)); }
  // A steel sink with trays in it.
  const [k0, k1] = [-5.5, -7.1]; { const c = (k0 + k1) / 2; const l = k0 - k1; const K = spot(X(W), 0, c, -lr); trough(m, K, l); const J = (a, y, d, ry = 0) => spot(...K(a, y, d), -lr + ry);
    for (const [i, a] of [-0.5, 0, 0.5].entries()) { const T2 = J(a, 0.686, 0.3, [0.02, -0.03, 0.015][i]); bath(m, T2, day, day && i < 2); if (day) tongs(m, T2, [0.12, 0.024, -0.08], [0.165, 0.106, 0.245]); }
    for (const a of [-0.25, 0.3]) spout(m, J(a, 0, 0.005)); ledge(m, J(0, 1.6325, 0), l); for (let i = 0; i < 7; i++) { const q = J(-0.62 + i * 0.2, 1.633, 0.13, i % 3 === 2 ? 0.1 : [0.15, -0.3, 0, 0.3, -0.1, 0, 0.2][i]); if (i % 3 === 2) paperBox(m, q); else jug(m, q, i); } walls.push(block(X(W - 0.63), X(W), k0, k1)); shadow(dim, X(W - 0.35), c, 0.9, l + 0.2, { k: 0.6 }); }
  // The prints. [where it is, from, to, which end's the one that she goes past]
  const at = [[-2.95, -1.0, 0.66, 1], [-4.75, 0.02, 1.66, -1], [-6.35, -1.66, 0.04, 1], [-8.35, -0.1, 1.66, -1]]; const gap = 1 + Math.floor(r() * 2); const none = gap === 1 ? 2 : 1; const kinds = at.map((_, i) => (i === gap ? 'gap' : odd && i === none ? 'none' : (i + seed) % 3)); const all = []; const top = 2.06; const tall = 1.12;
  at.forEach(([z, a, b, e], i) => {
    cord(m, 'dark', bow(8, (t) => [-W + 2 * W * t, top + 0.03 + 0.05 * (2 * t - 1) ** 2, z]), 0.005, { sh: 7, n: 5 }); for (const e2 of [-1, 1]) eyelet(m, spot(e2 * W, top + 0.08, z, -e2 * Q)); const c = (a + b) / 2; const w = b - a; if (later && i !== gap) { for (const q of [-0.4, -0.1, 0.35]) pin(m, spot(X(c + q), top + 0.022, z)); return; }
    // It's lit where it hangs, and then it's put on a hinge along the top.
    const q = make(); print(q, `finish:${kinds[i]}`, spot(X(c), top, z), w, tall, 1.5, i); for (const f of [-0.44, 0, 0.44]) pin(q, spot(X(c) + f * w, top + 0.014, z, 0.05 * f)); bake(q, L); for (const l of q.parts.values()) for (let k = 0; k < l.length; k += 9) { l[k] -= X(c); l[k + 1] -= top + 0.03; l[k + 2] -= z; }
    const it = G.mesh(q); items.push(it); all.push({ it, x: X(c), z, end: X(e > 0 ? b : a), a: 0, v: 0, tw: 0 }); walls.push(block(X(e > 0 ? a - 0.06 : a + 0.14), X(e > 0 ? b - 0.14 : b + 0.06), z - 0.04, z + 0.04)); });
  // One that's too long for anything but the wall.
  if (day) { for (const [z, k] of [[-8.75, 2], [-1.35, 0]]) if (k !== 0) { const x = X(W - 0.02); m.quad(`finish:${(seed + k) % 3}`, [x, 1.0, z + s * 0.9], [x, 1.0, z - s * 0.9], [x, 1.8, z - s * 0.9], [x, 1.8, z + s * 0.9], { uv: [0, 0, 1, 1], sh: 1.5 }); for (const e of [-0.8, 0.8]) pin(m, spot(X(W - 0.022), 1.79, z + e, Q)); } }
  // A stool, and boxes of paper.
  const st = [X(-0.82), -3.4 - r() * 0.35]; if (day) { items.push(put(thing(G, 'stool'), L, ...st, 0.4, { h: 0.4 })); walls.push({ x: st[0], z: st[1], hw: 0.16, hd: 0.16, ry: 0 }); shadow(dim, ...st, 0.6, 0.6); litter(m, 12, -W + 0.8, W - 0.7, -1, N + 0.6, r); } else { items.push(put(thing(G, 'stool'), L, X(-W + 0.33), -2.15, 0.4, { y: 1.35, h: 0, rx: Math.PI })); broom(m, X(W - 0.01), -1.75, -lr); walls.push(block(X(W - 0.38), X(W), -1.05, -2.05)); }
  carton(m, X(1.35), 0, N + 0.32, 0.5, 0.34, 0.42, { ry: 0.05 }); carton(m, X(1.32), 0.34, N + 0.34, 0.44, 0.26, 0.36, { ry: -0.12, sh: 0.95 }); walls.push(block(X(1.05), X(W), N, N + 0.58)); shadow(dim, X(1.35), N + 0.32, 0.8, 0.75);
  const clocks = clock ? [clockAt(G, m, X(xo), DH + 0.38, N + 0.012, 0, { r: 0.16 })] : []; L.push({ x: X(xo), y: 2.3, z: N + 1.1, i: 0.45, k: 0.5, as: { tube: false, fill: true } }); items.push(...E0.leaves, G.mesh(bake(m, L)), G.mesh(dim, { decal: true })); let drop = 0; let px = 0; let pz = 0;
  const hang = (p) => { p.it.m = mat4.at(p.x, top + 0.03, p.z, p.tw, p.a); };
  return piece(o, { items, walls, ports: E0.ports, pair: E0.pair, lights: hazy(L, 14), env: { ...AIR, amb: 0.035 }, clocks, sound: 'tile', loud: 0.35, way: () => [[X(0.95), -1.9], [X(1.12), -3.2], [X(-0.45), -4.5], [X(-0.42), -5.1], [X(0.55), -6.1], [X(0.55), -6.9], [X(-0.75), -8.1], [X(xo), N + 0.9], [X(xo), N - 0.8]], fresh() { drop = 2; px = pz = 0; for (const p of all) { p.a = p.v = p.tw = 0; hang(p); } },
    // They move when she goes past them, and they take a while to stop.
    step(E, dt) {
      const k = Math.min(dt, 0.05); const { x, z } = E.cam; const [vx, vz] = E.t && dt > 0 ? [(x - px) / dt, (z - pz) / dt] : [0, 0]; px = x; pz = z; const go = Math.hypot(vx, vz) < 6; if (!E.calm) for (const p of all) { const d = Math.hypot(x - p.end, z - p.z); const by = go ? Math.exp(-((d / 0.42) ** 2)) : 0; p.v += (by * -vz * 3.2 - p.a * 13 - p.v * 1.1) * k; p.a = clamp(p.a + p.v * k, -0.34, 0.34); p.tw = p.a * 0.18 * Math.sign(p.end - p.x); if (Math.abs(p.a) + Math.abs(p.v) > 0.0004) hang(p); }
      drop -= dt; if (day && drop < 0) { drop = 2.6 + Math.random() * 3; from(E, 'drip', X(W - 0.3), (k0 + k1) / 2, { v: 0.4 }); }
    } });
}
