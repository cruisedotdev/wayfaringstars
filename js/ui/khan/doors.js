// The eleventh night (docs/khan/HORROR7.md to HORROR10.md): she goes out to find the caretaker, and the corridor doesn't go
// where it goes. It's a lot of pieces joined end to end by maze.js, with no cut in it, and hardly anybody says anything.
//
// route.js picks what's on the way, and it's different each time. There's no wrong way to go. The pieces are in halls.js (corridors),
// odd.js (rooms that a dormitory hasn't got), school.js, grounds.js, annex.js and street.js, and the ones that don't leave her alone are
// in strain.js. Most of them are ordinary, and stay that way. dread.js and nerves.js have what goes on over the top of it.
//
// Nothing jumps out at anybody in here. There's somebody standing in one of the rooms, at the most, and it's easy to miss them.
import { h, win, clear, btn, sleep } from '../dom.js';
import { snd } from './snd.js';
import { drone } from './drone.js';
import { stage } from './nights.js';
import { maze } from './maze.js';
import { mat4 } from './gl.js';
import { person } from './places.js';
import { hall, changing, own, steppe } from './halls.js';
import { washroom, low, away, flight, twin, sheets, vast, chairs, lamps, rattle, behind as aside } from './odd.js';
import { passage, classroom, nurse, science, music, library, lockers, gym } from './school.js';
import { greenhouse, yard, roof, arcade, openHall } from './grounds.js';
import { elevator, brickEnd, laundry, bathhouse, staffroom, grandstand, den } from './annex.js';
import { konbini } from './street.js';
import { gates, racket, keepshut, hold, job, count, asking } from './strain.js';
import { carry } from './lamp.js';
import { shaft } from './shaft.js';
import { pool } from './pool.js';
import { split, dim, around as litWay, mess, lost } from './ways.js';
import { rules, flatRule } from './rule.js';
import { overlay, ORDERS, selfList, isCalm } from './nerves.js';
import { route } from './route.js';
import { deal } from './fright.js';
import { slam, ROOM } from './slam.js';
import { dread } from './dread.js';
import { flatWhisper } from './whisper.js';
import { glances } from './glance.js';
import { gentle, clamp, ease, wrap, bearing, dist, panOf, hush, steps } from './view.js';

// The payphone's ringing. It's the wool shop, where somebody has to run and get her grandmother.
export const CALL = ['“Wool shop.”', '“This is Agnes Khan! Send the boy for my grandmother!”', '“She’s here. She’s on the other line with you.”', '“That isn’t me! Take it away from her!”', '“I’ll hold it up. You can hear yourself.”', 'It’s your voice. You’re telling your grandmother that you’ve been eating, and that you’re warm, and that she’s not to worry if you don’t ring for a while.', '“So who’s this?”'];
const HERS = (i) => i % 2 === 0;
const long = (t) => clamp(t.length * 62, 2100, 7600);

// All that she says.
const SAYS = {
  start: ['I’m going to find the caretaker, and I’m going to yell at him.'],
  tired: ['I haven’t slept. That’s all it is. Everybody gets like this when they don’t sleep.'],
  home: ['That’s my corridor. I’m going back to bed.'],
  sink: ['There’s something on my hands.'], dial: ['I’ll ring somebody.'], shut: ['I want them shut.'],
  out: ['There’s something wrong with me.'],
  burnt: ['I know what this is.'],
};
// What the building sounds like, and it's a recording: [which, how loud]. About half of the time it doesn't sound like anything.
const BED = { dorm: ['hum', 0.4], school: ['empty', 0.5], building: ['hum', 0.35], big: ['inside', 0.5], back: ['inside', 0.4] };

const both = (a, b) => function twice(...x) { a?.apply(this, x); return b?.apply(this, x); };
// More for a piece to do, after what it does already.
const more = (s, o) => { for (const k of ['enter', 'leave', 'step', 'live', 'fresh']) if (o[k]) o[k] = s[k] ? both(s[k], o[k]) : o[k]; return Object.assign(s, o); };
// What's behind her is locked for good once she's a little way in.
const shutBehind = (far) => ({ fresh() { this.shut = false; }, step(E) { if (!this.shut && E.cam.z < -far && E.unseen('in', far - 0.4)) { this.shut = true; E.seal(this, 'in'); } } });
const crowd = (E) => { let d = 99; for (const p of E.cur.people) if (p.it.on !== false) d = Math.min(d, dist(E.cam, p.x, p.z)); return d; };
// The ones where everything that happens is something wrong. When there's nothing the matter with one of them, none of it does.
const STILL = new Set(['wash', 'chairs', 'nurse', 'science', 'music', 'lockers', 'gym', 'classroom', 'rattle', 'roof']);

// ── what can happen in an ordinary one ──
const once = (test, go) => ({ fresh() { this.tricked = false; }, step(E) { if (!this.tricked && test.call(this, E)) { this.tricked = true; go.call(this, E); } } });
const TRICKS = {
  // The lights go out one after another, once she's gone under them.
  behind: { fresh() { for (const l of this.lights) if (l.set) { l.i = l.was ??= l.i; l.gone = false; l.set(true); } }, step(E) { for (const l of this.lights) if (l.set && !l.gone && E.cam.z < l.z - 2.3) { l.gone = true; l.i = 0; l.set(false); snd.play('clunk', { v: 0.4, pan: panOf(bearing(E.cam, l.x, l.z)), rate: 0.95 + Math.random() * 0.1 }); } } },
  // From the inside of a room, a good way behind her.
  knock: once(function (E) { const q = this.spots[0]; return q && !gentle() && E.cam.z < q[1] - 3.4; }, function (E) { const q = this.spots[0]; snd.knock(2, { v: 0.4, far: true, pan: panOf(bearing(E.cam, q[0], q[1])) }); }),
  // One of the doors that she's gone past is open, or all of the shoes are the other way around.
  one: once(function (E) { this.which ??= this.at.doors[Math.floor(Math.random() * Math.max(1, this.at.doors.length - 1))]; const q = this.which; return q && E.cam.z < q.z - 1.5 && aside(E, q.x, q.z, 0.2); }, function () { this.which.set(true); }),
  shoes: once(function (E) { const l = this.at.shoes.filter((q) => q.z > E.cam.z + 0.8); return l.length > 1 && E.cam.z < -5 && l.every((q) => aside(E, q.x, q.z, 0.15)); }, function (E) { for (const q of this.at.shoes) if (q.z > E.cam.z + 0.8) q.set(true); }),
};

