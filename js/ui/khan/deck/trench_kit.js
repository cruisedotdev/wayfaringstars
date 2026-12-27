// How a trench is dug and what holds it up (Agnes Khan's horror; docs/khan/HORROR18.md §4, docs/khan/research/trench.md).
//
//   ready(G)                 what it's made out of. Before anything's dug
//   dig(path, o) → D         path: [[x, z], …] along the middle of it, from where she comes in. D.wall, D.floor and D.top put the earth there, and what holds it back
//     D.on(side, s, o)       a place on a wall: a goes along it, b up it and c out into the trench. side: -1 is the left one, 1 the right one. s: how many meters along the middle
//     D.walls                what she can't walk through. D.end: the port at the far end
//   shine(m, L, D)           paints the light on: the sky's from above, so it's darker the further down you are, and a lamp doesn't shine around a corner
//   bags iron rails brush wattle planks   what's in front of the earth       duck       the boards that she walks on
//
// Everything's in meters. A trench is H deep, HW wide from the middle to a wall at the bottom, and LEAN wider for each meter up.
import { textures, mesh } from '../places.js';
import { make, look6, another, kVal } from '../stands.js';
import { kit, piece } from '../curb.js';
import { at } from '../models.js';
import { skin, cushion, tubeOf, noise, dice } from '../shape.js';
import { level } from '../light.js';
import { ease } from '../view.js';
import { stuff, nz, h2, st, fr, mix, dicer } from './tank_kit.js';

export { at, kit, piece, make, mix, dicer, noise, dice, st, fr, tubeOf, cushion, mesh };
export const H = 2.15; export const HW = 0.66; export const LEAN = 0.17; const PI = Math.PI;
export const wideAt = (y) => HW + LEAN * y; export const PORT = { w: 2 * (HW + LEAN * H) + 0.06, h: 7 };
export const fine = () => level(); // 2 on high, 1, 0

// ───────────────────────── what it's made of ─────────────────────────
const once = (name, w, h, draw, o = {}) => { const T = textures(name); if (T.own) return name; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g, w, h); delete T.data; Object.assign(T, { canvas: c, once: true, mode: 0, gain: 1, bump: 0, own: true, ...o }); return name; };
export function ready() {
  // Clay that's been cut with a spade: flat cuts on a slant that shine a little, stones, and a few roots.
  stuff('tr-clay', { m: 1.7, n: 512, skin: [0.028, 0.1, 0.5], f(u, v, x, y) { const cu = u * 7 + 0.7 * (nz(u, v) - 0.5) + v * 1; const cv = v * 6 + 0.5 * (nz(u + 0.3, v) - 0.5); const [i, j] = [Math.floor(cu), Math.floor(cv)]; const [a, b] = [fr(cu), fr(cv)]; const cut = h2(((i % 7) + 7) % 7, ((j % 6) + 6) % 6, 5); let q = 0.26 + 0.12 * cut + 0.13 * (a - 0.5) * (cut > 0.5 ? 1 : -1) - 0.13 * (1 - st(0, 0.09, b)) + (nz(u * 2, v * 2) - 0.5) * 0.24 + (nz(u * 9, v * 9) - 0.5) * 0.14 + (h2(x, y, 7) - 0.5) * 0.05; const s = nz(u * 5 + 0.2, v * 5 + 0.6); if (s > 0.76) q += (s - 0.7) * 2.1; const r = Math.abs(nz(u * 1.0 + 0.11, v * 3 + 0.4) - 0.5); if (r < 0.012) q -= 0.1; return q; } });
  // What's on the floor: wet, trodden, and with ruts in it.
  stuff('tr-mud', { m: 1.9, n: 512, skin: [0.02, 0.5, 0.26], f: (u, v, x, y) => { const k = nz(u * 3, v * 3); const p = 1 - Math.abs(nz(u * 5 + 0.3, v * 2) * 2 - 1); return 0.2 + (k - 0.5) * 0.22 + (nz(u * 11, v * 11) - 0.5) * 0.13 - 0.09 * st(0.8, 0.97, p) + (h2(x, y, 17) - 0.5) * 0.03; } });
  // Sandbags: a coarse weave that's gone dark in places.
  stuff('tr-bag', { m: 0.34, n: 256, skin: [0.004, 0, 1], f: (u, v, x, y) => { const a = Math.sin(u * PI * 2 * 30); const b = Math.sin(v * PI * 2 * 30); return 0.5 + 0.13 * (a * b > 0 ? Math.max(a, b) : Math.min(a, b)) + (nz(u * 1, v * 1) - 0.5) * 0.24 + (nz(u * 6, v * 1) - 0.5) * 0.1 + (h2(x, y, 27) - 0.5) * 0.1; } });
  // Hazel rods in and out of the stakes.
  stuff('tr-wattle', { m: 0.72, n: 256, skin: [0.02, 0.05, 0.7], f(u, v, x, y) { const r = v * 16 + 0.35 * Math.sin(u * PI * 2 + Math.floor(v * 16) * 2.4); const j = Math.floor(r); const f = fr(r); const over = Math.cos(u * PI * 4 + (j % 2) * PI); const body = Math.sin(f * PI) ** 0.7; const q = (0.16 + 0.42 * body) * (0.72 + 0.28 * over) * (0.75 + 0.5 * h2(j, 3, 37)); return f < 0.1 ? 0.04 : q + (nz(u * 7, v * 1) - 0.5) * 0.12 + (h2(x, y, 38) - 0.5) * 0.05; } });
  // Birch, tied up tight, the way a fence for a race is.
  stuff('tr-brush', { m: 0.6, n: 256, skin: [0.02, 0, 1], f(u, v, x, y) { const a = u * 34 + 2.2 * (nz(u, v * 1) - 0.5) + v * 1; const j = Math.floor(a); const f = fr(a); return f < 0.2 ? 0.05 : (0.14 + 0.3 * h2(((j % 34) + 34) % 34, Math.floor(v * 3), 47)) * (0.6 + 0.6 * Math.sin(f * PI)) + (h2(x, y, 48) - 0.5) * 0.08; } });
  // Water that's standing: it's dark and there's a little bit of sky in it.
  stuff('tr-wet', { m: 1.4, n: 128, skin: [0.0012, 1.4, 0.12], f: (u, v) => 0.1 + 0.1 * st(0.45, 0.75, nz(u * 2, v * 2)) });
  // Blades of grass, with nothing between them.
  once('tr-grass', 128, 64, (g, w, h) => { const r = dicer(41); for (let i = 0; i < 70; i++) { const x = r() * w; const l = h * (0.35 + 0.62 * r()); const b = (r() - 0.5) * 22; const c = 60 + r() * 130 | 0; g.strokeStyle = `rgb(${c},${c},${c})`; g.lineWidth = 1.6 + r() * 1.6; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + b * 0.2, h - l * 0.6, x + b, h - l); g.stroke(); } }, { skin: [0, 0, 1] });
}

