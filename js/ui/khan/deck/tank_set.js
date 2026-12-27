// What every hall of the aquarium's built from (tank.js; docs/khan/HORROR18.md): walls with two kinds of paint on them, windows with real thickness, signs that can be read, a turnstile, drips.
//
//   materials(G)                  everything that places.js hasn't got. Call it first
//   wallAt(m, P, u, H, n, o)      a wall from the floor up. P(u, v, c): c is how far out of it. o: holes, paint: what's painted on the upper half ('tk-mural' | 'tk-mirror')
//   through(m, z, x0, x1, H, f)   an end wall with a way through it       posts(x0, x1, z)   what she bumps into there
//   windowAt(m, P, w, hi, d, o)   a window: the pane's as thick as d, and there's a steel frame with bolts around it.
//   signAt(G, S, P, key, T, o)    a sign that's lit from behind (or dark: true). T: { t, sub, rows, foot }. She can read it from close up (S.signs, read in tank.js)
//   turnstile(G, S, x, z)         the arms go around with her, a click at a time. .step(E) every frame, and .by: she's been through it
//   puddle  drips  rings          water that's got out
//   omen(S, o)                    the fish know first: they all turn to `way` (or they leave), and `do` comes a few seconds later. Nothing in here ever happens without one
import { snd } from '../snd.js';
import { mat4 } from '../gl.js';
import { level } from '../light.js';
import { mesh, textures } from '../places.js';
import { at } from '../models.js';
import { skin, block, tubeOf, turned, noise } from '../shape.js';
import { make, cast, on, molded } from '../gear.js';
import { bake, blank } from '../stands.js';
import { still } from '../shimmer.js';
import { panOf, bearing, dist } from '../view.js';
import { TAU, mix, st, fr, dicer, h2, nz, sheet, solid, stuff, NET } from './tank_kit.js';
import { lifeStuff, jellyStuff, rayStuff, hideStuff, body, tail } from './tank_life.js';

export const BLUE = [0.3, 0.64, 1]; export const PALE = [0.55, 0.83, 1]; export const LAMP = [1, 0.93, 0.78]; export const [OW, OH] = [2.1, 2.5]; // the ways through, half of them and how high
export const AIR = { amb: 0.02, fogK: 0.012, fogC: 0.012, fogS: 0.02, snow: 0 };
export const rich = () => level();

