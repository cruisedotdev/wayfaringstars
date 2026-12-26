// The race that goes indoors (Agnes Khan's horror; docs/khan/HORROR17.md). It starts on the academy's own course, at night and with the lights on, and she's missed the start. At the end of the back straight the rail
// goes left, through the open doors of the school, and it's the same race in there.
//
//   turfWidget(io, spec) → { place, of, pushed }      spec: { seed, runners, fallback }
//
// Her legs do the running, along what's in turf_course.js. The player steers, pushes, and slows down as far as standing still. Nothing on the way can stop her: a rail takes some of her speed, and so does a chair. Everybody else is
// always around the next corner. place: she's never passed anybody, and how hard she pushed decides if she's last anyway.
import { h, clear, btn, win } from '../../dom.js';
import { drone } from '../drone.js';
import { snd } from '../snd.js';
import { stage } from '../nights.js';
import { still } from '../shimmer.js';
import { open3d, controls, sayer, fullscreen, keysLine, coarse, supported3d, wrap, clamp, ease } from '../view.js';
import { course } from './turf_course.js';

const placeOf = (pushed) => (pushed > 0.72 ? 9 : pushed > 0.45 ? 10 : pushed > 0.2 ? 11 : 12);
// What the speakers say: how far it still is (or where, for the ones that go by a part of the school), and the line. ~ is how many meters there are to go.
const CALLS = [
  { at: 34, t: 'They’re all away but one.' }, { at: 78, t: 'Agnes Khan was tying her shoe.' }, { at: 215, t: 'They go down the back, and nobody wants to be in front.' },
  { on: 'corridor', n: 0, d: 6, t: 'They’re past the lockers with ~ to run.' }, { on: 'room', n: 0, d: -10, room: { classroom: 'Mind the desks.', music: 'Mind the piano.', science: 'Please don’t touch the jars.', library: 'Quiet in the library, please.' } }, { on: 'stairs', n: 0, d: -6, t: 'They take the stairs in single file.' },
  { on: 'corridor', n: 3, d: 12, t: 'There’s ~ to run, and it’s still anybody’s race.' }, { on: 'corridor', n: 5, d: 8, t: 'Agnes Khan’s got a lot to do from there.' }, { on: 'dorm', n: 0, d: 3, t: 'And the first of them’s home.' }, { on: 'dorm', n: 0, d: 21, t: 'We’re waiting for one more.' },
];

