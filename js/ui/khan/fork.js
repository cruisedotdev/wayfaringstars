// Two ways home, on the walk with the milk (docs/khan/HORROR16.md). Straight on it's an alley between the backs of the houses. There isn't any light in it, but
// she can see the drinks machine at the other end. The street goes around all of those houses, with lamps along it, and it comes out at the same drinks machine. That's
// twice as far. Both of them are really there, so she can go into the one and turn around, or go all the way around and come back through.
//
//   fork({ seed, turn })     turn: which way it goes on in the end. The street goes off to the other side. What a place is, is at the top of town.js
//     P.went                 'dark' or 'lit', once she's at the machine
//     P.inside               is she in the alley right now
//
// There's something in the alley. She only hears it breathing, first in front of her and then behind her, and it doesn't come out into the light. Nothing's ever drawn there.
import { K, W, SQ, seeded, road, turned } from './town.js';
import { rect, front, small, thin } from './spots2.js';
import { piece, meter, drain } from './curb.js';
import { textures } from './places.js';
import { snd } from './snd.js';
import { gentle, clamp, ease, wrap } from './view.js';

const PI = Math.PI;
// Where the walls of the alley are, from the one end of it to the other: how far in, and how far from the middle.
const WALLS = { l: [[0, -0.9], [0.3, -0.72], [0.66, -0.92]], r: [[0, 0.88], [0.44, 0.7], [0.8, 0.9]] };
const NEXT = { i: 0.85, k: 7 }; // how much she can see of what's right next to her. A step further away it's black
const along = (x0, x1, z, face, kinds) => ({ x: (x0 + x1) / 2, z, ry: face > 0 ? 0 : PI, l: Math.abs(x1 - x0), kinds });
const box = (x0, x1, z0, z1) => [Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)];
const pole = (x, z, dx, dz, o = {}) => ({ x, z, ry: Math.atan2(dx, dz), ...o });

// The light in there. Whatever town.js paints is always a little lighter around her (gl.js), so this does it by itself: it's as light as the street at both of the ends, and after a few steps there's nothing.
const lit = (name) => { const t = textures(`${name}~`); if (!t.lit) Object.assign(t, textures(name), { mode: 1, gain: 1, bump: 0, lit: true }); return `${name}~`; };
function* dim(m, z1, z0) {
  const out = K.raw(); const of = (z) => 0.055 * Math.exp(-Math.max(0, Math.min(z1 - z, z - z0)) / 1.15); const V = 9; let n = 0;
  for (const [mat, l] of m.parts) {
    const plain = !!textures(mat).mode; const o = out.list(plain ? mat : lit(mat)); const stack = []; for (let i = 0; i < l.length; i += 27) stack.push(l.slice(i, i + 27));
    while (stack.length) {
      const v = stack.pop(); let far = 0; let k = 0; for (let e = 0; e < 3; e++) { const [p, q] = [e * V, ((e + 1) % 3) * V]; const d = Math.hypot(v[p] - v[q], v[p + 1] - v[q + 1], v[p + 2] - v[q + 2]); if (d > far) { far = d; k = e; } } const near = Math.min(z1 - Math.max(v[2], v[11], v[20]), Math.min(v[2], v[11], v[20]) - z0); if ((n += 1) % 400 === 0) yield;
      if (!plain && far > (near < 5 ? 1.1 : 4)) { const [p, q, r] = [k * V, ((k + 1) % 3) * V, ((k + 2) % 3) * V]; const h = []; for (let j = 0; j < V; j++) h.push((v[p + j] + v[q + j]) / 2); stack.push([...v.slice(p, p + V), ...h, ...v.slice(r, r + V)], [...h, ...v.slice(q, q + V), ...v.slice(r, r + V)]); continue; }
      for (let e = 0; e < 27; e += V) o.push(v[e], v[e + 1], v[e + 2], v[e + 3], v[e + 4], v[e + 5], v[e + 6], v[e + 7], v[e + 8] * (plain ? 1 : of(v[e + 2])));
    }
  } return out;
}

