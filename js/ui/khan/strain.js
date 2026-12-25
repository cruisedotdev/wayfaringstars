// The parts of the hallway that don't leave her alone (docs/khan/HORROR10.md). They're pieces for maze.js, the same as the ones in odd.js.
//
//   gates(G, o)       doors, one right after the other, and each of them shuts behind her a little sooner. o: { n, gap, stays, ahead }
//   racket(G, o)      everything in the room's on, and there's only her to turn it off
//   keepshut(G, o)    six doors, and the way out won't open until all of them are shut at the same time
//   hold(G, o)        somebody's leaning on the door that she came in by
//   job(G, o)         something to do with her back to the room. o.what: 'sink' | 'dial'
//   count(G, o)       a room to remember. o.again: it's the way that she said it was · asking(G) the bit in between
//   carry(G, o)       a dark one, with a lamp to carry, and doors that take both hands
//
// All of them can be finished, and nothing happens to her if she's bad at them. There's never anybody there. Each of them's got
// a limit, too, so nobody's in one for longer than about two minutes. `busy` says that nothing else should be going on.
// bot(E): what somebody who's walking through it for the tests should do next: [x, z], or 'hold' or 'press'.
import { mat4 } from './gl.js';
import { mesh, seeded, chair, tableAt, tvSet, dormDoor, doorway } from './places.js';
import { at as spot, cord, limb, ring, coat, clockFace, bag } from './models.js';
import { basin, payphone, callLamp, stove, wallClock } from './fixtures.js';
import { hall, leaf, lining, DW, DH } from './halls.js';
import { INDOORS, behind, across, jambs, side, ends, tube } from './odd.js';
import { move } from './maze.js';
import { snd } from './snd.js';
import { gentle, clamp, ease, bearing, dist, panOf } from './view.js';

const TAU = Math.PI * 2; const mix = (a, b, k) => a + (b - a) * k; const rnd = (a, b) => a + Math.random() * (b - a);
const put = (E, name, x, z, o = {}) => { const d = dist(E.cam, x, z); return snd.play(name, { pan: panOf(bearing(E.cam, x, z)), ...o, v: (o.v ?? 0.8) * clamp(1.9 / (1 + d * 0.2), 0.2, 1) }); };
const block = (x0, x1, z0, z1) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: Math.abs(x1 - x0) / 2, hd: Math.abs(z1 - z0) / 2, ry: 0 });
// Near enough to it, and looking at it.
const by = (E, x, z, far = 1.3, wide = 0.75) => dist(E.cam, x, z) < far && Math.abs(bearing(E.cam, x, z)) < wide;
// A room with four walls, and the wood going halfway up them.
function box(m, W, N, H, { floor = 'lino', low = ['wood', 0.95], wall = 'plaster', gaps = [] } = {}) {
  m.quad(floor, [-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N]); m.quad('plaster', [-W, H, N], [W, H, N], [W, H, 0], [-W, H, 0], { sh: 0.75 });
  for (const s of [-1, 1]) { const cut = gaps.filter((g) => g.s === s).sort((a, b) => b.z - a.z); let a = 0; const run = (z0, z1) => { if (z0 - z1 < 0.001) return; m.quad(low[0], [s * W, 0, z0], [s * W, 0, z1], [s * W, low[1], z1], [s * W, low[1], z0], { sh: [0.7, 0.7, 1, 1] }); m.quad(wall, [s * W, low[1], z0], [s * W, low[1], z1], [s * W, H, z1], [s * W, H, z0], { sh: [1, 1, 0.8, 0.8] }); m.box('wood', s * (W - 0.02), low[1] + 0.02, (z0 + z1) / 2, 0.05, 0.07, z0 - z1, { sh: 1.5 }); }; for (const g of cut) { run(a, g.z + DW / 2); m.quad(wall, [s * W, DH, g.z + DW / 2], [s * W, DH, g.z - DW / 2], [s * W, H, g.z - DW / 2], [s * W, H, g.z + DW / 2], { sh: [1, 1, 0.8, 0.8] }); a = g.z - DW / 2; } run(a, N); }
}

// ───────────────────────── one door after another ─────────────────────────
export function gates(G, o = {}) {
  const r = seeded(o.seed || 1); const n = o.n || 8; const m = mesh(); const [W, H] = [1.05, 2.5]; const zs = []; let z = -1.5; for (let i = 0; i < n; i++) { zs.push(z); z -= (o.gap || 1.35) * (0.92 + r() * 0.2); } const N = z - 0.25;
  const E0 = ends(G, m, N, W, H, { low: ['wood', 0.95], ...(o.din ? { din: o.din } : {}), ...(o.dout ? { dout: o.dout } : {}) }); box(m, W, N, H); const T = 0.1; const all = []; const items = [...E0.leaves]; const lights = []; const walls = [...E0.walls, side(-W - 0.1, 0, N), side(W + 0.1, 0, N)];
  for (const [i, q] of zs.entries()) {
    for (const [zz, ry] of [[q, 0], [q - T, Math.PI]]) { across(m, zz, W, H, { w: DW, h: DH, low: ['wood', 0.95] }); doorway(m, 0, zz, ry, { w: DW, h: DH }); } lining(m, DW, DH, { z0: q - T, z1: q });
    const D = { k: 0, open: false, t: 0, turn: 0, jig: 0, ask: 0, tried: false, q: 1, shut: 0, push: 0, secs: 0.5 }; const it = leaf(G, { door: D }, { x: 0, z: q, ry: 0 }); items.push(it); walls.push(...jambs(q - T / 2, W, DW)); const w = { x: 0, z: q - T / 2, hw: DW / 2 + 0.06, hd: 0.07, ry: 0 }; walls.push(w); all.push({ i, z: q - T, D, it, w });
    if (i % 2 === 0) { const c = q + 0.62; m.tube('iron', 0, H - 0.06, c, 0.012, 0.12, { seg: 5, sh: 2 }); m.tube('glow', 0, H - 0.16, c, 0.035, 0.08, { seg: 8 }); lights.push({ x: 0, y: H - 0.3, z: c, i: 0.95, k: 0.5 }); }
  }
  items.push(G.mesh(m)); const REST = { k: 0, open: false, t: 0, turn: 0, jig: 0, ask: 0, tried: false, q: 1, shut: 0, push: 0 };
  const S = { items, walls, ports: E0.ports, lights, people: [], env: { ...INDOORS, fogK: 0.05 }, sound: 'floor', hand: 0.16, busy: true, fresh() { S.at = 0; S.run = -1; S.wait = 0; for (const g of all) { Object.assign(g.D, REST); g.past = false; g.w.x = 0; } },
    step(E, dt) {
      const { cam } = E; const u = (i) => (n < 2 ? 1 : i / (n - 1));
      // Every one that's left opens before she gets there, one after the other.
      if (S.run < 0 && o.ahead != null && S.at >= o.ahead) S.run = S.at; if (S.run >= 0 && S.run < n) { S.wait -= dt; if (S.wait <= 0) { const g = all[S.run]; S.run += 1; S.wait = 0.13; if (!g.D.open && !g.past) E.unlatch(g.D, 1, 0.7 * clamp(1.6 / (1 + (cam.z - g.z) * 0.12), 0.12, 1)); } }
      for (const g of all) {
        const { D } = g; const d = cam.z - g.z; if (g.i === S.at && !D.open && d < 1.2 && Math.abs(bearing(cam, 0, g.z)) < 1.1) E.unlatch(D, 0.8, 0.62);
        // It's shut as soon as she's out of the way of it. Later on that's right on her heels.
        if (!g.past && d < 0) { g.past = true; S.at = g.i + 1; } if (g.past && D.open && !D.shut && g.i !== o.stays && d < -mix(1.75, 0.98, Math.min(1, u(g.i) * 1.3))) { E.shut(D, { secs: mix(0.6, 0.17, u(g.i)), v: mix(0.4, 0.95, u(g.i)), rate: mix(0.96, 1.08, u(g.i)), pan: panOf(bearing(cam, 0, g.z)) * 0.6 }); g.w.x = 0; }
        // They don't open from this side.
        if (g.past && !D.open && !D.shut && d > -0.95 && d < 0 && Math.abs(bearing(cam, 0, g.z)) < 0.8 && !D.tried) { D.tried = true; D.jig = 0.001; snd.play('rattle', { v: 0.7, take: 1 + (Math.random() * 2 | 0) }); }
        move(D, dt); g.w.x = D.k < 0.55 ? 0 : 99; g.it.on = g.i <= S.at + 1 || D.open || all[g.i - 1]?.D.open;
      }
    } }; S.fresh(); return S;
}

