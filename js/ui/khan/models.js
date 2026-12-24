// Things in the horror's 3D places that aren't made of boxes (places.js puts them there). Each one goes into a
// mesh at x, y, z (its bottom, or what it hangs from), turned by ry. Lengths are meters.
//
//   boot shoe glove        what people leave behind        pillow mattress blanket sleeper      beds
//   coat bag               on a hook                       payphone cord                        in the corridor
//   clockFace(G, …)        a round clock with real hands: { items, set(hours, minutes) }
import { mat4 } from './gl.js';

const TAU = Math.PI * 2;
const at = (x, y, z, ry = 0, rx = 0, rz = 0, s = 1) => { const m = mat4.at(x, y, z, ry, rx, rz, s); return (a, b, c) => [m[0] * a + m[4] * b + m[8] * c + m[12], m[1] * a + m[5] * b + m[9] * c + m[13], m[2] * a + m[6] * b + m[10] * c + m[14]]; };
const ring = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * TAU));
const pw = (v, e) => Math.sign(v) * Math.abs(v) ** e;
// A hump lying along z: flat underneath, `w` to each side of x0, `h` high.
const hump = (P, z, w, h, y = 0, { x0 = 0, n = 16, e = 0.75 } = {}) => ring(n, (t) => P(x0 + w * pw(Math.cos(t), e), y + (Math.sin(t) > 0 ? h * pw(Math.sin(t), e) : -0.003), z));
// Something round and soft from a to b, thinner or thicker at the other end.
export function limb(m, mat, a, b, r0, r1 = r0, { n = 8, sh = 1 } = {}) {
  const d = b.map((v, i) => v - a[i]); const l = Math.hypot(...d) || 1; const u = d.map((v) => v / l); const s = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const p = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]]; const k = Math.hypot(...p); for (let i = 0; i < 3; i++) p[i] /= k; const q = [u[1] * p[2] - u[2] * p[1], u[2] * p[0] - u[0] * p[2], u[0] * p[1] - u[1] * p[0]];
  const rings = [[-r0 * 0.95, r0 * 0.25], [-r0 * 0.6, r0 * 0.8], [0, r0], [l, r1], [l + r1 * 0.6, r1 * 0.8], [l + r1 * 0.95, r1 * 0.25]].map(([o, r]) => ring(n, (t) => [0, 1, 2].map((i) => a[i] + u[i] * o + (p[i] * Math.cos(t) + q[i] * Math.sin(t)) * r)));
  m.loft(mat, rings, { sh, ends: '01' });
}
// A wire, or a cable: along these points.
export function cord(m, mat, pts, r, { sh = 1, n = 5 } = {}) {
  const rings = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)]; const b = pts[Math.min(pts.length - 1, i + 1)]; const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...d) || 1; const u = d.map((v) => v / l); const s = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; const e = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]]; const k = Math.hypot(...e); const f = e.map((v) => v / k); const q = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]; return ring(n, (t) => [0, 1, 2].map((j) => p[j] + (f[j] * Math.cos(t) + q[j] * Math.sin(t)) * r)); });
  m.loft(mat, rings, { sh });
}

