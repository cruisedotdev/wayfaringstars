// Places that don't fit together (Agnes Khan's horror; docs/khan/HORROR7.md): corridors and rooms joined end to end,
// with no cut anywhere, that wouldn't fit in the building they're in. Only the one she's in and the ones she can see
// from it are there at all. What's behind her can be something else by the time she looks.
//
//   maze(io, spec, M) → Promise     M: { label, start, segs: { id: (E) => seg }, all, begin(E), step(E, dt, now) }
//
// A seg (halls.js, odd.js) is { items, walls, lights, env, sound, ports, people, next, enter(E, from), step(E, dt, now) },
// in its own meters: she comes in at 0, 0, going toward -z. A port is a way out of it, { x, y, z, ry, w, h, door }, and
// `ry` is how the next one's turned, and `slide` is for a door that goes into the wall. next: { port: id } says what's through it. E.swap(seg, port, id) puts something else
// there. It can have a ground(x, z) for stairs, an eye(x, z) for how high her eyes are, and a twist(E) (gl.js).
//
// under: { seg, at: { x, y, z, ry } }: another one that's right under this one, for a hole in the floor (sea.js). It's drawn along with it, and with its own lamps.
//
// An item with `out` is outside a window (s.win: the windows, like ports, with y for the sill).
//
// All of them (M.all) are built before she can see anything, and used again when they come around again: fresh(E) puts
// one back the way it was. So nothing's ever made while she's walking. M.barefoot: she's only got one boot on.
//
// E.carry(items, o): it's in her hand, and it stays there from one place into the next until E.carry(null). o: { at: [right, up, back], k: how big, ry, rx }
// E.holding: she's holding down whatever's been offered. E.shut(door, o): it shuts, and she can see it. door.push: something's leaning on it.
// port.pass: () => false, and she doesn't get through there: for a door that stands by itself, when she's behind it (outside_door.js).
// door.shy: it doesn't open by itself. door.locked: she tries it, once. door.stay: it doesn't shut behind her.
//
// Everything's worked out from where she's standing, so her own seg is always the right way up at 0, 0, and the others
// are put around it. What's through a port is only drawn inside its opening (gl.js clip), so it can be anywhere it likes.
import { h, clear, btn, sleep } from '../dom.js';
import { snd } from './snd.js';
import { still } from './shimmer.js';
import { stage } from './nights.js';
import { mat4 } from './gl.js';
import { whispers } from './whisper.js';
import { load, standing } from './glass.js';
import { net } from './net.js';
import { wrap, clamp, ease, bearing, dist, supported3d, open3d, controls, sayer, fullscreen, coarse, keysLine, feet, free, hush, loud } from './view.js';

// ── where one thing is from another: { x, y, z, ry } ──
const join = (a, b) => { const c = Math.cos(a.ry); const s = Math.sin(a.ry); return { x: a.x + c * b.x + s * b.z, y: (a.y || 0) + (b.y || 0), z: a.z - s * b.x + c * b.z, ry: a.ry + b.ry }; };
const back = (a) => { const c = Math.cos(a.ry); const s = Math.sin(a.ry); return { x: -(c * a.x - s * a.z), y: -(a.y || 0), z: -(s * a.x + c * a.z), ry: -a.ry }; };
const HERE = { x: 0, y: 0, z: 0, ry: 0 }; const AROUND = { x: 0, y: 0, z: 0, ry: Math.PI };
// Port q of the second one against port p of the first.
const against = (p, q) => join(join(p, AROUND), back(q));

// What part of the view an opening takes up, or null: [x0, y0, x1, y1].
function opening(cam, aspect, T, p, clip) {
  const f = 1 / Math.tan(cam.fov / 2); const [sy, cy, sp, cp] = [Math.sin(cam.yaw), Math.cos(cam.yaw), Math.sin(cam.pitch), Math.cos(cam.pitch)]; const at = join(T, p); const c = Math.cos(at.ry); const s = Math.sin(at.ry);
  const pts = [[-1, -0.1], [1, -0.1], [1, p.h + 0.02], [-1, p.h + 0.02]].map(([a, y]) => { const w = a * (p.w / 2 + 0.01); const [dx, dy, dz] = [at.x + c * w - cam.x, at.y + y - cam.y, at.z - s * w - cam.z]; const ahead = dx * sy - dz * cy; return [dx * cy + dz * sy, dy * cp - ahead * sp, ahead * cp + dy * sp]; });
  // Right up to the opening. If it stopped any sooner than this, there'd be nothing there for the last step of going through it.
  const near = 0.002; const out = []; for (let i = 0; i < 4; i++) { const [a, b] = [pts[i], pts[(i + 1) % 4]]; if (a[2] >= near) out.push(a); if ((a[2] >= near) !== (b[2] >= near)) { const k = (near - a[2]) / (b[2] - a[2]); out.push(a.map((v, j) => v + (b[j] - v) * k)); } }
  if (out.length < 3) return null; const r = [2, 2, -2, -2]; const [cr, sr] = [Math.cos(cam.roll || 0), Math.sin(cam.roll || 0)];
  for (const [x0, y0, w] of out) { const [x, y] = [x0 * cr + y0 * sr, y0 * cr - x0 * sr]; const u = (x / w * f / aspect + 1) / 2; const v = (y / w * f + 1) / 2; r[0] = Math.min(r[0], u); r[1] = Math.min(r[1], v); r[2] = Math.max(r[2], u); r[3] = Math.max(r[3], v); }
  const q = [Math.max(clip[0], r[0] - 0.002), Math.max(clip[1], r[1] - 0.002), Math.min(clip[2], r[2] + 0.002), Math.min(clip[3], r[3] + 0.002)]; return q[2] - q[0] > 0.0015 && q[3] - q[1] > 0.0015 ? q : null;
}