// ── what's different when she's looked away (glance.js), in the corridors where nothing else goes on ──
// A pair of shoes isn't there any more, or one of the tubes is out. Later on there's a door open, or a pair of shoes has come out into the middle and it's pointing at her. null: that corridor can't do it.
const any = (l) => l[Math.floor(Math.random() * l.length)];
const around = (x, z, w, h, d) => [x - w, x + w, 0, h, z - d, z + d];
const LOOKS = {
  less(s) { const l = s.at.shoes; if (l.length < 3) return null; const q = any(l.slice(1)); return { box: around(q.x, q.z, 0.3, 0.3, 0.35), saw: 0.35, when: (E) => dist(E.cam, q.x, q.z) > 1.5, do() { q.gone(true); }, back() { q.gone(false); } }; },
  lamp(s) { const l = s.lights.filter((q) => q.set); if (l.length < 2 || s.len < 9.5) return null; const q = any(l); return { box: around(0, q.z, 1.05, 2.5, 2.2), saw: 0.35, when: (E) => dist(E.cam, q.x, q.z) > 5.6, do() { q.gone = true; q.i = 0; q.set(false); }, back() { q.i = q.was ??= q.i; q.gone = false; q.set(true); } }; },
  open(s) { const l = s.at.doors; if (l.length < 2) return null; const q = any(l.slice(1)); return { box: around(q.x, q.z, 0.7, 2.2, 0.6), saw: 0.35, when: (E) => dist(E.cam, q.x, q.z) > 2.4, do() { q.set(true); }, back() { q.set(false); } }; },
  middle(s) { const l = s.at.shoes; if (l.length < 2) return null; let q = null; const boxes = () => (q ? [around(q.x, q.z, 0.3, 0.3, 0.35), around(0.06, q.z, 0.3, 0.3, 0.35)] : []); return { at(E) { q = l.filter((v) => v.z > E.cam.z + 2.4).sort((a, b) => a.z - b.z)[0] || null; return boxes(); }, when: () => !!q, do() { q.to(0.06, 0, q.z, Math.PI - 0.05); }, back() { for (const v of l) v.set(false); q = null; } }; },
};
// A handful for the whole night, with the ones that were there already (one, shoes), and they're spread out. The small ones come first.
const looking = (main, soft) => {
  const had = main.filter((n) => ['one', 'shoes'].includes(n.o.trick)); const on = {}; const ps = had.map((n) => n.p); const l = main.filter((n) => n.kind === 'hall' && !n.o.small && n.o.len >= 6 && n.area !== 'back' && n.p > 3 && !n.who && (!n.o.trick || n.o.trick === 'none' || n.o.trick === 'knock')); const most = soft ? 2 : clamp(5 - had.length, 1, 4);
  while (l.length && Object.keys(on).length < most) { const n = l.splice(Math.floor(Math.random() * l.length), 1)[0]; if (ps.some((p) => Math.abs(p - n.p) < 2)) continue; ps.push(n.p); const small = Math.random() < 0.5 ? ['less', 'lamp'] : ['lamp', 'less']; const big = Math.random() < 0.5 ? ['open', 'middle'] : ['middle', 'open']; on[n.id] = soft || n.p < main.length * 0.4 ? small : [...big, ...small]; } return on;
};

