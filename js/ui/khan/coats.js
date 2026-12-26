// The church on night 14 of Agnes Khan's horror (docs/khan/HORROR16.md): it's whole, its lamps are on, and 94 coats hang in it. left.js puts it in the village.
//
//   church(G, C0) → { items, walls, lamps, coats, last, inside(x, z), at(a, c), burn(yes), … }     C0: { x, z, ry, y }, where its back wall is, and how high its floor is
//
// In its own meters the back wall with the window is at c = 0, and its door is at c = 10. COATS is how many there have to be, and hang() counts them.
// A coat never looks as if somebody's in it: it hangs by its loop, the shoulders have fallen in, and there's nothing over the collar.
import { mesh, textures } from './places.js';
import { at } from './models.js';
import { skin, block, dice, noise } from './shape.js';
import { on } from './gear.js';
import { stuff } from './cloth.js';

const TAU = Math.PI * 2; const PI = Math.PI; const clamp = (v, a, b) => Math.max(a, Math.min(b, v)); const mix = (a, b, t) => a + (b - a) * t; const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const COATS = 94; export const CW = 6.2; export const CL = 10; const E = 3.1; const RISE = 2.1;
// The openings: [from, to, from how high, up to how high]. In the walls at the sides they're over the coats.
export const WINDOW = [-0.575, 0.575, 1.02, 2.12]; const DOOR = [-0.8, 0.8, 0, 2.35]; const SIDE = [[-3.1, -2.1, 2.02, 2.86], [0.6, 1.6, 2.02, 2.86]];

