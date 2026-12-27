// The ladder up to the sea (sea.js; docs/khan/HORROR18.md): the storage room under the roof, the shaft that goes up from it, what she climbs with, and the hatch at the top.
//
//   store(G, seed)  → seg          the storage room, with the shaft over it. S.climb: her on that ladder (climber)
//   shaft(m, f, P, b0, b1)         boards on all four sides. P: its middle, right under the hatch, and the ladder's on the side that's away from +c. b0, b1: from how far down to how far up
//   lid(G, P)       → { items, set(k), grit }     the hatch. k: 0 when it's shut, 1 when it's lying on its back
//   climber(G, { o, u, n, ry, hi })   → { items, p, busy, go(E, dt, want), place(E), let() }     o: the middle of rung 0, u: which way the ladder goes ([up, back]), n: which way she's leaning away from it. p: which rung she's standing on
//   rain(G, P, o)   → { items, step(t) }          drops that fall past her
//   hatchway(G, S, x, d, o)        the hatch from the other side, in the sand, with the shaft under it          drainway(G, S)     the ladder in the drain. S: beach()
import { snd } from '../snd.js';
import { mat4 } from '../gl.js';
import { mesh } from '../places.js';
import { at } from '../models.js';
import { block, noise, tubeOf } from '../shape.js';
import { make, on, bent } from '../gear.js';
import { bulbAt, pailAt } from '../fittings.js';
import { leaf, doorway, DW, DH } from '../halls.js';
import * as I from '../indoors.js';
import { level } from '../light.js';
import { clamp, wrap } from '../view.js';
import { TAU, fr, mix, st, dicer, sheet, solid, stuff, nz, h2 } from './tank_kit.js';
import { materials, FLOW, run, wade } from './sea_beach.js';

snd.add({
  seastep: { file: 'sea18', v: 0.8, takes: [[0.05, 0.434], [0.604, 0.46], [1.184, 0.449], [1.753, 0.439], [2.312, 0.384], [2.816, 0.389], [3.325, 0.454]] }, seahatch: { file: 'sea18', v: 0.8, takes: [[3.899, 1.5], [5.519, 1.0], [6.639, 1.25]] },
  seasand: { file: 'sea18', v: 0.8, takes: [[8.009, 4.458]] }, seapour: { file: 'sea18', v: 0.8, takes: [[12.587, 5]], loop: [12.687, 17.487] }, sealap: { file: 'sea18', v: 0.8, takes: [[17.887, 17]], loop: [17.987, 34.787] },
});
// GAP: from one rung to the next. HH: how far the hatch is over the floor of the storage room, and the last rung's 22 cm under it. BACK: how far the ladder is from the middle of the shaft.
export const GAP = 0.28; const TOP = 0.22; const N = 22; export const HH = TOP + GAP * N; export const BACK = 0.33; const HALF = 0.45;

