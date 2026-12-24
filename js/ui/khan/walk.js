// The horror's 3D, outside in the snow (Agnes Khan; docs/khan/HORROR2.md §3, docs/khan/HORROR3.md). gl.js
// draws, places.js has the places, view.js has the keys and the camera, and rooms.js is everything indoors.
//
//   walkWidget(io, spec)     the village, nights 12 to 14 → { looks, caught, turned, inside }
//   pictureWidget(io, spec)  the church picture, once it's finished coming up → null
//   churchShot()             what church.png is made of, if she took that picture in this session
//   reel(canvas, spec)       the moving picture in a training tape → { start, stop, set } or null
//
// Without WebGL each widget hands over to spec.fallback(io, spec), and reel gives null. Anybody in here is a
// flat black rectangle that faces you and doesn't make a sound. Everything else goes quiet when one's near.
// Gentler horror is the same places with nobody who can reach you, and nothing jumps out.
import { h, clear, btn, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { still } from './shimmer.js';
import { stage } from './nights.js';
import { photo, W as PW, H as PH } from './picture.js';
import { create3d, mat4 } from './gl.js';
import { textures, village, dorm, corridor, gate, canteen, home, oneDoor, person, mesh, THINGS, SPOT } from './places.js';
import { gentle, TAU, wrap, clamp, ease, bearing, dist, panOf, supported3d, open3d, controls, sayer, fullscreen, coarse, keysLine, unstick, free, hush, loud } from './view.js';

// ───────────────────────── the village ─────────────────────────
const HINT = {
  pump: ['Something’s clanking', 'It’s a handle, going up and down.'], house: ['There’s a light', 'It’s a small one, low down.'], church: ['You’re being pulled by the sleeve', 'They want you to look at the window.'],
};
const NEAR = { pump: 6, house: 8.5, church: 8.5 };
const FLASH = { pump: 0.8, house: 0.75, church: 0.03 };
const PIC = { pump: 'A picture of a water pump in the snow, with footprints and buckets all around it.', house: 'A picture of a house with a lamp on in the window.', church: 'A picture of a church on fire, from outside. There’s something in the window.' };
// On the church night, in seconds since the picture: when she's behind you, when you're told that you can't hear
// yourself, when Eejee goes around there, when they ask you to look, and when you're taken away.
const HER = { comes: 9, feet: 14, light: 20, says: 28, ends: 95 };
let shots = null; // the church window: { then, fire, out }
// Taken by the light of the fire and nothing else, from a few steps further back.
const burnt = (G, sc, P, c) => { const x = c.x - Math.sin(c.yaw) * 2.6; const z = c.z + Math.cos(c.yaw) * 2.6; return G.shot({ ...sc, hand: null, cam: { ...c, x, z, y: P.ground(x, z) + 1.5, pitch: 0.17 } }, PW, PH, { flash: 0.02 }); };
export const churchShot = () => shots?.out || null;

export function walkWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve({ looks: 0, caught: false }));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w');
    const V = open3d('The village at night, in the snow.');
    if (!V) { resolve(instead()); return; }
    const { G } = V; const { id } = spec; const P = village(G, { id });
    const who = spec.follow === true ? (id === 'church' ? 'man' : 'child') : spec.follow || null;
    const again = spec.again || 0;
    const cam = { x: SPOT.start[0], y: 1.5, z: SPOT.start[1], yaw: 0.13, pitch: -0.04, roll: 0, fov: 1.12 };
    const S = sayer(); const calm = still(); if (id === 'church') shots = null;
    const once = {}; const say1 = (k, t, o) => { if (!once[k]) { once[k] = 1; S.say(t, o); } };
    let looks = 0; let busy = false; let over = false; let held = 0; let lampK = 1; let flash = 0; let roam = null; let play = null;
    const C = controls(V, cam, { press: { KeyF: () => snap() } });
    const look = btn('TAKE A PICTURE', () => { look.blur(); snap(); }, { cls: 'pixel' });
    const hold = h('div.k3-photo'); const finder = h('div.k3-finder', { 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'));
    const keys = keysLine(coarse() ? [['', 'Drag to look around']] : [['W A S D', 'walk'], ['mouse', 'look'], ['shift', 'faster'], ['F', 'take a picture'], ...(who === 'man' && !gentle() ? [['', 'He stands still in the light']] : [])]);
    root.append(V.box, finder, S.el, hold, keys, h('div.k3-btns', look, fullscreen(V)), C.pad);
    setTimeout(() => keys.classList.add('gone'), who === 'man' ? 14000 : 10000);

    const engine = id === 'pump' ? null : snd.loop('engine', { v: 0.1, pan: 0 }); const wind = snd.loop('wind', { v: 0.13 });
    V.onEnd(() => { engine?.stop(0.5); wind.stop(0.5); });
    snd.ready('snow', 'shutter', ...(id === 'pump' ? ['pump'] : id === 'house' ? ['slam', 'bare'] : [])); if (id === 'church' && !gentle()) snd.ready('scream', 'glitch');
    V.lost = () => { if (!over) { over = true; resolve(instead()); } };
    const finish = (res) => { if (over) return; over = true; V.close(); clear(io.stage); resolve({ looks, caught: false, ...res }); };
    const black = async (res, ms = 900) => { if (over) return; busy = true; C.walk = C.look = false; C.release(); root.classList.add('k3-black'); await sleep(ms); finish(res); };

    // Her feet. She's got one boot on the first night, and none after that.
    const boots = G.prints(420, 'boot'); const bare = G.prints(700, 'bare'); const feet = [id === 'pump' ? boots : bare, bare];
    const small = who === 'child' ? G.prints(500, 'bare') : null;
    // The man, with a lamp that's lit. The child. The one a long way off on the first night, or behind you on the last.
    const M = who === 'man' ? person(G, { w: 0.74, h: 1.95 }) : null; const K = id === 'house' ? person(G, { w: 0.36, h: 1.08, on: false }) : null; const far = id === 'pump' ? person(G, { w: 0.66, h: 1.85, on: false }) : null; const her = id === 'church' ? person(G, { w: 0.62, h: 1.75, on: false }) : null;
    const him = M ? { x: -5, z: again ? 40 : 30, side: 1, turnT: 0, light: { x: 0, y: 1.1, z: 0, i: 0, k: 0.3 } } : null; let lamp = null;
    if (M) { const m = mesh(); m.box('glow', 0, 0, 0, 0.11, 0.16, 0.11, { faces: 'nsewtb' }); m.box('iron', 0, 0.1, 0, 0.13, 0.03, 0.13, { sh: 2 }); m.box('iron', 0, -0.1, 0, 0.13, 0.03, 0.13, { sh: 2 }); lamp = G.mesh(m); }
    const scene = { items: [...P.items, boots, bare, ...[small, M, lamp, K, far, her].filter(Boolean)], lights: him ? [him.light, ...P.lights] : P.lights, env: P.env, cam, hand: { x: 0, y: 1, z: 0, i: 1.4 } };
    G.warm(scene);

    // ── what she can tell ──
    const marks = (spec.marks || []).map(([, , t]) => { const k = THINGS.find(([re]) => re.test(t)); return k ? { t, x: k[1], z: k[2], r: k[3], look: k[4], seen: false } : null; }).filter(Boolean);
    const facing = () => Math.abs(bearing(cam, P.aim[0], P.aim[1]));
    // The window side of it: the back of the church, the front of the house.
    const outside = () => { if (id === 'pump') return true; const [a, b] = P.aim; const [c, d] = P.stand; return (cam.x - a) * (c - a) + (cam.z - b) * (d - b) > 0; };
    const right = () => !roam && dist(cam, ...P.aim) < NEAR[id] && dist(cam, ...P.aim) > 0.7 && facing() < 0.52 && outside();
    const where = () => {
      const behind = !outside() && dist(cam, ...P.aim) < 16; const [x, z] = behind || (id === 'church' && dist(cam, ...P.aim) > 12) ? P.stand : P.aim;
      const b = bearing(cam, x, z); const a = Math.abs(b); const d = dist(cam, ...P.aim);
      if (right()) return `It’s right in front of you. ${spec.name}.`;
      const way = a < 0.6 ? 'straight ahead' : a > 2.4 ? 'behind you' : b < 0 ? 'to your left' : 'to your right';
      const [long, near] = HINT[id];
      return d < 14 && !behind ? `${long}, ${id === 'church' ? '' : 'very close, '}${way}. ${near}` : `${long}, ${way}.`;
    };

    // ── Eejee's light ──
    // It's what keeps him where he is. It dips, and then it's out for a few seconds, and then it's back.
    const dark = { phase: 'on', t: 0, next: 0, k: 1, n: 0 };
    const blink = (secs = 0.45) => { if (dark.phase === 'on') { dark.phase = 'out'; dark.t = secs; } };
    const lightStep = (dt) => {
      if (dark.phase === 'on') { dark.k += (1 - dark.k) * (1 - Math.exp(-dt * 11)); if (dark.next > 0 && !busy && !him?.gone) { dark.next -= dt; if (dark.next <= 0) { dark.phase = 'going'; dark.t = 0.95; } } return; }
      dark.t -= dt;
      if (dark.phase === 'going') { dark.k = calm ? 0.4 + dark.t * 0.5 : [0.18, 0.75, 0.45][Math.min(2, Math.max(0, Math.floor(dark.t / 0.32)))]; if (dark.t <= 0) { dark.phase = 'out'; dark.t = gentle() ? 1.6 : 2.2 + Math.random() * 1.2; if (!dark.n++) S.say('Eejee’s light has gone out.'); } } else { dark.k = 0.02; if (dark.t <= 0) { dark.phase = 'on'; dark.next = 9 + Math.random() * 7; } }
    };
    const isLit = () => dark.phase !== 'out';

    // ── the camera ──
    const seesHim = () => him && !him.gone && dist(cam, him.x, him.z) < 26 && Math.abs(bearing(cam, him.x, him.z)) < 0.75;
    const wrong = () => {
      if (seesHim()) return 'It’s snow. He isn’t in it.';
      // What they sent her for, but not a picture of it that's any use.
      if (facing() < 0.6 && dist(cam, ...P.aim) < 16) return !outside() ? (id === 'church' ? 'It’s the wrong side of it. They’re pulling you around to the back.' : 'It’s the wrong side. You can’t see the window from here.') : dist(cam, ...P.aim) < 1 ? 'You’re too close to it.' : 'It’s too far away. You can’t make it out.';
      for (const t of [0.8, 2, 3.5, 5]) {
        const f = { x: cam.x + Math.sin(cam.yaw) * t, z: cam.z - Math.cos(cam.yaw) * t };
        if (dist(f, ...SPOT.door) < 1.3) return id === 'church' ? 'It’s only the table.' : 'It’s only the church door.';
        if (dist(f, ...SPOT.house) < 3.6) return 'It’s only the house.';
        if (dist(f, ...SPOT.pump) < 1.5) return 'It’s only the pump.';
        if (P.walls.some((w) => dist(f, w.x, w.z) < 1.1)) return 'It’s somebody’s wall.';
      }
      return 'It’s snow.';
    };
    // People don't come out on it.
    const nobody = (fn) => { const list = [M, lamp, K, far].filter(Boolean); const was = list.map((x) => x.on); for (const x of list) x.on = false; const i = him?.light.i; if (him) him.light.i = 0; try { return fn(); } finally { list.forEach((x, k) => { x.on = was[k]; }); if (him) him.light.i = i; } };
    const expose = (c, f) => G.shot({ ...scene, cam: c }, PW, PH, { flash: f });
    async function snap() {
      if (busy || over || roam || !V.alive) return;
      busy = true; looks += 1; look.disabled = true; C.walk = false;
      const hit = right(); const line = hit ? '' : wrong(); const at = { ...cam, roll: 0, fov: 1.02 };
      snd.play('shutter', { v: 0.8 }); if (!calm && !gentle()) flash = 1;
      const lum = nobody(() => (hit ? P.then(() => expose(at, FLASH[id])) : expose(at, 0.9)));
      const pic = photo(lum, hit ? PIC[id] : 'A picture of snow.');
      clear(hold); hold.append(pic.el); root.classList.add('holding'); held = 1;
      S.clear(); S.say('You wait for it to come up.', { ms: 4200 });
      if (hit && him) { him.gone = true; loud(1.5); }
      // What it turns into, and what's in the file. Both taken now, from right here, while she's looking at the card.
      if (hit && id === 'church') setTimeout(() => { if (V.alive && !roam) keep(at, lum); }, 900);
      await pic.develop(0, hit && spec.close ? 0.62 : 1, hit ? 5200 : 2200);
      if (over || !V.alive) return;
      if (hit) { await sleep(1700); if (over || !V.alive) return; held = 0; root.classList.remove('holding'); look.remove(); finder.remove(); S.clear(); after(); return; }
      S.say(line); held = 0; busy = false; look.disabled = false; C.walk = true;
      setTimeout(() => { if (!busy) root.classList.remove('holding'); }, 1500);
    }
    const keep = (at, then) => {
      const [wx, , wz] = P.window.at; const a = Math.atan2(wx - at.x, -(wz - at.z)); const c = { ...at, yaw: a, pitch: 0.03 };
      const d = Math.min(2.5, dist(c, wx, wz) - 1); const x = c.x + Math.sin(a + 0.13) * d; const z = c.z - Math.cos(a + 0.13) * d;
      const fire = nobody(() => P.burning(() => burnt(G, scene, P, c)));
      const was = [her.on, her.face]; her.on = true; her.face = [x, P.ground(x, z) - 0.05, z]; const out = nobody(() => P.empty(() => expose(c, 0.9))); [her.on, her.face] = was;
      shots = { then, fire, out };
    };

    // ── after the picture ──
    // At the pump they let you look around a little, and then you're pulled back. At the house your legs go to the door by
    // themselves. On the last night nobody pulls.
    function after() {
      busy = false; C.walk = C.look = true; roam = { t: 0 }; P.stay();
      S.say({ pump: 'The buckets are really here. So are the footprints.', house: 'The front door’s open.', church: 'It’s on fire in the picture. It isn’t when you look up.' }[id], { ms: 6000 }); if (id === 'church') setTimeout(() => { if (V.alive && !over && !roam.turned) S.say('You put it inside your shirt.'); }, 4200);
    }
    // Somewhere she can stand, that isn't in anything, `d` meters off on that bearing.
    const spotAt = (b, d) => { const a = cam.yaw + b; const x = cam.x + Math.sin(a) * d; const z = cam.z - Math.cos(a) * d; const [x0, x1, z0, z1] = P.bounds; return x > x0 && x < x1 && z > z0 && z < z1 && free(x, z, P.walls, 0.3) ? [x, P.ground(x, z) - 0.03, z] : null; };
    const roamStep = (dt) => {
      const t = roam.t += dt;
      if (id === 'pump') {
        if (!far.on && !roam.gone && t > 4) for (const b of [1.3, -1.3, 1.7, -1.7, 1, -1]) { const p = spotAt(b, 15); if (p) { far.face = p; far.on = true; break; } }
        if (far.on) {
          const b = Math.abs(bearing(cam, far.face[0], far.face[2])); const d = dist(cam, far.face[0], far.face[2]);
          if (b < 0.55) { roam.seen = (roam.seen || 0) + dt; say1('far', 'There’s somebody over there.'); }
          if (roam.seen > 7 || (d < 8 && b < 0.9)) { blink(); far.on = false; roam.gone = true; setTimeout(() => { if (V.alive && !over) S.say('There’s nobody over there.'); }, 1400); }
        }
        if (t > 30 && !roam.end) { roam.end = 1; S.say('They’re pulling you back.'); setTimeout(() => black({}), 1700); }
      } else if (id === 'house') {
        const { x, z } = P.doorstep; const d = dist(cam, x, z);
        if (t > 2.4 && !legs.on) { legs.on = true; S.say('Your legs have started walking.', { ms: 4200 }); }
        if (legs.pull > 1.2) say1('pull', 'You pull back. They’re still going, only slower.');
        if (d < 3.4) say1('lamp', 'The lamp’s gone out.'); if (once.lamp && P.lit()) { snd.play('switch', { v: 0.7 }); P.out(); }
        if (legs.on && !roam.end && (d < 0.62 || t > 60)) { roam.end = 1; goIn(); }
      } else herStep(t, dt);
    };

    // ── the front door ──
    // Whichever way she's trying to go. Pulling away from it makes it take longer.
    const legs = { on: false, pull: 0, side: 1, turn: 0 };
    const march = (c, dt) => {
      const { x, z } = P.doorstep; const d = dist(cam, x, z); const to = Math.atan2(x - cam.x, -(z - cam.z)); let go = to;
      if (d > 1.6) for (const a of [0, 0.5, 1, 1.5, 2.1, -0.6, -1.2]) { const y = to + a * legs.side; if (free(cam.x + Math.sin(y) * 0.8, cam.z - Math.cos(y) * 0.8, P.walls, 0.3)) { go = y; break; } if (a === 2.1) legs.side *= -1; }
      const away = c.f || c.s ? -(Math.sin(cam.yaw) * c.f + Math.cos(cam.yaw) * c.s) * Math.sin(to) - (-Math.cos(cam.yaw) * c.f + Math.sin(cam.yaw) * c.s) * -Math.cos(to) : 0;
      const k = clamp(away / (Math.hypot(c.f, c.s) || 1), 0, 1); legs.pull += k * dt; const v = 0.95 - 0.62 * k;
      if (!c.turn && !calm) cam.yaw = wrap(cam.yaw + clamp(wrap(to - cam.yaw), -0.6, 0.6) * dt * 0.7);
      return [Math.sin(go) * v, -Math.cos(go) * v];
    };
    const goIn = async () => {
      busy = true; C.walk = C.look = false; C.release(); S.clear(); const from = { x: cam.x, z: cam.z, yaw: cam.yaw }; const t0 = performance.now(); const { x, z } = P.doorstep; const yaw = Math.PI / 2;
      grab = (now) => { const k = ease((now - t0) / 1500); cam.x = from.x + (x + 1.3 - from.x) * k; cam.z = from.z + (z - from.z) * k; cam.yaw = from.yaw + wrap(yaw - from.yaw) * Math.min(1, k * 1.6); };
      snd.play('floor', { v: 0.7, at: 0.45 }); snd.play('floor', { v: 0.7, at: 0.95, rate: 0.95 }); await sleep(1350); if (over || !V.alive) return;
      P.shutBehind(); if (gentle()) snd.play('lid', { v: 0.8 }); else snd.play('slam', { v: 1.1 }); root.classList.add('k3-black', 'k3-now'); await sleep(1500); finish({ inside: true });
    };

    // ── behind you ──
    // She's put behind you, and that's where she stays, so any way that you turn around you'll come to her. If you
    // walk off and leave her there, she's behind you again as soon as you've stopped turning.
    const comeBehind = () => { for (const d of [3.2, 2.7, 2.2, 1.8, 4.2]) for (const a of [0, 0.45, -0.45, 0.9, -0.9]) { const p = spotAt(Math.PI + a, d); if (p) { her.face = p; her.on = true; return; } } };
    const herStep = (t, dt) => {
      if (t > 7) say1('gone', 'You can’t see his lamp anywhere.');
      const turning = Math.abs(wrap(cam.yaw - (roam.yaw ?? cam.yaw))) > dt * 0.3; roam.yaw = cam.yaw; roam.level = turning ? 0 : (roam.level || 0) + dt;
      if (t < HER.comes) return;
      if (!her.on) comeBehind(); roam.there = (roam.there || 0) + dt;
      let b = Math.abs(bearing(cam, her.face[0], her.face[2])); if (b > 1.6 && roam.level > 0.35 && dist(cam, her.face[0], her.face[2]) > 3.7) { comeBehind(); b = Math.PI; }
      if (!once.quiet) { say1('quiet', 'It’s gone quiet.'); snd.hush(0, 1.6); drone.duck(0, 1.6); }
      if (t > HER.feet) say1('feet', 'You can’t hear your own feet.');
      if (t > HER.light) say1('light', 'Eejee’s gone around behind you.');
      for (const [i, at] of [HER.says, HER.says + 20, HER.says + 42].entries()) if (t > at) say1(`turn${i}`, i ? 'Turn around.' : 'They want you to turn around.');
      if (her.on && roam.there > 0.6 && b < 0.8) { turned(); return; }
      if (t > HER.ends && !roam.end) { roam.end = 1; S.say('They’re pulling you back.'); setTimeout(() => { if (!roam.turned) black({ turned: false }); }, 1700); }
    };
    const turned = async () => {
      if (roam.turned || over) return; roam.turned = true; busy = true; C.walk = false;
      if (gentle()) { S.clear(); S.say('She’s behind you.'); await sleep(2600); C.look = false; loud(1); black({ turned: true }, 1400); return; }
      // The game hangs. The picture, the mouse, the clock and the sound all stop where they were.
      play = () => {}; C.look = false; S.clear(); document.body.classList.add('kw-hang'); V.onEnd(() => document.body.classList.remove('kw-hang'));
      snd.stuck(3); await sleep(3000); document.body.classList.remove('kw-hang');
      if (over || !V.alive) return;
      loud(0.01); drone.cut();
      await getsOut(V, scene, her, (f) => { play = f; });
      if (over) return; over = true; V.close(); clear(io.stage); resolve({ looks, caught: false, turned: true });
    };

    // ── somebody small ──
    const trail = []; let kid = 0; let kidAt = 0; const kidSeen = { on: 0, wait: 0, n: 0 };
    const kidStep = () => {
      const b = trail[trail.length - 4]; if (!b) return;
      kid += 1; const side = kid % 2 ? 1 : -1; const off = 0.42; // next to hers
      const x = b.x + Math.cos(b.yaw) * (off + side * 0.07); const z = b.z + Math.sin(b.yaw) * (off + side * 0.07);
      // They don't come while she's looking at where they'd be.
      if (Math.abs(bearing(cam, x, z)) > 0.9 || dist(cam, x, z) > 9) small.add(x, P.ground(x, z) + 0.03, z, b.yaw, 0.11, 0.23, side < 0, 0.9);
    };
    // If she looks around at the right moment there's somebody on the path, and then the light dips.
    const kidThere = (dt) => {
      if (roam) return; kidSeen.wait -= dt;
      if (!K.on) { const p = trail[trail.length - 14]; if (kidSeen.wait <= 0 && kidSeen.n < 3 && p && trail.length > 24 && Math.abs(bearing(cam, p.x, p.z)) > 1.3 && dist(cam, p.x, p.z) > 5.5) { K.face = [p.x, P.ground(p.x, p.z) - 0.02, p.z]; K.on = true; kidSeen.on = 0; } return; }
      const [x, , z] = K.face; const b = Math.abs(bearing(cam, x, z)); const d = dist(cam, x, z);
      if (b < 0.6) kidSeen.on += dt; else if (d > 11) { K.on = false; return; }
      if (kidSeen.on > 2.2 || (kidSeen.on && d < 4.5)) { blink(); K.on = false; kidSeen.n += 1; kidSeen.wait = 22; if (kidSeen.n === 1) setTimeout(() => { if (V.alive && !busy) S.say('Somebody small was standing on the path.'); }, 900); }
    };

    // ── the man with the lamp ──
    // He only moves when there's no light on him.
    const said = {}; let walked = 0; let moving = false;
    const never = () => gentle() || again >= 2; // asked every time: the setting can change halfway
    const him2 = (dt, now) => {
      const d = dist(cam, him.x, him.z); const b = bearing(cam, him.x, him.z); const out = !isLit();
      M.on = lamp.on = !him.gone; if (him.gone) { him.light.i = 0; return; }
      const seen = !out && d < 11 && Math.abs(b) < 1.3;
      let v = seen ? 0 : out ? 3.7 : d > 16 ? 2.3 : 1.25; v *= again ? 0.75 : 1; if ((out && d < 2.3) || (never() && d < 6.5)) v = 0;
      if (v > 0) {
        // Straight at her, around whatever's in the way.
        const to = Math.atan2(cam.x - him.x, -(cam.z - him.z)); let go = to; him.turnT -= dt;
        if (him.z < 10) { if (him.turnT <= 0) him.side = free(him.x + Math.sin(to + 0.7) * 1.1, him.z - Math.cos(to + 0.7) * 1.1, P.walls, 0.3) ? 1 : -1; for (const a of [0, 0.5, 1, 1.5, 2.1, -0.6, -1.2]) { const y = to + a * him.side; if (free(him.x + Math.sin(y) * 0.8, him.z - Math.cos(y) * 0.8, P.walls, 0.3)) { go = y; if (a) him.turnT = 1.6; break; } } }
        him.x += Math.sin(go) * v * dt; him.z -= Math.cos(go) * v * dt; if (him.z < 10) unstick(him, P.walls, 0.3, null);
      }
      const y = P.ground(him.x, him.z) - 0.03; M.face = [him.x, y, him.z];
      // The lamp's held out on one side of him, whichever side you're on.
      const a = Math.atan2(cam.x - him.x, cam.z - him.z); const lx = him.x + Math.cos(a) * 0.5 + Math.sin(a) * 0.06; const lz = him.z - Math.sin(a) * 0.5 + Math.cos(a) * 0.06; lamp.m = mat4.at(lx, y + 1.05, lz, a);
      Object.assign(him.light, { x: lx + Math.sin(a) * 0.12, y: y + 1.08, z: lz + Math.cos(a) * 0.12, i: 2.4 * (0.93 + 0.07 * Math.sin(now * 0.011)) });
      if (!said.a && d < 27 && walked > 4) { said.a = 1; dark.next = 8; S.say('There’s somebody out here with a lamp. He’s looking for who’s left.', { ms: 7000 }); }
      if (!said.b && dark.n && isLit() && d < 14) { said.b = 1; S.say('He’s nearer than he was. He moves when it’s dark.', { ms: 6500 }); } else if (!said.q && d < 7.5) { said.q = 1; S.say('It’s gone very quiet.'); } else if (!said.c && d < 4.2) { said.c = 1; S.say(Math.abs(b) > 1.2 ? 'He’s right behind you.' : 'He’s right there.', { cls: 'hi' }); }
      if (d > 11) said.c = 0; hush(d, 9, 2.6);
      G.fx.tear = !calm && !gentle() && d < 3.6 ? 0.1 * (1 - d / 3.6) : 0;
      if (d < 1.3 && !never()) caught();
    };
    // His lamp, in her face.
    const caught = async () => {
      if (over || him.gone || busy) return;
      busy = true; look.disabled = true; C.walk = C.look = false; C.release(); root.classList.remove('holding'); S.clear(); G.fx.tear = 0;
      const from = { yaw: cam.yaw, pitch: cam.pitch, i: him.light.i }; const t0 = performance.now(); him.held = true;
      grab = (now) => { const k = ease((now - t0) / 420); cam.yaw = from.yaw + wrap(Math.atan2(him.x - cam.x, -(him.z - cam.z)) - from.yaw) * k; cam.pitch = from.pitch * (1 - k); him.light.i = from.i + 9 * ease((now - t0 - 250) / 500); him.light.y = cam.y - 0.25 * (1 - k); };
      await sleep(1050);
      if (over || !V.alive) return;
      drone.cut(); root.classList.add('k3-black'); await sleep(350);
      finish({ caught: true });
    };
    let grab = null;

    // ── every frame ──
    let bob = 0; let stride = 0; let foot = 0; let vf = 0; let vs = 0; let clank = 0.4; let swing = 0; let tug = 5; let hint = 0; let ahead = 0; let wall = -9e9; let round = 0;
    V.loop((dt, now) => {
      if (play) { play(dt, now); return; }
      const c = C.read(); cam.yaw = wrap(cam.yaw + c.turn * dt * 1.9); const led = legs.on && !busy ? march(c, dt) : null;
      const sp = c.run ? 3.1 : 1.95; const n = Math.hypot(c.f, c.s) || 1; const k = 1 - Math.exp(-dt * 9);
      vf += (c.f / n * sp * (c.f < 0 ? 0.7 : 1) - vf) * k; vs += (c.s / n * sp * 0.85 - vs) * k; if (led) { vf = led[0] * Math.sin(cam.yaw) - led[1] * Math.cos(cam.yaw); vs = led[0] * Math.cos(cam.yaw) + led[1] * Math.sin(cam.yaw); }
      const p = { x: cam.x + (Math.sin(cam.yaw) * vf + Math.cos(cam.yaw) * vs) * dt, z: cam.z + (-Math.cos(cam.yaw) * vf + Math.sin(cam.yaw) * vs) * dt };
      if (unstick(p, P.walls, 0.29, P.bounds) && (c.f || c.s) && now - wall > 7000) { wall = now; S.say('A fence. You can’t get over it.'); }
      const went = Math.hypot(p.x - cam.x, p.z - cam.z); cam.x = p.x; cam.z = p.z; walked += went;
      const was = moving; moving = went / Math.max(dt, 1e-4) > 0.45;
      // Steps, and what they leave behind.
      stride += went; bob += went * 5.4;
      if (stride > (c.run ? 0.86 : 0.58)) {
        stride = 0; foot ^= 1; const s = foot ? 1 : -1; const yaw = Math.atan2(Math.sin(cam.yaw) * vf + Math.cos(cam.yaw) * vs, Math.cos(cam.yaw) * vf - Math.sin(cam.yaw) * vs);
        const x = cam.x + Math.cos(yaw) * 0.12 * s; const z = cam.z + Math.sin(yaw) * 0.12 * s; const boot = feet[foot] === boots;
        feet[foot].add(x, P.ground(x, z) + 0.03, z, yaw, boot ? 0.16 : 0.15, boot ? 0.37 : 0.33, s < 0);
        snd.play('snow', { v: c.run ? 0.75 : 0.6, pan: s * 0.12, rate: (boot ? 0.95 : 1.05) + Math.random() * 0.07 }); trail.push({ x: cam.x, z: cam.z, yaw }); if (trail.length > 60) trail.shift();
        if (who === 'child' && trail.length > 5 && !roam) kidAt = 0.3;
      }
      if (kidAt > 0) { kidAt -= dt; if (kidAt <= 0) kidStep(); }
      if (was && !moving && who === 'child' && trail.length > 5 && !roam) { setTimeout(kidStep, 380); setTimeout(kidStep, 860); if (walked > 12) setTimeout(() => { if (V.alive && !busy) say1('kid', 'There are small footprints next to yours. They stop when you do.', { ms: 6500 }); }, 1100); }
      if (K) kidThere(dt);
      cam.y = P.ground(cam.x, cam.z) + 1.5 + (calm ? 0 : Math.sin(bob) * 0.028); cam.roll = calm ? 0 : Math.sin(bob * 0.5) * 0.005;
      // Eejee's on her left, and they're the only light there is. When she's got somebody behind her, that's where they go.
      lampK += ((held ? 0.3 : 1) - lampK) * (1 - Math.exp(-dt * 2.2)); flash = Math.max(0, flash - dt * 3.4); lightStep(dt);
      const back = her?.on && roam?.t > HER.light; round += ((back ? 1 : 0) - round) * (1 - Math.exp(-dt * 1.3));
      const lx = cam.x - Math.cos(cam.yaw) * 0.52 + Math.sin(cam.yaw) * 0.15; const lz = cam.z - Math.sin(cam.yaw) * 0.52 - Math.cos(cam.yaw) * 0.15; const [ex, ez] = back ? [cam.x + (her.face[0] - cam.x) * 0.42, cam.z + (her.face[2] - cam.z) * 0.42] : [lx, lz];
      Object.assign(scene.hand, { x: lx + (ex - lx) * round, y: cam.y - 0.42, z: lz + (ez - lz) * round, i: (1.42 + 0.08 * Math.sin(now * 0.0017) + 0.05 * Math.sin(now * 0.0071)) * lampK * dark.k * (1 - 0.5 * ahead) + flash * 2 });
      // By the church they go on ahead, and wait under the window.
      if (id === 'church') { const da = dist(cam, ...P.aim); const go = !roam && !busy && !him?.held && da < 17 && outside(); ahead += ((go ? 1 : 0) - ahead) * (1 - Math.exp(-dt * 1.6)); P.winLight.i = 2.1 * ahead * dark.k * (0.94 + 0.06 * Math.sin(now * 0.0031)); if (!roam && !busy) { if (dist(cam, ...SPOT.church) < 15) say1('whole', 'It’s the church. There’s nothing wrong with it.', { ms: 6000 }); if (go && da < 14 && S.quiet > 2600) say1('ahead', 'Eejee’s gone on ahead. They’re waiting under the window.', { ms: 6000 }); } }
      // The handle goes up and down until she's nearly there.
      const dp = dist(cam, P.pumpAt[0], P.pumpAt[2]); const bp = bearing(cam, P.pumpAt[0], P.pumpAt[2]);
      if (id === 'pump' && !roam) { clank -= dt; if (clank <= 0 && dp > 4.5) { clank = 3.2; swing = 1; snd.play('pump', { v: clamp(2.4 / (1 + dp * 0.13), 0.12, 0.9), pan: panOf(bp), far: dp > 22 }); } }
      swing = Math.max(0, swing - dt / 1.7); P.handle.m = mat4.at(P.pumpAt[0] - 0.05, P.pumpAt[1], P.pumpAt[2], 0, 0, Math.sin(ease(1 - swing) * TAU) * 0.34 * (swing > 0 ? 1 : 0));
      if (engine) { const e = dist(cam, -2, 28); engine.set({ v: clamp((id === 'church' ? 11 : 6) / (12 + e), 0.05, 0.5), pan: panOf(bearing(cam, -2, 28)) }); }
      // Somebody's got hold of her sleeve.
      if (id === 'church' && !calm && !busy && !roam) { tug -= dt; if (tug <= 0) tug = 6.5; if (tug < 0.7 && !right()) { const [x, z] = P.stand; cam.yaw = wrap(cam.yaw + clamp(bearing(cam, x, z), -1, 1) * Math.sin((0.7 - tug) / 0.7 * Math.PI) * dt * 0.28); } }
      if (him && !grab) him2(dt, now);
      grab?.(now);
      if (roam && !busy && !over) roamStep(dt);
      if (!busy && !over) {
        for (const m of marks) if (!m.seen && dist(cam, m.x, m.z) < m.r && (!m.look || Math.abs(bearing(cam, m.x, m.z)) < 0.7) && S.quiet > 900 && !(roam && id === 'church')) { m.seen = true; hint = now; S.say(m.t); }
        const close = right(); look.classList.toggle('on', close); if (!roam) { finder.classList.toggle('near', dist(cam, ...P.aim) < 15 && facing() < 0.75 && outside()); finder.classList.toggle('on', close); }
        if (!roam && (now - hint > (close ? 6000 : 13000) && S.quiet > 6200 || (close && !said.there))) { hint = now; if (close) said.there = 1; S.say(where()); }
      }
      if (!play) G.frame(scene, now);
    });
    S.say(id === 'church' ? 'The door’s gone. It’s only the table now.' : where(), { ms: 7000 }); if (id === 'church') setTimeout(() => { if (V.alive && !over && !roam && !busy) S.say(where()); }, 6000);
    // For the tests, which walk around in it.
    if (window.WFS?.test) window.WFS.walk = { cam, him, her, P, C, snap, right, where, V, scene, dark, legs, get roam() { return roam; } };
  });
}

