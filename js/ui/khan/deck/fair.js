// The day before the fair (Agnes Khan's horror; docs/khan/HORROR17.md §5). Nobody's. She only came back for her jacket. The classrooms are full of cardboard, and one of them's a corridor
// that's been painted very well. She gets out of that at the back, between the struts, and she goes home, and somewhere along the way the floor starts to sound hollow.
//
//   fairWidget(io, spec) → null     spec: { seed, bot, fallback }
//   fairText(io, spec)              the same thing without 3D
//
// F knocks on whatever's in front of her. She hears what it is, she reads it, and if it's cardboard it moves.
import { h, win, btn, clear } from '../../dom.js';
import { snd } from '../snd.js';
import { drone } from '../drone.js';
import { stage } from '../nights.js';
import { maze } from '../maze.js';
import { flatWhisper } from '../whisper.js';
import { gentle, bearing, dist } from '../view.js';
import { small, ease } from './fair_paint.js';
import { start, room, corridor, painted, shake, KINDS } from './fair_sets.js';
import { behind, DOOR } from './fair_back.js';

// Which three of the classrooms, and which of the flats is loose.
export function plan(seed) { const r = small(seed * 13 + 5); const l = [...KINDS]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return { rooms: l.slice(0, 3), loose: [1, 2, 4, 5][Math.floor(r() * 4)] }; }

// What's right in front of her, as far as she can reach.
const REACH = 1.15;
function facing(cam, s) {
  const [dx, dz] = [Math.sin(cam.yaw), -Math.cos(cam.yaw)]; let best = null;
  for (const k of s.knocks) { const [ex, ez] = [k.q[0] - k.p[0], k.q[1] - k.p[1]]; const n = dx * ez - dz * ex; if (Math.abs(n) < 1e-6) continue; const [ax, az] = [k.p[0] - cam.x, k.p[1] - cam.z]; const t = (ax * ez - az * ex) / n; const u = (ax * dz - az * dx) / n; if (t < 0 || t > REACH || u < 0 || u > 1 || (best && t >= best.t)) continue; const y = cam.y + Math.tan(cam.pitch) * t; if (y < (k.y0 ?? 0) - 0.5 || y > (k.y1 ?? 3) + 0.25) continue; best = { t, k }; }
  return best?.k || null;
}
const SAY = { door: 'It’s a picture of a door.', board: 'The notices are painted on.', ext: 'It’s a picture of a fire extinguisher.', home: 'It’s a real door.', front: 'It’s cardboard.' };
const word = (k, s) => (k.thing ? SAY[k.thing] : k.end ? 'It’s flat. The rest of the corridor’s painted on it.' : k.what === 'wall' ? 'It’s a wall.' : k.what === 'wood' ? 'It’s a real door, and it’s locked.' : s.flats && k.no === s.loose ? 'It’s cardboard, and it’s only taped on one side.' : 'It’s cardboard.');

function knock(E, s, k) {
  const { d } = E; d.knocks += 1; if (k.what === 'card') snd.play('cardknock', { v: 0.85 }); else if (k.what === 'wood') snd.play('knock', { v: 0.7 }); else snd.play('knock', { v: 0.42, rate: 0.72 }); if (!E.calm) E.V.body.kick({ pitch: 0.008, f: -0.01 }); E.S.say(word(k, s), { ms: 2400 });
  if (k.it) { d.shaking = d.shaking.filter((q) => q.it !== k.it); d.shaking.push({ it: k.it, t: 0 }); }
  if (s.flats && k.no === s.loose) s.found = true; if (s.id === 'home' && k.what === 'card' && !d.told) { d.told = true; E.W.say('This isn’t part of the fair.'); }
}