// ───────────────────────── her hands ─────────────────────────
// A hand on a rung that goes through 0, 0, 0 along x. She's at +c. s: 1 for the right one. grip: her fingers are around it, and otherwise they're on their way there.
function hand(s, grip) {
  const m = make(); const P = (a, b, c) => [a * s, b, c]; const skin = 'sea-skin'; const back = [[0, 0.029, 0.021, 0.041, 0.0115], [0, 0.022, 0.037, 0.0435, 0.0135], [0, 0.002, 0.058, 0.0425, 0.0155], [0.002, -0.024, 0.08, 0.036, 0.0165], [0.003, -0.045, 0.1, 0.0275, 0.0175], [0.003, -0.075, 0.13, 0.0265, 0.019]];
  m.loft(skin, back.map(([a, b, c, w, t], i) => { const [p, q] = [back[Math.max(0, i - 1)], back[Math.min(back.length - 1, i + 1)]]; const l = Math.hypot(q[1] - p[1], q[2] - p[2]); const [ny, nz2] = [(q[2] - p[2]) / l, -(q[1] - p[1]) / l]; return Array.from({ length: 14 }, (_, k) => { const e = k / 14 * TAU; const o = Math.sin(e) * t * (1 + (i < 2 ? 0.1 * Math.cos(Math.cos(e) * 12) : 0)); return P(a + Math.cos(e) * w, b + ny * o, c + nz2 * o); }); }), { sh: [0.95, 1.05, 1, 0.95, 0.9, 0.7], ends: '0' });
  [[-0.0315, 0.94, 0.0088], [-0.0102, 1.02, 0.0093], [0.0112, 1, 0.009], [0.0315, 0.85, 0.0079]].forEach(([a, l, r], i) => {
    const lean = (i - 1.5) * 0.0025; const pts = grip ? [[a, 0.024, 0.03], [a + lean, 0.0345, 0.012], [a + lean, 0.0335, -0.008], [a + lean, 0.021, -0.0255], [a + lean, 0.001, -0.0295], [a + lean, -0.0155 * l, -0.021]] : [[a, 0.024, 0.03], [a + lean, 0.037, 0.01], [a + 2 * lean, 0.046 * l, -0.014], [a + 3 * lean, 0.047 * l, -0.036 * l], [a + 3 * lean, 0.04 * l, -0.054 * l]];
    tubeOf(m, skin, P, pts, r, { n: 9, sh: 1.05, taper: (t) => (t > 0.97 ? 0.55 : 1.06 - 0.16 * t + 0.07 * Math.max(0, Math.cos((t * 3 - 0.75) * TAU))) }); const [p, q] = pts.slice(-2); m.loft(skin, [[0, 0.8], [0.35, 0.62], [0.55, 0.2]].map(([k, w]) => Array.from({ length: 7 }, (_, e) => { const t = e / 7 * TAU; return P(q[0] + Math.cos(t) * r * w, q[1] + (q[1] - p[1]) * k * 0.4 + Math.sin(t) * r * w * 0.7, q[2] + (q[2] - p[2]) * k * 0.4 + Math.sin(t) * r * w * 0.7); })), { sh: 0.95, ends: '1' });
  });
  tubeOf(m, skin, P, grip ? [[-0.026, -0.018, 0.072], [-0.045, -0.018, 0.052], [-0.053, -0.027, 0.026], [-0.045, -0.032, 0.004], [-0.034, -0.03, -0.011]] : [[-0.026, -0.018, 0.072], [-0.047, -0.012, 0.052], [-0.06, -0.006, 0.028], [-0.064, -0.002, 0.008], [-0.065, 0.001, -0.004]], 0.0108, { n: 9, sh: 1, taper: (t) => (t < 0.1 ? 1.25 : t > 0.97 ? 0.55 : 1.12 - 0.3 * t) });
  return m;
}
// Her sleeve, from her wrist at 0, 0, 0 along +c. It's her robe, and it's wet, so it hangs down.
function sleeve() {
  const m = make(); const n = 20; const rows = 13; m.loft('cloth', Array.from({ length: rows + 3 }, (_, i0) => { const i = Math.max(0, i0 - 3); const t = i / rows; const fold = i0 < 3 ? [0.8, 0.92, 1.02][i0] : 1; const r = (0.037 + 0.014 * t) * fold; return Array.from({ length: n }, (_2, k) => { const e = k / n * TAU; const q = r * (1 + 0.16 * (noise(Math.cos(e) * 1.6 + 4, t * 4.5 + Math.sin(e) * 1.6, 5) - 0.5) + 0.05 * Math.sin(e * 3 + t * 15)); return [Math.cos(e) * q, Math.sin(e) * q * 1.05 - 0.008 - (Math.sin(e) < 0 ? 0.03 * Math.sin(Math.PI * Math.min(1, t * 1.4)) : 0), (i0 < 3 ? [0.03, 0.004, 0][i0] : 0) + t * 0.42]; }); }), { sh: Array.from({ length: rows + 3 }, (_, i) => (i < 2 ? 0.3 : i === 3 ? 1.1 : 0.72)) });
  tubeOf(m, 'cloth', (a, b, c) => [a, b, c], Array.from({ length: 21 }, (_, i) => [Math.cos(i / 20 * TAU) * 0.0425, Math.sin(i / 20 * TAU) * 0.0445 - 0.008, 0.028]), 0.0028, { n: 4, sh: 2 }); return m;
}
const aim = (p, q, roll = 0) => mat4.at(...p, Math.atan2(q[0] - p[0], q[2] - p[2]), -Math.atan2(q[1] - p[1], Math.hypot(q[0] - p[0], q[2] - p[2])), roll);
export function climber(G, { o, u = [1, 0], n = [0, 1], ry = 0, hi = 99, lo = 0 }) {
  if (!mesh().scale['sea-skin']) stuff('sea-skin', { m: 0.12, n: 128, skin: [0.0006, 0.35, 0.5], f: (p, q, x, y) => 0.6 + 0.12 * (nz(p, q) - 0.5) + 0.05 * (h2(x, y, 6) - 0.5) });
  const e = Math.cos(ry); const tilt = Math.atan2(u[1], u[0]); const arm = sleeve(); const arms = G.mesh(arm, { on: false, cast: false }); const H = [1, -1].map((s) => ({ s, grip: G.mesh(hand(s, true), { on: false, cast: false }), open: G.mesh(hand(s, false), { on: false, cast: false }), arm: s > 0 ? arms : { ...arms }, at: null }));
  const world = (a, b, c) => [o[0] + a * e, o[1] + b, o[2] + c * e]; const along = (i, off = 0) => [u[0] * i * GAP + n[0] * off, u[1] * i * GAP + n[1] * off];
  const C = {
    items: H.flatMap((h) => [h.grip, h.open, h.arm]), p: 0, v: 0, lo, hi, on: false, rim: null, free: null, fade: 0, get busy() { return this.on; },
    // want: 1 up, -1 down. Each rung's a hand and then a foot, and she hangs there for a moment in between.
    go(E, dt, want) {
      const k = fr(C.p); if (!want && k > 0.02 && k < 0.5) want = C.v < 0 ? -0.6 : 0.6; const to = want * (want > 0 ? 1.62 : 1.9) * (0.42 + 1.15 * Math.sin(Math.PI * k) ** 2); C.v += (to - C.v) * Math.min(1, dt * 9); const was = C.p; C.p = clamp(C.p + C.v * dt, C.lo, C.hi); if (C.p === C.lo || C.p === C.hi) C.v = 0;
      const cross = (f) => Math.floor(was - f) !== Math.floor(C.p - f); const wet = (Math.floor(C.p) * 7919) % 5 / 5; if (cross(0.48)) snd.play('seastep', { v: 0.2 + 0.06 * wet, rate: 1.35 + 0.2 * wet, pan: Math.floor(C.p) % 2 ? -0.25 : 0.25 }); if (cross(0.94)) { snd.play('seastep', { v: 0.4 + 0.1 * wet, rate: 0.88 + 0.14 * wet, pan: Math.floor(C.p) % 2 ? 0.15 : -0.15 }); if (!E.calm) E.V.body.kick({ y: -0.012, pitch: -0.012 }); }
      return C.p;
    },
    // Where her eyes are when she's on rung p.
    eye(p = C.p) { const b = Math.floor(p) + st(0.28, 1, fr(p)); const [y, c] = along(b); return [y + u[0] * 1.42 + n[0] * 0.41, c + u[1] * 1.42 + n[1] * 0.41]; },
    place(E, k = 1, keep = null) {
      const { cam } = E; const f = fr(C.p); const side = Math.floor(C.p) % 2 ? 1 : -1; const pull = Math.sin(Math.PI * f); const [y, c] = C.eye(); const [x0, y0, z0] = world(E.calm ? 0 : side * 0.026 * pull, y - (E.calm ? 0 : 0.012 * Math.sin(TAU * f)), c); if (keep) { cam.x = mix(keep.x, x0, k); cam.y = mix(keep.y, y0, k); cam.z = mix(keep.z, z0, k); } else { cam.x = x0; cam.y = y0; cam.z = z0; }
      if (!E.calm) cam.roll = -side * 0.022 * pull * k; const off = wrap(cam.yaw - ry); if (Math.abs(off) > 1.15) cam.yaw = wrap(ry + Math.sign(off) * 1.15); C.hold(E, k); if (C.lamp) { C.lamp.y = cam.y + 0.45; C.lamp.i = 1.05 * k; } // It's from over her, through the boards. It goes up along with her, or there'd be nothing to see halfway.
    },
    hold(E, k = 1) {
      const eye = C.eye(); C.on = k > 0.02; const nudge = (q) => 2 * Math.floor(q) + 2 * st(0, 0.24, fr(q)); const top = Math.round((C.top ?? 1e3));
      H.forEach((h, i) => {
        const q = i ? (C.p + 1) / 2 : C.p / 2; const m = fr(q) < 0.24 ? Math.sin(Math.PI * st(0, 0.24, fr(q))) : 0; const idx = nudge(q) + 5 - i; let [b, c] = along(Math.min(idx, top), 0); let a = h.s * (0.125 + 0.012 * m); let rx = tilt;
        if (idx > top && C.rim) { const r = Math.min(1, (idx - top) / 2); b = mix(b, C.rim[0], r); c = mix(c, C.rim[1], r); rx = -0.35 * r; } c += n[1] * 0.075 * m; b += n[0] * 0.075 * m + 0.02 * m; let open = m > 0.12; if (h.at) { const w = h.at.k; [a, b, c] = [mix(a, h.at.p[0], w), mix(b, h.at.p[1], w), mix(c, h.at.p[2], w)]; rx = mix(rx, h.at.rx, w); if (w > 0.3) open = true; }
        // Before she's got hold of it, and after she's let go, they're down by her sides.
        if (k < 1) { b = mix(eye[0] - 0.5, b, k); c = mix(eye[1] - n[1] * 0.1, c, k); } const p = world(a, b, c); const M = mat4.at(...p, ry, rx, 0.05 * h.s * m); h.grip.m = h.open.m = M; h.grip.on = C.on && !open; h.open.on = C.on && open; const W = [0.003 * h.s, -0.076, 0.131]; const w = [0, 1, 2].map((j) => M[j] * W[0] + M[4 + j] * W[1] + M[8 + j] * W[2] + M[12 + j]);
        const el = world(h.s * 0.235, eye[0] - 0.42 + 0.3 * (b - eye[0]), eye[1] - n[1] * 0.02); h.arm.m = aim(w, el); h.arm.on = C.on;
      });
    },
    // Her right hand's on the hatch, b over rung 0. w: how much, 0 to 1.
    push(w, b) { H[0].at = w > 0.01 ? { k: w, p: [0.1, b, BACK - 0.02], rx: -1.35 } : null; },
    let() { C.on = false; for (const it of C.items) it.on = false; },
  };
  return C;
}

