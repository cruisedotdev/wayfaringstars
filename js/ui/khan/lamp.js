// The dark one that she carries a lamp through (docs/khan/HORROR11.md). It's one long piece for maze.js, made of sections, and it's never the same twice.
//
//   carry(G, o)          o: { seed, dark }. dark: true or false says how it ends, and without it it's left to chance
//   lampPlan(rand, o)    what's in it, before any of it's built. o: { dark, soft }. soft: the gentle one
//                        → { doors: [{ kind, matter }], cells: [[part, ...], ...], off, rooms, dark, meters, secs }
//
// A cell is everything between one door and the next one. Only the one she's in is drawn, and whatever she can see from it through an open door.
// kind: 'both' (it takes both hands) | 'ajar' (she pushes it with the lamp in her hand) | 'wide'
// matter: 'open' (another door's open a little when she turns around) | 'hush' (the building stops while the lamp's down) | 'dark' (it shuts with the lamp behind it)
//
// The lamp stays where she put it. A door never shuts behind her unless the lamp's in her hand, so she can always go back for it, and she can always go on without it.
// The only one that does is the next to last door, on some of the runs. After that there's one door left, with a line of light under it.
import { mat4 } from './gl.js';
import { mesh, seeded, chair, tableAt, bucket, dormDoor, doorway, shoes } from './places.js';
import { ring, cord, coat, limb, at as spot } from './models.js';
import { extinguisher, cubby, locker, wallClock, basin } from './fixtures.js';
import { sash, drape } from './school.js';
import { leaf, lining, DW, DH } from './halls.js';
import { INDOORS, behind, across, jambs, tube } from './odd.js';
import { move, join, back } from './maze.js';
import { snd } from './snd.js';
import { gentle, clamp, ease, bearing, dist, panOf, free } from './view.js';

const [W, H, T] = [1.1, 2.5, 0.1]; const LOW = ['wood', 0.95]; const PI = Math.PI; const mix = (a, b, k) => a + (b - a) * k;
// The storeroom: how wide it is, where the rows of chairs are, and how much room there is to get past the end of one.
const ST = { w: 3.1, len: 8.3, rows: [-2.05, -4.15, -6.25], deep: 0.92, gap: 1.12 };
const storeWay = (s) => { const X = s * (ST.w - ST.gap / 2); const mid = [ST.rows[0] + 1.05, ...ST.rows.map((z) => z - 1.05)]; return [[0, mid[0]], ...ST.rows.flatMap((_, i) => { const x = i % 2 ? -X : X; return [[x, mid[i]], [x, mid[i + 1]]]; }), [0, mid[3]], [0, -ST.len]]; };
const along = (l) => l.reduce((t, p, i) => t + (i ? Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : Math.hypot(...p)), 0);
const FOOT = [0.28, 0.17]; // how deep a stair is, and how high

// ───────────────────────── what's in it ─────────────────────────
export function lampPlan(rand = Math.random, { dark = null, soft = false } = {}) {
  const int = (a, b) => a + Math.floor(rand() * (b - a + 1)); const one = (l) => l[Math.floor(rand() * l.length)]; const some = (n, l) => { const q = [...l]; for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return q.slice(0, n); };
  const out = !soft && (dark ?? rand() < 0.4); const n = soft ? int(3, 4) : one([4, 5, 5, 6, 6]); const off = soft ? [] : out && n === 4 ? [one(['open', 'hush']), 'less'] : some(rand() < 0.5 ? 2 : 3, ['open', 'hush', 'less']); const rooms = some(n > 4 && rand() < 0.4 ? 2 : 3, ['stairs', 'store', 'big', 'coats']); const least = soft ? mix(58, 72, rand()) : mix(93, n > 4 ? 106 : 96, rand()); const near = rand() < 0.45; let more = Array.from({ length: n }, () => 0);
  for (;;) {
    // The doors. The last one's always shut, and so is the one before it when that's where the lamp stays.
    const doors = Array.from({ length: n }, (_, i) => ({ kind: i === n - 1 || (out && i === n - 2) || rand() < 0.55 ? 'both' : 'ajar', matter: null })); if (rand() < 0.6) doors[int(0, n - (out ? 3 : 2))].kind = 'wide';
    const k = doors.map((d) => d.kind); if (!k.includes('ajar') || k.filter((q) => q === 'both').length < 2 || k.some((q, i) => q === k[i + 1] && q === k[i + 2])) continue;
    if (out) doors[n - 2].matter = 'dark'; const put = some(n, doors.map((_, i) => i)).filter((i) => i < n - 1 && k[i] === 'both' && !doors[i].matter); const want = off.filter((q) => q !== 'less');
    if (put.length < want.length) continue; want.forEach((q, i) => { doors[put[i]].matter = q; }); const o = doors.findIndex((d) => d.matter === 'open'); const short = near && o > 0 && k[o - 1] === 'both' ? o : -1; // one short corridor, and she can see the door that she came in by from the other end of it
    // The rooms, no more than one of them between two doors, and then corridors with corners in them until it's long enough.
    const where = some(n, doors.map((_, i) => i)).filter((i) => i !== short && !(out && i === n - 1)); const at = {}; let bad = false; for (const q of rooms) { const i = where.findIndex((c) => !(q === 'big' && doors[c].matter === 'open')); if (i < 0) { bad = true; break; } at[where.splice(i, 1)[0]] = q; } if (bad) continue;
    let h = 0;
    const cells = doors.map((d, c) => {
      const l = []; const run = (a, b, o = {}) => l.push({ what: 'run', len: +mix(a, b, rand()).toFixed(2), ...o }); const turn = () => { const dir = h ? -h : one([-1, 1]); h += dir; l.push({ what: 'turn', dir }); }; const straight = () => { if (h) { run(2.4, 4.5); turn(); } }; const room = at[c];
      if (out && c === n - 1) { run(8.4, 11.6, { bare: true }); return l; } if (c === short) { run(4.4, 6.2); return l; }
      for (let i = 0; i < more[c]; i++) { run(3.4, 6.4); turn(); run(3.2, 6.2); turn(); }
      if (room === 'stairs') { run(2.6, 5); l.push({ what: 'stairs', up: rand() < 0.5, n: int(8, 10) }); run(3.4, 5); } else if (room === 'store') { straight(); run(1.8, 3.6); l.push({ what: 'store', s: one([-1, 1]) }); run(3.4, 4.6); } else if (room === 'big') { straight(); run(1.8, 3.6); l.push({ what: 'big', len: int(18, 22), s: one([-1, 1]) }); } else if (room === 'coats') { run(2.4, 4.4); turn(); run(5, 6.4, { coats: one([-1, 1]) }); turn(); run(3.4, 5); } else { run(3.6, 6.4); if (rand() < 0.65) { turn(); run(3.4, 6.2); } }
      return l;
    });
    const all = cells.flat(); const count = (w) => all.filter((p) => p.what === w).length; const meters = all.reduce((t, p) => t + (p.len || (p.what === 'turn' ? 1.9 : p.what === 'stairs' ? 1.1 + p.n * FOOT[0] : along(storeWay(1)))), 0) + n * T;
    // Somebody who walks, and who has to turn around for the lamp. The bot doesn't have to look for anything, and it's about 15 seconds faster.
    const secs = 3 + meters / 1.78 + 2 * count('store') + doors.reduce((t, d, i) => t + (d.kind === 'both' ? (d.matter === 'dark' ? 5 : i === n - 1 ? 3.8 : 6) : d.kind === 'ajar' ? 0.4 : 0), 0); if (secs < least) { const l = more.map((q, i) => i).slice(0, out ? -1 : n); const low = Math.min(...l.map((i) => more[i])); if (low < 3) more[one(l.filter((i) => more[i] === low))] += 1; continue; } if (secs > least + 11) { more = more.map(() => 0); continue; }
    // What's standing in the corridors. It's never the same thing twice in a row, and none of it matters.
    let see = null; for (const l of cells) { const beams = rand() < 0.4; const win = rand() < 0.45 ? one([-1, 1]) : 0; for (const p of l) { if (p.what === 'run') { p.beams = beams; if (!p.bare) p.win = win; } if (p.what === 'turn') p.see = see = one(['window', 'curtain', 'curtain', 'door', 'board', 'basin', 'stand', 'clock', null].filter((q) => q !== see)); } }
    let was = null; for (const p of all) if (p.what === 'run' && !p.coats && !p.bare && p.len > 2.9) { p.thing = one(['chair', 'bucket', 'cubby', 'lockers', 'table', 'shoes', 'put out', 'clock', 'ladder', 'boxes', 'chairs'].filter((q) => q !== was)); was = p.thing; p.side = one([-1, 1]); p.seed = int(1, 999); } { const p = cells[0][0]; p.side = -1; p.start = true; } // the lamp's standing on the other side of that one
    // Which door it is that's open: one down the side, or the one that she came in by, if she can see it from there.
    cells.forEach((l, c) => { if (doors[c].matter !== 'open') return; const p = l[l.length - 1]; if (c === short) p.last = true; else p.real = { s: one([-1, 1]), z: +(-p.len + mix(1.75, 2.2, rand())).toFixed(2) }; });
    return { doors, cells, off, rooms, dark: out, meters: +meters.toFixed(1), secs: +secs.toFixed(1) };
  }
}

