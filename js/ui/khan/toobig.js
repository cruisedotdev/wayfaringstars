// The night before the thirteenth (docs/khan/HORROR7.md): she's going down the corridor to get a drink of water, and
// every door's bigger than the last one, or she's smaller. The first handle's at her chin. The last one's higher than
// she can get to at all, and there's nothing to stand on, and it only opens once she's said it.
//
// Pieces from halls.js, joined by maze.js, each at its own size. She stays the size that she is.
import { h, win, clear, btn } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { maze } from './maze.js';
import { mat4 } from './gl.js';
import { hall, steppe } from './halls.js';
import { mesh, chair } from './places.js';
import { flatWhisper } from './whisper.js';
import { clamp, ease, bearing, dist } from './view.js';

const SIZE = [1.28, 1.7, 2.2, 3, 4.8];
const LEN = [8.5, 6.4, 5.4, 4.4, 3.6];
const SAYS = [
  ['I’m only getting a drink of water.', 'The handle’s in the wrong place.'],
  ['They’ve changed all the doors. They do that in the holidays.', 'I’m wearing the wrong shoes. That’s all it is.'],
  ['I’m twenty. I know how to open a door.'],
  ['Mama does this one.', 'I’m not calling her. I’m not a baby.'],
  ['I can’t reach it.', 'There isn’t anything to stand on.', 'Mama?'],
];
const EXCUSES = ['I’m only tired.', 'I’m only hungry.', 'It’s only a door.', 'Somebody else built it wrong.', 'I’m asleep. I’m going to wake up in a minute.'];
const ADMIT = ['I’m losing my mind.', 'I’m really losing it. I’m so scared.'];

