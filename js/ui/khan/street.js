// What there is in a side street in Fuchū at three in the morning, and the inside of the konbini (Agnes Khan's horror, docs/khan/HORROR12.md).
// The streets themselves are in town.js, and what's along them is in lots.js.
//
//   konbini(G, o, E)     the inside. o.mode: 'street' (you come in through the glass) | 'hall' (by a door, and out by the one that's for the staff)
//   house, gateway, garage, vending, truck, bicycle, …   things that get put into a frame (F, models.js): a goes along, c comes out at you
//   glass(G, S, T)       the front of the konbini, with the doors that slide
import { Mesh, mat4 } from './gl.js';
import { mesh, seeded, textures, doorway } from './places.js';
import { at as spot, ring, limb, cord, pair, shoe } from './models.js';
import { sheeted, ready } from './cloth.js';
import { leaf, lining, DW, DH } from './halls.js';
import { behind, side } from './odd.js';
import { join, back, against } from './maze.js';
import { snd } from './snd.js';
import { clamp, ease, bearing, dist, panOf } from './view.js';
import { wares, carton, ledge, price, rack, chiller, coolerDoor, coolerFrame, counter, till, moneyTray, gumBox, showcase, fried, bun, stew, morsel, smokes, copier, teller, umbrellas, baskets, stand, mat, lightTray, dome, staffDoor, casing, coin } from './wares.js';
import { dice } from './shape.js';
import { put as placed, doorShoes } from './outdoor.js';
import { piece, STUFF, WARM, shopfront, sliding, manhole, laundryArm, spout, mirrorClamp, bike, heap, potted, mirrorFoot, fanbox, pipes, meter, drain, vendBody, vendLight, button, bin, frame, curtain, bars, pocket, step, jamb, leafOf, slider, oldJamb, post, gate, blocks, plastered, railing, twigs, utility, lorry, tire, under, hokora, stored, shelf, broom, socket, slatted, aerial } from './curb.js';

const TAU = Math.PI * 2;
export const W = 2.25; // half as wide as the street is

// ───────────────────────── what it's made of ─────────────────────────
// The same as RECIPES in places.js, and only these pieces use them, so they're worked out the first time one's built. mode 1: it's lit already.
// A konbini hasn't got any shadows in it, so everything inside of one is like that.
const cell = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 974711) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const fr = (x) => x - Math.floor(x); const st = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let fog = null; const nz = (u, v, k = 1, j = k) => fog[(((Math.floor(v * j * 128) % 128) + 128) % 128) * 128 + (((Math.floor(u * k * 128) % 128) + 128) % 128)] / 255;
// What's on a packet: how light it is, and what's printed on it. There's nothing on any of them that you could read.
const TONES = [0.11, 0.2, 0.34, 0.5, 0.68, 0.86]; const N8 = 8; const tone = (id) => TONES[Math.floor(cell(id, 3, 61) * 6)]; const tone2 = (id) => { const a = tone(id); const b = TONES[Math.floor(cell(id, 4, 61) * 6)]; return Math.abs(a - b) < 0.2 ? (a > 0.45 ? 0.1 : 0.86) : b; };
function printed(id, x, y) {
  const [a, b, k] = [tone(id), tone2(id), Math.floor(cell(id, 5, 61) * 7)]; const c = a > 0.45 ? 0.08 : 0.9; const bars = (y0, y1, n, x0 = 0.16, x1 = 0.84) => y > y0 && y < y1 && x > x0 && x < x1 && fr((y - y0) / (y1 - y0) * n) < 0.55 && cell(Math.floor(x * 9), Math.floor((y - y0) / (y1 - y0) * n), id) > 0.25; const round = (cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
  if (x < 0.03 || x > 0.97 || y < 0.03 || y > 0.97) return a * 0.35;
  if (k === 0) return y > 0.36 && y < 0.7 ? (bars(0.44, 0.62, 1) ? a : b) : bars(0.1, 0.26, 2) ? c : a;
  if (k === 1) return round(0.5, 0.6, 0.34, 0.26) ? (round(0.5, 0.56, 0.2, 0.1) ? a : b) : bars(0.08, 0.24, 2) ? c : a;
  if (k === 2) return y > 0.2 + x * 0.55 ? (bars(0.66, 0.86, 1, 0.1, 0.62) ? c : a) : b;
  if (k === 3) return y > 0.7 ? (bars(0.76, 0.9, 1) ? a : b) : round(0.5, 0.36, 0.38, 0.17) ? (round(0.5, 0.4, 0.3, 0.09) ? c : b) : a;
  if (k === 4) return x < 0.16 || x > 0.84 ? b : bars(0.55, 0.86, 2, 0.24, 0.76) ? c : round(0.5, 0.3, 0.2, 0.15) ? b : a;
  if (k === 5) return y < 0.46 + 0.07 * Math.sin(x * 7 + id) ? b : bars(0.62, 0.82, 1) ? c : a;
  return fr(x * 4 + y * 2) < 0.4 && y < 0.5 ? b : bars(0.6, 0.86, 2) ? c : a;
}
const MINE = {
  // Outside: concrete blocks, boards that go across, roof tiles, a hedge, and a steel shutter.
  block: { m: 1.6, size: 256, skin: [0.012, 0, 1], f(u, v) { const r = Math.floor(v * 8); const f = fr(v * 8); const x = u * 4 + (r % 2) * 0.5; const g = fr(x); const a = 0.4 + (cell(Math.floor(x) % 4, r, 7) - 0.5) * 0.1 + (nz(u, v, 6) - 0.5) * 0.34 - 0.16 * st(0.5, 0.66, nz(u, v, 3, 1)); return f < 0.07 || g < 0.035 ? a * 0.42 : f > 0.93 ? a * 1.15 : a; } },
  siding: { m: 1.8, size: 256, skin: [0.007, 0.12, 0.5], f(u, v) { const f = fr(v * 10); return f < 0.1 ? 0.13 : fr(u) < 0.008 ? 0.16 : 0.34 + 0.12 * f + (nz(u, v, 5) - 0.5) * 0.1; } },
  tiles: { m: 1.06, size: 256, skin: [0.022, 0.25, 0.42], f(u, v) { const x = fr(u * 4); const y = fr(v * 4); const a = 0.1 + 0.2 * (0.5 + 0.5 * Math.cos(x * TAU)) ** 1.4; return y < 0.12 ? 0.03 : y < 0.24 ? a * 1.7 : a * (0.85 + (nz(u, v, 4) - 0.5) * 0.4); } },
  hedge: { m: 1.1, size: 256, skin: [0.02, 0.2, 0.45], f(u, v) { const [x, y] = [u * 22, v * 22]; const [i, j] = [Math.floor(x), Math.floor(y)]; let best = 0.03; let top = -1; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const [p, q] = [((i + a) % 22 + 22) % 22, ((j + b) % 22 + 22) % 22]; const c = cell(p, q, 31); if (c < 0.12 || c < top) continue; const t = cell(p, q, 32) * 3.14; const [dx, dy] = [x - i - a - cell(p, q, 33), y - j - b - cell(p, q, 34)]; const [k, l] = [(dx * Math.cos(t) + dy * Math.sin(t)) / 0.78, (dy * Math.cos(t) - dx * Math.sin(t)) / 0.4]; const d = k * k + l * l; if (d < 1) { top = c; best = (0.08 + 0.42 * cell(p, q, 35)) * (1 - 0.55 * d); } } return best; } },
  slats: { m: 0.64, size: 128, skin: [0.012, 0.3, 0.42], f(u, v) { const y = fr(v * 8); return y < 0.12 ? 0.1 : 0.26 + 0.24 * Math.sin(y * Math.PI); } },
  leaves: { alpha: true, size: 128, skin: [0.004, 0.2, 0.45] }, ...STUFF,
  // In the shop.
  lum: { size: 4, mode: 1, f: () => 1 },
  shoptile: { m: 0.9, size: 128, mode: 1, f(u, v) { const e = Math.min(fr(u * 2), fr(v * 2)); return e < 0.03 ? 0.34 : 0.5 + (cell(Math.floor(u * 2), Math.floor(v * 2), 5) - 0.5) * 0.05 + (nz(u, v, 2) - 0.5) * 0.06; } },
  shopceil: { m: 1.2, size: 128, mode: 1, f(u, v) { const e = Math.min(fr(u * 2), fr(v * 2)); return e < 0.02 ? 0.3 : cell(Math.floor(u * 128), Math.floor(v * 128), 9) > 0.93 ? 0.38 : 0.5; } },
  goods: { size: 512, mode: 1, once: true, f(u, v) { const [i, j] = [Math.floor(u * N8), Math.floor(v * N8)]; return printed(j * N8 + i, fr(u * N8), fr(v * N8)); } },
  // Cigarettes: a wall of them, eight rows to a meter, and each kind takes up two or three.
  smokes: { m: 1, size: 256, mode: 1, f(u, v) { const r = Math.floor(v * 8); const y = fr(v * 8); const c = Math.floor(u * 16); const x = fr(u * 16); const id = Math.floor(c / (2 + (r % 2))) + r * 11; const a = TONES[1 + Math.floor(cell(id, 1, 77) * 5)]; return y < 0.16 ? (y < 0.1 ? 0.8 : 0.2) : x < 0.08 || y > 0.94 ? 0.05 : y > 0.58 ? a : y > 0.5 ? 0.1 : a > 0.4 ? 0.75 : 0.3; } },
};
// Leaves on a card, with gaps that you can see through.
function foliage(N) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); const r = seeded(4021);
  for (let i = 0; i < 230; i++) { const t = r() * TAU; const d = Math.sqrt(r()) * 0.44 * (0.86 + 0.14 * Math.sin(t * 5)); const s = Math.round(24 + 150 * r() ** 1.5 * (0.45 + 0.55 * i / 230)); g.fillStyle = `rgb(${s},${s},${s})`; g.beginPath(); g.ellipse((0.5 + Math.cos(t) * d) * N, (0.5 + Math.sin(t) * d) * N, N * (0.034 + 0.022 * r()), N * (0.015 + 0.01 * r()), r() * Math.PI, 0, TAU); g.fill(); }
  return { canvas: c };
}
let known = null; const scales = () => { known ||= { ...mesh().scale, ...Object.fromEntries(Object.entries(MINE).map(([k, q]) => [k, q.m || 1])) }; return known; };
function stock() {
  if (fog) return; fog = textures('fog').data;
  ready('car');
  for (const [name, R] of Object.entries(MINE)) { const t = textures(name); if (R.alpha) { Object.assign(t, foliage(R.size), { once: true, skin: R.skin }); continue; } const N = R.size; const data = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) data[y * N + x] = clamp(Math.round(R.f(x / N, y / N, nz) * 255), 0, 255); Object.assign(t, { size: N, data, mode: R.mode || 0, gain: 1, bump: 0, once: !!R.once, skin: R.skin }); }
}
const make = () => new Mesh(scales());
// Each thing's only made once for a scene, however many of the same street there are. key → whatever f made
// 'stock' is what town.js asks for before there's any street, and what they're made of gets worked out then, and not while she's walking.
const made = new WeakMap(); function keep(G, key, f) { stock(); if (key === 'stock') for (const n of WARM) textures(n); let c = made.get(G); if (!c) made.set(G, c = new Map()); if (!c.has(key)) c.set(key, f()); return c.get(key); }
const copy = (it, o = {}) => ({ ...it, ...o });
const poseOf = (p) => mat4.at(p.x, 0, p.z, p.ry);
const block = (x0, x1, z0, z1) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.abs(x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, ry: 0 });
const put = (w, T) => { const q = join(T, { x: w.x, z: w.z, ry: 0 }); return { ...w, x: q.x, z: q.z, ry: (w.ry || 0) + T.ry }; };