export function fairWidget(io, spec) {
  const { rooms, loose } = plan(spec.seed); const order = ['start', 'r0', 'r1', 'r2', 'paint', 'home', 'back'];
  const segs = {
    start: (E) => start(E.G, spec.seed), paint: (E) => painted(E.G, { loose }), home: (E) => corridor(E.G, { seed: spec.seed }), back: (E) => behind(E.G, spec.seed),
  };
  rooms.forEach((kind, i) => { segs[`r${i}`] = (E) => room(E.G, kind, { seed: spec.seed + i, last: i === 2 }); });
  order.slice(0, -1).forEach((id, n) => { const build = segs[id]; segs[id] = (E) => { const s = build(E); s.next = { out: order[n + 1] }; return s; }; });
  const once = {}; const say = (E, id, ...l) => { if (!once[id]) { once[id] = true; E.W.say(...l); } };
  const STEP = {
    r2(E, s) { if (!s.stop) return false; const near = dist(E.cam, 1.05, -8.35) < 1.5 && Math.abs(bearing(E.cam, 1.05, -8.4)) < 0.8; if (s.t > 25) say(E, 'coat', 'It’s on the hook, next to the door.'); if (!near) { if (E.cam.z < -7.9 && Math.abs(E.cam.x) < 0.5) say(E, 'cold', 'I’m not going without my jacket.'); return false; } E.offer('TAKE YOUR JACKET', () => { s.coat.on = false; s.walls.splice(s.walls.indexOf(s.stop), 1); s.stop = null; E.rewall(); snd.play('book', { v: 0.4, rate: 0.7 }); E.offer(null); say(E, 'got', 'Got it. Now I’m going home.'); }); return true; },
    paint(E, s, dt) {
      const f = s.flats[s.loose]; if (s.opening != null) { if (s.opening < 1) { s.opening = Math.min(1, s.opening + dt / 1.3); f.it.open(1.15 * ease(s.opening)); } return false; } if (E.cam.z < -1.7) s.time = (s.time || 0) + dt; if (s.time > 2) once.hollow ||= !!E.S.say('The floor sounds hollow in here.', { ms: 2600 }) || true;
      // It moves a little by itself, since there's a draft back there.
      if (s.time > 14) { s.draft = (s.draft || 0) + dt; if (s.draft > 4.5) { s.draft = 0; E.d.shaking.push({ it: f.it, t: 0.15 }); } } if (s.time > 24) say(E, 'loose', 'One of these has to come off.'); if (s.time > 48 && !s.found) { s.found = true; say(E, 'that', f.side > 0 ? 'That one’s moving. On the right.' : 'That one’s moving. On the left.'); }
      if (!s.found || facing(E.cam, s) !== f.knock) return false; E.offer('PUSH IT', () => { s.opening = 0; E.d.shaking = E.d.shaking.filter((q) => q.it !== f.it); s.walls.splice(s.walls.indexOf(f.wall), 1); s.knocks.splice(s.knocks.indexOf(f.knock), 1); E.rewall(); snd.play('tape', { v: 0.7 }); snd.play('flat', { v: 0.6, at: 0.5 }); E.offer(null); }); return true;
    },
    home(E, s) { if (E.cam.z < s.cut - 1.6) once.hollow2 ||= !!E.S.say('The floor sounds hollow here, too.', { ms: 2800 }) || true; if (s.t > 40) say(E, 'gap', 'There’s light coming in on the left.'); return false; },
    back(E, s) { const { cam } = E; if (s.t > 38 && cam.z < 0) say(E, 'end', 'There’s a way around it. To the left.'); if (dist(cam, DOOR.x, 0.3) > 1.35 || cam.z < 0 || Math.abs(bearing(cam, DOOR.x, 0)) > 0.8) return false; E.offer('GO IN', () => { snd.play('open', { v: 0.7 }); E.end(null, 1300); }, 'KNOCK', () => { const k = s.knocks.find((q) => q.thing === 'home'); knock(E, s, k); }); return true; },
  };
  return maze(io, spec, {
    label: 'Classrooms full of cardboard, the evening before the school fair. Press F to knock on whatever is in front of you.', start: spec.start || 'start', speed: 1.8, segs, all: order.filter((x) => x !== (spec.start || 'start')), from: { x: 0, z: -0.9 },
    begin(E) {
      Object.assign(E.d, { knocks: 0, shaking: [] }); drone.set(null, 2); const bed = snd.loop('empty', { v: 0.4 }); snd.ready('cardknock', 'hollow', 'tape', 'flat', 'knock', 'open'); E.V.onEnd(() => bed.stop(0.6));
    },
    step(E, dt) {
      const s = E.cur; const { d } = E; for (const q of d.shaking) { q.t += dt; shake(q.it, q.t, E.calm); } d.shaking = d.shaking.filter((q) => q.t < 1.5); if (E.t > 480 && !d.over) { d.over = true; E.end(null, 1300); return; }
      if (s.id !== d.at) { d.at = s.id; if (s.say) say(E, s.id, s.say); else if (s.id === 'start') say(E, 'start', 'I only want my jacket.'); }
      if (STEP[s.id]?.(E, s, dt)) return; const k = facing(E.cam, s); if (k) E.offer('KNOCK', () => knock(E, s, k)); else E.offer(null);
    },
  });
}