// ───────────────────────── everything's on ─────────────────────────
// A kettle, a radio, a fan, a buzzer and a vacuum cleaner, with their backs to z = 0 or their middles at 0, 0.
function kettle(m, P) { const R = (r, y) => ring(18, (t) => P(r * Math.cos(t), y, r * Math.sin(t))); m.loft('iron', [R(0.085, 0), R(0.098, 0.02), R(0.1, 0.07), R(0.082, 0.125), R(0.045, 0.15)], { sh: 3, ends: '01' }); m.loft('dark', [R(0.012, 0.15), R(0.016, 0.165), R(0.013, 0.178)], { sh: 6, ends: '1' }); cord(m, 'iron', [P(0.085, 0.06, 0), P(0.13, 0.09, 0), P(0.155, 0.135, 0)], 0.013, { n: 8, sh: 3 }); cord(m, 'dark', [P(-0.075, 0.12, 0), P(-0.07, 0.21, 0), P(0, 0.235, 0), P(0.07, 0.21, 0), P(0.075, 0.12, 0)], 0.008, { n: 6, sh: 6 }); }
function radio(m, P, ry) { const b = (mat, a, y, c, w, h, d, k = {}) => m.pad(mat, ...P(a, y, c), w, h, d, { ry, r: 0.006, ...k }); b('dark', 0, 0.085, 0.045, 0.3, 0.17, 0.09, { r: 0.014, sh: 6 }); b('iron', -0.075, 0.08, 0.092, 0.115, 0.115, 0.004, { sh: 1.4, r: 0.004 }); for (let i = 0; i < 9; i++) b('black', -0.075, 0.034 + i * 0.0115, 0.0945, 0.1, 0.004, 0.002, { r: 0.001 }); b('gray', 0.07, 0.128, 0.0925, 0.12, 0.026, 0.003, { sh: 1.5, r: 0.002 }); b('white', 0.055, 0.128, 0.0945, 0.0018, 0.022, 0.002, { r: 0.0004 }); for (const a of [0.035, 0.1]) m.tube('iron', ...P(a, 0.065, 0.1), 0.019, 0.018, { axis: 'z', ry, seg: 16, sh: 3.2 }); limb(m, 'iron', P(0.13, 0.165, 0.03), P(0.2, 0.5, 0.0), 0.0024, 0.0016, { n: 5, sh: 4 }); cord(m, 'dark', [P(-0.12, 0.17, 0.045), P(-0.1, 0.205, 0.045), P(0.1, 0.205, 0.045), P(0.12, 0.17, 0.045)], 0.006, { n: 6, sh: 6 }); }
function fanBody(m, P) { const R = (r, y) => ring(20, (t) => P(r * Math.cos(t), y, r * Math.sin(t))); m.loft('enamel', [R(0.125, 0), R(0.128, 0.012), R(0.1, 0.032), R(0.03, 0.045), R(0.018, 0.06)], { sh: 1.4, ends: '0' }); limb(m, 'iron', P(0, 0.05, 0), P(0, 0.29, -0.02), 0.012, 0.011, { n: 8, sh: 3 }); const C = (r, c, t) => P(r * Math.cos(t), 0.33 + r * Math.sin(t), c); m.loft('enamel', [[0.03, -0.11], [0.052, -0.09], [0.055, -0.03], [0.02, -0.01]].map(([q, c]) => ring(14, (t) => C(q, c, t))), { sh: 1.4, ends: '01' }); for (const [q, c] of [[0.165, 0.02], [0.165, -0.01], [0.115, 0.052], [0.05, 0.064]]) cord(m, 'iron', [...ring(20, (t) => C(q, c, t)), C(q, c, 0)], 0.0022, { n: 4, sh: 4 }); for (let i = 0; i < 20; i++) { const t = i / 20 * TAU; cord(m, 'iron', [C(0.165, 0.02, t), C(0.115, 0.052, t), C(0.03, 0.066, t)], 0.0012, { n: 3, sh: 4 }); cord(m, 'iron', [C(0.165, -0.01, t), C(0.1, -0.035, t), C(0.05, -0.04, t)], 0.0012, { n: 3, sh: 3 }); } }
function blades(m) { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; const p = (r, t, c) => [r * Math.cos(a + t), r * Math.sin(a + t), c]; m.quad('enamel', p(0.025, -0.4, 0.012), p(0.14, -0.05, 0.016), p(0.15, 0.55, -0.012), p(0.03, 0.7, -0.012), { sh: 1.1 }); } m.tube('iron', 0, 0, 0.005, 0.026, 0.03, { axis: 'z', seg: 12, sh: 3 }); }
function buzzerBox(m, P, ry) { const b = (mat, a, y, c, w, h, d, k = {}) => m.pad(mat, ...P(a, y, c), w, h, d, { ry, r: 0.005, ...k }); b('enamel', 0, 0, 0.022, 0.12, 0.17, 0.044, { sh: 1.5 }); for (let i = 0; i < 6; i++) b('black', 0, 0.055 - i * 0.012, 0.045, 0.08, 0.005, 0.002, { r: 0.001 }); m.tube('iron', ...P(0, -0.045, 0.046), 0.022, 0.006, { axis: 'z', ry, seg: 16, sh: 3.4 }); m.tube('dark', ...P(0, -0.045, 0.051), 0.015, 0.01, { axis: 'z', ry, seg: 14, sh: 7 }); limb(m, 'iron', P(0, 0.085, 0.02), P(0, 1.0, 0.02), 0.007, 0.007, { n: 6, sh: 2 }); }
function vacuum(m, P, ry) { m.pad('enamel', ...P(0, 0.15, 0), 0.27, 0.2, 0.42, { ry, r: 0.07, sh: 1.25 }); m.pad('dark', ...P(0, 0.2, 0.05), 0.12, 0.13, 0.2, { ry, r: 0.02, sh: 5 }); for (const s of [-1, 1]) m.tube('dark', ...P(s * 0.14, 0.09, -0.1), 0.09, 0.035, { axis: 'x', ry, seg: 18, sh: 4 }); m.tube('dark', ...P(0, 0.035, 0.16), 0.035, 0.05, { axis: 'x', ry, seg: 12, sh: 4 }); cord(m, 'dark', [P(0, 0.17, 0.21), P(0.05, 0.24, 0.42), P(0.3, 0.2, 0.62), P(0.5, 0.36, 0.5), P(0.52, 0.72, 0.42)], 0.021, { n: 8, sh: 5 }); limb(m, 'iron', P(0.52, 0.72, 0.42), P(0.5, 0.04, 0.98), 0.016, 0.016, { n: 8, sh: 3 }); m.pad('dark', ...P(0.5, 0.025, 1.0), 0.28, 0.04, 0.09, { ry, r: 0.012, sh: 5 }); cord(m, 'dark', [P(0, 0.1, -0.21), P(-0.2, 0.012, -0.36), P(-0.5, 0.012, -0.3), P(-0.62, 0.012, -0.55)], 0.004, { n: 5, sh: 5 }); }

