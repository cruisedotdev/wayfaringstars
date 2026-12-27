// What the long ward's built out of (Agnes Khan's horror; docs/khan/HORROR18.md §4). ward.js puts it together, and what's outside is in ward_out.js.
//
// Each ward's made out of bays: a stretch with one bed on each side of it, built once around x 0 and z 0 and put down as often as it takes. x goes across, and -z is where the numbers go up.
//
//   ROOMS                      now · iron · cots · big: { first, last, half, high, pitch, lead }, which beds are in there and how big it is. The big one is the iron one, K times as big
//   spotOf(R, n)               where bed n is: { x, z, s }, the middle of it, and which side it's on. Odd ones on the left, even ones on the right
//   materials(G)               everything that isn't in places.js
//   bay(G, kind, i)            the floor, both walls, the ceiling and the windows      ends(m, R, …)   the wall with the way in, and the one with the way out
//   bed(G, kind, o)            { near, far }, standing on 0 with its foot to +z       plate(G, n, k)   its number      board(m, P)   the chart on the end of it
//   wings(G, port, at)         a pair of swing doors with round windows
//   the rest                   what's standing around: locker, tableOver, drip, trolleyAt, chairAt, lampOn, slippers, note, frieze, mobile …
import { mat4 } from '../gl.js';
import { mesh, textures, chair, doorway } from '../places.js';
import { at, cord, coat } from '../models.js';
import { skin, block as bevel, turned, tubeOf, noise, cushion } from '../shape.js';
import { make, caster, chairOpen, molded, flat, on } from '../gear.js';
import { curtain, cover, stuff as cloth } from '../cloth.js';
import { ironBed, ticked } from '../beds.js';
import { tumbler, mug, heater, casement, stove, pendant, kettle, book, sub } from '../indoors.js';
import { lining } from '../halls.js';
import { join } from '../maze.js';
import { level } from '../light.js';
import { TAU, fr, mix, st, h2, nz, sheet, stuff } from './tank_kit.js';

export const K = 1.9;
export const ROOMS = {
  now: { kind: 'now', first: 1, last: 20, half: 3.7, high: 2.8, pitch: 2.9, lead: 1.6, len: 2.02 }, iron: { kind: 'iron', first: 21, last: 48, half: 3.6, high: 4.2, pitch: 2.5, lead: 1.5, len: 1.95 },
  cots: { kind: 'cots', first: 49, last: 88, half: 2.7, high: 2.55, pitch: 1.5, lead: 1.5, len: 1.16 }, big: { kind: 'big', first: 89, last: 98, half: 3.6 * K, high: 4.2 * K, pitch: 2.5 * K, lead: 2.6, len: 1.95 * K },
};
for (const R of Object.values(ROOMS)) { R.bays = (R.last - R.first + 1) / 2; R.long = R.bays * R.pitch + 2 * R.lead; }
export const spotOf = (R, n) => { const s = (n - R.first) % 2 ? 1 : -1; const i = Math.floor((n - R.first) / 2); return { n, s, i, x: s * (R.half - R.len / 2 - (R.kind === 'big' ? 0.16 : 0.1)), z: -(R.lead + R.pitch * (i + 0.5)) }; };
export const DOOR = { w: 1.56, h: 2.1 }; export const BIG = { w: 1.56 * K, h: 2.1 * K };
export const copy = (it, x = 0, y = 0, z = 0, ry = 0, s = 1, o = {}) => ({ ...it, m: mat4.at(x, y, z, ry, 0, 0, s), ...o });

// ── what's different on Medium and Low ──
const LO = () => !level();
// A block with its edges taken off, and on Low it's only a box.
export const block = (m, mat, P, w, h, d, o = {}) => { if (!LO()) { bevel(m, mat, P, w, h, d, o); return; } const { a = 0, b = 0, c = 0, sh = 1 } = o; const [x, X, y, Y, z, Z] = [a - w / 2, a + w / 2, b - h / 2, b + h / 2, c - d / 2, c + d / 2]; for (const q of [[[x, Y, Z], [X, Y, Z], [X, Y, z], [x, Y, z]], [[x, y, z], [x, y, Z], [x, Y, Z], [x, Y, z]], [[X, y, Z], [X, y, z], [X, Y, z], [X, Y, Z]], [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], [[X, y, z], [x, y, z], [x, Y, z], [X, Y, z]]]) m.quad(mat, ...q.map((v) => P(...v)), { sh }); };
// Everything that never moves gets put together, a stretch of the ward at a time, so that there's a lot less to draw. For that it has to be known what each thing's made of (it.src).
export const keepSrc = (G) => { if (G.src) return; G.src = true; const was = G.mesh; G.mesh = (m, x) => Object.assign(was(m, x), { src: m }); };
export const melt = (G, l) => { const o = mesh(); for (const it of l) { const M = it.m; const k = 1 / Math.hypot(M[0], M[1], M[2]); const g = it.gain ?? 1; for (const [mat, v] of it.src.parts) { const q = o.list(mat); for (let i = 0; i < v.length; i += 9) { const [x, y, z, a, b, c] = [v[i], v[i + 1], v[i + 2], v[i + 3], v[i + 4], v[i + 5]]; q.push(M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14], (M[0] * a + M[4] * b + M[8] * c) * k, (M[1] * a + M[5] * b + M[9] * c) * k, (M[2] * a + M[6] * b + M[10] * c) * k, v[i + 6], v[i + 7], v[i + 8] * g); } } } return G.mesh(o); };

