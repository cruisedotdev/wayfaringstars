// The drawings in the treasure hunt (hunt.js), and they're Darley's: thick crayon, with the floor standing up straight so that everything on it can be seen, and whatever matters is too big.
// Each of them's made out of the numbers of the place that she's really in, so left is left, the door's where the door is, and she's standing where she's standing.
//
//   drawing(name, D)      a generator, and it draws a bit every time that it's asked. D: { room, me, who, far, near, no, words, … } (see spec in hunt.js)
//     me, who             [x, z] in the room. who: where the scribble is      clean: before anybody scribbled over it, so there's somebody there
//     far, near           the two doors, and what's been done to them: 'cross' (go there), 'open', 'out' (crossed out)
//   gymnasium, asleep     the two that aren't a room from above
import { textures } from '../places.js';
import { level } from '../light.js';
import { clamp, mix, small } from './fair_paint.js';

const TAU = Math.PI * 2; export const UV = [0, 0.25, 1, 1]; const PAPER = 0.36; const [PW, PH] = [512, 384]; // everything in here is measured on a sheet that's 512 by 384, and it's drawn twice as fine as that on High
const gray = (v, a = 1) => { const n = Math.round(clamp(v) * 255); return `rgba(${n},${n},${n},${a})`; };
const dice = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 974711) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => { const [i, j] = [Math.floor(x), Math.floor(y)]; const [a, b] = [x - i, y - j].map((t) => t * t * (3 - 2 * t)); return mix(mix(dice(i, j, s), dice(i + 1, j, s), a), mix(dice(i, j + 1, s), dice(i + 1, j + 1, s), a), b) - 0.5; };

// ───────────────────────── a crayon, and somebody who's pressing hard ─────────────────────────
// Her hand shakes, and it isn't the same place twice.
let shake = 1; const shaky = (x, y) => [x + shake * (9 * noise(x / 46, y / 46, 1) + 3.4 * noise(x / 13, y / 13, 2)), y + shake * (9 * noise(x / 46, y / 46, 3) + 3.4 * noise(x / 13, y / 13, 4))];
const long = (p, q, d = 7) => { const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / d)); return Array.from({ length: n + 1 }, (_, i) => [mix(p[0], q[0], i / n), mix(p[1], q[1], i / n)]); };
const through = (pts, d = 7) => pts.slice(1).flatMap((q, i) => long(pts[i], q, d).slice(i ? 1 : 0));
const oval = (x, y, rx, ry, a0 = 0, a1 = TAU * 1.07, n = 27) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (n - 1); return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
// Along these points, with more pressure in some places than in others, and most lines are gone over twice.
function wax(g, pts, w = 4, v = 0.04, times = 2) {
  g.lineCap = g.lineJoin = 'round'; for (let t = 0; t < times; t++) { g.strokeStyle = gray(v + t * 0.03, t ? 0.62 : 0.95); let p = null; for (let i = 0; i < pts.length; i++) { const q = shaky(pts[i][0] + t * 1.9, pts[i][1] - t * 1.6); if (p) { g.lineWidth = w * (t ? 0.75 : 1) * (0.82 + 0.62 * (noise(pts[i][0] / 17, pts[i][1] / 17, 7 + t) + 0.5) * 0.9); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } p = q; } }
}
const line = (g, a, b, w, v, times) => wax(g, long(a, b), w, v, times); const path = (g, pts, w, v, times) => wax(g, through(pts), w, v, times);
const blank = (g, pts) => { g.fillStyle = gray(PAPER, 0.94); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.fill(); }; const quad = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// Coloring in: to and fro, and out over the lines.
function rub(g, [x0, y0, x1, y1], { gap = 6, w = 3, v = 0.1, lean = 0.35, over = 3, seed = 1 } = {}) { const p = []; const h = y1 - y0; let k = 0; for (let x = x0 - h * lean; x < x1; x += gap, k++) { const a = [clamp(x + (dice(k, seed, 5) - 0.5) * 5, x0 - over, x1 + over), k % 2 ? y0 - over * dice(k, seed, 1) : y1 + over * dice(k, seed, 2)]; const b = x + h * lean; p.push(k % 2 ? [clamp(b, x0 - over, x1 + over), a[1]] : a); } if (p.length > 1) wax(g, through(p, 9), w, v, 1); }
const box = (g, x0, y0, x1, y1, w = 4, v = 0.04) => path(g, [[x0, y0], [x1 + 2, y0 - 1], [x1, y1 + 2], [x0 - 1, y1], [x0, y0 - 3]], w, v);

