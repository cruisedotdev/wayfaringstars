// The stairwell for the staircase (Agnes Khan's horror; docs/khan/HORROR17.md): one floor of it, that's put on top of itself as often as it takes.
//
//   well(G) → { floor, far, rail, farRail, glows, front, exit, number(n), L, clear }    items to copy (gl.js). A floor's landing is at y = 0, and it goes down from there to the landing of the next one, at -H
//   where(x, z, lap) → how high the floor is · along(x, z, lap) → how many steps down that is, PER to a floor · spot(p, lane) → { x, y, z, yaw } the other way around, on a tread
//
// She comes out of the left flight onto a landing (z from 0 to -D1, and the door's in the wall at z = 0), and she goes on down the right one. The gap's in the middle.
import { at as put, cord } from '../models.js';
import { make, wall, grid, frame, lining, SKIN } from '../stands.js';
import { caged, bracket, foot } from '../gear.js';
import { DW, DH } from '../halls.js';
import { clamp } from '../view.js';
import { paint, digits } from './stairs_kit.js';

export const H = 3; export const X = 2.15; export const GAP = 0.78; export const D1 = 1.5; export const RUN = 2.52; const D2 = 1.5; export const FAR = D1 + RUN; export const ZL = FAR + D2; const T = 0.24; const N = 9; const RISE = H / 2 / N; const E = RUN / N; const K = 0.05;
export const PER = 26; const LANE = (GAP + X) / 2;

// ── where she is ──
const ramp = (z) => clamp((-z - D1) / RUN, 0, 1);
export const part = (x, z) => (z > -D1 ? 'landing' : z < -FAR ? 'half' : x > 0 ? 'down' : 'on');
export const where = (x, z, lap) => { const w = part(x, z); return -lap * H - (w === 'landing' ? 0 : w === 'half' ? H / 2 : w === 'down' ? ramp(z) * H / 2 : H - ramp(z) * H / 2); };
export const along = (x, z, lap) => { const w = part(x, z); const s = clamp(x / LANE, -1, 1); return lap * PER + (w === 'landing' ? 2 * s : w === 'down' ? 2 + N * ramp(z) : w === 'half' ? 13 - 2 * s : 24 - N * ramp(z)); };
export function spot(p, lane = LANE) {
  const k = Math.floor((p + 2) / PER); const q = p - k * PER; const y = -k * H; const turn = (a) => [Math.sin(a), Math.cos(a)];
  if (q < 2) { const [s, c] = turn(q / 2 * Math.PI / 2); return { x: lane * s, y, z: -D1 + 0.8 * c, yaw: Math.PI / 2 + q / 2 * -Math.PI / 2 }; }
  if (q < 11) { const i = Math.floor(q - 2); return { x: lane, y: y - i * RISE, z: -D1 - (i + 0.5) * E, yaw: 0 }; }
  if (q < 15) { const u = (q - 13) / 2; const [s, c] = turn(u * Math.PI / 2); return { x: -lane * s, y: y - H / 2, z: -FAR - 0.8 * c, yaw: -Math.PI / 2 - u * Math.PI / 2 }; }
  const i = Math.floor(q - 15); return { x: -lane, y: y - H / 2 - i * RISE, z: -FAR + (i + 0.5) * E, yaw: Math.PI };
}

// ── the light ──
// Four lamps to a floor: over the door, on the wall of the half landing, and two in the gap, on the edges of the landings. They shine through the gap, and not through the stairs.
const lampsAt = (k) => [{ x: 0, y: k * H + 2.36, z: -0.2, i: 1.45, k: 0.62 }, { x: 0, y: k * H - H / 2 + 2.22, z: -ZL + 0.2, i: 1.3, k: 0.62 }, { x: 0, y: k * H - 0.1, z: -D1 - 0.2, i: 0.75, k: 0.7 }, { x: 0, y: k * H - H / 2 - 0.1, z: -FAR + 0.2, i: 0.75, k: 0.7 }];
export const LAMPS = Object.assign([-1, 0, 1].flatMap(lampsAt), { amb: 0.02 });
function clear(l, x, y, z) {
  const [ax, ay, az] = [l.x, l.y, l.z]; const [dx, dy, dz] = [x - ax, y - ay, z - az]; const hit = (t, x0, x1, z0, z1) => { if (t <= 0.001 || t >= 0.999) return false; const [px, pz] = [ax + dx * t, az + dz * t]; return px > x0 && px < x1 && pz > z0 && pz < z1; };
  for (let k = -2; k <= 2; k++) {
    if (dy) { const b = k * H - 0.12; if (hit((b - ay) / dy, -9, 9, -D1, 9)) return 0; if (hit((b - H / 2 - ay) / dy, -9, 9, -99, -FAR)) return 0; }
    // The two flights: y + s z = c, a bit under the edges of the steps.
    const s = -H / 2 / RUN; { const c = k * H - 0.2 + s * -D1; const f0 = ay + s * az - c; const f1 = f0 + dy + s * dz; if (f0 * f1 < 0 && hit(f0 / (f0 - f1), GAP, 9, -FAR, -D1)) return 0; } { const c = k * H - H / 2 - 0.2 + s * FAR; const f0 = ay - s * az - c; const f1 = f0 + dy - s * dz; if (f0 * f1 < 0 && hit(f0 / (f0 - f1), -9, -GAP, -FAR, -D1)) return 0; }
  }
  // What's behind the door only gets what comes through it.
  if (z > 0.02 && dz > 0) { const t = -az / dz; const [px, py] = [ax + dx * t, ay + dy * t]; if (Math.abs(px) > DW / 2 || py < 0 || py > DH) return 0; }
  return 1;
}