export function racket(G, o = {}) {
  const m = mesh(); const items = []; const [W, H, N] = [2.7, 2.55, -7.4]; const E0 = ends(G, m, N, W, H, { low: ['wood', 0.95], ...(o.din ? { din: o.din } : {}), ...(o.dout ? { dout: o.dout } : {}) }); box(m, W, N, H, { floor: 'floor' }); const walls = [...E0.walls, side(-W - 0.1, 0, N), side(W + 0.1, 0, N)]; const things = [];
  // What there is: where it is, what it sounds like, how it's turned off, and what's different about it when it's going.
  const add = (name, x, z, q) => { things.push({ name, x, z, v: 0.7, say: 'TURN IT OFF', off: 'switch', on: false, ...q }); return things[things.length - 1]; };
  payphone(m, W, -1.6, -Math.PI / 2); { const g = mesh(); callLamp(g, W, -1.6, -Math.PI / 2); const lamp = G.mesh(g, { on: false }); items.push(lamp); add('phone', W - 0.1, -1.6, { ring: 'bells', every: 3.1, v: 0.85, say: 'HANG UP', off: 'handset', show: (v) => { lamp.on = v; } }); }
  basin(m, -W, -2.0, Math.PI / 2, { soap: true }); { const g = mesh(); const P = spot(-W, 0, -2.0, Math.PI / 2); g.tube('ice', ...P(0, 0.9, 0.2), 0.008, 0.16, { seg: 6 }); const w = G.mesh(g, { on: false }); items.push(w); add('tap', -W + 0.3, -2.0, { loop: 'tap', v: 0.8, off: 'tapoff', say: 'TURN IT OFF', show: (v) => { w.on = v; } }); }
  { const tv = tvSet(G, -1.75, N + 0.5, 0.35, { on: true }); items.push(...tv.items, tv.screen); walls.push(tv.wall); add('tv', tv.at.x, tv.at.z, { loop: 'static', v: 0.8, light: tv.light, show: (v) => { tv.screen.on = v; tv.light.i = v ? 1.4 : 0; } }); }
  { stove(m, W - 0.34, -4.2, -Math.PI / 2); walls.push(block(W - 0.62, W, -3.88, -4.5)); kettle(m, spot(W - 0.36, 0.665, -4.2, 0.6)); const g = mesh(); for (let i = 0; i < 5; i++) g.pad('cloth', W - 0.24 - i * 0.012, 0.86 + i * 0.075, -4.3 - i * 0.015, 0.03 + i * 0.022, 0.05, 0.03 + i * 0.02, { r: 0.012, sh: 0.55 }); const steam = G.mesh(g, { on: false, gone: 0.6 }); items.push(steam); add('kettle', W - 0.4, -4.2, { loop: 'kettle', v: 0.75, say: 'TAKE IT OFF', off: 'lid', show: (v) => { steam.on = v; } }); }
  { tableAt(m, -W + 0.42, 0, -4.4, 0.62, 1.5, { mat: 'wood' }); walls.push(block(-W, -W + 0.75, -3.6, -5.2)); radio(m, spot(-W + 0.3, 0.745, -4.75, Math.PI / 2), Math.PI / 2); add('radio', -W + 0.4, -4.75, { loop: 'radio', v: 0.8 }); const c = clockFace(G, mesh, -W + 0.4, 0.845, -4.05, Math.PI / 2, { r: 0.07 }); c.set(3, 10); items.push(...c.items); add('alarm', -W + 0.45, -4.05, { loop: 'alarm', v: 0.7 }); }
  { tableAt(m, 1.95, 0, N + 0.42, 0.9, 0.5); walls.push(block(1.45, 2.45, N, N + 0.7)); const P = spot(1.95, 0.745, N + 0.4, 0); fanBody(m, P); const g = mesh(); blades(g); const b = G.mesh(g); const c = P(0, 0.33, 0.01); b.m = mat4.at(...c); items.push(b); add('fan', 1.95, N + 0.45, { loop: 'fan', v: 0.75, live: (t, on) => { b.m = mat4.at(c[0], c[1], c[2], 0, 0, on ? t * 17 : t); } }); }
  buzzerBox(m, spot(-0.95, 1.35, N, 0), 0); add('buzzer', -0.95, N + 0.1, { loop: 'buzzer', v: 0.6 }); vacuum(m, spot(1.55, 0, -2.7, 0.5), 0.5); walls.push(block(1.35, 1.8, -2.45, -2.95)); add('vacuum', 1.55, -2.7, { loop: 'vacuum', v: 0.75, far: 1.15 }); chair(m, -1.5, 0, -4.7, -Math.PI / 2 + 0.2); walls.push(block(-1.7, -1.3, -4.5, -4.9));
  tube(m, 0, H - 0.075, -2.1); tube(m, 0, H - 0.075, -5.3); items.push(...E0.leaves, G.mesh(m)); const lights = [{ x: 0, y: H - 0.3, z: -2.1, i: 1.6, tube: true }, { x: 0, y: H - 0.3, z: -5.3, i: 1.6, tube: true }, things.find((t) => t.light).light];
  const quiet = (t, fast = 0.04) => { t.on = false; t.show?.(false); t.live2?.stop(fast); t.live2 = null; t.now?.(fast); t.now = null; };
  const start = (E, t) => { if (t.on) return; t.on = true; t.due = 0; t.show?.(true); if (t.loop) { t.live2 = snd.loop(t.loop, { v: 0.0001 }); } S.n += 1; }; const S = { items, walls, ports: E0.ports, lights, people: [], env: { ...INDOORS }, sound: 'floor', hand: 0.12, busy: true, scan: true,
    fresh() { for (const t of things) quiet(t); S.n = S.off = 0; S.wait = 2.6; S.age = 0; S.done = false; S.spin = 0; S.last = null; E0.ports.out.door.locked = true; }, leave() { for (const t of things) quiet(t, 0.3); }, gone() { for (const t of things) quiet(t); },
    enter(E) { if (!S.hook) { S.hook = true; E.V.onEnd(() => { for (const t of things) quiet(t); }); } },
    step(E, dt) {
      const { cam } = E; const soft = gentle(); const most = soft ? 5 : o.most || 12; const on = things.filter((t) => t.on); for (const t of things) { t.live?.((S.spin += t.name === 'fan' && t.on ? dt : 0), t.on); if (!t.on) continue; const d = dist(cam, t.x, t.z); const v = (soft ? 0.5 : 1) * t.v * clamp(1.7 / (0.75 + d * 0.42), 0.3, 1.5); const pan = panOf(bearing(cam, t.x, t.z)); if (t.loop) t.live2.set({ v, pan }); else { t.due -= dt; if (t.due <= 0) { t.due = t.every; t.now = snd.play(t.ring, { v, pan }); } } }
      if (S.done) return; S.age += dt; S.wait -= dt;
      // The next one. It's never one that she's looking at, and it's never the one that she's just turned off.
      const u = clamp(S.off / most, 0, 1); if (S.n < most && S.wait <= 0 && S.age < 95) { const l = things.filter((t) => !t.on && t !== S.last && (behind(E, t.x, t.z, 0.02) || on.length === 0)); if (l.length && on.length < 6) { start(E, l[Math.floor(Math.random() * l.length)]); if (u > 0.35 && l.length > 1 && on.length < 4 && S.n < most && Math.random() < 0.5) start(E, l.find((t) => !t.on)); } S.wait = mix(7.5, 3.2, u); }
      const t = on.filter((q) => by(E, q.x, q.z, q.far || 1.35, 0.7)).sort((a, b) => Math.abs(bearing(cam, a.x, a.z)) - Math.abs(bearing(cam, b.x, b.z)))[0];
      if (t) E.offer(t.say, () => { quiet(t); put(E, t.off, t.x, t.z, { v: 0.8, ...(t.off === 'handset' ? { take: 1 } : {}) }); S.off += 1; S.last = t; S.wait = Math.min(S.wait, mix(1.3, 0.12, S.off / most)); E.offer(null); }); else E.offer(null);
      // That's all of them. If it's gone on for long enough, it stops by itself. Then there's nothing at all.
      if ((S.n >= most && !on.length) || S.age > 112) { for (const q of things) quiet(q); S.done = true; S.busy2 = false; E.offer(null); E0.ports.out.door.locked = false; E.d.mute = 3; snd.mute(true); }
    },
    bot(E) { const on = things.filter((t) => t.on); if (!on.length) return S.done ? null : [0, -3.2]; const t = on.sort((a, b) => dist(E.cam, a.x, a.z) - dist(E.cam, b.x, b.z))[0]; return [t.x, t.z, 'press']; } }; S.fresh(); return S;
}

