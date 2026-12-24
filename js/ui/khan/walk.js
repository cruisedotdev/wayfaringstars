// The horror's 3D, from the inside: walking around in it (Agnes Khan; docs/khan/HORROR2.md §3). gl.js draws,
// places.js has the places.
//
//   supported3d()            can this browser do it (asked once)
//   ready3d()                gets the materials ready while nothing's happening
//   walkWidget(io, spec)     the village, nights 11 to 13 → { looks, caught }
//   windowWidget(io, spec)   the ninth picture, and what comes out of it → null
//   roomWidget(io, spec)     Room 214 and the three voices → { open: id } | { lights: true } | { shut: true }
//   reel(canvas, spec)       the moving picture in a training tape → { start, stop, set } or null
//
// Without WebGL each widget hands over to spec.fallback(io, spec), and reel gives null. People are flat black
// blocks: nothing here has a face. Gentler horror is the same places with nobody who can reach you.
import { h, clear, btn, modalOpen, sleep } from '../dom.js';
import { sfx } from '../sfx.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { still, shimmer } from './shimmer.js';
import { stage } from './nights.js';
import { photo, W as PW, H as PH } from './picture.js';
import { create3d, supported3d as can, mat4 } from './gl.js';
import { textures, village, dorm, corridor, gate, canteen, oneDoor, man as makeMan, girl, prepare, THINGS, SPOT } from './places.js';

const gentle = () => document.body.classList.contains('gentle');
const TAU = Math.PI * 2;
const wrap = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// Which way something is from where she's standing and looking: 0 straight ahead, + to the right.
const bearing = (cam, x, z) => wrap(Math.atan2(x - cam.x, -(z - cam.z)) - cam.yaw);
const dist = (a, x, z) => Math.hypot(a.x - x, a.z - z);
const panOf = (b) => clamp(Math.sin(b) * 0.85, -1, 1);

export const supported3d = () => can(textures);
// Called when a horror night starts, so that the first place comes up at once.
export const ready3d = () => { if (supported3d()) prepare(); };

