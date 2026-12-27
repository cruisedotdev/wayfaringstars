// What lives in the aquarium (tank.js): fish, garden eels, jellyfish, a ray, and what's in the tank that looks empty. All of it's lit from above, and the light's in what it's made of (mode 1).
// A fish swims toward -c. Its body's one thing and its tail's another, so that the tail can move.
import { mat4 } from '../gl.js';
import { mesh, textures } from '../places.js';
import { at } from '../models.js';
import { skin, tubeOf } from '../shape.js';
import { TAU, fr, mix, st, h2, nz, stuff, dicer } from './tank_kit.js';
import { still } from '../shimmer.js';
import { level } from '../light.js';

// l: how long it is without its tail · up, down, wide: how far it is from the middle to its back, its belly and its sides · p: where it's at its fattest (the smaller, the closer to its nose) · thin: how thick it is where the tail starts
// back, under: the long fins, [from, to, how high, how far they lean back] · tail: [how long, how high, how deep it's cut] · eye: [how far along, how high] · coat: what's painted on it
const KIND = {
  tang: { l: 0.2, up: 0.066, down: 0.062, wide: 0.02, p: 0.68, thin: 0.011, back: [0.2, 0.93, 0.024, 0.012], under: [0.42, 0.93, 0.02, 0.012], tail: [0.05, 0.05, 0.55], eye: [0.14, 0.66], coat: (u, v) => (u > 0.86 ? 0.95 : u + 0.24 * Math.sin(v * 5) > 0.36 && u + 0.16 * (v - 0.5) < 0.78 && v > 0.42 ? 0.16 : 0.62) },
  angel: { l: 0.15, up: 0.07, down: 0.07, wide: 0.014, p: 0.72, thin: 0.01, back: [0.34, 0.92, 0.11, 0.07], under: [0.4, 0.92, 0.1, 0.07], tail: [0.05, 0.036, 0.2], eye: [0.17, 0.56], coat: (u) => ([0.2, 0.47, 0.78].some((q) => Math.abs(u - q) < 0.045) ? 0.1 : 0.88) },
  bream: { l: 0.3, up: 0.072, down: 0.052, wide: 0.03, p: 0.6, thin: 0.013, back: [0.26, 0.86, 0.034, 0.02], under: [0.62, 0.86, 0.022, 0.016], tail: [0.085, 0.066, 0.62], eye: [0.12, 0.6], coat: (u, v) => { const [a, b] = [u * 34 + (Math.floor(v * 15) % 2) * 0.5, v * 15]; const e = Math.hypot(fr(a) - 0.5, fr(b) - 0.3); return (u > 0.23 ? 0.72 + 0.2 * st(0.5, 0.2, e) : 0.74) - 0.3 * st(0.7, 1, v); } },
  puffer: { l: 0.17, up: 0.046, down: 0.056, wide: 0.05, p: 0.62, thin: 0.013, back: [0.74, 0.86, 0.026, 0.02], under: [0.74, 0.86, 0.022, 0.02], tail: [0.04, 0.02, 0.05], eye: [0.17, 0.72], coat: (u, v) => { const i = Math.floor(u * 9); const j = Math.floor(v * 7); const d = Math.hypot(fr(u * 9) - 0.3 - 0.4 * h2(i, j, 3), fr(v * 7) - 0.3 - 0.4 * h2(i, j, 4)); return v < 0.42 ? 0.95 : d < 0.28 ? 0.13 : 0.6; } },
  grouper: { l: 0.62, up: 0.14, down: 0.12, wide: 0.09, p: 0.58, thin: 0.045, back: [0.3, 0.92, 0.06, 0.03], under: [0.68, 0.9, 0.05, 0.03], tail: [0.13, 0.085, 0.02], eye: [0.13, 0.74], coat: (u, v) => 0.42 + 0.7 * (nz(u * 0.9, v * 0.5) - 0.5) + (h2(Math.floor(u * 60), Math.floor(v * 24), 7) > 0.9 ? 0.25 : 0) },
  sardine: { l: 0.17, up: 0.019, down: 0.022, wide: 0.011, p: 0.62, thin: 0.005, back: [0.46, 0.6, 0.014, 0.012], under: [0.76, 0.88, 0.007, 0.006], tail: [0.034, 0.022, 0.7], eye: [0.08, 0.6], coat: (u, v) => (v > 0.64 ? 0.4 : 1) },
};
export const KINDS = Object.keys(KIND);
const hump = (t, p) => Math.sin(Math.PI * t ** p); // from its nose to its tail
const HOW = (K, t) => { const q = hump(t, K.p) ** 0.72; const e = K.thin * st(0.55, 1, t); return [Math.max(K.up * q, e), Math.max(K.down * q, e), Math.max(K.wide * hump(t, K.p * 0.88) ** 0.8, e * 0.55)]; };
function fishStuff() {
  for (const [name, K] of Object.entries(KIND)) stuff(`tk-${name}`, { n: 128, once: true, mode: 1, f(u, v) {
    const [ex, ey] = [(u - K.eye[0]) * K.l, (v - K.eye[1]) * (K.up + K.down)]; const e = Math.hypot(ex, ey); const r = 0.0065 + K.l * 0.012; if (e < r) return Math.hypot(ex + r * 0.25, ey - r * 0.35) < r * 0.24 ? 1 : 0.01; if (e < r * 1.55) return 0.95; let a = K.coat(u, v);
    const gill = Math.abs(u - K.eye[0] - 0.13 - 0.16 * (v - 0.5) ** 2 * -1); if (gill < 0.009 && v > 0.22 && v < 0.8) a *= 0.35; if (u < 0.05 && Math.abs(v - 0.44) < 0.03) a *= 0.2; return a * (0.94 + 0.12 * nz(u * 2, v * 2)); } });
  stuff('tk-fin', { n: 64, mode: 1, f: (u) => 0.52 + 0.36 * Math.abs(Math.sin(u * Math.PI * 12)) ** 0.7 });
  stuff('tk-rock', { m: 0.7, n: 256, mode: 1, f: (u, v, x, y) => 0.42 + 0.75 * (nz(u, v) - 0.5) + 0.5 * (nz(u * 4, v * 4) - 0.5) + 0.1 * (h2(x, y, 3) - 0.5) }); stuff('tk-plain', { n: 4, mode: 1, f: () => 1 });
  stuff('tk-sand', { m: 0.9, n: 256, mode: 1, f: (u, v, x, y) => 0.62 + 0.4 * (nz(u, v) - 0.5) + 0.3 * (h2(x, y, 5) - 0.5) + (h2(x >> 1, y >> 1, 6) > 0.96 ? -0.28 : 0) });
}
export const lifeStuff = fishStuff;