// ───────────────────────── in words ─────────────────────────
const LOOKS = {
  ship: 'There’s a pirate ship in the next one. It’s got wooden struts behind it, and the sea’s painted on something that a refrigerator came in.', jungle: 'The next one’s a jungle. The trees are taped to the floor, and there’s a tiger that looks more like a dog.', moon: 'The next one’s the moon. You can see where they ran out of black paint for the sky.',
  cafe: 'In the next one there’s a café with a view of Paris. The cake’s cardboard. You checked.', haunted: 'The next one’s a haunted house. There’s an umbrella with one eye in it, and it’s smiling.',
};
export function fairText(io, spec) {
  const { rooms, loose } = plan(spec.seed); const right = loose > 2;
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); root.append(win('THE FAIR', [say, acts])); const b = (t, fn) => btn(t, fn, { cls: 'pixel' }); let tried = 0;
    const show = (lines, ...bs) => { clear(say); clear(acts); say.append(...lines.map((l) => (l.startsWith('~') ? flatWhisper(l.slice(1)) : h('p', l)))); acts.append(...bs); };
    const home = () => show(['Behind it there’s only the classroom, and a door. You go out through that, and you’re in the corridor on the second floor, and it’s dark outside again.', 'Halfway down, the floor starts to sound hollow.'], b('KNOCK ON THE WALL', () => { snd.play('cardknock', { v: 0.85 }); show(['It moves. It’s cardboard, and so are the notices, and so is the door at the end.', '~This isn’t part of the fair.', 'Between two pieces of the wall there’s a gap, and there’s light coming in.'], b('GO THROUGH IT', back)); }));
    const back = () => show(['You’re behind the school. It’s four floors of cardboard, and there are beams leaning on it as thick as you are, with sandbags on their feet. Across from it there’s the back of the town, and that’s held up the same way. The lamps are on.', 'It takes you a while to walk to the end of it.'], b('GO AROUND IT', () => show(['From the front it looks the way it always does. The front door of the dorm’s there, with the light on over it.'], b('KNOCK', (e) => { snd.play('knock', { v: 0.7 }); e.currentTarget.remove(); say.append(h('p', 'It’s a real door.')); }), b('GO IN', () => { snd.play('open', { v: 0.7 }); clear(io.stage); resolve(null); }))));
    const wall = (first) => show([...first, 'One of these pieces has to come off.'], ...[['KNOCK ON THE LEFT', false], ['KNOCK ON THE RIGHT', true]].map(([t, side]) => b(t, () => { snd.play('cardknock', { v: 0.85 }); tried += 1; if (side === right || tried > 2) show(['This one’s only taped on one side.'], b('PUSH IT', () => { snd.play('tape', { v: 0.7 }); home(); })); else wall(['It’s cardboard, and it’s taped down all the way around.']); })));
    const paint = () => show(['After that there’s a corridor, and the evening’s coming in through the windows. It was dark a minute ago.'], b('WALK DOWN IT', () => { snd.play('hollow', { v: 0.6 }); wall(['It stops after five steps. The rest of it’s painted on.']); }));
    const next = (i) => show([i ? LOOKS[rooms[i]] : LOOKS[rooms[i]].replace('next one', 'first one'), ...(i === 2 ? ['Your jacket’s on a hook next to the door.'] : [])], i < 2 ? b('GO THROUGH IT', () => next(i + 1)) : b('TAKE YOUR JACKET', () => { snd.play('book', { v: 0.4, rate: 0.7 }); paint(); })); next(0);
  });
}
