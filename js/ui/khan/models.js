// Things in the horror's 3D places that aren't made of boxes (places.js puts them there). Each one goes into a
// mesh at x, y, z (its bottom, or what it hangs from), turned by ry. Lengths are meters.
//
//   boot shoe glove        what people leave behind        pillow mattress                      beds (beds.js)
//   coat bag               on a hook (wear.js, cloth.js)   limb cord                            what the rest are made of
//   clockFace(G, …)        a round clock with real hands: { items, set(hours, minutes) }
import { jacket, stuff } from './cloth.js';
import { mat4 } from './gl.js';
import { cushion, stamp, dice } from './shape.js';
import { ticked } from './beds.js';
import { out, loafer, valenki, gauntlet, satchel, furCoat } from './wear.js';

const TAU = Math.PI * 2; const mix = (a, b, t) => a + (b - a) * t;
export const at = (x, y, z, ry = 0, rx = 0, rz = 0, s = 1) => { const m = mat4.at(x, y, z, ry, rx, rz, s); return (a, b, c) => [m[0] * a + m[4] * b + m[8] * c + m[12], m[1] * a + m[5] * b + m[9] * c + m[13], m[2] * a + m[6] * b + m[10] * c + m[14]]; };
export const ring = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * TAU));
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
// How they're made is in wear.js. side: -1 left, 1 right. k: how big. rx and rz tip it over, and sh is how light it is.
// Hers are felt, with a leather foot, a strap across them and fleece around the top. slump: how far they've gone over, from 0 to 1.
export function boot(m, x, y, z, ry, { side = 1, k = 1, rx = 0, rz = 0, sh = 1, slump = 0 } = {}) { stamp(m, `wear boot ${slump}`, at(x, y, z, ry, rx, rz, k), (q, P) => valenki(q, P, { slump }), { sh, side }); }
// A school shoe. kind: 0 new · 1 worn over to one side · 2 with a back that's been stepped on. In a pair they're the same, and which one it is comes from where they are.
export function shoe(m, x, y, z, ry, { side = 1, k = 1, rx = 0, rz = 0, sh = 1, kind = rz ? 1 : 0, less = false } = {}) { stamp(m, `wear shoe ${kind} ${less}`, at(x, y, z, ry, rx, rz, k), (q, P) => loafer(q, P, { kind, less }), { sh, side }); }
export function pair(m, make, x, y, z, ry, { gap = 0.115, splay = 0.12, ...o } = {}) { const [c, s] = [Math.cos(ry), Math.sin(ry)]; const kind = Math.floor(dice(x * 40, z * 40, Math.round((o.sh || 1) * 50)) * 3); for (const e of [-1, 1]) make(m, x + c * e * gap / 2, y, z - s * e * gap / 2, ry + e * splay, { kind, ...o, side: e }); }
// Somebody's glove, palm down, with snow on the back of it.
export function glove(m, x, y, z, ry, { sh = 1, k = 1, mat = 'leather' } = {}) { stamp(m, `wear glove ${mat}`, at(x, y, z, ry, 0, 0, k), (q, P) => gauntlet(q, P, { mat }), { sh }); }

// ───────────────────────── beds ─────────────────────────
// Stuffed, and slept on: there's a dent where somebody's head was, and it's creased around that. It isn't the same one each time.
export function pillow(m, x, y, z, ry = 0, { w = 0.6, d = 0.36, sh = 1.35, h = 0.115, dent = 0.034 } = {}) {
  const i = Math.abs(Math.round((x * 7 + z * 3) * 10)) % 3; stamp(m, `pillow ${w} ${d} ${h} ${dent} ${i}`, at(x, y, z, ry), (q, P) => cushion(q, P, { w, d, h, seed: 4 + i * 5, dent: dent ? [(i - 1) * w * 0.07, -d * 0.02 + 0.01 * i, dent, Math.min(w, d) * 0.3] : null, n: 30 }), { sh: sh * 0.66 });
}
// w along x and d along z, and y is the bottom of it. If it's dark, it's an old one, and it's got a stain. plain: there's something on top of it.
export function mattress(m, x, y, z, w, h, d, { sh = 1, ry = 0, plain = false } = {}) { stuff('ticking', m); stuff('cotton', m); const old = sh < 0.7; stamp(m, `beds mattress ${[w, h, d, old, plain]}`, at(x, y, z, ry), (q, P) => ticked(q, P, { w, h, d, old, plain }), { sh: old ? 0.8 : sh }); }

