// A way that bends, for the streets (town.js, bends.js). Something's made as if it was straight, toward -z, and then all of it's put along the way: houses, walls,
// gutters, what throws a shadow, and what she can't walk through. So it's an ordinary street in every other respect.
//
//   way([[l], [l, r], ...], T) → w     how many meters, and what they turn around: something r meters to the right, or to the left if r's less than 0. T: where it starts, { x, z, ry }
//     w(x, z) → { x, z, ry }           where that is. x is how far it's to the right of the middle, and -z how far along it is
//     w.len · w.cuts                   how long it is, and where everything needs a corner to be smooth
//   curved(m, w, out) → out            a mesh, bent
//   pieces(b, w, { step, tight })      { x0, x1, z0, z1 } or { x, z, hw, hd } as a row of turned boxes. tight: they don't stick out past its ends
//   around(b, w) → [[x0, x1, z0, z1]]  the ground that it takes
const TURN = 0.045; // how much it turns from one corner to the next, in radians. That's too little to see

export function way(l, T = { x: 0, z: 0, ry: 0 }) {
  const go = (b, s) => { if (!b.r) return [b.x + Math.sin(b.a) * s, b.z - Math.cos(b.a) * s, b.a]; const a = b.a + s / b.r; return [b.x + b.r * (Math.cos(b.a) - Math.cos(a)), b.z + b.r * (Math.sin(b.a) - Math.sin(a)), a]; };
  const bits = []; const cuts = []; let [x, z, a, s] = [T.x, T.z, -T.ry, 0]; for (const [n, r = 0] of l) { const b = { s, n, r, x, z, a }; bits.push(b); cuts.push(s); if (r) { const k = Math.max(1, Math.ceil(n / Math.abs(r) / TURN)); for (let i = 1; i < k; i++) cuts.push(s + n * i / k); } [x, z, a] = go(b, n); s += n; } cuts.push(s); bits.push({ s, n: 0, r: 0, x, z, a }); const first = { ...bits[0], r: 0 };
  const w = (x0, z0) => { const t = -z0; let b = first; if (t >= 0) { let i = bits.length - 1; while (bits[i].s > t) i -= 1; b = bits[i]; } const [px, pz, pa] = go(b, t - b.s); return { x: px + Math.cos(pa) * x0, z: pz + Math.sin(pa) * x0, ry: -pa }; };
  return Object.assign(w, { bits, cuts, len: s });
}

export function curved(m, w, out) {
  const two = new Map(); for (const [l, a, b] of m.two || []) { if (!two.has(l)) two.set(l, []); two.get(l).push([a, b]); } const { cuts } = w; const E = 1e-4;
  const put = (o, v) => { const q = w(v[0], v[2]); const [c, s] = [Math.cos(q.ry), Math.sin(q.ry)]; o.push(q.x, v[1], q.z, c * v[3] + s * v[5], v[4], c * v[5] - s * v[3], v[6], v[7], v[8]); };
  const fan = (o, p) => { for (let i = 2; i < p.length; i++) { put(o, p[0]); put(o, p[i - 1]); put(o, p[i]); } };
  const split = (p, c) => { const [a, b] = [[], []]; for (let i = 0; i < p.length; i++) { const [v, n] = [p[i], p[(i + 1) % p.length]]; const [d, e] = [-v[2] - c, -n[2] - c]; if (d <= 0) a.push(v); if (d >= 0) b.push(v); if (d * e < 0) { const k = d / (d - e); const q = v.map((x, j) => x + (n[j] - x) * k); q[2] = -c; a.push(q); b.push(q); } } return [a, b]; };
  for (const [mat, l] of m.parts) {
    const o = out.list(mat); const t = two.get(l) || []; let k = 0;
    for (let i = 0; i < l.length; i += 27) {
      while (k < t.length && i >= t[k][1]) k += 1; const n0 = o.length; let p = [l.slice(i, i + 9), l.slice(i + 9, i + 18), l.slice(i + 18, i + 27)]; const hi = -Math.min(p[0][2], p[1][2], p[2][2]); const lo = -Math.max(p[0][2], p[1][2], p[2][2]);
      if (hi - lo > E) { let n = 0; while (n < cuts.length && cuts[n] <= lo + E) n += 1; for (; n < cuts.length && cuts[n] < hi - E && p.length > 2; n++) { const [a, b] = split(p, cuts[n]); fan(o, a); p = b; } } fan(o, p); if (k < t.length && i >= t[k][0] && out.two && o.length > n0) out.two.push([o, n0, o.length]);
    }
  }
  return out;
}

export function pieces(b, w, { step = 1.3, tight = false } = {}) {
  if (b.hw != null && (b.hd < 0.5 || b.ry)) { const q = w(b.x, b.z); return [{ ...b, x: q.x, z: q.z, ry: (b.ry || 0) + q.ry }]; }
  const [x0, x1, z0, z1] = b.hw != null ? [b.x - b.hw, b.x + b.hw, b.z - b.hd, b.z + b.hd] : [b.x0, b.x1, b.z0, b.z1]; const { x0: a, x1: c, z0: d, z1: e, ...rest } = b; const out = []; if (tight && x1 - x0 > 0.5) step = Math.max(step, 2.2); const at = [-z1]; for (const q of w.bits) if (q.s > at[0] + 0.05 && q.s < -z0 - 0.05) at.push(q.s); at.push(-z0);
  for (let i = 1; i < at.length; i++) { const l = at[i] - at[i - 1]; const m = (at[i] + at[i - 1]) / 2; const bit = [...w.bits].reverse().find((q) => q.s <= m); const n = bit?.r ? Math.max(1, Math.ceil(l / step)) : 1; for (let j = 0; j < n; j++) { const [s0, s1] = [at[i - 1] + l * j / n, at[i - 1] + l * (j + 1) / n]; const q = w((x0 + x1) / 2, -(s0 + s1) / 2); const long = (x) => { const [p, r] = [w(x, -s0), w(x, -s1)]; return Math.hypot(p.x - r.x, p.z - r.z) / 2; }; const hd = Math.max(long(x0), long(x1)) + 0.01; const over = tight ? hd - long((x0 + x1) / 2) : 0; const e0 = i === 1 && j === 0; const e1 = i === at.length - 1 && j === n - 1; const by = ((e1 ? 1 : 0) - (e0 ? 1 : 0)) * over / 2; const less = (e0 + e1) * over / 2; out.push({ ...rest, x: q.x - Math.sin(-q.ry) * by, z: q.z + Math.cos(q.ry) * by, hw: (x1 - x0) / 2, hd: hd - less, ry: q.ry }); } }
  return out;
}
export const around = (b, w) => pieces(b, w, { step: 2.4 }).map((p) => { const [c, s] = [Math.abs(Math.cos(p.ry)), Math.abs(Math.sin(p.ry))]; const [x, z] = [c * p.hw + s * p.hd, s * p.hw + c * p.hd]; return [p.x - x, p.x + x, p.z - z, p.z + z]; });