// ───────────────────────── a coat ─────────────────────────
// What it's made of, how light that is, how long it is for how wide, and how thick. The padded ones are what everybody works in.
const KINDS = [['wool', 0.62, 1, 1], ['padded', 0.85, 0.72, 1.35], ['felt', 0.95, 1.08, 1.1], ['wool', 1.05, 0.95, 1], ['leather', 1.1, 0.86, 0.9], ['cotton', 0.62, 0.92, 0.85], ['padded', 0.5, 0.78, 1.3], ['felt', 0.55, 1.15, 1.15]];
// On a hook: the loop's at 0, 0, and the wall's behind it at c = -0.05. k: 1 is a grown man's, 0.45 is a child's.
function hung(m, P, i, k = 1, { fine = true, vs = null } = {}) {
  const [mat, sh, long, fat] = KINDS[i % KINDS.length]; stuff(mat, m); const L = 1.02 * long * k; const W = 0.23 * (0.55 + 0.45 * k) * (0.94 + 0.12 * dice(i, 3)); const D = 0.062 * fat * (0.6 + 0.4 * k); const n = 5 + (i % 3); const a0 = dice(i, 5) * TAU; const lean = (dice(i, 7) - 0.5) * 0.05;
  // It's pulled together at the top, it's widest where the shoulders have come down to, and it opens a bit toward the bottom.
  const wide = (v) => mix(0.045, 1, ease(v / 0.3) ** 0.8) * (1 - 0.13 * ease((v - 0.2) / 0.3) + 0.16 * ease((v - 0.5) / 0.5)); const deep = (v) => mix(0.42, 1, ease(v / 0.3)) * (1 + 0.3 * v);
  const body = (u, v) => { const t = u * TAU; const f = ease(v * 1.6) * (0.16 * Math.cos(t * n + a0 + v * 0.8) + 0.07 * Math.cos(t * 3 + a0 * 2)); const [c, s] = [Math.sin(t), Math.cos(t)]; const r = 1 + f * (0.45 + 0.55 * Math.abs(s)); return [W * wide(v) * c * r + lean * v, 0.02 - L * v - 0.012 * Math.cos(t * 2 + a0) * v, D * deep(v) * (s * r + 0.55) + 0.004]; };
  // It's darker in the folds, down where the front comes together, and under it.
  const dim = (u, v) => { const t = u * TAU; const g = Math.cos(t * n + a0 + v * 0.8); const front = Math.min(1, Math.abs(((u + 0.5) % 1) - 0.5 - 0.035) / 0.03); return sh * (0.72 + 0.28 * g * ease(v * 1.6)) * (0.45 + 0.55 * front) * (0.62 + 0.38 * ease(v / 0.16)) * (v > 0.99 ? 0.75 : 1); };
  skin(m, mat, P, body, 0, 0, { us: fine ? [0, 0.035, 0.1, 0.19, 0.27, 0.36, 0.5, 0.64, 0.73, 0.81, 0.9, 0.97, 1] : [0, 0.035, 0.14, 0.27, 0.5, 0.73, 0.86, 0.97, 1], vs: vs || (fine ? [0, 0.06, 0.14, 0.24, 0.42, 0.62, 0.82, 1] : [0, 0.09, 0.22, 0.5, 1]), round: false, sh: dim, uv: (u, v) => [u * W * 5, v * L] });
  // The sleeves. They've come around to the front a bit, and they're empty, so they're flat.
  for (const s of [-1, 1]) { const Q = (u, v) => { const t = u * TAU; const y = mix(0.2, 0.2 + 0.62 * k, v); const r = mix(0.062, 0.042, v) * (0.55 + 0.45 * k); const b = 0.02 * Math.sin(v * 5 + a0 + s); return [s * (W * mix(0.72, 0.88, ease(v * 1.5)) + b) + Math.sin(t) * r + lean * y, 0.02 - y * (0.75 + 0.25 * long), D * 1.75 + 0.012 * v + Math.cos(t) * r * 0.42]; }; skin(m, mat, P, Q, fine ? 6 : 4, fine ? 4 : 2, { sh: (u, v) => sh * (0.78 + 0.3 * Math.cos(u * TAU)) * (0.7 + 0.3 * ease(v * 3)) * (v === 1 ? 0.55 : 1), uv: (u, v) => [u * 0.3, v * 0.6 * k] }); }
  // The collar's a strip that has fallen forward. Every third one's got fur on it.
  const fur = i % 3 === 0 || i % KINDS.length === 2; const cm = fur ? 'fleece' : mat; const cr = (fur ? 0.03 : 0.016) * (0.6 + 0.4 * k); skin(m, cm, P, (u, v) => { const t = mix(-1.9, 1.9, u); const y = -0.035 - 0.07 * k * Math.cos(t) ** 2 - (1 - Math.cos(t)) * 0.004; return [W * 0.52 * Math.sin(t), y - v * 0.06 * (0.6 + 0.4 * k), D * (0.75 + 0.95 * Math.cos(t)) + 0.02 + cr * Math.sin(v * PI)]; }, fine ? 6 : 4, 2, { sh: fur ? 0.8 : sh * 1.18 });
  if (fine && !vs && mat !== 'leather') for (let j = 0; j < 3; j++) { const v = 0.3 + j * 0.19; const [a, b, c] = body(0.012, v); m.box('iron', ...P(a, b, c + 0.004), 0.014, 0.014, 0.006, { ry: 0, sh: 1.8, faces: 'snewt' }); }
}
// Over something that's l wide and has its edge at 0, 0: half of it's in front and half of it's behind. a: across, along the edge. It's folded once, the way that somebody does it who's in a hurry.
function thrown(m, P, i, k = 1, { back = 0.42, t = 0.03 } = {}) {
  const [mat, sh, long, fat] = KINDS[i % KINDS.length]; stuff(mat, m); const L = 1.0 * long * k; const W = 0.27 * (0.5 + 0.5 * k); const h = 0.012 * fat; const skew = (dice(i, 11) - 0.5) * 0.12; const n = 2 + (i % 2); const a0 = dice(i, 13) * TAU; const front = L * (1 - back); const arc = (t / 2 + h) * PI;
  const line = (s) => { if (s < front) return [-(front - s), t / 2 + h]; if (s < front + arc) { const q = (s - front) / arc * PI; return [Math.sin(q) * (t / 2 + h), Math.cos(q) * (t / 2 + h)]; } return [-(s - front - arc), -(t / 2 + h)]; };
  const f = (u, v) => { const s = v * (L + arc); const [y, c] = line(s); const o = c > 0 ? 1 : -1; const w = ease(Math.abs(y) / 0.3) * 0.02 * Math.cos(u * TAU * n + a0 + s * 2); return [(u - 0.5) * 2 * W * (1 - 0.12 * Math.sin(v * PI)) + skew * y, y - 0.02 * noise(u * 3 + i, 1, 3) * (v < 0.02 || v > 0.98 ? 1 : 0), c + o * Math.max(0, w + 0.008)]; }; const at2 = [0, front * 0.5, front * 0.88, front, front + arc * 0.5, front + arc, front + arc + L * back * 0.3, L + arc].map((s) => s / (L + arc));
  const dim = (u, v) => sh * (0.82 + 0.2 * Math.cos(u * TAU * n + a0)) * (u < 0.01 || u > 0.99 || v > 0.99 || v < 0.01 ? 0.6 : 1); skin(m, mat, P, f, 8, 0, { vs: at2, sh: dim, uv: (u, v) => [u * 0.5, v * L] });
  for (const s of [-1, 1]) { if (s > 0 && i % 2) continue; skin(m, mat, P, (u, v) => { const q = u * TAU; const y = -mix(0.05, 0.05 + 0.52 * k, v); return [s * W * 0.62 + Math.sin(q) * mix(0.055, 0.04, v) + skew * y, y, t / 2 + h + 0.03 + Math.cos(q) * 0.016]; }, 5, 3, { sh: (u, v) => sh * (0.8 + 0.3 * Math.cos(u * TAU)) * (v === 1 ? 0.5 : 1), uv: (u, v) => [u * 0.3, v * 0.5] }); }
  skin(m, i % 3 ? mat : 'fleece', P, (u, v) => { const x = (u - 0.5) * 2 * W * 0.6; const [y, c] = line(front * 0.02 + 0.07 * v); return [x + skew * y, y - 0.03 * Math.cos((u - 0.5) * PI), c + 0.014 + 0.012 * Math.sin(v * PI)]; }, 5, 1, { sh: sh * 1.15 });
}
// One felt boot. Its toe's toward +c.
function felt(m, P, k = 1, sh = 0.9, tip = 0) {
  const R = [[0, 0.33, -0.01, 0.062, 0.066], [0, 0.2, -0.01, 0.055, 0.06], [0, 0.1, 0, 0.05, 0.062], [0, 0.055, 0.035, 0.05, 0.085], [0, 0.004, 0.05, 0.052, 0.125]]; const Q = on(P, 0, tip ? 0.055 * k : 0, 0, 0, 0, tip, k);
  skin(m, 'felt', Q, (u, v) => { const j = v * 4; const i = Math.min(3, Math.floor(j)); const w = j - i; const [, y, c, a, b] = R[i].map((q, e) => mix(q, R[i + 1][e], w)); const t = u * TAU; return [a * Math.sin(t), y, c + b * Math.cos(t)]; }, 7, 4, { sh: (u, v) => sh * (v === 0 ? 1.25 : 0.8 + 0.2 * Math.cos(u * TAU)) }); m.tri('black', ...[0, 2.1, 4.2].map((t) => Q(0.06 * Math.sin(t), 0.315, -0.01 + 0.064 * Math.cos(t))), [0, 0], [1, 0], [1, 1]);
}

