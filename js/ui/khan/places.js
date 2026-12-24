// What the horror's 3D places are made of (drawn by gl.js, walked through by walk.js).
//
//   textures(name)          a material's picture, worked out here: no image files
//   village(G, opts)        Khan's village, a long time after: about thirty houses, and the last one
//   dorm(G, opts)           Room 214 at night, from the inside
//   corridor / gate / canteen / oneDoor (G)      what the training tapes were filmed in
//   girl(G, odd) · man(G) · mother(G)            people the card doesn't draw: flat black blocks
//
// Lengths are meters. −z is north, +x is east. What's in the village follows docs/khan/FACTS.md.
import { Mesh, mat4 } from './gl.js';

// ───────────────────────── materials ─────────────────────────
const h2 = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 974711) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
// Smooth noise that repeats after p cells, so a texture can be laid end to end.
function vn(x, y, px, py, s) {
  const xi = Math.floor(x); const yi = Math.floor(y); const fx = x - xi; const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx); const v = fy * fy * (3 - 2 * fy);
  const x0 = ((xi % px) + px) % px; const x1 = (x0 + 1) % px; const y0 = ((yi % py) + py) % py; const y1 = (y0 + 1) % py;
  const a = h2(x0, y0, s); const b = h2(x1, y0, s); const c = h2(x0, y1, s); const d = h2(x1, y1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fb = (u, v, p, q, s, o = 4) => { let r = 0; let a = 0.5; for (let i = 0; i < o; i++) { r += a * vn(u * p, v * q, p, q, s + i * 13); p *= 2; q *= 2; a *= 0.5; } return r / (1 - 0.5 ** o); };
const st = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const fr = (x) => x - Math.floor(x);

// Boards lying along u, `n` of them up the tile: gaps, nails at the joints, grain.
function boards(u, v, n, s, { lo = 0.3, hi = 0.5, gap = 0.07, nails = true, grain = 0.22 } = {}) {
  const r = Math.floor(v * n); const f = fr(v * n); const joint = h2(r, 1, s); const d = Math.min(fr(u - joint), fr(joint - u));
  let a = lo + (hi - lo) * h2(r + (fr(u - joint) > 0.5 ? 40 : 0), 2, s) + (fb(u, v, 5, n * 14, s + 3, 3) - 0.5) * grain * 2;
  const knot = h2(r, 7, s); const kd = Math.hypot((fr(u - knot + 0.5) - 0.5) * 9, (f - 0.5) * 1.6); if (kd < 0.5) a *= 0.55 + kd * 0.7;
  if (f < gap) a *= 0.12 + f / gap * 0.35; else if (f < gap * 1.9) a *= 1.22;
  if (f > 1 - gap * 0.6) a *= 0.7;
  if (d < 0.004) a *= 0.2;
  if (nails) for (const q of [0.28, 0.74]) { const e = Math.hypot((d - 0.018) * 256, (f - q) * 256 / n * 1); if (e < 2.1) a = e < 1.3 ? 0.04 : a * 1.3; }
  return a;
}
const RECIPES = {
  fog: { size: 128, raw: true, f: (u, v) => fb(u, v, 4, 4, 91, 4) },
  snow: { m: 5, size: 512, bump: 1.6, raw: true, f: (u, v) => 0.66 + (fb(u, v, 5, 5, 1, 4) - 0.5) * 0.42 + (fb(u, v, 60, 60, 2, 2) - 0.5) * 0.24 + (h2(Math.floor(u * 512), Math.floor(v * 512), 3) > 0.988 ? 0.07 : 0) - 0.09 * st(0.58, 0.72, fb(u, v, 24, 9, 4, 2)) },
  plank: { m: 1.7, size: 512, f: (u, v) => boards(u, v, 9, 11) * (0.75 + 0.5 * fb(u, v, 4, 4, 12, 2)) },
  shed: { m: 1.7, size: 256, f: (u, v) => boards(v, u, 10, 14, { lo: 0.22, hi: 0.4 }) },
  // Wood that's been on fire: split into scales, with ash along the splits.
  burnt: { m: 1.5, size: 512, f(u, v) { const r = Math.floor(v * 8); const f = fr(v * 8); const cu = u * 26 + h2(r, 3, 21) * 9 + fb(u, v, 8, 8, 22, 2) * 3; const e = Math.min(fr(cu), 1 - fr(cu)); let a = 0.13 + 0.15 * h2(Math.floor(cu), r, 23) + (fb(u, v, 10, 40, 24, 3) - 0.5) * 0.16; if (e < 0.09) a *= 0.22; const ash = fb(u, v, 6, 6, 25, 4); if (ash > 0.58) a += (ash - 0.58) * 2.3 * (0.4 + 0.6 * h2(Math.floor(u * 256), Math.floor(v * 256), 26)); if (f < 0.09) a *= 0.2; else if (f < 0.17) a += 0.07; return a; } },
  brick: { m: 1.5, size: 256, f(u, v) { const r = Math.floor(v * 16); const x = u * 6 + (r % 2) * 0.5; const f = fr(v * 16); const g = fr(x); if (f < 0.16 || g < 0.05) return 0.5 + 0.1 * fb(u, v, 40, 40, 31, 2); return (0.2 + 0.18 * h2(Math.floor(x) % 6, r, 32) + (fb(u, v, 30, 30, 33, 3) - 0.5) * 0.18) * (fb(u, v, 4, 4, 34, 3) > 0.6 ? 0.45 : 1); } },
  plaster: { m: 3, size: 256, f(u, v) { const c = fb(u, v, 5, 5, 41, 5); const crack = Math.abs(c - 0.5) < 0.0035 && fb(u, v, 3, 3, 44, 2) > 0.52; return crack ? 0.2 : 0.5 + (fb(u, v, 3, 3, 42, 4) - 0.5) * 0.34 + (fb(u, v, 70, 70, 43, 2) - 0.5) * 0.08; } },
  lino: { m: 2, size: 256, f(u, v) { const x = Math.floor(u * 6); const y = Math.floor(v * 6); const e = Math.min(fr(u * 6), fr(v * 6)); let a = ((x + y) % 2 ? 0.3 : 0.44) + (h2(x, y, 51) - 0.5) * 0.06 + (fb(u, v, 90, 90, 52, 2) - 0.5) * 0.14; if (e < 0.02) a *= 0.4; const s = fb(u, v, 3, 22, 53, 3); if (s > 0.64) a += 0.16; if (fb(u, v, 4, 4, 54, 3) < 0.36) a *= 0.7; return a; } },
  floor: { m: 1.6, size: 256, f: (u, v) => boards(v, u, 12, 61, { lo: 0.26, hi: 0.4, gap: 0.05, nails: false, grain: 0.16 }) * (0.8 + 0.35 * fb(u, v, 4, 4, 62, 3)) },
  wood: { m: 0.9, size: 256, f: (u, v) => 0.27 + (fb(u, v, 26, 3, 71, 4) - 0.5) * 0.3 + (fr(u * 3) < 0.02 ? -0.14 : 0) },
  door: { m: 1, size: 256, once: true, f(u, v) { const p = (x0, x1, y0, y1) => { const x = Math.min(u - x0, x1 - u); const y = Math.min(v - y0, y1 - v); const d = Math.min(x, y); return d < 0 ? 0 : d < 0.018 ? -0.17 : d < 0.036 ? 0.12 : -0.03; }; return 0.33 + (fb(u, v, 30, 3, 73, 4) - 0.5) * 0.18 + p(0.14, 0.86, 0.54, 0.92) + p(0.14, 0.86, 0.1, 0.46) - (v < 0.05 ? 0.08 : 0); } },
  iron: { m: 1, size: 256, f: (u, v) => 0.16 + (fb(u, v, 9, 9, 81, 4) - 0.5) * 0.24 + (fb(u, v, 40, 4, 82, 2) > 0.63 ? 0.14 : 0) },
  sheet: { m: 1.4, size: 256, f: (u, v) => 0.3 + 0.17 * Math.sin(u * Math.PI * 2 * 16) + (fb(u, v, 5, 9, 83, 4) - 0.5) * 0.36 },
  cloth: { m: 1, size: 256, f: (u, v) => 0.6 + (fb(u, v, 4, 7, 86, 4) - 0.5) * 0.5 + (Math.floor(u * 128) + Math.floor(v * 128)) % 2 * 0.05 },
  ice: { m: 1, size: 256, f: (u, v) => 0.86 + (fb(u, v, 20, 3, 88, 3) - 0.5) * 0.5 },
  straw: { m: 0.8, size: 256, f: (u, v) => 0.2 + 0.5 * st(0.5, 0.7, fb(u, v, 50, 6, 89, 3)) },
  asphalt: { m: 3, size: 256, f: (u, v) => 0.2 + (fb(u, v, 70, 70, 95, 2) - 0.5) * 0.24 + (fb(u, v, 4, 4, 96, 3) - 0.5) * 0.1 },
  paper: { size: 64, once: true, f: (u, v) => (u > 0.12 && u < 0.86 && fr(v * 11) < 0.35 && h2(Math.floor(u * 14), Math.floor(v * 11), 97) > 0.2 && v < 0.88 ? 0.28 : 0.86) },
  white: { size: 4, f: () => 1 }, dark: { size: 4, f: () => 0.03 }, gray: { size: 4, f: () => 0.45 },
  glow: { size: 4, mode: 1, gain: 2.4, f: () => 1 },
  sky: { size: 4, mode: 4, f: () => 0 },
  fire: { size: 4, mode: 2, gain: 1.6, f: () => 1 },
  black: { size: 4, f: () => 0 },
};
// Meters a material covers before it repeats.
const SCALE = Object.fromEntries(Object.entries(RECIPES).map(([k, r]) => [k, r.m || 1]));

const cache = new Map();
// Written things: "say:TEXT" (white on dark plate), "chalk:TEXT" (on church planks), "num:214", "clock:3:12".
function written(name) {
  const [kind, ...rest] = name.split(':'); const text = rest.join(':');
  const c = document.createElement('canvas'); c.width = kind === 'chalk' ? 256 : 256; c.height = kind === 'chalk' ? 512 : 128;
  const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  const font = (px) => { g.font = `${px}px VT323, monospace`; };
  if (kind === 'chalk') {
    const im = g.createImageData(256, 512);
    for (let y = 0; y < 512; y++) for (let x = 0; x < 256; x++) { const v = Math.max(0, Math.min(255, boards(y / 512 * 1.3, x / 256, 6, 11, { lo: 0.3, hi: 0.46 }) * 235)); im.data.set([v, v, v, 255], (y * 256 + x) * 4); }
    g.putImageData(im, 0, 0);
    // Above the bar, where you can read it.
    const lines = text.length > 6 && text.includes(' ') ? [text.slice(0, text.lastIndexOf(' ')), text.slice(text.lastIndexOf(' ') + 1)] : [text]; font(lines.some((w) => w.length > 6) ? 72 : 104);
    lines.forEach((w, i) => { g.save(); g.translate(128 + (i % 2 ? 7 : -4), lines.length > 1 ? 78 + i * 88 : 140); g.rotate((i % 2 ? 1 : -1) * 0.035); for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(255,255,255,${0.5 + k * 0.05})`; g.fillText(w, Math.sin(k * 9) * 2, Math.cos(k * 7) * 2); } g.restore(); });
    for (let i = 0; i < 1500; i++) { const x = h2(i, 1, 5) * 256; const y = 30 + h2(i, 2, 5) * 200; g.fillStyle = 'rgba(70,70,70,.5)'; g.fillRect(x, y, 2, 1); }
  } else if (kind === 'clock') {
    g.fillStyle = '#050505'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#fff'; font(128); g.fillText(text, 128, 62);
  } else {
    g.fillStyle = kind === 'num' ? '#d9d9d9' : '#262626'; g.fillRect(0, 0, 256, 128); g.strokeStyle = kind === 'num' ? '#444' : '#ccc'; g.lineWidth = 6; g.strokeRect(8, 8, 240, 112);
    g.fillStyle = kind === 'num' ? '#0a0a0a' : '#f4f4f4'; font(text.length > 6 ? 46 : 116); if (text.length > 9) { const w = text.split(' '); w.forEach((x, i) => g.fillText(x, 128, 64 + (i - (w.length - 1) / 2) * 44)); } else g.fillText(text, 128, 64);
  }
  return { canvas: c, once: true, mode: kind === 'clock' ? 1 : 0, gain: kind === 'clock' ? 0.85 : 1 };
}
// Marks on the ground: how dark, and how much of it (gray + alpha).
function mark(name) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); const im = g.createImageData(64, 128);
  const el = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
  for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) {
    let a = 0;
    if (name === 'boot') { const d = Math.min(el(x, y, 32, 40, 21, 34), el(x, y, 32, 98, 16, 22), Math.abs(x - 32) < 12 && y > 50 && y < 96 ? 0.9 : 9); a = d < 1 ? 1 - d * 0.35 : 0; if (a && y % 12 < 4 && d < 0.8) a *= 0.72; }
    else if (name === 'bare') { let d = Math.min(el(x, y, 31, 52, 19, 22), el(x, y, 34, 98, 14, 20), Math.abs(x - 38) < 8 && y > 50 && y < 98 ? 0.8 : 9); [[17, 22, 7, 10], [30, 17, 5, 7], [40, 19, 5, 6], [48, 25, 4, 6], [53, 33, 4, 5]].forEach((t) => { d = Math.min(d, el(x, y, ...t)); }); a = d < 1 ? 1 - d * 0.3 : 0; }
    else { const d = el(x, y, 32, 64, 32, 64); a = d < 1 ? (1 - d) ** 1.2 : 0; }  // a soft shadow
    const v = name === 'shade' ? 20 : 10;
    im.data.set([v, v, v, Math.round(Math.min(1, a * 1.15) * 245)], (y * 64 + x) * 4);
  }
  g.putImageData(im, 0, 0);
  return { canvas: c, once: true };
}
export function textures(name) {
  if (name.startsWith('clock:') || name === 'clock') return written(name === 'clock' ? 'clock:-:--' : name);
  if (cache.has(name)) return cache.get(name);
  let out;
  if (name.includes(':')) out = written(name);
  else if (['boot', 'bare', 'shade'].includes(name)) out = mark(name);
  else {
    const R = RECIPES[name] || RECIPES.gray; const N = R.size; const data = new Uint8Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) data[y * N + x] = Math.max(0, Math.min(255, Math.round(R.f(x / N, y / N) * 255)));
    if (!R.raw && N > 16) { let mean = 0; for (const v of data) mean += v; mean /= data.length; for (let i = 0; i < data.length; i++) data[i] = Math.max(0, Math.min(255, mean + (data[i] - mean) * (R.k || 1.55))); }
    out = { size: N, data, bump: R.bump || 0, once: !!R.once, mode: R.mode || 0, gain: R.gain ?? 1 };
  }
  cache.set(name, out);
  return out;
}

// The materials take about a second to work out the first time. This does them one at a time, while nothing's happening.
export function prepare() {
  const names = Object.keys(RECIPES).filter((n) => !cache.has(n)); const later = window.requestIdleCallback || ((f) => setTimeout(f, 60));
  const step = () => { const n = names.shift(); if (!n) return; textures(n); later(step); };
  later(step);
}

const mesh = () => new Mesh(SCALE);
const seeded = (s) => { let x = s >>> 0; return () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; };
// Local to world, for things built out of many boxes.
const frame = (x, z, ry) => { const c = Math.cos(ry); const s = Math.sin(ry); return (a, b) => [x + a * c + b * s, z - a * s + b * c]; };

// ───────────────────────── small things ─────────────────────────
function bucket(m, x, y, z, r, { tip = 0, ry = 0, ice = true } = {}) {
  m.tube('iron', x, y + r, z, r * 0.8, r * 2, { r2: r, seg: 10, rz: tip, ry, inside: true, sh: 1.8 });
  if (ice && !tip) m.tube('ice', x, y + r * 1.75, z, r * 0.92, 0.03, { seg: 10 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; m.box('iron', x + Math.cos(a) * r, y + r * 2 + Math.sin(a) * r * 0.5, z, 0.05, 0.015, 0.015, { rz: a + 1.57, sh: 1.6 }); }
}
function hat(m, x, y, z, ry = 0) { m.tube('cloth', x, y + 0.09, z, 0.13, 0.17, { r2: 0.1, seg: 9, ry, sh: 0.42 }); m.tube('straw', x, y + 0.03, z, 0.17, 0.08, { r2: 0.17, seg: 10, ry, sh: 0.7 }); }
function bedFrame(m, x, y, z, ry, { mat = 'iron', w = 0.9, l = 1.95 } = {}) {
  const L = frame(x, z, ry); const b = (a, yy, c, ww, hh, dd) => { const [X, Z] = L(a, c); m.box(mat, X, y + yy, Z, ww, hh, dd, { ry, sh: 1.7 }); };
  for (const s of [-1, 1]) { for (const e of [-1, 1]) b(s * w / 2, e < 0 ? 0.5 : 0.35, e * l / 2, 0.05, e < 0 ? 1 : 0.7, 0.05); b(s * w / 2, 0.34, 0, 0.04, 0.05, l); }
  for (const e of [-1, 1]) { b(0, e < 0 ? 0.98 : 0.68, e * l / 2, w, 0.05, 0.05); for (let i = 1; i < 6; i++) b(-w / 2 + i * w / 6, e < 0 ? 0.66 : 0.52, e * l / 2, 0.02, e < 0 ? 0.62 : 0.34, 0.02); }
  for (let i = 1; i < 11; i++) b(0, 0.34, -l / 2 + i * l / 11, w, 0.015, 0.02);
}
function chair(m, x, y, z, ry, k = 1, mat = 'wood', sh = 1) {
  const L = frame(x, z, ry); const b = (a, yy, c, w, h, d) => { const [X, Z] = L(a * k, c * k); m.box(mat, X, y + yy * k, Z, w * k, h * k, d * k, { ry, sh }); };
  b(0, 0.44, 0, 0.4, 0.04, 0.4); for (const s of [-1, 1]) { b(s * 0.18, 0.22, 0.18, 0.04, 0.44, 0.04); b(s * 0.18, 0.45, -0.18, 0.04, 0.9, 0.04); } b(0, 0.8, -0.18, 0.36, 0.14, 0.025); b(0, 0.62, -0.18, 0.36, 0.05, 0.025);
}
function tableAt(m, x, y, z, w, d, { ry = 0, mat = 'wood', h = 0.72, sh = 1 } = {}) {
  const L = frame(x, z, ry); m.box(mat, x, y + h, z, w, 0.05, d, { ry, sh });
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const [X, Z] = L(a * (w / 2 - 0.05), b * (d / 2 - 0.05)); m.box(mat, X, y + h / 2, Z, 0.06, h, 0.06, { ry, sh: sh * 0.8, foot: 0.5 }); }
}
// A bare tree: a trunk that keeps forking.
function tree(m, x, y, z, k, r) {
  const go = (p, d, l, w, n) => { const e = [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l]; const mid = p.map((v, i) => (v + e[i]) / 2);
    m.box('wood', mid[0], mid[1], mid[2], w, l * 1.04, w, { rx: Math.atan2(d[2], Math.hypot(d[0], d[1])), rz: -Math.atan2(d[0], d[1]), sh: 0.5, faces: 'nsew' });
    if (n) for (let i = 0; i < (n > 2 ? 2 : 3); i++) { const q = [d[0] + (r() - 0.5) * 1.3, d[1] + (r() - 0.35) * 0.7, d[2] + (r() - 0.5) * 1.3]; const s = Math.hypot(...q); go(e, q.map((v) => v / s), l * (0.62 + r() * 0.2), w * 0.62, n - 1); } };
  go([x, y, z], [0.04, 1, 0.02], k, 0.26, 4);
}

// ───────────────────────── the village ─────────────────────────
export const SPOT = { start: [-2.1, 2.7], door: [0, -3.2], pump: [-30, -40], house: [35, -46], church: [2, -52] };
// Where each thing with a line of its own is, by a word in the line: x, z, how near, and whether she has to be looking.
export const THINGS = [
  [/gatepost/i, 0, -9, 3.8, true], [/tire/i, 19, -13, 3.4, true], [/battery/i, -17, -25, 2.8, true], [/wall/i, 30.8, -54.5, 4, true], [/bed frame/i, 16.5, -40, 3.4, true],
  [/shoe/i, 29.5, -38.5, 2.8, true], [/glove/i, -6, -34, 2.8, true], [/warm/i, -2.2, -50, 4, false], [/pump/i, -30, -40, 6.5, true], [/house/i, 33.5, -46, 8.5, true],
];
const TURN = -1.12; // the way the church's back wall faces, from north toward the last house
const ground = (x, z) => 0.17 * Math.sin(x * 0.31) * Math.cos(z * 0.27) + 0.07 * Math.sin(x * 0.9 + z * 0.7) + 0.1 * Math.sin(x * 0.11 + 1) * Math.sin(z * 0.13);

// What's left of one house: charred walls, down to whatever height they stopped burning at.
function ruin(m, r, x, z, ry, w, d, { mat = 'burnt', pipe = true, low = 0 } = {}) {
  const L = frame(x, z, ry); const y = ground(x, z); const gapSide = Math.floor(r() * 4);
  [[0, d / 2, w, 0], [w / 2, 0, d, Math.PI / 2], [0, -d / 2, w, Math.PI], [-w / 2, 0, d, -Math.PI / 2]].forEach(([a, b, len, turn], side) => {
    const n = Math.max(3, Math.round(len / 0.85)); const step = len / n; let hh = 0.3 + r() * 1.7; const gap = side === gapSide ? 1 + Math.floor(r() * (n - 2)) : -1;
    let run = null; const end = () => { if (run) { const mid = (run[0] + run[1]) / 2; const [X, Z] = P(mid); m.walls.push({ x: X, z: Z, hw: (run[1] - run[0]) / 2, hd: 0.14, ry: ry + turn }); } run = null; };
    const P = (q) => { const c = Math.cos(turn); const s = Math.sin(turn); return L(a + q * c, b - q * s); };
    for (let i = 0; i < n; i++) {
      hh = Math.max(0.14, Math.min(2.5, hh + (r() - 0.53) * 1.15)); const q = -len / 2 + (i + 0.5) * step;
      if (i === gap) { end(); continue; }
      const H = low ? Math.min(hh, low) : hh; const [X, Z] = P(q);
      m.box(mat, X, y + H / 2 - 0.15, Z, step * 1.01, H + 0.3, 0.2, { ry: ry + turn, foot: 0.55, sh: 0.85 + r() * 0.4 });
      if (H < 1.9 && r() < 0.8) m.cap(X, y + H, Z, step, 0.22, 0.05 + r() * 0.06, { ry: ry + turn });
      if (H > 0.42) { run ||= [q - step / 2, 0]; run[1] = q + step / 2; } else end();
    }
    end();
    if (side !== gapSide && r() < 0.75) { const [X, Z] = P(0); const c = [X + (X - x) * 0.05, Z + (Z - z) * 0.05]; m.drift('snow', c[0], c[1], len * 0.9, 1.1 + r(), 0.35 + r() * 0.45, { ry: ry + turn, y: y - 0.02 }); }
  });
  for (const a of [-1, 1]) for (const b of [-1, 1]) if (r() < 0.75) { const [X, Z] = L(a * w / 2, b * d / 2); const H = 0.8 + r() * 1.9; m.box(mat, X, y + H / 2 - 0.2, Z, 0.2, H + 0.4, 0.2, { ry, rz: (r() - 0.5) * 0.1, rx: (r() - 0.5) * 0.1, foot: 0.6 }); }
  // Roof beams that came down across it.
  for (let i = 0, n = 2 + Math.floor(r() * 3); i < n; i++) { const [X, Z] = L((r() - 0.5) * w * 0.7, (r() - 0.5) * d * 0.7); const tilt = 0.1 + r() * 0.45; const l = 2.4 + r() * 1.8; m.box(mat, X, y + 0.35 + Math.sin(tilt) * l / 2, Z, 0.14, 0.16, l, { ry: ry + r() * 3, rx: tilt, sh: 1.1 }); }
  if (pipe) {
    const [X, Z] = L((r() - 0.5) * w * 0.4, (r() - 0.5) * d * 0.4); const H = 1.9 + r() * 1.5; const lean = (r() - 0.5) * 0.16;
    m.box('brick', X, y + 0.42, Z, 0.95, 1, 0.75, { ry, foot: 0.6, solid: true }); m.box('dark', ...(() => { const [a, b] = L(0, 0); return [X + (a - X) * 0.001, y + 0.3, Z + Math.cos(ry) * 0.38 + (b - Z) * 0]; })(), 0.3, 0.28, 0.02, { ry });
    m.tube('iron', X, y + 0.9 + H / 2, Z, 0.085, H, { rz: lean, sh: 1.9, seg: 8 }); m.tube('iron', X - Math.sin(lean) * H * 0.5, y + 0.93 + H, Z, 0.16, 0.07, { r2: 0.05, sh: 1.6, seg: 8 }); m.cap(X, y + 0.92, Z, 0.95, 0.75, 0.06, { ry });
  }
  const got = r(); const [X, Z] = L((r() - 0.5) * w * 0.5, (r() - 0.5) * d * 0.5);
  if (got < 0.3) bedFrame(m, X, y, Z, ry + r() * 0.5); else if (got < 0.5) chair(m, X, y, Z, r() * 6, 1, 'burnt', 1.4); else if (got < 0.68) bucket(m, X, y, Z, 0.16, { tip: 1.3, ry: r() * 6 }); else if (got < 0.8) m.tube('iron', X, y + 0.1, Z, 0.34, 0.16, { r2: 0.42, inside: true, sh: 1.8, seg: 12 });
  for (let i = 0; i < 5; i++) { const [a, b] = L((r() - 0.5) * (w + 1.6), (r() - 0.5) * (d + 1.6)); m.box(mat, a, y + 0.05, b, 0.12 + r() * 0.4, 0.1 + r() * 0.1, 0.1 + r() * 0.2, { ry: r() * 6, rz: r() * 0.4, sh: 1.2 }); }
}

const HOUSES = [
  [-11, -9, 0.1, 5, 4], [-22, -6, -0.2, 5.4, 4.2], [-34, -10, 0.15, 5, 4], [-42, -20, 0.5, 5, 4.4], [-13, -20.5, -0.12, 4.6, 4], [-27, -19, 0.2, 5.2, 4], [-39, -31, -0.1, 5, 4], [-20, -31, 0.34, 5, 4.2],
  [-41, -47, 0.2, 5, 4], [-20, -47, -0.3, 5.2, 4], [-31, -56, 0.05, 5, 4.2], [-13, -61, 0.2, 5, 4], [-42, -61, -0.24, 4.8, 4], [-10.5, -39.5, 0.1, 4.6, 3.8],
  [11, -8, -0.1, 5, 4], [22, -7, 0.22, 5, 4.2], [34, -11, -0.15, 5.4, 4], [43, -21, 0.1, 4.8, 4], [12.5, -21, 0.18, 5, 4], [27, -21, -0.2, 5, 4], [39, -33, 0.12, 5, 4], [22, -33, -0.08, 5.2, 4], [12, -32.5, 0.25, 4.6, 4],
  [23, -58, 0.1, 5, 4], [35, -60, -0.12, 5, 4], [44, -56, 0.3, 4.6, 4],
];

function fence(m, x0, z0, x1, z1, r, { broken = 0, solid = true } = {}) {
  const len = Math.hypot(x1 - x0, z1 - z0); const ry = -Math.atan2(z1 - z0, x1 - x0); const n = Math.round(len / 2.2);
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; const z = z0 + (z1 - z0) * i / n; const y = ground(x, z); if (r() < broken * 0.5) continue; m.box('wood', x, y + 0.55, z, 0.11, 1.3, 0.11, { ry, rz: (r() - 0.5) * 0.12, foot: 0.6, sh: 1.1 }); m.cap(x, y + 1.19, z, 0.12, 0.12, 0.05);
    if (i < n) for (const q of [0.5, 0.95]) if (r() > broken) { const X = x0 + (x1 - x0) * (i + 0.5) / n; const Z = z0 + (z1 - z0) * (i + 0.5) / n; const Y = (y + ground(x0 + (x1 - x0) * (i + 1) / n, z0 + (z1 - z0) * (i + 1) / n)) / 2; m.box('wood', X, Y + q, Z, len / n, 0.09, 0.05, { ry, rz: (r() - 0.5) * 0.06, sh: 1.05 }); m.cap(X, Y + q + 0.045, Z, len / n, 0.06, 0.03, { ry }); } }
  if (solid) m.walls.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: len / 2, hd: 0.12, ry });
}

// opts: { id: 'pump' | 'house' | 'church', chalk } → the place, with `then`: how it was, which only the camera sees.
export function village(G, { id = 'pump', chalk = 'IN 3 DAYS' } = {}) {
  const r = seeded(1992); const m = mesh(); const items = [];
  // Snow, everywhere.
  const l = m.list('snow'); const S = SCALE.snow; const step = 1.25;
  const nrm = (x, z) => { const e = 0.3; const a = ground(x - e, z) - ground(x + e, z); const b = ground(x, z - e) - ground(x, z + e); const k = Math.hypot(a, 2 * e, b); return [a / k, 2 * e / k, b / k]; };
  const pt = (x, z) => [x, ground(x, z), z, ...nrm(x, z), x / S, z / S, 1 - 0.16 * Math.exp(-(((x - Math.sin(z * 0.12) * 1.6) / 1.4) ** 2))];
  for (let x = -62; x < 62; x += step) for (let z = -86; z < 40; z += step) { const a = pt(x, z); const b = pt(x + step, z); const c = pt(x + step, z + step); const d = pt(x, z + step); l.push(...d, ...c, ...b, ...d, ...b, ...a); }

  for (const [x, z, ry, w, d] of HOUSES) ruin(m, r, x, z, ry, w, d);
  // The school: brick to the knee, and the little chairs.
  ruin(m, r, 10, -66, 0.03, 12, 6, { mat: 'brick', pipe: false, low: 1.1 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = 6 + i * 2 + (r() - 0.5) * 0.4; const z = -68 + j * 1.6; if (r() < 0.2) continue; chair(m, x, ground(x, z) - 0.05, z, 0.1 + (r() - 0.5) * 0.7, 0.72, 'burnt', 1.6); }

  // The fence around all of it.
  for (const [a, b, c, d] of [[-47, 12, 47, 12], [-47, -74, 47, -74], [-47, -74, -47, 12], [47, -74, 47, 12]]) fence(m, a, b, c, d, r, { broken: 0.12 });
  fence(m, -8, -14.5, -30, -14.5, r, { broken: 0.4, solid: false }); fence(m, 17, -26.5, 34, -26.5, r, { broken: 0.4, solid: false }); fence(m, -26, -35, -26, -28, r, { broken: 0.3, solid: false });
  // The power line, and where it came down.
  const poles = [-46, -30, -15, 1.5, 17, 32, 46].map((x) => [x, -15 + Math.sin(x) * 0.6]);
  poles.forEach(([x, z], i) => { const y = ground(x, z); m.tube('wood', x, y + 2.9, z, 0.13, 6.4, { r2: 0.09, seg: 7, sh: 0.8, rz: (r() - 0.5) * 0.07, solid: true }); m.box('wood', x, y + 5.7, z, 1.3, 0.1, 0.1, { ry: 1.57, sh: 0.8 }); if (i) for (const o of [-0.55, 0.55]) { const [px, pz] = poles[i - 1]; const down = i === 4 && o > 0; for (let k = 0; k < 9; k++) { const t0 = k / 9; const t1 = (k + 1) / 9; const Y = (t) => (down ? 5.7 * (1 - t) ** 1.7 + 0.1 : 5.7 - 1.1 * Math.sin(Math.PI * t)); const a = [px + (x - px) * t0, Y(t0) + ground(px, pz), pz + (z - pz) * t0 + o]; const b = [px + (x - px) * t1, Y(t1) + ground(px, pz), pz + (z - pz) * t1 + o]; const w = 0.022; m.quad('dark', a, b, [b[0], b[1] + w, b[2]], [a[0], a[1] + w, a[2]]); m.quad('dark', b, a, [a[0], a[1] + w, a[2]], [b[0], b[1] + w, b[2]]); } } });
  for (const [x, z, k] of [[-6.5, -27, 1.5], [17, -14.5, 1.3], [-46, -8, 1.6], [6.5, -44, 1.2], [30, -53, 1.5], [-24, -65, 1.4]]) { tree(m, x, ground(x, z) - 0.1, z, k, r); m.walls.push({ x, z, hw: 0.16, hd: 0.16, ry: 0 }); }

  // The things that have a line of their own.
  const at = (x, z) => ground(x, z);
  for (const s of [-1.5, 1.5]) m.box('wood', s, at(s, -9) + 0.8, -9, 0.22, 1.9, 0.22, { solid: true, foot: 0.6, sh: 1.2, rz: s > 0 ? 0.09 : -0.02 });
  m.box('wood', 2.6, at(2.6, -9.6) + 0.12, -9.8, 2.2, 0.08, 1.1, { ry: 0.5, rx: 0.12, sh: 1.1 });
  { const [x, z] = [19, -13]; const y = at(x, z); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; m.box('dark', x + Math.cos(a) * 0.42, y + 0.14, z + Math.sin(a) * 0.42, 0.24, 0.3, 0.2, { ry: -a, sh: 3 }); m.box('snow', x + Math.cos(a) * 0.42, y + 0.31, z + Math.sin(a) * 0.42, 0.18, 0.05, 0.2, { ry: -a }); } for (let i = 0; i < 26; i++) m.box('straw', x + (r() - 0.5) * 0.45, y + 0.28, z + (r() - 0.5) * 0.45, 0.012, 0.35 + r() * 0.4, 0.012, { rz: (r() - 0.5) * 0.7, rx: (r() - 0.5) * 0.7, sh: 1.8 }); }
  { const [x, z] = [-17, -25]; const y = at(x, z); m.box('iron', x, y + 0.09, z, 0.22, 0.17, 0.13, { ry: 0.6, sh: 2.2 }); for (const s of [-0.06, 0.06]) m.tube('iron', x + s, y + 0.2, z, 0.015, 0.05, { sh: 3 }); m.box('shed', x + 0.6, y + 0.12, z + 0.4, 0.4, 0.26, 0.2, { ry: 1.1, rz: 0.4 }); }
  for (let i = 0; i < 7; i++) { const x = 28.5 + i * 0.8; m.box('brick', x, at(x, -54.5) + 0.2, -54.5 + Math.sin(i) * 0.05, 0.82, 0.5 + r() * 0.12, 0.3, { solid: true, foot: 0.7 }); m.cap(x, at(x, -54.5) + 0.46, -54.5, 0.8, 0.3, 0.08); }
  bedFrame(m, 16.5, at(16.5, -40), -40, 0.7);
  { const [x, z] = [29.5, -38.5]; const y = at(x, z); m.box('cloth', x, y + 0.05, z, 0.1, 0.09, 0.25, { ry: 0.8, sh: 0.5 }); m.box('cloth', x + 0.045, y + 0.11, z - 0.05, 0.09, 0.1, 0.1, { ry: 0.8, sh: 0.5 }); }
  { const [x, z] = [-6, -34]; const y = at(x, z); m.box('cloth', x, y + 0.03, z, 0.1, 0.04, 0.13, { ry: 0.5, sh: 0.6 }); for (let i = 0; i < 4; i++) m.box('cloth', x + (i - 1.5) * 0.026, y + 0.03, z - 0.1, 0.02, 0.035, 0.09, { ry: 0.5 + (i - 1.5) * 0.1, sh: 0.6 }); m.box('cloth', x + 0.08, y + 0.03, z - 0.01, 0.02, 0.03, 0.08, { ry: -0.6, sh: 0.6 }); }
  // A woodpile, a sled, a cart with one wheel.
  for (let i = 0; i < 22; i++) m.tube('wood', 7 + (i % 6) * 0.24 + (Math.floor(i / 6) % 2) * 0.12, at(7, -14) + 0.12 + Math.floor(i / 6) * 0.21, -13.6, 0.11, 0.9, { axis: 'z', seg: 7, sh: 0.9 + r() * 0.5 });
  { const [x, z] = [-9, -28]; const y = at(x, z); tableAt(m, x, y, z, 1.8, 1, { ry: 0.4, h: 0.55, mat: 'shed', sh: 1.2 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; m.box('wood', x + 1.05 + Math.sin(0.4) * 0.1, y + 0.45 + Math.sin(a) * 0.42, z + Math.cos(a) * 0.42, 0.06, 0.08, 0.24, { rx: a, sh: 1.3 }); } m.cap(x, y + 0.58, z, 1.7, 0.9, 0.09, { ry: 0.4 }); }

  // The church door, by itself, barred on the outside. A table with a white cloth in front of it.
  const [dx, dz] = SPOT.door; const dy = at(dx, dz);
  const door = mesh(); door.box(`chalk:${chalk}`, dx, dy + 1.12, dz, 1.18, 2.34, 0.09, { uv: [0, 0, 1, 1], solid: true, faces: 's' }); door.box('plank', dx, dy + 1.12, dz, 1.18, 2.34, 0.09, { faces: 'newt' });
  door.box('iron', dx, dy + 1.12, dz + 0.09, 1.62, 0.13, 0.06, { sh: 2.6 }); for (const s of [-0.62, 0.62]) { door.box('iron', dx + s, dy + 1.12, dz + 0.06, 0.09, 0.24, 0.1, { sh: 1.9 }); door.box('wood', dx + s * 1.02, dy + 1.16, dz - 0.02, 0.1, 2.5, 0.16, { sh: 1.1 }); }
  door.box('wood', dx, dy + 2.36, dz - 0.02, 1.4, 0.12, 0.18, { sh: 1.1 }); door.cap(dx, dy + 2.42, dz, 1.44, 0.2, 0.09); door.drift('snow', dx, dz + 0.04, 1.5, 0.7, 0.2, { y: dy });
  tableAt(door, dx + 1.75, dy - 0.03, dz + 1.3, 1.1, 0.7, { ry: -0.35, h: 0.74 }); door.box('cloth', dx + 1.75, dy + 0.745, dz + 1.3, 1.22, 0.02, 0.82, { ry: -0.35, sh: 1.35 }); for (const [a, b, w, q] of [[0, 0.41, 1.22, 0], [0.61, 0, 0.82, 1.57], [-0.61, 0, 0.82, 1.57]]) { const [X, Z] = frame(dx + 1.75, dz + 1.3, -0.35)(a, b); door.box('cloth', X, dy + 0.6, Z, w, 0.3, 0.015, { ry: -0.35 + q, sh: 1.25, foot: 0.7 }); }
  door.walls.push({ x: dx + 1.75, z: dz + 1.3, hw: 0.55, hd: 0.35, ry: -0.35 });
  m.walls.push(...door.walls.map((w) => ({ ...w, what: 'door' }))); items.push(G.mesh(door));

  // The pump. Its handle's a thing of its own, so it can move.
  const [px, pz] = SPOT.pump; const py = at(px, pz);
  m.puddle('ice', px + 0.3, py + 0.01, pz + 0.3, 1.9, 0.13, { sh: 0.8 }); m.puddle('ice', px + 0.72, py + 0.05, pz + 0.15, 0.6, 0.24, { seed: 4 });
  m.tube('iron', px, py + 0.72, pz, 0.16, 1.5, { r2: 0.14, seg: 12, sh: 3, solid: true }); m.tube('iron', px, py + 0.16, pz, 0.24, 0.12, { sh: 1.8, seg: 12 }); m.tube('iron', px, py + 1.5, pz, 0.19, 0.12, { r2: 0.12, sh: 1.9, seg: 12 }); m.cap(px, py + 1.56, pz, 0.24, 0.24, 0.08);
  m.tube('iron', px + 0.36, py + 1.13, pz + 0.05, 0.06, 0.62, { axis: 'x', sh: 2.1, seg: 8, ry: 0 }); m.tube('iron', px + 0.67, py + 1.06, pz + 0.05, 0.065, 0.18, { sh: 2.1, seg: 8 });
  m.tube('ice', px + 0.67, py + 0.62, pz + 0.05, 0.15, 0.8, { r2: 0.06, seg: 9, foot: 1 }); m.tube('ice', px + 0.72, py + 0.8, pz + 0.09, 0.03, 0.46, { r2: 0.05, seg: 6 });
  bucket(m, px + 1.5, py, pz + 1.1, 0.17); bucket(m, px - 1.2, py, pz + 0.9, 0.16, { tip: 1.35, ry: 0.8 }); bucket(m, px - 0.5, py - 0.08, pz + 1.9, 0.16);
  const hm = mesh(); hm.box('iron', -0.42, 0.12, 0, 0.95, 0.07, 0.07, { rz: -0.3, sh: 3.4 }); hm.box('iron', -0.86, 0.25, 0, 0.14, 0.08, 0.08, { rz: -0.3, sh: 2.4 }); hm.box('snow', -0.42, 0.165, 0, 0.8, 0.03, 0.05, { rz: -0.3 });
  const handle = G.mesh(hm, { m: mat4.at(px - 0.05, py + 1.42, pz) }); items.push(handle);

  // Your house: the last in the row, and the only one that's all there. The window looks at the church.
  const [hx, hz] = SPOT.house; const hy = at(hx, hz) - 0.05; const lampOn = id !== 'church';
  const W = 4.6; const D = 5.6; const Hh = 2.45; const wx = hx - W / 2; // the wall with the window and the door faces west
  const home = mesh(); const wl = (z0, z1, y0, y1, o = {}) => home.box('plank', wx, hy + (y0 + y1) / 2, hz + (z0 + z1) / 2, z1 - z0, y1 - y0, 0.16, { ry: -Math.PI / 2, foot: y0 <= 0 ? 0.6 : 1, sh: 1.15, ...o });
  const [w0, w1, s0, s1] = [-1.5, 0.15, 0.95, 2.0]; const [d0, d1] = [1.0, 1.95];
  wl(-D / 2, w0, 0, Hh); wl(w0, w1, 0, s0); wl(w0, w1, s1, Hh); wl(w1, d0, 0, Hh); wl(d0, d1, 2.0, Hh); wl(d1, D / 2, 0, Hh);
  home.box('door', wx - 0.02, hy + 1, hz + (d0 + d1) / 2, d1 - d0, 2, 0.07, { ry: -Math.PI / 2, uv: [0, 0, 1, 1], faces: 's' }); home.box('iron', wx - 0.1, hy + 1, hz + d0 + 0.14, 0.05, 0.12, 0.05, { sh: 3 });
  home.box('plank', hx, hy + Hh / 2, hz - D / 2, W, Hh, 0.16, { sh: 1.05, foot: 0.6 }); home.box('plank', hx, hy + Hh / 2, hz + D / 2, W, Hh, 0.16, { sh: 1.05, foot: 0.6 }); home.box('plank', hx + W / 2, hy + Hh / 2, hz, D, Hh, 0.16, { ry: Math.PI / 2, foot: 0.6 });
  home.walls.push({ x: hx, z: hz, hw: W / 2 + 0.1, hd: D / 2 + 0.1, ry: 0 });
  // Roof along z, snow on it, a stovepipe that's still got a cap.
  const rise = 1.35; const ov = 0.4; for (const s of [-1, 1]) { const a = [hx, hy + Hh + rise, hz - D / 2 - ov]; const b = [hx, hy + Hh + rise, hz + D / 2 + ov]; const e = hx + s * (W / 2 + ov); const c = [e, hy + Hh - 0.22, hz + D / 2 + ov]; const d = [e, hy + Hh - 0.22, hz - D / 2 - ov]; if (s < 0) { home.quad('snow', d, c, b, a); home.quad('shed', a, b, c, d); } else { home.quad('snow', c, d, a, b); home.quad('shed', b, a, d, c); } home.box('snow', e, hy + Hh - 0.2, hz, 0.14, 0.13, D + ov * 2, { sh: 1.1 }); }
  for (const s of [-1, 1]) { const z = hz + s * D / 2; const t = [[hx - W / 2, hy + Hh, z], [hx + W / 2, hy + Hh, z], [hx, hy + Hh + rise, z]]; if (s < 0) t.reverse(); home.tri('shed', ...t, [0, 0], [W / 1.7, 0], [W / 3.4, 1]); home.tri('shed', t[0], t[2], t[1], [0, 0], [W / 3.4, 1], [W / 1.7, 0]); }
  home.tube('iron', hx + 0.7, hy + Hh + 1.5, hz - 1.4, 0.09, 1.7, { sh: 1.9 }); home.tube('iron', hx + 0.7, hy + Hh + 2.4, hz - 1.4, 0.18, 0.08, { r2: 0.05, sh: 1.8 });
  // Window frame and bars, and icicles.
  for (const z of [w0, (w0 + w1) / 2, w1]) home.box('wood', wx - 0.05, hy + (s0 + s1) / 2, hz + z, 0.09, s1 - s0 + 0.1, z === w0 || z === w1 ? 0.09 : 0.035, { sh: 1.6 }); for (const y of [s0, (s0 + s1) / 2 + 0.12, s1]) home.box('wood', wx - 0.05, hy + y, hz + (w0 + w1) / 2, y === s0 ? 0.24 : 0.09, y === s0 || y === s1 ? 0.08 : 0.03, w1 - w0 + 0.14, { sh: 1.6 }); home.cap(wx - 0.08, hy + s0 + 0.04, hz + (w0 + w1) / 2, 0.2, w1 - w0, 0.06);
  for (let i = 0; i < 17; i++) { const z = hz - D / 2 + i * 0.35 + r() * 0.2; const q = 0.1 + r() * 0.32; home.tube('ice', wx - ov - 0.02, hy + Hh - 0.28 - q / 2, z, 0.004, q, { r2: 0.025, seg: 5, cap: false }); }
  // Inside: a lamp, the table with the bowl turned over on its plate, a bed, and the box by the door.
  home.box('floor', hx, hy + 0.02, hz, W - 0.2, 0.04, D - 0.2, { faces: 't' }); home.box('plaster', hx + W / 2 - 0.12, hy + Hh / 2, hz, D - 0.2, Hh, 0.02, { ry: -Math.PI / 2, faces: 's', sh: 1.1 }); for (const s of [-1, 1]) home.box('plaster', hx, hy + Hh / 2, hz + s * (D / 2 - 0.1), W - 0.2, Hh, 0.02, { faces: s < 0 ? 's' : 'n' });
  const tx = hx - 0.95; const tz = hz - 0.65; tableAt(home, tx, hy, tz, 1.15, 0.8, { h: 0.86, sh: 1.5 }); chair(home, tx + 0.9, hy, tz, -1.57, 1, 'wood', 1.4); home.tube('white', tx - 0.2, hy + 0.9, tz + 0.12, 0.13, 0.02, { r2: 0.15, seg: 14 }); home.tube('white', tx - 0.2, hy + 0.955, tz + 0.12, 0.1, 0.09, { r2: 0.05, seg: 14, sh: 0.85 });
  home.tube('iron', tx + 0.12, hy + 0.94, tz - 0.2, 0.06, 0.12, { sh: 2.5 }); home.tube(lampOn ? 'glow' : 'iron', tx + 0.12, hy + 1.08, tz - 0.2, 0.04, 0.17, { r2: 0.028, seg: 8 });
  bedFrame(home, hx + 1.3, hy, hz - 1.6, 0); home.box('cloth', hx + 1.3, hy + 0.45, hz - 1.6, 0.86, 0.2, 1.9, { sh: 1.1 }); home.box('wood', hx + 0.2, hy + 0.3, hz + 2.3, 1, 0.58, 0.55, { sh: 1.3 }); home.box('wood', hx + 0.2, hy + 0.62, hz + 2.3, 1.06, 0.06, 0.6, { sh: 1.5 });
  home.box('paper', hx + W / 2 - 0.14, hy + 1.6, hz - 0.3, 0.3, 0.4, 0.01, { ry: -Math.PI / 2, uv: [0, 0, 1, 1], faces: 's' });
  home.drift('snow', wx - 0.08, hz + 2.4, 1, 0.9, 0.4, { ry: -Math.PI / 2, y: hy }); home.drift('snow', wx - 0.08, hz - 2.2, 1.4, 1.1, 0.55, { ry: -Math.PI / 2, y: hy }); home.drift('snow', hx, hz + D / 2 + 0.06, 4.4, 1.6, 0.8, { y: hy }); home.drift('snow', hx, hz - D / 2 - 0.06, 4.4, 1.5, 0.9, { ry: Math.PI, y: hy });
  m.walls.push(...home.walls); items.push(G.mesh(home));

  // The church, as it is: an outline. The front's got a gap in it where the door was.
  const [cx, cz] = SPOT.church; const C = frame(cx, cz, TURN); const cy = at(cx, cz); const CW = 6.2; const CL = 10; const zb = -0; // the back wall is at local z = 0 and faces −z
  const put = (mm, mat, a, y, b, w, h, d, o = {}) => { const [X, Z] = C(a, b); mm.box(mat, X, cy + y, Z, w, h, d, { ...o, ry: TURN + (o.ry || 0) }); };
  for (const [a, b, len, turn, skip] of [[0, zb, CW, 0, 0], [CW / 2, CL / 2, CL, Math.PI / 2, 0], [-CW / 2, CL / 2, CL, Math.PI / 2, 0], [0, CL, CW, 0, 1]]) { const n = Math.round(len / 0.7); for (let i = 0; i < n; i++) { const q = -len / 2 + (i + 0.5) * len / n; if (skip && Math.abs(q) < 0.8) continue; const H = 0.12 + r() * 0.3 + (r() < 0.12 ? 0.5 : 0); const [A, B] = turn ? [a, b + q] : [a + q, b]; put(m, 'burnt', A, H / 2 - 0.1, B, len / n, H + 0.2, 0.3, { ry: turn, foot: 0.6, sh: 1.2 }); const [X, Z] = C(A, B); if (r() < 0.7) m.cap(X, cy + H, Z, len / n, 0.3, 0.06, { ry: TURN + turn }); } }
  for (let i = 0; i < 9; i++) { const [X, Z] = C((r() - 0.5) * CW * 0.8, r() * CL); m.box('burnt', X, cy + 0.12, Z, 0.16, 0.18, 1.4 + r() * 2.6, { ry: r() * 6, rx: r() * 0.12, sh: 1.4 }); }
  put(m, 'brick', -1.6, 0.35, 4, 1, 0.8, 0.8, { foot: 0.7 });
  // …and as it was.
  const was = mesh(); const [ww, wy0, wy1] = [1.15, 1.02, 2.12]; const E = 3.1;
  put(was, 'plank', -(CW / 2 + ww / 2) / 2, E / 2, zb, CW / 2 - ww / 2, E, 0.18, { foot: 0.55, sh: 1.2 }); put(was, 'plank', (CW / 2 + ww / 2) / 2, E / 2, zb, CW / 2 - ww / 2, E, 0.18, { foot: 0.55, sh: 1.2 }); put(was, 'plank', 0, wy0 / 2, zb, ww, wy0, 0.18, { foot: 0.55, sh: 1.2 }); put(was, 'plank', 0, (wy1 + E) / 2, zb, ww, E - wy1, 0.18, { sh: 1.2 });
  for (const s of [-1, 1]) put(was, 'plank', s * CW / 2, E / 2, CL / 2, CL, E, 0.18, { ry: Math.PI / 2, foot: 0.55 }); put(was, 'plank', 0, E / 2, CL, CW, E, 0.18);
  { const top = cy + E + 2.1; const o = 0.45; for (const s of [-1, 1]) { const p = (a, y, b) => { const [X, Z] = C(a, b); return [X, y, Z]; }; const q = [p(s * (CW / 2 + o), cy + E - 0.3, -o), p(s * (CW / 2 + o), cy + E - 0.3, CL + o), p(0, top, CL + o), p(0, top, -o)]; was.quad('snow', ...(s > 0 ? [q[1], q[0], q[3], q[2]] : q)); was.quad('shed', ...(s > 0 ? q : [q[1], q[0], q[3], q[2]])); }
    const p = (a, y, b) => { const [X, Z] = C(a, b); return [X, y, Z]; }; was.tri('plank', p(CW / 2, cy + E, zb - 0.09), p(-CW / 2, cy + E, zb - 0.09), p(0, top, zb - 0.09), [0, 0], [CW / 1.7, 0], [CW / 3.4, 1.2], 1.1); for (let i = 0; i < 3; i++) put(was, 'wood', (i - 1) * 0.34, E + 2.2 + (i === 1 ? 0.18 : 0), zb - 0.2, 0.08, 0.7 + (i === 1 ? 0.3 : 0), 0.08, { sh: 1.4 }); }
  for (const [a, y, w, h] of [[0, wy0 - 0.03, ww + 0.34, 0.11], [0, wy1 + 0.05, ww + 0.3, 0.12], [-ww / 2 - 0.07, (wy0 + wy1) / 2, 0.13, wy1 - wy0 + 0.2], [ww / 2 + 0.07, (wy0 + wy1) / 2, 0.13, wy1 - wy0 + 0.2]]) put(was, 'wood', a, y, zb - 0.1, w, h, y < wy0 ? 0.3 : 0.12, { sh: 1.9 });
  { const [X, Z] = C(-2.1, -0.1); was.drift('snow', X, Z, 1.9, 1.2, 0.6, { ry: TURN + Math.PI, y: cy }); const [X2, Z2] = C(2.1, -0.1); was.drift('snow', X2, Z2, 1.9, 1, 0.5, { ry: TURN + Math.PI, y: cy }); }
  const churchThen = G.mesh(was, { on: false });
  // Behind the window: dark, for the photograph, and then on fire.
  const dk = mesh(); put(dk, 'dark', 0, 1.6, 1.6, 4, 3, 0.05); const inDark = G.mesh(dk, { on: false });
  const fm = mesh(); { const p = (a, y, b) => { const [X, Z] = C(a, b); return [X, cy + y, Z]; }; for (const [b, k] of [[2.4, 0], [1.5, 0.4]]) fm.quad('fire', p(2.4, 0.3, b), p(-2.4, 0.3, b), p(-2.4, 3, b), p(2.4, 3, b), { uv: [k, 0, k + 2.2, 1.25] }); } const fire = G.mesh(fm, { on: false });
  const somebody = mesh(); { const [X, Z] = C(-0.05, 0.75); somebody.tube('gray', X, cy + 1.72, Z, 0.1, 0.27, { r2: 0.085, sh: 0.32 }); somebody.box('gray', X, cy + 1.3, Z, 0.42, 0.56, 0.22, { ry: TURN, sh: 0.24 }); const [X2, Z2] = C(0.32, 0.7); somebody.box('glow', X2, cy + 1.98, Z2, 0.05, 0.07, 0.05); } const shape = G.mesh(somebody, { on: false });
  const mum = mother(G); { const [X, Z] = C(-0.02, 0.12); mum.m = mat4.at(X, cy, Z, TURN); } mum.on = false;
  items.push(churchThen, inDark, fire, shape, mum);

  // The pump that night: everybody who ran to it, and what they'd brought to carry water in.
  const that = mesh(); for (const [a, b, q] of [[2.1, 0.2, 0], [-1.9, -0.6, 1], [0.2, 2.6, 0], [-2.4, 1.4, 0], [1.1, -1.9, 1], [2.9, 1.7, 0], [-0.9, -2.4, 0]]) { const [x, z] = [px + a, pz + b]; bucket(that, x, at(x, z), z, 0.13 + (a * 7 % 1 + 1) % 1 * 0.06, { tip: q ? 1.4 : 0, ry: a * 5 }); }
  for (const [a, b] of [[1.7, 1.9], [-1.6, 1.9], [0.9, 1.5], [2.6, -0.9], [-2.7, 0.3], [-0.2, 1.3]]) hat(that, px + a, at(px + a, pz + b), pz + b, a * 3);
  const pumpThen = G.mesh(that, { on: false }); const ran = G.prints(700, 'boot'); ran.on = false;
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + r() * 0.2; const from = 5.5 + r() * 4; let q = from; let side = 1; while (q > 1.3 + r() * 0.5) { const x = px + Math.cos(a) * q - Math.sin(a) * side * 0.11; const z = pz + Math.sin(a) * q + Math.cos(a) * side * 0.11; const small = i % 5 === 0 ? 0.68 : 1; ran.add(x, at(x, z) + 0.015, z, a - Math.PI / 2, 0.12 * small, 0.31 * small, side < 0); side = -side; q -= 0.62; } }
  items.push(pumpThen, ran);

  // Soft shadows under what's standing, so nothing floats.
  const sh = G.prints(260, 'shade'); sh.on = true; for (const [x, z, ry, w, d] of HOUSES) sh.add(x, at(x, z) + 0.03, z, -ry, w * 1.5, d * 1.5, false, 0.55); sh.add(px, py + 0.03, pz, 0, 3.4, 3.4, false, 0.5); sh.add(dx, dy + 0.02, dz, 0, 2.2, 1.3, false, 0.7); items.push(sh);
  items.unshift(G.mesh(m));

  // Trucks, a long way south, with their engines left on.
  const lights = [];
  const lampIn = { x: wx + 0.75, y: hy + 1.25, z: tz + 0.05, i: lampOn ? 1.5 : 0, c: [1, 1, 1] }; lights.push(lampIn);
  if (id !== 'pump') { lights.push({ x: -3.2, y: 1.2, z: 27, i: 2.2 }, { x: -1.4, y: 1.2, z: 27.2, i: 2 }); }
  const win = C(0, 0.5); const fireLight = { x: win[0], y: cy + 1.8, z: win[1], i: 0 }; lights.push(fireLight);
  const stand = { pump: [px + 1.6, pz + 4.2], house: [wx - 4.6, hz - 0.5], church: C(0, -5) }[id];
  const aim = { pump: [px + 0.2, pz], house: [wx, hz - 0.6], church: C(0, 0) }[id];
  const camSet = { pump: () => { pumpThen.on = true; ran.on = true; }, house: () => {}, church: () => { churchThen.on = inDark.on = shape.on = true; } };
  return {
    items, walls: m.walls, ground, lights, stand, aim, surface: 'snow', handle, pumpAt: [px, py + 1.42, pz], fireLight, bounds: [-46.4, 46.4, -73.4, 11.4],
    env: { amb: 0.075, fogK: 0.046, fogC: 0.165, fogS: 0.045, snow: 900, sky: true, curve: 0.75, lift: 0.7 },
    // While the shutter's open, it's January 1992.
    then(fn) { const was0 = items.map((i) => i.on); camSet[id](); try { return fn(); } finally { items.forEach((i, k) => { i.on = was0[k]; }); } },
    // The church window, for the ninth night.
    window: { open() { churchThen.on = fire.on = mum.on = true; shape.on = inDark.on = false; fireLight.i = 2.6; }, eye: (d, side = 0) => { const [x, z] = C(side, -d); return { x, y: cy + 1.55, z }; }, yaw: Math.PI - TURN, mum, at: [win[0], cy + 1.6, win[1]] },
  };
}

// ───────────────────────── people, as blocks ─────────────────────────
// No shading, no fog, no face: a hole in the picture in the shape of somebody.
const block = (m, x, y, z, w, h, d, o) => m.box('black', x, y, z, w, h, d, { faces: 'nsewtb', ...o });
export function man(G) {
  const m = mesh(); block(m, -0.13, 0.42, 0, 0.2, 0.86, 0.24); block(m, 0.13, 0.42, 0, 0.2, 0.86, 0.24); block(m, 0, 1.12, 0, 0.62, 0.86, 0.36); block(m, 0, 1.73, 0, 0.27, 0.3, 0.28); block(m, 0, 1.9, 0, 0.36, 0.16, 0.36); block(m, -0.19, 1.74, 0, 0.09, 0.24, 0.2); block(m, 0.19, 1.74, 0, 0.09, 0.24, 0.2);
  block(m, -0.38, 1.15, 0.02, 0.17, 0.74, 0.22); block(m, 0.4, 1.32, -0.2, 0.17, 0.2, 0.62); block(m, -0.2, 1.42, 0.24, 0.06, 1.15, 0.06, { rz: 0.42 });
  const lm = mesh(); lm.box('glow', 0.4, 1.12, -0.5, 0.12, 0.17, 0.12, { faces: 'nsewtb' });
  return { body: G.mesh(m, { flat: true, on: false }), lamp: G.mesh(lm, { on: false, gain: 1.3 }), hand: [0.4, 1.12, -0.5] };
}
export function mother(G) {
  const m = mesh();
  block(m, 0, 1.32, 0.05, 0.5, 0.62, 0.28); block(m, 0.03, 1.8, -0.1, 0.27, 0.33, 0.26); block(m, -0.02, 2.02, 0, 0.42, 0.2, 0.3, { rz: 0.12 });
  block(m, -0.36, 1.16, -0.16, 0.16, 0.16, 0.6, { ry: 0.2 }); block(m, -0.42, 1.05, -0.46, 0.17, 0.2, 0.15);
  block(m, 0.34, 1.72, -0.06, 0.15, 0.5, 0.16, { rz: -0.35 }); block(m, 0.46, 2.02, -0.14, 0.13, 0.34, 0.13, { rz: -0.1 });
  return G.mesh(m, { flat: true });
}
export function girl(G, odd = null) {
  const m = mesh(); const k = odd === 'tall' ? 1.27 : 1; const b = (x, y, z, w, h, d, o) => block(m, x, y * k, z, w, h * k, d, o);
  b(-0.09, 0.4, 0, 0.13, 0.8, 0.14); b(0.09, 0.4, 0, 0.13, 0.8, 0.14); b(0, 0.82, 0, 0.42, 0.24, 0.28); b(0, 1.12, 0, 0.36, 0.46, 0.22); b(0, 1.48, 0, 0.23, 0.26, 0.23); b(0, 1.4, 0.06, 0.29, 0.34, 0.16);
  b(-0.08, 1.7, 0, 0.07, 0.2, 0.06, { rz: 0.16 }); b(0.08, 1.7, 0, 0.07, 0.2, 0.06, { rz: -0.16 });
  b(-0.24, 1.08, 0, 0.09, 0.56, 0.12); b(0.24, 1.16, -0.12, 0.09, 0.4, 0.3, { rx: 0.5 });
  if (odd !== 'facing') b(0.02, 0.72, 0.2, 0.09, 0.62, 0.09, { rx: -0.16 }); // her tail, from behind
  const items = [G.mesh(m, { flat: true })];
  if (odd === 'facing') { const e = mesh(); for (const s of [-0.05, 0.05]) e.box('glow', s, 1.5, 0.125, 0.018, 0.02, 0.01, { faces: 's' }); items.push(G.mesh(e)); }
  return items;
}

// ───────────────────────── indoors ─────────────────────────
// Four walls you're inside of. holes: [side, from, to, top] left open for doors.
function shell(m, x0, x1, z0, z1, H, { wall = 'plaster', floor = 'lino', dado = 'wood', sh = 1, ceil = true } = {}) {
  const q = (mat, a, b, c, d, o) => m.quad(mat, a, b, c, d, o);
  q(floor, [x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0], { sh }); if (ceil) q('plaster', [x0, H, z0], [x1, H, z0], [x1, H, z1], [x0, H, z1], { sh: 0.75 * sh });
  const side = (a, b) => { const L = dado ? 0.95 : 0; if (L) { q(dado, [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], L, b[1]], [a[0], L, a[1]], { sh: [0.7 * sh, 0.7 * sh, sh, sh] }); } q(wall, [a[0], L, a[1]], [b[0], L, b[1]], [b[0], H, b[1]], [a[0], H, a[1]], { sh: [sh, sh, 0.8 * sh, 0.8 * sh] }); };
  side([x0, z0], [x1, z0]); side([x1, z0], [x1, z1]); side([x1, z1], [x0, z1]); side([x0, z1], [x0, z0]);
}
const rail = (m, x, y, z, w, d) => m.box('wood', x, y, z, w, 0.07, d, { sh: 1.5 });
// A dormitory door on a wall. ry: the way it faces.
function dormDoor(m, x, z, ry, num, { w = 0.86, open = 0 } = {}) {
  const L = frame(x, z, ry); const b = (mat, a, y, c, ww, h, d, o = {}) => { const [X, Z] = L(a, c); m.box(mat, X, y, Z, ww, h, d, { ry, ...o }); };
  if (open) b('dark', 0, 1.02, 0.012, w, 2.04, 0.01, { faces: 's' }); else b('door', 0, 1.03, 0.025, w, 2.03, 0.03, { uv: [0, 0, 1, 1], faces: 's', sh: 1.05 });
  for (const s of [-1, 1]) b('wood', s * (w / 2 + 0.05), 1.05, 0.035, 0.1, 2.14, 0.07, { sh: 1.6, foot: 0.8 }); b('wood', 0, 2.13, 0.035, w + 0.2, 0.11, 0.08, { sh: 1.6 });
  if (!open) { b('iron', w / 2 - 0.1, 1.0, 0.09, 0.05, 0.05, 0.1, { sh: 3.4 }); b('iron', w / 2 - 0.1, 0.99, 0.045, 0.07, 0.2, 0.01, { sh: 2.2 }); }
  if (num) b(`num:${num}`, 0, 1.63, 0.045, 0.24, 0.12, 0.012, { uv: [0, 0, 1, 1], faces: 's' });
}
function shoes(m, x, z, ry, sh = 0.5) { const L = frame(x, z, ry); for (const s of [-0.06, 0.06]) { const [X, Z] = L(s, 0); m.box('cloth', X, 0.045, Z, 0.085, 0.09, 0.24, { ry: ry + s * 0.8, sh }); const [X2, Z2] = L(s, 0.06); m.box('cloth', X2, 0.095, Z2, 0.085, 0.05, 0.1, { ry: ry + s * 0.8, sh: sh * 0.7 }); } }

export function corridor(G) {
  const m = mesh(); const [H, W, N] = [2.5, 1.05, -26.4]; const r = seeded(214);
  shell(m, -W, W, N, 3, H); for (const s of [-1, 1]) { rail(m, s * (W - 0.02), 0.97, (N + 3) / 2, 0.05, 3 - N); m.box('wood', s * (W - 0.015), 0.06, (N + 3) / 2, 0.03, 0.12, 3 - N, { sh: 0.7 }); }
  for (let i = 0; i < 7; i++) { const z = -1.8 - i * 3.5; dormDoor(m, -W, z, Math.PI / 2, 200 + i * 2 + 1); dormDoor(m, W, z - 1.4, -Math.PI / 2, 200 + i * 2 + 2 >= 214 ? '' : 200 + i * 2 + 2, { open: i === 4 ? 1 : 0 }); if (r() < 0.75) shoes(m, -W + 0.2, z + 0.62, Math.PI / 2); if (r() < 0.65) shoes(m, W - 0.2, z - 0.8, -Math.PI / 2, 0.7); }
  dormDoor(m, 0, N, 0, 214, { w: 0.92 }); shoes(m, 0.72, N + 0.25, 0.2, 0.9);
  for (let i = 0; i < 4; i++) { const z = -3 - i * 7; m.box('iron', 0, H - 0.04, z, 0.2, 0.06, 1.3, { sh: 1.5, faces: 'nsewb' }); m.tube(i === 1 || i === 3 ? 'gray' : 'glow', 0, H - 0.09, z, 0.022, 1.16, { axis: 'z', seg: 6 }); }
  // A board with notices, a fire extinguisher, a bucket and mop, a payphone.
  m.box('straw', -W + 0.02, 1.55, -3.55, 1.1, 0.75, 0.03, { ry: Math.PI / 2, sh: 0.9 }); for (let i = 0; i < 7; i++) m.box('paper', -W + 0.045, 1.4 + (i % 3) * 0.2, -3.95 + i * 0.13, 0.15, 0.2, 0.005, { ry: Math.PI / 2, rz: (r() - 0.5) * 0.2, faces: 's', uv: [0, 0, 1, 1] });
  m.tube('iron', W - 0.14, 0.34, -5.2, 0.08, 0.5, { sh: 2.6 }); m.tube('dark', W - 0.14, 0.63, -5.2, 0.03, 0.08); bucket(m, -W + 0.24, 0, -12.6, 0.15, { ice: false }); m.box('wood', -W + 0.16, 0.85, -12.6, 0.03, 1.7, 0.03, { rx: 0.1, sh: 2 }); m.box('iron', W - 0.09, 1.35, -15.4, 0.3, 0.42, 0.16, { ry: -Math.PI / 2, sh: 1.6 });
  for (let i = 0; i < 3; i++) m.box('iron', 0, H - 0.16, -6.5 - i * 7.6, 2.1, 0.05, 0.05, { sh: 1.1 }); m.tube('iron', W - 0.1, H - 0.14, -11.7, 0.035, 29, { axis: 'z', seg: 6, sh: 1.4 });
  const tubes = [{ x: 0, y: H - 0.25, z: -3, i: 1.7 }, { x: 0, y: H - 0.25, z: -17, i: 1.7 }, { x: 0, y: H - 0.4, z: -24, i: 0.9 }];
  return { items: [G.mesh(m)], walls: m.walls, ground: () => 0, lights: tubes, env: { amb: 0.02, fogK: 0.035, fogC: 0.03, fogS: 0.03, snow: 0 }, cam: { x: 0.12, y: 1.5, z: 1.7, yaw: 0, pitch: -0.045, fov: 1.05 }, end: { x: 0, z: N + 1.5 }, girlAt: { x: 0.02, z: N + 0.62, ry: 0 }, near: { x: -0.35, z: N + 4.6, yaw: 0.09 } };
}

export function oneDoor(G) {
  const m = mesh(); const H = 2.5; shell(m, -2.4, 2.4, -0.02, 5, H); rail(m, 0, 0.97, 0, 4.8, 0.04); dormDoor(m, 0, 0, 0, 214, { w: 0.92 }); shoes(m, 0.78, 0.24, 0.15, 0.9); m.box('iron', -1.3, 1.35, 0.04, 0.1, 0.15, 0.03, { sh: 2 }); m.box('paper', 1.15, 1.5, 0.02, 0.24, 0.32, 0.006, { faces: 's', uv: [0, 0, 1, 1], rz: 0.03 });
  return { items: [G.mesh(m)], walls: [], ground: () => 0, lights: [{ x: -0.7, y: 2.3, z: 1.5, i: 2.2 }], env: { amb: 0.02, fogK: 0.03, fogC: 0.02, fogS: 0.012, snow: 0 }, cam: { x: -0.25, y: 1.42, z: 3.1, yaw: 0.07, pitch: -0.03, fov: 0.98 }, end: { x: -0.12, z: 1.9 }, girlAt: { x: 0.02, z: 0.66, ry: 0 }, near: { x: -0.25, z: 3.1, yaw: 0.07 } };
}

export function gate(G) {
  const m = mesh(); const r = seeded(77);
  m.quad('asphalt', [-40, 0, 14], [40, 0, 14], [40, 0, -44], [-40, 0, -44]); for (let i = 0; i < 9; i++) m.box('gray', -16 + i * 4, 0.012, 5.6, 2, 0.02, 0.12, { sh: 1.6 }); m.box('plaster', 0, 0.05, 1.9, 80, 0.14, 0.25, { sh: 0.9 });
  for (const s of [-1, 1]) { m.box('brick', s * 2.7, 1.45, 0, 0.8, 2.9, 0.8, { foot: 0.6, sh: 1.1 }); m.box('plaster', s * 2.7, 2.98, 0, 1, 0.16, 1, { sh: 1.1 }); m.box('plaster', s * 2.7, 3.16, 0, 0.5, 0.22, 0.5); m.box('brick', s * 12, 0.95, 0, 17.8, 1.9, 0.35, { foot: 0.55 }); m.box('plaster', s * 12, 1.95, 0, 17.8, 0.1, 0.5); for (let i = 0; i < 8; i++) m.box('iron', s * (4 + i * 2.2), 2.3, 0, 0.05, 0.6, 0.05, { sh: 1.5 }); }
  m.box('say:TRACEN ACADEMY', -2.7, 1.75, 0.41, 0.66, 0.42, 0.03, { faces: 's', uv: [0, 0, 1, 1], sh: 1.1 });
  // One half's shut and the other's been left open.
  const leaf = (x, z, ry) => { const L = frame(x, z, ry); for (let i = 0; i < 9; i++) { const [X, Z] = L(0.13 + i * 0.26, 0); m.box('iron', X, 1.15, Z, 0.045, 2.1 + 0.25 * Math.sin(i / 8 * Math.PI), 0.045, { ry, sh: 2 }); } for (const y of [0.25, 1.1, 2.0]) { const [X, Z] = L(1.15, 0); m.box('iron', X, y, Z, 2.25, 0.06, 0.05, { ry, sh: 2 }); } }; leaf(-2.3, 0, 0); leaf(2.3, 0, 2.05);
  // Bare cherry trees up the drive, and the building at the end of it with one window lit.
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) tree(m, s * (4.4 + r() * 0.5), 0, -4.5 - i * 5.2, 1.25, r);
  m.box('plaster', 0, 4, -38, 40, 9, 5, { sh: 0.7 }); for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) m.box(i === 9 && j === 1 ? 'glow' : 'dark', -17 + i * 2.6, 1.7 + j * 2.7, -35.45, 1.3, 1.5, 0.06, { faces: 's' });
  m.tube('iron', -3.95, 2, 1.5, 0.06, 4, { sh: 1.6 }); m.box('iron', -3.6, 4, 1.5, 0.8, 0.07, 0.07, { sh: 1.6 }); m.tube('glow', -3.25, 3.9, 1.5, 0.14, 0.12, { r2: 0.06 }); for (let i = 0; i < 40; i++) m.box('paper', (r() - 0.5) * 14, 0.02, (r() - 0.5) * 12 - 2, 0.07, 0.01, 0.1, { ry: r() * 6, sh: 0.5 });
  return { items: [G.mesh(m)], walls: [], ground: () => 0, lights: [{ x: -3.25, y: 3.7, z: 1.6, i: 3, k: 0.3 }, { x: 6.4, y: 4.5, z: -34.6, i: 2.4 }, { x: 0.5, y: 5, z: -14, i: 2.2, k: 0.12 }], env: { amb: 0.05, fogK: 0.03, fogC: 0.2, fogS: 0.045, snow: 0, sky: true, curve: 0.8, lift: 0.8 }, cam: { x: -0.7, y: 1.55, z: 6.6, yaw: 0.02, pitch: 0.04, fov: 1.05 }, end: { x: 1, z: -6 }, girlAt: { x: 1.2, z: -3.4, ry: 0 }, near: { x: 0.2, z: 3.4, yaw: 0.14 } };
}

// Laid for five hundred.
export function canteen(G) {
  const m = mesh(); const H = 3.7; shell(m, -11, 11, -30, 3, H, { dado: 'plaster' });
  for (let c = -1; c <= 1; c++) for (let i = 0; i < 9; i++) {
    const x = c * 6.6; const z = -1.6 - i * 3.1; m.box('wood', x, 0.74, z, 5.2, 0.05, 0.85, { sh: 1.35 }); for (const s of [-2.3, 0, 2.3]) m.box('iron', x + s, 0.37, z, 0.05, 0.74, 0.6, { sh: 1.4 });
    for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { const X = x - 2.3 + k * 0.575; const Z = z + s * 0.22; m.box('iron', X, 0.775, Z, 0.42, 0.018, 0.3, { sh: 2.7, faces: 'nst' }); m.tube('white', X - 0.1, 0.815, Z, 0.045, 0.06, { r2: 0.07, seg: 6, sh: 0.95 }); m.tube('white', X + 0.09, 0.8, Z - 0.03, 0.05, 0.04, { r2: 0.065, seg: 6, sh: 0.8 }); if (i < 5) m.box('wood', X, 0.79, Z + 0.11, 0.22, 0.008, 0.012, { sh: 1.8, faces: 't' }); if (i < 6) { m.tube('wood', X, 0.45, z + s * 0.78, 0.15, 0.04, { seg: 7, sh: 1.2 }); m.box('iron', X, 0.22, z + s * 0.78, 0.04, 0.44, 0.04, { sh: 1.4, faces: 'nsew' }); } }
  }
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { m.box('dark', s * 10.97, 2.1, -3 - i * 4.6, 2.6, 1.7, 0.02, { ry: -s * Math.PI / 2, faces: 's' }); for (const o of [-1.3, 0, 1.3]) m.box('wood', s * 10.94, 2.1, -3 - i * 4.6 + o, 0.05, 1.8, 0.07, { sh: 1.6 }); }
  m.box('iron', 0, 0.55, -28.6, 14, 1.1, 0.8, { sh: 1.5 }); m.box('dark', 0, 1.9, -29.95, 13, 1.4, 0.03, { faces: 's' }); m.box('plaster', 0, 2.75, -29.8, 13.4, 0.2, 0.4);
  m.tube('white', 0, 3.2, -29.9, 0.32, 0.05, { axis: 'z', seg: 18 }); m.box('dark', 0, 3.29, -29.85, 0.025, 0.2, 0.02); m.box('dark', 0.06, 3.16, -29.85, 0.02, 0.15, 0.02, { rz: 1 });
  for (let c = -1; c <= 1; c++) for (let i = 0; i < 4; i++) { m.box('iron', c * 6.6, H - 0.35, -3 - i * 7.4, 1.5, 0.05, 0.22, { sh: 1.3, faces: 'nsewtb' }); if (c === 0 && i !== 2) m.box('glow', 0, H - 0.39, -3 - i * 7.4, 1.4, 0.03, 0.1, { faces: 'nsewb' }); }
  return { items: [G.mesh(m)], walls: [], ground: () => 0, lights: [{ x: 0, y: H - 0.5, z: -3, i: 4.5, k: 0.2 }, { x: 0, y: H - 0.5, z: -10.4, i: 4.5, k: 0.2 }, { x: 0, y: H - 0.5, z: -25.2, i: 5, k: 0.2 }], env: { amb: 0.02, fogK: 0.022, fogC: 0.03, fogS: 0.008, snow: 0 }, cam: { x: 3.25, y: 1.62, z: 1.6, yaw: -0.16, pitch: -0.15, fov: 1.12 }, end: { x: 3.3, z: -18 }, girlAt: { x: 0.6, z: -17.6, ry: 0 }, near: { x: 3.3, z: -9, yaw: -0.24 } };
}

// Room 214. The window's at the north end, the door's at the south, and hers is the bed on the east wall.
// opts: { otherBed: 'made' | 'stripped', lights: the three under the door, clock: false }
export function dorm(G, { otherBed = 'made', lights: three = true, clock = true } = {}) {
  const m = mesh(); const [W, H, Z0, Z1] = [2.15, 2.5, -2.7, 2.5];
  shell(m, -W, W, Z0, Z1, H, { floor: 'floor', dado: null }); for (const s of [-1, 1]) m.box('wood', s * (W - 0.012), 0.06, (Z0 + Z1) / 2, 0.024, 0.12, Z1 - Z0, { sh: 0.9 }); m.box('wood', 0, 0.06, Z0 + 0.012, W * 2, 0.12, 0.024, { sh: 0.9 }); rail(m, 0, 2.2, Z0 + 0.02, W * 2, 0.03);
  dormDoor(m, 0, Z1, Math.PI, '', { w: 0.92 }); m.box('dark', 0, 0.012, Z1 - 0.045, 0.94, 0.022, 0.05);
  // Beds, with their heads to the window.
  const bed = (x, made) => { bedFrame(m, x, 0, -1.45, 0, { w: 0.95, l: 2 }); m.box('cloth', x, 0.45, -1.45, 0.9, 0.2, 1.92, { sh: made ? 0.95 : 0.62, foot: 0.7 }); if (made) { m.box('cloth', x, 0.6, -2.15, 0.62, 0.13, 0.36, { sh: 1.35 }); m.box('cloth', x, 0.575, -1.15, 1.0, 0.09, 1.34, { sh: 0.72 }); m.box('cloth', x, 0.6, -1.78, 0.98, 0.07, 0.2, { sh: 1.25 }); m.box('cloth', x + (x > 0 ? -0.5 : 0.5), 0.42, -1.1, 0.02, 0.3, 1.3, { sh: 0.6, foot: 0.6 }); } else for (let i = 0; i < 4; i++) m.box('cloth', x, 0.555, -2.1 + i * 0.46, 0.88, 0.012, 0.05, { sh: 0.35 }); };
  bed(W - 0.55, true); bed(-W + 0.55, otherBed !== 'stripped'); m.walls.push({ x: W - 0.52, z: -1.45, hw: 0.55, hd: 1.05, ry: 0 }, { x: -W + 0.52, z: -1.45, hw: 0.55, hd: 1.05, ry: 0 });
  // The window: snow going by outside, a radiator under it.
  m.box('dark', 0, 1.55, Z0 + 0.012, 1.3, 1.15, 0.01, { faces: 's' }); for (const x of [-0.67, 0, 0.67]) m.box('wood', x, 1.55, Z0 + 0.05, x ? 0.09 : 0.05, 1.25, 0.08, { sh: 1.8 }); for (const y of [0.96, 1.6, 2.15]) m.box('wood', 0, y, Z0 + (y < 1 ? 0.1 : 0.05), 1.42, y === 1.6 ? 0.04 : 0.08, y < 1 ? 0.22 : 0.08, { sh: 1.8 }); m.box('snow', 0, 1.01, Z0 + 0.02, 1.2, 0.07, 0.02, { sh: 1 });
  for (let i = 0; i < 12; i++) m.box('iron', -0.55 + i * 0.1, 0.45, Z0 + 0.13, 0.075, 0.6, 0.12, { sh: 2.6 }); m.box('iron', 0, 0.76, Z0 + 0.13, 1.25, 0.04, 0.14, { sh: 2.4 }); m.tube('iron', 0.68, 0.2, Z0 + 0.13, 0.02, 0.4, { sh: 2 }); m.walls.push({ x: 0, z: Z0 + 0.1, hw: 0.65, hd: 0.14, ry: 0 });
  // Her desk, by the door; a chair; the shelf with the three of them on it, and the bowl of milk.
  tableAt(m, W - 0.32, 0, 0.95, 0.6, 1.1, { sh: 1.4 }); m.box('wood', W - 0.32, 0.56, 0.62, 0.52, 0.26, 0.36, { sh: 1.2 }); chair(m, W - 0.85, 0, 1.05, -1.5, 1, 'wood', 1.4); m.walls.push({ x: W - 0.32, z: 0.95, hw: 0.32, hd: 0.57, ry: 0 });
  m.box('paper', W - 0.35, 0.752, 1.15, 0.21, 0.006, 0.29, { ry: 0.2, faces: 't', uv: [0, 0, 1, 1] }); m.tube('iron', W - 0.2, 0.86, 1.36, 0.06, 0.2, { r2: 0.05, sh: 2 }); m.box('wood', W - 0.27, 0.8, 0.62, 0.32, 0.09, 0.24, { ry: 0.1, sh: 0.8 });
  m.box('wood', -W + 0.13, 1.32, 0.5, 0.26, 0.04, 1.0, { sh: 2.6 }); for (const z of [0.16, 0.84]) m.box('wood', -W + 0.08, 1.24, z, 0.14, 0.14, 0.03, { sh: 1.3 });
  for (let i = 0; i < 3; i++) { const z = 0.24 + i * 0.26; const k = 1 + (i === 1 ? 0.12 : 0); m.tube('wood', -W + 0.13, 1.34 + 0.12 * k, z, 0.07, 0.24 * k, { r2: 0.04, seg: 8, sh: 3 }); m.box('wood', -W + 0.13, 1.34 + 0.285 * k, z, 0.075, 0.1, 0.07, { sh: 3.3, ry: i === 2 ? 0.2 : 0 }); for (const s of [-1, 1]) m.box('wood', -W + 0.13, 1.34 + 0.36 * k, z + s * 0.022, 0.018, 0.06, 0.016, { sh: 3.3, rx: s * 0.15 }); } m.tube('white', -W + 0.14, 1.36, 0.9, 0.035, 0.035, { r2: 0.055, seg: 10 });
  // A wardrobe, the photograph over the bed, a glass of water, her boots, a drum.
  m.box('wood', -W + 0.3, 1.0, 1.75, 0.56, 2, 0.95, { sh: 1.1, solid: true, foot: 0.7 }); m.box('dark', -W + 0.585, 1.02, 1.75, 0.006, 1.86, 0.012); for (const s of [-0.05, 0.05]) m.box('iron', -W + 0.6, 1.0, 1.75 + s, 0.03, 0.12, 0.015, { sh: 3 });
  m.box('wood', W - 0.02, 1.62, -1.5, 0.34, 0.27, 0.025, { ry: -Math.PI / 2, sh: 1.5 }); m.box('paper', W - 0.036, 1.62, -1.5, 0.28, 0.21, 0.01, { ry: -Math.PI / 2, faces: 's', sh: 0.8, uv: [0, 0, 0.1, 0.06] });
  m.box('wood', W - 1.25, 0.24, -2.3, 0.34, 0.48, 0.34, { sh: 1.3, foot: 0.7 }); m.tube('ice', W - 1.25, 0.54, -2.3, 0.035, 0.12, { r2: 0.04, seg: 9 }); shoes(m, 0.72, 2.12, Math.PI, 0.6); m.tube('cloth', -0.95, 0.12, 0.1, 0.2, 0.09, { seg: 14, rx: 0.2, sh: 1.1 }); m.tube('iron', 0, H - 0.1, -0.1, 0.16, 0.12, { r2: 0.05, sh: 1.8 }); m.tube('gray', 0, H - 0.2, -0.1, 0.05, 0.1, { seg: 8 });
  const items = [G.mesh(m)];
  let face = null; if (clock) { const c = mesh(); c.box('dark', W - 0.26, 0.87, 0.62, 0.46, 0.24, 0.12, { ry: -Math.PI / 2 - 0.35, sh: 2 }); c.box('clock', W - 0.325, 0.87, 0.6, 0.42, 0.2, 0.004, { ry: -Math.PI / 2 - 0.35, uv: [0, 0, 1, 1], faces: 's' }); face = G.mesh(c); items.push(face); }
  // The three of them, under the door.
  const lights = []; const gaps = [];
  if (three) [[-0.33, [1, 0.12, 0.1]], [0, [0.16, 0.36, 1]], [0.33, [1, 0.55, 0.05]]].forEach(([x, c]) => { const g = mesh(); g.box('glow', x, 0.014, Z1 - 0.055, 0.31, 0.02, 0.02, { faces: 'nt' }); const it = G.mesh(g, { tint: c, gain: 1.2 }); items.push(it); gaps.push(it); lights.push({ x, y: 0.09, z: Z1 - 0.18, i: 2.2, k: 11, c }); });
  lights.push({ x: 0.1, y: 1.75, z: Z0 + 0.5, i: 1.9, k: 0.3 });
  return { items, walls: m.walls, ground: () => 0, lights, gaps, face, surface: 'bare', env: { amb: 0.05, fogK: 0.02, fogC: 0.01, fogS: 0.012, snow: 0 }, bounds: [-W + 0.25, W - 0.25, Z0 + 0.25, Z1 - 0.3], bedAt: { x: W - 0.62, y: 0.86, z: -1.95 }, up: { x: 0.6, z: -0.9 }, door: { x: 0, z: Z1 },
    cam: { x: 0.35, y: 1.5, z: 2.2, yaw: 0.02, pitch: -0.12, fov: 1.2 }, end: { x: 0, z: -0.6 }, girlAt: { x: 0, z: -1.55, ry: 0 }, near: { x: 0.35, z: 2.2, yaw: 0.02 } };
}