// ───────────────────────── a view ─────────────────────────
// A canvas filling its box, drawn every frame until it's taken off the page or closed.
function open3d(label) {
  const cv = h('canvas.k3-cv', { role: 'img', 'aria-label': label });
  const box = h('div.k3-view', cv);
  const G = create3d(cv, textures);
  if (!G) return null;
  let raf = 0; let alive = true; const ends = [];
  const V = {
    G, cv, box, lost: null,
    onEnd: (f) => ends.push(f),
    get alive() { return alive; },
    close() { if (!alive) return; alive = false; cancelAnimationFrame(raf); for (const f of ends) { try { f(); } catch { /* the rest still have to go */ } } G.dispose(); },
    // fn(seconds since the last one, now). Nothing moves while the tab's hidden or a window's open over it.
    loop(fn) {
      let last = performance.now();
      const step = (now) => {
        if (!alive) return;
        if (!cv.isConnected) { V.close(); return; }
        if (G.lost) { const f = V.lost; V.close(); f?.(); return; }
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
        if (!document.hidden && !modalOpen()) fn(dt, now);
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    },
  };
  return V;
}

const KEYS = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', KeyQ: 'tl', KeyE: 'tr', ShiftLeft: 'run', ShiftRight: 'run' };
// Keys, mouse and touch, for a view with a camera in it.
function controls(V, cam, { press = {}, pad = true } = {}) {
  const held = new Set(); let drag = null;
  const C = {
    walk: true, look: true, used: 0,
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
  V.onEnd(() => C.release());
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
function sayer() {
  const el = h('div.k3-say', { 'aria-live': 'polite' }); let last = 0;
  return {
    el, get quiet() { return performance.now() - last; },
    say(t, { ms = 5200, cls = '' } = {}) {
      last = performance.now(); for (const p of [...el.children]) if (p.textContent === t) p.remove(); while (el.children.length > 1) el.firstChild.remove();
      const p = h(`p${cls ? '.' + cls : ''}`, t); el.append(p);
      setTimeout(() => p.classList.add('gone'), ms); setTimeout(() => p.remove(), ms + 900);
    },
    clear() { clear(el); },
  };
}
function fullscreen(V) {
  if (!document.fullscreenEnabled) return null;
  const b = btn('FULLSCREEN', () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); b.blur(); }, { cls: 'pixel' });
  const set = () => { b.textContent = document.fullscreenElement ? 'LEAVE FULLSCREEN' : 'FULLSCREEN'; }; set();
  document.addEventListener('fullscreenchange', set); V.onEnd(() => document.removeEventListener('fullscreenchange', set));
  return b;
}
const coarse = () => !!window.matchMedia?.('(pointer: coarse)').matches;
const keysLine = (list) => h('div.k3-keys', { 'aria-hidden': 'true' }, list.map(([k, t]) => h('span', k ? h('b', k) : null, t)));

// Out of the walls, by the shortest way.
function unstick(p, walls, r, b) {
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
const free = (x, z, walls, r) => { const p = { x, z }; unstick(p, walls, r, null); return Math.hypot(p.x - x, p.z - z) < 0.01; };

// ───────────────────────── the village ─────────────────────────
const HINT = {
  pump: ['Something’s creaking', 'It’s a handle, going up and down.'], house: ['There’s a light', 'It’s a small one, low down.'], church: ['You’re being pulled by the sleeve', 'It’s very close.'],
};
const CHALK = { pump: 'IN 3 DAYS', house: 'IN 2 DAYS', church: 'TOMORROW' };
const NEAR = { pump: 6, house: 8.5, church: 8.5 };
let lastShot = null; // the church window, for the ninth night

export function walkWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve({ looks: 0, caught: false }));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w');
    const V = open3d('The village at night, in the snow.');
    if (!V) { resolve(instead()); return; }
    const { G } = V; const { id } = spec; const P = village(G, { id, chalk: CHALK[id] });
    const who = spec.follow === true ? (id === 'church' ? 'man' : 'child') : spec.follow || null;
    const again = spec.again || 0;
    const cam = { x: SPOT.start[0], y: 1.5, z: SPOT.start[1], yaw: 0.13, pitch: -0.04, roll: 0, fov: 1.12 };
    const S = sayer(); const calm = still();
    let looks = 0; let busy = false; let over = false; let held = 0; let lampK = 1; let flash = 0;
    const C = controls(V, cam, { press: { KeyF: () => snap() } });
    const look = btn('TAKE A PICTURE', () => { look.blur(); snap(); }, { cls: 'pixel' });
    const hold = h('div.k3-photo');
    const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'walk'], ['mouse', 'look'], ['shift', 'faster'], ['F', 'take a picture'], ...(who === 'man' && !gentle() ? [['', 'He’s slower while you look at him']] : [])]);
    root.append(V.box, S.el, hold, keys, h('div.k3-btns', look, fullscreen(V)), C.pad);
    setTimeout(() => keys.classList.add('gone'), who === 'man' ? 14000 : 10000);

    const engine = id === 'pump' ? null : snd.loop('engine', { v: 0.1, pan: 0 });
    V.onEnd(() => engine?.stop(0.5));
    snd.ready('snow', 'shutter', 'pump');
    V.lost = () => { if (!over) { over = true; resolve(instead()); } };
    const finish = (res) => { if (over) return; over = true; V.close(); clear(io.stage); resolve(res); };

    // Her feet. She's got one boot on the first night, and none after that.
    const boots = G.prints(420, 'boot'); const bare = G.prints(700, 'bare'); const feet = [id === 'pump' ? boots : bare, bare];
    const small = who === 'child' ? G.prints(500, 'bare') : null;
    const M = who === 'man' ? makeMan(G) : null;
    const him = M ? { x: -5, z: again ? 40 : 30, side: 1, turnT: 0, step: 0, rest: 0, light: { x: 0, y: 1.1, z: 0, i: 0, k: 0.3 } } : null;
    if (M) { M.body.on = true; M.lamp.on = true; }
    const scene = { items: [...P.items, boots, bare, ...(small ? [small] : []), ...(M ? [M.body, M.lamp] : [])], lights: him ? [him.light, ...P.lights] : P.lights, env: P.env, cam, hand: { x: 0, y: 1, z: 0, i: 1.4 } };
    G.warm(scene);

    // ── what she can tell ──
    const marks = (spec.marks || []).map(([, , t]) => { const k = THINGS.find(([re]) => re.test(t)); return k ? { t, x: k[1], z: k[2], r: k[3], look: k[4], seen: false } : null; }).filter(Boolean);
    const facing = () => Math.abs(bearing(cam, P.aim[0], P.aim[1]));
    // The window side of it: the back of the church, the front of the house.
    const outside = () => { if (id === 'pump') return true; const [a, b] = P.aim; const [c, d] = P.stand; return (cam.x - a) * (c - a) + (cam.z - b) * (d - b) > 0; };
    const right = () => dist(cam, ...P.aim) < NEAR[id] && dist(cam, ...P.aim) > 0.7 && facing() < 0.52 && outside();
    const where = () => {
      const behind = !outside() && dist(cam, ...P.aim) < 16; const [x, z] = behind || (id === 'church' && dist(cam, ...P.aim) > 12) ? P.stand : P.aim;
      const b = bearing(cam, x, z); const a = Math.abs(b); const d = dist(cam, ...P.aim);
      if (right()) return `It’s right in front of you. ${spec.name}.`;
      const way = a < 0.6 ? 'straight ahead' : a > 2.4 ? 'behind you' : b < 0 ? 'to your left' : 'to your right';
      const [far, near] = HINT[id];
      return d < 14 && !behind ? `${far}, ${id === 'church' ? '' : 'very close, '}${way}. ${near}` : `${far}, ${way}.`;
    };

    // ── the camera ──
    const seesHim = () => him && dist(cam, him.x, him.z) < 26 && Math.abs(bearing(cam, him.x, him.z)) < 0.75;
    const wrong = () => {
      if (seesHim()) return 'It’s snow. He isn’t in it.';
      // What they sent her for, but not a picture of it that's any use.
      if (facing() < 0.6 && dist(cam, ...P.aim) < 16) return !outside() ? (id === 'church' ? 'It’s the wrong side. They’re pulling you around to the back.' : 'It’s the wrong side. You can’t see the window from here.') : dist(cam, ...P.aim) < 1 ? 'You’re too close to it.' : 'It’s too far away. You can’t make it out.';
      for (const t of [0.8, 2, 3.5, 5]) {
        const f = { x: cam.x + Math.sin(cam.yaw) * t, z: cam.z - Math.cos(cam.yaw) * t };
        if (dist(f, ...SPOT.door) < 1.3) return 'It’s only the church door.';
        if (dist(f, ...SPOT.house) < 3.6) return 'It’s only the house.';
        if (dist(f, ...SPOT.pump) < 1.5) return 'It’s only the pump.';
        if (P.walls.some((w) => dist(f, w.x, w.z) < 1.1)) return 'It’s somebody’s wall.';
      }
      return 'It’s snow.';
    };
    async function snap() {
      if (busy || over || !V.alive) return;
      busy = true; looks += 1; look.disabled = true; C.walk = false;
      const hit = right(); const line = hit ? '' : wrong();
      snd.play('shutter', { v: 0.8 }); if (!calm && !gentle()) flash = 1;
      const was = M ? [M.body.on, M.lamp.on] : null; if (M) M.body.on = M.lamp.on = false;
      const lit = him?.light.i; if (him) him.light.i = 0;
      const take = () => G.shot({ ...scene, cam: { ...cam, roll: 0, fov: 1.02 } }, PW, PH, { flash: hit ? { pump: 0.8, house: 0.75, church: 1 }[id] : 0.9 });
      const lum = hit ? P.then(take) : take();
      if (M) { [M.body.on, M.lamp.on] = was; him.light.i = lit; }
      const pic = photo(lum, hit ? { pump: 'A picture of a water pump in the snow, with footprints and buckets all around it.', house: 'A picture of a house with a lamp on in the window.', church: 'A picture of a church window, from outside.' }[id] : 'A picture of snow.');
      clear(hold); hold.append(pic.el); root.classList.add('holding'); held = 1;
      S.clear(); S.say('You wait for it to come up.', { ms: 4200 });
      if (hit && id === 'church') lastShot = lum;
      if (hit && him) him.gone = true;
      await pic.develop(0, hit && spec.close ? 0.62 : 1, hit ? (spec.close ? 6000 : 5200) : 2200);
      if (over || !V.alive) return;
      if (hit && spec.close) { finish({ looks, caught: false }); return; }
      if (hit) { C.look = false; C.release(); await io.waitAdvance('CONTINUE', true); finish({ looks, caught: false }); return; }
      S.say(line); held = 0; busy = false; look.disabled = false; C.walk = true;
      setTimeout(() => { if (!busy) root.classList.remove('holding'); }, 1500);
    }

    // ── somebody small ──
    const trail = []; let kid = 0; let kidAt = 0; let stops = 0;
    const kidStep = () => {
      const b = trail[trail.length - 4]; if (!b) return;
      kid += 1; const side = kid % 2 ? 1 : -1; const off = 0.42; // next to hers
      const x = b.x + Math.cos(b.yaw) * (off + side * 0.07); const z = b.z + Math.sin(b.yaw) * (off + side * 0.07);
      const near = bearing(cam, x, z);
      snd.play('snow', { v: 0.3, pan: panOf(near), rate: 1.45 });
      // They don't come while she's looking at where they'd be.
      if (Math.abs(near) > 0.9 || dist(cam, x, z) > 9) small.add(x, P.ground(x, z) + 0.03, z, b.yaw, 0.11, 0.23, side < 0, 0.9);
    };

    // ── the man with the lamp ──
    const said = {}; let beat = 0; let idle = 0; let walked = 0; let moving = false;
    const never = () => gentle() || again >= 2; // asked every time: the setting can change halfway
    const him2 = (dt, now) => {
      const d = dist(cam, him.x, him.z); const b = bearing(cam, him.x, him.z); const seen = Math.abs(b) < 0.72 && d < 30;
      let v = 0;
      if (him.gone) v = 0;
      else if (moving) { him.rest = 1.15; v = seen ? 0.85 : 1.85; } else if (him.rest > 0) { him.rest -= dt; v = 1.5; if (him.rest <= 0 && d < 20 && walked > 10 && !said.two) { said.two = 1; S.say('You stop. Behind you, he takes two more steps, and then he stops.'); } } else if (idle > 5) v = seen ? 0.6 : 1.1;
      if (d > 17) v *= 1.3; v *= again >= 1 ? 0.7 : 1; if (never() && d < 6.5) v = 0;
      if (v > 0) {
        // Straight at her, around whatever's in the way.
        const to = Math.atan2(cam.x - him.x, -(cam.z - him.z)); let go = to; him.turnT -= dt;
        if (him.z < 10) { if (him.turnT <= 0) him.side = free(him.x + Math.sin(to + 0.7) * 1.1, him.z - Math.cos(to + 0.7) * 1.1, P.walls, 0.3) ? 1 : -1; for (const a of [0, 0.5, 1, 1.5, 2.1, -0.6, -1.2]) { const y = to + a * him.side; if (free(him.x + Math.sin(y) * 0.8, him.z - Math.cos(y) * 0.8, P.walls, 0.3)) { go = y; if (a) him.turnT = 1.6; break; } } }
        him.x += Math.sin(go) * v * dt; him.z -= Math.cos(go) * v * dt; if (him.z < 10) unstick(him, P.walls, 0.3, null);
        him.step += v * dt; if (him.step > 0.75) { him.step = 0; snd.play('snow', { v: clamp(1.5 / (1 + d * 0.16), 0.05, 0.9), pan: panOf(b), rate: 0.8, far: d > 14 }); }
      }
      const y = P.ground(him.x, him.z); const face = Math.atan2(cam.x - him.x, -(cam.z - him.z)); const sway = Math.sin(him.step * 8.4) * 0.05;
      M.body.m = M.lamp.m = mat4.at(him.x, y - 0.02 + Math.abs(sway) * 0.5, him.z, -face, 0, sway);
      const [lx, , lz] = M.hand; const c = Math.cos(-face); const s = Math.sin(-face);
      Object.assign(him.light, { x: him.x + lx * c + lz * s, y: y + 1.12, z: him.z - lx * s + lz * c, i: 2.5 * (0.93 + 0.07 * Math.sin(now * 0.011)) });
      if (him.gone) return;
      if (!said.a && d < 27 && walked > 4) { said.a = 1; S.say('There’s somebody out here with a lamp. He’s looking for who’s left.', { ms: 7000 }); } else if (!said.b && d < 12) { said.b = now; S.say('He’s closer. You can hear his boots.'); } else if (!said.c && d < 6) { said.c = now; S.say(Math.abs(b) > 1.2 ? 'He’s right behind you.' : 'He’s right there.', { cls: 'hi' }); }
      if (d > 17) said.b = 0; if (d > 10) said.c = 0;
      beat -= dt; if (d < 11 && beat <= 0) { beat = 0.55 + d * 0.07; drone.thump(clamp(0.65 - d * 0.045, 0.15, 0.6)); }
      G.fx.tear = !calm && !gentle() && d < 3.6 ? 0.1 * (1 - d / 3.6) : 0;
      if (d < 1.35 && !never()) caught();
    };
    // His lamp, in her face.
    const caught = async () => {
      if (over || him.gone) return;
      him.gone = true; busy = true; look.disabled = true; C.walk = C.look = false; C.release(); root.classList.remove('holding'); S.clear();
      const from = { yaw: cam.yaw, pitch: cam.pitch, i: him.light.i }; const t0 = performance.now(); snd.play('snow', { v: 1, rate: 0.75 });
      grab = (now) => { const k = ease((now - t0) / 420); cam.yaw = from.yaw + wrap(Math.atan2(him.x - cam.x, -(him.z - cam.z)) - from.yaw) * k; cam.pitch = from.pitch * (1 - k); him.light.i = from.i + 9 * ease((now - t0 - 250) / 500); him.light.y = cam.y - 0.25 * (1 - k); };
      await sleep(1050);
      if (over || !V.alive) return;
      drone.cut(); root.classList.add('k3-black'); await sleep(350);
      finish({ looks, caught: true });
    };
    let grab = null;

    // ── every frame ──
    let bob = 0; let stride = 0; let foot = 0; let vf = 0; let vs = 0; let creak = 0.4; let swing = 0; let tug = 5; let hint = 0; let wall = -9e9;
    V.loop((dt, now) => {
      const c = C.read(); cam.yaw = wrap(cam.yaw + c.turn * dt * 1.9);
      const sp = c.run ? 3.1 : 1.95; const n = Math.hypot(c.f, c.s) || 1; const k = 1 - Math.exp(-dt * 9);
      vf += (c.f / n * sp * (c.f < 0 ? 0.7 : 1) - vf) * k; vs += (c.s / n * sp * 0.85 - vs) * k;
      const p = { x: cam.x + (Math.sin(cam.yaw) * vf + Math.cos(cam.yaw) * vs) * dt, z: cam.z + (-Math.cos(cam.yaw) * vf + Math.sin(cam.yaw) * vs) * dt };
      if (unstick(p, P.walls, 0.29, P.bounds) && (c.f || c.s) && now - wall > 7000) { wall = now; S.say('A fence. You can’t get over it.'); }
      const went = Math.hypot(p.x - cam.x, p.z - cam.z); cam.x = p.x; cam.z = p.z; walked += went;
      const was = moving; moving = went / Math.max(dt, 1e-4) > 0.45; idle = moving ? 0 : idle + dt;
      // Steps, and what they leave behind.
      stride += went; bob += went * 5.4;
      if (stride > (c.run ? 0.86 : 0.58)) {
        stride = 0; foot ^= 1; const s = foot ? 1 : -1; const yaw = Math.atan2(Math.sin(cam.yaw) * vf + Math.cos(cam.yaw) * vs, Math.cos(cam.yaw) * vf - Math.sin(cam.yaw) * vs);
        const x = cam.x + Math.cos(yaw) * 0.12 * s; const z = cam.z + Math.sin(yaw) * 0.12 * s; const boot = feet[foot] === boots;
        feet[foot].add(x, P.ground(x, z) + 0.03, z, yaw, boot ? 0.16 : 0.15, boot ? 0.37 : 0.33, s < 0);
        snd.play('snow', { v: 0.5, pan: s * 0.12, rate: (boot ? 0.94 : 1.08) + Math.random() * 0.08 }); trail.push({ x: cam.x, z: cam.z, yaw }); if (trail.length > 40) trail.shift();
        if (who === 'child' && trail.length > 5) kidAt = 0.3;
      }
      if (kidAt > 0) { kidAt -= dt; if (kidAt <= 0) kidStep(); }
      if (was && !moving && who === 'child' && trail.length > 5) { setTimeout(kidStep, 380); setTimeout(kidStep, 860); if (walked > 12 && !stops) { stops = 1; setTimeout(() => { if (V.alive && !busy) S.say('You stop. Behind you, something takes two more steps, and then it stops.', { ms: 6500 }); }, 1100); } }
      cam.y = P.ground(cam.x, cam.z) + 1.5 + (calm ? 0 : Math.sin(bob) * 0.028); cam.roll = calm ? 0 : Math.sin(bob * 0.5) * 0.005;
      // Eejee's on her left, and they're the only light there is.
      lampK += ((held ? 0.3 : 1) - lampK) * (1 - Math.exp(-dt * 2.2)); flash = Math.max(0, flash - dt * 3.4);
      Object.assign(scene.hand, { x: cam.x - Math.cos(cam.yaw) * 0.52 + Math.sin(cam.yaw) * 0.15, y: cam.y - 0.42, z: cam.z - Math.sin(cam.yaw) * 0.52 - Math.cos(cam.yaw) * 0.15, i: (1.42 + 0.08 * Math.sin(now * 0.0017) + 0.05 * Math.sin(now * 0.0071)) * lampK + flash * 2 });
      // The handle goes up and down until she's nearly there.
      const dp = dist(cam, P.pumpAt[0], P.pumpAt[2]); const bp = bearing(cam, P.pumpAt[0], P.pumpAt[2]);
      if (id === 'pump') { creak -= dt; if (creak <= 0 && dp > 4.5) { creak = 3.2; swing = 1; snd.play('pump', { v: clamp(2.4 / (1 + dp * 0.13), 0.12, 0.9), pan: panOf(bp), far: dp > 22 }); } }
      swing = Math.max(0, swing - dt / 1.7); P.handle.m = mat4.at(P.pumpAt[0] - 0.05, P.pumpAt[1], P.pumpAt[2], 0, 0, Math.sin(ease(1 - swing) * TAU) * 0.34 * (swing > 0 ? 1 : 0));
      if (engine) { const e = dist(cam, -2, 28); engine.set({ v: clamp((id === 'church' ? 11 : 6) / (12 + e), 0.05, 0.5), pan: panOf(bearing(cam, -2, 28)) }); }
      // Somebody's got hold of her sleeve.
      if (id === 'church' && !calm && !busy) { tug -= dt; if (tug <= 0) tug = 6.5; if (tug < 0.7 && !right()) { const [x, z] = P.stand; cam.yaw = wrap(cam.yaw + clamp(bearing(cam, x, z), -1, 1) * Math.sin((0.7 - tug) / 0.7 * Math.PI) * dt * 0.28); } }
      if (him && !grab) him2(dt, now);
      grab?.(now);
      if (!busy && !over) {
        for (const m of marks) if (!m.seen && dist(cam, m.x, m.z) < m.r && (!m.look || Math.abs(bearing(cam, m.x, m.z)) < 0.7) && S.quiet > 900) { m.seen = true; hint = now; S.say(m.t); }
        const close = right(); look.classList.toggle('on', close);
        if (now - hint > (close ? 6000 : 13000) && S.quiet > 6200 || (close && !said.there)) { hint = now; if (close) said.there = 1; S.say(where()); }
      }
      G.frame(scene, now);
    });
    S.say(where(), { ms: 7000 });
    // For the tests, which walk around in it.
    if (window.WFS?.test) window.WFS.walk = { cam, him, P, C, snap, right, where, V, scene };
  });
}

