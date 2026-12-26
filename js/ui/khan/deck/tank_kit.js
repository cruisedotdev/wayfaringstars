// What the three nights with water in them are made of (Agnes Khan's horror; docs/khan/HORROR17.md): the aquarium, the sea upstairs and the ward.
//
//   dicer(seed)              → () => 0…1, the same ones every time
//   stuff(name, R)           a material that places.js hasn't got. R: { m: meters, n: dots, f(u, v, x, y), mode, gain, once, skin }. mode 1: it's lit already
//   nz(u, v)                 smooth noise that repeats
//   sheet(m, mat, P, u, v, n, o)     a wall, cut small enough for the light to fall off across it. holes: [u0, u1, v0, v1]
//   lump(m, P, o)            a rock                      solid(x0, x1, z0, z1)     what she can't walk through
//   Net                      the light that comes through moving water, worked out again for each picture: NET darkens what's under it, and TOP is the water itself from below
import { textures, mesh } from '../places.js';
import { skin, noise } from '../shape.js';
import { still } from '../shimmer.js';

export const TAU = Math.PI * 2; export const fr = (x) => x - Math.floor(x); export const mix = (a, b, t) => a + (b - a) * t;
export const st = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const dicer = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const shuffled = (l, r) => l.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
export const h2 = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 974711) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
let F = null; export const nz = (u, v) => { F ||= textures('fog'); const n = F.size; const x = fr(u) * n; const y = fr(v) * n; const i = Math.floor(x); const j = Math.floor(y); const [a, b] = [x - i, y - j]; const q = (p, k) => F.data[((k % n) * n) + (p % n)] / 255; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
export function stuff(name, { m = 1, n = 256, f, mode = 0, gain = 1, once = false, skin: feel } = {}) {
  const t = textures(name); if (t.own) return name; const data = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) data[y * n + x] = Math.round(Math.max(0, Math.min(1, f(x / n, y / n, x, y))) * 255);
  Object.assign(t, { size: n, data, mode, gain, once, bump: 0, own: true, ...(feel ? { skin: feel } : {}) }); mesh().scale[name] = m; return name;
}
export const solid = (x0, x1, z0, z1) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.abs(x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, ry: 0 });

export function sheet(m, mat, P, [u0, u1], [v0, v1], n, { step = 0.6, sh = 1, holes = [], us = [], vs = [], uv = null } = {}) {
  if (u1 - u0 < 1e-3 || v1 - v0 < 1e-3) return; const k = m.scale[mat] || 1; const S = typeof sh === 'function' ? sh : () => sh; const N = typeof n === 'function' ? n : null;
  const line = (a, b, more) => { const c = [a, b, ...more.filter((v) => v > a && v < b)]; const q = Math.max(1, Math.round((b - a) / step)); for (let i = 1; i < q; i++) c.push(a + (b - a) * i / q); c.sort((p, r) => p - r); return c.filter((v, i) => !i || v - c[i - 1] > 1e-3); };
  const U = line(u0, u1, [...us, ...holes.flatMap((h) => [h[0], h[1]])]); const V = line(v0, v1, [...vs, ...holes.flatMap((h) => [h[2], h[3]])]);
  const at = U.map((u) => V.map((v) => ({ p: P(u, v), t: uv ? uv(u, v) : [u / k, v / k], s: S(u, v), n: N ? N(u, v) : n })));
  for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < V.length - 1; j++) {
    const [x, y] = [(U[i] + U[i + 1]) / 2, (V[j] + V[j + 1]) / 2]; if (holes.some((h) => x > h[0] && x < h[1] && y > h[2] && y < h[3])) continue; const [a, b, c, d] = [at[i][j], at[i + 1][j], at[i + 1][j + 1], at[i][j + 1]];
    m.tri(mat, a.p, b.p, c.p, a.t, b.t, c.t, [a.s, b.s, c.s], N ? [a.n, b.n, c.n] : n); m.tri(mat, a.p, c.p, d.p, a.t, c.t, d.t, [a.s, c.s, d.s], N ? [a.n, c.n, d.n] : n);
  }
}
// It's r wide and h high, standing on 0. The light on it comes from above.
export function lump(m, P, { r = 0.3, h = 0.25, seed = 1, sh = 1, mat = 'tk-rock', nu = 14, nv = 7, wide = 1 } = {}) {
  const put = (u, v) => { const t = u * TAU; const b = Math.min(1, v); const q = Math.sqrt(Math.max(0, 1 - b ** 2.6)); const w = 0.66 + 0.62 * noise(Math.cos(t) * 1.5 + 5, Math.sin(t) * 1.5 + v * 2.4, seed); return [Math.cos(t) * q * r * w * wide, h * b * (0.8 + 0.42 * noise(Math.cos(t) * q * 2 + 3, Math.sin(t) * q * 2 + 3, seed + 7)) - 0.02, Math.sin(t) * q * r * w]; };
  skin(m, mat, P, put, nu, nv, { round: true, sh: (u, v) => sh * (0.16 + 0.8 * v ** 1.3) * (0.75 + 0.5 * noise(u * 9, v * 6, seed + 3)) });
}

