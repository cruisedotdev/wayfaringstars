// What the long ward's built out of (Agnes Khan's horror; docs/khan/HORROR17.md §5). ward.js puts it together.
//
// The ward's a ring, and she's on the inside of it. It's RR from the floor to the middle, and it's got N bays with four beds in each of them. A bay's built once, flat, around x 0 and
// z 0, then its light's worked out, and then it's bent (bend), so that one bay goes on into the next without an edge. x goes across, from -HALF to HALF, and z's along it, the same as everywhere.
//
//   KINDS                      a: most beds · shut: the blinds are down, and the curtains have been pulled all the way around · mine: the first bed on the left has been slept in, and the moon's on it · bed1: the one that she wakes up in · desk
//   floors()                   the picture of the floor, a piece for each call, until it says true
//   shell(G, kind)             the floor, both walls, the windows and the lamp. It's used from any distance
//   near(G, kind) far(G, kind) the beds and what goes with them, and the same with a tenth of the triangles
//   things(G)                  what's on the bedside tables      cartAt(G)   the trolley      deskAt(G)      chartAt(G)   the one that's on her own bed later on
//   put(theta, camz, x, y, z)  the matrix for something that's `theta` further around than she is
import { mat4 } from '../gl.js';
import { mesh, textures } from '../places.js';
import { at, cord } from '../models.js';
import { noise, skin } from '../shape.js';
import { make } from '../gear.js';
import { bake, blank, lampsOf } from '../stands.js';
import { tumbler, mug } from '../indoors.js';
import { nurseDesk } from '../lessons.js';
import { TAU, fr, mix, st, h2, nz, sheet, stuff } from './tank_kit.js';

export const N = 48; export const BAY = 4.6; export const AROUND = N * BAY; export const RR = AROUND / TAU; export const HALF = 4.6; export const HIGH = 4.2; export const ROW = 1.15; export const FOOT = 2.52;
const SILL = 1.3; const TOP = 3.4; const WIDE = 0.56; const LOW = 0.31; const SLANT = 0.05; // LOW: how fast the moonlight comes down, for each meter that it goes across
const LAMP = { y: 3.05 }; const DESK = { x: 0.34, y: 1.05, z: 0.03 };
const UP = { a: [1.86, 1.72], shut: [SILL + 0.01, SILL + 0.01], mine: [TOP, 1.86], bed1: [TOP, 1.86], desk: [1.8, 1.95] }; // how far the two blinds on the right have been pulled up. The first one's at z ROW

export const put = (th, camz, x = 0, y = 0, z = 0, ry = 0) => { const m = mat4.at(0, RR - RR * Math.cos(th), camz - RR * Math.sin(th), 0, th); return x || y || z || ry ? mat4.mul(m, mat4.at(x, y, z, ry)) : m; };

// ── the light ──
const box = (v, a, b, s) => st(a - s, a + s, v) * (1 - st(b - s, b + s, v)); const bar = (v, s) => 1 - 0.85 * Math.exp(-((v / (0.03 + s)) ** 2));
// How much of the moon gets to a point. It comes in at the right (x HALF), and the sun side of every bed is on the left.
function moon(kind, x, y, z) {
  const t = HALF - x; const h = y + t * LOW; const w = z + t * SLANT; const s = 0.015 + t * 0.007; let r = 0;
  for (const k of [0, 1]) { const c = k ? -ROW : ROW; const top = UP[kind][k]; if (h > top + 0.2 || Math.abs(w - c) > WIDE + 0.2) continue; r += box(w - c, -WIDE, WIDE, s) * box(h, SILL, top, s) * bar(w - c, s) * bar(h - 2.35, s); } return r;
}
const lamp = (x, y, z, n) => { let r = 0; for (const k of [-1, 0, 1]) { const d = [-x, LAMP.y - y, k * BAY - z]; const q = Math.hypot(...d); const c = n ? Math.max(0, (n[0] * d[0] + n[1] * d[1] + n[2] * d[2]) / q) : Math.max(0, d[1] / q); r += c / (1 + q * q * 0.42); } return r; };
const desk = (x, y, z, n) => { const d = [DESK.x - x, DESK.y + 0.05 - y, DESK.z - z]; const q = Math.hypot(...d) || 1; return Math.max(0, (n[0] * d[0] + n[1] * d[1] + n[2] * d[2]) / q) * 1.5 / (0.25 + q * q); };
function paint(m, kind, { amb = 0.3 } = {}) {
  for (const l of m.parts.values()) for (let i = 0; i < l.length; i += 9) {
    let [x, y, z, a, b, c] = l.slice(i, i + 6); const q = Math.hypot(a, b, c) || 1; a /= q; b /= q; c /= q; if (Math.abs(x) > 1 && a * (Math.abs(x) - 3.4) * Math.sign(x) < -2) { a = -a; b = -b; c = -c; }
    const cosm = Math.max(0, a * 0.95 + b * 0.31); const under = y < 0.36 && Math.abs(x) > 2.4 ? 0.35 + 0.5 * y / 0.36 : 1;
    l[i + 8] *= amb * (0.75 + 0.25 * b) * under + 1.05 * lamp(x, y, z, [a, b, c]) + 0.98 * moon(kind, x, y, z) * (0.3 + 0.9 * cosm) + (kind === 'desk' ? 0.35 * desk(x, y, z, [a, b, c]) : 0);
  } return m;
}
export function bend(m) {
  for (const l of m.parts.values()) for (let i = 0; i < l.length; i += 9) { const [y, z, b, c] = [l[i + 1], l[i + 2], l[i + 4], l[i + 5]]; const e = -z / RR; const [C, S] = [Math.cos(e), Math.sin(e)]; l[i + 1] = RR - (RR - y) * C; l[i + 2] = -(RR - y) * S; l[i + 4] = b * C - c * S; l[i + 5] = b * S + c * C; } return m;
}

