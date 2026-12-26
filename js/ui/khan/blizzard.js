// Night 12, for outside_door.js: a blizzard, and a pump that she's got to find by listening for it (Agnes Khan's horror; docs/khan/HORROR16.md).
//
//   blizzard(spec) → N                       what nightOut wants to know
//   snowfield(G, ground, box, o) → [item]    the snow itself, in pieces, so only the ones in the picture are drawn. box: [x0, x1, z0, z1]
//   handPump(G, P) → { items, turn(k) }      a pump with a column of ice coming out of it. turn: how far down its handle is, -1 to 1
//
// She can see about as far as her own arm and a bit. The handle clanks every three seconds, and she can hear where it is once she stands still.
// For somebody who can't hear it, there's a small word at that side of the picture, and only while she's standing still.
// On the way there's a hollow that it isn't snowing in, pressed into the snow. There are three of them in a row, and she can see that once the storm's over. Nobody says anything about it.
// Past that the handle stops, and that's when she isn't allowed to stop. The others don't. They're all going the same way.
import { h } from '../dom.js';
import { snd } from './snd.js';
import { mat4 } from './gl.js';
import { mesh, seeded, person, bucket, hat, tree, onGround, ruin, fence } from './places.js';
import { at as hang, glove } from './models.js';
import { skin, turned, tubeOf, block, noise } from './shape.js';
import { gentle, clamp, ease, bearing, dist, free, panOf } from './view.js';

const TAU = Math.PI * 2; const mix = (a, b, k) => a + (b - a) * k;
export function snowfield(G, ground, [x0, x1, z0, z1], { step = 1.6, size = 24, S = 5, sh = () => 1, skip = null, mat = 'snow' } = {}) {
  const out = []; const nrm = (x, z) => { const e = 0.3; const a = ground(x - e, z) - ground(x + e, z); const b = ground(x, z - e) - ground(x, z + e); const k = Math.hypot(a, 2 * e, b); return [a / k, 2 * e / k, b / k]; }; const n = Math.round(size / step);
  for (let i0 = 0; x0 + i0 * step < x1 - 0.01; i0 += n) for (let j0 = 0; z0 + j0 * step < z1 - 0.01; j0 += n) {
    const m = mesh(); const l = m.list(mat); const pts = new Map(); const pt = (i, j) => { const k = i * 4096 + j; let p = pts.get(k); if (!p) { const [x, z] = [x0 + i * step, z0 + j * step]; pts.set(k, p = [x, ground(x, z), z, ...nrm(x, z), x / S, z / S, sh(x, z)]); } return p; }; let any = false;
    for (let i = i0; i < i0 + n && x0 + i * step < x1 - 0.01; i++) for (let j = j0; j < j0 + n && z0 + j * step < z1 - 0.01; j++) { if (skip?.(x0 + (i + 0.5) * step, z0 + (j + 0.5) * step)) continue; any = true; const [a, b, c, d] = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)]; l.push(...d, ...c, ...b, ...d, ...b, ...a); }
    if (any) out.push(G.mesh(m));
  }
  return out;
}