// ───────────────────────── keep the doors shut ─────────────────────────
export function keepshut(G, o = {}) {
  const m = mesh(); const items = []; const [W, H, N] = [1.5, 2.5, -8.4]; const E0 = ends(G, m, N, W, H, { low: ['wood', 0.95], ...(o.din ? { din: o.din } : {}) }); const gaps = [-1.7, -4.2, -6.7].flatMap((z) => [{ s: -1, z }, { s: 1, z }]); box(m, W, N, H, { gaps }); const walls = [...E0.walls]; const all = [];
  for (const g of gaps) {
    const ry = -g.s * Math.PI / 2; doorway(m, g.s * W, g.z, ry, { w: DW, h: DH }); const D = { k: 1, open: true, t: 9, turn: 0, jig: 0, ask: 0, q: 1, shut: 0, push: 0 }; const it = leaf(G, { door: D }, { x: g.s * W, z: g.z, ry }); items.push(it); all.push({ ...g, x: g.s * W, D, it });
    // There's nothing in any of them. It's a cupboard's worth of dark, and a back wall that you can only just see.
    const X = (d) => g.s * (W + d); const [a, b] = [g.z + 0.75, g.z - 0.75]; m.quad('floor', [X(0), 0, a], [X(1.5), 0, a], [X(1.5), 0, b], [X(0), 0, b], { sh: 0.4 }); m.quad('plaster', [X(1.5), 0, a], [X(1.5), 0, b], [X(1.5), H, b], [X(1.5), H, a], { sh: 0.22 }); for (const c of [a, b]) m.quad('plaster', [X(0), 0, c], [X(1.5), 0, c], [X(1.5), H, c], [X(0), H, c], { sh: 0.25 }); m.quad('black', [X(0), H, a], [X(1.5), H, a], [X(1.5), H, b], [X(0), H, b]); for (const c of [[a, g.z + DW / 2], [g.z - DW / 2, b]]) m.quad('plaster', [X(0.05), 0, c[0]], [X(0.05), 0, c[1]], [X(0.05), H, c[1]], [X(0.05), H, c[0]], { sh: 0.3 });
  }
  for (const s of [-1, 1]) walls.push(side(s * (W + 0.1), 0, N)); tube(m, 0, H - 0.075, -2.6); tube(m, 0, H - 0.075, -6.0); items.push(...E0.leaves, G.mesh(m)); const set = (g, v) => Object.assign(g.D, { k: v ? 1 : 0, open: !!v, t: 9, turn: 0, shut: 0 });
  const S = { items, walls, ports: E0.ports, lights: [{ x: 0, y: H - 0.3, z: -2.6, i: 1.6, tube: true }, { x: 0, y: H - 0.3, z: -6.0, i: 1.6, tube: true }], people: [], env: { ...INDOORS }, sound: 'floor', hand: 0.14, busy: true,
    fresh() { for (const g of all) set(g, 1); S.left = gentle() ? 2 : o.again ?? 6; S.wait = 0; S.age = 0; S.done = false; E0.ports.out.door.locked = true; },
    step(E, dt) {
      const { cam } = E; for (const g of all) move(g.D, dt); if (S.done) return; S.age += dt; S.wait -= dt; const open = all.filter((g) => g.D.open);
      const g = open.filter((q) => !q.D.shut && by(E, q.x, q.z, 1.55, 0.95)).sort((a, b) => dist(cam, a.x, a.z) - dist(cam, b.x, b.z))[0]; if (g) E.offer('SHUT IT', () => { E.shut(g.D, { secs: 0.42, v: 0.85, pan: panOf(bearing(cam, g.x, g.z)) }); E.offer(null); S.wait = rnd(0.7, 2.6); }); else E.offer(null);
      if (open.length) { if (S.left > 0 && S.wait <= 0 && open.length < 5 && S.age < 80) { const l = all.filter((q) => !q.D.open && behind(E, q.x, q.z, 0.12) && dist(cam, q.x, q.z) > 1.3); if (l.length && Math.random() < 0.7) { set(l[Math.floor(Math.random() * l.length)], 1); S.left -= 1; } S.wait = rnd(1.4, 4.2); } return; }
      // All six. The other door's open, and it did that by itself.
      S.done = true; E.offer(null); E.d.mem.shut = true; const D = E0.ports.out.door; D.locked = false; D.stay = true; setTimeout(() => { if (E.V.alive && !E.over && E.cur === S) E.unlatch(D, 1.3, 0.6); }, 1100);
    },
    bot(E) { const g = all.filter((q) => q.D.open && !q.D.shut).sort((a, b) => dist(E.cam, a.x, a.z) - dist(E.cam, b.x, b.z))[0]; return g && !S.done ? [g.x, g.z, 'press'] : null; } }; S.fresh(); return S;
}