// ───────────────────────── what it's made of ─────────────────────────
// All of them start at 0, 0 and go toward -z, the same as a whole piece does. first, last: there's a door at that end of it, and not only an opening.
const quad4 = (m, mat, a, b, y0, y1, sh = 1) => m.quad(mat, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], { sh });
// A wall from a to b, with the wood going halfway up it. n: the way it faces. cuts: the doors in it, [from, to, is there a hole], in meters from a.
function wall(m, a, b, n, { h = H, cuts = [] } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const P = (t, d = 0) => [a[0] + (b[0] - a[0]) * t / L + n[0] * d, a[1] + (b[1] - a[1]) * t / L + n[1] * d]; const x = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]); const q = [...cuts].sort((u, v) => u[0] - v[0]); let t = 0;
  for (const [u, v, hole] of [...q.filter((c) => c[2]), [L, L]]) { if (u - t > 0.001) { quad4(m, 'wood', P(t), P(u), 0, 0.95, [0.7, 0.7, 1, 1]); quad4(m, 'plaster', P(t), P(u), 0.95, h, [1, 1, 0.8, 0.8]); } if (hole) quad4(m, 'plaster', P(u), P(v), DH, h, [1, 1, 0.8, 0.8]); t = v; }
  t = 0; for (const [u, v] of [...q, [L, L]]) { if (u - t > 0.02) for (const [y, hh, d, sh] of [[0.97, 0.07, 0.05, 1.5], [0.06, 0.12, 0.03, 0.7]]) { const [X, Z] = P((t + u) / 2, d / 2 - 0.005); m.box('wood', X, y, Z, x ? u - t : d, hh, x ? d : u - t, { sh }); } t = v; }
}
const flat = (m, w, z0, z1, { h = H, y = 0, sh = 1 } = {}) => { m.quad('floor', [-w, y, z0], [w, y, z0], [w, y, z1], [-w, y, z1], { sh }); m.quad('plaster', [-w, y + h, z1], [w, y + h, z1], [w, y + h, z0], [-w, y + h, z0], { sh: 0.75 * sh }); };
const sideWall = (x, z0, z1) => ({ x: x + Math.sign(x) * 0.1, z: (z0 + z1) / 2, hw: 0.1, hd: Math.abs(z1 - z0) / 2, ry: 0 }); const solid = (x, z, w, d, ry = 0) => ({ x, z, hw: w / 2, hd: d / 2, ry });
const doorIn = (m, z, w = W, h = H) => across(m, z, w, h, { w: DW, h: DH, low: LOW });