// ───────────────────────── the fire ─────────────────────────
// Pictures of flames, for the material that has the moving noise in it (mode 2 in gl.js): it's solid at the bottom, and further up it's only grains, and fewer and fewer of them.
const FLAMES = 4; const SOOT = [0.09, 0.09, 0.09];
const flame = (j) => { const name = `flame${j}`; const T = textures(name); if (T.canvas) return name; const [W, H] = [64, 128]; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const im = g.createImageData(W, H);
  for (let y = 0; y < H; y++) { const t = (H - 0.5 - y) / H; const bend = (noise(t * 3.4, j * 7, 3) - 0.5) * 0.9 * t; for (let x = 0; x < W; x++) { const X = (x + 0.5) / W * 2 - 1 - bend; const top = Math.max(0, 1 - Math.abs(X) ** 1.7) * (0.22 + 1.1 * noise(X * 3.8 + j * 11, t * 1.6, 7)); const k = (top - t) / (0.08 + 0.42 * t) + (noise(X * 5 + j * 5, t * 9, 9) - 0.5) * 1.7 * t; im.data.set([255, 255, 255, dice(x, y, 11 + j) < ease(k) * (1 - 0.8 * ease(t * 3) * ease((0.33 - noise(X * 5.5 + j * 9, t * 3.2, 13)) * 7)) * ease((t - 0.14 * X * X - 0.12 * noise(X * 6 + j * 3, 1, 4)) * 11 + 0.5) ? 255 : 0], (y * W + x) * 4); } }
  g.putImageData(im, 0, 0); Object.assign(T, { canvas: c, data: null, mode: 2, gain: 0.95, bump: 0, once: false }); return name; };

// ───────────────────────── where they are ─────────────────────────
// Whoever came in with somebody hung theirs up next to them, so the small ones are in between the big ones. → [[a, b, c, which way it faces, how big, on what], …], 94 of them.
function places() {
  const L = []; const rows = (n, f) => { for (let i = 0; i < n; i++) L.push(f(i)); }; const size = (i, s) => { const q = dice(i, s); return q < 0.24 ? 0.45 + dice(i, s + 1) * 0.24 : q < 0.36 ? 0.76 : 0.88 + dice(i, s + 2) * 0.17; };
  for (const s of [-1, 1]) rows(30, (i) => { const k = size(i, 21 + s); return [s * (CW / 2 - 0.13), hookAt(k), 0.72 + i * 0.295, -s * PI / 2, k, 'hook']; });
  for (const s of [-1, 1]) rows(3, (i) => { const k = [0.96, 0.52, 1.03][i]; return [s * (1.2 + i * 0.36), hookAt(k), CL - 0.13, PI, k, 'hook']; });
  for (const s of [-1, 1]) rows(4, (i) => { const k = [1.02, 0.9, 0.48, 0.98][i]; return [s * (1.02 + i * 0.4), hookAt(k), 0.13, 0, k, 'hook']; });
  for (let i = 0; i < 16; i++) { const p = PEWS[[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 1, 2, 4, 7, 8, 9][i]]; const twice = [1, 2, 4, 7, 8, 9].includes([0, 1, 2, 3, 4, 5, 6, 7, 8, 9][i]) || i > 9; L.push([p[0] + (i > 9 ? 0.42 : twice ? -0.4 : (dice(i, 41) - 0.5) * 0.8), 0.9, p[1] + 0.165, 0, size(i, 43), 'pew']); }
  for (let i = 0; i < 4; i++) L.push([[-2.2, -1.35, 1.25, 2.15][i], 0.86, 2.2, 0, [0.98, 0.5, 1.04, 0.92][i], 'rail']); return L;
}
const hookAt = (k) => 0.98 + 0.68 * k; // the small ones hang where somebody small can get at them
const PEWS = [3.4, 4.55, 5.7, 6.85, 8].flatMap((c) => [[-1.5, c], [1.5, c]]); const LONG = 1.86;

