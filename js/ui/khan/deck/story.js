// Ghost stories (Agnes Khan's horror; docs/khan/HORROR17.md). Darley's.
//
// Five beds in a ring in the common room, and a candle at the foot of each. Four of them take turns, and there's nobody in the beds. A story's told a line at a time, the player
// goes on when they've read it, and she can walk around while it's going on. When it's over its candle goes out. The fifth bed's hers, and what's picked in her story happens
// in the room. What the girls say is in content/…/horror/deck/story.js.
//
// spec: { tales: [{ id, says, t: [lines] }] (four), mine: { start: [lines], picks: [[{ id, b, t }] × 3] × 3, ask }, away }
// Out of the window there's a power station with three chimneys. While the girl from the coast tells hers there are four, and nothing says so.
import { h, win, clear, btn } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { mat4 } from '../gl.js';
import { hall, leaf, lining, doorway, DW, DH } from '../halls.js';
import { across, side } from '../odd.js';
import { wall } from '../school.js';
import { mesh, bedFrame, chair } from '../places.js';
import { at as spot, pillow, mattress } from '../models.js';
import { cover, curtain } from '../cloth.js';
import { block, turned, tubeOf, dice } from '../shape.js';
import { corkAt, clockAt } from '../fittings.js';
import * as I from '../indoors.js';
import { flatWhisper } from '../whisper.js';
import { gentle, clamp, ease, wrap, bearing, dist, panOf, coarse } from '../view.js';
import { mulberry } from './chairs.js';

const TAU = Math.PI * 2; const [W, N, H] = [4.7, -10, 3]; const MID = -5.1; const HERS = 2; // which of the beds is hers
const ANGLE = (i) => Math.PI / 5 + i * TAU / 5; const NEAR = 1.55; // how far from the middle the feet of the beds are

