// The eleventh night (docs/khan/HORROR7.md, HORROR8.md): she goes out to find the caretaker, and the corridor doesn't go
// where it goes. It's thirty-six pieces joined end to end by maze.js, with no cut in it, and hardly anybody says
// anything.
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
import { person } from './places.js';
import { hall, changing, own, steppe } from './halls.js';
import { washroom, low, away, flight, twin, sheets, vast, chairs, pool, lamps } from './odd.js';
import { flatWhisper } from './whisper.js';
import { gentle, clamp, ease, wrap, bearing, dist, panOf, hush } from './view.js';

// The payphone's ringing. It's the wool shop, where somebody has to run and get her grandmother.
export const CALL = ['“Wool shop.”', '“This is Agnes Khan! Send the boy for my grandmother!”', '“She’s here. She’s on the other line with you.”', '“That isn’t me! Take it away from her!”', '“I’ll hold it up. You can hear yourself.”', 'It’s your voice. You’re telling your grandmother that you’ve been eating, and that you’re warm, and that she’s not to worry if you don’t ring for a while.', '“So who’s this?”'];
const HERS = (i) => i % 2 === 0;
const long = (t) => clamp(t.length * 62, 2100, 7600);

const NEST = ['n1', 'n2', 'n3', 'n4', 'n5'];
const LEFT = ['l1', 'l2', 'l3', 'l4', 'l5'];
const ROUTE = ['start', 'phone', 'off', 'change', 'line', 'short', ...NEST, 'wash', 'low', 'away', 'down1', 'down2', 'down3', 'down4', 'own', 'over', ...LEFT, 'chairs', 'twin', 'sheets', 'home', 'turn', 'pool', 'lamps', 'vast', 'past', 'crowd', 'up1', 'up2', 'out', 'burnt'];
// What's humming, from there on.
const HUM = { start: 'tape', line: 'empty', home: null, turn: 'empty', pool: 'tape', lamps: 'empty', vast: 'village', past: 'empty' };
// Most of it goes by without her saying a word.
const SAYS = {
  start: ['I’m going to find the caretaker, and I’m going to yell at him.'],
  corner: ['There isn’t a corner here.'],
  prints: ['One boot, and one bare foot. Those are mine.'],
  again: ['I haven’t turned around. I’d know if I’d turned around.'],
  wall: ['I came from there. That was a corridor.'],
  locked: ['It’s locked.'],
  line: ['That’s not where I came in.'],
  gone: ['There was somebody there. I saw them.'],
  floors: ['There are only two floors.'],
  own: ['I’ve come in through my own window.', 'I haven’t slept. That’s all it is. Everybody gets like this when they don’t sleep.'],
  left: ['I’ve turned left four times.'],
  twin: ['They stop when I stop.'],
  home: ['That’s it. That’s my corridor. I’m going back to bed.'],
  past: ['Don’t look at them.'],
  out: ['I went up the stairs, and I’m outside.', 'There’s something wrong with me.'],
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
  const dim = (one) => function live(E, dt, now) { flick(this, E, now, one); };
  // What's behind her is locked for good once she's a little way in.
  const shutBehind = (far) => ({ fresh() { this.shut = false; }, step(E) { if (!this.shut && E.cam.z < -far && E.unseen('in', far - 0.4)) { this.shut = true; E.seal(this, 'in'); } } });
  const segs = {
    stub: (E) => hall(E.G, { len: 1.3, doors: 0, lit: [0], things: false }),
    start: (E) => ({ ...hall(E.G, { len: 14.5, end: 'right', mouth: 'door', shoes: 'out', lit: [1, 1, 1], board: -5.2 }), next: { right: 'phone' }, enter() { say1(E, 'start'); }, live: dim(1),
      step() { if (E.cam.z < -11) say1(E, 'corner'); if (E.cam.z > -0.75 && Math.abs(wrap(E.cam.yaw)) > 2.4) E.W.say('It won’t open.'); } }),
    // The first way that isn't the right one: left, where the prints go, or right, and all the way around.
    phone: (E) => ({ ...hall(E.G, { len: 13, end: 't', shoes: 'in', lit: [1, 0], phone: { z: -6.4 }, prints: 'left', seed: 2 }), next: { left: 'off', right: 'around' }, live: dim(0), fresh() { if (phone.state) this.at.lift.up(); },
      enter(_, from) { if (from === 'in' && E.d.been) say1(E, 'again'); E.d.been = true; },
      step(_, dt) {
        const { x, z } = this.at.phone; const d = dist(E.cam, x, z); const b = bearing(E.cam, x, z); if (phone.state) return;
        phone.bell -= dt; if (phone.bell <= 0) { phone.bell = 3.1; snd.play('bells', { v: clamp(1.5 / (0.8 + d * 0.28), 0.16, 0.85), pan: panOf(b), far: d > 9 }); } if (d < 1.35 && Math.abs(b) < 1.15) E.offer('PICK IT UP', () => answer(E)); else E.offer(null);
      }, leave() { E.offer(null); } }),
    around: (E) => ({ ...hall(E.G, { len: 9.5, end: 'right', shoes: 'in', lit: [0, 1], seed: 3 }), next: { right: 'phone' }, enter() { E.d.wrong += 1; } }),
    off: (E) => ({ ...hall(E.G, { len: 12, end: 'door', shoes: 'in', lit: [1, 1], hand: 0.25, phone: { z: -6.4, off: true }, prints: 'on', seed: 4 }), next: { out: 'change' }, live: dim(1), fresh() { this.wall = 0; },
      // Where she came from isn't there any more, if she looks.
      step() { if (!this.wall && E.cam.z < -4.5 && E.unseen('in', 3.4)) { this.wall = 1; E.swap(this, 'in', 'stub'); } if (this.wall === 1 && Math.abs(wrap(E.cam.yaw)) > 2.3) { this.wall = 2; say1(E, 'wall'); } } }),
    // A changing room. The door at the other end of it's locked, and there's a coat hanger.
    change: (E) => ({ ...changing(E.G), next: {}, fresh() { this.changed = this.ready = false; this.swing = 0; },
      step(_, dt) {
        const { cam } = E; const { x, y } = this.rail; const off = Math.abs(wrap(cam.yaw)); if (cam.z < this.end.z + 1.25 && off < 0.9) say1(E, 'locked');
        if (!this.changed && cam.z < -3.9 && E.unseen('in', 3)) { this.changed = true; E.swap(this, 'in', 'line'); }
        // It's been following her down the rail. It doesn't make a sound, and nothing else happens.
        if (gentle() || !this.changed) return;
        if (!this.swing) { if (off < 1.15 && cam.z < -4.1) { this.z = clamp(cam.z + 0.6, this.end.z + 0.5, -2.8); this.hanger.m = mat4.at(x, y, this.z, 0.1, 0, 0.3); this.ready = true; } if (this.ready && off >= 1.15) this.swing = 0.001; return; }
        this.swing += dt; const k = E.calm ? 0 : Math.exp(-this.swing * 0.32); this.hanger.m = mat4.at(x, y, this.z, 0.1 + 0.25 * Math.sin(this.swing * 1.3) * k, 0, 0.3 * Math.cos(this.swing * 4.6) * k);
      } }),
    line: (E) => ({ ...hall(E.G, { len: 17, end: 't', mouth: 'door', open: true, shoes: 'line', lit: [1, 0, 1], snow: 6.5, prints: 'right', people: ['far'], hand: 0.5, seed: 5 }), next: { right: 'short', left: 'round' },
      enter(_, from) { if (from === 'in') say1(E, E.d.lined ? 'again' : 'line'); E.d.lined = true; },
      live(_, dt, now) { if (E.d.dark > 0) E.d.dark -= dt; flick(this, E, now, 0); },
      step() { const d = crowd(E, 7, 2.2); if (!E.d.gone && d < 11) { E.d.gone = true; E.d.dark = 0.9; const p = this.people[0].it; snd.play('switch', { v: 0.8 }); setTimeout(() => { p.on = false; }, 420); setTimeout(() => { if (E.V.alive && !E.over) { snd.play('switch', { v: 0.8 }); E.W.drop(); say1(E, 'gone'); } }, 900); } } }),
    round: (E) => ({ ...hall(E.G, { len: 9.5, end: 'left', open: true, lit: [0, 1], snow: 0, hand: 0.4, seed: 6 }), next: { left: 'again' }, enter() { E.d.wrong += 1; } }),
    // The same one again. It hasn't got a door on the front of it when she comes at it from the side.
    again: (E) => ({ ...hall(E.G, { len: 17, end: 't', open: true, shoes: 'line', lit: [1, 0, 1], snow: 0, prints: 'right', hand: 0.5, seed: 5 }), next: { right: 'short', left: 'round' }, enter(_, from) { if (from === 'in') say1(E, 'again'); }, live: dim(0) }),
    short: (E) => ({ ...hall(E.G, { len: 5.4, end: 'door', doors: 0, lit: [1], snow: 0, prints: 'on', hand: 0.4 }), next: { out: 'n1' } }),
    wash: (E) => ({ ...washroom(E.G), next: { out: 'low' } }),
    low: (E) => ({ ...low(E.G), next: { out: 'away' } }),
    away: (E) => ({ ...away(E.G), next: { out: 'down1' } }),
    // She lives on the second floor.
    down1: (E) => ({ ...flight(E.G, { mouth: 'door' }), next: { out: 'down2' } }),
    down2: (E) => ({ ...flight(E.G), next: { out: 'down3' } }),
    down3: (E) => ({ ...flight(E.G), next: { out: 'down4' }, step() { if (this.t > 0.8) say1(E, 'floors'); } }),
    down4: (E) => ({ ...flight(E.G, { end: 'door' }), next: { out: 'own' } }),
    // Room 214, and she's come in where the window is.
    own: (E) => ({ ...own(E.G, spec.look || {}), next: { out: 'over' }, hand: 0.3, enter(_, from) { if (from === 'in') say1(E, 'own'); }, ...shutBehind(3) }),
    over: (E) => ({ ...hall(E.G, { len: 15, end: 'door', mouth: 'door', over: true, shoes: 'out', lit: [1, 0, 1], hand: 0.3, seed: 9 }), next: { out: 'l1' }, live: dim(1) }),
    chairs: (E) => ({ ...chairs(E.G), next: { out: 'twin' } }),
    twin: (E) => { const s = twin(E.G); const { step } = s; let still = 0; let z = 0; return { ...s, next: { out: 'sheets' }, step(_, dt) { step(E, dt); still = Math.abs(E.cam.z - z) < 0.002 ? still + dt : 0; z = E.cam.z; if (still > 0.8 && z < -4 && z > -13) say1(E, 'twin'); } }; },
    sheets: (E) => ({ ...sheets(E.G), next: { out: 'home' } }),
    // The one that she started in, and she walks down it to her own door.
    home: (E) => ({ ...hall(E.G, { len: 14.5, end: 'door', mouth: 'door', shoes: 'out', lit: [1, 1, 1], board: -5.2 }), next: { out: 'turn' }, enter(_, from) { if (from === 'in') say1(E, 'home'); } }),
    turn: (E) => ({ ...hall(E.G, { len: 30, end: 'door', mouth: 'door', lit: [1, 1, 0, 1, 1], hand: 0.3, seed: 11, things: false, fine: 0.3 }), next: { out: 'pool' }, twist() { return E.calm ? null : { k: Math.PI * 2, y: 1.25, z0: 2, z1: 28, at: ease((-E.cam.z - 2) / 26) }; } }),
    pool: (E) => ({ ...pool(E.G), next: { out: 'lamps' } }),
    lamps: (E) => ({ ...lamps(E.G), next: { out: 'vast' } }),
    vast: (E) => ({ ...vast(E.G), next: { out: 'past' } }),
    past: (E) => ({ ...hall(E.G, { len: 15, end: 'left', mouth: 'door', doors: 0, lit: [0, 1, 0], people: [[0.36, -7.2]], hand: 0.45, seed: 7 }), next: { left: 'crowd' }, enter(_, from) { if (from === 'in') say1(E, 'past'); }, live: dim(1), fresh() { Object.assign(this.people[0], { x: 0.36, z: -7.2 }); },
      step() { const { cam, G } = E; const p = this.people[0]; const d = crowd(E, 7, 2.2); G.fx.sick = !E.calm && !gentle() && d < 2.4 ? 0.36 * (1 - d / 2.4) : 0;
        // She has to go past them, and then they're behind her.
        if (cam.z < p.z - 1.6 && cam.z > -13 && Math.abs(bearing(cam, p.x, p.z)) > 1.4) { p.x = 0.02; p.z = cam.z + 1.7; } }, leave() { E.G.fx.sick = 0; } }),
    crowd: (E) => { const s = hall(E.G, { len: 15, end: 'door', open: true, lit: [1, 0, 1], hand: 0.4, seed: 8 }); return { ...s, people: s.spots.filter(([, z]) => z < -2 && z > -13.6).map(([x, z]) => ({ x, z, it: person(E.G, { w: 0.6, h: 1.78 }) })), next: { out: 'up1' }, step() { crowd(E, 40, 9); } }; },
    up1: (E) => ({ ...flight(E.G, { up: true, mouth: 'door' }), next: { out: 'up2' } }),
    up2: (E) => ({ ...flight(E.G, { up: true, end: 'door' }), next: { out: 'out' } }),
    out: (E) => ({ ...steppe(E.G), next: { out: 'burnt' }, enter(_, from) { hush(99); if (from === 'in') { say1(E, 'out'); E.d.wind ??= snd.loop('wind', { v: 0.4 }); } }, ...shutBehind(4) }),
    burnt: (E) => ({ ...hall(E.G, { len: 13, end: 'wall', mouth: 'door', burnt: true, snow: 0, hand: 1.15 }), next: {}, enter() { say1(E, 'burnt'); drone.cut(); E.d.wind?.stop(1.5); }, step() { if (E.cam.z < -this.len + 1.35 && Math.abs(wrap(E.cam.yaw)) < 1) E.end(null, 1100); } }),
  };
  // A cupboard, and there's a door at the back of it, and that's a cupboard.
  NEST.forEach((id, i) => { segs[id] = (E) => ({ ...hall(E.G, { len: 1.12, end: 'door', mouth: 'door', doors: 0, bulb: true, things: false, reach: 0.95, seed: 20 + i }), next: { out: NEST[i + 1] || 'wash' } }); });
  // Left, and left, and left, and left, and each of them's shorter. It would have to go through itself.
  LEFT.forEach((id, i) => { segs[id] = (E) => ({ ...hall(E.G, { len: 9.6 - i * 1.5, end: i === 4 ? 'door' : 'left', mouth: i ? 'open' : 'door', doors: i < 3 ? 1 : 0, shoes: 'in', lit: [i % 2 ? 0 : 1, 1], hand: 0.15, seed: 40 + i }), next: i === 4 ? { out: 'chairs' } : { left: LEFT[i + 1] }, enter(_, from) { if (i === 4 && from === 'in') say1(E, 'left'); } }); });
  return maze(io, spec, {
    label: 'A corridor that keeps turning.', start: spec.start || 'start', stub: 'stub', speed: 1.85, barefoot: true, segs, all: [...ROUTE.slice(1), 'phone', 'around', 'around', 'off', 'round', 'round', 'again', 'again', 'short', 'stub', 'stub'],
    begin(E) { Object.assign(E.d, { best: 0, since: 0, wrong: 0, dark: 0, step: 0, foot: 0 }); drone.set('tape', 2); snd.ready('dial', 'line', 'bells', 'bare', 'tile', 'wind', 'drip'); E.d.dial = snd.loop('dial', { v: 0.0001 }); E.V.onEnd(() => { E.d.dial?.stop(0.2); phone.line?.stop(0.2); E.d.wind?.stop(0.2); }); },
    step(E, dt) {
      const { d, cam, cur } = E; const at = ROUTE.indexOf(cur.id); if (at > d.best) { for (let i = d.best + 1; i <= at; i++) if (ROUTE[i] in HUM) drone.set(HUM[ROUTE[i]], 2.5); d.best = at; d.since = 0; d.wrong = 0; }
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
  { say: ['It goes left, and it goes right. There are footprints on the floor, one boot and one bare foot, and they go left.'], go: [['GO LEFT', 1], ['GO RIGHT', 0]] },
  { say: ['There’s another payphone, and somebody’s left it off the hook. You look back, and there’s a wall behind you.'], as: SAYS.wall, go: [['OPEN THE DOOR AT THE END', 1]] },
  { say: ['There are lockers down both sides, and two benches, and a rail with coat hangers on it. The far door’s locked. When you turn around, one of the hangers is right in front of your face.'], go: [['GO BACK OUT', 1]] },
  { say: ['It isn’t the same corridor. The shoes are in a line down the middle of it, and there’s snow on the floor. There’s somebody at the far end, and then the lights go out for a second and there isn’t.'], as: SAYS.gone, go: [['WALK TO THE END', 1]], on: 'snow' },
  { say: ['It goes left, and it goes right. The footprints go right.'], as: SAYS.prints, go: [['GO LEFT', 0], ['GO RIGHT', 1]], on: 'snow' },
  { say: ['You open a door, and it’s a cupboard. There’s a door at the back of the cupboard. You open that one, and it’s a cupboard, too.'], go: [['OPEN THE NEXT ONE', 1]], on: 'open' },
  { say: ['The fifth one’s a washroom. There’s a pair of boots under one of the stalls. When you look again, all four of the doors are open, and there’s nobody in there.'], go: [['GO OUT THE OTHER SIDE', 1]], on: 'tile' },
  { say: ['The ceiling comes down, and the walls come in, and the door at the end’s only as high as your waist. The corridor on the other side of it’s the right size, but the door at the end of that one doesn’t get any closer.'], go: [['WALK FASTER', 0, 'You walk faster. It’s exactly as far away as it was.'], ['LOOK AT YOUR FEET', 1]] },
  { say: ['You look at your feet and walk, and then you’re there. It’s the stairs. You go down four flights of them.'], as: SAYS.floors, go: [['OPEN THE DOOR AT THE BOTTOM', 1]], on: 'tile' },
  { say: ['You open it, and it’s Room 214. You’re standing where the window is.'], as: SAYS.own, go: [['GO OUT OF THE OTHER DOOR', 1]] },
  { say: ['All of the shoes are on the ceiling, and so are the doors. You step over the lights.', 'After that it’s a corridor that turns left, and left again, and there’s a room full of chairs with their backs to you. They’ve all turned around by the time you get to the other door.', 'Then there’s a corridor with windows in it, and on the other side of them there’s the same corridor. There’s somebody in it, going the same way as you.'], as: SAYS.twin, go: [['DON’T LOOK', 1]] },
  { say: ['There’s a room full of wet sheets, and somebody’s boots behind the third row of them. Then there’s a door, and you know this one. All the shoes are the right way around.'], as: SAYS.home, go: [['OPEN YOUR OWN DOOR', 1]] },
  { say: ['It isn’t your room. It’s another corridor, and it turns over while you’re walking down it, and you’re the right way up the whole time.', 'There’s a swimming pool with no water in it, and the way out’s at the bottom of the deep end. After that there aren’t any walls. There are pillars, and it’s dark, and there’s one door a long way off with a light over it.'], go: [['WALK TO IT', 1]], on: 'tile' },
  { say: ['There aren’t any doors in this one. There’s somebody standing halfway down it, and you have to go past them.'], as: SAYS.past, go: [['GO PAST THEM', 1]] },
  { say: ['There’s somebody in every doorway.'], go: [['WALK TO THE END', 1]] },
  { say: ['You go up two flights of stairs and open the door, and it’s snowing, and there’s nothing out here but grass. A long way off there’s another door, standing up by itself with a light over it.'], as: SAYS.out, go: [['OPEN IT', 1]], on: 'snow' },
  { say: ['The walls have been on fire. There’s a church door at the end, with a bar across it.'], as: SAYS.burnt, go: [['WALK TO THE END', 1]], on: 'snow', cut: true },
];
export function doorsText(io) {
  return new Promise((resolve) => {
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let n = 0; let call = 0; root.append(win('THE CORRIDOR', [say, acts]));
    const talk = (b) => { const l = CALL[call++]; if (!l) return; if (call === 1) { clear(say); snd.play('key', { v: 0.9, rate: 0.7 }); } say.append(h('p', l)); b.textContent = 'KEEP LISTENING'; if (call >= CALL.length) { say.append(h('p', 'The line goes dead.')); snd.play('switch', { v: 0.9 }); b.remove(); } };
    const show = (again) => {
      const t = TEXT[n]; if (!t) { clear(io.stage); resolve(null); return; } clear(say); clear(acts); if (t.cut) drone.cut(); snd.play(t.on || 'floor');
      if (again) say.append(h('p', typeof again === 'string' ? again : 'It goes around, and around again, and you’re back where you were.')); if (again === true) say.append(flatWhisper(SAYS.again[0])); say.append(...t.say.map((l) => h('p', l)), ...(again ? [] : (t.as || []).map(flatWhisper)));
      if (t.call && !call) { snd.play('bells', { v: 0.6 }); const b = btn('PICK IT UP', () => talk(b), { cls: 'pixel' }); acts.append(b); }
      for (const [l, k, no] of t.go) acts.append(btn(l, () => { n += k; show(k ? false : no || true); }, { cls: 'pixel' }));
    };
    show();
  });
}
