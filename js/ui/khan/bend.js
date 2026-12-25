// Before the eighth night (docs/khan/HORROR7.md, HORROR8.md): she goes out for a run before it's light, and she goes into
// the first bend, and it doesn't end. It gets tighter. The rails come in, and the hedges go up, and after a while she can
// touch both sides, and it's still going left.
//
// It never comes out anywhere. The way out is to turn around: the straight's right behind her, and so is the gate.
//
// The bend's always one circle, all the way around her, and it's the circle that shrinks, a little with every meter that
// she runs. So there's never a piece of it that's the wrong size. The pieces are all the same, and they're bent into
// shape on the card (gl.js track). When it's as small as it gets, the straight's put on the end of it behind her back.
// From out there it's two hedges that go around to the left and on into the fog. The rest of the circle isn't there, and
// nobody can tell, because it's further around than anybody can see (SIGHT). Once she's outside and none of it's in the
// picture, it's an ordinary bend again. Nothing that's next to her moves when it does.
import { h, win, clear, btn, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { still } from './shimmer.js';
import { mat4 } from './gl.js';
import { mesh } from './places.js';
import { whispers, flatWhisper } from './whisper.js';
import { clamp, ease, wrap, supported3d, open3d, controls, sayer, fullscreen, coarse, keysLine, loud } from './view.js';

const FIRST = 24; const LONG = 215;                        // meters: the straight before it · where it's as tight as it gets
const WIDE = [3.2, 0.46]; const TALL = [1.05, 3.35]; const R = [38, 1.5]; const FLARE = 5; const RISE = 9; const GATE = 15; const SIGHT = 2.2; const TAIL = 14;
const shape = (run) => { const t = clamp((run - FIRST) / (LONG - FIRST), 0, 1); return { r: R[0] * (R[1] / R[0]) ** (t ** 1.12), wide: WIDE[0] + (WIDE[1] - WIDE[0]) * ease(t * 1.04), tall: TALL[0] + (TALL[1] - TALL[0]) * ease((t - 0.14) / 0.72), close: 0.3 * ease((t - 0.3) / 0.6) }; };
const SAYS = [[46, 'It’s left-handed, and then it’s the straight.']];
const HELP = 'That’s the timing gate.';
const OUT = 'I’ve only been running for a minute.';

// So many meters of it: grass, and a rail and a hedge on both sides, and the hedge has got a front, a top and a back.
// x is 10 and how far it is outside the edge. y over 5 is how much of the hedge's height (gl.js).
function piece(G, len, n, shade) {
  const m = mesh(); const q = (mat, a, b, c, d, w, l, v0, sh, nr) => { const uv = [[v0 / 2.4, 0], [v0 / 2.4, w / 2.4], [(v0 + l) / 2.4, w / 2.4], [(v0 + l) / 2.4, 0]]; m.tri(mat, a, b, c, uv[0], uv[1], uv[2], [sh[0], sh[1], sh[1]], nr); m.tri(mat, a, c, d, uv[0], uv[2], uv[3], [sh[0], sh[1], sh[0]], nr); };
  for (let j = 0; j < n; j++) {
    const [a, b] = [-len * j / n, -len * (j + 1) / n]; const l = len / n; const v = len * j / n; const sh = shade((v + l / 2)); q('turf', [-10.5, 0, a], [10.5, 0, a], [10.5, 0, b], [-10.5, 0, b], 4.4, l, v, [sh, sh], [0, 1, 0]);
    for (const s of [-1, 1]) {
      const strip = (mat, x0, y0, x1, y1, w, k, nr) => q(mat, [s * x0, y0, a], [s * x1, y1, a], [s * x1, y1, b], [s * x0, y0, b], w, l, v + (s > 0 ? 1.1 : 0), k, nr);
      strip('turf', 10.42, 0, 10.48, 7, 1.7, [0.34, 0.64], [-s, 0, 0]); strip('turf', 10.48, 7, 10.85, 7.05, 0.4, [0.7, 0.78], [0, 1, 0]); strip('turf', 10.85, 7.05, 11.2, 6.98, 0.4, [0.78, 0.66], [0, 1, 0]); strip('turf', 11.26, 0, 11.2, 6.98, 1.7, [0.3, 0.56], [s, 0, 0]);
      strip('white', 10.05, 0.98, 10.05, 1.07, 0.1, [0.9, 1], [-s, 0, 0]); strip('white', 10.05, 1.07, 10.12, 1.07, 0.1, [1.2, 1.2], [0, 1, 0]); strip('white', 10.12, 0.98, 10.12, 1.07, 0.1, [0.6, 0.7], [s, 0, 0]);
    }
  }
  for (let z = -0.75; z > -len; z -= 1.5) for (const s of [-1, 1]) { const [x0, x1, za, zb] = [10.06, 10.11, z + 0.025, z - 0.025]; const f = (a, b, nr, k) => q('white', [s * a[0], 0, a[1]], [s * a[0], 0.98, a[1]], [s * b[0], 0.98, b[1]], [s * b[0], 0, b[1]], 1, 0.05, 0, [0.5 * k, k], nr); f([x0, za], [x0, zb], [-s, 0, 0], 0.85); f([x0, za], [x1, za], [0, 0, 1], 0.7); f([x0, zb], [x1, zb], [0, 0, -1], 0.7); f([x1, za], [x1, zb], [s, 0, 0], 0.5); }
  return G.mesh(m);
}
// The timing gate: two posts with a box on each of them, and a small light.
function gate(G) {
  const m = mesh(); for (const s of [-1, 1]) { m.box('iron', s * 2.7, 0.6, 0, 0.09, 1.2, 0.09, { sh: 2 }); m.box('enamel', s * 2.7, 1.28, 0, 0.24, 0.32, 0.18, { sh: 1.4 }); m.box('glow', s * 2.7, 1.28, 0.095, 0.12, 0.05, 0.01, { faces: 's' }); m.box('glow', s * 2.7, 1.28, -0.095, 0.12, 0.05, 0.01, { faces: 'n' }); } return G.mesh(m);
}
const rot = (x, z, a) => { const [c, s] = [Math.cos(a), Math.sin(a)]; return [x * c - z * s, x * s + z * c]; };

export function bendWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve(null));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d('A track before it gets light, with a white rail down each side of it.'); if (!V) { resolve(instead()); return; }
    const { G } = V; const cam = { x: 0, y: 1.52, z: 0, yaw: 0, pitch: -0.05, roll: 0, fov: 1.16 }; const S = sayer(); const W = whispers(io, V, S); const C = controls(V, cam);
    const env = { amb: 0.055, fogK: 0.05, fogC: 0.13, fogS: 0.045, snow: 0, sky: true }; const scene = { items: [], lights: [], env, cam, hand: null };
    const big = piece(G, 6, 16, (v) => (v < 3 ? 1.1 : 0.84)); const small = [1.1, 0.84].map((k) => piece(G, 1.5, 10, () => k)); const post = gate(G); const post2 = { ...post };
    // u: how far along it she is, and u0 is where the bend starts. dir: which way it's going where she is. run: every meter
    // she's done, either way, and that's what makes it smaller.
    let u = 2.5; let u0 = FIRST; let lat = 0; let dir = 0; let run = u; let at = 'in'; let v = 0; let vs = 0; let gone = 0; let foot = 0; let tight = 0; let beep = 2; let over = false; let F = shape(0); let small1 = false; const pose = [0, 0, 0];
    const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'run'], ['mouse', 'look']]); root.append(V.box, S.el, keys, h('div.k3-btns', fullscreen(V)), C.pad); setTimeout(() => keys.classList.add('gone'), 9000);
    const end = async () => { if (over) return; over = true; C.walk = C.look = false; C.release(); snd.play('key', { v: 0.8, rate: 1.7 }); W.say(OUT); await sleep(2600); root.classList.add('k3-black'); await sleep(1200); W.stop(); V.close(); clear(io.stage); loud(0.6); resolve(null); };
    const half = (s) => WIDE[0] + (F.wide - WIDE[0]) * (s > 0 ? 1 : ease(1 + s / FLARE));
    const move = (dt) => {
      const c = C.read(); cam.yaw = wrap(cam.yaw + c.turn * dt * 1.9); const s = u - u0; const k = s > 0 ? 1 / F.r : 0; const rel = wrap(cam.yaw - dir); const q = Math.hypot(c.f, c.s) || 1;
      const max = over ? 0 : 1.6 + 5 * ease((half(s) - 0.5) / 2.4); const want = max * (c.run ? 1.15 : 1); v += (c.f / q * want - v) * (1 - Math.exp(-dt * 3.2)); vs += (c.s / q * want * 0.6 - vs) * (1 - Math.exp(-dt * 6));
      const ahead = Math.cos(rel) * v - Math.sin(rel) * vs; const across = Math.sin(rel) * v + Math.cos(rel) * vs; const m = Math.max(0.35, 1 + lat * k); let ds = ahead * dt / m; if (at === 'in' && u + ds < 1.5) ds = 0; const room = Math.max(0.06, half(s + ds) - 0.3); const l2 = clamp(lat + across * dt, -room, room);
      // She goes along the arc of it, and a step that's half in the bend and half on the straight is two steps.
      let turn = 0; const step = (e, across2) => { const a = u - u0 + e / 2 > 0 ? e / F.r : 0; const m2 = a ? Math.max(0.35, 1 + lat / F.r) : 1; const mid = dir - a / 2; cam.x += Math.sin(mid) * e * m2 + Math.cos(mid) * across2; cam.z += -Math.cos(mid) * e * m2 + Math.sin(mid) * across2; u += e; dir = wrap(dir - a); turn += a; };
      if (s * (s + ds) < 0) { step(-s, 0); step(s + ds, l2 - lat); } else step(ds, l2 - lat); lat = l2;
      // Her legs know the way. The bend turns her, too, whichever way she's going.
      if (Math.abs(Math.cos(rel)) > 0.2) cam.yaw = wrap(cam.yaw - turn); if (at === 'in' || at === 'around') run += Math.abs(ds);
      const w = Math.hypot(ahead, across) * dt; gone += w; const reach = 1.15 + Math.abs(v) * 0.06; const hard = clamp((Math.abs(v) - 1.8) / 2.4, 0, 1); V.body.gait({ phase: Math.min(1, gone / reach), foot, speed: w / Math.max(dt, 1e-3), side: vs, run: hard }); if (gone > reach) { gone = 0; foot ^= 1; V.body.fall({ foot, run: hard }); snd.play('snow', { v: 0.2, rate: 1.25, pan: foot ? 0.12 : -0.12 }); }
      cam.y = 1.52; return wrap(cam.yaw - dir);
    };
    // Where something is that's so far along it. pose: the place where the bend starts, worked out from where she is.
    const where = (s, x = 0) => { const k = 1 / F.r; const a = s > 0 ? s * k : 0; const g = s > 0 ? [-F.r + (F.r + x) * Math.cos(a), -(F.r + x) * Math.sin(a)] : [x, -s]; const [X, Z] = rot(g[0], g[1], pose[2]); return { x: pose[0] + X, z: pose[1] + Z, yaw: pose[2] - a }; };
    const lay = () => {
      const s = u - u0; const k = 1 / F.r; pose[0] = pose[1] = 0; pose[2] = dir + (s > 0 ? s * k : 0); const me = where(s, lat); pose[0] = cam.x - me.x; pose[1] = cam.z - me.z;
      const items = []; const far = 62; const turn = Math.min(far, Math.PI * F.r); small1 ||= F.r < 9; const len = small1 ? 1.5 : 6; const round = (Math.max(0, s) / F.r + SIGHT) * F.r; const tail = at === 'out' && s < 1.3 ? TAIL : 0;
      const T = { pose, curve: k, wide: F.wide, tall: F.tall, close: F.close, flare: FLARE, upto: at === 'out' ? round : 1e9, tail };
      const lo = s > turn ? u - turn : u0 - Math.max(0, far - Math.max(0, s)) + Math.min(0, s); const hi = at === 'around' ? u + turn : at === 'out' ? u0 + round + (tail ? 34 : 0) : Math.min(u + (s > 0 ? turn : far), u0 + Math.min(far + 40, 4.7 * F.r));
      for (let i = Math.floor(lo / len); i * len < hi; i++) { const base = small1 ? small[((Math.floor(i / 2) % 2) + 2) % 2] : big; items.push({ ...base, track: { ...T, at: i * len - u0, slide: (i * len / 2.4) % 1 } }); }
      const lights = [{ x: cam.x, y: 2.6, z: cam.z, i: 0.9, k: 0.12 }]; const stand = (it, d) => { const p = where(d); it.m = mat4.at(p.x, 0, p.z, -p.yaw); items.push(it); if (Math.hypot(p.x - cam.x, p.z - cam.z) < 40) lights.push({ x: p.x, y: 1.4, z: p.z, i: 0.85, k: 0.5 }); }; if (at === 'in') stand(post, -FIRST + 5); else if (at !== 'around') { stand(post, -GATE); if (at === 'over') stand(post2, 70); }
      scene.items = items; scene.lights = lights;
    };
    // None of the bend, or the way into it, is in the picture.
    const unseen = () => { const a = Math.atan(Math.tan(cam.fov / 2) * V.cv.width / Math.max(1, V.cv.height)) + 0.14 + V.body.spill; return [[-RISE - 0.2, -5], [-RISE - 0.2, 5], [0, 0], [-RISE - 0.2, 0], ...[4, 9, 14, 20].map((x) => [-1.5, -x])].every(([d, x]) => { const p = where(d, x); return Math.abs(wrap(Math.atan2(p.x - cam.x, -(p.z - cam.z)) - cam.yaw)) > a; }); };
    V.lost = () => { if (!over) { over = true; W.stop(); resolve(instead()); } }; snd.ready('snow', 'key', 'breath'); drone.set('empty', 2); lay(); G.warm({ items: [big, ...small, post] });
    V.loop((dt, now) => {
      const rel = move(dt); const s = u - u0; const facing = Math.abs(rel) < 1; if (at === 'in' || at === 'around') F = shape(run);
      if (!over && at !== 'over') for (const [d, l] of SAYS) if (run >= d) W.say(l); env.fogK += ((at !== 'over' && F.r < 6 ? 0.075 : 0.05) - env.fogK) * dt * 0.4;
      // The straight that she came from is too far back to be seen, and then it isn't there.
      if (at === 'in' && facing && s > 0 && (s > 62 || s / F.r > 2.9)) at = 'around';
      // It's always been a circle, so it can start anywhere.
      if (at === 'around') u0 = u - 300;
      if ((at === 'around' && run >= LONG) || (at === 'out' && facing && s > 1.9)) { if (at === 'around') tight = 0; at = 'out'; u0 = facing ? u - 1.9 : u - 2.7 * F.r; }
      if (at === 'out') { tight += dt; if (tight > 9 && !over) { beep -= dt; if (beep <= 0) { beep = 4.2; snd.play('key', { v: 0.45, rate: 1.7, pan: clamp(Math.sin(Math.PI - rel) * 0.7, -1, 1) }); if (tight > 50) W.say(HELP); } } }
      const d = u - u0; if (at === 'out' && d < -RISE - 0.4) { lay(); if (unseen()) { at = 'over'; F = shape(0); } }
      if ((at === 'out' || at === 'over') && !over && (d < -GATE || d > 70)) end();
      lay(); G.frame(scene, now);
    });
    if (window.WFS?.test) window.WFS.walk = { cam, C, V, G, scene, W, bend: true, jump(m) { run = m; F = shape(run); if (at === 'in' && m > 90) { at = 'around'; u0 = u - 300; } }, get run() { return run; }, get s() { return u - u0; }, get at() { return at; }, get F() { return F; }, get rel() { return wrap(cam.yaw - dir); }, get lat() { return lat; }, end };
  });
}

export function bendText(io) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let n = 0; root.append(win('THE TRACK', [say, acts]));
    const at = ['It’s the clubhouse turn, and it goes left.', 'It’s still going left, and it’s getting tighter.', 'The rails have come in. You could touch both of them.', 'You’re going sideways. The hedges are over your head, and it goes left.', 'It goes left.'];
    const show = () => { const k = Math.min(n, at.length - 1); clear(say); clear(acts); say.append(h('p', at[k]), ...(SAYS[k] ? [flatWhisper(SAYS[k][1])] : []), ...(n > 4 ? [h('p', 'Something’s beeping behind you.'), flatWhisper(HELP)] : [])); acts.append(btn('KEEP RUNNING', () => { n += 1; snd.play('snow', { rate: 1.25 }); show(); }, { cls: 'pixel' })); if (n >= 2) acts.append(btn('TURN AROUND', () => { clear(say); clear(acts); say.append(h('p', 'It’s the straight. The timing gate’s right there. You’re about ten steps away from it.'), flatWhisper(OUT)); acts.append(btn('CONTINUE', () => { clear(io.stage); resolve(null); }, { cls: 'pixel' })); }, { cls: 'pixel' })); };
    show();
  });
}
