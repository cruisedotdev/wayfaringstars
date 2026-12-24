// The horror's 3D, indoors (Agnes Khan; docs/khan/HORROR3.md). walk.js is the snow, view.js has the keys and
// the camera, places.js has the rooms.
//
//   tapeRoomWidget(io, spec)   get up, and put the tape in yourself → null
//   corridorWidget(io, spec)   the corridor, eight times → null
//   boxWidget(io, spec)        in the box by the door, with your fingers in your ears → { found }
//   doorWidget(io, spec)       the last night: labels under the door → { open: id } | { left } | { lights } | { shut },
//                              and { sent: [ids] } with any of them
//   labels(spec, on)           what's on the floor in front of it, for the version without 3D as well
//
// Nothing in a room moves while she's in it. It's only different on another night, the way it would be if she'd
// done it herself (`look`). Without WebGL each one hands over to spec.fallback(io, spec).
import { h, clear, btn, modalOpen, sleep } from '../dom.js';
import { sfx } from '../sfx.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { still, shimmer } from './shimmer.js';
import { stage } from './nights.js';
import { knows } from './knows.js';
import { mat4 } from './gl.js';
import { dorm, kitchen, avRoom, corridor, canteen, boxRoom, person, tapeBox, tapeGlow } from './places.js';
import { swallow, letGo, onPage } from './dark.js';
import { gentle, KEYS, wrap, clamp, ease, bearing, dist, panOf, supported3d, open3d, controls, sayer, fullscreen, coarse, keysLine, feet, near, hush, loud } from './view.js';

const ROOMS = { dorm, kitchen, av: avRoom };
// Which way something is, for somebody who can't find it.
const way = (cam, x, z) => { const b = bearing(cam, x, z); const a = Math.abs(b); return a < 0.6 ? 'in front of you' : a > 2.4 ? 'behind you' : b < 0 ? 'on your left' : 'on your right'; };

