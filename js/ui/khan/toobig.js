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
import { clamp, ease, wrap, bearing, dist } from './view.js';

const SIZE = [1.28, 1.7, 2.2, 3, 4.8];
const LEN = [8.5, 6.4, 5.4, 4.4, 3.6];
const SAYS = [
  ['I’m only getting a drink of water.'],
  ['They’ve changed all the doors. They do that in the holidays.'],
  ['I’m twenty. I know how to open a door.'],
  ['Mama does this one.'],
  ['I can’t reach it.', 'Mama?'],
];
const EXCUSES = ['I’m only tired.', 'I’m only hungry.', 'It’s only a door.', 'Somebody else built it wrong.', 'I’m asleep. I’m going to wake up in a minute.'];
const ADMIT = ['I’m losing my mind.', 'I’m really losing it. I’m so scared.'];

// ── getting to the handle ──
// Each of them's [how long it takes, (g, t, dt) => …], and it says where her head is with g.up (how far off the floor), g.look (how much
// she's looking at the handle, 0 to 1), g.nod (looking down at her feet) and g.x, g.z. Whatever her hand does to the handle, it does it when her hand's there.
const once = (g, k, t, at) => { if (t < at || g[k]) return false; g[k] = true; return true; };
const land = (g, t, at) => { if (once(g, 'landed', t, at)) snd.play('floor', { v: 0.95, rate: 0.82 }); return t < at ? 0 : -0.09 * Math.sin(Math.PI * clamp((t - at) / 0.32, 0, 1)); };
const HOP = 0.32; // from the floor to the top of a jump, in seconds
// Up off the floor and back down, if there's nothing holding her.
const hop = (u, h) => h * (1 - (u / HOP - 1) ** 2);
const DO = {
  turn: [1.15, (g, t) => { g.look = ease(t / 0.3) * (1 - ease((t - 0.6) / 0.5)); if (once(g, 'got', t, 0.32)) g.open(); }],
  // Up on her toes, and it takes her a moment to get her fingers over it. She comes down with it.
  toes: [1.9, (g, t) => { const down = ease((t - 0.92) / 0.5); g.look = ease(t / 0.45) * (1 - ease((t - 1.2) / 0.6)); g.up = 0.14 * ease(t / 0.5) * (1 - down) + (t > 0.5 && t < 0.92 ? 0.008 * Math.sin((t - 0.5) * 31) : 0); if (once(g, 'got', t, 0.86)) g.open(); }],
  // She bends her knees and jumps. If she misses, her fingers knock it. If she doesn't, it comes down with her on the end of it.
  jump: [1.35, (g, t) => { const u = t - 0.26; g.look = ease(t / 0.24) * (1 - ease((t - 0.85) / 0.45)); g.up = u < 0 ? -0.13 * Math.sin(Math.PI * 0.5 * ease(t / 0.24)) * (1 - clamp((t - 0.2) / 0.06, 0, 1)) : 0;
    if (g.miss) { if (u >= 0 && u < 2 * HOP) g.up = hop(u, g.h); if (once(g, 'got', u, HOP - 0.02)) { snd.play('handle', { v: 0.6, rate: 1.05, take: 1 }); g.kick = 0.001; } g.up += land(g, u, 2 * HOP); return; }
    const hang = 0.34; if (u >= 0 && u < HOP) g.up = hop(u, g.h); else if (u >= HOP && u < HOP + hang) g.up = g.h - 0.2 * ease((u - HOP) / hang); else if (u >= HOP + hang) g.up = Math.max(0, g.h - 0.2 - 4.9 * (u - HOP - hang) ** 2); if (once(g, 'got', u, HOP - 0.02)) g.open(); g.up += land(g, u, HOP + hang + Math.sqrt((g.h - 0.2) / 4.9)); }],
  // Onto the chair, one foot and then the other, and up from there.
  climb: [3.1, (g, t) => { const k = ease(t / 0.9); if (g.spot) { g.x = g.from.x + (g.spot.x - g.from.x) * k; g.z = g.from.z + (g.spot.z - g.from.z) * k; } const on = 0.46; const step = on * (0.5 * ease((t - 0.35) / 0.4) + 0.5 * ease((t - 0.8) / 0.4)); g.look = ease((t - 0.95) / 0.5) * (1 - ease((t - 2.5) / 0.6)); g.nod = -0.62 * ease(t / 0.35) * (1 - ease((t - 0.8) / 0.45)); for (const [i, at] of [0.55, 1.0].entries()) if (once(g, `foot${i}`, t, at)) snd.play('floor', { v: 0.6, rate: 0.75 + i * 0.05 });
    const u = t - 1.72; g.up = step; if (t > 1.42 && u < 0) g.up -= 0.12 * Math.sin(Math.PI * clamp((t - 1.42) / 0.3, 0, 1)); if (u < 0) return; const hang = 0.4; const top = on + g.h; if (u < HOP) g.up = on + hop(u, g.h); else if (u < HOP + hang) g.up = top - 0.34 * ease((u - HOP) / hang); else g.up = Math.max(0, top - 0.34 - 4.9 * (u - HOP - hang) ** 2); if (u > HOP) { const f = ease((u - HOP) / 0.6); g.z = g.spot.z + 0.42 * f; } if (once(g, 'got', u, HOP - 0.02)) g.open(); g.up += land(g, u, HOP + hang + Math.sqrt((top - 0.34) / 4.9)); }],
};

