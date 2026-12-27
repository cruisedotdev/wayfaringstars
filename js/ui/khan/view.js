// Being inside one of the horror's 3D places: the canvas, the keys and the mouse, the lines over the picture,
// and not walking through walls. blizzard.js, lake.js and left.js (the snow) and rooms.js (everything indoors) are built on it.
//
//   open3d(label) → V        V.G (gl.js), V.box, V.loop(fn), V.onEnd(fn), V.close()
//   controls(V, cam, o) → C  C.f, C.s, C.turn, C.run every frame, C.walk and C.look to switch them off
//   sayer() → S              S.say(line), S.clear(), S.quiet
//   feet(cam, P, o) → step   walking on a floor: step(C, dt, now). step.n: how many steps she's taken
//   V.body                   how she moves, and what's drawn is seen from her eyes (body.js)
//   near(cam, people)        how far the nearest of them is; hush(d) makes it as quiet as that
import { h, clear, btn, modalOpen } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { still } from './shimmer.js';
import { create3d, supported3d as can, warm3d } from './gl.js';
import { textures, prepare } from './places.js';
import { stuff } from './cloth.js';
import { refusing } from './head.js';
import { unsteady } from './nerves.js';
import { body, strideAt } from './body.js';
import { load } from './glass.js';

export const gentle = () => document.body.classList.contains('gentle');
export const TAU = Math.PI * 2;
export const wrap = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// Which way something is from where she's standing and looking: 0 straight ahead, + to the right.
export const bearing = (cam, x, z) => wrap(Math.atan2(x - cam.x, -(z - cam.z)) - cam.yaw);
export const dist = (a, x, z) => Math.hypot(a.x - x, a.z - z);
export const panOf = (b) => clamp(Math.sin(b) * 0.85, -1, 1);

export const supported3d = () => can(textures);
// Called when a horror night starts, so that the first place comes up at once.
// What cloth's made of comes after that, one at a time.
const sew = (l) => { if (!l.length) return; stuff(l[0]); setTimeout(() => sew(l.slice(1)), 40); };
export const ready3d = () => { if (supported3d()) { prepare(); warm3d(); setTimeout(() => sew(['cotton', 'blanket', 'ticking', 'wool', 'terry']), 200); } };

