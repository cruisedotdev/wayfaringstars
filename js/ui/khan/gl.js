// The horror's 3D: a small WebGL renderer, no library. Everything is drawn in gray into a buffer, with
// fog that catches the light, and then turned into black and white dots, the same as the pictures.
//
//   const G = create3d(canvas)          null when WebGL can't be had
//   G.mesh(new Mesh()) → item           { on, m (a mat4 or null), flat, face, tint, gain } · geometry stays on the card. gone (0 to 1): how much of it has faded away, a grain at a time. A decal fades by its gain. cut: nothing of it's drawn that's further away than that z. clip: [x0, y0, x1, y1], the only part of the view it's drawn in (0 to 1, from the bottom left): what's behind a doorway
//   G.prints(max) → { add(x, y, z, yaw, w, l, kind), clear() }     marks in the snow, added as you go
//   G.frame(scene, now)                 scene: { items, lights, env, cam, hand }
//   G.shot(scene, w, h) → Float32Array  the same view, read back, for a photograph
//   G.fx                                { bloom, wet }: how much of what after.js does there is. { sick, wobble, dim, bulge }: how it breaks. sick: what virus.js does, a little of it, for as long as somebody's near
//   G.dispose()
//
// Two things can bend whatever's drawn, in the vertex shader, so that nothing has to be built again while it changes:
//   item.twist { k, y, z0, z1, at, T }  a corridor turning around its own middle, the more the further off it is. T: where that corridor is, { x, y, z, ry }
//   item.track { at, pose, curve, wide, tall, flare, close, from, upto, tail, slide, soft }    a piece of a running track (bend.js). close: how much nearer to the rail the hedge is. It starts at `from`. After `upto` it stops, or
//                                       it bends the other way, as wide as `tail`. slide: where its grass starts, so there's no joint in it. soft: how blurry the grass is while she runs past it
//
// A place (places.js) is { items, walls, ground(x, z), lights, env }.
// env.snow: how many flakes there are (up to 5200). env.blow: [x, y, z], how far the wind's carried them. env.trail: [x, y, z], and each of them's four in a row, that far apart. env.glim: how light they are without a lamp (0.16, and over 0.5 there are no lines around them). env.high: 1, and the haze goes all the way up, and there isn't any sky. env.keep: { x, z, ry, hw, hd }, there aren't any in there, because it's a room.
// An item can have air: { fogK, dark } of its own, for a place that's seen through a door from one with other air in it (outside_door.js), and a gate: { x, y, z, ry, w, h }, the doorway it's seen through, for a door with no wall around it.
//
// A lamp is { x, y, z, i, k, c, far }: where it is, how bright, how fast that falls off (without it, 0.5), its color, and from how far away it's there at all (maze.js). The five nearest ones shine.
// On `low` that's all of it (and dir and on), and it's a dot of light with no shadows. On `medium` and `high` (light.js) it can say more about itself, and all of these can be left out:
//   tube: true          a tube on the ceiling, 1.16 meters along z, with k 0.3, and most of it goes down       long, across | axis: [x, y, z]    a tube that's that long, along z, along x, or along that
//   r                   how thick it is, in meters (0.07). The bigger it is, the softer its shadows are
//   wide, tall, face    a window or an open door with light behind it: how big, and [x, 0, z], the way that it's facing
//   dir: [x, y, z, c]   it only shines that way, and c is the cosine of how wide.    soft: how soft the edge of that is (0.16)
//   hood: true | c      there's a shade over it, so that it only shines down
//   fill: true          it isn't a lamp that anybody could point at, only a bit of light so that something can be seen. No shadows, no glow, nothing in the air, no bounce
//   bounce              how much comes back up from the floor under it (0.3)          floor: how high that floor is (0)
//   glow, air           how much there is right around it, and how much further out where it falls through the air (both 1). env.air is for all of them
//   haze                how fast that falls off, if it isn't k. It ends all at once at sqrt(6 / haze) meters, and past that the air's black
//   tight               how much narrower a lamp with a dir is in the air than on the ground
//   cast: false         nothing gets in its way       reach: shadows go up to here (26)       up: true    things above it throw shadows up on the ceiling
//   moon: true          it stands outside, up over a window, and what comes in through that lies on the floor. It doesn't shine on what's outside itself. Not there on `low`
//   low: false          it isn't there on `low`, which hasn't got as many dark corners
//   on: 0 to 1          it also shines on what's got its light painted on (`~`), for what moves: a car, a window that comes on
//   seg, key            the place that it's in, and what it's called there (maze.js puts those in). A lamp never shines out of its place except through an open door
// env.white: { at, half }, the light on the last night (tide.js, keep.js). Two Float32Arrays with six fours each: [x, y, z, how far it's come from there] and half of how big the opening is. Wherever it's gotten to is white (WHITE). An item with keep: true stays the way that it is, and with a number it holds out for that many meters longer. half's fourth number is 1 for a place in one of the walls at the side, and the last four are its time, how much longer the threads are, how much is left of things in there, and how far all of that's gone at the very end (0 to 1).
// An item can have cast: false, and then it hasn't got a shadow. hand: { x, y, z, i, cast }: what she's carrying throws shadows if it's brighter than 0.7. env.dusk: how much of `amb` is left (0.5).

import { NL, HEAD, LIT, GATE, gated, level, lighting, parts } from './light.js';
import { after, parts as afterParts } from './after.js';
import { still } from './shimmer.js';

export const mat4 = {
  mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + i] * b[j * 4 + k]; o[j * 4 + i] = s; } return o; },
  // Turned (rz, then rx, then ry) about its own origin, and put at x, y, z.
  at(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) {
    const [a, b, c, d, e, f] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx), Math.cos(rz), Math.sin(rz)];
    return new Float32Array([s * (a * e + b * d * f), s * c * f, s * (-b * e + a * d * f), 0, s * (-a * f + b * d * e), s * c * e, s * (b * f + a * d * e), 0, s * b * c, s * -d, s * a * c, 0, x, y, z, 1]);
  },
};
const IDENT = mat4.at(); const AT0 = { x: 0, y: 0, z: 0, ry: 0 };

