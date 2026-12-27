// What's standing and hanging in the three staircases (Agnes Khan's horror; docs/khan/HORROR18.md). stairs_well.js calls these while it's building, and it lights what they make.
//
//   ready(G)             the materials, and that's before anything's made out of them
//   dress(G, R) → { landing(m, i, o), flight(m, i, o), hallway(m, o), items, walls }     items: [{ it, i, m, x, y, z }], what isn't in one piece with the walls     walls: { i: [boxes] }, what she can't walk through
//   leaf(G, glass) → item        the kitchen's door, and the two in the hallway. place(k, turn) opens it. glass: 0 there isn't any, 1 it's dark behind it, 2 there's light
//   weather(kind) → [meshes]     what falls outside a window, and how it moves is up to stairs.js
import { mat4 } from '../gl.js';
import { mesh, textures } from '../places.js';
import { at as put, coat, shoe, pair } from '../models.js';
import { make, grid, thing, block, bake } from '../stands.js';
import { tray, breaker, collar, crateAt } from '../gear.js';
import { payphone, extinguisher, lever, keyplate } from '../fixtures.js';
import { corkAt, sheetAt, pailAt, mirrorAt, clockAt } from '../fittings.js';
import { turned, tubeOf } from '../shape.js';
import { curtain } from '../cloth.js';
import * as I from '../indoors.js';
import { DW, DH } from '../halls.js';
import { D1, RUN, FAR, ZL, LAMP, UP, HALL, END, right } from './stairs_plan.js';
import { dice, digits, ready as stencils } from './stairs_kit.js';

const h2 = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 974711) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const fr = (x) => x - Math.floor(x);

// ───────────────────────── what it's made of ─────────────────────────
export function ready(G) {
  stencils(G); const scale = mesh().scale; if (scale.stterrazzo) return; const F = textures('fog'); const nz = (x, y) => F.data[((y & (F.size - 1)) * F.size) + (x & (F.size - 1))] / 255;
  const put2 = (name, n, m, f, more) => { const data = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) data[y * n + x] = Math.round(Math.max(0, Math.min(1, f(x / n, y / n, x, y))) * 255); Object.assign(textures(name), { size: n, data, mode: 0, gain: 1, ...more }); scale[name] = m; };
  // Chips of marble in cement. Each of them's what's closest to a point of its own.
  const C = 22; put2('stterrazzo', 256, 0.9, (u, v, x, y) => { let [a, b, id] = [9, 9, 0]; const [cx, cy] = [Math.floor(u * C), Math.floor(v * C)]; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const [p, q] = [(cx + i + C) % C, (cy + j + C) % C]; const d = Math.hypot(u * C - cx - i - 0.15 - 0.7 * h2(p, q, 1), (v * C - cy - j - 0.15 - 0.7 * h2(p, q, 2)) * (0.7 + 0.6 * h2(p, q, 4))); if (d < a) { b = a; a = d; id = h2(p, q, 3); } else if (d < b) b = d; } const base = 0.6 + (nz(x >> 1, y >> 1) - 0.5) * 0.16; return b - a < 0.16 || a > 0.52 ? base : id < 0.3 ? 0.36 + id * 0.3 : id > 0.75 ? 0.88 : base * (0.9 + id * 0.24); }, { skin: [0.0008, 0.18, 0.3] });
  // Wallpaper: stripes, and a flower in every second one of them. It's gone brown in some places.
  put2('stpaper', 256, 0.72, (u, v, x, y) => { const s = fr(u * 4); const k = Math.floor(u * 4); let a = s < 0.5 ? 0.62 : 0.72; if (Math.min(s, Math.abs(s - 0.5), 1 - s) < 0.025) a = 0.42; if (s < 0.5) { const [p, q] = [(s - 0.25) * 0.18, (fr(v * 4 + (k % 2) * 0.5) - 0.5) * 0.18]; const r = Math.hypot(p, q); const t = Math.atan2(q, p); if (r < 0.022 + 0.011 * Math.cos(t * 5)) a = r < 0.008 ? 0.85 : 0.3; else if (Math.abs(p - 0.006 * Math.sin(q * 60)) < 0.0024 && q < -0.02 && q > -0.075) a = 0.4; } return a * (0.86 + 0.3 * (nz(x, y) - 0.3)) + (h2(x, y, 9) - 0.5) * 0.04; }, { skin: [0.0004, 0, 1] });
  // What's in a pane of glass when somebody's got a light on behind it.
  put2('stpane', 64, 1, (u, v, x, y) => 0.66 + 0.22 * nz(x * 2, y * 2) + 0.2 * (1 - Math.hypot(u - 0.5, v - 0.45)), { mode: 1, once: true });
  signs();
}
// The two signs. The running man's out of the ones over the emergency exits, and the other one's an arrow that goes down some stairs, with a pot on it.
function signs() {
  const draw = (name, w, h, f, mode) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); f(g, w, h); const T = textures(name); delete T.data; Object.assign(T, { canvas: cv, once: true, mode, gain: mode ? 1.5 : 1, bump: 0, skin: [0, 0, 1] }); };
  const limb = (g, w, p) => { g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); };
  draw('stman', 256, 128, (g, w, h) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = '#000'; g.lineCap = g.lineJoin = 'round'; g.fillRect(6, 6, w - 12, 3); g.fillRect(6, h - 9, w - 12, 3); g.fillRect(6, 6, 3, h - 12); g.fillRect(w - 9, 6, 3, h - 12);
    // The door that he's running to, and it's a black one. He's a stride away from it.
    g.fillRect(168, 20, 58, 88); g.fillRect(20, 105, 216, 4); g.beginPath(); g.arc(126, 28, 9.5, 0, 7); g.fill(); limb(g, 17, [[119, 46], [106, 68]]); limb(g, 9, [[121, 46], [140, 56], [154, 48]]); limb(g, 9, [[114, 45], [92, 47], [84, 62]]); limb(g, 11, [[107, 70], [128, 79], [131, 100]]); limb(g, 11, [[104, 70], [90, 86], [66, 87]]);
  }, 1);
  // A wet foot when there's hardly any light, and then it's the wet that can be seen. It's the left one, and its toes are at the top.
  draw('stwet', 64, 128, (g) => { g.fillStyle = '#fff'; const el = (x, y, a, b, q = 0) => { g.beginPath(); g.ellipse(x, y, a, b, q, 0, 7); g.fill(); }; el(31, 46, 18, 21); el(34, 102, 13, 18); g.fillRect(31, 46, 15, 56); for (const [x, y, a, b] of [[17, 14, 7, 10], [30, 11, 5, 7], [40, 14, 5, 6], [48, 20, 4, 6], [54, 29, 4, 5]]) el(x, y, a, b); }, 1);
  draw('stdown', 256, 256, (g, w, h) => {
    g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#101010'; g.lineWidth = 7; g.strokeRect(9, 9, w - 18, h - 18); g.lineWidth = 11; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(30, 66); for (const [x, y] of [[62, 66], [62, 98], [94, 98], [94, 130], [126, 130], [126, 162]]) g.lineTo(x, y); g.stroke(); g.beginPath(); g.moveTo(126, 214); g.lineTo(96, 170); g.lineTo(156, 170); g.fill();
    g.fillRect(150, 62, 70, 46); g.fillRect(142, 52, 86, 8); g.fillRect(179, 40, 12, 12); g.fillRect(138, 70, 12, 8); g.fillRect(220, 70, 12, 8); g.lineWidth = 5; for (const x of [166, 185, 204]) { g.beginPath(); g.moveTo(x, 34); g.quadraticCurveTo(x - 8, 26, x, 18); g.stroke(); }
  }, 0);
}
const flat = (m, mat, P, a, b, w, h, o = {}) => m.quad(mat, P(a - w / 2, b - h / 2, 0), P(a + w / 2, b - h / 2, 0), P(a + w / 2, b + h / 2, 0), P(a - w / 2, b + h / 2, 0), o);
const lift = (P, c) => (a, b, d) => P(a, b, d + c); const move = (P, a, b, c, ry = 0) => { const [k, s] = [Math.cos(ry), Math.sin(ry)]; return (x, y, z) => P(a + x * k + z * s, b + y, c - x * s + z * k); };
// Something from another file that's only ever been made on a floor at 0.
const raised = (m, y, f) => { const q = make(); f(q); for (const [k, l] of q.parts) { const to = m.list(k); const n = to.length; for (let i = 0; i < l.length; i += 9) to.push(l[i], l[i + 1] + y, l[i + 2], l[i + 3], l[i + 4], l[i + 5], l[i + 6], l[i + 7], l[i + 8]); for (const [o, a, b] of q.two || []) if (o === l) m.two.push([to, n + a, n + b]); } };