export function tooBigWidget(io, spec) {
  const at = (E, seg) => { const p = seg.ports.out; return dist(E.cam, p.x, p.z) < (seg.no === 4 ? 6.6 : 1.15 + SIZE[seg.no] * 0.32) && Math.abs(bearing(E.cam, p.x, p.z)) < 0.9; };
  // Going up for the handle, and coming back down: she looks at it, and her feet leave the floor.
  const reach = (E, { up, secs, miss = false, then }) => { if (E.d.go) return; E.offer(null); E.stop(); E.d.go = { t: 0, up, secs, miss, then, pitch: E.cam.pitch }; };
  const open = (E, seg) => { const D = seg.ports.out.door; D.locked = false; D.open = true; D.stay = true; snd.play('switch', { v: 0.7, rate: 0.62 - seg.no * 0.07 }); snd.play('lid', { v: 0.5 + seg.no * 0.1, rate: 1.2 - seg.no * 0.17, at: 0.16 }); };
  const DO = [
    (E, s) => E.offer('TURN THE HANDLE', () => reach(E, { up: 0.02, secs: 0.7, then: () => open(E, s) })),
    (E, s) => E.offer('STAND ON YOUR TOES', () => reach(E, { up: 0.13, secs: 1.5, then: () => open(E, s) })),
    (E, s) => E.offer(s.tries ? 'JUMP AGAIN' : 'JUMP', () => { s.tries = (s.tries || 0) + 1; const miss = s.tries < 3; reach(E, { up: 0.5 + s.tries * 0.05, secs: 0.72, miss, then: () => { snd.play('floor', { v: 0.7, rate: 0.8 }); if (!miss) open(E, s); } }); }),
    (E, s) => { if (!s.chair) return; if (s.chair === 'there') { E.offer(null); if (E.d.told !== s.no) { E.d.told = s.no; E.W.say('There’s a chair back there.'); } return; }
      if (s.chair === 'held') E.offer('PUT THE CHAIR DOWN', () => { s.chair = 'down'; s.put(E); snd.play('floor', { v: 0.8, rate: 0.7 }); }); else E.offer('CLIMB UP AND JUMP', () => reach(E, { up: 1.05, secs: 1.7, then: () => open(E, s) })); },
    (E, s) => { if (s.wait < 5.5 && !E.W.has('Mama?')) { E.offer(null); return; } if (E.W.busy) { E.offer(null); return; }
      E.offer('SAY IT', () => { s.said = true; s.look = 0; E.offer(null); E.stop(); drone.cut(); E.W.drop(); E.W.say(...ADMIT); }, 'DON’T SAY IT', () => { const l = EXCUSES[s.no2 = (s.no2 ?? -1) + 1]; if (l) E.W.say(l); else { s.no2 = -1; E.S.say('…', { ms: 1800, cls: 'whisper' }); } }); },
  ];
  const segs = { out: (E) => ({ ...steppe(E.G, { only: true, prints: false, k: SIZE[4] }), next: {}, enter() { E.d.wind ??= snd.loop('wind', { v: 0.4 }); E.d.left = 5.5; }, step(_, dt) { E.d.left -= dt; if (E.d.left < 0 || E.cam.z < -7) E.end(null, 1300); } }) };
  SIZE.forEach((k, i) => {
    segs[`d${i}`] = (E) => {
      const s = hall(E.G, { len: LEN[i], end: 'door', mouth: 'door', mouthK: (i ? SIZE[i - 1] : 1) / k, scale: k, doors: i < 3 ? 1 : 0, shoes: i === 0 ? 'out' : null, lit: i === 4 ? [1] : [1, i % 2 ? 0 : 1], locked: true, secs: 0.8 + i * 0.6, seed: 10 + i, things: i < 4 });
      Object.assign(s, { no: i, wait: 0, next: { out: i < 4 ? `d${i + 1}` : 'out' }, hand: i > 2 ? 0.35 : 0 });
      // One chair, and it's an ordinary one. It's the only thing in here that is.
      if (i === 3) { const m = mesh(); chair(m, 0, 0, 0, 0); const it = E.G.mesh(m); const home = { x: 1.9, z: -3.4 }; it.m = mat4.at(home.x, 0, home.z, 0.7); s.items.push(it); s.chair = 'there'; s.put = (F) => { const p = s.ports.out; it.on = true; it.m = mat4.at(p.x + 0.55, 0, p.z + 0.62, 0.2); F.cam.pitch = -0.1; }; s.take = () => { it.on = false; }; s.spot = home; }
      s.enter = (_, from) => { if (from === 'in' || !i) E.W.say(...SAYS[i]); };
      s.step = (_, dt) => {
        const D = s.ports.out.door; const near = at(E, s); if (near) s.wait += dt;
        if (E.d.go) return; if (D.open) { E.offer(null); if (s.free && D.k < 1) E.cam.pitch += (0 - E.cam.pitch) * dt * 0.9; return; }
        if (s.look != null && s.look < 1) { s.look += dt / 3; E.cam.pitch += (0.42 - E.cam.pitch) * dt * 1.4; }
        if (s.said) { if (!E.W.busy) { s.said = false; s.free = true; E.go(); D.secs = 3.4; open(E, s); } return; }
        if (i === 3 && s.chair === 'there' && dist(E.cam, s.spot.x, s.spot.z) < 1.3) { E.offer('TAKE THE CHAIR', () => { s.chair = 'held'; s.take(); snd.play('floor', { v: 0.4, rate: 1.2 }); E.offer(null); }); return; }
        if (near) DO[i](E, s); else E.offer(null);
      };
      s.leave = () => E.offer(null); return s;
    };
  });
  return maze(io, spec, {
    label: 'A corridor where every door is bigger than the last one.', start: 'd0', speed: 1.8, segs, from: { x: 0, z: -0.9 },
    begin(E) { drone.set('empty', 2); snd.ready('wind'); E.V.onEnd(() => E.d.wind?.stop(0.4)); },
    step(E, dt) {
      const g = E.d.go; if (!g) return; const { cam } = E; const before = g.t; g.t += dt / g.secs; const t = clamp(g.t, 0, 1);
      cam.y += g.up * (E.calm ? 0.5 : 1) * Math.sin(Math.PI * ease(t)); cam.pitch = g.pitch + (0.55 - g.pitch) * Math.sin(Math.PI * clamp(t * 1.05, 0, 1));
      if (before < 0.5 && g.t >= 0.5 && g.miss) snd.play('key', { v: 0.5, rate: 0.6 }); if (g.t >= 1) { E.d.go = null; cam.pitch = g.pitch; E.go(); g.then(); }
    },
  });
}

// ───────────────────────── in words ─────────────────────────
const TEXT = [
  ['The door handle’s as high as your chin.', 'TURN THE HANDLE'], ['This one’s over your head.', 'STAND ON YOUR TOES'], ['You have to jump for this one. You miss it twice.', 'JUMP AGAIN'],
  ['The door’s as high as a house. There’s an ordinary chair standing in the corridor.', 'CLIMB UP AND JUMP'], ['You can’t see the top of this door. The handle’s up near the lights, and there’s nothing here to stand on.', 'SAY IT'],
];
export function tooBigText(io) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let n = 0; let no = 0; root.append(win('THE CORRIDOR', [say, acts]));
    const last = () => { clear(say); clear(acts); drone.cut(); say.append(...ADMIT.map(flatWhisper), h('p', 'It opens by itself. It’s snowing out there.')); snd.play('lid', { v: 0.7, rate: 0.6 }); acts.append(btn('GO OUT', () => { clear(io.stage); resolve(null); }, { cls: 'pixel' })); };
    const show = () => { const [t, b] = TEXT[n]; clear(say); clear(acts); say.append(h('p', t), ...SAYS[n].map(flatWhisper));
      if (n < 4) { acts.append(btn(b, () => { n += 1; snd.play('lid', { v: 0.5, rate: 1.2 - n * 0.15 }); show(); }, { cls: 'pixel' })); return; }
      acts.append(btn(b, last, { cls: 'pixel' }), btn('DON’T SAY IT', () => { say.append(flatWhisper(EXCUSES[no++ % EXCUSES.length])); }, { cls: 'pixel' })); };
    show();
  });
}