// ───────────────────────── the light ─────────────────────────
const lit = (name) => { const t = textures(`${name}~`); if (!t.lit) Object.assign(t, textures(name), { mode: 1, gain: 1, bump: 0, lit: true }); return `${name}~`; };
// L: lamps { x, y, z, i, k }, and L.amb: how light the sky is. D says what's in the way (D.clear), and how much sky there is (D.sky).
export function shine(m, L, D) {
  const two = new Map(); for (const [l, a, b] of m.two || []) { if (!two.has(l)) two.set(l, []); two.get(l).push([a, b]); } const id = another(); const amb = L.amb ?? 0.05; const floor = D.y0 || 0;
  for (const [mat, l] of [...m.parts]) {
    if (textures(mat).mode) continue; const t = two.get(l) || []; let k = 0;
    for (let i = 0; i < l.length; i += 9) {
      while (k < t.length && i >= t[k][1]) k += 1; const both = k < t.length && i >= t[k][0]; const n = look6(l, i, both ? id + 1 : id); if (n < 0) { l[i + 8] *= kVal[~n]; continue; }
      const [x, y, z] = [l[i], l[i + 1], l[i + 2]]; let [a, b, c] = [l[i + 3], l[i + 4], l[i + 5]]; const q = 1 / (Math.sqrt(a * a + b * b + c * c) || 1); a *= q; b *= q; c *= q;
      let s = amb * D.sky(x, y - floor, z) * (both ? 0.8 : 0.62 + 0.38 * b);
      for (const p of L) { const dx = p.x - x; const dy = p.y - y; const dz = p.z - z; const r2 = dx * dx + dy * dy + dz * dz; if (r2 > 90) continue; let d = (a * dx + b * dy + c * dz) / Math.sqrt(r2 + 1e-6); if (both) d = Math.abs(d); const v = p.i * (Math.max(0, d) * 0.88 + 0.12) / (1 + p.k * r2); if (v > 0.004) s += v * D.clear(p, x + a * 0.05, z + c * 0.05); }
      kVal[n] = s; l[i + 8] *= s;
    }
    m.parts.delete(mat); m.parts.set(lit(mat), l);
  }
  return m;
}