export function turfWidget(io, spec) {
  const instead = () => (spec.fallback ? spec.fallback(io, spec) : Promise.resolve({ place: 12, of: 12, pushed: 0 }));
  if (!supported3d()) return instead();
  return new Promise((resolve) => {
    const root = stage(io, 'k3w'); const V = open3d('A racecourse at night, from where she’s running. The rail goes on through a school.'); if (!V) { resolve(instead()); return; }
    const { G } = V; const calm = still(); const wet = (spec.seed >>> 3) % 2 === 1; const K = course(G, { seed: spec.seed || 1, wet }); const lane = K.parts[0].lane;
    const cam = { x: 0, y: 1.5, z: 0, yaw: 0, pitch: 0, roll: 0, fov: 1.15 }; const scene = { items: K.items, lights: [], env: K.env, cam, hand: null }; const S = sayer(); const call = h('div.k3-call.pixel', { 'aria-live': 'polite' });
    let s = 0; let lat = lane; let head = 0; let v = 0; let t = 0; let over = false; let foot = 0; let gone = 0; let hurt = 0; let wide = 0; let idle = 0; let home = 0; let pushed = 0; let went = 0; let rub = 0; let calm0 = 9; let callT = 0; let stood = 0; let pack = 60; const once = {};
    const say1 = (k, l, o) => { if (!once[k]) { once[k] = 1; S.say(l, o); } };
    const C = controls(V, cam); const keys = keysLine(coarse() ? [['▲', 'push'], ['▼', 'slow down, stop'], ['◀ ▶', 'left and right'], ['', 'Drag to look around']] : [['A D', 'left and right'], ['W', 'push'], ['S', 'slow down, stop'], ['mouse', 'look']]);
    const bed = btn('LIE DOWN', () => finish(), { cls: 'pixel' }); bed.hidden = true;
    root.append(V.box, call, S.el, keys, h('div.k3-btns', bed, fullscreen(V)), C.pad); V.lost = () => { if (!over) { over = true; resolve(instead()); } }; V.body.glance = false;
    snd.ready('hoof', 'pack', 'rush', 'railrattle', 'swing', 'puddle'); const air = snd.loop('rush', { v: 0.0001 }); const field = snd.loop('pack', { v: 0.0001 }); V.onEnd(() => { air.stop(0.4); field.stop(0.3); }); drone.set('empty', 3);
    const finish = () => { if (over) return; over = true; const p = went > 1 ? pushed / went : 0; root.classList.add('k3-black'); C.walk = C.look = false; setTimeout(() => { V.close(); clear(io.stage); resolve({ place: placeOf(p), of: 12, pushed: +p.toFixed(2) }); }, 1100); };

    // When each line's said: how far along that is.
    const nth = (kind, n) => K.parts.filter((p) => p.kind === kind)[n]; const calls = CALLS.map((c) => { if (!c.on) return { s: c.at, t: c.t }; const p = nth(c.on, c.n); return { s: p.s0 + c.d, t: c.room ? c.room[p.what] : c.t }; }).sort((a, b) => a.s - b.s).map((c) => ({ ...c, t: c.t.replace('~', String(Math.round((K.post - c.s) / 50) * 50)) })); let next = 0;
    // Where the others are: around the next corner, and when she's in the hall they're through the doors at the far end of it.
    const corners = K.parts.filter((p) => p.kind === 'room' || p.kind === 'hall').map((p) => (p.kind === 'hall' ? p.s1 + 4 : p.s0 + 12)); const others = () => { if (s < 172) return 205; if (s < K.parts[1].s1 - 40) return K.parts[1].s1 + 12; for (const c of corners) if (c > s + 9) return c + 6; return 1e4; };
    // Somewhere on the course, with her head where the player's turned it.
    const stand = () => { const p = K.at(s, lat); cam.x = p.x; cam.z = p.z; cam.y = 1.5 + K.height(s); };
    K.see(0); { const all = K.items.map((it) => it.on); for (const it of K.items) it.on = true; G.warm(scene); K.items.forEach((it, i) => { it.on = all[i]; }); } cam.yaw = K.at(0, 0).yaw; s = -1.0; stand();
    const look = () => { for (const l of K.lamps) { const d = Math.hypot(l.x - cam.x, l.z - cam.z) + Math.abs(l.y - cam.y) * 0.4; l.d0 = d / l.reach0; l.i0 ??= l.i; l.i = l.i0 * ease((l.reach0 - d) / (l.soft0 || 7)); l.away = !l.part.on; } scene.lights = K.lamps.filter((l) => !l.away && l.d0 < 1).sort((a, b) => a.d0 - b.d0).slice(0, 5); };

    V.loop((dt, now) => {
      if (over) { G.frame(scene, now); return; } t += dt; const c = C.read(); const part = K.find(s); const left = K.post - s;
      // How fast she wants to be. She runs by herself, she can be made to walk and to stand, and as soon as she's let go of she runs again.
      const push = c.f > 0 || c.run; let want = t < 1.6 ? 0 : c.f < 0 ? 0 : push ? 8.4 : 6.3; if (part.stairs) want *= part.stairs > 0 ? 0.68 : 0.82; if (hurt > 0) want = Math.min(want, 3.2); if (left < 22) want = Math.min(want, 5.4); if (left < 9) want = Math.min(want, 3.6); if (left < 3.4) want = Math.min(want, 2.4); if (home) want = 0; hurt -= dt;
      const brake = want < v; v += (want - v) * (1 - Math.exp(-dt * (c.f < 0 ? 1.5 : brake ? 2.6 : 1.5))); if (left < 1.2) v = Math.min(v, Math.max(0, (left + 0.42) * 1.8)); if (v < 0.12 && (want === 0 || left < 0)) v = 0; stood = v < 0.3 && t > 4 && !home ? stood + dt : 0;
      const w0 = K.at(s).yaw; s += v * dt; went += v * dt; if (push && c.f >= 0) pushed += v * dt; const w = K.at(s).yaw; const dy = wrap(w - w0);
      // In a bend she's carried to the outside of it, and the faster she goes, the more.
      wide += ((v > 0.5 ? -dy / Math.max(dt, 0.001) * v * 0.115 : 0) - wide) * (1 - Math.exp(-dt * 5)); const lim = K.lim(s); const from = lat; lat += (c.s * 2.3 * clamp(v / 3, 0, 1) - (-wide)) * dt; if (part.kind === 'dorm' || left < 6) lat += (0 - lat) * (1 - Math.exp(-dt * 0.9));
      if (Math.abs(lat) > lim) { const hit = Math.abs(from) < lim - 0.001 || Math.abs(lat) - lim > 0.02; const e = Math.sign(lat) * lim; const far = Math.abs(lat - e); lat = far > 0.02 ? lat + (e - lat) * (1 - Math.exp(-dt * 9)) : e; if (hit && Math.sign(c.s) === Math.sign(lat) && v > 3) { v *= 1 - dt * 0.9; rub -= dt; if (rub <= 0) { rub = 0.7; snd.play('railrattle', { v: 0.35, pan: Math.sign(lat) * 0.6 }); } } } else rub = 0;
      // What's lying around: it's kicked out of the way, and it costs her some of her speed.
      for (const o of K.things) { if (!o.hit && Math.abs(o.s - s) < o.r + 0.1 && Math.abs(o.lat - lat) < o.r && v > 0.4) { o.hit = true; hurt = 0.55; const y = K.at(s).yaw; const side = o.lat >= lat ? 1 : -1; o.vx = Math.sin(y) * v * 0.55 + Math.cos(y) * side * 1.7; o.vz = -Math.cos(y) * v * 0.55 + Math.sin(y) * side * 1.7; v *= 0.45; snd.play('scrape', { v: 0.5, pan: side * 0.3, rate: 1.25 }); say1('kick', 'You kick it out of the way.', { ms: 2600 }); } if (o.vx || o.vz) { const f = Math.exp(-dt * 3.4); o.vx *= f; o.vz *= f; if (Math.hypot(o.vx, o.vz) < 0.05) o.vx = o.vz = 0; o.x += o.vx * dt; o.z += o.vz * dt; const m = o.it.m.slice(); m[12] = o.x; m[14] = o.z; o.it.m = m; } }
      for (const p of K.pools) if (!p.hit && Math.abs(p.s - s) < p.r && Math.abs(p.lat - lat) < p.r * 0.8) { p.hit = true; snd.play('puddle', { v: 0.45 }); v *= 0.9; }

      // Her head stays where it's turned, and it comes back to the front by itself after a while.
      if (c.turn) cam.yaw += c.turn * dt * 2.4; head = wrap(cam.yaw - w0); idle = Math.abs(head - calm0) > 0.002 || c.turn ? 0 : idle + dt; if (idle > 1.5 && v > 2) { head *= Math.exp(-dt * 1.4); cam.pitch *= Math.exp(-dt * 1.4); } head = clamp(head, -2.9, 2.9); calm0 = head; cam.yaw = wrap(w + head); stand();
      cam.fov += (1.15 + (calm ? 0 : 0.06 * ease((v - 6.6) / 1.6)) - cam.fov) * (1 - Math.exp(-dt * 2));
      const run = clamp((v - 2) / 4, 0, 1); const stride = 0.75 + 1.8 * run; gone += v * dt; V.body.gait({ phase: Math.min(1, gone / stride), foot, speed: v, side: c.s * 1.6, run, soft: 0.4 }); if (gone > stride && v > 0.4) { gone = 0; foot ^= 1; V.body.fall({ foot, run, soft: 0.4 }); snd.play('hoof', { v: 0.2 + 0.22 * run, rate: 1 + foot * 0.06, pan: foot ? 0.06 : -0.06 }); }
      K.swing(s, dt); for (const d of K.doors) if (d.pushed === 1) { d.pushed = 2; if (v > 1) snd.play('swing', { v: 0.4, rate: 0.9 }); }

      // The wind, and everybody else. They're louder the closer she is to the corner that they've just gone around.
      air.set({ v: 0.34 * clamp(v / 8.4, 0, 1) ** 2 }); pack = others(); { const d = pack - s; const q = K.at(Math.min(pack, K.post)); const b = Math.atan2(q.x - cam.x, -(q.z - cam.z)) - cam.yaw; field.set({ v: d > 500 ? 0.0001 : 0.75 / (1 + (d / 26) ** 1.5), pan: clamp(Math.sin(b) * 0.7, -1, 1) }); }
      if (next < calls.length && s > calls[next].s && t > callT) { clear(call).append(h('span', calls[next].t)); call.classList.add('on'); callT = t + 4.4; next += 1; } else if (t > callT - 0.4) call.classList.remove('on');
      if (t > 7 && s > 24) say1('how', coarse() ? 'Hold ▲ and you’ll go faster. Hold ▼ and you’ll slow down, until you’re standing still.' : 'Hold W and you’ll go faster. Hold S and you’ll slow down, until you’re standing still.', { ms: 6000 }); if (stood > 5) say1('stood', 'Come on, legs. They’ll all have had their showers by the time I get there.', { cls: 'whisper' });
      // Past the post there's only her room. She can look around in there until she's had enough of it.
      if (left < -0.2 && v < 0.35 && !home) { home = t; bed.hidden = false; keys.classList.add('gone'); } if (home && t - home > 45 || t > 440) finish();
      K.see(s); K.env.fogK = K.air(s); look(); G.frame(scene, now);
    });
    setTimeout(() => keys.classList.add('gone'), 17000);
    if (window.WFS?.test) window.WFS.walk = { cam, C, V, K, scene, to: (q, l = 0) => { cam.yaw = wrap(cam.yaw + K.at(q).yaw - K.at(s).yaw); s = q; lat = l; }, get s() { return s; }, get v() { return v; }, get t() { return t; }, get lat() { return lat; }, set v(x) { v = x; }, get home() { return home; }, bed };
  });
}