// ───────────────────────── the room ─────────────────────────
function common(E, r) {
  const { G } = E; const m = mesh(); across(m, -0.06, W, H, { w: DW, h: DH, low: ['wood', 0.95] }); doorway(m, 0, -0.06, Math.PI, { w: DW, h: DH }); lining(m); const holes = [-3, 0, 3].map((x) => ({ from: x + W - 1.15, to: x + W + 1.15, lo: 0.98, hi: 2.62 }));
  wall(m, [-W, N], [W, N], H, { low: ['wood', 0.95], holes }); for (const s of [-1, 1]) wall(m, s > 0 ? [W, N] : [-W, 0], s > 0 ? [W, 0] : [-W, N], H, { low: ['wood', 0.95] }); m.quad('floor', [-W, 0, 0], [W, 0, 0], [W, 0, N], [-W, 0, N], { sh: 1.1 }); m.quad('plaster', [-W, H, N], [W, H, N], [W, H, 0], [-W, H, 0], { sh: 0.75 });
  for (const s of [-1, 1]) { I.skirt(m, spot(s * W, 0, N / 2, -s * Math.PI / 2), -N - 0.01); I.picrail(m, spot(s * (W - 0.012), 0.95, N / 2, Math.PI / 2), -N, 0.024); } I.picrail(m, spot(0, 0.95, N + 0.012), 2 * W, 0.024);
  // Three windows, with their curtains open, and what's in front of them.
  for (const x of [-3, 0, 3]) { for (const s of [-1, 1]) m.quad('wood', [x + s * 1.15, 0.98, N], [x + s * 1.15, 0.98, N - 0.16], [x + s * 1.15, 2.62, N - 0.16], [x + s * 1.15, 2.62, N], { sh: 0.9 }); m.quad('wood', [x - 1.15, 0.98, N], [x + 1.15, 0.98, N], [x + 1.15, 0.98, N - 0.16], [x - 1.15, 0.98, N - 0.16], { sh: 1.2 }); I.hallWindow(m, spot(x, 1.8, N - 0.06), 2.3, 1.64); I.heater(m, spot(x, 0, N + 0.13)); for (const s of [-1, 1]) curtain(m, [x + s * 1.02, N + 0.14], [x + s * 1.4, N + 0.14], 0.9, 2.72, { waves: 5, deep: 0.032, sh: 0.75, seed: x + s }); I.rod(m, spot(x, 2.74, N + 0.13), 2.9); }
  // Everything that's usually in the middle has been pushed up against the walls: the tables, and the chairs on top of them, and the carpet's rolled up.
  I.mealTable(m, spot(-W + 0.5, 0, -2.6, Math.PI / 2)); I.mealTable(m, spot(W - 0.5, 0, -7.2, Math.PI / 2)); const walls = [{ x: -W + 0.45, z: -2.6, hw: 0.5, hd: 1, ry: 0 }, { x: W - 0.45, z: -7.2, hw: 0.5, hd: 1, ry: 0 }];
  for (const [x, z, a, up] of [[-W + 0.5, -2.1, 1.4, 1], [-W + 0.52, -2.75, 1.75, 1], [W - 0.5, -6.8, -1.5, 1], [W - 0.5, -7.5, -1.9, 1]]) chair(m, x, up * 1.2, z, a, 1, 'wood', 1.1);
  I.rolled(m, spot(W - 0.22, 0, -3.4, Math.PI / 2), 2.6); walls.push({ x: W - 0.2, z: -3.4, hw: 0.2, hd: 1.35, ry: 0 }); corkAt(m, spot(-W, 1.62, -6.6, Math.PI / 2), 1.7, 0.95, {}); I.shelf(m, spot(W, 1.55, -3.3, -Math.PI / 2), 1.7, 0.24, 0.035, [-0.7, 0, 0.7]);
  { let z = -4.05; for (let i = 0; z < -2.6; i++) { const w = 0.022 + r() * 0.03; const hh = 0.17 + r() * 0.08; if (r() < 0.12) z += 0.12; I.book(m, spot(W - 0.12, 1.57, z + w / 2, -Math.PI / 2), w, hh, 0.14, { mat: ['cloth', 'leather', 'card'][Math.floor(r() * 3)], sh: 0.6 + r() * 0.9, kind: i }); z += w + 0.002; } } clockAt(m, spot(1.6, 2.35, -0.06, Math.PI), { h: 1, min: 20 }); I.plate(m, spot(0.74, 1.22, -0.06, Math.PI), { up: 1.6 });
  // One bed, and there's five of it. The covers have been slept under, and somebody's had her head on the pillow.
  const b = mesh(); bedFrame(b, 0, 0, 0, 0, { w: 0.92, l: 2, mat: 'enamel' }); mattress(b, 0, 0.35, 0, 0.88, 0.18, 1.9, { plain: true }); const bed = G.mesh(b); const heads = [0.02, 0.14].map((ry, i) => { const q = mesh(); pillow(q, i ? 0.06 : 0.02, 0.532, -0.71, ry, { dent: 0.05 }); return G.mesh(q); }); const c = mesh(); cover(c, spot(0, 0.533, 0), { slept: true, w: 0.93, sh: 0.95 }); const wool = G.mesh(c);
  // A candle on a saucer. The top of the wax has the light in it as long as it's lit, and the flame's by itself, since it moves.
  const k = mesh(); turned(k, 'glaze', spot(0, 0, 0), [[0.002, 0.04], [0.004, 0.06], [0.018, 0.092], [0.021, 0.094], [0.019, 0.087], [0.008, 0.058], [0.007, 0.001]], { seg: 16, sh: 1.4 }); turned(k, 'white', spot(0.004, 0.007, 0), [[0, 0.046], [0.006, 0.036], [0.014, 0.027], [0.12, 0.0255]], { seg: 12, sh: 1.5 }); tubeOf(k, 'dark', spot(0, 0, 0), [[0.004, 0.2, 0], [0.004, 0.212, 0], [0.007, 0.22, 0]], 0.002, { n: 4 }); const wax = G.mesh(k);
  const top = (mat, sh) => { const q = mesh(); turned(q, mat, spot(0.004, 0.007, 0), [[0.119, 0.0255], [0.16, 0.025], [0.186, 0.0255], [0.196, 0.0235], [0.198, 0.018], [0.19, 0.001]], { seg: 12, sh }); return q; }; const cold = G.mesh(top('white', 1.5)); const warm = G.mesh(top('glow', 0.5), { cast: false });
  const f = mesh(); f.loft('glow', [[0, 0.0015], [0.006, 0.0062], [0.014, 0.0078], [0.025, 0.0058], [0.036, 0.0026], [0.045, 0.0003]].map(([y, q]) => Array.from({ length: 8 }, (_, i) => [q * Math.cos(i / 8 * TAU), y, q * Math.sin(i / 8 * TAU)]))); const flame = G.mesh(f, { gain: 1.1, cast: false });
  const items = []; const lights = []; const beds = Array.from({ length: 5 }, (_, i) => { const a = ANGLE(i); const B = { i, a, near: NEAR, roll: 0, on: 1, k: 1, head: 0, it: [{ ...bed }, { ...heads[0] }, { ...wool }, { ...heads[1], on: false }], wax: { ...wax }, cold: { ...cold }, warm: { ...warm }, flame: { ...flame }, light: { x: 0, y: 0.5, z: 0, i: 0, k: 0.36, far: 30, r: 0.05, air: 0.7, reach: 10 } }; items.push(...B.it, B.wax, B.cold, B.warm, B.flame); lights.push(B.light); return B; });
  const small = { a: ANGLE(HERS) + TAU / 10, near: NEAR + 0.35, roll: 0, k: 0.62, head: 0, it: [{ ...bed, on: false }, { ...heads[0], on: false }, { ...wool, on: false }] }; items.push(...small.it);
  const S = { beds, small, walls: [], people: [], lights, sound: 'floor', hand: 0, bounds: [-W + 0.25, W - 0.25, N + 0.36, -0.2], ports: { in: { x: 0, z: 0, ry: Math.PI, w: DW, h: DH, door: { k: 0, open: false, secs: 1.2 } } }, env: { amb: 0.012, fogK: 0.004, fogC: 0.01, fogS: 0.012, snow: 0 } };
  S.put = (B) => { const d = B.near + 1 * B.k; const M = mat4.at(Math.sin(B.a) * d, 0, MID + Math.cos(B.a) * d, B.a + Math.PI, 0, B.roll, B.k); B.x = Math.sin(B.a) * d; B.z = MID + Math.cos(B.a) * d; for (const it of B.it) it.m = M; if (!B.wax) return; const q = B.near - 0.42; [B.cx, B.cz] = [Math.sin(B.a) * q, MID + Math.cos(B.a) * q]; B.wax.m = B.cold.m = B.warm.m = mat4.at(B.cx, 0, B.cz, B.a); B.light.x = B.cx; B.light.z = B.cz; };
  S.turnOver = (B, v) => { B.head = v; B.it[1].on = !v; B.it[3].on = !!v; };
  S.burn = (B, t, calm) => { const w = calm ? 0 : 0.05 * Math.sin(t * 7.3 + B.i * 2) + 0.04 * Math.sin(t * 11.7 + B.i); const q = B.on; B.flame.on = B.warm.on = q > 0.02; B.cold.on = !B.warm.on; B.warm.gain = 0.35 + 0.65 * q; if (q > 0.02) { const y = q * (1 + w); const M = mat4.at(B.cx + 0.007 * Math.cos(B.a), 0.212, B.cz - 0.007 * Math.sin(B.a), 0, calm ? 0 : 0.05 * Math.sin(t * 3.1 + B.i), calm ? 0 : 0.05 * Math.sin(t * 2.3 + B.i * 3)); B.flame.m = mat4.mul(M, new Float32Array([1.1 + 0.5 * y, 0, 0, 0, 0, 1.7 * y, 0, 0, 0, 0, 1.1 + 0.5 * y, 0, 0, 0, 0, 1])); } B.light.i = 0.95 * q * (1 + w); };
  S.solid = (but) => { S.walls = [...walls, side(-W - 0.1, 0, N), side(W + 0.1, 0, N), ...beds.filter((B) => B !== but).map((B) => ({ x: B.x, z: B.z, hw: 0.47 * B.k, hd: 1.03 * B.k, ry: B.a }))]; E.rewall(); };
  for (const B of beds) S.put(B); S.put(small);

  // ── out of the window ──
  const CLEAR = { fogK: 0, dark: 0 }; const out = (q, o = {}) => { const it = G.mesh(q, { cast: false, air: CLEAR, ...o }); items.push(it); return it; }; const sky = mesh(); const far = N - 620; for (const [y0, y1, a, z] of [[-60, 40, 0.085, 0.085], [40, 160, 0.085, 0.05], [160, 700, 0.05, 0.012]]) sky.quad('glow', [-1500, y0, far], [1500, y0, far], [1500, y1, far], [-1500, y1, far], { sh: [a, a, z, z] }); out(sky);
  const town = mesh(); for (let i = 0; i < 90; i++) { const d = 60 + 235 * dice(i, 1); const x = (dice(i, 2) - 0.5) * (d * 2.6 + 40); const w = 8 + 14 * dice(i, 3); const hh = -9 + 9 * dice(i, 4) + d * 0.012; town.box('ink', x, (hh - 30) / 2, N - d, w, hh + 30, 6, { faces: 'st' }); } town.quad('ink', [-1500, -30, N - 300], [1500, -30, N - 300], [1500, 2, N - 300], [-1500, 2, N - 300]); out(town);
  const lit = mesh(); for (let i = 0; i < 46; i++) { const d = 59 + 230 * dice(i, 7); const x = (dice(i, 8) - 0.5) * d * 2.4; const s = 0.0011 * d + 0.12; const y = -8 + 7 * dice(i, 9); lit.quad('glow', [x, y, N - d], [x + s, y, N - d], [x + s, y + s, N - d], [x, y + s, N - d], { sh: 0.25 + 0.35 * dice(i, 10) }); } out(lit);
  const post = (q, x, z, rows) => q.loft('ink', rows.map(([y, w, dx = 0]) => Array.from({ length: 10 }, (_, i) => [x + dx + w * Math.cos(i / 10 * TAU), y, z + w * Math.sin(i / 10 * TAU)]))); const chimneys = mesh(); const lamps = mesh(); const cx = 10 + 24 * r(); const cz = N - 310; for (const [i, dx] of [-40, 0, 40].entries()) { const top = 62 + 3 * (i % 2); post(chimneys, cx + dx, cz, [[-20, 6.4], [top - 4, 4.9], [top - 3, 5.5], [top, 5.5]]); for (const y of [top + 0.6, top * 0.55]) lamps.quad('glow', [cx + dx - 0.8, y, cz + 8], [cx + dx + 0.8, y, cz + 8], [cx + dx + 0.8, y + 1.6, cz + 8], [cx + dx - 0.8, y + 1.6, cz + 8], { sh: 0.8 }); } chimneys.box('ink', cx, 4, cz, 170, 22, 20, { faces: 'st' }); out(chimneys); out(lamps);
  // The fourth one. It's a leg, and it's standing in between them.
  const g = mesh(); post(g, 0, 0, [[-6, 6.4], [4, 5.4], [70, 5.2], [96, 6.4], [106, 8.6], [117, 6.8, 1], [136, 6, 4], [330, 9.5, 34], [620, 22, 84]]); for (const [a, l] of [[-0.5, 1], [0.1, 1.1], [0.7, 0.95]]) g.loft('ink', [[0, 2.4], [0.4, 2.1], [0.8, 1.5], [1, 0.2]].map(([t, w]) => Array.from({ length: 6 }, (_, i) => [Math.sin(a) * 9 * t * l + w * Math.cos(i / 6 * TAU), -4 - 30 * t * l, w * Math.sin(i / 6 * TAU)]))); const leg = out(g, { on: false }); const home2 = [cx + (r() < 0.5 ? -20 : 20), cz + 14];
  S.leg = (v) => { leg.on = v > 0 && v < 1; leg.m = mat4.at(home2[0], 480 * ease((v - 0.02) / 0.98) ** 1.4, home2[1], 0, 0, 0.05 * ease(v * 3) * (1 - v)); };
  // Rain, when it's asked for. It's in front of the glass, and it goes around.
  const q = mesh(); for (let i = 0; i < 520; i++) { const [x, y, z] = [(dice(i, 21) - 0.5) * 11, dice(i, 22) * 4, N - 0.4 - 3 * dice(i, 23)]; const l = 0.1 + 0.12 * dice(i, 24); q.quad('glow', [x, y, z], [x + 0.006, y, z], [x + 0.006, y + l, z], [x, y + l, z], { sh: 0.42 }); } const wet = [out(q, { on: false }), null]; wet[1] = { ...wet[0] }; items.push(wet[1]); S.rain = (t) => { for (const [i, it] of wet.entries()) { it.on = t != null; if (t != null) it.m = mat4.at(0, 4 - ((t * 7.5 + i * 4) % 8), 0); } };
  S.items = [leaf(G, S.ports.in, { x: 0, z: 0, ry: 0 }), G.mesh(m), ...items]; return S;
}

