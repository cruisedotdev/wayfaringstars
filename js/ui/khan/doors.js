// The eleventh night (docs/khan/HORROR7.md): she goes out to find the caretaker, and the corridor doesn't go where it
// goes. It's ten pieces joined end to end by maze.js, with no cut in it, and Khan's the only one talking.
//
// There's a rule. Somebody's already walked it, in one boot and one bare foot, and the prints always go the right way.
// Any other way comes back around to where she was. If she's been lost for two minutes, she can hear them walking on
// ahead of her.
import { h, win, clear, btn, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { maze } from './maze.js';
import { mat4 } from './gl.js';
import { hall, changing, own, steppe } from './halls.js';
import { flatWhisper } from './whisper.js';
import { gentle, clamp, wrap, bearing, dist, panOf, hush } from './view.js';

// The payphone's ringing. It's the wool shop, where somebody has to run and get her grandmother.
export const CALL = ['“Wool shop.”', '“This is Agnes Khan! Send the boy for my grandmother!”', '“She’s here. She’s on the other line with you.”', '“That isn’t me.”', '“You rang us at midnight and got everybody out of bed. She’s laughing so much that she’s had to sit down.”', '“That isn’t me! Take it away from her!”', '“I’ll hold it up. You can hear yourself.”', 'It’s your voice. You’re telling your grandmother that you’ve been eating, and that you’re warm, and that she’s not to worry if you don’t ring for a while.', 'She tells you that she loves you. You say it back to her.', '“So who’s this?”'];
const HERS = (i) => i === 9 || (i % 2 === 0 && i < 7);
const long = (t) => clamp(t.length * 62, 2100, 7600);

const ROUTE = ['start', 'phone', 'off', 'change', 'line', 'short', 'own', 'past', 'crowd', 'out', 'burnt'];
const SAYS = {
  start: ['It’s only the corridor.', 'I’m going to find the caretaker, and I’m going to yell at him.'],
  corner: ['There isn’t a corner here.'],
  fork: ['I’ve lived here for five years. I know where the stairs are.'],
  prints: ['One boot, and one bare foot. Those are mine.'],
  again: ['I was just here.', 'I haven’t turned around. I’d know if I’d turned around.'],
  shoes: ['Who’s turned all the shoes around?'],
  laugh: ['That’s me on the phone. I’m laughing. I’m not laughing.'],
  nophone: ['Somebody’s left it off the hook.'],
  wall: ['I came from there. That was a corridor.'],
  change: ['This is the cupboard with the mops in it.'],
  locked: ['It’s locked.'],
  line: ['That’s not where I came in.', 'It’s snowing in here, too.'],
  gone: ['There was somebody there. I saw them.'],
  own: ['This is my room.', 'I’ve come in through the window. I’m on the second floor.', 'I haven’t slept. That’s all it is. Everybody gets like this when they don’t sleep.'],
  past: ['Don’t look at them.'],
  crowd: ['I can’t hear my feet.'],
  out: ['I’m outside. I never went down any stairs.', 'There’s something wrong with me.'],
  burnt: ['I know what this is.'],
};

export function doorsWidget(io, spec) {
  const flick = (s, E, now, one) => s.lights.forEach((l, i) => { l.i0 ??= l.i; const k = Math.floor(now / 420); const dip = !E.calm && i === one && Math.abs(Math.sin(k * 91.7) * 43758.5) % 1 > 0.84 ? 0.5 : 1; l.i = l.i0 * dip * (E.d.dark > 0 ? 0 : 1); });
  const say1 = (E, k) => E.W.say(...SAYS[k]);
  const crowd = (E, from, to) => { const { cam, cur } = E; let d = 99; for (const p of cur.people) if (p.it.on !== false) d = Math.min(d, dist(cam, p.x, p.z)); hush(d, from, to); return d; };
  const phone = { state: '', bell: 1.4, line: null };
  // She answers it, and she can't put it back afterwards.
  const answer = async (E) => {
    if (phone.state) return; const s = E.cur; phone.state = 'on'; E.offer(null); E.stop(); s.at.lift.up(); snd.play('key', { v: 0.9, rate: 0.7 }); phone.line = snd.loop('line', { v: 0.3 }); drone.duck(0.25, 0.6); E.W.drop();
    for (const [i, l] of CALL.entries()) { await sleep(i ? long(CALL[i - 1]) : 700); if (E.over || !E.V.alive) return; E.S.say(l, { ms: long(l) + 600, cls: HERS(i) ? 'hi' : '' }); }
    await sleep(2300); phone.line?.stop(0.02); phone.line = null; if (E.over || !E.V.alive) return;
    snd.play('switch', { v: 0.9 }); phone.state = 'done'; E.S.clear(); E.go(); drone.duck(1, 2);
  };
  const segs = {
    stub: (E) => hall(E.G, { len: 1.3, doors: 0, lit: [0], things: false }),
    start: (E) => ({ ...hall(E.G, { len: 14.5, end: 'right', mouth: 'door', shoes: 'out', lit: [1, 1, 1], board: -5.2 }), next: { right: 'phone' }, enter() { say1(E, 'start'); }, live(_, dt, now) { flick(this, E, now, 1); },
      step() { if (E.cam.z < -11) say1(E, 'corner'); if (E.cam.z > -0.75 && Math.abs(wrap(E.cam.yaw)) > 2.4) E.W.say('It won’t open.'); } }),
    // The first way that isn't the right one: left, where the prints go, or right, and all the way around.
    phone: (E) => ({ ...hall(E.G, { len: 13, end: 't', shoes: 'in', lit: [1, 0], phone: { z: -6.4, off: !!phone.state }, prints: 'left', seed: 2 }), next: { left: 'off', right: 'around' },
      enter(_, from) { if (from === 'in' && E.d.been) say1(E, 'again'); E.d.been = true; }, live(_, dt, now) { flick(this, E, now, 0); },
      step(_, dt) {
        const { x, z } = this.at.phone; const d = dist(E.cam, x, z); const b = bearing(E.cam, x, z);
        if (!phone.state) { phone.bell -= dt; if (phone.bell <= 0) { phone.bell = 3.1; snd.play('bells', { v: clamp(1.5 / (0.8 + d * 0.28), 0.16, 0.85), pan: panOf(b), far: d > 9 }); } if (d < 1.35 && Math.abs(b) < 1.15) E.offer('PICK IT UP', () => answer(E)); else E.offer(null); }
        if (E.cam.z < -8.6 && phone.state !== 'on') say1(E, 'fork');
      }, leave() { E.offer(null); } }),
    around: (E) => ({ ...hall(E.G, { len: 9.5, end: 'right', shoes: 'in', lit: [0, 1], seed: 3 }), next: { right: 'phone' }, enter() { E.d.wrong += 1; } }),
    off: (E) => ({ ...hall(E.G, { len: 12, end: 'door', shoes: 'in', lit: [1, 1], hand: 0.25, phone: { z: -6.4, off: true }, prints: 'on', seed: 4 }), next: { out: 'change' }, enter(_, from) { if (from === 'in') say1(E, 'shoes'); }, live(_, dt, now) { flick(this, E, now, 1); },
      step() { if (dist(E.cam, this.at.phone.x, this.at.phone.z) < 2.6) say1(E, phone.state === 'done' ? 'laugh' : 'nophone');
        // Where she came from isn't there any more, if she looks.
        if (!E.d.wall && E.cam.z < -4.5 && E.unseen('in', 3.4)) { E.d.wall = 1; E.swap(this, 'in', 'stub'); } if (E.d.wall === 1 && Math.abs(wrap(E.cam.yaw)) > 2.3) { E.d.wall = 2; say1(E, 'wall'); } } }),
    // A changing room. The door at the other end of it's locked, and there's a coat hanger.
    change: (E) => ({ ...changing(E.G), next: {}, enter() { say1(E, 'change'); },
      step(_, dt) {
        const { cam } = E; const { x, y } = this.rail; const away = Math.abs(wrap(cam.yaw)); if (cam.z < this.end.z + 1.25 && away < 0.9) say1(E, 'locked');
        if (!this.changed && cam.z < -3.9 && E.unseen('in', 3)) { this.changed = true; E.swap(this, 'in', 'line'); }
        // It's been following her down the rail. It doesn't make a sound, and nothing else happens.
        if (gentle() || !this.changed) return;
        if (!this.swing) { if (away < 1.15 && cam.z < -4.1) { this.z = clamp(cam.z + 0.6, this.end.z + 0.5, -2.8); this.hanger.m = mat4.at(x, y, this.z, 0.1, 0, 0.3); this.ready = true; } if (this.ready && away >= 1.15) this.swing = 0.001; return; }
        this.swing += dt; const k = E.calm ? 0 : Math.exp(-this.swing * 0.32); this.hanger.m = mat4.at(x, y, this.z, 0.1 + 0.25 * Math.sin(this.swing * 1.3) * k, 0, 0.3 * Math.cos(this.swing * 4.6) * k);
      } }),
    line: (E) => ({ ...hall(E.G, { len: 17, end: 't', mouth: 'door', open: true, shoes: 'line', lit: [1, 0, 1], snow: 6.5, prints: 'right', people: E.d.gone ? [] : ['far'], hand: 0.5, seed: 5 }), next: { right: 'short', left: 'round' },
      enter(_, from) { if (from === 'in') { if (E.d.lined) say1(E, 'again'); else say1(E, 'line'); E.d.lined = true; } },
      live(_, dt, now) { if (E.d.dark > 0) E.d.dark -= dt; flick(this, E, now, 0); },
      step() { const d = crowd(E, 7, 2.2); if (this.people[0] && !E.d.gone && d < 11) { E.d.gone = true; E.d.dark = 0.9; const p = this.people[0].it; snd.play('switch', { v: 0.8 }); setTimeout(() => { p.on = false; }, 420); setTimeout(() => { if (E.V.alive && !E.over) { snd.play('switch', { v: 0.8 }); E.W.drop(); say1(E, 'gone'); } }, 900); } } }),
    round: (E) => ({ ...hall(E.G, { len: 9.5, end: 'left', open: true, lit: [0, 1], snow: 0, hand: 0.4, seed: 6 }), next: { left: 'again' }, enter() { E.d.wrong += 1; } }),
    // The same one again. It hasn't got a door on the front of it when she comes at it from the side.
    again: (E) => ({ ...hall(E.G, { len: 17, end: 't', open: true, shoes: 'line', lit: [1, 0, 1], snow: 0, prints: 'right', hand: 0.5, seed: 5 }), next: { right: 'short', left: 'round' }, enter(_, from) { if (from === 'in') say1(E, 'again'); }, live(_, dt, now) { flick(this, E, now, 0); } }),
    short: (E) => ({ ...hall(E.G, { len: 5.4, end: 'door', doors: 0, lit: [1], snow: 0, prints: 'on', hand: 0.4 }), next: { out: 'own' } }),
    // Room 214, and she's come in where the window is.
    own: (E) => ({ ...own(E.G, spec.look || {}), next: { out: 'past' }, hand: 0.3, enter(_, from) { if (from === 'in') say1(E, 'own'); }, step() { if (!this.shut && E.cam.z < -3 && E.unseen('in', 2.6)) { this.shut = true; E.seal(this, 'in'); } } }),
    past: (E) => ({ ...hall(E.G, { len: 15, end: 'left', mouth: 'door', doors: 0, lit: [0, 1, 0], people: [[0.36, -7.2]], hand: 0.45, seed: 7 }), next: { left: 'crowd' }, enter(_, from) { if (from === 'in') say1(E, 'past'); }, live(_, dt, now) { flick(this, E, now, 1); },
      step() { const { cam, G } = E; const p = this.people[0]; const d = crowd(E, 7, 2.2); G.fx.sick = !E.calm && !gentle() && d < 2.4 ? 0.36 * (1 - d / 2.4) : 0;
        // She has to go past them, and then they're behind her.
        if (cam.z < p.z - 1.6 && cam.z > -13 && Math.abs(bearing(cam, p.x, p.z)) > 1.4) { p.x = 0.02; p.z = cam.z + 1.7; } }, leave() { E.G.fx.sick = 0; } }),
    crowd: (E) => { const s = hall(E.G, { len: 15, end: 'door', open: true, lit: [1, 0, 1], hand: 0.4, seed: 8 }); const { people } = hall(E.G, { len: 1, doors: 0, people: s.spots.filter(([, z]) => z < -2 && z > -13.6) }); return { ...s, people, next: { out: 'out' }, enter() { say1(E, 'crowd'); }, step() { crowd(E, 40, 9); } }; },
    out: (E) => ({ ...steppe(E.G), next: { out: 'burnt' }, enter(_, from) { hush(99); if (from === 'in') { say1(E, 'out'); E.d.wind ??= snd.loop('wind', { v: 0.4 }); } }, step() { if (!this.shut && E.cam.z < -4 && E.unseen('in', 3)) { this.shut = true; E.seal(this, 'in'); } } }),
    burnt: (E) => ({ ...hall(E.G, { len: 13, end: 'wall', mouth: 'door', burnt: true, snow: 0, hand: 1.15 }), next: {}, enter() { say1(E, 'burnt'); drone.cut(); E.d.wind?.stop(1.5); }, step() { if (E.cam.z < -this.len + 1.35 && Math.abs(wrap(E.cam.yaw)) < 1) E.end(null, 1100); } }),
  };
  return maze(io, spec, {
    label: 'A corridor that keeps turning.', start: 'start', stub: 'stub', speed: 1.85, segs,
    begin(E) { Object.assign(E.d, { best: 0, since: 0, wrong: 0, dark: 0, step: 0, foot: 0 }); drone.set('tape', 2); snd.ready('dial', 'line', 'bells', 'bare', 'wind'); E.d.dial = snd.loop('dial', { v: 0.0001 }); E.V.onEnd(() => { E.d.dial?.stop(0.2); phone.line?.stop(0.2); E.d.wind?.stop(0.2); }); },
    step(E, dt) {
      const { d, cam, cur } = E; const at = ROUTE.indexOf(cur.id); if (at > d.best) { d.best = at; d.since = 0; d.wrong = 0; if (at >= 4) drone.set('empty', 2); }
      if (phone.state !== 'on') d.since += dt;
      // The phone that's off the hook, and hers after she's dropped it.
      const p = (cur.id === 'off' || (cur.id === 'phone' && phone.state === 'done')) && cur.at.phone; d.dial.set(p ? { v: clamp(0.5 / (0.6 + dist(cam, p.x, p.z) * 0.7), 0, 0.5), pan: panOf(bearing(cam, p.x, p.z)) } : { v: 0.0001 });
      // Two minutes, or twice around, and there's somebody walking ahead of her with one boot on.
      const way = { phone: 'left', line: 'right', again: 'right', off: 'out', short: 'out', start: 'right', past: 'left', around: 'right', round: 'left' }[cur.id];
      if ((d.since > 110 || d.wrong >= 2) && way && phone.state !== 'on') { const q = cur.ports[way]; if (d.wrong >= 2 || d.since > 125) say1(E, 'prints'); d.step -= dt; if (d.step <= 0 && !E.W.busy) { d.foot = (d.foot + 1) % 9; d.step = d.foot ? 0.62 : 3.4; const far = dist(cam, q.x, q.z) + d.foot * 0.8; snd.play(d.foot % 2 ? 'floor' : 'bare', { v: clamp(1.5 / (1 + far * 0.16), 0.2, 0.8), pan: panOf(bearing(cam, q.x, q.z)), far: far > 9 }); } }
    },
  });
}

// ───────────────────────── in words ─────────────────────────
const TEXT = [
  { say: ['The door shuts behind you.'], as: SAYS.start, go: [['WALK TO THE END', 1]] },
  { say: ['The corridor turns right. All the shoes have been turned around so that they’re pointing at the doors, and the payphone’s ringing.'], as: SAYS.corner, call: true, go: [['KEEP GOING', 1]] },
  { say: ['It goes left, and it goes right. There are footprints on the floor, one boot and one bare foot, and they go left.'], as: SAYS.fork, go: [['GO LEFT', 1], ['GO RIGHT', 0]] },
  { say: ['There’s another payphone, and somebody’s left it off the hook. You look back, and there’s a wall behind you.'], as: SAYS.wall, go: [['OPEN THE DOOR AT THE END', 1]] },
  { say: ['There are lockers down both sides, and two benches, and a rail with coat hangers on it. The far door’s locked. When you turn around, one of the hangers is right in front of your face.'], as: SAYS.change, go: [['GO BACK OUT', 1]] },
  { say: ['It isn’t the same corridor. The shoes are in a line down the middle of it, and there’s snow on the floor. There’s somebody at the far end, and then the lights go out for a second and there isn’t.'], as: SAYS.gone, go: [['WALK TO THE END', 1]] },
  { say: ['It goes left, and it goes right. The footprints go right.'], as: SAYS.prints, go: [['GO LEFT', 0], ['GO RIGHT', 1]] },
  { say: ['You open a door, and it’s Room 214. You’re standing where the window is.'], as: SAYS.own, go: [['GO OUT OF THE OTHER DOOR', 1]] },
  { say: ['There aren’t any doors in this one. There’s somebody standing halfway down it, and you have to go past them.'], as: SAYS.past, go: [['GO PAST THEM', 1]] },
  { say: ['There’s somebody in every doorway.'], as: SAYS.crowd, go: [['WALK TO THE END', 1]] },
  { say: ['You open the last door, and it’s snowing, and there’s nothing out here but grass. A long way off there’s another door, standing up by itself with a light over it.'], as: SAYS.out, go: [['OPEN IT', 1]] },
  { say: ['The walls have been on fire. There’s a church door at the end, with a bar across it.'], as: SAYS.burnt, go: [['WALK TO THE END', 1]] },
];
export function doorsText(io) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let n = 0; let call = 0; root.append(win('THE CORRIDOR', [say, acts]));
    const talk = (b) => { const l = CALL[call++]; if (!l) return; if (call === 1) { clear(say); snd.play('key', { v: 0.9, rate: 0.7 }); } say.append(h('p', l)); b.textContent = 'KEEP LISTENING'; if (call >= CALL.length) { say.append(h('p', 'The line goes dead.')); snd.play('switch', { v: 0.9 }); b.remove(); } };
    const show = (again) => {
      const t = TEXT[n]; if (!t) { clear(io.stage); resolve(null); return; } clear(say); clear(acts); if (n >= 9) drone.cut(); snd.play(n > 5 && n !== 7 ? 'snow' : 'floor');
      if (again) say.append(h('p', 'It goes around, and around again, and you’re back where you were.'), flatWhisper(SAYS.again[0])); say.append(...t.say.map((l) => h('p', l)), ...(again ? [] : t.as.map(flatWhisper)));
      if (t.call && !call) { snd.play('bells', { v: 0.6 }); const b = btn('PICK IT UP', () => talk(b), { cls: 'pixel' }); acts.append(b); }
      for (const [l, k] of t.go) acts.append(btn(l, () => { n += k; show(!k); }, { cls: 'pixel' }));
    };
    show();
  });
}