const above = (n) => 0.42 + 0.58 * n; // how much of the light gets to a side that faces up this much (-1 to 1)
export function body(m, P, name, { sh = 1, fine = 1 } = {}) {
  const K = KIND[name]; const mat = `tk-${name}`; const C = (t) => (t - 0.5) * K.l;
  skin(m, mat, P, (u, v) => { const [up, down, w] = HOW(K, v); const [c, s] = [Math.cos(u * TAU), Math.sin(u * TAU)]; return [s * w, c * (c > 0 ? up : down), C(v)]; }, Math.round(10 * fine), Math.round(14 * fine), { round: true, uv: (u, v) => [v, (Math.cos(u * TAU) + 1) / 2], sh: (u) => sh * above(Math.cos(u * TAU)) });
  const long = ([a, b, h, lean], s) => { const n = Math.max(3, Math.round(8 * fine)); for (let i = 0; i < n; i++) { const q = [i / n, (i + 1) / n].map((k) => { const t = mix(a, b, k); const y = s * HOW(K, t)[s > 0 ? 0 : 1]; const e = h * Math.min(1, k * 3.2) * (1 - 0.72 * k * k); return [[0, y * 0.97, C(t)], [0, y + s * e, C(t) + lean * (0.35 + k)], k]; }); m.quad('tk-fin', P(...q[0][0]), P(...q[1][0]), P(...q[1][1]), P(...q[0][1]), { uv: [q[0][2], 0, q[1][2], 1], sh: sh * (s > 0 ? 0.95 : 0.6) }); } }; long(K.back, 1); long(K.under, -1);
  const w = HOW(K, 0.34)[2]; for (const s of [-1, 1]) { const f = K.l * 0.13; m.quad('tk-fin', P(s * w * 0.96, -K.down * 0.08, C(0.34)), P(s * w * 0.96, -K.down * 0.34, C(0.36)), P(s * (w + f * 0.45), -K.down * 0.42, C(0.36) + f), P(s * (w + f * 0.5), -K.down * 0.02, C(0.35) + f * 0.9), { uv: [0, 0, 0.5, 1], sh: sh * 1.05 }); }
}
// Its base is at 0, and it goes toward +c.
export function tail(m, P, name, { sh = 1 } = {}) {
  const K = KIND[name]; const [l, h, cut] = K.tail; const n = 6; const edge = (k) => { const q = k * 2 - 1; return [0, q * h, l * (1 - cut * (1 - Math.abs(q) ** 1.3))]; }; const root = (k) => [0, (k * 2 - 1) * K.thin * 0.95, -0.004];
  for (let i = 0; i < n; i++) { const [a, b] = [i / n, (i + 1) / n]; m.quad('tk-fin', P(...root(a)), P(...root(b)), P(...edge(b)), P(...edge(a)), { uv: [a, 0, b, 1], sh: sh * (0.7 + 0.35 * b) }); }
}
const kept = new WeakMap(); const once = (G, k, f) => { let o = kept.get(G); if (!o) kept.set(G, o = {}); return o[k] ||= f(); };
// One of them that swims by itself. it.items go in the room. to(x, y, z, yaw, wag, k): yaw is the way that it's going, the same as hers.
export function fish(G, name, tint) {
  const [A, B] = once(G, name, () => { const [a, b] = [mesh(), mesh()]; body(a, at(0, 0, 0), name); tail(b, at(0, 0, 0), name); return [G.mesh(a), G.mesh(b)]; }); const [a, b] = [{ ...A, tint }, { ...B, tint }]; const K = KIND[name];
  return { items: [a, b], to(x, y, z, yaw, wag = 0, k = 1, rx = 0) { a.m = mat4.at(x, y, z, -yaw + wag * 0.12, rx, 0, k); b.m = mat4.mul(a.m, mat4.at(0, 0, K.l / 2 - 0.002, wag * 0.75)); } };
}
// From one way of looking to another one, the short way around.
export const toward = (a, b, k) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * k; };
// The same, all in one piece, for when there are a lot of them.
function whole(G, name, tint) { const A = once(G, `${name} whole`, () => { const m = mesh(); const P = at(0, 0, 0); body(m, P, name, { fine: level() > 1 ? 0.8 : 0.6 }); tail(m, (a, b, c) => P(a, b, c + KIND[name].l / 2), name); return G.mesh(m); }); const it = { ...A, tint, cast: false }; return { items: [it], to(x, y, z, yaw, wag = 0, k = 1, rx = 0) { it.m = mat4.at(x, y, z, -yaw + wag * 0.2, rx, 0, k); } }; }
// A school. All of them go along the same line, way(s) → [x, y, z] with s in meters, and each one's a little earlier or later on it than the next one and a little to the side. So when the line bends,
// the bend goes through the whole school from the front to the back, and they flash while they're turning. o: { n, way, long, wide, high, v: meters a second, k: how big, air }
// F: the hall's fear (tank_set.js). They stop and turn to look the same way, the nearest ones first. If they leave (F.leave), they swim along off, as fast as dash, and later on they come back the same way.
// off(p, s, o) → [x, y, z, how much of it can be seen]: where they are once they've swum away o meters from p, and that's way(s). It has to end behind something, or where it's too dark to see them. They're never just taken away.
export function school(G, name, { n = 40, way, long = 3, wide = 1, high = 0.7, v = 0.7, k = 1, tint = [0.55, 0.83, 1], seed = 1, air = null, off = null, dash = 5, from = null, bright = 1 }) {
  const d = dicer(seed + 900); const all = Array.from({ length: n }, () => { const f = whole(G, name, tint); if (air) f.items[0].air = air; const q = () => { let a, b, c; do { [a, b, c] = [d() * 2 - 1, d() * 2 - 1, d() * 2 - 1]; } while (a * a + b * b + c * c > 1); return [a, b, c]; }; const [a, b, c] = q(); return { f, a, b, c, p: d() * TAU, k: k * (0.86 + 0.28 * d()), yaw: null, hot: 0, o: 0, beat: 0 }; }); let run = from ?? seed * 1.7;
  return { items: all.flatMap((q) => q.f.items), step(t, dt, F) {
    const f = F?.k || 0; if ((!still() || v.call) && !F?.leave && !all.some((q) => q.o)) run += dt * (v.call ? v(run) : v) * (1 - f * 0.94); /* v can be worked out from where they are */ const T = still() ? 0 : t;
    for (const q of all) {
      const s = run + q.c * long / 2; const e = 0.12; const [p, p0, p1] = [way(s), way(s - e), way(s + e)]; const [dx, dy, dz] = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]; const l = Math.hypot(dx, dz) || 1; const w = wide / 2 * (1 + 0.22 * Math.sin(T * 0.31 + q.c * 2)); const own = q.a * w + 0.05 * Math.sin(T * 1.1 + q.p); let yaw = Math.atan2(dx, -dz) + 0.1 * Math.sin(T * 0.7 + q.p);
      const now = st(0.3 * (q.c * 0.5 + 0.5), 0.3 * (q.c * 0.5 + 0.5) + 0.6, f); if (now) yaw = toward(yaw, F.way, now); let rx = Math.atan2(dy, l) * (1 - now); let [x, y, z, seen] = [...p, 1]; const it = q.f.items[0];
      if (off) bolt(q, F, dt, dash * (0.85 + 0.15 * (q.a + 1))); if (q.o) { [x, y, z, seen] = off(p, s, q.o); const [x1, y1, z1] = off(p, s, q.o + 0.15); const w2 = st(0, 0.6, q.o); const back = F?.leave ? 1 : -1; yaw = toward(yaw, Math.atan2((x1 - x) * back, -(z1 - z) * back), w2); rx = mix(rx, Math.max(-0.7, Math.min(0.7, Math.atan2((y1 - y) * back, Math.hypot(x1 - x, z1 - z)))), w2); } q.hid = seen < 0.02; it.on = !q.hid; const g = Math.min(1, Math.abs(q.vo || 0) / dash); if (dt > 0) q.beat += dt * (6 + g * 9);
      if (q.yaw != null && dt > 0) { let turn = Math.abs(yaw - q.yaw); if (turn > Math.PI) turn = TAU - turn; q.hot += (Math.min(1, turn / dt * 0.7) - q.hot) * (1 - Math.exp(-dt * 5)); } q.yaw = yaw; it.gain = bright * (0.78 + 0.75 * q.hot) * seen;
      q.f.to(x - dz / l * own, y + q.b * high / 2 + 0.03 * Math.sin(T * 0.9 + q.p), z + dx / l * own, yaw, still() ? 0 : Math.sin(q.beat + q.p) * (0.7 - 0.45 * f + g * 0.5), q.k, rx); } } };
}
// One of them leaving, or coming back. q.o: how many meters away it's gotten. q.hid: nobody can see it any more, so it waits there.
export function bolt(q, F, dt, v) { if (!(dt > 0)) return; if (F?.leave ? q.hid : !q.o) { q.vo = 0; return; } const to = F?.leave ? v : -Math.min(v * 0.45, 0.3 + q.o); q.vo = (q.vo || 0) + (to - (q.vo || 0)) * (1 - Math.exp(-dt * 1.7)); q.o = Math.max(0, q.o + q.vo * dt); }
// A sunfish. It looks like the front half of a fish that somebody's cut off. It rows itself along with the two long fins, and both of them go to the same side at the same time.
export function mola(G, tint) {
  stuff('tk-mola', { n: 128, once: true, mode: 1, f(u, v) { const e = Math.hypot((u - 0.2) * 1, (v - 0.6) * 0.95); if (e < 0.017) return 0.02; if (e < 0.03) return 0.95; if (u < 0.035 && Math.abs(v - 0.52) < 0.022) return 0.04; let a = 0.66 + 0.5 * (nz(u * 2, v * 2) - 0.5) + 0.35 * (nz(u * 6, v * 6) - 0.5); if (nz(u * 4 + 0.3, v * 4) > 0.62) a += 0.2; if (Math.hypot((u - 0.33) * 2.4, v - 0.52) < 0.045) a *= 0.3; if (u > 0.93) a *= 0.72 + 0.25 * Math.sin(v * 60); return a * (0.82 + 0.3 * (1 - v)); } });
  const [A, B, C] = once(G, 'mola', () => {
    const [a, b, c] = [mesh(), mesh(), mesh()]; const P = at(0, 0, 0); const H = (t) => 0.45 * Math.sin(Math.PI * Math.min(1, 0.04 + t * 0.72)) ** 0.62 * (1 - 0.12 * t); const W = (t) => 0.115 * Math.sin(Math.PI * Math.min(1, 0.05 + t * 0.6)) ** 0.7 * (1 - 0.72 * t * t);
    skin(a, 'tk-mola', P, (u, v) => { const t = v; const [co, si] = [Math.cos(u * TAU), Math.sin(u * TAU)]; const edge = v > 0.9 ? 0.025 * Math.sin(co * 11) * (v - 0.9) * 10 : 0; return [si * W(t) * (1 - 0.35 * Math.abs(co)), co * H(t), (t - 0.5) * 1.0 + edge]; }, 24, 18, { round: true, uv: (u, v) => [v, (Math.cos(u * TAU) + 1) / 2], sh: (u) => above(Math.cos(u * TAU)) });
    for (const [m, s] of [[b, 1], [c, -1]]) skin(m, 'tk-fin', P, (u, v) => { const w = 0.2 * (1 - 0.72 * v ** 1.4); return [0.02 * (1 - v) * Math.sin(u * TAU), s * v * 0.56, (u - 0.5) * w + 0.17 * v * v]; }, 6, 7, { round: true, uv: (u, v) => [u, v], sh: s > 0 ? 0.95 : 0.55 });
    return [G.mesh(a), G.mesh(b), G.mesh(c)];
  }); const [a, b, c] = [A, B, C].map((q) => ({ ...q, tint, cast: false }));
  return { items: [a, b, c], to(x, y, z, yaw, beat, k = 1, roll = 0) { const M = mat4.at(x, y, z, -yaw, 0, roll, k); a.m = M; b.m = mat4.mul(M, mat4.at(0, 0.36, 0.24, 0, 0, beat * 0.55)); c.m = mat4.mul(M, mat4.at(0, -0.36, 0.24, 0, 0, -beat * 0.55)); } };
}
// Many of them, all the way around a circle that's r wide, going the same way. It's one thing, and it turns around its middle.
export function shoal(m, { n = 60, r = 5, wide = 1.4, high = 0.8, seed = 1, name = 'sardine', k = 1.3, arc = TAU } = {}) {
  const d = dicer(seed); for (let i = 0; i < n; i++) { const a = arc * (i + d() * 0.9) / n; const q = r + (d() - 0.5) * wide * Math.sin(a * 1.5 + 1) + (d() - 0.5) * 0.5; const P = at(Math.sin(a) * q, (d() - 0.5) * high + 0.25 * Math.sin(a * 2), Math.cos(a) * q, a - Math.PI / 2 + (d() - 0.5) * 0.14, 0, 0, k * (0.85 + 0.3 * d())); body(m, P, name, { fine: 0.6 }); tail(m, (x, y, z) => P(x, y, z + KIND[name].l / 2), name); }
}
// They live in the sand with their heads out. n of them, on a patch that's w by d. Its bottom is at 0.
export function eels(m, { n = 9, w = 1.1, d = 0.7, seed = 1 } = {}) {
  const r = dicer(seed); for (let i = 0; i < n; i++) { const [x, z, h, a] = [(r() - 0.5) * w, (r() - 0.5) * d, 0.2 + r() * 0.2, r() * 0.7 - 0.35]; const s = (t) => 0.03 * Math.sin(t * 4 + i); const pts = []; for (let k = 0; k <= 9; k++) { const t = k / 9; pts.push([x + s(t) * Math.cos(a) + 0.05 * t ** 3, t * h - 0.03 - 0.012 * Math.max(0, t - 0.86) * 9, z + s(t) * Math.sin(a)]); } const e = pts[8]; pts.push([e[0] + 0.028, e[1] + 0.012, e[2] + 0.004], [e[0] + 0.05, e[1] - 0.002, e[2] + 0.006]);
    tubeOf(m, 'tk-eel', at(0, 0, 0), pts, 0.0095, { n: 6, sh: 0.85, taper: (t) => (t > 0.95 ? 0.6 : t > 0.78 ? 1.25 : 1) }); }
}
stuff.eel = () => stuff('tk-eel', { m: 0.12, n: 64, mode: 1, f: (u, v, x, y) => (h2(x >> 2, y >> 2, 2) > 0.72 ? 0.2 : 0.8) });

