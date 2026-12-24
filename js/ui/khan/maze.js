// Places that don't fit together (Agnes Khan's horror; docs/khan/HORROR7.md): corridors and rooms joined end to end,
// with no cut anywhere, that wouldn't fit in the building they're in. Only the one she's in and the ones she can see
// from it are there at all. What's behind her can be something else by the time she looks.
//
//   maze(io, spec, M) → Promise     M: { label, start, segs: { id: (E) => seg }, begin(E), step(E, dt, now) }
//
// A seg (halls.js) is { items, walls, lights, env, sound, ports, people, next, enter(E, from), step(E, dt, now) }, in its
// own meters: she comes in at 0, 0, going toward -z. A port is a way out of it, { x, z, ry, w, h, door }, and `ry` is how
// the next one's turned. next: { port: id } says what's through it. E.swap(seg, port, id) puts something else there.
//
// Everything's worked out from where she's standing, so her own seg is always the right way up at 0, 0, and the others
// are put around it. What's through a port is only drawn inside its opening (gl.js clip), so it can be anywhere it likes.
import { h, clear, btn, sleep } from '../dom.js';
import { snd } from './snd.js';
import { still } from './shimmer.js';
import { stage } from './nights.js';
import { mat4 } from './gl.js';
import { whispers } from './whisper.js';
import { wrap, clamp, ease, bearing, dist, supported3d, open3d, controls, sayer, fullscreen, coarse, keysLine, feet, loud } from './view.js';

// ── where one thing is from another: { x, z, ry } ──
const join = (a, b) => { const c = Math.cos(a.ry); const s = Math.sin(a.ry); return { x: a.x + c * b.x + s * b.z, z: a.z - s * b.x + c * b.z, ry: a.ry + b.ry }; };
const back = (a) => { const c = Math.cos(a.ry); const s = Math.sin(a.ry); return { x: -(c * a.x - s * a.z), z: -(s * a.x + c * a.z), ry: -a.ry }; };
const HERE = { x: 0, z: 0, ry: 0 }; const AROUND = { x: 0, z: 0, ry: Math.PI };
// Port q of the second one against port p of the first.
const against = (p, q) => join(join(p, AROUND), back(q));

// What part of the view an opening takes up, or null: [x0, y0, x1, y1].
function opening(cam, aspect, T, p, clip) {
  const f = 1 / Math.tan(cam.fov / 2); const [sy, cy, sp, cp] = [Math.sin(cam.yaw), Math.cos(cam.yaw), Math.sin(cam.pitch), Math.cos(cam.pitch)]; const at = join(T, p); const c = Math.cos(at.ry); const s = Math.sin(at.ry);
  const pts = [[-1, -0.1], [1, -0.1], [1, p.h + 0.02], [-1, p.h + 0.02]].map(([a, y]) => { const w = a * (p.w / 2 + 0.01); const [dx, dy, dz] = [at.x + c * w - cam.x, y - cam.y, at.z - s * w - cam.z]; const ahead = dx * sy - dz * cy; return [dx * cy + dz * sy, dy * cp - ahead * sp, ahead * cp + dy * sp]; });
  const near = 0.09; const out = []; for (let i = 0; i < 4; i++) { const [a, b] = [pts[i], pts[(i + 1) % 4]]; if (a[2] >= near) out.push(a); if ((a[2] >= near) !== (b[2] >= near)) { const k = (near - a[2]) / (b[2] - a[2]); out.push(a.map((v, j) => v + (b[j] - v) * k)); } }
  if (out.length < 3) return null; const r = [2, 2, -2, -2]; const roll = cam.roll ? 0.04 : 0;
  for (const [x, y, w] of out) { const u = (x / w * f / aspect + 1) / 2; const v = (y / w * f + 1) / 2; r[0] = Math.min(r[0], u); r[1] = Math.min(r[1], v); r[2] = Math.max(r[2], u); r[3] = Math.max(r[3], v); }
  const q = [Math.max(clip[0], r[0] - 0.002 - roll), Math.max(clip[1], r[1] - 0.002 - roll), Math.min(clip[2], r[2] + 0.002 + roll), Math.min(clip[3], r[3] + 0.002 + roll)]; return q[2] - q[0] > 0.0015 && q[3] - q[1] > 0.0015 ? q : null;
}