// ───────────────────────── letters ─────────────────────────
const LETTERS = {
  A: [[[0, 1], [0.48, 0], [0.95, 1]], [[0.2, 0.64], [0.8, 0.62]]], B: [[[0.05, 0], [0, 1]], [[0, 0], [0.7, 0.08], [0.72, 0.36], [0.05, 0.48], [0.85, 0.6], [0.82, 0.92], [0, 1]]], C: [[[0.92, 0.16], [0.5, 0], [0.08, 0.3], [0.06, 0.7], [0.48, 1], [0.95, 0.86]]], D: [[[0, 0], [0.02, 1], [0.62, 0.9], [0.92, 0.5], [0.64, 0.12], [-0.04, 0.02]]], E: [[[0.85, 0.02], [0, 0], [0.02, 1], [0.9, 0.97]], [[0, 0.5], [0.68, 0.47]]],
  F: [[[0.85, 0.02], [0, 0], [0.02, 1]], [[0, 0.5], [0.66, 0.46]]], G: [[[0.9, 0.16], [0.48, 0], [0.06, 0.32], [0.08, 0.74], [0.5, 1], [0.9, 0.84], [0.9, 0.54], [0.52, 0.56]]], H: [[[0, 0], [0.03, 1]], [[0.85, 0], [0.86, 1]], [[0, 0.52], [0.86, 0.46]]], I: [[[0.4, 0], [0.42, 1]]], K: [[[0.02, 0], [0, 1]], [[0.8, 0.02], [0.05, 0.55], [0.88, 1]]], L: [[[0, 0], [0.02, 1], [0.82, 0.96]]],
  N: [[[0, 1], [0.03, 0], [0.84, 1], [0.86, 0]]], O: [[[0.5, 0], [0.1, 0.24], [0.06, 0.7], [0.46, 1], [0.88, 0.76], [0.9, 0.3], [0.44, 0]]], R: [[[0.02, 1], [0, 0], [0.74, 0.08], [0.72, 0.42], [0.04, 0.52], [0.84, 1]]], S: [[[0.84, 0.12], [0.46, 0], [0.08, 0.2], [0.22, 0.44], [0.72, 0.58], [0.84, 0.82], [0.44, 1], [0.02, 0.86]]], T: [[[0, 0.03], [0.92, 0]], [[0.46, 0], [0.45, 1]]],
  U: [[[0, 0], [0.04, 0.72], [0.42, 1], [0.8, 0.74], [0.84, 0]]], W: [[[0, 0], [0.22, 1], [0.5, 0.35], [0.78, 1], [1, 0]]], Y: [[[0, 0], [0.42, 0.48]], [[0.86, 0], [0.4, 0.5], [0.36, 1]]], '’': [[[0.3, 0], [0.2, 0.24]]],
};
// x, y: where it starts. back: which letters are the wrong way around. → how wide it came out
function write(g, text, x, y, h, { w = 6, v = 0.02, back = [], seed = 1, wild = 1 } = {}) {
  const s0 = shake; shake = 0.45 * wild; let at = x; [...text].forEach((c, i) => { if (c === ' ') { at += h * 0.52; return; } const k = 1 + 0.2 * wild * (dice(i, seed, 1) - 0.5); const a = 0.2 * wild * (dice(i, seed, 2) - 0.5); const hh = h * k; const ww = h * 0.7 * k * (c === '’' ? 0.5 : 1); const dy = h * 0.22 * wild * (dice(i, seed, 3) - 0.5); for (const l of LETTERS[c] || []) path(g, l.map(([p, q]) => { const [u, t] = [(back.includes(i) ? 0.86 - p : p) * ww, (q - 0.5) * hh]; return [at + u * Math.cos(a) - t * Math.sin(a), y + h / 2 + dy + u * Math.sin(a) + t * Math.cos(a)]; }), w, v); at += (c === 'I' ? 0.62 : c === '’' ? 0.75 : 1.2) * ww; }); shake = s0; return at - x;
}