// ───────────────────────── on the floor ─────────────────────────
// The sole: an outline that's narrow at the waist, t thick.
const SOLE = [[-0.128, 0.012], [-0.12, 0.028], [-0.095, 0.036], [-0.05, 0.035], [0, 0.036], [0.05, 0.045], [0.09, 0.048], [0.12, 0.042], [0.142, 0.026], [0.15, 0.008]];
function sole(m, P, t, lift, mat, sh) { const up = (z) => lift * Math.max(0, (z - 0.06) / 0.09) ** 2; const line = (y) => [...SOLE.map(([z, w]) => P(w, y + up(z), z)), ...[...SOLE].reverse().map(([z, w]) => P(-w, y + up(z), z))]; m.loft(mat, [line(0), line(t)], { sh, ends: '01' }); }
// Hers are felt, with a leather band across them and fleece around the top. side: -1 left, 1 right. rz tips it over.
export function boot(m, x, y, z, ry, { side = 1, k = 1, rx = 0, rz = 0, sh = 1, slump = 0 } = {}) {
  const P = at(x, y, z, ry, rx, rz, k); const S = (a, b, c) => P(a * side, b, c); const lift = 0.022;
  sole(m, S, 0.022, lift, 'dark', 5 * sh); m.pad('dark', ...P(0, 0.012, -0.088), 0.066 * k, 0.026 * k, 0.07 * k, { ry, rx, rz, r: 0.008, sh: 6 * sh });
  const foot = [[-0.126, 0.012, 0.05], [-0.118, 0.028, 0.085], [-0.095, 0.036, 0.11], [-0.05, 0.036, 0.125], [0, 0.037, 0.105], [0.04, 0.042, 0.082], [0.08, 0.044, 0.07], [0.115, 0.038, 0.062], [0.137, 0.025, 0.046], [0.146, 0.01, 0.022]];
  m.loft('felt', foot.map(([a, w, h]) => hump(S, a, w, h, 0.022 + lift * Math.max(0, (a - 0.06) / 0.09) ** 2)), { sh, ends: '01' });
  const lean = (q) => slump * (q / 0.3) ** 2 * 0.09;
  m.loft('felt', [[0.09, 0.037, 0.058, -0.055], [0.13, 0.041, 0.054, -0.058], [0.18, 0.046, 0.053, -0.06], [0.23, 0.05, 0.055, -0.062], [0.265, 0.052, 0.057, -0.063]].map(([b, a, c, o]) => ring(18, (t) => S(a * Math.cos(t) + lean(b), b, o + c * Math.sin(t)))), { sh });
  // The fleece, and it's dark down inside.
  const cuff = [[0.25, 1.02], [0.262, 1.22], [0.285, 1.27], [0.303, 1.16], [0.305, 0.95], [0.285, 0.84], [0.2, 0.7]]; const wool = (t, j) => 1 + 0.035 * Math.sin(t * 9 + j * 2.1);
  m.loft('fleece', cuff.map(([b, q], j) => ring(18, (t) => S(0.052 * q * wool(t, j) * Math.cos(t) + lean(b), b, -0.063 + 0.057 * q * wool(t, j) * Math.sin(t)))), { sh: cuff.map(([, q]) => (q < 0.8 ? 0.12 : 1.15 * sh)) });
  m.tri('black', ...[0, 6, 12].map((i) => S(0.05 * Math.cos(i / 18 * TAU) + lean(0.2), 0.205, -0.063 + 0.055 * Math.sin(i / 18 * TAU))), [0, 0], [0, 0], [0, 0]);
  // The band goes over the instep and under, and there's a seam up the front.
  m.loft('leather', [-0.014, -0.012, 0.012, 0.014].map((o, j) => hump(S, 0.022 + o, 0.0405 + (j % 3 ? 0.003 : 0), 0.0945 + (j % 3 ? 0.003 : 0) - o * 0.5, 0.02)), { sh: 1.5 * sh });
  cord(m, 'leather', [[0.128, 0.05, 0.128], [0.1, 0.09, 0.1], [0.06, 0.107, 0.06]].map(([, b, c]) => S(0, b, c)), 0.003, { sh: 2 * sh }); cord(m, 'leather', [0.13, 0.17, 0.21, 0.25].map((b) => S(lean(b), b, -0.004 - (b - 0.13) * 0.03)), 0.003, { sh: 2 * sh });
}
// A school shoe: low, with a strap over it.
export function shoe(m, x, y, z, ry, { side = 1, k = 1, rx = 0, rz = 0, sh = 1 } = {}) {
  const P = at(x, y, z, ry, rx, rz, k); const S = (a, b, c) => P(a * side, b, c);
  sole(m, S, 0.014, 0.004, 'dark', 5 * sh); m.pad('dark', ...P(0, 0.009, -0.09), 0.062 * k, 0.018 * k, 0.062 * k, { ry, rx, rz, r: 0.005, sh: 6 * sh });
  // An outline at each height, from the sole up to the opening, which is only over the back half of it.
  const up = [[0, 1, 0], [0.018, 1.04, 0], [0.034, 0.98, 0], [0.046, 0.86, 0.004]]; const line = (b, q) => { const f = (z0) => (z0 > 0.02 ? b * (1 - 0.32 * Math.min(1, (z0 - 0.02) / 0.12)) : b * (1 + 0.22 * Math.min(1, (-0.02 - z0) / 0.1))); return [...SOLE.map(([z0, w]) => S(w * q, 0.013 + f(z0), z0 * (0.94 + 0.06 * q))), ...[...SOLE].reverse().map(([z0, w]) => S(-w * q, 0.013 + f(z0), z0 * (0.94 + 0.06 * q)))]; };
  m.loft('leather', up.map(([b, q]) => line(b, q)), { sh: 1.2 * sh, ends: '1' });
  const hole = (b, q) => ring(16, (t) => S(0.026 * q * Math.cos(t), b + 0.014 + (Math.sin(t) < 0 ? 0.012 * -Math.sin(t) : 0), -0.052 + 0.052 * q * Math.sin(t)));
  m.loft('leather', [hole(0.0455, 1.12), hole(0.053, 1.06), hole(0.05, 0.96)], { sh: 1.9 * sh }); m.loft('black', [hole(0.05, 0.97), hole(0.049, 0.02)], { sh: 1 });
  m.loft('leather', [-0.008, 0.012].map((o) => ring(10, (t) => { const a = t / TAU; const e = -0.042 + a * 0.084; return S(e, 0.013 + 0.052 * Math.sqrt(Math.max(0, 1 - (e / 0.047) ** 2)) + (a > 0.5 ? 0.0 : 0.002), 0.012 + o); })), { sh: 2 * sh });
}
export function pair(m, make, x, y, z, ry, { gap = 0.115, splay = 0.12, ...o } = {}) { const [c, s] = [Math.cos(ry), Math.sin(ry)]; for (const e of [-1, 1]) make(m, x + c * e * gap / 2, y, z - s * e * gap / 2, ry + e * splay, { ...o, side: e }); }
// Somebody's glove, palm down, with snow on the back of it.
export function glove(m, x, y, z, ry, { sh = 1, k = 1, mat = 'leather' } = {}) {
  const P = at(x, y, z, ry, 0, 0, k); m.pad(mat, ...P(0, 0.018, 0), 0.088 * k, 0.03 * k, 0.1 * k, { ry, r: 0.013, sh, puff: 0.004 });
  for (let i = 0; i < 4; i++) { const a = -0.033 + i * 0.022; const l = [0.055, 0.07, 0.074, 0.062][i]; limb(m, mat, P(a, 0.016, -0.045), P(a * 1.25, 0.011 - (i === 1 ? 0.004 : 0), -0.052 - l), 0.0105, 0.009, { sh }); }
  limb(m, mat, P(0.04, 0.016, 0.02), P(0.078, 0.011, -0.03), 0.012, 0.01, { sh }); m.loft(mat, [0.046, 0.06, 0.1].map((c, j) => ring(14, (t) => P((0.034 + j * 0.004) * Math.cos(t), 0.019 + 0.017 * Math.sin(t), c))), { sh: 0.8 * sh, ends: '1' });
}