// ───────────────────────── digging ─────────────────────────
// o: { hw, h, y0: how high its floor is, slope: (s) => y, holes: [{ side, s0, s1, h, deep }] what's been cut into its sides, amb }
// skew: it starts at the side of another one, and that one's wall leans. rise(s): how much of its height there is yet, for a ramp. A hole with h: 99 goes all the way up: another trench starts there.
export function dig(path, { h: tall = H, hw = HW, lean = LEAN, holes = [], ground = null, open = false, skew = false, rise = null, y0 = 0 } = {}) {
  const n = path.length; const dir = []; const len = []; const S = [0]; for (let i = 0; i < n - 1; i++) { const d = [path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]]; const l = Math.hypot(...d); dir.push([d[0] / l, d[1] / l]); len.push(l); S.push(S[i] + l); }
  const right = dir.map(([x, z]) => [-z, x]); const mitre = path.map((_, i) => { const a = right[Math.max(0, i - 1)]; const b = right[Math.min(n - 2, i)]; const k = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[0] + b[0]) / k, (a[1] + b[1]) / k]; }); const g = ground || (() => 0); const total = S[n - 1];
  const seg = (s) => { let i = 0; while (i < n - 2 && s > S[i + 1]) i += 1; return i; };
  // A point s along the middle, q to the side and y up. Around a corner the outside's longer than the inside is.
  const put = (i, t, q, y, s = null) => { const [a, b] = [mitre[i], mitre[i + 1]]; const [p, r] = [path[i], path[i + 1]]; return [mix(p[0] + a[0] * q, r[0] + b[0] * q, t), y + g(s ?? S[i] + t * len[i]), mix(p[1] + a[1] * q, r[1] + b[1] * q, t)]; };
  const D = {
    rise, path, S, len, dir, total, h: tall, hw, lean, holes, walls: [], g, put, seg, n, open, y0,
    pos(s, q = 0, y = 0) { const i = seg(s); return put(i, (s - S[i]) / len[i], q, y); },
    // Which way she's going there, as a yaw.
    yaw(s) { const [x, z] = dir[seg(s)]; return Math.atan2(x, -z); },
    // How far up from the floor the edge is. It isn't the same everywhere if the floor goes up or down.
    top: (s) => (rise ? tall * rise(s) : tall),
    // A place on a wall, leaning back like it does. flat: it stands up straight. y: how high up.
    on(side, s, { y = 0, out = 0, flat = false } = {}) { const i = seg(s); const [dx, dz] = dir[i]; const [rx, rz] = right[i]; const o = put(i, (s - S[i]) / len[i], side * (hw + lean * y - out), y); const u = flat ? 0 : lean; const c = 1 / Math.hypot(1, u); const [bx, by, bz] = [rx * side * u * c, c, rz * side * u * c]; const [cx, cy, cz] = [-rx * side * c, u * c, -rz * side * c]; const e = -side; return (a, b, w) => [o[0] + dx * a * e + bx * b + cx * w, o[1] + by * b + cy * w, o[2] + dz * a * e + bz * b + cz * w]; },
    // On the floor: a goes to the right, c goes back the way she came from.
    floor(s, q = 0, ry = 0) { const p = D.pos(s, q); return at(p[0], p[1], p[2], -D.yaw(s) + ry); },
    port(s = total) { const i = seg(s); const [dx, dz] = dir[i]; const p = D.pos(s); return { x: p[0], y: p[1], z: p[2], ry: -Math.atan2(dx, -dz), ...PORT }; },
    // How much of the sky's left down there. In what's been cut into the sides there's hardly any.
    sky(x, y, z) { let k = open ? 1 : 0.52 + 0.48 * Math.max(0, Math.min(1.15, y / tall)) ** 1.3; for (const q of D.dark) if (Math.abs((x - q.x) * q.c + (z - q.z) * q.s) < q.a && Math.abs(-(x - q.x) * q.s + (z - q.z) * q.c) < q.d) k *= q.k ?? 0.22; return k; }, dark: [],
    // Whether there's a wall between that lamp and here, only as seen from above, and to the nearest ten centimeters.
    clear(p, x, z) { const M = p.seen ||= new Map(); const key = Math.round(x * 10) * 4096 + Math.round(z * 10); let v = M.get(key); if (v != null) return v; v = 1; for (const [ax, az, bx, bz] of D.lines) { const [rx, rz, sx, sz] = [x - p.x, z - p.z, bx - ax, bz - az]; const d = rx * sz - rz * sx; if (Math.abs(d) < 1e-9) continue; const t = ((ax - p.x) * sz - (az - p.z) * sx) / d; const u = ((ax - p.x) * rz - (az - p.z) * rx) / d; if (t > 0.02 && t < 0.97 && u > 0 && u < 1) { v = 0; break; } } M.set(key, v); return v; }, lines: [],
  };
  const cut = (side, i) => holes.filter((q) => q.side === side && q.s0 < S[i + 1] && q.s1 > S[i]).sort((a, b) => a.s0 - b.s0);
  for (const side of [-1, 1]) for (let i = 0; i < n - 1; i++) {
    let s = S[i]; const parts = []; for (const q of cut(side, i)) { if (q.s0 > s) parts.push([s, q.s0]); s = Math.max(s, q.s1); } if (s < S[i + 1]) parts.push([s, S[i + 1]]);
    for (const [a, b] of parts) { const [p, r] = [put(i, (a - S[i]) / len[i], side * hw, 0), put(i, (b - S[i]) / len[i], side * hw, 0)]; const l = Math.hypot(r[0] - p[0], r[2] - p[2]); if (l < 0.01) continue; const [rx, rz] = right[i]; D.walls.push({ x: (p[0] + r[0]) / 2 + rx * side * 0.3, z: (p[2] + r[2]) / 2 + rz * side * 0.3, hw: l / 2, hd: 0.3, ry: Math.atan2(-dir[i][1], dir[i][0]) });
      const w = hw + lean * 1.1; const [u, v] = [put(i, (a - S[i]) / len[i], side * w, 0), put(i, (b - S[i]) / len[i], side * w, 0)]; D.lines.push([u[0], u[2], v[0], v[2]]); }
  }
  // A piece of a wall, from s0 to s1 and from y0 to y1. out(s, y): how far it stands out of the earth. It goes around the corners by itself, and it leaves out whatever's been cut into it.
  // Where she could look out through a hole that goes all the way up. The wider it is, the higher up.
  const wide = (q, y) => (q.h > 90 ? lean * y : 0);
  D.wall = (m, mat, side, [s0, s1], [y0, y1], { du = 0.35, dv = 0.3, out = null, sh = 1, uv = null, ink = false, cuts = null } = {}) => {
    for (let i = seg(s0 + 1e-4); i < n - 1 && S[i] < s1 - 1e-4; i++) {
      const [a0, b0] = [Math.max(s0, S[i]), Math.min(s1, S[i + 1])]; const list = []; let s = () => a0; if (skew && a0 < 1e-3) s = (y) => lean * y; let at0 = a0;
      for (const q of cut(side, i)) { if (q.h <= y0 + 0.01) continue; const e = Math.min(b0, q.s0); if (e > at0) list.push([s, e < b0 ? (y) => e - wide(q, y) : () => e, y0, at0, e]); const f = Math.min(b0, q.s1); if (q.h < y1 && f > Math.max(at0, q.s0)) list.push([() => Math.max(a0, q.s0), () => f, q.h, Math.max(a0, q.s0), f]); if (q.s1 > at0) { at0 = q.s1; s = (y) => q.s1 + wide(q, y); } } if (at0 < b0) list.push([s, () => b0, y0, at0, b0]);
      for (const [A, B, lo, a, b] of list) { if (b - a < 0.02) continue; const us = cuts ? [0, ...cuts.filter((s) => s > a + 0.012 && s < b - 0.012).map((s) => (s - a) / (b - a)), 1] : null; const nu = Math.max(1, Math.round((b - a) / du)); const nv = Math.max(1, Math.round((y1 - lo) / dv)); const f = (u, v) => { const y = mix(lo, y1, v); const e = mix(A(y), B(y), u); const k = rise ? rise(e) : 1; return put(i, (e - S[i]) / len[i], side * (hw + lean * y * k - (out ? out(e, y) * Math.min(1, k * 3) : 0)), y * k, e); };
        skin(m, mat, (...p) => p, f, nu, nv, { sh: typeof sh === 'function' ? (u, v) => sh(mix(a, b, u), mix(lo, y1, v)) : sh, uv: uv ? (u, v) => uv(mix(a, b, u), mix(lo, y1, v)) : (u, v) => [mix(a, b, u) + side * 3.3, mix(lo, y1, v)], turn: side > 0, ink, us }); }
    }
  };
  // What's left of s0 to s1 once the ways through have been taken out, at the height y.
  D.parts = (side, [s0, s1], y = tall, low = false) => { const l = []; let s = s0; for (const q of holes.filter((e) => e.side === side && (e.h > 90 || (low && e.h > y))).sort((a, b) => a.s0 - b.s0)) { const [a, b] = q.h > 90 ? [q.s0 - lean * y, q.s1 + lean * y] : [q.s0 - 0.05, q.s1 + 0.05]; if (b <= s || a >= s1) continue; if (a > s) l.push([s, a]); s = b; } if (s < s1) l.push([s, s1]); return l.map(([a, b]) => [skew && a < 1e-3 ? lean * y : a, b]); };
  // The end of one that doesn't go on.
  D.cap = (m, mat, [y0, y1], { sh = 1, out = 0, du = 0.3, dv = 0.3 } = {}) => { const o = typeof out === 'function' ? out : () => out; const w = (y) => hw + lean * y; const [dx, dz] = dir[n - 2]; const N = w(tall) * 2; skin(m, mat, (...p) => p, (u, v) => { const y = mix(y0, y1, v); const p = put(n - 2, 1, (u * 2 - 1) * w(y), y, total); const e = o(u * N, y) - lean * y * 0.6; return [p[0] - dx * e, p[1], p[2] - dz * e]; }, Math.round(N / du), Math.max(1, Math.round((y1 - y0) / dv)), { sh: typeof sh === 'function' ? (u, v) => sh(u * N, mix(y0, y1, v)) : sh, uv: (u, v) => [u * N, mix(y0, y1, v)] }); };
  D.shut = () => { const p = D.pos(total); const [dx, dz] = dir[n - 2]; D.walls.push({ x: p[0] + dx * 0.25, z: p[2] + dz * 0.25, hw: 1.2, hd: 0.25, ry: Math.atan2(-dx, -dz) }); D.lines.push([p[0] - dz * 1.2, p[2] + dx * 1.2, p[0] + dz * 1.2, p[2] - dx * 1.2]); };
  // Something flat between q0 and q1 to the side: the floor, the edge, the heap on top of it. y(s, q) says how high.
  D.strip = (m, mat, [s0, s1], [q0, q1], y, { du = 0.35, dq = 0.3, sh = 1, aside = null } = {}) => { for (let i = seg(s0 + 1e-4); i < n - 1 && S[i] < s1 - 1e-4; i++) { const [a, b] = [Math.max(s0, S[i]), Math.min(s1, S[i + 1])]; const Y = typeof y === 'function' ? y : () => y; skin(m, mat, (...p) => p, (u, v) => { const s = mix(a, b, u); const q = mix(q0, q1, v); return put(i, (s - S[i]) / len[i], aside ? q + aside(s) : q, Y(s, q), s); }, Math.max(1, Math.round((b - a) / du)), Math.max(1, Math.round(Math.abs(q1 - q0) / dq)), { sh: typeof sh === 'function' ? (u, v) => sh(mix(a, b, u), mix(q0, q1, v)) : sh, uv: (u, v) => [mix(a, b, u), mix(q0, q1, v)], turn: q1 > q0 ? false : true }); } };
  return D;
}