// Lying down, sitting up, and walking around a room, with one thing at a time that she can do.
function inRoom(io, root, V, P, { yaw, pitch = 0.1, up: standing = false, speed = 1.5, keys: words = [] } = {}) {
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

// ───────────────────────── the corridor ─────────────────────────
// Eight times. Nobody says what's changed, and there isn't a way to do it wrong.
const HALL = 'It’s the corridor.';
// The second time, the payphone rings. It's the wool shop, where somebody has to run and get her grandmother.
export const CALL = ['“Wool shop.”', '“This is Agnes Khan! Send the boy for my grandmother!”', '“She’s here. She’s on the other line with you.”', '“That isn’t me.”', '“You rang us at midnight and got everybody out of bed. She’s laughing so much that she’s had to sit down.”', '“That isn’t me! Take it away from her!”', '“I’ll hold it up. You can hear yourself.”', 'It’s your voice. You’re telling your grandmother that you’ve been eating, and that you’re warm, and that she’s not to worry if you don’t ring for a while.', 'She tells you that she loves you. You say it back to her.', '“So who’s this?”'];
export function corridorWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve(null));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d('A long corridor with a door at the end of it.');
    if (!V) { resolve(instead()); return; }
    const { G } = V; const calm = still(); const cam = { x: 0.1, y: 1.5, z: 1.8, yaw: 0, pitch: -0.03, roll: 0, fov: 1.12 }; const S = sayer();
    let n = 0; let P = null; let scene = null; let walk = null; let who = []; let over = false; let busy = false; let t = 0; let dial = null; let flick = 0; let out = 0; const once = {}; const phone = { state: '', bell: 1.4, line: null };
    const act = btn('PICK IT UP', () => { act.blur(); answer(); }, { cls: 'pixel on' }); act.hidden = true;
    const C = controls(V, cam, { press: { KeyF: () => { if (!act.hidden) answer(); } } }); const say1 = (k, l, o) => { if (!once[k]) { once[k] = 1; S.say(l, o); } };
    const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'walk'], ['mouse', 'look'], ['shift', 'faster']]);
    root.append(V.box, S.el, keys, h('div.k3-btns', act, fullscreen(V)), C.pad); setTimeout(() => keys.classList.add('gone'), 9000);
    V.lost = () => { if (!over) { over = true; resolve(instead()); } }; snd.ready('floor', 'snow', 'dial', 'line', 'bells', 'switch'); V.onEnd(() => { dial?.stop(0.2); phone.line?.stop(0.2); });
    // Somebody in it: [x, z].
    const stand = (list) => { who = list.map(([x, z]) => { const p = person(G, { w: 0.6, h: 1.78 }); p.face = [x, 0, z]; return p; }); return who; };
    const next = () => {
      n += 1; t = 0; flick = 0; out = 0; who = []; dial?.stop(0.1); dial = null; loud(0.8);
      P = corridor(G, { pass: n }); if (n === 5) stand([[0.1, P.endZ + 1.2]]); if (n === 6) stand([[0.36, P.endZ / 2 + 0.6]]); if (n === 7) stand(P.spots.filter(([, z]) => z > P.endZ + 1)); if (n === 3) dial = snd.loop(phone.state === 'done' ? 'line' : 'dial', { v: 0 });
      scene = { items: [...P.items, ...who], lights: P.lights, env: P.env, cam, hand: n >= 4 ? { x: 0, y: 1, z: 0, i: n === 8 ? 1.2 : n === 4 ? 1.05 : 0.35 } : null };
      Object.assign(cam, { x: 0.1, z: 1.8, yaw: 0, pitch: -0.03, roll: 0 }); walk = feet(cam, P, { speed: 1.7, eye: 1.5, sound: (x, z) => (P.snowy(x, z) || P.bare ? 'snow' : 'floor') }); G.warm(scene);
      drone.set(n >= 4 ? 'empty' : 'tape', 2); S.say(n === 8 ? 'It isn’t the corridor.' : HALL, { ms: 4200 });
    };
    // She answers it, and she can't put it back afterwards.
    const answer = async () => {
      if (phone.state || n !== 2 || busy) return; phone.state = 'on'; act.hidden = true; C.walk = false; C.release(); walk.stop(); P.phone.lift(); snd.play('key', { v: 0.9, rate: 0.7 }); phone.line = snd.loop('line', { v: 0.3 }); drone.duck(0.25, 0.6);
      for (const [i, l] of CALL.entries()) { await sleep(i ? clamp(CALL[i - 1].length * 62, 2100, 7600) : 700); if (over || !V.alive || n !== 2) return; S.say(l, { ms: clamp(l.length * 62, 2100, 7600) + 600, cls: l[0] === '“' && i % 2 === 0 && i < 7 || i === 9 ? 'hi' : '' }); }
      await sleep(2300); if (over || !V.alive) return;
      phone.line?.stop(0.02); phone.line = null; snd.play('switch', { v: 0.9 }); phone.state = 'done'; S.clear(); C.walk = true; drone.duck(1, 2); dial = snd.loop('dial', { v: 0.3 });
    };
    const through = async () => {
      if (busy || phone.state === 'on') return; busy = true; act.hidden = true; C.walk = C.look = false; snd.play('switch', { v: 0.6, rate: 0.6 }); snd.play('lid', { v: 0.4, rate: 1.35, at: 0.16 }); root.classList.add('k3-black'); await sleep(n >= 6 ? 900 : 560);
      if (over || !V.alive) return;
      if (n >= 8) { over = true; V.close(); clear(io.stage); resolve(null); return; }
      next(); C.walk = C.look = true; C.release(); root.classList.remove('k3-black'); busy = false;
    };
    V.loop((dt, now) => {
      if (!busy) walk(C, dt); t += dt; const base = P.lights;
      // The tubes: one that isn't seated right, and in the fifth one all of them at once.
      base.forEach((l, i) => { l.i0 ??= l.i; const k = Math.floor(now / 420); const dip = !calm && n > 1 && i === n % Math.max(1, base.length) && Math.abs(Math.sin(k * 91.7) * 43758.5) % 1 > 0.84 ? 0.5 : 1; l.i = l.i0 * dip * (out > 0 ? 0 : 1); });
      if (scene.hand) { const s = Math.sin(cam.yaw); const c = Math.cos(cam.yaw); Object.assign(scene.hand, { x: cam.x - c * 0.4 + s * 0.2, z: cam.z - s * 0.4 - c * 0.2, y: 1.08 }); }
      if (out > 0) out -= dt;
      const d = near(cam, who); if (n >= 5) hush(d, n === 7 ? 40 : 7, n === 7 ? 9 : 2.2);
      if (!busy) {
        if (n === 3) { const k = dist(cam, P.phone.x, P.phone.z); dial?.set({ v: clamp(0.5 / (0.6 + k * 0.7), 0, 0.55), pan: panOf(bearing(cam, P.phone.x, P.phone.z)) }); if (k < 2.6) say1('dial', phone.state === 'done' ? 'You can still hear yourself on it. You’re laughing.' : 'Somebody’s left the phone off the hook.'); }
        if (n === 2) { const { x, z } = P.phone; const k = dist(cam, x, z); const b = bearing(cam, x, z); if (!phone.state) { phone.bell -= dt; if (phone.bell <= 0) { phone.bell = 3.1; snd.play('bells', { v: clamp(1.5 / (0.8 + k * 0.28), 0.16, 0.85), pan: panOf(b), far: k > 9 }); if (k > 5) say1('ring', 'The payphone’s ringing.'); } act.hidden = !(k < 1.35 && Math.abs(b) < 1.15); } else dial?.set({ v: clamp(0.4 / (0.6 + k * 0.7), 0, 0.4), pan: panOf(b) }); }
        // There's somebody at the far end of the fifth one, until the lights have been out.
        if (n === 5 && who[0]?.on !== false && !flick && d < 11.5) { flick = 1; out = 0.9; snd.play('switch', { v: 0.8 }); setTimeout(() => { if (who[0]) who[0].on = false; }, 420); setTimeout(() => { if (V.alive) snd.play('switch', { v: 0.8 }); }, 880); }
        // In the sixth she has to go past them, and then they're behind her.
        if (n === 6 && who[0] && cam.z < who[0].face[2] - 1.6 && Math.abs(bearing(cam, who[0].face[0], who[0].face[2])) > 1.4) { who[0].face = [0.02, 0, cam.z + 1.7]; G.fx.link = 0; }
        if (cam.z > 2.15 && Math.abs(wrap(cam.yaw - Math.PI)) < 0.9) say1(`back${n}`, 'That door won’t open.');
        if (dist(cam, 0, P.endZ) < 1.25 && Math.abs(bearing(cam, 0, P.endZ)) < 1) through();
      }
      G.fx.link = !calm && !gentle() && n === 6 && d < 2.4 ? 0.3 * (1 - d / 2.4) : 0;
      G.frame(scene, now);
    });
    next();
    if (window.WFS?.test) window.WFS.walk = { cam, C, V, get P() { return P; }, get scene() { return scene; }, get n() { return n; }, through, answer, phone, hall: true };
  });
}