// ───────────────────────── who's in them ─────────────────────────
// Her: a round head, a dress, two sticks for legs, big ears and a tail. x, y: where her feet are, and h: how tall. mood: 1 she's happy, 0, -1, -2 her mouth's open. holds: where there's a hand to hold, or a string
export function doll(g, x, y, h, { mood = 1, asleep = false, sat = false } = {}) {
  const t = clamp(h * 0.042, 3, 7); const R = h * 0.185; const [hx, hy] = [x, asleep ? y : y - h * 0.78]; blank(g, oval(hx, hy, R * 1.06, R * 1.06)); const L = (p, q, w = t) => line(g, p, q, w, 0.03);
  if (!asleep) {
    blank(g, [[x - R * 0.4, y - h * 0.62], [x - h * 0.19, y - h * 0.24], [x + h * 0.19, y - h * 0.24], [x + R * 0.4, y - h * 0.62]]); rub(g, [x - h * 0.13, y - h * 0.56, x + h * 0.13, y - h * 0.26], { gap: h * 0.045, w: t * 0.7, v: 0.12, seed: 3 }); path(g, [[x - R * 0.35, y - h * 0.62], [x - h * 0.19, y - h * 0.24], [x + h * 0.19, y - h * 0.235], [x + R * 0.35, y - h * 0.62]], t, 0.03);
    for (const e of [-1, 1]) { if (sat) path(g, [[x + e * h * 0.07, y - h * 0.24], [x + e * h * 0.15, y - h * 0.17], [x + e * h * 0.13, y]], t, 0.03); else L([x + e * h * 0.06, y - h * 0.24], [x + e * h * 0.075, y]); L([x + e * h * 0.075, y], [x + e * h * 0.15, y - 1]); path(g, [[x + e * R * 0.4, y - h * 0.55], [x + e * h * 0.27, y - h * (sat ? 0.36 : 0.43)]], t, 0.03); for (const f of [-0.5, 0, 0.5]) L([x + e * h * 0.27, y - h * (sat ? 0.36 : 0.43)], [x + e * h * 0.315, y - h * ((sat ? 0.36 : 0.43) + f * 0.07)], t * 0.7); }
    wax(g, through([[0.12, 0.29], [0.24, 0.34], [0.33, 0.25], [0.35, 0.1], [0.3, 0.04]].map(([a, b]) => [x + a * h, y - b * h])), t * 1.9, 0.05);
  }
  // Her ears are on top, and they're bigger than her head is.
  for (const e of [-1, 1]) { const ear = [[e * 0.2, -0.9], [e * 0.24, -1.7], [e * 0.62, -2.35], [e * 0.95, -1.7], [e * 0.76, -0.66]].map(([a, b]) => [hx + a * R, hy + b * R]); blank(g, ear); path(g, ear, t, 0.03); line(g, [hx + e * R * 0.52, hy - R * 1.05], [hx + e * R * 0.6, hy - R * 1.8], t * 1.3, 0.16, 1); } wax(g, oval(hx, hy, R, R), t, 0.03);
  for (const e of [-1, 1]) for (let i = 0; i < 4; i++) line(g, [hx + e * R * (0.96 + 0.06 * i), hy - R * (0.42 - i * 0.06)], [hx + e * R * (1.1 + 0.12 * i), hy + R * (asleep ? 0.7 : 1.35)], t * 0.85, 0.1, 1);
  for (const e of [-1, 1]) if (asleep) wax(g, oval(hx + e * R * 0.38, hy - R * 0.06, R * 0.22, R * 0.16, 0.2, Math.PI - 0.2, 9), t, 0.03); else { wax(g, oval(hx + e * R * 0.38, hy - R * 0.08, R * 0.08, R * 0.12, 0, TAU, 9), t * 0.9, 0.02); }
  wax(g, asleep || mood < -1 ? oval(hx, hy + R * 0.46, R * 0.17, R * 0.2, 0, TAU, 11) : mood > 0 ? oval(hx, hy + R * 0.2, R * 0.46, R * 0.36, 0.3, Math.PI - 0.3, 11) : mood < 0 ? oval(hx, hy + R * 0.72, R * 0.4, R * 0.26, Math.PI + 0.35, TAU - 0.35, 11) : long([hx - R * 0.4, hy + R * 0.46], [hx + R * 0.4, hy + R * 0.44], 4), t, 0.02);
}
// Somebody else was here, and she's been crossed out so hard that it's gone through the paper. k: how many times over
export function scrawl(g, x, y, h, k, r) {
  const w = h * 0.3; const go = (n, wide, tall, lw) => { const p = []; let a = r() * TAU; for (let i = 0; i < n; i++) { a += 0.75 + r() * 0.5; const q = 0.72 + 0.42 * r(); p.push([x + wide * q * Math.cos(a), y - h * 0.5 + tall * q * Math.sin(a * 0.63 + 1.3 * Math.sin(i * 0.11))]); } wax(g, through(p, 11), lw, 0.0, 1); };
  for (let i = 0; i < k; i++) go(34, w * (0.8 + 0.12 * i), h * 0.46, clamp(h * 0.045, 2.4, 6.5)); go(26, w * 0.55, h * 0.42, clamp(h * 0.075, 3, 10)); const p = []; for (let i = 0; i < 15; i++) p.push([x + (i % 2 ? 1 : -1) * w * (0.9 + 0.45 * r()), y - h * (0.04 + 0.92 * i / 14)]); path(g, p, clamp(h * 0.05, 2.6, 7), 0, 1);
}
const torn = (g, x, y, s, r) => { const p = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU; const q = s * (0.55 + 0.6 * r()); return [x + q * 0.6 * Math.cos(a), y + q * Math.sin(a)]; }); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = gray(0.62); g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.stroke(); g.globalCompositeOperation = 'destination-out'; g.fill(); g.globalCompositeOperation = 'source-over'; };
// There's a lamb at the bottom, and that's how she signs them. It isn't on the later ones.
function lamb(g, x, y, n) { blank(g, oval(x, y, 24, 16)); path(g, Array.from({ length: 41 }, (_, i) => { const a = i / 38 * TAU; const q = 1 + 0.17 * Math.abs(Math.sin(a * 4)); return [x + 20 * q * Math.cos(a), y + 13 * q * Math.sin(a)]; }), 3); for (const e of [-11, -4, 5, 11]) line(g, [x + e, y + 14], [x + e, y + 26], 3, 0.03); blank(g, oval(x + 24, y - 8, 9, 8)); wax(g, oval(x + 24, y - 8, 9, 8), 3); line(g, [x + 17, y - 15], [x + 11, y - 9], 4); line(g, [x + 31, y - 15], [x + 37, y - 9], 4); for (const e of [-3, 4]) wax(g, oval(x + 24 + e, y - 9, 1.2, 1.4, 0, TAU, 5), 2.2, 0.02, 1); wax(g, n < 3 ? oval(x + 24, y - 7, 4, 3.4, 0.3, Math.PI - 0.3, 7) : long([x + 21, y - 4], [x + 28, y - 4], 3), 2, 0.02, 1); }
// The sun's in the corner, and it can see her. It doesn't like it either. n: which drawing it is
function sun(g, n, r) {
  const [x, y, R] = [474, 34, 46]; if (n > 5) return; for (let i = 0; i < 6; i++) { const a = Math.PI * (0.52 + i * 0.105); const l = R * (n > 3 ? 1.3 : 1.72 + 0.2 * (i % 2)); line(g, [x + R * 1.18 * Math.cos(a), y + R * 1.18 * Math.sin(a)], [x + l * Math.cos(a), y + l * Math.sin(a)], 5, 0.06); } rub(g, [x - R * 0.7, y - 10, 511, y + R * 0.6], { gap: 7, w: 3, v: 0.2, seed: n }); wax(g, oval(x, y, R, R, 0.9, 5.2), 6, 0.04);
  for (const e of [-1, 1]) { if (n > 2) wax(g, oval(x + e * 14 - 4, y - 4, 5, 6, 0, TAU, 9), 4, 0.02); else line(g, [x + e * 14 - 4, y - 9], [x + e * 14 - 4, y + 1], 5, 0.02); } wax(g, n < 2 ? oval(x - 4, y + 8, 18, 14, 0.2, Math.PI - 0.2, 11) : n < 3 ? long([x - 20, y + 18], [x + 13, y + 17]) : oval(x - 4, y + 28, 15, 12, Math.PI + 0.2, TAU - 0.2, 11), 5, 0.02); if (n > 3) scrawl(g, x - 4, y + 44, 84, n - 3, r);
}