export function doorsWidget(io, spec) {
  const plan = spec.route || route(Math.random, { frights: deal('hall'), ...(gentle() ? { cut: false, who: false, heat: 0.1 } : {}), ...(spec.o || {}) }); if (gentle()) plan.nerves = plan.nerves.filter((q) => q.what === 'self'); const { nodes, main } = plan; const by = Object.fromEntries(nodes.map((n) => [n.id, n])); const from = spec.start ? by[spec.start].p : 0; plan.looks ??= looking(main, gentle());
  const phone = { state: '', bell: 1.4, line: null }; let D = null; let O = null; let bed = null; let bedIs = ''; let bedFor = 0; const mem = spec.mem || { told: [], obeyed: 0, orders: 0 };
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
    start: (E, n) => { const s = hall(E.G, { len: 14.5, end: n.way, mouth: 'door', shoes: 'out', lit: [1, 1, 1], board: -5.2, flip: true }); s.ports.in.door = { k: 0, open: false, locked: true }; return more(s, { enter() { if (!spec.start) say(E, 'start'); } }); },
    phone: (E, n) => more(hall(E.G, { len: 13, end: n.way, mouth: 'door', shoes: 'in', lit: [1, 0], phone: { z: -6.4 }, seed: 2 }), { fresh() { if (phone.state) this.at.lift.up(); },
      step(_, dt) {
        const { x, z } = this.at.phone; const d = dist(E.cam, x, z); const b = bearing(E.cam, x, z); if (phone.state) return;
        phone.bell -= dt; if (phone.bell <= 0) { phone.bell = 4.6; phone.ring = snd.play('bells', { v: clamp(1.5 / (0.8 + d * 0.28), 0.16, 0.9), pan: panOf(b), far: d > 9 ? 900 : false }); } if (d < 1.35 && Math.abs(b) < 1.15) E.offer('PICK IT UP', () => { phone.ring?.(0.05); answer(E); }); else E.offer(null);
      }, leave() { E.offer(null); phone.ring?.(1.2); } }),
    // The same one again. It's off the hook, and the lamp's out, and where she came in isn't there any more, if she looks.
    off: (E) => { const s = hall(E.G, { len: 13, end: 'door', shoes: 'out', lit: [0, 1], hand: 0.25, phone: { z: -6.4, off: true }, seed: 2 }); s.at.lamp.on(false); return more(s, { fresh() { this.wall = false; }, step() { if (!this.wall && E.cam.z < -4.5 && E.unseen('in', 3.4)) { this.wall = true; E.swap(this, 'in', 'stub'); } } }); },
    hall: (E, n) => {
      const { way, trick, small, alt, ...o } = n.o; const s = hall(E.G, { hand: 0.18, ...o, flip: !small, open: trick === 'ajar', end: way === 'both' ? 't' : way || 'door', mouth: o.mouth || 'door' });
      // Somebody's at the other end of it, where she came in. Nothing says so, and they aren't there the second time that she looks.
      if (n.who) { const him = { x: 0.3, z: -0.85, it: person(E.G, { w: 0.56, h: 1.7, on: false }) }; s.people.push(him); return more(s, { fresh() { this.n = 0; this.saw = 0; him.it.on = false; }, step(_, dt) { if (this.n === 0) { if (E.cam.z < Math.max(-7.5, -this.len + 1.8) && aside(E, 0, 0, 0.3)) { this.n = 1; him.it.on = true; } } else if (this.n === 1) { if (!aside(E, him.x, him.z, -0.1)) this.saw += dt; else if (this.saw > 0.35) { this.n = 2; him.it.on = false; } } }, leave() { him.it.on = false; } }); }
      return TRICKS[trick] ? more(s, { ...TRICKS[trick] }) : s;
    },
    // The shoes are in a line down the middle. If there's somebody at the end of it, the lights go, and then there isn't.
    line: (E, n) => more(hall(E.G, { len: 17, end: 'door', mouth: 'door', open: true, shoes: 'line', lit: [1, 0, 1], snow: 6.5, people: [[0.05, -16]], hand: 0.5, seed: 5, din: n.o.din, dout: n.o.dout }), { fresh() { this.went = 0; for (const l of this.lights) l.i = l.was ??= l.i; },
      step(_, dt) { const p = this.people[0].it; if (!p.on && !this.went) return; hush(p.on ? crowd(E) : 99, 7, 2.2); if (!this.went && crowd(E) < 11) { this.went = 0.001; snd.play('clunk', { v: 0.6 }); } if (this.went && this.went < 2) { this.went += dt; const dark = this.went < 1; if (this.went > 0.45) p.on = false; for (const l of this.lights) { if (dark === (l.i === 0)) continue; l.i = dark ? 0 : l.was; l.set?.(!dark); if (!dark && l === this.lights[0]) snd.play('clunk', { v: 0.6 }); } } } }),
    // The door at the other end of it's locked. When she goes back to the one she came in by, it goes somewhere else.
    change: (E, n) => more(changing(E.G), { fresh() { this.changed = false; this.swing = 0; },
      step(_, dt) {
        const { cam } = E; const { x, y } = this.rail; if (!this.changed && cam.z < -3.9 && E.unseen('in', 3)) { this.changed = true; E.swap(this, 'in', after(n)); } if (!this.changed || !n.odd || E.calm) return;
        // One of the hangers is moving a little.
        this.swing += dt; const k = Math.exp(-this.swing * 0.09); this.hanger.m = mat4.at(x, y, -1.55 - 17 * 0.062, 0.05 * Math.sin(this.swing * 1.3) * k, 0, 0.11 * Math.cos(this.swing * 4.6) * k);
      } }),
    wash: (E, n) => washroom(E.G, n.o), low: (E) => low(E.G), away: (E) => away(E.G), rattle: (E, n) => rattle(E.G, n.o), flight: (E, n) => flight(E.G, n.o), chairs: (E, n) => chairs(E.G, n.o), twin: (E, n) => twin(E.G, n.o), sheets: (E, n) => sheets(E.G, n.o), pool: (E, n) => pool(E.G, n.o), vast: (E) => vast(E.G),
    // Somebody's under the other lamp, if there's anybody in this one.
    lamps: (E, n) => { const s = lamps(E.G); s.odd = n.odd; if (!n.who) return s; const him = { x: 0.1, z: 0, it: person(E.G, { w: 0.56, h: 1.7, on: false }) }; (s.people ||= []).push(him); return more(s, { fresh() { this.saw = 0; }, step(_, dt) { const z = this.theirs; if (z == null || this.saw > 0.5) { him.it.on = false; return; } if (aside(E, 0, z, 0.05)) { him.z = z; him.it.on = true; } else if (him.it.on) { this.saw += dt; if (this.saw > 0.5) this.saw = 9; } } }); },
    over: (E) => hall(E.G, { len: 15, end: 'door', mouth: 'door', over: true, shoes: 'out', lit: [1, 0, 1], hand: 0.3, seed: 9 }),
    // Room 214, and she's come in where the window is.
    own: (E) => more(own(E.G, spec.look || {}), { hand: 0.3, enter(_, w) { if (w === 'in') say(E, 'tired'); }, ...shutBehind(3) }),
    turn: (E) => more(hall(E.G, { len: 30, end: 'door', mouth: 'door', lit: [1, 1, 0, 1, 1], hand: 0.3, seed: 11, things: false, fine: 0.3 }), { twist(_E, me) { return E.calm ? null : { k: Math.PI * 2, y: 1.25, z0: 2, z1: 28, at: ease((-me.z - 2) / 26) }; } }),
    passage: (E, n) => passage(E.G, n.o), classroom: (E, n) => classroom(E.G, n.o), nurse: (E, n) => nurse(E.G, n.o), science: (E, n) => science(E.G, n.o), music: (E, n) => music(E.G, { ...n.o, ...ROOM[n.fright] }), library: (E, n) => library(E.G, n.o), lockers: (E, n) => lockers(E.G, { ...n.o, ...ROOM[n.fright] }), gym: (E, n) => gym(E.G, n.o),
    greenhouse: (E, n) => greenhouse(E.G, n.o), yard: (E, n) => yard(E.G, n.o), roof: (E, n) => roof(E.G, n.o), arcade: (E, n) => arcade(E.G, n.o), openHall: (E, n) => openHall(E.G, n.o),
    // The four that are always there (docs/khan/HORROR16.md), and what belongs to them.
    shaft: (E, n) => shaft(E.G, n.o, E), split: (E, n) => split(E.G, n.o), dim: (E, n) => dim(E.G, n.o, E), around: (E, n) => litWay(E.G, n.o), mess: (E, n) => mess(E.G, n.o, E), lost: (E, n) => lost(E.G, n.o),
    // The tenth pass's.
    elevator: (E, n) => elevator(E.G, { ...n.o, odd: n.odd, to: after(n) }, E), laundry: (E, n) => laundry(E.G, { ...n.o, odd: n.odd }, E), bathhouse: (E, n) => bathhouse(E.G, { ...n.o, odd: n.odd }, E), staffroom: (E, n) => staffroom(E.G, { ...n.o, odd: n.odd }, E), grandstand: (E, n) => grandstand(E.G, { ...n.o, odd: n.odd }, E), den: (E, n) => den(E.G, { ...n.o }, E), konbini: (E, n) => konbini(E.G, { ...n.o, odd: n.odd }, E),
    gates: (E, n) => gates(E.G, n.o), racket: (E, n) => racket(E.G, n.o), carry: (E, n) => carry(E.G, n.o, E), hold: (E, n) => hold(E.G, n.o), asking: (E, n) => asking(E.G, n.o), count: (E, n) => count(E.G, n.o),
    keepshut: (E, n) => more(keepshut(E.G, n.o), { enter(_, w) { if (w === 'in') say(E, 'shut'); } }), job: (E, n) => more(job(E.G, { ...n.o, odd: n.odd || Math.random() < 0.3 }), { enter(_, w) { if (w === 'in') say(E, n.o.what === 'dial' ? 'dial' : 'sink'); } }),
    // The one that she started in, and she walks down it to her own door. The first time it's her room, and she goes to bed (horror/act2.js).
    home: (E) => more(hall(E.G, { len: 14.5, end: 'door', mouth: 'door', shoes: 'out', lit: [1, 1, 1], board: -5.2, flip: true }), { quiet: true, enter(_, w) { if (w === 'in' && !plan.cut) say(E, 'home'); } }),
    bed: (E, n) => more(hall(E.G, { len: 14.5, end: 'door', mouth: 'door', shoes: 'out', lit: [1, 1, 1], board: -5.2, flip: true }), { quiet: true, enter(_, w) { if (w === 'in') say(E, 'home'); }, step() { if (this.ports.out.door.k > 0.5) E.end({ part: 1, route: plan, start: after(n), mem, broke: E.rule.broke }, 1300); } }),
    // All of the doors are open, and there isn't anybody.
    crowd: (E) => hall(E.G, { len: 15, end: 'door', mouth: 'door', open: true, lit: [1, 0, 1], hand: 0.4, seed: 8 }),
    out: (E) => more(steppe(E.G), { enter(_, w) { hush(99); if (w === 'in') { say(E, 'out'); E.d.wind ??= snd.loop('gale', { v: 0.8 }); } }, ...shutBehind(4) }),
    burnt: (E) => more(hall(E.G, { len: 13, end: 'wall', mouth: 'door', burnt: true, snow: 0, hand: 1.15 }), { enter() { say(E, 'burnt'); E.d.wind?.stop(1.5); }, step() { if (E.cam.z < -this.len + 1.35 && Math.abs(wrap(E.cam.yaw)) < 1) E.end({ mem, broke: E.rule.broke }, 1100); } }),
  };

  const segs = { stub: (E) => hall(E.G, { len: 1.3, doors: 0, lit: [0], things: false }), brick: (E) => brickEnd(E.G) };
  for (const n of nodes) segs[n.id] = (E) => {
    // If one of them can't be made, there's a corridor there, and it goes to the same place.
    let s; try { s = KIND[n.kind](E, n); } catch (e) { console.warn('piece', n.kind, e); s = KIND.hall(E, { ...n, kind: 'hall', who: false, o: { len: 7, din: n.o.din, dout: n.o.dout, mouth: n.o.mouth, way: n.way === 'out' ? 'door' : n.way } }); }
    s.people ||= []; s.next = n.kind === 'change' ? {} : n.kind === 'elevator' ? s.next || {} : n.next;
    if (!n.odd && STILL.has(n.kind)) s.step = s.plain || null; const hide = !n.odd && s.at?.hide;
    if (n.fright && (n.fright === 'piano' ? s.lid : s.cells)) { s.G = E.G; more(s, slam[n.fright](s, n.goes, () => !run && !O.busy && !E.d.mute && phone.state !== 'on')); }
    // Not while anything else is going on.
    if (plan.looks[n.id] && s.at?.doors) for (const k of plan.looks[n.id]) { const q = LOOKS[k](s); if (!q) continue; const g = glances([q]); s.look = q; more(s, { fresh() { g.fresh(); }, step(E2, dt) { if (!this.busy && !run && !O.busy && !E2.d.mute && phone.state !== 'on') g.step.call(this, E2, dt); } }); break; }
    return more(s, { fresh() { if (!n.who) for (const p of this.people) p.it.on = false; if (hide) for (const it of hide) it.on = false; if (n.kind === 'line' && n.who) this.people[0].it.on = true; }, enter(_, w) { arrive(E, n, w); }, leave() { E.offer(null); } });
  };
  const arrive = (E, n, w) => {
    if (!D) return; D.entered(n, w); const { d } = E;
    // After something's been going on for long enough, there's nothing at all for a while, and then it comes back a little at a time.
    if (d.mute && w === 'in') { d.mute -= 1; if (!d.mute) snd.mute(false); }
    if (w === 'in') { bedFor -= 1; if (bedFor <= 0) { bedFor = 2 + Math.floor(Math.random() * 4); d.bed = Math.random() < 0.5; } } tone(n.out || n.kind === 'home' || E.cur.busy || !d.bed ? null : BED[n.area]);
    if (n.area === 'school' && n.kind !== 'passage' && plan.heat > 0.5) say(E, 'tired');
    // The bell for the next lesson, and it stops halfway.
    if (n.area === 'school' && w === 'in' && n.odd && !d.rang) { d.rang = true; setTimeout(() => { if (E.V.alive && !E.over && !d.mute) snd.play('chime', { v: 0.6, take: 1, far: 2600 }); }, 3200 + Math.random() * 6000); }
  };

  // On some of the runs the town's chime plays once, a long way off, and it's the one from the walk home (milk.js). Nobody reads anything out after it.
  let chime = Math.random() < 0.4 ? Math.floor(main.length * (0.3 + Math.random() * 0.45)) : 1e9;
  // ── over the top of it ──
  const todo = plan.nerves.filter((q) => q.at > from); let run = null; let quiet = 4;
  const START = {
    // It gets to nothing, and nothing happens. The next one does the same, and the lights go out.
    count: (E, q) => O.count(q.secs, () => { if (q.dark && !E.rule.busy) dark(E); }),
    orders: (E, q) => { run = { l: ORDERS(q.n), i: -1, t: 0.5, side: 0 }; },
    // Whatever she's picked, she says it, and she can't say it again.
    self: (E) => { const l = selfList(mem.told); O.ask(null, l, { ms: 17000, cls: 'low' }).then((i) => { if (i == null || !E.V.alive || E.over) return; mem.told.push(l[i].t); mem.calm = isCalm(l[i].t); E.W.say(l[i].t); }); },
  };
  const dark = async (E) => { E.V.body.scare(0.8);
    snd.play('clunk', { v: 0.8, take: 0 }); E.root.classList.add('k3-black', 'k3-now'); const s = E.cur; await sleep(2400 + Math.random() * 2400); if (!E.V.alive || E.over) return;
    // Every door that there is in the room.
    for (const x of new Set([s, E.cur])) { for (const q of x.at?.doors || []) q.set(true); for (const p in x.ports) { const a = x.ports[p]; if (a.door && !a.door.locked && x.links[p]) Object.assign(a.door, { open: true, k: 1, t: 9, turn: 0, q: 1, shut: 0, jig: 0, ask: 0, stay: true }); } } mem.dark = true;
    snd.play('clunk', { v: 0.6, take: 1 }); E.root.classList.remove('k3-black', 'k3-now');
  };
  const orders = (E, dt) => {
    const { cam, C } = E; const q = run.l[run.i]; run.t -= dt;
    if (q) { const yes = { left: cam.x < -0.12, right: cam.x > 0.12, go: C.f > 0, wait: !C.f && !C.s, back: Math.abs(wrap(cam.yaw)) > 1.9, ahead: Math.abs(wrap(cam.yaw)) < 1.4, down: cam.pitch < -0.45, up: cam.pitch > -0.3, shut: run.shut }[q.is]; if (yes) run.side += dt; }
    if (q?.is === 'shut' && !run.shut) { const p = E.cur.ports.in; const a = p.door; if (a?.open && a.k > 0.5 && !a.shut && dist(cam, p.x, p.z) < 2.4 && dist(cam, p.x, p.z) > 1 && Math.abs(bearing(cam, p.x, p.z)) < 1) { run.can = true; E.offer('SHUT IT', () => { run.shut = true; a.stay = false; E.shut(a, { secs: 0.5, v: 0.7 }); E.offer(null); }); } else if (run.can) { run.can = false; E.offer(null); } }
    if (run.t > 0) return; if (q) { mem.orders += 1; if (q.is && run.side > 0.8) mem.obeyed += 1; } if (run.can) { run.can = false; E.offer(null); } run.i += 1; run.side = 0; run.shut = false; if (run.i >= run.l.length) { run = null; O.order(null); return; }
    const u = run.i / run.l.length; run.t = (6.4 - 4.6 * u) * (0.75 + Math.random() * 0.5); O.order(run.l[run.i].t, Math.max(1500, run.t * 780));
  };

  return maze(io, spec, {
    label: 'A corridor that keeps turning.', start: spec.start || nodes[0].id, stub: 'stub', speed: 1.85, barefoot: true, segs, all: [...nodes.filter((n) => n.p >= from && n.id !== (spec.start || nodes[0].id)).map((n) => n.id), 'stub', 'stub', ...(nodes.some((n) => n.kind === 'elevator') ? ['brick'] : [])],
    begin(E) {
      O = E.O = overlay(E.root); Object.assign(E.d, { said, mem, bed: false, is: { chairs: 3 + Math.floor(Math.random() * 3), coat: Math.random() < 0.6, door: Math.random() < 0.5 } }); E.route = plan; E.rule = rules(E); D = E.dread = dread(E, { heat: plan.heat }); drone.set(null, 2); snd.ready('pianolid', 'shut', 'line', 'bare', 'tile', 'hum', 'empty', 'inside', 'gale', 'breath', 'knock', 'handle', 'lean', 'washer', 'crowd', 'night'); E.d.dial = snd.loop('dial', { v: 0.0001 });
      steps.left = plan.step; const N = E.V.nerve = { body: plan.body, pause: gentle() ? 0 : 1 + Math.round(plan.heat * 2), back() { const s = E.cur; if (s.busy) return true; if (Math.random() < 0.45) return false; const p = s.ports.in; const l = s.at?.doors?.filter((q) => aside(E, q.x, q.z, -0.5)) || []; if (l.length && Math.random() < 0.5) { l[Math.floor(Math.random() * l.length)].set(true); return true; } if (p?.door && !p.door.locked && s.links.in && !p.door.open) { Object.assign(p.door, { open: true, k: 1, t: 9, stay: true }); return true; } return false; } }; E.nerve = N;
      E.V.onEnd(() => { O.stop(); steps.left = 0; E.d.dial?.stop(0.2); phone.line?.stop(0.2); E.d.wind?.stop(0.2); bed?.stop(0.4); snd.mute(false, 0.5); }); const n = by[E.cur.id]; if (n && spec.start) arrive(E, n, null);
      // The door that she's just opened, out there, is this one, and it's locked.
      if (spec.start) { const p = E.cur.ports.in; p.door ||= { k: 0, open: false, turn: 0, jig: 0, ask: 0, tried: false, q: 1, shut: 0, push: 0, t: 0 }; p.door.locked = true; }
    },
    step(E, dt) {
      const { d, cam, cur } = E; const n = by[cur.id]; const R = E.rule; const busy = phone.state === 'on' || !!cur.busy || R.busy; if (n) D.step(dt, n, busy || !!d.mute); R.step(dt); O.step(dt);
      // Nobody's telling her to do anything else while there's a rule.
      if (run && n?.kind === 'mess') { if (run.can) E.offer(null); run = null; O.order(null); }
      E.nerve.hold = busy || !!run;
      // The next one of them, once she's far enough along, and nothing else is going on.
      quiet -= dt; if (n && n.p >= chime && !busy && !run && !d.mute && !n.odd && cur.t > 3) { chime = 1e9; snd.play('pachime', { v: 0.32, far: 650 }); }
      if (run && !busy) orders(E, dt); if (n && todo.length && n.p >= todo[0].at && !busy && !run && !O.busy && quiet < 0 && cur.t > 1.5) { const q = todo.shift(); quiet = 5; START[q.what](E, q); }
      // The phone that's off the hook, and hers after she's dropped it.
      const p = ((n?.kind === 'phone' && phone.state === 'done') || n?.kind === 'off') && cur.at.phone; d.dial.set(p ? { v: clamp(0.9 / (0.6 + dist(cam, p.x, p.z) * 0.7), 0, 0.9), pan: panOf(bearing(cam, p.x, p.z)) } : { v: 0.0001 });
    },
  });
}