// ───────────────────────── her seat ─────────────────────────
// The canteen on the fourth normal day (days.js d4), when lunch is over. Somebody's still sitting there, and it's
// over once she's gone up to them.
export function seatWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve(null));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d('The canteen, with nobody in it but whoever’s in your seat.');
    if (!V) { resolve(instead()); return; }
    const { G } = V; const P = canteen(G, { day: true }); const cam = { x: 3.2, y: 1.5, z: 1.9, yaw: 0.1, pitch: -0.06, roll: 0, fov: 1.12 }; const it = person(G, { w: 0.56, h: 1.3 }); it.face = [P.seat.x, 0, P.seat.z]; P.items.push(it);
    const scene = { items: P.items, lights: P.lights, env: P.env, cam, hand: null }; const S = sayer(); const C = controls(V, cam); const walk = feet(cam, P, { speed: 1.5 }); let t = 0; let over = false; let near2 = 0; const once = {}; const say1 = (k, l) => { if (!once[k]) { once[k] = 1; S.say(l); } };
    const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'walk'], ['mouse', 'look']]); root.append(V.box, S.el, keys, h('div.k3-btns', fullscreen(V)), C.pad); setTimeout(() => keys.classList.add('gone'), 9000);
    const end = async () => { if (over) return; over = true; C.walk = C.look = false; C.release(); root.classList.add('k3-black'); await sleep(1300); V.close(); clear(io.stage); resolve(null); };
    V.lost = () => { if (!over) { over = true; resolve(instead()); } }; snd.ready('floor'); G.warm(scene);
    V.loop((dt, now) => {
      if (!over) walk(C, dt); t += dt; const d = dist(cam, P.seat.x, P.seat.z); hush(d, 9, 2.6);
      if (t > 1.2) say1('there', 'It’s still in your seat.'); if (t > 16 && d > 3) say1('seat', `Your seat’s ${way(cam, P.seat.x, P.seat.z)}.`);
      if (d < 1.9) { near2 += dt; say1('close', 'It’s got your tray.'); if (near2 > 3.4) end(); } if (t > 80) end();
      G.frame(scene, now);
    });
    if (window.WFS?.test) window.WFS.walk = { cam, C, V, P, scene, seat: true };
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
      if (V) lifting = (now) => { const k = ease((now - t0) / 700); P.lift(k); him.on = true; him.face = [P.eye.x + Math.sin(cam.yaw) * (1.1 - 0.4 * k), 0, P.eye.z - Math.cos(cam.yaw) * (1.1 - 0.4 * k)]; cam.pitch = 0.62 * k; V.G.fx.link = calm ? 0 : 0.35 * k; }; else S.say('The lid goes up.', { cls: 'hi' });
      await sleep(1250); root.classList.add('k3-black'); await sleep(1100); if (over || !root.isConnected) return;
      lifting = null; if (V) { P.lift(0); V.G.fx.link = 0; him.on = false; cam.pitch = 0; cam.yaw = -0.32; dad.on = true; dad.face = [...P.table]; P.open.on = false; P.shut.on = true; } t = 0; said = 0; fear = 0; gap = 0; covered = false; ears.classList.remove('on'); root.classList.remove('kb-ears', 'k3-black'); S.say('You’re in the box.'); busy = false;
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