// A jellyfish, r wide. The bell and what hangs down from it move by themselves. It's thin, so its edge is the lightest part of it.
export function jelly(G, tint) {
  const [A, B] = once(G, 'jelly', () => {
    const [a, b] = [mesh(), mesh()]; const N = 18; const rim = (u) => 1 + 0.045 * Math.cos(u * TAU * 8);
    skin(a, 'tk-jelly', at(0, 0, 0), (u, v) => { const q = Math.sin(v * 1.75) / Math.sin(1.75); const h = 0.72 * Math.cos(v * 1.62); const k = rim(u) ** (v * v); return [Math.cos(u * TAU) * q * k, h, Math.sin(u * TAU) * q * k]; }, N, 9, { round: true, uv: (u, v) => [u, v], sh: (u, v) => 0.24 + 0.5 * v ** 3 });
    skin(a, 'tk-jelly', at(0, 0, 0), (u, v) => { const q = 0.97 - 0.75 * v; return [Math.cos(u * TAU) * q, -0.045 + 0.42 * v * (1 - 0.3 * v), Math.sin(u * TAU) * q]; }, N, 3, { round: true, uv: (u, v) => [u, 1 - v], sh: (u, v) => 0.3 * (1 - v) + 0.06 });
    for (let i = 0; i < 4; i++) { const t = i / 4 * TAU + 0.4; const [c, s] = [Math.cos(t), Math.sin(t)]; const w = (v) => 0.17 * (1 - 0.7 * v) * (1 + 0.45 * Math.sin(v * 22 + i)); skin(b, 'tk-plain', at(0, 0, 0), (u, v) => { const o = (u - 0.5) * 2 * w(v); const e = 0.2 * (1 - v * 0.4) + 0.07 * Math.sin(v * 9 + i * 2); return [c * e - s * o, 0.1 - v * 2.1, s * e + c * o]; }, 3, 16, { sh: (u, v) => 0.62 * (1 - 0.75 * v) * (0.7 + 0.6 * Math.abs(u - 0.5)) }); }
    for (let i = 0; i < 16; i++) { const t = i / 16 * TAU; const [c, s] = [Math.cos(t), Math.sin(t)]; const l = 2.2 + 1.3 * h2(i, 1, 4); const pts = Array.from({ length: 10 }, (_, k) => { const v = k / 9; const e = 0.95 - 0.35 * v + 0.07 * Math.sin(v * 8 + i * 1.7); return [c * e, -0.04 - v * l, s * e]; }); tubeOf(b, 'tk-plain', at(0, 0, 0), pts, 0.013, { n: 3, sh: 0.5, taper: (v) => 1 - 0.7 * v }); }
    return [G.mesh(a), G.mesh(b)];
  }); const [a, b] = [{ ...A, tint }, { ...B, tint }];
  return { items: [a, b], to(x, y, z, r, beat, lean, ry) { const w = r * (1 - 0.17 * beat); const h = r * (1 + 0.24 * beat); const M = mat4.at(x, y, z, ry, lean, lean * 0.6); const S = (p, q) => { const o = new Float32Array(M); for (let i = 0; i < 3; i++) { o[i] *= p; o[4 + i] *= q; o[8 + i] *= p; } return o; }; a.m = S(w, h); b.m = S(w * 0.96, r * (1 + 0.07 * beat)); } };
}
export const jellyStuff = () => { stuff('tk-jelly', { n: 128, mode: 1, f: (u, v) => { const ray = Math.abs(Math.sin(u * Math.PI * 16)); return 0.55 + 0.3 * st(0.86, 1, ray) * st(0.2, 0.7, v) + 0.4 * st(0.9, 0.99, v) + 0.35 * st(0.24, 0.19, Math.abs(v - 0.36) + 0.12 * Math.cos(u * TAU * 4)); } }); stuff.eel(); };