// Things that stand against a wall. s: which side.
const THING = {
  chair(m, s, z, r) { const x = s * (W - 0.3); chair(m, x, 0, z, -s * PI / 2 + (r() - 0.5) * 0.5); return [solid(x, z, 0.44, 0.44)]; },
  chairs(m, s, z) { const x = s * (W - 0.28); for (const q of [-0.55, 0, 0.55]) chair(m, x, 0, z + q, -s * PI / 2); return [solid(x, z, 0.44, 1.55)]; },
  bucket(m, s, z) { const x = s * (W - 0.24); bucket(m, x, 0, z, 0.15, { ice: false }); limb(m, 'wood', [x - s * 0.1, 0.05, z + 0.3], [s * (W - 0.03), 1.45, z + 0.36], 0.013, 0.012, { n: 6, sh: 1.8 }); for (let i = 0; i < 9; i++) limb(m, 'cloth', [x - s * 0.1, 0.17, z + 0.3], [x - s * (0.04 + 0.13 * ((i * 7) % 9) / 9), 0.01, z + 0.18 + i * 0.03], 0.012, 0.016, { n: 5, sh: 0.8 }); return [solid(x, z + 0.08, 0.34, 0.6)]; },
  cubby(m, s, z) { cubby(m, s * W, z, -s * PI / 2, { n: 5, k: 3, s: 0.32, d: 0.32, bags: [[1, 0]] }); return [solid(s * (W - 0.17), z, 0.36, 1.66)]; },
  lockers(m, s, z) { for (const q of [-0.48, 0, 0.48]) locker(m, s * W, z + q, -s * PI / 2, { d: 0.42 }); return [solid(s * (W - 0.21), z, 0.44, 1.46)]; },
  table(m, s, z) { const x = s * (W - 0.26); tableAt(m, x, 0, z, 0.44, 0.95, { sh: 1.2 }); m.loft('enamel', [[0.035, 0.745], [0.06, 0.8], [0.055, 0.87], [0.028, 0.93], [0.036, 0.96]].map(([q, y]) => ring(14, (t) => [x + q * Math.cos(t), y, z + 0.16 + q * Math.sin(t)])), { sh: 1.7, ends: '0' }); return [solid(x, z, 0.48, 0.98)]; },
  shoes(m, s, z, r) { for (const q of [-0.35, 0.05]) shoes(m, s * (W - 0.22), z + q, -s * PI / 2 + (r() - 0.5) * 0.3, 0.5); return []; },
  'put out'(m, s, z) { extinguisher(m, s * W, z, -s * PI / 2); return []; },
  clock(m, s, z) { wallClock(m, s * W, 1.85, z, -s * PI / 2, { h: 3, min: 10 }); return []; },
  ladder(m, s, z) { for (const q of [-0.19, 0.19]) limb(m, 'wood', [s * (W - 0.42), 0, z + q], [s * (W - 0.04), 2.1, z + q], 0.02, 0.02, { n: 5, sh: 1.7 }); for (let i = 1; i < 8; i++) { const k = i / 8; m.box('wood', s * (W - 0.42 + 0.38 * k), 2.1 * k, z, 0.028, 0.028, 0.38, { sh: 1.8 }); } return [solid(s * (W - 0.24), z, 0.46, 0.44)]; },
  boxes(m, s, z, r) { let y = 0; for (const [w, h, d] of [[0.46, 0.34, 0.56], [0.42, 0.3, 0.5], [0.36, 0.26, 0.4]]) { m.pad('wood', s * (W - 0.27), y + h / 2, z, w, h, d, { ry: (r() - 0.5) * 0.16, r: 0.006, sh: 1.5 }); m.box('paper', s * (W - 0.27), y + h + 0.002, z, w * 0.98, 0.003, 0.06, { faces: 't', sh: 0.7 }); y += h; } return [solid(s * (W - 0.27), z, 0.5, 0.6)]; },
};
// A window, and it's night out there. drawn: the curtain's shut.
function pane(m, x, z, ry, drawn, seed = 1) {
  const [w, h, y] = [0.92, 1.12, 1.06]; const P = spot(x, y, z, ry); m.quad('night', P(-w / 2, 0, 0.012), P(w / 2, 0, 0.012), P(w / 2, h, 0.012), P(-w / 2, h, 0.012), { uv: [0.1 + seed % 5 * 0.12, 0.04, 0.32 + seed % 5 * 0.12, 0.5] }); const f = P(0, 0, 0.03); sash(m, f[0], y, f[2], ry, w, h, { rows: 2, d: 0.06, t: 0.045 }); if (!drawn) return;
  const [a, b] = [P(-0.6, 0, 0.18), P(0.6, 0, 0.18)]; drape(m, [a[0], a[2]], [b[0], b[2]], 0.72, 2.3, { waves: 8, deep: 0.035, sh: 0.62, seed }); limb(m, 'iron', [a[0], 2.31, a[2]], [b[0], 2.31, b[2]], 0.011, 0.011, { n: 6, sh: 2.4 });
}
// What there is to see on the wall at a corner. It's at 0, z, and it faces +z.
const SEE = {
  window: (m, z, r) => { pane(m, 0, z, 0, false, Math.floor(r() * 9)); return []; }, curtain: (m, z, r) => { pane(m, 0, z, 0, true, Math.floor(r() * 9)); return []; }, door: (m, z) => { dormDoor(m, 0, z, 0); return []; }, clock: (m, z) => { wallClock(m, 0, 1.8, z, 0, { h: 3, min: 10, r: 0.17 }); return []; },
  board: (m, z, r) => { m.box('straw', 0, 1.55, z + 0.02, 1.15, 0.74, 0.03, { sh: 0.9 }); for (const [y, h] of [[1.93, 0.05], [1.17, 0.05]]) m.box('wood', 0, y, z + 0.025, 1.22, h, 0.045, { sh: 1.7 }); for (let i = 0; i < 6; i++) m.box('paper', -0.44 + i * 0.17, 1.44 + (i % 3) * 0.13, z + 0.038, 0.13, 0.17, 0.004, { rz: (r() - 0.5) * 0.24, faces: 's', uv: [0, 0, 1, 1] }); return []; },
  basin: (m, z) => { basin(m, 0, z, 0, { soap: true }); return [solid(0, z + 0.22, 0.56, 0.44)]; }, stand: (m, z) => { for (const q of [-0.24, 0.24]) locker(m, q, z, 0, { d: 0.42, h: 1.9 }); return [solid(0, z + 0.21, 0.98, 0.44)]; },
};
const PART = {
  run(G, p, first, last) {
    const m = mesh(); const L = p.len; const r = seeded(p.seed || Math.round(L * 100)); const walls = [-1, 1].map((s) => sideWall(s * W, 0, -L)); flat(m, W, 0, -L); const cuts = { '-1': [], 1: [] }; const D = p.real; const busy = [];
    const cut = (s, z, hole) => { cuts[s].push([-z - 0.53, -z + 0.53, hole]); busy.push([s, z]); }; if (D) { cut(D.s, D.z, true); cuts[D.s][0][0] += 0.07; cuts[D.s][0][1] -= 0.07; }
    // The thing in it, and then other people's doors, wherever there's room for one.
    let z = null; if (p.thing) { z = -clamp(L * (0.35 + r() * 0.3), p.start ? 1.9 : 1.2, L - 1.2); if (D && D.s === p.side && Math.abs(z - D.z) < 1.5) p.side = -p.side; walls.push(...THING[p.thing](m, p.side, z, r)); busy.push([p.side, z, 0.9]); }
    const row = []; for (const s of [-1, 1]) for (let q = -1.15 - r() * 0.8; q > -L + 0.75; q -= 2.1 + r() * 0.9) if (p.coats !== s && !busy.some(([a, b, more = 0.25]) => a === s && Math.abs(b - q) < 1.0 + more)) row.push([s, +q.toFixed(2)]); for (const [s, q] of row) { if (s === p.win) { pane(m, s * W, q, -s * PI / 2, r() < 0.75, Math.floor(r() * 9)); continue; } cut(s, q, false); dormDoor(m, s * W, q, -s * PI / 2); }
    for (const s of [-1, 1]) wall(m, [s * W, 0], [s * W, -L], [-s, 0], { cuts: cuts[s] }); if (first) doorIn(m, 0); if (last) doorIn(m, -L); if (L > 2.8) tube(m, 0, H - 0.075, -L / 2, { on: false }); if (p.beams) { for (let q = -0.5; q > -L + 0.3; q -= 1.7) if (Math.abs(q + L / 2) > 0.75) m.box('wood', 0, H - 0.07, q, 2 * W, 0.14, 0.12, { sh: 1.1 }); m.tube('iron', W - 0.1, H - 0.2, -L / 2, 0.035, L, { axis: 'z', seg: 7, sh: 1.5 }); }
    // The coats. They're on hooks down the one side, and nobody's come back for them.
    if (p.coats) { const s = p.coats; m.box('wood', s * (W - 0.012), 1.68, -L / 2, 0.024, 0.11, L - 0.5, { sh: 1.7 }); for (let i = 0, q = -0.5; q > -L + 0.4; q -= 0.46, i++) { cord(m, 'iron', [[s * (W - 0.02), 1.69, q], [s * (W - 0.08), 1.67, q], [s * (W - 0.1), 1.71, q]], 0.005, { n: 5, sh: 3 }); if (i % 5 !== 3) coat(m, s * (W - 0.1), 1.66 - r() * 0.03, q, -s * PI / 2, { sh: 0.42 + r() * 0.3, k: 0.86 + r() * 0.2 }); } walls.push(solid(s * (W - 0.12), -L / 2, 0.26, L)); }
    // Behind a door that opens there isn't a room. There's only as much of it as she can see through a gap that big.
    if (D) { const X = (d) => D.s * (W + d); doorway(m, D.s * W, D.z, -D.s * PI / 2, { w: DW, h: DH }); m.quad('black', [X(0.45), 0, D.z + 0.5], [X(0.45), 0, D.z - 0.5], [X(0.45), H, D.z - 0.5], [X(0.45), H, D.z + 0.5]); m.quad('floor', [X(0), 0, D.z + 0.5], [X(0.45), 0, D.z + 0.5], [X(0.45), 0, D.z - 0.5], [X(0), 0, D.z - 0.5], { sh: 0.35 }); for (const q of [-0.48, 0.48]) quad4(m, 'plaster', [X(0), D.z + q], [X(0.45), D.z + q], 0, H, 0.25); }
    const x = p.coats ? -p.coats * 0.14 : p.thing && walls.length > 2 ? -p.side * 0.2 : 0; return { m, walls, out: { x: 0, z: -L, ry: 0 }, box: [-W, W, -L, 0], way: [[x, Math.max(-L / 2, -1.2)], [x, -L / 2 - 0.1], [0, -L]] };
  },
  turn(G, p) {
    const m = mesh(); const d = p.dir; flat(m, W, 0, -2 * W); wall(m, [-W, -2 * W], [W, -2 * W], [0, 1], { cuts: p.see === 'door' ? [[W - 0.53, W + 0.53, false]] : [] }); wall(m, [-d * W, 0], [-d * W, -2 * W], [d, 0]); const there = p.see ? SEE[p.see](m, -2 * W, seeded(5 + d)) : []; m.box('wood', d * (W + 0.015), H / 2, 0.015, 0.07, H, 0.07, { sh: 1.5, foot: 0.8, faces: 'nsew' });
    return { m, walls: [solid(0, -2 * W - 0.1, 2 * W + 0.4, 0.2), sideWall(-d * W, 0, -2 * W), ...there], out: { x: d * W, z: -W, ry: -d * PI / 2 }, box: [-W, W, -2 * W, 0], way: [[d * 0.12, -W * 0.8], [d * W, -W]] };
  },
  // Eight to ten steps, and it's only just wide enough for her.
  stairs(G, p) {
    const m = mesh(); const w = 0.66; const h = 2.2; const n = p.n; const f = 0.55; const run = n * FOOT[0]; const L = 2 * f + run; const d = n * FOOT[1] * (p.up ? 1 : -1); const g = (z) => d * clamp((-z - f) / run, 0, 1); const S = [0, -f, -f - run, -L];
    for (let i = 0; i < 3; i++) { const [a, b] = [S[i], S[i + 1]]; const [u, v] = [g(a), g(b)]; for (const s of [-1, 1]) { const x = s * w; m.quad('wood', [x, u - 0.2, a], [x, v - 0.2, b], [x, v + 0.95, b], [x, u + 0.95, a], { sh: [0.7, 0.7, 1, 1], uv: [-a / 0.9, u / 0.9, -b / 0.9, (u + 1.15) / 0.9] }); m.quad('plaster', [x, u + 0.95, a], [x, v + 0.95, b], [x, v + h, b], [x, u + h, a], { sh: [1, 1, 0.8, 0.8], uv: [-a / 3, u / 3, -b / 3, (u + 1.25) / 3] }); } m.quad('plaster', [-w, v + h, b], [w, v + h, b], [w, u + h, a], [-w, u + h, a], { sh: 0.75 }); if (i !== 1) m.quad('floor', [-w, u, a], [w, u, a], [w, u, b], [-w, u, b]); }
    for (let i = 0; i < n; i++) { const a = -f - FOOT[0] * i; const b = a - FOOT[0]; const [y, y0] = p.up ? [d * (i + 1) / n, d * i / n] : [d * i / n, d * (i + 1) / n]; const e = p.up ? a : b; m.quad('floor', [-w, y, a], [w, y, a], [w, y, b], [-w, y, b], { sh: 1.1 }); quad4(m, 'wood', [-w, e], [w, e], Math.min(y, y0), Math.max(y, y0), 0.55); m.box('wood', 0, y - 0.012, e + 0.012, 2 * w, 0.03, 0.05, { sh: 1.9, faces: 'nst' }); }
    for (const s of [-1, 1]) { limb(m, 'wood', [s * (w - 0.06), g(-f) + 0.9, -f + 0.1], [s * (w - 0.06), d + 0.9, -f - run - 0.1], 0.022, 0.022, { n: 7, sh: 1.9 }); for (const t of [0.08, 0.92]) m.box('iron', s * (w - 0.03), d * t + 0.87, -f - run * t, 0.06, 0.02, 0.03, { sh: 2.4 }); }
    for (const [z, y, e] of [[0, 0, 1], [-L, d, -1]]) { across(m, z, W, H, { w: 2 * w, h, low: LOW, y }); for (const s of [-1, 1]) m.box('wood', s * (w + 0.045), y + h / 2, z + e * 0.02, 0.09, h, 0.06, { sh: 1.6, foot: 0.8 }); m.box('wood', 0, y + h + 0.045, z + e * 0.02, 2 * w + 0.18, 0.09, 0.06, { sh: 1.6 }); }
    return { m, ground: g, walls: [-1, 1].map((s) => sideWall(s * w, 0, -L)).concat([0.02, -L - 0.02].flatMap((z) => jambs(z, W, 2 * w))), out: { x: 0, y: d, z: -L, ry: 0 }, box: [-W, W, -L, 0], way: [[0, -0.3], [0, -L]] };
  },
  // Chairs, as high as they'd go, and there's a way through at one end of each row, and then at the other end of the next one.
  store(G, p) {
    const m = mesh(); const { w, len: L, rows, deep, gap } = ST; const h = 2.7; const r = seeded(77 + Math.round((p.seed || 1) * 7)); flat(m, w, 0, -L, { h }); for (const s of [-1, 1]) wall(m, [s * w, 0], [s * w, -L], [-s, 0], { h }); for (const z of [0, -L]) across(m, z, w, h, { w: 2 * W, h: H, low: LOW }); const walls = [-1, 1].map((s) => sideWall(s * w, 0, -L)).concat([-0.05, -L + 0.05].flatMap((z) => jambs(z, w, 2 * W)));
    rows.forEach((z, i) => { const s = (i % 2 ? -1 : 1) * p.s; const [a, b] = [-s * w, s * (w - gap)]; walls.push(solid((a + b) / 2, z, Math.abs(b - a), deep)); const n = 9; for (let j = 0; j < n; j++) for (const q of [-0.23, 0.23]) { const x = a + (b - a) * (j + 0.5) / n; const many = 2 + Math.floor(r() * r() * 7) + (j === n - 1 ? 1 : 0); const ry = (q > 0 ? 0 : PI) + (r() - 0.5) * 0.12; for (let c = 0; c < many; c++) chair(m, x + (r() - 0.5) * 0.02, c * 0.155, z + q, ry + (r() - 0.5) * 0.05, 1, 'wood', 1.4 + (c % 2) * 0.6); } });
    return { m, walls, out: { x: 0, z: -L, ry: 0 }, box: [-w, w, -L, 0], way: storeWay(p.s) };
  },
  // The light doesn't get as far as the walls. There's a line painted on the floor, and it goes from the way in to the door.
  big(G, p, first, last) {
    const m = mesh(); const [w, h, L] = [10.5, 5.6, p.len]; flat(m, w, 0, -L, { h, sh: 0.95 }); for (const s of [-1, 1]) wall(m, [s * w, 0], [s * w, -L], [-s, 0], { h }); across(m, 0, w, h, { w: 2 * W, h: H, low: LOW }); doorIn(m, -L, w, h); m.box('white', 0, 0.002, -L / 2 - 0.2, 0.05, 0.004, L - 1.4, { faces: 't', sh: 0.55 });
    for (const s of [-1, 1]) m.box('wood', s * (w + DW / 2 + 0.1) / 2, 0.97, -L + 0.02, w - DW / 2 - 0.1, 0.07, 0.05, { sh: 1.5 }); const x = p.s * 1.9; const z = -L * 0.52; chair(m, x, 0, z, -p.s * 0.9 + PI, 1, 'wood', 1.4);
    return { m, walls: [...[-1, 1].map((s) => sideWall(s * w, 0, -L)), ...jambs(-0.02, w, 2 * W), solid(x, z, 0.44, 0.44)], out: { x: 0, z: -L, ry: 0 }, box: [-w, w, -L, 0], way: [[0, -1], [0, -L]] };
  },
};