// ───────────────────────── what's in the rooms ─────────────────────────
// All of these stand on x, y. s is how much bigger than usual somebody thought they were.
const THING = {
  desk(g, x, y) { blank(g, quad(x - 15, y - 17, x + 15, y - 11)); box(g, x - 15, y - 17, x + 15, y - 12, 2.6); for (const e of [-1, 1]) line(g, [x + e * 13, y - 11], [x + e * 13, y], 2.4, 0.05, 1); },
  chair(g, x, y, k = 1) { const s = 15 * k; const w = clamp(3.2 * k, 2.4, 6); path(g, [[x - s, y - s * 2.6], [x - s, y]], w, 0.03); path(g, [[x - s, y - s * 2.6], [x + s, y - s * 2.6], [x + s, y]], w, 0.03); for (const q of [2.6, 2.1, 1.2]) line(g, [x - s, y - s * q], [x + s, y - s * q], w, 0.03); for (const e of [-1, 1]) line(g, [x + e * s * 0.7, y - s * 1.1], [x + e * s * 1.25, y + s * 0.35], w, 0.03); },
  piano(g, x, y) { const p = [[x - 52, y - 58], [x + 6, y - 66], [x + 42, y - 44], [x + 52, y - 22], [x - 52, y - 22]]; blank(g, p); g.save(); g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.clip(); rub(g, [x - 56, y - 66, x + 56, y - 34], { gap: 4, w: 4, v: 0.03 }); g.restore(); path(g, [...p, p[0]], 5); for (let i = 0; i < 12; i++) line(g, [x - 47 + i * 8.6, y - 33], [x - 47 + i * 8.6, y - 22], 2.4, 0.03, 1); for (const e of [-44, 0, 44]) line(g, [x + e, y - 21], [x + e, y], 5); },
  stand(g, x, y) { line(g, [x, y - 26], [x, y], 2.6, 0.05, 1); path(g, [[x - 11, y - 32], [x + 11, y - 35], [x + 10, y - 22], [x - 10, y - 20], [x - 11, y - 33]], 2.6, 0.05, 1); },
  shelf(g, x, y, k = 1) { const w = 62 * k; blank(g, quad(x - w, y - 44, x + w, y)); box(g, x - w, y - 44, x + w, y, 4); line(g, [x - w, y - 22], [x + w, y - 22], 3); for (let j = 0; j < 2; j++) for (let i = 0; i < 15 * k; i++) { const a = x - w + 5 + i * 8; if (a > x + w - 3) break; if (dice(i, j, Math.round(y)) > 0.16) line(g, [a, y - 2 - j * 22], [a + (dice(i, j, 3) - 0.5) * 5, y - 16 - j * 22 - 3 * dice(i, j, 4)], 4.4, 0.03 + 0.14 * dice(i, j, 9), 1); } },
  bed(g, x, y, k = 1) { const [w, h] = [56 * k, 30 * k]; blank(g, quad(x - w, y - h, x + w, y - h * 0.3)); box(g, x - w, y - h, x + w, y - h * 0.36, 4 * k); line(g, [x - w, y - h * 1.8], [x - w, y], 5 * k); line(g, [x + w, y - h * 1.2], [x + w, y], 5 * k); wax(g, oval(x - w * 0.7, y - h * 1.05, w * 0.24, h * 0.26), 4 * k, 0.04); rub(g, [x - w * 0.36, y - h * 0.95, x + w * 0.95, y - h * 0.42], { gap: 7 * k, w: 3.4 * k, v: 0.12 }); },
  curtain(g, x, y) { for (let i = 0; i < 9; i++) line(g, [x - 40 + i * 10, y - 66], [x - 41 + i * 10 + 3 * (i % 2), y - 8], 4, 0.09, 1); line(g, [x - 46, y - 67], [x + 46, y - 68], 4); },
  lamp(g, x, y) { box(g, x - 24, y - 22, x + 24, y - 2, 4); path(g, [[x + 2, y - 23], [x + 2, y - 40], [x - 8, y - 48], [x + 13, y - 48], [x + 4, y - 40]], 3.4); },
  sink(g, x, y) { path(g, [[x - 26, y - 22], [x - 21, y - 4], [x + 21, y - 4], [x + 26, y - 22], [x - 26, y - 22]], 4); path(g, [[x, y - 23], [x, y - 36], [x + 9, y - 36], [x + 9, y - 28]], 3); },
  window(g, x, y, k = 1) { const s = 17 * k; blank(g, quad(x - s, y - s * 2, x + s, y)); rub(g, [x - s, y - s * 2, x + s, y], { gap: 4.4, w: 3.4, v: 0.04, seed: Math.round(y) }); box(g, x - s, y - s * 2, x + s, y, 3.6); line(g, [x, y - s * 2], [x, y], 3, 0.6, 1); line(g, [x - s, y - s], [x + s, y - s], 3, 0.6, 1); },
  board(g, x, y, k = 1) { const w = 66 * k; blank(g, quad(x - w, y - 44, x + w, y)); rub(g, [x - w, y - 44, x + w, y], { gap: 4, w: 4, v: 0.05 }); box(g, x - w, y - 44, x + w, y, 4.4); },
  notes(g, x, y) { THING.board(g, x, y, 0.62); for (let i = 0; i < 3; i++) line(g, [x - 34, y - 34 + i * 12], [x + 34, y - 35 + i * 12], 2, 0.7, 1); },
  face(g, x, y) { blank(g, quad(x - 9, y - 24, x + 9, y)); box(g, x - 9, y - 24, x + 9, y, 3); wax(g, oval(x, y - 12, 5, 7, 0, TAU, 11), 2.2, 0.04, 1); for (const e of [-1, 1]) line(g, [x + e * 2.2, y - 14], [x + e * 2.2, y - 12.5], 2.6, 0, 1); },
  basket(g, x, y) { box(g, x - 26, y - 34, x + 26, y, 4.4); wax(g, oval(x, y + 4, 13, 5), 4); for (let i = -2; i < 3; i++) line(g, [x + i * 5, y + 6], [x + i * 3.2, y + 24], 2, 0.06, 1); },
  leaf: (g, x, y) => door(g, x, y, 0.62, 'shut'),
  // Every one of the shoe lockers, in a wall that's lying down. open: all of the little doors
  lockers(g, x, y0, y1, open) { const [w, n] = [17, 9]; blank(g, quad(x - w, y1, x + w, y0)); box(g, x - w, y1, x + w, y0, 4); line(g, [x, y1], [x, y0], 3); for (let i = 1; i < n; i++) line(g, [x - w, mix(y0, y1, i / n)], [x + w, mix(y0, y1, i / n)], 2.8); if (open) for (let i = 0; i < n; i++) for (const e of [-1, 0]) { const [a, b] = [x + e * w, mix(y0, y1, (i + 0.5) / n)]; rub(g, [a + 2, b - 6, a + w - 2, b + 6], { gap: 3.4, w: 3, v: 0.02, over: 0, seed: i }); path(g, [[a + (e ? 0 : w), b - 8], [a + (e ? -11 : w + 11), b - 13], [a + (e ? -11 : w + 11), b + 3], [a + (e ? 0 : w), b + 8]], 2.8, 0.03, 1); } },
  ball(g, x, y) { wax(g, oval(x, y - 17, 17, 17), 5); path(g, [[x - 15, y - 22], [x, y - 14], [x + 15, y - 22]], 3); line(g, [x, y - 33], [x, y - 1], 3); }, tower(g, x, y) { for (let i = 0; i < 4; i++) THING.chair(g, x + (i % 2 ? 3 : -3), y - i * 21, 0.72); },
  umbrella(g, x, y) { wax(g, oval(x, y - 14, 30, 27, Math.PI, TAU, 15), 5); path(g, [[x - 30, y - 14], [x - 20, y - 8], [x - 10, y - 14], [x, y - 8], [x + 10, y - 14], [x + 20, y - 8], [x + 30, y - 14]], 4); rub(g, [x - 22, y - 32, x + 22, y - 14], { gap: 5, w: 4, v: 0.05 }); path(g, [[x, y - 8], [x + 2, y + 6], [x + 9, y + 6]], 4); }, boats(g, x, y) { for (let i = 0; i < 5; i++) { const [a, b] = [x - 8 + 4 * (i % 2), y - 58 + i * 15]; path(g, [[a - 13, b - 6], [a - 7, b], [a + 7, b], [a + 13, b - 6], [a - 13, b - 6]], 3); path(g, [[a - 5, b - 7], [a, b - 15], [a + 5, b - 7]], 3); } },
  tin(g, x, y) { blank(g, quad(x - 17, y - 14, x + 17, y)); path(g, [[x - 17, y - 14], [x - 16, y], [x + 16, y], [x + 17, y - 14]], 4.6); wax(g, oval(x, y - 14, 18, 6), 4.6); }, balloon(g, x, y, k = 1) { blank(g, oval(x, y, 15 * k, 19 * k)); wax(g, oval(x, y, 15 * k, 19 * k), 4.4); path(g, Array.from({ length: 6 }, (_, i) => { const a = -TAU / 4 + i * TAU * 0.4; return [x + 7 * k * Math.cos(a), y + 7 * k * Math.sin(a)]; }), 2.4); path(g, [[x - 4, y + 23 * k], [x, y + 19 * k], [x + 4, y + 23 * k], [x - 4, y + 23 * k]], 3); },
};
const door = (g, x, y, k, how) => { const [w, h] = [17 * k, 52 * k]; blank(g, quad(x - w, y - h, x + w, y)); if (how === 'open') { rub(g, [x - w, y - h, x + w, y], { gap: 3, w: 5, v: 0, over: 1 }); rub(g, [x - w, y - h, x + w, y], { gap: 4, w: 5, v: 0, lean: -0.3, over: 1, seed: 5 }); path(g, [[x + w, y - h], [x + w * 2.1, y - h * 1.12], [x + w * 2.1, y + h * 0.13], [x + w, y]], 4.6); } else { rub(g, [x - w, y - h, x + w, y], { gap: 8, w: 3, v: 0.16, over: 0 }); wax(g, oval(x + w * 0.55, y - h * 0.45, 2.4, 2.4, 0, TAU, 7), 3); } box(g, x - w, y - h, x + w, y, 5); };
export const cross = (g, x, y, s = 17, w = 9, v = 0) => { line(g, [x - s, y - s], [x + s, y + s], w, v); line(g, [x + s, y - s * 0.9], [x - s, y + s], w, v); };

