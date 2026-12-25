// The rest of the town, for the walk with the milk (docs/khan/HORROR12.md §6). It's simple shapes, a long way off, and only as much of them as you'd make
// out at night. It's all there from the start and it stays, so nothing of it ever turns up while she's walking.
//
//   skyline(G, chain, F, add) → { step(E, dt, how) }     F: { x, z, ry }, what the town's laid out from. It's the same town for the same F, wherever the streets go
//   rough(G, boxes, more) → item                         houses that are too far away for the real ones: [{ b: [x0, x1, z0, z1], h }], or [{ t: { x, z, hw, hd, ry }, h }] for one that's turned. more(m): anything else
//
// What's drawn with it.lone isn't lit by anything (gl.js): sh is how bright it is against the others, and over 2 it's a light of its own, 2 + how bright.
import * as K from './street.js';
import { join, back } from './maze.js';
import { seeded } from './places.js';
import { limb } from './models.js';

const PI = Math.PI; const REACH = 118; // it's too dark past that
const cross = (a, b, k) => a[0] < b[1] + k && a[1] > b[0] - k && a[2] < b[3] + k && a[3] > b[2] - k;
const wide = (x0, x1, z0, z1) => [Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)];

// ───────────────────────── what they're made of ─────────────────────────
const FLAT = [0, 0]; const face = (m, a, b, c, d, sh) => { m.tri('lum', a, b, c, FLAT, FLAT, FLAT, sh); m.tri('lum', a, c, d, FLAT, FLAT, FLAT, sh); };
// Four walls, and a top if it's got a flat one.
function block(m, [x0, x1, z0, z1], y0, y1, sh = 1, top = true) {
  face(m, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], sh); face(m, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], sh); face(m, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], sh); face(m, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], sh);
  if (top) face(m, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], sh);
}
// A roof with two sides, or with four. The ridge goes the long way.
function gable(m, [x0, x1, z0, z1], y, up, sh, hip = 0, o = 0.35) {
  const [a0, a1, c0, c1] = [x0 - o, x1 + o, z0 - o, z1 + o]; const long = a1 - a0 >= c1 - c0; const t = y + up; const h = hip * (long ? c1 - c0 : a1 - a0) / 2; const [cx, cz] = [(a0 + a1) / 2, (c0 + c1) / 2]; const e = y - 0.12;
  const [p, q] = long ? [[a0 + h, t, cz], [a1 - h, t, cz]] : [[cx, t, c0 + h], [cx, t, c1 - h]]; const s = sh * 0.8; const T = (a, b, c, k) => m.tri('lum', a, b, c, FLAT, FLAT, FLAT, k);
  if (long) { face(m, [a0, e, c1], [a1, e, c1], q, p, s); face(m, [a1, e, c0], [a0, e, c0], p, q, s); T([a0, e, c0], [a0, e, c1], p, hip ? s : sh); T([a1, e, c1], [a1, e, c0], q, hip ? s : sh); } else { face(m, [a1, e, c1], [a1, e, c0], p, q, s); face(m, [a0, e, c0], [a0, e, c1], q, p, s); T([a1, e, c0], [a0, e, c0], p, hip ? s : sh); T([a0, e, c1], [a1, e, c1], q, hip ? s : sh); }
}
const house = (m, b, h, r, sh) => { block(m, b, 0, h, sh, false); if (r() < 0.16) { block(m, b, h, h + 0.35, sh * 1.1); return; } gable(m, b, h, 1 + r() * 0.8, sh, r() < 0.45 ? 1 : 0); if (r() < 0.4) { const [x, z] = [b[0] + (b[1] - b[0]) * (0.2 + r() * 0.6), (b[2] + b[3]) / 2]; block(m, wide(x - 0.05, x + 0.05, z - 0.05, z + 0.05), h, h + 3.1, sh * 1.4); block(m, wide(x - 0.7, x + 0.7, z - 0.03, z + 0.03), h + 2.6, h + 2.68, sh * 1.4); } };
// Something flat on one of its sides. n: which side (0 z1, 1 z0, 2 x0, 3 x1), and u0 and u1 go along it, from the left if you're looking at it.
function on(m, [x0, x1, z0, z1], n, u0, u1, y0, y1, sh, o = 0.06) {
  const P = [(u) => [x0 + u, z1 + o], (u) => [x1 - u, z0 - o], (u) => [x0 - o, z0 + u], (u) => [x1 + o, z1 - u]][n]; const [a, b] = [P(u0), P(u1)]; face(m, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], sh);
}