// ───────────────────────── what it's made of ─────────────────────────
// A picture that's drawn with a pen and not worked out dot by dot. It's drawn again when the letters have been loaded.
export function drawn(name, w, h, m, paint, o = {}) {
  const t = textures(name); if (t.own) return name; const go = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); t.canvas = c; }; go(); Object.assign(t, { data: undefined, size: w, mode: 0, gain: 1, once: false, bump: 0, skin: [0.002, 0.05, 0.6], own: true, ...o }); mesh().scale[name] = m;
  if (o.letters) document.fonts?.load("40px VT323").then(go, () => {}); return name;
}
// Fish painted on a wall by somebody who liked doing it: three sizes, weed, and waves along the top. They all swim to the right.
const FISH = (g, x, y, l, fill, line, way = 1) => { g.save(); g.translate(x, y); g.scale(way * l, l); g.beginPath(); g.moveTo(0.5, 0.02); g.quadraticCurveTo(0.2, -0.34, -0.3, -0.05); g.lineTo(-0.56, -0.24); g.quadraticCurveTo(-0.46, 0, -0.56, 0.24); g.lineTo(-0.3, 0.05); g.quadraticCurveTo(0.2, 0.36, 0.5, 0.02); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 3.2 / l; g.strokeStyle = line; g.stroke(); g.beginPath(); g.arc(0.3, -0.05, 0.035, 0, TAU); g.fillStyle = line; g.fill(); for (const q of [0.12, -0.02, -0.16]) { g.beginPath(); g.moveTo(q, -0.17 + Math.abs(q) * 0.3); g.quadraticCurveTo(q - 0.07, 0, q, 0.17 - Math.abs(q) * 0.3); g.stroke(); } g.restore(); };
const mural = (way) => (g, W, H) => {
  const r = dicer(41); g.fillStyle = '#5c5c5c'; g.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, H * (0.14 + i * 0.2) + 10 * Math.sin(x / W * TAU * (3 + i % 2) + i * 2) + 5 * Math.sin(x / W * TAU * 7 + i)); g.lineTo(W, H); g.closePath(); g.fillStyle = ['#8a8a8a', '#747474', '#606060', '#4c4c4c', '#3a3a3a'][i]; g.fill(); }
  g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = r() * W; const h = 40 + r() * 90; g.strokeStyle = i % 2 ? '#2a2a2a' : '#a4a4a4'; g.lineWidth = 7 + r() * 6; g.beginPath(); g.moveTo(x, H + 6); g.bezierCurveTo(x - 24, H - h * 0.4, x + 26, H - h * 0.7, x + (r() - 0.5) * 30, H - h); g.stroke(); }
  for (let i = 0; i < 15; i++) FISH(g, (i + 0.3 + r() * 0.4) / 15 * W, H * (0.22 + 0.5 * ((i * 7 % 5) / 5) + r() * 0.05), 62 + (i % 3) * 34, ['#e2e2e2', '#232323', '#b8b8b8'][i % 3], i % 3 === 1 ? '#c9c9c9' : '#1c1c1c', way);
};
export function materials(G) {
  if (mesh().scale['tk-wall']) return; blank(G); lifeStuff(); jellyStuff(); rayStuff(); hideStuff();
  // Rollers leave a grain, and water that's run down it leaves another one.
  stuff('tk-wall', { m: 2.4, n: 256, skin: [0.004, 0.03, 0.7], f: (u, v) => 0.44 + 0.1 * (nz(u, v) - 0.5) + 0.1 * (nz(u * 14, v * 14) - 0.5) - 0.12 * st(0.62, 0.74, nz(u * 6, v * 0.35 + 0.2)) });
  stuff('tk-low', { m: 1.6, n: 256, skin: [0.003, 0.35, 0.38], f: (u, v, x, y) => { let a = 0.3 + 0.08 * (nz(u, v) - 0.5) + 0.05 * (h2(x, y, 4) - 0.5); if (Math.abs(nz(u * 1.4, v * 5) - 0.5) < 0.012) a += 0.2; if (nz(u * 3 + 0.4, v * 3) > 0.7) a *= 0.8; return a; } });
  stuff('tk-carpet', { m: 1.6, n: 256, skin: [0.004, 0, 1], f: (u, v, x, y) => 0.36 + 0.16 * (nz(u * 11, v * 11) - 0.5) + 0.1 * (nz(u, v) - 0.5) + (((x >> 5) + (y >> 5)) % 2 ? 0.05 : 0) });
  stuff('tk-deep', { m: 5, n: 128, mode: 1, f: (u, v) => 0.86 + 0.28 * (nz(u, v) - 0.5) });
  // The edge of a pane. It's glued together out of sheets, and there's a line where each of them ends.
  stuff('tk-edge', { m: 0.2, n: 64, mode: 1, f: (u, v) => { const q = fr(v * 4); return (q < 0.07 ? 0.5 : 0.86 + 0.14 * Math.sin(q * Math.PI)) * (0.9 + 0.2 * (nz(u * 3, v) - 0.5)); } });
  stuff('tk-wet', { m: 1.2, n: 64, mode: 1, f: (u, v) => { const a = nz(u * 2, v * 7); return 0.1 + 0.9 * st(0.66, 0.74, a); } });
  drawn('tk-mural', 1024, 256, 6.4, mural(1)); drawn('tk-mirror', 1024, 256, 6.4, mural(-1));
  // Some of the halls have the light in them already (the names that end in ~), and those names are only there once something's been baked in them.
  const all = make(); for (const q of ['tk-wall', 'tk-low', 'tk-carpet', 'tk-mural', 'tk-mirror', 'steel', 'rubber', 'stud', 'chrome']) all.quad(q, [0, 0, 0], [0.1, 0, 0], [0.1, 0.1, 0], [0, 0.1, 0]); bake(all, Object.assign([], { amb: 1 }));
}
export const mine = (G, m, L, o = {}) => G.mesh(bake(m, L), { tint: BLUE, ...o });