// Where the rest of the furniture is, in the room's own meters. up: which way somebody who's coming in at the first door is looking when she's looking at the other one (the room's turned so that's at the top)
const SEATS = [0, 1, 2, 3, 4].flatMap((i) => [0, 1, 2, 3].map((j) => ['desk', 0.2 + j * 1.25, -1.6 - i * 1.15]));
export const PLANS = {
  shoes: { room: [-2.9, 2.9, -9.6, 0], up: 0, at: [], over(g, at, { open }) { for (const x of [-2.55, 0, 2.55]) THING.lockers(g, at(x, 0)[0], at(0, -1.6)[1], at(0, -8.4)[1], open); } },
  hall: { room: [-1.35, 1.35, -17, 0], up: 0, at: [...[-2.4, -4.8, -9.6, -12, -14.4].map((z) => ['window', -2.0, z, 0.8]), ['sink', -1.75, -7.4], ...[-2.1, -7.7, -10.1].map((z) => ['leaf', 1.72, z])] },
  classroom: { room: [-1.5, 7.9, -7.1, 0], up: Math.PI / 2, at: [['board', 8.0, -3.75], ...[0, 2.2, 4.4, 6.4].map((x) => ['window', x, -7.55, 0.8]), ...SEATS] },
  music: { room: [-3.7, 3.7, -8.4, 0], up: 0, at: [['notes', -2.15, -8.5], ...[-1.4, -3.2, -4.9, -6.6].flatMap((z) => [['face', -4.05, z], ['face', 4.05, z]]), ['piano', -1.95, -5.3], ['chair', 1.5, -5.6, 0.62], ['stand', 0.9, -5.2], ['chair', 2.5, -4.2, 0.62], ['stand', 1.9, -3.9], ['chair', 2.6, -6.6, 0.62]] },
  library: { room: [-5.2, 5.2, -13.2, 0], up: 0, at: [-1.9, -4.1, -6.3, -8.5, -10.7].flatMap((z) => [['shelf', -2.85, z], ['shelf', 2.85, z]]) },
  nurse: { room: [-3.4, 2.8, -6.6, 0], up: 0, at: [['bed', -2.3, -1.95], ['bed', -2.3, -4.75], ['curtain', -2.2, -3.1], ['lamp', 2.3, -3.3], ['sink', 2.5, -1.35], ['window', 2.4, -6.7, 0.7]] },
  bed: { room: [-2.15, 2.15, -5.2, 0], up: 0, at: [['window', 0.9, -5.35, 1.2]], over(g, at) { const [x0, y0] = at(-2.1, -0.25); const [x1, y1] = at(-1.1, -2.35); blank(g, quad(x0, y1, x1, y0)); rub(g, [x0 + 4, y1 + 4, x1 - 4, y0 - 44], { gap: 9, w: 3.6, v: 0.12 }); box(g, x0, y1, x1, y0, 5); line(g, [x0, y0 - 42], [x1, y0 - 44], 4); wax(g, oval((x0 + x1) / 2, y0 - 20, 23, 13), 4, 0.04); } },
};
const DOORS = { shoes: [0, -9.6], hall: [1.35, -15.7], classroom: [6.3, 0], music: [0, -8.4], library: [0, -13.2], nurse: [1.55, -6.6], bed: [0, -5.2] };