// A lantern: a base with a wheel on it, a glass with a flame in it, and a handle.
function lantern(G) { const m = mesh(); const R = (r, y) => ring(18, (t) => [r * Math.cos(t), y, r * Math.sin(t)]); m.loft('iron', [R(0.075, 0), R(0.08, 0.012), R(0.078, 0.05), R(0.05, 0.068), R(0.046, 0.08)], { sh: 2.6, ends: '01' }); m.loft('iron', [R(0.046, 0.215), R(0.05, 0.225), R(0.034, 0.262), R(0.012, 0.275)], { sh: 2.6, ends: '01' }); for (const s of [-1, 1]) cord(m, 'iron', [[s * 0.072, 0.03, 0], [s * 0.082, 0.14, 0], [s * 0.052, 0.225, 0]], 0.005, { n: 5, sh: 3 }); cord(m, 'iron', [[-0.06, 0.225, 0], [-0.055, 0.32, 0.01], [0, 0.35, 0.015], [0.055, 0.32, 0.01], [0.06, 0.225, 0]], 0.0028, { n: 4, sh: 3.4 }); m.tube('iron', 0.09, 0.045, 0, 0.011, 0.02, { axis: 'x', seg: 10, sh: 3 }); const g = mesh(); g.loft('glow', [R(0.03, 0.084), R(0.043, 0.12), R(0.043, 0.17), R(0.032, 0.21)], { sh: 0.75 }); return [G.mesh(m), G.mesh(g, { gain: 0.8 })]; }

