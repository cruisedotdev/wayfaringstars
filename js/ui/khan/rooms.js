// The horror's 3D, indoors (Agnes Khan; docs/khan/HORROR3.md). walk.js is the snow, view.js has the keys and
// the camera, places.js has the rooms.
//
//   tapeRoomWidget(io, spec)   get up, and put the tape in yourself → null
//   boxWidget(io, spec)        in the box by the door, with your fingers in your ears → { found }
//   inRoom(io, root, V, P, o)  getting up and walking around in one, with one thing at a time that she can do. The
//                              last night has it as well (door.js)
//
// Nothing in a room moves while she's in it. It's only different on another night, the way it would be if she'd
// done it herself (`look`). Without WebGL each one hands over to spec.fallback(io, spec).
import { h, clear, btn, modalOpen, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { still } from './shimmer.js';
import { stage } from './nights.js';
import { mat4 } from './gl.js';
import { dorm, kitchen, avRoom, boxRoom, person, tapeBox, tapeGlow } from './places.js';
import { gentle, KEYS, wrap, clamp, ease, bearing, dist, supported3d, open3d, controls, sayer, fullscreen, coarse, keysLine, feet, near, loud } from './view.js';

export const ROOMS = { dorm, kitchen, av: avRoom };
// Which way something is, for somebody who can't find it.
export const way = (cam, x, z) => { const b = bearing(cam, x, z); const a = Math.abs(b); return a < 0.6 ? 'in front of you' : a > 2.4 ? 'behind you' : b < 0 ? 'on your left' : 'on your right'; };

// Lying down, sitting up, and walking around a room, with one thing at a time that she can do.
export function inRoom(io, root, V, P, { yaw, pitch = 0.1, up: standing = false, speed = 1.5, keys: words = [] } = {}) {
  const { G } = V; const calm = still(); const cam = { x: P.bedAt.x, y: P.bedAt.y, z: P.bedAt.z, yaw, pitch, roll: 0, fov: 1.16 };
  const scene = { items: P.items, lights: P.lights, env: P.env, cam, hand: null }; const S = sayer(); let go = null;
  const act = btn('', () => { act.blur(); go?.(); }, { cls: 'pixel on' }); act.hidden = true;
  const R = {
    cam, scene, S, act, up: standing ? 1 : 0, over: false, rise: null,
    offer(label, fn) { go = label ? fn : null; act.hidden = !label; if (label && act.textContent !== label) act.textContent = label; },
    getUp() { if (R.up || R.rise || R.over) return; R.rise = performance.now(); snd.play('bare', { v: 0.35, rate: 0.8 }); getup.remove(); },
    // Lines for looking at things: { key: text }, once each.
    look(sees) { const seen = R.seen ||= new Set(); if (S.quiet < 1500) return; for (const k in sees) { const at = P.see?.[k]; if (seen.has(k) || !at) continue; const [x, y, z, far] = at; const d = dist(cam, x, z); if (d > far || Math.abs(bearing(cam, x, z)) > 0.34 || Math.abs(Math.atan2(y - cam.y, d) - cam.pitch) > 0.42) continue; seen.add(k); S.say(sees[k]); return; } },
    // Out of sight, so that it can be somewhere else.
    unseen: (x, z) => Math.abs(bearing(cam, x, z)) > 1.15,
    step(dt, now) {
      if (R.rise) { const k = ease((now - R.rise) / 1500); cam.x = P.bedAt.x + (P.up.x - P.bedAt.x) * k; cam.z = P.bedAt.z + (P.up.z - P.bedAt.z) * k; cam.y = P.bedAt.y + (1.5 - P.bedAt.y) * k; cam.pitch += (0 - cam.pitch) * Math.min(1, dt * 2.4); C.read(); cam.yaw = wrap(cam.yaw + C.turn * dt * 1.7); if (k >= 1) { R.rise = null; R.up = 1; C.walk = true; snd.play('bare', { v: 0.5 }); } return 0; }
      if (R.up) return walk(C, dt);
      C.read(); cam.yaw = wrap(cam.yaw + C.turn * dt * 1.7); return 0;
    },
    async end(fn, ms = 420) { if (R.over) return; R.over = true; C.walk = C.look = false; C.release(); root.classList.add('k3-black'); await sleep(ms); V.close(); clear(io.stage); fn(); },
  };
  const C = controls(V, cam, { press: { KeyF: () => { if (!act.hidden) go?.(); } } }); C.walk = !!R.up; R.C = C;
  const walk = feet(cam, P, { speed, sound: P.surface || 'floor' }); R.walk = walk;
  const getup = btn('GET UP', () => R.getUp(), { cls: 'pixel' }); if (R.up) getup.hidden = true;
  R.side = h('div.k3-btns', act, getup, fullscreen(V)); R.keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'walk'], ['mouse', 'look'], ...words]);
  root.append(V.box, S.el, R.keys, R.side, C.pad); setTimeout(() => R.keys.classList.add('gone'), 10000);
  // Any key that would walk gets her out of bed first.
  const wake = (e) => { if (!modalOpen() && KEYS[e.code] && !['tl', 'tr', 'run'].includes(KEYS[e.code])) R.getUp(); };
  document.addEventListener('keydown', wake); V.onEnd(() => document.removeEventListener('keydown', wake)); C.pad.addEventListener('pointerdown', () => R.getUp());
  snd.ready('floor', 'bare');
  return R;
}