// ───────────────────────── hold it shut ─────────────────────────
export function hold(G, o = {}) {
  const m = mesh(); const [W, H, N] = [1.5, 2.45, -4.6]; const E0 = ends(G, m, N, W, H, { low: ['wood', 0.95], ...(o.dout ? { dout: o.dout } : {}) }); box(m, W, N, H, { floor: 'floor' }); const r = seeded(o.seed || 3); const items = [...E0.leaves];
  // A linen cupboard: shelves down one side, with folded sheets on them, and a stepladder.
  for (const y of [0.4, 0.85, 1.3, 1.75]) { m.box('wood', -W + 0.24, y, -2.5, 0.46, 0.025, 2.9, { sh: 1.5 }); for (let z = -1.25; z > -3.8; z -= 0.42) if (r() < 0.8) for (let i = 0; i < 1 + Math.floor(r() * 4); i++) m.pad('cloth', -W + 0.24, y + 0.045 + i * 0.065, z, 0.36 + r() * 0.03, 0.06, 0.34, { r: 0.022, sh: 0.9 + r() * 0.35, ry: (r() - 0.5) * 0.06 }); } for (const z of [-1.06, -3.94]) m.box('wood', -W + 0.24, 1.0, z, 0.46, 2.0, 0.03, { sh: 1.4 });
  for (const s of [-1, 1]) { limb(m, 'wood', [1.2, 0, -3.3 + s * 0.2], [1.36, 1.35, -3.3 + s * 0.15], 0.018, 0.018, { n: 4, sh: 1.6 }); } for (let i = 1; i < 5; i++) m.box('wood', 1.2 + 0.16 * i / 4.6, i * 0.29, -3.3, 0.09, 0.022, 0.38, { sh: 1.7 }); m.tube('iron', 0, H - 0.06, -2.2, 0.012, 0.12, { seg: 5, sh: 2 }); m.tube('glow', 0, H - 0.16, -2.2, 0.035, 0.08, { seg: 8 }); items.push(G.mesh(m));
  const S = { items, walls: [...E0.walls, side(-W - 0.1, 0, N), side(W + 0.1, 0, N), block(-W, -W + 0.5, -1.05, -3.95), block(1.12, W, -3.0, -3.6)], ports: E0.ports, lights: [{ x: 0, y: H - 0.3, z: -2.2, i: 1.3, k: 0.4 }], people: [], env: { ...INDOORS }, sound: 'floor', hand: 0.12, busy: true,
    fresh() { S.on = 0; S.age = 0; S.wait = 0; S.sum = 0; S.need = gentle() ? 7 : rnd(12, 38); S.air = null; S.hit = 0; S.had = false; E0.ports.out.door.locked = true; },
    leave() { S.air?.(0.5); S.air = null; },
    step(E, dt) {
      const { cam } = E; const D = E0.ports.in.door; if (!D) return; if (!S.on) { if (cam.z < -1.9) { S.on = 1; S.wait = 0.6; D.shy = true; D.stay = false; if (D.open) E.shut(D, { secs: 0.3, v: 0.7 }); } return; }
      if (S.on > 1) return; S.age += dt; S.wait -= dt; S.hit = Math.max(0, S.hit - dt * 5); D.push = S.hit; const near = dist(cam, 0, 0) < 1.15; const has = near && E.holding;
      if (near && Math.abs(bearing(cam, 0, 0)) < 1.2) E.offer('HOLD IT SHUT', () => {}); else E.offer(null);
      // It's somebody's whole weight, and then it isn't for a while, and there's no telling when.
      if (S.wait <= 0 && S.sum < S.need) { const u = S.sum / S.need; S.wait = Math.random() < 0.3 ? rnd(0.3, 0.6) : rnd(0.8, 3.4) * (1 + u); S.hit = 1; put(E, 'lean', 0, 0, { v: rnd(0.55, 1.05), rate: rnd(0.92, 1.05) }); if (Math.random() < 0.35) D.turn = 0.5; if (has) E.V.body.kick({ f: -rnd(0.2, 0.36), y: -0.05, pitch: rnd(0.12, 0.3), roll: rnd(-0.25, 0.25) }); } D.turn *= Math.exp(-dt * 2.5);
      if (has) { S.had = true; S.sum += dt; E.V.body.scare(Math.min(1, S.sum / 4)); if (!S.air && S.sum > 5) S.air = snd.play('breath', { v: 0.13 }); if (S.air && S.sum > 13) { S.air(3); S.air = () => {}; } }
      // She lets go, or she never took hold of it. Either way it stays shut, and there wasn't anybody.
      if ((S.had && !has) || (!S.had && S.age > 21)) { S.on = 2; D.push = 0; D.k = 0; D.turn = 0; S.air?.(1.2); S.air = null; E.offer(null); D.shy = false; E0.ports.out.door.locked = false; E.d.mem.held = S.had ? Math.round(S.sum) : -1; E.d.mute = 2; snd.mute(true, 0.3); }
    },
    bot() { return S.on === 1 ? (S.sum > S.need + 1 ? [0, -0.5] : [0, -0.55, 'hold']) : null; } }; S.fresh(); return S;
}