// ── what it's made of ──
const drawn = (name, w, h, draw, o = {}) => { const t = textures(name); if (t.own) return name; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); draw(g, w, h); Object.assign(t, { canvas: c, data: undefined, mode: 0, gain: 1, once: true, bump: 0, own: true, ...o }); mesh().scale[name] = 1; return name; };
const SANS = '"Arial Narrow","Helvetica Neue",Arial,sans-serif'; const SERIF = '"Times New Roman",Times,serif';
// Another one that looks the same, and shines more.
const waxed = (name, from, skinOf, gain = 1) => { const t = textures(name); if (t.own) return; const f = textures(from); Object.assign(t, { ...f, skin: skinOf, gain: (f.gain ?? 1) * gain, own: true }); mesh().scale[name] = mesh().scale[from] || 1; };
export function materials() {
  if (mesh().scale['wd-digits']) return; for (const c of ['cotton', 'blanket', 'ticking', 'wool']) cloth(c);
  stuff('wd-paint', { m: 3, n: 128, skin: [0.004, 0.05, 0.7], f: (u, v, x, y) => 0.74 + 0.2 * (nz(u, v) - 0.5) + 0.05 * (h2(x, y, 2) - 0.5) }); stuff('wd-gloss', { m: 2, n: 128, skin: [0.002, 0.3, 0.32], f: (u, v, x, y) => 0.4 + 0.12 * (nz(u, v * 0.5) - 0.5) + 0.04 * (h2(x, y, 7) - 0.5) });
  stuff('wd-vinyl', { m: 1.8, n: 256, skin: [0.001, 0.62, 0.2], f: (u, v, x, y) => { const e = Math.min(fr(u), 1 - fr(u)); return 0.46 + 0.1 * (nz(u, v) - 0.5) + (h2(x, y, 4) > 0.86 ? 0.2 : 0) - (h2(x, y, 9) > 0.93 ? 0.16 : 0) - (e < 0.004 ? 0.2 : 0); } });
  waxed('wd-boards', 'floor', [0.003, 0.6, 0.2], 1.1); waxed('wd-tile', 'tile', [0.003, 0.6, 0.2]);
  stuff('wd-panel', { m: 0.6, n: 128, skin: [0.004, 0, 1], f: (u, v, x, y) => { const e = Math.min(u, v, 1 - u, 1 - v); return e < 0.018 ? 0.28 : 0.72 - (h2(x, y, 5) > 0.95 ? 0.22 : 0); } }); // the ceiling of today's
  stuff('wd-plastic', { m: 1, n: 32, skin: [0.0008, 0.35, 0.3], f: () => 0.72 }); stuff('wd-night', { m: 1, n: 64, mode: 1, f: (u, v) => 0.34 + 0.4 * v + 0.16 * (nz(u * 0.7, v * 0.7) - 0.5) }); stuff('wd-pane', { m: 1, n: 32, mode: 1, f: () => 0.1 }); stuff('wd-glow', { m: 1, n: 16, mode: 1, f: () => 1 });
  stuff('wd-dim', { m: 1, n: 16, f: () => 0.62 }); stuff('wd-sheen', { m: 1.2, n: 64, skin: [0.002, 0.5, 0.25], f: (u, v) => 0.24 + 0.1 * (nz(u, v) - 0.5) });
  // A sheet of paper with somebody's writing on it, as bars.
  stuff('wd-chart', { m: 1, n: 128, skin: [0, 0.03, 0.6], f: (u, v) => { const q = 1 - v; if (q < 0.1) return 0.95; if (q < 0.19) return q > 0.12 && u > 0.1 && u < 0.62 ? 0.1 : 0.95; const r = Math.floor((q - 0.24) / 0.075); const b = fr((q - 0.24) / 0.075); return r >= 0 && r < 9 && b > 0.3 && b < 0.72 && u > 0.1 && u < 0.5 + 0.4 * h2(r, 3, 5) && h2(Math.floor(u * 17), r, 8) > 0.2 ? 0.3 : 0.95; } });
  drawn('wd-digits', 1024, 128, (g) => { g.fillStyle = '#eee'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#080808'; g.font = `700 132px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 10; i++) { g.save(); g.translate(i * 102.4 + 51.2, 70); g.scale(1.22, 1); g.fillText(i, 0, 0); g.restore(); } }, { skin: [0.0006, 0.3, 0.3] });
  drawn('wd-frieze', 512, 128, frieze); drawn('wd-drawing', 256, 256, drawing); drawn('wd-label', 128, 64, (g) => { g.fillStyle = '#eee'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#080808'; g.font = `700 62px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('214', 64, 35); });
}
// A sign with words on it. style: lit (a box with a lamp in it) · plate (enamel) · wood (painted by hand). lines: what's on it, and an arrow's drawn wherever there's a ^
const arrow = (g, x, y, h) => { g.beginPath(); g.moveTo(x, y - h * 0.44); g.lineTo(x + h * 0.36, y - h * 0.02); g.lineTo(x + h * 0.13, y - h * 0.02); g.lineTo(x + h * 0.13, y + h * 0.4); g.lineTo(x - h * 0.13, y + h * 0.4); g.lineTo(x - h * 0.13, y - h * 0.02); g.lineTo(x - h * 0.36, y - h * 0.02); g.closePath(); g.fill(); };
export function sign(G, lines, { style = 'plate', w = 1.7, h = 0.44, hang = 0.4, sh = 1.1 } = {}) {
  const [cw, ch] = [1024, h / w > 0.36 ? 512 : 256]; const name = `wd-s-${style}-${lines.join('-')}`; const dark = style === 'wood';
  drawn(name, cw, ch, (g) => {
    g.fillStyle = dark ? '#1c1c1c' : '#f2f2f2'; g.fillRect(0, 0, cw, ch); g.strokeStyle = g.fillStyle = dark ? '#ececec' : '#0a0a0a'; if (style === 'plate') { g.lineWidth = 12; g.strokeRect(20, 20, cw - 40, ch - 40); } const n = lines.length; const lh = (ch - 50) / n;
    lines.forEach((l, i) => { const up = l.includes('^'); const t = l.replace('^', '').trim(); let size = lh * 0.86; const font = () => { g.font = `700 ${size}px ${style === 'lit' ? SANS : SERIF}`; }; font(); const room = cw - 110 - (up ? lh * 0.95 : 0); while (g.measureText(t).width > room && size > 20) { size *= 0.95; font(); } g.textAlign = 'left'; g.textBaseline = 'middle'; const tw = g.measureText(t).width; const all = tw + (up ? lh * 0.95 : 0); const x = (cw - all) / 2; const y = 25 + lh * (i + 0.5); g.fillText(t, x, y + lh * 0.05); if (up) arrow(g, x + tw + lh * 0.55, y, lh * 0.92); });
  }, style === 'lit' ? { mode: 1 } : { skin: [0.001, dark ? 0 : 0.3, 0.35] });
  const m = make(); const P = at(0, 0, 0); const t = style === 'lit' ? 0.07 : 0.018; const back = style === 'lit' ? 'iron' : dark ? 'wood' : 'enamel'; block(m, back, P, w + 0.03, h + 0.03, t, { c: 0, r: 0.004, sh: 1.2 }); for (const s of [1, -1]) m.quad(name, P(-w / 2 * s, -h / 2, s * (t / 2 + 0.002)), P(w / 2 * s, -h / 2, s * (t / 2 + 0.002)), P(w / 2 * s, h / 2, s * (t / 2 + 0.002)), P(-w / 2 * s, h / 2, s * (t / 2 + 0.002)), { uv: [0, 0, 1, 1], sh: style === 'lit' ? 0.9 : sh });
  if (hang) for (const s of [-1, 1]) { tubeOf(m, 'iron', P, [[s * w * 0.38, h / 2 + hang, 0], [s * w * 0.38, h / 2 + 0.012, 0]], 0.005, { n: 5, sh: 2 }); turned(m, 'iron', P, [[h / 2 + hang - 0.012, 0.03], [h / 2 + hang, 0.03]], { a: s * w * 0.38, seg: 8, sh: 1.6, caps: '0' }); }
  return G.mesh(m);
}
// The number over a bed, in enamel: black on white, with a rim and two screws.
export function plate(G, n, k = 1) {
  const m = make(); const P = at(0, 0, 0, 0, 0, 0, k); const s = String(n); const dw = 0.15; const w = s.length * dw + 0.08; const h = 0.25; block(m, 'enamel', P, w + 0.03, h + 0.03, 0.012, { c: 0.006, r: 0.003, sh: 0.9 }); m.quad('white', P(-w / 2, -h / 2, 0.0135), P(w / 2, -h / 2, 0.0135), P(w / 2, h / 2, 0.0135), P(-w / 2, h / 2, 0.0135), { sh: 1.25 });
  [...s].forEach((d, i) => { const x0 = (i - s.length / 2) * dw; const u = Number(d) / 10; m.quad('wd-digits', P(x0, -0.115, 0.015), P(x0 + dw, -0.115, 0.015), P(x0 + dw, 0.115, 0.015), P(x0, 0.115, 0.015), { uv: [u + 0.004, 0.02, u + 0.096, 0.98], sh: 1.25 }); }); for (const e of [-1, 1]) turned(m, 'iron', P, [[0.012, 0.009], [0.018, 0.007], [0.0181, 0.001]], { axis: 'z', a: e * (w / 2 + 0.001), b: 0.1, seg: 6, sh: 2.4 });
  return G.mesh(m);
}

// ── the bays ──
const WINDOW = { iron: { w: 1.02, y0: 1.18, y1: 3.55 } };
const flush = (m, mat, P, u, v, n, o) => sheet(m, mat, P, u, v, n, { step: 1.1, ...o });
// On High there's one line of wood more for each edge that there is, and that's what makes it look like a room and not a box.
const strip = (m, mat, s, X, y, h, d, z0, z1, sh) => m.box(mat, X - s * d / 2, y, (z0 + z1) / 2, d, h, Math.abs(z1 - z0), { sh, faces: s > 0 ? 'wtb' : 'etb' });
export function bay(G, kind, i = 0) {
  const R = ROOMS[kind]; const m = make(); const fine = level(); const [X, H, B] = [R.half, R.high, R.pitch / 2];
  if (kind === 'now') {
    flush(m, 'wd-vinyl', (x, z) => [x, 0, z], [-X, X], [-B, B], [0, 1, 0]); flush(m, 'wd-panel', (x, z) => [x, H, z], [-X, X], [-B, B], [0, -1, 0], { sh: 0.8 });
    for (const s of [-1, 1]) {
      const n = [-s, 0, 0]; const hole = s > 0 ? [[-0.95, 0.95, 2.02, 2.58]] : []; flush(m, 'wd-paint', (z, y) => [s * X, y, z], [-B, B], [0, H], n, { holes: hole, sh: (z, y) => 0.7 + 0.3 * st(0, 0.6, y) }); strip(m, 'wd-gloss', s, s * X, 0.06, 0.12, 0.012, -B, B, 0.7); strip(m, 'wd-plastic', s, s * X, 0.98, 0.14, 0.022, -B, B, 0.75); // a rail that's there so that the beds don't hit the wall
      if (s > 0) { const D = X + 0.14; m.quad('wd-night', [D, 2.02, 0.95], [D, 2.02, -0.95], [D, 2.58, -0.95], [D, 2.58, 0.95], { uv: [0, 0, 1, 1], sh: 0.75 }); for (const [y0, z0, z1] of [[2.02, 0.95, -0.95], [2.58, 0.95, -0.95]]) m.quad('wd-paint', [X, y0, z0], [X, y0, z1], [D, y0, z1], [D, y0, z0], { sh: y0 < 2.3 ? 1 : 0.3 }); for (const z of [-0.95, 0.95]) m.quad('wd-paint', [X, 2.02, z], [D, 2.02, z], [D, 2.58, z], [X, 2.58, z], { sh: 0.5 }); for (const z of [-0.95, 0, 0.95]) m.box('enamel', D - 0.02, 2.3, z, 0.03, 0.56, 0.05, { sh: 0.5 }); if (fine) for (let k = 0; k < 5; k++) m.box('wd-plastic', D - 0.05, 2.55 - k * 0.032, 0, 0.03, 0.004, 1.8, { sh: 0.7 }); m.box('wd-paint', X - 0.02, 2.005, 0, 0.12, 0.03, 2.02, { sh: 1 }); }
      // What's behind the head of a bed: a long box with sockets in it, two taps for oxygen, a lamp on an arm, and a button on a cord to call somebody with.
      const Q = at(s * X, 0, 0, -s * Math.PI / 2); block(m, 'wd-plastic', Q, 1.5, 0.2, 0.07, { b: 1.42, c: 0.035, r: 0.008, sh: 0.85 }); if (fine) { for (const a of [-0.55, -0.42, 0.3]) { block(m, 'white', Q, 0.09, 0.09, 0.01, { a, b: 1.42, c: 0.075, r: 0.002, sh: 1.2 }); for (const e of [-1, 1]) flat(m, 'black', Q, a + e * 0.018, 1.42, 0.0806, 0.006, 0.014); } for (const a of [-0.22, -0.1]) turned(m, 'chrome', Q, [[0.07, 0.026], [0.085, 0.026], [0.086, 0.015], [0.105, 0.014], [0.106, 0.001]], { axis: 'z', a, b: 1.42, seg: 10, sh: 1.2 }); block(m, 'white', Q, 0.12, 0.12, 0.012, { a: 0.56, b: 1.42, c: 0.076, r: 0.003, sh: 1.2 }); turned(m, 'wd-dim', Q, [[0.082, 0.024], [0.088, 0.02], [0.0885, 0.001]], { axis: 'z', a: 0.56, b: 1.42, seg: 10, sh: 1.4 }); }
      tubeOf(m, 'chrome', Q, [[0.2, 1.52, 0.04], [0.2, 1.75, 0.06], [0.2, 1.86, 0.2], [0.2, 1.84, 0.4]], 0.011, { n: 6, sh: 1.2 }); turned(m, 'wd-plastic', Q, [[1.86, 0.02], [1.85, 0.05], [1.78, 0.085], [1.775, 0.082]], { a: 0.2, c: 0.43, seg: 12, sh: 1, caps: '0' });
    }
    if (fine) for (const x of [-1.05, 1.05]) m.box('iron', x, H - 0.012, 0, 0.3, 0.02, 0.3, { sh: 1.2, faces: 'b' }); // where the air comes from
  } else if (kind === 'cots') {
    flush(m, 'wd-tile', (x, z) => [x, 0, z], [-X, X], [-B, B], [0, 1, 0], { sh: 0.8 }); flush(m, 'plaster', (x, z) => [x, H, z], [-X, X], [-B, B], [0, -1, 0], { sh: 0.85 });
    for (const s of [-1, 1]) {
      const n = [-s, 0, 0]; const [y0, y1] = [1.5, 1.88]; const w = s * X; flush(m, 'wd-gloss', (z, y) => [w, y, z], [-B, B], [0, y0], n, { sh: (z, y) => 1.05 + 0.25 * st(0, 0.6, y) }); m.quad('wd-frieze', [w, y0, s * B], [w, y0, -s * B], [w, y1, -s * B], [w, y1, s * B], { uv: [(i % 2) / 2, 0, (i % 2) / 2 + 0.5, 1], sh: 0.95 }); flush(m, 'plaster', (z, y) => [w, y, z], [-B, B], [y1, H], n, { sh: 0.9 });
      strip(m, 'wood', s, w, y0, 0.05, 0.03, -B, B, 1.5); strip(m, 'wood', s, w, y1, 0.04, 0.025, -B, B, 1.4); strip(m, 'wood', s, w, 0.07, 0.14, 0.02, -B, B, 0.7);
    }
    m.box('wood', 0, H - 0.05, B - 0.06, X * 2, 0.1, 0.12, { sh: 0.8, faces: 'nsb' });
  } else {
    const W = WINDOW.iron; flush(m, 'wd-boards', (x, z) => [x, 0, z], [-X, X], [-B, B], [0, 1, 0]); flush(m, 'plaster', (x, z) => [x, H, z], [-X, X], [-B, B], [0, -1, 0], { sh: 0.6 });
    for (const s of [-1, 1]) {
      const n = [-s, 0, 0]; const [z0, z1] = [B - W.w / 2, B + W.w / 2]; const w = s * X; const D = w + s * 0.2; const moon = s > 0 ? 1 : 0.42;
      flush(m, 'wd-gloss', (z, y) => [w, y, z], [-B, B], [0, 1.08], n, { sh: (z, y) => 0.85 + 0.35 * st(0, 0.5, y) }); flush(m, 'plaster', (z, y) => [w, y, z], [-B, B], [1.08, H], n, { holes: [[B - W.w / 2, B, W.y0, W.y1], [-B, -B + W.w / 2, W.y0, W.y1]], sh: (z, y) => 0.95 - 0.25 * st(3, H, y) }); strip(m, 'wood', s, w, 1.09, 0.06, 0.03, -B, B, 1.3); strip(m, 'wood', s, w, 0.09, 0.18, 0.024, -B, B, 0.75); if (fine) for (let k = 0; k < 11; k++) m.box('wd-gloss', w - s * 0.004, 0.62, -B + (k + 0.5) * R.pitch / 11, 0.008, 0.88, 0.012, { sh: 0.4, faces: s > 0 ? 'w' : 'e' });
      // Half of one window at each end of the bay, so there's a whole one between every two beds: twelve panes, and the moon's on the right.
      for (const e of [-1, 1]) { const [a, b] = e > 0 ? [B - W.w / 2, B] : [-B, -B + W.w / 2]; m.quad('wd-night', [D, W.y0, b], [D, W.y0, a], [D, W.y1, a], [D, W.y1, b], { uv: e > 0 ? [0, 0, 0.5, 1] : [0.5, 0, 1, 1], sh: moon }); const j = e > 0 ? a : b; m.quad('plaster', [w, W.y0, j], [D, W.y0, j], [D, W.y1, j], [w, W.y1, j], { sh: 0.6 }); for (const y of [W.y0, W.y1]) m.quad('plaster', [w, y, b], [w, y, a], [D, y, a], [D, y, b], { sh: y < 2 ? 1 : 0.3 });
        for (let k = 0; k < 5; k++) m.box('enamel', D - s * 0.02, mix(W.y0, W.y1, k / 4), (a + b) / 2, 0.035, k % 4 ? 0.03 : 0.07, b - a, { sh: 0.42 }); for (const [z, t] of [[j, 0.07], [mix(j, e * B, 2 / 3), 0.03]]) m.box('enamel', D - s * 0.02, (W.y0 + W.y1) / 2, z, 0.035, W.y1 - W.y0, t, { sh: 0.42 }); m.box('wood', w - s * 0.045, W.y0 - 0.025, (a + b) / 2 + e * -0.03, 0.15, 0.045, b - a + 0.06, { sh: 1.1 }); }
      if (fine) for (const e of [-1, 1]) m.box('wood', w - s * 0.01, (W.y0 + W.y1) / 2, e * (B - W.w / 2 - 0.05), 0.026, W.y1 - W.y0 + 0.06, 0.09, { sh: 1.1 });
    }
    for (const s of [-1, 1]) if (LO()) { const Q = at(s * (X - 0.12), 0, -B + 0.42, -s * Math.PI / 2); for (let i = 0; i < 6; i++) block(m, 'enamel', Q, 0.07, 0.62, 0.12, { a: (i - 2.5) * 0.11, b: 0.42, sh: 1 }); } else heater(m, at(s * (X - 0.12), 0, -B + 0.42, -s * Math.PI / 2), { n: fine ? 9 : 6, step: fine ? 0.0725 : 0.11, sh: 1 }); m.box('wood', 0, H - 0.09, B - 0.09, X * 2, 0.18, 0.18, { sh: 0.6, faces: 'nsb' });
  }
  return G.mesh(m);
}
// The two walls across, with a door in each of them. From the end of the bays out to the wall there's a bit of room, and it's made here too. deep: how thick the wall is at the way in.
export function ends(G, kind, { inn = DOOR, out = DOOR } = {}) {
  const R = ROOMS[kind]; const m = make(); const k = kind === 'big' ? K : 1; const [X, H, N] = [R.half, R.high, -R.long]; const O = { now: ['wd-paint', 'wd-gloss', 0.12, 'wd-vinyl', 'wd-panel'], cots: ['plaster', 'wd-gloss', 1.5, 'wd-tile', 'plaster'], iron: ['plaster', 'wd-gloss', 1.08, 'wd-boards', 'plaster'], big: ['plaster', 'wd-gloss', 1.08 * K, 'wd-boards', 'plaster'] }[kind];
  for (const [z, n, d] of [[-0.06, -1, inn], [N, 1, out]]) for (const [mat, y0, y1, sh] of [[O[1], 0, O[2], 1], [O[0], O[2], H, 0.9]]) flush(m, mat, (x, y) => [x, y, z], [-X, X], [y0, y1], [0, 0, n], { holes: [[-d.w / 2, d.w / 2, 0, d.h]], sh, step: 1.4 * k });
  for (const [a, b] of [[-0.06, -R.lead], [N + R.lead, N]]) { flush(m, O[3], (x, z) => [x, 0, z], [-X, X], [b, a], [0, 1, 0]); flush(m, O[4], (x, z) => [x, H, z], [-X, X], [b, a], [0, -1, 0], { sh: 0.75 }); for (const s of [-1, 1]) { flush(m, O[1], (z, y) => [s * X, y, z], [b, a], [0, O[2]], [-s, 0, 0]); flush(m, O[0], (z, y) => [s * X, y, z], [b, a], [O[2], H], [-s, 0, 0], { sh: 0.9 }); } }
  for (const [d, z, ry] of [[inn, -0.06, Math.PI], [out, N, 0]]) doorway(m, 0, z, ry, { w: d.w, h: d.h }); lining(m, inn.w, inn.h); return G.mesh(m);
}
// Two leaves that go the way she's going: a kick plate, a push plate, a round window with wire in it, and a strip of rubber where they meet.
export function wings(G, port, a0) {
  const k = port.w / DOOR.w; const W = port.w / 2 - 0.004; const one = (s) => { const m = make(); const P = at(0, 0, 0); const [h, t] = [port.h - 0.012, 0.042]; const c = -s * W / 2; const [oy, r] = [1.5 * k, 0.17 * k];
    // The wood around the window: a square with a round hole in it, and then what's above and under it.
    for (const e of [-1, 1]) { const F = (a, b) => [c + a, b, e * t / 2]; const q = r * 1.35; const N = 20; const ring = (R, i) => [Math.cos(i / N * TAU) * R, oy + Math.sin(i / N * TAU) * R]; const edge = (i) => { const [x, y] = [Math.cos(i / N * TAU), Math.sin(i / N * TAU)]; const f = 1 / Math.max(Math.abs(x), Math.abs(y)); return [x * f * q, oy + y * f * q]; }; for (let i = 0; i < N; i++) { const [p1, p2, p3, p4] = [ring(r, i), ring(r, i + 1), edge(i + 1), edge(i)].map((v) => F(...v)); const n = [0, 0, e]; const uv = (p) => [p[0] / 0.9, p[1] / 0.9]; m.tri('wd-gloss', p1, p2, p3, uv(p1), uv(p2), uv(p3), 1.5, n); m.tri('wd-gloss', p1, p3, p4, uv(p1), uv(p3), uv(p4), 1.5, n); }
      sheet(m, 'wd-gloss', F, [-W / 2, W / 2], [0.006, h], [0, 0, e], { step: 0.7 * k, sh: 1.5, holes: [[-q, q, oy - q, oy + q]] }); turned(m, 'chrome', P, [[e * t / 2, r * 1.12], [e * (t / 2 + 0.008), r * 1.1], [e * (t / 2 + 0.009), r * 0.98], [e * t / 2 * 0.6, r * 0.97]], { axis: 'z', a: c, b: oy, seg: 20, sh: 1 });
      m.quad('sheet', F(-W / 2 + 0.03 * k, 0.03 * k).map((v, i) => (i === 2 ? v + e * 0.002 : v)), F(W / 2 - 0.03 * k, 0.03 * k).map((v, i) => (i === 2 ? v + e * 0.002 : v)), F(W / 2 - 0.03 * k, 0.32 * k).map((v, i) => (i === 2 ? v + e * 0.002 : v)), F(-W / 2 + 0.03 * k, 0.32 * k).map((v, i) => (i === 2 ? v + e * 0.002 : v)), { sh: 1.3 }); block(m, 'chrome', P, 0.09 * k, 0.32 * k, 0.004, { a: c - s * (W / 2 - 0.09 * k), b: 1.12 * k, c: e * (t / 2 + 0.002), r: 0.001, sh: 1 }); }
    m.quad('wd-pane', [c - r, oy - r, 0], [c + r, oy - r, 0], [c + r, oy + r, 0], [c - r, oy + r, 0], { sh: 1 }); if (level() > 1) for (let i = -3; i <= 3; i++) { const l = Math.sqrt(1 - (i / 4) ** 2) * r; for (const z of [-0.004, 0.004]) { m.box('iron', c + i * r / 4, oy, z, 0.002, l * 2, 0.001, { sh: 2.4, faces: 'ns' }); m.box('iron', c, oy + i * r / 4, z, l * 2, 0.002, 0.001, { sh: 2.4, faces: 'ns' }); } }
    m.box('wood', c, h / 2 + 0.006, 0, W, h, t * 0.98, { faces: 'ewtb', sh: 1.1 }); m.box('rubber', c - s * (W / 2 + 0.001), h / 2, 0, 0.004, h - 0.02, t * 1.05, { sh: 1.6 }); return G.mesh(m); };
  const [L, Rr] = [one(-1), one(1)]; const it = L; it.leaf = port; it.hand = Rr; const X = port.w / 2; const put = (s, o) => { const q = join(a0, { x: s * (X - 0.002), z: -0.03, ry: -s * o * 1.5 }); return mat4.at(q.x, a0.y || 0, q.z, q.ry); };
  it.where = (o) => put(-1, o); it.place = (o) => { it.m = put(-1, o); Rr.m = put(1, Math.max(0, o * 1.06 - 0.06)); }; it.place(0); return it;
}

// ── the beds ──
const HI = () => level() > 1;
const wheel = (m, P, a, c, r, ry) => { if (!HI()) { block(m, 'rubber', P, 0.03, r * 2.2, r * 2, { a, b: r * 1.1, c, sh: 1.4 }); return; } const q = P(a, 0, c); caster(m, q[0], q[2], r, ry); };
const line = (m, P, mat, pts, r, n = 6, sh = 1.4) => cord(m, mat, pts.map((p) => P(...p)), r, { sh, n });
// Everything that's made of cloth on a bed. y: the bottom of the mattress. h: how thick that is. slept: it's been thrown back, and the pillow's got a dent in it. bare: only the mattress
function bedding(m, P, y, { w = 0.88, l = 1.9, h = 0.15, slept = false, sh = 0.62, seed = 3, mat = 'blanket', pillows = 1 } = {}) {
  const T = y + h; const pw = Math.min(0.6, w * 0.7); const pl = Math.min(0.38, l * 0.2);
  if (HI()) { ticked(m, on(P, 0, y, 0), { w, h, d: l, plain: true }); skin(m, 'cotton', P, (u, v) => { const [a, c] = [(u - 0.5) * (w + 0.008), mix(-l / 2 - 0.002, slept ? l * 0.3 : 0, v)]; const e = Math.min(1, (0.5 - Math.abs(u - 0.5)) * 12); return [a, T + 0.004 - (1 - e) * 0.03 + 0.006 * (noise(a * 9, c * 8, seed) - 0.5) * e, c]; }, 14, 9, { sh: 1.1 }); cover(m, on(P, 0, T, 0), { w, l, slept, sh, mat }); }
  else {
    const mt = [[-0.5, 0], [-0.512, 0.2], [-0.512, 0.85], [-0.47, 1], [0, 1.03], [0.47, 1], [0.512, 0.85], [0.512, 0.2], [0.5, 0]]; skin(m, 'cotton', P, (u, v) => { const [a, b] = mt[Math.round(u * 8)]; return [a * w, y + b * h, mix(-l / 2, slept ? l * 0.2 : l * 0.02, v)]; }, 8, 2, { sh: 1 }); for (const e of [-1, 1]) m.quad('cotton', P(-w / 2, y, e * l / 2), P(w / 2, y, e * l / 2), P(w / 2, T, e * l / 2), P(-w / 2, T, e * l / 2), { sh: 0.7 });
    const nr = slept ? 11 : 7; const z0 = slept ? -0.18 * l : -0.2 * l; const A = [[-0.53, -0.7], [-0.54, 0.4], [-0.53, 0.95], [-0.47, 1.1], [-0.2, 1.13], [0, 1.14], [0.2, 1.13], [0.47, 1.1], [0.53, 0.95], [0.54, 0.4], [0.53, -0.7]];
    const lay = (u, v, up) => { const i = Math.round(u * 10); let [a, b] = [A[i][0] * w, y + A[i][1] * h]; const c = mix(z0, l / 2 + 0.012, v); const low = A[i][1] < 0.6; b += 0.02 * (noise(a * 5 + 2, c * 6, seed) - 0.5) * (low ? 0 : 1) + up; if (low) a += Math.sign(a) * 0.014 * Math.sin(c * 21 + i + seed); if (v > 0.93) b -= low ? 0 : 0.05; if (slept) { const th = w * (0.32 - 1.05 * st(z0, l * 0.24, c)); if (a < th) { const o = Math.min(1, (th - a) / 0.3); a = th + Math.min(0.3, th - a) * 0.72; b = Math.max(T + 0.012, b) + 0.026 + 0.055 * Math.sin(o * Math.PI); } } return [Math.min(a, w * 0.56), b, c]; };
    skin(m, mat, P, (u, v) => lay(u, v, 0), 10, nr, { sh: (u) => sh * (u < 0.2 || u > 0.8 ? 1.05 : 1.35) }); if (!slept) skin(m, 'cotton', P, (u, v) => { const p = lay(u, 0, 0.014); p[2] = mix(z0 - 0.1, z0 + 0.12, v); return p; }, 10, 2, { sh: 1.05 });
  }
  for (let i = 0; i < pillows; i++) cushion(m, on(P, slept ? 0.04 : 0, T + 0.006 + i * 0.09, -l / 2 + pl * 0.62, slept ? 0.08 : 0), { w: pw, d: pl, h: 0.12 * Math.min(1, w), seed: 4 + seed % 3 * 5, dent: [0, 0, slept ? 0.055 : 0.014, Math.min(pw, pl) * 0.42], n: HI() ? 26 : LO() ? 5 : 10 });
}
// The one that they've got now: it goes up and down on two legs, there are plastic panels at both ends, wheels with a brake, and rails that fold down.
function modern(m, P, { slept = false, seed = 3, rails = [1, 1] } = {}) {
  const hi = HI(); for (const s of [-1, 1]) for (const e of [-1, 1]) wheel(m, P, s * 0.38, e * 0.86, 0.062, 0.4 * s + e); block(m, 'iron', P, 0.84, 0.05, 1.9, { b: 0.176, r: 0.012, sh: 1.5 }); for (const c of [-0.55, 0.55]) { block(m, 'chrome', P, 0.13, 0.24, 0.13, { b: 0.3, c, r: 0.01, sh: 0.9 }); block(m, 'iron', P, 0.18, 0.09, 0.18, { b: 0.235, c, r: 0.01, sh: 1.6 }); } block(m, 'wd-plastic', P, 0.9, 0.055, 2.0, { b: 0.44, r: 0.012, sh: 0.75 });
  for (const [c, y0, y1] of [[-1.03, 0.4, 0.98], [1.03, 0.4, 0.84]]) { const F = (a, b, d) => P(a, b, c + d); molded(m, 'wd-plastic', (x, y, z) => F(x, (y0 + y1) / 2 + z, y), [[-0.022, 0.93, y1 - y0 - 0.02, 0.05, 0.8], [-0.018, 0.94, y1 - y0, 0.055, 1], [0.018, 0.94, y1 - y0, 0.055, 1], [0.022, 0.93, y1 - y0 - 0.02, 0.05, 0.8]], { caps: '01', k: hi ? 4 : 2, sh: 1.25 }); for (const s of [-1, 1]) { block(m, 'black', (a, b, d) => F(a, b, d), 0.17, 0.045, 0.048, { a: s * 0.24, b: y1 - 0.07, r: 0.004, sh: 1 }); if (hi) turned(m, 'rubber', P, [[y0 - 0.02, 0.03], [y0 + 0.03, 0.03]], { a: s * 0.46, c: c + Math.sign(c) * 0.02, seg: 9, sh: 2, caps: '01' }); } }
  [-1, 1].forEach((s, i) => { const up = rails[i]; const x = s * 0.49; const y = up ? 0 : -0.3; const [c0, c1] = [-0.72, 0.22]; for (const b of [0.62, 0.74, 0.86]) line(m, P, 'chrome', [[x, b + y, c0 + 0.03], [x, b + y, c1 - 0.03]], b > 0.8 ? 0.014 : 0.009, hi ? 7 : 4, 1); for (const c of [c0, c1]) line(m, P, 'chrome', [[x, 0.42 + (up ? 0 : -0.12), c], [x, 0.6 + y, c], [x, 0.84 + y, c + (c === c0 ? 0.005 : -0.005)], [x, 0.86 + y, c + (c === c0 ? 0.03 : -0.03)]], 0.012, hi ? 7 : 4, 1); });
  bedding(m, P, 0.468, { w: 0.86, l: 1.96, h: 0.14, slept, seed, sh: 0.75 });
}
function iron(m, P, { slept = false, seed = 3, mat = 'enamel' } = {}) {
  if (HI()) ironBed(m, P, { mat, w: 0.92, l: 1.95 }); else {
    const gate = (H, c) => line(m, P, mat, [[-0.46, 0, c], [-0.46, H - 0.09, c], [-0.43, H - 0.025, c], [-0.36, H, c], [0.36, H, c], [0.43, H - 0.025, c], [0.46, H - 0.09, c], [0.46, 0, c]], 0.017, 5, 1); gate(1, -0.975); gate(0.72, 0.975); for (const a of [-0.27, -0.09, 0.09, 0.27]) for (const [H, c] of [[1, -0.975], [0.72, 0.975]]) line(m, P, mat, [[a, 0.4, c], [a, H, c]], 0.008, 3, 0.95); for (const c of [-0.975, 0.975]) line(m, P, mat, [[-0.46, 0.4, c], [0.46, 0.4, c]], 0.01, 4, 0.95); for (const s of [-1, 1]) m.box(mat, ...P(s * 0.45, 0.335, 0), 0.02, 0.05, 1.93, { sh: 0.8 });
  }
  bedding(m, P, 0.335, { slept, seed });
}
// A cot: four posts with a knob on each, bars all the way around, and one side that slides down on two rods. down: it is
function cot(m, P, { slept = false, seed = 3, down = false } = {}) {
  const hi = HI(); const [w, l, h] = [0.62, 1.12, 1.02]; const E = 'enamel'; const n = hi ? 7 : 4; for (const s of [-1, 1]) for (const e of [-1, 1]) { line(m, P, E, [[s * w / 2, 0.05, e * l / 2], [s * w / 2, h, e * l / 2]], 0.014, n, 1); turned(m, 'chrome', P, [[h - 0.004, 0.012], [h + 0.008, 0.021], [h + 0.024, 0.026], [h + 0.042, 0.018], [h + 0.048, 0.002]], { a: s * w / 2, c: e * l / 2, seg: hi ? 12 : 7, sh: 1 }); wheel(m, P, s * w / 2, e * l / 2, 0.024, s + e); }
  for (const e of [-1, 1]) { for (const b of [0.3, 0.92]) line(m, P, E, [[-w / 2, b, e * l / 2], [w / 2, b, e * l / 2]], 0.009, n, 1); for (let i = 1; i < 7; i++) line(m, P, E, [[-w / 2 + i * w / 7, 0.3, e * l / 2], [-w / 2 + i * w / 7, 0.92, e * l / 2]], 0.005, 3, 1); }
  for (const s of [-1, 1]) { const y = down && s > 0 ? -0.36 : 0; for (const b of [0.36, 0.9]) line(m, P, E, [[s * (w / 2 + 0.012), b + y, -l / 2 + 0.02], [s * (w / 2 + 0.012), b + y, l / 2 - 0.02]], 0.009, n, 1); for (let i = 1; i < 12; i++) line(m, P, E, [[s * (w / 2 + 0.012), 0.36 + y, -l / 2 + i * l / 12], [s * (w / 2 + 0.012), 0.9 + y, -l / 2 + i * l / 12]], 0.005, 3, 1); }
  m.box(E, ...P(0, 0.4, 0), w - 0.02, 0.02, l - 0.02, { sh: 0.7 }); bedding(m, P, 0.41, { w: w - 0.05, l: l - 0.05, h: 0.09, slept, seed, sh: 0.8 });
}
// From further off than anybody could count the bars.
const farBed = (m, P, kind) => {
  const b = (mat, a0, a1, b0, b1, c0, c1, sh) => { const q = (...p) => m.quad(mat, ...p.map((v) => P(...v)), { sh }); q([a0, b1, c1], [a1, b1, c1], [a1, b1, c0], [a0, b1, c0]); q([a0, b0, c0], [a0, b0, c1], [a0, b1, c1], [a0, b1, c0]); q([a1, b0, c1], [a1, b0, c0], [a1, b1, c0], [a1, b1, c1]); q([a0, b0, c1], [a1, b0, c1], [a1, b1, c1], [a0, b1, c1]); };
  if (kind === 'cots') { b('blanket', -0.28, 0.28, 0.4, 0.52, -0.3, 0.54, 0.8); b('cotton', -0.28, 0.28, 0.4, 0.55, -0.54, -0.3, 1); for (const s of [-1, 1]) for (const y of [0.36, 0.9]) m.box('enamel', ...P(s * 0.31, y, 0), 0.016, 0.018, 1.12, { sh: 1 }); for (const e of [-1, 1]) for (const [y, w] of [[0.3, 0.62], [0.92, 0.62]]) { const [p, q] = [P(-w / 2, y - 0.01, e * 0.56), P(w / 2, y + 0.01, e * 0.56)]; m.quad('enamel', p, [q[0], p[1], q[2]], q, [p[0], q[1], p[2]], { sh: 1 }); } for (const s of [-1, 1]) for (const e of [-1, 1]) m.box('enamel', ...P(s * 0.31, 0.53, e * 0.56), 0.03, 1.06, 0.03, { sh: 1 }); for (const s of [-1, 1]) for (let i = 1; i < 6; i++) m.box('enamel', ...P(s * 0.31, 0.63, -0.56 + i * 0.187), 0.01, 0.54, 0.01, { sh: 0.9 }); return; }
  const y = kind === 'now' ? 0.62 : 0.5; b('blanket', -0.47, 0.47, y - 0.24, y + 0.02, -0.36, 0.98, 0.78); b('cotton', -0.44, 0.44, y - 0.15, y + 0.005, -0.98, -0.36, 1); b('cotton', -0.3, 0.3, y, y + 0.1, -0.93, -0.58, 1.1);
  if (kind === 'now') { for (const [c, h] of [[-1.03, 0.98], [1.03, 0.84]]) b('wd-plastic', -0.47, 0.47, 0.4, h, c - 0.02, c + 0.02, 1.2); b('iron', -0.42, 0.42, 0.15, 0.2, -0.95, 0.95, 1.3); for (const s of [-1, 1]) for (const v of [0.74, 0.86]) m.box('chrome', ...P(s * 0.49, v, -0.25), 0.02, 0.022, 0.94, { sh: 1 }); return; }
  for (const [H, c] of [[1, -0.975], [0.7, 0.975]]) { const q = (a0, b0, a1, b1) => m.quad('enamel', P(a0, b0, c), P(a1, b0, c), P(a1, b1, c), P(a0, b1, c), { sh: 0.95 }); q(-0.477, 0, -0.443, H - 0.03); q(0.443, 0, 0.477, H - 0.03); q(-0.45, H - 0.035, 0.45, H); for (const a of [-0.27, -0.09, 0.09, 0.27]) q(a - 0.008, 0.4, a + 0.008, H); }
};
const MADE = { now: modern, iron, cots: cot };
export const bed = (G, kind, o = {}) => { const n = make(); MADE[kind](n, at(0, 0, 0), o); const near = G.mesh(n); if (o.slept || o.down) return { near, far: near }; const f = mesh(); farBed(f, at(0, 0, 0), kind); return { near, far: G.mesh(f) }; };
// The chart, on its hook on the end of a bed. y: the bar that it's hanging from, and c: how far that is from the middle.
export function board(G, y = 0.8, k = 1) { const m = make(); const P = at(0, 0, 0, 0, 0, 0, k); const [w, h] = [0.24, 0.34]; block(m, 'wood', P, w, h, 0.008, { b: y - h / 2 - 0.02, c: 0.03, r: 0.002, sh: 1.1 }); m.quad('wd-chart', P(-0.11, y - 0.35, 0.0355), P(0.11, y - 0.35, 0.0355), P(0.11, y - 0.055, 0.037), P(-0.11, y - 0.055, 0.037), { uv: [0, 0, 1, 1], sh: 1.25 }); block(m, 'chrome', P, 0.1, 0.035, 0.012, { b: y - 0.042, c: 0.042, r: 0.003, sh: 1 }); for (const s of [-1, 1]) tubeOf(m, 'iron', P, [[s * 0.08, y - 0.03, 0.03], [s * 0.08, y + 0.012, 0.028], [s * 0.08, y + 0.02, 0.008], [s * 0.08, y + 0.008, -0.012]], 0.003, { n: 4, sh: 2.4 }); return G.mesh(m); }

// ── what's standing around ──
export const chairAt = (G, kind) => { const m = make(); if (LO()) { const [P, w] = [at(0, 0, 0), kind === 'now' ? 'iron' : 'wood']; block(m, 'wood', P, 0.42, 0.03, 0.4, { b: 0.45, sh: 1.5 }); for (const a of [-0.19, 0.19]) { block(m, w, P, 0.03, 0.44, 0.03, { a, b: 0.22, c: 0.17, sh: 1.2 }); block(m, w, P, 0.03, 0.88, 0.03, { a, b: 0.44, c: -0.18, sh: 1.2 }); } for (const b of [0.6, 0.72, 0.84]) block(m, 'wood', P, 0.36, 0.06, 0.018, { b, c: -0.18, sh: 1.4 }); } else if (kind === 'now') chairOpen(m, at(0, 0, 0), 1); else chair(m, 0, 0, 0, 0, 1, 'wood', 1.4); return G.mesh(m); };
export function locker(m, P, old = false) { // what's next to a bed. Its back's to -c, and it's 0.8 high
  const mat = old ? 'enamel' : 'wd-plastic'; const [w, h, d] = [0.4, old ? 0.74 : 0.7, 0.4]; const y0 = old ? 0.12 : 0.11; if (old) for (const s of [-1, 1]) for (const e of [-1, 1]) line(m, P, 'enamel', [[s * 0.18, 0, e * 0.18], [s * 0.18, h, e * 0.18]], 0.012, 5, 1); else for (const s of [-1, 1]) for (const e of [-1, 1]) wheel(m, P, s * 0.16, e * 0.16, 0.04, s * 2 + e);
  block(m, mat, P, w, h - y0, d, { b: (h + y0) / 2, r: 0.008, sh: 1 }); block(m, old ? 'white' : 'wood', P, w + 0.04, 0.025, d + 0.04, { b: h + 0.012, r: 0.006, sh: old ? 1.1 : 1.4 }); block(m, 'black', P, w - 0.02, 0.008, 0.002, { b: h - 0.17, c: d / 2 + 0.0008, r: 0.0004, sh: 1 }); for (const y of [h - 0.09, h - 0.3]) block(m, 'chrome', P, 0.1, 0.014, 0.018, { b: y, c: d / 2 + 0.012, r: 0.004, sh: 1 });
}
export const LOCK = { now: 0.725, iron: 0.765 };
export function tableOver(m, P) { // it goes over the bed from one side, on wheels. The post's at 0, and the bed's at +c
  for (const s of [-1, 1]) { block(m, 'iron', P, 0.045, 0.03, 0.66, { a: s * 0.17, b: 0.08, c: 0.3, r: 0.008, sh: 1.6 }); for (const c of [0.02, 0.58]) wheel(m, P, s * 0.17, c, 0.026, s + c); } block(m, 'iron', P, 0.34, 0.03, 0.05, { b: 0.08, r: 0.008, sh: 1.6 }); block(m, 'chrome', P, 0.05, 0.72, 0.05, { b: 0.45, r: 0.008, sh: 0.9 }); block(m, 'iron', P, 0.06, 0.028, 0.5, { b: 0.805, c: 0.2, r: 0.006, sh: 1.5 });
  block(m, 'wood', P, 0.42, 0.024, 0.86, { b: 0.831, c: 0.36, r: 0.008, sh: 1.5 }); for (const e of [-0.07, 0.79]) block(m, 'wd-plastic', P, 0.42, 0.034, 0.014, { b: 0.836, c: e, r: 0.004, sh: 1 });
}
export const TABLETOP = 0.843;
export function drip(m, P, full = 0.7) { // a stand on five wheels, with a bag on it
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; line(m, P, 'chrome', [[0, 0.11, 0], [Math.cos(a) * 0.24, 0.085, Math.sin(a) * 0.24]], 0.012, 6, 1); wheel(m, P, Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0.03, a); } line(m, P, 'chrome', [[0, 0.09, 0], [0, 1.95, 0]], 0.012, 8, 1); turned(m, 'rubber', P, [[1.2, 0.02], [1.21, 0.026], [1.27, 0.026], [1.28, 0.02]], { seg: 8, sh: 2 }); for (const s of [-1, 1]) line(m, P, 'chrome', [[0, 1.95, 0], [s * 0.1, 1.96, 0], [s * 0.12, 1.985, 0], [s * 0.135, 1.965, 0]], 0.006, 5, 1);
  skin(m, 'ice', P, (u, v) => { const t = u * TAU; const k = Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.62 + 0.24); return [0.12 + Math.cos(t) * 0.055 * k, 1.68 + v * 0.27, Math.sin(t) * 0.02 * k]; }, 12, 8, { round: true, sh: (u, v) => (v < full ? 1.2 : 0.7) }); line(m, P, 'ice', [[0.12, 1.685, 0], [0.12, 1.6, 0], [0.11, 1.35, 0.03], [0.05, 0.95, 0.1], [0.06, 0.75, 0.2]], 0.0035, 4, 1.2);
}
// What's hanging next to a bed that hasn't been drawn: pushed back to the wall, and its rail goes all the way around the bed, up under the ceiling.
export function railAt(m, R, s, z, { shut = false } = {}) {
  const [x0, x1, Y] = [s * (R.half - 0.02), s * (R.half - 2.4), 2.36]; const B = R.pitch / 2 - 0.02; const pts = [[x0, Y, z + B], [x1 + s * 0.25, Y, z + B], [x1 + s * 0.07, Y, z + B - 0.07], [x1, Y, z + B - 0.25], [x1, Y, z - B + 0.25], [x1 + s * 0.07, Y, z - B + 0.07], [x1 + s * 0.25, Y, z - B], [x0, Y, z - B]]; cord(m, 'enamel', pts, 0.011, { n: 5, sh: 1.1 }); for (const [x, zz] of [[x1, z + B - 0.3], [x1, z - B + 0.3], [(x0 + x1) / 2, z - B]]) cord(m, 'enamel', [[x, Y, zz], [x, R.high, zz]], 0.005, { n: 4, sh: 1 });
  const w = HI() ? 8 : 5; if (!shut && LO()) skin(m, 'cotton', at(0, 0, 0), (u, v) => [mix(x0, x0 - s * 0.42, u), mix(Y - 0.02, 0.32, v), z - B + 0.05 * Math.sin(u * 20)], 12, 1, { sh: (u) => 0.65 + 0.2 * Math.sin(u * 20) }); else if (!shut) curtain(m, [x0, z - B], [x0 - s * 0.42, z - B], 0.32, Y - 0.02, { waves: w, deep: 0.075, sh: 0.8, mat: 'cotton', seed: Math.round(z * 3) });
}
// Drawn all the way along the foot of a bed and back to the wall on both sides. lit: 0 (it's dark in there) or the name of a picture with the light on it from behind
export function drawnAt(G, R, s, z, { lit = null, sides = true, n = 26 } = {}) {
  const m = make(); const X = s * (R.half - 2.4); const B = R.pitch / 2 - 0.02; const [y0, y1] = [0.32, 2.34]; const mat = lit || 'cotton'; if (LO()) n = 12; const nu = HI() ? n * 4 : n * 2; const wave = (u, v) => 0.05 * (0.5 + 0.5 * v) * Math.cos(u * n * TAU) + 0.02 * Math.sin(u * TAU * 3 + 1.2) * v;
  skin(m, mat, at(0, 0, 0), (u, v) => [X + wave(u, v), mix(y1, y0, v), z + mix(B, -B, s > 0 ? 1 - u : u)], nu, 5, { sh: (u) => (lit ? 0.95 : 0.85) * (0.78 + 0.22 * Math.cos(u * n * TAU) * -s), uv: lit ? (u, v) => [s > 0 ? 1 - u : u, 1 - v] : null });
  if (sides) for (const e of [-1, 1]) skin(m, lit ? 'wd-lit' : 'cotton', at(0, 0, 0), (u, v) => [mix(X + s * 0.1, s * R.half, u), mix(y1, y0, v), z + e * B + wave(u * 0.8, v) * 0.8], Math.round(nu * 0.8), 4, { sh: (u) => (lit ? 0.8 - 0.3 * u : 0.8) * (0.8 + 0.2 * Math.cos(u * n * 0.8 * TAU)) }); return G.mesh(m);
}
// A cloth with a lamp behind it, and somebody's coat on a chair in there: it looks like somebody sitting. x goes from the left as she sees it.
export const litCloth = () => { stuff('wd-lit', { m: 1, n: 64, mode: 1, f: (u, v) => 0.6 + 0.12 * (nz(u, v) - 0.5) }); return drawn('wd-sitting', 256, 256, (g) => { const r = g.createRadialGradient(150, 110, 10, 140, 130, 190); r.addColorStop(0, '#fff'); r.addColorStop(0.35, '#bdbdbd'); r.addColorStop(1, '#4a4a4a'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(88, 190, 88, 66); g.translate(-58, 0); for (const [b, a] of [[9, 0.25], [5, 0.35], [0, 0.85]]) { g.strokeStyle = g.fillStyle = `rgba(0,0,0,${a})`; g.lineWidth = b * 2; g.beginPath(); g.moveTo(66, 256); g.lineTo(64, 160); g.quadraticCurveTo(66, 118, 88, 112); g.quadraticCurveTo(84, 84, 106, 82); g.quadraticCurveTo(128, 84, 124, 112); g.quadraticCurveTo(146, 118, 148, 166); g.lineTo(174, 178); g.lineTo(176, 256); g.closePath(); g.fill(); if (b) g.stroke(); } }, { mode: 1 }); };
export const coatOn = (m, x, z, ry) => coat(m, x - Math.sin(ry) * 0.23, 0.9, z - Math.cos(ry) * 0.23, ry + Math.PI, { sh: 0.55, k: 0.72 }); // over the back of a chair
// A lamp on a bedside table: a foot, a stem, and a shade that's lit or isn't.
export function lampOn(G, lit, k = 1) { const m = make(); const P = at(0, 0, 0, 0, 0, 0, k); turned(m, 'enamel', P, [[0, 0.07], [0.012, 0.07], [0.02, 0.05], [0.028, 0.012], [0.16, 0.01]], { seg: 14, sh: 1, caps: '0' }); turned(m, lit ? 'wd-glow' : 'enamel', P, [[0.15, 0.1], [0.25, 0.062]], { seg: 16, sh: lit ? 0.92 : 0.9 }); turned(m, lit ? 'wd-glow' : 'black', P, [[0.151, 0.098], [0.151, 0.001]], { seg: 16, sh: 1 }); return G.mesh(m, lit ? { cast: false } : {}); }
export const pend = (G, lit, o) => { const m = make(); pendant(m, at(0, 0, 0), { bulb: lit ? 'glow' : 'gray', ...o }); return G.mesh(m, { cast: false }); };
// Four flat lamps in the ceiling of today's ward, and the globe in the one with the cots.
export const panel = (G, lit) => { const m = make(); m.box('wd-plastic', 0, -0.005, 0, 1.24, 0.012, 0.64, { sh: 0.8, faces: 'nsewb' }); m.quad(lit ? 'wd-glow' : 'wd-dim', [-0.58, -0.013, -0.28], [0.58, -0.013, -0.28], [0.58, -0.013, 0.28], [-0.58, -0.013, 0.28], { sh: lit ? 1 : 0.35 }); return G.mesh(m, { cast: false }); };
export const globe = (G, lit) => { const m = make(); turned(m, 'enamel', at(0, 0, 0), [[0, 0.06], [-0.02, 0.05], [-0.03, 0.02], [-0.2, 0.012]], { seg: 12, sh: 1 }); turned(m, lit ? 'wd-glow' : 'wd-dim', at(0, 0, 0), [[-0.2, 0.04], [-0.23, 0.09], [-0.3, 0.12], [-0.37, 0.09], [-0.41, 0.03], [-0.415, 0.001]], { seg: 16, sh: lit ? 1 : 0.7 }); return G.mesh(m, { cast: false }); };
// Slippers: a sole, and a piece of felt over the toes. Side by side, with their toes to +c.
export function slippers(G) { const m = make(); for (const s of [-1, 1]) { const P = on(at(0, 0, 0), s * 0.065, 0, 0, s * 0.06); const W = (v) => 0.044 - 0.012 * Math.cos(v * Math.PI * 2 + 0.6) - 0.02 * Math.max(0, v - 0.82) / 0.18 - 0.02 * Math.max(0, 0.1 - v) / 0.1; skin(m, 'felt', P, (u, v) => [(u - 0.5) * 2 * W(v), 0.016 + 0.004 * Math.cos((u - 0.5) * 5), (v - 0.5) * 0.25], 8, 12, { sh: 1.9 }); skin(m, 'rubber', P, (u, v) => { const t = v < 0.5 ? v * 2 : 2 - v * 2; return [(v < 0.5 ? 1 : -1) * W(t) * 1.03, u * 0.016, (t - 0.5) * 0.254]; }, 1, 24, { sh: 1.4 }); skin(m, 'felt', P, (u, v) => { const t = u * Math.PI; const z = mix(-0.005, 0.124, v); const w = W(z / 0.25 + 0.5) * 1.05; return [Math.cos(t) * w, 0.012 + Math.sin(t) ** 0.7 * (0.062 - 0.034 * v ** 1.6), z]; }, 12, 8, { sh: (u, v) => (v < 0.13 ? 2.2 : 1.25) }); } return G.mesh(m); }
// A card that's been folded, so that it stands up by itself. The writing's on +c.
export const noteOn = (G) => { const m = make(); const P = at(0, 0, 0); const F = (a, t) => P(a, t * 0.2, 0.05 * (1 - t)); const B = (a, t) => P(a, t * 0.2, -0.05 * (1 - t)); for (const [f, a] of [[F, 0.1], [B, -0.1]]) m.quad('white', f(-a, 0), f(a, 0), f(a, 1), f(-a, 1), { sh: 1.3 }); for (let i = 0; i < 6; i++) { const t = 0.82 - i * 0.12; const w = i ? 0.16 - 0.05 * h2(i, 2, 3) : 0.1; const L = (a, u) => { const p = F(a, u); p[2] += 0.0012; return p; }; m.quad('ink', L(-0.08, t), L(-0.08 + w, t), L(-0.08 + w, t + 0.045), L(-0.08, t + 0.045), { sh: 1 }); } return G.mesh(m); };
// A few small things for the tops of the lockers. Each of them's a mesh of its own.
export function things(G) {
  const O = at(0, 0, 0); const one = (f) => { const m = make(); f(m); return G.mesh(m); }; const seg = 12;
  return [one((m) => tumbler(m, O, { full: 0.8 })), one((m) => mug(m, O)), one((m) => { turned(m, 'white', O, [[0, 0.02], [0.012, 0.034], [0.035, 0.041], [0.06, 0.034], [0.085, 0.021], [0.1, 0.014], [0.106, 0.004]], { seg, sh: 0.9 }); cord(m, 'dark', [[0, 0.1, 0], [0.006, 0.13, 0]], 0.002, { n: 4 }); }), one((m) => { book(m, on(O, 0, 0, 0, 0.3), 0.13, 0.026, 0.19); book(m, on(O, 0.004, 0.026, 0, 0.1), 0.11, 0.018, 0.16, { kind: 1 }); }),
    one((m) => { turned(m, 'chrome', O, [[0, 0.03], [0.004, 0.034], [0.09, 0.03], [0.14, 0.02], [0.15, 0.022]], { seg, sh: 1 }); for (let i = 0; i < 3; i++) { const t = i * 2.1; const [x, z] = [Math.cos(t) * 0.05, Math.sin(t) * 0.05]; cord(m, 'dark', [[0, 0.12, 0], [x * 0.5, 0.24, z * 0.5], [x, 0.32, z]], 0.003, { n: 4, sh: 2 }); if (!HI()) turned(m, 'white', on(O, x, 0, z), [[0.325, 0.01], [0.332, 0.036], [0.342, 0.02], [0.348, 0.002]], { seg: 7, sh: 1.1 }); else for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; m.pad('white', x + Math.cos(a) * 0.026, 0.335, z + Math.sin(a) * 0.026, 0.03, 0.012, 0.03, { r: 0.006, sh: 1 }); } if (HI()) m.pad('straw', x, 0.342, z, 0.02, 0.014, 0.02, { r: 0.006, sh: 1 }); } }), one((m) => { for (const x of [-0.035, 0.035]) turned(m, 'chrome', O, [[0.02, 0.026], [0.026, 0.026], [0.026, 0.022], [0.02, 0.022]], { a: x, seg, sh: 1.2 }); m.box('chrome', 0, 0.023, 0, 0.02, 0.004, 0.004, { sh: 1.4 }); for (const x of [-0.06, 0.06]) m.box('chrome', x, 0.022, -0.05, 0.004, 0.004, 0.1, { sh: 1.2 }); })];
}
// The trolley: two trays with a rim on four wheels, and a cup on it with a label.
export function trolleyAt(G) {
  const m = make(); const P = at(0, 0, 0); const tube = (p, r = 0.012) => cord(m, 'chrome', p, r, { n: 7, sh: 1.1 }); for (const s of [-1, 1]) for (const e of [-1, 1]) { tube([[s * 0.24, 0.12, e * 0.4], [s * 0.24, 0.93, e * 0.4]]); caster(m, s * 0.24, e * 0.4, 0.05, 1.5 + s * 0.2); } for (const e of [-1, 1]) tube([[-0.24, 0.93, e * 0.4], [0.24, 0.93, e * 0.4]]); for (const s of [-1, 1]) tube([[s * 0.24, 0.93, -0.4], [s * 0.24, 0.93, 0.4]]);
  for (const y of [0.3, 0.8]) { block(m, 'enamel', P, 0.5, 0.014, 0.84, { b: y, r: 0.003, sh: 1.1 }); for (const s of [-1, 1]) block(m, 'enamel', P, 0.008, 0.045, 0.84, { a: s * 0.246, b: y + 0.022, r: 0.002, sh: 1 }); for (const e of [-1, 1]) block(m, 'enamel', P, 0.5, 0.045, 0.008, { b: y + 0.022, c: e * 0.416, r: 0.002, sh: 1 }); }
  kettle(m, at(-0.08, 0.807, -0.24, 0.5)); for (let i = 0; i < 4; i++) mug(m, at(-0.13 + (i % 2) * 0.12, 0.807, 0.3 - Math.floor(i / 2) * 0.12 + 0.02, i * 2)); for (let i = 0; i < 4; i++) m.pad('cotton', 0, 0.33 + i * 0.045, -0.1 + 0.004 * i, 0.38 - i * 0.004, 0.04, 0.46, { r: 0.018, sh: 1.05 }); return G.mesh(m);
}
export const cupOf = (G) => { const m = make(); mug(m, at(0, 0, 0, 0.8), { full: 0.86 }); m.quad('white', [-0.055, 0.004, 0.06], [0.055, 0.004, 0.06], [0.055, 0.05, 0.052], [-0.055, 0.05, 0.052], { sh: 1.3 }); m.quad('wd-label', [-0.05, 0.007, 0.0605], [0.05, 0.007, 0.0605], [0.05, 0.047, 0.0535], [-0.05, 0.047, 0.0535], { uv: [0, 0, 1, 1], sh: 1.3 }); return G.mesh(m); };
// A mobile: a wire cross, and rabbits and stars on strings. It hangs from 0 and turns around its own middle.
export function mobile(G) { const m = make(); const P = at(0, 0, 0); cord(m, 'iron', [[0, 0, 0], [0, -0.26, 0]], 0.0022, { n: 4, sh: 2 }); turned(m, 'wood', P, [[-0.26, 0.004], [-0.265, 0.03], [-0.285, 0.03], [-0.29, 0.004]], { seg: 10, sh: 1.6 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; const [c, s] = [Math.cos(a), Math.sin(a)]; const l = 0.2; const d = -0.48 - 0.05 * (i % 2); cord(m, 'wood', [[0, -0.275, 0], [c * l, -0.265, s * l]], 0.005, { n: 5, sh: 1.6 }); cord(m, 'white', [[c * l, -0.265, s * l], [c * l, d + 0.06, s * l]], 0.0014, { n: 3, sh: 1 }); const Q = on(P, c * l, d, s * l, -a); const flatOf = (pts, mat = 'white') => { for (const e of [-1, 1]) for (let k = 0; k < pts.length; k++) { const [p, q] = [pts[k], pts[(k + 1) % pts.length]]; const v = [[0, 0], p, q].map(([x, y]) => Q(x, y, e * 0.004)); m.tri(mat, ...v, [0, 0], [0.01, 0], [0, 0.01], 1.2, null); } }; const poly = (n, f) => Array.from({ length: n }, (_, k) => { const t = k / n * TAU; const r = f(k, t); return [Math.sin(t) * r, Math.cos(t) * r]; }); if (i % 2) flatOf(poly(10, (k) => (k % 2 ? 0.024 : 0.056))); else { flatOf(poly(14, (k, t) => 0.042 + 0.045 * Math.exp(-(((Math.abs(t > Math.PI ? t - TAU : t) - 0.42) / 0.2) ** 2)))); } } return G.mesh(m, { cast: false }); }
export { stove, casement, heater, sub, lining, doorway, drawn };

// ── what's been drawn ──
// Animals that go around the room with the cots: a duck, a bear, a rabbit, an elephant. Two of them in each bay.
function frieze(g, W, H) {
  g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, W, H); g.fillStyle = '#8a8a8a'; g.fillRect(0, H - 18, W, 18); const E = (x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); }; g.fillStyle = '#141414';
  E(64, 78, 34, 22); E(94, 48, 15, 14); g.beginPath(); g.moveTo(106, 46); g.lineTo(124, 52); g.lineTo(106, 56); g.fill(); g.beginPath(); g.moveTo(34, 70); g.lineTo(18, 52); g.lineTo(46, 64); g.fill(); g.fillRect(56, 96, 5, 14); g.fillRect(72, 96, 5, 14);
  E(192, 76, 24, 28); E(192, 38, 18, 17); E(178, 24, 7, 7); E(206, 24, 7, 7); E(180, 104, 9, 7); E(204, 104, 9, 7); E(166, 68, 7, 16, 0.5); E(218, 68, 7, 16, -0.5);
  E(320, 82, 24, 24); E(326, 50, 15, 14); E(318, 24, 5, 18, -0.1); E(333, 24, 5, 18, 0.12); E(296, 90, 8, 8); E(334, 104, 12, 6);
  E(446, 66, 38, 26); E(486, 54, 18, 18); E(474, 52, 12, 17); g.lineWidth = 9; g.strokeStyle = '#141414'; g.beginPath(); g.moveTo(498, 58); g.quadraticCurveTo(508, 80, 500, 96); g.stroke(); for (const x of [416, 434, 456, 472]) g.fillRect(x, 82, 11, 28);
  g.fillStyle = '#eee'; for (const [x, y] of [[98, 45], [186, 36], [198, 36], [331, 47], [490, 50]]) E(x, y, 2.4, 2.4);
}
// The one with the big ears, in bed (somebody who's about five drew it with a crayon). It's like the ones in the treasure hunt, and the bed's got her number on it.
function drawing(g, W, H) {
  g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, W, H); const wob = (x, y, t) => [x + 5 * (nz(x / 90 + t, y / 70) - 0.5) + 2, y + 5 * (nz(y / 90, x / 80 + t) - 0.5)]; g.lineCap = g.lineJoin = 'round';
  const wax = (pts, w = 5, v = 12) => { for (let t = 0; t < 2; t++) { g.strokeStyle = `rgba(${v},${v},${v},${t ? 0.55 : 0.95})`; g.lineWidth = w * (t ? 0.7 : 1); g.beginPath(); for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k <= 6; k++) { const [x, y] = wob(mix(pts[i][0], pts[i + 1][0], k / 6) + t * 1.7, mix(pts[i][1], pts[i + 1][1], k / 6) - t, t * 0.13); if (i || k) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); } }; const oval = (x, y, a, b, f = 0, e = TAU * 1.05) => Array.from({ length: 19 }, (_, i) => [x + a * Math.cos(f + (e - f) * i / 18), y + b * Math.sin(f + (e - f) * i / 18)]);
  // The bed, from the side, with somebody in it. The blanket's been gone over again and again.
  wax([[30, 108], [30, 214]], 7); wax([[226, 140], [226, 214]], 7); wax([[30, 178], [226, 178]], 7); wax([[84, 134], [226, 142]], 6); const s = []; for (let i = 0; i < 24; i++) s.push([88 + i * 5.8, i % 2 ? 174 : 142 + (i % 4)]); wax(s, 5, 60); wax(oval(52, 156, 22, 13), 4);
  wax(oval(62, 134, 22, 20), 5); wax([[48, 118], [40, 84], [54, 70], [62, 92], [58, 114]], 5); wax([[72, 116], [84, 82], [98, 82], [92, 106], [78, 122]], 5); for (const x of [54, 70]) wax(oval(x, 132, 5, 4, 0.2, Math.PI - 0.2), 4); wax(oval(62, 143, 5, 3, 0.2, Math.PI - 0.2), 4);
  g.fillStyle = '#d8d8d8'; g.fillRect(166, 186, 56, 30); g.fillStyle = 'rgba(12,12,12,.95)'; wax([[132, 192], [146, 190], [144, 202], [132, 214], [148, 214]], 5); wax([[160, 190], [161, 215]], 5); wax([[176, 190], [174, 204], [192, 204]], 5); wax([[188, 192], [188, 216]], 5);
  wax(oval(206, 40, 17, 17), 5); for (let i = 0; i < 9; i++) wax([[20 + i * 17, 22 + (i * 37) % 40], [17 + i * 17, 32 + (i * 37) % 40]], 3, 40); wax([[8, 216], [248, 217]], 5);
}