// ───────────────────────── walls ─────────────────────────
const UP = [0, 1, 0]; const DN = [0, -1, 0];
function ledge(m, mat, P, [u0, u1], v, h, d, n, { holes = [], sh = 1 } = {}) {
  const H = holes.filter((q) => q[2] < v + h / 2 && q[3] > v - h / 2).map((q) => [q[0], q[1], -99, 99]); const o = { sh, step: 1.2, holes: H }; sheet(m, mat, (u, b) => P(u, b, d), [u0, u1], [v - h / 2, v + h / 2], n, o); sheet(m, mat, (u, c) => P(u, v + h / 2, c), [u0, u1], [0, d], UP, { ...o, sh: sh * 1.4 }); if (v > h) sheet(m, mat, (u, c) => P(u, v - h / 2, c), [u0, u1], [0, d], DN, o);
}
// Dark gloss paint up to where carts and school bags hit it, a steel strip, and pale paint over that, with fish on it where there's room.
export function wallAt(m, P, u, H, n, { holes = [], paint = null, sh = 1, low = 1.0, trim = true, step = 0.6 } = {}) {
  const Q = (a, b) => P(a, b, 0); const top = paint ? low + 1.6 : low; sheet(m, 'tk-low', Q, u, [0, low], n, { holes, step, sh: (a, b) => sh * (0.8 + 0.3 * st(0, 0.5, b)) });
  if (paint) sheet(m, paint, Q, u, [low, Math.min(top, H)], n, { holes, step, sh: sh * 1.15, uv: (a, b) => [a / 6.4, (b - low) / 1.6] }); if (H > top) sheet(m, 'tk-wall', Q, u, [top, H], n, { holes, step, sh: sh * 0.95 });
  if (!trim) return; ledge(m, 'steel', P, u, low, 0.1, 0.014, n, { holes, sh: sh * 1.1 }); ledge(m, 'rubber', P, u, 0.055, 0.11, 0.012, n, { holes, sh: sh * 1.4 });
}
export const sideOf = (s, W) => (u, v, c) => [s * (W - c), v, -u]; // the wall on one side of a hall. u: how far down the hall
// The wall that she comes through, and the one that she goes out through. Each has a frame around the way, as deep as the wall is.
export function through(m, z, x0, x1, H, face, { x = 0, w = OW, hh = OH, sh = 1, paint = null } = {}) {
  wallAt(m, (u, v, c) => [u, v, z + face * c], [x0, x1], H, [0, 0, face], { sh, paint, holes: [[x - w / 2, x + w / 2, 0, hh]] });
  for (const s of [-1, 1]) m.box('tk-low', x + s * (w / 2 + 0.02), hh / 2, z + (face > 0 ? -0.01 : 0.03), 0.04, hh, 0.09, { sh: 0.6 }); m.box('tk-low', x, hh + 0.02, z + (face > 0 ? -0.01 : 0.03), w + 0.08, 0.04, 0.09, { sh: 0.6, faces: 'nsb' });
}
export const posts = (x0, x1, z, { x = 0, w = OW } = {}) => [x - w / 2 - x0 > 0.05 && solid(x0, x - w / 2, z - 0.06, z + 0.05), x1 - x - w / 2 > 0.05 && solid(x + w / 2, x1, z - 0.06, z + 0.05)].filter(Boolean);
export const IN = () => ({ x: 0, z: 0, ry: Math.PI, w: OW, h: OH }); export const OUT = (N, x = 0) => ({ x, z: N, ry: 0, w: OW, h: OH });
export const OFF = (s, W, z) => ({ x: s * W, z, ry: -s * Math.PI / 2, w: OW, h: OH }); // a way out in the side wall
export function floors(m, x0, x1, N, H, { roof = 0.45, holes = [], mat = 'tk-carpet', above = [] } = {}) { sheet(m, mat, (u, v) => [u, 0, -v], [x0, x1], [0, -N], UP, { holes }); sheet(m, 'tk-wall', (u, v) => [u, H, -v], [x0, x1], [0, -N], DN, { sh: roof, holes: above }); }
export const sides = (x0, x1, N) => [solid(x0 - 0.3, x0, N, 0), solid(x1, x1 + 0.3, N, 0)];
// A side wall with a way out in it: the frame goes around that too, and what she bumps into has a gap there.
export function sideDoor(m, s, W, z, H) { const P = at(s * W, 0, z, -s * Math.PI / 2); for (const e of [-1, 1]) block(m, 'tk-low', P, 0.05, OH, 0.12, { a: e * (OW / 2 + 0.024), b: OH / 2, c: -0.02, r: 0.005, sh: 0.7, skip: 'b' }); block(m, 'tk-low', P, OW + 0.1, 0.05, 0.12, { b: OH + 0.024, c: -0.02, r: 0.005, sh: 0.7 }); }
export const gap = (s, W, N, z) => [solid(s * W, s * (W + 0.3), z + OW / 2, 0), solid(s * W, s * (W + 0.3), N, z - OW / 2)].filter((w) => w.hd > 0.02);
// The net, lying on something. k: how strong it is there.
export const cast2 = (d, P, u, v, k, step = 0.7, more = {}) => sheet(d, NET, P, u, v, UP, { sh: k, step, ...more });
// What's under a ceiling that nobody was meant to look at: beams, two pipes with the paint coming off, and lamps on a track that have all been switched off.
export function above(m, x0, x1, N, H, { seed = 1, pipes = true } = {}) {
  const k = rich(); const W = x1 - x0; for (let z = -1.5; z > N + 0.6; z -= 3) block(m, 'tk-low', at((x0 + x1) / 2, H - 0.09, z), W, 0.18, 0.22, { r: 0.01, sh: 0.55, skip: 't' }); if (!k) return; const L = -N; const r = dicer(seed + 400);
  if (pipes) for (const [x, q] of [[x0 + 0.34, 0.055], [x0 + 0.52, 0.032]]) { tubeOf(m, 'iron', at(0, 0, 0), [[x, H - 0.26, -0.02], [x, H - 0.26, -L / 2], [x, H - 0.26, N + 0.02]], q, { sh: 1.1, n: 8 }); if (k > 1) for (let z = -0.9; z > N; z -= 2.1) { turned(m, 'iron', at(x, H - 0.26, z), [[-0.03, q + 0.002], [-0.026, q + 0.014], [0.026, q + 0.014], [0.03, q + 0.002]], { axis: 'z', seg: 10, sh: 1.3 }); if (z < -2) tubeOf(m, 'iron', at(0, 0, 0), [[x, H - 0.24, z + 0.4], [x, H, z + 0.4]], 0.006, { sh: 1.4, n: 4 }); } }
  const x = x1 - W * 0.36; block(m, 'dark', at(x, H - 0.21, N / 2), 0.045, 0.035, L - 0.8, { r: 0.004, sh: 2, along: 'z' }); for (let z = -1.1; z > N + 0.6; z -= 1.9) { const P = at(x, H - 0.3, z, (r() - 0.5) * 1.6, 0.6); turned(m, 'dark', P, [[-0.08, 0.02], [-0.075, 0.045], [0.07, 0.055], [0.075, 0.05]], { axis: 'z', seg: 10, sh: 2.4, caps: '0' }); turned(m, 'black', P, [[0.06, 0.05], [0.0605, 0.001]], { axis: 'z', seg: 10 }); tubeOf(m, 'dark', at(x, 0, z), [[0, H - 0.22, 0], [0, H - 0.3, 0]], 0.008, { sh: 2, n: 4 }); }
}
// A rail to hold on to, on brackets. P(u, v, c) like a wall's.
export function railAt(m, P, u0, u1, { y = 0.92, c = 0.09, r = 0.021, every = 1.2 } = {}) { const I = (a, b, d) => [a, b, d]; tubeOf(m, 'chrome', I, [P(u0, y, 0.004), P(u0 + 0.03, y, c * 0.8), P(u0 + 0.09, y, c), P((u0 + u1) / 2, y, c), P(u1 - 0.09, y, c), P(u1 - 0.03, y, c * 0.8), P(u1, y, 0.004)], r, { sh: 2.1, n: rich() ? 8 : 5 }); const n = Math.max(1, Math.round((u1 - u0) / every)); for (let i = 1; i < n; i++) { const u = mix(u0, u1, i / n); tubeOf(m, 'steel', I, [P(u, y - 0.07, 0.004), P(u, y - 0.07, c * 0.7), P(u, y - 0.01, c)], 0.008, { sh: 1.3, n: 5 }); } }

