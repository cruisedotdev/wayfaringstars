// The drawings in the treasure hunt (hunt.js). Each of them's made out of the real place: it's looked at from somewhere, with what's going to change already changed, the edges are found, and they're
// drawn again with a crayon by somebody who's about five.
//
//   look(G, scene, cam) → Float32Array           what's to be seen from there, W by H
//   crayon(name, before, after, marks)           a generator, and it draws a bit every time that it's asked. marks(g): what goes on top of it. before: null, or the same thing without the change
//   sees(cam, x, y, z) → [x, y, deep]             where something is in the picture
//   doll, cross, arrow, circle(g, …)              what there isn't in the real place
import { textures } from '../places.js';
import { clamp, mix, small } from './fair_paint.js';

export const W = 256; export const H = 192; const TAU = Math.PI * 2; const N = 512; export const UV = [0, 0.25, 1, 1]; const PAPER = 0.33;
const gray = (v, a = 1) => { const n = Math.round(clamp(v) * 255); return `rgba(${n},${n},${n},${a})`; };
export const look = (G, scene, cam) => G.shot({ ...scene, cam: { roll: 0, fov: 1.15, ...cam } }, W, H, { flash: 0 });
export function sees(cam, x, y, z) { const f = 1 / Math.tan((cam.fov || 1.15) / 2); const [dx, dy, dz] = [x - cam.x, y - cam.y, z - cam.z]; const [sy, cy, sp, cp] = [Math.sin(cam.yaw), Math.cos(cam.yaw), Math.sin(cam.pitch), Math.cos(cam.pitch)]; const ahead = dx * sy - dz * cy; const right = dx * cy + dz * sy; const deep = ahead * cp + dy * sp; const up = dy * cp - ahead * sp; const k = Math.max(0.05, deep); return [N * (0.5 + 0.5 * f * H / W * right / k), N * 0.75 * (0.5 - 0.5 * f * up / k), deep]; }