// ── what it's made of ──
function lino(kind) {
  const bed = (x, z) => { let k = 1; for (const s of [-1, 1]) for (const c of [-ROW, ROW]) { const a = s * x; const d = box(a, FOOT + 0.02, HALF + 0.2, 0.09) * box(z - c, -0.46, 0.46, 0.09); k = Math.min(k, 1 - 0.8 * d); } return k; };
  // The mattress is in the way of some of the moon, and some of it goes through under the bed.
  const past = (x, z) => { const h = (-FOOT - x) * LOW; if (h < 0.3) return 1; for (const c of [-ROW, ROW]) if (Math.abs(z + (-FOOT - x) * SLANT - c) < 0.47) return 0; return 1; };
  const f = (u, v, px, py) => {
    const x = (u - 0.5) * HALF * 2; const z = (v - 0.5) * BAY; const j = Math.min(Math.abs(fr(x / 1.84 + 0.5) - 0.5) * 1.84, 9); const e = 0.86 + 0.24 * (nz(u * 3, v * 2) - 0.5) + 0.2 * (h2(px, py, 4) - 0.5) - (h2(px >> 1, py >> 1, 6) > 0.97 ? 0.16 : 0) - (Math.abs(j - 0.92) < 0.012 ? 0.3 : 0); const worn = 1 + 0.2 * st(1.7, 0.3, Math.abs(x)) * nz(u * 5, v * 0.7);
    const dk = kind === 'desk' ? (Math.abs(x) < 0.82 && Math.abs(z) < 0.42 ? 0.25 : 1) * (1 + 0) : 1; const l = (0.13 + 0.72 * lamp(x, 0, z)) * bed(x, z) * dk + 1.02 * moon(kind, x, 0, z) * past(x, z) * (kind === 'desk' ? dk : 1) + (kind === 'desk' ? 0.16 * dk / (0.7 + (Math.hypot(x - 0.3, z) - 0.5) ** 2 * 2) : 0); return e * worn * l;
  };
  // All of the floors are in one picture, since there'd be a line wherever one material stops and the next one starts.
  const n = 512; const [i, j] = TILE[kind]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) FLOOR[(j * n + y) * n * 2 + i * n + x] = Math.round(Math.max(0, Math.min(1, f((x + 0.5) / n, (y + 0.5) / n, x, y))) * 255);
}
const TILE = { a: [0, 0], shut: [1, 0], mine: [0, 1], bed1: [0, 1], desk: [1, 1] }; const FLOOR = new Uint8Array(1024 * 1024); let laid = false;
// One of the four for each call, and then it says that it's done.
const STEPS = ['a', 'shut', 'mine', 'desk']; export function floors() { if (laid) return true; lino(STEPS[0]); STEPS.shift(); if (STEPS.length) return false; Object.assign(textures('wd-floor'), { size: 1024, data: FLOOR, mode: 1, gain: 1, once: false, bump: 0, own: true }); mesh().scale['wd-floor'] = 1; laid = true; return true; }
export function materials(G) {
  if (mesh().scale['wd-wall']) return; blank(G);
  stuff('wd-wall', { m: 3, n: 128, mode: 1, f: (u, v, x, y) => 0.84 + 0.3 * (nz(u, v) - 0.5) + 0.07 * (h2(x, y, 2) - 0.5) }); stuff('wd-paint', { m: 2, n: 128, mode: 1, f: (u, v, x, y) => 0.5 + 0.18 * (nz(u, v * 0.4) - 0.5) + 0.06 * (h2(x, y, 7) - 0.5) });
  stuff('wd-linen', { m: 0.5, n: 64, mode: 1, f: (u, v, x, y) => 0.92 + 0.1 * (nz(u, v) - 0.5) + 0.05 * (h2(x, y, 3) - 0.5) }); stuff('wd-wool', { m: 0.4, n: 64, mode: 1, f: (u, v, x, y) => 0.8 + 0.2 * (nz(u * 2, v * 2) - 0.5) + 0.12 * (h2(x, y, 9) - 0.5) - ((y >> 2) % 4 === 0 ? 0.05 : 0) });
  stuff('wd-iron', { m: 1, n: 32, mode: 1, f: () => 0.95 }); stuff('wd-wood', { m: 0.8, n: 64, mode: 1, f: (u, v) => 0.6 + 0.25 * (nz(u * 0.5, v * 5) - 0.5) }); stuff('wd-dark', { m: 1, n: 32, mode: 1, f: () => 0.12 });
  stuff('wd-sky', { m: 1, n: 64, mode: 1, f: (u, v) => 0.72 + 0.35 * v + 0.2 * (nz(u * 0.7, v * 0.7) - 0.5) }); stuff('wd-blind', { m: 1, n: 64, mode: 1, f: (u, v, x, y) => (y % 4 === 3 ? 0.3 : 0.62 + 0.09 * (y % 4)) }); stuff('wd-glow', { m: 1, n: 32, mode: 1, f: () => 1 });
  // A sheet of paper with somebody's writing on it, as bars.
  stuff('wd-chart', { m: 1, n: 128, mode: 1, f: (u, v) => { if (u < 0.05 || u > 0.95 || v < 0.03 || v > 0.97) return 0.75; const q = 1 - v; if (q < 0.1) return 0.95; if (q > 0.12 && q < 0.19) return u > 0.1 && u < 0.62 ? 0.08 : 0.95; const r = Math.floor((q - 0.24) / 0.075); const b = fr((q - 0.24) / 0.075); if (r < 0 || r > 8 || b < 0.3 || b > 0.72) return 0.95; const l = 0.5 + 0.4 * h2(r, 3, 5); return u > 0.1 && u < l && h2(Math.floor(u * 17), r, 8) > 0.2 ? 0.3 : 0.95; } });
}