// A ray, seen from below: its wings go up and down, one on each side.
export function ray(G, tint) {
  const [A, B] = once(G, 'ray', () => {
    const [a, b] = [mesh(), mesh()]; const P = at(0, 0, 0); const half = (m, s) => skin(m, 'tk-ray', P, (u, v) => { const x = v; const front = -0.42 + 0.5 * x ** 1.25; const back = 0.5 - 0.36 * x ** 0.8; const z = mix(front, back, u); return [s * x * 0.72, 0.075 * (1 - x) ** 1.6 * Math.sin(u * Math.PI) ** 0.7 + 0.03 * x * x, z]; }, 10, 9, { uv: (u, v) => [u, v], sh: (u, v) => 0.85 - 0.3 * v });
    half(a, 1); skin(a, 'tk-ray', P, (u, v) => { const x = v; const front = -0.42 + 0.5 * x ** 1.25; const back = 0.5 - 0.36 * x ** 0.8; return [x * 0.72, -0.045 * (1 - x) ** 1.6 * Math.sin(u * Math.PI) ** 0.7 + 0.03 * x * x, mix(front, back, u)]; }, 10, 9, { uv: (u, v) => [u, v], sh: (u, v) => 0.62 - 0.2 * v });
    tubeOf(b, 'tk-plain', P, [[0, 0, 0.45], [0.01, 0.005, 0.9], [-0.02, 0, 1.35], [0.01, 0.01, 1.8]], 0.013, { n: 4, sh: 0.3, taper: (t) => 1 - 0.8 * t }); return [G.mesh(a), G.mesh(b)];
  }); const L = { ...A, tint }; const R = { ...A, tint }; const T = { ...B, tint }; const flip = mat4.at(); flip[0] = -1;
  return { items: [L, R, T], to(x, y, z, yaw, beat, k = 1, roll = 0) { const M = mat4.at(x, y, z, -yaw, 0, roll, k); R.m = mat4.mul(M, mat4.at(0, 0, 0, 0, 0, beat * 0.42)); L.m = mat4.mul(mat4.mul(M, flip), mat4.at(0, 0, 0, 0, 0, beat * 0.42)); T.m = M; } };
}
export const rayStuff = () => stuff('tk-ray', { n: 64, once: true, mode: 1, f: (u, v) => { const g = v < 0.34 && u > 0.2 && u < 0.52 && Math.abs(fr((u - 0.2) * 16) - 0.5) < 0.17 && v > 0.12 ? 0.35 : 1; return (0.86 - 0.35 * st(0.82, 1, v) + 0.2 * (nz(u, v) - 0.5)) * g; } });