// ───────────────────────── a view ─────────────────────────
// A canvas filling its box, drawn every frame until it's taken off the page or closed.
export function open3d(label) {
  const cv = h('canvas.k3-cv', { role: 'img', 'aria-label': label });
  const box = h('div.k3-view', cv);
  const G = create3d(cv, textures);
  if (!G) return null;
  let raf = 0; let alive = true; const ends = []; steps.left = Math.random() < 0.3 ? 1 : 0;
  // What's drawn is what she sees, and her eyes are never quite where cam is.
  const raw = G.frame; G.frame = (sc, now) => { load.now?.done(); const { cam } = sc; if (!V.body || cam !== V.body.cam) { raw(sc, now); return; } sc.cam = V.body.pose(); try { raw(sc, now); } finally { sc.cam = cam; } };
  const V = {
    G, cv, box, lost: null, body: null, first: [], // first: what's done before each frame, wherever she is
    onEnd: (f) => ends.push(f),
    get alive() { return alive; },
    close() { if (!alive) return; alive = false; cancelAnimationFrame(raf); for (const f of ends) { try { f(); } catch { /* the rest still have to go */ } } loud(); G.dispose(); },
    // fn(seconds since the last one, now). Nothing moves while the tab's hidden or a window's open over it.
    loop(fn) {
      let last = performance.now(); let was = last;
      const step = (now) => {
        if (!alive) return;
        if (!cv.isConnected) { V.close(); return; }
        if (G.lost) { const f = V.lost; V.close(); f?.(); return; }
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
        const busy = document.hidden || modalOpen(); if (busy) V.away = (V.away || 0) + (now - was); was = now; if (!busy) { for (const f of V.first) f(dt, now); V.body?.tick(dt); const t = performance.now(); fn(dt, now); G.js = performance.now() - t; V.away = 0; }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    },
  };
  return V;
}

export const KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', KeyQ: 'tl', KeyE: 'tr', ShiftLeft: 'run', ShiftRight: 'run' };
const BODY = new WeakMap(); // cam → body
// Keys, mouse and touch, for a view with a camera in it.
export function controls(V, cam, { press = {}, pad = true } = {}) {
  const held = new Set(); let drag = null;
  const C = {
    walk: true, look: true, used: 0, slow: 1, // slow: how much of her speed she's got
    f: 0, s: 0, turn: 0, run: false,
    read() { const on = (k) => (held.has(k) ? 1 : 0); C.f = C.walk ? on('f') - on('b') : 0; C.s = C.walk ? on('r') - on('l') : 0; C.turn = C.look ? on('tr') - on('tl') : 0; C.run = !!on('run'); if (C.f || C.s || C.turn) C.used += 1; return C; },
    release() { held.clear(); drag = null; if (document.pointerLockElement === V.cv) document.exitPointerLock?.(); },
  };
  const turn = (dx, dy, k) => { if (!C.look || modalOpen()) return; if (Math.abs(dx) > 400 || Math.abs(dy) > 400) return; cam.yaw = wrap(cam.yaw + dx * k); cam.pitch = clamp(cam.pitch - dy * k * 0.9, -1.25, 1.25); C.used += 1; };
  const on = (t, n, f, o) => { t.addEventListener(n, f, o); V.onEnd(() => t.removeEventListener(n, f, o)); };
  on(document, 'keydown', (e) => {
    if (modalOpen() || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select')) return;
    const f = press[e.code]; if (f) { if (!e.repeat) f(); e.preventDefault(); return; }
    const k = KEYS[e.code]; if (!k) return;
    held.add(k); if (k !== 'run') e.preventDefault();
  });
  on(document, 'keyup', (e) => { const k = KEYS[e.code]; if (k) held.delete(k); });
  on(window, 'blur', () => held.clear()); on(document, 'visibilitychange', () => held.clear());
  // The mouse looks around once she's clicked, or while it's held down. Esc gives it back.
  on(V.cv, 'pointerdown', (e) => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, far: 0, id: e.pointerId, touch: e.pointerType !== 'mouse' }; try { V.cv.setPointerCapture(e.pointerId); } catch { /* already gone */ } });
  on(V.cv, 'pointermove', (e) => { if (!drag || e.pointerId !== drag.id || document.pointerLockElement === V.cv) return; const dx = e.clientX - drag.x; const dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.far += Math.abs(dx) + Math.abs(dy); turn(dx, dy, drag.touch ? 0.0052 : 0.0036); });
  on(V.cv, 'pointerup', () => { const d = drag; drag = null; if (d && !d.touch && d.far < 6 && C.look && document.pointerLockElement !== V.cv) { try { V.cv.requestPointerLock?.()?.catch?.(() => {}); } catch { /* not allowed: dragging still works */ } } });
  on(V.cv, 'pointercancel', () => { drag = null; });
  on(document, 'mousemove', (e) => { if (document.pointerLockElement === V.cv) turn(e.movementX, e.movementY, 0.0022); });
  on(V.cv, 'contextmenu', (e) => e.preventDefault());
  V.onEnd(() => C.release()); refusing(V, cam, C); unsteady(V, cam, C); V.body = body(cam, C); BODY.set(cam, V.body);
  // Buttons to hold, where there's no keyboard.
  C.pad = pad ? h('div.k3-pad', [['tl', '↶', 'Turn left'], ['f', '▲', 'Forward'], ['tr', '↷', 'Turn right'], ['l', '◀', 'Left'], ['b', '▼', 'Back'], ['r', '▶', 'Right']].map(([k, t, name]) => {
    const b = h(`button.btn.k3-k.${k}`, { type: 'button', 'aria-label': name }, t); const up = () => held.delete(k);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); held.add(k); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, up);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    return b;
  })) : null;
  return C;
}

