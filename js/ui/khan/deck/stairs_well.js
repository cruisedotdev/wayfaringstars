// What the three staircases are built out of (Agnes Khan's horror, the staircase; docs/khan/HORROR18.md). How they go is in stairs_plan.js, and what's standing and hanging in them is in stairs_dress.js.
//
//   well(G, R, dress) → { parts, lamps, build(ms, put) → done?, light(i, x, y, z, k), clear, around(i) }
//     parts[i] = { l: landing i, f: flight i, r: the rail that goes around the gap there and down with the flight }    items (gl.js) of their own, because a lamp can go out over one of them
//     lamps: { i: whose landing it hangs over, x, y, z, i0, k }
//
// It's all lit while it's being built, from every lamp that's near enough, and each corner knows how light it'd be if nothing was in the way (m.lux, the same as in town.js). So wherever
// she is, the five lamps next to her throw real shadows (light.js), and the ones that are further down still have theirs painted on.
import { at as put, cord } from '../models.js';
import { make, grid, frame, look6, another } from '../stands.js';
import { caged, foot } from '../gear.js';
import { bulbAt, hoodAt, roundLight, handrail, nosing } from '../fittings.js';
import { turned, tubeOf } from '../shape.js';
import { textures } from '../places.js';
import { DW, DH } from '../halls.js';
import { level } from '../light.js';
import { LUX } from '../gl.js';
import { clamp } from '../view.js';
import { ACTS, D1, RUN, FAR, ZL, T, LOW, LAMP, UP, HALL, END, right, actOf } from './stairs_plan.js';

const KERB = 0.2; const LIP = 0.1; const W = 0.07; // how high the edge along the gap is on a flight and on a landing, and how wide it is
const AMB = 0.045; const BACK = 0.13; // how light it is without a lamp, and how much of a lamp's light comes back off the walls
// What's on the walls, from the floor up: [material, from, to, how light the paint is].
const SKINS = [[['block', 0, 1.1, 0.4], ['white', 1.1, 1.15, 0.8], ['plaster', 1.15, 99, 1.2]], [['wood', 0, 0.86, 0.8], ['wood', 0.86, 0.94, 1.9], ['stpaper', 0.94, 99, 1.1]], [['concrete', 0, 0.98, 0.42], ['white', 0.98, 1.03, 0.7], ['concrete', 1.03, 99, 1.12]]];
const TREAD = ['stterrazzo', 'wood', 'screed']; const UNDER = ['plaster', 'plaster', 'concrete'];

// ───────────────────────── the light ─────────────────────────
const lit = (name) => { const t = textures(`${name}~`); if (!t.lit) Object.assign(t, textures(name), { mode: 1, gain: 1, bump: 0, lit: true }); return `${name}~`; };
const A2 = new Float32Array(8192); const B2 = new Float32Array(8192); // for look6: with what's in the way, and without it
export function paint(m, L, clear) {
  const two = new Map(); for (const [l, a, b] of m.two || []) { if (!two.has(l)) two.set(l, []); two.get(l).push([a, b]); } const id = another(); m.lux = new Map(); const q = 65535 / LUX; const w = (v) => Math.max(1, Math.min(65535, Math.round(v * q)));
  for (const [mat, l] of [...m.parts]) {
    if (textures(mat).mode) continue; const t = two.get(l) || []; let k = 0; const lux = new Uint16Array(l.length / 9 * 2); let at = 0;
    for (let i = 0; i < l.length; i += 9, at += 2) {
      while (k < t.length && i >= t[k][1]) k += 1; const both = k < t.length && i >= t[k][0]; let n = look6(l, i, both ? id + 1 : id);
      if (n >= 0) {
        let [a, b, c] = [l[i + 3], l[i + 4], l[i + 5]]; const e = 1 / (Math.sqrt(a * a + b * b + c * c) || 1); a *= e; b *= e; c *= e; const o = both ? 0 : 0.02; const [x, y, z] = [l[i] + a * o, l[i + 1] + b * o, l[i + 2] + c * o]; let s = AMB * (0.7 + 0.3 * b); let u = s;
        for (const p of L) {
          const dx = p.x - x; const dy = p.y - y; const dz = p.z - z; const r2 = dx * dx + dy * dy + dz * dz; if (r2 > p.far2) continue; const f = p.i0 * (1 / (1 + p.k * r2)) ** 1.35; if (f < 0.003) continue; let d = (a * dx + b * dy + c * dz) / Math.sqrt(r2 + 1e-6); if (both) d = Math.abs(d);
          const v = clear(p, x, y, z) ? 1 : 0; const g = f * Math.max(0, d); s += (g + f * BACK) * v; u += (p.sun ? g * v : g) + f * BACK * v;
        }
        A2[n] = s; B2[n] = u;
      } else n = ~n;
      l[i + 8] *= A2[n]; lux[at] = w(A2[n]); lux[at + 1] = w(B2[n]);
    }
    m.parts.delete(mat); const name = lit(mat); m.parts.set(name, l); m.lux.set(name, lux);
  }
  return m;
}

