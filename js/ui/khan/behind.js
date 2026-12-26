// The street with the rule on it, on her way home with the milk (docs/khan/HORROR16.md). It says DON'T LOOK BACK, and then the konbini that she's just
// been to opens its doors right behind her: there's its jingle, and its light on the road in front of her, and every time that it does it, it's closer.
//
//   behind({ seed, turn, len })    an ordinary street, a long one, with nothing standing around in it. What a place is, is at the top of town.js
//     P.tell = { R, ahead(), sent() }    R: the rules (rule.js). sent(): she looked, and it's dark, so she's in the shop again when she can see something (milk.js)
//     P.shop                             { on, z, d }: is it standing there, and how far from her, for the tests
//
// It really stands there, across the whole street, but it's only ever put there, or moved, while none of it's in the picture. If she doesn't look, it's gone
// after the corner. The inside of it's the same one that's in the shop (street.js), and it's only drawn as far as the front's open.
import { K, W, street, mesh, shows } from './town.js';
import { mat4 } from './gl.js';
import { join } from './maze.js';
import { snd } from './snd.js';
import { gentle, clamp, ease, wrap } from './view.js';

const PI = Math.PI; const HALF = 0.8; const LOW = 0.035; const DOOR = 1.3; // where the door is in the real one, from the middle of it
const WIDE = 2.02; const FROM = -1.75; // the first spot that there's room for it, behind it and in front
// How far in she has to be, and how close to her it is then.
const STAGES = [[8.5, 8], [14.5, 5.4], [20.5, 3.7], [26, 2.7]];

// The front: two pillars, a sign with nothing written on it, a frame with a door in it, and white walls behind that, so that nothing of the street can be seen inside of it.
function front(k) {
  const F = K.on(k, 0, 0, 0, 0); const q = (y0, y1, c, sh) => F.quad('lum', [-W, y0, c], [W, y0, c], [W, y1, c], [-W, y1, c], { sh });
  for (const e of [-1, 1]) { F.box('plaster', e * (W + WIDE) / 2, 1.95, 0, W - WIDE, 3.9, 0.22, { sh: 1 }); F.box('dark', e * (WIDE - 0.035), 1.33, 0.05, 0.07, 2.6, 0.09, { sh: 3.4 }); F.box('dark', e * (HALF + 0.04), 1.33, 0.05, 0.07, 2.6, 0.09, { sh: 3.4 }); const [a, l] = [e * (WIDE + HALF) / 2, WIDE - HALF]; F.box('dark', a, 0.09, 0.05, l, 0.15, 0.12, { sh: 3.4 }); F.box('dark', a, 2.18, 0.05, l, 0.05, 0.09, { sh: 3.4 }); for (let i = 0; i < 9; i++) F.box('lum', e * (HALF + 0.16) + e * i * 0.115, 1.62, 0.012, 0.055, 0.055, 0.002, { sh: 0.98, faces: 'ns' }); }
  F.box('dark', 0, 2.2, 0.06, 2 * HALF, 0.1, 0.14, { sh: 3.4 }); F.box('dark', 0, 2.63, 0.05, 2 * WIDE, 0.12, 0.096, { sh: 3.4 }); F.box('gray', 0, LOW / 2, 0.4, 2 * W, LOW, 0.8, { sh: 0.9, faces: 'st' });
  F.box('gray', 0, 3.8, 0.16, 2 * W, 0.24, 0.9, { sh: 0.8 }); q(2.72, 3.69, 0.52, 0.92); q(2.86, 3.0, 0.524, 0.09); q(3.04, 3.1, 0.524, 0.34); q(3.36, 3.56, 0.524, 0.27); F.quad('lum', [-W, 2.72, 0.06], [W, 2.72, 0.06], [W, 2.72, 0.52], [-W, 2.72, 0.52], { sh: 0.42 }); for (const a of [-1.2, 1.2]) F.quad('lum', [a - 0.55, 2.715, 0.22], [a + 0.55, 2.715, 0.22], [a + 0.55, 2.715, 0.38], [a - 0.55, 2.715, 0.38], { sh: 1 });
}
const sides = (k) => { for (const e of [-1, 1]) k.quad('lum', [e * 2.2, 0, 0], [e * 2.2, 0, -5.5], [e * 2.2, 2.74, -5.5], [e * 2.2, 2.74, 0], { sh: 0.55 }); };

