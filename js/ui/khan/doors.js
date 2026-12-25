// The eleventh night (docs/khan/HORROR7.md to HORROR9.md): she goes out to find the caretaker, and the corridor doesn't go
// where it goes. It's about fifty pieces joined end to end by maze.js, with no cut in it, and hardly anybody says anything.
//
// route.js picks what's on the way, and it's different each time. There's no wrong way to go. The pieces are in halls.js (corridors),
// odd.js (rooms that a dormitory hasn't got), school.js and grounds.js, and dread.js is what's coming along behind her.
import { h, win, clear, btn, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { maze } from './maze.js';
import { mat4 } from './gl.js';
import { person } from './places.js';
import { hall, changing, own, steppe } from './halls.js';
import { washroom, low, away, flight, twin, sheets, vast, chairs, pool, lamps, rattle } from './odd.js';
import { passage, classroom, nurse, science, music, library, lockers, gym } from './school.js';
import { greenhouse, yard, roof, arcade, openHall } from './grounds.js';
import { route } from './route.js';
import { dread, scare } from './dread.js';
import { flatWhisper } from './whisper.js';
import { gentle, clamp, ease, wrap, bearing, dist, panOf, hush } from './view.js';

// The payphone's ringing. It's the wool shop, where somebody has to run and get her grandmother.
export const CALL = ['“Wool shop.”', '“This is Agnes Khan! Send the boy for my grandmother!”', '“She’s here. She’s on the other line with you.”', '“That isn’t me! Take it away from her!”', '“I’ll hold it up. You can hear yourself.”', 'It’s your voice. You’re telling your grandmother that you’ve been eating, and that you’re warm, and that she’s not to worry if you don’t ring for a while.', '“So who’s this?”'];
const HERS = (i) => i % 2 === 0;
const long = (t) => clamp(t.length * 62, 2100, 7600);

// All that she says.
const SAYS = {
  start: ['I’m going to find the caretaker, and I’m going to yell at him.'],
  tired: ['I haven’t slept. That’s all it is. Everybody gets like this when they don’t sleep.'],
  home: ['That’s my corridor. I’m going back to bed.'],
  past: ['Don’t look at them.'],
  out: ['There’s something wrong with me.'],
  burnt: ['I know what this is.'],
};
// What the building sounds like, and it's a recording: [which, how loud]. Outside it's the wind, and those pieces have their own.
const BED = { 1: ['hum', 0.55], 2: ['empty', 0.7], 3: ['inside', 0.75], 4: ['inside', 0.5] };

const both = (a, b) => function twice(...x) { a?.apply(this, x); return b?.apply(this, x); };
// More for a piece to do, after what it does already.
const more = (s, o) => { for (const k of ['enter', 'leave', 'step', 'live', 'fresh']) if (o[k]) o[k] = s[k] ? both(s[k], o[k]) : o[k]; return Object.assign(s, o); };
// What's behind her is locked for good once she's a little way in.
const shutBehind = (far) => ({ fresh() { this.shut = false; }, step(E) { if (!this.shut && E.cam.z < -far && E.unseen('in', far - 0.4)) { this.shut = true; E.seal(this, 'in'); } } });
const crowd = (E) => { let d = 99; for (const p of E.cur.people) if (p.it.on !== false) d = Math.min(d, dist(E.cam, p.x, p.z)); return d; };

// ── what can happen in an ordinary one ──
const TRICKS = {
  // The lights go out one after another, once she's gone under them.
  behind: { fresh() { for (const l of this.lights) if (l.set) { l.i = l.was ??= l.i; l.gone = false; l.set(true); } }, step(E) { for (const l of this.lights) if (l.set && !l.gone && E.cam.z < l.z - 2.3) { l.gone = true; l.i = 0; l.set(false); snd.play('clunk', { v: 0.6, pan: panOf(bearing(E.cam, l.x, l.z)), rate: 0.95 + Math.random() * 0.1 }); } } },
  // From the inside of a room, when she's right next to the door of it.
  knock: { fresh() { this.knocked = false; }, step(E) { if (this.knocked || gentle()) return; const q = this.spots[Math.floor(this.spots.length / 2)]; if (!q || E.cam.z > q[1] + 0.1) return; this.knocked = true; snd.knock(2, { v: 0.75, pan: panOf(bearing(E.cam, q[0], q[1])) }); } },
};

export function doorsWidget(io, spec) {
  const plan = spec.route || route(); const { nodes, main } = plan; const by = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const phone = { state: '', bell: 1.4, line: null }; let D = null; let bed = null; let bedIs = '';
  const said = new Set(); const say = (E, k) => { if (said.has(k)) return; said.add(k); E.W.say(...SAYS[k]); };
  const tone = (what) => { const [name, v] = what || []; if (name === bedIs) return; bedIs = name; bed?.stop(2.2); bed = name ? snd.loop(name, { v: 0.0001 }) : null; bed?.set({ v }); };
  // She answers it, and she can't put it back afterwards.
  const answer = async (E) => {
    if (phone.state) return; const s = E.cur; phone.state = 'on'; E.offer(null); E.stop(); s.at.lift.up(); snd.play('handset', { v: 0.9, take: 0 }); phone.line = snd.loop('line', { v: 0.7 }); E.W.drop();
    for (const [i, l] of CALL.entries()) { await sleep(i ? long(CALL[i - 1]) : 900); if (E.over || !E.V.alive) return; E.S.say(l, { ms: long(l) + 600, cls: HERS(i) ? 'hi' : '' }); }
    await sleep(2300); phone.line?.stop(0.02); phone.line = null; if (E.over || !E.V.alive) return;
    snd.play('handset', { v: 0.8, take: 1 }); phone.state = 'done'; E.S.clear(); E.go();
  };
  const after = (n) => main[n.p + 1]?.id;

  // ── each kind of them ──
  const KIND = {
    // The door that she came out of is locked.
    start: (E, n) => { const s = hall(E.G, { len: 14.5, end: n.way, mouth: 'door', shoes: 'out', lit: [1, 1, 1], board: -5.2 }); s.ports.in.door = { k: 0, open: false, locked: true }; return more(s, { enter() { say(E, 'start'); } }); },
    phone: (E, n) => more(hall(E.G, { len: 13, end: n.way, shoes: 'in', lit: [1, 0], phone: { z: -6.4 }, seed: 2 }), { fresh() { if (phone.state) this.at.lift.up(); },
      step(_, dt) {
        const { x, z } = this.at.phone; const d = dist(E.cam, x, z); const b = bearing(E.cam, x, z); if (phone.state) return;
        phone.bell -= dt; if (phone.bell <= 0) { phone.bell = 4.6; phone.ring = snd.play('bells', { v: clamp(1.5 / (0.8 + d * 0.28), 0.16, 0.9), pan: panOf(b), far: d > 9 ? 900 : false }); } if (d < 1.35 && Math.abs(b) < 1.15) E.offer('PICK IT UP', () => { phone.ring?.(0.05); answer(E); }); else E.offer(null);
      }, leave() { E.offer(null); phone.ring?.(1.2); } }),
    // The same one again. It's off the hook, and the lamp's out, and where she came in isn't there any more, if she looks.
    off: (E) => { const s = hall(E.G, { len: 13, end: 'door', shoes: 'out', lit: [0, 1], hand: 0.25, phone: { z: -6.4, off: true }, seed: 2 }); s.at.lamp.on(false); return more(s, { fresh() { this.wall = false; }, step() { if (!this.wall && E.cam.z < -4.5 && E.unseen('in', 3.4)) { this.wall = true; E.swap(this, 'in', 'stub'); } } }); },
    hall: (E, n) => { const { way, trick, small, ...o } = n.o; const s = hall(E.G, { hand: 0.18, ...o, open: trick === 'ajar', end: way === 'both' ? 't' : way || 'door', mouth: o.mouth || 'door' }); return TRICKS[trick] ? more(s, { ...TRICKS[trick] }) : s; },
    // The shoes are in a line down the middle, and there's somebody at the end. The lights go, and there isn't.
    line: (E, n) => more(hall(E.G, { len: 17, end: 'door', mouth: 'door', open: true, shoes: 'line', lit: [1, 0, 1], snow: 6.5, people: [[0.05, -16]], hand: 0.5, seed: 5, ...n.o }), { fresh() { this.gone = 0; this.people[0].it.on = true; for (const l of this.lights) l.i = l.was ??= l.i; },
      step(_, dt) { const p = this.people[0].it; hush(p.on ? crowd(E) : 99, 7, 2.2); if (!this.gone && crowd(E) < 11) { this.gone = 0.001; snd.play('clunk', { v: 0.9 }); } if (this.gone && this.gone < 2) { this.gone += dt; const dark = this.gone < 1; if (this.gone > 0.45) p.on = false; for (const l of this.lights) { if (dark === (l.i === 0)) continue; l.i = dark ? 0 : l.was; l.set?.(!dark); if (!dark && l === this.lights[0]) snd.play('clunk', { v: 0.9 }); } } } }),
    // The door at the other end of it's locked, and there's a coat hanger. It's been following her down the rail, and it doesn't make a sound.
    change: (E, n) => more(changing(E.G), { fresh() { this.changed = this.ready = false; this.swing = 0; },
      step(_, dt) {
        const { cam } = E; const { x, y } = this.rail; const off = Math.abs(wrap(cam.yaw)); if (!this.changed && cam.z < -3.9 && E.unseen('in', 3)) { this.changed = true; E.swap(this, 'in', after(n)); } if (gentle() || !this.changed) return;
        if (!this.swing) { if (off < 1.15 && cam.z < -4.1) { this.z = clamp(cam.z + 0.6, this.end.z + 0.5, -2.8); this.hanger.m = mat4.at(x, y, this.z, 0.1, 0, 0.3); this.ready = true; } if (this.ready && off >= 1.15) this.swing = 0.001; return; }
        this.swing += dt; const k = E.calm ? 0 : Math.exp(-this.swing * 0.32); this.hanger.m = mat4.at(x, y, this.z, 0.1 + 0.25 * Math.sin(this.swing * 1.3) * k, 0, 0.3 * Math.cos(this.swing * 4.6) * k);
      } }),
    wash: (E, n) => washroom(E.G, n.o), low: (E) => low(E.G), away: (E) => away(E.G), rattle: (E, n) => rattle(E.G, n.o), flight: (E, n) => flight(E.G, n.o), chairs: (E, n) => chairs(E.G, n.o), twin: (E, n) => twin(E.G, n.o), sheets: (E, n) => sheets(E.G, n.o), pool: (E) => pool(E.G), lamps: (E) => lamps(E.G), vast: (E) => vast(E.G),
    over: (E) => hall(E.G, { len: 15, end: 'door', mouth: 'door', over: true, shoes: 'out', lit: [1, 0, 1], hand: 0.3, seed: 9 }),
    // Room 214, and she's come in where the window is.
    own: (E) => more(own(E.G, spec.look || {}), { hand: 0.3, enter(_, from) { if (from === 'in') say(E, 'tired'); }, ...shutBehind(3) }),
    turn: (E) => more(hall(E.G, { len: 30, end: 'door', mouth: 'door', lit: [1, 1, 0, 1, 1], hand: 0.3, seed: 11, things: false, fine: 0.3 }), { twist() { return E.calm ? null : { k: Math.PI * 2, y: 1.25, z0: 2, z1: 28, at: ease((-E.cam.z - 2) / 26) }; } }),
    passage: (E, n) => passage(E.G, n.o), classroom: (E, n) => classroom(E.G, n.o), nurse: (E, n) => nurse(E.G, n.o), science: (E, n) => science(E.G, n.o), music: (E, n) => music(E.G, n.o), library: (E, n) => library(E.G, n.o), lockers: (E, n) => lockers(E.G, n.o), gym: (E, n) => gym(E.G, n.o),
    greenhouse: (E, n) => greenhouse(E.G, n.o), yard: (E, n) => yard(E.G, n.o), roof: (E, n) => roof(E.G, n.o), arcade: (E, n) => arcade(E.G, n.o), openHall: (E, n) => openHall(E.G, n.o),
    // The one that she started in, and she walks down it to her own door.
    home: (E) => more(hall(E.G, { len: 14.5, end: 'door', mouth: 'door', shoes: 'out', lit: [1, 1, 1], board: -5.2 }), { quiet: true, enter(_, from) { if (from === 'in') say(E, 'home'); } }),
    past: (E) => more(hall(E.G, { len: 15, end: 'left', mouth: 'door', doors: 0, lit: [0, 1, 0], people: [[0.36, -7.2]], hand: 0.45, seed: 7 }), { enter(_, from) { if (from === 'in') say(E, 'past'); }, fresh() { Object.assign(this.people[0], { x: 0.36, z: -7.2 }); },
      step() { const { cam, G } = E; const p = this.people[0]; const d = crowd(E); hush(d, 7, 2.2); G.fx.sick = !E.calm && !gentle() && d < 2.4 ? 0.36 * (1 - d / 2.4) : 0;
        // She has to go past them, and then they're behind her.
        if (cam.z < p.z - 1.6 && cam.z > -13 && Math.abs(bearing(cam, p.x, p.z)) > 1.4) { p.x = 0.02; p.z = cam.z + 1.7; } }, leave() { E.G.fx.sick = 0; } }),
    crowd: (E) => { const s = hall(E.G, { len: 15, end: 'door', open: true, lit: [1, 0, 1], hand: 0.4, seed: 8 }); s.people = s.spots.filter(([, z]) => z < -2 && z > -13.6).map(([x, z]) => ({ x, z, it: person(E.G, { w: 0.6, h: 1.78 }) })); return more(s, { step() { hush(crowd(E), 40, 9); } }); },
    out: (E) => more(steppe(E.G), { enter(_, from) { hush(99); if (from === 'in') { say(E, 'out'); E.d.wind ??= snd.loop('gale', { v: 0.8 }); } }, ...shutBehind(4) }),
    burnt: (E) => more(hall(E.G, { len: 13, end: 'wall', mouth: 'door', burnt: true, snow: 0, hand: 1.15 }), { enter() { say(E, 'burnt'); E.d.wind?.stop(1.5); }, step() { if (E.cam.z < -this.len + 1.35 && Math.abs(wrap(E.cam.yaw)) < 1) E.end(null, 1100); } }),
  };

  // ── the door that's got something behind it ──
  // It won't open when she gets there. The handle goes down by itself, and it's quiet, and then it opens.
  const trap = (E, s) => { const him = { x: 0, z: 0, it: person(E.G, { w: 0.62, h: 1.86, on: false }) }; s.people.push(him); return more(s, { fresh() { him.it.on = false; this.ports.out.door.shy = !E.d.scared; this.set = 0; },
    step(_, dt) {
      if (E.d.scared) return; const { cam } = E; const p = this.ports.out; const d = dist(cam, p.x, p.z); const b = Math.abs(bearing(cam, p.x, p.z)); snd.hush(this.set ? 0.12 : clamp((d - 2.6) / 4, 0.12, 1), 0.9);
      if (!this.set) { if (d < 2.5 && b < 0.8) { this.set = 0.001; E.ask(p.door, 7); } return; } this.set += dt; if (b > 0.9 || d > 3.6 || !(this.set > 2.9 || (d < 1.15 && this.set > 0.9))) return;
      E.d.scared = E.d.busy = true; D.over(); tone(null); scare(E, this, him, () => { E.d.busy = false; p.door.shy = false; });
    } }); };

  const segs = { stub: (E) => hall(E.G, { len: 1.3, doors: 0, lit: [0], things: false }) };
  for (const n of nodes) segs[n.id] = (E) => { let s = KIND[n.kind](E, n); s.next = n.kind === 'change' ? {} : n.next; if (n.id === plan.scare && !gentle()) s = trap(E, s); return more(s, { enter(_, from) { if (from === 'in' && n.act === 2 && n.kind !== 'passage') say(E, 'tired'); arrive(E, n, from); } }); };
  const arrive = (E, n, from) => {
    if (!D) return; D.entered(n, from); if (!E.d.scared || n.act < 4) tone(n.out || n.kind === 'home' || E.d.scared ? null : BED[n.act]);
    // The bell for the next lesson, and it stops halfway.
    if (n.act === 2 && n.p >= E.d.bell && !E.d.rang) { E.d.rang = true; setTimeout(() => { if (E.V.alive && !E.over) snd.play('chime', { v: 0.75, take: 1, far: 2600 }); }, 3200); }
  };
  return maze(io, spec, {
    label: 'A corridor that keeps turning.', start: spec.start || nodes[0].id, stub: 'stub', speed: 1.85, barefoot: true, segs, all: [...nodes.slice(1).map((n) => n.id), 'stub', 'stub'],
    begin(E) { Object.assign(E.d, { said, scared: gentle(), busy: false, bell: main.findIndex((n) => n.act === 2) + 3 }); E.route = plan; D = E.dread = dread(E, { at: plan.at }); tone(BED[1]); drone.set(null, 2); snd.ready('shut', 'line', 'bare', 'tile', 'hum', 'empty', 'inside', 'gale', 'breath', 'scream', 'knock', 'handle'); E.d.dial = snd.loop('dial', { v: 0.0001 }); E.V.onEnd(() => { E.d.dial?.stop(0.2); phone.line?.stop(0.2); E.d.wind?.stop(0.2); bed?.stop(0.4); snd.hush(1, 0.5); }); },
    step(E, dt) {
      const { d, cam, cur } = E; const n = by[cur.id]; if (n) D.step(dt, n, phone.state === 'on' || d.busy || (n.id === plan.scare && !d.scared));
      // The phone that's off the hook, and hers after she's dropped it.
      const p = ((n?.kind === 'phone' && phone.state === 'done') || n?.kind === 'off') && cur.at.phone; d.dial.set(p ? { v: clamp(0.9 / (0.6 + dist(cam, p.x, p.z) * 0.7), 0, 0.9), pan: panOf(bearing(cam, p.x, p.z)) } : { v: 0.0001 });
    },
  });
}

// ───────────────────────── in words ─────────────────────────
// Where it's always the same, and what it's picked from where it isn't.
const T = {
  start: { say: ['The door shuts behind you.'], as: SAYS.start, go: 'WALK TO THE END' },
  phone: { say: ['The corridor turns left. All the shoes have been turned around so that they’re pointing at the doors, and the payphone’s ringing.'], call: true, go: 'KEEP GOING' },
  off: { say: ['You turn the corner, and it’s the same corridor again. The phone’s off the hook in this one, and the lamp over it has gone out. You look back, and there’s a wall where you came in.'], go: 'OPEN THE DOOR AT THE END' },
  change: { say: ['There are lockers down both sides, and two benches, and a rail with coat hangers on it. The far door’s locked. When you turn around, one of the hangers is right in front of your face.'], go: 'GO BACK OUT' },
  line: { say: ['The shoes are in a line down the middle of this one, and there’s snow on the floor. There’s somebody at the far end, and then the lights go out for a second and there isn’t.'], go: 'WALK TO THE END', on: 'snow' },
  nest: { say: ['You open a door, and it’s a cupboard. There’s a door at the back of the cupboard. You open that one, and it’s a cupboard, too.'], go: 'OPEN THE NEXT ONE', on: 'open' },
  wash: { say: ['It’s a washroom. There’s a pair of boots under one of the stalls. When you look again, all four of the doors are open, and it’s empty.'], go: 'GO OUT THE OTHER SIDE', on: 'tile' },
  low: { say: ['The ceiling comes down, and the walls come in, and the door at the end’s only as high as your waist. You have to crawl through it.'], go: 'CRAWL THROUGH' },
  away: { say: ['The door at the end of this one doesn’t get any closer.'], go: 'LOOK AT YOUR FEET', no: ['WALK FASTER', 'You walk faster. It’s exactly as far away as it was.'] },
  rattle: { say: ['There are doors down both sides, and there’s no wall in between them. One of the handles goes down behind you. Then the ones next to you do, and then it’s all of them.'], go: 'RUN', on: 'rattle' },
  own: { say: ['You open it, and it’s Room 214. You’re standing where the window is.'], as: SAYS.tired, go: 'GO OUT OF THE OTHER DOOR' },
  over: { say: ['All of the shoes are on the ceiling, and so are the doors. You step over the lights.'], go: 'KEEP GOING' },
  stairs: { say: ['It’s the stairs. You live on the second floor, and you go down five flights of them.'], go: 'OPEN THE DOOR AT THE BOTTOM', on: 'tile' },
  passage: { say: ['It’s the school. There are windows down one side, and it’s dark out there, and the classrooms are on the other side. A tap’s been left on. It stops once you’ve gone past it.'], go: 'SLIDE THE DOOR OPEN', on: 'tap' },
  scrape: { say: ['It’s your classroom. You walk past the desks to the other door, and you hear a chair move. The one that you’ve just gone past is out in the way.'], go: 'GO OUT AT THE FRONT', on: 'scrape' },
  up: { say: ['It’s your classroom, and all of the chairs are up on the desks. When you look back from the other door they’re down again, and they’ve been pulled out.'], go: 'GO OUT AT THE FRONT', on: 'scrape' },
  nurse: { say: ['It’s the nurse’s office. There’s a curtain around one of the beds, and a pair of boots under the curtain. You look away, and you hear it slide. It’s open now, and the bed’s empty.'], go: 'KEEP GOING', on: 'curtain' },
  science: { say: ['It’s the science room. There’s something in the corner with a sheet over it, and it’s as tall as you are. Each time you look at it, it’s closer to the door.'], go: 'GO PAST IT' },
  music: { say: ['It’s the music room, and the piano’s open. You go past it, and it plays a chord. All of the pictures on the wall are empty.'], go: 'KEEP GOING', on: 'piano' },
  library: { say: ['It’s the library. There’s somebody standing at the end of the shelves, and there’s somebody at the end of the next ones, too, and they’re nearer.'], go: 'DON’T LOOK DOWN THERE' },
  lockers: { say: ['It’s where everybody leaves their shoes. You hear one of the little doors shut. You turn around, and all of them are open.'], go: 'KEEP GOING', on: 'locker' },
  gym: { say: ['It’s the gym, and it’s dark. A ball bounces out in front of you and rolls away.'], go: 'WALK ACROSS', on: 'ball' },
  greenhouse: { say: ['You open the door, and you’re in the greenhouse. Everything in the pots is dead. There’s somebody outside in the snow, and they’re walking around it, and by the time you get to the other door they’re right up against the glass.'], go: 'OPEN IT', on: 'frozen' },
  yard: { say: ['You’re in the middle of the school, with snow on the ground and windows on all four sides. There’s a light on in one of them. By the time you’re across there’s a light in most of them, and there’s somebody standing in each one.'], go: 'KEEP WALKING', on: 'snow' },
  roof: { say: ['You’re on the roof, and it’s windy. Something runs along the wire fence right next to you, and there’s nothing there.'], go: 'GO BACK INSIDE', on: 'fence' },
  openHall: { say: ['It’s a corridor with doors down both sides, and it hasn’t got a ceiling. It’s snowing in here.'], go: 'KEEP GOING', on: 'snow' },
  pool: { say: ['There’s a swimming pool with no water in it, and the way out’s at the bottom of the deep end.'], go: 'CLIMB DOWN', on: 'tile' },
  lamps: { say: ['Only the lamp over you is on. You walk, and the next one comes on, and that one goes out. After a while there’s another one, and it’s behind you.'], go: 'WALK FASTER', on: 'clunk' },
  vast: { say: ['There aren’t any walls. There are pillars, and it’s dark, and there’s one door a long way off with a light over it.'], go: 'WALK TO IT', on: 'tile' },
  home: { say: ['You know this one. All the shoes are the right way around, and your door’s at the end of it.'], as: SAYS.home, go: 'OPEN YOUR OWN DOOR' },
  lefts: { say: ['It isn’t your room. It’s a corridor that turns left, and left again, and left again, and each one’s shorter than the last.'], go: 'KEEP GOING' },
  past: { say: ['There aren’t any doors in this one. There’s somebody standing halfway down it, and you have to go past them.'], as: SAYS.past, go: 'GO PAST THEM' },
  crowd: { say: ['There’s somebody in every doorway.'], go: 'WALK TO THE END' },
  out: { say: ['You go up two flights of stairs and open the door, and it’s snowing, and there’s nothing out here but grass. A long way off there’s another door, standing up by itself with a light over it.'], as: SAYS.out, go: 'OPEN IT', on: 'snow' },
  burnt: { say: ['The walls have been on fire. There’s a church door at the end, with a bar across it.'], as: SAYS.burnt, go: 'WALK TO THE END', on: 'snow', cut: true },
};
const some = (n, l) => { const q = [...l]; const o = []; while (o.length < n) o.push(q.splice(Math.floor(Math.random() * q.length), 1)[0]); return o; };
const inWords = () => ['start', 'phone', 'off', ...some(4, ['change', 'line', 'nest', 'wash', 'low', 'away', 'rattle']), ...some(1, ['own', 'over']), 'stairs', 'passage', ...some(4, [some(1, ['scrape', 'up'])[0], 'nurse', ...some(2, ['science', 'music', 'library', 'lockers', 'gym'])]), ...some(3, ['greenhouse', ...some(1, ['yard', 'roof', 'openHall']), ...some(1, ['pool', 'lamps', 'vast'])]), 'home', 'lefts', 'past', 'crowd', 'out', 'burnt'];
export function doorsText(io) {
  return new Promise((resolve) => {
    const list = inWords(); const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let n = 0; let call = 0; let told = false; root.append(win('THE CORRIDOR', [say, acts])); drone.set(null, 2); const bed = snd.loop('inside', { v: 0.45 });
    const talk = (b) => { const l = CALL[call++]; if (!l) return; if (call === 1) { clear(say); snd.play('handset', { v: 0.9, take: 0 }); } say.append(h('p', l)); b.textContent = 'KEEP LISTENING'; if (call >= CALL.length) { say.append(h('p', 'The line goes dead.')); snd.play('handset', { v: 0.8, take: 1 }); b.remove(); } };
    const show = () => {
      const t = T[list[n]]; if (!t) { bed.stop(0.3); clear(io.stage); resolve(null); return; } clear(say); clear(acts); if (t.cut) bed.stop(0.05); snd.play(t.on || 'floor', { v: 0.8 });
      const as = t.as && !(t.as === SAYS.tired && told) ? t.as : []; if (t.as === SAYS.tired) told = true; say.append(...t.say.map((l) => h('p', l)), ...as.map(flatWhisper));
      if (t.call && !call) { snd.play('bells', { v: 0.6 }); const b = btn('PICK IT UP', () => talk(b), { cls: 'pixel' }); acts.append(b); }
      if (t.no) { const b = btn(t.no[0], () => { say.append(h('p', t.no[1])); snd.play('floor'); b.remove(); }, { cls: 'pixel' }); acts.append(b); }
      acts.append(btn(t.go, () => { n += 1; show(); }, { cls: 'pixel' }));
    };
    show();
  });
}