// ───────────────────────── the shaft ─────────────────────────
export function shaft(m, f, P, b0, b1, { seed = 1 } = {}) {
  const r = dicer(seed + 17); const hi = level(); const w = HALF; const wall = (Q, s) => { const L = b1 - b0; m.quad('black', Q(-w, b0, -0.004), Q(w, b0, -0.004), Q(w, b1, -0.004), Q(-w, b1, -0.004), { sh: 0.2 }); const k = 6; const d = 2 * w / k; for (let i = 0; i < k; i++) block(f, 'plank', Q, d - 0.005, L, 0.02, { a: -w + d * (i + 0.5), b: (b0 + b1) / 2, c: 0.006 - 0.004 * r(), r: 0.003, sh: 0.85 + 0.35 * r(), worn: 1, seed: i + s * 9, along: 'y', skip: 'n' }); for (let b = b0 + 0.5 + 0.2 * s; b < b1 - 0.2; b += 1.35) block(f, 'wood', Q, 2 * w, 0.07, 0.03, { b, c: 0.03, r: 0.004, sh: 0.8, worn: 1, seed: s + 2, skip: 'n' }); };
  wall(on(P, 0, 0, -w, 0), 0); wall(on(P, 0, 0, w, Math.PI), 1); wall(on(P, -w, 0, 0, Math.PI / 2), 2); wall(on(P, w, 0, 0, -Math.PI / 2), 3);
  // The water comes down behind the ladder, and there's sand on top of whatever sticks out.
  for (let b = b1; b > b0; b -= 0.7) { const e = Math.max(b0, b - 0.7); m.quad(FLOW, P(-0.19 + 0.05 * Math.sin(b * 3), b, -w + 0.022), P(0.2 + 0.05 * Math.sin(b * 2.3), b, -w + 0.022), P(0.2 + 0.05 * Math.sin(e * 2.3), e, -w + 0.022), P(-0.19 + 0.05 * Math.sin(e * 3), e, -w + 0.022), { uv: [0, -b, 0.5, -e], sh: 0.6 }); }
  if (hi) for (const s of [2, 3]) for (let b = b0 + 0.5 + 0.2 * s; b < b1 - 0.2; b += 1.35) { const Q = s === 2 ? on(P, -w, 0, 0, Math.PI / 2) : on(P, w, 0, 0, -Math.PI / 2); for (let i = 0; i < 9; i++) { const [a0, a1] = [-w + 0.1 * i, -w + 0.1 * (i + 1)]; const y = (a) => b + 0.036 + 0.05 * noise(a * 6, b, s) ** 1.4; m.quad('sea-dry', Q(a0, b + 0.035, 0.046), Q(a1, b + 0.035, 0.046), Q(a1, y(a1), 0.016), Q(a0, y(a0), 0.016), { sh: 1 }); } }
}
// The ladder: two pipes and the rungs between them. i0, i1: which rungs there are.
export function rungs(f, P, b0, b1, { c = -BACK } = {}) {
  const sh = 1.7; for (const s of [-1, 1]) { tubeOf(f, 'iron', P, [[s * 0.225, b0, c], [s * 0.225, (b0 + b1) / 2, c], [s * 0.225, b1, c]], 0.019, { n: 9, sh }); for (let b = b1 - 0.6; b > b0 + 0.3; b -= 1.68) { tubeOf(f, 'iron', P, [[s * 0.225, b, c], [s * 0.225, b, -HALF + 0.02]], 0.009, { n: 6, sh: 1.4 }); block(f, 'iron', P, 0.05, 0.08, 0.006, { a: s * 0.225, b, c: -HALF + 0.022, r: 0.002, sh: 1.5 }); } } for (let b = -TOP; b > b0 + 0.05; b -= GAP) if (b < b1) tubeOf(f, 'iron', P, [[-0.225, b, c], [0.225, b, c]], 0.0165, { n: 9, sh: 1.8 });
}
// Drops that fall past her, and they've all got the same way to go, so it's the same few of them over and over.
export function rain(G, P, { b0, b1, w = 0.36, n = 9, seed = 5 }) {
  const r = dicer(seed); const L = 2.4; const items = [0, 1, 2].map(() => { const m = mesh(); for (let i = 0; i < n; i++) { const [a, c, y, t] = [(r() - 0.5) * 2 * w, (r() - 0.5) * 2 * w, r() * L, r() * Math.PI]; const l = 0.05 + 0.07 * r(); const [p, q] = [Math.cos(t) * 0.0032, Math.sin(t) * 0.0032]; for (let b = b0 + y; b < b1 - L * 0.02; b += L) m.quad('tk-plain', P(a - p, b, c - q), P(a + p, b, c + q), P(a + p, b + l, c + q), P(a - p, b + l, c - q), { sh: 0.95 }); } return G.mesh(m, { cast: false }); });
  return { items, step(t, calm) { items.forEach((it, i) => { const v = [4.6, 5.3, 5.9][i] * (calm ? 0.4 : 1); it.m = mat4.at(0, -((t * v + i) % L) + (i ? L * 0.3 : 0), 0); }); } };
}
// The hatch: boards on a frame, and it's hinged on her left. What's on top of it is sand.
export function lid(G, P) {
  const m = make(); const s = mesh(); const f = make(); const r = dicer(3); const T = 0.05; for (let i = 0; i < 6; i++) block(m, 'plank', (a, b, c) => [a, b, c], 1.04, 0.032, 0.168, { a: 0.52, b: T - 0.012, c: -0.43 + i * 0.172, r: 0.004, sh: 1 + 0.3 * r(), worn: 1, seed: i, along: 'x' }); for (const c of [-0.27, 0.27]) block(m, 'wood', (a, b, q) => [a, b, q], 0.84, 0.035, 0.09, { a: 0.52, b: 0.006, c, r: 0.005, sh: 1.1, worn: 1, seed: 4 }); for (const c of [-0.27, 0.27]) for (let i = 0; i < 4; i++) block(m, 'iron', (a, b, q) => [a, b, q], 0.012, 0.004, 0.012, { a: 0.14 + i * 0.25, b: -0.013, c, r: 0.002, sh: 2 });
  tubeOf(m, 'iron', (a, b, c) => [a, b, c], [[0.86, 0.004, -0.09], [0.86, -0.045, -0.08], [0.86, -0.05, 0], [0.86, -0.045, 0.08], [0.86, 0.004, 0.09]], 0.009, { n: 7, sh: 1.8 }); sheet(s, 'sea-dry', (a, c) => [a, T + 0.006 + 0.03 * noise(a * 4, c * 4, 5) * Math.min(1, 8 * Math.min(a, 1.03 - a, c + 0.5, 0.5 - c)), c], [0.01, 1.03], [-0.505, 0.505], [0, 1, 0], { step: 0.12, sh: 0.9 }); const a0 = -0.52;
  // What it's lying on: four boards around the hole, and they stick out of the sand a bit.
  for (const [a, c, w, d] of [[0, -0.56, 1.34, 0.12], [0, 0.56, 1.34, 0.12], [-0.6, 0, 0.12, 1.0], [0.6, 0, 0.12, 1.0]]) block(f, 'wood', P, w, 0.34, d, { a, b: -0.12, c, r: 0.008, sh: 1.2, worn: 1, seed: a * 9 + c * 5 }); const items = [G.mesh(m), G.mesh(s), G.mesh(f)]; const O = P(a0, 0, 0);
  // Sand that comes in at the edge when it's lifted.
  const g = mesh(); for (let i = 0; i < 90; i++) { const e = r() < 0.6; const [a, c] = e ? [0.4 + 0.05 * r(), (r() - 0.5) * 0.86] : [(r() - 0.3) * 0.7, (r() < 0.5 ? -1 : 1) * (0.4 + 0.04 * r())]; const y = -1.7 * r() ** 1.5; const q = 0.0035 + 0.004 * r(); g.quad('tk-plain', P(a - q, y, c), P(a + q, y, c), P(a + q, y + 0.03 + 0.05 * r(), c), P(a - q, y + 0.03, c), { sh: 0.6 }); } const grit = G.mesh(g, { on: false, cast: false }); let t = 9; items.push(grit);
  return { items, k: 0, set(k) { this.k = k; const q = mat4.at(...O, 0, 0, k * Math.PI * 0.985); items[0].m = items[1].m = q; items[1].on = k < 0.35; }, pour() { t = 0; grit.on = true; }, step(dt) { if (t > 1.4) { grit.on = false; return; } t += dt; grit.m = mat4.at(0, 0.35 - 0.9 * t - 2.6 * t * t, 0); } };
}