export function maze(io, spec, M) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve(null));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d(M.label);
    if (!V) { resolve(instead()); return; }
    const { G } = V; const calm = still(); const cam = { x: 0, y: 1.5, z: -0.9, yaw: 0, pitch: -0.03, roll: 0, fov: 1.12, ...M.from }; const S = sayer(); const W = whispers(io, V, S);
    const P = { walls: [], bounds: null }; let cur = null; let over = false; let go = null; const todo = []; const env = {}; const scene = { items: [], lights: [], env, cam, hand: null };
    const act = btn('', () => { act.blur(); go?.(); }, { cls: 'pixel on' }); act.hidden = true; const act2 = btn('', () => { act2.blur(); go2?.(); }, { cls: 'pixel' }); act2.hidden = true; let go2 = null;
    const C = controls(V, cam, { press: { KeyF: () => { if (!act.hidden) go?.(); } } });
    const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'walk'], ['mouse', 'look'], ['shift', 'faster']]);
    root.append(V.box, S.el, keys, h('div.k3-btns', act2, act, fullscreen(V)), C.pad); setTimeout(() => keys.classList.add('gone'), 9000);

    // ── making them, and taking them away again ──
    const own = (s, it) => { it.seg = s; if (it.flat) return it; let real = it.m; Object.defineProperty(it, 'm', { configurable: true, get: () => (s.T ? (real ? mat4.mul(s.T, real) : s.T) : real), set: (v) => { real = v; } }); return it; };
    const E = {
      G, V, cam, S, W, C, io, calm, t: 0, d: {}, get cur() { return cur; }, get over() { return over; },
      make(id) { const s = M.segs[id](E); s.id = id; s.links = {}; s.people ||= []; s.next ||= {}; s.t = 0; s.ports.in ||= { x: 0, z: 0, ry: Math.PI, w: 2.1, h: 2.5 }; for (const it of s.items) own(s, it); G.warm(s); return s; },
      add(s, it) { s.items.push(own(s, it)); return it; },
      // Whatever's at port p of s is `id` from now on, and she gets to it by its own port q.
      link(s, p, o, q = 'in') { const a = s.ports[p]; const b = o.ports[q]; if (a.door || b.door) a.door = b.door = a.door || b.door; s.links[p] = { seg: o, port: q }; o.links[q] = { seg: s, port: p }; rewall(); return o; },
      swap(s, p, id, q = 'in') { const was = s.links[p]; if (was) delete was.seg.links[was.port]; const D = s.ports[p].door; if (D) Object.assign(D, { locked: false, open: false, k: 0 }); const o = E.link(s, p, E.make(id), q); prune(); plan(); return o; },
      seal(s, p) { const was = s.links[p]; if (was) { delete was.seg.links[was.port]; delete s.links[p]; } s.next[p] = null; prune(); rewall(); plan(); },
      // Out of sight from where she is, and not right next to her.
      unseen(p, far = 1.6) { const q = cur.ports[p]; return dist(cam, q.x, q.z) > far && !opening(cam, 1.9, HERE, q, [0, 0, 1, 1]); },
      offer(label, fn, label2 = null, fn2 = null) { go = label ? fn : null; act.hidden = !label; if (label && act.textContent !== label) act.textContent = label; go2 = label2 ? fn2 : null; act2.hidden = !label2; if (label2 && act2.textContent !== label2) act2.textContent = label2; },
      stop() { C.walk = false; C.release(); walk.stop(); }, go() { C.walk = true; },
      async end(res = null, ms = 900) { if (over) return; over = true; E.offer(null); C.walk = C.look = false; C.release(); root.classList.add('k3-black'); await sleep(ms); W.stop(); V.close(); clear(io.stage); loud(0.6); resolve(res); },
    };
    let solid = []; const rewall = () => { if (!cur) return; solid = [...cur.walls]; P.bounds = cur.bounds || null; if (!cur.bounds) for (const p in cur.links) { const { seg, port } = cur.links[p]; const T = against(cur.ports[p], seg.ports[port]); for (const w of seg.walls) { const q = join(T, { x: w.x, z: w.z, ry: 0 }); solid.push({ ...w, x: q.x, z: q.z, ry: w.ry + T.ry }); } } };
    const near2 = () => { const live = new Set([cur]); for (const p in cur.links) { const a = cur.links[p].seg; live.add(a); for (const q in a.links) live.add(a.links[q].seg); } return live; };
    // What was through there isn't any more. A door's locked, and where there wasn't one there's a dead end now.
    const forget = ({ seg, port }) => { delete seg.links[port]; const D = seg.ports[port].door; if (D) Object.assign(D, { locked: true, open: false, k: 0 }); else seg.next[port] ??= M.stub || null; };
    const all = new Set(); const prune = () => { const live = near2(); for (const s of all) if (!live.has(s)) { for (const p in s.links) forget(s.links[p]); for (const it of s.items) G.free(it); s.gone?.(); all.delete(s); } for (const s of live) all.add(s); };
    // What's through each of the ways out of the one she's in, and then through theirs, one of them each frame.
    const plan = () => { todo.length = 0; for (const p in cur.next) if (cur.next[p] && !cur.links[p]) todo.push([cur, p]); for (const p in cur.links) { const s = cur.links[p].seg; for (const q in s.next) if (s.next[q] && !s.links[q] && !s.ports[q].door) todo.push([s, q]); } };
    const build = () => { while (todo.length) { const [s, p] = todo.shift(); if (s.links[p] || !s.next[p] || !all.has(s)) continue; const [id, q] = [].concat(s.next[p]); const o = E.make(id); all.add(o); E.link(s, p, o, q || 'in'); if (s === cur) for (const r in o.next) if (o.next[r] && !o.links[r] && !o.ports[r].door) todo.push([o, r]); return; } };
    const enter = (s, from) => { if (cur) W.drop(); cur = s; s.t = 0; prune(); rewall(); plan(); s.seen = (s.seen || 0) + 1; s.enter?.(E, from); };

    // ── walking from one into the next ──
    const walk = feet(cam, P, { speed: M.speed || 1.75, eye: 1.5, sound: (x, z) => (typeof cur.sound === 'function' ? cur.sound(x, z) : cur.sound || 'floor') });
    const cross = () => { for (const p in cur.links) { const a = cur.ports[p]; const at = join(back(a), { x: cam.x, z: cam.z, ry: 0 }); if (at.z >= -0.001 || Math.abs(at.x) > a.w / 2 + 0.1 || at.z < -1.5) continue; const { seg, port } = cur.links[p]; const T = against(a, seg.ports[port]); const q = join(back(T), { x: cam.x, z: cam.z, ry: 0 }); cam.x = q.x; cam.z = q.z; cam.yaw = wrap(cam.yaw + T.ry); const was = cur; was.leave?.(E, p); enter(seg, port); return; } };
    // Doors open when she gets to them, and they're shut again when she isn't looking. `locked`: not this one.
    const doors = (dt) => { const block = []; for (const p in cur.ports) { const a = cur.ports[p]; const D = a.door; if (!D) { if (!cur.links[p]) block.push(a); continue; }
      const d = dist(cam, a.x, a.z); const b = Math.abs(bearing(cam, a.x, a.z)); if (!D.open && !D.locked && cur.links[p] && d < (D.reach || 1.4) && b < 1) { D.open = true; snd.play('switch', { v: 0.6, rate: 0.6 }); snd.play('lid', { v: 0.35, rate: 1.35, at: 0.16 }); }
      if (D.open && d > 2.4 && D.k >= 1 && E.unseen(p, 2.4) && !D.stay) { D.open = false; D.k = 0; }
      D.k = clamp(D.k + (D.open ? dt / (D.secs || 0.8) : 0), 0, 1); if (D.k < 0.55) block.push(a); } P.walls = block.length ? [...solid, ...block.map((a) => ({ x: a.x, z: a.z, hw: a.w / 2 + 0.05, hd: 0.06, ry: a.ry }))] : solid; };
    // Everything that can be seen from here.
    const look = () => {
      const items = []; const lights = []; const shown = new Set(); const aspect = V.cv.width / Math.max(1, V.cv.height); let sky = false;
      const visit = (s, T, clip, deep, came) => {
        if (shown.has(s)) return; shown.add(s); s.T = T === HERE ? null : mat4.at(T.x, 0, T.z, T.ry); sky ||= !!s.env.sky;
        for (const it of s.items) { if (it.on === false) continue; const D = it.leaf?.door; if (D) { if (D.drawn === E.t) continue; D.drawn = E.t; it.place(ease(D.k)); } it.clip = T === HERE ? null : clip; items.push(it); }
        for (const p of s.people) { const q = join(T, { x: p.x, z: p.z, ry: 0 }); p.it.face = [q.x, 0, q.z]; p.it.clip = T === HERE ? null : clip; if (p.it.on !== false) items.push(p.it); }
        for (const l of s.lights) { const q = join(T, { x: l.x, z: l.z, ry: 0 }); const d = Math.hypot(q.x - cam.x, q.z - cam.z); const far = (l.far || 15) * (s.scale || 1); const k = ease((far - d) / (far * 0.35)); if (k > 0 && l.i > 0) lights.push({ ...l, x: q.x, z: q.z, i: l.i * k, d: d - (T === HERE ? 1 : 0) }); }
        if (deep) for (const p in s.links) { if (p === came) continue; const a = s.ports[p]; if (a.door && a.door.k < 0.02) continue; const c = opening(cam, aspect, T, a, clip); if (c) { const { seg, port } = s.links[p]; visit(seg, join(T, against(a, seg.ports[port])), c, deep - 1, port); } }
      };
      visit(cur, HERE, [0, 0, 1, 1], 3, null); scene.items = items; scene.lights = lights.sort((a, b) => a.d - b.d).slice(0, 5); env.sky = sky; return shown;
    };
    const air = (dt) => { const k = env.amb == null ? 1 : 1 - Math.exp(-dt * 2.2); for (const n of ['amb', 'fogK', 'fogC', 'fogS']) env[n] = (env[n] ?? 0) + ((cur.env[n] ?? 0) - (env[n] ?? 0)) * k; env.snow = cur.env.snow || 0; };

    V.lost = () => { if (!over) { over = true; W.stop(); resolve(instead()); } }; snd.ready('floor', 'snow', 'switch', 'lid', 'breath');
    const first = E.make(M.start); all.add(first); enter(first, null); while (todo.length) build(); M.begin?.(E);
    V.loop((dt, now) => {
      if (over) { G.frame(scene, now); return; }
      E.t += dt; cur.t += dt; doors(dt); walk(C, dt); cross(); build(); const shown = look(); air(dt);
      for (const s of shown) s.live?.(E, dt, now); cur.step?.(E, dt, now); M.step?.(E, dt, now); W.step(now);
      scene.hand = cur.hand ? { x: cam.x - Math.cos(cam.yaw) * 0.4 + Math.sin(cam.yaw) * 0.2, y: 1.08, z: cam.z - Math.sin(cam.yaw) * 0.4 - Math.cos(cam.yaw) * 0.2, i: cur.hand } : null;
      G.frame(scene, now);
    });
    if (window.WFS?.test) window.WFS.walk = { cam, C, V, E, scene, maze: true, act, act2, get seg() { return cur.id; }, get cur() { return cur; }, get n() { return all.size; }, W };
  });
}
export { join, back, against };