// ───────────────────────── beds ─────────────────────────
export const pillow = (m, x, y, z, ry = 0, { w = 0.6, d = 0.36, sh = 1.35 } = {}) => m.pad('cloth', x, y + 0.045, z, w, 0.075, d, { ry, r: 0.036, puff: 0.035, sh, foot: 0.75 });
export const mattress = (m, x, y, z, w, h, d, o = {}) => m.pad('cloth', x, y + h / 2, z, w, h, d, { r: 0.035, foot: 0.7, ...o });
// Somebody lying on her side with the covers over her head. `w` toward the feet, which are at +z.
export function sleeper(m, x, y, z, { sh = 0.8, k = 1 } = {}) {
  const P = at(x, y, z, 0, 0, 0, k); const body = [[0.9, 0.05, 0.02, 0.02], [0.86, 0.12, 0.1, 0.03], [0.78, 0.15, 0.13, 0.04], [0.6, 0.15, 0.115, 0.06], [0.38, 0.17, 0.13, 0.09], [0.2, 0.19, 0.17, 0.07], [0.02, 0.23, 0.235, 0.0], [-0.16, 0.215, 0.215, -0.03], [-0.34, 0.21, 0.19, -0.03], [-0.52, 0.225, 0.255, -0.01], [-0.64, 0.19, 0.22, 0.0], [-0.72, 0.15, 0.165, 0.01], [-0.84, 0.15, 0.19, 0.02], [-0.96, 0.13, 0.155, 0.02], [-1.03, 0.08, 0.08, 0.02], [-1.05, 0.03, 0.02, 0.02]];
  m.loft('cloth', body.map(([c, w, h, o], j) => { const r = hump((a, b, q) => P(a, b, q), c, w + 0.04, h, 0, { x0: o, n: 22, e: 0.95 }); return r.map((p, i) => [p[0] + 0.006 * Math.sin(i * 1.7 + j * 2.3), p[1] + 0.005 * Math.sin(i * 2.9 + j), p[2]]); }), { sh, ends: '01' });
}