// ───────────────────────── the ground, and the earth itself ─────────────────────────
// It's darkest right at the bottom, and there's a dark line under the edge.
const nook = (y, h) => 1 - 0.42 * Math.exp(-y / 0.14) - 0.2 * Math.exp(-Math.max(0, h - y) / 0.12);
export const bulge = (seed, k = 0.07) => (s, y) => k * 2 * (noise(s * 0.9 + 3, y * 1.4, seed) - 0.5) + k * 0.8 * (noise(s * 3.1, y * 3.7 + 9, seed + 5) - 0.5);
export const earth = (m, D, side, range, [y0, y1], { seed = 1, k = 0.07, sh = 1 } = {}) => { const o = bulge(seed + side * 7, k); const near = D.holes.filter((q) => q.side === side && q.h < 90); const flat = (s) => near.reduce((v, q) => Math.min(v, 0.2 + Math.max(0, q.s0 - s, s - q.s1) * 1.6), 1); /* it's flat next to a hole, so that there's no gap between it and what's inside */ D.wall(m, 'tr-clay', side, range, [y0, y1], { du: fine() ? 0.3 : 0.55, dv: fine() ? 0.27 : 0.5, out: (s, y) => o(s, y) * flat(s), sh: (s, y) => sh * nook(y, D.h) * (0.78 + 0.5 * noise(s * 1.3, y * 2, seed + 3)) }); };
export function bottom(m, D, { seed = 1, wet = 0.3, sh = 1 } = {}) {
  const w = D.hw + 0.05; const y = (s, q) => 0.05 * (noise(s * 1.7, q * 2.3, seed) - 0.5) + 0.05 * (Math.abs(q) / w) ** 3 - 0.02;
  D.strip(m, 'tr-mud', [0, D.total], [-w, w], y, { du: fine() ? 0.24 : 0.5, dq: fine() ? 0.17 : 0.33, sh: (s, q) => sh * (1 - 0.34 * (Math.abs(q) / w) ** 4) });
  // Puddles. They're flat, so they only show where the ground's lower than they are.
  const r = dicer(seed + 91); for (let s = 0.8; s < D.total - 0.6; s += 0.9 + r() * 1.7) if (r() < wet) { const q = (r() - 0.5) * 0.7; const [a, b] = [0.3 + r() * 0.5, 0.16 + r() * 0.14]; const P = D.floor(s, q); const yy = -0.012 + 0.012 * r(); skin(m, 'tr-wet', P, (u, v) => { const t = u * PI * 2; const k = v * (0.8 + 0.4 * noise(Math.cos(t) * 2 + 3, Math.sin(t) * 2 + 3, seed + s * 10 | 0)); return [Math.cos(t) * b * k * 1.2, yy, Math.sin(t) * a * k]; }, 12, 1, { round: true, sh: 1, turn: true }); }
}
// The ledge that's been left at the edge, and then the heap behind it. cover: 'lawn' has got grass on it.
export function brim(m, D, side, range, { seed = 1, cover = 'tr-clay', up = 0.34, back = 1.5, ledge = 0.22, sh = 1 } = {}) {
  const e = wideTop(D); const y = (s, q) => { const t = Math.abs(q) - e; const b = t < ledge ? 0 : up * ease(Math.min(1, (t - ledge) / 0.45)) * (1 - 0.5 * ease((t - ledge - 0.6) / (back - ledge))); return D.top(s) + b + 0.09 * (noise(s * 1.9, q * 2.4, seed) - 0.4) * Math.max(0, Math.min(1, t * 3 + 0.2)); };
  for (const part of D.parts(side, range)) D.strip(m, cover, part, [side * (e - 0.12), side * (e + back)], y, { aside: D.rise ? (s) => side * LEAN * (D.top(s) - D.h) : null, du: fine() ? 0.34 : 0.6, dq: 0.2, sh: (s, q) => sh * (0.75 + 0.5 * noise(s * 2, q * 3, seed + 2)) }); return y;
}
export const wideTop = (D) => D.hw + LEAN * D.h;
// Grass that hangs over the edge, and what's left of the turf: a mat of roots, as thick as a hand.
export function turf(m, D, side, [s0, s1], { seed = 1, sh = 1, thick = 0.13 } = {}) {
  const r = dicer(seed + 300 + side); const e = wideTop(D); const drop = (s) => thick * (0.7 + 0.7 * noise(s * 2.2, 1, seed + 8)); const lip = (s) => 0.05 + 0.07 * noise(s * 1.6, 4, seed + 9);
  D.wall(m, 'lawn', side, [s0, s1], [D.h - 0.2, D.h + 0.02], { du: 0.22, dv: 0.055, out: (s, y) => { const t = (D.h + 0.02 - y) / drop(s); return t > 1 ? -0.05 : lip(s) * Math.sqrt(1 - t * t) + 0.02; }, sh: (s, y) => sh * ((D.h + 0.02 - y) / drop(s) > 0.55 ? 0.5 : 1) });
  for (const part of D.parts(side, [s0, s1])) D.strip(m, 'lawn', part, [side * (e - 0.1), side * (e + 0.3)], (s, q) => D.h + 0.02 + 0.03 * noise(s * 3, q * 3, seed), { du: 0.3, dq: 0.2, sh });
  const step = fine() > 1 ? 0.13 : fine() ? 0.24 : 0.5; for (const [p0, p1] of D.parts(side, [s0, s1])) for (let s = p0 + 0.05; s < p1 - 0.05; s += step * (0.6 + 0.8 * r())) { const P = D.on(side, s, { y: D.h, flat: true }); const [w, l] = [0.16 + 0.12 * r(), 0.1 + 0.13 * r()]; const c = lip(s) - 0.02 - 0.12 * r(); const hang = r() < 0.55; const u = r() < 0.5 ? 0 : 0.5; const uv = [u, 0, u + 0.5, 1]; const k = sh * (0.7 + 0.6 * r());
    if (hang) m.quad('tr-grass', P(-w / 2, 0.03, c + 0.08), P(w / 2, 0.03, c + 0.08), P(w / 2 + 0.02, 0.03 - l, c + 0.17), P(-w / 2 - 0.02, 0.03 - l, c + 0.17), { uv, sh: k }); else m.quad('tr-grass', P(-w / 2, 0, c), P(w / 2, 0, c), P(w / 2, l, c + 0.03), P(-w / 2, l, c + 0.03), { uv, sh: k }); }
}