// ───────────────────────── the one that isn't there ─────────────────────────
// The part of it that goes over the tunnel. It's seen from underneath: a long belly with grooves in it, and two flaps that it steers with. There isn't an end of it that anybody would call its head. LONG meters.
export const HULL = 21;
export function hull(G, tint, air) {
  const [A, B] = once(G, 'hull', () => {
    const [a, b] = [mesh(), mesh()]; const P = at(0, 0, 0); const R = (t) => Math.sin(Math.PI * Math.min(1, 0.02 + 0.98 * t) ** 0.72) ** 0.62; const k = level();
    skin(a, 'tk-hide', P, (u, v) => { const t = (u - 0.5) * Math.PI * 1.25; const [c, s] = [Math.cos(t), Math.sin(t)]; const q = R(v); const groove = 0.075 * q * (1 - Math.abs(Math.sin(t * 9)) ** 0.5) * st(1.25, 0.8, Math.abs(t)); return [s * 2.35 * q + 0.25 * Math.sin(v * 5), -(c * 1.45 - 0) * q + groove, (v - 0.5) * HULL]; }, k ? 54 : 26, k ? 44 : 20, { uv: (u, v) => [v * HULL / 6, u * 1.2], sh: (u, v) => { const t = Math.abs(u - 0.5) * 2; const g = 1 - Math.abs(Math.sin((u - 0.5) * Math.PI * 1.25 * 9)) ** 0.5; return (0.07 + 0.5 * t ** 2.6) * (1 - 0.55 * g * st(1, 0.6, t)) * (0.55 + 0.45 * R(v)); } });
    skin(b, 'tk-hide', P, (u, v) => [v * 3.4, -0.5 * v * v - 0.1 * (1 - v), (u - 0.5) * 2.3 * (1 - 0.6 * v ** 1.5) + 1.5 * v * v], 8, 10, { uv: (u, v) => [u * 0.4, v * 0.6], sh: (u, v) => 0.12 + 0.3 * v }); return [G.mesh(a), G.mesh(b)];
  }); const [a, l, r] = [{ ...A }, { ...B }, { ...B }].map((q) => Object.assign(q, { tint, air, cast: false, on: false })); const flip = mat4.at(); flip[0] = -1;
  // z: where its middle is. It goes toward -z. on: it's there at all.
  return { items: [a, l, r], to(on, x, y, z, beat) { for (const it of [a, l, r]) it.on = on; if (!on) return; const M = mat4.at(x, y, z, 0.03 * Math.sin(z * 0.2)); a.m = M; r.m = mat4.mul(M, mat4.at(1.75, -0.4, -4.2, 0, 0, beat * 0.3)); l.m = mat4.mul(mat4.mul(M, flip), mat4.at(1.75, -0.4, -4.2, 0, 0, beat * 0.3)); } };
}
// Its skin goes around in a circle with the tank. BIG: how far out its middle is, how high it reaches. It's worked out in angles, so it can be turned a little at a time and it's always right (tank.js).
// How far it sticks out is relief(b, y): b is how far along it, in meters. What there is on it, in order, is in parts: [what, from, to].
export function hideStuff(gain = 1) {
  stuff('tk-hide', { m: 6, n: 512, mode: 1, gain, f(u, v, x, y) { let a = 0.52 + 0.62 * (nz(u, v * 2) - 0.5) + 0.5 * (nz(u * 3, v * 9) - 0.5) + 0.2 * (nz(u * 9 + 0.3, v * 14) - 0.5) + 0.08 * (h2(x, y, 7) - 0.5); const i = Math.floor(u * 9); const j = Math.floor(v * 13); const d = Math.hypot((fr(u * 9) - 0.2 - 0.6 * h2(i, j, 21)) * 1.4, (fr(v * 13) - 0.2 - 0.6 * h2(i, j, 22)) * 0.9); if (h2(i, j, 23) > 0.72 && d < 0.13) a += 0.2 * st(0.13, 0.08, d); const s = Math.floor(v * 7); const line = Math.abs(fr(v * 7) - 0.3 - 0.3 * h2(s, 1, 25) - 0.16 * Math.sin(u * TAU + s)); if (line < 0.012 && nz(u * 2, s * 0.17) > 0.5) a += 0.2; return a; } });
  // The light that goes along it: which part of the row is on changes all the time (pulse).
  const t = textures('tk-pulse'); if (!t.own) Object.assign(t, { size: 64, data: new Uint8Array(4096), mode: 1, gain: 1.5, once: true, bump: 0, own: true });
}
const strip = [new Uint8Array(4096), new Uint8Array(4096)]; let flip = 0;
export function pulse(t) { const d = strip[flip ^= 1]; for (let x = 0; x < 64; x++) { const q = fr(x / 64 * 1.35 - t * 0.085); const v = 26 + 229 * Math.exp(-(((q - 0.5) / 0.075) ** 2)); for (let y = 0; y < 64; y++) d[y * 64 + x] = v; } textures('tk-pulse').data = d; }
export const pleat = (y, k) => k * 0.15 * (1 - Math.abs(Math.sin(y * 3.4)) ** 0.55) * st(3.4, 2.2, y) * st(-1.6, -0.6, y);