export function handPump(G, P) {
  const m = mesh(); turned(m, 'iron', P, [[-0.1, 0.27], [0.035, 0.265], [0.05, 0.2], [0.085, 0.135], [0.13, 0.115], [0.2, 0.102], [0.62, 0.098], [0.64, 0.112], [0.67, 0.112], [0.69, 0.098], [1.0, 0.096], [1.02, 0.128], [1.06, 0.13], [1.075, 0.1], [1.25, 0.1], [1.27, 0.14], [1.32, 0.142], [1.34, 0.11], [1.41, 0.072], [1.45, 0.05], [1.47, 0.052], [1.5, 0.02]], { seg: 16, sh: 2.7, caps: '1', wob: 0.02 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; turned(m, 'iron', P, [[0.03, 0.021], [0.056, 0.02], [0.062, 0.011]], { a: Math.cos(a) * 0.222, c: Math.sin(a) * 0.222, seg: 6, sh: 3, caps: '1' }); }
  // The spout, and what's come out of it since.
  tubeOf(m, 'iron', P, [[0.07, 1.13, 0], [0.2, 1.17, 0], [0.33, 1.165, 0], [0.43, 1.11, 0], [0.475, 1.02, 0], [0.48, 0.95, 0]], 0.047, { n: 10, sh: 2.4 }); turned(m, 'iron', P, [[0.93, 0.05], [0.935, 0.06], [0.965, 0.06], [0.97, 0.048]], { a: 0.48, seg: 12, sh: 2.8 });
  turned(m, 'ice', P, [[-0.05, 0.46], [0.02, 0.36, 0.7], [0.07, 0.25], [0.16, 0.17], [0.3, 0.125], [0.46, 0.115], [0.6, 0.092], [0.76, 0.088], [0.9, 0.062], [0.96, 0.05]], { a: 0.485, seg: 18, sh: 1.05, wob: 0.34, seed: 3 });
  for (const [a, c, l, r] of [[0.21, 0.012, 0.2, 0.017], [0.27, -0.015, 0.34, 0.022], [0.335, 0.01, 0.27, 0.02], [0.39, -0.01, 0.42, 0.025], [0.43, 0.035, 0.3, 0.018], [0.52, 0.03, 0.36, 0.02], [0.53, -0.03, 0.24, 0.016]]) turned(m, 'ice', P, [[1.135 - l, 0.002], [1.135 - l * 0.7, r * 0.45], [1.135 - l * 0.35, r * 0.75], [1.135, r]], { a, c, seg: 7, sh: 1.15, wob: 0.2, seed: Math.round(l * 100) });
  // Ice all over the ground, that's run out and frozen again a hundred times.
  skin(m, 'ice', P, (u, v) => { const a = u * TAU; const e = 0.74 + 0.42 * noise(Math.cos(a) * 1.6 + 4, Math.sin(a) * 1.6 + 4, 7); const r = v * 1.75 * e; return [0.32 + r * Math.cos(a), 0.17 * (1 - v) ** 1.5 + 0.055 * (1 - v * v) + 0.02 * noise(r * 6 + a, a * 3, 9) - 0.045 * v ** 6, 0.12 + r * Math.sin(a)]; }, 30, 9, { round: true, sh: (u, v) => 0.95 - 0.25 * v });
  skin(m, 'snow', P, (u, v) => { const a = u * TAU; const r = 0.115 * (1 - v ** 2.2); return [r * Math.cos(a), 1.33 + 0.02 + 0.17 * v ** 0.8, r * Math.sin(a)]; }, 12, 4, { round: true }); skin(m, 'snow', P, (u, v) => { const t = v * Math.PI; return [mix(0.1, 0.42, u), 1.205 - 0.09 * u ** 3 + 0.035 * Math.sin(t), 0.037 * Math.cos(t)]; }, 8, 4);
  const arm = mesh(); const A = (a, b, c) => [a, b, c]; tubeOf(arm, 'iron', A, [[0.16, 0.015, 0], [0, 0.02, 0], [-0.22, 0.075, 0], [-0.5, 0.055, 0], [-0.78, -0.07, 0], [-0.98, -0.24, 0]], 0.021, { n: 8, sh: 3 }); turned(arm, 'iron', A, [[-0.032, 0.032], [0.032, 0.032]], { axis: 'z', seg: 10, sh: 3.2, caps: '01' }); turned(arm, 'iron', A, [[-0.05, 0.012], [-0.03, 0.026], [0, 0.031], [0.03, 0.024], [0.045, 0.01]], { axis: 'x', a: -1.0, b: -0.255, seg: 8, sh: 3, caps: '01' }); skin(arm, 'snow', A, (u, v) => { const x = mix(-0.7, -0.12, u); const y = 0.02 + 0.055 * Math.sin((x + 0.0) * -3.6) - 0.12 * Math.max(0, -x - 0.45) ** 1.4; return [x, y + 0.017 + 0.02 * Math.sin(v * Math.PI), 0.02 * Math.cos(v * Math.PI)]; }, 12, 4);
  const O = P(-0.1, 1.31, 0); const X = P(0.9, 1.31, 0); const ry = Math.atan2(-(X[2] - O[2]), X[0] - O[0]); const handle = G.mesh(arm); const turn = (k) => { handle.m = mat4.at(O[0], O[1], O[2], ry, 0, k * 0.42); }; turn(0); for (const s of [-1, 1]) block(m, 'iron', P, 0.05, 0.16, 0.014, { a: -0.1, b: 1.3, c: s * 0.042, sh: 2.6, r: 0.004 }); return { items: [G.mesh(m), handle], turn };
}

// Sheets that have frozen on the line. The wind froze them the way they were blowing.
function washing(m, P, w, l) {
  for (const s of [-1, 1]) { block(m, 'wood', P, 0.11, 2.3, 0.11, { a: s * (w / 2 + 0.25), b: 1.0, sh: 0.9, foot: 0.6, worn: 1, r: 0.012, seed: s + 2 }); skin(m, 'snow', (a, b, c) => P(a + s * (w / 2 + 0.25), b + 2.15, c), (u, v) => { const t = u * TAU; const r = 0.075 * (1 - v * v); return [r * Math.cos(t), 0.07 * v, r * Math.sin(t)]; }, 10, 3, { round: true }); }
  const line = (t) => 2.02 - 0.2 * Math.sin(Math.PI * t); tubeOf(m, 'rope', P, Array.from({ length: 15 }, (_, i) => [mix(-w / 2 - 0.2, w / 2 + 0.2, i / 14), line(i / 14), 0]), 0.007, { n: 4, sh: 1.4 });
  const out = []; let x = -w / 2 + 0.35; let i = 0; for (const [sw, sh] of l) { const c = x + sw / 2; const T = (a) => line((a + w / 2) / w); const lean = 0.5 + 0.12 * noise(i * 3, 1, 4); const f = (u, v) => { const a = c + (u - 0.5) * sw; const y = v * sh; const fold = 0.04 * Math.sin(u * 13 + i * 2 + 1.4 * v) * v + 0.05 * noise(u * 3 + i * 5, v * 2, 3) * v; return [a + 0.03 * v * Math.sin(i * 7), T(a) - y * Math.cos(lean * v) + 0.01, 0.012 + y * Math.sin(lean * v) + fold]; };
    skin(m, 'linen', P, f, 16, 12, { sh: (u, v) => 1.0 + 0.28 * Math.sin(u * 13 + i * 2 + 1.4 * v + 0.9) - 0.12 * v }); skin(m, 'ice', P, (u, v) => { const q = f(u, 1); return [q[0], q[1] - v * (0.02 + 0.15 * noise(u * 14 + i, 2, 5) ** 3), q[2]]; }, 22, 1, { sh: 1.2 }); skin(m, 'snow', P, (u, v) => { const a = c + (u - 0.5) * sw; return [a, T(a) + 0.012 + 0.028 * Math.sin(v * Math.PI) * Math.min(1, u * 9, (1 - u) * 9), 0.022 * Math.cos(v * Math.PI)]; }, 10, 3); out.push([c, sw]); x += sw + 0.72; i += 1; }
  return out;
}

const PUMP = [-45, -111]; const LINE = [-9.5, -25, 0.42]; const STILL = 0.7; const STORM = { snow: 5200, blow: [-6.4, -0.9, 2.6], fog: 0.6, haze: 0.2, dark: 0, wind: 0.62, glim: 0.95, high: 1 }; const AFTER = { snow: 420, blow: [-0.2, 0, 0.1], fog: 0.02, haze: 0.14, dark: 0, wind: 0.05, glim: 0.16, high: 0 };
// The hollows: where the middle is, and which way they go. a is along one, c is across it. dip: how many meters she is from its edge, on the inside.
const HOLLOW = { a: 13, ry: 0.388 }; const TRACK = [[-17, -41.7], [14.6, -54.8], [-48.6, -28.6]]; const [HC, HS] = [Math.cos(HOLLOW.ry), Math.sin(HOLLOW.ry)]; const along = (i, x, z) => { const [dx, dz] = [x - TRACK[i][0], z - TRACK[i][1]]; return [HC * dx - HS * dz, HS * dx + HC * dz]; };
const wide = (a) => 6.1 + 0.9 * Math.cos(a * 0.36 + 0.5); const dip = (i, x, z) => { const [a, c] = along(i, x, z); const w = wide(a); return (1 - (Math.abs(a / HOLLOW.a) ** 3.4 + Math.abs(c / w) ** 3.4) ** (1 / 3.4)) * w; };
// What's been pushed up around it.
function rim(G, i, ground) {
  const m = mesh(); skin(m, 'snow', (x, y, z) => [x, y, z], (u, v) => { const t = u * TAU; let [lo, hi] = [0, 20]; const [ca, cc] = [Math.cos(t), Math.sin(t)]; const at = (q) => [TRACK[i][0] + HC * ca * q + HS * cc * q, TRACK[i][1] - HS * ca * q + HC * cc * q]; for (let k = 0; k < 18; k++) { const q = (lo + hi) / 2; if (dip(i, ...at(q)) > 0) lo = q; else hi = q; } const [x, z] = at(lo - 0.55 + v * 1.75); const l = 0.6 + 0.8 * noise(ca * 9 + i * 7, cc * 9, 4); return [x, ground(x, z) - 0.06 + 0.33 * l * Math.sin(Math.PI * Math.min(1, v * 1.02)) ** 1.3 * (1 - 0.35 * v), z]; }, 96, 7, { round: true, sh: 1.04 }); return G.mesh(m);
}

export function blizzard(spec = {}) {
  const T = { clank: 2, swing: 0, still: 0, best: 1e9, since: 0, walkers: [], next: 0, rule: false, ring: null, phase: 'storm', storm: 0, crowd: false, lull: null, tick: 0, word: null, seen: 0 }; const words = spec.lines || {};
  const place = (E) => {
    const { G } = E; const r = seeded(1212); const plain = (x, z) => 0.11 * Math.sin(x * 0.31) * Math.cos(z * 0.27) + 0.05 * Math.sin(x * 0.9 + z * 0.7) + 0.09 * Math.sin(x * 0.11 + 1) * Math.sin(z * 0.13); const ground = (x, z) => { let y = plain(x, z); for (let i = 0; i < 3; i++) if (Math.abs(x - TRACK[i][0]) < 15 && Math.abs(z - TRACK[i][1]) < 13) { const q = dip(i, x, z); if (q > -0.4) y = mix(y, y * 0.3 - 0.42, ease((q + 0.4) / 1.3)); } return y; }; const items = [...snowfield(G, ground, [-78, 36, -151, 20], { step: 1.9, size: 28.5 }), ...TRACK.map((_, i) => rim(G, i, ground))]; const walls = [];
    const one = (fn) => { const m = mesh(); fn(m); items.push(G.mesh(m)); walls.push(...m.walls); }; const [px, pz] = PUMP;
    onGround(ground, () => {
      for (const [x, z, ry, w, d] of [[-4, -72, 0.3, 6, 5], [-45, -55, -0.35, 7, 5], [-26, -123, 0.12, 6, 6], [12, -34, -0.2, 5.5, 6], [-66, -119, 0.5, 6, 5]]) one((m) => ruin(m, r, x, z, ry, w, d));
      one((m) => fence(m, 6, -14, -4.5, -19.5, r, { broken: 0.15 })); one((m) => fence(m, -33, -27, -33, -42, r, { broken: 0.3 })); one((m) => { tree(m, -18.5, ground(-18.5, -63) - 0.1, -63, 1.5, r); m.walls.push({ x: -18.5, z: -63, hw: 0.16, hd: 0.16, ry: 0 }); }); one((m) => { tree(m, 5, ground(5, -76) - 0.1, -76, 1.3, r); m.walls.push({ x: 5, z: -76, hw: 0.16, hd: 0.16, ry: 0 }); }); one((m) => { tree(m, -48, ground(-48, -87) - 0.1, -87, 1.4, r); m.walls.push({ x: -48, z: -87, hw: 0.16, hd: 0.16, ry: 0 }); });
      for (const [a, b, c, d] of [[-76, 9, 34, 9], [-76, -147, 34, -147], [-76, -147, -76, 9], [34, -147, 34, 9]]) one((m) => fence(m, a, b, c, d, r, { broken: 0.12, ends: a !== c }));
    });
    one((m) => { const [x, z, ry] = LINE; const P = hang(x, ground(x, z), z, ry); for (const [a, w] of washing(m, P, 8.4, [[1.5, 1.45], [1.35, 1.5], [0.72, 1.05], [1.5, 1.4]])) { const q = P(a, 0, 0.25); m.walls.push({ x: q[0], z: q[2], hw: w / 2 - 0.05, hd: 0.2, ry }); } for (const s of [-1, 1]) { const q = P(s * 4.45, 0, 0); m.walls.push({ x: q[0], z: q[2], hw: 0.08, hd: 0.08, ry }); } const q = P(1.4, 0, 1.1); glove(m, q[0], ground(q[0], q[2]) + 0.01, q[2], 0.6, { sh: 0.75, k: 1.2 }); });
    // The pump, and what's around it. ran: every footprint there is, all of them going in.
    const py = ground(px, pz); const pump = handPump(G, hang(px, py, pz, 0.35)); items.push(...pump.items); walls.push({ x: px, z: pz, hw: 0.22, hd: 0.22, ry: 0 });
    const that = mesh(); for (const [a, b, q] of [[2.0, 0.5, 0], [-1.9, -0.6, 1], [0.2, 2.5, 0], [-2.3, 1.5, 0], [1.1, -1.9, 1], [2.9, 1.8, 0], [-0.9, -2.4, 0], [-1.3, 2.9, 1], [3.3, -0.6, 1]]) { const [x, z] = [px + a, pz + b]; bucket(that, x, ground(x, z) - 0.01, z, 0.14 + 0.02 * Math.abs(Math.sin(a * 7)), { tip: q ? 1.4 : 0, ry: a * 5 }); } for (const [a, b] of [[1.6, 2.1], [-1.5, 1.8], [0.9, 1.6], [2.6, -1.0], [-2.7, 0.3], [-0.3, 1.5]]) hat(that, px + a, ground(px + a, pz + b), pz + b, a * 3); const then = G.mesh(that, { on: false });
    const ran = G.prints(1100, 'boot'); ran.on = false; for (let i = 0; i < 38; i++) { const a = i / 38 * TAU + r() * 0.14; let q = 6 + r() * 6.5; const stop = 1.35 + r() * 0.7; let side = 1; const small = i % 5 === 0 ? 0.68 : 1; while (q > stop) { const x = px + Math.cos(a) * q - Math.sin(a) * side * 0.11; const z = pz + Math.sin(a) * q + Math.cos(a) * side * 0.11; ran.add(x, ground(x, z) + 0.03, z, a - Math.PI / 2, 0.14 * small, 0.34 * small, side < 0); side = -side; q -= 0.62 * (0.9 + 0.2 * r()); } }
    const who = Array.from({ length: 11 }, (_, i) => person(G, { w: 0.5 + 0.05 * (i % 4), h: 1.52 + 0.07 * ((i * 3) % 5), on: false })); const crowd = Array.from({ length: 20 }, (_, i) => { const p = person(G, { w: 0.46 + 0.05 * (i % 4), h: i % 6 === 2 ? 1.1 : 1.5 + 0.07 * ((i * 3) % 5), on: false }); const a = i * 2.39996; const q = 1.5 + 0.42 * Math.sqrt(i) * 1.25; const [x, z] = [px + Math.cos(a) * q, pz + Math.sin(a) * q]; p.face = [x, ground(x, z) - 0.03, z]; return p; });
    items.push(then, ran, ...who, ...crowd); Object.assign(T, { pump, who, all: crowd });
    return { items, walls, ground, lights: [], bounds: [-75.4, 33.4, -146.4, 8.4], env: { amb: 0.075, fogK: STORM.fog, fogC: STORM.haze, fogS: 0.03, snow: STORM.snow, sky: true, curve: 0.75, lift: 0.7 }, out: { x: 0, z: 0, ry: 0 }, table: { x: 1.75, z: -2.35, ry: -0.42 }, aim: [px + 0.2, pz], stand: [px + 1.6, pz + 4.2], then(fn) { const was = [then.on, ran.on]; then.on = ran.on = true; try { return fn(); } finally { [then.on, ran.on] = was; } }, stay() { then.on = ran.on = true; } };
  };

  // ── the handle ──
  const word = (W, b, near) => {
    const { root } = W.E; const a = clamp(b, -1.35, 1.35); const el = h('div.village-clank', { 'aria-hidden': 'true', style: { left: `${50 + 43 * Math.sin(a) / Math.sin(1.35)}%`, fontSize: `${Math.round(15 + 17 * near)}px` } }, Math.abs(b) > 2.2 ? 'clank, behind you' : 'clank'); root.append(el); setTimeout(() => el.remove(), 1900);
  };
  const handle = (W, dt, on, loud = 1) => {
    const { cam } = W.E; const [px, pz] = PUMP; const d = dist(cam, px, pz); const b = bearing(cam, px, pz); T.clank -= dt;
    if (on && T.clank <= 0) { T.clank = 3.1; T.swing = 1; const still = T.still > STILL; const v = clamp(5.5 / (4 + d * 0.32), 0.12, 0.95) * (still ? 1 : T.phase === 'storm' ? 0.2 : 0.7) * loud; snd.play('pump', { v, pan: panOf(b), far: d > 26 || !still && d > 9 }); if (still && T.phase === 'storm') word(W, b, clamp(1 - d / 125, 0, 1)); }
    T.swing = Math.max(0, T.swing - dt / 1.7); T.pump.turn(Math.sin(ease(1 - T.swing) * TAU) * (T.swing > 0 ? 1 : 0));
  };

  // ── the others ──
  // They come past her from behind, on both sides, and they go where the pump is. They don't look at her, and they don't make a sound.
  const walkers = (W, dt, on) => {
    const { cam, calm } = W.E; const [px, pz] = PUMP; const G = W.P.ground; T.next -= dt;
    if (on && T.next <= 0) { const p = T.who.find((q) => !q.on); if (p) { T.next = 0.8 + Math.random() * 1.1; T.side = -(T.side || 1); const to = Math.atan2(px - cam.x, -(pz - cam.z)); const off = T.side * (1.25 + Math.random() * 1.7); const back = -3.6; const x = cam.x + Math.sin(to) * back + Math.cos(to) * off; const z = cam.z - Math.cos(to) * back + Math.sin(to) * off; if (free(x, z, W.E.cur.walls, 0.3)) Object.assign(p, { on: true, gone: 1, x, z, v: 2.25 + Math.random() * 0.6, off, ph: Math.random() * 6 }); } }
    for (const p of T.who) { if (!p.on || p.ring) continue; const to = Math.atan2(px + p.off * 0.35 - p.x, -(pz - p.z)); p.x += Math.sin(to) * p.v * dt; p.z -= Math.cos(to) * p.v * dt; p.ph += dt * 5.4; p.face = [p.x, G(p.x, p.z) - 0.03 + (calm ? 0 : 0.018 * Math.abs(Math.sin(p.ph))), p.z]; const d = dist(cam, p.x, p.z); p.gone = Math.max(ease((d - 3.3) / 3.2), ease((6.5 - dist(p, px, pz)) / 2.6)); if (d > 9.5 || dist(p, px, pz) < 2.6) p.on = false; }
  };
  // She stopped. They've stopped as well, all the way around her, and there's a gap that she can get out through.
  // Where it isn't snowing. It's as big as the hollow, and after a while it goes on, the way that the hollows go, and then it's snowing on her again.
  const lull = (W, dt) => {
    const { E } = W; const { cam } = E; let L = T.lull; if (!L) { if (T.rule || dip(0, cam.x, cam.z) < 0.5) return; L = T.lull = { t: 0, k: 0, off: 0, v: 0, lamp: false }; } if (L.over) return; L.t += dt; const [a, c] = along(0, cam.x, cam.z);
    if (L.t > 15 || (L.t > 2 && dip(0, cam.x, cam.z) < -1.5)) { L.v = Math.min(8, L.v + dt * 2.2); L.off += L.v * dt; } const in1 = Math.abs(a - L.off) < HOLLOW.a - 0.6 && Math.abs(c) < 6; L.k = clamp(L.k + (in1 ? dt / 1.5 : -dt / 1.1), 0, 1); const k = ease(L.k); const w = W.weather;
    W.keep = { x: TRACK[0][0] + HC * L.off, z: TRACK[0][1] - HS * L.off, ry: HOLLOW.ry, hw: HOLLOW.a - 0.8, hd: 5.9 }; w.fog = Math.exp(mix(Math.log(w.fog), Math.log(0.085), k)); w.haze = mix(STORM.haze, 0.075, k); w.high = 1 - k; w.wind = mix(w.wind, 0.012, k); if (k > 0.25) E.scene.env.sky = false;
    // Eejee's light goes up to have a look, and there's nothing that it could shine on.
    if (in1 && L.t > 3 && L.t < 10.5) { W.lamp.to = [cam.x, cam.y + 4.2, cam.z]; W.lamp.k = 0.9; W.lamp.i = 2; L.lamp = true; } else if (L.lamp) { L.lamp = false; W.lamp.to = null; W.lamp.k = 1.3; W.lamp.i = 1.4; }
    if (L.off > 60) { L.over = true; W.keep = null; Object.assign(w, { haze: STORM.haze, high: 1 }); }
  };
  const ring = (W) => {
    const { cam } = W.E; const G = W.P.ground; const [px, pz] = PUMP; for (const p of T.who) p.on = false;
    // And she isn't where she was. There's nothing out here that she could tell it by.
    const d = dist(cam, px, pz); const a = Math.atan2(cam.x - px, cam.z - pz) + (Math.random() < 0.5 ? 1 : -1) * 0.5; for (const [q, w] of [[d + 13, 0], [d + 9, 0.3], [d + 5, -0.4], [d, 0]]) { const x = px + Math.sin(a + w) * q; const z = pz + Math.cos(a + w) * q; if (free(x, z, W.E.cur.walls, 2.6) && x > -72 && x < 30 && z < 4 && z > -141 && dip(0, x, z) < -2) { cam.x = x; cam.z = z; break; } } W.S.last = null;
    if (gentle()) return; const n = 9; for (let i = 0; i < n; i++) { const p = T.who[i]; const t = cam.yaw + 0.62 + (i / (n - 1)) * (TAU - 1.24); const q = 1.35 + 0.35 * noise(i * 3, 2, 5); const x = cam.x + Math.sin(t) * q; const z = cam.z - Math.cos(t) * q; Object.assign(p, { on: true, gone: 0, ring: true, x, z, face: [x, G(x, z) - 0.03, z] }); } T.ring = { t: 0, x: cam.x, z: cam.z };
  };

  return {
    label: 'a village in a blizzard.', place, camera: { near: 7, flash: 0.8, round: true, alt: 'A picture of a water pump in the snow. There are buckets and hats all around it, and a lot of footprints.', env: { fogK: 0.03, fogC: 0.12, dark: 0 }, long: 5200, wrong: (W) => (dist(W.E.cam, ...PUMP) < 1 ? 'You’re too close to it.' : 'It’s snow.') },
    begin(W) { Object.assign(W.weather, STORM, { blow: [...STORM.blow] }); W.pace = 0.8; snd.ready('pump', 'creak'); },
    out(W) { if (words.out) W.say(words.out); W.people([]); },
    laid(W) { T.since = W.E.t; T.t0 = W.E.t; T.clank = 3.4; W.camera(false); T.told = 0; },
    step(W, dt, now) {
      const { E } = W; const { cam, C } = E; const [px, pz] = PUMP; const d = dist(cam, px, pz); T.still = C.f || C.s ? 0 : T.still + dt; if (W.at === 'out') { gusts(W, now); return; }
      if (W.at === 'laid') {
        gusts(W, now); const t = E.t - T.t0; if (t > 3.6) W.once('hear', 'Something’s clanking out there. You can only hear where it is when you stand still.', { ms: 7600 });
        // Halfway there the pump stops, and she mustn't.
        lull(W, dt); const calm = T.lull && !T.lull.over && T.lull.k > 0; if (!T.rule && !calm && ((d < 52 && t > 32) || t > 150) && d > 15 && !W.held && C.f) { T.rule = true; T.phase = 'rule'; T.next = 1.6; W.ask('stop', { secs: 21, until: () => dist(cam, px, pz) < 8 || W.R.on && E.t - T.asked > 21, broken: () => { ring(W); T.phase = 'storm'; T.clank = 7; }, kept: () => { T.phase = 'storm'; T.clank = 1.2; T.best = 1e9; T.since = E.t; } }); T.asked = E.t; }
        handle(W, dt, T.phase === 'storm' && d > 2.8); walkers(W, dt, T.phase === 'rule' && !gentle() && E.t - T.asked > 1.5); if (T.ring) standing(W, dt);
        const sheet = dist(cam, LINE[0], LINE[1]); if (sheet < 3.6 && !T.creak) { T.creak = true; snd.play('creak', { v: 0.35, rate: 0.8, pan: panOf(bearing(cam, LINE[0], LINE[1])) }); }
        W.camera(d < 11 && T.phase !== 'rule' && !T.ring); if (d < 7) W.once('pump', words.pump || 'They want a picture of it.');
        if (d < T.best - 5) { T.best = d; T.since = E.t; } if (E.t - T.since > 34 && T.phase === 'storm' && !W.held) { T.since = E.t; const b = bearing(cam, px, pz); const a = Math.abs(b); W.say(`It’s coming from ${a < 0.6 ? 'straight ahead' : a > 2.4 ? 'behind you' : b < 0 ? 'your left' : 'your right'}.`); }
        return;
      }
      if (W.at === 'took' || W.at === 'home') {
        W.keep = null; W.door.glow = 0.55;
        // It's blown over, and she can see how far she's come.
        T.storm = Math.min(1, T.storm + dt / 8); const k = ease(T.storm); const w = W.weather; const S = STORM; const A = AFTER; for (const q of ['fog', 'haze', 'wind', 'glim', 'high']) w[q] = q === 'fog' ? Math.exp(mix(Math.log(S.fog), Math.log(A.fog), k)) : mix(S[q], A[q], k); w.snow = Math.round(mix(S.snow, A.snow, k)); w.blow = S.blow.map((v, i) => mix(v, A.blow[i], ease(T.storm * 1.4))); W.pace = mix(0.8, 1, k); T.phase = 'after';
        if (W.at === 'took' && W.t > 4.6) W.door.open(); if (W.t > 2.2 && W.at === 'took' && words.after) W.once('after', words.after, { ms: 6000 });
        // It starts again once she's walking away from it. If she looks around, they're all there.
        const b = Math.abs(bearing(cam, px, pz)); if (!T.crowd && d > 19 && b > 1.5 && !gentle()) { T.crowd = true; T.clank = 2.6; for (const p of T.all) p.on = true; W.people([]); } handle(W, dt, T.crowd && d > 14, 0.9); if (T.crowd && d < 14 && b < 1.4 && T.all[0].on) { W.blink(0.5); for (const p of T.all) p.on = false; }
      }
    },
    took() {},
    test: T,
  };
  function gusts(W, now) { const k = W.E.calm ? 1 : 0.86 + 0.2 * Math.sin(now * 0.00043) + 0.12 * Math.sin(now * 0.0011 + 1); W.weather.blow = STORM.blow.map((v) => v * k); W.weather.wind = STORM.wind * (0.55 + 0.5 * k) * (T.phase === 'rule' ? 0.75 : T.still > STILL ? 0.8 : 1); W.weather.fog = STORM.fog * (T.phase === 'rule' ? 0.86 : 1); }
  function standing(W, dt) { const { cam } = W.E; T.ring.t += dt; const far = dist(cam, T.ring.x, T.ring.z); if (T.ring.t > 4.4 && (far > 1.9 || T.ring.t > 11)) { W.blink(0.55); for (const p of T.who) { p.on = false; p.ring = false; } T.ring = null; T.since = W.E.t; T.best = 1e9; } }
}
