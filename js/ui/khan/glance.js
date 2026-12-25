// What's different after she's looked away (docs/khan/HORROR13.md). Nothing here moves. One thing's there, and she turns her head, and when she turns it back it's something else.
//
//   out(E, boxes, more)    none of it's in the picture: not from where she is, and not from her eyes either, and there's a margin around that. boxes: [[x0, x1, y0, y1, z0, z1], …],
//                          in the meters of the place that she's in. A box has to be big enough for the shadow of what's in it, and for the light that it throws
//   glances(list)          → { fresh, step }, for more() (late.js, doors.js). Every one of them's { box or boxes, when(E, S), do(E, S) } and these, if it needs them:
//       hid(E, S)          there's a wall in the way of it, so it doesn't matter which way she's looking
//       after              how long it has to be out of the picture first. It's a third of a second, and it's less than that when she's been in there for half a minute
//       saw                how long she has to have seen it for, before it's allowed to be any different. Nobody can miss something that they've never seen
//       again              it can happen more than once. do() says false when it hasn't done anything
//       at(E, S)           the boxes, when they aren't always in the same place
//       back()             everything's the way it was, for the next time that she comes in
//   turning(s)             the same, for a piece that's got its own list (s.turns)
//   hangs(G, s, a, b, t)   a clock that's on one wall, and then it's on another one. a, b: [x, y, z, ry]. t: [hours, minutes]
//   follows(G, s, o)       something on wheels that's a few steps closer whenever she looks back at it. o: { spots, from }
//
// Nobody says anything about it, and it doesn't make a sound.
import { mat4 } from './gl.js';
import { DH } from './halls.js';
import { clamp, dist } from './view.js';
import { make, bake, bright, shadow, thing, clockAt } from './stands.js';

export function out(E, boxes, more = 0.16) {
  const wide = Math.max(1, E.V.cv.width / Math.max(1, E.V.cv.height)); const spill = E.V.body?.spill || 0;
  return [E.cam, E.V.body.pose()].every((c) => {
    const f = c.fov || 1.12; const V = Math.tan(clamp(f / 2 + more, 0.1, 1.35)); const H = Math.tan(clamp(Math.atan(Math.tan(f / 2) * wide) + more + spill, 0.1, 1.45)); const [sy, cy, sp, cp, sr, cr] = [Math.sin(c.yaw), Math.cos(c.yaw), Math.sin(c.pitch), Math.cos(c.pitch), Math.sin(c.roll || 0), Math.cos(c.roll || 0)];
    // It's out of it when all of its corners are on the far side of the same edge. When they aren't, it might be in it, and that's enough. A long one's cut up first, or a wall that's right behind her would always be in it.
    const clear = (x0, x1, y0, y1, z0, z1) => {
      let [a, b, d, e, g] = [true, true, true, true, true]; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) { const [dx, dy, dz] = [x - c.x, y - c.y, z - c.z]; const ahead = dx * sy - dz * cy; const u0 = dx * cy + dz * sy; const v0 = dy * cp - ahead * sp; const w = ahead * cp + dy * sp; const u = u0 * cr + v0 * sr; const v = v0 * cr - u0 * sr; if (u < w * H) a = false; if (u > -w * H) b = false; if (v < w * V) d = false; if (v > -w * V) e = false; if (w > 0) g = false; }
      return a || b || d || e || g;
    };
    return boxes.every(([x0, x1, y0, y1, z0, z1]) => { const [nx, nz] = [x1 - x0, z1 - z0].map((l) => clamp(Math.ceil(l / 1.1), 1, 24)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (!clear(x0 + (x1 - x0) * i / nx, x0 + (x1 - x0) * (i + 1) / nx, y0, y1, z0 + (z1 - z0) * j / nz, z0 + (z1 - z0) * (j + 1) / nz)) return false; return true; });
  });
}

