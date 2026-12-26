// What she holds the light back with on the last night (Agnes Khan; keep.js, tide.js): each thing the way it is where it belongs, in her hands, on the floor, and in every
// place that it can be stuffed into. All of it is built before she gets up, and after that it's only shown and moved.
//
//   bundles(G, P, T) → B      P: the room (places.js, loose: true). T: the night (tide.js)
//     B.items                 all of it, for the scene
//     B.step(dt, eye, off)    puts everything where T says that it is. eye: where she's looking from. off: how much her head's moving (view.js)
//     B.curtains(k)           0: open, 1: shut (only the dormitory has any)
//     B.dropped(id)           she's just put that one down
//     T.aside                 what's lying under the door's been pulled out of the way of the notes
//     B.sway                  false, and what's in her hands doesn't move (reduced motion)
import { mat4 } from './gl.js';
import { mesh } from './places.js';
import { at, pillow } from './models.js';
import { skin, both, rumple, noise, turned } from './shape.js';
import { stuff, curtain, folded } from './cloth.js';
import { things as offered } from './given.js';
import { clamp, ease } from './view.js';

const TAU = Math.PI * 2; const mix = (a, b, k) => a + (b - a) * k; const P0 = (a, b, c) => [a, b, c];
// What they're made of, and how light that is.
const CLOTH = { blanket: ['wool', 0.56], blanket2: ['wool', 0.46], coat: ['wool', 0.5], apron: ['cotton', 0.62], apron2: ['cotton', 0.5] };

// ───────────────────────── cloth that somebody's grabbed ─────────────────────────
// Rolled up, along a: l long and about r thick, and flat where it lies on something. Its bottom's at b = 0.
function roll(m, mat, sh, { l = 1, r = 0.08, seed = 1, wild = 0.3, flat = 0.35 } = {}) {
  stuff(mat, m); const crease = rumple(seed, { size: 0.055, h: r * 0.3, dir: 0.5, long: 3 });
  const f = (u, v) => {
    const a = u * TAU; const x = (v - 0.5) * l; const end = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.abs(v * 2 - 1) ** 7)) + 0.05); const big = r * (1 + wild * 1.6 * (noise(x * 5 / Math.max(0.3, l) + 3, 1, seed) - 0.5)) * end;
    const R = big * (1 + wild * 0.9 * (noise(Math.cos(a) * 1.6 + 5, x * 9 + Math.sin(a) * 1.6, seed + 4) - 0.5)) + crease(u * TAU * r, x) * end; const y = Math.sin(a) * R; return [x, Math.max(y, -big * (1 - flat)) + big * (1 - flat), Math.cos(a) * R * 1.12 + r * 0.7 * (noise(x * 3.1 + 2, 4, seed) - 0.5)];
  };
  skin(m, mat, P0, f, 22, Math.max(14, Math.round(l * 34)), { round: true, sh: (u, v) => { const [, y] = f(u, v); return sh * (0.45 + 0.75 * clamp(y / (r * 1.7), 0, 1)) * (0.86 + 0.3 * noise(u * 9, v * l * 14, seed)); } });
}
// Hung up by its top edge, w wide and h high, with its middle at a = 0 and its top at b = 0. It hangs between the places that it's caught on (on), which are shares of its width.
function hang(m, mat, sh, { w = 1.4, h = 1.3, on = [0.02, 0.34, 0.68, 0.98], seed = 1, deep = 0.03 } = {}) {
  stuff(mat, m); const crease = rumple(seed, { size: 0.12, h: 0.008, dir: 1.3, long: 3 });
  const f = (u, v) => { let i = 0; while (i < on.length - 2 && u > on[i + 1]) i++; const t = clamp((u - on[i]) / (on[i + 1] - on[i]), 0, 1); const gap = (on[i + 1] - on[i]) * w; const low = (u < on[0] ? (on[0] - u) : u > on[on.length - 1] ? u - on[on.length - 1] : 0) * w * 0.6; const sag = gap * 0.17 * Math.sin(Math.PI * t) ** 0.8 * (1 - v) ** 2 + low * (1 - v); const x = (u - 0.5) * w; const g = Math.sin(u * w * 17 + 2.4 * noise(u * 5, v * 1.5, seed) + seed) * deep * (0.35 + 0.65 * v) * (0.6 + 0.8 * noise(u * 4, 2, seed)); return [x * (1 - 0.03 * v), -v * h - sag + 0.02 * Math.sin(u * 9 + seed) * v, 0.03 + g + crease(x, v * h) + 0.02 * Math.sin(Math.PI * t) * (1 - v)]; };
  both(m, mat, P0, f, Math.round(w * 34), Math.round(h * 20), 0.005, { dim: 0.7, sh: (u, v) => { const [, , z] = f(u, v); return sh * clamp(0.75 + (z - 0.03) * 9, 0.4, 1.2); } });
}
// Thrown over a box that's W wide and D deep, with its top at b = 0 and its front at c = 0. It hangs down l in the front.
function drape(m, mat, sh, { W = 0.52, D = 0.4, l = 0.46, side = 0.26, seed = 1 } = {}) {
  stuff(mat, m); const crease = rumple(seed, { size: 0.1, h: 0.009, dir: 0.4, long: 2.4 }); const half = W / 2 + 0.012;
  const f = (u, v) => {
    const a = (u * 2 - 1) * (half + side); const c = -D + v * (D + l); const over = Math.max(0, Math.abs(a) - half); const down = Math.max(0, c); const s = Math.sign(a); const both2 = Math.min(over, down); const y = -Math.hypot(over, down) + both2 * 0.12; const fold = 0.02 * Math.sin((down > over ? a : c) * 24 + 3 * noise(a * 4, c * 4, seed)) * clamp((over + down) * 5, 0, 1);
    return [s * Math.min(Math.abs(a), half) + s * (over > 0 ? 0.012 + both2 * 0.42 + (over > down ? fold : 0) : 0), 0.012 + y + (over + down < 0.01 ? crease(a, c) * 0.6 : 0) + 0.02 * noise(a * 7, c * 5, seed) * (down > 0.3 ? 1 : 0), Math.min(c, 0) + (down > 0 ? 0.03 + both2 * 0.42 + (down >= over ? fold : 0) + crease(a, c) : 0)];
  };
  skin(m, mat, P0, f, 40, 34, { sh: (u, v) => { const [, , z] = f(u, v); const c = -D + v * (D + l); return sh * (c < 0 ? 1.05 : clamp(0.72 + (z - 0.03) * 12, 0.42, 1.15)); } });
}