// ───────────────────────── the scare ─────────────────────────
// The game comes back, and she's nearer, and nearer again, and then the card fails to draw everything else.
async function getsOut(V, sc, her, run) {
  const { G } = V; const frame = document.getElementById('frame') || document.body; const bar = frame.querySelector('#topbar'); const calm = still(); const { cam } = sc;
  const stageEl = document.getElementById('stage'); const kept = [frame, bar].filter(Boolean).map((el) => [el, el.getAttribute('style')]);
  const over = h('div.kh-scare.k3-out', { 'aria-hidden': 'true' }, V.box); const SECS = 2.5;
  try {
    const a = frame.getBoundingClientRect(); const b = stageEl?.getBoundingClientRect() || a; const top = Math.max(0, b.top - a.top);
    G.box = { w: Math.ceil(a.width), h: Math.ceil(a.height) }; over.style.clipPath = `inset(${top}px 0 0 0)`; frame.append(over);
    const [hx, hy, hz] = her.face; const yaw = Math.atan2(hx - cam.x, -(hz - cam.z)); const far = dist(cam, hx, hz); const from = { yaw: cam.yaw, pitch: cam.pitch };
    const put = (d) => { her.face = [cam.x + Math.sin(yaw) * d, hy + (d < 1 ? 0.12 : 0), cam.z - Math.cos(yaw) * d]; };
    snd.scream(SECS);
    await new Promise((done) => {
      const t0 = performance.now(); let page = -1; let out = false;
      const end = () => { if (out) return; out = true; clearTimeout(cut); run(() => {}); done(); };
      const cut = setTimeout(end, SECS * 1000 + 300); V.onEnd(end);
      run((dt, now) => {
        const t = (now - t0) / 1000; if (t >= SECS) { end(); return; }
        put(calm ? Math.min(far, 1.5) : t < 0.34 ? far : t < 0.68 ? 1.7 : t < 1.02 ? 1.02 : 0.7);
        const q = ease(t / 0.3); cam.yaw = from.yaw + wrap(yaw - from.yaw) * q; cam.pitch = from.pitch * (1 - q);
        if (!calm) {
          cam.yaw += t > 1 ? Math.sin((t - 1) * 5) * 0.16 * ease((t - 1) / 0.5) : 0; cam.roll = t > 1.05 ? Math.sin((t - 1.05) * 4.2) * 0.13 : 0;
          G.fx.smear = t > 2.1 ? 2 : t > 0.68 ? 1 : 0; G.fx.shatter = t > 1.2 ? ease((t - 1.2) / 1.1) * 1.1 : 0; G.fx.tear = t > 0.34 ? clamp(0.14 + (t - 0.34) * 0.4, 0, 0.75) : 0;
          // The page goes with it: three changes a second, and one of them's the other way around.
          const n = Math.floor(t * 3); if (t > 1.02 && n !== page) { page = n; over.style.clipPath = 'none'; if (bar) bar.style.transform = `translate(${[-46, 88, -140, 30, 160][n % 5]}px, ${n * 3}px) skewX(${[14, -22, 31, -9, 18][n % 5]}deg)`; frame.style.transform = `translate(${[9, -16, 24, -7, 13][n % 5]}px, 0)`; over.style.left = `${[-22, 34, -9, 18, -40][n % 5]}px`; over.classList.toggle('neg', n === 5); }
        }
        G.frame(sc, now);
      });
    });
    over.classList.remove('neg'); over.classList.add('dark'); over.style.clipPath = 'none'; over.style.left = '0';
    await sleep(1100);
  } finally {
    G.fx.smear = G.fx.shatter = G.fx.tear = 0; over.remove(); for (const [el, st] of kept) { if (st == null) el.removeAttribute('style'); else el.setAttribute('style', st); }
  }
}