// ───────────────────────── in words ─────────────────────────
// Where there's no 3D. It's the same night: most of the rooms are ordinary, and nobody jumps out of any of them.
const T = {
  start: { say: ['The door shuts behind you, and it’s locked.'], as: SAYS.start, go: 'WALK TO THE END' },
  phone: { say: ['The corridor turns left, and the payphone’s ringing.'], call: true, go: 'KEEP GOING' },
  off: { say: ['You turn the corner, and it’s the same corridor again. The phone’s off the hook in this one, and the lamp over it has gone out. You look back, and there’s a wall where you came in.'], go: 'OPEN THE DOOR AT THE END' },
  hall: { say: ['It’s a corridor. All of the doors are shut, and there’s a pair of shoes outside each one.'], go: 'WALK TO THE END' },
  shoes: { say: ['It’s a corridor. You look back when you get to the end of it, and all of the shoes have been turned around to face the doors.'], go: 'KEEP GOING' },
  change: { say: ['There are lockers down both sides, and two benches, and a rail with coat hangers on it. The far door’s locked, so you have to go back.'], go: 'GO BACK OUT' },
  line: { say: ['The shoes are in a line down the middle of this one, and there’s snow on the floor.'], go: 'WALK TO THE END', on: 'snow' },
  nest: { say: ['You open a door, and it’s a cupboard. There’s a door at the back of the cupboard. You open that one, and it’s a cupboard, too.'], go: 'OPEN THE NEXT ONE', on: 'open' },
  wash: { say: ['It’s a washroom. One of the taps drips.'], go: 'GO OUT THE OTHER SIDE', on: 'drip' },
  low: { say: ['The ceiling comes down, and the walls come in, and the door at the end’s only as high as your waist. You have to crawl through it.'], go: 'CRAWL THROUGH' },
  away: { say: ['The door at the end of this one doesn’t get any closer.'], go: 'LOOK AT YOUR FEET', no: ['WALK FASTER', 'You walk faster. It’s exactly as far away as it was.'] },
  own: { say: ['You open it, and it’s Room 214. You’re standing where the window is.'], as: SAYS.tired, go: 'GO OUT OF THE OTHER DOOR' },
  over: { say: ['All of the shoes are on the ceiling, and so are the doors. You step over the lights.'], go: 'KEEP GOING' },
  stairs: { say: ['It’s the stairs. You live on the second floor, and you go down five flights of them.'], go: 'OPEN THE DOOR AT THE BOTTOM', on: 'tile' },
  passage: { say: ['It’s the school. There are windows down one side, and it’s dark out there, and the classrooms are on the other side.'], go: 'SLIDE THE DOOR OPEN', on: 'slide' },
  room: { say: ['It’s your classroom. Your desk’s where it always is.'], go: 'GO OUT AT THE FRONT' },
  scrape: { say: ['It’s a classroom. You’re nearly at the other door when you hear a chair move. The one that you’ve just gone past is out in the way.'], go: 'GO OUT AT THE FRONT', on: 'scrape' },
  nurse: { say: ['It’s the nurse’s office. Both of the beds are made.'], go: 'KEEP GOING' },
  music: { say: ['It’s the music room, and the piano’s open. All of the pictures on the wall are empty.'], go: 'KEEP GOING' },
  // What can go off behind her (fright.js). The second one of each of them only comes about half of the time.
  piano: { say: ['It’s the music room, and the piano’s open. There’s a thin stick holding the lid up, and it’s slipping.'], go: 'KEEP GOING', then: 'piano2' },
  piano2: { say: ['You’re nearly at the other door when the lid slams shut behind you. You can hear the strings for a while.'], go: 'KEEP GOING', on: 'pianolid', bang: true },
  locker: { say: ['There are lockers down both sides, and one of them’s rattling. It stops when you get close to it.'], go: 'KEEP GOING', on: 'lockrattle', then: 'locker2' },
  locker2: { say: ['You’re a few steps past it when its door bangs open. There’s only a ball in there, and it rolls out onto the floor.'], go: 'KEEP GOING', on: 'lockbang', bang: true },
  gym: { say: ['It’s the gym, and it’s dark. It takes you a long time to walk across it.'], go: 'WALK ACROSS' },
  greenhouse: { say: ['You open the door, and you’re in the greenhouse. Everything in the pots is dead.'], go: 'OPEN THE OTHER DOOR', on: 'frozen' },
  yard: { say: ['You’re in the middle of the school, with snow on the ground and windows on all four sides. There are fifty of them, and there isn’t a light on in any of them.'], go: 'KEEP WALKING', on: 'snow' },
  roof: { say: ['You’re on the roof, and it’s windy.'], go: 'GO BACK INSIDE' },
  // Only saves from before this one still have it.
  grandstand: { say: ['You open the door, and you’re in the grandstand. There are nine thousand seats, and you’re the only one here.'], go: 'WALK ALONG THE ROW', on: 'seat' },
  // The four that are always there. ways: she picks one, and it's the next thing that she reads. rule: it's put up over that page. broke: she's broken it.
  pool: { say: ['There’s a swimming pool with no water in it. The floor slopes down, the way it does in any pool, and then it goes on under the wall at the end. There’s a lamp on down there, a long way off.'], go: 'WALK AROUND THE EDGE', no: ['LISTEN', 'Something falls over down there. It’s a lot further away than the lamp is.'], on: 'tile' },
  split: { say: () => [`The corridor ends, and you can go left or right. On the left it’s black, and there’s a line of light under a door, not far off.${gentle() ? '' : ' Something’s asleep in there. You can hear it breathing.'}`, 'On the right the lights are on, and it goes back the way you’ve come from.'], ways: [['GO LEFT', 'dim'], ['GO RIGHT', 'around']] },
  dim: { say: () => ['You keep one hand on the wall. Somebody’s put chairs out here, and a wardrobe, and you only find them when you bump into them.', ...(gentle() ? [] : ['Then there’s something on the floor that comes up to your hip. It gives a little when your leg’s against it, and the breathing stops.'])], go: () => (gentle() ? 'OPEN THE DOOR' : 'GO AROUND IT'), after: 'dim2', on: 'bare' },
  dim2: { say: ['You’ve got your hand on the door when it turns over. Then it’s breathing again.'], go: 'OPEN THE DOOR', on: 'lean' },
  around: { say: ['You go around two corners, and all of the lights are on. Nothing happens. You can’t hear anything any more, and you walk faster anyway.'], go: 'OPEN THE DOOR' },
  shaft: { say: ['You open a door, and the other side of the corridor isn’t there. There’s a ledge along the wall, and it’s about as wide as a bed. The building’s been cut open from the top to the bottom, and you can see into the rooms across from you.', 'One of them’s yours. The lamp on the desk’s on. The one next to it is the kitchen with the nine aprons, and there’s a classroom over that, and then your room again.'], go: 'GO ALONG THE WALL', no: ['LOOK DOWN', 'You count twelve floors, and then there aren’t any lamps. Somebody opens a door down there. There’s a light on behind it, and then it’s shut again.'], on: 'drip' },
  mess: { say: ['It’s the canteen, and the benches are up on the tables. The way out’s straight ahead of you, and it’s dark in between. There are a few lamps on, and they go around the outside.'], rule: 'light', ways: [['GO STRAIGHT ACROSS', 'lost'], ['GO AROUND', 'mess2']], on: 'open' },
  mess2: { say: ['You go from one lamp to the next one, and each of them goes out when you’ve left it.'], ruled: 'GOOD', go: 'OPEN THE DOOR', on: 'clunk' },
  lost: { say: () => (gentle() ? ['You walk between the tables in the dark, and you bump your knee on one of the benches.'] : ['You’re between the tables when all of the lamps go out.', 'They come back on, and there aren’t any tables. It’s a corridor, and you’ve never seen it before.']), ruled: 'YOU WERE TOLD', broke: 1, go: () => (gentle() ? 'OPEN THE DOOR' : 'WALK TO THE END'), on: 'clunk' },
  lamps: { say: ['Only the lamp over you is on. You walk, and the next one comes on, and that one goes out.'], go: 'KEEP WALKING', on: 'clunk' },
  vast: { say: ['There aren’t any walls. There are pillars, and it’s dark, and there’s one door a long way off with a light over it.'], go: 'WALK TO IT', on: 'tile' },
  elevator: { say: ['It’s an elevator. You press the button, and it goes down for a long time, and when it opens it’s the same floor.'], go: 'GET OUT', on: 'ding' },
  laundry: { say: ['It’s the laundry room. All of the machines are going, and they’re all empty.'], go: 'KEEP GOING', on: 'washstop' },
  bathhouse: { say: ['It’s a bathhouse. The water’s still hot.'], go: 'KEEP GOING', on: 'tile' },
  staffroom: { say: ['It’s the staff room. There’s a cup of tea on one of the desks, and there’s steam coming off it.'], go: 'KEEP GOING' },
  konbini: { say: ['It’s a konbini. The lights are on, and the shelves are full, and there’s nobody at the register.'], go: 'GO OUT THROUGH THE BACK', on: 'shopdoor' },
  den: { say: ['There’s a small room with a stove in it, and a kettle on the stove, and a low table with a quilt around it. It’s warm. Nothing’s the matter with it.'], go: 'KEEP GOING', no: ['SIT DOWN', 'You sit down for a bit. Nothing happens.'], on: 'kettle' },
  carry: { say: ['There isn’t a light on in here. There’s a lamp on the floor, and you take it with you. Some of the doors take both hands, so you put it down, and you open the door, and then you go back for it.'], go: 'KEEP GOING', no: ['LEAVE IT THERE', 'You open the next door without it, and you can’t see the other side of the room. You go back and get it.'], on: 'lid' },
  // What doesn't leave her alone.
  gates: { say: () => [`There’s a door, and then there’s another one right behind it, and another one. You go through ${NUM[Math.floor(Math.random() * NUM.length)]} of them, and each one shuts behind you a bit sooner than the last.`], go: 'OPEN THE NEXT ONE', on: 'shut' },
  shut: { say: ['There are six doors, and they’re all open. You want them shut. The way out won’t open until they are.'], game: 'shut', go: 'GO OUT' },
  racket: { say: ['The phone’s ringing, and the tap’s running, and there’s a television on with nothing on it. The door’s locked.'], game: 'racket', go: 'GO OUT', on: 'bells' },
  hold: { say: ['You shut the door behind you, and something leans on it from the other side.'], go: 'KEEP HOLDING IT', no: ['LET GO', 'You let go of it. It stays shut. You open it, and there’s nobody there.'], on: 'lean' },
  sink: { say: ['There’s a sink. You wash your hands, and you’ve got your back to the room.'], as: SAYS.sink, go: 'KEEP GOING', no: ['LOOK BEHIND YOU', 'You look behind you. There’s a chair in the corner. You don’t know if it was there before.'], on: 'tap' },
  home: { say: ['You know this one. All the shoes are the right way around, and your door’s at the end of it.'], as: SAYS.home, go: 'OPEN YOUR OWN DOOR' },
  lefts: { say: ['It isn’t your room. It’s a corridor that turns left, and left again, and left again, and each one’s shorter than the last.'], go: 'KEEP GOING' },
  crowd: { say: ['All of the doors are open, all the way down, and there’s nobody in any of the rooms.'], go: 'WALK TO THE END' },
  out: { say: ['You go up two flights of stairs and open the door, and it’s snowing, and there’s nothing out here but grass. A long way off there’s another door, standing up by itself with a light over it.'], as: SAYS.out, go: 'OPEN IT', on: 'snow' },
  burnt: { say: ['The walls have been on fire. There’s a church door at the end, with a bar across it.'], as: SAYS.burnt, go: 'WALK TO THE END', on: 'snow', cut: true },
};
const NUM = ['three', 'five', 'eight', 'eleven', 'fourteen', 'nineteen', 'twenty-two', 'thirty'];
const some = (n, l) => { const q = [...l]; const o = []; while (o.length < n && q.length) o.push(q.splice(Math.floor(Math.random() * q.length), 1)[0]); return o; };
// Where the four of them go: [how far along, which].
const always = () => [[0.18, 'pool'], [0.47, 'split'], [0.74, 'shaft'], [Math.random() < 0.5 ? 0.32 : 0.9, 'mess']].sort((a, b) => b[0] - a[0]);
const words = () => { const loud = ['piano', 'locker'].filter(() => Math.random() < 0.6); const rest = [...loud, 'hall', 'hall', 'shoes', 'gates', ...some(3, ['change', 'line', 'nest', 'wash', 'low', 'away', 'own', 'over']), ...some(2, ['room', 'scrape', 'nurse', ...(loud.includes('piano') ? [] : ['music']), 'gym', 'passage']), ...some(1, ['greenhouse', 'yard', 'roof']), ...some(2, ['lamps', 'vast', 'carry']), ...some(2, ['elevator', 'laundry', 'bathhouse', 'staffroom', 'konbini']), ...some(gentle() ? 1 : 3, ['shut', 'racket', 'hold', 'sink']), ...some(Math.round(Math.random()), ['den', 'gates'])]; const mid = some(rest.length, rest).filter((k, i, l) => k !== l[i - 1]); { const L = mid.length; for (const [u, k] of always()) mid.splice(Math.round(u * L), 0, k); } mid.splice(1 + Math.floor(Math.random() * 2), 0, 'phone', 'off'); return ['start', ...mid.flatMap((k) => (T[k].then && Math.random() < 0.5 ? [k, T[k].then] : [k])), 'home', 'lefts', 'crowd', 'out', 'burnt']; };

