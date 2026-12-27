// What's up there, when the trench isn't deep enough or somebody looks through the periscope (Agnes Khan's horror; docs/khan/HORROR18.md §4).
//
//   field(K, o)      the ground around it, a fence of wire on both sides, and what's left of the racecourse     o: { act, far: how far out it goes, wires: how far from the trench the wire is }
//   lampUp(K)        a flare: the thing itself, and its light. { set(x, y, z, i), off() }
import { make, tubeOf, piece, noise, dice, dicer, mix, st, LEAN, fine } from './trench_kit.js';
import { mesh, person } from '../places.js';
import { skin } from '../shape.js';
import { mat4 } from '../gl.js';
import { sign } from './trench_props.js';

const PI = Math.PI;
// How far it is to the middle of the trench.
export function near(D, x, z) { let d = 1e9; for (let i = 0; i < D.n - 1; i++) { const [a, b] = [D.path[i], D.path[i + 1]]; const [dx, dz] = [b[0] - a[0], b[1] - a[1]]; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); d = Math.min(d, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return d; }
// How high it is out there. It's been dug up more the later it gets.
export const land = (D, seed, act) => (x, z) => { const k = act > 2 ? 1 : act > 1 ? 0.55 : 0.15; const hole = Math.max(0, noise(x * 0.32 + 7, z * 0.32, seed + 1) - 0.56) * 2.6; return D.h + (0.34 * (noise(x * 0.5, z * 0.5, seed) - 0.5) + 0.12 * (noise(x * 1.9, z * 1.9, seed + 2) - 0.5) - 1.1 * hole) * k; };

// It's a mesh of its own (close() in trench_line.js puts it into S.outside), since it's only there while she's in the same place as it is. From the ones next to it she'd see it from underneath.
export function field(K0, { act = 3, far = 24, wires = 4.6, seed = K0.seed, sh = 1, things = true, ahead = far } = {}) {
  const K = { ...K0, m: make() }; K0.S.outside = K.m;
  const { m, D } = K; const e = D.hw + LEAN * D.h; const y = land(D, seed, act); const xs = D.path.map((p) => p[0]); const zs = D.path.map((p) => p[1]); const [x0, x1, z0, z1] = [Math.min(...xs) - far, Math.max(...xs) + far, Math.min(...zs) - ahead, 6]; const c = fine() ? 0.9 : 1.25; const [nx, nz] = [Math.ceil((x1 - x0) / c), Math.ceil((z1 - z0) / c)]; const mat = act < 2 ? 'lawn' : 'tr-clay';
  const P = (i, j) => { const [x, z] = [x0 + i * c, z0 + j * c]; const d = near(D, x, z); return [x, d < e + 1.6 ? D.h - 0.06 : y(x, z), z, d]; }; const G = Array.from({ length: nx + 1 }, (_, i) => Array.from({ length: nz + 1 }, (_, j) => P(i, j))); const nrm = (i, j) => { const g = (a, b) => G[Math.max(0, Math.min(nx, a))][Math.max(0, Math.min(nz, b))][1]; const v = [(g(i - 1, j) - g(i + 1, j)) / (2 * c), 1, (g(i, j - 1) - g(i, j + 1)) / (2 * c)]; const l = Math.hypot(...v); return v.map((q) => q / l); };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]]; const p = q.map(([a, b]) => G[a][b]); if (Math.min(...p.map((v) => v[3])) < e + 0.35) continue; const n = q.map(([a, b]) => nrm(a, b)); const u = p.map((v) => [v[0], v[2]]); const s = p.map((v) => sh * (0.7 + 0.5 * noise(v[0] * 1.3, v[2] * 1.3, seed + 5))); m.tri(mat, p[0], p[1], p[2], u[0], u[1], u[2], [s[0], s[1], s[2]], [n[0], n[1], n[2]]); m.tri(mat, p[0], p[2], p[3], u[0], u[2], u[3], [s[0], s[2], s[3]], [n[0], n[2], n[3]]); }
  // Posts, and wire from one to the next, going up and down between them so that there's no way through.
  const r = dicer(seed + 40); for (const side of [-1, 1]) { let was = null; for (let z = z1 - 3; z > z0 + 3; z -= 2.6 + r() * 0.8) { const at = D.path.reduce((a, p) => (Math.abs(p[1] - z) < Math.abs(a[1] - z) ? p : a)); let x = at[0] + side * wires; while (near(D, x, z) < wires * 0.8) x += side * 0.5; x += r() * 0.8 * side; const b = y(x, z); const tall = 0.95 + r() * 0.35; const lean = (r() - 0.5) * 0.25; const F = (a, h, d) => [x + a, b + h, z + d]; tubeOf(m, act > 2 ? 'gray' : 'wood', F, [[0, -0.3, 0], [lean * 0.5, tall * 0.5, 0.02], [lean, tall, 0]], act > 2 ? 0.02 : 0.045, { sh: 0.9, n: fine() > 1 ? 6 : 4 });
    if (was) for (const [u, v] of [[0.92, 0.92], [0.5, 0.5], [0.92, 0.14], [0.14, 0.92], [0.2, 0.2]].slice(0, fine() ? 5 : 3)) { if (r() < 0.12) continue; const [A, B] = [was(u), F(lean * v, tall * v, 0)]; tubeOf(m, 'gray', (...p) => p, Array.from({ length: 6 }, (_, i) => { const t = i / 5; return [mix(A[0], B[0], t) + (dice(i, u * 10, seed) - 0.5) * 0.06, mix(A[1], B[1], t) - 0.14 * 4 * t * (1 - t) * (0.5 + dice(3, v * 9, seed)), mix(A[2], B[2], t)]; }), 0.006, { sh: 1.3, n: 3 }); }
    was = (v) => F(lean * v, tall * v, 0); } }
  if (things) course(K, y, { act, seed, x0, x1, z0, z1 }); return { y, x0, x1, z0, z1 };
}
// The finishing post, a frame with numbers on it, and some of the rail.
function course(K, y, { act, seed, x0, x1, z0, z1 }) {
  const { m, D } = K; const r = dicer(seed + 60); const mid = (z) => D.path.reduce((a, p) => (Math.abs(p[1] - z) < Math.abs(a[1] - z) ? p : a))[0]; const stand = (x, z, ry, rz = 0) => { const b = y(x, z); const [c, s, q, w] = [Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)]; return { m, P: (a, h, d) => { const [u, v] = [a * q - h * w, a * w + h * q]; return [x + c * u + s * d, b + v, z - s * u + c * d]; } }; };
  const zf = mix(z0, z1, 0.3 + 0.2 * r()); const xf = mid(zf) + (r() < 0.5 ? -1 : 1) * 8.5; piece(stand(xf, zf, r() * 0.5, act > 2 ? 0.16 : 0.03), null, (k) => { k.rod('white', [[0, -0.4, 0], [0, 3.4, 0]], 0.07, { sh: 1, n: 9 }); k.lathe('white', [[-0.03, 0.001], [-0.03, 0.42], [0.03, 0.42], [0.03, 0.001]], { b: 3.75, axis: 'z', seg: 22, sh: 1.1 }); k.lathe('black', [[0.031, 0.16], [0.031, 0.001]], { b: 3.75, axis: 'z', seg: 16, sh: 1 }); });
  const zb = mix(z0, z1, 0.55 + 0.2 * r()); const xb = mid(zb) - Math.sign(xf - mid(zf)) * 10; piece(stand(xb, zb, -Math.sign(xb - mid(zb)) * 0.9, act > 2 ? -0.07 : 0), null, (k) => { for (const e of [-1.3, 1.3]) k.rod('wood', [[e, -0.4, 0], [e, 3.2, 0]], 0.07, { sh: 0.8, n: 6 }); for (let i = 0; i < 4; i++) { k.slab('dark', 0, 1.1 + i * 0.55, 0, 2.5, 0.48, 0.05, { sh: 1 }); if (i === 2) continue; const mat = sign([String([7, 2, 11, 4][i])], { w: 128, h: 128, size: 120, worn: 0.3, paper: 26, ink: 220 }); k.face(mat, [[-0.24, 0.9 + i * 0.55, 0.03], [0.2, 0.9 + i * 0.55, 0.03], [0.2, 1.3 + i * 0.55, 0.03], [-0.24, 1.3 + i * 0.55, 0.03]], [0, 0, 1], 1, [[0, 0], [1, 0], [1, 1], [0, 1]]); } });
  for (let i = 0; i < 7; i++) { const z = mix(z0 + 3, z1 - 4, (i + r()) / 7); const x = mid(z) + (i % 2 ? 1 : -1) * (6.6 + r() * 4); piece(stand(x, z, PI / 2 + (r() - 0.5) * 0.7, act > 1 ? (r() - 0.5) * 0.3 : 0), null, (k) => { k.rod('white', [[-1.7, 1.02, 0], [0, 1.05 - 0.1 * (act > 2), 0], [1.7, 1.02, 0]], 0.045, { sh: 0.9, n: 7 }); for (const a of [-1.2, 1.2]) k.rod('white', [[a, -0.4, 0], [a, 1.0, 0]], 0.03, { sh: 0.7, n: 6 }); }); }
}
// It comes down under a small parachute, so whatever's under it swings from side to side, and the shadows do too.
export function lampUp(K, { i: bright = 13 } = {}) {
  const { G, S } = K; const q = mesh(); skin(q, 'glow', (...p) => p, (u, v) => { const [t, p] = [u * PI * 2, (v - 0.5) * PI]; return [Math.cos(t) * Math.cos(p) * 0.16, Math.sin(p) * 0.16, Math.sin(t) * Math.cos(p) * 0.16]; }, 10, 6, { round: true }); const it = G.mesh(q, { on: false, gain: 1, cast: false }); S.items.push(it);
  const l = { x: 0, y: 0, z: 0, i: 0, k: 0.012, r: 0.25, far: 90, pri: 60, on: 1, glow: 1.6, air: 0.5, bounce: 0.1, reach: 26 }; S.lights.push(l);
  return { l, it, set(x, y, z, i, s = 1) { Object.assign(l, { x, y, z, i: i * bright }); it.on = i > 0.01; it.m = mat4.at(x, y, z, 0, 0, 0, s * (0.5 + 0.8 * Math.min(1, i))); }, off() { l.i = 0; it.on = false; } };
}
// The ones out there. They only stand still while they can be seen.
export const crowd = (K, n) => Array.from({ length: n }, () => { const it = person(K.G, { on: false }); const p = { x: 0, y: 0, z: 0, it }; K.S.people.push(p); return p; });