// ───────────────────────── with her back to the room ─────────────────────────
export function job(G, o = {}) {
  const sink = o.what !== 'dial'; const m = mesh(); const [W, H, N] = [2.1, 2.5, -5.6]; const E0 = ends(G, m, N, W, H, { low: sink ? ['tile', 1.3] : ['wood', 0.95], ...(o.din ? { din: o.din } : {}), ...(o.dout ? { dout: o.dout } : {}) }); box(m, W, N, H, sink ? { floor: 'tile', low: ['tile', 1.3] } : {}); const items = [...E0.leaves]; const at = { x: W, z: -2.9 }; const walls = [...E0.walls, side(-W - 0.1, 0, N), side(W + 0.1, 0, N)];
  // Behind her there's a table with a chair at it, and a coat on a hook.
  tableAt(m, -W + 0.42, 0, -2.7, 0.6, 1.1); walls.push(block(-W, -W + 0.75, -2.1, -3.3)); coat(m, -W + 0.12, 1.62, -4.6, Math.PI / 2, { sh: 0.5 }); const c = mesh(); chair(c, 0, 0, 0, 0); const seat = G.mesh(c); items.push(seat); const SEAT = [-W + 0.92, -2.7]; const sw = { x: SEAT[0], z: SEAT[1], hw: 0.2, hd: 0.2, ry: 0 }; walls.push(sw); const place = (x, z, ry) => { seat.m = mat4.at(x, 0, z, ry); sw.x = x; sw.z = z; };
  let water = null; const on = {}; if (sink) { basin(m, W, at.z, -Math.PI / 2, { soap: true }); const g = mesh(); g.tube('ice', ...spot(W, 0, at.z, -Math.PI / 2)(0, 0.9, 0.2), 0.008, 0.16, { seg: 6 }); water = G.mesh(g); items.push(water); } else { const [a, b] = [mesh(), mesh()]; payphone(a, W, at.z, -Math.PI / 2, {}); payphone(b, W, at.z, -Math.PI / 2, { off: true }); on.up = G.mesh(a); on.down = G.mesh(b, { on: false }); const g = mesh(); callLamp(g, W, at.z, -Math.PI / 2); items.push(on.up, on.down, G.mesh(g)); }
  wallClock(m, -W, 2.0, -1.3, Math.PI / 2, { h: 3, min: 10 }); tube(m, 0.3, H - 0.075, -2.9); items.push(G.mesh(m)); const stop = () => { S.run?.stop(0.1); S.run = null; S.rub?.stop(0.1); S.rub = null; S.line?.stop(0.05); S.line = null; };
  const S = { items, walls, ports: E0.ports, lights: [{ x: 0.3, y: H - 0.3, z: -2.9, i: 1.7, tube: true }, ...(sink ? [] : [{ x: W - 0.36, y: 1.66, z: at.z, i: 0.7, k: 1.1, far: 9 }])], people: [], env: { ...INDOORS }, sound: sink ? 'tile' : 'floor', hand: 0.12, busy: true,
    fresh() { stop?.(); S.sum = 0; S.n = 0; S.done = false; S.moved = false; S.need = gentle() ? 6 : rnd(9, 15); S.turn = rnd(3.5, 8); place(SEAT[0], SEAT[1], -Math.PI / 2); if (water) water.on = true; if (on.up) { on.up.on = true; on.down.on = false; } E0.ports.out.door.locked = true; S.state = ''; },
    enter(E) { if (!S.hook) { S.hook = true; E.V.onEnd(stop); } if (sink && !S.done && !S.run) { S.run = snd.loop('tap', { v: 0.0001 }); } }, leave() { stop(); },
    // Most of the time nothing's any different when she looks around.
    other(E) { if (S.moved || !o.odd || !behind(E, seat.m[12], seat.m[14], 0.35)) return; S.moved = true; const q = Math.random(); if (q < 0.4) place(SEAT[0] + 0.5, SEAT[1] - 0.12, -Math.PI / 2 + 0.5); else if (q < 0.75) place(0.15, -3.1, Math.PI / 2 + 0.15); else place(SEAT[0], SEAT[1], Math.PI / 2); },
    step(E, dt) {
      const { cam } = E; const near = by(E, at.x - 0.1, at.z, 1.25, 0.85); S.run?.set({ v: 0.55 * clamp(1.6 / (0.8 + dist(cam, at.x, at.z) * 0.5), 0.2, 1), pan: panOf(bearing(cam, at.x, at.z)) }); if (S.done) return;
      const finish = () => { S.done = true; E.offer(null); const D = E0.ports.out.door; D.locked = false; put(E, 'handle', 0, N, { v: 0.5 }); };
      if (sink) { if (near) E.offer('WASH YOUR HANDS', () => {}); else E.offer(null); const has = near && E.holding; if (has && !S.rub) S.rub = snd.loop('washing', { v: 0.8 }); if (!has && S.rub) { S.rub.stop(0.2); S.rub = null; } if (has) { S.sum += dt; if (S.sum > S.turn) S.other(E); if (S.sum > S.need) { stop(); snd.play('tapoff', { v: 0.7 }); water.on = false; E.d.mem.washed = true; finish(); } } return; }
      if (S.state === 'wait') return; if (!near) { E.offer(null); return; }
      if (!S.state) E.offer('PICK IT UP', () => { S.state = 'dial'; on.up.on = false; on.down.on = true; snd.play('handset', { v: 0.8, take: 0 }); S.line = snd.loop('dial', { v: 0.45 }); }); else if (S.state === 'dial') E.offer('DIAL', () => { S.n += 1; S.line?.stop(0.02); S.line = null; snd.play('press', { v: 0.6, rate: rnd(1.1, 1.3) }); if (S.n > 4) S.other(E); if (S.n < 10) return;
        // It rings at the other end, and somebody picks it up, and they don't say anything.
        S.state = 'wait'; E.offer(null); const go = async () => { for (let i = 0; i < 1 + Math.floor(Math.random() * 3); i++) { await sleep(1500); if (!E.V.alive || E.cur !== S) return; const f = snd.play('bells', { v: 0.16, far: 900, take: 1 }); await sleep(1700); f?.(0.2); } await sleep(rnd(400, 1700)); if (!E.V.alive || E.cur !== S) return; S.line = snd.loop('line', { v: 0.6 }); S.state = 'line'; }; go(); });
      else if (S.state === 'line') E.offer('HANG UP', () => { stop(); on.up.on = true; on.down.on = false; snd.play('handset', { v: 0.8, take: 1 }); E.d.mem.called = true; finish(); });
    },
    bot() { return S.done ? null : [at.x - 0.75, at.z, sink ? 'hold' : 'press', at.x, at.z]; } }; S.fresh(); return S;
}
const sleep = (ms) => new Promise((f) => setTimeout(f, ms));