// Somewhere to build from: a is along it, y is up, and c is out of it toward whoever's looking.
function on(m, x, y, z, ry = 0) {
  const P = spot(x, y, z, ry); const F = {
    m, P, ry, x, y, z, box: (mat, a, h, c, w, hh, d, o = {}) => m.box(mat, ...P(a, h, c), w, hh, d, { ...o, ry: ry + (o.ry || 0) }), pad: (mat, a, h, c, w, hh, d, o = {}) => m.pad(mat, ...P(a, h, c), w, hh, d, { ...o, ry: ry + (o.ry || 0) }), tube: (mat, a, h, c, r, hh, o = {}) => m.tube(mat, ...P(a, h, c), r, hh, { ...o, ry: ry + (o.ry || 0) }),
    quad: (mat, a, b, c, d, o) => m.quad(mat, P(...a), P(...b), P(...c), P(...d), o), tri: (mat, a, b, c, sh = 1) => m.tri(mat, P(...a), P(...b), P(...c), [0, 0], [1, 0], [1, 1], sh), cord: (mat, pts, r, o) => cord(m, mat, pts.map((p) => P(...p)), r, o), limb: (mat, a, b, r0, r1 = r0, o = {}) => limb(m, mat, P(...a), P(...b), r0, r1, o), loft: (mat, rings, o) => m.loft(mat, rings.map((r) => r.map((p) => P(...p))), o),
    // A flat shape with the texture lying straight on it, from its first edge up.
    face(mat, pts, sh = 1) { const q = pts.map((p) => P(...p)); const k = m.scale[mat] || 1; const sub = (p, r) => p.map((v, i) => v - r[i]); const e = sub(q[1], q[0]); const l = Math.hypot(...e); const u = e.map((v) => v / l); const f = sub(q[q.length - 1], q[0]); const t = f[0] * u[0] + f[1] * u[1] + f[2] * u[2]; const g = f.map((v, i) => v - u[i] * t); const gl = Math.hypot(...g) || 1; const uv = q.map((p) => { const d = sub(p, q[0]); return [(d[0] * u[0] + d[1] * u[1] + d[2] * u[2]) / k, (d[0] * g[0] + d[1] * g[1] + d[2] * g[2]) / gl / k]; }); const s = (i) => (Array.isArray(sh) ? sh[i] : sh); for (let i = 1; i + 1 < q.length; i++) m.tri(mat, q[0], q[i], q[i + 1], uv[0], uv[i], uv[i + 1], [s(0), s(i), s(i + 1)]); },
    sub: (a, h, c, r = 0) => on(m, ...P(a, h, c), ry + r), to: (n) => on(n, x, y, z, ry),
  }; return F;
}
// A cable between two places, hanging down a little in the middle.
const sag = (a, b, drop, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - drop * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; });
const wire = (m, a, b, drop = 0.3, r = 0.013, sh = 1.4) => cord(m, 'gray', sag(a, b, drop), r, { sh, n: 3 });

// ───────────────────────── what grows ─────────────────────────
function bush(F, a, y, c, w, h, r, { n = 5, sh = 1 } = {}) { for (let i = 0; i < n; i++) { const t = i / n * Math.PI + r() * 0.4; const [dx, dz] = [Math.cos(t) * w / 2, Math.sin(t) * w / 2]; const o = [(r() - 0.5) * w * 0.3, (r() - 0.3) * h * 0.2, (r() - 0.5) * w * 0.3]; F.quad('leaves', [a - dx + o[0], y + o[1], c - dz + o[2]], [a + dx + o[0], y + o[1], c + dz + o[2]], [a + dx + o[0], y + h + o[1], c + dz + o[2]], [a - dx + o[0], y + h + o[1], c - dz + o[2]], { uv: r() < 0.5 ? [0, 0, 1, 1] : [1, 0, 0, 1], sh: sh * (0.75 + r() * 0.4) }); } }
function leafy(F, a, c, h, r, { k = 1 } = {}) { F.limb('wood', [a, 0, c], [a + 0.1, h * 0.62, c], 0.075 * k, 0.045 * k, { n: 7, sh: 0.8 }); for (let i = 0; i < 5; i++) { const t = r() * TAU; const [x, z] = [a + Math.cos(t) * 0.55 * k, c + Math.sin(t) * 0.55 * k]; const y = h * (0.5 + r() * 0.38); F.limb('wood', [a + 0.06, h * (0.35 + r() * 0.2), c], [x, y, z], 0.035 * k, 0.015, { n: 5, sh: 0.7 }); bush(F, x, y - 0.4 * k, z, 1.5 * k, 1.15 * k, r, { n: 4, sh: 0.9 }); } }
function pot(F, a, c, k, r, { tall = 0.5 } = {}) { const id = Math.floor(r() * 64); for (let i = 1; i < 24; i++) r(); potted(F, a, c, k, tall, id); }

