// Clothes: two layers with the same outline, sewn together at the shoulders, down the sides and along the sleeves, and hung on something.
import { Sim, plane, capsule, box, rnd } from './engine.mjs'; import { boxTris } from './mesh.mjs'; import { keep, drawn, flatTris, picture } from './keep.mjs';
export function sew(S, o) {
  const { n = 14, M = 36, Ja = 12, K = 28, hw = 0.27, len = 0.68, neck = 5, shw = 0.215, drop = 0.045, hole = 0.23, flare = 0, dipF = 0.075, dipB = 0.02, arm = 0.56, cuff = 0.1, ang = 0.85, open = 0, gap = 0.03, bend = 2e-4, stiff = null, shear = 3e-7, collar = null, noSleeves = false, r } = o;
  const mix = (a, b, t) => a + (b - a) * t; const N = 2 * n; const nk = shw * neck / n;
  // Where a point of the pattern is when it's lying flat. x: to the right, y: down.
  const edge = (j) => (j >= Ja ? hw + flare * (j - Ja) / (M - Ja) : (() => { const t = j / Ja; return mix(shw, hw, t ** 3) - 0.018 * Math.sin(Math.PI * t) * (1 - t * 0.6); })());
  const flat = (back) => (i, j) => { const t = (i - n) / n; const x = t * edge(j); const X = Math.abs(t) * shw; const y0 = X >= nk - 1e-9 ? drop * (X - nk) / (shw - nk) : (back ? dipB : dipF) * Math.sqrt(Math.max(0, 1 - (X / nk) ** 2)); const y = j <= Ja ? mix(0, hole, j / Ja) : mix(hole, len, (j - Ja) / (M - Ja)); const k = Math.max(0, 1 - j / 9); return [x, y0 * k ** 1.4 + y * (1 - 0) - (j ? 0 : 0) + (k > 0 ? 0 : 0)]; };
  const F = flat(false); const B = flat(true); const put = (p, z) => { const w = 0.004 * (r() - 0.5); return S.add(p[0], -p[1], z + w); };
  const rows = (f, z, share) => { const id = []; for (let j = 0; j <= M; j++) { const row = []; for (let i = 0; i <= N; i++) row.push(share?.(i, j) ?? put(f(i, j), z)); id.push(row); } return id; };
  const id = { b: rows(B, -gap) }; const seam = (i, j) => ((j === 0 && Math.abs(i - n) >= neck) || (j >= Ja && (i === 0 || i === N)) ? id.b[j][i] : undefined); id.f = rows(F, gap, seam);
  for (let j = 0; j <= M; j++) for (const i of [0, N]) if (id.f[j][i] === id.b[j][i]) S.X[id.f[j][i] * 3 + 2] = 0; for (let i = 0; i <= N; i++) if (id.f[0][i] === id.b[0][i]) S.X[id.f[0][i] * 3 + 2] = 0;
  const L2 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]); const net = (g, f, nu, nv, { b = bend, skip = null } = {}) => { const ok = (i, j) => i >= 0 && j >= 0 && i <= nu && j <= nv; const add = (i, j, a, c, comp) => { if (ok(a, c) && !(skip && skip(i, j, a, c))) S.link(g[j][i], g[c][a], L2(f(i, j), f(a, c)), comp); }; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { add(i, j, i + 1, j, 0); add(i, j, i, j + 1, 0); add(i, j, i + 1, j + 1, shear); add(i, j, i - 1, j + 1, shear); if (i + 2 <= nu && !(skip && (skip(i, j, i + 1, j) || skip(i + 1, j, i + 2, j)))) S.bend(g[j][i], g[j][i + 1], g[j][i + 2], b); if (j + 2 <= nv) S.bend(g[j][i], g[j + 1][i], g[j + 2][i], b); } };
  const patches = []; const front = [];
  if (open) { // Two halves. They're only together where it's done up: rows from open[0] to open[1].
    const [o0, o1, lap = 0.0] = open; const left = id.f.map((row) => row.slice(0, n + 1)); const right = id.f.map((row, j) => { const q = row.slice(n); if (!(j >= o0 && j <= o1)) { const p = F(n, j); q[0] = S.add(p[0] + lap, -p[1], gap + 0.008); } return q; });
    net(left, (i, j) => F(i, j), n, M); net(right, (i, j) => F(i + n, j), n, M); for (const [g, s] of [[left, n - 1], [right, 0]]) for (let j = 0; j + 2 <= M; j++) for (const i of [s, s + 1]) S.bend(g[j][i], g[j + 1][i], g[j + 2][i], bend * 0.15);
    patches.push({ is: 'left', nu: n, nv: M, id: left }, { is: 'right', nu: n, nv: M, id: right }); front.push(left, right);
  } else { net(id.f, F, N, M); patches.push({ is: 'front', nu: N, nv: M, id: id.f }); }
  net(id.b, B, N, M); patches.push({ is: 'back', nu: N, nv: M, id: id.b, flip: true });
  // The sleeves. u: along it, v: across it.
  if (!noSleeves) for (const s of [-1, 1]) { const e = s < 0 ? 0 : N; const S0 = F(e, 0); const c0 = [S0[0] + s * arm * Math.cos(ang), S0[1] + arm * Math.sin(ang)]; const nx = [-s * Math.sin(ang), Math.cos(ang)];
    const f = (k, j) => { const a = F(e, j); const c = [c0[0] + nx[0] * cuff * j / Ja, c0[1] + nx[1] * cuff * j / Ja]; const t = k / K; return [mix(a[0], c[0], t), mix(a[1], c[1], t)]; };
    const lay = (body, z, share) => { const g = []; for (let j = 0; j <= Ja; j++) { const row = [body[j][e]]; for (let k = 1; k <= K; k++) row.push(share?.(k, j) ?? put(f(k, j), z)); g.push(row); } return g; };
    const bk = lay(id.b, -gap); const fr = lay(id.f, gap, (k, j) => (j === 0 || j === Ja ? bk[j][k] : undefined)); for (let k = 1; k <= K; k++) for (const j of [0, Ja]) S.X[bk[j][k] * 3 + 2] = 0;
    net(fr, f, K, Ja); net(bk, f, K, Ja); patches.push({ is: s < 0 ? 'armL' : 'armR', nu: K, nv: Ja, id: fr, flip: s < 0 }, { is: s < 0 ? 'armLb' : 'armRb', nu: K, nv: Ja, id: bk, flip: s > 0 }); }
  // The collar goes around the neck. Rows of it go up from there.
  if (collar) { const { h = 0.045, rows: R = 3, out = 0.012, b: cb = bend * 0.05, open: gapF = true, lean = 0, tall = 1 } = collar; const loop = []; const f0 = open ? null : id.f[0]; const L = open ? front[0][0] : f0.slice(0, n + 1); const Rg = open ? front[1][0] : f0.slice(n); for (let i = n; i >= n - neck; i--) loop.push(L[i]); for (let i = n - neck + 1; i < n + neck; i++) loop.push(id.b[0][i]); for (let i = neck; i >= 0; i--) loop.push(Rg[i]);
    const P = (k) => [S.X[k * 3], S.X[k * 3 + 1], S.X[k * 3 + 2]]; const len0 = [0]; for (let i = 1; i < loop.length; i++) { const [p, q] = [P(loop[i - 1]), P(loop[i])]; const flatd = Math.hypot(p[0] - q[0], p[1] - q[1]); len0.push(len0.at(-1) + Math.max(flatd, 0.012)); }
    const g = [loop]; const c = [0, 0, 0]; loop.forEach((k) => P(k).forEach((v, e) => { c[e] += v / loop.length; })); for (let j = 1; j <= R; j++) g.push(loop.map((k, i) => { const p = P(k); const d = [p[0] - c[0], p[2] - c[2]]; const q = Math.hypot(...d) || 1; const z = j / R; const y = lean ? h * (z < 0.5 ? z : 1 - z) : h * z; const w = lean ? 0.03 * z + 0.006 : out * z; return S.add(p[0] + d[0] / q * w, p[1] + y + 0.004, p[2] + d[1] / q * w); }));
    const f = (i, j) => [len0[i], h * j / R]; const nu = loop.length - 1; net(g, f, nu, R, { b: cb }); patches.push({ is: 'collar', nu, nv: R, id: g, flip: true, sv: 1 }); }
  return { patches, id, F, B, front, n, N, M, neck };
}
export { Sim, plane, capsule, box, rnd, keep, drawn, flatTris, picture, boxTris };