// ───────────────────────── doors ─────────────────────────
// Wood, with two panels at the bottom and six panes on top, or four panels. Its hinges are on the left.
const EVEN = Object.assign([{ x: 0.6, y: 1.9, z: 1.4, i: 0.75, k: 0.12 }, { x: 0.6, y: 1.9, z: -1.4, i: 0.75, k: 0.12 }], { amb: 0.1 }); const kept = new WeakMap();
export function leaf(G, glass, at) {
  let K = kept.get(G); if (!K) kept.set(G, K = {}); const [A, B] = K[glass] ||= (() => {
    const m = make(); const w = DW - 0.012; const h = DH - 0.012; const t = 0.04; const bar = (x0, x1, y0, y1, c = t, sh = 1.7) => m.box('wood', (x0 + x1) / 2, (y0 + y1) / 2, 0, x1 - x0, y1 - y0, c, { sh: sh * (glass > 1 ? 0.6 : 1), faces: 'nsewtb' }); const s = 0.115; bar(0, s, 0, h); bar(w - s, w, 0, h); bar(s, w - s, 0, 0.2); bar(s, w - s, h - 0.12, h); bar(s, w - s, 0.86, 1.0);
    bar(w / 2 - 0.05, w / 2 + 0.05, 0.2, 0.86); for (const [a, b] of [[s, w / 2 - 0.05], [w / 2 + 0.05, w - s]]) { bar(a, b, 0.2, 0.86, 0.014, 1.2); bar(a + 0.05, b - 0.05, 0.26, 0.8, 0.026, 1.5); }
    if (glass) { m.box(glass > 1 ? 'stpane' : 'dark', w / 2, (1 + h - 0.12) / 2, 0, w - 2 * s, h - 1.12, 0.006, { sh: glass > 1 ? 1 : 2, faces: 'ns' }); bar(w / 2 - 0.014, w / 2 + 0.014, 1, h - 0.12, 0.03); for (const k of [1, 2]) { const y = 1 + (h - 1.12) * k / 3; bar(s, w - s, y - 0.013, y + 0.013, 0.03); } } else { bar(w / 2 - 0.05, w / 2 + 0.05, 1, h - 0.12); for (const [a, b] of [[s, w / 2 - 0.05], [w / 2 + 0.05, w - s]]) { bar(a, b, 1, h - 0.12, 0.014, 1.2); bar(a + 0.05, b - 0.05, 1.06, h - 0.18, 0.026, 1.5); } }
    keyplate(m, put(w - 0.058, 1.0, 0.0)); const q = make(); lever(q, put(0, 0, 0), { sh: 8 }); return [G.mesh(bake(m, EVEN)), G.mesh(bake(q, EVEN))];
  })();
  const it = { ...A, hand: { ...B }, at }; const pin = mat4.at(DW - 0.07, 1.0, 0); it.place = (o, turn = 0) => { const c = Math.cos(at.ry); const s = Math.sin(at.ry); const e = -DW / 2 + 0.006; const w = mat4.at(at.x + e * c, at.y, at.z - e * s, at.ry + o * 1.62); it.m = w; it.hand.m = mat4.mul(mat4.mul(w, pin), mat4.at(0, 0, 0, 0, 0, turn * 0.68)); }; it.place(0); return it;
}