// ───────────────────────── the storage room ─────────────────────────
// What the dormitory doesn't need right now. There's a lamp, the water runs down the wall and across the floor, and there's a heap of sand under the ladder.
export function store(G, seed) {
  materials(); const [W, H, L] = [2.1, 2.5, 5.0]; const cz = -L + HALF + 0.12; const m = mesh(); const f = make(); const r = dicer(seed + 5); const P = at(0, HH, cz); const hole = [-HALF, HALF, cz - HALF, cz + HALF];
  sheet(m, 'plank', (x, z) => [x, 0, z], [-W, W], [-L, 0], [0, 1, 0], { step: 0.7, sh: 0.9 }); sheet(m, 'plaster', (x, z) => [x, H, z], [-W, W], [-L, 0], [0, -1, 0], { step: 0.7, sh: 0.7, holes: [hole] }); for (const s of [-1, 1]) sheet(m, 'plaster', (z, y) => [s * W, y, z], [-L, 0], [0, H], [-s, 0, 0], { step: 0.8 }); sheet(m, 'plaster', (x, y) => [x, y, -L], [-W, W], [0, H], [0, 0, 1], { step: 0.8 }); sheet(m, 'plaster', (x, y) => [x, y, 0], [-W, W], [0, H], [0, 0, -1], { step: 0.8, holes: [[-DW / 2, DW / 2, 0, DH]] });
  for (const s of [-1, 1]) I.skirt(f, at(s * W, 0, -L / 2, -s * Math.PI / 2), L - 0.02); I.skirt(f, at(0, 0, -L), 2 * W - 0.02); doorway(m, 0, 0, Math.PI, { w: DW, h: DH }); for (let z = -0.7; z > -L + 1.3; z -= 0.9) block(f, 'wood', at(0, H - 0.06, z), 2 * W, 0.12, 0.09, { r: 0.006, sh: 0.7, worn: 1, seed: z * 10, skip: 'ew' });
  shaft(m, f, P, H - HH, 0, { seed }); rungs(f, P, -HH + 0.01, -0.04); for (const [a, c, w, d] of [[0, HALF + 0.05, 1.1, 0.1], [-HALF - 0.05, 0, 0.1, 0.9], [HALF + 0.05, 0, 0.1, 0.9]]) block(f, 'wood', at(a, H - 0.015, cz + c), w, 0.05, d, { r: 0.006, sh: 1.1 }); for (const s of [-1, 1]) for (const y of [0.5, 1.7]) tubeOf(f, 'iron', at(s * 0.225, y, cz - BACK), [[0, 0, 0], [0, 0, -(HALF + 0.12 - BACK)]], 0.009, { n: 6, sh: 1.4 });
  // Down the wall, over the floor, and out to the stairs.
  const wz = -L + 0.012; for (let y = H; y > 0.1; y -= 0.6) m.quad(FLOW, [-0.17 + 0.05 * Math.sin(y * 3), y, wz], [0.18 + 0.05 * Math.sin(y * 2), y, wz], [0.18 + 0.05 * Math.sin((y - 0.6) * 2), Math.max(0, y - 0.6), wz], [-0.17 + 0.05 * Math.sin((y - 0.6) * 3), Math.max(0, y - 0.6), wz], { uv: [0, -y, 0.5, 0.6 - y], sh: 1 }); wade(m, 0, -L + 0.9, 1.15, 0.006);
  { const n = 26; const cone = (x, z) => 0.34 * Math.max(0, 1 - Math.hypot(x, z - cz) / (0.95 + 0.25 * noise(x * 2 + 4, z * 2 + 9, 3))) ** 1.25; sheet(m, 'sea-dry', (x, z) => [x, cone(x, z) + 0.002 - (cone(x, z) > 0.004 ? 0 : 0.03), z], [-1.25, 1.25], [-L + 0.005, cz + 1.3], (x, z) => { const e = 0.05; const [a, b] = [(cone(x + e, z) - cone(x - e, z)) / (2 * e), (cone(x, z + e) - cone(x, z - e)) / (2 * e)]; const l = 1 / Math.hypot(a, 1, b); return [-a * l, l, -b * l]; }, { step: 2.5 / n, sh: 0.62 }); }
  // On the left there are shelves with suitcases, and on the right there's bedding.
  const S = (y, l = 3.3) => block(f, 'plank', at(-W + 0.27, y, -1.95), 0.5, 0.03, l, { r: 0.004, sh: 1.25, worn: 1, seed: y * 9, along: 'z' }); for (const y of [0.42, 1.12, 1.82]) S(y); for (const z of [-0.33, -1.95, -3.57]) for (const x of [0.05, 0.49]) block(f, 'wood', at(-W + x, 1.1, z), 0.05, 2.2, 0.05, { r: 0.004, sh: 1 }); const put = [(z, y) => I.suitcase(f, at(-W + 0.28, y, z, Math.PI / 2 + 0.06 * (r() - 0.5))), (z, y) => { I.suitcase(f, at(-W + 0.27, y, z, Math.PI / 2)); I.shoebox(f, at(-W + 0.3, y + 0.2, z + 0.04, 1.4)); }, (z, y) => I.shoebox(f, at(-W + 0.26, y, z, Math.PI / 2 + 0.2 * (r() - 0.5)), 0.34, 0.2, 0.4), (z, y) => I.basket(f, at(-W + 0.28, y, z), { r: 0.13, R: 0.17, h: 0.24 }), (z, y) => I.parcel(f, at(-W + 0.28, y, z, Math.PI / 2))]; for (const y of [0.435, 1.135, 1.835]) for (let z = -0.72; z > -3.4; z -= 0.68) if (y > 1.5 ? r() < 0.8 : r() < 0.93) put[r() * 5 | 0](z, y);
  for (let k = 0; k < 3; k++) for (let i = 0; i < 4 - k; i++) { const [x, z, y] = [W - 0.36, -0.55 - i * 0.62 - k * 0.31, 0.27 + k * 0.42]; const Q = at(x, y, z, 0); const turnsOf = Array.from({ length: 52 }, (_, j) => { const t = j / 51 * TAU * 3.1; const q = 0.045 + 0.155 * j / 51; return [Math.cos(t) * q, Math.sin(t) * q * 0.94]; }); const w = 0.31; for (let j = 0; j < 51; j++) { const [p, q] = [turnsOf[j], turnsOf[j + 1]]; f.quad('cloth', Q(-w, p[1], p[0]), Q(-w, q[1], q[0]), Q(-w, q[1] * 0.8, q[0] * 0.8), Q(-w, p[1] * 0.8, p[0] * 0.8), { sh: 0.5 + 0.9 * (j % 2) }); if (j > 34) f.quad('cloth', Q(-w, p[1], p[0]), Q(w, p[1], p[0]), Q(w, q[1], q[0]), Q(-w, q[1], q[0]), { sh: 1.05 + 0.2 * noise(j * 0.4, i, 3) }); } for (const a of [-0.17, 0.17]) tubeOf(f, 'rubber', Q, Array.from({ length: 19 }, (_, j) => [a, Math.sin(j / 18 * TAU) * 0.196, Math.cos(j / 18 * TAU) * 0.208]), 0.006, { n: 4, sh: 3 }); }
  I.rolled(f, at(W - 0.2, 0, -3.6, Math.PI / 2), 1.5, 0.12); I.mop(f, at(W - 0.14, 0, -3.15, -Math.PI / 2)); pailAt(f, at(1.25, 0, -4.35), 0.15); pailAt(f, at(-1.2, 0, -4.5), 0.15); I.stool(f, at(1.45, 0, -3.75, 0.5));
  bulbAt(f, at(0.25, H, -2.0), { l: 0.42 }); const lights = [{ x: 0.25, y: 1.95, z: -2.0, i: 1.35, k: 0.14 }]; const port = { x: 0, z: 0, ry: Math.PI, w: DW, h: DH, door: { k: 0, open: false } }; const drops = rain(G, P, { b0: -HH, b1: 0.2 }); const climb = climber(G, { o: [0, 0, cz - BACK], hi: (HH - 1.62) / GAP }); climb.top = N;
  // The last part of it's dark, but there's light between the boards of the hatch.
  const cover = lid(G, P); cover.set(0); const it = [G.mesh(m), G.mesh(f), leaf(G, port, { x: 0, z: 0, ry: 0 }), ...drops.items, ...climb.items, ...cover.items]; const near = { x: 0.2, y: HH - 0.4, z: cz + 0.3, i: 0, k: 0.55, far: 9, cast: false, pri: 2 }; lights.push(near); climb.lamp = near;
  const walls = [solid(-W - 0.3, -W + 0.55, -3.6, 0), solid(W - 0.7, W + 0.3, -2.9, 0), solid(W - 0.42, W + 0.3, -L, -2.9), solid(-W - 0.3, -W, -L - 0.3, 0.1), solid(-W, W, -L - 0.3, -L + 0.02), solid(1.05, 1.68, -4.55, -3.5), solid(-1.38, -1.02, -4.68, -4.32), solid(-0.26, 0.26, cz - BACK - 0.1, cz - BACK + 0.03), solid(-W, -DW / 2, -0.03, 0.3), solid(DW / 2, W, -0.03, 0.3)];
  return { items: it, walls, lights, ports: { in: port }, env: { amb: 0.055, fogK: 0.02, fogC: 0.012, fogS: 0.02, snow: 0 }, sound: (x, z) => (Math.hypot(x, z - cz) < 1 ? 'sand' : Math.abs(x) < 0.55 ? 'puddle' : 'floor'), climb, cover, foot: [0, cz], ground: (x, z) => 0.2 * Math.max(0, 1 - Math.hypot(x, z - cz) / 0.95), live(E, dt) { run(E.t); drops.step(E.t, E.calm); cover.step(dt); } };
}

