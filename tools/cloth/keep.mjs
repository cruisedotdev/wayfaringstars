// What's kept of a piece of cloth: every second point (step), the normals from all of them, and how open it is on both sides.
import { writeFileSync, readFileSync } from 'node:fs'; import { normals, trisOf, open, escapes, picture } from './mesh.mjs';
export function keep(name, S, patches, { step = 2, solid = [], ground = null, reach = 0.2, thick = 0.004, extra = {} } = {}) {
  const N = normals(S, patches); const T = [...trisOf(S, patches), ...solid]; const x = S.x; const out = { name, thick, ...extra, patches: [] };
  for (const p of patches) { const I = []; for (let i = 0; i <= p.nu; i += p.su || step) I.push(i); if (I.at(-1) !== p.nu) I.push(p.nu); const J = p.rows ? [...p.rows] : []; if (!p.rows) for (let j = 0; j <= p.nv; j += p.sv || step) J.push(j); if (J.at(-1) !== p.nv) J.push(p.nv);
    const pos = []; const nrm = []; const uv = []; for (const j of J) for (const i of I) { const k = p.id[j][i]; pos.push([x[k * 3], x[k * 3 + 1], x[k * 3 + 2]]); nrm.push([N[k * 3], N[k * 3 + 1], N[k * 3 + 2]]); uv.push([i / p.nu, j / p.nv]); }
    const a = open(T, pos, nrm, { reach, off: thick + 0.001, ground }); const back = nrm.map((n) => n.map((v) => -v)); const b = open(T, pos, back, { reach, off: thick + 0.001, ground }); const out2 = [nrm, back].map((q) => escapes(T, pos, q, thick + 0.001));
    out.patches.push({ is: p.is || '', nu: I.length - 1, nv: J.length - 1, us: I.map((i) => +(i / p.nu).toFixed(4)), vs: J.map((j) => +(j / p.nv).toFixed(4)), pos, nrm, a, b, sa: out2[0], sb: out2[1] }); }
  writeFileSync(new URL(`./out/${name}.json`, import.meta.url), JSON.stringify(out)); return out;
}
export const load = (name) => JSON.parse(readFileSync(new URL(`./out/${name}.json`, import.meta.url)));
// The way it's going to be drawn: two sides, and what's between them at the edges.
export function drawn(o, { t = o.thick } = {}) { const out = []; for (const p of o.patches) { const w = p.nu + 1; const side = (s) => (k) => ({ p: p.pos[k].map((v, e) => v + p.nrm[k][e] * s * t / 2), n: p.nrm[k].map((v) => v * s), s: 0.3 + 0.7 * (s > 0 ? p.a[k] : p.b[k]) }); const quad = (F, q, n) => { for (const g of [[0, 1, 2], [0, 2, 3]]) { const v = g.map((e) => (Array.isArray(q[0]) ? F[q[e][1]](q[e][0]) : F(q[e]))); out.push({ p: v.flatMap((e) => e.p), n: v.flatMap((e) => n || e.n), s: v.map((e) => e.s) }); } }; for (const s of [1, -1]) for (let j = 0; j < p.nv; j++) for (let i = 0; i < p.nu; i++) { const k = j * w + i; quad(side(s), [k, k + 1, k + w + 1, k + w]); } } return out; }
export const flatTris = (T, s = 0.7) => T.map((t) => { const u = [t[3] - t[0], t[4] - t[1], t[5] - t[2]]; const v = [t[6] - t[0], t[7] - t[1], t[8] - t[2]]; const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return { p: t, n: [...n, ...n, ...n], s: [s, s, s] }; });
export { picture };