// ───────────────────────── the whole of it ─────────────────────────
const REST = { k: 0, open: false, t: 0, turn: 0, jig: 0, ask: 0, tried: false, q: 1, shut: 0, push: 0 }; const AJAR = 0.13; const HAND = [0.28, -0.38, -0.68]; const HUM = 0.55; const HELD = 1.9; const LINE = 1.2;
export function carry(G, o = {}) {
  const rand = seeded((o.seed ?? 1 + Math.floor(Math.random() * 9999)) * 7919 + 13); rand(); const soft = gentle(); const plan = lampPlan(rand, { dark: o.dark ?? null, soft }); const n = plan.doors.length;
  const items = []; const walls = []; const parts = []; const all = []; const way = []; const lights = []; const put = (P, l) => { for (const w of l) { const q = join(P, { x: w.x, z: w.z, ry: 0 }); walls.push({ ...w, x: q.x, z: q.z, ry: w.ry + P.ry }); } }; const mine = (it, ...cells) => { it.cells = cells; items.push(it); return it; }; const on = (P) => mat4.at(P.x, P.y, P.z, P.ry);
  // One after the other, each of them where the last one stopped.
  let P = { x: 0, y: 0, z: 0, ry: 0 }; const start = mesh(); across(start, -0.06, W, H, { w: DW, h: DH, low: LOW }); doorway(start, 0, -0.06, PI, { w: DW, h: DH }); lining(start); mine(G.mesh(start), 0); walls.push(...jambs(-0.03, W, DW)); const ports = { in: { x: 0, z: 0, ry: PI, w: DW, h: DH } }; mine(leaf(G, ports.in, { x: 0, z: 0, ry: 0 }), 0);
  plan.cells.forEach((l, c) => {
    l.forEach((p, i) => {
      const q = PART[p.what](G, p, i === 0 && c > 0, i === l.length - 1); mine(G.mesh(q.m, { m: on(P) }), c); put(P, q.walls); const at = P; const a = [[q.box[0], q.box[2]], [q.box[1], q.box[3]]].map(([x, z]) => join(at, { x, z, ry: 0 })); for (const [x, z] of q.way) { const v = join(P, { x, z, ry: 0 }); way.push({ x: v.x, z: v.z, c }); }
      const rec = { c, P: at, coats: !!p.coats, ground: q.ground, what: p.what, box: [Math.min(a[0].x, a[1].x), Math.max(a[0].x, a[1].x), Math.min(a[0].z, a[1].z), Math.max(a[0].z, a[1].z)] }; parts.push(rec); if (p.real) { const v = join(P, { x: p.real.s * W, z: p.real.z, ry: -p.real.s * PI / 2 }); rec.side = { x: v.x, z: v.z, D: { ...REST } }; mine(leaf(G, { door: rec.side.D }, { ...v, y: P.y }), c); } if (p.last) rec.back = true;
      P = join(P, { y: 0, ...q.out });
    });
    const { kind, matter } = plan.doors[c]; const last = c === n - 1; const g = { i: c, kind, matter, last, P, x: P.x, z: P.z, D: {} }; all.push(g); const f = mesh();
    if (last) { ports.out = { ...P, w: DW, h: DH, door: { ...REST } }; g.D = ports.out.door; doorway(f, 0, 0, 0, { w: DW, h: DH }); put(P, jambs(-0.03, W, DW)); mine(leaf(G, ports.out, P), c); } else {
      doorway(f, 0, 0, 0, { w: DW, h: DH }); doorway(f, 0, -T, PI, { w: DW, h: DH }); lining(f, DW, DH, { z0: -T, z1: 0 }); const wide = Math.max(W, plan.cells[c].at(-1).what === 'big' ? 10.5 : 0); put(P, jambs(-T / 2, wide, DW)); put(P, [solid(0, -T / 2, DW + 0.12, 0.14)]); g.w = walls[walls.length - 1]; g.w0 = g.w.x; mine(leaf(G, { door: g.D }, P), c, c + 1);
    }
    if (last && plan.cells[c].at(-1).what === 'big') put(P, jambs(-0.03, 10.5, DW)); mine(G.mesh(f, { m: on(P) }), c, last ? c : c + 1);
    // A line of light along the bottom of it. The last one's got the next place behind it, and the one before that's got the lamp.
    if (last || matter === 'dark') { const e = mesh(); e.box('glow', 0, 0.022, last ? -0.004 : -0.056, DW - 0.03, 0.036, 0.008, { faces: 'nst' }); g.line = mine(G.mesh(e, { m: on(P), gain: 0 }), last ? c : c + 1); const v = join(P, { x: 0, z: last ? 0.16 : -0.26, ry: 0 }); g.glow = { x: v.x, y: P.y + 0.07, z: v.z, i: 0, k: 1.6, far: 14 }; lights.push(g.glow); }
    way.push({ x: P.x, z: P.z, c, door: g }); if (!last) P = join(P, { x: 0, z: -T, ry: 0 });
  });
  const lamp = lantern(G).map((it) => { items.push(it); return it; }); const light = { x: 0, y: 0.3, z: -1, i: 0, k: 0.4, far: 30 }; const fill = { x: 0, y: 1.2, z: -1, i: 0, k: 0.5, far: 24 }; const own = { x: 0, y: 1.2, z: 0, i: 0, k: 1.5 }; lights.push(light, fill, own);
  // Which of them somebody's in, how high the floor is there, and whether there's anything in the way between two places.
  const gapTo = (p, x, z) => Math.hypot(Math.max(p.box[0] - x, x - p.box[1], 0), Math.max(p.box[2] - z, z - p.box[3], 0)); const where = (x, z) => { let [b, d] = [null, 1e9]; for (const p of parts) { const q = gapTo(p, x, z); if (q < d) { b = p; d = q; } } return b; }; const ground = (x, z) => { const p = where(x, z); return p.P.y + (p.ground ? p.ground(join(back({ ...p.P, y: 0 }), { x, z, ry: 0 }).z) : 0); };
  const crosses = (w, a, b) => { if (w.x > 90) return false; const [c, s] = [Math.cos(w.ry), Math.sin(w.ry)]; const L = (p) => { const [x, z] = [p.x - w.x, p.z - w.z]; return [x * c - z * s, x * s + z * c]; }; const [p, q] = [L(a), L(b)]; let [t0, t1] = [0, 1]; for (const [i, e] of [[0, w.hw], [1, w.hd]]) { const v = q[i] - p[i]; if (Math.abs(v) < 1e-6) { if (Math.abs(p[i]) > e) return false; continue; } const [u0, u1] = [(-e - p[i]) / v, (e - p[i]) / v]; t0 = Math.max(t0, Math.min(u0, u1)); t1 = Math.min(t1, Math.max(u0, u1)); } return t0 < t1; };
  const seen = (a, b) => !walls.some((w) => (w.hw > 0.09 && w.hd > 0.09 ? w.hw > 0.6 || w.hd > 0.6 : true) && crosses(w, a, b)); const local = (g, cam) => join(back({ ...g.P, y: 0 }), { x: cam.x, z: cam.z, ry: 0 });
  // Right next to her, a little behind and to the right, and never on the other side of a wall.
  const beside = (cam) => { const [s, c] = [Math.sin(cam.yaw), Math.cos(cam.yaw)]; let best = [cam.x, cam.z, -1]; for (const [r, b] of [[0.5, 1.15], [-0.5, 1.15], [0, 1.2], [0.7, 0.5], [-0.7, 0.5], [0.8, 0], [-0.8, 0]]) { let [x, z, d] = [cam.x, cam.z, 0]; for (let i = 1; i < 9; i++) { const [u, v] = [cam.x + (c * r - s * b) * i / 8, cam.z + (s * r + c * b) * i / 8]; if (!free(u, v, walls, 0.14) || !parts.some((p) => gapTo(p, u, v) === 0)) break; [x, z, d] = [u, v, i]; } if (d > best[2]) best = [x, z, d]; if (d === 8) break; } return best; };
  const set = (x, z) => { S.at = { x, z }; S.lc = where(x, z).c; const y = S.y = ground(x, z); for (const it of lamp) it.m = mat4.at(x, y, z, 0.6); }; const show = () => { const live = new Set([S.c]); for (let i = S.c; i < n - 1 && (all[i].D.k > 0.004 || all[i].D.open); i++) live.add(i + 1); for (let i = S.c - 1; i >= 0 && (all[i].D.k > 0.004 || all[i].D.open); i--) live.add(i); for (const it of items) if (it.cells) it.on = it.cells.some((c) => live.has(c)); for (const it of lamp) it.on = !S.has && live.has(S.lc); };
  const stop = (secs = 0.3) => { S.hum?.stop(secs); S.hum = null; S.air?.(secs); S.air = null; };
  const S = {
    items, walls, ports, lights, people: [], plan, env: { ...INDOORS, amb: 0.0035, fogK: 0.05, fogC: 0.01, fogS: 0.01 }, sound: 'floor', hand: 0, busy: true, ground, parts, all, way: null,
    fresh() {
      stop(); for (const g of all) { Object.assign(g.D, REST, { locked: false, k: g.kind === 'ajar' ? AJAR : g.kind === 'wide' ? 1 : 0, open: g.kind === 'wide', t: 9 }); g.push = false; g.past = false; if (g.w) g.w.x = g.D.k < 0.55 ? g.w0 : 99; if (g.line) g.line.gain = g.last ? LINE : 0; if (g.glow) g.glow.i = g.last ? 0.4 : 0; } for (const p of parts) if (p.side) Object.assign(p.side.D, REST);
      ports.out.door.shy = true; Object.assign(S, { c: 0, has: false, taken: false, put: null, sum: 0, far: 1, lit: 1, tight: 1, step2: null, dark: false, puff: false, quiet: false, wp: 0 }); set(0.62, -1.15); Object.assign(light, { x: S.at.x, y: 0.3, z: S.at.z, i: 1.25 }); Object.assign(fill, { x: S.at.x * 0.6, y: 1.2, z: S.at.z, i: 0.45 }); own.i = 0; show();
    },
    enter(E) { ports.out.door.shy = !ports.out.door.open; if (!S.hook) { S.hook = true; E.V.onEnd(() => stop(0.1)); } S.hum ||= snd.loop(o.seed % 2 ? 'hum' : 'empty', { v: 0.0001 }); S.hum.set({ v: S.quiet ? 0 : HUM }); },
    // She doesn't take it with her. It's standing next to the door that she went out by.
    leave(E, p) { if (S.has) { S.has = false; E.carry(null); const a = ports[p] || ports.out; const v = join(a, { x: p === 'in' ? -0.62 : 0.62, z: p === 'in' ? 1.15 : 0.5, ry: 0 }); if (p === 'in') set(0.62, -1.15); else set(v.x, v.z); show(); } S.hum?.stop(1.2); S.hum = null; S.air?.(1); S.air = null; E.offer(null); },
    gone() { stop(); },
    drop(E, g) { const [x, z] = beside(E.cam); S.has = false; S.put = g; S.sum = 0; set(x, z); E.carry(null); snd.play('lid', { v: 0.33, rate: 1.5, pan: panOf(bearing(E.cam, x, z)) }); if (g?.matter === 'hush' && !g.past) { S.quiet = true; S.hum?.set({ v: 0 }); } },
    lift(E) { S.has = true; S.taken = true; E.carry(lamp, { at: HAND, k: 0.95, ry: 0.5 }); snd.play('lid', { v: 0.23, rate: 1.7 }); if (S.quiet) { S.quiet = false; S.hum?.set({ v: HUM }); } E.offer(null); },
    step(E, dt) {
      const { cam } = E; const p = where(cam.x, cam.z); S.c = p.c; S.env.fogK = p.what === 'big' ? 0.1 : S.dark || S.lit < 0.1 ? 0.16 : 0.05; S.env.fogS = p.what === 'big' ? 0.006 : 0.01;
      // ── the doors ──
      for (const g of all) {
        const { D } = g; const q = local(g, cam); const near = Math.abs(q.x) < 0.75;
        if (g.kind === 'ajar') { if (near && Math.abs(q.z) < 0.85) { if (!g.push) { g.push = true; snd.play('creak', { v: 0.26, rate: 0.98 + Math.random() * 0.1 }); E.V.body.kick({ f: 0.04, pitch: -0.05 }); } } else if (Math.abs(q.z) > 1.7 || Math.abs(q.x) > 1.7) g.push = false; D.k += ((g.push ? 1 : AJAR) - D.k) * (1 - Math.exp(-dt * (g.push ? 1.7 : 1.1))); } else if (!g.last) move(D, dt);
        if (g.w) g.w.x = D.k < 0.55 ? g.w0 : 99; if (g.kind !== 'both' || g.last) continue; if (S.c > g.i) g.past = true;
        // It shuts by itself when she's gone through it with the lamp. If the lamp isn't with her, it stays open.
        if (D.open && !D.shut && D.k >= 0.999 && S.has && S.c > g.i && Math.hypot(q.x, q.z) > 1.75) E.shut(D, { secs: 1.05, v: 0.3, rate: 0.95, pan: panOf(bearing(cam, g.x, g.z)) });
        if (D.locked && !D.shut && near && Math.abs(q.z) < 0.95 && Math.abs(bearing(cam, g.x, g.z)) < 0.8) { if (!D.tried) { D.tried = true; D.jig = 0.001; snd.play('rattle', { v: 0.6, take: 1 + (Math.random() * 2 | 0) }); } } else if (Math.abs(q.z) > 2) D.tried = false;
      }
      // ── the one that shuts behind her ──
      if (S.step2) { const w = S.step2; w.t += dt; const k = ease((w.t - 0.35) / 1.5); cam.x = mix(w.x, w.to.x, k); cam.z = mix(w.z, w.to.z, k); cam.yaw += clamp(w.yaw - cam.yaw, -1, 1) * (1 - Math.exp(-dt * 5)); for (const [i, t] of [0.62, 1.15, 1.7].entries()) if (w.n === i && w.t > t) { w.n += 1; snd.play('floor', { v: 0.3, pan: i % 2 ? 0.1 : -0.1 }); E.V.body.fall({ foot: i % 2 }); } if (w.t > 1.95) { S.step2 = null; S.dark = true; E.C.walk = true; w.g.D.locked = true; w.g.D.stay = false; E.shut(w.g.D, { secs: 0.9, v: 0.5, rate: 0.9, pan: 0 }); E.V.body.scare(0.8); } }
      // ── the lamp ──
      const shut = !S.has && (() => { let k = 1; for (let i = Math.min(S.c, S.lc); i < Math.max(S.c, S.lc); i++) k = Math.min(k, all[i].kind === 'ajar' ? 0.25 + all[i].D.k : all[i].D.k * 1.6); return clamp(k, 0, 1); })(); const clear = S.has || (shut > 0.02 && seen(cam, S.at)); const less = plan.off.includes('less') ? 1 - 0.4 * clamp(S.c / (n - 1), 0, 1) : 1; S.far += (less - S.far) * (1 - Math.exp(-dt / 1.4)); S.lit += ((S.has ? 1 : shut * (clear ? 1 : 0.4)) - S.lit) * (1 - Math.exp(-dt * 7)); S.tight += ((p.what === 'stairs' ? 0.62 : 1) - S.tight) * (1 - Math.exp(-dt * 2.5)); // the walls are right next to it on the stairs
      const f = (1 + (E.calm ? 0 : 0.05 * Math.sin(E.t * 9.1) + 0.04 * Math.sin(E.t * 14.3))) * S.lit; const K = 1 / S.far ** 2;
      if (S.has) { const e = E.V.body.eye; const [s, c, u, d] = [Math.sin(cam.yaw), Math.cos(cam.yaw), HAND[1] + 0.14, -HAND[2]]; const [sp, cp] = [Math.sin(cam.pitch), Math.cos(cam.pitch)]; const a = d * cp - u * sp; Object.assign(light, { x: cam.x + s * a + c * HAND[0], y: (e.y || cam.y) + d * sp + u * cp, z: cam.z - c * a + s * HAND[0], i: 1.55 * f * S.tight, k: 0.4 * K * S.tight }); fill.i = 0; } else { const [x, z] = [S.at.x, S.at.z]; Object.assign(light, { x, y: S.y + 0.3, z, i: 1.3 * f, k: 0.34 * K }); Object.assign(fill, { x, y: S.y + 1.15, z, i: 0.42 * f, k: 0.34 * K }); }
      // Without it, all that she can see is what she could touch.
      const alone = clamp(1 - S.lit * clamp(1.6 - (S.has ? 0 : dist(cam, S.at.x, S.at.z) * 0.22), 0, 1), 0, 1); Object.assign(own, { x: cam.x, y: cam.y - 0.25, z: cam.z, i: 0.2 * alone }); for (const g of all) if (g.line) { const there = g.last ? LINE : LINE * clamp(1.3 - dist(S.at, g.x, g.z) * 0.2, 0, 1) * (S.lc === g.i && g.D.locked && !g.D.shut ? 1 : 0); g.line.gain += ((g.D.k > 0.02 ? 0 : there) - g.line.gain) * (1 - Math.exp(-dt * 6)); g.glow.i = g.line.gain * 0.32; }
      // ── what's different when she turns around ──
      const g0 = all[S.c]; if (g0?.matter === 'open' && S.put === g0 && !S.has && (S.sum > 0.5 || g0.D.open)) { const last = parts.filter((q) => q.c === S.c).at(-1); const D = last.side?.D || (last.back && !all[S.c - 1].D.open && all[S.c - 1].D); const at = last.side || all[S.c - 1]; if (D && D.k < 0.05 && !D.shut && behind(E, at.x, at.z, 0.12) && dist(cam, at.x, at.z) > 1) D.k = last.side ? 0.1 : 0.4; } // that one swings toward her, and from straight in front of it any less than that looks shut
      // ── and what she can do ──
      show(); if (S.step2) { E.offer(null); return; }
      const g = all.find((q) => { if (q.kind !== 'both' || q.D.open || q.D.shut || q.D.locked) return false; const l = local(q, cam); return Math.abs(l.x) < 0.92 && Math.abs(l.z) < 1.15 && Math.abs(bearing(cam, q.x, q.z)) < 0.9; }); const b = Math.abs(bearing(cam, S.at.x, S.at.z)); const d = dist(cam, S.at.x, S.at.z); const lift = !S.has && d < 1.55 && (b < 1 || d < 0.3) && clear && Math.abs(S.y - (cam.y - 1.5)) < 0.8 && (!g || (!S.sum && b < Math.abs(bearing(cam, g.x, g.z)) - 0.12));
      S.can = lift ? 'lift' : g ? (S.has ? 'put' : 'open') : null; if (lift) E.offer(S.taken ? 'PICK UP THE LAMP' : 'TAKE THE LAMP', () => S.lift(E));
      else if (g && S.has) E.offer('PUT THE LAMP DOWN', () => S.drop(E, g));
      else if (g) {
        E.offer('OPEN THE DOOR', () => {}); if (E.holding) { if (!S.sum) snd.play('handle', { v: 0.7, rate: 0.8 }); S.sum += dt; g.D.turn = clamp(S.sum * 3, 0, 1); if (S.sum > 0.5) g.D.k = Math.max(g.D.k, Math.min(0.09, (S.sum - 0.5) * 0.07)); if (S.sum > HELD) { S.sum = 0; g.D.stay = true; g.D.shy = false; E.unlatch(g.D, 2.2, 0.7, true); E.offer(null); if (g.matter === 'dark' && S.c === g.i) { const to = join(g.P, { x: 0, z: -1.45, ry: 0 }); S.step2 = { g, t: 0, n: 0, x: cam.x, z: cam.z, to, yaw: cam.yaw + Math.atan2(Math.sin(-g.P.ry - cam.yaw), Math.cos(-g.P.ry - cam.yaw)) }; E.stop(); } } } else if (S.sum) { S.sum = 0; g.D.turn = 0; if (g.D.k < 0.095) g.D.k = 0; }
      } else { S.sum = 0; E.offer(null); }
      // At the last door she puts it down again. There's light on the other side.
      if (S.has && all[n - 1].D.open && Math.hypot(...(({ x, z }) => [x, z])(local(all[n - 1], cam))) < 0.55) S.drop(E, null);
      // The only time that she can hear herself is when it's out of her hands.
      if (!S.has && S.taken && d > 1.9) { E.V.body.scare(0.7); if (!S.puff) { S.puff = true; S.air = snd.play('breath', { v: 0.11 }); setTimeout(() => S.air?.(2.5), 7000); } }
    },
    // For the tests: what somebody would do next.
    bot(E) {
      const { cam } = E; if (S.step2) return [cam.x, cam.z]; const g = all[S.c]; if (!S.has && !S.dark && S.lc === S.c && !(S.put === g && g && !g.D.open) && !(g.last && g.D.open)) return [S.at.x, S.at.z, S.can === 'lift' ? 'press' : null, S.at.x, S.at.z];
      while (S.wp < way.length - 1 && (way[S.wp].c < S.c || (dist(cam, way[S.wp].x, way[S.wp].z) < 0.36 && !(way[S.wp].door && way[S.wp].door.kind === 'both' && !way[S.wp].door.D.open)))) S.wp += 1; const w = way[S.wp]; if (!w.door) return [w.x, w.z];
      const [a, b] = [0.8, -0.9].map((z) => join(w.door.P, { x: 0, z, ry: 0 })); if (w.door.kind === 'both' && !w.door.D.open && !w.door.D.shut) { if (dist(cam, w.x, w.z) > 1.1) return [a.x, a.z]; return [cam.x, cam.z, S.can === 'put' ? 'press' : S.can === 'open' ? 'hold' : null, w.x, w.z]; } return [b.x, b.z];
    },
  }; S.fresh(); return S;
}