// ───────────────────────── on a hook ─────────────────────────
// A winter coat. y is the hook. Its back's to the wall, which is behind it at local z = 0. kind: long · shut · open, and it's on a hanger, or
// loop · loop2, and it hangs by the loop in its collar (cloth.js). Those two aren't as wide, so there can be a row of them.
export function coat(m, x, y, z, ry, { sh = 0.55, k = 1, kind = Math.abs(Math.round((x + z) * 50)) % 2 ? 'loop' : 'loop2', fur = false, flip = false, mat = 'wool' } = {}) {
  const loop = kind.startsWith('loop'); jacket(m, at(...at(x, y, z, ry, 0, 0, k)(0, 0, loop ? 0.052 : 0.09), ry, 0, 0, k), { name: kind, sh: sh * 1.5, fur, flip, mat }); if (loop) { const P = at(x, y, z, ry); cord(m, 'iron', [[0, 0.005, -0.03], [0, -0.004, 0.06], [0, 0.008, 0.088 * k], [0, 0.034, 0.092 * k]].map((p) => P(...p)), 0.0045, { sh: 3.4, n: 6 }); }
}
// The one that's in the tape scene (tapenight.js). It's buttoned up, and it's in the same place that it's always been.
export function coatOnTape(m, x, y, z, ry, { sh = 0.55, k = 1 } = {}) { stamp(m, 'wear coat', at(x, y, z, ry, 0, 0, k), (q, P) => furCoat(q, P), { sh: sh * 1.2 }); }
// A school satchel hanging by its strap.
export function bag(m, x, y, z, ry, { sh = 0.9 } = {}) { stamp(m, 'wear bag', at(x, y, z, ry), (q, P) => satchel(q, P), { sh: sh * 1.1 }); }