// ───────────────────────── glass ─────────────────────────
// P: the middle of its lower edge, with c out into the hall. The pane goes back d from there, and what's in the water starts behind it.
export function windowAt(m, P, w, hi, d, { frame = 0.1, seams = [] } = {}) {
  const k = rich(); const e = 0.004; const E = (Q, u, n) => sheet(m, 'tk-edge', Q, u, [0, d], n, { step: k ? 0.12 : 0.4, sh: (a, c) => 0.62 - 0.4 * (c / (d + 0.2)), uv: (a, c) => [a / 0.2, c / Math.max(0.2, d / 2)] }); const D = (a, b, c) => { const [p, o] = [P(a, b, c), P(0, 0, 0)]; return [p[0] - o[0], p[1] - o[1], p[2] - o[2]]; };
  for (const s of [-1, 1]) E((u, c) => P(s * (w / 2 - e), u, -c), [0, hi], D(-s, 0, 0)); E((u, c) => P(u, e, -c), [-w / 2, w / 2], UP); E((u, c) => P(u, hi - e, -c), [-w / 2, w / 2], DN);
  // Where two panes are glued to each other.
  for (const a of seams) for (const [c0, c1] of [[-0.002, -d]]) for (const s of [-1, 1]) m.quad('tk-edge', P(a + s * 0.006, 0, c0), P(a + s * 0.006, 0, c1), P(a + s * 0.006, hi, c1), P(a + s * 0.006, hi, c0), { sh: 0.75 });
  for (const [a, b, ww, hh] of [[0, -frame / 2, w + frame * 2, frame], [0, hi + frame / 2, w + frame * 2, frame], [-w / 2 - frame / 2, hi / 2, frame, hi], [w / 2 + frame / 2, hi / 2, frame, hi]]) block(m, 'steel', P, ww, hh, 0.04, { a, b, c: 0.02, r: 0.008, sh: 0.62, skip: 'n' });
  if (k) { const step = k > 1 ? 0.24 : 0.48; const bolt = (a, b) => turned(m, 'chrome', (x, y, z) => P(a + x, b + y, z), [[0.04, 0.017], [0.05, 0.016], [0.053, 0.009]], { axis: 'z', seg: 6, sh: 0.9, caps: '1' }); const nx = Math.round(w / step); for (let i = 0; i <= nx; i++) for (const b of [-frame / 2, hi + frame / 2]) bolt(-w / 2 + i * w / nx, b); const ny = Math.round(hi / step); for (let i = 1; i < ny; i++) for (const s of [-1, 1]) bolt(s * (w / 2 + frame / 2), i * hi / ny); }
}