export function church(G, C0) {
  const O = at(C0.x, C0.y, C0.z, C0.ry); const back = (x, z) => { const [dx, dz] = [x - C0.x, z - C0.z]; const [c, s] = [Math.cos(C0.ry), Math.sin(C0.ry)]; return [dx * c - dz * s, dx * s + dz * c]; }; const items = []; const walls = []; const H = CL / 2;
  const put = (m, mat, a, b, c, w, h, d, o = {}) => { const [x, y, z] = O(a, b, c); m.box(mat, x, y, z, w, h, d, { ...o, ry: C0.ry + (o.ry || 0) }); }; const solid = (a, c, hw, hd) => { const [x, , z] = O(a, 0, c); walls.push({ x, z, hw, hd, ry: C0.ry }); };
  // Walls, one box for each piece in between the openings.
  const m = mesh(); const side = (len, ang, a0, c0, holes, doors = []) => { const X = [...new Set([-len / 2, len / 2, ...holes.flatMap((o) => [o[0], o[1]])])].sort((p, q) => p - q); for (let i = 0; i < X.length - 1; i++) { const [x0, x1] = [X[i], X[i + 1]]; const mid = (x0 + x1) / 2; let y = -0.6; const add = (y0, y1) => { if (y1 - y0 < 0.01) return; const [a, c] = [a0 + mid * Math.cos(ang), c0 - mid * Math.sin(ang)]; put(m, 'plank', a, (y0 + y1) / 2, c, x1 - x0, y1 - y0, 0.16, { ry: ang, faces: 'ewtb', sh: 1.05 }); const k = m.scale.plank || 1; for (const s of [-1, 1]) { const Q = (x, y) => O(a0 + x * Math.cos(ang) + s * 0.08 * Math.sin(ang), y, c0 - x * Math.sin(ang) + s * 0.08 * Math.cos(ang)); const [l, r] = s > 0 ? [x0, x1] : [x1, x0]; m.quad('plank', Q(l, y0), Q(r, y0), Q(r, y1), Q(l, y1), { uv: [s * l / k + 9.3, y0 / k + 3, s * r / k + 9.3, y1 / k + 3], sh: 1.05 }); } }; for (const o of holes.filter((h) => h[0] < mid && h[1] > mid)) { add(y, o[2]); y = o[3]; } add(y, E); if (!doors.some((o) => o[0] < mid && o[1] > mid)) { const [a, c] = [a0 + mid * Math.cos(ang), c0 - mid * Math.sin(ang)]; const [x, , z] = O(a, 0, c); walls.push({ x, z, hw: (x1 - x0) / 2, hd: 0.1, ry: C0.ry + ang }); } } };
  side(CW, PI, 0, 0, [WINDOW.map((v) => v)]); side(CW, 0, 0, CL, [DOOR], [DOOR]); for (const s of [-1, 1]) side(CL, s * PI / 2, s * CW / 2, H, SIDE);
  // Both ends go up to a point, and the roof has snow on it.
  for (const c of [0, CL]) { const t = [[-CW / 2, E, c], [CW / 2, E, c], [0, E + RISE, c]].map((p) => O(...p)); m.tri('shed', ...t, [0, 0], [3.6, 0], [1.8, 1.2], 0.9); }
  for (const s of [-1, 1]) { const A = (a, b, c) => O(s * a, b, c); const [r0, r1, e] = [-0.45, CL + 0.45, CW / 2 + 0.45]; const y1 = E - 0.29; m.quad('shed', A(0, E + RISE, r0), A(e, y1, r0), A(e, y1, r1), A(0, E + RISE, r1), { sh: 0.75 }); m.quad('snow', A(0, E + RISE + 0.2, r0), A(e, y1 + 0.18, r0), A(e, y1 + 0.18, r1), A(0, E + RISE + 0.2, r1)); m.quad('snow', A(e, y1, r0), A(e, y1 + 0.18, r0), A(e, y1 + 0.18, r1), A(e, y1, r1), { sh: 0.9 }); for (const r of [r0, r1]) m.quad('snow', A(0, E + RISE, r), A(e, y1, r), A(e, y1 + 0.18, r), A(0, E + RISE + 0.2, r), { sh: 0.9 }); }
  // The tower over the door, with the bell in it. The rope comes down inside. Somebody's left a lamp on under the bell, so she can tell from the lane what it is. That light's in the material.
  { const c = CL - 1.1; const y = E + RISE - 0.5; for (const [to, from2] of [['belfry', 'wood'], ['belfrysnow', 'snow']]) { const [T, F] = [textures(to), textures(from2)]; if (T.mode !== 1) Object.assign(T, { data: F.data, size: F.size, mode: 1, gain: 1, bump: 0 }); }
    for (const s of [-1, 1]) for (const t of [-1, 1]) { const inner = (s > 0 ? 'w' : 'e') + (t > 0 ? 'n' : 's'); put(m, 'wood', s * 0.62, y + 1, c + t * 0.62, 0.16, 2.6, 0.16, { sh: 1.1, faces: (s > 0 ? 'e' : 'w') + (t > 0 ? 's' : 'n') }); put(m, 'belfry', s * 0.62, y + 1, c + t * 0.62, 0.16, 2.6, 0.16, { sh: 1.1, faces: inner }); } put(m, 'shed', 0, y + 0.2, c, 1.36, 1.1, 1.36, { sh: 0.95 });
    const top = O(0, y + 3.7, c); const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => O(a * 0.95, y + 2.25, c + b * 0.95)); const mid = O(0, y + 2.25, c); q.forEach((p, i) => { m.tri('belfrysnow', p, q[(i + 1) % 4], top, [0, 0], [1, 0], [0.5, 1], [0.2, 0.2, 0.07]); m.tri('belfry', p, q[(i + 1) % 4], mid, [0, 0], [1, 0], [0.5, 0.5], [0.5, 0.5, 1.2]); });
    m.tube('belfry', ...O(0, y + 1.84, c), 0.3, 0.42, { r2: 0.13, seg: 10, sh: 0.55 }); m.tube('belfry', ...O(0, y + 1.62, c), 0.33, 0.05, { seg: 10, sh: 1.9 }); m.tube('iron', ...O(0, y + 2.15, c), 0.03, 0.2, { seg: 5, cap: false }); m.tube('glow', ...O(0, y + 1.1, c), 0.08, 0.17, { seg: 8 }); }
  items.push(Object.assign(G.mesh(m), { shell: true }));
  // What's inside: the floor, the beams, the pews, the rail, and the rails with the hooks.
  const f = mesh(); f.quad('floor', O(-CW / 2, 0, CL + 0.08), O(CW / 2, 0, CL + 0.08), O(CW / 2, 0, 0), O(-CW / 2, 0, 0), { sh: 1.15 }); for (const [y, d, w] of [[-0.17, 0.42, 2.3], [-0.34, 0.84, 2.6]]) put(f, 'plank', 0, y + 0.04, CL + 0.08 + d / 2, w, 0.3, d, { sh: 0.95 });
  for (let i = 0; i < 5; i++) { const c = 0.9 + i * 2.05; put(f, 'wood', 0, E + 0.02, c, CW, 0.18, 0.16, { sh: 0.85, faces: 'nstb' }); put(f, 'wood', 0, E + 0.95, c, 0.13, 1.75, 0.13, { sh: 0.8 }); for (const s of [-1, 1]) { const A = (a, b, e) => O(s * a, b, c + e); f.quad('wood', A(0, E + RISE - 0.12, -0.06), A(CW / 2, E - 0.1, -0.06), A(CW / 2, E - 0.1, 0.06), A(0, E + RISE - 0.12, 0.06), { sh: 0.8 }); } }
  for (const [a, c] of PEWS) { const P = on(O, a, 0, c); const w = (y, z, h, d, sh) => block(f, 'wood', P, LONG, h, d, { b: y, c: z, r: 0.007, k: 1, sh }); w(0.44, 0, 0.04, 0.36, 1.25); w(0.81, 0.165, 0.16, 0.03, 1.2); w(0.6, 0.165, 0.09, 0.024, 1.05); for (const s of [-1, 1]) { put(f, 'wood', a + s * (LONG / 2 - 0.02), 0.22, c + 0.01, 0.04, 0.44, 0.34, { sh: 0.95, foot: 0.6 }); put(f, 'wood', a + s * (LONG / 2 - 0.02), 0.66, c + 0.165, 0.045, 0.46, 0.05, { sh: 1 }); } solid(a, c + 0.02, LONG / 2 + 0.02, 0.24); }
  for (const s of [-1, 1]) { put(f, 'wood', s * 1.72, 0.84, 2.2, 2.2, 0.05, 0.08, { sh: 1.35, faces: 'nsewtb' }); put(f, 'wood', s * 1.72, 0.16, 2.2, 2.2, 0.05, 0.05, { sh: 1 }); for (let i = 0; i < 7; i++) f.tube('wood', ...O(s * (0.68 + i * 0.347), 0.49, 2.2), 0.024, 0.66, { r2: 0.019, seg: 6, sh: 1.1, cap: false }); solid(s * 1.72, 2.2, 1.12, 0.07); }
  for (const s of [-1, 1]) for (const y of [hookAt(1) + 0.03, hookAt(0.55) + 0.03]) put(f, 'wood', s * (CW / 2 - 0.095), y, 5.05, 9.2, 0.09, 0.026, { ry: PI / 2, sh: 1.1, faces: 'nst' }); for (const s of [-1, 1]) { put(f, 'wood', s * 1.62, hookAt(1) + 0.03, 0.095, 1.7, 0.09, 0.026, { sh: 1.1, faces: 'st' }); put(f, 'wood', s * 1.6, hookAt(1) + 0.03, CL - 0.095, 1.3, 0.09, 0.026, { sh: 1.1, faces: 'nt' }); }
  // Frames for the windows. The ones at the sides are frosted over, and it's light in here, so they can be seen from all over the village.
  for (const [w, sh] of [[-0.6, 1.4], [0, 1.2], [0.6, 1.4]]) put(f, 'wood', w * 0.98, (WINDOW[2] + WINDOW[3]) / 2, 0, w ? 0.07 : 0.03, 1.2, w ? 0.24 : 0.04, { sh, faces: 'nsewtb' }); for (const y of [WINDOW[2] - 0.02, 1.66, WINDOW[3] + 0.02]) put(f, 'wood', 0, y, 0, 1.24, y === 1.66 ? 0.03 : 0.07, y === 1.66 ? 0.04 : 0.26, { sh: 1.4, faces: 'nsewtb' });
  for (const s of [-1, 1]) for (const [x0, x1, y0, y1] of SIDE) { const c = H - s * (x0 + x1) / 2; const a = s * CW / 2; const w = x1 - x0; const q = [O(a, y0, c - w / 2), O(a, y0, c + w / 2), O(a, y1, c + w / 2), O(a, y1, c - w / 2)]; f.quad('frost~', ...q, { sh: 0.62 }); for (const [y, h] of [[y0, 0.06], [(y0 + y1) / 2, 0.03], [y1, 0.06]]) put(f, 'wood', a, y, c, 0.2, h, w + 0.06, { sh: 1.2, faces: 'nsewtb' }); for (const e of [-w / 2, 0, w / 2]) put(f, 'wood', a, (y0 + y1) / 2, c + e, e ? 0.2 : 0.06, y1 - y0, e ? 0.06 : 0.03, { sh: 1.2 }); }
  // Both halves of the door are open, flat against the wall outside.
  for (const s of [-1, 1]) { put(f, 'door', s * 1.24, 1.16, CL + 0.15, 0.8, 2.3, 0.06, { ry: 0, sh: 1.05, uv: [0, 0, 1, 1] }); put(f, 'wood', s * 0.85, 1.2, CL, 0.12, 2.42, 0.26, { sh: 1.2 }); solid(s * 1.24, CL + 0.15, 0.42, 0.05); } put(f, 'wood', 0, 2.4, CL, 1.84, 0.12, 0.26, { sh: 1.2, faces: 'nsewtb' });
  // A stand with candles at each side of the window. They've only just been lit.
  const lamps = []; for (const s of [-1, 1]) { const [a, c] = [s * 2.35, 1.25]; f.tube('iron', ...O(a, 0.5, c), 0.02, 1, { seg: 7, sh: 2, cap: false }); f.tube('iron', ...O(a, 0.02, c), 0.16, 0.04, { r2: 0.1, seg: 10, sh: 1.8 }); f.tube('brass', ...O(a, 1.01, c), 0.17, 0.03, { r2: 0.18, seg: 12, sh: 1.6 }); for (let i = 0; i < 7; i++) { const t = i / 6 * TAU; const r = i < 6 ? 0.12 : 0; const h = 0.21 - 0.02 * dice(i, s + 9); f.tube('white', ...O(a + r * Math.sin(t), 1.025 + h / 2, c + r * Math.cos(t)), 0.0085, h, { seg: 6, sh: 1.2 }); f.tube('glow', ...O(a + r * Math.sin(t), 1.045 + h + 0.014, c + r * Math.cos(t)), 0.0062, 0.032, { r2: 0.001, seg: 5, cap: false }); } solid(a, c, 0.18, 0.18); const [x, y, z] = O(a, 1.36, c); lamps.push({ x, y, z, i: 0.34, k: 0.35, far: 15, pri: 3 }); }
  for (const c of [3.95, 7.4]) { f.tube('iron', ...O(0, 2.88, c), 0.007, 0.5, { seg: 5, sh: 2, cap: false }); f.tube('enamel', ...O(0, 2.63, c), 0.2, 0.1, { r2: 0.05, seg: 14, sh: 1, inside: true }); f.tube('glow', ...O(0, 2.565, c), 0.034, 0.09, { r2: 0.022, seg: 8 }); const [x, y, z] = O(0, 2.5, c); lamps.push({ x, y, z, i: 0.5, k: 0.2, far: 30, pri: 9 }); }
  items.push(Object.assign(G.mesh(f), { shell: true }));

  // ── the coats ──
  // In five pieces, so that what's behind her isn't drawn. The last three that were hung up are pieces of their own, and they're still moving when she comes in.
  const all = places(); const sets = Array.from({ length: 6 }, mesh); const LAST = [59, 58, 63]; const last = []; let coats = 0;
  all.forEach(([a, b, c, ry, k, how], i) => {
    const P = (q) => on(q, a, b, c, ry + (how === 'hook' ? (dice(i, 51) - 0.5) * 0.16 : 0)); const own = LAST.indexOf(i); coats += 1; const set = own >= 0 ? mesh() : sets[how === 'hook' ? (i < 30 ? (c < 5 ? 0 : 1) : i < 60 ? (c < 5 ? 2 : 3) : i < 66 ? 1 : 4) : 5]; const Q = own >= 0 ? (x, y, z) => [x, y, z] : P(O);
    if (how === 'hook') hung(set, Q, i * 5 + (i >> 3), k, { fine: true }); else thrown(set, Q, i * 3 + 1, k, { t: how === 'pew' ? 0.03 : 0.08 });
    if (how === 'hook') { const [hx, hy, hz] = P(O)(0, 0.035, -0.02); f.tube('iron', hx, hy, hz, 0.005, 0.07, { seg: 4, sh: 2, ry: C0.ry + ry, axis: 'z' }); }
    if (own >= 0) { const [x, y, z] = O(a, b, c); last.push(Object.assign(G.mesh(set), { at: [x, y, z, C0.ry + ry], turn: 0.05 + 0.03 * own, speed: 2.1 + own * 0.35, m: null })); }
  });
  // (coats: 2 if there's a burnt one for all of them, further down)
  sets.forEach((s, i) => items.push(Object.assign(G.mesh(s), { deep: true, coats: i % 2 || i > 4 ? 1 : 2 }))); items.push(...last.map((it) => Object.assign(it, { coats: 1 })));
  // All of them on fire, for less than a second (edge.js). They're black, the ones that she can see from the window have curled up from the bottom, and the fire's behind them and comes around
  // their edges. All of it leans toward the window. Under the roof it only runs along the beams, and it's dark between those.
  const fm = mesh(); const EYE = [0, 2]; /* where she stands at the window */ const lick = (seed, [a, b, c], w, h, { right, up = [0, 1, 0], wind = [0, 0, -1], lean = 0.34, full = 0.16 }) => {
    const n = [right[1] * up[2] - right[2] * up[1], right[2] * up[0] - right[0] * up[2], right[0] * up[1] - right[1] * up[0]]; const [k, f, q0] = [Math.floor(dice(seed, 91) * 40), dice(seed, 92) < 0.5, dice(seed, 93) * TAU]; const l = h * lean * (0.75 + 0.5 * dice(seed, 94));
    const p = (x, t) => { const r = x * w * (0.5 + 0.07 * Math.sin(t * 4 + q0)) + 0.05 * w * Math.sin(t * 6 + q0) * t; const o = full * w * (1 - x * x) * (0.4 + t); return O(...[a, b, c].map((v, i) => v + right[i] * r + up[i] * h * t + wind[i] * l * t * t + n[i] * o)); }; const N = 4;
    for (let j = 0; j < N; j++) for (const x of [-1, 0]) { const [t0, t1] = [j / N, (j + 1) / N]; const u = (x2) => k + (f ? 1 - x2 : 1 + x2) / 2; fm.quad(flame(seed % FLAMES), p(x, t0), p(x + 1, t0), p(x + 1, t1), p(x, t1), { uv: [u(x), t0, u(x + 1), t1] }); }
  };
  const toward = (a, c, ry, much) => { const d = Math.atan2(EYE[0] - a, EYE[1] - c) - ry; const y = ry + Math.atan2(Math.sin(d), Math.cos(d)) * much; return [Math.cos(y), 0, -Math.sin(y)]; }; const seen = ([, , c, , , how], i) => how === 'hook' && c < 5 && !LAST.includes(i); const burnt = mesh();
  all.forEach((A, i) => {
    const [a, b, c, ry, k, how] = A; const P = (x, y, z) => [a + x * Math.cos(ry) + z * Math.sin(ry), b + y, c - x * Math.sin(ry) + z * Math.cos(ry)]; const wind = how !== 'hook' ? [-0.4 * Math.sign(a), 0, -0.6] : c < 0.5 ? [-Math.sign(a), 0, 0] : [0, 0, c > CL - 0.5 ? 0 : -1]; const d = (n) => dice(i * 7 + 3, n); const L = 1.02 * KINDS[(i * 5 + (i >> 3)) % KINDS.length][2] * k; const [v0, r, q] = [0.5 + 0.24 * d(115), 0.17 + 0.09 * d(116), d(117) * TAU];
    if (how !== 'hook' && c < 4.6) return; // they'd be in front of whoever's behind her
    if (how !== 'hook') { for (let j = 0; j < 3; j++) lick(i * 11 + j, P((d(j + 101) - 0.5) * 0.5, -0.12 - 0.25 * d(j + 104), 0.1 - 0.09 * j), 0.34 + 0.26 * d(j + 107), 0.55 + 0.6 * d(j + 110), { right: toward(a, c, PI, 0.8), wind }); return; }
    lick(i * 11, P((d(101) - 0.5) * 0.12, -L * (0.72 + 0.2 * d(102)), -0.03), (0.62 + 0.24 * d(103)) * (0.5 + 0.5 * k) * (c < 0.5 ? 0.7 : 1), L * 0.8 + 0.45 + 0.75 * d(104), { right: toward(a, c, ry, 0.12), wind, full: 0.05 });
    for (let j = 0; j < 3; j++) lick(i * 11 + 1 + j, P((j - 1) * (0.13 + 0.06 * d(105 + j)) * k, -L * v0 - r * (0.5 + 0.5 * d(107 + j)) - 0.04, r * (0.7 + 0.5 * d(109 + j)) + 0.03), 0.15 + 0.13 * d(111 + j), 0.2 + 0.42 * d(113 + j) ** 1.6, { right: toward(a, c, ry, 0.8), wind });
    if (!seen(A, i)) return;
    // It rolls up toward the front, and one side of it further than the other.
    const Q = on(O, a, b, c, ry + (dice(i, 51) - 0.5) * 0.16); const curl = (x, y, z) => { const v = -y / L; const from = v0 + 0.07 * Math.sin(x * 13 / k + q) + 0.05 * Math.sin(x * 31 / k + q * 2); const x2 = x * (1 - 0.24 * ease((v - 0.1) / 0.8)); const z2 = z * 0.75; if (v < from) return Q(x2, y, z2); const g = (v - from) * L / r; return Q(x2, -from * L - (r - z2) * Math.sin(g), r - (r - z2) * Math.cos(g)); };
    hung(burnt, curl, i * 5 + (i >> 3), k, { vs: [0, 0.06, 0.14, 0.24, 0.42, 0.54, 0.64, 0.73, 0.82, 0.91, 1] });
  });
  { const th = Math.atan2(RISE, CW / 2); const under = (a) => E + RISE * (1 - Math.abs(a) / (CW / 2)); for (let i = 0; i < 5; i++) { const c = 0.9 + i * 2.05; for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const q = 2000 + i * 40 + j * 4 + (s > 0 ? 20 : 0); const r = [0.3, 0.95, 1.7, 2.4][j] + 0.3 * dice(q, 81); const a = s * (CW / 2 - 0.12 - r * Math.cos(th)); const up = [-s * Math.cos(th), Math.sin(th), 0]; const h = Math.min(3.6 - r, 0.9 + 0.7 * dice(q, 82)); const w = 0.3 + 0.24 * dice(q, 83); lick(q, [a, under(a) - 0.2, c], w, h, { right: [0, 0, s], up, lean: 0.16, full: 0.04 }); lick(q + 1, [a, under(a) - 0.08 - w * 0.6, c - 0.09], w, h * 0.9, { right: [s * Math.sin(th), Math.cos(th), 0], up, lean: 0, full: 0.1 }); }
    for (let j = 0; j < 8; j++) { const q = 3000 + i * 20 + j; if (dice(q, 84) < 0.26) continue; const a = -2.75 + j * 0.785 + 0.3 * (dice(q, 85) - 0.5); lick(q, [a, E + 0.06, c - 0.1], 0.42 + 0.45 * dice(q, 86), Math.min(under(a) - E + 0.06, 0.4 + 0.6 * dice(q, 87)), { right: [-1, 0, 0], wind: [-Math.sign(a), 0, 0], lean: 0.25, full: 0.1 }); } } }
  // And up the walls to where the beams are.
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const q = 4000 + i * 8 + j * 2 + (s > 0 ? 1 : 0); lick(q, [s * (CW / 2 - 0.13 - 0.05 * j), E - [1, 0.62][j] - 0.25 * dice(q, 88), 0.9 + i * 2.05 + 0.22 - 0.3 * j], 0.36 + 0.24 * dice(q, 89), [1.05, 0.72][j] + 0.2 * dice(q, 90), { right: [0, 0, s], lean: 0.12, full: 0.05 }); }
  const flames = G.mesh(fm, { on: false, cast: false }); const char = G.mesh(burnt, { on: false, cast: false, tint: SOOT }); items.push(flames, char); const was = [];
  const burn = (yes) => { flames.on = char.on = yes; if (yes) items.forEach((it) => { if (!it.coats) return; was.push([it, it.on, it.tint]); if (it.coats > 1) it.on = false; else it.tint = SOOT; }); else for (const [it, o, t] of was.splice(0)) Object.assign(it, { on: o, tint: t }); return Object.assign([flames, char], { lights: [[-2.1, 1.25, 1.9], [2.1, 1.25, 1.9], [0, 1.1, 4.6]].map(([a, b, c]) => { const [x, y, z] = O(a, b, c); return { x, y, z, i: 0.5, k: 0.5, far: 15, pri: 9, d: 0, air: 0, glow: 0 }; }) }); };
  // Boots under every fourth one or so. Snow's still on some of them.
  const bm = mesh(); all.forEach(([a, , c, ry, k, how], i) => { if (how !== 'hook' || dice(i, 61) > 0.36) return; const P = on(O, a, 0, c, ry + (dice(i, 62) - 0.5) * 0.3); const z = k < 0.7 ? 0.62 : 0.94; for (const s of [-1, 1]) felt(bm, on(P, s * 0.068 * z, 0, 0.12 + 0.05 * dice(i, 63 + s), s * 0.1 + (dice(i, 66 + s) - 0.5) * 0.4), z, 0.55 + 0.6 * dice(i, 65), i % 11 === 3 && s > 0 ? PI / 2 : 0); }); items.push(Object.assign(G.mesh(bm), { deep: true }));
  return { items, walls, lamps, coats, last, flames, burn, O, back, inside: (x, z, r = 0) => { const [a, c] = back(x, z); return Math.abs(a) < CW / 2 - r && c > r && c < CL - r; }, at: (a, c) => { const [x, , z] = O(a, 0, c); return { x, z }; } };
}