// ───────────────────────── the door ─────────────────────────
// They come one at a time, three of them, and each one has to be let in or sent away. What's asked is written on
// a label and goes under the door, and so is the answer. Whoever's real has feet: you hear her come, and go.
const WHO = ['The first one', 'The second one', 'The third one'];
const clean = (s) => String(s).replace(/[“”]/g, '');
// The real time, for whoever's got it from you. Somebody real has a watch that's a few minutes out.
function fill(text) {
  if (gentle()) return text.replace('{t}', '3:10 A.M.').replace('{about}', 'ten past three');
  const { h12, min, ampm } = knows.time(); const m = (Math.round((min + 9) / 5) * 5); const hr = m >= 60 ? (h12 % 12) + 1 : h12; const q = m % 60;
  return text.replace('{t}', `${h12}:${String(min).padStart(2, '0')} ${ampm}`).replace('{about}', q === 0 ? `${hr} o’clock` : `${hr}:${String(q).padStart(2, '0')}`);
}
// A label's about thirty letters long, so most answers are a few of them, stuck down one under the other.
function strips(text, cls = '') {
  const out = []; for (const s of clean(text).split(/(?<=[.?!…])\s+/)) { let line = ''; for (const w of s.split(' ')) { if (line && (line + ' ' + w).length > 27) { out.push(line); line = w; } else line = line ? `${line} ${w}` : w; } if (line) out.push(line); }
  return h(`div.kl-answer${cls ? '.' + cls : ''}`, { 'aria-label': clean(text) }, out.map((t, i) => h('span.kl-strip', { 'aria-hidden': 'true', style: { '--r': `${((t.length * 7 + i * 13) % 5 - 2) * 0.35}deg`, '--i': String(i) } }, t)));
}
// Somebody walking in the corridor, toward the door or away from it.
function steps(coming, at = 0) { for (let i = 0; i < 6; i++) { const k = coming ? i / 5 : 1 - i / 5; snd.play('floor', { v: 0.25 + 0.6 * k, at: at + i * 0.42 + (i % 2) * 0.03, pan: coming ? 0.6 * (1 - k) : -0.6 * (1 - k), far: true, rate: i % 2 ? 0.94 : 1 }); } return at + 2.5; }
const THUMB = 1000; // how long a label takes to get under there