const dice = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 974711) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { const [i, j] = [Math.floor(x), Math.floor(y)]; const [a, b] = [x - i, y - j].map((t) => t * t * (3 - 2 * t)); return mix(mix(dice(i, j, s), dice(i + 1, j, s), a), mix(dice(i, j + 1, s), dice(i + 1, j + 1, s), a), b) - 0.5; };
const shaky = (x, y) => [x + 13 * noise(x / 52, y / 52, 1) + 4 * noise(x / 15, y / 15, 2), y + 13 * noise(x / 52, y / 52, 3) + 4 * noise(x / 15, y / 15, 4)];
// A line that's gone over with a crayon: twice, and the second time it isn't in the same place.
export function wax(g, pts, w = 4, v = 0.05, twice = true) { g.lineCap = g.lineJoin = 'round'; for (let t = 0; t < (twice ? 2 : 1); t++) { g.strokeStyle = gray(v, t ? 0.55 : 0.92); g.lineWidth = w * (t ? 0.7 : 1); g.beginPath(); pts.forEach(([x, y], i) => { const [a, b] = shaky(x + t * 1.7, y - t * 1.3); if (i) g.lineTo(a, b); else g.moveTo(a, b); }); g.stroke(); } }
const long = (p, q) => { const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 7)); return Array.from({ length: n + 1 }, (_, i) => [mix(p[0], q[0], i / n), mix(p[1], q[1], i / n)]); };
const oval = (x, y, rx, ry, a0 = 0, a1 = TAU * 1.06) => Array.from({ length: 27 }, (_, i) => { const a = a0 + (a1 - a0) * i / 26; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
export const cross = (g, x, y, s = 24) => { wax(g, long([x - s, y - s], [x + s, y + s]), 11, 0); wax(g, long([x + s, y - s * 0.9], [x - s, y + s]), 11, 0); };
export const arrow = (g, x, y, a, l = 70) => { const [c, s] = [Math.cos(a), Math.sin(a)]; const q = [x + c * l, y + s * l]; wax(g, long([x, y], q), 11, 0); for (const e of [-1, 1]) wax(g, long(q, [q[0] - 26 * Math.cos(a + e * 0.6), q[1] - 26 * Math.sin(a + e * 0.6)]), 11, 0); };
export const circle = (g, x, y, rx, ry = rx) => wax(g, oval(x, y, rx, ry, 0.4, TAU + 1.1), 4.5, 0.05);
// Her: a round head, a dress, two sticks for legs, big ears and a tail. x, y: where her feet are, and h: how tall. lying: she's asleep, and her head's at x, y
export function doll(g, x, y, h, { asleep = false } = {}) {
  const t = clamp(h * 0.036, 3.4, 6.5); const R = h * 0.17; const head = [x, asleep ? y : y - h * 0.8]; const [hx, hy] = head; const L = (p, q, w = t) => wax(g, long(p, q), w, 0.04); g.fillStyle = gray(PAPER, 0.92); g.beginPath(); g.ellipse(hx, hy, R * 1.08, R * 1.08, 0, 0, TAU); g.fill();
  if (!asleep) { g.beginPath(); g.moveTo(x - R * 0.4, y - h * 0.64); g.lineTo(x - h * 0.17, y - h * 0.26); g.lineTo(x + h * 0.17, y - h * 0.26); g.lineTo(x + R * 0.4, y - h * 0.64); g.fill(); for (const e of [-1, 1]) { L([x + e * h * 0.06, y - h * 0.26], [x + e * h * 0.07, y]); L([x + e * h * 0.07, y], [x + e * h * 0.13, y - 1]); L([x + e * R * 0.5, y - h * 0.58], [x + e * h * 0.25, y - h * 0.42]); L([x + e * R * 0.35, y - h * 0.63], [x + e * h * 0.17, y - h * 0.26]); } L([x - h * 0.17, y - h * 0.26], [x + h * 0.17, y - h * 0.26]); wax(g, [[0.1, 0.3], [0.2, 0.34], [0.28, 0.27], [0.31, 0.15], [0.27, 0.08]].map(([a, b]) => [x + a * h, y - b * h]), t * 1.7, 0.05); }
  // Her ears are on top, and they're as big as her head is.
  for (const e of [-1, 1]) wax(g, [[e * 0.25, -0.92], [e * 0.3, -1.6], [e * 0.62, -2.1], [e * 0.86, -1.5], [e * 0.72, -0.72]].map(([a, b]) => [hx + a * R, hy + b * R]), t, 0.04); wax(g, oval(hx, hy, R, R), t, 0.04); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) wax(g, long([hx + e * R * (0.98 + 0.05 * i), hy - R * (0.35 - i * 0.05)], [hx + e * R * (1.12 + 0.1 * i), hy + R * (asleep ? 0.7 : 1.25)]), t * 0.9, 0.12, false);
  for (const e of [-1, 1]) if (asleep) wax(g, oval(hx + e * R * 0.38, hy - R * 0.08, R * 0.2, R * 0.15, 0.2, Math.PI - 0.2), t, 0.04); else { g.fillStyle = gray(0.04); g.beginPath(); g.ellipse(hx + e * R * 0.36, hy - R * 0.08, Math.max(1.6, R * 0.1), Math.max(2, R * 0.14), 0, 0, TAU); g.fill(); } wax(g, asleep ? oval(hx, hy + R * 0.42, R * 0.13, R * 0.1) : oval(hx, hy + R * 0.28, R * 0.4, R * 0.28, 0.35, Math.PI - 0.35), t, 0.04);
}

// Only as many points as it takes, so that a line's got as much in it as a child puts in it.
const fewer = (p, e) => { if (p.length < 3) return p; const [a, b] = [p[0], p[p.length - 1]]; const [dx, dy] = [b[0] - a[0], b[1] - a[1]]; const l = Math.hypot(dx, dy) || 1; let [k, d] = [0, 0]; for (let i = 1; i < p.length - 1; i++) { const v = Math.hypot(dx, dy) < 2 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs((p[i][0] - a[0]) * dy - (p[i][1] - a[1]) * dx) / l; if (v > d) { d = v; k = i; } } return d > e ? [...fewer(p.slice(0, k + 1), e).slice(0, -1), ...fewer(p.slice(k), e)] : [a, b]; };
export function* crayon(name, before, after, marks = null, { most = 0.075, seed = 1 } = {}) {
  const flat = (v) => -Math.log(1 - Math.min(0.96, v)) / 3; const soft = (l) => { const o = new Float32Array(W * H); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += l[(y + j) * W + x + i] * (2 - Math.abs(i)) * (2 - Math.abs(j)); o[y * W + x] = Math.sqrt(flat(s / 16)); } return o; };
  const A = soft(after); yield; const B = before ? soft(before) : null; yield; const E = new Float32Array(W * H); const D = new Uint8Array(W * H); const dir = new Uint8Array(W * H);
  // What's different, and a little around it.
  if (B) for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (Math.abs(A[y * W + x] - B[y * W + x]) > 0.055) for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) D[(y + j) * W + x + i] = 1;
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { const i = y * W + x; const gx = A[i + 1] - A[i - 1] + 0.5 * (A[i + W + 1] - A[i + W - 1] + A[i - W + 1] - A[i - W - 1]); const gy = A[i + W] - A[i - W] + 0.5 * (A[i + W + 1] - A[i - W + 1] + A[i + W - 1] - A[i - W - 1]); E[i] = Math.hypot(gx, gy); const a = (Math.atan2(gy, gx) / Math.PI * 4 + 8.5) % 4; dir[i] = Math.floor(a); } yield;
  const step = [1, W + 1, W, W - 1]; const thin = []; for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) { const i = y * W + x; const s = step[dir[i]]; if (E[i] > 0.02 && E[i] >= E[i + s] && E[i] > E[i - s]) thin.push(i); } const sorted = thin.map((i) => E[i]).sort((a, b) => b - a); const cut = Math.max(0.05, sorted[Math.min(sorted.length - 1, Math.floor(W * H * most))] || 0.05); const on = new Uint8Array(W * H); for (const i of thin) if (E[i] > cut || (D[i] && E[i] > 0.035)) on[i] = 1; yield;
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = gray(PAPER); g.fillRect(0, 0, N, N); const r = small(seed * 31 + 5); const S = N / W;
  // It's dark in places, and that's been scribbled in.
  for (let y = 0; y < H - 16; y += 16) for (let x = 0; x < W; x += 16) { let s = 0; for (let j = 0; j < 16; j += 3) for (let i = 0; i < 16; i += 3) s += A[(y + j) * W + x + i]; if (s / 36 < 0.1) { const p = []; for (let i = 0; i < 6; i++) p.push([(x - 2 + i * 3.6) * S, (y + (i % 2 ? 17 : -1)) * S]); wax(g, p, 2.4, 0.1, false); } } yield;
  const lines = []; const N8 = [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]; const run = (i) => { const p = []; let at = i; while (at >= 0) { on[at] = 0; p.push(at); let to = -1; for (const s of N8) if (on[at + s]) { to = at + s; break; } at = to; } return p; };
  for (const i of thin) if (on[i]) { const a = run(i); const b = run(i).slice(1); const p = [...b.reverse(), ...a]; const d = p.reduce((s, q) => s + D[q], 0) / p.length; if (p.length > (d > 0.5 ? 4 : 9)) lines.push([p.map((q) => [(q % W) * S, Math.floor(q / W) * S]), d > 0.5]); } yield;
  lines.sort((a, b) => a[1] - b[1]); let k = 0; for (const [p, mine] of lines) { const q = fewer(p, mine ? 2.6 : 4.2); const out = []; for (let i = 1; i < q.length; i++) out.push(...(i > 1 ? long(q[i - 1], q[i]).slice(1) : long(q[i - 1], q[i]))); wax(g, out, mine ? 7.5 : 3.6 + r() * 1.2, mine ? 0.0 : 0.035 + 0.03 * r(), mine || r() < 0.4); if (++k % 120 === 0) yield; }
  marks?.(g); yield;
  // The paper's rough, so the crayon isn't on all of it, and it's been folded twice.
  const im = g.getImageData(0, 0, N, N); const d = im.data; const base = PAPER * 255; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; let v = d[i]; if (v < base - 6 && dice(x >> 1, y >> 1, 9) < 0.2) v = mix(v, base, 0.6); v += (dice(x, y, 4) - 0.5) * 7; const fx = Math.abs(x - 256); const fy = Math.abs(y - 192); if (fx < 1.5 || fy < 1.5) v *= 0.8; else if (fx < 4 || fy < 4) v *= 1.07; d[i] = d[i + 1] = d[i + 2] = v; } g.putImageData(im, 0, 0);
  Object.assign(textures(name), { canvas: c, once: true, mode: 1, gain: 1, bump: 0 });
}