// ───────────────────────── signs ─────────────────────────
const wrapped = (g, text, w) => { const out = []; for (const part of text.split('\n')) { let l = ''; for (const q of part.split(' ')) { const n = l ? `${l} ${q}` : q; if (g.measureText(n).width > w && l) { out.push(l); l = q; } else l = n; } out.push(l); } return out; };
// T.t: what's at the top. T.sub: the Latin. T.rows: what there is to know. T.foot: the strip along the bottom.
// The letters are gone over twice. They're thin, and from two meters away there wouldn't be anything left of them.
const ink = (g, text, x, y) => { g.fillText(text, x, y); g.lineWidth = Math.max(1, parseFloat(g.font) * 0.034); g.strokeStyle = g.fillStyle; g.lineJoin = 'round'; g.strokeText(text, x, y); };
const lay = (T, dark) => (g, W, H) => {
  const [paper, pen] = dark ? ['#000', '#fff'] : ['#fff', '#000']; g.fillStyle = paper; g.fillRect(0, 0, W, H); g.fillStyle = pen; g.textBaseline = 'top'; const F = (s) => { g.font = `${s}px VT323, monospace`; };
  if (!T.rows && !T.foot) { g.textAlign = 'center'; g.textBaseline = 'middle'; let s = H * 1.02; F(s); while (g.measureText(T.t).width > W * 0.92) F(s *= 0.94); ink(g, T.t, W / 2, H * 0.52); return; }
  g.strokeStyle = pen; g.lineWidth = 5; g.strokeRect(9, 9, W - 18, H - 18); let y = 22; const x = 26; let s = 92; F(s); while (g.measureText(T.t).width > W - x * 2 && s > 68) F(s *= 0.95); for (const l of wrapped(g, T.t, W - x * 2)) { ink(g, l, x, y); y += s * 0.82; } if (T.sub) { F(46); ink(g, T.sub, x, y); y += 44; } y += 8; g.fillRect(x, y, W - x * 2, 6); y += 14;
  // As big as there's room for.
  const low = T.foot ? 84 : 20; let r = 86; const lines = () => { F(r); return (T.rows || []).flatMap((q) => [...wrapped(g, q, W - x * 2), null]); }; let L = lines(); const tall = () => L.reduce((a, l) => a + (l == null ? r * 0.26 : r * 0.8), 0) - r * 0.26; while (tall() > H - low - y && r > 20) { r -= 2; L = lines(); } for (const l of L) { if (l != null) ink(g, l, x, y); y += l == null ? r * 0.26 : r * 0.8; }
  if (T.foot) { g.fillRect(9, H - 80, W - 18, 71); g.fillStyle = paper; F(68); g.textAlign = 'center'; let f = 68; while (g.measureText(T.foot).width > W - 50) F(f *= 0.95); ink(g, T.foot, W / 2, H - 80 + (71 - f) / 2 + 1); }
};
export function signAt(G, S, P, key, T, { w = 0.62, h = 0.62, dark = false, tag = false, gain = 1, post = false, r = 1.7, tint = null } = {}) {
  const q = w / h; const [cw, ch] = q > 3 ? [512, 128] : q > 1.5 ? [1024, 512] : [512, 512]; const mat = drawn(`tk-s-${key}`, cw, ch, 1, lay(T, dark), { mode: 1, once: true, letters: true, skin: [0, 0, 1] }); const f = make(); const d = tag ? 0.012 : 0.045;
  block(f, tag ? 'steel' : 'dark', P, w + 0.03, h + 0.03, d, { c: d / 2, r: 0.005, sh: tag ? 0.9 : 1.6, skip: 'n' }); if (!tag && rich()) for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) turned(f, 'chrome', (a, b, c) => P(i * (w / 2 + 0.003) + a, j * (h / 2 + 0.003) + b, c), [[d, 0.007], [d + 0.004, 0.005]], { axis: 'z', seg: 6, sh: 1, caps: '1' });
  const L = Object.assign([], { amb: 0.35 }); const back = mine(G, f, L); if (tint) back.tint = tint; S.items.push(back); const b = mesh(); b.quad(mat, P(-w / 2, -h / 2, d + 0.002), P(w / 2, -h / 2, d + 0.002), P(w / 2, h / 2, d + 0.002), P(-w / 2, h / 2, d + 0.002), { uv: [0, 0, 1, 1] }); const it = G.mesh(b, { tint: tint || [0.86, 0.96, 1], gain: gain * 1.35 }); S.items.push(it); /* bright enough that the paper hasn't got any dots in it */
  if (!tag) { const [o, n] = [P(0, 0, d), P(0, 0, d + 1)]; const l = Math.hypot(n[0] - o[0], n[2] - o[2]) || 1; (S.signs ||= []).push({ x: o[0], y: o[1], z: o[2], nx: (n[0] - o[0]) / l, nz: (n[2] - o[2]) / l, key, T, r }); /* (P can be flattened, so how long that is says nothing) */ } return it;
}