// ───────────────────────── the ninth picture ─────────────────────────
export async function windowWidget(io, spec) {
  if (!supported3d()) return spec.fallback ? spec.fallback(io, spec) : null;
  const root = stage(io, 'photo');
  const soft = gentle();
  let V = null; let P = null;
  try {
    // Built before the picture's looked at, so that nothing hitches when it's needed.
    if (!soft || !lastShot) { V = open3d('A church window.'); if (V) { V.G.box = { w: 640, h: 400 }; P = village(V.G, { id: 'church', chalk: CHALK.church }); } }
    if (!lastShot && V) { const [x, z] = P.stand; const cam = { x, z, y: P.ground(x, z) + 1.5, yaw: P.window.yaw, pitch: 0.02, fov: 1.02 }; const sc = { items: P.items, lights: P.lights, env: P.env, cam, hand: { x: x - 0.5, y: 1.1, z, i: 1.4 } }; lastShot = P.then(() => V.G.shot(sc, PW, PH, { flash: 0.9 })); }
    if (!lastShot) return spec.fallback ? spec.fallback(io, spec) : null;
    const pic = photo(lastShot, 'A picture of a church window, from outside.');
    root.append(h('div.kh-photo.big', pic.el));
    if (soft || !V) { V?.close(); V = null; await pic.develop(0.62, 1, 1500); await io.waitAdvance('CONTINUE', true); clear(io.stage); return null; }
    snd.ready('scream', 'glitch'); drone.cut();
    await pic.develop(0.62, 0.97, 7000);
    await sleep(1800);
    if (!root.isConnected) return null;
    await getsOut(V, P);
    clear(io.stage);
    return null;
  } finally { V?.close(); }
}