export function rough(G, boxes, more = null) {
  const m = K.raw(); const one = (m2, b, h, r) => { if (h > 7) block(m2, b, 0, h, 1); else { block(m2, b, 0, h, 1, false); gable(m2, b, h, 1.15, 1, r() < 0.4 ? 1 : 0, 0.2); } };
  for (const { b, t, h } of boxes) { const r = seeded(Math.round((b ? b[0] : t.x) * 7 + (b ? b[2] : t.z) * 13) + 3); if (b) { one(m, b, h, r); continue; } const n = K.raw(); one(n, [-t.hw, t.hw, -t.hd, t.hd], h, r); const [c, s] = [Math.cos(t.ry), Math.sin(t.ry)]; const l = m.list('lum'); for (const q of n.parts.values()) for (let i = 0; i < q.length; i += 9) { const [x, z, u, w] = [q[i], q[i + 2], q[i + 3], q[i + 5]]; l.push(t.x + c * x + s * z, q[i + 1], t.z - s * x + c * z, c * u + s * w, q[i + 4], c * w - s * u, q[i + 6], q[i + 7], q[i + 8]); } }
  more?.(m); return m.parts.size ? Object.assign(G.mesh(m), { lone: true }) : null;
}

// ───────────────────────── where they are ─────────────────────────
export function skyline(G, chain, F, add) {
  const home = back(F); const own = chain.secs.flatMap((C) => C.land); const taken = [...own]; const all = own.reduce((q, b) => [Math.min(q[0], b[0]), Math.max(q[1], b[1]), Math.min(q[2], b[2]), Math.max(q[3], b[3])], [1e9, -1e9, 1e9, -1e9]);
  // Laid out from F, in squares. Each one of them has its own chance, so it's the same whatever's next to it.
  const to = (b) => { const [p, q] = [join(F, { x: b[0], z: b[2], ry: 0 }), join(F, { x: b[1], z: b[3], ry: 0 })]; return wide(p.x, q.x, p.z, q.z); }; const lo = join(home, { x: all[0], z: all[2], ry: 0 }); const hi = join(home, { x: all[1], z: all[3], ry: 0 }); const range = wide(lo.x, hi.x, lo.z, hi.z).map((v, i) => v + (i % 2 ? REACH : -REACH));
  const far = (b) => { let d = 1e9; for (const q of own) d = Math.min(d, Math.hypot(Math.max(q[0] - b[1], 0, b[0] - q[1]), Math.max(q[2] - b[3], 0, b[2] - q[3]))); return d; };
  const tiles = new Map(); const at = (b) => { const k = `${Math.floor((b[0] + b[1]) / 160)},${Math.floor((b[2] + b[3]) / 160)}`; if (!tiles.has(k)) tiles.set(k, { m: K.raw(), late: [K.raw(), K.raw(), K.raw()], n: 0, late1: 0 }); const t = tiles.get(k); t.n += 1; return t; }; const signs = []; const blinks = [];
  function* cells(size, k) { for (let i = Math.floor(range[0] / size); i <= range[1] / size; i++) for (let j = Math.floor(range[2] / size); j <= range[3] / size; j++) yield [i * size, j * size, seeded(((i * 73856093) ^ (j * 19349663) ^ (k * 83492791)) >>> 0)]; }
  // Is there room for it, that far away from the streets? Then it's his.
  const room = (b, gap, k = 1) => { const w = to(b); if (taken.some((t) => cross(w, t, k))) return null; const d = far(w); if (d < gap || d > REACH) return null; taken.push(w); return { w, d }; };
  // A light in a window. A few of them have been on the whole time. The others come on when everybody's been told to (late).
  const window2 = (T, w, n, u, v, y, h, r, on0) => { const q = r(); if (q < on0) on(T.m, w, n, u, u + v, y, y + h, 2.2 + r() * 0.3); else if (q < on0 + 0.42) { T.late1 += 1; on(T.late[Math.floor(r() * 3)], w, n, u, u + v, y, y + h, 2.22 + r() * 0.34, 0.09); } };

  // ── the ones that stand by themselves ──
  { // Pylons, all in one line, and the wires between them. There's a small light on top of every other one.
    let was = null; for (let n = -4; n <= 4; n++) { const x = 34 + n * 1.5; const z = n * 58; const got = room([x - 3, x + 3, z - 3, z + 3], 6); if (!got) { was = null; continue; } const [cx, cz] = [(got.w[0] + got.w[1]) / 2, (got.w[2] + got.w[3]) / 2]; const H = 31; const T = at(got.w); const { m } = T; const s = 1.7; const leg = (y) => 2.7 * (1 - y / H) + 0.45; const bar = (a, b, t = 0.09) => limb(m, 'lum', a, b, t, t, { n: 3, sh: s });
      const ys = [0, 6.5, 12, 16.8, 21, 24.6, 27.8, H]; for (let i = 1; i < ys.length; i++) { const [a, b, p, q] = [ys[i - 1], ys[i], leg(ys[i - 1]), leg(ys[i])]; for (const [u, v] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { bar([cx + u * p, a, cz + v * p], [cx + u * q, b, cz + v * q], 0.12); const [u2, v2] = [v * 1, -u * 1]; bar([cx + u * p, a, cz + v * p], [cx + u2 * q, b, cz + v2 * q], 0.07); } }
      const arms = [[20.8, 5.2], [24.4, 4.4], [27.7, 3.6]]; const ends = []; for (const [y, l] of arms) for (const e of [-1, 1]) { const [ex, ez] = Math.round(F.ry / (PI / 2)) % 2 ? [cx, cz + e * l] : [cx + e * l, cz]; bar([cx, y + 0.9, cz], [ex, y, ez], 0.08); bar([cx, y - 0.1, cz], [ex, y, ez], 0.08); bar([ex, y, ez], [ex, y - 1.3, ez], 0.07); ends.push([ex, y - 1.3, ez]); }
      if (was) ends.forEach((p, i) => { const q = was[i]; const N = 9; for (let k = 0; k < N; k++) { const at2 = (t) => [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t - 3.2 * 4 * t * (1 - t), q[2] + (p[2] - q[2]) * t]; limb(m, 'lum', at2(k / N), at2((k + 1) / N), 0.035, 0.035, { n: 3, sh: 1.1 }); } }); was = ends;
      if (n % 2 === 0) { const l = K.raw(); block(l, wide(cx - 0.22, cx + 0.22, cz - 0.22, cz + 0.22), H, H + 0.45, 2.9); blinks.push({ m: l, t: n * 0.7 + 3 }); } }
  }
  for (const [x, z, r] of cells(96, 5)) { // a water tower, like the ones that big estates have, or the chimney of a public bath
    const [cx, cz] = [x + 20 + r() * 56, z + 20 + r() * 56]; const tower = r() < 0.5; const got = room([cx - 4, cx + 4, cz - 4, cz + 4], 24); if (!got) continue; const [a, b] = [(got.w[0] + got.w[1]) / 2, (got.w[2] + got.w[3]) / 2]; const { m } = at(got.w); const ring = (R, y) => Array.from({ length: 12 }, (_, i) => [a + R * Math.cos(i / 6 * PI), y, b + R * Math.sin(i / 6 * PI)]);
    const prof = tower ? [[1.7, 0], [1.25, 14], [1.3, 19], [4.4, 23], [5, 24.6], [4.9, 28.2], [3.4, 29.4], [0.1, 29.9]] : [[1.25, 0], [0.8, 23], [0.95, 23.1], [0.95, 23.8], [0.6, 23.9]]; for (let i = 1; i < prof.length; i++) { const [p, q] = [ring(...prof[i - 1]), ring(...prof[i])]; for (let k = 0; k < 12; k++) face(m, p[k], p[(k + 1) % 12], q[(k + 1) % 12], q[k], (tower ? 1.05 : 1.2) * (0.72 + 0.4 * Math.abs(Math.cos((k + 0.5) / 6 * PI)))); }
  }
  // ── apartment blocks ──
  for (const [x, z, r] of cells(47, 1)) {
    if (r() < 0.36) continue; const [l, d] = [18 + r() * 24, 9 + r() * 2]; const lie = r() < 0.65; const [w, e] = lie ? [l, d] : [d, l]; let got = null; for (let n = 0; n < 4 && !got; n++) { const [a, b] = [x + r() * Math.max(1, 47 - w), z + r() * Math.max(1, 47 - e)]; got = room([a, a + w, b, b + e], 13, 3); } if (!got) continue;
    const { w: b } = got; const T = at(b); const { m } = T; const n = 5 + Math.floor(r() * (got.d > 34 ? 9 : 4)); const UP = 2.85; const H = n * UP + 0.5; const s = 0.82 + r() * 0.3; block(m, b, 0, H, s); const flat = b[1] - b[0] >= b[3] - b[2]; const L = flat ? b[1] - b[0] : b[3] - b[2]; const sides = flat ? [0, 1] : [2, 3]; if (r() < 0.5) sides.reverse();
    // On one side it's the walkways with everybody's doors, and on the other side it's the balconies.
    const bay = 5.4 + r(); const N = Math.floor((L - 3.4) / bay); const lamps = r() < 0.7; for (let f = 1; f < n; f++) { on(m, b, sides[0], 0.3, L - 0.3, f * UP + 1.05, f * UP + UP - 0.2, s * 0.42); on(m, b, sides[1], 0.3, L - 0.3, f * UP + 1.05, f * UP + UP - 0.15, s * 0.36); }
    for (let f = 0; f < n; f++) for (let i = 0; i < N; i++) { const u = 0.8 + i * bay; if (lamps && f && (i + f) % 2 === 0 && r() < 0.82) on(m, b, sides[0], u + 0.3, u + 0.85, f * UP + 2.25, f * UP + 2.45, 2.42 + r() * 0.12, 0.12); window2(T, b, sides[1], u + 0.6, 1.9, f * UP + 0.95, 1.15, r, 0.022); }
    for (let i = 1; i < N; i++) on(m, b, sides[1], i * bay + 0.55, i * bay + 0.75, UP, H - 0.5, s * 1.05, 0.12);
    // The stairs are at one end of it, and they've got a light on every floor. There's a tank on the roof.
    { const c = flat ? wide(b[1] - 0.2, b[1] + 3, b[2] + 1.5, b[3] - 1.5) : wide(b[0] + 1.5, b[1] - 1.5, b[3] - 0.2, b[3] + 3); if (!own.some((t) => cross(c, t, 1))) { block(m, c, 0, H + 2.6, s * 1.12); const side = flat ? 3 : 0; const cl = flat ? c[3] - c[2] : c[1] - c[0]; const lit = r() < 0.75; for (let f = 0; f < n; f++) on(m, c, side, cl / 2 - 0.5, cl / 2 + 0.5, f * UP + 1.5, f * UP + 2.5, lit ? 2.3 : s * 0.4); } const q = [b[0] + (b[1] - b[0]) * 0.3, (b[2] + b[3]) / 2]; block(m, wide(q[0] - 1.6, q[0] + 1.6, q[1] - 1.2, q[1] + 1.2), H + 0.8, H + 2.9, s * 1.1); }
    // There's a billboard on top of some of them, with nothing on it.
    if (got.d > 22 && n > 4 && r() < 0.34 && L > 22) { const y = H + 1.2; const h = 5.6; const c = flat ? wide((b[0] + b[1]) / 2 - 4.6, (b[0] + b[1]) / 2 + 4.6, b[3] - 1.2, b[3] - 0.9) : wide(b[1] - 1.2, b[1] - 0.9, (b[2] + b[3]) / 2 - 4.6, (b[2] + b[3]) / 2 + 4.6); for (let i = 0; i < 5; i++) { const u = 0.2 + i * 2.15; const p = flat ? wide(c[0] + u, c[0] + u + 0.16, c[2] - 0.8, c[2]) : wide(c[0] - 0.8, c[0], c[2] + u, c[2] + u + 0.16); block(m, p, H, y + h, s * 1.2); } const board = K.raw(); block(board, c, y, y + h, 1.5); const g = K.raw(); const big = K.raw(); for (const f of flat ? [0, 1] : [3, 2]) { on(g, c, f, 0.15, 9.05, y + 0.15, y + h - 0.15, 2.13, 0.05); on(big, c, f, 0.15, 9.05, y + 0.15, y + h - 0.15, 2.13, 0.05); on(big, c, f, 3.3, 5.9, y + 0.9, y + h - 0.7, 0, 0.12); } signs.push({ board, g, big }); }
  }
  // ── and then houses, wherever there's still room ──
  for (const [x, z, r] of cells(12.5, 2)) {
    const q = r(); if (q < 0.1) continue; const [w, d, h] = [7 + r() * 3, 6.4 + r() * 3, 4.9 + r() * 1.3]; const [a, c] = [x + r() * (12 - w), z + r() * (12 - d)]; const got = room([a, a + w, c, c + d], 0.6, 0.6); if (!got) continue; const T = at(got.w); const s = 0.75 + r() * 0.45;
    if (q > 0.93) { const [cx, cz] = [(got.w[0] + got.w[1]) / 2, (got.w[2] + got.w[3]) / 2]; for (let i = 0; i < 3; i++) { const [e, f, R, H] = [cx + (r() - 0.5) * 5, cz + (r() - 0.5) * 5, 2 + r() * 1.4, 7 + r() * 5]; const ring = (k, y) => Array.from({ length: 9 }, (_, n) => { const t = n / 9 * PI * 2; const v = R * k * (0.84 + 0.16 * Math.sin(n * 2.4 + i)); return [e + v * Math.cos(t), y, f + v * Math.sin(t)]; }); const prof = [[0.55, 2], [1, H * 0.45], [0.9, H * 0.68], [0.5, H * 0.9], [0.05, H]]; for (let j = 1; j < prof.length; j++) { const [p, o] = [ring(...prof[j - 1]), ring(...prof[j])]; for (let n = 0; n < 9; n++) face(T.m, p[n], p[(n + 1) % 9], o[(n + 1) % 9], o[n], 0.62); } } continue; }
    house(T.m, got.w, h, r, s); if (got.d > 30) for (const n of [0, 1, 2, 3]) { const L = n < 2 ? got.w[1] - got.w[0] : got.w[3] - got.w[2]; for (const u of [0.22, 0.62]) if (r() < 0.4) window2(T, got.w, n, L * u, 1.5, 3.3, 1.05, r, 0.03); }
  }

  // ── what's different later ──
  const put = (m, o = {}) => add(Object.assign(G.mesh(m), { lone: true, ...o })); const late = []; for (const T of tiles.values()) { put(T.m); if (T.late1) for (const m of T.late) if (m.parts.size) late.push(put(m, { on: false })); }
  for (const s of signs) { put(s.board); s.g = put(s.g); s.big = put(s.big, { on: false }); } for (const b of blinks) b.it = put(b.m);
  // Nothing changes that she can see: not if any of it's in the picture.
  const seen = (cam, it) => { const [x, , z, R] = it.ball; const [dx, dz] = [x - cam.x, z - cam.z]; const d = Math.hypot(dx, dz); if (d < R) return true; let a = Math.atan2(dx, -dz) - cam.yaw; while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return Math.abs(a) < 1.15 + Math.asin(Math.min(1, R / d)) ; };
  let t = 0; let next = 0;
  return { late, signs, step(E, dt, { lights = false, faces = false } = {}) {
    t += dt; for (const b of blinks) { const k = ((t + b.t) % 3.4) / 3.4; b.it.gain = k < 0.4 ? Math.sin(k / 0.4 * PI) : 0; }
    if ((next -= dt) > 0) return; next = 0.4; if (lights) { const l = late.filter((it) => !it.on && !seen(E.cam, it)); if (l.length) l[Math.floor(Math.random() * l.length)].on = true; }
    if (faces) for (const s of signs) if (s.g.on && !seen(E.cam, s.g)) { s.g.on = false; s.big.on = true; }
  } };
}