// ───────────────────────── listening ─────────────────────────
const WARM = ['It’s warm.', 'This one’s warm, too.', 'There’s a hair tie in here.', 'It smells like shampoo.'];
const COMES = ['You can stop. I’m here now.', 'Some people have to get up at five!', 'I could hear you all the way up there!']; const NONE = ['Where did you all go?', 'Come out. I’m not even angry.', 'I only wanted you to keep it down.'];
export function storyWidget(io, spec) {
  const r = mulberry((spec.seed ?? 1) >>> 0); const pick = (l) => l[Math.floor(r() * l.length)]; const order = [0, 1, 3, 4].map((v) => [r(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]); const at = spec.tales.findIndex((q) => q.id === 'chimneys'); { const w = order.findIndex((v) => v === 1 || v === 3); if (at >= 0 && ![1, 3].includes(order[at])) [order[at], order[w]] = [order[w], order[at]]; } const T = { phase: 'in', i: 0, n: 0, t: 0, felt: [], leg: 0, rain: null, picks: [], res: null };
  const [come, none] = [pick(COMES), pick(NONE)]; const box = h('div.k3-say', { 'aria-live': 'polite' }); const ask = h('div', { style: `position:absolute;left:50%;bottom:${coarse() ? 206 : 70}px;transform:translateX(-50%);width:min(560px,calc(100% - 40px));display:flex;flex-direction:column;gap:8px;z-index:5` }); let keys = null;
  const line = (t) => { box.replaceChildren(h('p.hi', t)); io.record?.({ s: 'say', t }); }; const quiet = () => box.replaceChildren();
  const go = (p) => { T.phase = p; T.t = 0; T.said = 0; };
  const segs = {
    way: (E) => ({ ...hall(E.G, { len: 7.5, end: 'door', mouth: 'door', doors: 1, lit: [1], seed: 3 + (spec.seed || 0) % 9, shoes: 'in' }), next: { out: 'room' } }),
    room: (E) => {
      const S = common(E, r); S.solid(); E.d.room = S; const D = () => S.ports.in.door; const her = S.beds[HERS];
      const talk = (B, on) => { T.loop?.stop(0.7); T.loop = on ? snd.loop(`murmur${1 + (T.i % 3)}`, { v: 0.16, pan: panOf(bearing(E.cam, B.x, B.z)) }) : null; T.talks = on ? B : null; };
      const begin = () => { const B = S.beds[order[T.i]]; T.n = 0; go('tale'); E.W.drop(); E.S.clear(); B.to = 1.5; talk(B, true); line(spec.tales[T.i].t[0]); if (spec.tales[T.i].id === 'chimneys' && !T.leg) T.leg = 0.001; };
      const next = () => { const B = S.beds[order[T.i]]; const l = spec.tales[T.i].t; if (T.t < 0.35) return; T.t = 0; T.n += 1; if (T.n < l.length) { line(l[T.n]); return; } E.offer(null); quiet(); talk(null, false); snd.play('blowout', { v: 0.55, pan: panOf(bearing(E.cam, B.cx, B.cz)) }); B.to = 0; T.last = B; if (spec.tales[T.i].id === 'chimneys') T.lifts = 0.001; go('gap'); };
      // Whatever comes next in hers happens in here.
      const DO = {
        door() { const d = D(); d.locked = false; d.stay = true; E.unlatch(d, 1, 0.6); for (const l of S.links.in?.seg.lights || []) l.far = 34; }, rain() { T.rain = 0; T.wet = snd.loop('rain', { v: 0.45 }); }, turn() { const B = S.beds[HERS + 2]; B.shake = 0.001; snd.play('turnover', { v: 0.8, pan: panOf(bearing(E.cam, B.x, B.z)) }); },
        near() { T.creep = 0.001; if (!E.calm && !gentle()) snd.play('scrape', { v: 0.16, take: 0 }); }, lit() { T.relight = 0.001; }, more() { T.more = true; },
        blow() { snd.play('blowout', { v: 0.6 }); her.to = 0; }, lie() { T.lie = 0.001; snd.play('turnover', { v: 0.5 }); }, carry() { T.carry = 0.001; snd.play('boardcreak', { v: 0.5 }); snd.play('boardcreak', { v: 0.45, at: 0.8 }); snd.play('boardcreak', { v: 0.4, at: 1.6 }); },
      };
      const choose = () => {
        const k = T.picks.length; const l = spec.mine.picks[k]; go('pick'); E.offer(null); E.C.release(); quiet(); if (T.held) line(T.held); let done = false; const take = (o) => { if (done) return; done = true; document.removeEventListener('keydown', keys); keys = null; ask.replaceChildren(); ask.remove(); T.picks.push(o.id); io.record?.({ s: 'chosen', t: o.b }); line(o.t); go('after'); if (k < 2) DO[o.id](); else T.res = o.id; };
        keys = (e) => { const n = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[e.code]; if (n != null && l[n] && !e.repeat) { e.preventDefault(); take(l[n]); } }; document.addEventListener('keydown', keys); quiet();
        ask.replaceChildren(h('div', { style: 'align-self:center;background:#000;color:#cfcfcf;padding:2px 12px;font-family:var(--pixel);font-size:19px' }, spec.mine.ask[k]), ...l.map((o, i) => { const b = btn(`${coarse() ? '' : `${i + 1}  `}${o.b}`, () => take(o), { cls: 'pixel' }); b.style.background = '#000'; return b; })); E.root.append(ask);
      };
      const tell = () => { if (T.t < 0.35) return; T.t = 0; T.n += 1; if (T.n < spec.mine.start.length) line(spec.mine.start[T.n]); else choose(); };
      const unseen = (B) => Math.abs(bearing(E.cam, B.x, B.z)) > 1.15 ;
      const sit = () => { E.offer(null); E.stop(); E.C.look = false; S.solid(her); const { cam } = E; const q = her.near + 0.1; T.sit = { t: 0, x0: cam.x, z0: cam.z, y: cam.yaw, p: cam.pitch, x: Math.sin(her.a) * q, z: MID + Math.cos(her.a) * q, face: wrap(-her.a) }; go('sit'); snd.play('turnover', { v: 0.4, at: 0.7 }); };
      S.enter = (_, from) => { if (from) { T.t = 0; T.out?.stop(0.4); T.out = null; } };
      S.step = (_, dt) => {
        const { cam } = E; if (E.over) return; T.t += dt;
        if (T.phase === 'in') { if (T.said < 1 && T.t > 0.8) { T.said = 1; E.W.say(come); } if (cam.z < -1.4 && !T.shut) { T.shut = true; D().locked = true; E.shut(D(), { secs: 0.9, v: 0.45 }); } if (T.said === 1 && T.t > 4.2) { T.said = 2; E.W.say(none); } if (T.shut && T.t > 7.5) begin(); return; }
        if (T.phase === 'tale') { E.offer('GO ON', next); return; }
        if (T.phase === 'gap') {
          if (T.said < 1 && T.t > 1) { T.said = 1; E.W.say(spec.tales[T.i].says); } const B = T.last; const by = !T.felt.includes(B.i) && dist(cam, B.x, B.z) < 1.95 && Math.abs(bearing(cam, B.x, B.z)) < 0.9; const on = () => { T.i += 1; if (T.i < 4) begin(); else { go('hers'); her.to = 1.5; E.offer(null); } };
          const feel = () => { T.felt.push(B.i); snd.play('turnover', { v: 0.25, take: 1 }); E.W.say(WARM[T.felt.length - 1]); T.t = Math.min(T.t, 5); }; if (T.t > 2.8) { if (by) E.offer('FEEL THE BLANKET', feel, 'LISTEN', on); else E.offer('LISTEN', on); } if (T.t > 16) on(); return;
        }
        if (T.phase === 'hers') { if (T.said < 1 && T.t > 1.2) { T.said = 1; E.S.say('It’s your turn, little lamb! Give it a good ending!', { ms: 4800, cls: 'whisper.by-darley' }); io.record?.({ s: 'whisper', t: 'It’s your turn, little lamb! Give it a good ending!' }); } if (dist(cam, her.x, her.z) < 1.8 || dist(cam, her.cx, her.cz) < 0.9) E.offer('SIT DOWN', sit); else E.offer(null); if (T.t > 9) E.W.say('That one’s mine. The one that’s still got a candle.'); return; }
        if (T.phase === 'sit') { const g = T.sit; g.t += dt; const u = ease(g.t / 1.7); cam.x = g.x0 + (g.x - g.x0) * u; cam.z = g.z0 + (g.z - g.z0) * u; cam.y = 1.5 - 0.28 * ease((g.t - 0.7) / 1); cam.yaw = wrap(g.y + wrap(g.face - g.y) * ease(g.t / 1.4)); cam.pitch = g.p + (-0.12 - g.p) * u; if (g.t > 1.8) { E.C.look = true; T.n = 0; go('mine'); line(spec.mine.start[0]); } return; }
        // From here on she's sitting on her bed.
        const g = T.sit; cam.x = g.x; cam.z = g.z; cam.y = 1.22;
        if (T.phase === 'mine') { E.offer('GO ON', tell); return; }
        if (T.phase === 'after') { if (T.t > 1.6) E.offer('GO ON', () => { if (T.picks.length < 3) choose(); else { E.offer(null); quiet(); DO[T.res](); go('end'); E.C.look = false; } }); return; }
        if (T.phase === 'end') {
          if (T.lie) { T.lie += dt; const u = ease(T.lie / 2.4); cam.y = 1.22 - 0.5 * u; cam.pitch += (0.5 - cam.pitch) * dt * 1.6; if (!E.calm) cam.roll = 0.9 * u; } if (T.carry && !E.calm) { T.carry += dt; const u = ease(T.carry / 3); cam.y = 1.22 + 0.34 * u; cam.z += 0.9 * ease(T.carry / 3.4) * 1; cam.pitch += (0.35 - cam.pitch) * dt; }
          if (T.t > (T.lie ? 2.6 : T.carry ? 2.6 : 1.5)) E.end({ end: T.res, picks: T.picks }, 1700);
        }
      };
      S.live = (_, dt) => {
        T.clock = (T.clock || 0) + dt; for (const B of S.beds) { if (B.to == null) B.to = B.i === HERS ? 0.85 : 1; B.on += (B.to - B.on) * (1 - Math.exp(-dt * (B.to ? 3 : 14))); if (B.shake) { B.shake += dt; const t = B.shake; B.roll = E.calm ? 0 : 0.012 * Math.sin(t * 17) * Math.exp(-t * 2.4); if (t > 0.45) S.turnOver(B, 1); if (t > 3) { B.shake = 0; B.roll = 0; } S.put(B); } }
        // They come closer while she's telling it, about as fast as the hand of a clock that you can only just see moving. If nothing's supposed to glide, or it's the gentler horror, then each of them waits until she's looking somewhere else.
        if (T.creep && T.creep < 9) { T.creep += dt; const slow = E.calm || gentle(); for (const B of S.beds) if (B !== her) { if (!slow) B.near = NEAR - 0.55 * ease(T.creep / 8.5); else if (B.near > 1.2 && unseen(B)) B.near = 1.15; S.put(B); } if (slow) T.creep = 1; }
        if (T.more && unseen(S.small)) { T.more = false; for (const it of S.small.it) it.on = true; }
        for (const B of S.beds) S.burn(B, T.clock, E.calm);
        if (T.relight) { T.relight += dt; order.forEach((n, i) => { if (T.relight > 0.4 + i * 0.7) S.beds[n].to = 1; }); if (T.relight > 4) T.relight = 0; } if (T.rain != null) S.rain(T.rain += dt);
        // The fourth one's there from her second line on, once there isn't anybody looking, or it's a while later. When she's done it's picked up and put down somewhere else.
        if (T.leg && !T.lifts) { T.leg += dt; const away = Math.abs(wrap(E.cam.yaw)) > 1.6; if (T.leg < 9 && (away || T.leg > 0.5)) S.leg(0.0001); } if (T.lifts) { T.lifts += dt; const v = clamp((T.lifts - 2.2) / 15, 0.0001, 1); S.leg(v); if (v >= 1) { T.leg = T.lifts = 0; } }
      };
      return S;
    },
  };
  return maze(io, spec, {
    label: 'A common room at night. There are five beds in a ring, with a candle in front of each.', start: spec.start || 'way', speed: 1.6, segs, from: { x: 0, z: -0.9 },
    begin(E) { drone.set(null, 2); const bed = snd.loop('night', { v: 0.35 }); snd.ready('blowout', 'turnover', 'boardcreak', 'rain'); T.out = snd.loop('murmur2', { v: 0.5 }); E.root.append(box); E.V.onEnd(() => { for (const q of [bed, T.out, T.loop, T.wet]) q?.stop(0.4); if (keys) document.removeEventListener('keydown', keys); }); },
    step(E) { if (T.out && E.cur?.id === 'way') T.out.set?.({ v: clamp(0.2 + 0.09 * -E.cam.z, 0.2, 0.75) }); if (window.WFS?.test) window.WFS.story = { T, S: E.d.room }; },
  });
}

// ───────────────────────── in words ─────────────────────────
export function storyText(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let i = 0; root.append(win(spec.away ? 'THE CARD ROOM' : 'THE COMMON ROOM', [say, acts])); const put = (lines, ...b) => { clear(say); clear(acts); say.append(...lines.map((l) => (typeof l === 'string' ? h('p', l) : l))); acts.append(...b.map(([t, f]) => btn(t, f, { cls: 'pixel' }))); };
    const picks = []; const tale = () => { const q = spec.tales[i]; put([i ? 'The next candle burns up a bit higher.' : 'The first candle burns up a bit higher, and somebody starts talking. You can’t see her.', ...q.t.map((t) => `“${t}”`), ...(q.id === 'chimneys' ? ['You can see a power station from the window. It’s got four chimneys.'] : [])], ['GO ON', () => { snd.play('blowout', { v: 0.5 }); after(q); }]); };
    const after = (q) => { put([q.id === 'chimneys' ? 'She blows out her candle. You look at the window again, and there are three.' : 'She blows out her candle.', flatWhisper(q.says), ...(i ? [] : ['You put your hand on her bed. The blanket’s warm, and there’s a dent in the pillow.'])], [i < 3 ? 'LISTEN' : 'SIT DOWN', () => { i += 1; if (i < 4) tale(); else hers(); }]); };
    const hers = () => put(['There’s one candle left. You sit down on the bed behind it.', h('p.whisper.by-darley', 'It’s your turn, little lamb! Give it a good ending!'), ...spec.mine.start.map((t) => `“${t}”`)], ...spec.mine.picks[0].map((o) => [o.b, () => took(o)]));
    const SEE = { door: 'The door opens. There’s only the corridor out there.', rain: 'It’s raining. You can hear it on the windows.', turn: 'The springs creak in the bed across from you.', near: 'You can hear the bed legs scraping on the floor. It takes them a long time to get to you, and then they stop.', lit: 'The other four candles come on again, one after the other.', more: 'There’s a small bed next to yours, and it wasn’t there when you sat down. Somebody’s slept in it.' };
    const took = (o) => { picks.push(o.id); snd.play({ rain: 'drip', turn: 'turnover', door: 'open' }[o.id] || 'blowout', { v: 0.5 }); const k = picks.length; if (k < 3) put([`“${o.t}”`, SEE[o.id]], ...spec.mine.picks[k].map((q) => [q.b, () => took(q)])); else put([`“${o.t}”`], ['GO ON', () => { clear(io.stage); resolve({ end: o.id, picks }); }]); };
    put(['The door’s open, and they stop talking as soon as you come in.', 'Somebody’s carried five beds down and put them in a ring, with a candle on the floor in front of each one. The beds are empty.'].map((t) => (spec.away ? t.replace('carried five beds down', 'carried five beds in') : t)), ['LISTEN', tale]);
  });
}