// ───────────────────────── a house ─────────────────────────
// Its front's at c = 0 and it goes back from there. wins gets where its windows are, so that somebody can still be up in one of them.
function pane(F, a, y, w, h, r, { mat = 'gray', shut = false, split = 2, box = false, wins = null } = {}) {
  const far = F.y + y > 2.2; piece(F, `curb window ${w} ${h} ${mat} ${shut ? 'shut' : split} ${far}`, frame(w, h, mat, split, shut, far), { a, b: y }); if (box) piece(F, `curb pocket ${h}`, pocket(h), { a: a + w / 2 + 0.36, b: y });
  if (!shut) { const cl = 0.25 + r() * 0.35; for (const e of [-1, 1]) if (r() < 0.8) { const [k0, k1] = [cl * (0.6 + r()), cl * (0.6 + r())]; curtain(F, a, y, w, h, e, k0, k1, 0.2 + r() * 0.12); } }
  if (!shut && wins) wins.push([F.P(a, y, 0.032), F.ry, w, h]);
}
// The part of an air conditioner that's outside, and the pipe that goes up from it.
function cooler(F, a, y, c, r, { up = 1.6 } = {}) { { const far = F.y + y > 1.5; piece(F, `curb fan ${far}`, fanbox(far), { a, b: y, c }); } piece(F, `curb pipes ${up}`, pipes(up), { a, b: y, c }); }
function roofOn(F, w, d, y, rise, { o = 0.5, mat = 'tiles', kind = 'hip' } = {}) {
  const [L, R, S, N] = [-w / 2 - o, w / 2 + o, o, -d - o]; const q = Math.min(w, d) / 2 + o; const top = y + rise; const t = 0.12; const f = (pts, sh = 1) => F.face(mat, pts, sh);
  if (kind === 'flat') { F.box('plaster', 0, y + 0.18, -d / 2, w + 0.12, 0.36, d + 0.12, { sh: 0.85 }); F.box('gray', 0, y + 0.38, -d / 2, w + 0.2, 0.05, d + 0.2, { sh: 0.9 }); return top; }
  if (kind === 'gable') { const m = (S + N) / 2; f([[L, y, S], [R, y, S], [R, top, m], [L, top, m]]); f([[R, y, N], [L, y, N], [L, top, m], [R, top, m]]); for (const e of [-1, 1]) { F.tri('plaster', [e * w / 2, y, 0], [e * w / 2, y, -d], [e * w / 2, y + rise * (d / (d + 2 * o)), -d / 2], 0.8); F.quad('wood', [e * (w / 2 + o), y - t, S], [e * (w / 2 + o), top - t, m], [e * (w / 2 + o), top + 0.02, m], [e * (w / 2 + o), y + 0.02, S], { sh: 1.2 }); F.quad('wood', [e * (w / 2 + o), y - t, N], [e * (w / 2 + o), top - t, m], [e * (w / 2 + o), top + 0.02, m], [e * (w / 2 + o), y + 0.02, N], { sh: 1.2 }); } F.box(mat, 0, top + 0.05, m, w + 2 * o, 0.16, 0.26, { sh: 1.1 }); }
  // The gable's facing the street.
  else if (kind === 'front') { f([[L, y, S], [L, y, N], [0, top, N], [0, top, S]].reverse()); f([[R, y, N], [R, y, S], [0, top, S], [0, top, N]].reverse()); F.tri('plaster', [-w / 2, y, 0.001], [w / 2, y, 0.001], [0, y + rise * (w / (w + 2 * o)), 0.001], 0.9); for (const e of [-1, 1]) F.quad('wood', [e * (w / 2 + o), y - t, S], [0, top - t, S], [0, top + 0.03, S], [e * (w / 2 + o), y + 0.03, S], { sh: 1.4 }); F.box(mat, 0, top + 0.05, (S + N) / 2, 0.26, 0.16, d + 2 * o, { sh: 1.1 }); }
  else { const long = w >= d; const [a0, a1, c0, c1] = long ? [L + q, R - q, (S + N) / 2, (S + N) / 2] : [0, 0, S - q, N + q]; f(long ? [[L, y, S], [R, y, S], [a1, top, c0], [a0, top, c0]] : [[L, y, S], [R, y, S], [0, top, c0]]); f(long ? [[R, y, N], [L, y, N], [a0, top, c1], [a1, top, c1]] : [[R, y, N], [L, y, N], [0, top, c1]]); f(long ? [[R, y, S], [R, y, N], [a1, top, c0]] : [[R, y, S], [R, y, N], [0, top, c1], [0, top, c0]]); f(long ? [[L, y, N], [L, y, S], [a0, top, c0]] : [[L, y, N], [L, y, S], [0, top, c0], [0, top, c1]]); if (long && a1 > a0) F.box(mat, (a0 + a1) / 2, top + 0.03, c0, a1 - a0 + 0.3, 0.16, 0.24, { sh: 1.1 }); }
  F.quad('wood', [L, y - t + 0.01, S], [R, y - t + 0.01, S], [R, y - t + 0.01, N], [L, y - t + 0.01, N], { sh: 0.8 }); if (kind !== 'front') { for (const c of [S, N]) F.box('wood', 0, y - t / 2, c, R - L, t, 0.03, { sh: 1.1 }); F.tube('gray', 0, y - 0.04, S + 0.06, 0.055, R - L, { axis: 'x', seg: 7, sh: 0.9 }); } if (kind === 'hip') for (const a of [L, R]) F.box('wood', a, y - t / 2, (S + N) / 2, 0.03, t, S - N, { sh: 1.1 }); return top;
}
// kind: 'old' wood and tiles · 'new' a plastered one with a balcony · 'flats' three floors with a flat roof
function house(F, w, d, r, { kind = 'new', wins = null, sides = true, open = 0 } = {}) {
  const skin = kind === 'old' ? 'plaster' : r() < 0.5 ? 'siding' : 'plaster'; const tint = kind === 'old' ? 0.75 : 0.75 + r() * 0.3; const H = kind === 'flats' ? 8.1 : 5.35 + r() * 0.3; const up = kind === 'flats' ? 2.7 : 2.8;
  F.box(skin, 0, H / 2, -d / 2, w, H, d, { sh: tint, faces: 'nsew' }); F.box('gray', 0, 0.17, -d / 2, w + 0.03, 0.34, d + 0.03, { sh: 0.6 }); const top = roofOn(F, w, d, H, kind === 'flats' ? 0 : 1.25 + r() * 0.5, { kind: kind === 'flats' ? 'flat' : r() < 0.5 ? 'hip' : r() < 0.6 ? 'gable' : 'front', mat: kind === 'new' && r() < 0.4 ? 'slats' : 'tiles' });
  const half = w / 2; if (kind === 'old') {
    // Boards up to the first floor, a strip of roof over it, and boxes that the shutters go into.
    F.box('shed', 0, 1.35, 0.012, w, 2.4, 0.03, { sh: 0.75, faces: 'sew' }); F.face('tiles', [[-half - 0.25, 2.72, 0.85], [half + 0.25, 2.72, 0.85], [half + 0.25, 3.16, 0], [-half - 0.25, 3.16, 0]]); F.quad('wood', [-half - 0.25, 2.66, 0.85], [half + 0.25, 2.66, 0.85], [half + 0.25, 2.66, 0], [-half - 0.25, 2.66, 0], { sh: 0.6 }); F.box('wood', 0, 2.69, 0.85, w + 0.5, 0.07, 0.03, { sh: 1.2 }); F.tube('gray', 0, 2.68, 0.92, 0.045, w + 0.5, { axis: 'x', seg: 6, sh: 0.8 });
    const n = Math.max(1, Math.round((w - 1) / 2.6)); for (let i = 0; i < n; i++) { const a = -half + (i + 0.5) * w / n - 0.2; pane(F, a, 3.55, 1.6, 1.15, r, { mat: 'wood', split: 4, box: true, wins }); if (i !== (n >> 1)) { pane(F, a, 0.85, 1.6, 1.2, r, { mat: 'wood', split: 4, shut: r() < 0.4 }); piece(F, 'curb bars', bars(1.44, 1.2), { a, b: 1.45 }); } } const a = -half + ((n >> 1) + 0.5) * w / n - 0.1; door(F, a, r, true, open);
  } else {
    const n = Math.max(1, Math.round(w / 2.9)); const at = Math.floor(r() * n); const porch = (at + 1) % Math.max(2, n); for (let f = 0; f * up < H - 1; f++) for (let i = 0; i < n; i++) { const a = -half + (i + 0.5) * w / n; const big = f && (kind === 'flats' || i === at); if (!f && i === porch) { door(F, a, r, false, open); continue; } pane(F, a, f * up + (big ? 0.15 : 0.95), big ? 1.7 : 1.45, big ? 1.95 : 1.05, r, { shut: r() < (f ? 0.12 : 0.35), wins: f ? wins : null });
      if (big) balcony(F, a, f * up, Math.min(w / n - 0.12, 2.9), r, kind === 'flats' || r() < 0.5); else if (r() < 0.45 && w > 4) cooler(F, a + 0.4, f ? f * up + 0.02 : 0, f ? 0.02 : 0.05, r, { up: f ? 0.8 : 2.2 }); }
  }
  // A pipe from the gutter down to the ground, the meter, and an aerial.
  { const q = Math.round(H * 10) / 10; piece(F, `curb drain ${q}`, drain(q), { a: half - 0.12 }); } piece(F, 'curb meter', meter, { a: -half + 0.35, b: 1.7 });
  if (r() < 0.75) { const [a, c] = [(r() - 0.5) * w * 0.5, -d * 0.45]; piece(F, 'curb aerial', aerial, { a, b: top, c }); }
  if (sides) for (const e of [-1, 1]) { const S = F.sub(e * half, 0, -d / 2, e * Math.PI / 2); pane(S, 0.7, 3.7, 1.1, 0.95, r, { wins: null }); if (r() < 0.6) pane(S, -1.2, 1.3, 0.6, 0.6, r, { split: 1 }); if (r() < 0.6) cooler(S, 0.9, 0, 0.05, r, { up: 3.4 }); }
}
function door(F, a, r, old = false, open = 0) {
  if (open) { doorOpen(F, a, r, old, open); return; } piece(F, 'curb step', step, { a }); if (old) { F.quad('dark', [a - 0.85, 0.16, 0.035], [a + 0.85, 0.16, 0.035], [a + 0.85, 2.15, 0.035], [a - 0.85, 2.15, 0.035], { sh: 1.4 }); piece(F, 'curb old jamb', oldJamb, { a }); piece(F, 'curb slider -1', slider(-1), { a: a - 0.855 }); piece(F, 'curb slider 1', slider(1), { a: a - 0.005 }); return; }
  piece(F, 'curb jamb', jamb, { a }); piece(F, 'curb door', leafOf, { a: a - 0.46, c: 0.03 });
}
// The same one, standing open. It's black in there.
function doorOpen(F, a, r, old, k) {
  const w = old ? 0.85 : 0.46; const top = old ? 2.15 : 2.2; piece(F, 'curb step', step, { a }); F.quad('black', [a - w, 0.16, 0.036], [a + w, 0.16, 0.036], [a + w, top, 0.036], [a - w, top, 0.036]);
  if (old) { piece(F, 'curb slider 1', slider(1), { a: a + 0.845 - 0.84 * k }); piece(F, 'curb old jamb', oldJamb, { a }); } else { piece(F, 'curb jamb', jamb, { a }); piece(F, 'curb door', leafOf, { a: a - 0.46, c: 0.05, ry: -1.45 * k }); }
  const n = 2 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const x = a - 0.55 + i * 0.3 + (r() - 0.5) * 0.05; const kind = Math.floor(dice(x * 40, i, n) * 3); placed(F, `door shoes ${kind}`, doorShoes(kind), { a: x, b: 0.16, c: 0.5 + r() * 0.05, ry: (r() - 0.5) * 0.12, sh: 0.9 + r() * 0.8 }); }
}
function balcony(F, a, y, w, r, bars) {
  F.box('gray', a, y - 0.02, 0.5, w, 0.16, 1.0, { sh: 0.85, faces: 'nsewtb' }); const h = 1.05; const rail = (x0, c0, x1, c1) => { const l = Math.hypot(x1 - x0, c1 - c0); const ry = c0 === c1 ? 0 : Math.PI / 2; const [mx, mc] = [(x0 + x1) / 2, (c0 + c1) / 2]; F.box('gray', mx, y + h + 0.05, mc, l, 0.05, 0.06, { ry, sh: 1.3 }); if (!bars) { F.box('plaster', mx, y + h / 2 + 0.03, mc, l, h - 0.1, 0.05, { ry, sh: 0.95 }); return; } F.box('gray', mx, y + 0.14, mc, l, 0.04, 0.05, { ry, sh: 1.2 }); const n = Math.round(l / 0.13); for (let i = 0; i <= n; i++) F.box('gray', x0 + (x1 - x0) * i / n, y + h / 2 + 0.08, c0 + (c1 - c0) * i / n, 0.022, h - 0.1, 0.022, { sh: 1.2, faces: 'nsew' }); };
  rail(a - w / 2, 0.97, a + w / 2, 0.97); rail(a - w / 2, 0.03, a - w / 2, 0.97); rail(a + w / 2, 0.03, a + w / 2, 0.97); for (const c of [0.45, 0.72]) F.tube('gray', a, y + 1.75, c, 0.014, w - 0.2, { axis: 'x', seg: 5, sh: 1.8 }); for (const e of [-1, 1]) piece(F, 'curb laundry arm', laundryArm, { a: a + e * (w / 2 - 0.3), b: y + 1.75 }); piece(F, 'curb spout', spout, { a: a + w / 2 - 0.25, b: y - 0.06, c: 1.0 }); if (r() < 0.7) cooler(F, a + w / 2 - 0.55, y + 0.06, 0.04, r, { up: 1.2 });
}