// ───────────────────────── the turnstile ─────────────────────────
// Three arms on a hub that leans over, so that one of them's always level and across the way. A third of the way around is one person, and there are four teeth in each third: it can't go back past one of them.
const TEETH = 4;
export function turnstile(G, S, x, z, { side = -1 } = {}) {
  const m = make(); const k = rich(); const P = at(x + side * 0.58, 0, z, side < 0 ? 0 : Math.PI); // its arms go toward +a
  const long = [[0, 0.262, 1.06, 0.05, 0.55], [0.06, 0.262, 1.06, 0.05, 0.75], [0.07, 0.25, 1.05, 0.05], [0.9, 0.25, 1.05, 0.05, 1.1], [0.905, 0.278, 1.09, 0.06, 0.6], [0.935, 0.278, 1.09, 0.06, 1.3], [0.95, 0.262, 1.07, 0.055, 1.5]]; molded(m, 'steel', P, long, { k: 3, sh: 0.95, caps: '1' });
  for (const [b, h] of [[0.2, 0.05], [0.72, 0.05]]) block(m, 'rubber', P, 0.012, h, 0.92, { a: -0.131, b, r: 0.004, sh: 2.6 }); for (const s of [-1, 1]) block(m, 'dark', P, 0.012, 0.44, 0.3, { a: s < 0 ? -0.128 : 0.128, b: 0.42, c: s * 0.26, r: 0.003, sh: 1.5 }); // the panels that come off
  // On top: where the ticket goes in, and where it comes out.
  for (const [c, l] of [[0.36, 0.05], [-0.3, 0.05]]) { block(m, 'chrome', P, 0.15, 0.012, 0.09, { b: 0.955, c, r: 0.004, sh: 1.4 }); m.box('black', ...P(0, 0.963, c), 0.1, 0.002, 0.012, { ry: side < 0 ? 0 : Math.PI, faces: 't' }); }
  // The hub. AX is the way that it leans: toward her and down.
  const AX = [1 / Math.sqrt(3), -Math.sqrt(2 / 3), 0]; const C = [0.165, 0.86, 0.02]; const hub = (a, b, c) => P(C[0] + a * -AX[1] + b * AX[0], C[1] + a * AX[0] + b * AX[1], C[2] + c); // b along the axle
  block(m, 'steel', P, 0.09, 0.26, 0.24, { a: 0.14, b: 0.84, c: 0.02, r: 0.02, sh: 1 }); turned(m, 'chrome', hub, [[-0.05, 0.085, 0.8], [0.0, 0.092], [0.012, 0.088]], { seg: k ? 20 : 10, sh: 1.2, caps: '1' });
  const arms = make(); const O = (a, b, c) => [a, b, c]; for (let i = 0; i < 3; i++) { const t = i / 3 * TAU; const [c, s] = [Math.cos(t), Math.sin(t)]; const q = Math.sqrt(2 / 3); const h = 1 / Math.sqrt(3); const R = (l) => [c * q * l, h * l, s * q * l]; /* around the axle, that's y in here */
    tubeOf(arms, 'steel', O, [R(0.02), R(0.1), R(0.3), R(0.5)], 0.0195, { sh: 2.6, n: k ? 10 : 6 }); tubeOf(arms, 'rubber', O, [R(0.5), R(0.545)], 0.0205, { sh: 3.4, n: k ? 10 : 6 }); turned(arms, 'steel', O, [[0.0, 0.034], [0.05, 0.032], [0.062, 0.02]].map(([y, r]) => [y, r]), { seg: 8, sh: 1 }); }
  turned(arms, 'steel', O, [[0.0, 0.068], [0.03, 0.064], [0.055, 0.045], [0.066, 0.02]], { seg: k ? 18 : 10, sh: 1.25, caps: '1' });
  const L = Object.assign([{ x: x + 0.5, y: 2.3, z: z + 1.3, i: 1.3, k: 0.3 }, { x: x - 0.4, y: 1.5, z: z - 2.6, i: 1.2, k: 0.2 }], { amb: 0.14 }); S.items.push(mine(G, m, L)); const it = G.mesh(bake(arms, Object.assign(L.map((l) => ({ ...l, i: l.i * 1.7 })), { amb: 0.34 })), { tint: PALE }); S.items.push(it);
  // An arrow that's lit when it's free, and a cross when it isn't.
  const sign = (on2, pts) => { const g = mesh(); for (const q of pts) g.quad('tk-plain', ...q.map(([a, c]) => P(a, 0.958, c)), { sh: 1 }); const o = G.mesh(g, { tint: [0.8, 0.95, 1], on: on2 }); S.items.push(o); return o; }; const V = side < 0 ? 1 : -1; const go = sign(true, [[[-0.012, 0.2], [0.012, 0.2], [0.012, 0.09], [-0.012, 0.09]], [[-0.045, 0.11], [0.045, 0.11], [0.002, 0.045], [-0.002, 0.045]]].map((q) => q.map(([a, c]) => [a, c * V]))); const no = sign(false, [[[-0.045, 0.16], [-0.03, 0.175], [0.045, 0.075], [0.03, 0.06]], [[0.03, 0.175], [0.045, 0.16], [-0.03, 0.06], [-0.045, 0.075]]].map((q) => q.map(([a, c]) => [a, c * V])));
  const T = { x, z, at: 0, turned: 0, by: false, vel: 0, extra: 0 }; const M0 = (() => { const o = P(...C); const [a, b, c] = [[-AX[1], AX[0], 0], [AX[0], AX[1], 0], [0, 0, 1]].map(([p, q, r]) => { const [u, v] = [P(p, q, r), P(0, 0, 0)]; return u.map((n, i) => n - v[i]); }); return new Float32Array([...a, 0, ...b, 0, ...c, 0, ...o, 1]); })(); const put = (t) => { it.m = mat4.mul(M0, mat4.at(0, 0, 0, t * V)); }; put(0);
  const back = solid(x - 0.44, x + 0.44, z + 0.1, z + 0.2); const bar = (on2) => { back.x = on2 ? x : 1e3; }; bar(false); S.walls.push(back); // a wall that's not there is a long way off: one that's 0 wide still stops her
  T.reset = (E) => { T.at = T.turned = 0; T.by = false; T.extra = 0; go.on = true; no.on = false; bar(false); put(0); E?.rewall?.(); };
  // How far around it is: as far as she's pushed it, and never back over a tooth. The last bit it does by itself, and it stops with a knock.
  T.step = (E, dt) => {
    const third = TAU / 3; if (!T.by) { const p = st(0.46, -0.3, E.cam.z - z) * (Math.abs(E.cam.x - x) < 0.6 ? 1 : 0); const tooth = Math.floor(T.at / third * TEETH + 1e-4); T.at = Math.max(tooth / TEETH * third, mix(T.at, p * third, 1 - Math.exp(-dt * 16))); const now = Math.floor(T.at / third * TEETH + 1e-4); if (now > tooth) snd.play('tankclick', { v: 0.55, pan: side * 0.4, rate: 0.96 + 0.05 * (now % 2) }); if (E.cam.z < z - 0.16 && p > 0.86) { T.by = true; bar(true); E.rewall(); go.on = false; no.on = true; snd.play('tankclack', { v: 0.6, pan: side * 0.4 }); E.V.body?.kick?.({ f: -0.03, roll: 0.02 }); } }
    else if (T.at < third) T.at = Math.min(third, T.at + dt * 5); E.C.slow = T.at > 0 && T.at < third ? 0.6 : 1; put(T.at + T.extra); // it's stiff
  };
  return T;
}