export function well(G, R, dress) {
  const { y, n } = R; const fine = level() > 0; const s1 = fine ? 0.34 : 0.8; const s2 = fine ? 0.26 : 0.75; const o1 = { step: s1 }; const lamps = []; const parts = {}; const at = (i, t) => y[i] + (y[i + 1] - y[i]) * t; const TOP = [y[LOW] + 2.9, 0, y[HALL] + 3];
  const zt = (i, z) => clamp(i % 2 === 0 ? (-z - D1) / RUN : (z + FAR) / RUN, 0, 1); const dims = (i) => ACTS[R.act[i]];
  // How high the ceiling is over landing i, and over flight i, t of the way down.
  const ceil = (i) => (i < LOW + 2 ? TOP[0] : i === HALL ? y[i] + 2.45 : i === HALL + 1 ? TOP[2] : y[i - 2] - T); const over = (i, t) => (i < LOW + 2 ? TOP[0] : i === UP ? at(i, t) + 2.2 : i === HALL || i === HALL + 1 ? TOP[2] : at(i - 2, t) - T);
  const isA = (i) => i % 2 === 0; const wallZ = (i) => (isA(i) ? 0 : -ZL); const edgeZ = (i) => (isA(i) ? -D1 : -FAR); const face = (i) => (isA(i) ? -1 : 1);

  // ── the lamps ──
  const hang = (i, x, yy, z, i0, k, more) => { const l = { i, x, y: yy, z, i0, k, far2: (i0 / 0.01 - 1) / k, ...more }; l.far2 = Math.min(l.far2, 130); lamps.push(l); return l; };
  for (let i = LOW; i <= END; i++) {
    const a = actOf(R, i); const [z, f] = [wallZ(i), face(i)]; const win = R.panes[i];
    if (i === HALL) hang(i, -0.2, y[i] + 1.95, -FAR - 0.75, 1.2, 0.5, { kind: 'shade' }); else if (a === 1) hang(i, 0, Math.min(ceil(i) - 0.5, y[i] + 2.3), z + f * 0.7, 1.3, 0.48, { kind: 'bulb' });
    else if (i === END) hang(i, 0, y[i] + 2.42, -0.2, 2, 0.22, { kind: 'cage' }); else if (win) hang(i, right(i) * 0.4, ceil(i) - 0.16, z + f * 0.72, 1.15, 0.42, { kind: 'round' }); else hang(i, 0, y[i] + 2.42, z + f * 0.17, 1.3, a === 2 ? 0.34 : 0.4, { kind: 'cage' });
    if (win === 'sun') hang(i, 1.5, y[i] + 4.4, -ZL - 3.1, 5.2, 0.012, { sun: true, far2: 90 });
  }
  hang(LAMP, 0.15, y[LAMP] + 0.86, -2.46, 1.1, 0.6, { kind: 'desk' }); // the one that somebody left on at the bottom
  hang(END, 0, y[END] + 1.5, -0.35, 1.1, 0.34, { kind: 'pane' }); // what comes through the glass in the kitchen's door

  // ── what's in the way of them ──
  // Each lamp gets a list of what's around it: floors, flights, the wall in the middle of the narrow one, and walls with a hole in them.
  const hole = (i) => R.panes[i] && { x0: -0.62, x1: 0.62, y0: y[i] + 0.95, y1: y[i] + 2.15 };
  const block = (l) => {
    const out = []; const a = l.i <= LAMP ? 0 : l.i < HALL ? 1 : 2; const same = (j) => (a === 2) === (j >= HALL);
    for (let j = l.i - 4; j <= l.i + 4; j++) { if (j < LOW || j > END || !same(j)) continue; const A = isA(j); const all = j === LAMP ? ACTS[0].G : j === END ? 9 : 0; out.push([0, y[j] - 0.12, -9, 9, A ? -D1 : -99, A ? 9 : -FAR]); if (all) out.push([0, y[j] - 0.12, -all, all, -FAR, -D1]); if (j < END && R.act[j] != null && same(j) && !(j === UP && l.i < UP - 1)) { const { X, G: g } = dims(j); const [z0, z1] = A ? [-D1, -FAR] : [-FAR, -D1]; const s = (y[j + 1] - y[j]) / (z1 - z0); out.push([1, y[j] - 0.13 - s * z0, s, right(j) > 0 ? g : -X, right(j) > 0 ? X : -g, -FAR, -D1]); } }
    if (a === 1 || l.i === LAMP) out.push([2, ACTS[1].G, a === 1 ? 99 : y[LAMP] - 0.1], [2, -ACTS[1].G, a === 1 ? 99 : y[LAMP] - 0.1]);
    if (l.i >= LAMP - 1 && l.i <= LAMP + 2) out.push([3, -D1, [1.0, 1.94, y[LAMP], y[LAMP] + DH], [ACTS[0].G, 9, y[LAMP] - 0.1, y[LAMP] + 2.8]]); if (l.i >= UP - 1 && l.i <= HALL + 2) out.push([3, -FAR, [0, 0, 0, 0], [-9, 9, y[HALL] - 0.1, TOP[2]]]);
    if (l.sun) { const h = hole(l.i); const [mx, my] = [(h.x0 + h.x1) / 2, h.y0 + 0.74]; out.length = 0; out.push([4, -ZL - 0.04, h, mx, my]); for (const j of [l.i, l.i - 2]) if (j >= HALL) out.push([0, y[j] - 0.12, -9, 9, -ZL, -FAR]); }
    return out;
  };
  for (const l of lamps) l.block = block(l);
  const clear = (l, x, yy, z) => {
    const { x: ax, y: ay, z: az } = l; const dx = x - ax; const dy = yy - ay; const dz = z - az;
    for (const b of l.block) {
      const k = b[0]; let t; if (k === 0) { if (!dy) continue; t = (b[1] - ay) / dy; } else if (k === 1) { const f0 = ay - b[2] * az - b[1]; const f1 = f0 + dy - b[2] * dz; if (f0 * f1 >= 0) continue; t = f0 / (f0 - f1); } else if (k === 2) { if (!dx) continue; t = (b[1] - ax) / dx; } else { if (!dz) continue; t = (b[1] - az) / dz; }
      if (t <= 0.002 || t >= 0.998) continue; const px = ax + dx * t; const py = ay + dy * t; const pz = az + dz * t;
      if (k === 0) { if (px > b[2] && px < b[3] && pz > b[4] && pz < b[5]) return false; } else if (k === 1) { if (px > b[3] && px < b[4] && pz > b[5] && pz < b[6]) return false; } else if (k === 2) { if (pz > -FAR && pz < -D1 && py < b[2]) return false; } else if (k === 3) { const [h, w] = [b[2], b[3]]; if (px > w[0] && px < w[1] && py > w[2] && py < w[3] && !(px > h[0] && px < h[1] && py > h[2] && py < h[3])) return false; } else { const h = b[2]; if (px < h.x0 + 0.05 || px > h.x1 - 0.05 || py < h.y0 + 0.05 || py > h.y1 - 0.05 || Math.abs(px - b[3]) < 0.035 || Math.abs(py - b[4]) < 0.03) return false; }
    }
    return true;
  };
  const around = (i) => lamps.filter((l) => Math.abs(l.i - i) <= 3 && (l.i >= HALL) === (i >= HALL) && !(i < UP && l.i > UP)); const done = (m, i, cast = true) => G.mesh(paint(m, around(i), clear), { cast });

  // ── walls ──
  // A wall between two lines that needn't be level: lo(u) and hi(u), u along it. P(u, h): where that is, h over its foot.
  const side = (m, act, P, u, lo, hi, nrm, { holes = [], step = s1, k = 1 } = {}) => { const H = Math.max(hi(u[0]) - lo(u[0]), hi(u[1]) - lo(u[1])); for (const [mat, a, b, sh] of SKINS[act]) { const top = Math.min(b, H); if (top <= a) continue; grid(m, mat, (q, h) => P(q, lo(q) + Math.min(h, Math.max(0, hi(q) - lo(q)))), u, [a, top], nrm, { holes, step, vs: [0.1, 0.3, H - 0.25], sh: (q, h) => k * sh * (1 - 0.34 * Math.exp(-h / 0.12) - 0.22 * Math.exp(-Math.max(0, hi(q) - lo(q) - h) / 0.16)) }); } };
  const flat = (m, mat, x0, x1, z0, z1, yy, up, o = {}) => grid(m, mat, (u, v) => [u, yy, -v], [x0, x1], [-Math.max(z0, z1), -Math.min(z0, z1)], [0, up, 0], { step: s2, ...o });

  // ── a landing ──
  function landing(i) {
    const m = make(); const act = actOf(R, i); const { X, G: g, shut } = ACTS[act]; const [zw, ze, f, c, Y] = [wallZ(i), edgeZ(i), face(i), ceil(i), y[i]]; const floor = i === HALL ? 'floor' : i === END ? 'tile' : TREAD[act]; const win = hole(i); const ry = f < 0 ? Math.PI : 0;
    if (i === HALL) return { m: hallway(m), i };
    // The floor has a dark edge along the walls, and it's worn in the middle, where everybody walks.
    const worn = (u, v) => { const e = Math.min(X - Math.abs(u), Math.abs(-v - zw)); return (e < 0.13 ? 0.5 : 1) * (0.86 + 0.2 * Math.exp(-(((-v - (zw + f * 0.8)) / 0.4) ** 2))); };
    flat(m, floor, -X, X, zw, ze, Y, 1, { sh: act === 0 ? worn : 1, us: act === 0 ? [-X + 0.129, -X + 0.131, X - 0.131, X - 0.129] : [], vs: act === 0 ? [Math.min(-zw + 0.129, -zw - 0.129 * f), -zw - 0.131 * f].filter((v) => v > 0) : [], step: R.panes[i] === 'sun' && fine ? 0.09 : s2 }); flat(m, UNDER[act], -X, X, zw, ze, Y - T, -1, { sh: 0.85 });
    if (i < LOW + 2 || i === HALL + 1) flat(m, UNDER[act], -X, X, i === HALL + 1 ? 0 : zw, i === HALL + 1 ? -FAR : ze, c, -1, { sh: 0.8 }); if (i === LOW) flat(m, UNDER[act], -X, X, -D1, -FAR, c, -1, { sh: 0.8 });
    const doorway = isA(i) && act !== 1; side(m, act, (u, h) => [u, h, zw], [-X, X], () => Y, () => c, [0, 0, f], { holes: doorway ? [[-DW / 2, DW / 2, 0, DH]] : win ? [[win.x0, win.x1, win.y0 - Y, win.y1 - Y]] : [], step: R.panes[i] === 'sun' && fine ? 0.2 : s1 });
    for (const s of [-1, 1]) side(m, act, (u, h) => [s * X, h, -u], [-Math.max(zw, ze), -Math.min(zw, ze)], () => Y, () => c, [-s, 0, 0], { step: R.panes[i] === 'sun' && fine ? 0.16 : s1 });
    if (shut) side(m, act, (u, h) => [u, h, ze], [-g - 0.1, g + 0.1], () => Y, () => c, [0, 0, -f], {}); // the end of the wall that's in the middle
    else if (i !== LAMP && i !== END) { const z = ze - f * W; grid(m, UNDER[act], (u, h) => [u, Y + h, ze], [-g, g], [-T, LIP], [0, 0, f], { step: s1, sh: 1.05 }); grid(m, UNDER[act], (u, h) => [u, Y + h, z], [-g - W, g + W], [0, LIP], [0, 0, -f], { step: s1, sh: 0.9 }); flat(m, UNDER[act], -g - W, g + W, z, ze, Y + LIP, 1, { sh: 1.25 }); }
    if (doorway) frame(m, 0, Y, zw, ry);
    if (i === LAMP) pocket(m); if (i === END) bottom(m);
    for (const l of lamps) if (l.i === i) fixture(m, l, c, zw, ry); dress.landing(m, i, { P: put(0, Y, zw, ry), X, g, Y, c, zw, ze, f, ry, act, win, fine }); return { m, i };
  }
  const drops = (x, yy, z) => (a, b, c) => [x + a, yy - c, z + b]; // something that's fixed to a ceiling
  function fixture(m, l, c, zw, ry) {
    if (l.kind === 'cage') caged(m, put(l.x, l.y, zw, ry), true); else if (l.kind === 'round') roundLight(m, drops(l.x, c, l.z), 0.14); else if (l.kind === 'bulb' || l.kind === 'shade') { const d = c - l.y - 0.05; bulbAt(m, put(l.x, c, l.z), { l: Math.max(0.05, d - 0.02), r: 0.034, on: true }); if (l.kind === 'shade') { const S = put(l.x, l.y + 0.12, l.z); m.loft?.('linen', [[0, 0.09], [-0.19, 0.17]].map(([h, r]) => Array.from({ length: 15 }, (_, k) => { const a = k / 14 * Math.PI * 2; return S(Math.cos(a) * r, h, Math.sin(a) * r); })), { sh: 1.5 }); } else hoodAt(m, put(l.x, l.y + 0.08, l.z), { r: 0.13, h: 0.07 }); }
  }
  // The bottom of the first one: a floor where the gap was, and the way on has a doorway around it.
  function pocket(m) {
    const { X, G: g } = ACTS[0]; const Y = y[LAMP]; const [L8, L9] = [(z) => at(LAMP - 2, zt(LAMP - 2, z)) - T, (z) => at(LAMP - 1, zt(LAMP - 1, z)) - T]; flat(m, 'stterrazzo', -g, g, -D1, -FAR, Y, 1, { sh: 0.95 }); side(m, 0, (u, h) => [-g, h, -u], [D1, FAR], () => Y, (u) => Math.max(Y, L9(-u)), [1, 0, 0]); side(m, 0, (u, h) => [g, h, -u], [D1, FAR], () => Y, (u) => L8(-u), [-1, 0, 0]);
    side(m, 0, (u, h) => [u, h, -FAR + 0.1], [-g, g], () => Y, () => y[LAMP - 1] - T, [0, 0, 1]); side(m, 0, (u, h) => [u, h, -D1], [g, X], () => Y, () => ceil(LAMP), [0, 0, 1], { holes: [[1.0, 1.94, 0, DH]] }); for (const [x, s] of [[1.0, 1], [1.94, -1]]) grid(m, 'plaster', (u, h) => [x, Y + h, -D1 - u], [0, 0.12], [0, DH], [s, 0, 0], { step: s1, sh: 0.9 }); frame(m, 1.47, Y, -D1, 0, { w: 0.94 });
  }
  // And the real one.
  function bottom(m) { const { X } = ACTS[2]; const Y = y[END]; flat(m, 'tile', -X, X, -D1, -FAR, Y, 1); side(m, 2, (u, h) => [u, h, -FAR], [-X, X], () => Y, () => y[END - 1] - T, [0, 0, 1]); for (const [s, j] of [[-1, END - 1], [1, END - 2]]) side(m, 2, (u, h) => [s * X, h, -u], [D1, FAR], () => Y, (u) => Math.max(Y, at(j, zt(j, -u)) - T), [-s, 0, 0]); }
  // Somebody's hallway: it's a box, with one door that she comes in by and one that she goes out by.
  function hallway(m) {
    const i = HALL; const Y = y[i]; const c = ceil(i); const [x0, x1] = [-2.85, 2.15]; const d1 = 1.465; const d2 = -2.275; const act = 1; const hs = [[d1 - DW / 2, d1 + DW / 2, 0, DH], [d2 - DW / 2, d2 + DW / 2, 0, DH]];
    flat(m, 'floor', x0, x1, -FAR, -ZL, Y, 1); flat(m, 'plaster', x0, x1, -FAR, -ZL, c, -1, { sh: 1.1 }); side(m, act, (u, h) => [u, h, -ZL], [x0, x1], () => Y, () => c, [0, 0, 1]); side(m, act, (u, h) => [u, h, -FAR - 0.1], [x0, x1], () => Y, () => c, [0, 0, -1], { holes: hs }); for (const [x, s] of [[x0, 1], [x1, -1]]) side(m, act, (u, h) => [x, h, -u], [FAR, ZL], () => Y, () => c, [s, 0, 0]);
    for (const x of [d1, d2]) { for (const s of [-1, 1]) grid(m, 'wood', (u, h) => [x + s * DW / 2, Y + h, -FAR - u], [0, 0.1], [0, DH], [-s, 0, 0], { step: s1, sh: 1.4 }); grid(m, 'wood', (u, v) => [u, Y + DH, -FAR - v], [x - DW / 2, x + DW / 2], [0, 0.1], [0, -1, 0], { sh: 1.2 }); frame(m, x, Y, -FAR - 0.1, Math.PI, { sh: 1.1 }); }
    for (const l of lamps) if (l.i === i) fixture(m, l, c, -ZL, 0); dress.hallway(m, { Y, c, x0, x1, d1, d2, fine }); return m;
  }
  // The side of its wall that looks into the big one, with only the second door in it, and the floor of it from underneath.
  function front(m) { const Y = y[HALL]; const d = -2.275; const { X } = ACTS[2]; flat(m, 'concrete', -X, X, -FAR, -ZL, Y - T, -1, { sh: 0.85 }); side(m, 2, (u, h) => [u, h, -FAR], [-X, X], () => Y - T, () => TOP[2], [0, 0, 1], { holes: [[d - DW / 2, d + DW / 2, T, T + DH]] }); frame(m, d, Y, -FAR, 0); for (const s of [-1, 1]) grid(m, 'concrete', (u, h) => [d + s * DW / 2, Y + h, -FAR - u], [0, 0.09], [0, DH], [-s, 0, 0], { step: s1 }); }

  // ── a flight ──
  function flight(i) {
    const m = make(); const act = R.act[i]; const { X, G: g, shut } = ACTS[act]; const s = right(i); const e = isA(i) ? -1 : 1; const z0 = isA(i) ? -D1 : -FAR; const N = n[i]; const E = RUN / N; const D = y[i] - y[i + 1]; const rise = Math.abs(D) / N; const up = D < 0; const [xa, xb] = s > 0 ? [g, X] : [-X, -g]; const inner = shut || i === LAMP; const [x0, x1] = inner ? [xa, xb] : s > 0 ? [xa + W, xb] : [xa, xb - W]; const cx = (x0 + x1) / 2; const w = x1 - x0; const mat = TREAD[act]; const run = act === 1 && [LAMP + 2, LAMP + 3].includes(i);
    const lo = (u) => at(i, zt(i, -u)); const hi = (u) => over(i, zt(i, -u)); const q = Math.hypot(1, D / RUN);
    for (let k = 0; k < N; k++) {
      const [a, b] = [z0 + e * k * E, z0 + e * (k + 1) * E]; const lv = up ? y[i] + (k + 1) * rise : y[i] - k * rise; const r = up ? a : b; const P = put(cx, lv, r, (up ? -e : e) > 0 ? 0 : Math.PI);
      grid(m, mat, (u, v) => [u, lv, a + (b - a) * v], [x0, x1], [0, 1], [0, 1, 0], { step: fine ? 0.45 : 0.7, us: act === 0 ? [xb * (s > 0 ? 1 : 0) + xa * (s > 0 ? 0 : 1) - s * 0.1] : [], du: k * 0.37, sh: (u, v) => (act === 0 && X - Math.abs(u) < 0.09 ? 0.5 : act === 1 ? 1.75 : 1) * (0.8 + 0.28 * (up ? 1 - v : v)) });
      grid(m, act === 1 ? 'wood' : mat, (u, v) => [u, lv - rise + v, r], [x0, x1], [0, rise], [0, 0, up ? -e : e], { step: fine ? 0.45 : 0.7, du: k * 0.21, sh: (u, v) => (act === 1 ? 0.7 : 0.42) + 0.5 * v / rise });
      // What's on the edge of it, so that she can see where it stops: two strips of rubber in steel, a round lip on the wooden ones, and an iron angle on the big one.
      if (act === 0) { m.box('steel', cx, lv + 0.001, r - (up ? -e : e) * 0.026, w - 0.02, 0.006, 0.056, { sh: 2, faces: 'nst' }); for (const d of [0.016, 0.037]) m.box('rubber', cx, lv + 0.0045, r - (up ? -e : e) * d, w - 0.05, 0.004, 0.012, { sh: 1.5, faces: 't' }); } else if (act === 1) { m.tube('wood', cx, lv - 0.014, r + (up ? -e : e) * 0.014, 0.017, w, { axis: 'x', seg: fine ? 8 : 5, sh: 3.1, cap: false }); } else if (fine) nosing(m, P, w - 0.03); else m.box('brass', cx, lv - 0.001, r - (up ? -e : e) * 0.02, w - 0.03, 0.01, 0.044, { sh: 1.7, faces: 'nst' });
      // A carpet down the middle, and a rod at the back of each step.
      if (run) { grid(m, 'felt', (u, v) => [u, lv + 0.008, a + (b - a) * v], [cx - 0.4, cx + 0.4], [0, 1], [0, 1, 0], { step: 0.4, us: [cx - 0.345, cx - 0.33, cx + 0.33, cx + 0.345], sh: (u) => (Math.abs(Math.abs(u - cx) - 0.3375) < 0.009 ? 2.2 : 0.75) }); grid(m, 'felt', (u, v) => [u, lv - rise + v, r + e * 0.034], [cx - 0.4, cx + 0.4], [0, rise + 0.008], [0, 0, e], { step: 0.4, us: [cx - 0.345, cx - 0.33, cx + 0.33, cx + 0.345], sh: (u) => (Math.abs(Math.abs(u - cx) - 0.3375) < 0.009 ? 1.8 : 0.5) }); if (k) { m.tube('brass', cx, lv + 0.017, a + e * 0.012, 0.007, 0.9, { axis: 'x', seg: 6, sh: 2.2 }); } }
    }
    // Under it, along the wall and along the gap, or the wall in the middle.
    if (i !== UP) grid(m, UNDER[act], (u, v) => [u, lo(v) - T, -v], [xa, xb], [D1, FAR], [0, -1 / q, -(y[i + 1] - y[i]) / RUN * -e / q], { step: s1, sh: 0.85 });
    side(m, act, (u, h) => [s * X, h, -u], [D1, FAR], lo, hi, [-s, 0, 0]);
    // It's 10 cm thicker than the gap was, or it'd be in exactly the same place as the walls of the floor with the lamp on it.
    if (inner) side(m, act, (u, h) => [s * (g + 0.1), h, -u], [D1, FAR], lo, hi, [s, 0, 0]);
    else { const K = (h) => (u) => lo(u) + h; const strip = (x, a, b, nx, sh) => grid(m, UNDER[act], (u, v) => [x, lo(u) + v, -u], [D1, FAR], [a, b], [nx, 0, 0], { step: s1, sh }); strip(s * g, -T, KERB, -s, 1.05); strip(s * (g + W), 0, KERB, s, 0.8); grid(m, UNDER[act], (u, v) => [s * (g + v), K(KERB)(u), -u], [D1, FAR], [0, W], [0, 1, 0], { step: s1, sh: 1.25 }); }
    if (i === LAMP) side(m, 1, (u, h) => [u, h, -D1 - 0.12], [g, X], () => y[i], () => ceil(i), [0, 0, -1], { holes: [[1.0, 1.94, 0, DH]] });
    if (i === UP) { grid(m, 'plaster', (u, v) => [u, hi(v), -v], [xa, xb], [D1, FAR], [0, -1, 0], { step: s1, sh: 0.9 }); side(m, 1, (u, h) => [u, h, -D1], [xa, xb], () => over(i, 0), () => ceil(i), [0, 0, 1]); side(m, 1, (u, h) => [u, h, -FAR], [xa, xb], () => y[HALL], () => over(i, 1), [0, 0, 1], { holes: [[1.465 - DW / 2, 1.465 + DW / 2, 0, DH]] }); frame(m, 1.465, y[HALL], -FAR, 0, { sh: 1.1 }); }
    if (i === HALL) front(m);
    // Something to hold on to along the wall of the narrow one, and on some of the others.
    if (act === 1 || ((i * 5 + R.seed) % 3 === 0 && !(R.walls[(i + 40) % R.walls.length] === 'pipes' && i % 4 !== 3))) { /* the pipes would go right through it */ const x = s * (X - 0.07); const [a, b] = [D1 + 0.12, FAR - 0.12].map((u) => [x, lo(u) + 0.92, -u]); handrail(m, a, b, { at: [0.06, 0.5, 0.94], wall: s * 0.07 }); for (const [p, q] of [[a, b], [b, a]]) { const v = p.map((o, k) => o + (q[k] - o) * 0.012); tubeOf(m, 'wood', (...o) => o, [v, [s * (X + 0.005), v[1], v[2]]], 0.024, { sh: 1.9, n: fine ? 10 : 6 }); } } // both ends of it go back into the wall
    dress.flight(m, i, { s, X, g, lo, hi, act, fine }); return { m, i };
  }

  // ── the rail ──
  // Around the gap on landing i, and down along flight i. It's in one piece, so that it shakes in one piece. At the bottom it goes around the corner and into the next one (goes), or it stops at a post that stands on the floor.
  function rail(i) {
    if (R.act[i] === 1 || i === LAMP || i >= END || i === HALL) { if (i !== HALL) return null; } const act = R.act[i]; const { G: g } = ACTS[act]; const m = make(); const s = right(i); const e = isA(i) ? -1 : 1; const a = g + W / 2; const z0 = edgeZ(i) + e * W / 2 * -1; const z1 = edgeZ(i + 1) + e * W / 2; const kind = i === R.other ? 'wood' : act === 2 ? 'flat' : 'bars'; const top = 0.98; const legs = []; const goes = i + 1 !== LAMP && i + 1 !== END;
    if (i !== HALL) legs.push([[-s * a, y[i] + LIP, z0], [s * a, y[i] + LIP, z0], top - LIP]); legs.push([[s * a, y[i] + KERB, z0], [s * a, y[i + 1] + KERB, z1], top - KERB]);
    legs.forEach(([p, q, h0], leg) => {
      const d = q.map((v, k) => v - p[k]); const l = Math.hypot(d[0], d[2]); const gap = kind === 'flat' ? 0.86 : kind === 'wood' ? 0.15 : 0.118; const c = Math.max(1, Math.round(l / gap)); const B = (t) => p.map((v, k) => v + d[k] * t); const flatX = Math.abs(d[0]) > 0.1;
      for (let j = 0; j <= c; j++) {
        const [x, y1, z] = B(j / c); const big = j === 0 || j === c; const dn = leg === legs.length - 1 && j === c ? (goes ? KERB - LIP : KERB) : 0; const yy = y1 - dn; const h = h0 + dn; // the last post goes down to whatever's under it there, and that's lower than the edge of the flight
        if (kind === 'flat') { m.box('iron', x, yy + h / 2, z, flatX ? 0.05 : 0.012, h, flatX ? 0.012 : 0.05, { sh: 2.6, faces: 'nsew' }); if (fine) foot(m, put(x, yy + 0.001, z), 0.024); } else if (big) { const r = kind === 'wood' ? 0.045 : 0.021; if (kind === 'wood') { m.box('varnish', x, yy + h / 2 + 0.02, z, 0.09, h + 0.08, 0.09, { sh: 1.7 }); turned(m, 'varnish', put(x, yy + h + 0.06, z), [[0, 0.03], [0.02, 0.036], [0.03, 0.026], [0.05, 0.046], [0.085, 0.058], [0.12, 0.046], [0.14, 0.012]], { seg: fine ? 12 : 7, sh: 2, caps: '1' }); } else { m.tube('iron', x, yy + h / 2, z, r, h, { sh: 2.4, seg: 7, cap: false }); if (fine) foot(m, put(x, yy + 0.001, z)); } }
        else if (kind === 'wood') turned(m, 'varnish', put(x, yy, z), fine ? [[0, 0.024], [0.09, 0.024], [0.1, 0.014], [0.14, 0.02], [0.24, 0.031], [0.33, 0.024], [0.44, 0.013], [0.56, 0.016], [0.6, 0.024], [0.62, 0.014], [h - 0.02, 0.016]] : [[0, 0.022], [0.25, 0.03], [0.5, 0.014], [h - 0.02, 0.016]], { seg: fine ? 8 : 5, sh: 1.8 }); else m.box('iron', x, yy + 0.045 + (h - 0.06) / 2, z, flatX ? 0.009 : 0.022, h - 0.07, flatX ? 0.022 : 0.009, { sh: 2.6, faces: 'nsew' });
      }
      if (kind === 'bars') cord(m, 'iron', [B(0), B(1)].map(([x, yy, z]) => [x, yy + 0.05, z]), 0.011, { sh: 2.3, n: 4 }); else if (kind === 'flat') for (const f of [0.16, 0.36, 0.56]) { const [P0, P1] = [B(0), B(1)]; const hh = 0.03; for (const o of [-1, 1]) { const off = flatX ? [0, 0, o * 0.008] : [o * 0.008, 0, 0]; const v = (P, dy) => [P[0] + off[0], P[1] + f * h0 + dy, P[2] + off[2]]; m.quad('iron', v(P0, 0), v(P1, 0), v(P1, hh), v(P0, hh), { sh: 2.4 }); } }
    });
    // What she'd have her hand on. It goes around the corner in a bend.
    const pts = []; const r = 0.044; const L = legs.map(([p, q, h]) => [p, q].map((v) => [v[0], v[1] + h, v[2]])); const lerp = (u, v, t) => u.map((o, b) => o + (v[b] - o) * t); const round = (b0, c, b1) => { for (const t of [0, 0.25, 0.5, 0.75, 1]) pts.push(b0.map((v, o) => (1 - t) ** 2 * v + 2 * t * (1 - t) * c[o] + t * t * b1[o])); }; if (L.length > 1) { const [[p, c], [c2, q]] = L; const k = r / Math.hypot(c[0] - p[0], c[2] - p[2]); const j = r / Math.hypot(q[0] - c2[0], q[2] - c2[2]); pts.push(i === LOW ? p : lerp(p, c, k), lerp(p, c, 0.5)); round(lerp(p, c, 1 - k), c, lerp(c2, q, j)); pts.push(lerp(c2, q, 0.5)); } else pts.push(L[0][0], lerp(...L[0], 0.5));
    const [e0, e1] = L[L.length - 1]; if (goes) { round(lerp(e0, e1, 1 - r / Math.hypot(e1[0] - e0[0], e1[2] - e0[2])), e1, [e1[0] - s * r, e1[1], e1[2]]); pts.push([e1[0] - s * (r + 0.02), e1[1], e1[2]]); } else { pts.push(e1); const R1 = act === 2 ? 0.034 : 0.04; turned(m, act === 2 ? 'chrome' : 'varnish', put(...e1), [-1, -0.7, -0.3, 0.3, 0.7, 1].map((v) => [v * R1, Math.sqrt(1.0001 - v * v) * R1]), { seg: fine ? 14 : 8, sh: act === 2 ? 1.5 : 1.9, caps: '01' }); }
    tubeOf(m, act === 2 ? 'chrome' : 'varnish', (x, yy, z) => [x, yy, z], pts, act === 2 ? 0.024 : kind === 'wood' ? 0.036 : 0.028, { sh: act === 2 ? 1.5 : 1.9, n: fine ? 9 : 6 }); return { m, i };
  }

  // ── building it ──
  // One piece after the other, for as long as there's time, so that the page never hangs.
  const todo = []; for (let i = LOW; i <= END; i++) { todo.push(['l', i]); if (i < END) { todo.push(['f', i]); if (R.act[i] !== 1) todo.push(['r', i]); } }
  const build = (ms, put2) => { const t0 = performance.now(); while (todo.length && performance.now() - t0 < ms) { const [k, i] = todo.shift(); const o = k === 'l' ? landing(i) : k === 'f' ? flight(i) : rail(i); if (!o) continue; const p = parts[i] ||= {}; p[k] = done(o.m, i); put2(p[k], k, i); } return !todo.length; };
  const light = (i, x, yy, z, k = 1) => { let s = AMB * 1.6; for (const l of around(i)) { const [dx, dy, dz] = [l.x - x, l.y - yy, l.z - z]; const r2 = dx * dx + dy * dy + dz * dz; if (r2 < l.far2 && clear(l, x, yy, z)) s += l.i0 * (1 / (1 + l.k * r2)) ** 1.35 * 0.75; } const v = clamp(s * k, 0.05, 2.4); return [v, v, v]; };
  return { parts, lamps, build, light, clear, around };
}