// ───────────────────────── geometry ─────────────────────────
// Position, normal, texture coordinates and a baked shade, in one list for each material.
const STRIDE = 9; export const LUX = 6; // the brightest that something painted can be (town.js)
export class Mesh {
  constructor(scale = {}) { this.parts = new Map(); this.walls = []; this.scale = scale; }
  list(mat) { let l = this.parts.get(mat); if (!l) this.parts.set(mat, l = []); return l; }
  tri(mat, a, b, c, ua, ub, uc, sh = 1, n = null) {
    const l = this.list(mat);
    if (!n) {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const k = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / k, n[1] / k, n[2] / k];
    }
    // Written out, and not spread: everything that's in a place goes through here, and it's three times as fast.
    const own = Array.isArray(sh); const each = Array.isArray(n[0]); const na = each ? n[0] : n; const nb = each ? n[1] : n; const nc = each ? n[2] : n;
    l.push(a[0], a[1], a[2], na[0], na[1], na[2], ua[0], ua[1], own ? sh[0] : sh, b[0], b[1], b[2], nb[0], nb[1], nb[2], ub[0], ub[1], own ? sh[1] : sh, c[0], c[1], c[2], nc[0], nc[1], nc[2], uc[0], uc[1], own ? sh[2] : sh);
  }
  // a b c d go around it; the texture's laid on in meters unless uv gives [u0, v0, u1, v1].
  quad(mat, a, b, c, d, { uv = null, sh = 1, off = 0 } = {}) {
    const k = this.scale[mat] || 1;
    const w = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / k; const hh = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]) / k;
    const [u0, v0, u1, v1] = uv || [off, off * 0.37, off + w, off * 0.37 + hh];
    const s = Array.isArray(sh) ? sh : [sh, sh, sh, sh];
    this.tri(mat, a, b, c, [u0, v0], [u1, v0], [u1, v1], [s[0], s[1], s[2]]);
    this.tri(mat, a, c, d, [u0, v0], [u1, v1], [u0, v1], [s[0], s[2], s[3]]);
  }
  // A box, by its middle. foot: how dark it gets where it meets the ground. skip: faces not to draw ('b' for the bottom).
  box(mat, x, y, z, w, h, d, { ry = 0, rx = 0, rz = 0, sh = 1, foot = 1, solid = false, faces = 'nsewt', uv = null, turn = false } = {}) {
    const m = mat4.at(x, y, z, ry, rx, rz);
    const P = (i, j, k) => { const a = i * w / 2; const b = j * h / 2; const c = k * d / 2; return [m[0] * a + m[4] * b + m[8] * c + m[12], m[1] * a + m[5] * b + m[9] * c + m[13], m[2] * a + m[6] * b + m[10] * c + m[14]]; };
    const off = ((Math.abs(x * 7.13 + z * 3.71 + y * 1.9)) % 1);
    const o = { sh: [sh * foot, sh * foot, sh, sh], off, uv };
    const q = (a, b, c, e, opt) => (turn ? this.quad(mat, b, c, e, a, { ...opt, sh: Array.isArray(opt.sh) ? [opt.sh[1], opt.sh[2], opt.sh[3], opt.sh[0]] : opt.sh }) : this.quad(mat, a, b, c, e, opt));
    if (faces.includes('s')) q(P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), o);
    if (faces.includes('n')) q(P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1), o);
    if (faces.includes('e')) q(P(1, -1, 1), P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), o);
    if (faces.includes('w')) q(P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), o);
    if (faces.includes('t')) q(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), { sh, off, uv });
    if (faces.includes('b')) q(P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), { sh: sh * foot, off, uv });
    if (solid) this.walls.push({ x, z, hw: w / 2, hd: d / 2, ry });
  }
  // A round post, pipe or pail: upright, or lying along x or z.
  tube(mat, x, y, z, r, h, { r2 = r, seg = 9, axis = 'y', rx = 0, rz = 0, ry = 0, sh = 1, foot = 1, cap = true, inside = false, solid = false } = {}) {
    const m = mat4.at(x, y, z, ry + (axis === 'x' ? Math.PI / 2 : 0), rx + (axis === 'y' ? 0 : Math.PI / 2), rz);
    const P = (a, b, c) => [m[0] * a + m[4] * b + m[8] * c + m[12], m[1] * a + m[5] * b + m[9] * c + m[13], m[2] * a + m[6] * b + m[10] * c + m[14]];
    const k = this.scale[mat] || 1;
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2; const b = ((i + 1) / seg) * Math.PI * 2;
      const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
      const lo = [P(sa * r, -h / 2, ca * r), P(sb * r, -h / 2, cb * r)]; const hi = [P(sb * r2, h / 2, cb * r2), P(sa * r2, h / 2, ca * r2)];
      const uv = [(i / seg) * 6.28 * r / k, 0, ((i + 1) / seg) * 6.28 * r / k, h / k];
      const nn = [[sa, ca], [sb, cb]].map(([p, q]) => [2 * (m[0] * p + m[8] * q), 2 * (m[1] * p + m[9] * q), 2 * (m[2] * p + m[10] * q)]); const f = sh * foot;
      this.tri(mat, lo[0], lo[1], hi[0], [uv[0], 0], [uv[2], 0], [uv[2], uv[3]], [f, f, sh], [nn[0], nn[1], nn[1]]); this.tri(mat, lo[0], hi[0], hi[1], [uv[0], 0], [uv[2], uv[3]], [uv[0], uv[3]], [f, sh, sh], [nn[0], nn[1], nn[0]]);
      if (inside) this.quad(mat, lo[1], lo[0], hi[1], hi[0], { uv, sh: sh * 0.4 });
      if (cap && !inside) this.tri(mat, P(0, h / 2, 0), hi[1], hi[0], [0.5, 0.5], [0.5 + sa * 0.2, 0.5 + ca * 0.2], [0.5 + sb * 0.2, 0.5 + cb * 0.2], sh);
    }
    if (solid) this.walls.push({ x, z, hw: r, hd: r, ry: 0 });
  }
  // A skin over a row of outlines, each a ring of the same number of points, with the corners smoothed off.
  // (A normal twice as long as it should be says so to the shader: no ink on a curve.) ends: which are closed.
  loft(mat, rings, { sh = 1, ends = '', grain = 1 } = {}) {
    const n = rings[0].length; const R = rings.length; const s = (this.scale[mat] || 1) / grain; const N = rings.map((r) => r.map(() => [0, 0, 0]));
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (let j = 0; j < R - 1; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; const c = cross(sub(rings[j + 1][k], rings[j][i]), sub(rings[j + 1][i], rings[j][k])); for (const [a, b] of [[j, i], [j, k], [j + 1, i], [j + 1, k]]) for (let q = 0; q < 3; q++) N[a][b][q] += c[q]; }
    for (const r of N) for (const v of r) { const k = 2 / (Math.hypot(...v) || 1); v[0] *= k; v[1] *= k; v[2] *= k; }
    const shade = (j) => (Array.isArray(sh) ? sh[j] : sh); let run = 0; const at = rings.map((r, j) => { if (j) run += Math.hypot(...sub(r[0], rings[j - 1][0])) / s; return run; }); const round = [0]; { const r = rings[Math.floor(R / 2)]; for (let i = 0; i < n; i++) round.push(round[i] + Math.hypot(...sub(r[(i + 1) % n], r[i])) / s); }
    for (let j = 0; j < R - 1; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; const [a, b, c, d] = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]]; const [u0, u1, v0, v1] = [round[i], round[i + 1], at[j], at[j + 1]]; const [p, q] = [shade(j), shade(j + 1)]; this.tri(mat, a, b, c, [u0, v0], [u1, v0], [u1, v1], [p, p, q], [N[j][i], N[j][k], N[j + 1][k]]); this.tri(mat, a, c, d, [u0, v0], [u1, v1], [u0, v1], [p, q, q], [N[j][i], N[j + 1][k], N[j + 1][i]]); }
    for (const e of ends) { const j = e === '0' ? 0 : R - 1; const r = rings[j]; const c = [0, 1, 2].map((q) => r.reduce((t, p) => t + p[q], 0) / n); for (let i = 0; i < n; i++) { const p = r[i]; const q = r[(i + 1) % n]; this.tri(mat, c, p, q, [0, 0], [(p[0] - c[0]) / s, (p[2] - c[2]) / s], [(q[0] - c[0]) / s, (q[2] - c[2]) / s], shade(j)); } }
  }
  // A box with its edges rounded off by r: cushions, mattresses, anything molded. puff: how much its top swells.
  pad(mat, x, y, z, w, h, d, { ry = 0, rx = 0, rz = 0, r = 0.02, sh = 1, foot = 1, puff = 0, taper = 1, solid = false } = {}) {
    const m = mat4.at(x, y, z, ry, rx, rz); r = Math.min(r, w / 2 - 0.001, h / 2, d / 2 - 0.001); const P = (a, b, c) => [m[0] * a + m[4] * b + m[8] * c + m[12], m[1] * a + m[5] * b + m[9] * c + m[13], m[2] * a + m[6] * b + m[10] * c + m[14]]; const arc = 4;
    const ring = (inset, b, t) => { const out = []; const [hw, hd] = [(w / 2) * t, (d / 2) * t]; const q = Math.max(0.0005, r - inset); for (let c = 0; c < 4; c++) { const [sx, sz] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][c]; for (let i = 0; i < arc; i++) { const a = (c + i / (arc - 1)) * Math.PI / 2; out.push([sx * (hw - r) + Math.cos(a) * q, b, sz * (hd - r) + Math.sin(a) * q]); } } return out; };
    const rings = []; const shades = []; const add = (inset, b) => { const k = (b + h / 2) / h; rings.push(ring(inset, b, 1 + (taper - 1) * k).map((p) => P(...p))); shades.push(sh * (foot + (1 - foot) * k)); };
    for (let i = 0; i <= 3; i++) { const a = i / 3 * Math.PI / 2; add(r * (1 - Math.sin(a)), -h / 2 + r * (1 - Math.cos(a))); } for (let i = 0; i <= 3; i++) { const a = i / 3 * Math.PI / 2; add(r * (1 - Math.cos(a)), h / 2 - r * (1 - Math.sin(a))); }
    if (puff) { const top = rings[rings.length - 1]; const c = P(0, h / 2, 0); for (const [k, up] of [[0.8, 0.55], [0.5, 0.88], [0.2, 1]]) { rings.push(top.map((p) => { const q = p.map((v, i) => c[i] + (v - c[i]) * k); return [q[0] + m[4] * puff * up, q[1] + m[5] * puff * up, q[2] + m[6] * puff * up]; })); shades.push(sh); } }
    this.loft(mat, rings, { sh: shades, ends: '01' }); if (solid) this.walls.push({ x, z, hw: w / 2, hd: d / 2, ry });
  }
  // A ridge of snow against something: soft side toward +z before turning.
  drift(mat, x, z, w, d, h, { ry = 0, y = 0, sh = 1 } = {}) {
    const m = mat4.at(x, y, z, ry); const P = (a, b, c) => [m[0] * a + m[4] * b + m[8] * c + m[12], b + m[13], m[2] * a + m[6] * b + m[10] * c + m[14]];
    const nx = Math.max(6, Math.round(w / 0.3)); const nz = 7; const S = this.scale[mat] || 1; const ease = (t) => t * t * (3 - 2 * t);
    // Highest against whatever it's lying on, and thinning out at both ends and toward the front.
    const top = (u, v) => { const end = ease(Math.min(1, Math.min(u, 1 - u) * 3.2)); return h * end * (0.8 + 0.14 * Math.sin(u * 9 + x) + 0.08 * Math.sin(u * 23 + z)) * (1 - ease(v)) ** 1.15 - 0.05 * v - 0.02; };
    const long = (u) => d * (0.62 + 0.38 * ease(Math.min(1, Math.min(u, 1 - u) * 3)) + 0.06 * Math.sin(u * 13 + x)); const at = (i, j) => { const [u, v] = [i / nx, j / nz]; return P(-w / 2 + u * w, top(u, v), v * long(u)); };
    const nrm = (i, j) => { const a = at(Math.min(nx, i + 1), j); const b = at(Math.max(0, i - 1), j); const c = at(i, Math.min(nz, j + 1)); const e = at(i, Math.max(0, j - 1)); const p = [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const q = [c[0] - e[0], c[1] - e[1], c[2] - e[2]]; const n = [q[1] * p[2] - q[2] * p[1], q[2] * p[0] - q[0] * p[2], q[0] * p[1] - q[1] * p[0]]; const k = 2 / (Math.hypot(...n) || 1); return n.map((v) => v * k); };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const c = [[i, j + 1], [i + 1, j + 1], [i + 1, j], [i, j]]; const [p, n] = [c.map((q) => at(...q)), c.map((q) => nrm(...q))]; const t = p.map((q) => [q[0] / S, (q[2] + q[1]) / S]); this.tri(mat, p[0], p[1], p[2], t[0], t[1], t[2], sh, [n[0], n[1], n[2]]); this.tri(mat, p[0], p[2], p[3], t[0], t[2], t[3], sh, [n[0], n[2], n[3]]); }
  }
  // Water that froze where it ran: low, and round only more or less.
  puddle(mat, x, y, z, r, h, { sh = 1, seed = 1 } = {}) {
    const n = 28; const rad = (i, k) => r * k * (0.86 + 0.14 * Math.sin(i / n * 6.2832 * 3 + seed) + 0.09 * Math.sin(i / n * 6.2832 * 7 + seed * 2)); const s = this.scale[mat] || 1;
    const rings = [[0, h], [0.45, h * 0.94], [0.8, h * 0.6], [1, -0.03]];
    const P = (i, j) => { const a = (i % n) / n * 6.2832; const q = rad(i % n, rings[j][0]); return [x + Math.sin(a) * q, y + rings[j][1], z + Math.cos(a) * q]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const [a, b, c, d] = [P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)]; const u = (p) => [p[0] / s, p[2] / s]; this.tri(mat, a, b, c, u(a), u(b), u(c), sh, [0, 1, 0]); this.tri(mat, a, c, d, u(a), u(c), u(d), sh, [0, 1, 0]); }
  }
  // Snow lying on top of a wall or a beam.
  cap(x, y, z, w, d, h = 0.07, o = {}) { this.box('snow', x, y + h / 2, z, w, h, d, { ...o, sh: 1.05, solid: false }); }
}