// ───────────────────────── water that's got out ─────────────────────────
// A puddle is what the light does along its edge. The rest of it's black.
export function puddle(m, x, z, r, seed = 1, y = 0.004, sh = 0.26) {
  const n = rich() ? 26 : 14; const R = (i) => r * (0.72 + 0.5 * noise(Math.cos(i / n * TAU) * 1.4 + 7, Math.sin(i / n * TAU) * 1.4 + 7, seed)); const p = (i, k) => [x + Math.cos(i / n * TAU) * R(i % n) * k, y, z + Math.sin(i / n * TAU) * R(i % n) * k * 0.72];
  for (let i = 0; i < n; i++) { const l = (j) => 0.34 + 0.5 * Math.max(0, Math.sin(j / n * TAU + 0.6)); m.tri('tk-wet', [x, y, z], p(i, 0.93), p(i + 1, 0.93), [x, z], p(i, 0.93).filter((_, q) => q !== 1), p(i + 1, 0.93).filter((_, q) => q !== 1), sh, UP); m.quad('tk-plain', p(i, 0.93), p(i + 1, 0.93), p(i + 1, 1), p(i, 1), { sh: [0.05, 0.05, l(i + 1), l(i)] }); }
}
// Rings on water, or where a drop's landed. ring(i, x, y, z, r, k): k is how much of it can be seen.
export function ringsOf(G, S, n, tint = PALE) { const g = mesh(); const N = 28; for (let i = 0; i < N; i++) { const p = (j, q) => [Math.cos(j / N * TAU) * q, 0, Math.sin(j / N * TAU) * q]; g.quad('tk-plain', p(i, 0.9), p(i + 1, 0.9), p(i + 1, 1), p(i, 1)); } const A = G.mesh(g); const l = Array.from({ length: n }, () => { const it = { ...A, tint, on: false }; S.items.push(it); return it; }); return (i, x, y, z, r, k) => { const it = l[i]; it.on = k > 0.03; if (it.on) { it.m = mat4.at(x, y, z, 0, 0, 0, r); it.gain = k; } }; }
// Drops that come down in the same places over and over again. list: [x, from, z, to, how many seconds apart]
export function drips(G, S, list, seed = 1) {
  if (!list.length) return () => {}; const r = dicer(seed + 611); const g = mesh(); skin(g, 'tk-plain', at(0, 0, 0), (u, v) => { const q = Math.sin(Math.PI * v) ** 0.8 * 0.006; return [Math.cos(u * TAU) * q, v * 0.05, Math.sin(u * TAU) * q]; }, 6, 4, { round: true }); const A = G.mesh(g); const ring = ringsOf(G, S, list.length);
  const D = list.map(([x, y0, z, y1, every], i) => { const it = { ...A, tint: PALE }; S.items.push(it); return { it, x, y0, z, y1, every, t: r() * every, i, hit: false }; });
  return (t, dt, E) => { for (const d of D) { d.t += dt; const fall = Math.sqrt((d.y0 - d.y1) / 4.9); const u = d.t; d.it.on = u < fall; if (u < fall) d.it.m = mat4.at(d.x, d.y0 - 4.9 * u * u, d.z); const q = (u - fall) / 0.7; ring(d.i, d.x, d.y1 + 0.006, d.z, 0.03 + 0.16 * Math.max(0, q), q > 0 && q < 1 ? 0.9 * (1 - q) : 0); if (u >= fall && !d.hit) { d.hit = true; if (E) { const far = dist(E.cam, d.x, d.z); snd.play('drip', { v: 0.5 / (1 + far * 0.35), pan: panOf(bearing(E.cam, d.x, d.z)), rate: 0.9 + 0.2 * r() }); } } if (u > d.every) { d.t = 0; d.hit = false; d.every = list[d.i][4] * (0.7 + 0.6 * r()); } } };
}