// ───────────────────────── where all of it goes ─────────────────────────
// A pose: where something is, and how it's turned. sy: how much it's been squashed.
const pose = (x, y, z, ry = 0, rx = 0, rz = 0, s = 1, sy = 1) => [x, y, z, ry, rx, rz, s, sy];
const put = (p) => { const m = mat4.at(p[0], p[1], p[2], p[3], p[4], p[5], p[6]); if (p[7] !== 1) { m[1] *= p[7]; m[5] *= p[7]; m[9] *= p[7]; } return m; };
const between = (a, b, k) => a.map((v, i) => mix(v, b[i], i === 1 && b[1] < a[1] ? k * k : ease(k)));
const HALF = Math.PI / 2;

// For each place: what it looks like in there with that thing, where that is, and where it goes when it comes loose. Everything's built around its own middle.
// shape(m) builds it, or it's `same`: the one that she carries.
function forms(kitchen, id) {
  const c = CLOTH[id]; const R = (o) => (m) => roll(m, c[0], c[1], o); const H = (o) => (m) => hang(m, c[0], c[1], o); const D = (o) => (m) => drape(m, c[0], c[1], o); const F = {};
  const [W, Z] = kitchen ? [2.4, 2.5] : [2.15, 2.5]; const wall = kitchen ? [W, 1.35, -1.75] : [W, 1.62, -1.5]; const bed = kitchen ? [W - 0.36, 0.58] : [W - 0.42, 0.62]; const tv = kitchen ? pose(-1.24, 1.176, -1.739, 0.5) : pose(-0.045, 1.176, -1.93, 0);
  const window = kitchen ? (y) => pose(W - 0.13, y, -0.9, -HALF) : (y) => pose(0, y, -2.5, 0); const fallen = (h) => (kitchen ? pose(W - 0.36, 0.56 + h * 0.13, -0.9, -HALF, 0, 0.03, 1, 0.13) : pose(0.04, 0.87 + h * 0.13, -2.43, 0.03, 0, 0, 1, 0.13));
  if (c) {
    const big = id.startsWith('blanket'); const small = id.startsWith('apron');
    F.door = { shape: R({ l: big ? 1.06 : small ? 0.72 : 0.9, r: big ? 0.088 : small ? 0.042 : 0.07, seed: big ? 3 : small ? 8 : 5 }), on: pose(0, 0, Z - 0.13, 0.02), off: pose(0.1, 0, Z - 0.46, 0.2) };
    F.tv = { shape: D(big ? { l: 0.5, seed: 4 } : small ? { l: 0.34, side: 0.1, D: 0.24, seed: 9 } : { l: 0.4, side: 0.2, D: 0.3, seed: 6 }), on: tv, off: kitchen ? pose(-1.24 + Math.sin(0.5) * 0.4, 0.1, -1.739 + Math.cos(0.5) * 0.4, 0.55, 0, 0, 1, 0.16) : pose(-0.02, 0.1, -1.46, 0.1, 0, 0, 1, 0.16) };
    const y = kitchen ? 2.02 : 2.27; const w = kitchen ? (big ? 1.24 : 0.98) : big ? 1.52 : 1.24; const h = kitchen ? (big ? 1.06 : 0.94) : big ? 1.42 : 1.36;
    F.window = { shape: H({ w, h, seed: big ? 2 : small ? 7 : 5, on: small ? [0.03, 0.5, 0.97] : [0.02, 0.35, 0.69, 0.98] }), on: window(y), off: fallen(h) };
    F.wardrobe = { shape: R({ l: 1.15, r: 0.052, seed: 6, flat: 0.8 }), on: pose(-1.52, 1.0, 1.75, 0, 0, HALF - 0.03), off: pose(-1.3, 0.0, 1.55, 1.2, 0, 0) };
    F.tap = { shape: R({ l: 0.34, r: 0.085, seed: 9, wild: 0.5 }), on: pose(-2.1, 0.76, 1.6, HALF), off: pose(-1.62, 0, 1.5, 0.5) };
  } else if (id === 'pillow') {
    F.door = { same: true, on: pose(0, 0.0, Z - 0.17, 0), off: pose(0.12, 0, Z - 0.52, 0.35) }; F.tv = { same: true, on: kitchen ? pose(-1.216, 0.94, -1.69, 0.5, HALF - 0.12) : pose(-0.045, 0.93, -1.93, 0, HALF - 0.12), off: kitchen ? pose(-1.05, 0, -1.35, 0.8) : pose(0.06, 0, -1.5, 0.3) };
    F.wardrobe = { same: true, on: pose(-1.56, 1.02, 1.75, HALF, 0, HALF), off: pose(-1.25, 0, 1.62, 0.6) }; F.tap = { same: true, on: pose(-2.08, 0.83, 1.6, HALF, 0, 0.06), off: pose(-1.6, 0, 1.55, 1.1) };
    F.wall = { same: true, on: pose(wall[0] - 0.02, wall[1] - 0.2, wall[2] + 0.1, -HALF, HALF, 0.95), off: pose(bed[0], bed[1], wall[2] + 0.1, 0.4) };
  } else {
    if (id === 'drum') { F.tv = { same: true, on: kitchen ? pose(-1.21, 0.94, -1.68, 0.5, HALF - 0.06, 0, 1.12) : pose(-0.045, 0.93, -1.86, 0, HALF - 0.06, 0, 1.18), off: kitchen ? pose(-0.98, 0.05, -1.24, 0.6) : pose(0.1, 0.05, -1.42, 0.5) }; F.wall = { same: true, on: pose(wall[0] - 0.06, wall[1], wall[2], -HALF, HALF), off: pose(bed[0], bed[1] + 0.05, wall[2] + 0.06, 0.3, 0.1) }; }
    if (id === 'photo') F.wall = { same: true, on: pose(...wall, -HALF), off: pose(bed[0] + 0.1, bed[1] + 0.045, wall[2] + 0.04, -HALF + 0.25, HALF + 0.03) };
    if (id === 'letters') { F.wall = { same: true, on: pose(wall[0] - 0.02, wall[1] - 0.03, wall[2], -HALF, 0.1, 0.5, 0.95), off: pose(bed[0], bed[1], wall[2], 0.5) }; F.wardrobe = { same: true, on: pose(-1.52, 1.0, 1.75, HALF, 0, HALF, 1.05), off: pose(-1.3, 0, 1.6, 0.7) }; F.tap = { same: true, on: pose(-2.17, 0.95, 1.6, 0.2, 0.5, 0.1), off: pose(-1.65, 0, 1.62, 0.9) }; }
    if (id === 'rosary') { F.wardrobe = { same: true, on: pose(-1.515, 0.87, 1.75, HALF, HALF, 0, 1.35), off: pose(-1.38, 0.0, 1.7, 0.8, 0, 0, 1.35) }; F.tap = { same: true, on: pose(-2.32, 0.9, 1.77, HALF, HALF - 0.4, 0, 1.35), off: pose(-1.7, 0.0, 1.62, 0.4, 0, 0, 1.35) }; }
  }
  return F;
}
// In her hand: to the right, up, and back, from her eyes. Then how it's turned, and how big.
const HAND = { blanket: [0.13, -0.4, -0.82, 0.22, 0.42, 0.04, 0.92], coat: [0.14, -0.36, -0.78, 0.24, 0.42, 0.04, 0.95], apron: [0.18, -0.27, -0.7, 0.3, 0.5, 0.04, 1], pillow: [0.12, -0.38, -0.85, 0.2, 0.85, 0.03, 0.95], photo: [0.2, -0.24, -0.72, -0.25, -0.35, 0, 0.95], drum: [0.22, -0.29, -0.78, 0.4, 0.8, -0.12, 0.95], letters: [0.21, -0.23, -0.62, 0.5, 0.55, 0, 1.15] };