// ── how a door moves ──
// The handle's down in a sixth of a second, the door starts to come away just after that, and then the handle's let go of and it
// springs back up past where it was. The door goes fast at first, the way it does when it's been pushed. A sliding one just goes.
const REST = { k: 0, open: false, t: 0, turn: 0, jig: 0, ask: 0, tried: false, q: 1, shut: 0, push: 0 };
const pushed = (t) => { const f = (x) => 1 - (1 + 4.6 * x) * Math.exp(-4.6 * x); return t <= 0 ? 0 : t >= 1.4 ? 1 : f(t) / f(1.4); };
const pressed = (t) => { if (t < 0.4) return ease(t / 0.16); const u = t - 0.4; return u > 0.9 ? 0 : Math.exp(-u * 8.5) * Math.cos(u * 15); };
export function move(D, dt) {
  // It's being shut (E.shut): it starts off slowly and it's going at its fastest when it hits the frame.
  if (D.shut) { D.t += dt; const u = clamp(D.t / D.shut, 0, 1); D.k = D.from * (1 - u ** 2.2); D.turn = 0; if (u >= 1) Object.assign(D, REST); return; }
  // Something's leaning on it from the other side. push: how hard, 0 to 1.
  if (D.push && !D.open) { D.k += (D.push * 0.03 - D.k) * (1 - Math.exp(-dt * 26)); return; }
  if (D.jig) { D.jig += dt; const t = D.jig; const on = t < 0.82; D.turn = on && !D.slide ? 0.78 * Math.abs(Math.sin(t * 11.4)) : D.turn * Math.exp(-dt * 16); D.k = on ? Math.max(0, 0.0085 * Math.sin(t * 34)) : 0; if (t > 1.2) { D.jig = 0; D.turn = 0; } return; }
  if (D.ask) { D.ask += dt; const t = D.ask; D.turn = ease(t / 2.6) - ease((t - 4.3) / 1.5); if (t > 5.9) { D.ask = 0; D.turn = 0; } return; }
  if (!D.open) return; D.t += dt; const secs = D.secs || 0.8; if (D.slide) { const u = clamp((D.t - 0.12) / 0.86, 0, 1); D.k = u < 1 ? ease(u) * 0.35 + (1 - (1 - u) ** 2.2) * 0.65 : 1; return; }
  D.turn = pressed(D.t / D.q); D.k = pushed((D.t - 0.19 * D.q) / secs);
}