// Lines over the picture. They go away by themselves; whatever's said is also in a live region.
export function sayer() {
  const el = h('div.k3-say', { 'aria-live': 'polite' }); let last = 0;
  return {
    el, get quiet() { return performance.now() - last; },
    say(t, { ms = 5200, cls = '' } = {}) {
      last = performance.now(); el.replaceChildren(); // one line at a time
      const p = h(`p${cls ? '.' + cls : ''}`, t); el.append(p);
      setTimeout(() => p.classList.add('gone'), ms); setTimeout(() => p.remove(), ms + 900);
    },
    clear() { clear(el); },
  };
}
export function fullscreen(V) {
  if (!document.fullscreenEnabled) return null;
  const b = btn('FULLSCREEN', () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); b.blur(); }, { cls: 'pixel' });
  const set = () => { b.textContent = document.fullscreenElement ? 'LEAVE FULLSCREEN' : 'FULLSCREEN'; }; set();
  document.addEventListener('fullscreenchange', set); V.onEnd(() => document.removeEventListener('fullscreenchange', set));
  return b;
}
export const coarse = () => !!window.matchMedia?.('(pointer: coarse)').matches;
export const keysLine = (list) => h('div.k3-keys', { 'aria-hidden': 'true' }, list.map(([k, t]) => h('span', k ? h('b', k) : null, t)));

// Out of the walls, by the shortest way.
export function unstick(p, walls, r, b) {
  for (let n = 0; n < 4; n++) {
    let hit = false;
    for (const w of walls) {
      const dx = p.x - w.x; const dz = p.z - w.z; const far = w.hw + w.hd + r; if (dx > far || dx < -far || dz > far || dz < -far) continue;
      const c = Math.cos(w.ry); const s = Math.sin(w.ry); const a = dx * c - dz * s; const d = dx * s + dz * c;
      const ea = w.hw + r - Math.abs(a); const ed = w.hd + r - Math.abs(d); if (ea <= 0 || ed <= 0) continue;
      hit = true;
      if (ea < ed) { const m = ea * (a < 0 ? -1 : 1); p.x += m * c; p.z -= m * s; } else { const m = ed * (d < 0 ? -1 : 1); p.x += m * s; p.z += m * c; }
    }
    if (!hit) break;
  }
  if (!b) return false;
  const [x, z] = [p.x, p.z]; p.x = clamp(p.x, b[0], b[1]); p.z = clamp(p.z, b[2], b[3]);
  return x !== p.x || z !== p.z;
}
export const free = (x, z, walls, r) => { const p = { x, z }; unstick(p, walls, r, null); return Math.hypot(p.x - x, p.z - z) < 0.01; };


// ───────────────────────── one step too many ─────────────────────────
// She stops, and there's one more footstep. It's a chance and not a promise, and it's once or twice in a place at the most.
export const steps = { left: 0, chance: 0.3 };
function after(name, v) { if (!name || steps.left < 1 || Math.random() > steps.chance) return; steps.left -= 1; snd.play(name, { v: v * (name === 'snow' ? 1.1 : 0.8), pan: (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.3), far: 1700, rate: 0.9 + Math.random() * 0.06, at: 0.6 + Math.random() * 0.3 }); }

