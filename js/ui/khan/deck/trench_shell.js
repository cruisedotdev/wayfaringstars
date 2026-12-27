// What a shell does (Agnes Khan's horror; docs/khan/HORROR18.md §9). The two events that have them share this (barrage in trench_events.js, buried in trench_more.js).
//
//   shells(K, T)          a column of earth, what comes down again for the next few seconds, the light, the sound, and what it does to her head
//     .hit(E, { at: [x, y, z], yaw, take, k, up })      it's hit the edge there. yaw: which way the trench goes. k: how close. up: it went off in the air, so nothing gets thrown up, and it's only stones
//     .step(E, dt, floor)     every frame. floor: how high the ground is there     .off()
//     A light goes on once for each of them, and they're seconds apart. With Reduce motion or Gentler horror there's no light, and nothing shakes.
//   falling(K, build, o)  something that's up there and comes down. .go({ from, to, ry, wait, long, bounce, land }), .step(dt), .off()
//   hanging(K, side, s)   a lamp on a stake that swings. .push(v), .out(), .step(dt, calm), .fresh()
//   burst(K, n)           a few clods that jump out of a wall           along(D, x, z)     how far along she is
import { piece, noise, dicer, mix, stake, fine, make, shine } from './trench_kit.js';
import { lampsOf } from '../stands.js';
import { lantern, FLAME } from './trench_props.js';
import { loose } from './trench_places.js';
import { skin } from '../shape.js';
import { mat4 } from '../gl.js';
import { snd } from '../snd.js';
import { ease } from '../view.js';

const PI = Math.PI; const TAU = PI * 2; const G9 = 9.8;
export function along(D, x, z) { let best = [0, 1e9]; for (let i = 0; i < D.n - 1; i++) { const [a, b] = [D.path[i], D.path[i + 1]]; const [dx, dz] = [b[0] - a[0], b[1] - a[1]]; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); const d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (d < best[1]) best = [D.S[i] + t * D.len[i], d]; } return best[0]; }
// One lump of it, w across, at x, y, z.
const clod = (m, x, y, z, w, i) => skin(m, i % 5 ? 'tr-clay' : 'tr-mud', (...p) => p, (u, v) => { const [t, p] = [u * TAU, (v - 0.5) * PI]; const q = w * (0.6 + 0.8 * noise(Math.cos(t) * 2 + 4 + i, v * 5, 3)); return [x + Math.cos(t) * Math.cos(p) * q, y + Math.sin(p) * q * 0.8, z + Math.sin(t) * Math.cos(p) * q]; }, w > 0.045 && fine() ? 6 : 5, w > 0.045 && fine() ? 4 : 3, { round: true, sh: 0.7 + 0.8 * noise(i * 3.1, w * 40, 2) });
// It's been thrown up out of the ground, so it gets the light from everywhere.
const lit = (G, m) => G.mesh(shine(m, lampsOf(1.15), { sky: () => 1, clear: () => 1 }), { on: false, cast: false }); const twin = (it) => ({ ...it });
export function burst(K, n = 18) {
  const m = make(); const r = dicer(5); clod(m, 0, 0, 0, 0.055, 1); const one = lit(K.G, m); const all = Array.from({ length: fine() ? n : n >> 1 }, () => { const it = twin(one); K.S.items.push(it); return { it, t: 9 }; });
  return { go(x, y, z, k = 1) { for (const c of all) Object.assign(c, { t: 0, x: x + (r() - 0.5) * 0.7, y: y + r() * 0.3, z: z + (r() - 0.5) * 0.7, vx: (r() - 0.5) * 3.4 * k, vy: (0.5 + 2.6 * r()) * k, vz: (r() - 0.5) * 3.4 * k, s: 0.5 + r() * 1.3, w: r() * 9, on: true }); }, step(dt, floor = 0) { for (const c of all) { if (!c.on) { c.it.on = false; continue; } c.t += dt; c.vy -= 9.5 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; if (c.y < floor + 0.03) { c.y = floor + 0.03; c.vx = c.vz = c.vy = 0; c.w = 0; if (c.t > 6) c.on = false; } c.it.on = c.on; c.it.m = mat4.at(c.x, c.y, c.z, c.t * c.w, c.t * c.w * 0.7, 0, c.s); } }, off() { for (const c of all) c.on = c.it.on = false; } };
}

