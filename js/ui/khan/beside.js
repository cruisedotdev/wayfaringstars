// What can go off next to her in the streets, when she's out for milk (docs/khan/HORROR14.md §2, fright.js). Each of these goes around a street that's been planned already
// (town.js), and it's the same street, only with that standing in it. milk.js picks which one. The third one's the railroad crossing, and that's in spots.js.
//
//   dog(P, goes)   a gate in somebody's wall. There's a bowl in front of it, and a chain that goes under it, and the chain's being pulled in. When she's right next to it
//                  something runs into the gate from the other side, and it barks. She never sees it
//   can(P, goes)   a drinks machine that isn't well. When she's gone past it a can falls down
//
// goes: whether it goes off, and mute: it doesn't after all, because it'd be too close to another one. If there's no room for it along that street it's only a street.
import * as K from './street.js';
import { still } from './shimmer.js';
import { snd } from './snd.js';
import { ready, bang } from './fright.js';
import { clamp, bearing, dist, panOf } from './view.js';

const from = (E, name, p, v, o = {}) => snd.play(name, { v: v * clamp(1.9 / (1 + dist(E.cam, p.x, p.z) * 0.24), 0.12, 1), pan: panOf(bearing(E.cam, p.x, p.z)) * clamp(dist(E.cam, p.x, p.z) / 2.5, 0, 1), ...o });
// As close to the middle of the street as there's room, and at the end of it only if there isn't any. Nothing else is standing around in that street.
const spotIn = (B, P, w) => B.take(w, (q) => { const N = P.N || -20; const z = q.F.P((q.a0 + q.a1) / 2, 0, 0)[2]; return q.w ? null : Math.abs(z - N * 0.55) + (q.end ? 60 : 0) + (q.kind === 'rails' ? 9 : 0) + (z > -4 || z < N + 1 ? 20 : 0); });
// Where she is, seen from it: how far along the wall, and how far away.
const beside = (F, me) => { const [dx, dz] = [me.x - F.x, me.z - F.z]; return { off: dx * Math.cos(F.ry) - dz * Math.sin(F.ry), d: Math.hypot(dx, dz) }; };

