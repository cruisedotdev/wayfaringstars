// Where every place on the way home comes to lie when they're put together one after the other, and if there's room for it
// there. It's the first thing that plan() in town.js does, only it's one place at a time and there aren't any houses yet, so a place
// that doesn't fit can be taken back right away (milk.js). It has to say the same thing as plan() does.
//
//   lay(list?) → L     L.put(P)   true, and it's in. false: it would be on top of another one, and it isn't
//                      L.cut(n)   only the first n are left · L.secs [{ P, s0, len }] · L.len · L.ok: all of `list` fits
import { join, against } from './maze.js';

const PI = Math.PI; const cross = (a, b, k) => a[0] < b[1] - k && a[1] > b[0] + k && a[2] < b[3] - k && a[3] > b[2] + k;
const box4 = (T, x0, x1, z0, z1) => { const a = join(T, { x: x0, z: z0, ry: 0 }); const b = join(T, { x: x1, z: z1, ry: 0 }); return [Math.min(a.x, b.x), Math.max(a.x, b.x), Math.min(a.z, b.z), Math.max(a.z, b.z)]; };
export function lay(list = []) {
  const secs = [];
  const L = {
    secs, ok: true, get len() { const e = secs[secs.length - 1]; return e ? e.s0 + e.len : 0; }, cut(n) { secs.length = n; },
    put(P) {
      P.in ||= { x: 0, z: 0, ry: PI }; const e = secs[secs.length - 1]; let T = e ? against(e.end, P.in) : { x: 0, z: 0, ry: 0 }; T = { x: Math.round(T.x * 1000) / 1000, z: Math.round(T.z * 1000) / 1000, ry: Math.round(T.ry / (PI / 2)) * PI / 2 };
      const all = P.foot.map((b) => box4(T, ...b)); for (const l of P.lots || []) if (l.f) { const F = { x: l.f.x, z: l.f.z, ry: l.f.ry }; const w = l.w / 2; const p = join(F, { x: (l.a || 0) - w, z: 0, ry: 0 }); const q = join(F, { x: (l.a || 0) + w, z: -(l.d || 0.2), ry: 0 }); all.push(box4(T, Math.min(p.x, q.x), Math.max(p.x, q.x), Math.min(p.z, q.z), Math.max(p.z, q.z))); }
      const n = secs.length; for (const a of secs) { const k = n > a.i + 1 ? -0.6 : a.P.way || P.way ? 0.5 : 0.1; for (const p of a.all) for (const q of all) if (cross(p, q, k)) return false; }
      let len = 0; for (let i = 1; i < P.path.length; i++) len += Math.hypot(P.path[i][0] - P.path[i - 1][0], P.path[i][1] - P.path[i - 1][1]);
      secs.push({ P, i: n, all, len, s0: e ? e.s0 + e.len : 0, end: P.out ? join(T, P.out) : null }); return true;
    },
  };
  for (const P of list) if (!L.put(P)) { L.ok = false; break; } return L;
}