// ───────────────────────── outside of the windows ─────────────────────────
// Flakes, or drops, in a box that's as high as TALL, twice on top of each other. So it can go up or down forever.
export const TALL = 2.4;
export function weather(G, kind) { const r = dice(41); const m = mesh(); const n = kind === 'rain' ? 70 : 90; for (let i = 0; i < n; i++) { const [x, y, z] = [(r() - 0.5) * 2.6, r() * TALL, -r() * 1.5]; const s = kind === 'rain' ? 0.004 : 0.007 + r() * 0.011; const h = kind === 'rain' ? 0.12 + r() * 0.12 : s * 2; for (const o of [0, TALL]) m.quad('glow', [x - s, y + o, z], [x + s, y + o, z], [x + s, y + o + h, z], [x - s, y + o + h, z], { sh: 0.3 + r() * 0.5 }); } return G.mesh(m, { cast: false }); }
// The window itself: a wooden frame in the wall, with a sill, and what there is to see through it.
function windowAt(m, P, w, kind, c0) {
  const h = w.y1 - w.y0; const W = w.x1 - w.x0; const Q = move(P, 0, w.y0 + h / 2 - c0, 0); for (const s of [-1, 1]) { m.quad('white', ...(s < 0 ? [Q(-W / 2, -h / 2, -0.16), Q(-W / 2, -h / 2, 0), Q(-W / 2, h / 2, 0), Q(-W / 2, h / 2, -0.16)] : [Q(W / 2, -h / 2, 0), Q(W / 2, -h / 2, -0.16), Q(W / 2, h / 2, -0.16), Q(W / 2, h / 2, 0)]), { sh: 0.8 }); m.quad('white', ...(s < 0 ? [Q(-W / 2, -h / 2, 0), Q(-W / 2, -h / 2, -0.16), Q(W / 2, -h / 2, -0.16), Q(W / 2, -h / 2, 0)].reverse() : [Q(-W / 2, h / 2, -0.16), Q(-W / 2, h / 2, 0), Q(W / 2, h / 2, 0), Q(W / 2, h / 2, -0.16)].reverse()), { sh: 0.8 }); }
  I.casement(m, move(P, 0, w.y0 + h / 2 - c0, -0.09), W, h); I.sill(m, move(P, 0, w.y0 - c0, 0), W + 0.16, { d: 0.17 }); const far = -1.75; const back = (mat, y0, y1, c, sh) => m.quad(mat, Q(-1.7, y0, c), Q(1.7, y0, c), Q(1.7, y1, c), Q(-1.7, y1, c), { sh });
  if (kind === 'sun') { back('glow', -1.4, 1.5, far, 0.62); m.quad('gray', Q(-1.7, -1.4, far + 0.1), Q(1.7, -1.4, far + 0.1), Q(1.7, -0.52, far + 0.1), Q(-1.7, -0.44, far + 0.1), { sh: 1.4 }); for (let i = 0; i < 12; i++) m.box('dark', ...Q(-1.6 + i * 0.29, -0.42, far + 0.2), 0.05, 0.42, 0.03, { sh: 2, faces: 's' }); m.box('dark', ...Q(0, -0.36, far + 0.2), 3.4, 0.05, 0.03, { sh: 2, faces: 's' }); m.box('dark', ...Q(0.5, 0.1, far + 0.15), 0.04, 1.2, 0.04, { faces: 's' }); m.box('dark', ...Q(0.5, 0.62, far + 0.15), 0.3, 0.03, 0.03, { faces: 's' }); } else if (kind === 'buried') { back('black', -1.4, 1.5, far, 1); // The snow's up to here, and it's been leaning on the glass for a while.
    const top = (a) => 0.26 + 0.045 * Math.sin(a * 5 + 1) + 0.02 * Math.sin(a * 13); for (let k = 0; k < 12; k++) { const [a, b] = [-W / 2 + W * k / 12, -W / 2 + W * (k + 1) / 12]; m.quad('snow', Q(a, -h / 2, -0.125), Q(b, -h / 2, -0.125), Q(b, top(b), -0.125), Q(a, top(a), -0.125), { sh: [0.7, 0.7, 1.5, 1.5] }); m.quad('snow', Q(a, top(a), -0.125), Q(b, top(b), -0.125), Q(b, top(b) + 0.05, far), Q(a, top(a) + 0.05, far), { sh: 1.1 }); } } else back('black', -1.4, 1.5, far, 1);
}