const sheet = () => { const N = level() > 1 ? 1024 : 512; const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = gray(PAPER); g.fillRect(0, 0, N, N); g.scale(N / PW, N / PW); return [c, g, N]; };
// The paper's rough, so the crayon isn't on all of it, and less of it is where nobody's pressed very hard. It's been folded twice.
function* paper(name, c, g, N) {
  const base = PAPER * 255; const s = N / 512; const rows = Math.ceil(N * 0.75 / 8); const at = [N / 2, N * 0.375]; for (let k = 0; k < 8; k++) { const y0 = k * rows; const im = g.getImageData(0, y0, N, rows); const d = im.data; for (let y = 0; y < rows; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; let v = d[i]; const Y = y + y0; const q = dice(x >> 1, Y >> 1, 9); if (v < base - 6 && q < (v < 14 ? 0.12 : 0.3)) v = mix(v, base, 0.4 + 0.5 * dice(x >> 1, Y >> 1, 2)); v += (dice(x, Y, 4) - 0.5) * 8 + 9 * noise(x / 90, Y / 90, 6); const fx = Math.abs(x - at[0]) / s; const fy = Math.abs(Y - at[1]) / s; if (fx < 1.3 || fy < 1.3) v *= 0.78; else if (fx < 3.6 || fy < 3.6) v *= 1.08; d[i] = d[i + 1] = d[i + 2] = v; } g.putImageData(im, 0, y0); yield; }
  Object.assign(textures(name), { canvas: c, data: undefined, once: true, mode: 1, gain: 1, bump: 0 });
}
export function* drawing(name, D) {
  const { room, no, me, who, thing, words = null, clean = false, balloon = false } = D; const P = PLANS[room]; const [c, g, N] = sheet(); const r = small(no * 91 + (D.seed || 1) * 7 + 3); shake = 0.8 + no * 0.11; const [cu, su] = [Math.cos(P.up), Math.sin(P.up)]; const flat = (x, z) => [x * cu + z * su, x * su - z * cu]; // to the right, and ahead
  const cs = [[P.room[0], P.room[2]], [P.room[1], P.room[3]]].map((p) => flat(...p)); const [A0, A1] = [Math.min(cs[0][0], cs[1][0]), Math.max(cs[0][0], cs[1][0])]; const B1 = Math.max(cs[0][1], cs[1][1]); const mine = flat(...me); const B0 = Math.min(Math.min(cs[0][1], cs[1][1]), mine[1] - 0.4); const sx = clamp(330 / (A1 - A0), 42, 62); const cx = 250; const [top, low] = [150, 366]; const at = (x, z) => { const [a, b] = flat(x, z); return [cx + (a - (A0 + A1) / 2) * sx, low - (b - B0) / (B1 - B0) * (low - top)]; }; yield;
  // The floor and the walls.
  const [x0, x1] = [cx - (A1 - A0) / 2 * sx - 8, cx + (A1 - A0) / 2 * sx + 8]; rub(g, [x0 + 4, top + 6, x1 - 4, low], { gap: 21 - no * 1.6, w: 2.6, v: 0.24, lean: 0.12, seed: no }); path(g, [[x0 + 2, top - 3], [x0, low + 8]], 6); path(g, [[x1, top - 5], [x1 + 3, low + 6]], 6); line(g, [x0 - 7, top], [x1 + 8, top - 2], 6); for (const e of [x0, x1]) line(g, [e, top], [e + (e < cx ? -16 : 16), top - 58], 4.6); yield; P.over?.(g, at, D); yield;
  // Both of the doors, and what's to be done about them.
  const far = DOORS[room]; const fp = at(...far); const np = at(0, 0); const df = clean || !D.far ? null : D.far; door(g, fp[0], Math.min(fp[1], low), 1, df === 'open' && !clean ? 'open' : 'shut'); if (D.near) door(g, np[0], low + 8, 0.72, clean ? 'shut' : D.near); yield;
  const all = P.at.map(([k, x, z, s]) => { const [a, b] = at(x, z); return [b, () => THING[k](g, a, b, s)]; }); if (thing) { const [a, b] = at(...D.spot); all.push([b, () => THING[thing](g, a, b)]); }
  // The two of them. She's as tall as a door is, and the other one's got a chair.
  const [mx, my] = at(...me); const tall = 112; const [hx, hy] = who ? at(...who) : [0, 0]; const s = who ? [0, 30, 58, 92, 118, 122, 0, 126][no] : 0; const wx = who ? (Math.abs(hx - mx) < s * 0.62 && Math.abs(hy - my) < 60 ? mx + (hx < mx ? -1 : 1) * s * 0.64 : hx) : 0; const wy = Math.min(hy, low + 8); const mood = clean ? 1 : [0, 1, 1, 0, -1, -2, 0, -2][no];
  if (who) all.push([wy, () => { THING.chair(g, wx, wy, s / 58); if (clean) doll(g, wx, wy - s * 0.06, s * 0.98, { mood: 1, sat: true }); else { scrawl(g, wx, wy - s * 0.1, s * 1.02, Math.min(6, no + 1), r); if (no > 3) torn(g, wx + s * 0.03, wy - s * 0.62, s * (no > 4 ? 0.17 : 0.12), r); } }]);
  all.push([Math.min(my, low), () => { const y = Math.min(my, low); doll(g, mx, y, tall, { mood }); if (balloon) { const e = wx > mx && who ? -1 : 1; path(g, [[mx + e * tall * 0.27, y - tall * 0.43], [mx + e * tall * 0.34, y - tall * 0.8], [mx + e * tall * 0.3, y - tall * 1.02]], 2.6, 0.05); THING.balloon(g, mx + e * tall * 0.31, y - tall * 1.2, 1); } }]);
  all.sort((a, b) => a[0] - b[0]); for (const [, f] of all) { f(); yield; }
  // The cross, and on a door that's open and black it's scratched into the crayon.
  if (!clean) { const X = D.near === 'cross' ? [np[0], low - 14] : df === 'cross' || df === 'open' ? [fp[0] + (room === 'classroom' || room === 'hall' ? 4 : 0), Math.min(fp[1], low) - 24] : null; if (X) cross(g, ...X, 17 + no, 8 + no * 0.6, df === 'open' ? 0.74 : 0); if (D.far === 'out') { rub(g, [fp[0] - 24, fp[1] - 62, fp[0] + 24, fp[1] + 4], { gap: 4.4, w: 5, v: 0, seed: 8 }); rub(g, [fp[0] - 24, fp[1] - 62, fp[0] + 24, fp[1] + 4], { gap: 5, w: 5, v: 0, lean: -0.4, seed: 4 }); } if (D.tin) { const [a, b] = at(...D.tin); THING.tin(g, a, b); wax(g, oval(a, b - 8, 30, 24, 0.4, TAU + 0.9), 4.6, 0.03); } if (D.hint) THING.balloon(g, fp[0] + 40, fp[1] - 40, 0.85); }
  yield; if (clean || no < 4) lamb(g, 38, 344, clean ? 1 : no); sun(g, clean ? 1 : no, r); if (words) for (const [i, l] of [].concat(words).entries()) write(g, l, 20 + 12 * i, 14 + i * 43, l.length < 8 && no > 3 ? 58 : no > 3 ? 42 : 35, { w: no > 3 ? 9 : 6, seed: no + i * 5, back: D.back || [], wild: Math.min(1.35, 0.8 + no * 0.13) }); yield; shake = 1; yield* paper(name, c, g, N);
}
// The gym. She's in the middle of it, and there's nothing else.
export function* gymnasium(name) {
  const [c, g, N] = sheet(); shake = 1; path(g, [[26, 372], [120, 128], [392, 126], [488, 372]], 6); path(g, [[120, 128], [118, 24]], 5); path(g, [[392, 126], [396, 22]], 5); rub(g, [60, 140, 452, 370], { gap: 27, w: 2.4, v: 0.26, lean: 0.2 }); yield; for (const y of [150, 196, 262]) wax(g, oval(256, y, (y - 90) * 0.72, (y - 90) * 0.16), 4, 0.06); yield; THING.basket(g, 256, 92); door(g, 256, 128, 0.42, 'shut'); cross(g, 256, 117, 9, 5); door(g, 256, 376, 0.42, 'shut'); yield; doll(g, 262, 252, 24, { mood: 0 }); wax(g, oval(486, 26, 38, 38, 1.6, 3.4, 12), 4, 0.24, 1); yield; shake = 1; yield* paper(name, c, g, N);
}
// She's in bed, and she's asleep. Somebody's sitting next to it.
export function* asleep(name) {
  const [c, g, N] = sheet(); shake = 0.85; line(g, [10, 236], [502, 232], 6); rub(g, [14, 244, 498, 380], { gap: 24, w: 2.4, v: 0.26, lean: 0.2 }); THING.window(g, 404, 156, 2.1); yield; const [x, y] = [186, 330]; blank(g, quad(x - 150, y - 92, x + 150, y - 20)); path(g, [[x - 152, y - 150], [x - 150, y + 14]], 8); path(g, [[x + 150, y - 112], [x + 152, y + 14]], 8); box(g, x - 150, y - 88, x + 150, y - 22, 6); wax(g, oval(x - 96, y - 98, 46, 20), 5); yield; doll(g, x - 96, y - 112, 176, { asleep: true }); yield; blank(g, quad(x - 60, y - 104, x + 146, y - 24)); rub(g, [x - 60, y - 104, x + 146, y - 24], { gap: 10, w: 4.6, v: 0.12 }); path(g, [[x - 60, y - 22], [x - 62, y - 100], [x + 40, y - 112], [x + 146, y - 96]], 6); yield; const s = 134; THING.chair(g, 416, 352, 2.3); doll(g, 416, 346, s, { mood: 1, sat: true }); yield;
  wax(g, oval(300, 366, 13, 8), 4.4); for (const [a, b] of [[-5, -2], [4, -2], [0, 3]]) wax(g, oval(300 + a, 366 + b, 1.2, 1.2, 0, TAU, 5), 2.4, 0.03, 1); for (const [a, b, h] of [[214, 176, 13], [238, 156, 18], [268, 130, 24]]) path(g, [[a, b - h], [a + h, b - h], [a, b], [a + h, b]], 4); write(g, 'DARLEY', 26, 18, 34, { w: 6, v: 0.03, back: [2], seed: 4, wild: 0.8 }); lamb(g, 224, 40, 1); yield; shake = 1; yield* paper(name, c, g, N);
}