// ───────────────────────── shaders ─────────────────────────
const VS = `attribute vec3 p;attribute vec3 n;attribute vec2 uv;attribute float s;attribute vec2 o;varying vec2 oo;
uniform mat4 vp,m;uniform float t,warp,upto;uniform vec4 W0,W1;uniform vec4 W2,W3;invariant gl_Position;varying vec3 w,N,P,PN;varying vec2 q;varying float sh;
vec2 rot(vec2 v,float a){float c=cos(a);float s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
// P and PN are where it'd be in a corridor that didn't turn: that's where it's lit.
// A track: p.x is how far outside its edge (10 + that, and the side it's on), p.y over 5 is a share of the hedge, -p.z is how far along.
void main(){
if(warp>1.5){float s0=max(W0.w-p.z,W2.w);float s1=min(s0,upto);float k=W1.x;float near=s1>0.?1.:smoothstep(-W1.w,0.,s1);float wide=mix(3.2,W1.y,near);float tall=mix(1.05,W1.z,s1>0.?1.:smoothstep(-W1.w*1.8,-W1.w*.62,s1));
 float side=p.x<0.?-1.:1.;float off=abs(p.x)-10.;float lat=side*(wide+off-(off>.3?W2.z*near:0.));float y=p.y>5.?(p.y-6.)*tall:p.y;
 float a=max(s1,0.)*k;vec2 g=s1>0.&&k>0.?vec2(-1./k+(1./k+lat)*cos(a),-(1./k+lat)*sin(a)):vec2(lat,-s1);float b=0.;
 if(s0>upto&&W2.x>0.){b=(s0-upto)/W2.x;vec2 T=vec2(-sin(a),-cos(a));vec2 R=vec2(cos(a),-sin(a));g+=T*W2.x*sin(b)+R*W2.x*(1.-cos(b))+lat*(R*(cos(b)-1.)-T*sin(b));}
 vec3 o=vec3(rot(g,W0.z),0.);w=vec3(W0.x+o.x,y,W0.y+o.y);vec2 f=rot(n.xz,W0.z-(s1>0.?a:0.)+b);N=vec3(f.x,n.y,f.y);P=w;PN=N;}
else{vec4 a=m*vec4(p,1.);w=a.xyz;N=mat3(m[0].xyz,m[1].xyz,m[2].xyz)*n;P=w;PN=N;
 if(warp>.5){vec2 f=w.xz-W3.xy;vec3 g=vec3(W3.z*f.x-W3.w*f.y,w.y-W1.y,W3.w*f.x+W3.z*f.y);vec3 h=vec3(W3.z*N.x-W3.w*N.z,N.y,W3.w*N.x+W3.z*N.z);float e=W0.x*(smoothstep(W0.z,W0.w,-g.z)-W1.x);g.xy=rot(g.xy-vec2(0.,W0.y),e)+vec2(0.,W0.y);h.xy=rot(h.xy,e);
  w=vec3(W3.x+W3.z*g.x+W3.w*g.z,g.y+W1.y,W3.y-W3.w*g.x+W3.z*g.z);N=vec3(W3.z*h.x+W3.w*h.z,h.y,-W3.w*h.x+W3.z*h.z);}}
q=warp>1.5?uv+vec2(W2.y,0.):uv;sh=s;oo=o;gl_Position=vp*vec4(w,1.);
// Nothing's cut off for being too far away (camera(): far). What's past 100 meters shares what's left of the depth, and what's nearer is still in front.
if(gl_Position.w>100.)gl_Position.z=gl_Position.w-.032325;}`;
// Where the light on the last night has gotten to. gets(): how that spot's seen from the opening that's nearest (it's the same all along a line from there), how far it is to the light (tide.js works out the same thing
// for the floor), and how long the threads are. eaten(): x: less than nothing is in it. It's not the same as z, since threads go ahead of it, cracks fill up first, and there are bits that it's left out. y: how thick the threads are there, z: how far without all that, w: rays.
// WH[i].w: 1 if it's in one of the walls at the side. WH[5]: the time for it, how much longer the threads are at the very end, how much is left of things in there, and how far everything's gone into white at the very end.
const WHITE = `uniform vec4 WA[6],WH[6];uniform float blank;
float wob(vec2 p){return .55*sin(p.x*2.3+1.7*sin(p.y*1.1)+.6)+.3*sin(p.y*3.7-p.x*1.9+2.1)+.15*sin(p.x*7.1+p.y*5.3);}
vec4 gets(vec3 p){float m=9.,k=1.+.16*wob(p.xz),j=0.;vec2 s=vec2(0.);for(int i=0;i<5;i++){if(WA[i].w<=.002)continue;vec3 c=p-WA[i].xyz,v=max(abs(c)-WH[i].xyz,0.);v.y*=.62;float e=length(v)-WA[i].w*k;if(e<m){m=e;j=min(1.,.3+WA[i].w*.9);c/=max(length(c),.02);s=(WH[i].w>.5?c.zy/(1.+abs(c.x)):c.xy/(1.+abs(c.z)))+float(i)*.37;}}return vec4(s,m,j);}
float ridge(float v,float k){return 1.-min(1.,abs(v-.5)*k);}
vec4 eaten(vec3 p,float seam){vec4 g=gets(p);float e=g.z+blank-1.;if(e>1.4)return vec4(e,0.,e,.5);float tt=WH[5].x;
 vec2 a=p.xz*vec2(.31,.29)+p.y*vec2(.23,-.27);float n1=texture2D(nz,a).r,n2=texture2D(nz,a*3.1+.4).r,n3=texture2D(nz,a*9.).r;vec2 s=g.xy+vec2(n1-.5,n2-.5)*.3;
 float f1=texture2D(nz,s*.5+vec2(e*.05,tt*.0025)).r,f2=texture2D(nz,s*1.3+vec2(tt*.003,e*.14)).r,f3=texture2D(nz,s*3.7+vec2(e*.4,-tt*.004)).r;
 float b=smoothstep(.36,.72,f1),r2=ridge(f2,11.),r3=ridge(f3,8.);
 float reach=.42*b*b+r2*r2*(.16+.42*b)+r3*r3*(.05+.16*b)+(n3-.5)*.34+(n2-.5)*.3+(.45-min(seam,.9))*.2-.14;
 return vec4(e-reach*g.w*(1.+WH[5].y),max(r2*.8,r3),e,smoothstep(.36,.64,texture2D(nz,s*1.7+7.).r));}
// Dust in the air: little specks as far away as an arm's length, that shift when she moves. How much of one is here.
float dust(vec3 V,vec3 o){vec2 a=vec2(atan(V.x,V.z)+(o.x*V.z-o.z*V.x)*.8,V.y+(1.5-o.y)*.8+WH[5].x*.0035)*31.;vec2 i=floor(a);vec3 h=fract(sin(vec3(dot(i,vec2(12.99,78.23)),dot(i,vec2(39.35,11.14)),dot(i,vec2(73.16,52.24))))*43758.55);return h.x>.6?1.-smoothstep(.035,.05+.07*h.x*h.y,length(a-i-.2-.6*h.yz)):0.;}
// What it looks like in there: white, with what's left of the things, and threads that come at her out of every opening at once, long ones and fine ones, each around its own (V: where she's looking).
float inside(vec4 W,vec3 V,float d,float seam){float q=-W.x,tt=WH[5].x,z=WH[5].z,k=0.,soft=0.;
 for(int i=0;i<5;i++){float r=WA[i].w;if(r<=.25)continue;vec3 A=normalize(WA[i].xyz-eye),X=normalize(vec3(A.z,.02,-A.x)),Y=cross(A,X);float c=dot(V,A),f=atan(dot(V,X),dot(V,Y))*.15915,h=1.-c;
  float n=texture2D(nz,vec2(f*3.,h*.5-tt*.006+float(i)*.31)).r;f+=(n-.5)*.022;
  float t1=ridge(texture2D(nz,vec2(f*9.+.1,h*.3-tt*.008+float(i)*.23),-1.).r,11.),t2=ridge(texture2D(nz,vec2(f*26.,h*.7-tt*.013+float(i)*.41),-1.).r,6.),b=smoothstep(.34,.6,n);
  float on=smoothstep(.02,.2,h)*exp(-h*(1.1-.7*z))*smoothstep(.25,.8,r);k=max(k,on*max(smoothstep(.45,.8,t1)*(.3+.7*b),smoothstep(.55,.85,t2)*b));soft=max(soft,on*smoothstep(.5,.72,n));}
 float near=smoothstep(.01,.12,q);k*=near*(.7+.3*z);k=max(k,near*W.y*W.y*W.y*exp(-q*(1.1-.7*z)));
 k=max(k,(1.-smoothstep(.12,.5,seam))*exp(-q*(3.4-2.5*z))*.95);return mix(1.,mix(1.-.36*soft*near,.03,clamp(k*1.15-.08,0.,1.)),1.-WH[5].w);}`;