// ───────────────────────── on a hook ─────────────────────────
// A winter coat. y is the hook. Its back's to the wall, which is behind it at local z = 0.
export function coat(m, x, y, z, ry, { sh = 0.55, k = 1 } = {}) {
  const P = at(x, y, z, ry, 0, 0, k); const n = 26; const back = (c) => Math.max(0.006, c);
  const cut = [[-0.02, 0.04, 0.03, 0], [-0.05, 0.085, 0.042, 0], [-0.085, 0.15, 0.05, 0], [-0.13, 0.19, 0.056, 0.02], [-0.25, 0.185, 0.062, 0.05], [-0.42, 0.18, 0.066, 0.09], [-0.62, 0.2, 0.074, 0.13], [-0.8, 0.225, 0.084, 0.16], [-0.9, 0.235, 0.088, 0.17], [-0.905, 0.21, 0.07, 0.17]];
  m.loft('cloth', cut.map(([b, w, d, f]) => ring(n, (t) => { const q = 1 + f * Math.sin(t * 7 + b * 2.4) * 0.8; return P(w * q * Math.cos(t), b, back(0.05 + d * q * Math.sin(t))); })), { sh: cut.map(([b]) => sh * (b < -0.6 ? 0.8 : 1)), ends: '01' });
  for (const s of [-1, 1]) { limb(m, 'cloth', P(s * 0.17, -0.14, 0.055), P(s * 0.222, -0.38, 0.05), 0.05, 0.047, { n: 10, sh: sh * 0.92 }); limb(m, 'cloth', P(s * 0.222, -0.38, 0.05), P(s * 0.216, -0.62, 0.062), 0.047, 0.043, { n: 10, sh: sh * 0.92 }); m.loft('fleece', [-0.6, -0.61, -0.65, -0.66].map((b, j) => ring(12, (t) => P(s * 0.216 + (j === 0 || j === 3 ? 0.036 : 0.054) * Math.cos(t), b, 0.062 + (j === 0 || j === 3 ? 0.036 : 0.052) * Math.sin(t)))), { sh: 0.9, ends: '01' }); }
  // A fur collar, the front of it, and its buttons.
  m.loft('fleece', [[-0.004, 0.05], [-0.02, 0.095], [-0.06, 0.13], [-0.1, 0.135], [-0.115, 0.1]].map(([b, w]) => ring(16, (t) => P(w * Math.cos(t) * (1 + 0.04 * Math.sin(t * 9)), b - 0.02 * Math.max(0, Math.sin(t)), back(0.055 + w * 0.52 * Math.sin(t))))), { sh: 0.95, ends: '01' });
  cord(m, 'dark', [[0.012, -0.12, 0.125], [0.014, -0.3, 0.122], [0.012, -0.5, 0.127], [0.01, -0.7, 0.137], [0.012, -0.895, 0.143]].map((p) => P(...p)), 0.0035, { sh: 2 }); for (let i = 0; i < 4; i++) m.tube('iron', ...P(-0.025, -0.2 - i * 0.14, 0.12 + i * 0.004), 0.009, 0.008, { axis: 'z', ry, seg: 8, sh: 4 });
}
// A school satchel hanging by its strap.
export function bag(m, x, y, z, ry, { sh = 0.9 } = {}) {
  const P = at(x, y, z, ry); m.pad('leather', ...P(0, -0.5, 0.062), 0.3, 0.26, 0.1, { ry, r: 0.022, sh }); m.pad('leather', ...P(0, -0.46, 0.1), 0.312, 0.19, 0.05, { ry, r: 0.018, sh: sh * 1.3 });
  for (const s of [-0.085, 0.085]) { m.pad('leather', ...P(s, -0.52, 0.127), 0.022, 0.15, 0.01, { ry, r: 0.004, sh: sh * 0.7 }); m.pad('iron', ...P(s, -0.565, 0.133), 0.03, 0.024, 0.008, { ry, r: 0.003, sh: 4 }); }
  for (const s of [-1, 1]) cord(m, 'leather', [[s * 0.004, 0, 0.04], [s * 0.04, -0.1, 0.045], [s * 0.1, -0.24, 0.05], [s * 0.142, -0.4, 0.056]].map((p) => P(...p)), 0.009, { sh: sh * 0.8, n: 6 });
}