// ───────────────────────── what holds it back ─────────────────────────
// Sandbags, laid like bricks: long ones and short ones, each a bit different, and the seams between them are dark. It's one surface, and it only bulges like bags.
const COURSE = 0.155;
export function bags(m, D, side, range, [y0, y1], { seed = 1, sh = 1, out = 0.09, slump = 1 } = {}) {
  const f = fine(); const W = 0.45; const from = (j) => (j % 2) * W * 0.5 + 0.1 * (dice(j, 3, seed) - 0.5); const n = Math.max(1, Math.round((y1 - y0) / COURSE)); const C = (y1 - y0) / n;
  // Which bag that is, and where on it: from one end to the other, and from the bottom to the top.
  const cell = (j, s, y) => { const q = (s + from(j)) / W; const i = Math.floor(q); return [i, q - i, (y - y0) / C - j]; }; const round = (a, b) => (Math.max(0, 1 - Math.abs(a * 2 - 1) ** 6) * Math.max(0, 1 - Math.abs(b * 2 - 1) ** 2.6)) ** 0.5;
  for (let j = 0; j < n; j++) {
    const lo = y0 + j * C + 0.0005; const cuts = []; for (let i = Math.floor((range[0] + from(j)) / W); i * W - from(j) < range[1]; i++) { const e = i * W - from(j); cuts.push(...(f > 1 ? [e, e + 0.03, e + 0.1, e + W / 2, e + W - 0.1, e + W - 0.03] : f ? [e, e + 0.045, e + W / 2, e + W - 0.045] : [e, e + W * 0.25, e + W * 0.75])); }
    D.wall(m, 'tr-bag', side, range, [lo, lo + C - 0.001], { cuts, dv: C / (f > 1 ? 5 : f ? 3 : 2),
      out: (s, y) => { const [i, a, b] = cell(j, s, y); return out * 0.3 + 0.085 * round(a, b) + 0.075 * slump * (dice(i, j, seed + 5) - 0.5) + 0.07 * slump * (noise(s * 0.8, y * 1.5, seed) - 0.5) + 0.03 * slump * (b - 0.5) * (dice(i, j, seed + 6) - 0.5); },
      sh: (s, y) => { const [i, a, b] = cell(j, s, y); return sh * nook(y, D.h) * (0.1 + 0.9 * round(a, b) ** 1.5) * (0.66 + 0.62 * dice(i, j, seed + 9)) * (0.8 + 0.34 * b); }, uv: (s, y) => { const [i] = cell(j, s, y); return [s + i * 0.13 + side * 3.3, y + j * 0.07]; } });
  }
}
// Whole ones, for the edge at the top, where they're seen against the sky.
// There are hundreds of them, so on Low they're only a tube that's shut at both ends.
const BAG = (f) => (m, P) => (!fine() ? skin(m, 'tr-bag', P, (u, v) => { const t = v * 2 - 1; const r = Math.sqrt(Math.max(0, 1 - t ** 6)); const a = u * PI * 2; return [0.25 * t, 0.075 + 0.08 * Math.sin(a) * r, 0.135 * Math.cos(a) * r]; }, 7, 5, { round: true, sh: (u) => 0.85 + 0.25 * Math.sin(u * PI * 2) }) : cushion(m, P, { mat: 'tr-bag', w: 0.5, d: 0.27, h: 0.16, seed: f, n: 7, seam: false, flat: 0.8, creases: 0.5 }));
export const bag = (F, a, b, c, ry, { seed = 1, sh = 1, rz = 0, rx = 0, k = 1 } = {}) => piece(F, `tr bag ${seed % 5}`, (q) => BAG(1 + seed % 5)(q.m, q.P), { a, b, c, ry, rz, rx, sh, k });
export function parapet(m, D, side, [s0, s1], { seed = 1, rows = 2, sh = 1, back = 0.3 } = {}) {
  const r = dicer(seed + 500 + side); const e = wideTop(D); for (const [p0, p1] of D.parts(side, [s0, s1])) for (let j = 0; j < rows; j++) for (let s = p0 + 0.25 + (j % 2) * 0.22; s < p1 - 0.2; s += 0.44 + r() * 0.06) { if (r() < 0.05 + j * 0.13) continue; const F = { m, P: D.floor(s, side * (e + back + j * 0.05 + r() * 0.06)) }; const across = r() < 0.2; bag(F, 0, D.top(s) - 0.02 + j * 0.135, 0, (across ? 0 : PI / 2) + (r() - 0.5) * 0.3, { seed: r() * 9 | 0, sh: sh * (0.72 + r() * 0.5), rz: (r() - 0.5) * 0.14 }); }
}
// Corrugated iron on its side, two feet high to a sheet, with rust along the bottom and a stake in front of each joint.
export function iron(m, D, side, [s0, s1], [y0, y1], { seed = 1, sh = 1 } = {}) {
  const f = fine(); const L = 1.83; const P1 = 0.076; for (let y = y0; y < y1 - 0.1; y += 0.62) for (let s = s0, i = 0; s < s1 - 0.1; s += L, i++) {
    const e = Math.min(s1, s + L + 0.05); const top = Math.min(y1, y + 0.64); const tip = 0.02 * (dice(i, y * 10, seed) - 0.5); const o = 0.05 + (i % 2) * 0.012 + (y > y0 ? 0.015 : 0); const dent = (a, b) => 0.05 * (noise(a * 1.3, b * 2, seed + i) - 0.5);
    D.wall(m, 'gray', side, [s, e], [y, top], { du: 0.45, dv: P1 / (f > 1 ? 6 : f ? 4 : 3), out: (a, b) => o + tip * (a - s) + 0.011 * Math.sin((b - y) / P1 * PI * 2) + dent(a, b), sh: (a, b) => sh * nook(b, D.h) * (0.5 + 0.17 * Math.sin((b - y) / P1 * PI * 2 + 0.8)) * (0.6 + 0.75 * noise(a * 2.3, b * 7, seed + i * 3 + 2)) * (1 - 0.4 * st(0.12, 0, b - y)) });
  }
}
// A stake, a little out of true, with its foot in the mud. top: how high it goes.
export function stake(m, D, side, s, { top = 1.9, out = 0.11, r = 0.042, seed = 1, sh = 1, mat = 'wood' } = {}) { const k = (i) => (dice(i, 7, seed) - 0.5) * 0.05; const P = D.on(side, s, { out }); tubeOf(m, mat, P, [[k(1), -0.1, 0], [k(2) * 0.6, top * 0.35, k(5) * 0.3], [k(3) * 0.8, top * 0.7, k(6) * 0.3], [k(4), top, 0]], r, { sh: sh * 1.05, n: fine() > 1 ? 7 : 5, taper: (t) => 1.08 - 0.2 * t }); const [c, q] = [P(k(4), top + 0.002, 0), P(k(4), top + 1, 0)]; const n = [q[0] - c[0], q[1] - c[1], q[2] - c[2]]; const R = r * 0.88; const ring = Array.from({ length: 6 }, (_, i) => P(k(4) + Math.cos(i / 6 * PI * 2) * R, top, Math.sin(i / 6 * PI * 2) * R)); for (let i = 0; i < 6; i++) m.tri(mat, c, ring[i], ring[(i + 1) % 6], [0, 0], [0.05, 0], [0, 0.05], sh * 1.3, n); }
export const stakes = (m, D, side, [s0, s1], step, o = {}) => { for (let s = s0, i = 0; s <= s1; s += step, i++) if (!D.holes.some((q) => q.side === side && s > q.s0 - 0.08 && s < q.s1 + 0.08)) stake(m, D, side, s + 0.12 * (dice(i, 1, o.seed || 1) - 0.5), { ...o, seed: (o.seed || 1) + i, top: (o.top || 1.9) + 0.16 * (dice(i, 2, o.seed || 1) - 0.5) }); };
export function wattle(m, D, side, [s0, s1], [y0, y1], { seed = 1, sh = 1 } = {}) {
  D.wall(m, 'tr-wattle', side, [s0, s1], [y0, y1], { du: fine() ? 0.18 : 0.36, dv: fine() ? 0.11 : 0.3, out: (s, y) => 0.075 + 0.02 * Math.sin(s * PI * 2 / 0.72) + 0.05 * (noise(s, y * 2, seed) - 0.5), sh: (s, y) => sh * nook(y, D.h) * (0.75 + 0.5 * noise(s * 1.4, y * 3, seed + 4)), uv: (s, y) => [s, y] });
  // The ends of the rods stick out at the top, and nobody's cut them off.
  if (fine()) { const r = dicer(seed + 61); for (let s = s0 + 0.1; s < s1; s += 0.12 + r() * 0.3) { if (D.holes.some((q) => q.side === side && s > q.s0 - 0.1 && s < q.s1 + 0.1 && q.h > y1 - 0.1)) continue; const P = D.on(side, s, { y: y1 - 0.04 }); tubeOf(m, 'wood', P, [[0, -0.05, 0.05], [(r() - 0.5) * 0.12, 0.05 + r() * 0.05, 0.07], [(r() - 0.5) * 0.3, 0.1 + r() * 0.14, 0.06 + r() * 0.12]], 0.008, { sh, n: 3 }); } }
}
// A fence out of a race, with the birch still in it, stood up against the earth.
export function brush(m, D, side, [s0, s1], y1, { seed = 1, sh = 1 } = {}) {
  D.wall(m, 'tr-brush', side, [s0, s1], [0.02, y1], { du: 0.25, dv: 0.2, out: (s, y) => 0.1 + 0.05 * Math.sin(Math.min(1, y / y1) * PI) + 0.04 * (noise(s * 3, y * 2, seed) - 0.5), sh: (s, y) => sh * nook(y, D.h) * (0.8 + 0.4 * noise(s * 4, y, seed + 1)) });
  const r = dicer(seed + 71); const step = fine() > 1 ? 0.035 : fine() ? 0.06 : 0.14; for (let s = s0; s < s1; s += step * (0.6 + 0.8 * r())) { const P = D.on(side, s, { y: y1 - 0.12 }); const l = 0.14 + 0.2 * r(); const [a, c] = [(r() - 0.5) * 0.12, 0.08 + (r() - 0.4) * 0.12]; const w = 0.006 + 0.005 * r(); m.tri('tr-brush', P(-w, -0.02, 0.1), P(w, -0.02, 0.1), P(a, l, c + 0.02), [0, 0], [0.02, 0], [0.01, l], sh * (0.7 + 0.8 * r())); }
  // Two rails across it, and what it's tied with.
  for (const y of [y1 * 0.3, y1 * 0.72]) D.wall(m, 'wood', side, [s0 + 0.04, s1 - 0.04], [y - 0.045, y + 0.045], { du: 0.6, dv: 0.03, out: () => 0.18, sh: sh * 1.25, uv: (s, q) => [q, s] });
}
export function planks(m, D, side, [s0, s1], [y0, y1], { seed = 1, sh = 1, w = 0.2 } = {}) { let j = 0; for (let y = y0; y < y1 - 0.05; y += w + 0.012, j++) for (let s = s0, i = 0; s < s1 - 0.05; s += 2.4, i++) { const o = 0.05 + 0.02 * dice(i, j, seed); const t = 0.03 * (dice(i, j, seed + 3) - 0.5); D.wall(m, 'plank', side, [s, Math.min(s1, s + 2.39)], [y, Math.min(y1, y + w)], { du: 0.6, dv: w / 2, out: (a) => o + t * (a - s) * 0.5, sh: (a, b) => sh * nook(b, D.h) * (0.62 + 0.55 * dice(i, j, seed + 6)), uv: (a, b) => [a + j * 0.7, b + dice(i, j, 1)] }); } }
// The white rail around a racecourse. ys: how high up each one is.
export function rails(m, D, side, [s0, s1], ys, { sh = 1, out = 0.13, r = 0.045, posts = 2.1, foot = true } = {}) {
  const f = fine() > 1 ? 9 : 6; const pts = (y) => { const l = []; for (const [p0, p1] of D.parts(side, [s0, s1], y, true)) for (let i = D.seg(p0 + 1e-3); i < D.n - 1 && D.S[i] < p1 - 1e-3; i++) { const [a, b] = [Math.max(p0, D.S[i]), Math.min(p1, D.S[i + 1])]; l.push([a, i], [b, i]); } return l; };
  for (const y of ys) { const l = pts(y); for (let k = 0; k < l.length; k += 2) { const i = l[k][1]; const e = [l[k][0], l[k + 1][0]]; const nseg = Math.max(1, Math.round((e[1] - e[0]) / 0.8)); const line = Array.from({ length: nseg + 1 }, (_, q) => { const s = mix(e[0], e[1], q / nseg); return D.put(i, (s - D.S[i]) / D.len[i], side * (D.hw + LEAN * y - out), y); }); tubeOf(m, 'white', (...p) => p, line, r, { sh: sh * 0.92, n: f }); } }
  for (let s = s0 + 0.4; s < s1 - 0.1; s += posts) if (!D.holes.some((q) => q.side === side && s > q.s0 - 0.06 && s < q.s1 + 0.06)) { const P = D.on(side, s, { out: out - 0.075 }); tubeOf(m, 'white', P, [[0, foot ? -0.06 : ys[0] - 0.1, 0], [0, Math.max(...ys) + 0.05, 0]], 0.028, { sh: sh * 0.7, n: 6 }); for (const y of ys) piece({ m, P }, 'tr clip', (k) => { k.slab('gray', 0, 0, 0.03, 0.09, 0.07, 0.03, { sh: 0.8, r: 0.006 }); }, { b: y, sh }); }
}