// ── the floor, the walls, the windows, the lamp ──
export function shell(G, kind) {
  const m = mesh(); const [ti, tj] = TILE[kind]; const inside = (v) => 0.001 + 0.498 * v; const f = 'wd-floor'; const H = HALF; const B = BAY / 2;
  const nx = 6; const nz2 = 3; for (let i = 0; i < nx; i++) for (let j = 0; j < nz2; j++) { const [x0, x1] = [mix(-H, H, i / nx), mix(-H, H, (i + 1) / nx)]; const [z0, z1] = [mix(-B, B, j / nz2), mix(-B, B, (j + 1) / nz2)]; const T = (x, z) => [ti / 2 + inside(x / H / 2 + 0.5), tj / 2 + inside(z / BAY + 0.5)]; m.tri(f, [x0, 0, z0], [x1, 0, z1], [x1, 0, z0], T(x0, z0), T(x1, z1), T(x1, z0), 1, [0, 2, 0]); m.tri(f, [x0, 0, z0], [x0, 0, z1], [x1, 0, z1], T(x0, z0), T(x0, z1), T(x1, z1), 1, [0, 2, 0]); }
  for (const s of [-1, 1]) {
    const X = s * H; const holes = [ROW, -ROW].map((c) => [c - WIDE, c + WIDE, SILL, TOP]); const n = [-s, 0, 0];
    const lit = (z, y) => { const near = Math.min(Math.abs(z - ROW), Math.abs(z + ROW)); return (0.1 + 0.9 * lamp(X, y, z, n)) * (0.55 + 0.45 * st(0, 0.5, y)) * (1 - 0.3 * st(3.2, HIGH, y)) + (s < 0 ? 0.9 * moon(kind, X + 0.02, y, z) : 0) + (s > 0 ? 0.05 : 0.02) * st(0.9, 0.5, near) * box(y, SILL - 0.1, TOP, 0.2); };
    sheet(m, 'wd-paint', (z, y) => [X, y, z], [-B, B], [0.1, 1.16], n, { step: 0.55, sh: lit }); sheet(m, 'wd-wall', (z, y) => [X, y, z], [-B, B], [1.2, HIGH], n, { step: 0.62, sh: lit, holes }); m.quad('wd-dark', [X, 1.16, B], [X, 1.16, -B], [X, 1.2, -B], [X, 1.2, B], { sh: 0.9 }); m.quad('wd-dark', [X - s * 0.02, 0, B], [X - s * 0.02, 0, -B], [X - s * 0.02, 0.1, -B], [X - s * 0.02, 0.1, B], { sh: 0.7 });
    // The top of the wall, for when it's seen from the other side of the ring.
    for (const [x0, x1, y0, y1, k] of [[X, X - s * 0.1, HIGH, HIGH, 0.12], [X - s * 0.1, X - s * 0.1, HIGH, HIGH + 0.14, 0.34], [X - s * 0.1, X + s * 0.3, HIGH + 0.14, HIGH + 0.14, 0.2]]) for (let j = 0; j < 3; j++) { const [z0, z1] = [mix(B, -B, j / 3), mix(B, -B, (j + 1) / 3)]; m.quad('wd-wall', [x0, y0, z0], [x0, y0, z1], [x1, y1, z1], [x1, y1, z0], { sh: k }); }
    [ROW, -ROW].forEach((c, k) => {
      const D = X + s * 0.16; const [z0, z1] = [c + WIDE, c - WIDE]; const up = kind === 'shut' ? SILL + 0.01 : s > 0 ? UP[kind][k] : [1.7, 2.2][k]; const bright = s > 0 ? 1.05 : 0.42;
      m.quad('wd-sky', [D, SILL, z0], [D, SILL, z1], [D, up, z1], [D, up, z0], { uv: [0, 0, 1, (up - SILL) / 2.1], sh: bright }); if (up < TOP) { m.quad('wd-blind', [D - s * 0.05, up, z0], [D - s * 0.05, up, z1], [D - s * 0.05, TOP, z1], [D - s * 0.05, TOP, z0], { uv: [0, 0, 1, (TOP - up) / 1.3], sh: s > 0 ? 0.62 : 0.4 }); m.box('wd-iron', D - s * 0.05, up, c, 0.03, 0.03, WIDE * 2 - 0.02, { sh: 0.35 }); }
      for (const [y0, y1, a, b, k2] of [[SILL, SILL, z0, z1, 0.8 * bright + 0.1], [TOP, TOP, z0, z1, 0.14]]) m.quad('wd-wall', [X, y0, a], [X, y0, b], [D, y1, b], [D, y1, a], { sh: k2 }); for (const z of [z0, z1]) m.quad('wd-wall', [X, SILL, z], [D, SILL, z], [D, TOP, z], [X, TOP, z], { sh: [0.2, bright * 0.5, bright * 0.5, 0.15] });
      m.box('wd-iron', D - s * 0.02, (SILL + up) / 2, c, 0.03, up - SILL, 0.045, { sh: 0.16, foot: 1 }); if (up > 2.4) m.box('wd-iron', D - s * 0.02, 2.35, c, 0.03, 0.045, WIDE * 2, { sh: 0.16, foot: 1 }); m.box('wd-iron', X - s * 0.04, SILL - 0.02, c, 0.14, 0.04, WIDE * 2 + 0.16, { sh: 0.5 * bright + 0.2, foot: 1 });
    });
  }
  // One lamp in the middle, on a wire that goes from wall to wall. They've been turned down for the night.
  const wy = HIGH - 0.12; m.box('wd-iron', 0, wy, 0, H * 2, 0.018, 0.018, { sh: 0.2, foot: 1 }); m.box('wd-iron', 0, (wy + LAMP.y + 0.2) / 2, 0, 0.014, wy - LAMP.y - 0.2, 0.014, { sh: 0.25, foot: 1 }); const ring = (y, r, n = 10) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU) * r, LAMP.y + y, Math.sin(i / n * TAU) * r]);
  m.loft('wd-iron', [ring(0.24, 0.03), ring(0.17, 0.07), ring(0.1, 0.2), ring(0.06, 0.24)], { sh: 0.42 }); m.loft('wd-iron', [ring(0.06, 0.235), ring(0.11, 0.1)], { sh: 0.8 }); m.loft('wd-glow', [ring(0.12, 0.06), ring(0.06, 0.105), ring(0, 0.11), ring(-0.06, 0.08), ring(-0.09, 0.02)], { sh: 1.1, ends: '1' });
  return G.mesh(bend(m));
}