// ───────────────────────── a wall along the street ─────────────────────────
// From -l/2 to l/2, with its front at c = 0. kind: 'block' | 'plaster' | 'hedge' | 'rails'
function run(F, l, kind, r) {
  if (l < 0.05) return; const h = l / 2;
  if (kind === 'block') blocks(F, l); else if (kind === 'plaster') plastered(F, l);
  else if (kind === 'hedge') {
    F.box('block', 0, 0.25, -0.07, l, 0.5, 0.14, { foot: 0.7 }); F.box('gray', 0, 0.52, -0.07, l, 0.05, 0.18, { sh: 0.9 }); const n = Math.max(2, Math.round(l / 0.28)); const k = 6; const D = 0.62; const at = (i, j) => { const a = -h + l * i / n; const edge = i === 0 || i === n ? 0 : 1; const [y, c] = j < 4 ? [0.5 + j / 4 * 1.12, -0.06] : [1.62 + (j === 5 ? 0.02 : 0), -0.06 - (j - 4) * D]; return [a, y + (j ? edge * 0.07 * (cell(i, j, F.x * 7 | 0) - 0.5) : 0), c + (j ? 0.05 + 0.09 * cell(j, i, 5) * edge : 0) - (j === 4 ? 0.07 : 0)]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < k - 1; j++) F.quad('hedge', at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), { sh: 0.75 + j * 0.09, off: cell(i, j, 3) }); for (const e of [-1, 1]) F.quad('hedge', [e * (h - 0.03), 0.5, 0], [e * (h - 0.03), 0.5, -D], [e * (h - 0.03), 1.62, -D], [e * (h - 0.03), 1.62, 0], { sh: 0.8 }); for (let i = 0; i < l / 0.34; i++) bush(F, -h + 0.15 + r() * (l - 0.3), 1.45, -0.32, 0.6, 0.38, r, { n: 2, sh: 1.05 });
    twigs(F, l);
  } else { railing(F, l); for (let i = 0; i < l / 0.6; i++) bush(F, -h + 0.3 + r() * (l - 0.6), 0.55, -0.55, 1.0, 0.95, r, { n: 3, sh: 0.8 }); }
}
const pillar = (F, a, c, w, h, mat = 'block') => piece(F, `curb post ${w} ${h} ${mat}`, post(w, h, mat), { a, c });

// ───────────────────────── a utility pole ─────────────────────────
// Its lamp points along c. pots: it's got a transformer on it.
const LAMP = { y: 4.9, c: 1.25 };
const pole = (F, r, { lamp = true, can = true } = {}) => piece(F, `curb pole ${lamp} ${can}`, utility(lamp, can));
const bulbOf = (F) => F.box('glow', 0, 4.955, LAMP.c, 0.13, 0.05, 0.5, { faces: 'nsewb' });

// ───────────────────────── what's along it ─────────────────────────
// What's in a bottle, a can or a cup, seen from the front. rows: [how high, how wide, how light]
const SIDES = [[-1, 0.5], [-0.84, 0.82], [-0.45, 1.03], [0.05, 1.1], [0.52, 0.94], [0.88, 0.66], [1, 0.42]];
function turned(F, a, y, c, r, rows, sh = 1, ROUND = SIDES) { const z = ROUND.map(([x]) => Math.sqrt(1 - x * x)); for (let j = 0; j < rows.length - 1; j++) { const [y0, r0, s0] = rows[j]; const [y1, r1] = rows[j + 1]; for (let i = 0; i < ROUND.length - 1; i++) { const [[x0, k0], [x1, k1]] = [ROUND[i], ROUND[i + 1]]; F.quad('lum', [a + x0 * r * r0, y + y0, c + z[i] * r * r0], [a + x1 * r * r0, y + y0, c + z[i + 1] * r * r0], [a + x1 * r * r1, y + y1, c + z[i + 1] * r * r1], [a + x0 * r * r1, y + y1, c + z[i] * r * r1], { sh: [s0 * k0 * sh, s0 * k1 * sh, s0 * k1 * sh, s0 * k0 * sh] }); } } }
const bottle = (F, a, y, c, id, h = 0.21, r = 0.033, sh = 1) => { const [t, u] = [tone(id), tone2(id)]; turned(F, a, y, c, r, [[0, 0.96, t], [h * 0.22, 1, u], [h * 0.52, 1, t], [h * 0.64, 0.98, t], [h * 0.73, 0.8, t], [h * 0.84, 0.4, t * 0.9], [h * 0.88, 0.4, 0.4], [h * 0.89, 0.46, 0.8], [h, 0.44, 0.8]], sh); };
const can = (F, a, y, c, id, h = 0.12, r = 0.032, sh = 1) => { const [t, u] = [tone(id), tone2(id)]; turned(F, a, y, c, r, [[0, 0.8, 0.45], [h * 0.05, 1, t], [h * 0.34, 1, u], [h * 0.66, 1, t], [h * 0.9, 1, 0.6], [h * 0.97, 0.84, 0.75], [h, 0.86, 0.75]], sh); };

// A drinks machine: three rows of what's in it, a button under each, somewhere to put the coins, and a flap at the bottom.
const VEND = { w: 1.04, d: 0.72, h: 1.83 };
function vending(F, f, r) {
  const { w, d, h } = VEND; piece(F, 'curb vend', vendBody(w, d, h)); piece(f, 'curb vend light', vendLight(d)); piece(F, 'curb bin', bin, { a: w / 2 + 0.3, c: d / 2 + 0.08 });
  for (let j = 0; j < 3; j++) { const y = 1.0 + j * 0.24; for (let i = 0; i < 10; i++) { const a = -0.405 + i * 0.09; const id = Math.floor(r() * 64); if (j && r() < 0.62) bottle(f, a, y + 0.012, d - 0.055, id, 0.19, 0.032); else can(f, a, y + 0.012, d - 0.055, id, 0.122, 0.031); button(f, a, y - 0.007, d - 0.006, r() >= 0.12); } }
}
// The round mirror that's on a pole at a corner, and what there is in it: the sky, the street, and the lamp.
function roundMirror(F, r = 0.4, inShop = false) {
  const n = 22; const rows = [0, 0.28, 0.52, 0.74, 0.9, 1]; const seen = (x, y) => { if (inShop) return y > 0.2 ? 0.62 - 0.2 * (y - 0.2) + (Math.abs(((x * (1.6 - y) + 9) % 0.42) - 0.21) < 0.05 ? 0.3 : 0) : y > -0.45 && Math.abs(((x * 2.4 / (1.4 + y) + 9) % 1) - 0.5) < 0.27 ? 0.14 + 0.1 * Math.sin(y * 40) : 0.5; const d = Math.hypot(x, y); const v = y > 0.12 ? 0.045 + 0.05 * (1 - y) : y > -0.05 ? 0.02 : 0.1 + 0.16 * Math.max(0, 1 - Math.abs(x) * 1.7) - 0.05 * d; return Math.hypot(x - 0.22, y - 0.36) < 0.16 ? 0.95 : v; }; const P = (j, i) => { const t = i / n * TAU; const q = rows[j]; return [r * q * Math.cos(t), r * q * Math.sin(t), 0.07 + 0.075 * (1 - q * q)]; };
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const p = [P(j, i), P(j + 1, i), P(j + 1, i + 1), P(j, i + 1)]; F.quad('lum', ...p, { sh: p.map(([x, y]) => seen(x / r, y / r)) }); } const rim = (k, c) => ring(n, (t) => [k * Math.cos(t), k * Math.sin(t), c]); F.loft('gray', [rim(r * 0.3, -0.03), rim(r * 0.9, -0.01), rim(r + 0.03, 0.04), rim(r + 0.035, 0.085), rim(r + 0.005, 0.1), rim(r - 0.004, 0.08)], { sh: 1.5, ends: '0' });
  // The hood over the top of it.
  F.loft('gray', [0.06, 0.24].map((c) => Array.from({ length: 13 }, (_, i) => { const t = Math.PI * (0.12 + 0.76 * i / 12); return [(r + 0.05) * Math.cos(t), (r + 0.05) * Math.sin(t) + 0.005, c]; }).concat(Array.from({ length: 13 }, (_, i) => { const t = Math.PI * (0.88 - 0.76 * i / 12); return [(r + 0.035) * Math.cos(t), (r + 0.035) * Math.sin(t), c]; }))), { sh: 1.5 }); piece(F, `curb clamp ${inShop}`, mirrorClamp);
}
const mirrorPole = (F) => piece(F, 'curb mirror pole', mirrorFoot);

// A bicycle with a basket, going along a. It's leaning on its stand. All of it's light, because the ink that goes around something thin is
// dark on a light thing and light on a dark one (gl.js), and it's got to show up against the wall.
export const bicycle = (F) => piece(F, 'curb bicycle', bike);
// Something with a flat outline, c0 to c1 thick.
function slab(F, mat, pts, c0, c1, sh = 1) { const n = pts.length; for (let i = 0; i < n; i++) { const [p, q] = [pts[i], pts[(i + 1) % n]]; F.quad(mat, [p[0], p[1], c0], [q[0], q[1], c0], [q[0], q[1], c1], [p[0], p[1], c1], { sh }); } F.face(mat, pts.map(([a, y]) => [a, y, c1]), sh); F.face(mat, pts.map(([a, y]) => [a, y, c0]).reverse(), sh); }
// A small truck with a flat back, the kind that half of the farms in Japan have got. Its front's at +a.
const truck = (F) => lorry(F);
// A car with a sheet over it (cloth.js). You can only see the bottoms of its wheels.
function covered(F) { sheeted(F.m, F.P); F.box('dark', 0, 0.36, 0, 3.1, 0.26, 1.1, { sh: 1.5, faces: 'nsewb' }); under(F); }

// Bags that are waiting for the morning, with a net over them so that the crows can't get in.
const trash = (F, r) => heap(F, r);