// ───────────────────────── a payphone ─────────────────────────
// x, z: the wall it's on, and the middle of it is at 1.36. off: the handset's hanging down on its cord.
export function payphone(m, x, z, ry, { off = false } = {}) {
  const P = at(x, 1.36, z, ry); const b = (mat, a, y, c, w, hh, d, o = {}) => m.pad(mat, ...P(a, y, c), w, hh, d, { ry, r: 0.012, ...o });
  b('enamel', 0, 0, 0.075, 0.3, 0.44, 0.15, { sh: 1, r: 0.028 }); b('iron', 0.045, 0.135, 0.152, 0.17, 0.1, 0.014, { sh: 1.4 }); m.box('dark', ...P(0.045, 0.14, 0.1605), 0.13, 0.05, 0.002, { ry, sh: 9, faces: 's' });
  for (let i = 0; i < 12; i++) b('white', -0.0 + (i % 3) * 0.045, 0.045 - Math.floor(i / 3) * 0.04, 0.155, 0.032, 0.026, 0.014, { sh: 0.85, r: 0.005 });
  b('iron', 0.075, -0.155, 0.15, 0.09, 0.06, 0.012, { sh: 1.5 }); m.box('black', ...P(0.075, -0.155, 0.157), 0.062, 0.036, 0.003, { ry, faces: 's' }); b('iron', -0.02, 0.2, 0.15, 0.05, 0.012, 0.012, { sh: 4, r: 0.004 });
  // The hook, and whatever's on it.
  for (const y of [0.1, -0.1]) b('iron', -0.1, y - 0.02, 0.16, 0.04, 0.014, 0.05, { sh: 2.4, r: 0.005 });
  const handset = (Q) => { limb(m, 'dark', Q(0, 0.075, 0.03), Q(0, -0.075, 0.03), 0.015, 0.015, { n: 10, sh: 9 }); for (const s of [-1, 1]) m.loft('dark', [[-0.006, 0.6], [-0.004, 0.95], [0.012, 1], [0.028, 0.72]].map(([c, q]) => ring(14, (t) => Q(0.029 * q * Math.cos(t), s * 0.092 + 0.029 * q * Math.sin(t), c))), { sh: 10, ends: '01' }); };
  const from = P(-0.1, -0.215, 0.09);
  if (off) { const y = -0.78; const Q = at(...P(-0.09, y, 0.085), ry + 0.7, 0, 0.12); handset(Q); const end = Q(0, -0.12, 0.01); const pts = Array.from({ length: 25 }, (_, i) => { const t = i / 24; const s = t * t * (3 - 2 * t); const w = 0.006 * Math.sin(i * 2.6); return [from[0] + (end[0] - from[0]) * s + w, from[1] + (end[1] - 0.16 * Math.sin(Math.PI * t) - from[1]) * t, from[2] + (end[2] - from[2]) * s + 0.006 * Math.cos(i * 2.6)]; }); cord(m, 'dark', pts, 0.0055, { sh: 7 }); } else { handset(at(...P(-0.1, 0, 0.165), ry)); const pts = Array.from({ length: 21 }, (_, i) => { const t = i / 20; const q = P(-0.1 + 0.02 * Math.sin(i * 2.4) * 0.3, -0.12 - 0.2 * Math.sin(Math.PI * t) - 0.09 * t, 0.17 - 0.08 * t); return q; }); cord(m, 'dark', pts, 0.0055, { sh: 7 }); }
  // A shelf under it, with a telephone book.
  b('wood', 0, -0.3, 0.1, 0.36, 0.022, 0.2, { sh: 1.8, r: 0.006 }); for (const s of [-1, 1]) b('wood', s * 0.13, -0.345, 0.06, 0.02, 0.07, 0.11, { sh: 1.2, r: 0.004 }); b('paper', 0.07, -0.265, 0.105, 0.15, 0.045, 0.16, { sh: 0.8, r: 0.004 });
}