export function maze(io, spec, M) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve(null));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d(M.label);
    if (!V) { resolve(instead()); return; }
    const { G } = V; const calm = still(); const cam = { x: 0, y: 1.5, z: -0.9, yaw: 0, pitch: -0.03, roll: 0, fov: 1.12, ...M.from }; const S = sayer(); const W = whispers(io, V, S);
    const P = { walls: [], bounds: null, ground: (x, z) => cur?.ground?.(x, z) ?? 0 }; let cur = null; let over = false; let go = null; const todo = []; const env = {}; const scene = { items: [], lights: [], env, cam, hand: null };
    const act = btn('', () => { act.blur(); go?.(); }, { cls: 'pixel on' }); act.hidden = true; const act2 = btn('', () => { act2.blur(); go2?.(); }, { cls: 'pixel' }); act2.hidden = true; let go2 = null;
    // Holding it down: the key, the button, or the mouse's, once it's locked.
    let holding = false; const down = (e) => { if (e.type === 'keydown' ? e.code === 'KeyF' && !e.repeat : e.type === 'mousedown' ? !e.button && document.pointerLockElement === V.cv : true) holding = true; }; const up = (e) => { if (e.type !== 'keyup' || e.code === 'KeyF') holding = false; };
    const hear = (t, n, f) => { t.addEventListener(n, f); V.onEnd(() => t.removeEventListener(n, f)); }; hear(act, 'pointerdown', down); hear(document, 'keydown', down); hear(document, 'mousedown', down); for (const n of ['pointerup', 'pointercancel', 'keyup', 'mouseup']) hear(document, n, up); hear(window, 'blur', up);
    const C = controls(V, cam, { press: { KeyF: () => { if (!act.hidden) go?.(); } } });
    const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'walk'], ['mouse', 'look'], ['shift', 'faster']]);
    root.append(V.box, S.el, keys, h('div.k3-btns', act2, act, fullscreen(V)), C.pad); setTimeout(() => keys.classList.add('gone'), 9000);

    // ── making them, and taking them away again ──
    const own = (s, it) => { it.seg = s; if (it.hand) own(s, it.hand); if (it.flat) return it; let real = it.m; Object.defineProperty(it, 'm', { configurable: true, get: () => (s.T ? (real ? mat4.mul(s.T, real) : s.T) : real), set: (v) => { real = v; } }); return it; };
    const E = {
      G, V, cam, S, W, C, io, calm, scene, t: 0, d: {}, held: null, mood: { fog: 1, amb: 1, lamp: 1 }, get cur() { return cur; }, get over() { return over; }, root, get holding() { return holding && !act.hidden; },
      make(id) {
        const s = pool[id]?.pop() || first(id); s.links = {}; s.next = { ...s.next0 }; s.t = 0; s.T = null; for (const it of s.items) if (it.was0 != null) it.on = it.was0;
        for (const p in s.ports) { const D = s.ports[p].door = s.doors0[p]; if (D) Object.assign(D, { ...REST, stay: false, lost: false, locked: D.locked0 }); } s.fresh?.(E); return s;
      },
      add(s, it) { s.items.push(own(s, it)); return it; },
      // Whatever's at port p of s is `id` from now on, and she gets to it by its own port q.
      link(s, p, o, q = 'in') { const a = s.ports[p]; const b = o.ports[q]; if (a.door || b.door) a.door = b.door = a.door || b.door; s.links[p] = { seg: o, port: q }; o.links[q] = { seg: s, port: p }; rewall(); return o; },
      swap(s, p, id, q = 'in') { const was = s.links[p]; if (was) delete was.seg.links[was.port]; const D = s.ports[p].door; if (D) Object.assign(D, { ...REST, locked: false }); const o = E.link(s, p, E.make(id), q); prune(); plan(); return o; },
      seal(s, p) { const was = s.links[p]; if (was) { delete was.seg.links[was.port]; delete s.links[p]; } const D = s.ports[p].door; if (D) Object.assign(D, { ...REST, locked: true, lost: false }); s.next[p] = null; prune(); rewall(); plan(); },
      // Out of sight from where she is, and not right next to her.
      unseen(p, far = 1.6) { const q = cur.ports[p]; return dist(cam, q.x, q.z) > far && !opening(cam, 1.9, HERE, q, [0, 0, 1, 1]) && !opening(V.body.pose(), 1.9, HERE, q, [0, 0, 1, 1]); },
      offer(label, fn, label2 = null, fn2 = null) { go = label ? fn : null; act.hidden = !label; if (label && act.textContent !== label) act.textContent = label; go2 = label2 ? fn2 : null; act2.hidden = !label2; if (label2 && act2.textContent !== label2) act2.textContent = label2; },
      carry(items, o = {}) { hand.items = items ? items.map((it) => { const q = { ...it, on: true, clip: null, twist: null }; delete q.seg; delete q.leaf; return q; }) : null; if (items) Object.assign(hand, { at: [0.25, -0.27, -0.62], k: 1, ry: 0, rx: 0, up: 0, ...o }); }, get carried() { return hand.items; },
      stop() { C.walk = false; C.release(); walk.stop(); }, go() { C.walk = true; },
      // She's in s from now on, wherever cam's been put. It's only for when there's nothing to be seen.
      enter(s) { enter(s, null); },
      // The handle goes down, and it opens. The bigger the door is, the slower it goes, and the lower it sounds. held: the handle's down already.
      unlatch(D, k = 1, v = 0.75, held = false) {
        D.open = true; D.q = Math.sqrt(k); const t0 = D.t = held ? 0.17 * D.q : 0; D.jig = D.ask = 0; if (D.slide) { snd.play('panel', { v }); return; } const r = 1 / k ** 0.42; const n = 1 + (Math.random() * 2 | 0); if (!held) snd.play('handle', { v, rate: r, take: n });
        const [take, peak] = [[0, 0.3], [2, 0.16]][Math.random() * 2 | 0]; const at = 0.19 * D.q - t0 - peak / r; snd.play('open', { v, rate: r * 0.96, take, at: Math.max(0, at), skip: Math.max(0, -at * r) }); if (k > 1.6) snd.play('creak', { v: 0.32 + k * 0.05, rate: 0.95 - k * 0.09, at: Math.max(0, 0.26 * D.q - t0) }); if (C.walk) V.body.kick({ f: 0.05, pitch: -0.07, roll: -0.05 }); // she leans on it
      },
      // It shuts, and she can see it do that. ends: the sound that it makes when it gets there. Without one it doesn't make any.
      shut(D, { secs = 0.45, v = 0.8, ends = 'shut', pan = 0, rate = 1, far = false } = {}) { if (D.shut || D.k < 0.02) return false; D.shut = secs; D.from = D.k; D.t = 0; D.jig = D.ask = D.push = 0; if (ends) snd.play(ends, { v, pan, rate, far, at: Math.max(0, secs - 0.06) }); return true; },
      // Somebody tries the handle from the other side. It goes all the way down, slowly, and it stays there, and it comes back up.
      ask(D, v = 1, pan = 0) { if (D.open || D.ask || D.slide) return false; D.ask = 0.001; snd.play('handle', { v: 0.45 * v, pan, rate: 0.5, take: 1 }); return true; },
      async end(res = null, ms = 900) { if (over) return; over = true; E.offer(null); C.walk = C.look = false; C.release(); root.classList.add('k3-black'); await sleep(ms); W.stop(); V.close(); clear(io.stage); loud(0.6); resolve(res); },
    };
    const pool = {}; const first = (id) => { const s = M.segs[id](E); s.id = id; s.links = {}; s.people ||= []; s.next0 = s.next || {}; s.ports.in ||= { x: 0, z: 0, ry: Math.PI, w: 2.1, h: 2.5 }; s.doors0 = {}; for (const p in s.ports) { const D = s.ports[p].door; if (D) D.locked0 = !!D.locked; s.doors0[p] = D; } for (const it of s.items) { it.was0 = it.on !== false; own(s, it); } G.warm(s); return s; };
    const away = (s) => { s.gone?.(); (pool[s.id] ||= []).push(s); };
    let solid = []; E.rewall = () => rewall(); const rewall = () => { if (!cur) return; solid = [...cur.walls]; P.bounds = cur.bounds || null; if (!cur.bounds) for (const p in cur.links) { const { seg, port } = cur.links[p]; const T = against(cur.ports[p], seg.ports[port]); for (const v of seg.walls) { const w = close(v, seg.ports[port]); if (!w) continue; const q = join(T, { x: w.x, z: w.z, ry: 0 }); solid.push({ ...w, x: q.x, z: q.z, ry: w.ry + T.ry }); } } };
    // Only as much of the next one's walls as she could touch from here, and only on its own side of the way through, since the rest of it can be in the same place as this.
    const close = (w, p) => { const R = 1; const s = Math.abs(Math.sin(p.ry)) > 0.7; const [a, b] = s ? [0, p.w / 2 + R] : [p.w / 2 + R, 0]; const [u, v] = s ? [Math.sign(Math.sin(p.ry)), 0] : [0, Math.sign(Math.cos(p.ry))]; const B = 0.1; if (Math.abs(Math.sin(2 * w.ry)) > 0.01) return Math.hypot(w.x - p.x, w.z - p.z) < p.w / 2 + 2 ? w : null; const [hw, hd] = Math.abs(Math.sin(w.ry)) > 0.7 ? [w.hd, w.hw] : [w.hw, w.hd]; const x0 = Math.max(w.x - hw, p.x - a - (u > 0 ? B : u < 0 ? R : 0)); const x1 = Math.min(w.x + hw, p.x + a + (u > 0 ? R : u < 0 ? B : 0)); const z0 = Math.max(w.z - hd, p.z - b - (v > 0 ? B : v < 0 ? R : 0)); const z1 = Math.min(w.z + hd, p.z + b + (v > 0 ? R : v < 0 ? B : 0)); return x1 > x0 && z1 > z0 ? { x: (x0 + x1) / 2, z: (z0 + z1) / 2, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, ry: 0 } : null; };
    // As far as she could see, if all of the doors were open.
    const near2 = () => { let edge = [cur]; const live = new Set(edge); for (let n = 0; n < 3; n++) { const next = []; for (const s of edge) for (const p in s.links) { const a = s.links[p].seg; if (!live.has(a)) { live.add(a); next.push(a); } } edge = next; } return live; };
    // What was through there isn't any more. A door's locked, and where there wasn't one there's a dead end now.
    const forget = ({ seg, port }) => { delete seg.links[port]; const D = seg.ports[port].door; if (D) Object.assign(D, { ...REST, locked: true, lost: !D.locked || D.lost }); else seg.next[port] ??= M.stub || null; };
    const all = new Set(); const prune = () => { const live = near2(); for (const s of all) if (!live.has(s)) { for (const p in s.links) forget(s.links[p]); all.delete(s); away(s); } for (const s of live) all.add(s); };
    // What's through each of the ways out of the one she's in, and then through theirs, one of them each frame.
    const plan = () => { todo.length = 0; for (const p in cur.next) if (cur.next[p] && !cur.links[p]) todo.push([cur, p]); for (const p in cur.links) { const s = cur.links[p].seg; for (const q in s.next) if (s.next[q] && !s.links[q] && !s.ports[q].door) todo.push([s, q]); } };
    const build = () => { while (todo.length) { const [s, p] = todo.shift(); if (s.links[p] || !s.next[p] || !all.has(s)) continue; const [id, q] = [].concat(s.next[p]); const o = E.make(id); all.add(o); const D = s.ports[p].door; if (D?.lost) D.locked = D.lost = false; E.link(s, p, o, q || 'in'); if (s === cur) for (const r in o.next) if (o.next[r] && !o.links[r] && !o.ports[r].door) todo.push([o, r]); return; } };
    const enter = (s, from) => { if (cur) W.drop(); cur = s; s.t = 0; s.came = from; prune(); rewall(); plan(); inside.enter(s); if (!s.people.length) hush(99); s.enter?.(E, from); };

    // ── walking from one into the next ──
    const walk = feet(cam, P, { speed: M.speed || 1.75, v: () => 0.32 * (cur.steps ?? 1), eye: (x, z) => cur.eye?.(x, z) ?? 1.5, sound: (x, z, foot) => { const s = typeof cur.sound === 'function' ? cur.sound(x, z) : cur.sound || 'floor'; return M.barefoot && foot && s !== 'snow' ? 'bare' : s; } });
    // Her eyes stay on the same side of a way through as the rest of her, or there'd be nothing for them to see.
    V.body.keep = (eye) => { for (const p in cur.ports) { const a = cur.ports[p]; const [c, s] = [Math.cos(a.ry), Math.sin(a.ry)]; const side = (o) => s * (o.x - a.x) + c * (o.z - a.z); const off = (o) => Math.abs(c * (o.x - a.x) - s * (o.z - a.z)); if (side(cam) > 0.6 || side(cam) < -0.1 || off(cam) > a.w / 2 + 0.4) continue; const d = 0.004 - side(eye); if (d > 0) { eye.x += s * d; eye.z += c * d; } } };
    const cross = () => { for (const p in cur.links) { const a = cur.ports[p]; if (a.pass && !a.pass()) continue; const at = join(back(a), { x: cam.x, z: cam.z, ry: 0 }); if (at.z >= -0.001 || Math.abs(at.x) > a.w / 2 + 0.1 || at.z < -1.5) continue; const { seg, port } = cur.links[p]; const T = against(a, seg.ports[port]); const q = join(back(T), { x: cam.x, y: cam.y, z: cam.z, ry: 0 }); cam.x = q.x; cam.y = q.y; cam.z = q.z; cam.yaw = wrap(cam.yaw + T.ry); V.body.turned(T.ry); const was = cur; was.leave?.(E, p); enter(seg, port); return; } };
    // If the room's ever changed in a way that leaves her on the wrong side of a wall, she blinks, and she's back in it.
    const inside = net(cam); const caught = () => { const p = inside.check(cur, E.t); if (!p) return; cam.x = p[0]; cam.z = p[1]; walk.stop(); root.classList.add('k3-black', 'k3-now'); setTimeout(() => { if (!over) root.classList.remove('k3-black', 'k3-now'); }, 130); if (window.WFS?.test) (window.WFS.caught ||= []).push([cur.id, +E.t.toFixed(1), ...p.map((v) => +v.toFixed(2))]); };
    // Doors open when she gets to them, and they're shut again when she isn't looking. `locked`: not this one, and she tries it once.
    const doors = (dt) => { const block = []; for (const p in cur.ports) { const a = cur.ports[p]; const D = a.door; if (!D) { if (!cur.links[p]) block.push(a); continue; }
      const d = dist(cam, a.x, a.z); const b = Math.abs(bearing(cam, a.x, a.z)); if (!D.open && !D.locked && !D.shy && cur.links[p] && d < (D.reach || (D.slide ? 1.7 : 1.4)) && b < 1) E.unlatch(D, cur.scale);
      if (D.locked && !D.open && C.walk) { if (d < 0.95 && b < 0.8 && !D.tried) { D.tried = true; D.jig = 0.001; snd.play('rattle', { v: 0.7, take: D.slide ? 0 : 1 + (Math.random() * 2 | 0) }); } else if (d > 2) D.tried = false; }
      if (D.open && d > 2.4 && D.k >= 1 && E.unseen(p, 2.4) && !D.stay) Object.assign(D, REST);
      move(D, dt); if (D.k < 0.55) block.push(a); } P.walls = block.length ? [...solid, ...block.map((a) => ({ x: a.x, z: a.z, hw: a.w / 2 + 0.05, hd: 0.06, ry: a.ry }))] : solid; };
    // Everything that can be seen from here.
    const spun = (tw, x, y, z) => { if (!tw) return { x, y, z }; const o = join(back(tw.T), { x, y, z, ry: 0 }); const s = ease((-o.z - tw.z0) / (tw.z1 - tw.z0)); const e = tw.k * (s - tw.at); const [c, n] = [Math.cos(e), Math.sin(e)]; const q = join(tw.T, { x: o.x * c - (o.y - tw.y) * n, y: o.x * n + (o.y - tw.y) * c + tw.y, z: o.z, ry: 0 }); return { x: q.x, y: q.y, z: q.z }; };
    // What's outside is only there where there's a window to see it through (s.win), so it's never in the way of the next room.
    const panes = (s, T, clip, aspect) => { if (s.seen?.t === E.t) return s.seen.c; let c = null; for (const w of s.win || []) { const q = opening(V.body.eye, aspect, T, w, clip); if (q) c = c ? [Math.min(c[0], q[0]), Math.min(c[1], q[1]), Math.max(c[2], q[2]), Math.max(c[3], q[3])] : q; } s.seen = { t: E.t, c }; return c; };
    // What she's carrying hangs low and to one side, it hovers a little, and it's late when she turns. It's put a lot closer to her than it looks, and it's that much smaller, so that it never goes into a wall.
    const hand = { items: null, at: [0, 0, 0], k: 1, ry: 0, rx: 0, up: 0, yaw: 0, pitch: 0, x: 0, y: 0, t: 0 }; const CLOSE = 0.22;
    const swing = (dt) => { if (!hand.items) return; hand.t += dt; hand.up = Math.min(1, hand.up + dt / 0.4); const [dy, dp] = [wrap(cam.yaw - hand.yaw), cam.pitch - hand.pitch]; hand.yaw = cam.yaw; hand.pitch = cam.pitch; const k = 1 - Math.exp(-dt * 7); hand.x = clamp(hand.x - (Math.abs(dy) < 0.5 ? dy : 0) * 0.16, -0.07, 0.07) * (1 - k); hand.y = clamp(hand.y - dp * 0.12, -0.05, 0.05) * (1 - k); };
    const inHand = (eye, items) => {
      if (!hand.items) return; const [sy, cy, sp, cp] = [Math.sin(eye.yaw), Math.cos(eye.yaw), Math.sin(eye.pitch), Math.cos(eye.pitch)]; const [cr, sr] = [Math.cos(eye.roll || 0), Math.sin(eye.roll || 0)]; const z = [-sy * cp, -sp, cy * cp]; const r0 = [cy, 0, sy]; const u0 = [z[1] * r0[2] - z[2] * r0[1], z[2] * r0[0] - z[0] * r0[2], z[0] * r0[1] - z[1] * r0[0]]; const r = r0.map((v, i) => v * cr + u0[i] * sr); const u = u0.map((v, i) => v * cr - r0[i] * sr);
      const B = V.body.off; const m = calm ? 0 : 1; const x = hand.at[0] * clamp(V.cv.width / Math.max(1, V.cv.height) / 1.15, 0.4, 1) + m * (hand.x - B.r * 0.9 + 0.004 * Math.sin(hand.t * 0.83)); const y = hand.at[1] - (1 - ease(hand.up)) * 0.3 + m * (hand.y - B.u * 0.8 + 0.009 * Math.sin(hand.t * 1.55)); const to = mat4.mul(new Float32Array([...r, 0, ...u, 0, ...z, 0, eye.x, eye.y, eye.z, 1]), mat4.at(x * CLOSE, y * CLOSE, hand.at[2] * CLOSE, hand.ry + m * (0.05 * Math.sin(hand.t * 0.61) - hand.x * 2), hand.rx + m * 0.02 * Math.sin(hand.t * 1.1), m * hand.x, hand.k * CLOSE));
      for (const it of hand.items) { it.m = to; items.push(it); }
    };
    // There's only room for five. In a piece with a lot of lamps (even), one that isn't near enough any more fades out before somebody else gets its place.
    const lamps = new Map(); let lampT = 0; const shared = (l) => {
      const dt = clamp(E.t - lampT, 0, 0.1); lampT = E.t; const now = new Map(l.map((q) => [q.key, q])); const first = !lamps.size; for (const k of lamps.keys()) if (!now.has(k)) lamps.delete(k);
      const best = [...l].sort((a, b) => (a.d - (lamps.has(a.key) ? 3 : 0)) - (b.d - (lamps.has(b.key) ? 3 : 0))).slice(0, 5); const quick = best.some((q) => q.pri && !lamps.has(q.key)) ? 7 : 2.6;
      for (const [k, w] of lamps) { const to = best.includes(now.get(k)); const v = clamp(w + (to ? 3 : -quick) * dt, 0, 1); if (!to && v <= 0) lamps.delete(k); else lamps.set(k, v); }
      for (const q of best) if (!lamps.has(q.key) && lamps.size < 5) lamps.set(q.key, first ? 1 : 0.001); return [...lamps].map(([k, w]) => { const q = now.get(k); return { ...q, i: q.i * ease(w) }; });
    };
    const look = () => {
      const eye = V.body.pose(); const items = []; const lights = []; const shown = new Set(); const aspect = V.cv.width / Math.max(1, V.cv.height); let sky = false;
      const lit = (s, T, tw) => { for (const l of s.lights) { const q = join(T, { x: l.x, z: l.z, ry: 0 }); const d = Math.hypot(q.x - cam.x, q.z - cam.z); const far = (l.far || 15) * (s.scale || 1); const k = ease((far - d) / (far * 0.35)); if (k > 0 && (l.i > 0 || lamps.has(l.key || l))) lights.push({ ...l, key: l.key || l, seg: s, ...spun(tw, q.x, (T.y || 0) + l.y, q.z), i: l.i * k * E.mood.lamp, d: d - (T === HERE ? 1 : 0) - (l.pri || 0) }); } };
      // Can anybody look into this doorway from where she is? Not from behind it, and not from further away than she can see anything.
      const seen = (q) => { const [dx, dz] = [cam.x - q.x, cam.z - q.z]; return dx * Math.sin(q.ry) + dz * Math.cos(q.ry) > -0.6 && !(env.dark && Math.hypot(dx, dz) > env.dark + 3); };
      // tw: a corridor that turns (s.twist), and everything that's behind it turns with it. It already does that when she looks into it from the next room.
      const visit = (s, T, clip, deep, came, tw = null) => {
        if (shown.has(s)) return; shown.add(s); s.T = T === HERE ? null : mat4.at(T.x, T.y, T.z, T.ry); if (!tw && s.twist) { const me = T === HERE ? cam : join(back(T), { x: cam.x, y: 0, z: cam.z, ry: 0 }); const q = s.twist(E, me); if (q) tw = { ...q, T }; } sky ||= !!s.env.sky;
        for (const it of s.items) { if (it.on === false || it.away) continue; const D = it.leaf?.door; if (D) { if (D.drawn === E.t) continue; D.drawn = E.t; const on = deep || it.leaf === s.ports[came]; it.place(on ? D.k : 0, on ? D.turn : 0); }
          const c = it.out ? panes(s, T, clip, aspect) : clip; if (!c) continue; it.clip = T === HERE && !it.out ? null : c; it.twist = tw; items.push(it); if (it.hand) { it.hand.clip = it.clip; it.hand.twist = tw; items.push(it.hand); } }
        for (const p of s.people) { const q = join(T, { x: p.x, y: p.y || 0, z: p.z, ry: 0 }); p.it.face = [q.x, q.y, q.z]; p.it.clip = T === HERE ? null : clip; if (p.it.on !== false) items.push(p.it); }
        lit(s, T, tw); if (s.under) visit(s.under.seg, join(T, s.under.at), clip, 0, null);
        if (deep) for (const p in s.links) { if (p === came) continue; const a = s.ports[p]; if (a.door && a.door.k < 0.02) continue; const c = tw ? clip : seen(join(T, a)) && opening(eye, aspect, T, a, clip); if (c) { const { seg, port } = s.links[p]; visit(seg, join(T, against(a, seg.ports[port])), c, deep - 1, port, tw); } }
      };
      visit(cur, HERE, [0, 0, 1, 1], 3, null);
      // What comes in from next door, through a way out that isn't in the picture right now: the light on the floor's still there when she turns around.
      if (G.fine) for (const p in cur.links) { const a = cur.ports[p]; const { seg, port } = cur.links[p]; if (shown.has(seg) || (a.door && a.door.k < 0.02)) continue; const T = against(a, seg.ports[port]); seg.T = mat4.at(T.x, T.y, T.z, T.ry); lit(seg, T, null); }
      inHand(eye, items); scene.items = items; lights.sort((a, b) => a.d - b.d); scene.lights = cur.even ? shared(lights) : lights.slice(0, G.fine ? 6 : 5); env.sky = sky; return shown;
    };
    const air = (dt) => { const k = env.amb == null ? 1 : 1 - Math.exp(-dt * 2.2); for (const n of ['amb', 'fogK', 'fogC', 'fogS']) { const to = (cur.env[n] ?? 0) * (n === 'amb' ? E.mood.amb : E.mood.fog); env[n] = (env[n] ?? to) + (to - (env[n] ?? to)) * k; } env.snow = cur.env.snow || 0; };

    V.lost = () => { if (!over) { over = true; W.stop(); resolve(instead()); } }; snd.ready('floor', 'snow', 'switch', 'creak', 'breath');
    E.slow = true; const one = E.make(M.start); all.add(one); enter(one, null); while (todo.length) build(); M.begin?.(E);
    // The rest of them, some in each frame, and it's black until they're done.
    const left = [...(M.all || [])]; let part = one.more ? one : null; let dark = !!part || left.length > 0 || load.wait(); E.slow = dark; if (dark) root.classList.add('k3-black', 'k3-now');
    // The glass that was in the corner while it was black. M.glass: where the same one stands, in the piece she starts in. Without it, it's on the floor somewhere in front of her.
    const put = (full, at) => { if (full == null || !at) return; const it = standing(G, full); it.m = mat4.at(at.x, at.y || 0, at.z, 0); it.gain = at.gain ?? 1.7; cur.items.push(it); };
    const spot = () => { const [s, c] = [Math.sin(cam.yaw), -Math.cos(cam.yaw)]; const ok = (d, k) => free(cam.x + s * d - c * k, cam.z + c * d + s * k, P.walls, 0.1); for (const d of [4.4, 3.7, 3.1]) { let clear = true; for (let q = 0.4; q < d + 0.3; q += 0.2) if (!ok(q, 0)) clear = false; if (!clear) continue; const e = Math.random() < 0.5 ? 1 : -1; let k = 0; while (k < 1.6 && ok(d, e * (k + 0.08))) k += 0.08; k *= 0.62; const [x, z] = [cam.x + s * d - c * e * k, cam.z + c * d + s * e * k]; return { x, y: P.ground(x, z), z }; } return null; };
    V.loop((dt, now) => {
      if (dark) { const t = performance.now(); const rest = () => 100 - (performance.now() - t); while ((part || left.length) && rest() > 0) { part ||= first(left.shift()); if (part.more && !part.more(rest())) break; if (part !== one) away(part); part = null; } if (part || left.length || load.wait()) return; dark = E.slow = false; if (load.now?.stands) put(load.now.full, M.glass || spot()); root.classList.remove('k3-black', 'k3-now'); if (M.all) snd.play('open', { v: 0.5, take: 0 }); }
      if (over) { G.frame(scene, now); return; }
      if (E.held) { E.held(dt, now); return; } // somebody else is doing the picture (doors.js)
      E.t += dt; cur.t += dt; doors(dt); walk(C, dt); cross(); build(); swing(dt); const shown = look(); air(dt);
      for (const s of shown) s.live?.(E, dt, now); cur.step?.(E, dt, now); M.step?.(E, dt, now); caught(); W.step(now);
      scene.hand = cur.hand ? { x: cam.x - Math.cos(cam.yaw) * 0.4 + Math.sin(cam.yaw) * 0.2, y: 1.08, z: cam.z - Math.sin(cam.yaw) * 0.4 - Math.cos(cam.yaw) * 0.2, i: cur.hand } : null;
      G.frame(scene, now);
    });
    E.look = look; if (window.WFS?.test) window.WFS.walk = { E, cam, C, V, scene, maze: true, act, act2, get seg() { return cur.id; }, get cur() { return cur; }, get n() { return all.size; }, W, get solid() { return solid; }, hop(p) { const { seg, port } = cur.links[p]; enter(seg, port); while (todo.length) build(); }, jump(id) { for (const x of [...all]) { x.links = {}; away(x); } all.clear(); cur = null; const x = E.make(id); all.add(x); enter(x, 'in'); while (todo.length) build(); } };
  });
}
export { join, back, against };