// ── the beds ──
const LEFT = (z) => at(-3.52, 0, z, Math.PI / 2); const RIGHT = (z) => at(3.52, 0, z, -Math.PI / 2);
const gate = (P, H, c) => { const w = 0.46; return [[-w, 0, c], [-w, H - 0.09, c], [-w + 0.028, H - 0.025, c], [-w + 0.1, H, c], [w - 0.1, H, c], [w - 0.028, H - 0.025, c], [w, H - 0.09, c], [w, 0, c]].map((p) => P(...p)); };
const ACROSS = [[-0.468, 0.25], [-0.476, 0.4], [-0.472, 0.53], [-0.44, 0.592], [-0.28, 0.606], [-0.09, 0.61], [0.09, 0.61], [0.28, 0.606], [0.44, 0.592], [0.472, 0.53], [0.476, 0.4], [0.468, 0.25]];
function bedAt(m, P, seed, { slept = false, chart = true } = {}) {
  const line = (pts, r, n, sh = 1) => cord(m, 'wd-iron', pts, r, { sh, n }); line(gate(P, 1.0, -0.975), 0.017, 5); line(gate(P, 0.76, 0.975), 0.017, 5); for (const a of [-0.27, -0.09, 0.09, 0.27]) { line([P(a, 0.4, -0.975), P(a, 1.0, -0.975)], 0.008, 3, 0.9); line([P(a, 0.4, 0.975), P(a, 0.76, 0.975)], 0.008, 3, 0.9); } for (const c of [-0.975, 0.975]) line([P(-0.46, 0.4, c), P(0.46, 0.4, c)], 0.01, 4, 0.9);
  for (const s of [-1, 1]) { const [a, b] = [s * 0.455, s * 0.425]; m.quad('wd-iron', P(a, 0.31, -0.97), P(a, 0.31, 0.97), P(a, 0.36, 0.97), P(a, 0.36, -0.97), { sh: 0.8 }); m.quad('wd-dark', P(b, 0.31, -0.97), P(b, 0.31, 0.97), P(a, 0.31, 0.97), P(a, 0.31, -0.97), { sh: 0.5 }); }
  // The mattress with a sheet over it, as far as it shows.
  const mat = [[-0.44, 0.36], [-0.452, 0.4], [-0.452, 0.54], [-0.42, 0.585], [0, 0.592], [0.42, 0.585], [0.452, 0.54], [0.452, 0.4], [0.44, 0.36]]; const cs = [-0.955, -0.94, -0.5, -0.1, 0.35]; const last = slept ? 5 : 3; skin(m, 'wd-linen', P, (u, v) => { const [a, b] = mat[Math.round(u * 8)]; const j = Math.round(v * (last - 1)); const c = cs[j]; return [a * (j ? 1 : 0.95), b * (j ? 1 : 0.9) + (slept ? 0.014 * (noise(a * 9 + 3, c * 7, seed) - 0.5) : 0), c]; }, 8, last - 1, { sh: 0.94 }); m.quad('wd-linen', P(-0.43, 0.36, -0.955), P(0.43, 0.36, -0.955), P(0.4, 0.52, -0.955), P(-0.4, 0.52, -0.955), { sh: 0.6 });
  const lie = slept ? 0.06 : 0; const pil = (u, v) => { const t = u * TAU; const e = (v - 0.5) * Math.PI; const p = (x, k) => Math.sign(x) * Math.abs(x) ** k; const q = p(Math.cos(e), 0.6); const a = p(Math.cos(t), 0.55) * q * 0.31; const c = p(Math.sin(t), 0.55) * q * 0.19; const d = slept ? 0.045 * Math.exp(-((a / 0.13) ** 2) - ((c - 0.02) / 0.1) ** 2) : 0; return [a + lie, 0.655 + Math.sin(e) * 0.062 * (1 - 0.35 * (Math.abs(a) / 0.31) ** 3) - (e > 0 ? d : 0) + 0.008 * (noise(a * 12, c * 12, seed) - 0.5), -0.73 + c + lie * a]; }; skin(m, 'wd-linen', P, pil, 12, 7, { round: true, sh: (u, v) => 0.75 + 0.35 * v });
  // The blanket. On a bed that somebody's been in, the corner's been thrown back.
  const R = slept ? [-0.34, -0.22, -0.08, 0.06, 0.2, 0.36, 0.54, 0.7, 0.84, 0.92, 0.945, 0.95] : [-0.36, -0.2, 0, 0.2, 0.4, 0.6, 0.78, 0.9, 0.94, 0.95]; const nr = R.length - 1;
  const cloth = (u, v, up = 0) => { const i = Math.round(u * 11); let [a, b] = ACROSS[i]; const j = Math.round(v * nr); const c = R[j]; const k = b < 0.55 ? 1 : 0; const w = noise(a * 5 + 2, c * 6, seed) - 0.5; b += 0.016 * w * (1 - k) + up; if (k) a += Math.sign(a) * 0.012 * Math.sin(c * 21 + i + seed) * (0.6 - b) * 3; if (c > 0.9) b -= (c - 0.9) * (k ? 0.4 : 2.2);
    if (slept) { const th = 0.3 - 0.95 * st(-0.36, 0.42, c); if (a < th) { const o = Math.min(1, (th - a) / 0.3); const lay = Math.min(0.3, th - a); a = th + lay * 0.72; b = Math.max(0.612, b) + 0.026 + 0.05 * Math.sin(o * Math.PI) + 0.02 * w; } else if (a - th < 0.16 && th > -0.5) b = Math.max(b, 0.6) + 0.045 * (1 - (a - th) / 0.16); a = Math.min(a, 0.49); } return [a, b, c]; };
  skin(m, 'wd-wool', P, (u, v) => cloth(u, v), 11, nr, { sh: (u) => (u < 0.2 || u > 0.8 ? 0.8 : 1) }); if (!slept) skin(m, 'wd-linen', P, (u, v) => { const p = cloth(u, 0, 0.016); p[2] = mix(-0.47, -0.3, v); if (v > 0.9) p[1] -= 0.012; return p; }, 11, 2, { sh: 1 });
  if (chart) board(m, P);
}
function board(m, P) { const c = 1.0; const [y0, y1, w] = [0.42, 0.74, 0.115]; m.quad('wd-wood', P(-w - 0.01, y0 - 0.01, c), P(w + 0.01, y0 - 0.01, c), P(w + 0.01, y1 + 0.015, c), P(-w - 0.01, y1 + 0.015, c), { sh: 0.6 }); m.quad('wd-chart', P(-w, y0, c + 0.006), P(w, y0, c + 0.006), P(w, y1 - 0.02, c + 0.006), P(-w, y1 - 0.02, c + 0.006), { uv: [0, 0, 1, 1], sh: 1 }); m.quad('wd-iron', P(-0.045, y1 - 0.03, c + 0.012), P(0.045, y1 - 0.03, c + 0.012), P(0.045, y1 + 0.02, c + 0.012), P(-0.045, y1 + 0.02, c + 0.012), { sh: 0.5 }); }
const farBed = (m, P, chart = true) => {
  const b = (mat, a0, a1, b0, b1, c0, c1, sh, end = true) => { const q = (...p) => m.quad(mat, ...p.map((v) => P(...v)), { sh }); q([a0, b1, c0], [a0, b1, c1], [a1, b1, c1], [a1, b1, c0]); q([a0, b0, c0], [a0, b0, c1], [a0, b1, c1], [a0, b1, c0]); q([a1, b0, c0], [a1, b0, c1], [a1, b1, c1], [a1, b1, c0]); if (end) q([a0, b0, c1], [a1, b0, c1], [a1, b1, c1], [a0, b1, c1]); };
  b('wd-wool', -0.47, 0.47, 0.25, 0.607, -0.32, 0.95, 0.95); b('wd-linen', -0.45, 0.45, 0.36, 0.612, -0.955, -0.32, 0.95, false); b('wd-linen', -0.29, 0.29, 0.61, 0.7, -0.9, -0.56, 1); const g = (H, c) => { const q = (a0, b0, a1, b1) => m.quad('wd-iron', P(a0, b0, c), P(a1, b0, c), P(a1, b1, c), P(a0, b1, c), { sh: 0.9 }); q(-0.477, 0, -0.443, H - 0.03); q(0.443, 0, 0.477, H - 0.03); q(-0.45, H - 0.035, 0.45, H); }; g(1, -0.975); g(0.76, 0.975); if (chart) m.quad('wd-chart', P(-0.115, 0.42, 1), P(0.115, 0.42, 1), P(0.115, 0.72, 1), P(-0.115, 0.72, 1), { uv: [0, 0, 1, 1] });
};
// Between two beds there's a rail with a curtain, and it's been tied back against the wall.
function rail(m, s, z, seed, n = 14) {
  const X = s * 4.3; const ring = (y, r, q) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; const w = r * (1 + q * (i % 2 ? 0.3 : -0.3) + 0.14 * (h2(i, seed, 3) - 0.5)); return [X + Math.cos(t) * w * 1.25, y, z + Math.sin(t) * w * 0.75]; });
  m.loft('wd-linen', n > 8 ? [ring(0.32, 0.17, 1), ring(0.34, 0.172, 1), ring(0.9, 0.13, 0.9), ring(1.12, 0.072, 0.35), ring(1.17, 0.072, 0.35), ring(1.4, 0.12, 0.8), ring(2.17, 0.16, 1)] : [ring(0.33, 0.17, 0), ring(1.14, 0.075, 0), ring(2.17, 0.16, 0)], { sh: 0.72 }); m.box('wd-iron', s * 3.56, 2.2, z, 2.08, 0.022, 0.022, { sh: 0.75, foot: 1 }); if (n > 8) cord(m, 'wd-iron', [[s * 2.6, 2.2, z], [s * 4.59, 2.95, z]], 0.006, { n: 3, sh: 0.7 });
}
// Pulled shut along the feet of the beds, for as long as a bay. The folds have to meet the next bay's, so there's a whole number of them.
export const SHUT = 2.34; function closed(m, s, n, rows) {
  const X = s * SHUT; const put2 = (u, v) => { const z = (0.5 - u) * BAY; const w = 0.055 * (0.55 + 0.45 * v) * Math.cos(u * n / 2 * TAU) + 0.03 * Math.sin(u * TAU * 3 + 1.2) * v * (rows > 2 ? 1 : 0); return [X + w, mix(2.2, 0.26, v), z]; };
  skin(m, 'wd-linen', at(0, 0, 0, 0), put2, n * (rows > 2 ? 2 : 1), rows, { sh: (u, v) => (0.62 + 0.26 * Math.cos(u * n / 2 * TAU) * -s) * (0.8 + 0.2 * v) }); m.box('wd-iron', X, 2.215, 0, 0.022, 0.022, BAY, { sh: 0.7, foot: 1 });
}
const stand = (m, s, z, big) => { m.box('wd-wood', s * 4.36, 0.32, z, 0.38, 0.5, 0.36, { sh: 0.85, foot: 1 }); m.box('wd-wood', s * 4.36, 0.58, z, 0.42, 0.025, 0.4, { sh: 1.15, foot: 1 }); if (big) { m.box('wd-dark', s * 4.169, 0.44, z, 0.004, 0.012, 0.3, { sh: 1 }); m.box('wd-iron', s * 4.16, 0.5, z, 0.02, 0.02, 0.07, { sh: 0.8 }); } };
export const TABLE = { x: 4.36, y: 0.593, dz: 0.76 }; // it's on the side of each bed that has the smaller z
const beds = (f) => { for (const s of [-1, 1]) for (const z of [ROW, -ROW]) f(s, z, s < 0 ? LEFT(z) : RIGHT(z)); };
export function near(G, kind) {
  const m = make(); if (kind === 'shut') { for (const s of [-1, 1]) closed(m, s, 32, 4); return G.mesh(bend(paint(m, kind))); } beds((s, z, P) => { const first = s < 0 && z > 0; bedAt(m, P, 3 + s * 2 + (z > 0 ? 1 : 0) + 0, { slept: first && (kind === 'mine' || kind === 'bed1'), chart: !(first && kind === 'bed1') }); stand(m, s, z - TABLE.dz, true); rail(m, s, z - ROW, s + (z > 0 ? 5 : 9)); }); return G.mesh(bend(paint(m, kind)));
}
export function far(G, kind) { const m = mesh(); if (kind === 'shut') { for (const s of [-1, 1]) closed(m, s, 32, 1); return G.mesh(bend(paint(m, kind))); } beds((s, z, P) => { farBed(m, P, !(kind === 'bed1' && s < 0 && z > 0)); stand(m, s, z - TABLE.dz); rail(m, s, z - ROW, 1, 6); }); return G.mesh(bend(paint(m, kind))); }
export function chartAt(G) { const m = make(); board(m, LEFT(ROW)); return G.mesh(bend(paint(m, 'bed1'))); }