const FS = `precision highp float;varying vec3 w,N;varying vec2 q;varying float sh;
uniform sampler2D tex,nz;uniform float soft;uniform vec3 eye,hand,look,tint;uniform float t,lamp,amb,fogK,fogC,fogS,mode,gain,decal,mid,bump,gone,cut,also,dark,base,lone,high;
uniform vec4 L[${NL}];uniform vec3 C[${NL}];uniform float K[${NL}];uniform float Q[${NL}];uniform vec4 D[${NL}];
${GATE('eye')}
${WHITE}
// A lamp that only shines one way (l.dir): how much of it gets here. k: from here to the lamp.
float beam(vec4 q,vec3 k){return q.w<-1.5?1.:smoothstep(q.w,q.w+.16,dot(-k,q.xyz));}
float scat(vec3 a,vec3 v,float d,float soft){vec3 k=a-eye;float b=dot(k,v);float h=sqrt(max(dot(k,k)-b*b,0.)+soft);return (atan((d-b)/h)+atan(b/h))/h;}
// What's a long way off isn't lit by anything, and it's still a little bit lighter than the sky (env.base). Only what's higher than a wall, and nothing that's near.
float faint(float d){vec3 n=abs(normalize(N));return base*(.62*n.x+n.z+.8*n.y)*smoothstep(1.7,5.,w.y)*(lone>.5?smoothstep(6.,20.,d):smoothstep(20.,44.,d))*(1.-smoothstep(88.,129.,d));}
void main(){
 if(w.z<cut||(gate2.x>0.&&barred()))discard;
 if(gone>0.&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<gone)discard;
 if(mode>2.5&&mode<3.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 vec3 V=w-eye;float d=length(V);V/=max(d,.001);
 if(lone>.5){gl_FragColor=vec4(vec3(sh>2.?(sh-2.)*gain*(1.-smoothstep(84.,127.,d)):faint(d)*sh),0.);return;}
 vec4 T=texture2D(tex,q,soft);if(T.a<.4&&decal<.5)discard;
 vec4 W=vec4(9.);float speck=0.;if(blank>.5){W=eaten(w,T.r);if(W.z<1.4)speck=dust(V,eye)*exp(-max(W.z,0.)*1.8);if(W.x<0.){vec3 h=normalize(N);gl_FragColor=vec4(vec3(inside(W,V,d,T.r)*(1.-.9*speck)),-W.x<(.08+.75*W.w*W.w)*(1.+1.6*WH[5].z)*(1.-WH[5].w)?.1+.8*fract(mid*.137+dot(floor(h*1.6+.5),vec3(.231,.377,.531))):0.);return;}}
 float a=T.r*sh;
 if(bump>0.){vec3 h0=hand-w;vec2 e=normalize(h0.xz+vec2(.001))*.0035;float k=T.r-texture2D(tex,q+e).r;float k2=texture2D(nz,q*.9).r-texture2D(nz,q*.9+e*3.).r;float big=texture2D(nz,q*.31).r;a=sh*(.5+.55*big+k*bump*3.2+k2*7.+(T.r-.66)*.6);}
 float f1=texture2D(nz,(eye.xz+V.xz*min(d,5.))*.031+vec2(t*.010,t*.006)).r;
 float f2=texture2D(nz,(eye.xz+V.xz*min(d,15.))*.017-vec2(t*.007,t*.011)+V.y*.2).r;
 float bank=.45+.75*f1+.55*f2;
 float low=1.+.9*exp(-max(0.,min(eye.y,w.y)+.3)*.8);
 float vis=exp(-d*fogK*bank*low);
 if(decal>.5){float k=mix(1.,T.r,T.a*sh*min(gain,1.));gl_FragColor=vec4(vec3(mix(1.,k,vis)),1.);return;}
 vec3 c;
 if(mode>1.5){float y=q.y*.9;float u=q.x;float fl=texture2D(nz,vec2(u*.55,y*.35-t*.42)).r*.6+texture2D(nz,vec2(u*1.3+.3,y*.8-t*.9)).r*.6;c=vec3(clamp(pow(fl*(1.35-y*.55),3.2)*2.6,.02,1.6))*gain;}
 else if(mode>3.5)c=vec3(0.);
 else if(mode>.5){c=vec3(a*gain)*tint;
  // What's got its light painted on can still have a lamp go by it (l.on).
  if(also>.5){vec3 n=normalize(N);if(dot(n,V)>0.)n=-n;for(int i=0;i<${NL};i++){float on=L[i].w*Q[i];if(on<=0.)continue;vec3 k=L[i].xyz-w;float e2=dot(k,k);k*=inversesqrt(max(e2,.0001));c+=C[i]*on*T.r*tint*beam(D[i],k)*(max(0.,dot(n,k))*.85+.15)/(1.+K[i]*e2);}}}
 else{
  vec3 n=normalize(N);if(dot(n,V)>0.)n=-n;
  c=vec3(amb*(.25+.75*max(n.y,0.)));
  vec3 l=hand-w;float r2=dot(l,l);float r=sqrt(r2);l/=max(r,.001);
  float ahead=.55+.45*smoothstep(-.2,.8,dot(V,look));
  c+=lamp*ahead*(max(0.,dot(n,l))*.8+.2)/(1.+.12*r+.036*r2);
  for(int i=0;i<${NL};i++){if(L[i].w<=0.)continue;vec3 k=L[i].xyz-w;float e2=dot(k,k);k*=inversesqrt(max(e2,.0001));c+=C[i]*L[i].w*beam(D[i],k)*(max(0.,dot(n,k))*.85+.15)/(1.+K[i]*e2);}
  c*=a*tint;
 }
 if(W.z<1.4){float k=smoothstep(1.4,.1,W.z);c*=mix(1.,.22+1.5*W.w,k*.85);c+=a*tint*(.5*exp(-W.x*15.)+.2*exp(-W.z*3.)*(.25+1.2*W.w)+.35*W.y*W.y*exp(-W.x*5.));c+=.6*speck;}
 vec3 S=vec3(fogC*(1.-vis)*(.35+1.1*f2*f2+.25*f1)*(1.-.93*(1.-high)*smoothstep(-.02,.42,V.y)));
 float g=(1.-exp(-d*fogK*2.));
 S+=lamp*fogS*.2*g*scat(hand,V,d,.5)*(.2+1.5*f1*f1);
 for(int i=0;i<${NL};i++){if(L[i].w<=0.)continue;float e=length(L[i].xyz-eye);S+=C[i]*L[i].w*fogS*(.35/K[i])*exp(-e*fogK*.55)*scat(L[i].xyz,V,d,.05)*(.6+.6*f1)*(D[i].w<-1.5?1.:.1*pow(max(0.,dot(D[i].xyz,-V)),6.));}
 vec3 fN=normalize(N);float id=fract(mid*.137+(dot(N,N)>2.4?.5:dot(floor(fN*1.6+.5),vec3(.231,.377,.531))));
 float out1=1.;if(dark>0.)out1=1.-smoothstep(dark*.62,dark,d);
 c=(c*vis+S)*out1;if(base>0.&&mode<3.5)c=max(c,vec3(faint(d)));
 gl_FragColor=vec4(c,vis>.34&&out1>.3&&mode<3.5?.1+id*.8:0.);}`;
// The same thing, lit the way light.js does it. The haze isn't in it: that's drawn for itself, and put on top at the very end.
const FSH = `${HEAD}
varying vec3 w,N,P,PN;varying vec2 q,oo;varying float sh;
uniform sampler2D tex,nz;uniform float soft;uniform vec3 eye,hand,look,tint;uniform float t,lamp,amb,fogK,mode,gain,decal,mid,bump,gone,cut,dark,base,lone,painted,wet;uniform vec3 skin;
${GATE('eye')}
${LIT}
${WHITE}
float faint(float d){vec3 n=abs(normalize(N));return base*(.62*n.x+n.z+.8*n.y)*smoothstep(1.7,5.,w.y)*(lone>.5?smoothstep(6.,20.,d):smoothstep(20.,44.,d))*(1.-smoothstep(88.,129.,d));}
void main(){
 if(w.z<cut||(gate2.x>0.&&barred()))discard;
 if(gone>0.&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<gone)discard;
 if(mode>2.5&&mode<3.5){gl_FragColor=vec4(0.,0.,0.,.022);return;}
 vec3 V=w-eye;float d=length(V);V/=max(d,.001);
 if(lone>.5){gl_FragColor=vec4(vec3(sh>2.?(sh-2.)*gain*(1.-smoothstep(84.,127.,d)):faint(d)*sh),0.);return;}
 vec4 T=texture2D(tex,q,soft);if(T.a<.4&&decal<.5)discard;
 vec4 W=vec4(9.);float speck=0.;if(blank>.5){W=eaten(w,T.r);if(W.z<1.4)speck=dust(V,eye)*exp(-max(W.z,0.)*1.8);if(W.x<0.){vec3 h=normalize(N);gl_FragColor=vec4(vec3(inside(W,V,d,T.r)*(1.-.9*speck)),-W.x<(.08+.75*W.w*W.w)*(1.+1.6*WH[5].z)*(1.-WH[5].w)?.1+.8*fract(mid*.137+dot(floor(h*1.6+.5),vec3(.231,.377,.531))):0.);return;}}
 float a=T.r*sh;
 if(bump>0.){vec3 h0=hand-w;vec2 e=normalize(h0.xz+vec2(.001))*.0035;float k=T.r-texture2D(tex,q+e).r;float k2=texture2D(nz,q*.9).r-texture2D(nz,q*.9+e*3.).r;float big=texture2D(nz,q*.31).r;a=sh*(.5+.55*big+k*bump*3.2+k2*7.+(T.r-.66)*.6);}
 float f1=texture2D(nz,(eye.xz+V.xz*min(d,5.))*.031+vec2(t*.010,t*.006)).r;
 float f2=texture2D(nz,(eye.xz+V.xz*min(d,15.))*.017-vec2(t*.007,t*.011)+V.y*.2).r;
 float vis=exp(-d*fogK*(.45+.75*f1+.55*f2)*(1.+.9*exp(-max(0.,min(eye.y,w.y)+.3)*.8)));
 if(decal>.5){float k=mix(1.,T.r,T.a*sh*min(gain,1.));gl_FragColor=vec4(vec3(mix(1.,k,vis)),1.);return;}
 vec3 c;
 if(mode>1.5){if(mode>3.5)c=vec3(0.);else{float y=q.y*.9;float u=q.x;float fl=texture2D(nz,vec2(u*.55,y*.35-t*.42)).r*.6+texture2D(nz,vec2(u*1.3+.3,y*.8-t*.9)).r*.6;c=vec3(clamp(pow(fl*(1.35-y*.55),3.2)*2.6,.02,1.6))*gain;}}
 else if(mode>.5&&painted<.5)c=vec3(a*gain)*tint;
 else{
  vec3 n=normalize(PN);if(dot(N,w-eye)>0.)n=-n;
  // How rough it is to the touch (skin.x: how deep, in meters). What's darker in the picture of it is further down, and it's only there as far as anybody could see it.
#ifdef GL_OES_standard_derivatives
  if(skin.x>0.&&bump<=0.){vec3 dx=dFdx(P),dy=dFdy(P);vec2 ux=dFdx(q),uy=dFdy(q);float hx=texture2D(tex,q+ux,soft).r-T.r,hy=texture2D(tex,q+uy,soft).r-T.r;vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);
   vec3 g=(hx*r1+hy*r2)*skin.x*(det<0.?-1.:1.);float big=abs(det);float s=length(g);n=normalize(big*n-g*min(1.,1.2*big/max(s,1e-9)));}
#endif
  vec3 V0=V;float shiny=0.;
  float had=amb*(.7+.3*n.y),lost=0.,more=0.,all=0.;vec3 E=vec3(0.),X=vec3(0.);
  for(int i=0;i<${NL};i++){if(on[i]<.5||L[i].w<=0.)continue;vec4 g=ONE(i);
   if(painted>.5){if(Q[i]>0.)X+=C[i]*L[i].w*Q[i]*g.x;else if(on[i]<1.5){if(shaded>.5){all+=L[i].w*g.z;lost+=L[i].w*(g.z-g.x);}else{had+=K[i].z*g.z;lost+=L[i].w*(g.z-g.x-g.y);}}else more+=L[i].w*(g.x+g.y);if(skin.y>0.&&g.w>.01&&g.x>0.&&shaded<.5)shiny+=L[i].w*g.w*GLINT(i);}
   else{E+=C[i]*L[i].w*(g.x+g.y);if(skin.y>0.&&g.w>.01&&g.x>0.)shiny+=L[i].w*g.w*GLINT(i);}}
  // In the town oo has how much light was painted on it (over ${LUX}), and how much it'd have been without the shadows. The lamps in the list give back what a painted shadow took, and then they throw their own. There's always a little light on what's right next to her.
  if(painted>.5){float s=max(0.,1.-min(lost,had*.97)/had+min(more/had,8.));if(shaded>.5){more+=(.24+.1*max(n.y,0.))*exp(-d*d*.022);vec2 h=oo*${LUX}.;s=h.y>0.?(max(h.x+min(h.y-h.x,all)-lost,min(h.x,amb*.75))+more)/h.x:1.+more/max(h.x,max(had,.03));}
   c=(a*gain*s+T.r*X+shiny*skin.y*(.3+T.r)*min(sh*2.,1.))*tint;}
  else{
   vec3 l=hand-w;float r2=dot(l,l);float r=sqrt(r2);l/=max(r,.001);float ahead=.55+.45*smoothstep(-.2,.8,dot(V,look));float nd=max(0.,dot(n,l));float g=lamp*ahead/(1.+.12*r+.036*r2);
   if(held>.5){g*=nd*.96+.04;if(g>.004)g*=HELD(w-hand);}else g*=nd*.8+.2;
   if(skin.y>0.&&g>.002){vec3 hh=normalize(l-V);float s2=skin.z*skin.z;s2*=s2;float nh=max(dot(n,hh),0.);float t2=nh*nh*(s2-1.)+1.;shiny+=g*min(s2/(t2*t2),40.)*.09;}
   c=a*tint*(E+g+amb*dusk*(.25+.75*max(n.y,0.)))+tint*shiny*skin.y*(.3+T.r)*min(sh,1.);}
 }
 if(W.z<1.4){float k=smoothstep(1.4,.1,W.z);c*=mix(1.,.22+1.5*W.w,k*.85);c+=a*tint*(.5*exp(-W.x*15.)+.2*exp(-W.z*3.)*(.25+1.2*W.w)+.35*W.y*W.y*exp(-W.x*5.));c+=.6*speck;}
 vec3 fN=normalize(N);float id=fract(mid*.137+(dot(N,N)>2.4?.5:dot(floor(fN*1.6+.5),vec3(.231,.377,.531))));
 float out1=1.;if(dark>0.)out1=1.-smoothstep(dark*.62,dark,d);
 c*=vis*out1;if(base>0.&&mode<3.5)c=max(c,vec3(faint(d)));
 if(mode<.5||painted>.5)c=min(c,vec3(1.)); // only what's a light itself can be brighter than white, or whatever's right next to a lamp glows, too (after.js)
 c=floor(clamp(c,0.,8.)*255.+.5)/255.; // in steps, even where there's room for less than one: what's nearly black has to be black, or there are thin lines in the dark
 gl_FragColor=vec4(c,vis>.34&&out1>.3&&mode<3.5?.1+id*.8+(fN.y>.97&&w.y<eye.y?wet:0.):0.);}`;