// ───────────────────────── a clock ─────────────────────────
// Round, with hands. bells: it's an alarm clock and it stands on its feet; without them it's on a wall. r: how big.
// Its middle's at x, y, z, and it faces the way ry does.
export function clockFace(G, make, x, y, z, ry, { r = 0.07, bells = true } = {}) {
  const m = make(); const P = at(x, y, z, ry); const d = bells ? r * 0.8 : r * 0.28; const O = (a, b, c) => P(a * r, b * r, c * r); const D = d / r; const N = bells ? 28 : 36; const ringed = (mat, rows, o) => m.loft(mat, rows.map(([c, q]) => ring(N, (t) => O(q * Math.cos(t), q * Math.sin(t), c))), o); const f = 0.0045 / r;
  // A tin case with a lip pressed into the back of it, a rim that's been rolled over, and the face down inside of that.
  ringed('enamel', [[-D, 0.02], [-D, 0.7], [-D + 0.035, 0.75], [-D + 0.035, 0.8], [-D, 0.85], [-D * 0.94, 0.95], [-D * 0.8, 0.985], [-D * 0.4, 1], [f - 0.03, 1]], { sh: [0.5, 0.6, 0.45, 0.45, 0.8, 0.95, 0.95, 0.95, 0.7] });
  ringed(bells ? 'chrome' : 'enamel', [[f - 0.05, 1], [f - 0.03, 1.045], [f + 0.03, 1.075], [f + 0.085, 1.07], [f + 0.12, 1.035], [f + 0.115, 0.995], [f + 0.06, 0.965], [f - 0.01, 0.955]], { sh: bells ? [0.6, 1.2, 1.7, 2, 2, 1.7, 0.9, 0.35] : [0.4, 0.8, 1, 1.1, 1.05, 0.9, 0.5, 0.2] });
  m.loft('white', [0.97, 0.9, 0.5, 0.02].map((q) => ring(N, (t) => O(q * Math.cos(t), q * Math.sin(t), f - 0.004))), { sh: [0.42, 0.8, 0.87, 0.87] });
  // A mark for every hour, thicker at 12, 3, 6 and 9, and a dot for each of the minutes.
  const mark = (a, r0, r1, w0, w1, c = f + 0.008) => { const [s, k] = [Math.sin(a), Math.cos(a)]; const q = (w, l) => O(s * l + k * w, k * l - s * w, c); m.quad('black', q(-w0 / 2, r0), q(w0 / 2, r0), q(w1 / 2, r1), q(-w1 / 2, r1)); }; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; if (i % 15 === 0) mark(a, 0.7, 0.9, 0.055, 0.08); else if (i % 5 === 0) mark(a, 0.76, 0.9, 0.03, 0.042); else if (!bells || r > 0.075) mark(a, 0.868, 0.9, 0.012, 0.014); }
  if (bells) {
    const wire = (pts, q, sh = 3, n = 6) => cord(m, 'iron', pts.map((p) => O(...p)), q * r, { sh, n }); const back = -D * 0.5;
    for (const s of [-1, 1]) {
      const a = s * 0.62; const up = (l, o = 0) => [Math.sin(a) * l + Math.cos(a) * o, Math.cos(a) * l - Math.sin(a) * o]; const Q = (p, b, q) => { const [i, j] = up(1.32 + b, p); return O(i, j, back + q); };
      out(m, () => m.loft('chrome', [[0.02, 0.36], [-0.055, 0.43], [-0.055, 0.45], [0.02, 0.445], [0.12, 0.425], [0.24, 0.36], [0.33, 0.26], [0.385, 0.14], [0.4, 0.03]].map(([b, q]) => ring(16, (t) => Q(q * Math.cos(t), b, q * Math.sin(t)))), { sh: [0.15, 0.7, 1.5, 1.6, 1.7, 1.8, 1.9, 2, 2] })); m.loft('black', [0.37, 0.02].map((q) => ring(16, (t) => Q(q * Math.cos(t), 0.022, q * Math.sin(t)))), {}); out(m, () => m.loft('iron', [[0.36, 0.075], [0.425, 0.075], [0.45, 0.05], [0.455, 0.008]].map(([b, q]) => ring(6, (t) => Q(q * Math.cos(t), b, q * Math.sin(t)))), { sh: 3.6 })); wire([[...up(0.95), back], [...up(1.35), back]], 0.045);
      // Feet that have a ball at the end.
      const foot = (t) => [s * mix(0.56, 0.8, t), mix(-0.74, -1.21, t), mix(back, -D * 0.3, t)]; out(m, () => m.loft('iron', [[0, 0.075], [0.12, 0.08], [0.2, 0.05], [0.72, 0.042], [0.8, 0.062], [0.92, 0.07], [1.02, 0.05], [1.06, 0.008]].map(([t, q]) => { const c = foot(t); return ring(7, (g) => O(c[0] + q * Math.cos(g), c[1] + q * 0.35 * s * Math.cos(g) * -1, c[2] + q * Math.sin(g))); }), { sh: 3 }));
    }
    // The hammer in between, and a handle over the top of all of it.
    wire([[0, 0.96, back], [0, 1.36, back], [0.05, 1.5, back]], 0.024, 3.4, 5); limb(m, 'iron', O(-0.07, 1.52, back), O(0.17, 1.5, back), r * 0.07, r * 0.07, { n: 7, sh: 3.8 });
    // What you wind it up with.
    for (const [a, b, q] of [[-0.32, 0.1, 0.13], [0.34, 0.1, 0.13], [0, -0.42, 0.09]]) { out(m, () => m.loft('iron', [[-D, 0.045], [-D - 0.1, 0.045]].map(([c, w]) => ring(6, (t) => O(a + w * Math.cos(t), b + w * Math.sin(t), c))), { sh: 2.6 })); out(m, () => m.loft('chrome', [[-D - 0.06, 0.02], [-D - 0.06, q], [-D - 0.12, q], [-D - 0.13, 0.02]].map(([c, w]) => ring(9, (t) => O(a + w * Math.cos(t), b + w * 0.55 * Math.sin(t), c))), { sh: 1.4 })); }
  }
  const hand = (l, w, boss) => { const h = make(); const at0 = (list) => { for (let i = 1; i < list.length - 1; i++) h.tri('black', [...list[0], 0].map((v) => v * r), [...list[i], 0].map((v) => v * r), [...list[i + 1], 0].map((v) => v * r), [0, 0], [0, 0.01], [0.01, 0], 1, [0, 0, 1]); }; const tip = l - 0.08; at0([[-w * 0.42, -0.17], [w * 0.42, -0.17], [w * 0.3, 0.1], [w * 0.56, tip * 0.62], [0, tip], [-w * 0.56, tip * 0.62], [-w * 0.3, 0.1]]); at0(Array.from({ length: 12 }, (_, i) => [Math.cos(i / 12 * TAU) * boss, Math.sin(i / 12 * TAU) * boss])); return G.mesh(h); };
  const hour = hand(0.58, 0.1, 0.085); const minute = hand(0.88, 0.065, 0.06); const mid = P(0, 0, 0.0075); const mid2 = P(0, 0, 0.0095);
  const set = (h, mm) => { const a = ((h % 12) + mm / 60) / 12 * TAU; const b = (mm / 60) * TAU; hour.m = mat4.at(...mid, ry, 0, -a); minute.m = mat4.at(...mid2, ry, 0, -b); };
  set(3, 10);
  return { items: [G.mesh(m), hour, minute], set };
}