// When it runs into the gate, in the recording, and how hard.
const HITS = [[0, 1], [1.2, 0.8], [2.56, 0.3], [3.86, 0.25]];
export function dog(P, goes) {
  let S = null; const [H, HALF, Y] = [1.7, 0.78, 0.13];
  return { ...P, has: [], fright: 'dog', goes, * build(B) {
    if (P.build) yield* P.build(B); const q = spotIn(B, P, 2.3); if (!q) return; const { r } = B; const m = B.mesh(); const F = q.F.to(m).sub(clamp((q.a0 + q.a1) / 2 + (r() - 0.5) * 0.6, q.a0 + 1.12, q.a1 - 1.12), 0, 0);
    // Two posts, and it's black in between them. The gate's in front of that.
    for (const e of [-1, 1]) { F.box('plaster', e * (HALF + 0.11), 0.95, 0.03, 0.2, 1.9, 0.26, { sh: 0.95, foot: 0.75 }); F.box('gray', e * (HALF + 0.11), 1.925, 0.03, 0.25, 0.05, 0.31, { sh: 1.05 }); } F.quad('black', [-HALF - 0.02, 0, 0.012], [HALF + 0.02, 0, 0.012], [HALF + 0.02, 1.86, 0.012], [-HALF - 0.02, 1.86, 0.012]); F.box('gray', 0, 0.012, 0.09, 2 * HALF, 0.024, 0.16, { sh: 0.75, faces: 'nsewt' }); for (const y of [0.5, 1.5]) for (const e of [-1, 1]) F.tube('iron', e * (HALF + 0.004), y, 0.1, 0.018, 0.12, { seg: 8, sh: 2.5 });
    // The bowl. It's empty.
    { const G = F.sub(0.5, 0, 0.5); const ring = (k, y) => Array.from({ length: 16 }, (_, i) => { const t = i / 16 * Math.PI * 2; return [k * Math.cos(t), y, k * Math.sin(t)]; }); G.loft('gray', [ring(0.13, 0.003), ring(0.115, 0.065), ring(0.105, 0.065), ring(0.085, 0.018), ring(0.001, 0.016)], { sh: 1.7 }); }
    const box = q.F.P(0, 0, 0) && F.P(0, 0, 0.09); const [c, s] = [Math.cos(F.ry), Math.sin(F.ry)]; B.wall({ x: box[0], z: box[2], hw: Math.abs(c) * (HALF + 0.2) + Math.abs(s) * 0.09, hd: Math.abs(s) * (HALF + 0.2) + Math.abs(c) * 0.09, ry: 0 }); yield* B.add(m, { max: 1.6 });
    // The gate: two leaves of ribbed steel, and a padlock.
    const leaves = []; for (const e of [-1, 1]) { const g = B.mesh(); const w = HALF - 0.008; const L = K.on(g, 0, 0, 0, 0); const X = (a) => -e * a; L.box('gray', X(w / 2), H / 2, 0, w, H, 0.02, { sh: 0.95, foot: 0.8 }); for (const y of [0.02, H * 0.5, H - 0.02]) L.box('gray', X(w / 2), y, 0.016, w, 0.045, 0.03, { sh: 1.35 }); for (const a of [0.02, w - 0.02]) L.box('gray', X(a), H / 2, 0.016, 0.045, H, 0.03, { sh: 1.35 }); for (let i = 1; i < 7; i++) L.box('dark', X(i * w / 7), H / 2, 0.0105, 0.012, H - 0.06, 0.004, { sh: 3.4, faces: 's' }); if (e < 0) { L.box('iron', X(w - 0.02), 0.98, 0.04, 0.17, 0.05, 0.02, { sh: 2.6 }); L.pad('iron', X(w + 0.01), 0.9, 0.058, 0.06, 0.07, 0.03, { r: 0.008, sh: 3 }); }
      const p = F.P(e * HALF, Y, 0.1); const it = yield* B.add(g, { x: p[0], y: Y, z: p[2], ry: F.ry, max: 1.6 }); leaves.push((a) => it.set(p[0], Y, p[2], F.ry + e * a)); }
    // The chain. It's in the street, and it goes under there. It gets pulled in, a little at a time.
    const g = B.mesh(); const L = K.on(g, 0, 0, 0, 0); { const pts = [[0.46, 1.2], [0.26, 1.36], [-0.04, 1.28], [-0.24, 1.04], [-0.16, 0.78], [0.08, 0.6], [0.13, 0.36], [0.05, 0.1], [0.02, -0.8]]; let run = 0; let i = 0; for (let k = 0; k < pts.length - 1; k++) { const [a, b] = [pts[k], pts[k + 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (run < l) { const at = (v) => [a[0] + (b[0] - a[0]) * v / l, 0.022, a[1] + (b[1] - a[1]) * v / l]; L.limb('white', at(run), at(run + 0.05), i % 2 ? 0.013 : 0.021, i % 2 ? 0.013 : 0.021, { n: 6, sh: 1.5 }); run += 0.058; i += 1; } run -= l; } }
    const o = F.P(0, 0, 0); const it = yield* B.add(g, { x: o[0], y: 0, z: o[2], ry: F.ry, max: 1.8 }); const w = B.world(o[0], o[2]); S = { F: { x: o[0], z: o[2], ry: F.ry }, w: { x: w.x, z: w.z }, leaves, pull(k) { const p = F.P(0, 0, -k); it.set(p[0], 0, p[2], F.ry); }, in: 0, to: 0, next: 2, state: 0, t: 0, was: null }; this.spot = S.F; for (const f of leaves) f(0);
  },
  step(E, dt, me, C) {
    P.step?.(E, dt, me, C); if (!S) return; const { off, d } = beside(S.F, me); if (S.in < S.to) { S.in = Math.min(S.to, S.in + dt * 0.16); S.pull(S.in); }
    if (S.state === 0) {
      S.next -= dt; if (S.next < 0 && d < 15) { S.next = 1.9 + Math.random() * 2.4; const k = Math.random() < 0.5 ? 0 : 1; from(E, 'dogchain', S.w, 1.7, { take: k }); S.to = Math.min(0.62, S.in + 0.035 + Math.random() * 0.05); }
      const crossed = Math.abs(off) < 0.3 || (S.was != null && S.was * off < 0); S.was = off; if (!goes || this.mute || !crossed || d > 3.8 || !ready(E)) return;
      S.state = 1; S.t = 0; S.to = Math.max(S.in, 0.66); bang(E, 'dog', 'dog', S.w.x, S.w.z, { v: 2.3, kick: { y: 0.16, f: -0.16, pitch: 0.34, roll: 0.2 } });
    } else if (S.state === 1) {
      S.t += dt; let a = 0; for (const [t, k] of HITS) { const u = S.t - t; if (u > 0) a += k * 0.115 * Math.exp(-u * 6.5) * Math.abs(Math.cos(u * 21)); } for (const f of S.leaves) f(still() ? 0 : a); if (S.t > 6) { S.state = 2; for (const f of S.leaves) f(0); }
    }
  } };
}

export function can(P, goes) {
  let S = null;
  return { ...P, has: [], fright: 'can', goes, * build(B) {
    if (P.build) yield* P.build(B); const q = spotIn(B, P, 1.9); if (!q) return; const { r } = B; const [m, g, k] = [B.mesh(), B.mesh(), B.mesh()]; const a = clamp((q.a0 + q.a1) / 2, q.a0 + 0.62, q.a1 - 1.05); const F = q.F.to(m).sub(a, 0, 0.02); const V = q.F.to(g).sub(a, 0, 0.02); K.vending(F, V, r); yield;
    const corner = (a0, a1, c0, c1) => { const [p, s] = [F.P(a0, 0, c0), F.P(a1, 0, c1)]; B.wall({ x: (p[0] + s[0]) / 2, z: (p[2] + s[2]) / 2, hw: Math.abs(p[0] - s[0]) / 2, hd: Math.abs(p[2] - s[2]) / 2, ry: 0 }); }; corner(-0.55, 0.55, -0.02, 0.76); corner(0.55, 1.0, -0.02, 0.62); yield* B.add(m); const light = yield* B.add(g, { plain: true });
    // What falls down is caught in the flap, and that's where it stays.
    K.on(k, 0, 0, 0, 0).tube('gray', 0, 0, 0, 0.032, 0.122, { axis: 'x', seg: 10, sh: 1.6 }); const p = F.P(-0.05, 0.225, K.VEND.d + 0.012); const it = yield* B.add(k, { x: p[0], y: p[1], z: p[2], ry: F.ry }); it.on = false; const b = F.P(0, 0, 0.8); const l = F.P(0, 1.35, 1.0); const w = B.world(b[0], b[2]);
    S = { F: { x: b[0], z: b[2], ry: F.ry }, w: { x: w.x, z: w.z }, light, it, lamp: B.light({ x: l[0], y: l[1], z: l[2], i: 0, k: 0.5, far: 34, on: 1, pri: 0, air: 0.8, glow: 0.4 }), hum: B.sound('vend', b[0], b[2], { v: 0.4, reach: 12 }), buzz: B.sound('ballast', b[0], b[2], { v: 0.4, reach: 10 }), next: 1, dip: 0, deep: 0, state: 0, side: 0 }; this.spot = S.F;
  },
  step(E, dt, me, C) {
    P.step?.(E, dt, me, C); if (!S) return; const { off, d } = beside(S.F, me);
    // The light goes down and comes up again, now and then twice in a row, and never more than twice in a second.
    S.next -= dt; if (S.next < 0 && S.dip <= 0) { S.dip = 0.07 + Math.random() * 0.12; S.deep = 0.45 + Math.random() * 0.45; S.next = Math.random() < 0.35 ? 0.55 : 1 + Math.random() * 2.6; } S.dip = Math.max(0, S.dip - dt); const k = still() ? 0.85 : S.dip > 0 ? 1 - S.deep : 0.92 + 0.05 * Math.sin(E.t * 9); S.light.gain = k; S.lamp.i = 2.1 * k; S.buzz.v = S.dip > 0 ? 0.6 : 0.4;
    if (S.state === 1) { S.t += dt; if (S.t > 0.1) S.it.on = true; if (S.t > 1) S.state = 2; } if (S.state) return; if (Math.abs(off) > 1.1 && d > 1.6) { if (!S.side) S.side = Math.sign(off); } if (!goes || this.mute || !S.side || off * S.side > -0.55 || d > 4.6 || !ready(E)) return;
    S.state = 1; S.t = 0; bang(E, 'can', 'candrop', S.w.x, S.w.z, { v: 0.85, kick: { y: 0.035, f: -0.04, pitch: 0.1, roll: 0.04 }, scare: 0.4 });
  } };
}