// Snow in the air: every flake falls in a box that goes along with her.
const SV = `attribute vec4 p;uniform mat4 vp;uniform vec3 eye,blow;uniform vec4 box;uniform vec2 half2;uniform float t,px;varying float d;
void main(){vec3 b=vec3(15.,7.,15.);vec3 q=p.xyz*b+blow*(.8+.4*p.w);q.y-=t*(.5+p.w*.55);q.x+=t*.35+sin(t*.7+p.w*40.)*.35;q.z+=t*.12+cos(t*.5+p.w*70.)*.3;q=mod(q-eye+b*.5,b)-b*.5+eye;d=length(q-eye);gl_Position=vp*vec4(q,1.);
 vec2 k=q.xz-box.xy;if(abs(box.z*k.x-box.w*k.y)<half2.x&&abs(box.w*k.x+box.z*k.y)<half2.y)gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=clamp(px*.015*(1.+p.w)/gl_Position.w,px*.0036,px*.0125);}`;
const SF = `precision mediump float;varying float d;uniform float lamp,glim;void main(){float a=lamp*.75/(1.+.05*d*d)+glim;if(d>7.5||d<.35)discard;gl_FragColor=vec4(vec3(a),glim>.5?0.:1.);}`;
const PV = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
// Without the second one, some cards only read how far away something is in 16 bits, and there are stripes on the floor.
const PF = `precision highp float;precision highp sampler2D;varying vec2 u;uniform sampler2D s,z,ar;uniform vec3 airC;uniform vec2 r,ars;uniform float t,sick,wobble,dim,lift,ink,hasz,curve,bulge;
float far(vec2 q){float a=texture2D(z,q).r;return .1400754/(1.0005385-a);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p);vec2 f=p-i;f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float bay(vec2 a){return b2(.25*a)*.0625+b2(.5*a)*.25+b2(a);}
#ifdef AIR
uniform sampler2D bl,we;uniform vec3 more;
// The light in the air has fewer dots than the picture has (AIRW). It's soft anyway, and what counts are the ones that are as far away as this one, so that nothing's got a hem around it.
vec4 airAt(vec2 q){vec2 p=q*ars-.5,f=fract(p);p=floor(p)+.5;if(hasz<.5)return texture2D(ar,(p+floor(f+.5))/ars);float d=min(far(q)/260.,.9999),n=0.;vec4 a=vec4(0.);
 for(int i=0;i<4;i++){vec2 k=i==0?vec2(0.):i==1?vec2(1.,0.):i==2?vec2(0.,1.):vec2(1.);vec4 e=texture2D(ar,(p+k)/ars);vec2 m=mix(1.-f,f,k);float w=(m.x*m.y+.002)*max(.0005,1.-abs(e.z+e.w/255.-d)/(d*.05+.0006));a+=e*w;n+=w;}return a/n;}
#endif
void main(){vec2 q=u;if(bulge>0.){vec2 c=u*2.-1.;q=.5+.5*c*(1.-bulge+bulge*dot(c,c));if(q.x<0.||q.y<0.||q.x>1.||q.y>1.){gl_FragColor=vec4(0.,0.,0.,1.);return;}}float row=floor(q.y*r.y);
 float bad=0.,least=0.;vec3 strain=vec3(1.);
 if(sick>0.){vec2 c=floor(u*r);float k=floor(t*1.4);float m=.52*vn(c*vec2(.013,.03)+k*.13)+.3*vn(c*vec2(.05,.13)+7.)+.18*h(c+floor(t*2.7));bad=step(1.-.92*sick,m);
  if(bad>0.){float w=6.+42.*h(vec2(row,k));q.x=(floor(q.x*r.x/w)+.5)*w/r.x;float g=vn(c*vec2(.006,.02)+31.);strain=g<.5?vec3(1.,.22,.88):g<.8?vec3(.18,1.,.45):vec3(.18,.8,1.);}}
 if(wobble>0.){q.x+=wobble*(.0011*sin(row*.21+t*5.)+.0006*sin(row*1.7+t*31.));if(u.y<.03)q.x+=wobble*.03*(h(vec2(row,floor(t*18.)))-.5);}
 vec4 px=texture2D(s,q);vec3 c=px.rgb;
#ifdef AIR
 // Where there's nothing but the light in the air, it's either enough for every 16th dot, or there isn't any. Otherwise there'd be single dots in a black sky.
 {least=.066*(1.-smoothstep(.004,.03,max(c.r,max(c.g,c.b))));vec4 a=airAt(q);float k=step(.012,px.a)*step(px.a,.04);
  if(more.y>0.&&px.a>1.){vec4 m=texture2D(we,q)*more.y;c=c*(1.-m.a)+m.rgb;}
  c=c*mix(1.,a.y,.9*(1.-.7*smoothstep(.5,1.3,max(c.r,max(c.g,c.b)))))+airC*a.x*a.x*2.*(1.-k);if(more.x>0.)c+=texture2D(bl,q).rgb*more.x*(1.-k);c=min(c*more.z,1.);}
#endif
 float v=max(c.r,max(c.g,c.b));float sat=v>.004?(v-min(c.r,min(c.g,c.b)))/v:0.;
 float mn=min(c.r,min(c.g,c.b))*.9;vec3 hue=mix(vec3(1.),(c-mn)/max(v-mn,.004),smoothstep(.16,.32,sat));
 v=1.-exp(-3.*max(0.,v-.006)*lift);v=mix(v,v*v*(3.-2.*min(v,1.)),curve);
 float near=hasz>.5?1.-smoothstep(.8,2.3,far(q)):0.;float away=hasz>.5?smoothstep(5.,16.,far(q)):0.;
 if(ink>0.&&px.a>.05){vec2 o=1./r;float e=0.;
  for(int i=0;i<2;i++){vec2 k=i==0?vec2(o.x,0.):vec2(0.,o.y);float a1=texture2D(s,q+k).a;if(a1>.05&&abs(fract(a1)-fract(px.a))>.02)e=1.;
   if(hasz>.5){float d0=far(q);float d1=far(q+k);float d2=far(q-k);if(abs(d1+d2-2.*d0)>.035*d0+.02&&d0<min(d1,d2)+.02)e=1.;}}
  if(e>0.)v=v>.3?v*(1.-ink):v+ink*(.13+v*.5)*max(smoothstep(.055,.15,v),near);}
 v=max(0.,v-(.052*(1.-.7*near)+.06*away)*(1.-smoothstep(.05,.22+.1*away,v)));
 v*=step(least,v)*dim;
 if(bad>0.){v=max(v*.95,.12+.5*h(vec2(row,floor(u.x*r.x/9.))));hue=strain;}
 float th=bay(floor(u*r))+.008;
 float on=step(th,v);
 gl_FragColor=vec4(mix(vec3(0.),hue*.9,on),1.);}`;

