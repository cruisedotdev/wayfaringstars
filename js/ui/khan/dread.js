// What goes on in the eleventh night's hallway between one thing and the next (doors.js; docs/khan/HORROR10.md).
//
//   dread(E, { heat }) → { entered(node, from), step(dt, node, busy), over() }     heat: route.js
//
// It doesn't build up to anything. Every room's as likely as the last one to have nothing in it at all, and most of them have
// nothing. Now and then there's a door behind her that opens and shuts after she's gone through it, or something a long way off, or a tube
// that goes out for a second. There's never anybody there if she goes back.
import { snd } from './snd.js';
import { clamp, bearing, dist, panOf } from './view.js';

// A long way off, one of them now and then: [sound, how loud, how muffled].
const FAR = { dorm: [['above', 0.45, 700], ['thump', 0.5, 500], ['shut', 0.45, 600]], school: [['scrape', 0.4, 700], ['locker', 0.4, 800], ['shut', 0.45, 600], ['above', 0.45, 700]], building: [['shut', 0.45, 600], ['above', 0.45, 600], ['thump', 0.45, 420]], big: [['shut', 0.4, 500], ['thump', 0.5, 420]], back: [['above', 0.5, 800], ['shut', 0.5, 700]] };
const rnd = (a, b) => a + Math.random() * (b - a); const mix = (a, b, k) => a + (b - a) * k; const after = (mean) => 6 - Math.log(1 - Math.random() * 0.98) * mean;

export function dread(E, { heat = 0.5 } = {}) {
  let on = true; let tail = null; let far = after(mix(85, 34, heat)); let flick = after(mix(95, 45, heat)); let flicks = 3; let asks = Math.random() < 0.3 + heat * 0.4 ? 1 : 0; let dip = null; let want = { fog: 1, amb: 1, lamp: 1 };
  const behind = (p) => { const b = bearing(E.cam, p.x, p.z); return { pan: panOf(b), seen: Math.abs(b) < 1 }; };
  return {
    get on() { return on; },
    entered(node, from) {
      tail = null; want = node.out ? { fog: 1, amb: 1, lamp: 1 } : { fog: rnd(0.9, 1.3), amb: rnd(0.75, 1.05), lamp: rnd(0.82, 1) };
      if (on && from === 'in' && node.p > 2 && E.cur.ports.in.door && !E.cur.busy && Math.random() < 0.05 + heat * 0.2) tail = { t: rnd(2, 13), n: 0 };
    },
    over() { on = false; tail = null; dip = null; },
    step(dt, node, busy) {
      const { cam, cur, mood } = E; const q = 1 - Math.exp(-dt * 0.5); for (const n in want) mood[n] += (want[n] - mood[n]) * q; if (!on) return;
      if (busy) { tail = null; return; }
      // Somebody's come through a door behind her. Once or twice on the whole way, it's the handle of the one that she's just shut.
      if (tail) { tail.t -= dt; if (tail.t <= 0) { const p = cur.ports.in; const D = p.door; const { pan, seen } = behind(p); const near = clamp(1.5 / (1 + dist(cam, p.x, p.z) * 0.12), 0.35, 1);
        if (seen) tail.t = 1.2; else if (tail.n === 0 && asks && D && !D.open && !p.slide) { asks -= 1; tail = null; E.ask(D, near * 0.8, pan); }
        else if (tail.n === 0) { snd.play(p.slide ? 'panel' : 'open', { v: 0.5 * near, pan, far: rnd(420, 900), rate: 0.94 }); tail = { t: rnd(1.3, 2.6), n: 1 }; } else { snd.play(p.slide ? 'panel' : 'shut', { v: 0.55 * near, pan, far: rnd(420, 800) }); tail = null; } } }
      far -= dt; if (far <= 0) { far = after(mix(85, 34, heat)); const l = FAR[node.area]; if (l && !node.out && !tail) { const [name, v, f] = l[Math.floor(Math.random() * l.length)]; snd.play(name, { v: v * rnd(0.6, 1), far: f, pan: rnd(-0.8, 0.8) }); } }
      // One of the tubes, the nearest one that can. It always comes back on.
      flick -= dt; if (flick <= 0 && !dip && flicks > 0) { flick = after(mix(95, 45, heat)); const l = node.out || E.calm || cur.quiet ? null : cur.lights.filter((x) => x.set && x.i > 0).sort((a, b) => dist(cam, a.x, a.z) - dist(cam, b.x, b.z))[0]; if (l) { flicks -= 1; dip = { l, i: l.i, t: 0, s: cur, long: rnd(0.8, 1.6) }; snd.play('flicker', { v: 0.35, pan: panOf(bearing(cam, l.x, l.z)) }); } }
      if (dip) { dip.t += dt; const t = dip.t; const off = (t > 0.05 && t < 0.2) || (t > 0.62 && t < dip.long); const done = t > 1.8 || dip.s !== cur; if (dip.l.gone) dip = null; else { dip.l.i = off && !done ? 0 : dip.i; dip.l.set(!(off && !done)); if (done) dip = null; } }
    },
  };
}