// ───────────────────────── the picture ─────────────────────────
// It finishes coming up in her hand. If she turned around, it isn't the one that she took.
export async function pictureWidget(io, spec) {
  if (supported3d() && !shots) { const V = open3d('A church window.'); if (V) { V.G.box = { w: 640, h: 400 }; const P = village(V.G, { id: 'church' }); const [x, z] = P.stand; const cam = { x, z, y: P.ground(x, z) + 1.5, yaw: P.window.yaw, pitch: 0.03, fov: 1.02 }; const sc = { items: P.items, lights: P.lights, env: P.env, cam, hand: { x: x - 0.5, y: 1.1, z, i: 1.4 } }; const take = (f) => V.G.shot(sc, PW, PH, { flash: f }); shots = { then: P.then(() => take(FLASH.church)), fire: P.burning(() => burnt(V.G, sc, P, cam)), out: P.empty(() => take(0.9)) }; V.close(); } }
  if (!shots) return spec.fallback ? spec.fallback(io, spec) : null;
  const root = stage(io, 'photo');
  const pic = photo(spec.fire ? shots.fire : shots.then, spec.fire ? 'A picture of a church on fire. Somebody’s halfway out of the window, holding up a lamp.' : PIC.church);
  root.append(h('div.kh-photo.big', pic.el));
  await pic.develop(spec.fire ? 0.3 : 0.62, 1, gentle() ? 2500 : spec.fire ? 6500 : 3500);
  if (!root.isConnected) return null;
  await io.waitAdvance('CONTINUE', true); clear(io.stage);
  return null;
}

