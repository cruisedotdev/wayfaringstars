import { sew, Sim, plane, capsule, rnd, keep, drawn, flatTris, picture, boxTris } from './garment.mjs';
const seed = +process.argv[2] || 1; const r = rnd(seed); const S = new Sim({ th: 0.0165, mu: 0.45, muSelf: 0.25 }); const t0 = Date.now();
const C = [{ bend: 2e-3, sl: [0.03, -0.02], tip: 0.12, yaw: 0.012, hw: 0.29, flare: 0.03 }, { bend: 4e-3, sl: [-0.03, 0.03], tip: -0.16, yaw: -0.015, hw: 0.3, flare: 0.05 }, { bend: 1.5e-3, sl: [0.03, 0.035], tip: 0.2, yaw: 0.02, hw: 0.28, flare: 0.05 }, { bend: 3e-3, sl: [-0.02, -0.03], tip: -0.1, yaw: 0.02, hw: 0.31, flare: 0.04 }][(seed - 1) % 4];
const g = sew(S, { r, bend: C.bend, collar: { h: 0.042, rows: 3, b: 6e-6 }, hw: C.hw, flare: C.flare, len: 0.66, arm: 0.55, cuff: 0.105, ang: 0.8 });
// The hanger: two arms that slope, and it's tipped a little.
const HY = -0.022; const arms = [-1, 1].map((s) => [[0, HY + 0.012, 0], [s * 0.205, HY - 0.036 + s * C.tip * 0.06, s * C.yaw]]); for (const [a, b] of arms) S.col.push(capsule(a, b, 0.017, 0.003, 1.6, 0.019)); S.col.push(plane(0, 0, 1, -0.085, 0.4));
// The sleeves don't both fall the same way.
S.freeze(); for (const p of g.patches) if (p.is.startsWith('arm')) { const q = p.is[3] === 'L' ? 0 : 1; for (const row of p.id) row.forEach((k, i) => { S.x[k * 3 + 2] += C.sl[q] * (i / p.nu) ** 1.2 * 1.6; S.p[k * 3 + 2] = S.x[k * 3 + 2]; }); }
S.vmax = 0.9; S.run(0.5, { sub: 22, damp: 6 }); S.vmax = 1.4; S.run(2, { sub: 16 }); S.run(1.3, { damp: 5 });
const solid = arms.flatMap(([a, b]) => { const c = a.map((v, i) => (v + b[i]) / 2); return boxTris(c[0], c[1], c[2], Math.abs(b[0] - a[0]) / 2, 0.008, 0.008); });
const o = keep(`silk${seed}`, S, g.patches, { solid, thick: 0.0024, reach: 0.16 }); console.log('silk', seed, 'n', S.n, 'ms', Date.now() - t0, 'top', S.top.toFixed(3), 'quads', o.patches.map((p) => `${p.is}:${p.nu * p.nv}`).join(' '));
picture(`pics/silk${seed}.png`, [...drawn(o), ...flatTris(solid, 0.5), ...flatTris(boxTris(0, -0.4, -0.1, 0.9, 0.7, 0.01), 0.3)], [[0, 0.02], [0.5, 0.1], [-0.5, 0.1]].map(([yaw, pitch]) => ({ yaw, pitch, dist: 1.05, at: [0, -0.33, 0] })), { w: 460, h: 520, sun: [-0.5, 0.7, 0.8] });