// ───────────────────────── a night with a tape ─────────────────────────
// spec: { room: 'dorm' | 'kitchen' | 'av', look: places.js's own options, first: a line, sees: { key: text },
//         clock: [3, 10], inIt: the tape's in already }
export function tapeRoomWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve(null));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d({ dorm: 'Your room at night, with a television on.', kitchen: 'The church kitchen at night, with a television on.', av: 'A room full of chairs, with a television on.' }[spec.room]);
    if (!V) { resolve(instead()); return; }
    const { G } = V; const P = ROOMS[spec.room](G, { ...spec.look, tv: true }); const av = spec.room === 'av';
    const R = inRoom(io, root, V, P, { yaw: av ? 0 : Math.PI + 0.35, pitch: av ? -0.12 : 0.08, keys: [['F', 'use']] }); const { cam, S } = R; const calm = still();
    V.lost = () => { if (!R.over) { R.over = true; resolve(instead()); } };
    if (spec.clock) P.clock?.set(...spec.clock);
    // The tape's on the floor, just inside the door, with a light around it for as long as it's there.
    let tape = null; let ring = null; let has = !!spec.inIt; const spot = { x: 0, y: 0.34, z: 0, i: 0, k: 2.4 };
    if (P.floorAt && !has) { const { x, z } = P.floorAt; tape = tapeBox(G); tape.m = mat4.at(x, 0.034, z, 0.5, 0, 0, 1.45); ring = tapeGlow(G); ring.m = mat4.at(x, 0.021, z, 0.5); P.items.push(tape, ring); Object.assign(spot, { x, z }); P.lights.push(spot); }
    const { tv } = P; let into = null; let told = 0;
    const put = () => { if (into || R.over) return; into = performance.now(); R.offer(null); R.C.walk = R.C.look = false; R.C.release(); if (!spec.inIt) snd.play('tapeIn', { v: 0.7 }); else snd.play('switch'); };
    V.loop((dt, now) => {
      R.step(dt, now);
      if (ring) { const k = has ? 0 : calm ? 0.8 : 0.5 + 0.5 * Math.sin(now * 0.0034); ring.on = !has; ring.gain = 0.35 + 0.85 * k; spot.i = has ? 0 : 0.9 + 1.1 * k; }
      if (into) {
        // Down in front of it, until it's all there is.
        const k = 1 - Math.exp(-dt * 3.2); const e = tv.front; const s = tv.at; cam.x += (e.x - cam.x) * k; cam.z += (e.z - cam.z) * k; cam.y += (s.y + 0.02 - cam.y) * k; cam.yaw = wrap(cam.yaw + wrap(Math.atan2(s.x - cam.x, -(s.z - cam.z)) - cam.yaw) * k); cam.pitch += (0 - cam.pitch) * k; cam.fov += (0.62 - cam.fov) * k;
        if (now - into > 1500) R.end(() => resolve(null), 300);
      } else if (R.up && !R.over) {
        const t = tape && !has && dist(cam, P.floorAt.x, P.floorAt.z) < 1.15 && Math.abs(bearing(cam, P.floorAt.x, P.floorAt.z)) < 1; const v = dist(cam, tv.at.x, tv.at.z) < 1.35 && Math.abs(bearing(cam, tv.at.x, tv.at.z)) < 0.8;
        if (t) R.offer('PICK IT UP', () => { has = true; tape.on = false; snd.play('slide', { v: 0.6 }); R.offer(null); S.say(spec.label || 'TRAINING TAPE', { cls: 'hi' }); });
        else if (v && has) R.offer(spec.inIt ? 'PLAY' : 'PUT IT IN', put); else R.offer(null);
        // Where it is, every so often, until it's in the machine.
        if (now - told > 13000 && S.quiet > 6500) { told = now; if (!has) S.say(v ? `There’s nothing in it. The tape’s on the floor by the door, ${way(cam, spot.x, spot.z)}.` : `There’s a tape on the floor by the door, ${way(cam, spot.x, spot.z)}.`); else if (!v && !av) S.say(`The television’s ${way(cam, tv.at.x, tv.at.z)}.`); }
        R.look(spec.sees);
      }
      tv.light.i = 1.5 + 0.08 * Math.sin(now * 0.02); tv.screen.gain = calm ? 1.4 : 1.4 + 0.12 * Math.sin(now * 0.0021) + 0.05 * Math.sin(now * 0.019);
      G.frame(R.scene, now);
    });
    G.warm(R.scene); if (spec.first) S.say(spec.first, { ms: 7000 });
    setTimeout(() => { if (V.alive && !R.over && !R.up) S.say(av ? 'You can get up.' : 'You could get up.'); }, 14000);
    if (window.WFS?.test) window.WFS.walk = { cam, P, C: R.C, V, scene: R.scene, R, put, tape: true, get has() { return has; } };
  });
}