// ───────────────────────── inside the tapes ─────────────────────────
// How far the middle of the television comes out toward you: the picture here, and the words over it in tape.js.
export const BULGE = 0.085;
const REELS = { corridor, gate, canteen, home, door: oneDoor, room: (G) => dorm(G, { gap: false, clock: false, otherBed: 'stripped' }) };
export function reel(canvas, spec) {
  if (!REELS[spec.place] || !supported3d()) return null;
  const G = create3d(canvas, textures); if (!G) return null;
  G.across = 360;
  const P = REELS[spec.place](G); const calm = still(); const cam = { ...P.cam }; const base = P.lights.map((l) => l.i);
  let now = { move: 'still', figure: null, secs: 0, ...spec };
  // A friend and somebody who isn't one look the same. That's what the tape says. One of them's standing nearer.
  const who = person(G, { w: 0.52, h: 1.62, on: false });
  const scene = { items: [...P.items, who], lights: P.lights, env: P.env, cam, hand: null };
  const stand = () => {
    who.on = !!(now.figure && P.girlAt); if (!who.on) return;
    const { x, z } = P.girlAt; if (now.figure === 'friend') { who.face = [x, 0, z]; return; }
    const d = Math.hypot(cam.x - x, cam.z - z) || 1; const k = clamp((d - 1.75) / d, 0, 1); who.face = [x + (cam.x - x) * k, 0, z + (cam.z - z) * k];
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
    // A tube that's going: never more than three changes in a second.
    const n = Math.floor(at * 2.5); const dip = Math.abs(Math.sin(n * 91.7) * 43758.5) % 1; P.lights.forEach((l, i) => { l.i = base[i] * (i === 0 && !calm && spec.place !== 'gate' && dip > 0.86 ? 0.55 : 1); });
    // The edges of an old tape shake a little, all of the time.
    G.fx.wobble = calm ? 0 : 0.7; G.fx.bulge = BULGE;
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
