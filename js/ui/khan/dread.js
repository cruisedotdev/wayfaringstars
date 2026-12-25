// What makes the eleventh night worse as it goes on (doors.js; docs/khan/HORROR9.md).
//
//   dread(E, { at }) → { entered(node, from), step(dt, node), over() }     at: how far along the route it ends (route.js)
//
// Somebody's coming the same way as her. After she's gone into a room, she can hear a door behind her open and shut, and it's
// a little sooner each time. When they've nearly caught up it's the handle of the door that she's just come through. It never
// opens, and there's never anybody there if she goes back.
//
//   scare(E, s, him, done)     the door that has something behind it. It's the only one there is.
import { h, sleep } from '../dom.js';
import { snd } from './snd.js';
import { still } from './shimmer.js';
import { virus } from './virus.js';
import { hang, spotOf } from './walk.js';
import { clamp, ease, wrap, bearing, dist, panOf, loud } from './view.js';

// A long way off, one of them now and then: [sound, how loud, how muffled].
const FAR = { 1: [['above', 0.5, 700], ['thump', 0.6, 500], ['shut', 0.5, 600]], 2: [['scrape', 0.5, 700], ['locker', 0.45, 800], ['shut', 0.5, 600], ['above', 0.5, 700]], 3: [['shut', 0.45, 500], ['thump', 0.6, 420]], 4: [['above', 0.6, 800], ['thump', 0.75, 500], ['shut', 0.6, 700], ['rattle', 0.5, 700]] };
// It starts again wherever the voice does (snd.js, scream 'track'), and they're nearer each time. `d` is how far away they are.
const DOOR = [{ at: 0, secs: 0.5, d: 0.5 }, { at: 0.58, secs: 0.42, d: 0.33 }, { at: 1.06, secs: 0.5, into: 'black' }];
const mix = (a, b, k) => a + (b - a) * k;

export function dread(E, { at }) {
  let k = 0; let on = true; let tail = null; let odd = 16; let flick = 14; let dip = null; let after = 0; let air = 0;
  const behind = (p) => { const b = bearing(E.cam, p.x, p.z); return { pan: panOf(b), seen: Math.abs(b) < 1 }; };
  return {
    get k() { return k; }, get on() { return on; },
    entered(node, from) { k = clamp(node.p / at, 0, 1); tail = null; if (!on || from !== 'in' || node.kind === 'start' || !E.cur.ports.in.door || Math.random() > mix(0.35, 0.95, k)) return; tail = { t: mix(9, 1.7, k) + Math.random() * mix(4, 0.6, k), n: 0 }; },
    over() { on = false; tail = null; dip = null; after = 0; },
    step(dt, node, busy) {
      const { cam, cur, mood } = E; const want = on ? { fog: node.out ? 1 : mix(1, 1.4, k), amb: mix(1, 0.7, k), lamp: node.out ? 1 : mix(1, 0.78, k) } : { fog: node.out ? 1 : 1.25, amb: 0.8, lamp: 0.85 }; const q = 1 - Math.exp(-dt * 0.8); for (const n in want) mood[n] += (want[n] - mood[n]) * q;
      // Hers, and she can hear it once it's bad enough, and for a while after.
      after += dt; air -= dt; if (air <= 0 && !busy && ((on && k > 0.72) || (!on && after < 60))) { air = 16.6; snd.play('breath', { v: on ? mix(0.12, 0.34, (k - 0.72) / 0.28) : 0.42 }); }
      if (!on || busy) return;
      if (tail) { tail.t -= dt; if (tail.t <= 0) { const p = cur.ports.in; const D = p.door; const { pan, seen } = behind(p); const near = clamp(1.5 / (1 + dist(cam, p.x, p.z) * 0.12), 0.35, 1);
        // The door she came through, once it's shut. Before that, it's one that's further back.
        if (tail.n === 0 && k > 0.62 && D && !D.open && !p.slide) { tail = null; E.ask(D, near, pan); return; }
        if (seen && k < 0.62) { tail.t = 1.2; return; }
        if (tail.n === 0) { snd.play(p.slide ? 'panel' : 'open', { v: mix(0.45, 0.8, k) * near, pan, far: mix(420, 1100, k), rate: 0.94 }); tail = { t: 1.5 + Math.random() * 0.9, n: 1 }; } else { snd.play(p.slide ? 'panel' : 'shut', { v: mix(0.5, 0.85, k) * near, pan, far: mix(420, 1000, k) }); tail = null; } } }
      odd -= dt; if (odd <= 0) { odd = mix(24, 10, k) * (0.7 + Math.random() * 0.7); if (!node.out && !tail) { const [name, v, far] = FAR[node.act][Math.floor(Math.random() * FAR[node.act].length)]; snd.play(name, { v: v * mix(0.7, 1.15, k), far, pan: Math.random() * 1.6 - 0.8 }); } }
      // One of the tubes, the nearest one that can. It goes off twice at the most, and it always comes back on.
      flick -= dt; if (flick <= 0 && !dip) { flick = mix(22, 9, k) * (0.7 + Math.random() * 0.7); const l = node.out || E.calm || cur.quiet ? null : cur.lights.filter((x) => x.set && x.i > 0).sort((a, b) => dist(cam, a.x, a.z) - dist(cam, b.x, b.z))[0]; if (l) { dip = { l, i: l.i, t: 0, s: cur }; snd.play('flicker', { v: 0.4, pan: panOf(bearing(cam, l.x, l.z)) }); } }
      if (dip) { dip.t += dt; const t = dip.t; const off = (t > 0.05 && t < 0.2) || (t > 0.62 && t < mix(0.8, 1.5, k)); const done = t > 1.7 || dip.s !== cur; if (dip.l.gone) dip = null; else { dip.l.i = off && !done ? 0 : dip.i; dip.l.set(!(off && !done)); if (done) dip = null; } }
    },
  };
}