// ───────────────────────── the fish know first ─────────────────────────
// S.fear: { k: how much, 0 to 1, way: which way they're all looking (the same as cam.yaw), gone: 0 to 1 }. It's always a few seconds before anything happens, and it never happens without it.
// o: { when(E, S), way, leave, lead: how long before (4), last: how long after (5), do(E, S), then(E, S): when they've gone back to what they were doing }
export function omen(S, o) { S.fear ||= { k: 0, way: 0, gone: 0 }; (S.omens ||= []).push({ lead: 4, last: 5, ...o }); }
export function omens(E, S, dt) {
  const F = S.fear; if (!F) return; let on = null; for (const o of S.omens) { if (o.t == null) { if (!S.omens.some((q) => q.t != null && !q.over) && o.when(E, S)) { o.t = 0; F.way = typeof o.way === 'function' ? o.way(E, S) : o.way || 0; o.sign?.(E, S); } else continue; } if (o.over) continue; o.t += dt; on = o; if (!o.did && o.t > o.lead) { o.did = true; o.do(E, S); } if (o.t > o.lead + o.last) { o.over = true; on = null; o.then?.(E, S); } }
  const go = 1 - Math.exp(-dt * (still() ? 60 : 2.2)); F.k += ((on ? 1 : 0) - F.k) * go; F.gone += ((on?.leave ? 1 : 0) - F.gone) * (1 - Math.exp(-dt * (on ? 0.9 : 0.35)));
}
export const calmAgain = (S) => { if (S.fear) Object.assign(S.fear, { k: 0, gone: 0 }); for (const o of S.omens || []) { o.t = null; o.did = o.over = false; } };

// ───────────────────────── small things ─────────────────────────
// A label next to a window: what's in there, and that it's being fed.
export { body, tail, cast, on };