// ───────────────────────── one of everything ─────────────────────────
// What's against the wall on a landing: (m, P) with the wall behind it, and how wide and deep half of it is.
const FLOOR = {
  heater: [0.5, 0.12, (m, P) => I.heater(m, move(P, 0, 0, 0.1))], bench: [0.75, 0.2, (m, P) => { I.bench(m, move(P, 0, 0, 0.21, Math.PI / 2), 0.32, 1.5, 0.43, [-0.6, 0.6]); I.basket(m, move(P, -0.45, 0.43, 0.2), { r: 0.1, R: 0.14, h: 0.16 }); }],
  mop: [0.32, 0.2, (m, P) => { I.mop(m, move(P, 0.14, 0, 0.09)); pailAt(m, move(P, -0.16, 0, 0.2)); }], plant: [0.22, 0.2, (m, P) => plant(m, move(P, 0, 0, 0.22))], sack: [0.36, 0.2, (m, P) => { I.suitcase(m, move(P, 0, 0, 0.22)); I.shoebox(m, move(P, 0.08, 0.2, 0.22, 0.3)); }], chairs2: [0.5, 0.2, (m, P) => { I.nightstand(m, move(P, 0, 0, 0.17)); clockAt(m, move(P, 0.02, 0.6, 0.12), { h: 2, min: 12, r: 0.11 }); }],
};
const LOOSE = { bins: [0.98, 0.24], folded: [0.3, 0.3], crates: [0.62, 0.26], cartons: [0.55, 0.45] };
// A rubber plant in a pot. Most of its leaves are still on it.
function plant(m, P) {
  turned(m, 'enamel', P, [[0, 0.1], [0.02, 0.105], [0.2, 0.15], [0.215, 0.158], [0.235, 0.158], [0.235, 0.143], [0.2, 0.138]], { seg: 14, sh: 1.5 }); m.tube('dark', ...P(0, 0.2, 0), 0.14, 0.01, { seg: 12, sh: 3 }); const r = dice(5); const stem = [[0, 0.2, 0], [0.02, 0.5, 0.01], [-0.02, 0.85, 0], [0.01, 1.18, 0.02]]; tubeOf(m, 'wood', P, stem, 0.011, { sh: 1.2, n: 5 });
  for (let i = 0; i < 15; i++) { const h = 0.34 + i * 0.058; const a = i * 2.4 + r() * 0.5; const l = 0.2 - 0.05 * Math.abs(i / 15 - 0.4) + r() * 0.04; const w = 0.05; const up = 0.25 - r() * 0.7; const [c, s] = [Math.cos(a), Math.sin(a)]; const L = (d, q, y) => P(c * d - s * q, h + y, s * d + c * q); const row = [[0.02, 0.008, 0], [0.35, 0.8, 0.5], [0.65, 1, 0.8], [0.9, 0.5, 0.75], [1, 0.02, 0.62]].map(([t, k, y]) => [t * l, k * w, y * l * up + 0.02]); for (let k = 0; k < 4; k++) for (const e of [-1, 1]) { const [p, q] = [row[k], row[k + 1]]; const v = [L(p[0], 0, p[2]), L(p[0], e * p[1], p[2] + 0.012), L(q[0], e * q[1], q[2] + 0.012), L(q[0], 0, q[2])]; m.quad('leather', ...v, { sh: 2 }); m.quad('leather', ...[...v].reverse(), { sh: 1.3 }); } }
}
const pencil = (m, P, a, b, a1, b1, w = 0.008) => { const [dx, dy] = [a1 - a, b1 - b]; const l = Math.hypot(dx, dy) || 1; const [x, y] = [-dy / l * w / 2, dx / l * w / 2]; m.quad('ink', P(a - x, b - y, 0.003), P(a1 - x, b1 - y, 0.003), P(a1 + x, b1 + y, 0.003), P(a + x, b + y, 0.003), {}); };
// What's on the wall next to a flight. It's all level, and the flight isn't.
const WALL = {
  poster: (m, P) => { I.paperOn(m, P, 0.5, 0.7, { curl: 0.07, seed: 3, pins: [[-0.46, 0.47], [0.46, 0.47], [-0.46, -0.47]] }); I.paperOn(m, move(P, 0.52, -0.12, 0), 0.3, 0.42, { curl: 0.04, seed: 8 }); }, cork: (m, P) => { corkAt(m, P, 0.95, 0.66); sheetAt(m, move(P, -0.24, 0.05, 0.016), 0.2, 0.28, { kind: 0 }); sheetAt(m, move(P, 0.02, 0.09, 0.016), 0.2, 0.28, { kind: 1 }); sheetAt(m, move(P, 0.29, -0.04, 0.016), 0.17, 0.24, { kind: 2 }); }, breaker: (m, P) => { breaker(m, P, 1); m.tube('iron', ...P(0.08, 0.72, 0.02), 0.013, 1.0, { sh: 2, seg: 6, cap: false }); },
  // The plaster's come off, and there's brick under it.
  patch: (m, P, r) => { const n = 17; const ring = (k, j) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; const q = (0.3 + 0.16 * h2(i, 3, 7)) * k + (j ? 0.018 * h2(i, 5, 2) : 0); return [Math.cos(a) * q * 1.35, Math.sin(a) * q]; }); const [a, b] = [ring(1), ring(1.12, 1)]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; const uv = (p) => [p[0] / 1.5, p[1] / 1.5]; m.tri('brick', P(0, 0, 0.003), P(a[i][0], a[i][1], 0.003), P(a[j][0], a[j][1], 0.003), [0, 0], uv(a[i]), uv(a[j]), 0.75); m.quad('concrete', P(...a[i], 0.003), P(...b[i], 0.012), P(...b[j], 0.012), P(...a[j], 0.003), { sh: 0.62 }); } },
  crack: (m, P, r) => { let [a, b] = [-0.9, 0.62]; for (let i = 0; i < 26; i++) { const [c, d] = [a + 0.045 + r() * 0.05, b - 0.015 - r() * 0.085 + (r() < 0.2 ? 0.07 : 0)]; const w = 0.011 * Math.sin((i + 1) / 27 * Math.PI) + 0.002; m.quad('ink', P(a, b - w / 2, 0.003), P(c, d - w / 2, 0.003), P(c, d + w / 2, 0.003), P(a, b + w / 2, 0.003), {}); if (i % 6 === 3) { const e = r() < 0.5 ? 1 : -1; m.quad('ink', P(c, d, 0.003), P(c + 0.08, d + e * 0.11, 0.003), P(c + 0.081, d + e * 0.112, 0.003), P(c, d + 0.006, 0.003), {}); } [a, b] = [c, d]; } },
  // Somebody's counted something here, in fives.
  tally: (m, P, r) => { for (let q = 0; q < 14; q++) { const [x, y] = [-0.62 + (q % 7) * 0.19, 0.12 - Math.floor(q / 7) * 0.2]; for (let i = 0; i < (q === 13 ? 3 : 4); i++) pencil(m, P, x + i * 0.028 + r() * 0.006, y + r() * 0.01, x + i * 0.028 + r() * 0.01 - 0.004, y - 0.115 - r() * 0.012, 0.0075); if (q < 13) pencil(m, P, x - 0.014, y - 0.092, x + 0.1, y - 0.028, 0.0075); } },
};