export function bundles(G, P, T) {
  const kitchen = T.plan.leaks.tap != null; const items = []; const all = {}; const add = (m, o) => { const it = m.vb ? { ...m, ...o } : G.mesh(m, o); items.push(it); return it; };
  const own = offered(G, kitchen ? 'kitchen' : 'dorm', Object.keys(T.things).filter((id) => ['photo', 'drum', 'letters', 'rosary'].includes(id)).map((id) => ({ id, label: '' })));
  for (const id of Object.keys(T.things)) {
    const kind = id.replace(/2$/, ''); let base; const c = CLOTH[id]; const O = own.find((q) => q.id === id);
    if (O) base = O.held; else { const m = mesh(); if (c) { const big = kind === 'blanket'; folded(m, P0, { n: big ? 3 : 2, w: big ? 0.54 : kind === 'apron' ? 0.32 : 0.46, d: big ? 0.4 : kind === 'apron' ? 0.25 : 0.36, h: big ? 0.062 : kind === 'apron' ? 0.022 : 0.055, sh: c[1] * 1.25, mat: c[0], seed: 7 }); } else pillow(m, 0, 0, 0, 0, kitchen ? { w: 0.44, d: 0.28 } : {}); base = G.mesh(m, {}); }
    const F = forms(kitchen, id); const shapes = {}; for (const [place, f] of Object.entries(F)) { if (!T.plan.leaks[place]?.fit[id]) continue; let it; if (f.same) it = add(base, { on: false, keep: true }); else { const m = mesh(); f.shape(m); it = add(m, { on: false, keep: true }); } shapes[place] = { it, ...f, k: 0 }; }
    all[id] = { id, home: P.loose?.[id] || null, held: add(base, { on: false, keep: true, cast: false }), floor: add(base, { on: false, keep: true }), shapes, hand: HAND[kind] || HAND.letters, up: 0, fall: 1, from: 1 };
  }
  // The curtains go from the ends of the rail to the middle. They're cut halfway between open and shut, and they only get wider and narrower.
  const drawn = P.loose?.curtain0 ? [-1, 1].map((s) => { const m = mesh(); curtain(m, [s * 0.46, 0], [s * 1.01, 0], 0.96, 2.285, { waves: 5.4, deep: 0.03, sh: 0.8, seed: s + 3, ring: [0.0235, -0.01 * s] }); const it = add(m, { keep: true }); P.loose[s < 0 ? 'curtain0' : 'curtain1'].on = false; return { s, it }; }) : [];
  let shut = -1; const B = {
    items, all, sway: true,
    curtains(k) { if (Math.abs(k - shut) < 1e-4) return; shut = k; for (const { s, it } of drawn) { const w = mix(0.29, 1.005, k) / 0.55; it.m = new Float32Array([w, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, s * 1.01 * (1 - w), 0, -2.57, 1]); } },
    dropped(id) { const q = all[id]; if (q) { q.fall = 0; q.from = 0.9; } },
    step(dt, eye, off, late = { x: 0, y: 0 }) {
      for (const q of Object.values(all)) {
        const t = T.things[q.id]; const where = t.at; if (q.home) q.home.on = where === 'home' || (where === 'wall' && !q.moved && !(T.by.wall?.open));
        // The photograph's where it's always been until it comes down for the first time.
        if (where !== 'home' && !(where === 'wall' && q.home?.on)) q.moved = true;
        for (const [place, f] of Object.entries(q.shapes)) {
          const L = T.by[place]; const here = where === place && !(q.home?.on); f.it.on = here; if (!here) { f.k = 1; continue; }
          f.out = clamp((f.out || 0) + (place === 'door' && T.aside ? 1 : -1) * dt * 2.4, 0, 1); const to = !L.open ? 0 : L.pushed > 0 ? clamp((L.r - L.b) / Math.max(0.05, L.peak - L.b), 0, 1) * 0.92 : 1; f.k += clamp(to - f.k, -dt * 3.2, dt * 2.1); const p = between(f.on, f.off, clamp(f.k, 0, 1)); f.it.m = put(f.out ? between(p, [-0.86, 0, 1.86, 1.42, 0, 0, 1, 1], f.out) : p);
        }
        const lying = where === 'floor'; q.floor.on = lying; if (lying) { q.fall = Math.min(1, q.fall + dt * 2.8); q.floor.m = put(pose(t.pos[0], (1 - q.fall ** 2) * q.from + (q.id === 'drum' ? 0.046 : 0), t.pos[2], (t.pos[0] * 7 + t.pos[2] * 5) % 3, q.id === 'photo' ? HALF : 0, 0, q.hand[6])); }
        const held = where === 'hand'; q.held.on = held && !!eye; if (!held) { q.up = 0; continue; } if (!eye) continue; q.up = Math.min(1, q.up + dt * 2.6);
        const [sy, cy, sp, cp] = [Math.sin(eye.yaw), Math.cos(eye.yaw), Math.sin(eye.pitch), Math.cos(eye.pitch)]; const z = [-sy * cp, -sp, cy * cp]; const r = [cy, 0, sy]; const u = [z[1] * r[2] - z[2] * r[1], z[2] * r[0] - z[0] * r[2], z[0] * r[1] - z[1] * r[0]]; const K = 0.3; const g = B.sway ? 1 : 0; const h = q.hand;
        q.held.m = mat4.mul(new Float32Array([...r, 0, ...u, 0, ...z, 0, eye.x, eye.y, eye.z, 1]), mat4.at((h[0] + g * (late.x - (off?.r || 0) * 0.9)) * K, (h[1] - (1 - ease(q.up)) * 0.45 + g * (late.y - (off?.u || 0) * 0.8)) * K, h[2] * K, h[3], h[4], h[5], h[6] * K));
      }
    },
  };
  B.curtains(0); return B;
}

// The hole in the wall over her bed, which goes all the way through: x, y, z is where it is, and ry the way that it faces.
export function hole(m, x, y, z, ry) { const P = at(x, y, z, ry); turned(m, 'black', P, [[0.0062, 0.046], [0.0063, 0.0004]], { axis: 'z', seg: 17, wob: 0.16, seed: 5 }); turned(m, 'plaster', P, [[0.004, 0.078], [0.0085, 0.056], [0.0064, 0.045]], { axis: 'z', seg: 17, wob: 0.14, seed: 5, sh: 1.7 }); }