// A shrine no bigger than a cupboard, in a gap in the wall, with its gate in front.
function shrine(F, r) { piece(F, 'curb shrine', hokora); for (const e of [-0.4, 0.4]) bush(F, e, 0.57, -0.44, 0.2, 0.27, r, { n: 3, sh: 1.2 }); }
// A garage with its shutter up. The car in it's got a sheet over it, and there's a bulb on.
const GAR = { w: 3.1, h: 2.25, d: 5.2 };
function garage(F, open, shut, r) {
  const { w, h, d } = GAR; F.quad('asphalt', [-w / 2, 0.012, 0], [w / 2, 0.012, 0], [w / 2, 0.012, -d], [-w / 2, 0.012, -d], { sh: 1.6 }); for (const e of [-1, 1]) { { const x = e * (w / 2 - 0.012); F.quad('block', [x, 0, 0], [x, 0, -d], [x, h + 0.3, -d], [x, h + 0.3, 0], { sh: 0.95 }); } F.box('plaster', e * (w / 2 + 0.11), 1.45, -d / 2, 0.22, 2.9, d, { sh: 0.85, faces: 'nsew' }); } F.quad('block', [-w / 2, 0, -d], [w / 2, 0, -d], [w / 2, h + 0.3, -d], [-w / 2, h + 0.3, -d], { sh: 0.9 }); F.quad('plaster', [-w / 2, h + 0.3, -d], [w / 2, h + 0.3, -d], [w / 2, h + 0.3, 0], [-w / 2, h + 0.3, 0], { sh: 0.6 }); F.box('plaster', 0, (h + 2.95) / 2, -0.05, w + 0.44, 2.95 - h, 0.14, { sh: 0.9, faces: 'nsewb' }); F.box('gray', 0, 2.98, -d / 2, w + 0.6, 0.08, d + 0.2, { sh: 0.9 });
  open.pad('slats', 0, h + 0.1, -0.24, w, 0.32, 0.3, { r: 0.12, sh: 0.8 }); slatted(open, 'enamel', w, h - 0.14, h + 0.1, -0.1); open.box('gray', 0, h - 0.15, -0.09, w, 0.05, 0.04, { sh: 1.2 }); slatted(shut, 'enamel', w, 0.05, h + 0.1, -0.1); shut.box('gray', 0, 0.035, -0.09, w, 0.07, 0.05, { sh: 1.2 }); shut.box('dark', 0, 0.45, -0.075, 0.16, 0.05, 0.02, { sh: 4 }); for (const e of [-1, 1]) F.box('gray', e * (w / 2 - 0.02), h / 2, -0.09, 0.05, h, 0.08, { sh: 1.3 });
  // With the shutter down there's nobody who could see any of this, so then it isn't there (open goes nowhere).
  covered(open.sub(-0.25, 0, -2.5, Math.PI / 2)); for (const y of [1.25, 1.75]) { piece(open, 'curb shelf', shelf(2.4), { a: 0.2, b: y, c: -d + 0.185 }); for (let i = 0; i < 6; i++) { const [k, q] = [0.16 + r() * 0.16, 0.12 + r() * 0.2]; stored(open, r() < 0.5, -0.75 + i * 0.38, y + 0.015, -d + 0.22, k, q, i + (y > 1.5 ? 3 : 0)); } }
  for (let i = 0; i < 4; i++) tire(open, 1.2 + 0.012 * Math.sin(i * 2.3), 0.1 + i * 0.178, -d + 0.45 + 0.01 * Math.cos(i * 3.1)); piece(open, 'curb broom', broom, { a: 1.4, c: -1.2 }); piece(open, 'curb socket', socket, { a: 0.6, b: h + 0.245, c: -1.4 });
}
// The front of somebody's garden: two posts, a gate, and the way up to the door.
function gateway(F, shut, wide, lit, r) {
  const w = 1.8; F.quad('sand', [-w / 2 - 0.1, 0.006, -0.3], [w / 2 + 0.1, 0.006, -0.3], [w / 2 + 0.1, 0.006, -3], [-w / 2 - 0.1, 0.006, -3], { sh: 0.45 }); gate(F, shut, wide, lit);
  for (const [a, k, t] of [[-w / 2 - 0.62, 0.15, 0.6], [-w / 2 - 0.98, 0.11, 0.42], [w / 2 + 0.64, 0.13, 0.75]]) pot(F, a, 0.17, k, r, { tall: t }); bush(F, -1.5, 0.3, -1.5, 1.5, 1.4, r, { n: 5 }); bush(F, 1.6, 0.2, -1.7, 1.4, 1.2, r, { n: 5 });
}
function edge(m, x, s, z0, z1, { lids = true, line = true } = {}) {
  const q = (mat, a, b, y, sh, za = z0, zb = z1) => m.quad(mat, [s * (x - a), y, za], [s * (x - b), y, za], [s * (x - b), y, zb], [s * (x - a), y, zb], { sh });
  if (lids) { q('dark', 0.02, 0.42, 0.005, 1.4); let i = 0; for (let z = z0; z > z1 + 0.02; z -= 0.6, i++) { const zb = Math.max(z1, z - 0.588); const d = (n) => cell(i, Math.round(x * 7 + s * 3 + z0), n); if (zb > z1 && d(3) < 0.13) { q('gray', 0.03, 0.41, 0.0065, 0.62, z - 0.004, zb); for (let j = 0; j < 14; j++) q('black', 0.065, 0.375, 0.0085, 1, z - 0.045 - j * 0.037, z - 0.067 - j * 0.037); q('gray', 0.21, 0.23, 0.0095, 0.8, z - 0.03, zb + 0.03); continue; } const o = 0.006 * (d(4) - 0.5); q('plaster', 0.026 + o, 0.414 + o, 0.0065, 0.68 + 0.26 * d(5), z - 0.004, zb); if (zb > z1) for (const e of [0.12, 0.3]) q('dark', e, e + 0.03, 0.0085, 1, z - 0.22, z - 0.38); if (d(6) < 0.2 && zb > z1) q('dark', 0.02 + 0.2 * d(7), 0.1 + 0.3 * d(7), 0.0085, 1.2, z - 0.02, z - 0.06); } }
  if (line) for (let z = z0, i = 0; z > z1; z -= 1.3, i++) q('plaster', 0.62, 0.74, 0.007, 1.45 + 0.35 * cell(i, 4, 8), z, Math.max(z1, z - 1.28));
}
function lid(m, x, z, r = 0.31) { piece(on(m, x, 0, z), 'curb lid', manhole, { k: r / 0.31 }); }
const stopBar = (m, x0, x1, z) => { m.quad('plaster', [x0, 0.007, z], [x1, 0.007, z], [x1, 0.007, z - 0.32], [x0, 0.007, z - 0.32], { sh: 1.75 }); };
// ───────────────────────── the glass front ─────────────────────────
// It's 8.2 m of glass, with a door in it that slides open by itself, and it's got a out along it and c out toward the street. The shopfront's got it,
// or the shop has when it's part of the hallway. tend(E, dt, a, c, let): a and c are where she is, and let is if it'll open for her.
const FRONT = { w: 8.2, h: 2.7, door: 1.3, half: 0.8 };
function glass(G, S, T, { still: dead = false } = {}) {
  const { w, h, door, half } = FRONT; const B = keep(G, 'glass front', () => {
    const m = make(); const F = on(m, 0, 0, 0, 0); piece(F, null, shopfront(w, h, door, half));
    // A strip of film across the glass, and three pictures stuck on the inside of it.
    for (const [a0, a1] of [[-4.0, -2.49], [-2.41, -0.84], [-0.76, 0.42], [2.18, 4.04]]) { for (let a = a0 + 0.06; a < a1 - 0.03; a += 0.115) F.box('lum', a, 1.62, 0.012, 0.055, 0.055, 0.002, { sh: 0.98, faces: 'ns' }); F.box('lum', (a0 + a1) / 2, 1.7, 0.012, a1 - a0, 0.012, 0.002, { sh: 0.98, faces: 'ns' }); } for (const [a, id] of [[2.62, 9], [3.62, 22]]) { const [i, j] = [id % N8, Math.floor(id / N8)]; F.quad('goods', [a - 0.3, 0.72, 0.014], [a + 0.3, 0.72, 0.014], [a + 0.3, 1.5, 0.014], [a - 0.3, 1.5, 0.014], { uv: [i / N8, j / N8, (i + 1) / N8, (j + 1) / N8], sh: 0.9 }); }
    const l = make(); { const L = on(l, 0, 0, 0, 0); piece(L, null, sliding(half)); for (let i = 0; i < 6; i++) L.box('lum', 0.13 + i * 0.11, 1.28, 0.004, 0.055, 0.055, 0.002, { sh: 0.98, faces: 'ns' }); } return { m: G.mesh(m), l: G.mesh(l) };
  });
  const at = mat4.at(T.x, 0, T.z, T.ry); S.items.push(copy(B.m, { m: at })); const two = [copy(B.l), copy(B.l)]; S.items.push(...two); const D = { k: 0, open: false, wait: 0, by: null }; const slide = () => { const k = ease(D.k) * (half - 0.05); two[0].m = mat4.mul(at, mat4.at(door - half - k, 0, 0.14)); two[1].m = mat4.mul(at, mat4.at(door + k, 0, 0.14)); if (D.also) D.also.forEach((q, i) => { q.m = mat4.mul(at, mat4.at(door + (i ? k : -half - k), 0, 0.14)); }); };
  const fixed = [block(-w / 2, door - half, -0.02, 0.12), block(door + half, w / 2, -0.02, 0.12)].map((q) => put(q, T)); const shut = put(block(door - half, door + half, 0.02, 0.16), T); S.walls.push(...fixed, shut);
  const solid = (E2, v) => { const i = S.walls.indexOf(shut); if (v === i >= 0) return; if (v) S.walls.push(shut); else S.walls.splice(i, 1); E2?.rewall?.(); };
  D.reset = () => { D.k = 0; D.open = false; D.wait = 0; D.once = false; slide(); solid(null, true); }; const far = (d) => (D.by === 'nobody' ? 0.8 * clamp(1 - d / 10, 0, 1) ** 1.5 : clamp(1.8 / (0.9 + d * 0.32), 0.07, 0.85)); // when it opens for nobody, she only hears that from close by
  D.set = (E2, v, d, pan, why = 'her') => { if (D.open === v) return; D.open = v; D.by = v ? why : D.by; snd.play('shopdoor', { v: far(d) * 0.8, pan, far: d > 14 ? 1400 : false }); if (v) snd.play('shopbell', { v: far(d) * 0.75, pan, far: d > 14 ? 1400 : false }); };
  D.tend = (E2, dt, a, c, let_ = true) => { const d = Math.hypot(a - door, c); const pan = panOf(D.bear?.(E2) ?? 0); const near = Math.abs(a - door) < 1.35 && Math.abs(c) < 1.75; if (near && let_) { D.set(E2, true, d, pan); D.wait = 1.1; } else if (D.open) { D.wait -= dt; if (D.wait <= 0 && !(Math.abs(a - door) < half + 0.25 && Math.abs(c) < 0.5)) D.set(E2, false, d, pan); } const was = D.k; D.k = clamp(D.k + (D.open ? dt : -dt) / 0.75, 0, 1); if (D.k !== was) slide(); solid(E2, D.k < 0.72); }; if (dead) D.tend = () => {};
  slide(); return D;
}