// ───────────────────────── in words ─────────────────────────
const ROOMS = { classroom: 'It’s a classroom. The desks have been pushed up against the walls to make room, and some of them are standing on top of each other.', music: 'It’s the music room. They’ve got the piano into the corner, and the stands are all in a row.', science: 'It’s the science room. The jars are rattling on the shelf from all the feet that have just gone by.', library: 'It’s the library. There’s grass right up to the shelves, and somebody’s shoe has taken a piece out of it.' };
export function turfText(io, spec = {}) {
  return new Promise((resolve) => {
    const seed = spec.seed || 1; const wet = (seed >>> 3) % 2 === 1; const kinds = Object.keys(ROOMS); const a = kinds[seed % 4]; const b = kinds[(seed + 1 + (seed >>> 5) % 3) % 4]; const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THE RACE', [say, acts])); drone.set('empty', 3); let n = 0; let hard = 0;
    const at = [
      ['The gate’s open, and the other eleven are gone. You can hear them on the first bend, a long way off. The lights are on all the way around.', 'You get your legs under you and you go after them. The grass is full of holes from their shoes.'],
      ['You come down the back on the rail. At the end of it the rail goes left, and there’s the back of the school, with both doors open. The rail goes in.', 'So does the grass. You run past the shelves where everybody leaves their shoes.'],
      [wet ? 'It’s a corridor, and there’s a white rail down each side of it. It’s been raining in here. The grass is soaked, and there’s water standing in it.' : 'It’s a corridor, and there’s a white rail down each side of it. The grass goes all the way to the walls. There’s a pole between two lockers that says how far it still is.', 'You can hear them around the next corner. The doors down there are still swinging.'],
      [ROOMS[a], 'The course bends left through the middle of it and out through the other door. After that there are stairs. There’s grass on those, too, and your legs hate them.'],
      ['You push the next doors open, and it’s the last bend.', 'It’s as big as the one outside. It’s all in one room, with wood along the bottom of the walls and a blackboard on the far side. The ceiling’s as high up as the roof of a stadium, and it’s got the same lights on it as a classroom, hundreds of them, and they’re tiny. It takes you most of half a minute to get around.'],
      [ROOMS[b], 'The rails come in closer after that. You know this corridor. You live here.'],
      ['Your door’s open. The finishing post is standing next to your bed.', 'You go past it, and you get your hands on the windowsill just in time.'],
    ];
    const end = () => { const p = hard / 5; clear(io.stage); resolve({ place: placeOf(p), of: 12, pushed: +p.toFixed(2) }); };
    const show = () => { clear(say); clear(acts); say.append(...at[n].map((t) => h('p', t))); snd.play('hoof', { v: 0.4 }); const go = (label, k) => acts.append(btn(label, () => { hard += k; n += 1; show(); }, { cls: 'pixel' })); if (n === at.length - 1) { acts.append(btn('LIE DOWN', end, { cls: 'pixel' })); return; } if (n) go('PUSH', 1); go(n ? 'KEEP GOING' : 'RUN', 0); if (n > 1) go('SLOW DOWN', -0.5); };
    show();
  });
}