// The card fails to draw her, and then it fails to draw everything else. 2.4 seconds.
async function getsOut(V, P) {
  const { G } = V; const frame = document.getElementById('frame') || document.body; const bar = frame.querySelector('#topbar'); const calm = still();
  const stageEl = document.getElementById('stage'); const kept = [frame, bar].filter(Boolean).map((el) => [el, el.getAttribute('style')]);
  const over = h('div.kh-scare.k3-out', { 'aria-hidden': 'true' }, V.box); const SECS = 2.4;
  try {
    const a = frame.getBoundingClientRect(); const b = stageEl?.getBoundingClientRect() || a; const top = Math.max(0, b.top - a.top);
    G.box = { w: Math.ceil(a.width), h: Math.ceil(a.height) }; over.style.clipPath = `inset(${top}px 0 0 0)`; frame.append(over);
    P.window.open(); const cam = { ...P.window.eye(2.6), yaw: P.window.yaw, pitch: 0.06, roll: 0, fov: 0.98 };
    const sc = { items: P.items, lights: P.lights, env: { ...P.env, snow: 500 }, cam, hand: { x: cam.x, y: cam.y - 0.4, z: cam.z, i: 0.9 } }; G.warm(sc);
    snd.scream(SECS);
    await new Promise((done) => {
      const t0 = performance.now(); let page = -1;
      const cut = setTimeout(() => { V.close(); done(); }, SECS * 1000 + 300);
      V.onEnd(done);
      V.loop((dt, now) => {
        const t = (now - t0) / 1000;
        if (t >= SECS) { clearTimeout(cut); V.close(); done(); return; }
        const near = calm ? 2 : t < 0.6 ? 2.6 : 1.95 - ease((t - 0.6) / 1.5) * 0.5; const e = P.window.eye(near, t > 0.6 ? 0.05 : 0); Object.assign(cam, e);
        if (!calm) {
          cam.yaw = P.window.yaw + (t > 0.75 ? Math.sin((t - 0.75) * 5) * 0.16 * ease((t - 0.75) / 0.5) : 0); cam.roll = t > 0.95 ? Math.sin((t - 0.95) * 4.2) * 0.13 : 0;
          G.fx.smear = t > 2.05 ? 2 : t > 0.8 ? 1 : 0; G.fx.shatter = t > 1.2 ? ease((t - 1.2) / 1.1) * 1.1 : 0; G.fx.tear = t > 1 ? clamp((t - 1) * 0.7, 0, 0.75) : 0;
          // The page goes with it: three changes a second, and one of them's the other way around.
          const n = Math.floor(t * 3); if (t > 1.2 && n !== page) { page = n; over.style.clipPath = 'none'; if (bar) bar.style.transform = `translate(${[-46, 88, -140, 30, 160][n % 5]}px, ${n * 3}px) skewX(${[14, -22, 31, -9, 18][n % 5]}deg)`; frame.style.transform = `translate(${[9, -16, 24, -7, 13][n % 5]}px, 0)`; over.style.left = `${[-22, 34, -9, 18, -40][n % 5]}px`; over.classList.toggle('neg', n === 5); }
        }
        sc.hand.i = 0.9 * (1 - ease(t / 1.2)); G.frame(sc, now);
      });
    });
    over.classList.remove('neg'); over.classList.add('dark'); over.style.clipPath = 'none'; over.style.left = '0';
    await sleep(850);
  } finally {
    over.remove(); for (const [el, st] of kept) { if (st == null) el.removeAttribute('style'); else el.setAttribute('style', st); }
  }
}