// ───────────────────────── in the shop ─────────────────────────
// There aren't any shadows in it. Each side of a thing's a little darker than the one before, so you can tell where its edges are.
function bx(F, a, y, c, w, h, d, s = 0.6, o = {}) { F.box('lum', a, y, c, w, h, d, { ...o, sh: Math.min(1, s * 1.12), faces: 't' }); F.box('lum', a, y, c, w, h, d, { ...o, sh: s, faces: 'ns' }); F.box('lum', a, y, c, w, h, d, { ...o, sh: s * 0.8, faces: 'ew' }); F.box('lum', a, y, c, w, h, d, { ...o, sh: s * 0.5, faces: 'b' }); }
const art = (id) => { const [i, j] = [id % N8, Math.floor(id / N8) % N8]; return [i / N8, j / N8, (i + 1) / N8, (j + 1) / N8]; };
// Things that are for sale. They've all got their fronts toward +c, and they're standing at y. a is the middle.
const SELL = wares(art, tone, tone2, turned);
// Fills a shelf. Whatever's on it is there three or four times in a row, because that's how a shop does it. two: [most of it, the rest], and the rest's
// what isn't there when the shelves are emptier. kinds: [what, w, h, how often]
function row(two, l, y, c, kinds, r, { sh = 1, step = 0.012, full = 1, tall = 9 } = {}) { let a = -l / 2 + 0.03; const all = kinds.flatMap((k) => Array(k[3] || 1).fill(k)); let guard = 0; while (a < l / 2 - 0.05 && guard++ < 90) { const [what, w0, h0] = all[Math.floor(r() * all.length)]; const id = Math.floor(r() * 64); const w = w0 * (0.92 + r() * 0.16); const h = Math.min(tall, h0 * (0.9 + r() * 0.2)); const n = 2 + Math.floor(r() * 3); for (let i = 0; i < n && a + w < l / 2 - 0.02; i++) { if (r() < full) SELL[what](two[i && r() < 0.62 ? 1 : 0], a + w / 2, y, c - r() * 0.012, id, w, h, sh); a += w + step; } a += r() * 0.02; } }
// A shelf unit with a front and a back. a goes along it, it's l long, and it's as tall as your chest.
function gondola(m, two, x, z, l, r, sets) {
  const [w, h] = [0.64, 1.36]; piece(on(m, x, 0, z, 0), `ware rack ${l}`, rack(w, h, l));
  for (const s of [-1, 1]) { const side2 = (q) => on(q, x, 0, z, s * Math.PI / 2); const K = side2(m); const goods = two.map(side2); for (let j = 0; j < 4; j++) { const y = [0.145, 0.47, 0.78, 1.08][j]; const c = [0.32, 0.29, 0.26, 0.23][j]; ledge(K, y - 0.002, c - 0.004, l - 0.04); for (let a = -l / 2 + 0.12; a < l / 2 - 0.08; a += 0.13 + r() * 0.12) price(K, a, y - 0.021, c, 0.055, r() < 0.25); K.quad('lum', [-l / 2 + 0.02, y, 0.03], [l / 2 - 0.02, y, 0.03], [l / 2 - 0.02, y + 0.28, 0.03], [-l / 2 + 0.02, y + 0.28, 0.03], { sh: 0.22 }); row(goods, l - 0.04, y, c - 0.02, sets[(j + (s > 0 ? 1 : 0)) % sets.length], r, { tall: [0.29, 0.28, 0.27, 0.24][j] }); } }
  // The end of it that's toward the door's got its own shelves.
  { const K = on(m, x, 0, z + l / 2, 0); const goods = two.map((q) => on(q, x, 0, z + l / 2, 0)); for (const [j, y] of [0.145, 0.52, 0.9].entries()) { ledge(K, y - 0.002, 0.216, w - 0.06, { back: 0, sh: 0.8, tall: 0.03 }); row(goods, w - 0.08, y, 0.2, sets[(j + 2) % sets.length], r, { tall: 0.32 }); } }
}
const FOOD = [[['cup', 0.1, 0.115, 3], ['cup', 0.13, 0.09, 1]], [['bag', 0.19, 0.24, 3], ['bag', 0.15, 0.2, 2]], [['box', 0.12, 0.17, 2], ['box', 0.085, 0.13, 3], ['box', 0.16, 0.07, 1]], [['box', 0.1, 0.2, 2], ['bag', 0.14, 0.19, 1], ['can', 0.075, 0.11, 2]], [['box', 0.14, 0.1, 2], ['bottle', 0.065, 0.2, 2], ['box', 0.07, 0.16, 2]], [['cup', 0.115, 0.12, 2], ['box', 0.13, 0.15, 1], ['bag', 0.17, 0.22, 1]]];
const milkCarton = (F, a, y, c, sh = 1, poor = false) => piece(F, `ware carton ${poor}`, carton(0.073, poor), { a, b: y, c, sh, ry: poor ? 0 : (dice(a * 1000, y * 100, 4) - 0.5) * 0.14 });