// ───────────────────────── what did you see? ─────────────────────────
const NUM = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'];
export function count(G, o = {}) {
  const m = mesh(); const [W, H, N] = [2.5, 2.55, -6.6]; const E0 = ends(G, m, N, W, H, { low: ['wood', 0.95] }); box(m, W, N, H, { floor: 'floor', gaps: [{ s: -1, z: -4.6 }] }); const items = [...E0.leaves]; tableAt(m, 0.75, 0, -3.3, 1.0, 1.9, { mat: 'wood' }); m.pad('cloth', 0.75, 0.75, -3.3, 0.3, 0.012, 1.5, { r: 0.004, sh: 1.1 }); m.tube('enamel', 0.75, 0.8, -3.1, 0.05, 0.1, { r2: 0.06, seg: 14, sh: 1.5, inside: true }); const c = mesh(); chair(c, 0, 0, 0, 0); const one = G.mesh(c);
  const seats = [[-0.02, -2.75, Math.PI / 2], [1.52, -3.8, -Math.PI / 2], [-0.02, -3.85, Math.PI / 2], [1.52, -2.75, -Math.PI / 2], [0.75, -4.55, Math.PI], [0.75, -2.05, 0]].map(([x, z, ry], i) => ({ ...one, m: mat4.at(x, 0, z, ry + (i % 3 - 1) * 0.09) })); items.push(...seats); const walls = [...E0.walls, side(-W - 0.1, 0, N), side(W + 0.1, 0, N), block(0.1, 1.4, -2.3, -4.3)];
  const D = { k: 0, open: false, t: 0, turn: 0, jig: 0, ask: 0, q: 1, shut: 0, push: 0 }; doorway(m, -W, -4.6, Math.PI / 2, { w: DW, h: DH }); items.push(leaf(G, { door: D }, { x: -W, z: -4.6, ry: Math.PI / 2 })); { const X = (d) => -W - d; const [a, b] = [-3.9, -5.3]; m.quad('plaster', [X(1.2), 0, a], [X(1.2), 0, b], [X(1.2), H, b], [X(1.2), H, a], { sh: 0.25 }); for (const q of [a, b]) m.quad('plaster', [X(0), 0, q], [X(1.2), 0, q], [X(1.2), H, q], [X(0), H, q], { sh: 0.25 }); m.quad('floor', [X(0), 0, a], [X(1.2), 0, a], [X(1.2), 0, b], [X(0), 0, b], { sh: 0.4 }); }
  m.box('wood', W - 0.02, 1.7, -1.5, 0.03, 0.09, 0.9, { sh: 1.6 }); const k = mesh(); coat(k, W - 0.1, 1.62, -1.5, -Math.PI / 2, { sh: 0.5 }); const jacket = G.mesh(k); items.push(jacket); bag(m, -W + 0.3, 0, -1.4, 0.5); wallClock(m, 0.0, 2.32, N, 0, { h: 3, min: 10, r: 0.12 }); tube(m, 0, H - 0.075, -3.3); items.push(G.mesh(m));
  // The first time it's whatever it is. The next time it's whatever she's said.
  const S = { items, walls, ports: E0.ports, lights: [{ x: 0, y: H - 0.3, z: -3.3, i: 1.8, k: 0.26, tube: true }], people: [], env: { ...INDOORS }, sound: 'floor', hand: 0.12, way: () => [[-1.2, -1.5], [-1.2, -5.1], [0, N + 0.7], [0, N - 0.8]], set(q) { seats.forEach((s, i) => { s.on = i < q.chairs; s.was0 = s.on; }); jacket.on = q.coat; Object.assign(D, { k: q.door ? 1 : 0, open: q.door }); }, fresh(E) { S.set((E?.d && (o.again ? E.d.saw : E.d.is)) || { chairs: 4, coat: true, door: false }); } }; S.fresh(); return S;
}
export function asking(G, o = {}) {
  const S = hall(G, { len: 4.4, end: 'door', mouth: 'door', doors: 0, lit: [1], things: false, hand: 0.12, seed: 77 }); S.busy = true; const D = S.ports.out.door; Object.assign(S, { fresh() { S.state = 0; D.locked = true; },
    step(E) { if (S.state || E.cam.z > -1.2) return; S.state = 1; (async () => {
      const is = E.d.is; const saw = { ...is }; const low = clamp(is.chairs - 1 - Math.floor(Math.random() * 2), 1, 3); const ms = 30000; const q1 = await E.O.ask('HOW MANY CHAIRS WERE THERE?', [0, 1, 2, 3].map((i) => NUM[low + i]), { ms }); if (!E.V.alive) return; if (q1 != null) saw.chairs = low + q1; await sleep(650);
      const which = Math.random() < 0.5 ? 'door' : 'coat'; const q2 = await E.O.ask(which === 'door' ? 'WAS THE OTHER DOOR OPEN?' : 'WAS THERE A COAT ON THE HOOK?', ['YES', 'NO'], { ms }); if (!E.V.alive) return; if (q2 != null) saw[which] = q2 === 0; await sleep(500); E.d.saw = saw; E.d.mem.saw = { said: saw.chairs, was: is.chairs }; S.links.out?.seg.fresh(E); D.locked = false; })(); },
    bot: () => (D.locked ? [0, -1.6, 'pick'] : null) }); S.fresh(); return S;
}