export function fork({ seed = 1, turn = 'left' } = {}) {
  const r = seeded(seed * 599 + 23); const s = turn === 'left' ? 1 : -1; const J0 = -6.4 - r(); const J1 = J0 - SQ; const D = 21 + r() * 1.5; const E0 = J1 - D; const E1 = E0 - SQ; const X = 12.3 + r() * 0.8; const zj = J0 - W; const ze = E1 + W; const B0 = 3.2;
  const z = (u) => J1 - u * D; const wall = (k, u) => { let x = WALLS[k][0][1]; for (const [v, w] of WALLS[k]) if (u >= v - 1e-6) x = w; return x; };
  // The houses that it goes between. e: which side, x: where its wall is, u0 and u1: from where to where.
  const rows = ['l', 'r'].flatMap((k) => WALLS[k].map(([u, x], i) => ({ k, i, e: k === 'l' ? -1 : 1, x, u0: u, u1: WALLS[k][i + 1]?.[0] ?? 1, h: 5.1 + ((i * 0.37 + (k === 'l' ? 0.2 : 0.6) + r() * 0.2) % 1) * 0.9 })));
  const out = (w) => (w.e < 0 ? -(W + 2.3) : B0); const SMALL = ['narrow', 'old', 'yard', 'garage', 'grove']; let S = null; let zone = null;
  const P = {
    name: 'fork', seed, turn, N: E1, noOne: true, went: null, inside: false, last: false, get sound() { return P.inside ? 'tile' : 'floor'; }, out: turned(E1, turn), path: [[0, 0], [0, zj], [s * X, zj], [s * X, ze], [-s * W, ze]], dark: [[0, 0], [0, ze], [-s * W, ze]],
    foot: [[-W, W, J1, 0], box(s * W, s * (X + W), J0, J1), box(s * (X - W), s * (X + W), J1, E0), box(-s * W, s * (X + W), E0, E1), box(-s * (W + 2.3), s * B0, J1, E0)],
    fronts: [front(-s, W, 0, J1), front(s, W, 0, J0), along(s * W, s * (X + W), J0, -1), along(s * B0, s * (X - W), J1, 1, SMALL), front(s, X + W, J0, E1), front(-s, -(X - W), J1, E0, SMALL), along(s * B0, s * (X - W), E0, -1, SMALL), along(-s * W, s * (X + W), E1, 1)],
    poles: [pole(s * (W + 1.7), J0 - 0.27, 0, -1, { can: true }), pole(s * (X + W - 0.27), J1 - 3.2, -s, 0, { horn: true }), pole(s * (X - W + 0.27), J1 - 14.5, s, 0), pole(s * (X - 3.4), E1 + 0.27, 0, 1, { can: true }), pole(s * 2.7, E1 + 0.27, 0, 1)], lamps: [], has: ['bike'],
    solids: rows.map((w) => ({ x0: Math.min(s * w.x, s * out(w)) + 0.05, x1: Math.max(s * w.x, s * out(w)) - 0.05, z0: z(w.u1) + 0.05, z1: z(w.u0) - 0.05, h: w.h })), walls: [...rows.map((w) => rect(1, s * w.x, s * out(w), z(w.u0), z(w.u1))), { x: 0.225 - s * 0.35, z: E1 + 0.4, hw: 0.79, hd: 0.4, ry: 0 }],
    * build(B) {
      const { r: q } = B; const both = (m, x, y, a, ry, len, side, gaps) => ({ m, q: { x, z: a, ry }, len, side, gaps }); S = { t: 0, state: S?.state || 'none', z: 0, wait: 0, drip: 3 };
      const legs = [both(null, 0, 0, 0, 0, -J1, null, [[s, J0, J1]]), both(null, s * W, 0, zj, -s * PI / 2, X, turn, []), both(null, s * X, 0, J1, 0, D + SQ, turn, []), both(null, s * (X - W), 0, ze, s * PI / 2, X, null, [[-s, -(X - W - 0.9), -(X - W + 0.92)]])];
      for (const l of legs) { const m = B.mesh(); yield* road(B, m, -l.len, l.side, { gaps: l.gaps }); yield* B.add(m, l.q); }
      // The machine at the end of it, and it's the only light that she can see from the other side.
      { const m = B.mesh(); const F = K.on(m, -s * 0.35, 0, E1, 0); const V = F.sub(0, 0, 0.02); K.vending(V, V, q); const p = F.P(0, 1.35, 1); const l = { x: p[0], y: p[1], z: p[2], i: B.G.fine ? 2.1 : 1.7, k: 0.5 }; B.lamps.push(l); B.C.homeLamps.push(B.G.fine ? { ...l, air: 0.8, glow: 0.4 } : { ...l, i: 1, k: 0.55 }); B.sound('vend', p[0], p[2], { v: 0.5, reach: 36 }); yield* B.add(m); }
      const out1 = B.mesh(); const m = B.mesh(); const t = B.mesh(); const skins = ['plaster', 'siding', 'shed', 'slats', 'siding', 'plaster']; m.quad('plaster', [-1.3, 0.002, J1], [1.3, 0.002, J1], [1.3, 0.002, E0], [-1.3, 0.002, E0], { sh: 0.62 }); for (let i = 1; i < D / 1.8; i++) m.quad('dark', [-1.3, 0.005, J1 - i * 1.8], [1.3, 0.005, J1 - i * 1.8], [1.3, 0.005, J1 - i * 1.8 - 0.018], [-1.3, 0.005, J1 - i * 1.8 - 0.018], { sh: 1.8 });
      for (const [n, w] of rows.entries()) {
        const [z0, z1] = [z(w.u0), z(w.u1)]; const l = z0 - z1; const d = Math.abs(out(w) - w.x); const F = K.on(m, s * w.x, 0, (z0 + z1) / 2, -w.e * s * PI / 2); const old = skins[(n * 2 + (seed % 5)) % 6]; const sh = 0.65 + ((n * 0.41 + q() * 0.3) % 1) * 0.3; w.F = F; w.l = l; w.c = (z0 + z1) / 2;
        // Its ends that are toward the street are lit by the street's lamps, and the rest of it isn't.
        const [one, two] = w.e * s > 0 ? ['e', 'w'] : ['w', 'e']; const ends = (w.u0 === 0 ? one : '') + (w.u1 === 1 ? two : ''); const O = F.to(out1); for (const [Q, faces] of [[O, ends], [F, `s${(one + two).replace(new RegExp(`[${ends || '-'}]`, 'g'), '')}`]]) { if (!faces) continue; Q.box(old, 0, w.h / 2, -d / 2, l, w.h, d, { sh, foot: 0.75, faces }); Q.box('plaster', 0, 0.17, -d / 2 + 0.008, l + 0.014, 0.34, d, { sh: 0.55, faces }); } O.box('gray', 0, w.h + 0.05, -d / 2, l + 0.06, 0.1, d + 0.1, { sh: 0.8 }); O.quad('dark', [-l / 2, w.h + 0.101, 0.05], [l / 2, w.h + 0.101, 0.05], [l / 2, w.h + 0.101, -d - 0.05], [-l / 2, w.h + 0.101, -d - 0.05], { sh: 1 }); yield;
      }
      yield* B.add(out1, { max: 1.5 }); yield; B.put(B.G.mesh(yield* dim(m, J1, E0)));
      // What's on the walls in there. She only finds it when she's right next to it.
      const at = (k, u) => { const w = rows.find((v) => v.k === k && u >= v.u0 && u < v.u1); return [w.F.to(t), (z(u) - w.c) * s * w.e, w]; };
      for (const [k, u, up] of [['l', 0.12, 2.4], ['r', 0.35, 1.5], ['l', 0.56, 2], ['r', 0.71, 1.2]]) { const [F, a, w] = at(k, u); K.cooler(F, a, 0.03, 0.02, q, { up }); B.wall(rect(1, s * w.x, s * (w.x - w.e * 0.34), z(u) - 0.45, z(u) + 0.45)); }
      for (const [k, u, h] of [['r', 0.07, 1.5], ['l', 0.25, 1.4], ['r', 0.5, 1.65], ['l', 0.86, 1.5]]) { const [F, a] = at(k, u); piece(F, 'curb meter', meter, { a, b: h, c: 0 }); } for (const [k, u] of [['l', 0.02], ['r', 0.42], ['l', 0.63], ['r', 0.77], ['l', 0.97]]) { const [F, a, w] = at(k, u); piece(F, `curb drain ${w.h.toFixed(2)}`, drain(w.h), { a }); }
      for (const [k, u, y, w1, h1] of [['l', 0.18, 1.5, 0.8, 0.6], ['r', 0.2, 1.35, 1.1, 0.8], ['l', 0.42, 1.4, 1, 0.8], ['r', 0.6, 1.5, 0.7, 0.6], ['l', 0.76, 1.35, 1.1, 0.8], ['r', 0.12, 3.7, 1.2, 0.9], ['l', 0.5, 3.8, 1.2, 0.9], ['r', 0.88, 3.7, 1.1, 0.9]]) { const [F, a] = at(k, u); small(F, a, y, w1, h1, 0.006); }
      { const [F, a] = at('r', 0.26); K.pot(F, a, 0.17, 0.12, q, { tall: 0.4 }); K.pot(F, a + 0.34, 0.16, 0.1, q, { tall: 0.5 }); B.wall(rect(1, s * 0.88, s * 0.6, z(0.26) - 0.55, z(0.26) + 0.55)); } for (const [u, y] of [[0.16, 4.2], [0.47, 4.4], [0.8, 4.1]]) K.wire(t, [s * wall('l', u), y, z(u)], [s * wall('r', u), y + 0.2, z(u + 0.03)], 0.14, 0.012, 1);
      // On the ends of the houses, toward the street.
      { const o = B.mesh(); const F = K.on(o, 0, 0, J1, 0); small(F, -s * 1.6, 3.6, 0.8, 0.9, 0.006); piece(F, 'curb meter', meter, { a: s * 1.55, b: 1.5, c: 0 }); yield* thin(B, o, { max: 1.6 }); }
      B.put(B.G.mesh(yield* dim(t, J1, E0))); S.breath = B.sound('breath', 0, 0, { v: 0.5, reach: 8, rate: 0.46, muffle: 1500, on: false, moves: true }); S.fill = B.light({ x: 0, y: 1.25, z: J1, i: 0, k: NEXT.k, far: 40, pri: 50, on: 1, fill: true, cast: false }); snd.ready('breath', 'drip');
    },
    step(E, dt, me) {
      if (!S?.breath) return; const { breath: b } = S; S.t += dt; const deep = me.here ? Math.min(J1 - me.z, me.z - E0) : -1; const x = me.x * s; P.inside = deep > 0 && Math.abs(me.x) < 1.1; P.last = me.z < E0 + 6; // nearly at the last corner, whichever way she's come
      if (me.here) { if (P.inside) zone = 'dark'; else if (x > X - W) zone = 'lit'; if (!P.went && me.z < E0 - 0.3 && Math.abs(me.x) < W) P.went = zone || 'lit'; const k = P.inside ? ease(deep / 3) : 0; Object.assign(S.fill, { x: me.x, z: me.z, i: NEXT.i * k }); E.mood.amb = 1 - k; }
      if (P.inside && (S.drip -= dt) < 0) { S.drip = 3.5 + Math.random() * 5; snd.play('drip', { v: 0.16 + Math.random() * 0.12, pan: Math.random() * 1.4 - 0.7, far: 2400 }); }
      // It's in front of her. It stops when she's next to it, and then it's behind her.
      const soft = gentle(); const put = (z1, x1) => { b.x = x1; b.z = z1; }; const looks = Math.cos(wrap(me.yaw - PI)) > 0.35; const gap = b.z - me.z;
      if (S.state === 'none') { if (P.inside && zone === 'dark' && J1 - me.z > 3 && me.z - E0 > 11 && !looks) { put(me.z - 7.5, s * 0.55); b.v = soft ? 0.3 : 0.6; b.on = true; S.state = 'ahead'; } }
      else if (S.state === 'ahead') { if (gap > -1.15) { b.on = false; S.state = 'still'; S.t = 0; } else if (!P.inside) b.on = false; else b.on = true; }
      else if (S.state === 'still') { if (soft) S.state = 'over'; else if (P.inside && gap > 2.1 && S.t > 1.6 && !looks) { put(me.z + 1.5, -s * 0.35); b.v = 0.5; S.state = 'behind'; S.wait = 0; } }
      else if (S.state === 'behind') {
        // It doesn't come any further than this.
        const end = E0 + 3.2; const to = Math.max(end, me.z + 1.5); if (to < b.z) b.z += Math.max(-dt * 2.4, to - b.z); S.wait = looks ? 1.4 : Math.max(0, S.wait - dt); b.on = S.wait <= 0; if (b.z <= end + 0.05 && me.z < E0 - 0.5) { S.state = 'edge'; S.t = 0; }
      } else if (S.state === 'edge') { b.on = S.t < 6 && !looks; if (S.t > 6) S.state = 'over'; } else b.on = false;
    },
    leave(E) { P.inside = false; if (S?.fill) S.fill.i = 0; E.mood.amb = 1; },
  };
  return P;
}