const SHOP = { x: 4.1, d: 5.5, h: 2.7, milk: -0.647, fw: 0.758, tray: [2.56, -2.1], staff: 1.85 };
function shopInside(G, hallway) {
  return keep(G, `konbini ${hallway}`, () => {
    const m = make(); const g0 = make(); const g1 = make(); const two = [g0, g1]; const r = seeded(77); const { x: X, d: D, h: H } = SHOP; const F = on(m, 0, 0, 0, 0); const q = (mat, a, b, c, d, sh = 1) => m.quad(mat, a, b, c, d, { sh }); const gap = hallway ? [-1.1 - DW / 2 - 0.06, -1.1 + DW / 2 + 0.06, DH + 0.07] : null;
    q('shoptile', [-X, 0, 0], [X, 0, 0], [X, 0, -D], [-X, 0, -D]); q('shopceil', [-X, H, 0], [X, H, 0], [X, H, -D], [-X, H, -D]); q('lum', [X, 0, 0], [X, 0, -D], [X, H, -D], [X, H, 0], 0.55); { const [a0, a1] = [-3.3, -3.3 + 6 * SHOP.fw]; q('lum', [-X, 0, -D], [a0, 0, -D], [a0, H, -D], [-X, H, -D], 0.6); q('lum', [a0, 2.0, -D], [a1, 2.0, -D], [a1, H, -D], [a0, H, -D], 0.6); const ends2 = hallway ? [[a1, SHOP.staff - DW / 2], [SHOP.staff + DW / 2, X]] : [[a1, X]]; for (const [b0, b1] of ends2) q('lum', [b0, 0, -D], [b1, 0, -D], [b1, H, -D], [b0, H, -D], 0.6); if (hallway) q('lum', [SHOP.staff - DW / 2, DH, -D], [SHOP.staff + DW / 2, DH, -D], [SHOP.staff + DW / 2, H, -D], [SHOP.staff - DW / 2, H, -D], 0.6); } if (gap) { q('lum', [-X, 0, 0], [-X, 0, gap[1]], [-X, H, gap[1]], [-X, H, 0], 0.55); q('lum', [-X, 0, gap[0]], [-X, 0, -D], [-X, H, -D], [-X, H, gap[0]], 0.55); q('lum', [-X, gap[2], gap[1]], [-X, gap[2], gap[0]], [-X, H, gap[0]], [-X, H, gap[1]], 0.55); } else q('lum', [-X, 0, 0], [-X, 0, -D], [-X, H, -D], [-X, H, 0], 0.55);
    // Four rows of tubes, two stripes around the top of the walls, a black strip along the bottom, and a mat.
    for (const x of [-2.9, -1.35, 0.2, 1.8, 3.3]) { piece(F, 'ware tubes', lightTray(D - 0.7, [1.15, -0.05, -1.25]), { a: x, b: H, c: -D / 2 }); } for (const [y0, y1, s] of [[2.28, 2.36, 0.12], [2.39, 2.43, 0.34]]) { q('lum', [X - 0.004, y0, 0], [X - 0.004, y0, -D], [X - 0.004, y1, -D], [X - 0.004, y1, 0], s); q('lum', [-X + 0.004, y0, 0], [-X + 0.004, y0, -D], [-X + 0.004, y1, -D], [-X + 0.004, y1, 0], s); } for (const x of [-X + 0.006, X - 0.006]) { if (x < 0 && gap) { F.box('lum', x, 0.05, gap[1] / 2, 0.012, 0.1, -gap[1], { sh: 0.12, faces: 'ew' }); continue; } F.box('lum', x, 0.05, -D / 2, 0.012, 0.1, D, { sh: 0.12, faces: 'ew' }); } piece(F, null, mat(1.5, 0.95), { a: FRONT.door, c: -0.62 });
    for (const [i, x] of [-2.13, -0.57, 0.99].entries()) gondola(m, two, x, -2.925, 2.35, r, FOOD.map((_, j) => FOOD[(j + i * 2) % 6]));
    // The open fridge down the left: rice balls, sandwiches, and lunches in trays.
    { const l = 3.7; const K = on(m, -X, 0, -3.55, Math.PI / 2); const goods = two.map((n) => on(n, -X, 0, -3.55, Math.PI / 2)); piece(K, null, chiller(l)); for (const [j, [y, c, kinds]] of [[0.325, 0.7, [['tray', 0.2, 0.06, 2], ['tray', 0.16, 0.08, 1]]], [0.66, 0.58, [['sand', 0.13, 0.12, 1]]], [0.98, 0.54, [['sand', 0.13, 0.12, 2], ['bag', 0.12, 0.12, 1]]], [1.3, 0.5, [['rice', 0.105, 0.098, 1]]], [1.6, 0.46, [['rice', 0.105, 0.098, 3], ['box', 0.1, 0.09, 1]]]].entries()) { if (j) ledge(K, y - 0.002, c + 0.004, l - 0.1, { back: 0.05, sh: 0.85, tall: 0.042 }); for (let a = -l / 2 + 0.15; a < l / 2 - 0.1; a += 0.17) { const dark = r() < 0.3; if (j) price(K, a, y - 0.022, c + 0.0085, 0.07, dark); } for (const k of [0, 1]) row(goods, l - 0.12, y, c - k * 0.13, kinds, r, { sh: k ? 0.72 : 1, step: 0.016 }); } }
    // Six glass doors all along the back, with the drinks behind them.
    { const [x0, w] = [-3.3, SHOP.fw]; const Z = -D + 0.012; const d = 0.5; q('lum', [x0, 0.1, Z - d], [x0 + 6 * w, 0.1, Z - d], [x0 + 6 * w, 2.0, Z - d], [x0, 2.0, Z - d], 0.16); q('lum', [x0, 2.0, Z], [x0 + 6 * w, 2.0, Z], [x0 + 6 * w, 2.0, Z - d], [x0, 2.0, Z - d], 0.7); for (const x of [x0, x0 + 6 * w]) q('lum', [x, 0.1, Z], [x, 0.1, Z - d], [x, 2.0, Z - d], [x, 2.0, Z], 0.5); piece(F, null, coolerFrame(6 * w + 0.08), { a: x0 + 3 * w, c: Z }); const goods = two.map((n) => on(n, 0, 0, Z, 0));
      for (let i = 0; i < 6; i++) { const xc = x0 + (i + 0.5) * w; if (i !== 3) { const e = i % 2 ? -1 : 1; piece(F, 'ware door', coolerDoor(w - 0.004), { a: xc - e * (w / 2 - 0.002), c: Z, side: e }); } const K0 = F.sub(xc, 0, Z - 0.5); for (const e of [-1, 1]) piece(K0, 'ware tube', (k) => { k.rod('lum', [[0, 0.16, 0], [0, 1.95, 0]], 0.0145, { sh: 2, n: 6 }); for (const y of [0.15, 1.96]) k.box('lum', 0, y, 0, 0.04, 0.05, 0.036, { sh: 0.5, skip: 'n' }); }, { a: e * (w / 2 - 0.06), c: 0.468 }); for (const [j, y] of [0.2, 0.56, 0.92, 1.28, 1.63].entries()) { ledge(K0, y - 0.002, 0.441, w - 0.1, { back: 0.04, sh: 0.6, front: 0.9, tall: 0.034 }); for (let n = 0; n < 3; n++) if (dice(i, j, n + 5) < 0.8) price(K0, -0.22 + n * 0.2 + 0.06 * dice(i, j, n), y - 0.019, 0.4445, 0.05, dice(n, j, i) < 0.25); if (i === 3 && j > 0 && j < 4) { for (let n = 0; n < 7; n++) { if (j === 3 && n === 3) continue; milkCarton(goods[n % 3 === 1 ? 1 : 0], xc - 0.27 + n * 0.09, y, -0.08, 0.95); } for (let n = 0; n < 7; n++) milkCarton(F, xc - 0.27 + n * 0.09, y, Z - 0.2, 0.5, true); continue; } const kind = i === 0 || i === 5 ? [['can', 0.066, 0.122, 1]] : i === 3 ? [['box', 0.075, 0.13, 1]] : [['bottle', 0.066, j === 0 ? 0.3 : 0.215, 3], ['bottle', 0.075, j === 0 ? 0.31 : 0.22, 1]]; const K = goods.map((n) => n.sub(xc, 0, 0)); row(K, w - 0.12, y, -0.08, kind, r, { sh: 0.95, step: 0.006 }); if (i === 0 || i === 5) row(K, w - 0.12, y + 0.123, -0.08, kind, r, { sh: 0.95, step: 0.006, full: 0.8 }); } } }
    // The counter, and everything that's on it. There's nobody behind it.
    { piece(F, null, counter([2.35, 2.93, -1.2, -4.75], X)); for (const z of [-2.45, -3.75]) piece(F.sub(2.72, 0.972, z, -Math.PI / 2), 'ware till', till);
      // A tray for the money, some gum, fried things under a lamp, buns in the steamer, and a pot of oden.
      { const [a, z] = SHOP.tray; piece(F, null, moneyTray, { a, b: 0.972, c: z }); } { const K = two.map((n) => on(n, 2.47, 0.972, -3.12, -Math.PI / 2)); piece(F.sub(2.5, 0.972, -3.12, -Math.PI / 2), null, gumBox); row(K, 0.5, 0.11, 0.05, [['box', 0.06, 0.09, 1]], r, { step: 0.004 }); }
      { const K = F.sub(2.66, 0.972, -1.5, -Math.PI / 2); piece(K, null, showcase(0.52, 0.42, 0.42, [0.05, 0.24])); for (const y of [0.05, 0.24]) { for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) if (r() < 0.75) { const ry = r() * 0.4; const n = (i + j * 2) % 5; piece(K, `ware fried ${n}`, fried(n), { a: -0.18 + i * 0.09, b: y + 0.0225, c: 0.09 - j * 0.14, ry, sh: 0.24 + r() * 0.12 }); } } }
      { const K = F.sub(2.62, 0.972, -4.42, -Math.PI / 2); piece(K, null, stew); for (let i = 0; i < 16; i++) { const [a, c] = [-0.18 + (i % 4) * 0.12 + (r() - 0.5) * 0.02, -0.13 + Math.floor(i / 4) * 0.085]; const n = i % 3; piece(K, `ware morsel ${n}`, morsel(n), { a, b: 0.213, c, ry: n === 1 ? r() : dice(i, 3, 4) * 3 }); } }
      { const K = F.sub(3.86, 0.972, -4.4, -Math.PI / 2); piece(K, null, showcase(0.36, 0.5, 0.34, [0.06, 0.2, 0.34])); for (const y of [0.06, 0.2, 0.34]) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) piece(K, 'ware bun', bun, { a: -0.1 + i * 0.1, b: y + 0.0036, c: 0.07 - j * 0.12, ry: i * 2 + j * 5 + y * 9, sh: 0.95 }); }
      // The cigarettes are behind it, and they go all the way along.
      piece(F.sub(X, 0, -3.0, -Math.PI / 2), null, smokes); }
    // A copier, a machine that gives you money, some baskets, and somewhere to leave an umbrella. Three people have.
    piece(F.sub(-3.66, 0, -0.36, Math.PI), null, copier); piece(F.sub(3.02, 0, -0.36, Math.PI), null, teller); piece(F.sub(2.36, 0, -0.3, 0), null, umbrellas); piece(F.sub(0.24, 0, -0.75, 0.05), null, baskets);
    // Magazines, all along the window. You can see the backs of them from outside.
    const mags = [make(), make()]; { const K = F.sub(-1.475, 0, -0.1, Math.PI); const l = 3.45; piece(K, null, stand(l)); for (const [j, [y, c]] of [[0.3, 0.27], [0.66, 0.17], [1.0, 0.08]].entries()) { let a = -l / 2 + 0.04; while (a < l / 2 - 0.2) { const w = 0.17 + r() * 0.045; const h = 0.25 + r() * 0.045; const id = Math.floor(r() * 64); const t = 0.085; const back2 = tone(id) > 0.4 ? 0.8 : 0.45; for (const k of [0, 1]) { const Q = on(mags[k], K.x, 0, K.z, K.ry); const [lean, curl] = [(dice(id, a * 100, 3) - 0.5) * 0.036, 0.004 + 0.03 * dice(id, a * 100, 4) ** 2]; const at = (u, v, c0) => [a + u * w + lean * v * h, y + v * h, c + c0 - t * v - curl * v ** 3]; const pic = (c0, sh) => { const [u0, v0, u1, v1] = art(id); const V = [0, 0.5, 0.78, 1]; for (let i = 0; i < 3; i++) { const g = i === 2 ? 0.88 : 1; Q.quad('goods', at(0, V[i], c0), at(1, V[i], c0), at(1, V[i + 1], c0), at(0, V[i + 1], c0), { uv: [u0, v0 + (v1 - v0) * V[i], u1, v0 + (v1 - v0) * V[i + 1]], sh: sh * g }); } }; const dull = (c0) => { const f = (x0, x1, y0, y1, e, s) => Q.quad('lum', at(x0, y0, c0 + e), at(x1, y0, c0 + e), at(x1, y1, c0 + e), at(x0, y1, c0 + e), { sh: s }); const e = c0 > 0 ? 0.0015 : -0.0015; for (const [v0, v1] of [[0, 0.5], [0.5, 0.78], [0.78, 1]]) f(0, 1, v0, v1, 0, back2); f(0.12, 0.88, 0.12, 0.5, e, 0.2 + 0.4 * cell(id, 1, 2)); f(0.2, 0.7, 0.62, 0.68, e, 0.12); f(0.2, 0.6, 0.74, 0.78, e, 0.12); }; if (k) { dull(0.03); pic(0.018, 0.95); } else { pic(0.03, 1); dull(0.018); } } a += w + 0.012 + (r() < 0.12 ? 0.07 : 0); } } }
    // A round mirror up in the corner, a camera in a dome, and the door that's for the staff.
    { const K = F.sub(-X + 0.42, 2.34, -D + 0.52, Math.PI / 4); roundMirror(K, 0.3, true); K.limb('lum', [0, 0.1, -0.1], [0, 0.36, -0.3], 0.012, 0.012, { n: 5, sh: 0.3 }); } piece(F, null, dome, { a: 2.35, b: H, c: -0.95 });
    const s0 = SHOP.staff; const Z = -D; if (!hallway) piece(F, null, staffDoor, { a: s0, c: Z }); piece(F, null, casing(DW), { a: s0, c: Z });
    // The door of the fridge that the milk's in, the one that she takes, and what the tubes look like in the floor.
    const door = make(); piece(on(door, 0, 0, 0, 0), null, coolerDoor(SHOP.fw - 0.04)); const one = make(); piece(on(one, 0, 0, 0, 0), null, carton(0.073)); const coins = make(); { const K = on(coins, 0, 0, 0, 0); for (const [a, c, k, s] of [[-0.02, 0.03, 0.013, 0.8], [0.018, 0.012, 0.0113, 0.7], [-0.012, -0.03, 0.0113, 0.75], [0.03, -0.045, 0.01, 0.55], [-0.035, -0.004, 0.0118, 0.42]]) piece(K, null, coin(k), { a, c, sh: s }); } const shine = make(); for (const x of [-2.9, -1.35, 0.2, 1.8, 3.3]) shine.quad('lum', [x - 0.075, 0, -0.4], [x + 0.075, 0, -0.4], [x + 0.075, 0, -D + 0.4], [x - 0.075, 0, -D + 0.4], { sh: 0.98 });
    return { main: G.mesh(m), some: G.mesh(g0), rest: G.mesh(g1), mags: mags.map((n) => G.mesh(n)), door: G.mesh(door), one: G.mesh(one), coins: G.mesh(coins), shine: G.mesh(shine) };
  });
}
// o.state: { milk, paid }, which is kept by whoever's asked for it, so that her money's still there the next time. o.on('milk' | 'taken' | 'unpaid' | 'paid', E).
// In the street, TAKE THE MILK is offered at the fridges and PUT THE MONEY DOWN at the counter, and the door won't let her out until she's paid.
// In the hallway there's nothing to press. o.odd: once she's more than halfway to the staff door, the front door opens behind her for nobody.
export function konbini(G, o = {}, E) {
  const { mode = 'street', state = { milk: false, paid: false }, odd = false, din = 'door', dout = 'door', now = () => null } = o; const hallway = mode === 'hall'; const { x: X, d: D } = SHOP; const p = { x: -X - 0.06, z: -1.1, ry: -Math.PI / 2 }; const T = hallway ? back(p) : { x: 0, z: 0, ry: 0 }; const B = shopInside(G, hallway); const at = poseOf(T); const S = { items: [], walls: [], lights: [], people: [], env: { amb: 0.05, fogK: hallway ? 0.004 : 0.014, fogC: 0.02, fogS: 0.004, snow: 0 }, sound: 'tile', hand: 0 };
  const put1 = (it, m = at) => { const q = copy(it, { m }); S.items.push(q); return q; }; put1(B.main); put1(B.some); const rest = put1(B.rest); const mags = B.mags.map((it) => put1(it)); const fdoor = put1(B.door); const milk = put1(B.one, mat4.mul(at, mat4.at(SHOP.milk, 1.28, -D + 0.012 - 0.08))); const coins = put1(B.coins, mat4.mul(at, mat4.at(SHOP.tray[0], 0.988, SHOP.tray[1], 0.3))); const shine = put1(B.shine); const swing = (k) => { fdoor.m = mat4.mul(at, mat4.at(SHOP.milk - SHOP.fw / 2 + 0.02, 0, -D + 0.012, -1.25 * k)); };
  const W1 = [block(-X, -X + 0.76, -1.7, -D), block(-X, X, -D - 0.2, -D), block(2.33, X, -4.76, -1.18), block(-4.0, -3.32, 0, -0.64), block(-3.24, 0.27, 0, -0.44), block(0.02, 0.46, -0.58, -0.94), block(2.2, 3.34, 0, -0.68), block(X, X + 0.2, 0, -D)]; for (const x of [-2.13, -0.57, 0.99]) W1.push(block(x - 0.32, x + 0.32, -1.72, -4.1)); let D0 = null;
  const local = (q) => join(back(T), { x: q.x, z: q.z, ry: 0 });
  if (!hallway) { W1.push(block(-X - 0.2, -X, 0, -D)); S.ports = { in: { x: 0, z: 0, ry: Math.PI, w: FRONT.w, h: FRONT.h } }; } else {
    W1.push(block(-X - 0.2, -X, 0, -1.1 + DW / 2), block(-X - 0.2, -X, -1.1 - DW / 2, -D)); W1.splice(1, 1, block(-X, SHOP.staff - DW / 2, -D - 0.2, -D), block(SHOP.staff + DW / 2, X, -D - 0.2, -D)); const q = join(T, { x: SHOP.staff, z: -D, ry: 0 }); S.ports = { in: { x: 0, z: 0, ry: Math.PI, w: DW, h: DH }, out: { x: q.x, z: q.z, ry: q.ry, w: DW, h: DH } }; for (const [n, kind] of [['in', din], ['out', dout]]) { const P = S.ports[n]; P.slide = kind === 'slide'; const first = n === 'in'; if (!first) P.door = { k: 0, open: false, secs: 0.8, slide: P.slide }; const at2 = first ? { x: 0, z: 0, ry: 0 } : { x: P.x, z: P.z, ry: P.ry }; S.items.push(copy(keep(G, `konbini jambs ${n}`, () => { const m = mesh(); if (first) { doorway(m, 0, -0.06, Math.PI, { w: DW, h: DH }); lining(m); } else doorway(m, 0, 0, 0, { w: DW, h: DH }); return G.mesh(m); }), { m: mat4.at(at2.x, 0, at2.z, at2.ry) }), leaf(G, P, at2)); }
    // There's nothing outside. The light goes a little way out onto the ground, and then it stops.
    put1(keep(G, 'konbini night', () => { const n = make(); const F = on(n, 0, 0, 0, 0); F.quad('lum', [-7, -0.04, 0.05], [7, -0.04, 0.05], [7, -0.04, 3.4], [-7, -0.04, 3.4], { sh: [0.17, 0.17, 0.004, 0.004] }); for (const [a, b] of [[[-7, -0.05, 3.4], [7, -0.05, 3.4]], [[-7, -0.05, 0.1], [-7, -0.05, 3.4]], [[7, -0.05, 3.4], [7, -0.05, 0.1]]]) F.quad('lum', a, b, [b[0], 3, b[2]], [a[0], 3, a[2]], { sh: 0.004 }); F.quad('lum', [-7, 2.72, 0.05], [7, 2.72, 0.05], [7, 2.72, 3.4], [-7, 2.72, 3.4], { sh: 0.004 }); return G.mesh(n); })); D0 = glass(G, S, T); const c = join(T, { x: FRONT.door, z: 0, ry: 0 }); D0.bear = (E2) => bearing(E2.cam, c.x, c.z); S.lights.push({ ...join(T, { x: -2.6, z: -1.2, ry: 0 }), y: 2.3, i: 1.6, k: 0.3 }, { ...join(T, { x: 1.8, z: -4.4, ry: 0 }), y: 2.3, i: 1.6, k: 0.3 }); S.lights.forEach((l) => delete l.ry);
  }
  S.walls.unshift(...W1.map((w) => put(w, T))); let hum = null; let done = false; const stop = () => { hum?.stop(0.5); hum = null; };
  S.fresh = () => { const n = now(); rest.on = n !== 'shelves'; mags[0].on = n !== 'covers'; mags[1].on = n === 'covers'; milk.on = !state.milk; coins.on = !!state.paid; S.k = 0; S.ajar = 0; swing(0); D0?.reset(); done = false; };
  const lit = (E2, cam) => { const k = cam.y / (cam.y + SHOP.h); shine.m = mat4.mul(at, mat4.at(cam.x * (1 - k), 0.004, cam.z * (1 - k), 0, 0, 0, k)); };
  S.live = (E2) => { const { cam, cur } = E2; let q = { x: cam.x, z: cam.z }; if (cur !== S) { let l = null; for (const n in cur.links) if (cur.links[n].seg === S) l = [n, cur.links[n].port]; if (!l) return; q = join(back(against(cur.ports[l[0]], S.ports[l[1]])), { x: cam.x, z: cam.z, ry: 0 }); } const a = local(q); lit(E2, { x: a.x, y: cam.y || 1.55, z: a.z }); };
  // How a bot gets through it. In the street it's to the milk, then to the tray, and then out, and it's got to press the button at the first two.
  S.way = () => (hallway ? [[-3.0, -1.1], [1.83, -1.15], [1.83, -5.0], [SHOP.staff, -D - 0.8]] : !state.milk ? [[1.3, -1.1], [1.83, -1.3], [1.83, -4.75], [SHOP.milk, -4.75]] : !state.paid ? [[1.83, -4.75], [1.9, -2.1]] : [[1.83, -1.3], [1.3, -1.1], [1.3, 0.8]]).map(([x, z]) => { const q = join(T, { x, z, ry: 0 }); return [q.x, q.z]; });
  S.look = () => (hallway ? null : !state.milk ? [SHOP.milk, -D] : !state.paid ? SHOP.tray : null);
  S.step = (E2, dt) => {
    const { cam } = E2; const a = local(cam); hum ||= snd.loop('fridge', { v: 0 }); { const x = clamp(a.x, -3.3, 1.25); const q = join(T, { x, z: -D, ry: 0 }); const d = dist(cam, q.x, q.z); hum?.set?.({ v: clamp(0.55 / (0.7 + d * 0.45), 0.05, 0.5), pan: panOf(bearing(cam, q.x, q.z)) * 0.7 }); }
    if (S.ajar) { S.ajar += dt; const u = S.ajar; S.k = u < 0.5 ? ease(u / 0.5) : u < 1.15 ? 1 : 1 - ease(clamp((u - 1.15) / 0.55, 0, 1)); swing(S.k); if (u > 0.62 && milk.on) { milk.on = false; o.on?.('taken', E2, milk); } if (u > 1.7) { S.ajar = 0; S.k = 0; swing(0); } }
    if (hallway) { if (odd && !done && a.z < -3.1 && behind(E2, ...((q) => [q.x, q.z])(join(T, { x: FRONT.door, z: 0, ry: 0 })), 0.3)) { done = true; D0.set(E2, true, Math.hypot(a.x - FRONT.door, a.z), panOf(D0.bear(E2)), 'nobody'); D0.wait = 3; } D0.tend(E2, dt, 99, 99); return; }
    S.links.in?.seg.front?.tend(E2, dt, a.x, a.z, !!state.paid);
    // She's at the door with the milk, and it doesn't open, because she hasn't paid.
    if (state.milk && !state.paid && Math.abs(a.x - FRONT.door) < 1.5 && a.z > -1.5) o.on?.('unpaid', E2);
    // The milk, and then the money. After that there's nothing to press in here.
    const near = (x, z, d) => dist(cam, x, z) < d && Math.abs(bearing(cam, x, z)) < 0.95; if (!state.milk && near(SHOP.milk, -D, 1.35)) E2.offer('TAKE THE MILK', () => { if (state.milk) return; state.milk = true; E2.offer(null); S.ajar = 0.001; snd.play('fridgedoor', { v: 0.8 }); o.on?.('milk', E2); }); else if (state.milk && !state.paid && !S.ajar && dist(cam, ...SHOP.tray) < 1.9 && Math.abs(bearing(cam, ...SHOP.tray)) < 1.2) E2.offer('PUT THE MONEY DOWN', () => { if (state.paid) return; state.paid = true; E2.offer(null); coins.on = true; snd.play('coins', { v: 0.8, pan: 0.1 }); o.on?.('paid', E2); }); else E2.offer(null);
  };
  S.enter = (E2) => { if (!S.ended) { S.ended = true; E2.V.onEnd(stop); } }; S.leave = (E2) => { stop(); E2?.offer?.(null); }; S.gone = stop; S.fresh(null); return S;
}
// The kit, for the streets that she walks home through (town.js, lots.js).
export { make as raw, on, run, pillar, pole, bulbOf, LAMP, house, door, pane, cooler, roofOn, vending, VEND, bush, leafy, pot, truck, covered, trash, shrine, garage, GAR, gateway, edge, lid, stopBar, wire, sag, roundMirror, mirrorPole, keep, copy, poseOf, block, put, slab, glass, FRONT };