// spec: { voices: [first, second, third], questions, asks, hand, stolen }
// on: { come(i), here(i), go(i), last(), end(res, line), away(), hand() }. Nobody's told if they've got it wrong.
export function labels(spec, on) {
  let asks = spec.asks; let busy = true; let over = false; let n = -1; let down = false; let said = false; let last = false; let asked = new Set(); const sent = []; const wait = []; const cols = [];
  const later = (ms, fn) => wait.push(setTimeout(() => { if (!over) fn(); }, ms));
  const clock = h('div.pixel.kh-clock', { role: 'timer' }); const now = h('div.kl-now', { 'aria-live': 'polite' }); const floor = h('div.kl-floor'); const qs = h('div.kl-qs'); const print = h('div.kl-print', { 'aria-live': 'polite' });
  const offs = spec.questions.filter((q) => q.off).map((q) => q.off); const gone = offs.length ? h('div.faint', offs.join(' ')) : null;
  const cur = () => spec.voices[n]; const state = (t) => { now.textContent = t; on.state?.(t); };
  const column = (name) => { for (const c of cols) c.el.classList.remove('now'); const list = h('div.kl-col', { 'aria-live': 'polite', role: 'log', 'aria-label': name }); const el = h('div.kl-one.now', h('div.kl-name', name), list); cols.push({ list, el }); floor.append(el); };
  const push = (text) => { snd.play('slide', { v: 0.7 }); const c = cols[cols.length - 1]; c.list.append(strips(text)); c.list.scrollTop = c.list.scrollHeight; };
  const draw = () => {
    clear(qs); const none = asks <= 0; qs.append(h('div.dim', none ? (spec.hand ? 'That was the last page.' : 'The tape’s run out.') : spec.hand ? `There ${asks === 1 ? 'is 1 page' : `are ${asks} pages`} left in the notebook.` : `There’s enough tape for ${asks} more.`),
      h('div.kl-q', spec.questions.map((q) => btn(q.label, () => ask(q), { cls: spec.hand ? 'kl-b.hand' : 'kl-b', disabled: !!q.off || none || busy || asked.has(q.id), title: q.off || null }))), ...(gone ? [gone] : []));
    for (const b of ends) b.disabled = busy;
  };
  const write = (text) => {
    clear(print); const el = h(`span.kl-strip${spec.hand ? '.hand' : ''}`, { 'aria-label': text }); print.append(el);
    if (spec.hand) { snd.play('tearing', { v: 0.6 }); el.textContent = text; return 900; }
    const each = Math.min(62, 1500 / text.length); [...text].forEach((c, i) => later(i * each, () => { el.textContent = text.slice(0, i + 1); if (i % 2 === 0) snd.play('key', { v: 0.35, rate: 0.95 + (i % 5) * 0.03 }); })); return each * text.length + 250;
  };
  const under = (t) => later(t, () => { print.firstChild?.classList.add('go'); snd.play('slide', { v: 0.6 }); });
  // She says who she is once you're down on the floor to read it.
  const hello = () => { if (said || !down || !cols[n]) return; said = true; later(500, () => { push(fill(cur().hello)); busy = false; draw(); }); };
  const next = () => {
    n += 1; said = false; asked = new Set(); clear(print); if (n >= spec.voices.length) { nobody(); return; }
    let t = 0.2; on.come?.(n); if (cur().real) { state('You hear somebody come up the corridor. They stop outside your door.'); t = steps(true, 0.2); } else state('There’s somebody outside your door.');
    later(t * 1000, () => { on.here?.(n); }); later(t * 1000 + 900, () => { snd.knock(n === 1 ? 2 : 3, { v: 0.8 }); column(WHO[n]); draw(); hello(); });
  };
  const ask = (q) => {
    if (busy || asks <= 0 || over || asked.has(q.id)) return; asks -= 1; busy = true; asked.add(q.id); sfx.play('narr'); draw(); const t = write(q.label); under(t);
    // Somebody real has to think about it.
    const at = t + THUMB + (cur().real ? 1500 + Math.random() * 900 : 250); for (let j = 0; j < 5; j++) snd.play('key', { v: 0.16, at: (at - 800) / 1000 + j * 0.13, far: true });
    later(at, () => { push(fill(cur()[q.id] || '…')); later(300, () => { busy = false; clear(print); draw(); }); });
  };
  const send = () => {
    if (busy || over) return; busy = true; draw(); const t = write('GO AWAY'); under(t); const i = n; const v = cur();
    later(t + THUMB + (v.real ? 1400 : 200), () => { sent.push(v.id); on.go?.(i); cols[i].el.classList.remove('now'); let more = 1500; if (v.real) { state('You hear her walk away.'); more = steps(false, 0.4) * 1000; } else state('There’s nobody outside your door now.'); later(more + 900, next); });
  };
  // Three of them have been sent away.
  const nobody = () => {
    last = true; state('Nobody else comes.');
    later(6500, () => { on.last?.(); state('There’s a pair of boots outside your door.'); });
    later(10500, () => state('They’re your boots.'));
    later(14000, () => { snd.play('slide', { v: 0.7 }); clear(print); print.append(strips('That’s everybody. We’re coming in now, lamb.')); });
    later(18500, () => finish({ left: true, sent }, 'You sent all three of them away.'));
  };
  const finish = (res, line, ms = 0) => { if (over) return; if (ms) { busy = true; draw(); later(ms, () => finish(res, line)); return; } over = true; for (const t of wait) clearTimeout(t); on.end({ sent, ...res }, line); };
  const invite = () => { if (busy || over) return; busy = true; draw(); const t = write('COME IN'); under(t); const { id } = cur(); later(t + 1300, () => finish({ open: id }, `You opened the door to ${WHO[n].toLowerCase()}.`)); };
  const inB = btn('COME IN', invite, { cls: spec.hand ? 'kl-b.hand' : 'kl-b' }); const outB = btn('GO AWAY', send, { cls: spec.hand ? 'kl-b.hand' : 'kl-b' });
  const hand = shimmer(btn('PUT YOUR HAND UNDER THE DOOR', () => { if (busy || over) return; on.hand?.(); finish({ lights: true }, 'You put your hand under the door.', 1300); }, { cls: 'pixel' }), ['Come on.', 'It’s warm.', 'Little lamb.', 'That’s it.']);
  const shut = btn('KEEP IT SHUT', () => finish({ shut: true }, 'You kept it shut.'), { cls: 'pixel', title: 'You won’t open it for anybody.' }); const ends = [inB, outB, hand, shut];
  const el = h('div.kl', { 'data-dwell': 'no' }, h('div.k3-row', now, clock), floor, print, qs,
    h('div.kl-foot', h('div.kl-in', h('span.dim', 'Or push one of these out'), inB, outB), h('div.kh-ends', hand, shut, on.away ? btn('STAND UP', () => on.away(), { cls: 'pixel' }) : null)));
  draw();
  return {
    el, clock, tick(s) { clock.textContent = s; }, stop() { over = true; for (const t of wait) clearTimeout(t); },
    // The first one's on her way as soon as the night starts, and she waits until you're down there.
    begin: next, start() { if (down) return; down = true; hello(); }, state: () => now.textContent,
    get over() { return over; }, get last() { return last; }, get busy() { return busy; }, get n() { return n; }, invite, send, ask: (id) => ask(spec.questions.find((q) => q.id === id)),
  };
}