// ── light through water ──
// Two of the same net go over each other in different directions, and there's only light where both of them have got some. That's what makes it look like water.
const Q = 128; const base = []; const nets = [null, null]; let turn = 0; let last = -1; let sheen = 0;
const weave = () => {
  if (base.length) return; const pts = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) pts.push([(i + 0.15 + 0.7 * h2(i, j, 5)) / 6, (j + 0.15 + 0.7 * h2(i, j, 9)) / 6]);
  const b = new Float32Array(Q * Q); for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) { let [d1, d2] = [9, 9]; const [u, v] = [x / Q + 0.03 * (nz(x / Q, y / Q) - 0.5), y / Q + 0.03 * (nz(x / Q + 0.5, y / Q) - 0.5)]; for (const p of pts) { let dx = Math.abs(u - p[0]); let dy = Math.abs(v - p[1]); if (dx > 0.5) dx = 1 - dx; if (dy > 0.5) dy = 1 - dy; const d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } const e = d2 - d1; b[y * Q + x] = 1 - st(0, 0.085, e) * 0.86; } base.push(b);
};
export const NET = 'tk-net'; export const TOP = 'tk-top';
function wash(t) {
  const b = base[0]; const out = nets[turn] ||= new Uint8Array(Q * Q); const lag = nets[turn + 2] ||= new Uint8Array(Q * Q); turn ^= 1; const L = (px, py) => { const [i, j] = [Math.floor(px), Math.floor(py)]; const [a, c] = [px - i, py - j]; return [i & (Q - 1), j & (Q - 1), (1 - a) * (1 - c), a * (1 - c), (1 - a) * c, a * c]; };
  const [ai, aj, a0, a1, a2, a3] = L(t * 3.1 + 900, t * 1.3 + 900); const [bi, bj, b0, b1, b2, b3] = L(9000 - t * 2.3, 9000 - t * 2.9);
  for (let y = 0; y < Q; y++) { const [p, p1] = [((y + aj) & (Q - 1)) * Q, ((y + aj + 1) & (Q - 1)) * Q]; const [q, q1] = [((Q - 1 - y + bj) & (Q - 1)) * Q, ((Q - y + bj) & (Q - 1)) * Q]; for (let x = 0; x < Q; x++) { const [i, i1, k, k1] = [(x + ai) & (Q - 1), (x + ai + 1) & (Q - 1), (x + bi) & (Q - 1), (x + bi + 1) & (Q - 1)]; const u = b[p + i] * a0 + b[p + i1] * a1 + b[p1 + i] * a2 + b[p1 + i1] * a3; const v = b[q + k] * b0 + b[q + k1] * b1 + b[q1 + k] * b2 + b[q1 + k1] * b3; const w = Math.min(1, u * v * 1.25 + 0.14 * (u + v)); out[y * Q + x] = 255 * (0.2 + 0.8 * w); lag[y * Q + x] = 255 * (0.34 + 0.66 * w * w); } }
  Object.assign(textures(NET), { size: Q, data: out }); Object.assign(textures(TOP), { size: Q, data: lag }); sheen = nets.length;
}
export const Net = {
  ready() { weave(); for (const [n, mode] of [[NET, 0], [TOP, 1]]) { Object.assign(textures(n), { mode, gain: 1, once: false, bump: 0 }); mesh().scale[n] = 2.6; } if (!sheen) wash(0); last = -1; },
  // Thirty times a second is enough. With reduced motion it stays where it is.
  step(t) { if (still() || t - last < 0.032) return; last = t; wash(t); },
};