// ───────────────────────── the door ─────────────────────────
export function roomWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve({ shut: true }));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w');
    const V = open3d('Your room at night. There’s red, blue and amber light coming in under the door.');
    if (!V) { resolve(instead()); return; }
    const { G } = V; const P = dorm(G, { otherBed: spec.otherBed || 'made' }); const calm = still(); const timed = !gentle();
    const cam = { x: P.bedAt.x, y: P.bedAt.y, z: P.bedAt.z, yaw: Math.PI + 0.3, pitch: 0.16, roll: 0, fov: 1.16 };
    const scene = { items: P.items, lights: P.lights, env: P.env, cam, hand: null }; const base = P.lights.map((l) => l.i);
    const S = sayer(); let over = false; let up = 0; let rise = null; let cur = 0; let asks = spec.asks; let left = spec.secs; let near = false; let step = 0;
    const said = spec.voices.map((v) => [[null, v.hello]]);
    const time = () => (timed ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : '');

    // The clock on her desk.
    const face = document.createElement('canvas'); face.width = 256; face.height = 128;
    const tell = () => { const g = face.getContext('2d'); g.fillStyle = '#050505'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#fff'; g.font = '128px VT323, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(time() || '-:--', 128, 62); G.redraw('clock', face); clockEl.textContent = time(); };

    const end = async (res, line) => {
      if (over) return; over = true; clearInterval(iv); C.walk = C.look = false; C.release(); panel.classList.remove('up'); root.classList.add('k3-black');
      io.record({ s: 'chosen', t: line }); await sleep(420); V.close(); clear(io.stage); resolve(res);
    };
    const keep = () => btn('KEEP IT SHUT', () => end({ shut: true }, 'You kept it shut.'), { cls: 'pixel' });

    // ── talking through the door ──
    const clockEl = h('div.pixel.kh-clock', { role: 'timer' });
    const tabs = spec.voices.map((v, i) => btn(`Voice ${i + 1}`, () => { cur = i; draw(); }, { cls: 'kh-voice' }));
    const body = h('div.kh-talk', { 'aria-live': 'polite' }); const qs = h('div.kh-qs');
    const panel = h('div.k3-talk', h('div.k3-row', h('div.kh-voices', tabs), clockEl), h('div.k3-two', body, qs), h('div.kh-ends',
      btn('OPEN THE DOOR TO HER', () => end({ open: spec.voices[cur].id }, 'You opened the door.'), { cls: 'pixel' }),
      shimmer(btn('GO TO THE LIGHTS', () => end({ lights: true }, 'You went to the lights.'), { cls: 'pixel' }), ['Come on.', 'It’s warm.', 'Little lamb.', 'That’s it.']),
      keep(), btn('Step back', () => away())));
    const draw = () => {
      tabs.forEach((b, i) => { b.classList.toggle('sel', i === cur); b.setAttribute('aria-pressed', String(i === cur)); });
      clear(body); for (const [q, a] of said[cur]) body.append(...(q ? [h('p.dim', `You ask, “${q}”`)] : []), h('p', a)); body.scrollTop = body.scrollHeight;
      clear(qs);
      qs.append(h('div.dim', asks ? `You can get ${asks} more question${asks === 1 ? '' : 's'} out before your voice goes.` : 'You’ve got no voice left.'),
        ...spec.questions.map((q) => btn(q.label, () => { if (asks <= 0) return; asks -= 1; said[cur].push([q.label, spec.voices[cur][q.id]]); sfx.play('narr'); draw(); }, { disabled: !!q.off || asks <= 0 || said[cur].some(([x]) => x === q.label), title: q.off || null })),
        ...spec.questions.filter((q) => q.off).map((q) => h('div.faint', q.off)));
    };
    const listen = () => { if (near || over) return; near = true; bend = 1; C.release(); C.walk = C.look = false; panel.classList.add('up'); side.classList.add('off'); S.clear(); draw(); const part = panel.offsetHeight / (V.box.clientHeight || 1); look = -0.79 - Math.atan(part * Math.tan(cam.fov / 2)); };
    const away = () => { if (!near) return; near = false; bend = 0; C.walk = C.look = true; cam.pitch = -0.15; panel.classList.remove('up'); side.classList.remove('off'); back = 1; };
    let back = 0; let bend = 0; let look = -0.93; // down at the light under it, in what the panel leaves of the view

    const getUp = () => { if (up || rise || over) return; rise = performance.now(); snd.play('creak', { v: 0.5, pan: 0.2 }); getup.remove(); };
    const C = controls(V, cam, { press: { KeyS: () => (near ? away() : null), ArrowDown: () => (near ? away() : null) } });
    C.walk = false;
    const getup = btn('GET UP', getUp, { cls: 'pixel' }); const bedKeep = keep();
    const side = h('div.k3-btns', getup, bedKeep, fullscreen(V));
    const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'walk'], ['mouse', 'look']]);
    root.append(V.box, S.el, keys, side, C.pad, panel); setTimeout(() => keys.classList.add('gone'), 10000);
    V.lost = () => { if (!over) { over = true; clearInterval(iv); resolve(instead()); } };
    // Any key that would walk gets her out of bed first.
    const wake = (e) => { if (!modalOpen() && KEYS[e.code] && !['tl', 'tr', 'run'].includes(KEYS[e.code])) getUp(); };
    document.addEventListener('keydown', wake); V.onEnd(() => document.removeEventListener('keydown', wake));
    C.pad.addEventListener('pointerdown', getUp);

    const tick = () => {
      if (!root.isConnected) { clearInterval(iv); return; }
      if (document.hidden || modalOpen()) return;
      left -= 1; tell(); if (left % 20 === 0) drone.thump(left < 60 ? 0.6 : 0.35);
      if (left <= 0) end({ shut: true }, 'You didn’t open it.');
    };
    const iv = timed ? setInterval(tick, 1000) : 0;
    snd.ready('knock', 'floor', 'creak'); V.onEnd(() => clearInterval(iv));

    let stride = 0; let foot = 0; let bob = 0; let vf = 0; let vs = 0; let knock = 2.2; let which = 0; let told = 0;
    V.loop((dt, now) => {
      const c = C.read(); cam.yaw = wrap(cam.yaw + c.turn * dt * 1.7);
      if (rise) {
        const k = ease((now - rise) / 1500); cam.x = P.bedAt.x + (P.up.x - P.bedAt.x) * k; cam.z = P.bedAt.z + (P.up.z - P.bedAt.z) * k; cam.y = P.bedAt.y + (1.5 - P.bedAt.y) * k; cam.pitch += (0 - cam.pitch) * Math.min(1, dt * 2.4);
        if (k >= 1) { rise = null; up = 1; C.walk = true; snd.play('bare', { v: 0.5 }); }
      } else if (up && !over) {
        const n = Math.hypot(c.f, c.s) || 1; const k = 1 - Math.exp(-dt * 9); vf += (c.f / n * 1.5 - vf) * k; vs += (c.s / n * 1.3 - vs) * k;
        const p = { x: cam.x + (Math.sin(cam.yaw) * vf + Math.cos(cam.yaw) * vs) * dt, z: cam.z + (-Math.cos(cam.yaw) * vf + Math.sin(cam.yaw) * vs) * dt };
        if (back > 0) { back -= dt * 1.4; p.z -= dt * 1.35; p.x *= 1 - dt; }
        unstick(p, P.walls, 0.24, P.bounds); const went = Math.hypot(p.x - cam.x, p.z - cam.z); cam.x = p.x; cam.z = p.z; stride += went; bob += went * 4.6;
        if (stride > 0.62) { stride = 0; foot ^= 1; snd.play('floor', { v: 0.32, pan: foot ? 0.1 : -0.1, rate: 0.95 + Math.random() * 0.1 }); if (++step % 9 === 0) snd.play('creak', { v: 0.25 }); }
        cam.y = 1.5 + (calm ? 0 : Math.sin(bob) * 0.02);
        // Listening, she looks down at the light under it.
        if (bend) { const q = 1 - Math.exp(-dt * 5); cam.x += (0.02 - cam.x) * q; cam.z += (0.98 - cam.z) * q; cam.yaw = wrap(cam.yaw + wrap(Math.PI - cam.yaw) * q); cam.pitch += (look - cam.pitch) * q; vf = vs = 0; }
        if (!near && back <= 0 && dist(cam, P.door.x, P.door.z) < 1.15) listen();
      }
      // They're all out there, and they take turns knocking.
      const d = dist(cam, P.door.x, P.door.z); const b = bearing(cam, P.door.x, P.door.z); knock -= dt;
      if (knock <= 0 && !over) { knock = 15 + Math.random() * 8; which = (which + 1) % 3; snd.knock(2 + which % 2, { v: clamp(1.1 - d * 0.14, 0.35, 1), pan: panOf(b), far: d > 3 }); }
      if (!near && !over && S.quiet > 11000 && now - told > 12000) { told = now; S.say(!up ? 'There are voices at the door. You can’t make out what they’re saying from here.' : d < 2.2 ? 'You can nearly hear them.' : 'They’re all talking at once. You can’t make them out from here.'); }
      bedKeep.hidden = !!up && !(dist(cam, P.bedAt.x, P.bedAt.z + 0.7) < 1.35);
      // Somebody shifts her weight, out there.
      P.lights.forEach((l, i) => { if (i < 3) { const k = 0.8 + 0.2 * Math.sin(now * 0.0007 * (1 + i * 0.3) + i * 2); l.i = base[i] * k; P.gaps[i].gain = 1.2 * (0.75 + 0.25 * k); } });
      G.frame(scene, now);
    });
    G.warm(scene); tell(); S.say('There are voices at the door. You can’t make out what they’re saying from here.', { ms: 6500 });
    if (window.WFS?.test) window.WFS.walk = { cam, P, C, V, scene, getUp, listen, away };
  });
}