// ───────────────────────── carry the light ─────────────────────────
// A lantern: a base with a wheel on it, a glass with a flame in it, and a handle.
function lantern(G) { const m = mesh(); const R = (r, y) => ring(18, (t) => [r * Math.cos(t), y, r * Math.sin(t)]); m.loft('iron', [R(0.075, 0), R(0.08, 0.012), R(0.078, 0.05), R(0.05, 0.068), R(0.046, 0.08)], { sh: 2.6, ends: '01' }); m.loft('iron', [R(0.046, 0.215), R(0.05, 0.225), R(0.034, 0.262), R(0.012, 0.275)], { sh: 2.6, ends: '01' }); for (const s of [-1, 1]) cord(m, 'iron', [[s * 0.072, 0.03, 0], [s * 0.082, 0.14, 0], [s * 0.052, 0.225, 0]], 0.005, { n: 5, sh: 3 }); cord(m, 'iron', [[-0.06, 0.225, 0], [-0.055, 0.32, 0.01], [0, 0.35, 0.015], [0.055, 0.32, 0.01], [0.06, 0.225, 0]], 0.0028, { n: 4, sh: 3.4 }); m.tube('iron', 0.09, 0.045, 0, 0.011, 0.02, { axis: 'x', seg: 10, sh: 3 }); const g = mesh(); g.loft('glow', [R(0.03, 0.084), R(0.043, 0.12), R(0.043, 0.17), R(0.032, 0.21)], { sh: 0.75 }); return [G.mesh(m), G.mesh(g, { gain: 0.8 })]; }
export function carry(G, o = {}) {
  const n = o.n || 2; const m = mesh(); const [W, H] = [1.15, 2.5]; const step = 5.4; const N = -(n + 1) * step - 0.6; const E0 = ends(G, m, N, W, H, { low: ['wood', 0.95], mat: 'plaster' }); box(m, W, N, H, { floor: 'floor' }); const items = [...E0.leaves]; const walls = [...E0.walls, side(-W - 0.1, 0, N), side(W + 0.1, 0, N)]; const all = [];
  for (let i = 0; i < n; i++) { const z = -(i + 1) * step; for (const [zz, ry] of [[z, 0], [z - 0.1, Math.PI]]) { across(m, zz, W, H, { w: DW, h: DH, low: ['wood', 0.95] }); doorway(m, 0, zz, ry, { w: DW, h: DH }); } lining(m, DW, DH, { z0: z - 0.1, z1: z }); const D = {}; const w = { x: 0, z: z - 0.05, hw: DW / 2 + 0.06, hd: 0.07, ry: 0 }; walls.push(...jambs(z - 0.05, W, DW), w); items.push(leaf(G, { door: D }, { x: 0, z, ry: 0 })); all.push({ z, D, w }); }
  // Doors down the sides that nobody's behind, and dead tubes.
  for (let z = -2.2; z > N + 1.2; z -= 3.6) for (const s of [-1, 1]) { const q = z - (s > 0 ? 1.3 : 0); if (q < N + 0.8 || all.some((g) => Math.abs(g.z - q) < 0.8)) continue; dormDoor(m, s * W, q, -s * Math.PI / 2); } for (let i = 0; i <= n; i++) tube(m, 0, H - 0.075, -(i + 0.5) * step, { on: false }); const lamp = lantern(G); items.push(...lamp, G.mesh(m)); const light = { x: 0, y: 0.32, z: -1, i: 0, k: 0.55, far: 16 }; const fill = { x: 0, y: 1.3, z: -1, i: 0, k: 0.5, far: 16 };
  const out = E0.ports.out; all.push({ z: N, get D() { return out.door; }, last: true }); const set = (x, z) => { S.at = { x, z }; for (const it of lamp) { it.m = mat4.at(x, 0, z, 0.6); it.on = true; } }; const REST = { k: 0, open: false, t: 0, turn: 0, jig: 0, ask: 0, tried: false, q: 1, shut: 0, push: 0 };
  const S = { items, walls, ports: E0.ports, lights: [light, fill], people: [], env: { ...INDOORS, amb: 0.0035, fogK: 0.05, fogC: 0.01, fogS: 0.01 }, sound: 'floor', hand: 0, busy: true,
    fresh() { for (const g of all) if (!g.last) { Object.assign(g.D, REST); g.w.x = 0; g.seen = false; } S.has = false; S.dark = 0; S.sum = 0; S.moved = 0; S.puff = false; S.near = null; out.door.shy = true; set(0.62, -1.15); Object.assign(light, { x: S.at.x, y: 0.3, z: S.at.z, i: 1.25 }); Object.assign(fill, { x: S.at.x * 0.6, y: 1.2, z: S.at.z, i: 0.45 }); }, enter() { out.door.shy = true; }, leave() { S.air?.(0.5); },
    // Somewhere else that isn't where she put it. She was facing the door the whole time.
    shift(E, g) { if (!o.odd || S.moved > 1 || Math.random() > 0.65) return; const back2 = Math.random() < 0.7 || g.last; const z = back2 ? Math.min(g.z + step - 1.1, S.at.z + rnd(1.3, 2.6)) : g.z - rnd(1.5, 2.4); if (back2 && !behind(E, S.at.x, S.at.z, 0.1)) return; S.moved += 1; set(back2 ? -S.at.x : 0.55, z); },
    step(E, dt) {
      const { cam } = E; for (const g of all) if (!g.last) { move(g.D, dt); g.w.x = g.D.k < 0.55 ? 0 : 99; }
      const f = 1 + (E.calm ? 0 : 0.05 * Math.sin(E.t * 9.1) + 0.04 * Math.sin(E.t * 14.3)); if (S.has) { const [s, c] = [Math.sin(cam.yaw), Math.cos(cam.yaw)]; Object.assign(light, { x: cam.x + s * 0.35 + c * 0.25, y: 0.95, z: cam.z - c * 0.35 + s * 0.25, i: 1.9 * f }); fill.i = 0; } else { Object.assign(light, { x: S.at.x, y: 0.3, z: S.at.z, i: 1.25 * f }); Object.assign(fill, { x: S.at.x * 0.6, y: 1.2, z: S.at.z, i: 0.45 * f }); S.dark += E.t > 2 && S.sum + S.dark > 0 ? dt : 0; }
      const g = all.find((q) => !q.D.open && !q.D.shut && cam.z > q.z && cam.z - q.z < 1.15); const at = g && Math.abs(bearing(cam, 0, g.z)) < 0.9;
      if (!S.has && by(E, S.at.x, S.at.z, 1.25, 1.0) && !(at && S.put === g)) E.offer(S.put ? 'PICK UP THE LAMP' : 'TAKE THE LAMP', () => { S.has = true; for (const it of lamp) it.on = false; put(E, 'lid', cam.x, cam.z, { v: 0.25, rate: 1.7 }); E.offer(null); });
      else if (at && S.has) E.offer('PUT THE LAMP DOWN', () => { S.has = false; S.put = g; S.sum = 0; S.dark = 0.01; const [s, c] = [Math.sin(cam.yaw), Math.cos(cam.yaw)]; set(clamp(cam.x - s * 0.55 + c * 0.45, -0.85, 0.85), cam.z + c * 0.55 + s * 0.45); put(E, 'lid', S.at.x, S.at.z, { v: 0.35, rate: 1.5 }); });
      else if (at) { E.offer('OPEN THE DOOR', () => {}); if (E.holding) { if (!S.sum) snd.play('handle', { v: 0.7, rate: 0.8 }); S.sum += dt; g.D.turn = clamp(S.sum * 3, 0, 1); if (S.sum > 0.5) g.D.k = Math.min(0.09, (S.sum - 0.5) * 0.07); if (S.sum > 1.9) { S.sum = 0; S.shift(E, g); if (g.last) { g.D.stay = true; g.D.shy = false; } E.unlatch(g.D, 2.2, 0.7, true); E.offer(null); } } else if (S.sum) { S.sum = 0; g.D.turn = 0; g.D.k = 0; } } else E.offer(null);
      // The only time that she can hear herself is when it's out of her hands.
      if (!S.has && S.put && dist(cam, S.at.x, S.at.z) > 1.7) E.V.body.scare(0.7); if (!S.puff && !S.has && S.put && dist(cam, S.at.x, S.at.z) > 1.7) { S.puff = true; S.air = snd.play('breath', { v: 0.11 }); setTimeout(() => S.air?.(2.5), 7000); }
    },
    bot(E) { const g = all.find((q) => !q.D.open && E.cam.z > q.z); if (!S.put && !S.has) return [S.at.x, S.at.z, 'press']; if (!g) return null; if (E.cam.z - g.z > 1.1) return [0, g.z + 0.8]; return [0, g.z + 0.8, S.has ? 'press' : 'hold', 0, g.z]; } }; S.fresh(); return S;
}