export function doorWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve({ shut: true, sent: [] }));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d('Your room at night. There’s light coming in under the door, and somebody’s standing in it.');
    if (!V) { resolve(instead()); return; }
    const { G } = V; const P = ROOMS[spec.room || 'dorm'](G, { ...spec.look, gap: true, clock: true, tv: false }); const calm = still(); const timed = !gentle();
    const R = inRoom(io, root, V, P, { yaw: Math.PI + 0.3, pitch: 0.16 }); const { cam, S, C } = R; let left = spec.secs; let down = false; let back = 0; let look = -0.9;
    const time = () => (timed ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : ''); const count = h('div.k3-time.pixel', { role: 'timer' }); const { under } = P;
    V.lost = () => { if (!R.over) { R.over = true; clearInterval(iv); talk.stop(); resolve(instead()); } };
    const end = (res, line) => {
      clearInterval(iv); panel.classList.remove('up'); keepShut.remove(); io.record({ s: 'chosen', t: line }); const v = spec.voices.find((x) => x.id === res.open);
      if (res.left || v) open(!v?.real, () => resolve(res)); else R.end(() => resolve(res));
    };
    // Where whoever it is stands, and it's where she stays. The light goes while somebody's stepping in front of it.
    const AT = [[0.02, 0.075], [-0.1, 0.068], [0.09, 0.083], [0, 0.07]]; let there = -1; let dip = 0; let hand = 0; let opened = null;
    const step = (i) => { dip = performance.now(); setTimeout(() => { if (!V.alive) return; there = i; under.who.set(i >= 0, ...(AT[i] || [])); if (i === 3 && P.boots) P.boots.on = false; }, 430); };
    const talk = labels(spec, { end, away: () => away(), here: (i) => step(i), go: () => step(-1), last: () => step(3), hand() { hand = performance.now(); }, state(t) { if (!down && !R.over) S.say(t, { ms: 6500 }); } });
    const panel = h('div.k3-talk', talk.el); root.append(panel, count);
    // The clock on her desk is running up to ten past three.
    const tell = () => { const m = 3 * 60 + 10 - (timed ? Math.ceil(left / 60) : 4); P.clock?.set(Math.floor(m / 60), m % 60); count.textContent = time(); talk.tick(time()); };
    const kneel = () => { if (down || R.over) return; down = true; C.release(); C.walk = C.look = false; panel.classList.add('up'); count.hidden = true; R.side.classList.add('off'); S.clear(); talk.start(); aim(); };
    const aim = () => { const part = panel.offsetHeight / (V.box.clientHeight || 1); look = -0.34 - Math.atan(Math.min(0.72, part) * Math.tan(cam.fov / 2)); };
    const away = () => { if (!down) return; down = false; C.walk = C.look = true; cam.pitch = -0.15; panel.classList.remove('up'); count.hidden = false; R.side.classList.remove('off'); back = 1; };
    const keepShut = btn('KEEP IT SHUT', () => { talk.stop(); end({ shut: true, sent: [] }, 'You kept it shut.'); }, { cls: 'pixel' }); keepShut.dataset.dwell = 'no'; R.side.append(keepShut);
    const iv = timed ? setInterval(() => { if (!root.isConnected) { clearInterval(iv); return; } if (document.hidden || modalOpen() || talk.last) return; left -= 1; tell(); if (left % 20 === 0) drone.thump(left < 60 ? 0.6 : 0.35); if (left <= 0) { talk.stop(); end({ shut: true, sent: [] }, 'You didn’t open it.'); } }, 1000) : 0;
    V.onEnd(() => { clearInterval(iv); talk.stop(); }); snd.ready('knock', 'key', 'slide', 'floor', 'lid');

    // She gets up off the floor and opens it, or it opens. Somebody's there, or there's only the black, and it comes in.
    // (If the 3D is lost in the middle of it, the rest still happens.)
    const open = async (dark, done) => {
      R.over = true; C.walk = C.look = false; C.release(); S.clear(); R.keys.remove(); R.side.remove(); C.pad.remove(); count.remove();
      opened = { at: performance.now(), k: 0, dark, eaten: 0, from: { ...cam } }; await sleep(calm ? 500 : 1500); if (!root.isConnected) return; snd.play('lid', { v: 0.7 }); opened.t0 = performance.now();
      if (!dark) { await sleep(3000); if (!root.isConnected) return; root.classList.add('k3-black'); await sleep(500); V.close(); clear(io.stage); done(); return; }
      drone.duck(0, 2); snd.hush(0, 2.4); await sleep(3300); if (!root.isConnected) return;
      await swallow(onPage(cam, V.cv, P.leaves.at), { secs: gentle() ? 5 : 13, each: (k) => { opened.eaten = k; } });
      if (!root.isConnected) { letGo(); return; } V.close(); clear(io.stage); drone.cut(); await sleep(2600); snd.hush(1, 0.5); drone.duck(1, 0.5); done();
    };
    let knock = 14; let told = 0; const base = under.light.i;
    V.loop((dt, now) => {
      if (opened) {
        // On her feet, in front of it.
        const o = opened; const u = calm ? 1 : ease((now - o.at) / 1500); cam.x = o.from.x + (0 - o.from.x) * u; cam.y = o.from.y + (1.5 - o.from.y) * u; cam.z = o.from.z + (0.42 - o.from.z) * u; cam.yaw = wrap(o.from.yaw + wrap(Math.PI - o.from.yaw) * u); cam.pitch = o.from.pitch + (-0.12 - o.from.pitch) * u;
        if (o.t0) { o.k = ease((now - o.t0) / 2900); P.leaves.open(o.k, !o.dark); under.who.set(false); under.strip.on = false; if (o.dark) under.light.i = base * Math.max(0, 1 - o.k * 3); else Object.assign(under.light, { y: 1.3, z: P.door.z - 0.5, i: base + 5 * o.k, k: 0.4 }); if (o.dark) for (const l of P.lights) if (l !== under.light) { l.i0 ??= l.i; l.i = l.i0 * (1 - 0.35 * o.k - 0.6 * o.eaten); } }
        G.frame(R.scene, now); return;
      }
      if (!down) R.step(dt, now);
      if (R.up && !R.over) {
        if (back > 0) { back -= dt * 1.4; cam.z -= dt * 1.35; cam.x *= 1 - dt; }
        // Down on the floor, looking at the gap, in what the labels leave of the view.
        if (down) { const q = 1 - Math.exp(-dt * 5); cam.x += (0.02 - cam.x) * q; cam.z += (1.02 - cam.z) * q; cam.y += (0.62 - cam.y) * q; cam.yaw = wrap(cam.yaw + wrap(Math.PI - cam.yaw) * q); cam.pitch += (look - cam.pitch) * q; }
        if (!down && back <= 0) { if (dist(cam, P.door.x, P.door.z) < 1.2) kneel(); else { R.look(spec.sees); keepShut.hidden = talk.last || !(dist(cam, P.bedAt.x, P.bedAt.z + 0.7) < 1.35); } }
      }
      // Whoever it is knocks again, if she's kept waiting.
      const d = dist(cam, P.door.x, P.door.z); knock -= dt;
      if (knock <= 0 && !R.over) { knock = 16 + Math.random() * 9; if (there >= 0 && there < 3 && !talk.busy) snd.knock(2 + there % 2, { v: clamp(1.1 - d * 0.14, 0.35, 1) * (down ? 0.6 : 1), pan: panOf(bearing(cam, P.door.x, P.door.z)), far: d > 3 }); }
      if (!down && !R.over && S.quiet > 11000 && now - told > 13000) { told = now; S.say(there < 0 ? talk.state() : there === 3 ? 'They’re your boots.' : !R.up ? 'There’s somebody at the door.' : 'You can see somebody’s feet under the door.'); }
      const g = dip ? clamp(Math.abs(now - dip - 520) / 380 - 0.25, 0.04, 1) : 1; const f = (there >= 0 ? 0.84 : 1) * g;
      under.light.i = base * (hand ? 1 + 2.2 * ease((now - hand) / 1200) : f); under.strip.gain = 0.8 * under.light.i / base;
      G.frame(R.scene, now);
    });
    G.warm(R.scene); tell(); talk.begin();
    if (window.WFS?.test) window.WFS.walk = { cam, P, C, V, scene: R.scene, R, kneel, away, talk, voices: spec.voices, getUp: R.getUp, door: true, get there() { return there; }, get opened() { return opened; } };
  });
}