export function doorsText(io, spec = {}) {
  return new Promise((resolve) => {
    const mem = spec.mem || { told: [], obeyed: 0, orders: 0 }; const list = spec.words || words(); const cut = !spec.words && !gentle() && Math.random() < 0.4 ? list.indexOf('home') - 2 - Math.floor(Math.random() * 4) : -1;
    const root = stage(io, 'room'); const say = h('div.kh-say', { 'aria-live': 'polite' }); const acts = h('div.actions'); let n = spec.at || 0; let call = 0; let told = false; let broke = 0; root.append(win('THE CORRIDOR', [say, acts])); drone.set(null, 2); const bed = Math.random() < 0.5 ? snd.loop('inside', { v: 0.35 }) : null;
    const put = (...l) => say.append(...l.map((t) => h('p', t))); const button = (label, go) => { const b = btn(label, () => go(b), { cls: 'pixel' }); acts.append(b); return b; };
    const talk = (b) => { const l = CALL[call++]; if (!l) return; if (call === 1) { clear(say); snd.play('handset', { v: 0.9, take: 0 }); } put(l); b.textContent = 'KEEP LISTENING'; if (call >= CALL.length) { put('The line goes dead.'); snd.play('handset', { v: 0.8, take: 1 }); b.remove(); } };
    // They won't stay shut. / One goes quiet, and there's another one.
    const GAME = {
      shut(done) { let left = 6; let again = 2; const b = button('SHUT ONE', () => { left -= 1; snd.play('shut', { v: 0.7 }); if (left === 2 && again) { again -= 1; left += 1; put('You turn around, and one of the others is open again.'); return; } if (left > 0) { say.lastChild.textContent = `There ${left === 1 ? 'is one' : `are ${['', '', 'two', 'three', 'four', 'five'][left]}`} left.`; return; } b.remove(); put('They’re all shut.'); done(); }); put('There are six left.'); },
      racket(done) { const l = ['PUT THE PHONE DOWN', 'TURN THE TAP OFF', 'UNPLUG THE TELEVISION', 'TURN THE ALARM CLOCK OFF', 'UNPLUG THE VACUUM CLEANER', 'TAKE THE KETTLE OFF', 'PUT THE PHONE DOWN', 'PUT THE PHONE DOWN']; const next = ['Something else has started behind you.', 'There’s another one.', 'It’s an alarm clock this time.', 'Somebody’s left the vacuum cleaner on.', 'The kettle’s boiling.', 'The phone’s ringing again.', 'It’s the phone.']; let i = 0; const b = button(l[0], () => { i += 1; snd.play('switch', { v: 0.7 }); if (i < l.length) { put(next[i - 1]); b.textContent = l[i]; return; } b.remove(); clear(say); put('It’s completely quiet.'); done(); }); },
    };
    const show = () => {
      if (n === cut) { bed?.stop(0.3); clear(io.stage); resolve({ part: 1, words: list, at: n, mem, broke }); return; }
      const t = T[list[n]]; if (!t) { bed?.stop(0.3); clear(io.stage); resolve({ mem, broke }); return; } clear(say); clear(acts); if (t.cut) bed?.stop(0.05); snd.play(t.on || 'floor', { v: t.bang && gentle() ? 0.2 : 0.7 });
      const as = t.as && !(t.as === SAYS.tired && told) ? t.as : []; if (t.as === SAYS.tired) told = true; put(...(typeof t.say === 'function' ? t.say() : t.say)); say.append(...as.map(flatWhisper)); if (t.rule) say.append(flatRule(t.rule)); if (t.ruled) say.append(h('p.k3-ruled', t.ruled)); broke += t.broke || 0;
      if (t.call && !call) { snd.play('bells', { v: 0.6 }); button('PICK IT UP', talk); }
      if (t.no) button(t.no[0], (b) => { put(t.no[1]); snd.play('floor'); b.remove(); });
      const to = (...l) => { list.splice(n + 1, 0, ...l); n += 1; show(); }; if (t.ways) { for (const [label, k] of t.ways) button(label, () => to(k, ...(T[k].after && !gentle() ? [T[k].after] : []))); return; }
      const on = () => button(typeof t.go === 'function' ? t.go() : t.go, () => { n += 1; show(); }); if (t.game && !gentle()) GAME[t.game](on); else on();
    };
    show();
  });
}