// ── one floor of it ──
const plain = { step: 0.45 };
function floor(lod) {
  const m = make(); const g = (o = {}) => ({ ...plain, ...(lod ? { step: 1.5 } : {}), ...o }); const Hc = H - T; const A = (z) => -ramp(z) * H / 2; const B = (z) => -H + ramp(z) * H / 2; const F = -H / 2; const flat = (mat, x0, x1, z0, z1, y, up, o = {}) => grid(m, mat, (u, v) => [u, y, -v], [x0, x1], [-z0, -z1], [0, up, 0], g(o));
  // The walls, all the way around.
  if (!lod) {
    const side = (x, f, u0, u1) => wall(m, (u, h) => [x, f(-u) + h, -u], [u0, u1], Hc, [-Math.sign(x), 0, 0], { g: f }); side(X, () => 0, 0, D1); side(-X, () => 0, 0, D1); side(X, A, D1, FAR); side(-X, B, D1, FAR); side(X, () => F, FAR, ZL); side(-X, () => F, FAR, ZL);
    wall(m, (u, h) => [u, F + h, -ZL], [-X, X], Hc, [0, 0, 1], {}); wall(m, (u, h) => [u, h, 0], [-X, X], Hc, [0, 0, -1], { holes: [[-DW / 2, DW / 2, 0, DH]] });
  } else for (const x of [-X, X]) grid(m, 'concrete', (u, v) => [x, v, -u], [0, ZL], [-H / 2, H / 2], [-Math.sign(x), 0, 0], g({ sh: 0.8 }));
  if (lod) { grid(m, 'concrete', (u, v) => [u, F + v, -ZL], [-X, X], [0, Hc], [0, 0, 1], g({ sh: 0.8 })); grid(m, 'concrete', (u, v) => [u, v, 0], [-X, X], [0, Hc], [0, 0, -1], g({ sh: 0.8 })); }
  // The two landings, and what's over them.
  const dim = (u, v) => 1 - 0.3 * Math.exp(-(X - Math.abs(u)) / 0.12); flat('screed', -X, X, 0, -D1, 0, 1, { sh: dim }); flat('screed', -X, X, -FAR, -ZL, F, 1, { sh: dim }); flat('concrete', -X, X, 0, -D1, Hc, -1, { sh: 0.8 }); flat('concrete', -X, X, -FAR, -ZL, F + Hc, -1, { sh: 0.8 });
  const s = H / 2 / RUN; const q = Math.hypot(1, s); for (const [x0, x1, f, e] of [[GAP, X, A, 1], [-X, -GAP, B, -1]]) grid(m, 'concrete', (u, v) => [u, f(-v) + Hc, -v], [x0, x1], [D1, FAR], [0, -1 / q, e * s / q], g({ sh: 0.8 }));
  // The edge along the gap: a strip of concrete that's a bit higher than the steps.
  const kerb = (P, u0, u1, n) => { grid(m, 'concrete', (u, h) => P(u, h, 0), [u0, u1], [-T, K], n, g({ sh: 1.05 })); if (!lod) { grid(m, 'concrete', (u, h) => P(u, h, K), [u0, u1], [-0.2, K], n.map((v) => -v), g({ sh: 0.8 })); grid(m, 'concrete', (u, c) => P(u, K, c), [u0, u1], [0, K], [0, 1, 0], g({ sh: 1.15 })); } };
  kerb((u, h, c) => [GAP + c, A(-u) + h, -u], D1, FAR, [-1, 0, 0]); kerb((u, h, c) => [-GAP - c, B(-u) + h, -u], D1, FAR, [1, 0, 0]); kerb((u, h, c) => [u, h, -D1 + c], -GAP, GAP, [0, 0, -1]); kerb((u, h, c) => [u, F + h, -FAR - c], -GAP, GAP, [0, 0, 1]);
  // The steps, with a steel edge and a strip of rubber in it.
  if (lod) for (const [x0, x1, f, e] of [[GAP, X, A, 1], [-X, -GAP, B, -1]]) grid(m, 'screed', (u, v) => [u, f(-v), -v], [x0, x1], [D1, FAR], [0, 1 / q, -e * s / q], g());
  else for (const [x0, x1, y0, z0, e] of [[GAP + K, X, 0, -D1, -1], [-X, -GAP - K, F, -FAR, 1]]) for (let i = 0; i < N; i++) {
    const [a, b, y] = [z0 + e * i * E, z0 + e * (i + 1) * E, y0 - i * RISE]; grid(m, 'screed', (u, v) => [u, y, a + (b - a) * v], [x0, x1], [0, 1], [0, 1, 0], { step: 0.7, sh: (u, v) => 0.82 + 0.26 * v }); grid(m, 'concrete', (u, v) => [u, y - RISE + v, b], [x0, x1], [0, RISE], [0, 0, e], { step: 0.7, sh: (u, v) => 0.5 + 0.9 * v });
    const c = (x0 + x1) / 2; m.box('iron', c, y - 0.007, b - e * 0.02, x1 - x0, 0.02, 0.045, { sh: 3, faces: e > 0 ? 'st' : 'nt' }); m.box('dark', c, y + 0.0045, b - e * 0.022, x1 - x0 - 0.03, 0.002, 0.02, { sh: 5, faces: 't' });
  }
  // The lamps. Far down they're only something light, and that's its own item (glows()).
  const lamp = (x, y, z, ry) => (lod ? null : caged(m, put(x, y, z, ry), true)); lamp(0, 2.36, 0, Math.PI); lamp(0, F + 2.22, -ZL, 0); lamp(0, -0.1, -D1, Math.PI); lamp(0, F - 0.1, -FAR, 0);
  if (!lod) {
    // Where the number goes, the frame of the door, and a pipe in the corner that goes all the way down.
    m.quad('white', [1.68, 1.2, -0.004], [0.74, 1.2, -0.004], [0.74, 2.08, -0.004], [1.68, 2.08, -0.004], { sh: 0.62 }); frame(m, 0, 0, 0, Math.PI); m.tube('iron', -X + 0.16, F, -ZL + 0.16, 0.055, H, { sh: 2, cap: false, seg: 10 }); m.tube('iron', -X + 0.3, F, -ZL + 0.1, 0.024, H, { sh: 2.2, cap: false, seg: 7 }); for (const y of [-H + 0.4, -0.5]) { m.tube('iron', -X + 0.16, y, -ZL + 0.16, 0.067, 0.06, { sh: 2.4, seg: 10 }); m.box('iron', -X + 0.08, y, -ZL + 0.16, 0.16, 0.03, 0.03, { sh: 2 }); }
    // Something to hold on to along the wall.
    for (const [x, f, e] of [[X, A, -1], [-X, B, 1]]) { const pts = [[x + e * 0.005, f(-D1) + 0.9, -D1 + 0.24], [x + e * 0.075, f(-D1) + 0.9, -D1 + 0.2]]; for (let i = 0; i <= 6; i++) { const z = -D1 - RUN * i / 6; pts.push([x + e * 0.075, f(z) + 0.9, z]); } pts.push([x + e * 0.075, f(-FAR) + 0.9, -FAR - 0.2], [x + e * 0.005, f(-FAR) + 0.9, -FAR - 0.24]); cord(m, 'iron', pts, 0.02, { sh: 2.6, n: 7 }); for (const k of [0.12, 0.5, 0.88]) { const z = -D1 - RUN * k; bracket(m, put(x, f(z) + 0.9, z, e * Math.PI / 2), 0.075); } }
  }
  return m;
}
function glows() { const m = make(); for (const [y, z, e] of [[2.36, 0, -1], [-H / 2 + 2.22, -ZL, 1], [-0.1, -D1, -1], [-H / 2 - 0.1, -FAR, 1]]) m.box('glow', 0, y, z + e * 0.09, 0.46, 0.13, 0.18, { faces: 'nsewtb' }); return m; }
// The rail around the gap: a steel handrail, a flat bar under it, and bars that stand 12 centimeters apart. It goes from this landing to the next one, all in one piece.
function rail(lod) {
  const m = make(); const y = 0.96; const line = []; const c = 0.035; const [a, b] = [GAP + c, D1 - c]; const f = FAR + c;
  const legs = [[[-a, 0, -b], [a, 0, -b]], [[a, 0, -b], [a, -H / 2, -f]], [[a, -H / 2, -f], [-a, -H / 2, -f]], [[-a, -H / 2, -f], [-a, -H, -b]]];
  legs.forEach(([p, q], j) => { const d = q.map((v, i) => v - p[i]); const l = Math.hypot(d[0], d[2]); const n = Math.round(l / 0.125); for (let i = 0; i <= n; i++) { const t = i / n; if (i === n && j < 3) continue; const big = i === 0; const [x, h, z] = p.map((v, k) => v + d[k] * t); if (lod) { const w = big ? 0.02 : 0.009; const [wx, wz] = [d[0] / l * w, d[2] / l * w]; m.quad('iron', [x - wx, h, z - wz], [x + wx, h, z + wz], [x + wx, h + y, z + wz], [x - wx, h + y, z - wz], { sh: 2.6 }); } else if (big) { m.tube('iron', x, h + y / 2, z, 0.021, y, { sh: 2.4, seg: 7, cap: false }); foot(m, put(x, h + K * (j % 2 ? 0 : 0) + 0.002, z)); } else m.box('iron', x, h + 0.06 + (y - 0.09) / 2, z, d[0] ? 0.009 : 0.022, y - 0.09, d[0] ? 0.022 : 0.009, { sh: 2.6, faces: 'nsew' }); }
    // It goes around the corners in a bend.
    const r = 0.09; const at = (t) => p.map((v, k) => v + d[k] * t); const k0 = r / l; for (const t of [j ? k0 : 0, 0.33, 0.67, 1 - k0]) { const w = at(t); line.push([w[0], w[1] + y, w[2]]); } const nx = legs[(j + 1) % 4]; if (j < 3) { const e = nx[1].map((v, k) => v - nx[0][k]); const l2 = Math.hypot(e[0], e[2]); const s = at(1); line.push([s[0] - d[0] / l * r * 0.3 + e[0] / l2 * r * 0.3, s[1] + y, s[2] - d[2] / l * r * 0.3 + e[2] / l2 * r * 0.3]); } else line.push([q[0], q[1] + y, q[2]]);
    if (!lod) { const u = [p, q].map((v) => [v[0], v[1] + 0.07 + (j % 2 ? 0.02 : 0), v[2]]); cord(m, 'iron', u, 0.011, { sh: 2.3, n: 4 }); } });
  cord(m, lod ? 'iron' : 'varnish', line, lod ? 0.024 : 0.026, { sh: lod ? 2.4 : 1.6, n: lod ? 3 : 8 }); return m;
}
// What's behind a door. On most of the floors it's a meter of nothing, and then it's bricks. exit: it's a corridor with the light on.
function behind(exit) {
  const m = make(); const w = DW / 2 + 0.02; const d = exit ? 3.2 : 1.02; const L = exit ? Object.assign([{ x: 0, y: 2.0, z: 1.5, i: 1.5, k: 0.2, long: 1.2 }], { amb: 0.12 }) : LAMPS; const mat = exit ? 'plaster' : 'brick'; const o = { step: 0.4, sh: exit ? 1 : 1.5 };
  for (const s of [-1, 1]) grid(m, mat, (u, h) => [s * w, h, u], [0, d], [0, DH + 0.1], [-s, 0, 0], o); grid(m, mat, (u, h) => [u, h, d], [-w, w], [0, DH + 0.1], [0, 0, -1], o); grid(m, exit ? 'lino' : 'screed', (u, v) => [u, 0, v], [-w, w], [0, d], [0, 1, 0], { step: 0.4 }); grid(m, 'concrete', (u, v) => [u, DH + 0.1, v], [-w, w], [0, d], [0, -1, 0], { step: 0.4 });
  if (exit) { m.box('glow', 0, DH + 0.07, 1.5, 0.12, 0.05, 1.1, { faces: 'nsewb' }); m.box('wood', 0, 0.95, d - 0.02, 2 * w, 0.09, 0.03, { sh: 1.5 }); }
  return paint(m, L, exit ? null : clear);
}

export function well(G) {
  const it = (m) => G.mesh(m, { cast: false }); const numbers = new Map();
  return { floor: it(paint(floor(false), LAMPS, clear)), far: it(paint(floor(true), LAMPS, clear)), rail: it(paint(rail(false), LAMPS, clear)), farRail: it(paint(rail(true), LAMPS, clear)), glows: it(glows()), front: it(behind(false)), exit: it(behind(true)), L: LAMPS, clear,
    number(n) { if (!numbers.has(n)) { const m = make(); digits(m, put(1.21, 1.64, -0.012, Math.PI), n, { h: 0.66 }); numbers.set(n, it(paint(m, LAMPS, clear))); } return numbers.get(n); } };
}
export { lining, SKIN };