// It only starts here. Asking how it went waits until it's done, so nobody asks before `u` is needed, and the card can work on all of them at the same time. If it didn't work, `u` throws.
function build(gl, vs, fs, attribs) {
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const p = gl.createProgram(); const both = [sh(gl.VERTEX_SHADER, vs), sh(gl.FRAGMENT_SHADER, fs)]; for (const o of both) gl.attachShader(p, o);
  attribs.forEach((n, i) => gl.bindAttribLocation(p, i, n));
  gl.linkProgram(p); let u = null;
  return { p, get u() {
    if (u) return u; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(both.map((o) => gl.getShaderInfoLog(o)).filter(Boolean).join('\n') || gl.getProgramInfoLog(p) || 'link');
    u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, ''); u[a] = gl.getUniformLocation(p, a); }
    return u;
  } };
}

// The big ones, for when it's lit properly.
const lit = (gl, make) => [make(gl, VS, FSH, ['p', 'n', 'uv', 's', 'o']), make(gl, PV, `#define AIR\n${PF}`, ['p'])];
// They take a second or two, so they're made once while she's still reading, on a canvas that nobody sees. Nothing waits for them, and the browser remembers them for the real one.
let warmed = false;
export function warm3d() {
  if (warmed || !level() || keep.old) return; warmed = true;
  try {
    const gl = document.createElement('canvas').getContext('webgl', OPTS); const ext = gl?.getExtension('KHR_parallel_shader_compile'); const end = () => gl?.getExtension('WEBGL_lose_context')?.loseContext(); if (!ext) { end(); return; }
    const ask = (n) => gl.getExtension(n); ask('OES_standard_derivatives'); const all = lit(gl, build); ask('WEBGL_depth_texture'); ask('EXT_shader_texture_lod'); all.push(...parts(gl, build, VS)); if (level() > 1) all.push(...afterParts(gl, build)); all.push(build(gl, SV, SF, ['p'])); // in the same order as below, or it isn't the same shader to the browser
    gl.flush(); let n = 0;
    const look = () => { if (gl.isContextLost()) return; if (n++ < 100 && !all.every((q) => gl.getProgramParameter(q.p, ext.COMPLETION_STATUS_KHR))) { setTimeout(look, 150); return; } if (n <= 100) for (const q of all) q.u; end(); }; setTimeout(look, 150); // it's only remembered once somebody's asked how it went
  } catch (e) { console.warn('warm:', e); } // then they're made when they're needed
}