// Stretched along each of its own directions, turned by yaw, and put somewhere.
const stretch = (x, y, z, yaw, a, b, c) => { const [q, s] = [Math.cos(yaw), Math.sin(yaw)]; return new Float32Array([a * q, 0, -a * s, 0, 0, b, 0, 0, c * s, 0, c * q, 0, x, y, z, 1]); };
export function shells(K, T) {
  const { G, S } = K; const r = dicer((K.seed || 1) * 3 + 11); const item = (one) => { const it = twin(one); S.items.push(it); return it; }; const n = fine() > 1 ? 90 : fine() ? 60 : 34;
  // The column. It's narrow at the bottom and it comes apart at the top.
  const pm = make(); for (let i = 0; i < n; i++) { const h = r() ** 0.8; const t = r() * TAU; const q = (0.1 + 0.62 * h ** 1.4) * Math.sqrt(r()); clod(pm, Math.cos(t) * q, h, Math.sin(t) * q, 0.03 + 0.075 * r() * (1.25 - h), i); } const pl = lit(G, pm); const column = [item(pl), item(pl)];
  // What comes down. It's in the trench, so it's as narrow as that is, and it's a lot of small ones and a few big ones.
  const TALL = 3; const rm = make(); for (let i = 0; i < n * 2; i++) clod(rm, (r() - 0.5) * 1.3, r() * TALL, (r() - 0.5) * 3.4, r() < 0.1 ? 0.045 + 0.05 * r() : 0.007 + 0.022 * r() ** 2, i); const rl = lit(G, rm); const rain = Array.from({ length: fine() ? 12 : 7 }, () => ({ it: item(rl), t: 0, on: false }));
  const light = { x: 0, y: 4, z: 0, i: 0, k: 0.05, r: 0.5, far: 60, pri: 50, on: 1, glow: 0.7, air: 0.5 }; S.lights.push(light); let now = null; const kicks = []; let clock = 0;
  const off = () => { for (const c of column) c.on = false; for (const q of rain) q.on = q.it.on = false; light.i = 0; now = null; kicks.length = 0; clock = 0; };
  return {
    get busy() { return !!now; },
    hit(E, { at, yaw = 0, take = 0, k = 1, up = false }) {
      const quiet = E.calm || T.soft; const v = T.soft ? 0.3 : 1; now = { t: 0, at, yaw, up, k, quiet, deaf: false, back: false }; snd.play('trhit', { v: v * (0.75 + 0.45 * k), take, pan: 0.25 * (r() - 0.5) }); snd.play('trrain', { v: 0.6 * v, at: up ? 0.35 : 1.15 });
      if (!quiet) { Object.assign(light, { x: at[0], y: at[1] + (up ? 5 : 1.3), z: at[2], i: 11 * k }); }
      // It comes up through her feet first, and then it goes on for a while.
      if (!quiet) for (let i = 0; i < 9; i++) kicks.push([clock + i * 0.1 + 0.03 * r(), { y: (i % 2 ? 1 : -1) * 4.4 * k * 0.72 ** i, f: (r() - 0.5) * 2 * k * 0.75 ** i, pitch: (i % 2 ? -1 : 1) * 3.6 * k * 0.74 ** i, roll: (r() < 0.5 ? -1 : 1) * 3.4 * k * 0.76 ** i }]); E.V.body.scare(T.soft ? 0.4 : 1);
      rain.forEach((q, i) => Object.assign(q, { on: true, wait: (up ? 0.3 : 0.85) + i * (up ? 0.24 : 0.29) + 0.12 * r(), y: up ? 3.6 : 5 + 1.5 * r(), v: up ? 5 : 1, a: (r() - 0.5) * 1.6, turn: r() < 0.5 ? 0 : PI })); column.forEach((c) => { c.on = !up; });
    },
    step(E, dt, floor = 0) {
      clock += dt; while (kicks.length && kicks[0][0] <= clock) E.V.body.kick(kicks.shift()[1]); light.i = Math.max(0, light.i * Math.exp(-dt * 7) - dt * 0.4); if (!now) return; const s = now; s.t += dt; const { at, t, k } = s;
      if (!s.up) column.forEach((c, i) => { const w = [9.4, 6.2][i] * (0.7 + 0.3 * k); const h = w * t - G9 / 2 * t * t; c.on = h > 0.05 && t < 2.1; const wide = ([0.8, 1.5][i] + 0.9 * t) * k; if (c.on) c.m = stretch(at[0], at[1] - 0.3, at[2], s.yaw + i * 2, wide, h, wide); });
      for (const q of rain) { if (!q.on) continue; q.wait -= dt; if (q.wait > 0) continue; q.v += G9 * dt; q.y -= q.v * dt; q.it.on = q.y > floor - TALL; if (!q.it.on) { q.on = false; continue; } const [c, z] = [Math.cos(s.yaw), Math.sin(s.yaw)]; q.it.m = stretch(at[0] + (s.side?.[0] || 0) + z * q.a, q.y, at[2] + (s.side?.[1] || 0) - c * q.a, -s.yaw + q.turn, 1, 1, 1); }
      // Dust, and then she can't hear anything but her own ears.
      const dust = ease(t / 0.35) * (1 - ease((t - 1.6) / 5)); E.mood.fog = 1 + (T.soft ? 1.5 : 7 * k) * dust; const dip = Math.exp(-t * 1.1); E.mood.lamp = s.quiet ? 1 - 0.35 * dip : 1 - dip * (0.62 + 0.3 * Math.sin(t * 31) * Math.sin(t * 17));
      if (!T.soft && k > 0.6 && t > 0.55 && !s.deaf) { s.deaf = true; snd.play('trring', { v: 1.7 * k }); snd.hush(0.24, 0.25); } if (s.deaf && t > 1.9 && !s.back) { s.back = true; snd.hush(1, 5); } if (t > 7) { now = null; E.mood.fog = E.mood.lamp = 1; }
    },
    // Where it comes down isn't where it hit: the middle of the trench is that far away from there.
    over(dx, dz) { if (now) now.side = [dx, dz]; }, off, leave(E) { if (now?.deaf && !now.back) snd.hush(1, 1); off(); if (E) E.mood.fog = E.mood.lamp = 1; },
  };
}
export function falling(K, build, o = {}) {
  const it = loose(K, build, { amb: 0.75, ...o, item: { on: false } }); let f = null;
  return { it, off() { f = null; it.on = false; }, go(q) { f = { t: -(q.wait || 0), long: 0.7, bounce: 0.05, spin: 3, ...q }; it.on = true; }, step(dt) {
    if (!f) return; if (f.t < f.long + 0.3) f.t += dt; const u = Math.max(0, Math.min(1, f.t / f.long)); const b = Math.max(0, Math.min(1, (f.t - f.long) / 0.28)); if (u >= 1 && !f.down) { f.down = true; f.land?.(); } const y = mix(f.from[1], f.to[1], u * u) + f.bounce * Math.sin(b * PI); const e = 1 - u; it.m = mat4.at(mix(f.from[0], f.to[0], u), y, mix(f.from[2], f.to[2], u), (f.ry || 0) + e * f.spin * 0.3, (f.rx || 0) + e * f.spin * 0.5 - (f.lean || 0) * e, (f.rz || 0) + e * f.spin * 0.2);
  } };
}
export function hanging(K, side, s, { y = 1.86, i = 1.9, out = 0.27, seed = 1 } = {}) {
  const { m, D, S } = K; stake(m, D, side, s, { top: y + 0.16, out: 0.09, r: 0.042, seed: seed + 3 }); const P = D.on(side, s, { y: 0, out: 0.02, flat: true }); piece({ m, P }, null, (k) => { k.rod('gray', [[0, y + 0.05, 0], [0, y + 0.07, out - 0.03], [0, y + 0.03, out + 0.005], [0, y + 0.005, out]], 0.006, { sh: 1.1, n: 5 }); });
  const c = P(0, y, out); const it = loose(K, (F) => lantern(F), { amb: 0.6, lamp: { x: 0, y: FLAME, z: 0, i: 0.7, k: 3 } }); const cold = loose(K, (F) => { const q = { ...F, m: make() }; lantern(q); q.m.parts.delete('glow'); for (const [n, l] of q.m.parts) F.m.parts.set(n, l); }, { amb: 0.75, item: { on: false } }); const l = { x: c[0], y: c[1] + FLAME, z: c[2], i, k: 0.55, far: 13, r: 0.05 }; S.lights.push(l); const yaw = -D.yaw(s); const o = { a: 0, v: 0, b: 0, w: 0, lit: true };
  const h = { at: c, get lit() { return o.lit; }, push(v) { o.v += v; o.w += v * 0.6; }, out() { o.lit = false; }, fresh() { Object.assign(o, { a: 0, v: 0, b: 0, w: 0, lit: true }); h.step(0, true); }, step(dt, calm) {
    o.v += (-o.a * 34 - o.v * 0.5) * dt; o.a += o.v * dt; o.w += (-o.b * 38 - o.w * 0.6) * dt; o.b += o.w * dt; const [a, b] = calm ? [0, 0] : [o.a, o.b]; const M = mat4.at(c[0], c[1], c[2], yaw, a, b); for (const [q, on] of [[it, o.lit], [cold, !o.lit]]) { q.m = M; q.on = on; } l.x = c[0] + M[4] * FLAME; l.y = c[1] + M[5] * FLAME; l.z = c[2] + M[6] * FLAME; l.i = o.lit ? i : 0; } }; h.step(0, true); return h;
}