// ───────────────────────── a clock ─────────────────────────
// Round, with hands. bells: it's an alarm clock and it stands on its feet; without them it's on a wall. r: how big.
// Its middle's at x, y, z, and it faces the way ry does.
export function clockFace(G, make, x, y, z, ry, { r = 0.07, bells = true } = {}) {
  const m = make(); const P = at(x, y, z, ry); const d = bells ? r * 0.8 : r * 0.28;
  m.loft('enamel', [[-d, 0.86], [-d * 0.8, 0.98], [0.002, 1], [0.006, 1.06], [0.012, 1.05], [0.013, 0.97], [0.004, 0.95]].map(([c, q]) => ring(24, (t) => P(r * q * Math.cos(t), r * q * Math.sin(t), c))), { sh: 0.9, ends: '0' });
  m.loft('white', [0.96, 0.02].map((q) => ring(24, (t) => P(r * q * Math.cos(t), r * q * Math.sin(t), 0.004))), { sh: 0.85 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const big = i % 3 === 0; const q = at(...P(Math.sin(a) * r * 0.82, Math.cos(a) * r * 0.82, 0.0055), ry, 0, -a); const [w, h] = [r * (big ? 0.07 : 0.035), r * (big ? 0.2 : 0.12)]; m.quad('black', q(-w / 2, -h / 2, 0), q(w / 2, -h / 2, 0), q(w / 2, h / 2, 0), q(-w / 2, h / 2, 0)); }
  if (bells) {
    for (const s of [-1, 1]) { const a = s * 0.62; const c = [Math.sin(a) * r * 1.32, Math.cos(a) * r * 1.32]; const Q = at(...P(c[0], c[1], -d * 0.4), ry, 0, -a); m.loft('iron', [[-0.12, 0.98], [0, 1], [0.24, 0.82], [0.4, 0.5], [0.46, 0.1]].map(([b, q]) => ring(14, (t) => Q(r * 0.42 * q * Math.cos(t), r * b, r * 0.42 * q * Math.sin(t)))), { sh: 4.5, ends: '01' }); limb(m, 'iron', P(Math.sin(a) * r * 0.95, Math.cos(a) * r * 0.95, -d * 0.4), P(c[0], c[1], -d * 0.4), r * 0.06, r * 0.06, { n: 6, sh: 3 }); limb(m, 'iron', P(s * r * 0.6, -r * 0.75, -d * 0.4), P(s * r * 0.8, -r * 1.22, -d * 0.3), r * 0.07, r * 0.05, { n: 6, sh: 3 }); }
    limb(m, 'iron', P(0, r, -d * 0.4), P(0, r * 1.62, -d * 0.4), r * 0.035, r * 0.035, { n: 5, sh: 4 }); limb(m, 'iron', P(-r * 0.09, r * 1.62, -d * 0.4), P(r * 0.09, r * 1.62, -d * 0.4), r * 0.07, r * 0.07, { n: 6, sh: 4 });
  }
  const hand = (l, w) => { const h = make(); h.box('black', 0, r * l / 2 - r * 0.08, 0, r * w, r * l, 0.0015, { faces: 'sn' }); return G.mesh(h); };
  const hour = hand(0.58, 0.1); const minute = hand(0.88, 0.065); const mid = P(0, 0, 0.0075); const mid2 = P(0, 0, 0.0095);
  const set = (h, mm) => { const a = ((h % 12) + mm / 60) / 12 * TAU; const b = (mm / 60) * TAU; hour.m = mat4.at(...mid, ry, 0, -a); minute.m = mat4.at(...mid2, ry, 0, -b); };
  set(3, 10);
  return { items: [G.mesh(m), hour, minute], set };
}