// ── the smaller things ──
export function things(G) {
  const L = lampsOf(0.32); L.push({ x: -1.6, y: 2.2, z: 0.2, i: 1.6, k: 0.1 }); const I = at(0, 0, 0, 0); const list = [];
  const one = (f) => { const m = make(); f(m); list.push(G.mesh(bake(m, L))); }; const lathe = (m, mat, prof, sh, x = 0, z = 0, n = 12) => m.loft(mat, prof.map(([y, r]) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, y, z + Math.sin(i / n * TAU) * r])), { sh, ends: '1' });
  one((m) => tumbler(m, I)); one((m) => mug(m, I));
  one((m) => { lathe(m, 'white', [[0, 0.02], [0.012, 0.034], [0.035, 0.041], [0.06, 0.034], [0.085, 0.021], [0.1, 0.014], [0.106, 0.004]], 0.8); m.tube('dark', 0.002, 0.118, 0, 0.003, 0.03, { seg: 4, rx: 0.3 }); }); // a pear
  one((m) => { m.box('wood', 0, 0.014, 0, 0.13, 0.026, 0.19, { ry: 0.3, sh: 0.9 }); m.box('white', 0.004, 0.033, 0, 0.11, 0.012, 0.16, { ry: 0.1, sh: 1 }); }); // two books
  one((m) => { lathe(m, 'chrome', [[0, 0.03], [0.004, 0.034], [0.09, 0.03], [0.14, 0.02], [0.15, 0.022]], 1.1); for (let i = 0; i < 3; i++) { const t = i * 2.1; const [x, z] = [Math.cos(t) * 0.05, Math.sin(t) * 0.05]; cord(m, 'dark', [[0, 0.12, 0], [x * 0.5, 0.24, z * 0.5], [x, 0.32, z]], 0.003, { n: 4, sh: 2 }); m.pad('white', x, 0.34, z, 0.05, 0.035, 0.05, { r: 0.015, sh: 1 }); } }); // flowers
  one((m) => { for (const x of [-0.035, 0.035]) lathe(m, 'chrome', [[0.02, 0.026], [0.026, 0.026]], 1.4, x); m.box('chrome', 0, 0.023, 0, 0.02, 0.004, 0.004, { sh: 1.4 }); for (const x of [-0.06, 0.06]) m.box('chrome', x, 0.018, -0.05, 0.004, 0.004, 0.1, { sh: 1.2 }); }); // somebody's glasses
  return list;
}
export function cartAt(G) {
  const m = make(); const O = at(0, 0, 0); const tube = (p, r = 0.012) => cord(m, 'chrome', p, r, { n: 6, sh: 1.5 }); for (const s of [-1, 1]) for (const e of [-1, 1]) { tube([[s * 0.24, 0.1, e * 0.42], [s * 0.24, 0.92, e * 0.42]]); m.tube('rubber', s * 0.24, 0.05, e * 0.42, 0.05, 0.028, { axis: 'x', seg: 10, sh: 2 }); m.box('iron', s * 0.24, 0.09, e * 0.42, 0.045, 0.05, 0.03, { sh: 1.4 }); }
  for (const s of [-1, 1]) tube([[s * 0.24, 0.92, -0.42], [s * 0.24, 0.92, 0.42]]); for (const e of [-1, 1]) tube([[-0.24, 0.92, e * 0.42], [0.24, 0.92, e * 0.42]]); for (const y of [0.3, 0.8]) { m.box('enamel', 0, y, 0, 0.5, 0.016, 0.86, { sh: 1.2 }); for (const s of [-1, 1]) m.box('enamel', s * 0.25, y + 0.025, 0, 0.01, 0.05, 0.86, { sh: 1.1 }); for (const e of [-1, 1]) m.box('enamel', 0, y + 0.025, e * 0.43, 0.5, 0.05, 0.01, { sh: 1.1 }); }
  for (let i = 0; i < 5; i++) mug(m, at(-0.12 + (i % 2) * 0.22, 0.81, -0.3 + i * 0.14, i)); m.pad('linen', 0, 0.37, -0.1, 0.4, 0.12, 0.5, { r: 0.04, sh: 1 }); m.pad('linen', 0.01, 0.47, -0.1, 0.38, 0.09, 0.48, { r: 0.04, sh: 1.05 }); const L = lampsOf(0.3); L.push({ x: 0.6, y: 3, z: 0.3, i: 2.6, k: 0.12 }); return G.mesh(bake(m, L));
}
export function deskAt(G) { const m = make(); nurseDesk(m, at(0, 0, 0, 0)); const L = lampsOf(0.22); L.push({ x: DESK.x, y: DESK.y, z: DESK.z, i: 1.5, k: 1.2 }, { x: 0, y: 3, z: 0, i: 0.9, k: 0.2 }); return G.mesh(bake(m, L)); }
export { textures };