const ACROSS = 960; const AIRW = 480; // how many dots there are across the picture, and at most how many the light in the air has
const NONE = [0, 0, 1]; // no grain that you could feel, and it doesn't shine
const keep = { ss: 2, fine: 2, old: false }; // how many dots it's drawn with for each one on the screen, and how well it's lit (create3d)
const OPTS = { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' };

// textures(name) → { size, data (gray bytes) } | { canvas } , mode, gain (places.js MATERIALS)
export function create3d(canvas, textures, { fine = level() } = {}) {
  let gl;
  try { gl = canvas.getContext('webgl', OPTS); } catch { return null; }
  if (!gl) return null;
  let main; let flakes; let post; const begun = []; const start = (...a) => { const q = build(...a); begun.push(q); return q; }; const plain = () => { L = null; main = start(gl, VS, FS, ['p', 'n', 'uv', 's']); post = start(gl, PV, PF, ['p']); }; const tri = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  // How it's lit (light.js), or null for the old way: that's what's on low, and what's left when the card can't do any better.
  let L = null; if (fine && !keep.old) { try { gl.getExtension('OES_standard_derivatives'); [main, post] = lit(gl, start); L = lighting(gl, { build: start, VS, tri, shape: (...a) => shape(...a), material: (n) => material(n) }); L.fine = Math.min(fine, keep.fine); for (const q of begun) q.u; } catch (e) { console.warn('light:', e); L = null; } begun.length = 0; }
  // What's done with it afterward (after.js), on High, if the card can. more: how much bloom, how much of the reflections, and how wide open her eyes are.
  let A = null; if (L && L.fine > 1) try { A = after(gl, { build: start, tri }); for (const q of begun) q.u; } catch (e) { console.warn('after:', e); A = null; } begun.length = 0;
  try {
    flakes = start(gl, SV, SF, ['p']);
    if (!L) plain(); for (const q of begun) q.u; begun.length = 0;
  } catch (e) { console.warn('3D:', e); gl.getExtension('WEBGL_lose_context')?.loseContext(); return null; }

  const FL = 5200; const fb0 = new Float32Array(FL * 4).map(() => Math.random());
  const flakeBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, flakeBuf); gl.bufferData(gl.ARRAY_BUFFER, fb0, gl.STATIC_DRAW);
  let dead = false;

  // ── textures ──
  const TEX = {};
  const upload = (tex, src) => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (src.canvas) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src.canvas); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, src.size, src.size, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, src.data);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const wrap = src.once ? gl.CLAMP_TO_EDGE : gl.REPEAT;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    const an = gl.getExtension('EXT_texture_filter_anisotropic');
    if (an && !src.once) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  };
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  // The files that bring their own pictures draw them into what textures() gave them, and that can be after something's already asked for one. Then it's put on the card again.
  const material = (name) => {
    const had = TEX[name]; if (!had || had.src.data !== had.data || had.src.canvas !== had.canvas || (had.src.mode || 0) !== had.mode) { const src = had?.src || textures(name); const tex = had?.tex || gl.createTexture(); upload(tex, src); TEX[name] = { src, data: src.data, canvas: src.canvas, tex, painted: name.endsWith('~') ? 1 : 0, holes: !!src.canvas, mode: src.mode || 0, gain: src.gain ?? 1, bump: src.bump || 0, skin: src.skin || NONE, id: had?.id || Object.keys(TEX).length + 1 }; }
    return TEX[name];
  };

  // ── the buffer it's drawn into ──
  const zext = gl.getExtension('WEBGL_depth_texture');
  const target = () => ({ w: 0, h: 0, fb: gl.createFramebuffer(), tex: gl.createTexture(), rb: gl.createRenderbuffer(), z: zext ? gl.createTexture() : null });
  const size = (T, w, h, hdr = false) => { // hdr: it can be brighter than white
    if (T.w === w && T.h === h && T.hdr === hdr) return;
    T.w = w; T.h = h; T.hdr = hdr;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, hdr ? A.HALF : gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (T.z) {
      gl.bindTexture(gl.TEXTURE_2D, T.z); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    } else { gl.bindRenderbuffer(gl.RENDERBUFFER, T.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.tex, 0);
    if (T.z) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, T.z, 0); else gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.rb);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  };
  const view = target(); const film = target(); const film2 = target(); let airV = null; let airF = null; // the air: light.js

  // Dots are always a whole number of screen pixels, or they shimmer. About 960 across, and never a single pixel in a big window: that's not dots anymore, it's only gray.
  let dot = 0; let cw = 0; let ch = 0; let across = ACROSS;
  const fit = () => {
    const box = canvas.parentElement; if (!box) return;
    const dpr = window.devicePixelRatio || 1;
    const bw = Math.round((G.box?.w || box.clientWidth || 640) * dpr); const bh = Math.round((G.box?.h || box.clientHeight || 400) * dpr);
    const k = Math.max(bw > 1000 ? 2 : 1, Math.round(bw / across));
    const w = Math.max(64, Math.ceil(bw / k)); const h = Math.max(48, Math.ceil(bh / k));
    if (k === dot && w === cw && h === ch) return;
    dot = k; cw = w; ch = h; canvas.width = w; canvas.height = h;
    canvas.style.width = `${w * k / dpr}px`; canvas.style.height = `${h * k / dpr}px`;
  };

  const attr = () => { for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, STRIDE * 4, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, STRIDE * 4, 12); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, STRIDE * 4, 24); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, STRIDE * 4, 32); };

  const camera = (cam, w, h) => {
    const cp = Math.cos(cam.pitch); const look = [Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), -Math.cos(cam.yaw) * cp];
    const f = 1 / Math.tan((cam.fov || 1.12) / 2); const n = 0.07; const far = 130;
    const pr = new Float32Array([f * h / w, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + n) / (n - far), -1, 0, 0, 2 * far * n / (n - far), 0]);
    const z = look.map((v) => -v); let r = [Math.cos(cam.yaw), 0, Math.sin(cam.yaw)];
    let up = [z[1] * r[2] - z[2] * r[1], z[2] * r[0] - z[0] * r[2], z[0] * r[1] - z[1] * r[0]];
    if (cam.roll) { const [c, s] = [Math.cos(cam.roll), Math.sin(cam.roll)]; const r0 = r; r = r0.map((v, i) => v * c + up[i] * s); up = up.map((v, i) => v * c - r0[i] * s); }
    const e = [cam.x, cam.y, cam.z]; const dt = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
    const vw = new Float32Array([r[0], up[0], z[0], 0, r[1], up[1], z[1], 0, r[2], up[2], z[2], 0, dt(r), dt(up), dt(z), 1]);
    return { vp: mat4.mul(pr, vw), look, e, r, up, wide: [w / h / f, 1 / f] };
  };

  // Is any of it in the picture? By the ball that it fits in, against the four sides of the view.
  const sides = (vp) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => { const p = [0, 1, 2, 3].map((i) => vp[i * 4 + 3] + a * vp[i * 4] + b * vp[i * 4 + 1]); const k = Math.hypot(p[0], p[1], p[2]) || 1; return p.map((v) => v / k); });
  const inView = (it, ps) => {
    const b = it.ball; if (!b || it.track) return true; const m = it.m || IDENT; const x = m[0] * b[0] + m[4] * b[1] + m[8] * b[2] + m[12]; const y = m[1] * b[0] + m[5] * b[1] + m[9] * b[2] + m[13]; const z = m[2] * b[0] + m[6] * b[1] + m[10] * b[2] + m[14]; const r = b[3] * Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]), Math.hypot(m[8], m[9], m[10])) + 0.05;
    for (const p of ps) if (p[0] * x + p[1] * y + p[2] * z + p[3] < -r) return false; return true;
  };
  const lv = new Float32Array(NL * 4); const lc = new Float32Array(NL * 3); const lk = new Float32Array(NL).fill(1); const lq = new Float32Array(NL); const ld = new Float32Array(NL * 4);
  // What bends it (item.twist, item.track), for whichever of the shaders is on. S keeps what that one's got already.
  const shape = (it, u, S) => {
    const tw = it.twist; const K = it.track; const w = K ? 2 : tw && !it.flat ? 1 : 0; if (w !== S.bent) { gl.uniform1f(u.warp, w); gl.uniform1f(u.soft, 0); S.bent = w; S.wound = null; } if (w === 1 && S.wound !== tw) { S.wound = tw; const o = tw.T || AT0; gl.uniform4f(u.W0, tw.k, tw.y, tw.z0, tw.z1); gl.uniform4f(u.W1, tw.at, o.y || 0, 0, 0); gl.uniform4f(u.W3, o.x, o.z, Math.cos(o.ry), Math.sin(o.ry)); }
    if (K) { gl.uniform4f(u.W0, K.pose[0], K.pose[1], K.pose[2], K.at); gl.uniform4f(u.W1, K.curve, K.wide, K.tall, K.flare); gl.uniform1f(u.upto, K.upto ?? 1e9); gl.uniform4f(u.W2, K.tail || 0, K.slide || 0, K.close || 0, K.from ?? -1e9); gl.uniform1f(u.soft, K.soft || 0); }
    if (bound !== it.vb) { gl.bindBuffer(gl.ARRAY_BUFFER, it.vb); attr(); bound = it.vb; if (L) { if (it.vo) { gl.enableVertexAttribArray(4); gl.bindBuffer(gl.ARRAY_BUFFER, it.vo); gl.vertexAttribPointer(4, 2, gl.UNSIGNED_SHORT, true, 4, 0); } else { gl.disableVertexAttribArray(4); gl.vertexAttrib2f(4, 0, 0); } } }
  };
  let bound = null;
  // If anything goes wrong with the light, it's the old one from there on, and nobody's left standing in the dark.
  function draw(sc, T, t, o) { if (!L) return paint(sc, T, t, o); try { return paint(sc, T, t, o); } catch (e) { console.warn('light:', e); keep.old = true; plain(); gl.disable(gl.SCISSOR_TEST); gl.colorMask(true, true, true, true); return paint(sc, T, t, o); } }
  function paint(sc, T, t, { flash = 0 } = {}) {
    const C = camera(sc.cam, T.w, T.h); const { vp, look, e } = C; const env = sc.env; const ps = C.ps = sides(vp); const hand = { ...(sc.hand || { x: e[0], y: e[1], z: e[2], i: 0 }), flash }; hand.i += flash;
    G.count = { drawn: 0, all: 0, tris: 0, shadows: 0 }; bound = null;
    if (L) { L.frame(sc, C, flash ? null : sc.hand); G.count.shadows = L.drawn; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.fb); gl.viewport(0, 0, T.w, T.h);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const clipped = (it) => { const q = it.clip; if (!q) return false; const x = Math.floor(q[0] * T.w); const y = Math.floor(q[1] * T.h); gl.enable(gl.SCISSOR_TEST); gl.scissor(x, y, Math.max(0, Math.ceil(q[2] * T.w) - x), Math.max(0, Math.ceil(q[3] * T.h) - y)); return true; };
    const solid = sc.items.filter((it) => it.on !== false && !it.decal && !it.flat && it.vb && (it.twist || inView(it, ps)));
    if (L) { let was = null; L.first(solid, vp, (it) => { if (it.clip !== was) { was = it.clip; if (!clipped(it)) gl.disable(gl.SCISSOR_TEST); } return true; }, e); gl.disable(gl.SCISSOR_TEST); gl.depthMask(false); gl.depthFunc(gl.LEQUAL); }
    const { p, u } = main; gl.useProgram(p); main.bent = -1; main.wound = null;
    gl.uniformMatrix4fv(u.vp, false, vp); gl.uniform3fv(u.eye, e); gl.uniform3fv(u.look, look);
    gl.uniform3f(u.hand, hand.x, hand.y, hand.z); gl.uniform1f(u.lamp, hand.i); gl.uniform1f(u.amb, env.amb + flash * 0.04);
    gl.uniform1f(u.fogK, env.fogK * (flash ? 0.55 : 1)); gl.uniform1f(u.t, t); gl.uniform1f(u.dark, env.dark || 0); gl.uniform1f(u.base, env.base || 0); const { white } = env; if (white) { gl.uniform4fv(u.WA, white.at); gl.uniform4fv(u.WH, white.half); }
    if (L) { L.lamps(u); gl.uniform1f(u.dusk, flash ? 1 : env.dusk ?? 0.5); } else {
      gl.uniform1f(u.fogC, env.fogC); gl.uniform1f(u.high, env.high || 0); gl.uniform1f(u.fogS, env.fogS ?? 0.05);
      lv.fill(0); let also = 0; lq.fill(0); ld.fill(-2); (sc.lights || []).filter((l) => l.i > 0 && !l.moon && l.low !== false).slice(0, NL).forEach((l, i) => { lv.set([l.x, l.y, l.z, l.i], i * 4); lc.set(l.c || [1, 1, 1], i * 3); lk[i] = l.k || 0.35; if (l.on) { lq[i] = l.on; also = 1; } if (l.dir) ld.set(l.dir, i * 4); });
      gl.uniform4fv(u.L, lv); gl.uniform3fv(u.C, lc); gl.uniform1fv(u.K, lk); gl.uniform1fv(u.Q, lq); gl.uniform4fv(u.D, ld); gl.uniform1f(u.also, also);
    }
    gl.uniform1i(u.tex, 0); gl.uniform1i(u.nz, 1);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, material('fog').tex); gl.activeTexture(gl.TEXTURE0);
    let tex = null; let thick = env;
    const pass = (it, decal) => {
      G.count.all += 1; if (!it.vb || (!it.twist && !inView(it, ps))) return; G.count.drawn += 1; shape(it, u, main); if (L) L.place(u, it);
      const q = clipped(it);
      gl.uniformMatrix4fv(u.m, false, it.m || IDENT); gl.uniform3fv(u.tint, it.tint || [1, 1, 1]); gl.uniform1f(u.decal, decal); gl.uniform1f(u.gone, it.gone || 0); if ((it.air || env) !== thick) { thick = it.air || env; gl.uniform1f(u.fogK, thick.fogK * (flash ? 0.55 : 1)); gl.uniform1f(u.dark, thick.dark || 0); } gl.uniform1f(u.cut, it.cut ?? -1e6); gl.uniform1f(u.lone, it.lone ? 1 : 0); gl.uniform1f(u.blank, white && !decal && it.keep !== true ? 1 + (it.keep || 0) : 0); gated(gl, u, it);
      for (let n = it.batches.length - 1; n >= 0; n--) { const b = it.batches[L ? n : it.batches.length - 1 - n]; if (!b.count) continue; const M = material(b.mat); if (tex !== M.tex) { gl.bindTexture(gl.TEXTURE_2D, M.tex); tex = M.tex; } G.count.tris += b.count / 3; gl.uniform1f(u.mode, it.flat ? 3 : M.mode); if (L) gl.uniform1f(u.painted, M.painted); gl.uniform1f(u.mid, M.id); gl.uniform1f(u.bump, M.bump); if (L) { gl.uniform3fv(u.skin, M.skin); const s = T.hdr && !decal && !it.flat ? smooth(M) : 0; gl.uniform1f(u.wet, s); if (s) G.floors = true; } gl.uniform1f(u.gain, M.gain * (it.gain ?? 1)); gl.drawArrays(gl.TRIANGLES, b.first, b.count); }
      if (q) gl.disable(gl.SCISSOR_TEST);
    };
    if (env.sky) { sky.m = mat4.at(e[0], e[1], e[2]); pass(sky, 0); }
    // Where two things are in exactly the same place it's always been the first one that you see. Everything's been drawn once by now, so the last one would win, and it goes through them backward.
    if (L) for (let i = solid.length - 1; i >= 0; i--) pass(solid[i], 0); else for (const it of solid) pass(it, 0);
    gl.depthFunc(gl.LESS); G.count.all = sc.items.length;
    // Marks on the ground darken whatever's under them.
    gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); gl.colorMask(true, true, true, false); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-4, -9000);
    for (const it of sc.items) if (it.on !== false && it.decal) pass(it, 1);
    gl.disable(gl.BLEND); gl.colorMask(true, true, true, true); gl.depthMask(true); gl.disable(gl.POLYGON_OFFSET_FILL);
    // Somebody: always turned to whoever's looking.
    for (const it of sc.items) if (it.on !== false && it.flat) { if (it.face) it.m = mat4.at(it.face[0], it.face[1], it.face[2], Math.atan2(e[0] - it.face[0], e[2] - it.face[2])); pass(it, 0); }
    for (let i = 1; i < 5; i++) gl.disableVertexAttribArray(i);
    if (env.snow) {
      gl.useProgram(flakes.p); gl.bindBuffer(gl.ARRAY_BUFFER, flakeBuf); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      gl.uniformMatrix4fv(flakes.u.vp, false, vp); gl.uniform3fv(flakes.u.eye, e); gl.uniform1f(flakes.u.t, t % 4000); gl.uniform1f(flakes.u.px, T.h); gl.uniform1f(flakes.u.lamp, hand.i); gl.uniform1f(flakes.u.glim, env.glim ?? 0.16); gl.uniform3fv(flakes.u.blow, env.blow || [0, 0, 0]); { const q = env.keep; gl.uniform4f(flakes.u.box, q ? q.x : 0, q ? q.z : 0, q ? Math.cos(q.ry) : 1, q ? Math.sin(q.ry) : 0); gl.uniform2f(flakes.u.half2, q ? q.hw : -1, q ? q.hd : -1); }
      for (let i = 0, n = env.trail ? 4 : 1; i < n; i++) { if (i) { const [a, b] = [env.blow || [0, 0, 0], env.trail]; gl.uniform3f(flakes.u.blow, a[0] + b[0] * i, a[1] + b[1] * i, a[2] + b[2] * i); } gl.drawArrays(gl.POINTS, 0, Math.min(FL, env.snow)); }
    }
    return { C, hand };
  }

  // It's drawn with a few more dots than there are on the screen while the card keeps up (ss), and with the same number if it doesn't. If that isn't enough, there are fewer looks at each shadow and no dark corners.
  // If that isn't enough, the next place is lit the old way. Every place starts from what the last one got to.
  const less = () => { if (ss > 1.5) ss = keep.ss = 1.5; else if (ss > 1) ss = keep.ss = 1; else if (L && L.fine > 1) L.fine = keep.fine = 1; else keep.old = true; seen = 0; slow = 16; };
  let sky = null;
  // How much of what's standing on it shows in a floor made of this: 0, or 1 to 3. By how much it shines and how rough it is.
  const smooth = (M) => (M.mode && !M.painted ? 0 : M.skin[2] > 0.36 || M.skin[1] < 0.15 ? 0 : M.skin[1] < 0.3 ? 1 : M.skin[1] < 0.6 ? 2 : 3);
  // Her eyes. Coming out of the dark everything's too bright for a second or two, and going into it there's less to see than there will be. If she stays where she is it's always 1, so every place is as bright as whoever built it wanted it.
  // It goes by the lamps that are near and not by the picture, and a lamp that's gone out still counts for a few seconds: nothing that flickers or flashes gets through to the whole screen.
  const eyes = { now: 0, used: 0, at: null, held: new Map() }; // held: every lamp that she's seen lately
  const pupil = (cam, dt) => {
    if (!L || still()) return 1; let sum = 0; const look = [Math.sin(cam.yaw), -Math.cos(cam.yaw)];
    for (const q of eyes.held.values()) { q.i *= Math.exp(-dt / 4); q.t += dt; }
    for (const l of L.list) { const key = l.key || l; const i = Math.max(l.i, eyes.held.get(key)?.i || 0); eyes.held.set(key, { x: l.x, y: l.y, z: l.z, k: l.k || 0.5, i, t: 0 }); }
    for (const [key, q] of eyes.held) { if (q.t > 6) { eyes.held.delete(key); continue; } const [x, y, z] = [q.x - cam.x, q.y - cam.y, q.z - cam.z]; const d2 = x * x + y * y + z * z; sum += q.i * (0.65 + 0.35 * (x * look[0] + z * look[1]) / Math.sqrt(d2 + 0.1)) / (1 + q.k * d2); }
    const jumped = !eyes.at || dt > 0.5 || Math.hypot(cam.x - eyes.at[0], cam.z - eyes.at[1]) > 2; eyes.at = [cam.x, cam.z]; if (jumped) { eyes.held.clear(); eyes.now = eyes.used = sum; return 1; }
    eyes.now += (sum - eyes.now) * (1 - Math.exp(-dt / 0.45)); eyes.used += (eyes.now - eyes.used) * (1 - Math.exp(-dt / (eyes.now > eyes.used ? 1.6 : 3.5)));
    return Math.max(0.8, Math.min(1.3, ((eyes.now + 0.12) / (eyes.used + 0.12)) ** 0.4));
  };
  let ss = L ? Math.min(keep.ss, 1.25) : Math.min(keep.ss, 1.5); let slow = 16; // the dots are so small that nobody can tell it from twice as many, and with the new light every one of them takes a while
  let last = 0; let seen = 0;
  const G = {
    gl, canvas, box: null, busy: -1e4, js: 0, // busy: when something was last being built. js: how long everything besides the picture took, the last time. Those frames are slow, and it isn't the card
    fx: { sick: 0, wobble: 0, dim: 1, lift: 1, ink: 0.7, bloom: 1.4, wet: 1 },
    set across(v) { across = v; dot = 0; },
    get size() { return { w: cw, h: ch, ss }; }, get fine() { return L ? L.fine : 0; },
    mesh(m, extra = {}) {
      const batches = []; let n = 0; for (const l of m.parts.values()) n += l.length;
      const all = new Float32Array(n); let at = 0;
      for (const [mat, l] of m.parts) { batches.push({ mat, first: at / STRIDE, count: l.length / STRIDE }); all.set(l, at); at += l.length; }
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, all, gl.STATIC_DRAW);
      let vo = null; if (L && m.lux) { const o = new Uint16Array(n / STRIDE * 2); let k = 0; for (const [mat, l] of m.parts) { const x = m.lux.get(mat); if (x) for (let i = 0; i < x.length; i++) o[k + i] = x[i]; k += l.length / STRIDE * 2; } vo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vo); gl.bufferData(gl.ARRAY_BUFFER, o, gl.STATIC_DRAW); }
      const lo = [1e9, 1e9, 1e9]; const hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < n; i += STRIDE) for (let j = 0; j < 3; j++) { const v = all[i + j]; if (v < lo[j]) lo[j] = v; if (v > hi[j]) hi[j] = v; }
      const ball = n ? [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2] : null;
      return { on: true, m: null, vb, vo, batches, count: n / STRIDE, ball, ...extra };
    },
    // Up to `max` marks, the oldest going first.
    prints(max = 500, mat = 'print') {
      const V = 6 * STRIDE; const data = new Float32Array(max * V); const vb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      let n = 0; const it = { on: true, m: null, vb, decal: true, batches: [{ mat, first: 0, count: 0 }] };
      it.add = (x, y, z, yaw, w, l, left = false, sh = 1) => {
        const [c, s] = [Math.cos(yaw), Math.sin(yaw)]; const P = (a, b) => [x + a * c * w / 2 + b * s * l / 2, y, z + a * s * w / 2 - b * c * l / 2];
        const m = new Mesh(); m.quad('x', P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), { uv: left ? [1, 0, 0, 1] : [0, 0, 1, 1], sh });
        const v = new Float32Array(m.parts.get('x')); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, (n % max) * V * 4, v);
        n += 1; it.batches[0].count = Math.min(n, max) * 6;
      };
      it.clear = () => { n = 0; it.batches[0].count = 0; };
      return it;
    },
    free(it) { if (!dead && it.vb) { gl.deleteBuffer(it.vb); if (it.vo) gl.deleteBuffer(it.vo); it.vb = it.vo = null; it.on = false; } },
    warm(sc) { for (const it of sc.items) for (const b of it.batches) material(b.mat); },
    frame(sc, now) {
      if (dead || gl.isContextLost()) return;
      fit();
      const dt = now - last; last = now;
      if (++seen > 12 && (ss > 1 || (L && !keep.old)) && dt < 60 && G.js < 9 && now - G.busy > 250) { slow += (dt - slow) * 0.02; if (seen > 90 && slow > 20.5) less(); }
      const rich = !!(A && L && L.fine > 1); size(view, Math.round(cw * ss), Math.round(ch * ss), rich); G.floors = false;
      const t = (now / 1000) % 7200; const F = G.fx;
      const D = draw(sc, view, t); if (L) { const a = Math.min(1, AIRW / cw); airV = L.buffers(airV, Math.round(cw * a), Math.round(ch * a)); L.air(view, airV, D.C, sc, D.hand, t, material('fog').tex); }
      const wide = L ? pupil(sc.cam, dt / 1000) : 1; const quarter = [Math.ceil(cw / 4), Math.ceil(ch / 4)]; const bl = rich ? A.bloom(view, ...quarter) : null; const we = rich && G.floors ? A.wet(view, D.C, airV.w, airV.h) : null;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cw, ch); gl.disable(gl.DEPTH_TEST);
      gl.useProgram(post.p); if (L) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, airV.a.tex); gl.uniform1i(post.u.ar, 2); gl.uniform2f(post.u.ars, airV.w, airV.h); gl.uniform3fv(post.u.airC, L.airC); for (const [n, t2, name] of [[3, bl, 'bl'], [4, we, 'we']]) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t2 || airV.a.tex); gl.uniform1i(post.u[name], n); } gl.uniform3f(post.u.more, bl ? G.fx.bloom : 0, we ? G.fx.wet : 0, wide); G.wide = wide; } if (view.z) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, view.z); } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, view.tex);
      gl.enableVertexAttribArray(0); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const { u } = post; gl.uniform1i(u.s, 0); gl.uniform1i(u.z, 1); gl.uniform1f(u.hasz, view.z ? 1 : 0); gl.uniform1f(u.ink, F.ink); gl.uniform1f(u.curve, sc.env.curve ?? 0.5); gl.uniform1f(u.bulge, F.bulge || 0); gl.uniform2f(u.r, cw, ch); gl.uniform1f(u.t, t % 97); gl.uniform1f(u.sick, F.sick); gl.uniform1f(u.wobble, F.wobble); gl.uniform1f(u.dim, F.dim); gl.uniform1f(u.lift, F.lift * (sc.env.lift ?? 1));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    shot(sc, w, h, { flash = 2.4 } = {}) {
      const k = 2; size(film, w * k, h * k);
      const D = draw(sc, film, 1, { flash }); if (L) { airF = L.buffers(airF, w, h); L.air(film, airF, D.C, sc, D.hand, 1, material('fog').tex); size(film2, w * k, h * k); L.both(film, airF, film2); }
      const px = new Uint8Array(w * k * h * k * 4); gl.readPixels(0, 0, w * k, h * k, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const out = new Float32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const o = (((h - 1 - y) * k + j) * w * k + x * k + i) * 4; s += Math.max(px[o], px[o + 1], px[o + 2]); } const v = 1 - Math.exp(-3 * Math.max(0, s / (k * k * 255) - 0.006)); out[y * w + x] = v * 0.4 + v * v * (3 - 2 * v) * 0.6; }
      return out;
    },
    get lost() { return dead || gl.isContextLost(); },
    dispose() { if (dead) return; dead = true; gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
  // The fog, where there's nothing else: a dome that goes along with her.
  const dome = new Mesh(); { const R = 70; const P = (a, y) => [Math.sin(a) * R, y, Math.cos(a) * R]; for (let i = 0; i < 16; i++) { const [a, b] = [i / 16 * 6.2832, (i + 1) / 16 * 6.2832]; for (const [y0, y1] of [[-30, 60]]) dome.quad('sky', P(b, y0), P(a, y0), P(a, y1), P(b, y1)); dome.tri('sky', P(b, 60), P(a, 60), [0, 60, 0], [0, 0], [0, 0], [0, 0]); } }
  sky = G.mesh(dome);
  return G;
}

// Can this browser do it at all? Asked once.
let can = null;
export function supported3d(textures) {
  if (can != null) return can;
  try {
    const c = document.createElement('canvas'); c.width = 8; c.height = 8;
    const g = create3d(c, textures, { fine: 0 }); can = !!g; g?.dispose();
  } catch { can = false; }
  return can;
}