// What somebody's drawn on something that's really there, and it's only the crayon: around it there's nothing.
//   out     a door that's been crossed out       cross   the one that she's supposed to take       mask   the face of a fox, on paper (it's got holes for eyes)
export function marked(name, kind) {
  const [w, h] = kind === 'mask' ? [256, 256] : [256, 512]; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); shake = 1; const r = small(77);
  if (kind === 'out') { const p = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 26; j++) p.push([j % 2 ? 236 - 26 * r() : 18 + 30 * r(), 40 + j * 17 + 24 * (r() - 0.5) + i * 5]); wax(g, through(p, 9), 9, 0.02, 1); for (let i = 0; i < 3; i++) rub(g, [40, 60, 220, 460], { gap: 26, w: 8, v: 0.03, lean: 0.4 * (i - 1), over: 12, seed: i }); }
  if (kind === 'cross') { cross(g, 128, 250, 92, 17, 0.02); cross(g, 131, 247, 90, 9, 0.02); }
  if (kind === 'mask') {
    shake = 0.25; const face = [[128, 246], [96, 224], [60, 168], [34, 118], [26, 60], [22, 8], [66, 50], [96, 64], [128, 66], [160, 64], [190, 50], [234, 8], [230, 60], [222, 118], [196, 168], [160, 224], [128, 246]]; g.fillStyle = gray(0.86); g.beginPath(); face.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.fill(); g.save(); g.clip(); for (let i = 0; i < 2600; i++) { g.fillStyle = gray(r() < 0.5 ? 0.2 : 0.75, 0.05); g.fillRect(256 * r(), 256 * r(), 5, 2); }
    for (const e of [-1, 1]) { rub(g, [128 + e * 84 - 13, 30, 128 + e * 84 + 13, 66], { gap: 5, w: 5, v: 0.1, over: 0 }); for (let i = 0; i < 3; i++) path(g, [[128 + e * 44, 172 + i * 11], [128 + e * 88, 160 + i * 15]], 4, 0.08); wax(g, oval(128 + e * 46, 126, 28, 13, 0, TAU, 21), 6, 0.05); line(g, [128 + e * 20, 98], [128 + e * 58, 88], 6, 0.1); } wax(g, oval(128, 84, 9, 13), 6, 0.12); g.restore(); path(g, [[116, 206], [140, 206], [128, 219], [116, 206]], 7, 0.03); path(g, [[128, 219], [128, 230]], 4, 0.05); path(g, face, 4, 0.16, 1);
    g.globalCompositeOperation = 'destination-out'; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(128 + e * 46, 126, 19, 7.5, e * 0.28, 0, TAU); g.fill(); }
  }
  shake = 1; Object.assign(textures(name), { canvas: c, data: undefined, once: true, mode: 0, gain: 1, bump: 0 });
}