export function dress(G, R) {
  const items = []; const walls = {}; const r = dice(R.seed * 53 + 7); const props = [...R.props]; const onWalls = [...R.walls]; const solid = (i, x0, x1, z0, z1) => { (walls[i] ||= []).push(block(x0, x1, z0, z1)); };
  const loose = (name, i, x, y, z, ry) => items.push({ it: { ...thing(G, name) }, i, m: mat4.at(x, y, z, ry), x, y: y + 0.4, z });
  const D = {
    items, walls, apart: [], // apart: what's got to be able to go away: the telephone, with the handset on it and without
    landing(m, i, { P, X, g, Y, c, zw, ze, f, act, win, fine }) {
      const A = i % 2 === 0; const wall = lift(P, 0.004);
      if (win) windowAt(m, P, win, R.panes[i], Y);
      if (A) {
        // The number next to the door: black paint through a stencil, on a white square, and it's run a little.
        if (act !== 1 && i !== LAMP) { const v = R.num[i]; const h = act ? 0.86 : 0.66; const x = -1.05 - (act ? 0.1 : 0.03); flat(m, 'white', wall, x, 1.66, h * 1.36, h * 1.32, { sh: 0.85 }); if (v != null) { const T = R.turned === i ? (a, b, d) => wall(x - a, 1.66 - b, 0.006 + d) : (a, b, d) => wall(x + a, 1.66 + b, 0.006 + d); digits(m, T, v, { h: v > 99 ? h * 0.62 : v > 9 ? h * 0.8 : h }); for (let k = 0; k < 4; k++) { const [a, l] = [x + (r() - 0.5) * h * 0.55, 0.05 + r() * 0.19]; const w = 0.007 + r() * 0.006; flat(m, 'dkdrip', lift(wall, 0.0065), a, 1.66 - h * 0.36 - l / 2, w, l, { sh: 0.5 }); } } }
        // Which way it is to the kitchen, and how many floors.
        if (R.sign[i]) { const S = i === LAMP ? put(0, Y, -FAR + 0.104) : wall; const [x, y] = i === LAMP ? [0, 1.66] : [1.02, 1.62]; flat(m, 'white', S, x, y, 0.92, 0.46, { sh: 0.9 }); m.quad('stdown', S(x - 0.44, y - 0.21, 0.004), S(x - 0.02, y - 0.21, 0.004), S(x - 0.02, y + 0.21, 0.004), S(x - 0.44, y + 0.21, 0.004), { uv: [0, 0, 1, 1] }); digits(m, (a, b, d) => S(x + 0.22 + a, y + b, 0.006 + d), R.sign[i], { h: 0.4 }); for (const [a, b] of [[-0.44, 0.21], [0.44, 0.21], [-0.44, -0.21], [0.44, -0.21]]) m.tube('brass', ...S(x + a, y + b, 0.006), 0.006, 0.006, { axis: 'z', seg: 6, sh: 2.5 }); }
        if (R.man === i) manAt(m, move(P, 0, DH + 0.2, 0)); if (i === 2) note(m, move(P, 0.72, 1.45, 0.004)); if (i === 0) { I.doormat(m, move(P, 0, 0, 0.38), 0.7, 0.42); gate(m, -X, -g, Y); }
        if (i === 4 || i === 22) raised(m, Y, (q) => extinguisher(q, X - 0.28, -0.02, Math.PI));
      } else {
        // Two pipes in the corner that go all the way down.
        if (act !== 1) for (const [x, z, q] of [[-X + 0.15, -ZL + 0.15, 0.055], [-X + 0.29, -ZL + 0.09, 0.024]]) { m.tube('iron', x, (Y + c) / 2 + 0.1, z, q, c - Y + 0.24, { sh: 2, cap: false, seg: fine ? 11 : 7 }); collar(m, put(x, Y + 0.03, z), q); }
        if (i === R.phone) { I.rug(m, put(0, Y, -ZL + 0.78), 2.3, 1.05); for (const off of [false, true]) { const q = make(); raised(q, Y, (o) => payphone(o, 0, -ZL, 0, { off })); D.apart.push({ k: off ? 'off' : 'on', i, m: q }); } I.nightstand(m, put(0.72, Y, -ZL + 0.17)); solid(i, 0.52, 0.9, -ZL, -ZL + 0.36); sheetAt(m, move(P, -0.62, 1.5, 0.006), 0.2, 0.28, { kind: 1 }); } else if (i === 27) { FLOOR.plant[2](m, move(P, 1.15, 0, 0)); solid(i, 0.93, 1.37, -ZL, -ZL + 0.42); curtainAt(m, win); } else if (!win || act === 2) prop(m, i, P, X, Y, win);
        // A round mirror up in the corner, so that people don't walk into each other.
        if (i === 9 || i === 23) mirror(m, X, c, i);
      }
      if (i === LAMP) { const Q = put(0.1, Y, -2.72); crateAt(m, 0.1, Y, -2.72, { ry: 0.2, shut: true }); crateAt(m, 0.1, Y + 0.26, -2.72, { ry: -0.12, shut: true }); I.deskLamp(m, move(Q, -0.03, 0.52, -0.02, 0.3)); I.cordOf(m, Q, [[-0.05, 0.53, -0.1], [-0.1, 0.5, -0.24], [-0.12, 0.2, -0.26], [-0.13, 0.012, -0.3], [0.1, 0.008, -0.7], [0.3, 0.008, -1.1], [0.34, 0.1, -1.17], [0.34, 0.3, -1.185]]); I.socket(m, put(0.44, Y + 0.32, -FAR + 0.104), { used: true }); solid(i, -0.2, 0.4, -2.98, -2.46); }
      if (i === END) { I.doormat(m, move(P, 0, 0, 0.4), 0.86, 0.5); pailAt(m, move(P, -2.4, 0, 0.35)); I.mop(m, move(P, -2.05, 0, 0.08)); }
    },
    flight(m, i, { s, X, g, lo, hi, act }) {
      const z = D1 + RUN * (0.4 + 0.2 * h2(i, R.seed, 5)); const P = put(s * X, lo(z) + 1.62, -z, -s * Math.PI / 2); const q = dice(R.seed * 7 + i);
      if (i === HALL) pulley(m, hi(D1)); if (i === UP || i === HALL) return; if (act === 1) { // Pictures, going down the wall along with the stairs. Somebody's taken out what was in them, and one's gone.
        for (const [k, t] of [0.18, 0.5, 0.82].entries()) { const u = D1 + RUN * t; const Q = put(s * X, Math.min(lo(u) + 1.62, hi(u) - 0.3), -u, -s * Math.PI / 2); const [w, h] = [[0.3, 0.38], [0.4, 0.3], [0.26, 0.34]][(k + i) % 3]; const no = (i * 3 + k + R.seed) % 5; if (no === 0) flat(m, 'stpaper', lift(Q, 0.003), 0, 0, w + 0.03, h + 0.03, { sh: 1.7 }); else { I.photo(m, lift(Q, 0.002), w, h); flat(m, no === 1 ? 'gray' : 'card', lift(Q, 0.012), 0, 0, w, h, { sh: no === 1 ? 0.5 : 0.75 }); if (no > 2) { flat(m, 'dark', lift(Q, 0.013), 0, -h * 0.12, w * 0.34, h * 0.62, { sh: 1.5 }); } } } return; }
      const k = onWalls[(i + 40) % onWalls.length]; if (i % 4 === 3 && i !== R.other) return;
      if (k === 'tray') { const x = s * (X - 0.24); const a = (v) => lo(-v); tray(m, x, -D1 - 0.1, -FAR + 0.1, { y: 2.2, H: hi(z) - lo(z) - 0.02, w: 0.3, g: a, cables: [[-0.08, 0.012, 1, 1], [-0.02, 0.016, 3, 1.2], [0.05, 0.011, 5, 0.9]] }); } else if (k === 'pipes') { for (const [d, w] of [[0, 0.03], [0.1, 0.018], [0.17, 0.018]]) { const u = z + d; m.tube('iron', s * (X - 0.05), (lo(u) + hi(u)) / 2, -u, w, hi(u) - lo(u) + 0.04, { sh: 2.1, cap: false, seg: 8 }); for (const y of [0.5, 2.0]) m.box('iron', s * (X - 0.02), lo(u) + y, -u, 0.04, 0.03, w * 2 + 0.03, { sh: 2.4, faces: 'nsewtb' }); } } else WALL[k](m, P, q);
    },
    // Whoever lives here isn't home. There's two pairs of shoes, there's three coats, and there's a pencil line on the wall for each birthday.
    hallway(m, { Y, x1, d1 }) {
      const B = put(0, Y, -ZL, 0); I.rug(m, put(-0.35, Y, -FAR - 0.72), 2.2, 0.72); I.doormat(m, put(d1, Y, -FAR - 0.42), 0.7, 0.42); const peg = move(B, 0.35, 1.72, 0); I.pegRail(m, peg, 1.25, [-0.5, -0.17, 0.17, 0.5]); for (const [x, k, kind] of [[-0.15, 0.94, 'loop'], [0.18, 1, 'loop2'], [0.86, 0.72, 'loop']]) coat(m, x, Y + 1.7, -ZL + 0.12, 0, { k, kind, sh: 0.75 });
      pair(m, shoe, 0.1, Y, -ZL + 0.2, 0.05, { sh: 1.6 }); pair(m, shoe, 0.55, Y, -ZL + 0.21, -0.08, { sh: 1.1, k: 0.92 }); I.nightstand(m, move(B, -1.5, 0, 0.17)); I.oilLamp(m, move(B, -1.5, 0.48, 0.17)); solid(HALL, -1.7, -1.3, -ZL, -ZL + 0.36); mirrorAt(m, move(B, -1.5, 1.5, 0), 0.42, 0.6); I.calendar(m, move(B, -0.75, 1.5, 0.004));
      // The lines. The last one's over the top of the door.
      const L = put(x1, Y, -FAR - 0.75, -Math.PI / 2); for (const [k, y] of [0.82, 0.9, 0.97, 1.04, 1.1, 1.17, 1.23, 1.3, 1.37, 1.44, 1.5, 1.53, 1.54, 1.54, 2.21].entries()) m.quad('ink', L(-0.12, y, 0.004), L(0.06 + 0.05 * h2(k, 1, 1), y + 0.002, 0.004), L(0.06 + 0.05 * h2(k, 1, 1), y + 0.007, 0.004), L(-0.12, y + 0.006, 0.004), {}); flat(m, 'white', lift(L, 0.002), -0.02, 1.4, 0.36, 1.8, { sh: 0.9 });
    },
  };
  // One of the big things, if there's room for it, or something that goes right on the wall.
  const prop = (m, i, P, X, Y, win) => {
    if (i === END - 1) return; const name = props[((i + 41) >> 1) % props.length]; const x = win ? (i % 4 === 1 ? 1 : -0.5) * (X - 1.0) : LOOSE[name] ? 0 : (i % 4 === 1 ? -1 : 1) * 0.35; const z = -ZL; const k = LOOSE[name] || FLOOR[name]; if (X - Math.abs(x) < k[0]) return;
    if (LOOSE[name]) { if (win && name === 'crates') return; loose(name, i, x, Y, z + 0.02, 0); solid(i, x - k[0], x + k[0], z, z + k[1] * 2 + 0.02); } else { k[2](m, move(P, x, 0, 0)); solid(i, x - k[0], x + k[0], z, z + k[1] * 2); }
  };
  const curtainAt = (m, w) => { const z = -ZL + 0.12; for (const s of [-1, 1]) raised(m, 0, (q) => curtain(q, [s * 0.46, z], [s * 0.8, z], w.y0 - 0.22, w.y1 + 0.12, { waves: 5, sh: 1.1, seed: s + 3 })); m.tube('brass', 0, w.y1 + 0.14, z, 0.011, 1.9, { axis: 'x', seg: 7, sh: 2 }); for (const s of [-1, 1]) m.box('brass', s * 0.88, w.y1 + 0.14, z - 0.06, 0.02, 0.03, 0.12, { sh: 2, faces: 'ewtb' }); };
  const mirror = (m, X, c, i) => { const x = right(i) * (X - 0.32); const P = put(x, c - 0.42, -ZL + 0.3, right(i) * -0.75, 0.5); turned(m, 'mirror', P, [[0.075, 0.01], [0.07, 0.08], [0.052, 0.15], [0.02, 0.21]], { axis: 'z', seg: 18, sh: 1.6 }); turned(m, 'enamel', P, [[0.024, 0.206], [0.028, 0.222], [0, 0.226], [-0.03, 0.2], [-0.04, 0.02]], { axis: 'z', seg: 18, sh: 1.4 }); tubeOf(m, 'iron', (a, b, d) => [a, b, d], [P(0, 0, -0.03), [x + right(i) * 0.12, c - 0.38, -ZL + 0.16], [x + right(i) * 0.14, c - 0.36, -ZL + 0.005]], 0.013, { sh: 2.2, n: 6 }); m.box('iron', x + right(i) * 0.14, c - 0.36, -ZL + 0.004, 0.09, 0.12, 0.008, { sh: 2, faces: 'sewt' }); };
  // A folding gate, across the stairs that go up. It's shut at night.
  const gate = (m, x0, x1, Y) => { const z = -D1 - 0.03; const n = 8; const w = (x1 - x0 - 0.06) / n; for (let i = 0; i <= n; i++) m.box('iron', x0 + 0.03 + i * w, Y + 0.88, z, 0.014, 1.72, 0.022, { sh: 2.8, faces: 'nsewt' }); for (let i = 0; i < n; i++) for (const y of [0.12, 0.7, 1.28]) for (const s of [0, 1]) tubeOf(m, 'iron', (a, b, c) => [a, b, c], [[x0 + 0.03 + i * w, Y + y + s * 0.42, z + (s ? 0.016 : -0.016)], [x0 + 0.03 + (i + 1) * w, Y + y + (1 - s) * 0.42, z + (s ? 0.016 : -0.016)]], 0.0055, { sh: 2.6, n: 4 }); for (const y of [0.04, 1.74]) m.box('iron', (x0 + x1) / 2, Y + y, z, x1 - x0, 0.025, 0.035, { sh: 2.4, faces: 'nsewtb' }); m.box('brass', x1 - 0.07, Y + 0.96, z + 0.03, 0.05, 0.06, 0.02, { sh: 2.2, faces: 'nsewtb' }); };
  // What the rope goes over, at the very top of the big one: a beam, and a wheel that's hanging from it.
  const pulley = (m, top) => { const z = -(D1 + FAR) / 2; m.box('iron', 0, top - 0.09, z, 3.6, 0.18, 0.12, { sh: 2.2, faces: 'nsb' }); m.box('iron', 0, top - 0.19, z, 3.6, 0.02, 0.2, { sh: 2.8, faces: 'nsb' }); for (const s of [-1, 1]) m.box('iron', 0, top - 0.32, z + s * 0.045, 0.05, 0.26, 0.012, { sh: 2.4, faces: 'nsewb' }); turned(m, 'iron', put(-0.13, top - 0.38, z), [[-0.03, 0.115], [-0.028, 0.135], [-0.012, 0.118], [0.012, 0.118], [0.028, 0.135], [0.03, 0.115]], { axis: 'z', seg: 18, sh: 2.6, caps: '01' }); };
  // A box with a light in it, over a door, and he's on the front.
  const manAt = (m, P) => { const [w, h, d] = [0.5, 0.25, 0.09]; m.box('enamel', ...P(0, 0, d / 2), w + 0.03, h + 0.03, d, { sh: 1.1, faces: 'nsewtb' }); m.quad('stman', P(-w / 2, -h / 2, d + 0.002), P(w / 2, -h / 2, d + 0.002), P(w / 2, h / 2, d + 0.002), P(-w / 2, h / 2, d + 0.002), { uv: [0, 0, 1, 1] }); m.tube('iron', ...P(0, h / 2 + 0.06, 0.02), 0.011, 0.12, { sh: 2, seg: 6, cap: false }); };
  // A piece of cardboard by the kitchen's door: a lock, and the same arrow.
  const note = (m, P) => { m.quad('card', P(-0.17, -0.12, 0.002), P(0.17, -0.12, 0.002), P(0.17, 0.12, 0.012), P(-0.17, 0.12, 0.002), { sh: 1.4 }); m.quad('stdown', P(-0.11, -0.11, 0.004), P(0.11, -0.11, 0.004), P(0.11, 0.11, 0.012), P(-0.11, 0.11, 0.005), { uv: [0, 0, 1, 1] }); for (const s of [-1, 1]) flat(m, 'white', lift(P, 0.013), s * 0.15, 0.115, 0.07, 0.024, { sh: 0.95 }); };
  { const T = textures('dkdrip'); if (!T.lit2) { const d = new Uint8Array(16).fill(34); Object.assign(T, { size: 4, data: d, mode: 0, gain: 1, bump: 0, skin: [0, 0, 1], lit2: true }); } }
  return D;
}
// A shopping net with six mandarins and a carton of milk in it. It hangs from 0, and it's as high as SACK.
export const SACK = 0.5;
export function sack(G, full = true) {
  const m = make(); const O = (a, b, c) => [a, b, c]; const b0 = -SACK; const rows = [[0.012, 0.0], [0.03, -0.12], [0.11, -0.22], [0.155, -0.33], [0.13, -0.44], [0.03, -0.5]]; const n = 11; const at = (k, j, w) => { const [r, y] = rows[k]; const a = (j / n + w * k / n / 1.0) * Math.PI * 2; return [Math.cos(a) * r * 1.12, y, Math.sin(a) * r * 0.86]; };
  for (const w of [0.5, -0.5]) for (let j = 0; j < n; j++) tubeOf(m, 'rope', O, rows.map((_, k) => at(k, j, w)), 0.0034, { sh: 2.1, n: 3 }); const q = [[-0.07, -0.42, 0.03], [0.04, -0.425, -0.045], [0.075, -0.41, 0.04], [-0.015, -0.41, 0.075], [-0.02, -0.35, -0.02], [0.05, -0.34, 0.02]]; if (full) { for (const [x, y, z] of q) mandarin(m, put(x, y, z, x * 40, z * 30)); I.milkCarton(m, put(-0.045, b0 + 0.09, -0.02, 0.4, 0.1, -0.12)); } tubeOf(m, 'iron', O, [[0, 0.05, 0], [0.018, 0.03, 0], [0.02, 0.01, 0], [0.004, -0.004, 0], [-0.012, 0.004, 0]], 0.004, { sh: 2.6, n: 5 }); return m;
}
export const mandarin = (m, P) => { turned(m, 'card', P, [[-0.027, 0.004], [-0.025, 0.016], [-0.015, 0.03], [0, 0.0345], [0.014, 0.031], [0.024, 0.018], [0.0255, 0.006], [0.0235, 0.001]], { seg: 12, sh: 1.7 }); m.tube('dark', ...P(0, 0.024, 0), 0.0035, 0.004, { seg: 5, sh: 4 }); };
// What's behind a door: a meter of floor and then bricks, or the kitchen, with the light on.
export function behind(G, kitchen) {
  const m = make(); const w = kitchen ? 1.9 : DW / 2 + 0.02; const d = kitchen ? 3.1 : 0.95; const H = kitchen ? 2.5 : DH + 0.06; const L = Object.assign(kitchen ? [{ x: 0, y: 2.2, z: 1.7, i: 1.5, k: 0.14 }] : [{ x: 0, y: 2.2, z: -0.5, i: 0.42, k: 0.4 }], { amb: kitchen ? 0.16 : 0.03 }); const o = { step: 0.4 };
  for (const s of [-1, 1]) grid(m, kitchen ? 'plaster' : 'concrete', (u, h) => [s * w, h, u], [0, d], [0, H], [-s, 0, 0], o); grid(m, kitchen ? 'tile' : 'brick', (u, h) => [u, h, d], [-w, w], [0, H], [0, 0, -1], { ...o, sh: 1.3 }); grid(m, kitchen ? 'tile' : 'screed', (u, v) => [u, 0, v], [-w, w], [0, d], [0, 1, 0], o); grid(m, 'plaster', (u, v) => [u, H, v], [-w, w], [0, d], [0, -1, 0], o);
  if (kitchen) { for (const s of [-1, 1]) grid(m, 'plaster', (u, h) => [s * u, h, 0.02], [DW / 2, w], [0, H], [0, 0, 1], o); I.counter(m, put(-0.5, 0, d - 0.3, Math.PI), 1.7, 0.86, 0.56); I.sink(m, put(1.0, 0, d - 0.3, Math.PI)); I.pendant(m, put(0, H, 1.7), { bulb: 'glow' }); I.kettle(m, put(-0.7, 0.88, d - 0.3, 2)); }
  return G.mesh(bake(m, L), { cast: false });
}