// ───────────────────────── the box ─────────────────────────
// She's six. What it takes: listening makes her want to cry out, and not listening means that she doesn't hear
// when it goes quiet. Being found starts it again, twice at the most.
const VISITS = [[27, 6], [50, 7], [75, 8]]; const LENGTH = 96;
const HEARD = [[1.5, 'He says to stay in here until he comes back for you.'], [6.5, 'He goes out, and he shuts the door behind him.'], [10, 'He says good evening to somebody.'], [14, 'That was a gun.'], [20, 'There are people running past the window.'], [36, 'The church bell’s ringing.'], [43, 'Somebody’s shouting at them to pray.'], [60, 'There are women screaming. It’s a long way off.'], [68, 'It isn’t a long way off.'], [86, 'The trucks are leaving.']];
export function boxWidget(io, spec) {
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = supported3d() ? open3d('It’s dark. There’s a gap under the lid, and you can see the room through it.') : null;
    const calm = still(); const soft = gentle(); const P = V ? boxRoom(V.G) : null; const cam = V ? { ...P.eye, yaw: -0.32, pitch: 0, roll: 0, fov: 1.08 } : null; const S = sayer(); const box = V?.box || h('div.k3-view.kb-dark');
    let t = 0; let found = 0; let covered = false; let fear = 0; let over = false; let busy = false; let said = 0; let gap = 0; let beat = 0; let grace = 0; let ended = false; const him = V ? person(V.G, { w: 0.7, h: 1.9, on: false }) : null; const dad = V ? person(V.G, { w: 0.7, h: 1.85 }) : null;
    if (V) { P.items.push(him, dad); dad.face = [...P.table]; }
    const loops = { blaze: snd.loop('blaze', { v: 0 }), engine: snd.loop('engine', { v: 0 }), wind: snd.loop('wind', { v: 0 }) }; snd.ready('lid', 'bell', 'shot');
    const stop = () => { for (const k in loops) loops[k].stop(0.4); clearInterval(iv); for (const f of offs) f(); };
    const offs = []; const on = (el, n, f) => { el.addEventListener(n, f); offs.push(() => el.removeEventListener(n, f)); };
    const set = (v) => { if (over || busy || v === covered) return; covered = v; ears.classList.toggle('on', v); ears.setAttribute('aria-pressed', String(v)); root.classList.toggle('kb-ears', v); if (gap && t > grace) heard(); };
    const ears = h('button.btn.pixel.kb-ears-b', { type: 'button', 'aria-pressed': 'false', 'data-dwell': 'no' }, 'HOLD YOUR EARS'); const bar = h('i'); const meter = h('div.kb-fear', { role: 'meter', 'aria-label': 'How close you are to making a noise', 'aria-valuemin': '0', 'aria-valuemax': '100' }, bar);
    on(ears, 'pointerdown', (e) => { e.preventDefault(); set(true); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) on(ears, n, () => set(false)); on(ears, 'contextmenu', (e) => e.preventDefault());
    on(document, 'keydown', (e) => { if (modalOpen() || e.code !== 'Space') return; e.preventDefault(); if (!e.repeat) set(true); }); on(document, 'keyup', (e) => { if (e.code === 'Space') { e.preventDefault(); set(false); } }); on(window, 'blur', () => set(false));
    root.append(box, S.el, keysLine([...(coarse() ? [] : [['SPACE', 'fingers in your ears']]), ['', 'Don’t move when somebody’s there']]), h('div.kb-foot', meter, ears));
    const done = () => { if (over) return; over = true; stop(); V?.close(); loud(0.3); clear(io.stage); resolve({ found }); };
    // The lid goes up.
    const heard = async () => {
      if (busy || over || soft || found >= 2) return; busy = true; found += 1; S.clear(); snd.play('lid', { v: 1, rate: 0.9 }); const t0 = performance.now();
      if (V) lifting = (now) => { const k = ease((now - t0) / 700); P.lift(k); him.on = true; him.face = [P.eye.x + Math.sin(cam.yaw) * (1.1 - 0.4 * k), 0, P.eye.z - Math.cos(cam.yaw) * (1.1 - 0.4 * k)]; cam.pitch = 0.62 * k; V.G.fx.sick = calm ? 0 : 0.35 * k; }; else S.say('The lid goes up.', { cls: 'hi' });
      await sleep(1250); root.classList.add('k3-black'); await sleep(1100); if (over || !root.isConnected) return;
      lifting = null; if (V) { P.lift(0); V.G.fx.sick = 0; him.on = false; cam.pitch = 0; cam.yaw = -0.32; dad.on = true; dad.face = [...P.table]; P.open.on = false; P.shut.on = true; } t = 0; said = 0; fear = 0; gap = 0; covered = false; ears.classList.remove('on'); root.classList.remove('kb-ears', 'k3-black'); S.say('You’re in the box.'); busy = false;
    };
    let lifting = null; let look = 0;
    if (V) { on(V.cv, 'pointermove', (e) => { if (!busy && (e.buttons || e.pointerType === 'mouse')) { const r = V.cv.getBoundingClientRect(); look = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1); } }); }
    const slide = (a, b, k) => [a[0] + (b[0] - a[0]) * k, 0, a[2] + (b[2] - a[2]) * k];
    const step = (dt, now) => {
      if (over) return; if (lifting) { lifting(now); return; } if (busy) return; t += dt;
      while (said < HEARD.length && t > HEARD[said][0]) {
        const [at, line] = HEARD[said++]; const mute = covered && at > 15;
        if (at === 6.5) { snd.play('switch', { v: 0.6, rate: 0.6, pan: -0.5 }); snd.play('lid', { v: 0.6, rate: 1.3, pan: -0.5, at: 0.7 }); } if (at === 14) { snd.play('shot', { v: covered ? 0.2 : 1, pan: -0.4, far: true }); fear = Math.min(0.75, fear + 0.25); } if (at === 36) for (let i = 0; i < 4; i++) snd.play('bell', { v: covered ? 0.05 : 0.5, pan: -0.5, far: true, at: i * 1.7 });
        // With her ears covered she doesn't get told about it.
        if (!mute) S.say(line, { ms: 5200 });
      }
      // Who's in the room. They come in by the door, they stop at the box, and they go out again.
      gap = 0; let still2 = 1; const v = VISITS.find(([a, b]) => t > a - 3 && t < a + b + 2.4);
      if (v) { const [a, b] = v; const q = t - a; still2 = clamp(q < 0 ? -q / 3 : q > b ? (q - b) / 2.4 : 0, 0, 1); if (q > -1.6 && q < b + 1.8) { if (V) { him.on = true; him.face = q < 0 ? slide(P.door, P.gap, ease((q + 1.6) / 1.6)) : q < b ? [P.gap[0] + Math.sin(q * 0.6) * 0.12, 0, P.gap[2]] : slide(P.gap, P.door, ease((q - b) / 1.8)); } if (q > 0 && q < b) { gap = 1; if (q < dt * 1.5 && !V) S.say('There’s somebody at the gap.', { cls: 'hi' }); } } else if (V) him.on = false; if (q < 0 && q > -0.8) grace = a + 0.35; }
      else if (V) him.on = false;
      if (V) { P.open.on = (t > 6.5 && t < 7.6) || !!v; P.shut.on = !P.open.on; if (dad.on) { dad.face = t < 5.6 ? [P.table[0], 0, P.table[2]] : slide(P.table, [P.door[0] - 0.9, 0, P.door[2]], ease((t - 5.6) / 1.6)); if (t > 7.4) dad.on = false; } }
      // What gets through to her.
      const o = covered ? 0.1 : 1; const big = clamp((t - 24) / 30, 0, 1) * (t > 88 ? clamp((LENGTH - t) / 8, 0.35, 1) : 1); loops.blaze.set({ v: (0.05 + 0.5 * big) * o * still2, pan: -0.35 }); loops.engine.set({ v: (t < 86 ? 0.28 : 0.28 * clamp((LENGTH - t) / 9, 0, 1)) * o * still2, pan: -0.5 }); loops.wind.set({ v: 0.16 * o * still2 }); drone.duck(covered ? 0.3 : still2, 0.4);
      beat -= dt; if (covered && beat <= 0) { beat = 0.95 - fear * 0.35; drone.thump(0.42 + fear * 0.25); }
      fear = clamp(fear + (covered ? -dt / 7 : dt / (soft ? 60 : 21) * (0.7 + big * 0.6)), 0, 1); bar.style.width = `${(fear * 100).toFixed(1)}%`; meter.setAttribute('aria-valuenow', String(Math.round(fear * 100))); meter.classList.toggle('near', fear > 0.72);
      if (fear >= 1 && !soft) { if (found >= 2) fear = 0.9; else { heard(); return; } }
      if (V) { const sh = calm ? 0 : fear * 0.006; const mv = gap ? 0 : 1; const to = clamp(-0.32 + look * 0.42, -0.85, 0.4); cam.yaw += (to - cam.yaw) * (1 - Math.exp(-dt * 3)) * mv; cam.y = P.eye.y + Math.sin(now * 0.0021) * 0.004 + Math.sin(now * 0.041) * sh * 0.5; cam.x = P.eye.x + Math.sin(now * 0.037) * sh * 0.5; P.lights[1].i = (0.5 + big * 1.5) * (0.9 + 0.1 * Math.sin(now * 0.009)); P.fire.gain = 0.35 + big * 0.6; }
      if (t > LENGTH && !ended) { ended = true; S.say('It’s quiet. He said to stay in here until he came back for you.', { ms: 9000 }); ears.remove(); meter.remove(); const b = btn('PUSH THE LID UP', () => { b.disabled = true; snd.play('lid', { v: 0.8 }); root.classList.add('k3-black'); setTimeout(done, 700); }, { cls: 'pixel on' }); root.querySelector('.kb-foot').append(b); setTimeout(() => { if (!over) b.focus?.(); }, 50); }
    };
    let iv = 0;
    if (V) { const sc = { items: P.items, lights: P.lights, env: P.env, cam, hand: null }; V.G.warm(sc); V.loop((dt, now) => { step(dt, now); if (!over) V.G.frame(sc, now); }); V.lost = () => { if (!over) { over = true; stop(); loud(0.3); resolve({ found }); } }; } else { let last = performance.now(); iv = setInterval(() => { const n = performance.now(); const dt = Math.min(0.2, (n - last) / 1000); last = n; if (!root.isConnected) { stop(); return; } if (!document.hidden && !modalOpen()) step(dt, n); }, 60); }
    snd.play('lid', { v: 0.7 });
    if (window.WFS?.test) window.WFS.walk = { box: true, V, P, cam, set, get t() { return t; }, set t(x) { t = x; }, get fear() { return fear; }, get gap() { return gap; }, get found() { return found; }, get covered() { return covered; } };
  });
}