// ───────────────────────── on a floor ─────────────────────────
// o: { speed, sound: name | (x, z, foot) => name, v, eye: meters | (x, z) => meters } → step(C, dt) → how far she went
// P.ground(x, z) is how high the floor is there.
//
// She doesn't start or stop at once, and she goes a little faster with each push off. Her steps get longer when she's faster,
// and each one's a different length. When she stops halfway through one, the other foot comes down next to it.
export function feet(cam, P, { speed = 1.5, sound = 'floor', v = 0.32, eye = 1.5 } = {}) {
  let vf = 0; let vs = 0; let spin = 0; let phase = 0.4; let foot = 0; let len = 1; const calm = still(); let far = 0; let last = null; let floor = null; let rest = 0; let trip = 0; let bump = 0; let was = 0;
  const vol = () => (typeof v === 'function' ? v() : v);
  const down = (B, run, k = 1) => {
    foot ^= 1; len = 0.93 + Math.random() * 0.14; step.n += 1; const name = typeof sound === 'function' ? sound(cam.x, cam.z, foot) : sound; last = name; const soft = name === 'snow' ? 1 : 0; const loud = vol();
    if (loud > 0.004) snd.play(name, { v: (soft ? loud * 1.4 : loud) * k * (0.9 + Math.random() * 0.2) * (1 + 0.2 * run), pan: foot ? 0.1 : -0.1, rate: 0.95 + Math.random() * 0.1 }); B?.fall({ foot, run: run * k, soft });
  };
  const step = (C, dt) => {
    const B = BODY.get(cam); const c = C.read(); spin += (c.turn * 1.7 - spin) * (1 - Math.exp(-dt * (c.turn ? 9 : 14))); if (Math.abs(spin) < 1e-3 && !c.turn) spin = 0; cam.yaw = wrap(cam.yaw + spin * dt);
    const q = Math.hypot(c.f, c.s) || 1; const go = c.f || c.s; const k = 1 - Math.exp(-dt * (go ? 6.6 : 9)); const push = calm ? 1 : 1 + 0.055 * Math.cos((phase - 0.12) * TAU); const sp = speed * (c.run ? 1.45 : 1) * (c.slow ?? 1) * push; vf += (c.f / q * sp * (c.f < 0 ? 0.86 : 1) - vf) * k; vs += (c.s / q * sp * 0.87 - vs) * k;
    const p = { x: cam.x + (Math.sin(cam.yaw) * vf + Math.cos(cam.yaw) * vs) * dt, z: cam.z + (-Math.cos(cam.yaw) * vf + Math.sin(cam.yaw) * vs) * dt };
    unstick(p, P.walls, 0.24, P.bounds); const went = Math.min(Math.hypot(p.x - cam.x, p.z - cam.z), Math.hypot(vf, vs) * dt); /* a wall that pushes her out of a chair isn’t a step */ cam.x = p.x; cam.z = p.z; const now = went / Math.max(dt, 1e-3); const run = clamp((now - 1.9) / 0.7, 0, 1) * (c.run ? 1 : 0);
    phase += went / (strideAt(now) * len); if (phase >= 1) { phase = Math.min(phase - 1, 0.5); down(B, run); }
    // She's walked into something.
    bump -= dt; if (B && was > 1.1 && now < 0.35 && go && bump <= 0) { bump = 0.9; B.kick({ f: -0.16 * was, pitch: -0.12 * was, y: -0.02 * was, roll: (Math.random() - 0.5) * 0.1 }); } was += (now - was) * (1 - Math.exp(-dt * 20));
    // She's stopped, and she puts her feet together.
    rest = now < 0.3 ? rest + dt : 0; trip += went; if (rest > 0.1 && trip) { if (phase > 0.42 && trip > 0.6) down(B, 0, 0.45); phase = 0.4; trip = 0; }
    far += went; if (went < dt * 0.2 && far) { if (far > 5 && vol() > 0.1) after(last, vol()); far = 0; }
    const g = P.ground?.(cam.x, cam.z) || 0; const up = floor == null || went < 1e-4 ? 0 : clamp((g - floor) / went, -1, 1); floor = g; cam.y = g + (typeof eye === 'function' ? eye(cam.x, cam.z) : eye);
    B?.gait({ phase, foot, speed: now, side: vs, run, soft: last === 'snow' ? 1 : 0, slope: Math.abs(up) > 0.99 ? 0 : up });
    return went;
  };
  step.n = 0; step.stop = () => { vf = vs = spin = 0; };
  return step;
}

// ───────────────────────── the ones who aren't drawn ─────────────────────────
// They don't make a sound. Everything else stops making one.
export const near = (cam, people) => people.reduce((d, p) => (p.on === false ? d : Math.min(d, dist(cam, p.face[0], p.face[2]))), 1e9);
export function hush(d, from = 8, to = 2.8) { const k = clamp((d - to) / (from - to), 0, 1); snd.hush(k * k, 0.7); drone.duck(k * k, 0.7); }
export const loud = (secs = 0.6) => { snd.hush(1, secs); drone.duck(1, secs); };