export function behind({ seed = 1, turn = 'left', len = 34 } = {}) {
  const P0 = street({ seed, len, turn, has: [], mirror: false, mid: false }); const N = P0.N; let S = null;
  const P = { ...P0, name: 'behind', tell: null, get shop() { return S; },
    * build(B) {
      yield* P0.build(B); const { G, C } = B; const kit = (key, f) => K.keep(G, key, () => { const m = K.raw(); f(m); return G.mesh(m); }); const parts = []; const put = (it, x, y, z, o = {}) => { const q = B.raw(Object.assign(K.copy(it), { kept: true, on: false, cast: false, ...o })); parts.push({ q, x, y, z }); return q; };
      const inside = K.keep(G, 'konbini false', () => null); const leaf = K.keep(G, 'glass front', () => null)?.l; S = { on: false, z: 0, d: 0, k: 0, t: 0, n: 0, open: false, wait: 0, dim: 0, state: S?.state === 'done' ? 'done' : 'wait', leaves: [], parts };
      put(kit('behind front', front), 0, 0, 0); put(kit('behind sides', sides), 0, LOW, 0, { out: true }); if (inside) for (const it of [inside.main, inside.some, inside.rest, inside.mags[0], inside.door, inside.one]) if (it) put(it, it === inside.door ? -DOOR - 0.647 - 0.379 + 0.02 : it === inside.one ? -DOOR - 0.647 : -DOOR, it === inside.one ? LOW + 1.28 : LOW, it === inside.door ? -5.488 : it === inside.one ? -5.568 : 0, { out: true }); if (leaf) S.leaves = [0, 1].map(() => put(leaf, 0, 0, 0.14));
      S.wall = B.wall({ x: 0, z: 0, hw: W, hd: 0.2, ry: 0 }); S.wall.on = false; const [dx, dz] = [-Math.sin(C.T.ry), -Math.cos(C.T.ry)]; S.light = B.light({ x: 0, y: 2.2, z: 0, i: 0, k: 0.008, far: 80, pri: 60, on: 1, wide: 3.9, tall: 2.3, face: [dx, 0, dz], dir: [dx, 0, dz, 0.05], soft: 0.5, glow: 0, air: 0.25 }); S.hum = B.sound('fridge', 0, 0, { v: 0.4, reach: 8, on: false, moves: true });
      snd.ready('shopdoor', 'shopbell', 'fridge');
    },
    step(E, dt, me, C) {
      if (!S) return; const T = P.tell; const { R } = T || {}; const home = E.cur; S.t += dt;
      const box = (z) => [-W, W, 0, 3.95, z - 0.9, z + 5.6]; const hidden = (z) => !shows(E, me, box(z), 0.14);
      const stand = (z) => {
        S.on = true; S.z = z; const at = join(C.T, { x: 0, z, ry: PI }); for (const p of S.parts) { const q = join(at, { x: p.x, z: p.z, ry: 0 }); p.q.m = mat4.at(q.x, p.y, q.z, at.ry); p.q.on = true; } slide(); home.win = [{ ...at, w: 2 * WIDE, h: 2.66 }]; const w = join(C.T, { x: 0, z: z + 0.12, ry: 0 }); Object.assign(S.wall, { x: w.x, z: w.z, on: true }); Object.assign(S.light, { z: z - 0.25 }); Object.assign(S.hum, { z: z + 1.5, wx: null, on: true }); home.fit = true;
      };
      const slide = () => { const at = join(C.T, { x: 0, z: S.z, ry: PI }); const k = ease(S.k) * (HALF - 0.05); S.leaves.forEach((it, i) => { const q = join(at, { x: i ? k : -HALF - k, z: 0.14, ry: 0 }); it.m = mat4.at(q.x, LOW, q.z, at.ry); }); };
      const leave = () => { S.on = false; for (const p of S.parts) p.q.on = false; S.wall.on = false; S.light.i = 0; S.hum.on = false; home.fit = true; };
      const chime = (v, at = 0) => { S.open = true; S.wait = 2.6; snd.play('shopdoor', { v: v * 0.8, at }); snd.play('shopbell', { v: v * 0.8, at: at + 0.1 }); };
      S.d = S.on ? S.z - me.z : 0;
      // It starts as soon as she's around the corner, and it's over when she's gone around the next one.
      if (S.state === 'wait') { if (T && me.here && me.z < FROM + 0.4 && !T.wait?.() && R.give('back', { secs: 20, ahead: T.ahead, until: () => home.s > C.s0 + C.len - 0.4, broken: () => { S.state = 'told'; S.t = 0; }, kept: () => { S.state = 'kept'; S.t = 0; } })) { S.state = 'rule'; S.t = 0; S.last = 2; } return; }
      if (S.state === 'done') return;
      // Its light fades, and it's somewhere else, and then the light's back, and that's when the door opens.
      if (S.state === 'rule' && R.on === 'back') {
        const s = -me.z; const q = STAGES[S.n]; const quiet = gentle() ? 5 : 3.3;
        if (!S.next && q && S.t - S.last > (s > q[0] ? quiet : 7) && S.t > 4.4) S.next = Math.max(0.01, S.n ? 0.5 : 0.01);
        if (!S.next && !q && S.t - S.last > 6.5) { S.last = S.t; chime(0.8); }
        if (S.next) { const z = Math.min(FROM, me.z + q[1]); S.next = Math.max(0.01, S.next - dt); if (S.next <= 0.01 && z - me.z > 2.2 && hidden(z) && (!S.on || hidden(S.z))) { S.next = 0; S.n += 1; S.last = S.t; S.k = 0; S.open = false; stand(z); chime([0.42, 0.55, 0.72, 0.85][S.n - 1] * (gentle() ? 0.6 : 1), 0.05); } }
      }
      if (S.state === 'told') {
        // She's looked. If it isn't there yet, it's there now, because all of the lamps have just gone out. Then she's in it.
        if (!S.sent && S.t > (S.on ? 1 : 1.5)) { S.sent = true; T.sent(); } if (!S.on && !S.sent && me.z < FROM - 1.8) { stand(Math.min(FROM, me.z + 3)); S.k = 1; S.open = true; S.wait = 9; slide(); }
      }
      if (S.state === 'kept' && S.on && S.dim < 0.03 && hidden(S.z)) { leave(); S.state = 'done'; }
      if (S.on) {
        if (S.open && (S.wait -= dt) <= 0 && S.state !== 'told') S.open = false; const was = S.k; S.k = clamp(S.k + (S.open ? dt : -dt) / 0.75, 0, 1); if (was !== S.k) slide();
        const to = S.state === 'kept' || S.next ? 0 : 0.62 + 0.38 * ease(S.k); S.dim += clamp(to - S.dim, -dt * (S.state === 'kept' ? 1 : 2.2), dt * 1.3); S.light.i = 5.2 * S.dim; const back = Math.cos(wrap(me.yaw - PI)); S.hum.v = 0.5 * clamp(1.2 + back * 0.2, 0, 1) * (S.state === 'kept' ? S.dim : 1);
      }
    },
    // She's in the shop again, and there's nothing on this street any more when she comes out of it (milk.js).
    over(E) { if (!S) return; S.on = false; for (const p of S.parts) p.q.on = false; S.wall.on = false; S.light.i = 0; S.hum.on = false; S.state = 'done'; E.cur.win = null; E.cur.fit = true; },
  };
  return P;
}