// ───────────────────────── the ways in and out of the beach ─────────────────────────
// A hatch in the sand with a shaft under it. (x, d): where. deep: how much of the shaft there is, and under that it's dark. lit: there's a light on down there.
export function hatchway(G, S, x, d, { deep, seed = 1, lit = false } = {}) {
  const y = S.sand(x, d) + 0.04; const P = at(x, y, -d); const m = mesh(); const f = make(); shaft(m, f, P, -deep, 0, { seed }); rungs(f, P, -deep, -0.04); m.quad(lit ? 'cloth' : 'black', P(-HALF, -deep + 0.01, HALF), P(HALF, -deep + 0.01, HALF), P(HALF, -deep + 0.01, -HALF), P(-HALF, -deep + 0.01, -HALF), { sh: lit ? 1.4 : 0.2 });
  const cover = lid(G, P); cover.set(0); const drops = rain(G, P, { b0: -deep, b1: -0.02, n: 7 }); const climb = climber(G, { o: [x, y - HH, -d - BACK], lo: (HH - deep + 0.6) / GAP, hi: N + 1 }); climb.top = N; climb.rim = [HH + 0.07, BACK - 0.54]; const near = climb.lamp = { x: x + 0.06, y: y + 0.3, z: -d + 0.3, i: 0, k: 0.55, far: 9, cast: false, pri: 2, own: true }; S.lights.push(near);
  const g = mesh(); for (let k = 0; k < 4; k++) { const O = on(P, 0, 0.012, 0, k * Math.PI / 2); g.quad('glow', O(-0.5, 0, -0.52), O(0.5, 0, -0.52), O(0.5, 0, -0.485), O(-0.5, 0, -0.485), { sh: 1 }); } const edge = G.mesh(g, { on: false, cast: false }); const body = [G.mesh(m, { cast: false }), G.mesh(f, { cast: false }), ...cover.items.slice(0, 3)]; const patch = S.patch(x, d); S.items.push(...body, cover.items[3], edge, patch, ...drops.items, ...climb.items);
  const W2 = { cover, climb, drops, edge, patch, x, d, y, wall: { x, z: -d, hw: 0.5, hd: 0.5, ry: 0 }, there: true, show(yes) { this.there = yes; for (const it of body) it.on = yes; cover.items[1].on = yes && cover.k < 0.35; patch.on = !yes; for (const it of drops.items) it.on = yes; }, step(dt, E) { if (!this.there) return; cover.step(dt); drops.step(E.t, E.calm); } }; return W2;
}
// The ladder in the drain. It goes down the steel, and then straight down a pipe, and at the bottom of that there's a hole with boards in it, the same as the one that she came up through.
export function drainway(G, S) {
  const { x: X, d, r: R, in: r0, deep } = S.P.drain; const [Y, Z] = [S.level0, -d]; const m = mesh(); const f = make(); const n = level() ? 48 : 28; const r1 = 0.98; const pipe = 1.7; const ring = (q, y) => Array.from({ length: n + 1 }, (_, i) => [X + Math.cos(i / n * TAU) * q, y, Z + Math.sin(i / n * TAU) * q]);
  const [a, b] = [ring(r0, Y - deep), ring(r0, Y - deep - pipe)]; for (let i = 0; i < n; i++) m.quad('iron', a[i], a[i + 1], b[i + 1], b[i], { uv: [i / n * 8, 0, (i + 1) / n * 8, 1.4], sh: [1, 1, 0.7, 0.7] }); const c = r1 - BACK; const Q = at(X, Y - deep - pipe, Z + c, Math.PI); { const k = 0.45; const T = (i) => { const t = i / n * TAU; const [p, q] = [Math.cos(t), Math.sin(t)]; const e = k / Math.max(Math.abs(p), Math.abs(q)); return [X + p * e, Y - deep - pipe, Z + c + q * e]; }; for (let i = 0; i < n; i++) m.quad('iron', b[i], b[i + 1], T(i + 1), T(i), { sh: 0.9 }); }
  shaft(m, f, Q, -4.6, 0, { seed: 4 }); m.quad('black', Q(-HALF, -4.6, HALF), Q(HALF, -4.6, HALF), Q(HALF, -4.6, -HALF), Q(-HALF, -4.6, -HALF), { sh: 0.2 });
  // First the one that leans, in from the edge, and then the one that goes straight down. Both of their rungs start from the bottom.
  const run0 = [R - 0.5, Y - 0.45]; const rise = run0[1] - (Y - deep + 0.25); const far = run0[0] - r1; const L = Math.hypot(rise, far); const u = [rise / L, -far / L]; const nn = [far / L, rise / L]; const count = Math.floor(L / GAP); const foot = [X, Y - deep + 0.25, Z + r1]; const down0 = Y - deep - pipe - 4.6; const P0 = at(...foot, Math.PI); const G0 = at(X, 0, Z + r1, Math.PI);
  for (const s of [-1, 1]) { tubeOf(f, 'iron', P0, bent([[s * 0.225, L * u[0] + 0.45, L * u[1] - 1.6], [s * 0.225, L * u[0] + 1.45, L * u[1] - 1.6], [s * 0.225, L * u[0] + 1.45, L * u[1] - 0.6], [s * 0.225, L * u[0], L * u[1]], [s * 0.225, 0, 0]], 0.3, 6), 0.024, { n: 8, sh: 1.9 }); tubeOf(f, 'iron', G0, [[s * 0.225, Y - deep + 0.25, 0], [s * 0.225, down0, 0]], 0.019, { n: 8, sh: 1.7 }); }
  for (let i = 0; i <= count; i++) tubeOf(f, 'iron', P0, [[-0.225, u[0] * i * GAP, u[1] * i * GAP], [0.225, u[0] * i * GAP, u[1] * i * GAP]], 0.0165, { n: 8, sh: 1.8 }); const low = Math.ceil((down0 + 0.1) / GAP); const steps = Math.floor((Y - deep + 0.05) / GAP); for (let i = low; i <= steps; i++) tubeOf(f, 'iron', G0, [[-0.225, i * GAP, 0], [0.225, i * GAP, 0]], 0.0165, { n: 8, sh: 1.8 });
  const lean = climber(G, { o: foot, u, n: nn, ry: Math.PI, lo: 0, hi: count - 3 }); lean.top = count; const fall = climber(G, { o: [X, low * GAP, Z + r1], ry: Math.PI, lo: (Y - deep - pipe - 1.5 - 1.42) / GAP - low, hi: steps - low - 3 }); fall.top = steps - low; const near = fall.lamp = { x: X - 0.05, y: Y, z: Z + 0.42, i: 0, k: 0.45, far: 9, cast: false, pri: 2, own: true }; S.lights.push(near); S.items.push(...S.near(X, d, 40, [G.mesh(m, { cast: false }), G.mesh(f, { cast: false })]), ...lean.items, ...fall.items); S.lean0 = lean; S.fall0 = fall; S.ladderAt = [X, Z + R + 1.25];
}