// ───────────────────────── what she walks on ─────────────────────────
// Slats on two long bearers. They lie the way they've sunk, and on some of them there's one gone.
export function duck(m, D, [s0, s1], { seed = 1, sh = 1, q = 0, gone = 0.05 } = {}) {
  const r = dicer(seed + 700); const L = 1.62; for (let i = D.seg(s0 + 1e-3); i < D.n - 1 && D.S[i] < s1 - 1e-3; i++) {
    const [a, b] = [Math.max(s0, D.S[i]) + 0.05, Math.min(s1, D.S[i + 1]) - 0.05]; const n = Math.max(1, Math.round((b - a) / (L + 0.05))); const l = (b - a) / n; if (l < 0.5) continue;
    for (let k = 0; k < n; k++) { const s = a + l * (k + 0.5); const P0 = D.floor(s, q + (r() - 0.5) * 0.06, (r() - 0.5) * 0.05); const tilt = (r() - 0.5) * 0.04; const F = { m, P: (x, y, z) => P0(x, y + tilt * x, z) }; const w = 0.54; const e = l - 0.07; const slats = Math.max(3, Math.round(e / 0.115)); const tone = 0.8 + 0.35 * r();
      piece(F, null, (g) => { for (let j = 0; j < slats; j++) { if (r() < gone) continue; const z = -e / 2 + (j + 0.5) * e / slats; const y = 0.052 + 0.006 * r(); const [x, t] = [(r() - 0.5) * 0.02, (r() - 0.5) * 0.03]; const c = 0.72 + 0.5 * r(); const d = 0.082; const [p0, p1] = [[-w / 2 + x, z - t], [w / 2 + x, z + t]]; const u = r(); g.face('wood', [[p0[0], y, p0[1] + d / 2], [p1[0], y, p1[1] + d / 2], [p1[0], y, p1[1] - d / 2], [p0[0], y, p0[1] - d / 2]], [0, 1, 0], c, [[u, 0], [u, w], [u + d, w], [u + d, 0]]); for (const sg of [-1, 1]) g.face('wood', [[p0[0], y, p0[1] + sg * d / 2], [p1[0], y, p1[1] + sg * d / 2], [p1[0], y - 0.025, p1[1] + sg * d / 2], [p0[0], y - 0.025, p0[1] + sg * d / 2]], [0, 0, sg], c * 0.45, [[u, 0], [u, w], [u + 0.025, w], [u + 0.025, 0]]); } for (const x of [-0.2, 0.2]) { g.face('wood', [[x - 0.03, 0.05, -e / 2], [x + 0.03, 0.05, -e / 2], [x + 0.03, 0.05, e / 2], [x - 0.03, 0.05, e / 2]], [0, 1, 0], 0.42); } }, { sh: sh * tone });
    }
  }
}