export const glances = (list) => ({
  fresh() { for (const g of list) { Object.assign(g, { last: null, long: 0, done: false }); g.back?.(); } },
  step(E, dt) {
    for (const g of list) {
      if (g.done) continue; g.last ??= E.t; const away = g.hid?.(E, this) || out(E, g.at?.(E, this) || g.boxes || [g.box]); if (!away) { g.last = E.t; g.long += dt; continue; }
      if (E.t - g.last < (this.t > 30 ? 0.12 : g.after ?? 0.34) || g.long < (g.saw ?? 0) || (g.when && !g.when(E, this))) continue; const did = g.do(E, this) !== false; if (did) { g.long = 0; g.done = !g.again; g.last = E.t; }
    }
  },
});
export const turning = (s) => glances(s.turns);

// ───────────────────────── what's different ─────────────────────────
const lampsIn = (s) => Object.assign(s.lights.map((l) => ({ ...l })), { amb: s.env.amb });
const near = (x, y, z, r, h = r) => [x - r, x + r, y - h, y + h, z - r, z + r];
export function hangs(G, s, a, b, t, r = 0.16) {
  const L = lampsIn(s); const two = [a, b].map(([x, y, z, ry], i) => { const m = make(); const c = clockAt(G, m, x, y, z, ry, { r }); c.all = [G.mesh(bake(m, L)), ...c.items]; for (const it of c.all) it.on = !i; s.items.push(...c.all); return c; });
  const c = { items: [], set(h, m) { for (const q of two) q.set(h, m); } }; const to = (k) => { c.x = two[k].x; c.z = two[k].z; two.forEach((q, i) => { for (const it of q.all) it.on = i === k; }); }; to(0); s.clocks.push(c); (s.turns ||= []).push({ boxes: [a, b].map(([x, y, z]) => near(x, y, z, r + 0.15)), saw: 0.6, do() { to(1); }, back() { to(0); c.set(...t); } });
}
// spots: where it could be, [x, y, z, ry]. from: the first one of them. It goes to whichever one's the closest to her that she can't see, but it's never right next to her, and after a few times it stays where it is.
export function follows(G, s, { spots, from, most = 3 }) {
  const L = lampsIn(s); const it = { ...thing(G, 'rack') }; const dim = make(); shadow(dim, 0, 0, 0.95, 1.1, { k: 0.8 }); const under = G.mesh(dim, { decal: true }); const wall = { x: 0, z: 0, hw: 0.25, hd: 0.34, ry: 0 }; s.items.push(it, under); s.walls.push(wall); let at = from; let n = 0; const far = (E, i) => dist(E.cam, spots[i][0], spots[i][2]);
  const lay = (i, E = null) => { at = i; const p = spots[i]; it.m = mat4.at(...p); it.tint = bright(L, p[0], p[1] + 0.9, p[2], 1.3); under.m = mat4.at(...p); Object.assign(wall, { x: p[0], z: p[2], ry: p[3] }); E?.rewall(); }; lay(from); const box = (i) => near(spots[i][0], spots[i][1] + 0.95, spots[i][2], 0.62, 1);
  const best = (E) => { let b = -1; for (let i = 0; i < spots.length; i++) if (i !== at && far(E, i) > 2.7 && (b < 0 || far(E, i) < far(E, b)) && out(E, [box(i)])) b = i; return b; };
  (s.turns ||= []).push({ at: () => [box(at)], saw: 0.5, again: true, when: (E) => n < most && far(E, at) > 3.4, do(E) { const b = best(E); if (b < 0 || far(E, b) > far(E, at) - 1.1) return false; n += 1; lay(b, E); return true; }, back() { n = 0; lay(from); } });
}
// Over the door that's the way out, where all of them hang.
export const over = (p) => [p.x + Math.sin(p.ry) * 0.012, (p.y || 0) + DH + 0.36, p.z + Math.cos(p.ry) * 0.012, p.ry];