// ───────────────────────── the one door ─────────────────────────
// She's in front of it, and the handle's going down by itself. Then it's open, and they're through it, and the game hangs on that
// and is eaten from one dot, the same as the church (walk.js). Afterwards the door's open and there's nobody there.
export async function scare(E, s, him, done) {
  const { cam, V, G, scene } = E; const p = s.ports.out; const D = p.door; const calm = still(); E.offer(null); E.stop(); E.W.drop(); E.S.clear(); loud(0.01);
  const to = { x: p.x - Math.sin(p.ry) * 3, z: p.z - Math.cos(p.ry) * 3 }; const from = { x: cam.x, z: cam.z }; const yaw = Math.atan2(p.x - cam.x, -(p.z - cam.z)); const base = { y: cam.y, roll: cam.roll };
  const put = (d) => { him.x = cam.x + Math.sin(yaw) * d; him.z = cam.z - Math.cos(yaw) * d; }; const gap = Math.hypot(to.x - cam.x, to.z - cam.z); let t = 0;
  // There's a light on behind them, or it'd be black on black.
  const draw = (now) => { E.look(); if (him.it.on) scene.lights.unshift({ x: to.x, y: 2.1, z: to.z, i: 5, k: 0.24, d: 0 }); scene.lights.length = Math.min(5, scene.lights.length); G.frame(scene, now); };
  Object.assign(D, { open: true, stay: true, jig: 0, ask: 0, turn: 0, k: 0 }); him.it.on = true; put(gap); snd.play('burst', { v: 1 });
  E.held = (dt, now) => { t += dt; D.k = 1 - (1 - clamp(t / 0.15, 0, 1)) ** 2; const u = 1 - Math.exp(-dt * 20); cam.yaw += wrap(yaw - cam.yaw) * u; cam.pitch += (0.03 - cam.pitch) * u; if (calm) put(mix(gap, 1.7, ease(t / 0.5))); else { put(t < 0.44 ? mix(gap, 0.92, clamp((t - 0.06) / 0.38, 0, 1) ** 1.6) : mix(0.92, 0.6, clamp((t - 0.44) / 0.9, 0, 1))); const j = t > 0.1 ? 0.012 : 0; cam.x = from.x + (Math.random() - 0.5) * j; cam.y = base.y + (Math.random() - 0.5) * j; cam.roll = Math.sin(t * 47) * j; } E.t += dt; draw(now); };
  await sleep(1350); if (E.over || !V.alive) return;
  E.held = () => {}; draw(performance.now()); const go = hang(V); const frame = document.getElementById('frame') || document.body; const sick = calm ? null : virus(frame, { at: spotOf(V, cam, him.it) }); sick?.first(0.95, 260);
  await sleep(1000); go(); if (E.over || !V.alive) { sick?.stop(); return; }
  const clean = () => { V.box.querySelector('.k3-hung')?.remove(); him.it.on = false; Object.assign(cam, { x: from.x, y: base.y, z: from.z, roll: 0, pitch: -0.03 }); Object.assign(D, { k: 1, turn: 0, q: 1, t: 9 }); snd.hush(0, 0.05); };
  if (sick) { snd.scream('track'); let last = false; await sick.spread(DOOR, { source: V.cv, hold: 0, begin: (w) => { V.box.querySelector('.k3-hung')?.remove(); if (w.d) put(w.d); last = !w.d; if (!last) draw(performance.now()); } }); }
  const dark = h('div.kh-cut', { 'aria-hidden': 'true' }); frame.append(dark); clean(); await sleep(2600); dark.remove(); if (E.over || !V.alive) return;
  // The same place. It's open, and there's nobody there.
  E.held = null; E.go(); loud(2.5); done?.();
}