export function tooBigWidget(io, spec) {
  const at = (E, seg) => { const p = seg.ports.out; return dist(E.cam, p.x, p.z) < (seg.no === 4 ? 6.6 : 1.15 + SIZE[seg.no] * 0.32) && Math.abs(bearing(E.cam, p.x, p.z)) < 0.9; };
  const open = (E, seg, held = false) => { const D = seg.ports.out.door; D.locked = false; D.stay = true; E.unlatch(D, SIZE[seg.no], 0.85, held); };
  const reach = (E, s, how, o = {}) => { if (E.d.go) return; const { cam } = E; E.offer(null); E.stop(); E.d.go = { t: 0, how: DO[how], seg: s, up: 0, look: 0, h: 0.5, from: { x: cam.x, z: cam.z, yaw: cam.yaw, pitch: cam.pitch }, open: () => open(E, s), ...o }; };
  const NEAR = [
    (E, s) => E.offer('TURN THE HANDLE', () => reach(E, s, 'turn')),
    (E, s) => E.offer('STAND ON YOUR TOES', () => reach(E, s, 'toes')),
    (E, s) => E.offer(s.tries ? 'JUMP AGAIN' : 'JUMP', () => { s.tries = (s.tries || 0) + 1; reach(E, s, 'jump', { miss: s.tries < 3, h: 0.36 + s.tries * 0.07 }); }),
    (E, s) => { if (!s.chair) return; if (s.chair === 'there') { E.offer(null); if (E.d.told !== s.no && s.wait > 9) { E.d.told = s.no; E.W.say('There’s a chair back there.'); } return; }
      if (s.chair === 'held') E.offer('PUT THE CHAIR DOWN', () => { s.chair = 'down'; s.put(E); snd.play('scrape', { v: 0.6, take: 1 }); }); else E.offer('CLIMB UP AND JUMP', () => reach(E, s, 'climb', { h: 0.5, spot: s.stand })); },
    (E, s) => { if (s.wait < 5.5 && !E.W.has('Mama?')) { E.offer(null); return; } if (E.W.busy) { E.offer(null); return; }
      E.offer('SAY IT', () => { s.said = true; s.look = 0; E.offer(null); E.stop(); E.d.bed?.stop(0.05); E.W.drop(); E.W.say(...ADMIT); }, 'DON’T SAY IT', () => { const l = EXCUSES[s.no2 = (s.no2 ?? -1) + 1]; if (l) E.W.say(l); else { s.no2 = -1; E.S.say('…', { ms: 1800, cls: 'whisper' }); } }); },
  ];
  const segs = { out: (E) => ({ ...steppe(E.G, { only: true, k: SIZE[4] }), next: {}, enter() { E.d.wind ??= snd.loop('gale', { v: 0.8 }); E.d.left = 5.5; }, step(_, dt) { E.d.left -= dt; if (E.d.left < 0 || E.cam.z < -7) E.end(null, 1300); } }) };
  SIZE.forEach((k, i) => {
    segs[`d${i}`] = (E) => {
      const s = hall(E.G, { len: LEN[i], end: 'door', mouth: 'door', mouthK: (i ? SIZE[i - 1] : 1) / k, scale: k, doors: i < 3 ? 1 : 0, shoes: i === 0 ? 'out' : null, lit: i === 4 ? [1] : [1, i % 2 ? 0 : 1], locked: true, secs: 0.8 + i * 0.6, seed: 10 + i, things: i < 4 });
      Object.assign(s, { no: i, wait: 0, next: { out: i < 4 ? `d${i + 1}` : 'out' }, hand: i > 2 ? 0.35 : 0 });
      // One chair, and it's an ordinary one. It's the only thing in here that is.
      if (i === 3) { const m = mesh(); chair(m, 0, 0, 0, 0); const it = E.G.mesh(m); const home = { x: 1.9, z: -3.4 }; it.m = mat4.at(home.x, 0, home.z, 0.7); s.items.push(it); s.chair = 'there'; s.put = (F) => { const p = s.ports.out; it.on = true; s.stand = { x: p.x + 0.385 * k, z: p.z + 0.6 }; it.m = mat4.at(s.stand.x, 0, s.stand.z, 0.2); }; s.take = () => { it.on = false; }; s.spot = home; }
      s.enter = (_, from) => { if (from === 'in' || !i) E.W.say(...SAYS[i]); };
      s.step = (_, dt) => {
        const D = s.ports.out.door; const near = at(E, s); if (near) s.wait += dt;
        if (E.d.go) return; if (D.open) { E.offer(null); if (s.free && D.k < 1) E.cam.pitch += (0 - E.cam.pitch) * dt * 0.9; return; }
        if (s.look != null && s.look < 1) { s.look += dt / 3; E.cam.pitch += (0.42 - E.cam.pitch) * dt * 1.4; }
        // It goes down by itself, slowly, all the way.
        if (s.said) { if (E.W.busy) return; if (!s.hand2) snd.play('handle', { v: 0.8, rate: 0.42, take: 1 }); s.hand2 = (s.hand2 || 0) + dt; D.turn = ease(s.hand2 / 2.1); if (s.hand2 > 2.5) { s.said = false; s.free = true; s.hand2 = 0; E.go(); D.secs = 3.4; open(E, s, true); } return; }
        if (i === 3 && s.chair === 'there' && dist(E.cam, s.spot.x, s.spot.z) < 1.3) { E.offer('TAKE THE CHAIR', () => { s.chair = 'held'; s.take(); snd.play('scrape', { v: 0.5, take: 2 }); E.offer(null); }); return; }
        if (near) NEAR[i](E, s); else E.offer(null);
      };
      s.leave = () => E.offer(null); return s;
    };
  });
  return maze(io, spec, {
    label: 'A corridor where every door is bigger than the last one.', start: spec.start || 'd0', speed: 1.8, segs, from: { x: 0, z: -0.9 },
    begin(E) { drone.set(null, 2); E.d.bed = snd.loop('empty', { v: 0.7 }); snd.ready('gale', 'handle', 'scrape'); E.V.onEnd(() => { E.d.wind?.stop(0.4); E.d.bed?.stop(0.4); }); },
    step(E, dt) {
      const g = E.d.go; if (!g) return; const { cam } = E; const p = g.seg.ports.out; const D = p.door; const k = SIZE[g.seg.no]; g.t += dt; g.up = 0; g.how[1](g, g.t, dt);
      if (g.kick) { g.kick += dt; const t = g.kick; D.turn = t > 0.7 ? 0 : 0.34 * ease(t / 0.05) * Math.exp(-t * 7) * Math.cos(t * 22); }
      if (g.x != null) { cam.x = g.x; cam.z = g.z; } cam.y += g.up * (E.calm && g.up > 0 ? 0.6 : 1); const [dx, dy, dz] = [p.x + 0.385 * k - cam.x, k - cam.y, p.z - cam.z]; const w = g.look;
      cam.yaw = g.from.yaw + wrap(Math.atan2(dx, -dz) - g.from.yaw) * 0.55 * w; cam.pitch = (g.from.pitch + (Math.atan2(dy, Math.hypot(dx, dz)) * 0.8 - g.from.pitch) * w) * (g.t > g.how[0] * 0.6 ? Math.max(w, 1 - ease((g.t / g.how[0] - 0.6) / 0.4)) : 1) + (g.nod || 0);
      if (g.t >= g.how[0]) { D.turn = g.kick ? 0 : D.turn; E.d.go = null; E.go(); }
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
    const last = () => { clear(say); clear(acts); drone.cut(); say.append(...ADMIT.map(flatWhisper), h('p', 'It opens by itself. It’s snowing out there.')); snd.play('open', { v: 0.8, rate: 0.5 }); acts.append(btn('GO OUT', () => { clear(io.stage); resolve(null); }, { cls: 'pixel' })); };
    const show = () => { const [t, b] = TEXT[n]; clear(say); clear(acts); say.append(h('p', t), ...SAYS[n].map(flatWhisper));
      if (n < 4) { acts.append(btn(b, () => { n += 1; snd.play('handle', { v: 0.7, rate: 1.1 - n * 0.14 }); show(); }, { cls: 'pixel' })); return; }
      acts.append(btn(b, last, { cls: 'pixel' }), btn('DON’T SAY IT', () => { say.append(flatWhisper(EXCUSES[no++ % EXCUSES.length])); }, { cls: 'pixel' })); };
    show();
  });
}