// ───────────────────────── inside the tapes ─────────────────────────
const REELS = { corridor, gate, canteen, door: oneDoor, room: (G) => dorm(G, { lights: false, clock: false, otherBed: 'stripped' }) };
export function reel(canvas, spec) {
  if (!REELS[spec.place] || !supported3d()) return null;
  const G = create3d(canvas, textures); if (!G) return null;
  G.across = 360;
  const P = REELS[spec.place](G); const calm = still(); const cam = { ...P.cam }; const base = P.lights.map((l) => l.i);
  let now = { move: 'still', figure: null, wrong: false, secs: 0, ...spec }; const who = {};
  const scene = { items: P.items, lights: P.lights, env: P.env, cam, hand: null };
  const stand = () => {
    for (const k in who) for (const it of who[k]) it.on = false;
    if (now.figure && P.girlAt) {
      const odd = now.figure === 'friend' ? null : now.odd || (spec.place === 'door' || spec.place === 'room' ? 'tall' : 'facing'); const key = odd || 'friend';
      if (!who[key]) { who[key] = girl(G, odd); for (const it of who[key]) it.m = mat4.at(P.girlAt.x, 0, P.girlAt.z, P.girlAt.ry); scene.items.push(...who[key]); }
      for (const it of who[key]) it.on = true;
    }
  };
  let raf = 0; let t0 = 0; let at = 0; let last = 0; let alive = false; let from = { x: cam.x, z: cam.z, yaw: cam.yaw };
  const step = (ms) => {
    if (!alive) return;
    if (!canvas.isConnected && at > 0) { R.stop(); return; }
    raf = requestAnimationFrame(step); if (document.hidden) { last = ms; return; }
    const dt = Math.min(0.05, (ms - (last || ms)) / 1000); last = ms; at += dt;
    // Tape runs at twenty-five pictures a second.
    if (ms - t0 < 38) return; t0 = ms;
    const f = 1 - Math.exp(-at * 1.5); const shake = calm ? 0 : 1; const go = (v) => { const d = Math.hypot(P.end.x - from.x, P.end.z - from.z) || 1; const k = clamp(at * v * f / d, 0, 1); cam.x = from.x + (P.end.x - from.x) * k; cam.z = from.z + (P.end.z - from.z) * k; return k < 1; };
    cam.yaw = from.yaw; cam.y = P.cam.y;
    if (now.move === 'walk') { const on = go(1.05); if (on && !calm) { cam.y += Math.sin(at * 5.6) * 0.022; cam.roll = Math.sin(at * 2.8) * 0.007; } } else if (now.move === 'creep') go(0.17); else if (now.move === 'pan') cam.yaw = from.yaw + Math.sin(Math.min(1, at / (now.secs || 9)) * Math.PI * 2) * 0.42;
    cam.yaw += Math.sin(at * 0.9) * 0.004 * shake; cam.pitch = P.cam.pitch + Math.sin(at * 0.7 + 1) * 0.003 * shake;
    const bad = !!now.wrong && !gentle();
    // A tube that's going: never more than three changes in a second.
    const n = Math.floor(at * 2.5); const dip = Math.abs(Math.sin(n * 91.7) * 43758.5) % 1; P.lights.forEach((l, i) => { l.i = base[i] * (i === 0 && !calm && spec.place !== 'gate' && dip > (bad ? 0.62 : 0.86) ? 0.55 : 1); });
    const burst = bad && !calm && Math.abs(Math.sin(Math.floor(at * 1.3) * 57.3) * 9999) % 1 > 0.55; G.fx.wobble = bad ? 2.6 : 0.9; G.fx.tear = burst ? 0.32 : 0;
    G.frame(scene, ms);
  };
  const R = {
    start() { if (alive || G.lost) return; alive = true; stand(); G.warm(scene); last = 0; raf = requestAnimationFrame(step); },
    stop() { alive = false; cancelAnimationFrame(raf); G.dispose(); },
    // The same place, a moment later: it carries on from where the camera is.
    set(p) { const m = now.move; now = { ...now, ...p }; if (p.move && p.move !== m) { from = { x: cam.x, z: cam.z, yaw: p.move === 'walk' ? P.cam.yaw : from.yaw }; at = 0.001; } stand(); },
  };
  return R;
}
